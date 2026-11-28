// stabfid3_cuda.cu — Exact zero-float integer Gaussian-FWHT stabilizer fidelity at n = 8
// (`conformance/rank/STABFID3_PREREG.md`, 1fc874b, CAMPAIGNS.md #3).
// Exhausts all |S_8| = 41,861,703,316,480 stabilizer states on a single RTX 4090 (sm_89).
// Zero floating-point arithmetic anywhere in the inner product or FWHT:
// every entry of |psi> is +/-1, so all intermediate FWHT sums lie in [-256, +256] (exact int16_t).
//
// Compile: nvcc -O3 -arch=sm_89 -std=c++17 stabfid3_cuda.cu -o /tmp/stabfid3_cuda

#include <cuda_runtime.h>
#include <cstdint>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <chrono>
#include <vector>
#include <algorithm>
#include <numeric>

#define CUDA_CHECK(call) do { \
    cudaError_t err = (call); \
    if (err != cudaSuccess) { \
        fprintf(stderr, "CUDA error %s:%d: %s\n", __FILE__, __LINE__, cudaGetErrorString(err)); \
        exit(1); \
    } \
} while (0)

struct Subspace {
    int k;
    int basis[8];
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

static std::vector<Subspace> all_subspaces(int n) {
    std::vector<Subspace> out;
    for (int k = 0; k <= n; ++k) {
        std::vector<int> cur;
        choose_pivs(0, n, k, cur, out);
    }
    return out;
}

static uint64_t count_stab(int n) {
    auto subs = all_subspaces(n);
    uint64_t total = 0;
    for (const auto& s : subs) {
        int k = s.k;
        uint64_t n_shifts = 1ULL << (n - k);
        uint64_t n_lin = 1ULL << (2 * k);
        uint64_t n_quad = 1ULL << (k * (k > 0 ? k - 1 : 0) / 2);
        total += n_shifts * n_lin * n_quad;
    }
    return total;
}

// Each flat (W, x0) of dimension k <= 8 stores 2^k sign bits of psi[x0 ^ w_y] (1 => -1, 0 => +1).
struct FlatSigns {
    uint64_t s[4];
};

// CUDA kernel: one thread per (flat_idx, q_mask, c_mask) in [task_offset, task_offset + task_count).
template <int K, bool FAULT_SIGN>
__global__ void kernel_stabfid(
    const FlatSigns* __restrict__ flats,
    uint64_t task_offset,
    uint64_t task_count,
    uint32_t* __restrict__ d_max_sq
) {
    constexpr int M = 1 << K;
    constexpr int N_PAIRS = K * (K > 0 ? K - 1 : 0) / 2;
    constexpr uint64_t N_QUAD = 1ULL << N_PAIRS;
    constexpr uint64_t N_QC = N_QUAD * (uint64_t)M;

    uint64_t tid = (uint64_t)blockIdx.x * blockDim.x + threadIdx.x;
    uint64_t stride = (uint64_t)gridDim.x * blockDim.x;

    uint32_t local_best = 0;

    for (uint64_t rel = tid; rel < task_count; rel += stride) {
        uint64_t idx = task_offset + rel;
        uint64_t flat_idx = idx / N_QC;
        uint64_t rem = idx - flat_idx * N_QC;
        uint32_t c_mask = (uint32_t)(rem & (M - 1));
        uint32_t q_mask = (uint32_t)(rem >> K);

        uint8_t q_row[8] = {0};
        if constexpr (K >= 2) {
            int pi = 0;
            #pragma unroll
            for (int a = 0; a < K; ++a) {
                #pragma unroll
                for (int b = a + 1; b < K; ++b) {
                    if ((q_mask >> pi) & 1U) q_row[b] |= (uint8_t)(1U << a);
                    ++pi;
                }
            }
        }

        FlatSigns fs = flats[flat_idx];
        int16_t a_re[M];
        int16_t a_im[M];

        #pragma unroll
        for (int y = 0; y < M; ++y) {
            int s_psi = (int)((fs.s[y >> 6] >> (y & 63)) & 1ULL);
            int q_par = 0;
            if constexpr (K >= 2) {
                #pragma unroll
                for (int b = 1; b < K; ++b) {
                    if ((y >> b) & 1) {
                        q_par ^= __popc((unsigned int)(q_row[b] & y));
                    }
                }
            }
            int16_t v = ((s_psi ^ (q_par & 1)) != 0) ? (int16_t)-1 : (int16_t)1;
            unsigned int cpop = __popc(c_mask & (unsigned int)y) & 3U;
            if constexpr (FAULT_SIGN) {
                if (cpop == 0) { a_re[y] = v;  a_im[y] = 0; }
                else if (cpop == 1) { a_re[y] = v;  a_im[y] = 0; }
                else if (cpop == 2) { a_re[y] = -v; a_im[y] = 0; }
                else { a_re[y] = 0; a_im[y] = v; }
            } else {
                if (cpop == 0) { a_re[y] = v;  a_im[y] = 0; }
                else if (cpop == 1) { a_re[y] = 0;  a_im[y] = -v; }
                else if (cpop == 2) { a_re[y] = -v; a_im[y] = 0; }
                else { a_re[y] = 0; a_im[y] = v; }
            }
        }

        #pragma unroll
        for (int stage = 0; stage < K; ++stage) {
            int len = 1 << stage;
            for (int i = 0; i < M; i += (len << 1)) {
                for (int j = i; j < i + len; ++j) {
                    int16_t ur = a_re[j], vr = a_re[j + len];
                    a_re[j] = ur + vr;
                    a_re[j + len] = ur - vr;
                    int16_t ui = a_im[j], vi = a_im[j + len];
                    a_im[j] = ui + vi;
                    a_im[j + len] = ui - vi;
                }
            }
        }

        for (int b = 0; b < M; ++b) {
            int32_t rr = (int32_t)a_re[b];
            int32_t ii = (int32_t)a_im[b];
            uint32_t sq = (uint32_t)(rr * rr + ii * ii);
            if (sq > local_best) local_best = sq;
        }
    }

    __shared__ uint32_t sdata[256];
    sdata[threadIdx.x] = local_best;
    __syncthreads();
    for (int s = blockDim.x / 2; s > 0; s >>= 1) {
        if (threadIdx.x < s && sdata[threadIdx.x + s] > sdata[threadIdx.x]) {
            sdata[threadIdx.x] = sdata[threadIdx.x + s];
        }
        __syncthreads();
    }
    if (threadIdx.x == 0 && sdata[0] > 0) {
        atomicMax(d_max_sq, sdata[0]);
    }
}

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

static Rat gpu_stab_fidelity(int n, const std::vector<int8_t>& psi, bool fault_sign, bool verbose) {
    auto subs = all_subspaces(n);
    std::vector<FlatSigns> flats_by_k[9];
    for (const auto& s : subs) {
        int k = s.k;
        int m = 1 << k;
        int w_y[256];
        w_y[0] = 0;
        for (int y = 1; y < m; ++y) {
            int lsb = __builtin_ctz(y);
            w_y[y] = w_y[y ^ (1 << lsb)] ^ s.basis[lsb];
        }
        std::vector<int> free_bits;
        for (int b = 0; b < n; ++b) {
            if ((s.piv_mask & (1 << b)) == 0) free_bits.push_back(b);
        }
        int n_shifts = 1 << free_bits.size();
        for (int sh = 0; sh < n_shifts; ++sh) {
            int x0 = 0;
            for (size_t bi = 0; bi < free_bits.size(); ++bi) {
                if ((sh >> bi) & 1) x0 |= (1 << free_bits[bi]);
            }
            FlatSigns fs{{0, 0, 0, 0}};
            for (int y = 0; y < m; ++y) {
                if (psi[x0 ^ w_y[y]] < 0) {
                    fs.s[y >> 6] |= (1ULL << (y & 63));
                }
            }
            flats_by_k[k].push_back(fs);
        }
    }

    uint32_t* d_max_sq = nullptr;
    CUDA_CHECK(cudaMalloc(&d_max_sq, sizeof(uint32_t)));
    Rat best{0, 1};
    uint64_t psi_norm2 = 1ULL << n;

    for (int k = 0; k <= n; ++k) {
        const auto& fv = flats_by_k[k];
        if (fv.empty()) continue;
        auto tk0 = std::chrono::steady_clock::now();
        FlatSigns* d_flats = nullptr;
        CUDA_CHECK(cudaMalloc(&d_flats, fv.size() * sizeof(FlatSigns)));
        CUDA_CHECK(cudaMemcpy(d_flats, fv.data(), fv.size() * sizeof(FlatSigns), cudaMemcpyHostToDevice));
        CUDA_CHECK(cudaMemset(d_max_sq, 0, sizeof(uint32_t)));

        int n_pairs = k * (k > 0 ? k - 1 : 0) / 2;
        uint64_t n_qc = (1ULL << n_pairs) * (1ULL << k);
        uint64_t total_tasks = (uint64_t)fv.size() * n_qc;
        int threads = (k == 8) ? 128 : 256;
        uint64_t chunk_size = (k == 8) ? (1ULL << 26) : (1ULL << 28);

        for (uint64_t off = 0; off < total_tasks; off += chunk_size) {
            uint64_t cnt = std::min(chunk_size, total_tasks - off);
            int blocks = (int)std::min<uint64_t>((cnt + threads - 1) / threads, 65535ULL);
            auto dispatch = [&](auto tag) {
                constexpr int KK = decltype(tag)::value;
                if (fault_sign) {
                    kernel_stabfid<KK, true><<<blocks, threads>>>(d_flats, off, cnt, d_max_sq);
                } else {
                    kernel_stabfid<KK, false><<<blocks, threads>>>(d_flats, off, cnt, d_max_sq);
                }
            };
            switch (k) {
                case 0: dispatch(std::integral_constant<int, 0>{}); break;
                case 1: dispatch(std::integral_constant<int, 1>{}); break;
                case 2: dispatch(std::integral_constant<int, 2>{}); break;
                case 3: dispatch(std::integral_constant<int, 3>{}); break;
                case 4: dispatch(std::integral_constant<int, 4>{}); break;
                case 5: dispatch(std::integral_constant<int, 5>{}); break;
                case 6: dispatch(std::integral_constant<int, 6>{}); break;
                case 7: dispatch(std::integral_constant<int, 7>{}); break;
                case 8: dispatch(std::integral_constant<int, 8>{}); break;
            }
            CUDA_CHECK(cudaDeviceSynchronize());
        }

        uint32_t h_max_sq = 0;
        CUDA_CHECK(cudaMemcpy(&h_max_sq, d_max_sq, sizeof(uint32_t), cudaMemcpyDeviceToHost));
        CUDA_CHECK(cudaFree(d_flats));

        Rat cand = make_rat((uint64_t)h_max_sq, (1ULL << k) * psi_norm2);
        if (rat_gt(cand, best)) best = cand;
        if (verbose) {
            double dt = std::chrono::duration<double>(std::chrono::steady_clock::now() - tk0).count();
            uint64_t k_states = total_tasks * (1ULL << k);
            printf("  k=%d: flats=%zu tasks=%llu states=%llu max_sq=%u F=%llu/%llu (%.3fs)\n",
                   k, fv.size(), (unsigned long long)total_tasks, (unsigned long long)k_states,
                   h_max_sq, (unsigned long long)cand.num, (unsigned long long)cand.den, dt);
            fflush(stdout);
        }
    }
    CUDA_CHECK(cudaFree(d_max_sq));
    return best;
}

struct Edge { int a, b, c; };

static std::vector<int8_t> ccz_state(int n, const std::vector<Edge>& edges) {
    int dim = 1 << n;
    std::vector<int8_t> psi(dim, 1);
    for (int x = 0; x < dim; ++x) {
        int par = 0;
        for (const auto& e : edges) {
            if (((x >> e.a) & 1) && ((x >> e.b) & 1) && ((x >> e.c) & 1)) par ^= 1;
        }
        psi[x] = par ? -1 : 1;
    }
    return psi;
}

int main() {
    cudaDeviceProp prop{};
    CUDA_CHECK(cudaGetDeviceProperties(&prop, 0));
    printf("STABFID-3 GPU: %s (sm_%d%d, %d SMs)\n",
           prop.name, prop.major, prop.minor, prop.multiProcessorCount);

    // S1-A1 (STABFID3_AMENDMENT_1.md): enumeration == closed form == 41,780,418,451,200
    uint64_t s8 = count_stab(8);
    uint64_t s8_formula = 1ULL << 8;
    for (int j = 1; j <= 8; ++j) s8_formula *= ((1ULL << j) + 1ULL);
    const uint64_t EXPECTED_S8 = 41780418451200ULL;
    bool s1_ok = (s8 == s8_formula) && (s8 == EXPECTED_S8);
    printf("S1-A1 |S_8| enum=%llu formula=%llu expected=%llu -> %s\n",
           (unsigned long long)s8, (unsigned long long)s8_formula,
           (unsigned long long)EXPECTED_S8, s1_ok ? "MET" : "FAILED");

    // S2a: n=7 regression |CCZ> x |K_4^(3)> = 81/256
    std::vector<Edge> e7 = {{0,1,2}, {3,4,5}, {3,4,6}, {3,5,6}, {4,5,6}};
    auto psi7 = ccz_state(7, e7);
    auto t7 = std::chrono::steady_clock::now();
    Rat f7 = gpu_stab_fidelity(7, psi7, false, false);
    double dt7 = std::chrono::duration<double>(std::chrono::steady_clock::now() - t7).count();
    bool s2a_ok = (f7.num == 81 && f7.den == 256);
    printf("S2a n=7 |CCZ>x|K4(3)> = %llu/%llu in %.3fs -> %s\n",
           (unsigned long long)f7.num, (unsigned long long)f7.den, dt7, s2a_ok ? "MET" : "FAILED");

    // S2b: P-GPU-FAULT at n=6 |CCZ> x |CCZ>
    std::vector<Edge> e6 = {{0,1,2}, {3,4,5}};
    auto psi6 = ccz_state(6, e6);
    Rat f6_fault = gpu_stab_fidelity(6, psi6, true, false);
    bool s2b_ok = !(f6_fault.num == 81 && f6_fault.den == 256);
    printf("S2b P-GPU-FAULT n=6 = %llu/%llu (expected != 81/256) -> %s\n",
           (unsigned long long)f6_fault.num, (unsigned long long)f6_fault.den, s2b_ok ? "MET (CONVICTED)" : "FAILED");
    fflush(stdout);

    if (!s1_ok || !s2a_ok || !s2b_ok) {
        fprintf(stderr, "Calibration gate FAILED; aborting n=8.\n");
        return 1;
    }

    // S3: Exact n=8 exhaustion on |K_4^(3)> x |K_4^(3)>
    printf("\n=== S3: Exact n=8 exhaustion on |K_4^(3)> x |K_4^(3)> (41,861,703,316,480 states) ===\n");
    fflush(stdout);
    std::vector<Edge> e8 = {
        {0,1,2}, {0,1,3}, {0,2,3}, {1,2,3},
        {4,5,6}, {4,5,7}, {4,6,7}, {5,6,7}
    };
    auto psi8 = ccz_state(8, e8);
    auto t8 = std::chrono::steady_clock::now();
    Rat f8 = gpu_stab_fidelity(8, psi8, false, true);
    double dt8 = std::chrono::duration<double>(std::chrono::steady_clock::now() - t8).count();
    double rate = (double)s8 / dt8;

    Rat baseline{81, 256};
    const char* branch = "KILL (< 81/256)";
    if (rat_gt(f8, baseline)) branch = "BRANCH (a) COUNTEREXAMPLE (> 81/256)!";
    else if (f8.num == 81 && f8.den == 256) branch = "BRANCH (b) EXACT CERTIFICATION (== 81/256)";

    printf("\n=== STABFID-3 VERDICT ===\n");
    printf("F_stab(|K_4^(3)> x |K_4^(3)>) = %llu/%llu (%.10f)\n",
           (unsigned long long)f8.num, (unsigned long long)f8.den, (double)f8.num / (double)f8.den);
    printf("Wall time: %.2f s | Throughput: %.3e states/s\n", dt8, rate);
    printf("Verdict: %s\n", branch);
    return 0;
}
