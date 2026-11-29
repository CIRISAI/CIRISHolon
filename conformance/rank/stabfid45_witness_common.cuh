// stabfid45_witness_common.cuh -- shared body of stabfid4_n9_witness_cuda.cu and
// stabfid5_n10_witness_cuda.cu (STABFID-45, conformance/rank/STABFID45_PREREG.md).
//
// The kernels are the ones of stabfid4_n9_cuda.cu / stabfid5_n10_cuda.cu (Gray-free half-split,
// int16x2 warp-shuffle FWHT, exact integers, zero floating point) with ONLY these additions:
//   * the argmax (flat, Q_lo) of each sector is returned, not just its value (64-bit key = tot<<48 | task index);
//   * a per-flat (or per-pair) device-side count of the tasks actually executed and the maximum reached on it;
//   * an optional count of tasks whose `tot` equals a given value (P2b tie count);
//   * the sign fault of P1 as a runtime template flag on every kernel;
//   * a plain one-thread-per-task kernel (full Q, full FWHT, no packing, no shuffle, no half-split) for G3-half;
//   * orbit sizes of each representative flat (count of new canonical keys its orbit inserted) for G4.
// Nothing here prints a closed-form constant as if it were a measurement.
#pragma once
#include <cuda_runtime.h>
#include <cstdint>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <chrono>
#include <vector>
#include <array>
#include <string>
#include <unordered_set>
#include <unordered_map>
#include <random>
#include <algorithm>

#define CUDA_CHECK(call) do { \
    cudaError_t err = (call); \
    if (err != cudaSuccess) { \
        fprintf(stderr, "CUDA error %s:%d: %s\n", __FILE__, __LINE__, cudaGetErrorString(err)); \
        exit(1); \
    } \
} while (0)

typedef unsigned long long ull;
typedef __uint128_t u128;

static std::string u128str(u128 v) {
    if (v == 0) return "0";
    std::string s;
    while (v) { s.insert(s.begin(), char('0' + (int)(v % 10))); v /= 10; }
    return s;
}

struct Rat { uint64_t num, den; };
static uint64_t gcd64(uint64_t a, uint64_t b) { while (b) { uint64_t t = a % b; a = b; b = t; } return a; }
static Rat make_rat(uint64_t num, uint64_t den) {
    if (num == 0) return {0, 1};
    uint64_t g = gcd64(num, den);
    return {num / g, den / g};
}
static bool rat_gt(Rat a, Rat b) { return (u128)a.num * b.den > (u128)b.num * a.den; }

// ---- closed forms (host only; used as the EXPECTED side of every count) ----
static u128 gauss_binom(int n, int k) {
    u128 num = 1, den = 1;
    for (int i = 0; i < k; ++i) { num *= (((u128)1 << (n - i)) - 1); den *= (((u128)1 << (i + 1)) - 1); }
    return num / den;
}
static u128 flats_closed(int n, int k) { return gauss_binom(n, k) << (n - k); }
static u128 real_states_closed(int n, int k) { return flats_closed(n, k) << (k * (k + 1) / 2); }
static u128 count_stab_formula(int n) {
    u128 t = (u128)1 << n;
    for (int j = 1; j <= n; ++j) t *= (((u128)1 << j) + 1);
    return t;
}

// ---- flats ----
struct FlatSigns { uint64_t s[16]; };                 // up to 2^10 sign bits

struct Subspace { int k; int basis[10]; int piv_mask; };

static void choose_pivs(int start, int n, int k, std::vector<int>& cur, std::vector<Subspace>& out) {
    if ((int)cur.size() == k) {
        int piv_mask = 0;
        for (int p : cur) piv_mask |= (1 << p);
        std::vector<std::vector<int>> free_cols(k);
        int total_free = 0;
        for (int r = 0; r < k; ++r)
            for (int c = cur[r] + 1; c < n; ++c)
                if ((piv_mask & (1 << c)) == 0) { free_cols[r].push_back(c); total_free++; }
        int n_assign = 1 << total_free;
        for (int mask = 0; mask < n_assign; ++mask) {
            Subspace s{};
            s.k = k; s.piv_mask = piv_mask;
            int bit_idx = 0;
            for (int r = 0; r < k; ++r) {
                int row = 1 << cur[r];
                for (int c : free_cols[r]) { if ((mask >> bit_idx) & 1) row |= (1 << c); bit_idx++; }
                s.basis[r] = row;
            }
            out.push_back(s);
        }
        return;
    }
    for (int p = start; p <= n - (k - (int)cur.size()); ++p) {
        cur.push_back(p);
        choose_pivs(p + 1, n, k, cur, out);
        cur.pop_back();
    }
}
static std::vector<Subspace> subspaces_of_dim(int n, int k) {
    std::vector<Subspace> out; std::vector<int> cur;
    choose_pivs(0, n, k, cur, out);
    return out;
}

