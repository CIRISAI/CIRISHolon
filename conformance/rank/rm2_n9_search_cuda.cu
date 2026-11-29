// rm2_n9_search_cuda.cu — Exact 2nd-order nonlinearity nl_2(f) = 256 - max_Q |W_{f+Q}| / 2
// for arbitrary 9-variable Boolean functions f: F_2^9 -> F_2 on 1x RTX 4090 (~0.86 s/function).
//
// Uses the Exact Half-Split FWHT Theorem (zero approximation, zero symmetry needed):
//   max_{Q in F_2^36, b in F_2^9} |H_9(f_Q)(b)|
//     = max_{Q_lo in F_2^28} ( max_{b0} |H_8(f0_{Q_lo})(b0)| + max_{b1} |H_8(f1_{Q_lo})(b1)| ).
//
// Compile: nvcc -O3 -arch=sm_89 -std=c++17 rm2_n9_search_cuda.cu -o /tmp/rm2_n9_search_cuda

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

struct FlatSigns {
    uint64_t s[8];
};

__global__ void kernel_nl2_n9(
    const FlatSigns* __restrict__ d_flat,
    uint32_t* __restrict__ d_max_abs
) {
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
        {
            int pi = 0;
            #pragma unroll
            for (int a = 0; a < 8; ++a)
                #pragma unroll
                for (int b = a + 1; b < 8; ++b) {
                    if ((q_base >> pi) & 1U) q_row[b] |= (uint8_t)(1U << a);
                    ++pi;
                }
        }

        uint32_t pk[E_HALF];
        #pragma unroll
        for (int r = 0; r < E_HALF; ++r) {
            int y0 = base_y + r;
            int y1 = y0 + HALF_M;
            int q_par = 0;
            #pragma unroll
            for (int b = 1; b < 8; ++b) {
                if ((y0 >> b) & 1) q_par ^= __popc((unsigned int)(q_row[b] & y0));
            }
            int s0 = (int)((fs.s[y0 >> 6] >> (y0 & 63)) & 1ULL) ^ (q_par & 1);
            int s1 = (int)((fs.s[y1 >> 6] >> (y1 & 63)) & 1ULL) ^ (q_par & 1);
            int16_t v0 = s0 ? (int16_t)-1 : (int16_t)1;
            int16_t v1 = s1 ? (int16_t)-1 : (int16_t)1;
            pk[r] = ((uint32_t)(uint16_t)v1 << 16) | (uint32_t)(uint16_t)v0;
        }

        // 3 local FWHT stages (E_HALF = 8)
        #pragma unroll
        for (int st = 0; st < 3; ++st) {
            int len = 1 << st;
            #pragma unroll
            for (int i = 0; i < E_HALF; i += (len << 1)) {
                #pragma unroll
                for (int j = i; j < i + len; ++j) {
                    uint32_t u = pk[j], v = pk[j + len];
                    pk[j] = __vadd2(u, v);
                    pk[j + len] = __vsub2(u, v);
                }
            }
        }

        // 5 warp-shuffle FWHT stages across 32 lanes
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

// GF(2^9) arithmetic with primitive polynomial z^9 + z^4 + 1 (0x211)
static uint16_t gf_mul(uint16_t a, uint16_t b) {
    uint16_t res = 0;
    for (int i = 0; i < 9; ++i) {
        if (b & 1) res ^= a;
        bool hi = (a & 0x100) != 0;
        a = (uint16_t)((a << 1) & 0x1FF);
        if (hi) a ^= 0x11; // z^4 + 1
        b >>= 1;
    }
    return res;
}

static uint16_t gf_pow(uint16_t a, int e) {
    if (a == 0) return (e == 0) ? 1 : 0;
    uint16_t res = 1;
    while (e > 0) {
        if (e & 1) res = gf_mul(res, a);
        a = gf_mul(a, a);
        e >>= 1;
    }
    return res;
}

static int gf_trace(uint16_t x) {
    uint16_t acc = 0, cur = x;
    for (int i = 0; i < 9; ++i) {
        acc ^= cur;
        cur = gf_mul(cur, cur);
    }
    return acc & 1;
}

static FlatSigns pack_truth_table(const uint8_t tt[512]) {
    FlatSigns fs{{0,0,0,0,0,0,0,0}};
    for (int x = 0; x < 512; ++x) {
        if (tt[x] & 1) fs.s[x >> 6] |= (1ULL << (x & 63));
    }
    return fs;
}

struct Candidate {
    std::string name;
    FlatSigns fs;
};

static Candidate make_trace_poly(const std::string& name, const std::vector<int>& exps) {
    uint8_t tt[512] = {0};
    for (int x = 0; x < 512; ++x) {
        uint16_t val = 0;
        for (int e : exps) val ^= gf_pow((uint16_t)x, e);
        tt[x] = (uint8_t)gf_trace(val);
    }
    return {name, pack_truth_table(tt)};
}

static Candidate make_rsbf(const std::string& name, const std::vector<std::vector<int>>& orbits) {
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
    return {name, pack_truth_table(tt)};
}

static Candidate make_random(const std::string& name, uint64_t seed) {
    uint8_t tt[512] = {0};
    uint64_t s = seed;
    for (int x = 0; x < 512; ++x) {
        s ^= s << 13; s ^= s >> 7; s ^= s << 17;
        tt[x] = (uint8_t)(s & 1);
    }
    return {name, pack_truth_table(tt)};
}

int main() {
    std::vector<Candidate> cands;

    // 1. Exact validation benchmark: |CCZ>^3 (known max_abs = 216, nl_2 = 148)
    {
        uint8_t tt[512] = {0};
        for (int x = 0; x < 512; ++x) {
            tt[x] = (uint8_t)((((x>>0)&1)&((x>>1)&1)&((x>>2)&1)) ^
                              (((x>>3)&1)&((x>>4)&1)&((x>>5)&1)) ^
                              (((x>>6)&1)&((x>>7)&1)&((x>>8)&1)));
        }
        cands.push_back({"CCZ^3 (validation: expect 148)", pack_truth_table(tt)});
    }

    // 2. Classic GF(2^9) algebraic trace functions (inverse, Kasami, cubic, high-deg)
    cands.push_back(make_trace_poly("Tr(x^-1) [inverse, x^510]", {510}));
    cands.push_back(make_trace_poly("Tr(x^7) [cubic]", {7}));
    cands.push_back(make_trace_poly("Tr(x^13) [cubic]", {13}));
    cands.push_back(make_trace_poly("Tr(x^19) [cubic]", {19}));
    cands.push_back(make_trace_poly("Tr(x^57) [Kasami k=3]", {57}));
    cands.push_back(make_trace_poly("Tr(x^73) [cubic]", {73}));
    cands.push_back(make_trace_poly("Tr(x^111) [deg 6]", {111}));
    cands.push_back(make_trace_poly("Tr(x^171) [deg 5]", {171}));
    cands.push_back(make_trace_poly("Tr(x^7 + x^13)", {7, 13}));
    cands.push_back(make_trace_poly("Tr(x^7 + x^57)", {7, 57}));
    cands.push_back(make_trace_poly("Tr(x^-1 + x^7)", {510, 7}));
    cands.push_back(make_trace_poly("Tr(x^-1 + x^57)", {510, 57}));

    // 3. Rotation-symmetric Boolean functions (RSBFs) on n=9
    cands.push_back(make_rsbf("RSBF(0,1,2)", {{0,1,2}}));
    cands.push_back(make_rsbf("RSBF(0,1,3)", {{0,1,3}}));
    cands.push_back(make_rsbf("RSBF(0,1,2)+(0,2,5)", {{0,1,2}, {0,2,5}}));
    cands.push_back(make_rsbf("RSBF(0,1,2,3)+(0,1,4)", {{0,1,2,3}, {0,1,4}}));

    // 4. Random 9-variable Boolean functions
    cands.push_back(make_random("Random(seed=0x123456789abcdef)", 0x123456789abcdefULL));
    cands.push_back(make_random("Random(seed=0xdeadbeefcafebabe)", 0xdeadbeefcafebabeULL));
    cands.push_back(make_random("Random(seed=0x3141592653589793)", 0x3141592653589793ULL));

    FlatSigns* d_flat = nullptr;
    uint32_t* d_max = nullptr;
    CUDA_CHECK(cudaMalloc(&d_flat, sizeof(FlatSigns)));
    CUDA_CHECK(cudaMalloc(&d_max, sizeof(uint32_t)));

    printf("=========================================================================\n");
    printf("RM(2, 9) Exact 2nd-Order Nonlinearity Search (n = 9, 2^36 = 68.7B Q)\n");
    printf("=========================================================================\n");
    printf("%-34s | %7s | %6s | %7s\n", "Function f", "max|W|", "nl_2", "time_s");
    printf("-------------------------------------------------------------------------\n");

    uint32_t best_nl2 = 0;
    std::string best_name;
    auto t_all = std::chrono::steady_clock::now();

    for (const auto& c : cands) {
        auto t0 = std::chrono::steady_clock::now();
        uint32_t zero = 0;
        CUDA_CHECK(cudaMemcpy(d_flat, &c.fs, sizeof(FlatSigns), cudaMemcpyHostToDevice));
        CUDA_CHECK(cudaMemcpy(d_max, &zero, sizeof(uint32_t), cudaMemcpyHostToDevice));

        kernel_nl2_n9<<<2048, 256>>>(d_flat, d_max);
        CUDA_CHECK(cudaDeviceSynchronize());

        uint32_t max_abs = 0;
        CUDA_CHECK(cudaMemcpy(&max_abs, d_max, sizeof(uint32_t), cudaMemcpyDeviceToHost));
        double dt = std::chrono::duration<double>(std::chrono::steady_clock::now() - t0).count();
        uint32_t nl2 = 256 - (max_abs / 2);

        printf("%-34s | %7u | %6u | %7.3f\n", c.name.c_str(), max_abs, nl2, dt);
        fflush(stdout);

        if (nl2 > best_nl2) {
            best_nl2 = nl2;
            best_name = c.name;
        }
    }

    double dt_all = std::chrono::duration<double>(std::chrono::steady_clock::now() - t_all).count();
    printf("-------------------------------------------------------------------------\n");
    printf("BEST FOUND: nl_2 = %u (%s) | total_wall = %.3f s (%zu functions)\n",
           best_nl2, best_name.c_str(), dt_all, cands.size());
    printf("=========================================================================\n");

    cudaFree(d_flat);
    cudaFree(d_max);
    return 0;
}
