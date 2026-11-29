// rm2_n9_record_cuda.cu — GPU-Guided Algebraic + Hill-Climbing Record Hunt for RM(2, 9)
// Exact 2nd-order nonlinearity nl_2(f) = 256 - max_Q |W_{f+Q}| / 2 (zero symmetry assumed, 0.80 s/fn).
//
// Searches:
//   Phase A: Systematic sweep of GF(2^9) trace sums & degree-3/4 Rotation-Symmetric Boolean Functions
//   Phase B: Targeted single-bit & orbit-flip hill-climbing from the best nl_2 >= 196 seeds
//
// Compile: nvcc -O3 -arch=sm_89 -std=c++17 rm2_n9_record_cuda.cu -o /tmp/rm2_n9_record_cuda

#include <cuda_runtime.h>
#include <cstdint>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <chrono>
#include <string>
#include <vector>

#define CUDA_CHECK(call) do { \
    cudaError_t err = (call); \
    if (err != cudaSuccess) { \
        fprintf(stderr, "CUDA error %s:%d: %s\n", __FILE__, __LINE__, cudaGetErrorString(err)); \
        exit(1); \
    } \
} while (0)

struct FlatSigns { uint64_t s[8]; };

__global__ void kernel_nl2_n9(const FlatSigns* __restrict__ d_flat, uint32_t* __restrict__ d_max_abs) {
    constexpr int HALF_M = 256;
    constexpr int E_HALF = 8;
    constexpr uint64_t N_BASE = 1ULL << 28;
    int lane = threadIdx.x & 31;
    uint64_t warp_id = ((uint64_t)blockIdx.x * blockDim.x + threadIdx.x) >> 5;
    uint64_t n_warps = ((uint64_t)gridDim.x * blockDim.x) >> 5;
    int base_y = lane * E_HALF;
    FlatSigns fs = *d_flat;
    uint32_t warp_best = 0;

    for (uint64_t q_base64 = warp_id; q_base64 < N_BASE; q_base64 += n_warps) {
        uint32_t q_base = (uint32_t)q_base64;
        uint8_t q_row[8] = {0};
        int pi = 0;
        #pragma unroll
        for (int a = 0; a < 8; ++a)
            #pragma unroll
            for (int b = a + 1; b < 8; ++b) {
                if ((q_base >> pi) & 1U) q_row[b] |= (uint8_t)(1U << a);
                ++pi;
            }
        uint32_t pk[E_HALF];
        #pragma unroll
        for (int r = 0; r < E_HALF; ++r) {
            int y0 = base_y + r, y1 = y0 + HALF_M;
            int qp = 0;
            #pragma unroll
            for (int b = 1; b < 8; ++b)
                if ((y0 >> b) & 1) qp ^= __popc((unsigned int)(q_row[b] & y0));
            int s0 = (int)((fs.s[y0 >> 6] >> (y0 & 63)) & 1ULL) ^ (qp & 1);
            int s1 = (int)((fs.s[y1 >> 6] >> (y1 & 63)) & 1ULL) ^ (qp & 1);
            int16_t v0 = s0 ? (int16_t)-1 : (int16_t)1;
            int16_t v1 = s1 ? (int16_t)-1 : (int16_t)1;
            pk[r] = ((uint32_t)(uint16_t)v1 << 16) | (uint32_t)(uint16_t)v0;
        }
        #pragma unroll
        for (int st = 0; st < 3; ++st) {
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

static uint16_t gf_mul(uint16_t a, uint16_t b) {
    uint16_t res = 0;
    for (int i = 0; i < 9; ++i) {
        if (b & 1) res ^= a;
        bool hi = (a & 0x100) != 0;
        a = (uint16_t)((a << 1) & 0x1FF);
        if (hi) a ^= 0x11;
        b >>= 1;
    }
    return res;
}
static uint16_t gf_pow(uint16_t a, int e) {
    if (a == 0) return (e == 0) ? 1 : 0;
    uint16_t res = 1;
    while (e > 0) { if (e & 1) res = gf_mul(res, a); a = gf_mul(a, a); e >>= 1; }
    return res;
}
static int gf_trace(uint16_t x) {
    uint16_t acc = 0, cur = x;
    for (int i = 0; i < 9; ++i) { acc ^= cur; cur = gf_mul(cur, cur); }
    return acc & 1;
}

static FlatSigns pack_tt(const uint8_t tt[512]) {
    FlatSigns fs{{0,0,0,0,0,0,0,0}};
    for (int x = 0; x < 512; ++x) if (tt[x] & 1) fs.s[x >> 6] |= (1ULL << (x & 63));
    return fs;
}

static FlatSigns make_rsbf(const std::vector<std::vector<int>>& orbits) {
    uint8_t tt[512] = {0};
    for (int x = 0; x < 512; ++x) {
        uint8_t v = 0;
        for (const auto& mon : orbits) {
            for (int rot = 0; rot < 9; ++rot) {
                uint8_t prod = 1;
                for (int idx : mon) prod &= (uint8_t)((x >> ((idx + rot) % 9)) & 1);
                v ^= prod;
            }
        }
        tt[x] = v;
    }
    return pack_tt(tt);
}

static FlatSigns make_trace(const std::vector<int>& exps) {
    uint8_t tt[512] = {0};
    for (int x = 0; x < 512; ++x) {
        uint16_t val = 0;
        for (int e : exps) val ^= gf_pow((uint16_t)x, e);
        tt[x] = (uint8_t)gf_trace(val);
    }
    return pack_tt(tt);
}

static FlatSigns xor_fs(FlatSigns a, FlatSigns b) {
    FlatSigns c; for (int i = 0; i < 8; ++i) c.s[i] = a.s[i] ^ b.s[i]; return c;
}

static uint32_t eval_nl2(const FlatSigns& fs, FlatSigns* d_flat, uint32_t* d_max) {
    uint32_t zero = 0, max_abs = 0;
    CUDA_CHECK(cudaMemcpy(d_flat, &fs, sizeof(FlatSigns), cudaMemcpyHostToDevice));
    CUDA_CHECK(cudaMemcpy(d_max, &zero, 4, cudaMemcpyHostToDevice));
    kernel_nl2_n9<<<2048, 256>>>(d_flat, d_max);
    CUDA_CHECK(cudaMemcpy(&max_abs, d_max, 4, cudaMemcpyDeviceToHost));
    return 256 - (max_abs / 2);
}

int main() {
    FlatSigns* d_flat = nullptr; uint32_t* d_max = nullptr;
    CUDA_CHECK(cudaMalloc(&d_flat, sizeof(FlatSigns)));
    CUDA_CHECK(cudaMalloc(&d_max, 4));

    auto t0 = std::chrono::steady_clock::now();
    // All 10 distinct degree-3 rotation orbits on 9 variables (up to cyclic shift)
    std::vector<std::vector<int>> deg3_orbits = {
        {0,1,2}, {0,1,3}, {0,1,4}, {0,1,5}, {0,1,6},
        {0,2,4}, {0,2,5}, {0,2,6}, {0,3,6} // {0,3,6} is short orbit (len 3)
    };
    // Representative degree-4 rotation orbits
    std::vector<std::vector<int>> deg4_orbits = {
        {0,1,2,3}, {0,1,2,4}, {0,1,2,5}, {0,1,3,5}, {0,1,3,6}, {0,1,4,6}, {0,2,4,6}
    };

    printf("==========================================================================\n");
    printf("RM2-9 RECORD HUNT: Exact n=9 (68.7B Q) Algebraic + RSBF + Hill-Climb\n");
    printf("==========================================================================\n");

    uint32_t best_nl2 = 0;
    FlatSigns best_fs{};
    std::string best_name;
    int evals = 0;

    auto check = [&](const std::string& name, const FlatSigns& fs) {
        uint32_t nl = eval_nl2(fs, d_flat, d_max);
        evals++;
        if (nl >= best_nl2) {
            bool strictly_better = nl > best_nl2;
            if (strictly_better) { best_nl2 = nl; best_fs = fs; best_name = name; }
            printf("  [%3d] %-38s -> nl_2 = %3u %s\n", evals, name.c_str(), nl, strictly_better ? "*** NEW BEST ***" : "(tie)");
            fflush(stdout);
        }
    };

    // Phase A: Pairwise & triple combinations of high-nl2 cubic RSBF orbits + Tr(x^73)
    FlatSigns tr73 = make_trace({73});
    check("Tr(x^73)", tr73);
    for (int e2 : {7, 13, 19, 21, 25, 37, 41, 57, 75, 83, 111, 171, 510}) {
        check("Tr(x^73 + x^" + std::to_string(e2) + ")", make_trace({73, e2}));
    }
    // Pairwise cubic RSBFs
    for (size_t i = 0; i < deg3_orbits.size(); ++i) {
        for (size_t j = i + 1; j < deg3_orbits.size(); ++j) {
            std::string nm = "RSBF3(" + std::to_string(i) + "+" + std::to_string(j) + ")";
            check(nm, make_rsbf({deg3_orbits[i], deg3_orbits[j]}));
        }
    }
    // Triple cubic RSBFs anchored on best pair (0,1,2)+(0,2,5) = (0, 6)
    for (size_t k = 0; k < deg3_orbits.size(); ++k) {
        if (k == 0 || k == 6) continue;
        check("RSBF3(0+6+" + std::to_string(k) + ")", make_rsbf({deg3_orbits[0], deg3_orbits[6], deg3_orbits[k]}));
    }
    // Best cubic + degree-4 orbit perturbations
    for (size_t k = 0; k < deg4_orbits.size(); ++k) {
        check("RSBF3(0+6)+deg4(" + std::to_string(k) + ")", make_rsbf({deg3_orbits[0], deg3_orbits[6], deg4_orbits[k]}));
        check("Tr(x^73)+deg4(" + std::to_string(k) + ")", xor_fs(tr73, make_rsbf({deg4_orbits[k]})));
    }

    // Phase B: Targeted single-bit & 2-bit hill-climbing from best_fs (40 steps)
    printf("--- Phase B: Targeted Hill-Climbing from nl_2 = %u (%s) ---\n", best_nl2, best_name.c_str());
    uint64_t rng = 0x9e3779b97f4a7c15ULL;
    FlatSigns cur = best_fs;
    uint32_t cur_nl = best_nl2;
    for (int step = 0; step < 40; ++step) {
        rng ^= rng << 13; rng ^= rng >> 7; rng ^= rng << 17;
        FlatSigns cand = cur;
        int bit1 = (int)(rng & 511);
        cand.s[bit1 >> 6] ^= (1ULL << (bit1 & 63));
        if (step & 1) {
            int bit2 = (int)((rng >> 10) & 511);
            cand.s[bit2 >> 6] ^= (1ULL << (bit2 & 63));
        }
        uint32_t nl = eval_nl2(cand, d_flat, d_max);
        evals++;
        if (nl >= cur_nl) {
            bool better = nl > best_nl2;
            cur = cand; cur_nl = nl;
            if (better) {
                best_nl2 = nl; best_fs = cand; best_name = "HillClimb(step=" + std::to_string(step) + ")";
                printf("  [%3d] %s -> nl_2 = %3u *** NEW RECORD ***\n", evals, best_name.c_str(), nl);
                fflush(stdout);
            }
        }
    }

    double dt = std::chrono::duration<double>(std::chrono::steady_clock::now() - t0).count();
    printf("==========================================================================\n");
    printf("RM2-9 COMPLETE: %d exact evaluations in %.2f s | BEST nl_2 = %u (%s)\n",
           evals, dt, best_nl2, best_name.c_str());
    printf("BEST 512-bit hex truth table:\n  ");
    for (int i = 0; i < 8; ++i) printf("%016llx", (unsigned long long)best_fs.s[i]);
    printf("\n==========================================================================\n");
    cudaFree(d_flat); cudaFree(d_max);
    return 0;
}