typedef std::array<uint8_t, 10> Perm;
static inline int permute_bits(int x, const Perm& perm, int n) {
    int y = 0;
    for (int b = 0; b < n; ++b) if ((x >> b) & 1) y |= (1 << perm[b]);
    return y;
}

struct FlatKey {
    uint64_t hi, lo;
    bool operator==(const FlatKey& o) const { return hi == o.hi && lo == o.lo; }
};
struct FlatKeyHash {
    size_t operator()(const FlatKey& k) const {
        uint64_t h = k.lo ^ (k.hi * 0x9e3779b97f4a7c15ULL);
        h ^= h >> 30; h *= 0xbf58476d1ce4e5b9ULL;
        h ^= h >> 27; h *= 0x94d049bb133111ebULL;
        return (size_t)(h ^ (h >> 31));
    }
};

static FlatKey canonicalize_flat(int n, int k, const int rows_in[10], int x0) {
    int rows[10];
    for (int i = 0; i < k; ++i) rows[i] = rows_in[i];
    int piv_col[10];
    int r = 0;
    for (int c = 0; c < n && r < k; ++c) {
        int piv = -1;
        for (int i = r; i < k; ++i) if ((rows[i] >> c) & 1) { piv = i; break; }
        if (piv < 0) continue;
        std::swap(rows[r], rows[piv]);
        for (int i = 0; i < k; ++i) if (i != r && ((rows[i] >> c) & 1)) rows[i] ^= rows[r];
        piv_col[r] = c;
        r++;
    }
    for (int i = 0; i < k; ++i) if ((x0 >> piv_col[i]) & 1) x0 ^= rows[i];
    uint64_t lo = 0, hi = (uint64_t)x0;
    for (int i = 0; i < k; ++i) {
        if (i < 6) lo |= ((uint64_t)rows[i] << (i * 10));
        else hi |= ((uint64_t)rows[i] << (10 + (i - 6) * 10));
    }
    return {hi, lo};
}

// ---- automorphism groups (qubit permutations) ----
static std::vector<Perm> group_identity(int n) {
    Perm p{}; for (int i = 0; i < 10; ++i) p[i] = (uint8_t)i;
    (void)n;
    return {p};
}
// S_bsize wr S_nblocks
static std::vector<Perm> group_wreath(int nblocks, int bsize) {
    std::vector<std::vector<int>> bperms, operms;
    std::vector<int> bp(bsize), op(nblocks);
    for (int i = 0; i < bsize; ++i) bp[i] = i;
    do { bperms.push_back(bp); } while (std::next_permutation(bp.begin(), bp.end()));
    for (int i = 0; i < nblocks; ++i) op[i] = i;
    do { operms.push_back(op); } while (std::next_permutation(op.begin(), op.end()));
    std::vector<Perm> group;
    int nb = (int)bperms.size();
    long total_inner = 1;
    for (int i = 0; i < nblocks; ++i) total_inner *= nb;
    for (const auto& o : operms)
        for (long mask = 0; mask < total_inner; ++mask) {
            Perm perm{}; for (int i = 0; i < 10; ++i) perm[i] = (uint8_t)i;
            long tmp = mask;
            for (int b = 0; b < nblocks; ++b) {
                int pi = (int)(tmp % nb); tmp /= nb;
                for (int j = 0; j < bsize; ++j) perm[b * bsize + j] = (uint8_t)(o[b] * bsize + bperms[pi][j]);
            }
            group.push_back(perm);
        }
    return group;
}
// direct product S_{s0} x S_{s1} x ... on consecutive blocks (no block swap)
static std::vector<Perm> group_product(const std::vector<int>& sizes) {
    std::vector<Perm> group;
    Perm id{}; for (int i = 0; i < 10; ++i) id[i] = (uint8_t)i;
    group.push_back(id);
    int off = 0;
    for (int sz : sizes) {
        std::vector<std::vector<int>> bperms;
        std::vector<int> bp(sz);
        for (int i = 0; i < sz; ++i) bp[i] = i;
        do { bperms.push_back(bp); } while (std::next_permutation(bp.begin(), bp.end()));
        std::vector<Perm> next;
        for (const auto& g : group)
            for (const auto& p : bperms) {
                Perm q = g;
                for (int j = 0; j < sz; ++j) q[off + j] = (uint8_t)(off + p[j]);
                next.push_back(q);
            }
        group = next;
        off += sz;
    }
    return group;
}
static bool verify_group_invariance(int n, const std::vector<int8_t>& psi, const std::vector<Perm>& group) {
    for (const auto& g : group)
        for (int x = 0; x < (1 << n); ++x)
            if (psi[permute_bits(x, g, n)] != psi[x]) return false;
    return true;
}

