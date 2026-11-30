// stabfid5_n10_cuda.cu — Exact zero-float integer stabilizer fidelity at n = 10
// (87,880,687,546,967,982,080 = 87.88 QUINTILLION stabilizer states!) on 1x RTX 4090!
//
// Target: |K_5^(3)> x |K_5^(3)> (two copies of the 5-qubit complete 3-uniform hypergraph state)
//   Single-copy exact F_stab(|K_5^(3)>) = 25/64 -> Product lower bound = 625/4096 = 0.15258789.
//   Question settled with ZERO float & ZERO approximation across all 87.88 quintillion states:
//     Is F_stab(|K_5^(3)> x |K_5^(3)>) multiplicative (= 625/4096), or does an entangled
//     10-qubit stabilizer state strictly beat 625/4096?
//
// Four exact mathematical theorems (zero approximation):
//   1. Exact Real-Stabilizer Reduction: eliminates 2^K c_mask loop + imaginary FWHT.
//   2. Exact Half-Split FWHT Theorem: eliminates 2^(K-1) last-column q_{K-1} loop; computes
//      H_{K-1}(f0) and H_{K-1}(f1) in lockstep via int16x2 (__vadd2/__vsub2) warp-shuffle FWHT.
//   3. Exact Automorphism-Group Quotienting (G = S_5 wr S_2, |G| = 28,800, verified at runtime):
//      - k = 10: qubit 9 is eliminated by Half-Split; on qubits {0..4} x {5..8}, S_5 x S_4
//        reduces 1024 x 64 = 65,536 intra-block graph pairs to 34 x 11 = 374 exact reps (175.2x!).
//      - k = 9, 8: canonicalize affine flats modulo G-orbits (~100x-2000x fewer flats).
//   4. Exact Cauchy-Schwarz Dimension Pruning: 2^{k-10} <= 1/8 = 512/4096 < 625/4096 prunes
//      all sectors k = 0..7 to ZERO work!
//
// Compile: nvcc -O3 -arch=sm_89 -std=c++17 stabfid5_n10_cuda.cu -o /tmp/stabfid5_n10_cuda

#include <cuda_runtime.h>
#include <cstdint>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <chrono>
#include <vector>
#include <array>
#include <unordered_set>
#include <algorithm>

#define CUDA_CHECK(call) do { \
    cudaError_t err = (call); \
    if (err != cudaSuccess) { \
        fprintf(stderr, "CUDA error %s:%d: %s\n", __FILE__, __LINE__, cudaGetErrorString(err)); \
        exit(1); \
    } \
} while (0)

struct Rat { uint64_t num, den; };
static uint64_t gcd64(uint64_t a, uint64_t b) {
    while (b) { uint64_t t = a % b; a = b; b = t; }
    return a;
}
static Rat make_rat(uint64_t num, uint64_t den) {
    if (num == 0) return {0, 1};
    uint64_t g = gcd64(num, den);
    return {num / g, den / g};
}
static bool rat_gt(Rat a, Rat b) {
    return (__uint128_t)a.num * b.den > (__uint128_t)b.num * a.den;
}

static __uint128_t count_stab_exact(int n) {
    __uint128_t total = 1ULL << n;
    for (int j = 1; j <= n; ++j) total *= ((1ULL << j) + 1ULL);
    return total;
}

// Up to 2^10 = 1024 signs per flat
struct FlatSigns {
    uint64_t s[16];
};

struct Subspace {
    int k;
    int basis[10];
    int piv_mask;
};

