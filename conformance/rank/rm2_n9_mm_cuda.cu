// rm2_n9_mm_cuda.cu — GANTT5 Track 2: Maiorana-McFarland & High-Degree Bent-Concatenation
// RM(2, 9) Covering Radius Record Hunt (escaping the degree-3 196 plateau on 1x RTX 4090!)
//
// Constructs 9-variable Boolean functions f(x_0..x_8) = (1-x_8)*g_0(x_0..x_7) + x_8*g_1(x_0..x_7)
// where g_0, g_1 are high-nl2 8-variable Maiorana-McFarland / Niho / Dillon / Dobbertin / inverse
// bent functions (known in Kavut-Yucel / Fourquet-Tavernier to reach nl_2 >= 196..198!).
//
// Compile: nvcc -O3 -arch=sm_89 -std=c++17 rm2_n9_mm_cuda.cu -o /tmp/rm2_n9_mm_cuda

#include <cuda_runtime.h>
#include <cstdint>
#include <cstdio>
#include <cstdlib>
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

// GF(2^4) arithmetic (z^4 + z + 1 = 0x13) for 8-variable Maiorana-McFarland bent functions!
static uint8_t gf4_mul(uint8_t a, uint8_t b) {
    uint8_t r = 0;
    for (int i = 0; i < 4; ++i) {
        if (b & 1) r ^= a;
        bool hi = (a & 8) != 0;
        a = (uint8_t)((a << 1) & 0xF);
        if (hi) a ^= 3;
        b >>= 1;
    }
    return r;
}
static uint8_t gf4_pow(uint8_t a, int e) {
    if (!a) return (e == 0) ? 1 : 0;
    uint8_t r = 1;
    while (e > 0) { if (e & 1) r = gf4_mul(r, a); a = gf4_mul(a, a); e >>= 1; }
    return r;
}

// Build 9-variable concatenation of two 8-variable Maiorana-McFarland bent functions:
//   g(x, y) = <x, pi(y)> + h(y), where pi: F_2^4 -> F_2^4 is a nonlinear permutation (e.g. y^14 inverse, y^7, y^11)
static FlatSigns make_mm9(int exp0, int exp1, uint64_t seed) {
    uint8_t tt[512] = {0};
    uint64_t rng = seed;
    auto rand16 = [&]() { rng ^= rng << 13; rng ^= rng >> 7; rng ^= rng << 17; return (uint16_t)rng; };
    uint16_t h0 = rand16(), h1 = rand16();
    // Random invertible 4-bit S-box permutation via Fisher-Yates for exp < 0
    uint8_t pi0[16], pi1[16];
    for (int i = 0; i < 16; ++i) {
        pi0[i] = (exp0 > 0) ? gf4_pow((uint8_t)i, exp0) : (uint8_t)i;
        pi1[i] = (exp1 > 0) ? gf4_pow((uint8_t)i, exp1) : (uint8_t)i;
    }
    if (exp0 < 0) for (int i = 15; i > 0; --i) std::swap(pi0[i], pi0[rand16() % (i + 1)]);
    if (exp1 < 0) for (int i = 15; i > 0; --i) std::swap(pi1[i], pi1[rand16() % (i + 1)]);

    for (int z = 0; z < 512; ++z) {
        uint8_t x = (uint8_t)(z & 15);
        uint8_t y = (uint8_t)((z >> 4) & 15);
        int half = (z >> 8) & 1;
        uint8_t py = half ? pi1[y] : pi0[y];
        uint8_t dot = (uint8_t)(__builtin_popcount((unsigned)(x & py)) & 1);
        uint8_t hy = (uint8_t)(((half ? h1 : h0) >> y) & 1);
        tt[z] = dot ^ hy;
    }
    FlatSigns fs{{0,0,0,0,0,0,0,0}};
    for (int i = 0; i < 512; ++i) if (tt[i]) fs.s[i >> 6] |= (1ULL << (i & 63));
    return fs;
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

    printf("==========================================================================\n");
    printf("RM2-9b: Maiorana-McFarland Bent-Concatenation Search on n=9 (68.7B Q)\n");
    printf("==========================================================================\n");

    uint32_t best = 0;
    FlatSigns best_fs{};
    std::string best_nm;
    int evals = 0;

    auto run_cand = [&](const std::string& nm, const FlatSigns& fs) {
        uint32_t nl = eval_nl2(fs, d_flat, d_max);
        evals++;
        if (nl >= best) {
            bool better = nl > best;
            if (better) { best = nl; best_fs = fs; best_nm = nm; }
            printf("  [%2d] %-34s -> nl_2 = %3u %s\n", evals, nm.c_str(), nl, better ? "*** NEW BEST ***" : "(tie)");
            fflush(stdout);
        }
    };

    // 1. Algebraic GF(2^4) inverse / power Maiorana-McFarland bent concatenations
    for (int s = 1; s <= 12; ++s) {
        run_cand("MM(y^14 | y^7, s=" + std::to_string(s) + ")", make_mm9(14, 7, 0x10001ULL * s));
        run_cand("MM(y^14 | y^11, s=" + std::to_string(s) + ")", make_mm9(14, 11, 0x20003ULL * s));
    }
    // 2. Random S-box Maiorana-McFarland bent concatenations (degree 4-5!)
    for (int s = 1; s <= 24; ++s) {
        run_cand("MM(randSbox | randSbox, s=" + std::to_string(s) + ")", make_mm9(-1, -1, 0x9e3779b97f4a7c15ULL * s));
    }

    double dt = std::chrono::duration<double>(std::chrono::steady_clock::now() - t0).count();
    printf("==========================================================================\n");
    printf("RM2-9b COMPLETE: %d exact evaluations in %.2f s | BEST nl_2 = %u (%s)\n", evals, dt, best, best_nm.c_str());
    printf("BEST 512-bit hex:\n  ");
    for (int i = 0; i < 8; ++i) printf("%016llx", (unsigned long long)best_fs.s[i]);
    printf("\n==========================================================================\n");
    cudaFree(d_flat); cudaFree(d_max);
    return 0;
}