// ---- targets ----
struct Edge { int a, b, c; };
static std::vector<Edge> triples_of(int lo, int hi) {                 // all triples within [lo, hi)
    std::vector<Edge> e;
    for (int a = lo; a < hi; ++a) for (int b = a + 1; b < hi; ++b) for (int c = b + 1; c < hi; ++c) e.push_back({a, b, c});
    return e;
}
static std::vector<int8_t> hypergraph_state(int n, const std::vector<Edge>& edges) {
    std::vector<int8_t> psi(1 << n, 1);
    for (int x = 0; x < (1 << n); ++x) {
        int par = 0;
        for (const auto& e : edges) if (((x >> e.a) & 1) && ((x >> e.b) & 1) && ((x >> e.c) & 1)) par ^= 1;
        psi[x] = par ? -1 : 1;
    }
    return psi;
}
struct TargetSpec { int n; std::vector<Edge> edges; std::string group; };
static bool target_by_name(const std::string& name, TargetSpec& t) {
    if (name == "ccz2")   { t = {6, {{0,1,2},{3,4,5}}, "wr:2:3"}; return true; }
    if (name == "ccz_k4") { t.n = 7; t.edges = {{0,1,2}}; auto k = triples_of(3, 7); t.edges.insert(t.edges.end(), k.begin(), k.end()); t.group = "prod:3,4"; return true; }
    if (name == "k4x2")   { t.n = 8; t.edges = triples_of(0, 4); auto k = triples_of(4, 8); t.edges.insert(t.edges.end(), k.begin(), k.end()); t.group = "wr:2:4"; return true; }
    if (name == "ccz3")   { t = {9, {{0,1,2},{3,4,5},{6,7,8}}, "wr:3:3"}; return true; }
    if (name == "k5x2")   { t.n = 10; t.edges = triples_of(0, 5); auto k = triples_of(5, 10); t.edges.insert(t.edges.end(), k.begin(), k.end()); t.group = "wr:2:5"; return true; }
    return false;
}
static std::vector<Perm> group_by_spec(const std::string& spec, int n) {
    if (spec == "none") return group_identity(n);
    if (spec.rfind("wr:", 0) == 0) { int nb = 0, bs = 0; sscanf(spec.c_str(), "wr:%d:%d", &nb, &bs); return group_wreath(nb, bs); }
    if (spec.rfind("prod:", 0) == 0) {
        std::vector<int> sz; const char* p = spec.c_str() + 5;
        while (*p) { sz.push_back(atoi(p)); while (*p && *p != ',') ++p; if (*p == ',') ++p; }
        return group_product(sz);
    }
    fprintf(stderr, "bad group spec %s\n", spec.c_str()); exit(2);
}

// ---- flats with orbit sizes ----
struct FlatInfo { FlatSigns fs; int x0; int k; int basis[10]; uint64_t orbit; };

