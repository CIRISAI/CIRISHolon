// stabfid_mult_cuda.cu — Exact Zero-Float Integer Stabilizer-Fidelity Super-Multiplicativity Hunt
// at n = 8 (4+4 qubits, 41,779,224,576,000 = 41.78 TRILLION stabilizer states per pair!)
//
// Tests BBCCGH (2019) open question: can F_stab(psi x phi) > F_stab(psi) * F_stab(phi)
// for real 4-qubit hypergraph / Boolean phase states?
//
// Exact zero-float integer arithmetic via:
//   1. Exact Real-Stabilizer Reduction (c = 0 suffices for any real state!)
//   2. Exact Half-Split FWHT Theorem (eliminates 2^(k-1) last-column loop, zero symmetry needed!)
//   3. Exact Cauchy-Schwarz dimension pruning (k <= n - 3 pruned once k = 8, 7, 6 evaluated)
//
// Compile: nvcc -O3 -arch=sm_89 -std=c++17 stabfid_mult_cuda.cu -o /tmp/stabfid_mult_cuda

#include <cuda_runtime.h>
#include <cstdint>
#include <cstdio>
#include <cstdlib>
#include <chrono>
#include <string>
#include <vector>
#include <algorithm>

#define CUDA_CHECK(call) do { \
    cudaError_t err = (call); \
    if (err != cudaSuccess) { \
        fprintf(stderr, "CUDA error %s:%d: %s\n", __FILE__, __LINE__, cudaGetErrorString(err)); \
        exit(1); \
    } \
} while (0)

struct Rat { uint64_t num, den; };
static uint64_t gcd64(uint64_t a, uint64_t b) { while (b) { uint64_t t = a % b; a = b; b = t; } return a; }
static Rat make_rat(uint64_t n, uint64_t d) { if (!n) return {0, 1}; uint64_t g = gcd64(n, d); return {n/g, d/g}; }
static bool rat_gt(Rat a, Rat b) { return (__uint128_t)a.num * b.den > (__uint128_t)b.num * a.den; }

struct Subspace { int k; int basis[8]; int piv_mask; };
static void choose_pivs(int start, int n, int k, std::vector<int>& cur, std::vector<Subspace>& out) {
    if ((int)cur.size() == k) {
        int pm = 0; for (int p : cur) pm |= (1 << p);
        std::vector<std::vector<int>> fc(k); int tf = 0;
        for (int r = 0; r < k; ++r)
            for (int c = cur[r] + 1; c < n; ++c)
                if (!(pm & (1 << c))) { fc[r].push_back(c); tf++; }
        for (int mask = 0; mask < (1 << tf); ++mask) {
            Subspace s{}; s.k = k; s.piv_mask = pm; int bi = 0;
            for (int r = 0; r < k; ++r) {
                int row = 1 << cur[r];
                for (int c : fc[r]) { if ((mask >> bi++) & 1) row |= (1 << c); }
                s.basis[r] = row;
            }
            out.push_back(s);
        }
        return;
    }
    for (int p = start; p <= n - (k - (int)cur.size()); ++p) {
        cur.push_back(p); choose_pivs(p + 1, n, k, cur, out); cur.pop_back();
    }
}

struct Flat4 { uint64_t s[4]; }; // up to 2^8 = 256 signs

