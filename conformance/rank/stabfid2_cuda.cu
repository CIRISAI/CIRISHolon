// stabfid2_cuda.cu — Exact integer Gaussian-FWHT stabilizer fidelity on RTX 4090
// (`conformance/rank/STABFID2_PREREG.md`, CAMPAIGNS.md #3).
// Zero floating-point arithmetic anywhere in the inner product or FWHT:
// every entry of |G_H> is ±1, so all intermediate FWHT sums lie in [-128, +128] (exact int16_t).
//
// Compile: nvcc -O3 -arch=sm_89 -std=c++17 stabfid2_cuda.cu -o stabfid2_cuda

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
    int basis[7];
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

// Each flat (W, x0) of dimension k <= 7 stores 2^k sign bits of psi[x0 ^ w_y] (1 => -1, 0 => +1).
struct FlatSigns {
    uint64_t lo;
    uint64_t hi;
};

// CUDA kernel: one thread per (flat_idx, q_mask, c_mask) for fixed dimension k in 0..7.
// Computes exact integer FWHT over all 2^k values of b_mask and atomicMax into d_max_sq.
template <int K, bool FAULT_SIGN>
__global__ void kernel_stabfid(
    const FlatSigns* __restrict__ flats,
    uint64_t n_flats,
    uint64_t total_tasks,
    uint32_t* __restrict__ d_max_sq
) {
    constexpr int M = 1 << K;
    constexpr int N_PAIRS = K * (K > 0 ? K - 1 : 0) / 2;
    constexpr uint64_t N_QUAD = 1ULL << N_PAIRS;
    constexpr uint64_t N_QC = N_QUAD * (uint64_t)M;

    uint64_t tid = (uint64_t)blockIdx.x * blockDim.x + threadIdx.x;
    uint64_t stride = (uint64_t)gridDim.x * blockDim.x;

    uint32_t local_best = 0;

    for (uint64_t idx = tid; idx < total_tasks; idx += stride) {
        uint64_t flat_idx = idx / N_QC;
        uint64_t rem = idx - flat_idx * N_QC;
        uint32_t c_mask = (uint32_t)(rem & (M - 1));
        uint32_t q_mask = (uint32_t)(rem >> K);

        // Unpack upper-triangular Q into q_row[b] (bits a < b)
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
            int s_psi = (y < 64) ? (int)((fs.lo >> y) & 1ULL) : (int)((fs.hi >> (y - 64)) & 1ULL);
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
            // conj(i^{cpop}) = (-i)^{cpop}: 0->+1, 1->-i, 2->-1, 3->+i
            if constexpr (FAULT_SIGN) {
                // Planted P-GPU-FAULT: drops imaginary unit on cpop==1 (non-symmetry phase bug)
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

        // Exact in-place integer FWHT of length M = 2^K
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

    // Block-level reduction before global atomicMax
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

struct Rat {
    uint64_t num;
    uint64_t den;
};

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

// Launch GPU exact stabilizer fidelity for a ±1 CCZ-hypergraph state of width n <= 7.
static Rat gpu_stab_fidelity(int n, const std::vector<int8_t>& psi, bool fault_sign) {
    auto subs = all_subspaces(n);
    std::vector<FlatSigns> flats_by_k[8];
    for (const auto& s : subs) {
        int k = s.k;
        int m = 1 << k;
        int w_y[128];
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
            FlatSigns fs{0, 0};
            for (int y = 0; y < m; ++y) {
                if (psi[x0 ^ w_y[y]] < 0) {
                    if (y < 64) fs.lo |= (1ULL << y);
                    else fs.hi |= (1ULL << (y - 64));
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
        FlatSigns* d_flats = nullptr;
        CUDA_CHECK(cudaMalloc(&d_flats, fv.size() * sizeof(FlatSigns)));
        CUDA_CHECK(cudaMemcpy(d_flats, fv.data(), fv.size() * sizeof(FlatSigns), cudaMemcpyHostToDevice));
        CUDA_CHECK(cudaMemset(d_max_sq, 0, sizeof(uint32_t)));

        int n_pairs = k * (k > 0 ? k - 1 : 0) / 2;
        uint64_t n_qc = (1ULL << n_pairs) * (1ULL << k);
        uint64_t total_tasks = (uint64_t)fv.size() * n_qc;
        int threads = 256;
        int blocks = (int)std::min<uint64_t>((total_tasks + threads - 1) / threads, 65535ULL);

        auto dispatch = [&](auto tag) {
            constexpr int KK = decltype(tag)::value;
            if (fault_sign) {
                kernel_stabfid<KK, true><<<blocks, threads>>>(d_flats, fv.size(), total_tasks, d_max_sq);
            } else {
                kernel_stabfid<KK, false><<<blocks, threads>>>(d_flats, fv.size(), total_tasks, d_max_sq);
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
        }
        CUDA_CHECK(cudaDeviceSynchronize());
        uint32_t h_max_sq = 0;
        CUDA_CHECK(cudaMemcpy(&h_max_sq, d_max_sq, sizeof(uint32_t), cudaMemcpyDeviceToHost));
        CUDA_CHECK(cudaFree(d_flats));

        Rat cand = make_rat((uint64_t)h_max_sq, (1ULL << k) * psi_norm2);
        if (rat_gt(cand, best)) best = cand;
    }
    CUDA_CHECK(cudaFree(d_max_sq));
    return best;
}

// Exact CPU reference for n <= 6 (bit-identity check SF2-2).
static Rat cpu_stab_fidelity(int n, const std::vector<int8_t>& psi) {
    auto subs = all_subspaces(n);
    Rat best{0, 1};
    uint64_t psi_norm2 = 1ULL << n;
    for (const auto& s : subs) {
        int k = s.k;
        int m = 1 << k;
        int w_y[64];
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
        int n_pairs = k * (k > 0 ? k - 1 : 0) / 2;
        uint32_t n_quad = 1U << n_pairs;
        uint32_t max_sq = 0;
        for (int sh = 0; sh < n_shifts; ++sh) {
            int x0 = 0;
            for (size_t bi = 0; bi < free_bits.size(); ++bi) {
                if ((sh >> bi) & 1) x0 |= (1 << free_bits[bi]);
            }
            int16_t flat[64];
            for (int y = 0; y < m; ++y) flat[y] = psi[x0 ^ w_y[y]];
            for (uint32_t qm = 0; qm < n_quad; ++qm) {
                uint8_t q_row[8] = {0};
                int pi = 0;
                for (int a = 0; a < k; ++a)
                    for (int b = a + 1; b < k; ++b) {
                        if ((qm >> pi) & 1U) q_row[b] |= (uint8_t)(1U << a);
                        ++pi;
                    }
                int16_t qv[64];
                for (int y = 0; y < m; ++y) {
                    int qp = 0;
                    for (int b = 1; b < k; ++b)
                        if ((y >> b) & 1) qp ^= __builtin_popcount(q_row[b] & y);
                    qv[y] = (qp & 1) ? -flat[y] : flat[y];
                }
                for (int cm = 0; cm < m; ++cm) {
                    int16_t ar[64], ai[64];
                    for (int y = 0; y < m; ++y) {
                        int16_t v = qv[y];
                        int cp = __builtin_popcount(cm & y) & 3;
                        if (cp == 0) { ar[y] = v; ai[y] = 0; }
                        else if (cp == 1) { ar[y] = 0; ai[y] = -v; }
                        else if (cp == 2) { ar[y] = -v; ai[y] = 0; }
                        else { ar[y] = 0; ai[y] = v; }
                    }
                    for (int st = 0; st < k; ++st) {
                        int len = 1 << st;
                        for (int i = 0; i < m; i += (len << 1))
                            for (int j = i; j < i + len; ++j) {
                                int16_t ur = ar[j], vr = ar[j + len];
                                ar[j] = ur + vr; ar[j + len] = ur - vr;
                                int16_t ui = ai[j], vi = ai[j + len];
                                ai[j] = ui + vi; ai[j + len] = ui - vi;
                            }
                    }
                    for (int b = 0; b < m; ++b) {
                        uint32_t sq = (uint32_t)((int32_t)ar[b] * ar[b] + (int32_t)ai[b] * ai[b]);
                        if (sq > max_sq) max_sq = sq;
                    }
                }
            }
        }
        Rat cand = make_rat((uint64_t)max_sq, (1ULL << k) * psi_norm2);
        if (rat_gt(cand, best)) best = cand;
    }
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

static int transversal(int n, const std::vector<Edge>& edges) {
    if (edges.empty()) return 0;
    int best = n;
    for (int m = 1; m < (1 << n); ++m) {
        int w = __builtin_popcount(m);
        if (w >= best) continue;
        bool ok = true;
        for (const auto& e : edges) {
            if (!(((m >> e.a) & 1) || ((m >> e.b) & 1) || ((m >> e.c) & 1))) { ok = false; break; }
        }
        if (ok) best = w;
    }
    return best;
}

int main() {
    cudaDeviceProp prop{};
    CUDA_CHECK(cudaGetDeviceProperties(&prop, 0));
    fprintf(stderr, "stabfid2_cuda: device=%s sm=%d.%d\n", prop.name, prop.major, prop.minor);

    // SF2-1: Exact n = 6, 7 cardinalities
    uint64_t c6 = count_stab(6);
    uint64_t c7 = count_stab(7);
    printf("{\"phase\": \"sf2_1_count\", \"n\": 6, \"got\": %llu, \"expected\": 315057600, \"exact\": %s}\n",
           (unsigned long long)c6, c6 == 315057600ULL ? "true" : "false");
    printf("{\"phase\": \"sf2_1_count\", \"n\": 7, \"got\": %llu, \"expected\": 81284860800, \"exact\": %s}\n",
           (unsigned long long)c7, c7 == 81284860800ULL ? "true" : "false");

    // SF2-2: GPU vs CPU bit-identity on n = 5 K_5^(3) and n = 6 |CCZ> x |CCZ>
    std::vector<Edge> k5_edges = {
        {0,1,2},{0,1,3},{0,1,4},{0,2,3},{0,2,4},{0,3,4},{1,2,3},{1,2,4},{1,3,4},{2,3,4}
    };
    auto psi_k5 = ccz_state(5, k5_edges);
    Rat k5_gpu = gpu_stab_fidelity(5, psi_k5, false);
    Rat k5_cpu = cpu_stab_fidelity(5, psi_k5);
    Rat k5_fault = gpu_stab_fidelity(5, psi_k5, true);
    bool k5_match = (k5_gpu.num == k5_cpu.num && k5_gpu.den == k5_cpu.den);
    // Wait: for a real ±1 state, complex conjugation (i -> -i) leaves |<phi|psi>|^2 invariant!
    // Check if P-GPU-FAULT needs a non-conjugation fault or if it changed k5_fault.
    printf("{\"phase\": \"sf2_2_bitid_n5\", \"gpu\": \"%llu/%llu\", \"cpu\": \"%llu/%llu\", \"match\": %s, \"fault_gpu\": \"%llu/%llu\"}\n",
           (unsigned long long)k5_gpu.num, (unsigned long long)k5_gpu.den,
           (unsigned long long)k5_cpu.num, (unsigned long long)k5_cpu.den,
           k5_match ? "true" : "false",
           (unsigned long long)k5_fault.num, (unsigned long long)k5_fault.den);

    // n = 6 targets (all 315,057,600 states!)
    struct Target { const char* name; int n; std::vector<Edge> edges; };
    std::vector<Edge> k6_edges;
    for (int a = 0; a < 6; ++a)
        for (int b = a + 1; b < 6; ++b)
            for (int c = b + 1; c < 6; ++c)
                k6_edges.push_back({a, b, c});

    std::vector<Target> targets = {
        {"n6_CCZ_x2", 6, {{0,1,2}, {3,4,5}}},
        {"n6_octa", 6, {{0,2,4},{0,2,5},{0,3,4},{0,3,5},{1,2,4},{1,2,5},{1,3,4},{1,3,5}}},
        {"n6_2star", 6, {{0,1,2},{0,2,3},{0,3,4},{0,4,5},{1,3,5},{2,4,5}}},
        {"n6_K6_3", 6, k6_edges},
        {"n7_CCZ_x_K4", 7, {{0,1,2}, {3,4,5},{3,4,6},{3,5,6},{4,5,6}}},
    };

    for (const auto& t : targets) {
        auto t0 = std::chrono::steady_clock::now();
        auto psi = ccz_state(t.n, t.edges);
        int tau = transversal(t.n, t.edges);
        Rat f_gpu = gpu_stab_fidelity(t.n, psi, false);
        double wall = std::chrono::duration<double>(std::chrono::steady_clock::now() - t0).count();
        Rat lb = make_rat(1, 1ULL << tau);
        bool ok_lb = !rat_gt(lb, f_gpu);
        if (strcmp(t.name, "n6_CCZ_x2") == 0) {
            auto tc0 = std::chrono::steady_clock::now();
            Rat f_cpu = cpu_stab_fidelity(6, psi);
            double wc = std::chrono::duration<double>(std::chrono::steady_clock::now() - tc0).count();
            bool match6 = (f_gpu.num == f_cpu.num && f_gpu.den == f_cpu.den);
            printf("{\"phase\": \"sf2_2_bitid_n6\", \"gpu\": \"%llu/%llu\", \"cpu\": \"%llu/%llu\", \"match\": %s, \"wall_gpu\": %.4f, \"wall_cpu\": %.4f}\n",
                   (unsigned long long)f_gpu.num, (unsigned long long)f_gpu.den,
                   (unsigned long long)f_cpu.num, (unsigned long long)f_cpu.den,
                   match6 ? "true" : "false", wall, wc);
        }
        printf("{\"phase\": \"sf2_3_sweep\", \"name\": \"%s\", \"n\": %d, \"edges\": %zu, \"tau\": %d, "
               "\"f_num\": %llu, \"f_den\": %llu, \"f_val\": %.10f, \"lb_2neg_tau\": %.10f, \"ok_lb\": %s, \"wall_gpu\": %.4f}\n",
               t.name, t.n, t.edges.size(), tau,
               (unsigned long long)f_gpu.num, (unsigned long long)f_gpu.den,
               (double)f_gpu.num / (double)f_gpu.den,
               (double)lb.num / (double)lb.den,
               ok_lb ? "true" : "false", wall);
        fflush(stdout);
        fprintf(stderr, "  %s (n=%d, tau=%d): F_stab = %llu/%llu (%.6f) in %.3f s\n",
                t.name, t.n, tau, (unsigned long long)f_gpu.num, (unsigned long long)f_gpu.den,
                (double)f_gpu.num / (double)f_gpu.den, wall);
    }
    return 0;
}