static FlatInfo make_flat(const std::vector<int8_t>& psi, int k, const int basis[10], int x0) {
    FlatInfo fi{}; fi.k = k; fi.x0 = x0; fi.orbit = 1;
    for (int r = 0; r < k; ++r) fi.basis[r] = basis[r];
    int m = 1 << k;
    std::vector<int> w(m);
    w[0] = 0;
    for (int y = 1; y < m; ++y) { int lsb = __builtin_ctz(y); w[y] = w[y ^ (1 << lsb)] ^ basis[lsb]; }
    for (int y = 0; y < m; ++y) if (psi[x0 ^ w[y]] < 0) fi.fs.s[y >> 6] |= (1ULL << (y & 63));
    return fi;
}

// Orbit representatives of the k-flats under `group`; each rep's orbit size is the number of NEW canonical keys
// its orbit inserted. raw_out = number of flats enumerated (must equal the closed form). If key2rep != null it
// receives canonical key -> index of the rep whose orbit contains it.
static std::vector<FlatInfo> build_orbit_flats(int n, int k, const std::vector<int8_t>& psi, const std::vector<Perm>& group,
                                               size_t* raw_out, std::unordered_map<FlatKey, int, FlatKeyHash>* key2rep = nullptr) {
    auto subs = subspaces_of_dim(n, k);
    std::unordered_set<FlatKey, FlatKeyHash> seen;
    seen.reserve((size_t)std::min<u128>(flats_closed(n, k), (u128)8000000));
    std::vector<FlatInfo> reps;
    size_t raw = 0;
    for (const auto& s : subs) {
        std::vector<int> free_bits;
        for (int b = 0; b < n; ++b) if ((s.piv_mask & (1 << b)) == 0) free_bits.push_back(b);
        int n_shifts = 1 << free_bits.size();
        for (int sh = 0; sh < n_shifts; ++sh) {
            raw++;
            int x0 = 0;
            for (size_t bi = 0; bi < free_bits.size(); ++bi) if ((sh >> bi) & 1) x0 |= (1 << free_bits[bi]);
            int rows[10];
            for (int r = 0; r < k; ++r) rows[r] = s.basis[r];
            FlatKey key = canonicalize_flat(n, k, rows, x0);
            if (seen.find(key) != seen.end()) continue;
            size_t before = seen.size();
            int ri = (int)reps.size();
            for (const auto& g : group) {
                int grows[10];
                for (int r = 0; r < k; ++r) grows[r] = permute_bits(s.basis[r], g, n);
                FlatKey gk = canonicalize_flat(n, k, grows, permute_bits(x0, g, n));
                if (seen.insert(gk).second && key2rep) (*key2rep)[gk] = ri;
            }
            FlatInfo fi = make_flat(psi, k, rows, x0);
            fi.orbit = seen.size() - before;
            reps.push_back(fi);
        }
    }
    if (raw_out) *raw_out = raw;
    return reps;
}

// seeded uniform sample of `count` labelled k-flats (as FlatInfo, orbit = 1)
static std::vector<FlatInfo> sample_flats(int n, int k, const std::vector<int8_t>& psi, size_t count, uint64_t seed,
                                          std::vector<FlatKey>* keys_out) {
    auto subs = subspaces_of_dim(n, k);
    u128 total = 0;
    for (const auto& s : subs) { int fb = 0; for (int b = 0; b < n; ++b) if (!(s.piv_mask & (1 << b))) fb++; total += (u128)1 << fb; }
    std::mt19937_64 rng(seed);
    std::vector<uint64_t> pick;
    for (size_t i = 0; i < count; ++i) pick.push_back((uint64_t)(rng() % (uint64_t)total));
    std::sort(pick.begin(), pick.end());
    pick.erase(std::unique(pick.begin(), pick.end()), pick.end());
    std::vector<FlatInfo> out;
    uint64_t pos = 0; size_t pi = 0;
    for (const auto& s : subs) {
        std::vector<int> free_bits;
        for (int b = 0; b < n; ++b) if ((s.piv_mask & (1 << b)) == 0) free_bits.push_back(b);
        uint64_t ns = 1ULL << free_bits.size();
        while (pi < pick.size() && pick[pi] < pos + ns) {
            uint64_t sh = pick[pi] - pos;
            int x0 = 0;
            for (size_t bi = 0; bi < free_bits.size(); ++bi) if ((sh >> bi) & 1) x0 |= (1 << free_bits[bi]);
            int rows[10];
            for (int r = 0; r < k; ++r) rows[r] = s.basis[r];
            out.push_back(make_flat(psi, k, rows, x0));
            if (keys_out) keys_out->push_back(canonicalize_flat(n, k, rows, x0));
            ++pi;
        }
        pos += ns;
    }
    return out;
}