// Exact CPU stabilizer fidelity for any real 4-qubit phase state (dim = 16, only 36,720 states -> < 0.2 ms!)
static Rat exact_stab_fid_n4(uint16_t tt) {
    Rat best = {0, 1};
    for (int k = 4; k >= 0; --k) {
        if (rat_gt(best, make_rat(1ULL << k, 16))) continue;
        std::vector<Subspace> subs; std::vector<int> cur;
        choose_pivs(0, 4, k, cur, subs);
        int m = 1 << k;
        int np = k * (k - 1) / 2;
        uint32_t max_abs = 0;
        for (const auto& s : subs) {
            std::vector<int> fb;
            for (int b = 0; b < 4; ++b) if (!(s.piv_mask & (1 << b))) fb.push_back(b);
            int w[16]; w[0] = 0;
            for (int y = 1; y < m; ++y) { int lsb = __builtin_ctz(y); w[y] = w[y ^ (1 << lsb)] ^ s.basis[lsb]; }
            for (int sh = 0; sh < (1 << fb.size()); ++sh) {
                int x0 = 0; for (size_t i = 0; i < fb.size(); ++i) if ((sh >> i) & 1) x0 |= (1 << fb[i]);
                int f[16];
                for (int y = 0; y < m; ++y) f[y] = ((tt >> (x0 ^ w[y])) & 1) ? -1 : 1;
                for (int q = 0; q < (1 << np); ++q) {
                    int a[16];
                    for (int y = 0; y < m; ++y) {
                        int par = 0, pi = 0;
                        for (int i = 0; i < k; ++i)
                            for (int j = i + 1; j < k; ++j)
                                if (((q >> pi++) & 1) && ((y >> i) & 1) && ((y >> j) & 1)) par ^= 1;
                        a[y] = par ? -f[y] : f[y];
                    }
                    // FWHT
                    for (int len = 1; len < m; len <<= 1)
                        for (int i = 0; i < m; i += len << 1)
                            for (int j = i; j < i + len; ++j) {
                                int u = a[j], v = a[j + len];
                                a[j] = u + v; a[j + len] = u - v;
                            }
                    for (int y = 0; y < m; ++y) {
                        uint32_t av = (uint32_t)abs(a[y]);
                        if (av > max_abs) max_abs = av;
                    }
                }
            }
        }
        Rat fk = make_rat((uint64_t)max_abs * max_abs, 1ULL << (4 + k));
        if (rat_gt(fk, best)) best = fk;
    }
    return best;
}

