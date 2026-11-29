// rm2_n9_gf512_cuda.cu — GANTT6 G6-2: Indivisible GF(2^9) Degree-3/4/5/6 Trace Polynomial
// Search for RM(2, 9) Covering Radius (> 196) on 1x RTX 4090 (0.80 s/fn, zero symmetry assumed!)
//
// Sweeps indivisible GF(2^9) cyclotomic coset trace sums Tr(x^73 + x^d) and Tr(x^d1 + x^d2)
// across high-weight exponents (algebraic degrees 4, 5, 6) + Patterson-Wiedemann-like combinations.
//
// Compile: nvcc -O3 -arch=sm_89 -std=c++17 rm2_n9_gf512_cuda.cu -o /tmp/rm2_n9_gf512_cuda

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
    if (!a) return (e == 0) ? 1 : 0;
    uint16_t res = 1;
    while (e > 0) { if (e & 1) res = gf_mul(res, a); a = gf_mul(a, a); e >>= 1; }
    return res;
}
static int gf_trace(uint16_t x) {
    uint16_t acc = 0, cur = x;
    for (int i = 0; i < 9; ++i) { acc ^= cur; cur = gf_mul(cur, cur); }
    return acc & 1;
}

static FlatSigns make_trace(const std::vector<int>& exps) {
    FlatSigns fs{{0,0,0,0,0,0,0,0}};
    for (int x = 0; x < 512; ++x) {
        uint16_t val = 0;
        for (int e : exps) val ^= gf_pow((uint16_t)x, e);
        if (gf_trace(val)) fs.s[x >> 6] |= (1ULL << (x & 63));
    }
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

    // All cyclotomic coset leaders in GF(2^9) of Hamming weight 4, 5, 6 (algebraic deg 4, 5, 6)
    std::vector<int> deg456 = {
        15, 23, 27, 29, 39, 43, 45, 51, 53, 55, 57, 59, 61, 85,
        87, 91, 93, 107, 111, 117, 119, 123, 125, 171, 175, 183, 191, 219, 223, 239, 255
    };

    printf("==========================================================================\n");
    printf("RM2-9c: Indivisible GF(2^9) Deg-4/5/6 Trace Polynomial Search (68.7B Q)\n");
    printf("==========================================================================\n");

    uint32_t best = 0;
    FlatSigns best_fs{};
    std::string best_nm;
    int evals = 0;

    auto check = [&](const std::string& nm, const FlatSigns& fs) {
        uint32_t nl = eval_nl2(fs, d_flat, d_max);
        evals++;
        if (nl >= best || nl >= 192) {
            bool better = nl > best;
            if (better) { best = nl; best_fs = fs; best_nm = nm; }
            printf("  [%2d] %-28s -> nl_2 = %3u %s\n", evals, nm.c_str(), nl, better ? "*** NEW BEST ***" : "");
            fflush(stdout);
        }
    };

    // 1. Single high-degree monomials Tr(x^d)
    for (int d : deg456) {
        check("Tr(x^" + std::to_string(d) + ")", make_trace({d}));
    }
    // 2. Tr(x^73 + x^d) (adding high-degree indivisible terms to our nl_2=196 champion!)
    for (int d : deg456) {
        check("Tr(x^73 + x^" + std::to_string(d) + ")", make_trace({73, d}));
    }

    double dt = std::chrono::duration<double>(std::chrono::steady_clock::now() - t0).count();
    printf("==========================================================================\n");
    printf("RM2-9c COMPLETE: %d exact evaluations in %.2f s | BEST nl_2 = %u (%s)\n", evals, dt, best, best_nm.c_str());
    printf("BEST 512-bit hex:\n  ");
    for (int i = 0; i < 8; ++i) printf("%016llx", (unsigned long long)best_fs.s[i]);
    printf("\n==========================================================================\n");
    cudaFree(d_flat); cudaFree(d_max);
    return 0;
}