// =====================================================================================================
// Kernels
// =====================================================================================================
// Per-sector device outputs
struct SectorOut {
    uint32_t max_tot = 0;          // max over tasks of the integer |H| (half-split: m0 + m1)
    ull argmax_idx = 0;            // flat_idx * tasks_per_flat + task, of the largest-index task attaining max_tot
    std::vector<uint32_t> flat_max;
    std::vector<ull> flat_cnt;
    ull ties = 0;
    double seconds = 0;
};

// ---- half-split kernel: the original, plus argmax key, per-flat counters, tie count, fault flag ----
template <int K, bool FAULT_SIGN>
__global__ void kernel_halfsplit(const FlatSigns* __restrict__ flats, uint64_t base_offset, uint64_t base_count,
                                 ull* __restrict__ d_key, uint32_t* __restrict__ d_flat_max, ull* __restrict__ d_flat_cnt,
                                 uint32_t tie_target, ull* __restrict__ d_ties) {
    constexpr int HALF_M = 1 << (K - 1);
    constexpr int LOCAL_STAGES = K - 6;
    constexpr int E_HALF = 1 << LOCAL_STAGES;
    constexpr int N_BASE_PAIRS = (K - 1) * (K - 2) / 2;
    constexpr uint64_t N_BASE = 1ULL << N_BASE_PAIRS;

    int lane = threadIdx.x & 31;
    uint64_t warp_id = ((uint64_t)blockIdx.x * blockDim.x + threadIdx.x) >> 5;
    uint64_t n_warps = ((uint64_t)gridDim.x * blockDim.x) >> 5;
    int base_y = lane * E_HALF;

    ull best_key = 0, ties = 0;
    uint64_t cur_flat = ~0ULL; uint32_t cur_best = 0; ull cur_cnt = 0;

    for (uint64_t rel = warp_id; rel < base_count; rel += n_warps) {
        uint64_t idx = base_offset + rel;
        uint64_t flat_idx = idx / N_BASE;
        uint32_t q_base = (uint32_t)(idx - flat_idx * N_BASE);
        if (flat_idx != cur_flat) {
            if (lane == 0 && cur_flat != ~0ULL) { atomicAdd(&d_flat_cnt[cur_flat], cur_cnt); atomicMax(&d_flat_max[cur_flat], cur_best); }
            cur_flat = flat_idx; cur_best = 0; cur_cnt = 0;
        }

        uint16_t q_row[10] = {0};
        {
            int pi = 0;
            #pragma unroll
            for (int a = 0; a < K - 1; ++a)
                #pragma unroll
                for (int b = a + 1; b < K - 1; ++b) {
                    if ((q_base >> pi) & 1U) q_row[b] |= (uint16_t)(1U << a);
                    ++pi;
                }
        }
        FlatSigns fs = flats[flat_idx];
        uint32_t pk[E_HALF];
        #pragma unroll
        for (int r = 0; r < E_HALF; ++r) {
            int y0 = base_y + r;
            int y1 = y0 + HALF_M;
            int q_par = 0;
            #pragma unroll
            for (int b = 1; b < K - 1; ++b)
                if ((y0 >> b) & 1) q_par ^= __popc((unsigned int)(q_row[b] & y0));
            int s0 = (int)((fs.s[y0 >> 6] >> (y0 & 63)) & 1ULL) ^ (q_par & 1);
            int s1 = (int)((fs.s[y1 >> 6] >> (y1 & 63)) & 1ULL) ^ (q_par & 1);
            if constexpr (FAULT_SIGN) { if (y0 == 0) s0 ^= 1; }
            int16_t v0 = s0 ? (int16_t)-1 : (int16_t)1;
            int16_t v1 = s1 ? (int16_t)-1 : (int16_t)1;
            pk[r] = ((uint32_t)(uint16_t)v1 << 16) | (uint32_t)(uint16_t)v0;
        }
        #pragma unroll
        for (int st = 0; st < LOCAL_STAGES; ++st) {
            int len = 1 << st;
            #pragma unroll
            for (int i = 0; i < E_HALF; i += (len << 1))
                #pragma unroll
                for (int j = i; j < i + len; ++j) {
                    uint32_t u = pk[j], v = pk[j + len];
                    pk[j] = __vadd2(u, v);
                    pk[j + len] = __vsub2(u, v);
                }
        }
        #pragma unroll
        for (int d = 0; d < 5; ++d) {
            int delta = 1 << d;
            bool hi = (lane & delta) != 0;
            #pragma unroll
            for (int r = 0; r < E_HALF; ++r) {
                uint32_t peer = __shfl_xor_sync(0xFFFFFFFFu, pk[r], delta);
                pk[r] = hi ? __vsub2(peer, pk[r]) : __vadd2(pk[r], peer);
            }
        }
        uint32_t m0 = 0, m1 = 0;
        #pragma unroll
        for (int r = 0; r < E_HALF; ++r) {
            uint32_t a0 = (uint32_t)abs((int32_t)(int16_t)(pk[r] & 0xFFFFu));
            uint32_t a1 = (uint32_t)abs((int32_t)(int16_t)(pk[r] >> 16));
            if (a0 > m0) m0 = a0;
            if (a1 > m1) m1 = a1;
        }
        #pragma unroll
        for (int delta = 16; delta > 0; delta >>= 1) {
            uint32_t p0 = __shfl_xor_sync(0xFFFFFFFFu, m0, delta);
            uint32_t p1 = __shfl_xor_sync(0xFFFFFFFFu, m1, delta);
            if (p0 > m0) m0 = p0;
            if (p1 > m1) m1 = p1;
        }
        uint32_t tot = m0 + m1;                                     // uniform across the warp
        cur_cnt++;
        if (tot > cur_best) cur_best = tot;
        ull key = ((ull)tot << 48) | (ull)idx;
        if (key > best_key) best_key = key;
        if (tie_target && tot == tie_target) ties++;
    }
    if (lane == 0 && cur_flat != ~0ULL) { atomicAdd(&d_flat_cnt[cur_flat], cur_cnt); atomicMax(&d_flat_max[cur_flat], cur_best); }
    if (lane == 0) { if (best_key) atomicMax(d_key, best_key); if (ties) atomicAdd(d_ties, ties); }
}