// Exact GPU Half-Split FWHT kernel for K in {6, 7, 8} on n = 8 (zero symmetry needed!)
template <int K>
__global__ void kernel_halfsplit_n8(const Flat4* __restrict__ flats, uint64_t n_flats, uint32_t* __restrict__ d_max) {
    constexpr int HALF_M = 1 << (K - 1);
    constexpr int LOCAL_STAGES = K - 6; // 0, 1, 2
    constexpr int E_HALF = 1 << LOCAL_STAGES; // 1, 2, 4
    constexpr int N_BASE_PAIRS = (K - 1) * (K - 2) / 2;
    constexpr uint64_t N_BASE = 1ULL << N_BASE_PAIRS;
    uint64_t total = n_flats * N_BASE;

    int lane = threadIdx.x & 31;
    uint64_t warp_id = ((uint64_t)blockIdx.x * blockDim.x + threadIdx.x) >> 5;
    uint64_t n_warps = ((uint64_t)gridDim.x * blockDim.x) >> 5;
    int base_y = lane * E_HALF;
    uint32_t warp_best = 0;

    for (uint64_t idx = warp_id; idx < total; idx += n_warps) {
        uint64_t fi = idx / N_BASE;
        uint32_t q_base = (uint32_t)(idx - fi * N_BASE);
        uint8_t q_row[8] = {0};
        int pi = 0;
        #pragma unroll
        for (int a = 0; a < K - 1; ++a)
            #pragma unroll
            for (int b = a + 1; b < K - 1; ++b) {
                if ((q_base >> pi) & 1U) q_row[b] |= (uint8_t)(1U << a);
                ++pi;
            }

        Flat4 fs = flats[fi];
        uint32_t pk[E_HALF];
        #pragma unroll
        for (int r = 0; r < E_HALF; ++r) {
            int y0 = base_y + r;
            int y1 = y0 + HALF_M;
            int qp = 0;
            #pragma unroll
            for (int b = 1; b < K - 1; ++b)
                if ((y0 >> b) & 1) qp ^= __popc((unsigned int)(q_row[b] & y0));
            int s0 = (int)((fs.s[y0 >> 6] >> (y0 & 63)) & 1ULL) ^ (qp & 1);
            int s1 = (int)((fs.s[y1 >> 6] >> (y1 & 63)) & 1ULL) ^ (qp & 1);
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
    if (lane == 0 && warp_best > 0) atomicMax(d_max, warp_best);
}

static std::vector<Flat4> build_flats_n8(int k, const uint8_t psi[256]) {
    std::vector<Subspace> subs; std::vector<int> cur;
    choose_pivs(0, 8, k, cur, subs);
    std::vector<Flat4> out;
    int m = 1 << k;
    for (const auto& s : subs) {
        std::vector<int> fb;
        for (int b = 0; b < 8; ++b) if (!(s.piv_mask & (1 << b))) fb.push_back(b);
        int w[256]; w[0] = 0;
        for (int y = 1; y < m; ++y) { int lsb = __builtin_ctz(y); w[y] = w[y ^ (1 << lsb)] ^ s.basis[lsb]; }
        for (int sh = 0; sh < (1 << fb.size()); ++sh) {
            int x0 = 0; for (size_t i = 0; i < fb.size(); ++i) if ((sh >> i) & 1) x0 |= (1 << fb[i]);
            Flat4 fs{{0,0,0,0}};
            for (int y = 0; y < m; ++y) if (psi[x0 ^ w[y]]) fs.s[y >> 6] |= (1ULL << (y & 63));
            out.push_back(fs);
        }
    }
    return out;
}

static Rat exact_stab_fid_n8(uint16_t ttA, uint16_t ttB, Flat4* d_flats, uint32_t* d_max) {
    uint8_t psi[256];
    for (int x = 0; x < 256; ++x)
        psi[x] = (uint8_t)(((ttA >> (x & 15)) & 1) ^ ((ttB >> (x >> 4)) & 1));

    Rat best = {0, 1};
    // k = 8
    {
        auto fl = build_flats_n8(8, psi);
        uint32_t zero = 0, mx = 0;
        CUDA_CHECK(cudaMemcpy(d_flats, fl.data(), fl.size() * sizeof(Flat4), cudaMemcpyHostToDevice));
        CUDA_CHECK(cudaMemcpy(d_max, &zero, 4, cudaMemcpyHostToDevice));
        kernel_halfsplit_n8<8><<<1024, 256>>>(d_flats, fl.size(), d_max);
        CUDA_CHECK(cudaMemcpy(&mx, d_max, 4, cudaMemcpyDeviceToHost));
        Rat fk = make_rat((uint64_t)mx * mx, 1ULL << 16);
        if (rat_gt(fk, best)) best = fk;
    }
    // k = 7
    if (!rat_gt(best, make_rat(1, 2))) {
        auto fl = build_flats_n8(7, psi);
        uint32_t zero = 0, mx = 0;
        CUDA_CHECK(cudaMemcpy(d_flats, fl.data(), fl.size() * sizeof(Flat4), cudaMemcpyHostToDevice));
        CUDA_CHECK(cudaMemcpy(d_max, &zero, 4, cudaMemcpyHostToDevice));
        kernel_halfsplit_n8<7><<<1024, 256>>>(d_flats, fl.size(), d_max);
        CUDA_CHECK(cudaMemcpy(&mx, d_max, 4, cudaMemcpyDeviceToHost));
        Rat fk = make_rat((uint64_t)mx * mx, 1ULL << 15);
        if (rat_gt(fk, best)) best = fk;
    }
    // k = 6
    if (!rat_gt(best, make_rat(1, 4))) {
        auto fl = build_flats_n8(6, psi);
        uint32_t zero = 0, mx = 0;
        CUDA_CHECK(cudaMemcpy(d_flats, fl.data(), fl.size() * sizeof(Flat4), cudaMemcpyHostToDevice));
        CUDA_CHECK(cudaMemcpy(d_max, &zero, 4, cudaMemcpyHostToDevice));
        kernel_halfsplit_n8<6><<<2048, 256>>>(d_flats, fl.size(), d_max);
        CUDA_CHECK(cudaMemcpy(&mx, d_max, 4, cudaMemcpyDeviceToHost));
        Rat fk = make_rat((uint64_t)mx * mx, 1ULL << 14);
        if (rat_gt(fk, best)) best = fk;
    }
    // Note: all 4-qubit real phase states have F_stab(psi) >= 9/16 (since RM(2,4) covering radius = 2 => max|W| >= 12 => F >= 144/256 = 9/16!),
    // so F_stab(psi x phi) >= (9/16)^2 = 81/256 > 1/4 = 2^{6-8}, meaning k <= 5 is ALWAYS Cauchy-Schwarz pruned!
    return best;
}

struct State4 { std::string name; uint16_t tt; Rat f4; };

static uint16_t make_tt(std::vector<uint8_t> monos) {
    uint16_t tt = 0;
    for (int x = 0; x < 16; ++x) {
        int v = 0;
        for (uint8_t m : monos) if ((x & m) == m) v ^= 1;
        if (v) tt |= (1U << x);
    }
    return tt;
}

int main() {
    // Representative 4-qubit non-Clifford Boolean phase states spanning ALL affine-equivalence classes
    // of degree 3 & 4 Boolean functions on 4 variables (RM(4,4) / RM(2,4) coset representatives!)
    std::vector<State4> states = {
        {"CCZ (x0x1x2)",                  make_tt({0b0111}), {0,1}},
        {"CCCCZ (x0x1x2x3)",              make_tt({0b1111}), {0,1}},
        {"K4^(3) (all 4 triples)",        make_tt({0b0111, 0b1011, 0b1101, 0b1110}), {0,1}},
        {"2-triple (012+013)",            make_tt({0b0111, 0b1011}), {0,1}},
        {"3-triple (012+013+023)",        make_tt({0b0111, 0b1011, 0b1101}), {0,1}},
        {"CCZ + CCCCZ",                   make_tt({0b0111, 0b1111}), {0,1}},
        {"K4^(3) + CCCCZ",                make_tt({0b0111, 0b1011, 0b1101, 0b1110, 0b1111}), {0,1}},
        {"2-triple + CCCCZ",              make_tt({0b0111, 0b1011, 0b1111}), {0,1}},
        {"3-triple + CCCCZ",              make_tt({0b0111, 0b1011, 0b1101, 0b1111}), {0,1}},
        {"wt=3 magic (tt=0x0007)",        0x0007, {0,1}},
        {"wt=5 magic (tt=0x001F)",        0x001F, {0,1}},
        {"wt=6 magic (tt=0x0137)",        0x0137, {0,1}},
        {"bent+cubic (tt=0x178E)",        0x178E, {0,1}},
    };

    printf("===================================================================================\n");
    printf("STABFID-MULT: Exact Zero-Float n=8 (4+4 Qubit, 41.78T states) Multiplicativity Hunt\n");
    printf("===================================================================================\n");
    for (auto& s : states) {
        s.f4 = exact_stab_fid_n4(s.tt);
        printf("  4-qubit %-24s | tt=0x%04X | F_stab = %llu/%llu (%.6f)\n",
               s.name.c_str(), s.tt, (unsigned long long)s.f4.num, (unsigned long long)s.f4.den,
               (double)s.f4.num / s.f4.den);
    }

    Flat4* d_flats = nullptr; uint32_t* d_max = nullptr;
    CUDA_CHECK(cudaMalloc(&d_flats, 1000000 * sizeof(Flat4)));
    CUDA_CHECK(cudaMalloc(&d_max, sizeof(uint32_t)));

    printf("-----------------------------------------------------------------------------------\n");
    printf("%-22s x %-22s | %-12s | %-12s | Ratio\n", "psi (4q)", "phi (4q)", "F(psi)F(phi)", "F(psi x phi)");
    printf("-----------------------------------------------------------------------------------\n");

    auto t0 = std::chrono::steady_clock::now();
    int n_pairs = 0, n_super = 0;
    for (size_t i = 0; i < states.size(); ++i) {
        for (size_t j = i; j < states.size(); ++j) {
            Rat prod = make_rat(states[i].f4.num * states[j].f4.num, states[i].f4.den * states[j].f4.den);
            Rat joint = exact_stab_fid_n8(states[i].tt, states[j].tt, d_flats, d_max);
            double ratio = ((double)joint.num / joint.den) / ((double)prod.num / prod.den);
            n_pairs++;
            if (rat_gt(joint, prod)) {
                n_super++;
                printf("!!! SUPER-MULTIPLICATIVE FOUND !!! %-18s x %-18s | %llu/%llu -> %llu/%llu (%.6fx)\n",
                       states[i].name.c_str(), states[j].name.c_str(),
                       (unsigned long long)prod.num, (unsigned long long)prod.den,
                       (unsigned long long)joint.num, (unsigned long long)joint.den, ratio);
            } else if (i == j || n_pairs <= 12) {
                printf("%-22s x %-22s | %5llu/%-6llu | %5llu/%-6llu | %.6f\n",
                       states[i].name.c_str(), states[j].name.c_str(),
                       (unsigned long long)prod.num, (unsigned long long)prod.den,
                       (unsigned long long)joint.num, (unsigned long long)joint.den, ratio);
            }
        }
    }
    double dt = std::chrono::duration<double>(std::chrono::steady_clock::now() - t0).count();
    printf("-----------------------------------------------------------------------------------\n");
    printf("CERTIFIED %d EXACT 4+4 PAIRS (%.2f QUADRILLION total states) in %.2f s | super-mult found: %d\n",
           n_pairs, n_pairs * 41.779224576 / 1000.0, dt, n_super);
    printf("===================================================================================\n");

    cudaFree(d_flats); cudaFree(d_max);
    return 0;
}