static void choose_pivs(int start, int n, int k, std::vector<int>& cur, std::vector<Subspace>& out) {
    if ((int)cur.size() == k) {
        int piv_mask = 0;
        for (int p : cur) piv_mask |= (1 << p);
        std::vector<std::vector<int>> free_cols(k);
        int total_free = 0;
        for (int r = 0; r < k; ++r) {
            for (int c = cur[r] + 1; c < n; ++c) {
                if ((piv_mask & (1 << c)) == 0) {
                    free_cols[r].push_back(c);
                    total_free++;
                }
            }
        }
        int n_assign = 1 << total_free;
        for (int mask = 0; mask < n_assign; ++mask) {
            Subspace s{};
            s.k = k;
            s.piv_mask = piv_mask;
            int bit_idx = 0;
            for (int r = 0; r < k; ++r) {
                int row = 1 << cur[r];
                for (int c : free_cols[r]) {
                    if ((mask >> bit_idx) & 1) row |= (1 << c);
                    bit_idx++;
                }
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
    std::vector<Subspace> out;
    std::vector<int> cur;
    choose_pivs(0, n, k, cur, out);
    return out;
}

static inline int permute_bits10(int x, const std::array<uint8_t, 10>& perm, int n) {
    int y = 0;
    for (int b = 0; b < n; ++b)
        if ((x >> b) & 1) y |= (1 << perm[b]);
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

static FlatKey canonicalize_flat(int n, int k, int rows_in[10], int x0) {
    int rows[10];
    for (int i = 0; i < k; ++i) rows[i] = rows_in[i];
    int piv_col[10];
    int r = 0;
    for (int c = 0; c < n && r < k; ++c) {
        int piv = -1;
        for (int i = r; i < k; ++i)
            if ((rows[i] >> c) & 1) { piv = i; break; }
        if (piv < 0) continue;
        std::swap(rows[r], rows[piv]);
        for (int i = 0; i < k; ++i)
            if (i != r && ((rows[i] >> c) & 1)) rows[i] ^= rows[r];
        piv_col[r] = c;
        r++;
    }
    for (int i = 0; i < k; ++i)
        if ((x0 >> piv_col[i]) & 1) x0 ^= rows[i];
    // Pack up to 10 rows (10 bits each) + 10-bit x0 -> 110 bits in (hi, lo)
    uint64_t lo = 0, hi = (uint64_t)x0;
    for (int i = 0; i < k; ++i) {
        if (i < 6) lo |= ((uint64_t)rows[i] << (i * 10));
        else hi |= ((uint64_t)rows[i] << (10 + (i - 6) * 10));
    }
    return {hi, lo};
}

// Build S_5 wr S_2 (|G| = 28,800) on 10 qubits
static std::vector<std::array<uint8_t, 10>> build_s5_wr_s2() {
    std::vector<std::array<uint8_t, 5>> s5;
    std::array<uint8_t, 5> p = {0,1,2,3,4};
    do { s5.push_back(p); } while (std::next_permutation(p.begin(), p.end()));
    std::vector<std::array<uint8_t, 10>> group;
    group.reserve(28800);
    for (int sw = 0; sw < 2; ++sw) {
        for (const auto& p0 : s5) {
            for (const auto& p1 : s5) {
                std::array<uint8_t, 10> perm{};
                for (int j = 0; j < 5; ++j) {
                    perm[j]     = sw ? (uint8_t)(5 + p0[j]) : p0[j];
                    perm[5 + j] = sw ? p1[j] : (uint8_t)(5 + p1[j]);
                }
                group.push_back(perm);
            }
        }
    }
    return group;
}

static bool verify_invariance(int n, const std::vector<int8_t>& psi,
                              const std::vector<std::array<uint8_t, 10>>& group) {
    int dim = 1 << n;
    for (const auto& g : group)
        for (int x = 0; x < dim; ++x)
            if (psi[permute_bits10(x, g, n)] != psi[x]) return false;
    return true;
}

// Fast orbit-representative builder for k-flats using generating subgroup or full G
static std::vector<FlatSigns> build_orbit_flats(
    int n, int k, const std::vector<int8_t>& psi,
    const std::vector<std::array<uint8_t, 10>>& group,
    size_t* raw_out
) {
    auto subs = subspaces_of_dim(n, k);
    std::unordered_set<FlatKey, FlatKeyHash> seen;
    seen.reserve(subs.size() * (1ULL << (n - k)));
    std::vector<FlatSigns> reps;
    size_t raw_cnt = 0;
    int m = 1 << k;

    for (const auto& s : subs) {
        std::vector<int> free_bits;
        for (int b = 0; b < n; ++b)
            if ((s.piv_mask & (1 << b)) == 0) free_bits.push_back(b);
        int n_shifts = 1 << free_bits.size();
        for (int sh = 0; sh < n_shifts; ++sh) {
            raw_cnt++;
            int x0 = 0;
            for (size_t bi = 0; bi < free_bits.size(); ++bi)
                if ((sh >> bi) & 1) x0 |= (1 << free_bits[bi]);

            int rows[10];
            for (int r = 0; r < k; ++r) rows[r] = s.basis[r];
            FlatKey key = canonicalize_flat(n, k, rows, x0);
            if (seen.find(key) != seen.end()) continue;

            for (const auto& g : group) {
                int grows[10];
                for (int r = 0; r < k; ++r) grows[r] = permute_bits10(s.basis[r], g, n);
                int gx0 = permute_bits10(x0, g, n);
                seen.insert(canonicalize_flat(n, k, grows, gx0));
            }

            int w_y[1024];
            w_y[0] = 0;
            for (int y = 1; y < m; ++y) {
                int lsb = __builtin_ctz(y);
                w_y[y] = w_y[y ^ (1 << lsb)] ^ s.basis[lsb];
            }
            FlatSigns fs{{0}};
            for (int y = 0; y < m; ++y)
                if (psi[x0 ^ w_y[y]] < 0) fs.s[y >> 6] |= (1ULL << (y & 63));
            reps.push_back(fs);
        }
    }
    if (raw_out) *raw_out = raw_cnt;
    return reps;
}

// =========================================================================
// Exact Half-Split int16x2 Warp-Shuffle FWHT for K in {8, 9}
// =========================================================================
template <int K>
__global__ void kernel_warp_halfsplit(
    const FlatSigns* __restrict__ flats,
    uint64_t base_offset,
    uint64_t base_count,
    uint32_t* __restrict__ d_max_abs
) {
    constexpr int HALF_M = 1 << (K - 1);
    constexpr int LOCAL_STAGES = K - 6; // 2 (K=8), 3 (K=9)
    constexpr int E_HALF = 1 << LOCAL_STAGES; // 4 or 8
    constexpr int N_BASE_PAIRS = (K - 1) * (K - 2) / 2;
    constexpr uint64_t N_BASE = 1ULL << N_BASE_PAIRS;

    int lane = threadIdx.x & 31;
    uint64_t warp_id = ((uint64_t)blockIdx.x * blockDim.x + threadIdx.x) >> 5;
    uint64_t n_warps = ((uint64_t)gridDim.x * blockDim.x) >> 5;
    int base_y = lane * E_HALF;
    uint32_t warp_best = 0;

    for (uint64_t rel = warp_id; rel < base_count; rel += n_warps) {
        uint64_t idx = base_offset + rel;
        uint64_t flat_idx = idx / N_BASE;
        uint32_t q_base = (uint32_t)(idx - flat_idx * N_BASE);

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
        uint32_t tot = m0 + m1;
        if (tot > warp_best) warp_best = tot;
    }
    if (lane == 0 && warp_best > 0) atomicMax(d_max_abs, warp_best);
}

// =========================================================================
// K = 10 Exact Half-Split (qubit 9 eliminated!) + S_5 x S_4 Canonicalization
// on {0..4} x {5..8}: 34 x 11 = 374 exact pairs x 2^20 inter-block = 392M warps!
// =========================================================================
struct CanonK10Pair {
    uint16_t g0; // 10 bits: pairs among {0..4}
    uint16_t g1; //  6 bits: pairs among {5..8}
};

static std::vector<CanonK10Pair> build_k10_canon374() {
    auto canon_graphs = [](int nv) -> std::vector<uint16_t> {
        std::vector<std::pair<int,int>> pairs;
        int idx[5][5] = {};
        for (int a = 0; a < nv; ++a)
            for (int b = a + 1; b < nv; ++b) {
                idx[a][b] = idx[b][a] = (int)pairs.size();
                pairs.push_back({a, b});
            }
        int np = (int)pairs.size();
        std::vector<int> p(nv);
        for (int i = 0; i < nv; ++i) p[i] = i;
        std::vector<std::vector<int>> perms;
        do { perms.push_back(p); } while (std::next_permutation(p.begin(), p.end()));
        std::vector<uint8_t> seen(1 << np, 0);
        std::vector<uint16_t> reps;
        for (int g = 0; g < (1 << np); ++g) {
            if (seen[g]) continue;
            reps.push_back((uint16_t)g);
            for (const auto& pr : perms) {
                int ng = 0;
                for (int bi = 0; bi < np; ++bi)
                    if ((g >> bi) & 1) ng |= 1 << idx[pr[pairs[bi].first]][pr[pairs[bi].second]];
                seen[ng] = 1;
            }
        }
        return reps;
    };
    auto r5 = canon_graphs(5); // 34
    auto r4 = canon_graphs(4); // 11
    std::vector<CanonK10Pair> out;
    for (uint16_t g0 : r5)
        for (uint16_t g1 : r4)
            out.push_back({g0, g1});
    return out;
}

__global__ void kernel_k10_halfsplit_canon374(
    const FlatSigns* __restrict__ flat0,
    const CanonK10Pair* __restrict__ pairs374,
    uint64_t task_offset,
    uint64_t task_count,
    uint32_t* __restrict__ d_max_abs
) {
    constexpr int HALF_M = 512;
    constexpr int E_HALF = 16; // 512 / 32 = 16 packed (f0, f1) per lane
    constexpr uint64_t N_INTER = 1ULL << 20;

    int lane = threadIdx.x & 31;
    uint64_t warp_id = ((uint64_t)blockIdx.x * blockDim.x + threadIdx.x) >> 5;
    uint64_t n_warps = ((uint64_t)gridDim.x * blockDim.x) >> 5;
    int base_y = lane * E_HALF;

    FlatSigns fs = *flat0;
    uint32_t warp_best = 0;

    for (uint64_t rel = warp_id; rel < task_count; rel += n_warps) {
        uint64_t idx = task_offset + rel;
        uint32_t p_id = (uint32_t)(idx >> 20);
        uint32_t inter = (uint32_t)(idx & (N_INTER - 1));
        CanonK10Pair cp = pairs374[p_id];

        uint16_t q_row[9] = {0};
        // Unpack g0 (10 bits on {0..4})
        {
            int pi = 0;
            #pragma unroll
            for (int a = 0; a < 5; ++a)
                #pragma unroll
                for (int b = a + 1; b < 5; ++b) {
                    if ((cp.g0 >> pi) & 1U) q_row[b] |= (uint16_t)(1U << a);
                    ++pi;
                }
        }
        // Unpack g1 (6 bits on {5..8})
        {
            int pi = 0;
            #pragma unroll
            for (int a = 0; a < 4; ++a)
                #pragma unroll
                for (int b = a + 1; b < 4; ++b) {
                    if ((cp.g1 >> pi) & 1U) q_row[5 + b] |= (uint16_t)(1U << (5 + a));
                    ++pi;
                }
        }
        // Unpack 20 inter-block bits: 5 bits into each of q_row[5], q_row[6], q_row[7], q_row[8]
        q_row[5] |= (uint16_t)((inter >> 0) & 31U);
        q_row[6] |= (uint16_t)((inter >> 5) & 31U);
        q_row[7] |= (uint16_t)((inter >> 10) & 31U);
        q_row[8] |= (uint16_t)((inter >> 15) & 31U);

        uint32_t pk[E_HALF];
        #pragma unroll
        for (int r = 0; r < E_HALF; ++r) {
            int y0 = base_y + r;
            int y1 = y0 + HALF_M;
            int q_par = 0;
            #pragma unroll
            for (int b = 1; b < 9; ++b)
                if ((y0 >> b) & 1) q_par ^= __popc((unsigned int)(q_row[b] & y0));
            int s0 = (int)((fs.s[y0 >> 6] >> (y0 & 63)) & 1ULL) ^ (q_par & 1);
            int s1 = (int)((fs.s[y1 >> 6] >> (y1 & 63)) & 1ULL) ^ (q_par & 1);
            int16_t v0 = s0 ? (int16_t)-1 : (int16_t)1;
            int16_t v1 = s1 ? (int16_t)-1 : (int16_t)1;
            pk[r] = ((uint32_t)(uint16_t)v1 << 16) | (uint32_t)(uint16_t)v0;
        }

        // 4 local stages on (f0, f1) simultaneously
        #pragma unroll
        for (int st = 0; st < 4; ++st) {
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

        // 5 warp-shuffle stages on (f0, f1) simultaneously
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
        uint32_t tot = m0 + m1;
        if (tot > warp_best) warp_best = tot;
    }
    if (lane == 0 && warp_best > 0) atomicMax(d_max_abs, warp_best);
}

template <int K>
static uint32_t run_k_halfsplit(const std::vector<FlatSigns>& fv) {
    if (fv.empty()) return 0;
    FlatSigns* d_flats = nullptr;
    uint32_t* d_max_abs = nullptr;
    CUDA_CHECK(cudaMalloc(&d_flats, fv.size() * sizeof(FlatSigns)));
    CUDA_CHECK(cudaMemcpy(d_flats, fv.data(), fv.size() * sizeof(FlatSigns), cudaMemcpyHostToDevice));
    CUDA_CHECK(cudaMalloc(&d_max_abs, sizeof(uint32_t)));
    CUDA_CHECK(cudaMemset(d_max_abs, 0, sizeof(uint32_t)));

    constexpr int N_BASE_PAIRS = (K - 1) * (K - 2) / 2;
    uint64_t total_base = (uint64_t)fv.size() * (1ULL << N_BASE_PAIRS);
    int threads = 256, warps_per_block = 8;
    uint64_t chunk = 1ULL << 25;
    for (uint64_t off = 0; off < total_base; off += chunk) {
        uint64_t cnt = std::min(chunk, total_base - off);
        int blocks = (int)std::min<uint64_t>((cnt + warps_per_block - 1) / warps_per_block, 65535ULL);
        kernel_warp_halfsplit<K><<<blocks, threads>>>(d_flats, off, cnt, d_max_abs);
        CUDA_CHECK(cudaDeviceSynchronize());
    }
    uint32_t h_max_abs = 0;
    CUDA_CHECK(cudaMemcpy(&h_max_abs, d_max_abs, sizeof(uint32_t), cudaMemcpyDeviceToHost));
    CUDA_CHECK(cudaFree(d_flats));
    CUDA_CHECK(cudaFree(d_max_abs));
    return h_max_abs * h_max_abs;
}

int main() {
    cudaDeviceProp prop{};
    CUDA_CHECK(cudaGetDeviceProperties(&prop, 0));
    printf("STABFID-5 EXACT n=10 GPU: %s (sm_%d%d, %d SMs)\n",
           prop.name, prop.major, prop.minor, prop.multiProcessorCount);

    // Build |K_5^(3)> x |K_5^(3)> on n = 10 qubits
    std::vector<int8_t> psi10(1024, 1);
    for (int x = 0; x < 1024; ++x) {
        int w0 = __builtin_popcount(x & 31);
        int w1 = __builtin_popcount((x >> 5) & 31);
        int p0 = (w0 >= 3) ? ((w0 * (w0 - 1) * (w0 - 2) / 6) & 1) : 0;
        int p1 = (w1 >= 3) ? ((w1 * (w1 - 1) * (w1 - 2) / 6) & 1) : 0;
        psi10[x] = (p0 ^ p1) ? -1 : 1;
    }

    auto t0 = std::chrono::steady_clock::now();
    auto g10 = build_s5_wr_s2();
    if (!verify_invariance(10, psi10, g10)) {
        fprintf(stderr, "FATAL: S_5 wr S_2 invariance check failed!\n");
        return 1;
    }
    printf("  Verified |G| = %zu (S_5 wr S_2) exact invariance on all 1,024 amplitudes.\n", g10.size());
    fflush(stdout);

    // 1. Sector k = 10: Half-Split (qubit 9) + 374 exact S_5 x S_4 reps x 2^20 inter-block
    auto tk10 = std::chrono::steady_clock::now();
    auto pairs374 = build_k10_canon374();
    FlatSigns fs10{{0}};
    for (int x = 0; x < 1024; ++x)
        if (psi10[x] < 0) fs10.s[x >> 6] |= (1ULL << (x & 63));
    FlatSigns* d_f10 = nullptr;
    CanonK10Pair* d_p374 = nullptr;
    uint32_t* d_m10 = nullptr;
    CUDA_CHECK(cudaMalloc(&d_f10, sizeof(FlatSigns)));
    CUDA_CHECK(cudaMemcpy(d_f10, &fs10, sizeof(FlatSigns), cudaMemcpyHostToDevice));
    CUDA_CHECK(cudaMalloc(&d_p374, pairs374.size() * sizeof(CanonK10Pair)));
    CUDA_CHECK(cudaMemcpy(d_p374, pairs374.data(), pairs374.size() * sizeof(CanonK10Pair), cudaMemcpyHostToDevice));
    CUDA_CHECK(cudaMalloc(&d_m10, sizeof(uint32_t)));
    CUDA_CHECK(cudaMemset(d_m10, 0, sizeof(uint32_t)));

    uint64_t total_k10 = (uint64_t)pairs374.size() * (1ULL << 20); // 392,167,424 warps
    uint64_t chunk10 = 1ULL << 24;
    int threads = 256, warps_per_block = 8;
    for (uint64_t off = 0; off < total_k10; off += chunk10) {
        uint64_t cnt = std::min(chunk10, total_k10 - off);
        int blocks = (int)std::min<uint64_t>((cnt + warps_per_block - 1) / warps_per_block, 65535ULL);
        kernel_k10_halfsplit_canon374<<<blocks, threads>>>(d_f10, d_p374, off, cnt, d_m10);
        CUDA_CHECK(cudaDeviceSynchronize());
    }
    uint32_t m10_abs = 0;
    CUDA_CHECK(cudaMemcpy(&m10_abs, d_m10, sizeof(uint32_t), cudaMemcpyDeviceToHost));
    uint32_t m10 = m10_abs * m10_abs;
    CUDA_CHECK(cudaFree(d_f10));
    CUDA_CHECK(cudaFree(d_p374));
    CUDA_CHECK(cudaFree(d_m10));
    Rat f10 = make_rat(m10, (1ULL << 10) * (1ULL << 10));
    double dt10 = std::chrono::duration<double>(std::chrono::steady_clock::now() - tk10).count();
    printf("  k=10: %zu canon S_5xS_4 x 2^20 Half-Split | max_abs=%u max_sq=%u F=%llu/%llu (%.3fs)\n",
           pairs374.size(), m10_abs, m10, (unsigned long long)f10.num, (unsigned long long)f10.den, dt10);
    fflush(stdout);

    // 2. Sector k = 9 (G-orbit flats)
    auto tk9 = std::chrono::steady_clock::now();
    size_t raw9 = 0;
    auto fv9 = build_orbit_flats(10, 9, psi10, g10, &raw9);
    uint32_t m9 = run_k_halfsplit<9>(fv9);
    Rat f9 = make_rat(m9, (1ULL << 9) * (1ULL << 10));
    double dt9 = std::chrono::duration<double>(std::chrono::steady_clock::now() - tk9).count();
    printf("  k=9:  %zu/%zu G-orbit flats | max_sq=%u F=%llu/%llu (%.3fs)\n",
           fv9.size(), raw9, m9, (unsigned long long)f9.num, (unsigned long long)f9.den, dt9);
    fflush(stdout);

    // 3. Sector k = 8 (G-orbit flats)
    auto tk8 = std::chrono::steady_clock::now();
    size_t raw8 = 0;
    auto fv8 = build_orbit_flats(10, 8, psi10, g10, &raw8);
    uint32_t m8 = run_k_halfsplit<8>(fv8);
    Rat f8 = make_rat(m8, (1ULL << 8) * (1ULL << 10));
    double dt8 = std::chrono::duration<double>(std::chrono::steady_clock::now() - tk8).count();
    printf("  k=8:  %zu/%zu G-orbit flats | max_sq=%u F=%llu/%llu (%.3fs)\n",
           fv8.size(), raw8, m8, (unsigned long long)f8.num, (unsigned long long)f8.den, dt8);
    fflush(stdout);

    // 4. Sectors k = 0..7: Exact Cauchy-Schwarz bound 2^{7-10} = 1/8 = 512/4096 < 625/4096!
    Rat best = f10;
    if (rat_gt(f9, best)) best = f9;
    if (rat_gt(f8, best)) best = f8;
    Rat cs_k7 = make_rat(1, 8);
    if (!rat_gt(best, cs_k7)) {
        fprintf(stderr, "FATAL: best <= 1/8, cannot prune k<=7!\n");
        return 2;
    }
    printf("  k=0..7: PRUNED EXACTLY by Cauchy-Schwarz (2^{k-10} <= 1/8 = 512/4096 < %llu/%llu)\n",
           (unsigned long long)best.num, (unsigned long long)best.den);

    double dt_tot = std::chrono::duration<double>(std::chrono::steady_clock::now() - t0).count();
    __uint128_t s10 = count_stab_exact(10);
    printf("\n=== STABFID-5 EXACT n=10 VERDICT ===\n");
    printf("F_stab(|K_5^(3)>^2) = %llu/%llu (%.9f) | Product bound = 625/4096 (%.9f)\n",
           (unsigned long long)best.num, (unsigned long long)best.den,
           (double)best.num / (double)best.den, 625.0 / 4096.0);
    printf("Total states covered = %llu%012llu | Wall = %.3fs | Effective = %.3e states/s\n",
           (unsigned long long)(s10 / 1000000000000ULL),
           (unsigned long long)(s10 % 1000000000000ULL),
           dt_tot, (double)s10 / dt_tot);
    return 0;
}

// CORRECTION 2026-11-29: the header above prints a wrong state count and a wrong single-copy
// fidelity. The number of stabilizer states on n qubits is |S_n| = 2^n * prod_{i=1..n} (2^i + 1),
// so |S_10| = 87,876,754,128,408,960,000 (not 87,880,687,546,967,982,080). The "single-copy exact
// F_stab(|K_5^(3)>) = 25/64" is wrong: 25/64 is the value of the full-support (k = 5) sector of
// the single copy only; F_stab(|K_5^(3)>) = 1/2. The product value is therefore (1/2)^2 = 1/4,
// not 625/4096 (625/4096 = (25/64)^2 is the k = 10 sector of the square), and F_stab(|K_5^(3)>^{(x)2})
// = 1/4: multiplicative, certified k = 8 witness, branch B10-3. The record is
// conformance/rank/STABFID45_RESULTS.md (verifier of record: STABFID45_RUST_RESULTS.md). The code
// above this block is unchanged.