// ---- plain kernel: one thread per task, the FULL Q (K(K-1)/2 bits), full FWHT of size 2^K in local memory.
template <int K>
__global__ void kernel_plain(const FlatSigns* __restrict__ flats, uint64_t base_offset, uint64_t base_count,
                             ull* __restrict__ d_key, uint32_t* __restrict__ d_flat_max, ull* __restrict__ d_flat_cnt,
                             uint32_t tie_target, ull* __restrict__ d_ties) {
    constexpr int M = 1 << K;
    constexpr int NP = K * (K - 1) / 2;
    constexpr uint64_t NQ = 1ULL << NP;
    uint64_t tid = (uint64_t)blockIdx.x * blockDim.x + threadIdx.x;
    uint64_t nthr = (uint64_t)gridDim.x * blockDim.x;
    for (uint64_t rel = tid; rel < base_count; rel += nthr) {
        uint64_t idx = base_offset + rel;
        uint64_t flat_idx = idx / NQ;
        uint64_t q = idx - flat_idx * NQ;
        uint16_t q_row[10] = {0};
        {
            int pi = 0;
            for (int a = 0; a < K; ++a)
                for (int b = a + 1; b < K; ++b) { if ((q >> pi) & 1ULL) q_row[b] |= (uint16_t)(1U << a); ++pi; }
        }
        FlatSigns fs = flats[flat_idx];
        int f[M];
        for (int y = 0; y < M; ++y) {
            int par = 0;
            for (int b = 1; b < K; ++b) if ((y >> b) & 1) par ^= __popc((unsigned)(q_row[b] & y));
            int s = (int)((fs.s[y >> 6] >> (y & 63)) & 1ULL) ^ (par & 1);
            f[y] = s ? -1 : 1;
        }
        for (int h = 1; h < M; h <<= 1)
            for (int i = 0; i < M; i += (h << 1))
                for (int j = i; j < i + h; ++j) { int u = f[j], v = f[j + h]; f[j] = u + v; f[j + h] = u - v; }
        uint32_t tot = 0;
        for (int y = 0; y < M; ++y) { uint32_t a = (uint32_t)abs(f[y]); if (a > tot) tot = a; }
        atomicAdd(&d_flat_cnt[flat_idx], 1ULL);
        atomicMax(&d_flat_max[flat_idx], tot);
        atomicMax(d_key, ((ull)tot << 48) | (ull)idx);
        if (tie_target && tot == tie_target) atomicAdd(d_ties, 1ULL);
    }
}

// ---- host drivers ----
template <int K, bool FAULT>
static void launch_halfsplit(const FlatSigns* d_flats, uint64_t off, uint64_t cnt, int blocks, ull* dk, uint32_t* dm, ull* dc, uint32_t tt, ull* dt) {
    kernel_halfsplit<K, FAULT><<<blocks, 256>>>(d_flats, off, cnt, dk, dm, dc, tt, dt);
}
template <int K>
static void launch_plain(const FlatSigns* d_flats, uint64_t off, uint64_t cnt, int blocks, ull* dk, uint32_t* dm, ull* dc, uint32_t tt, ull* dt) {
    kernel_plain<K><<<blocks, 128>>>(d_flats, off, cnt, dk, dm, dc, tt, dt);
}

// kind: 0 = half-split, 1 = plain. Tasks per flat: half-split 2^{(K-1)(K-2)/2}, plain 2^{K(K-1)/2}.
static uint64_t tasks_per_flat(int K, int kind) { return kind == 0 ? (1ULL << ((K - 1) * (K - 2) / 2)) : (1ULL << (K * (K - 1) / 2)); }

// first_task/n_tasks (n_tasks = 0 means all) select a window of the global task index, used by the per-task probes.
static SectorOut run_sector(int K, int kind, bool fault, const std::vector<FlatInfo>& fl, uint32_t tie_target,
                            uint64_t first_task = 0, uint64_t n_tasks = 0) {
    SectorOut out;
    out.flat_max.assign(fl.size(), 0); out.flat_cnt.assign(fl.size(), 0);
    if (fl.empty()) return out;
    if (kind == 0 && K < 6) { fprintf(stderr, "half-split needs K >= 6\n"); exit(2); }
    auto t0 = std::chrono::steady_clock::now();
    std::vector<FlatSigns> fv(fl.size());
    for (size_t i = 0; i < fl.size(); ++i) fv[i] = fl[i].fs;
    FlatSigns* d_flats; ull* d_key; uint32_t* d_fm; ull* d_fc; ull* d_ties;
    CUDA_CHECK(cudaMalloc(&d_flats, fv.size() * sizeof(FlatSigns)));
    CUDA_CHECK(cudaMemcpy(d_flats, fv.data(), fv.size() * sizeof(FlatSigns), cudaMemcpyHostToDevice));
    CUDA_CHECK(cudaMalloc(&d_key, sizeof(ull))); CUDA_CHECK(cudaMemset(d_key, 0, sizeof(ull)));
    CUDA_CHECK(cudaMalloc(&d_ties, sizeof(ull))); CUDA_CHECK(cudaMemset(d_ties, 0, sizeof(ull)));
    CUDA_CHECK(cudaMalloc(&d_fm, fl.size() * 4)); CUDA_CHECK(cudaMemset(d_fm, 0, fl.size() * 4));
    CUDA_CHECK(cudaMalloc(&d_fc, fl.size() * 8)); CUDA_CHECK(cudaMemset(d_fc, 0, fl.size() * 8));
    uint64_t tpf = tasks_per_flat(K, kind);
    uint64_t total = n_tasks ? n_tasks : (uint64_t)fl.size() * tpf;
    uint64_t chunk = 1ULL << 25;
    int per_block = (kind == 0) ? 8 : 128;
    for (uint64_t off = 0; off < total; off += chunk) {
        uint64_t cnt = std::min(chunk, total - off);
        int blocks = (int)std::min<uint64_t>((cnt + per_block - 1) / per_block, 65535ULL);
        uint64_t goff = first_task + off;
#define L0(KK) case KK: if (fault) launch_halfsplit<KK, true>(d_flats, goff, cnt, blocks, d_key, d_fm, d_fc, tie_target, d_ties); else launch_halfsplit<KK, false>(d_flats, goff, cnt, blocks, d_key, d_fm, d_fc, tie_target, d_ties); break;
#define L1(KK) case KK: launch_plain<KK>(d_flats, goff, cnt, blocks, d_key, d_fm, d_fc, tie_target, d_ties); break;
        if (kind == 0) { switch (K) { L0(6) L0(7) L0(8) L0(9) default: fprintf(stderr, "K=%d unsupported (half-split)\n", K); exit(2); } }
        else           { switch (K) { L1(0) L1(1) L1(2) L1(3) L1(4) L1(5) L1(6) L1(7) L1(8) default: fprintf(stderr, "K=%d unsupported (plain)\n", K); exit(2); } }
        CUDA_CHECK(cudaGetLastError());
        CUDA_CHECK(cudaDeviceSynchronize());
    }
    ull key = 0;
    CUDA_CHECK(cudaMemcpy(&key, d_key, 8, cudaMemcpyDeviceToHost));
    CUDA_CHECK(cudaMemcpy(&out.ties, d_ties, 8, cudaMemcpyDeviceToHost));
    CUDA_CHECK(cudaMemcpy(out.flat_max.data(), d_fm, fl.size() * 4, cudaMemcpyDeviceToHost));
    CUDA_CHECK(cudaMemcpy(out.flat_cnt.data(), d_fc, fl.size() * 8, cudaMemcpyDeviceToHost));
    cudaFree(d_flats); cudaFree(d_key); cudaFree(d_ties); cudaFree(d_fm); cudaFree(d_fc);
    out.max_tot = (uint32_t)(key >> 48);
    out.argmax_idx = key & ((1ULL << 48) - 1);
    out.seconds = std::chrono::duration<double>(std::chrono::steady_clock::now() - t0).count();
    return out;
}

// Coverage actually executed on the device: sum over flats of orbit * (tasks run) * states per task, where a task
// covers all 2^{K-1} last columns (half-split) or one Q (plain) and all 2^K shifts b.
static u128 covered_real(int K, int kind, const std::vector<FlatInfo>& fl, const SectorOut& so, bool* exact_tasks) {
    u128 tot = 0; bool ok = true;
    uint64_t tpf = tasks_per_flat(K, kind);
    u128 per_task = kind == 0 ? ((u128)1 << (K - 1 + K)) : ((u128)1 << K);
    for (size_t i = 0; i < fl.size(); ++i) {
        if (so.flat_cnt[i] != tpf) ok = false;                      // every flat must have run exactly its task count
        tot += (u128)fl[i].orbit * so.flat_cnt[i] * per_task;
    }
    if (exact_tasks) *exact_tasks = ok;
    return tot;
}

// ---- witness hint printing ----
static void print_array(const char* name, const int* a, int n) {
    printf("\"%s\":[", name);
    for (int i = 0; i < n; ++i) printf("%s%d", i ? "," : "", a[i]);
    printf("]");
}
// Q_lo of a half-split task: q_base bits over pairs (a<b) among the first K-1 variables, a-major.
static void print_qlo_pairs(int K, uint64_t q_base) {
    printf("\"qlo_pairs\":[");
    int pi = 0; bool first = true;
    for (int a = 0; a < K - 1; ++a)
        for (int b = a + 1; b < K - 1; ++b) {
            if ((q_base >> pi) & 1ULL) { printf("%s[%d,%d]", first ? "" : ",", a, b); first = false; }
            ++pi;
        }
    printf("]");
}
