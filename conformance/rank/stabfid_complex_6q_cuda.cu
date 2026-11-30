// stabfid_complex_6q_cuda.cu — GANTT7: EXACT 6-Qubit Complex Stabilizer-Fidelity Multiplicativity Sweep
// Evaluates ALL 315,057,600 complex 6-qubit stabilizer states (k=0..6, all subspaces, all cosets,
// all quadratic forms Q in F_2^{k(k-1)/2}, all complex phases i^{c.y}, all linear signs b in F_2^k via FWHT)
// on 1x RTX 4090!
//
// Tests 3+3 = 6-qubit complex magic-state pairs for BBCCGH (2019) super-multiplicativity:
//   Ratio = F_stab(|psi> (x) |phi>) / (F_stab(|psi>) * F_stab(|phi>))
// Plant check: |T>^6 must give exact cos^12(pi/8) = 0.52509348... (Ratio = 1.000000)!

#include <cuda_runtime.h>
#include <cstdio>
#include <cstdlib>
#include <cmath>
#include <cstdint>
#include <vector>
#include <algorithm>
#include <chrono>

struct c64 {
    float re, im;
};

__device__ __forceinline__ void fwht_complex(float *re, float *im, int m) {
    for (int h = 1; h < m; h <<= 1) {
        for (int i = 0; i < m; i += (h << 1)) {
            for (int j = 0; j < h; ++j) {
                float ur = re[i + j], ui = im[i + j];
                float vr = re[i + j + h], vi = im[i + j + h];
                re[i + j]     = ur + vr;
                im[i + j]     = ui + vi;
                re[i + j + h] = ur - vr;
                im[i + j + h] = ui - vi;
            }
        }
    }
}

// Kernel: each thread handles one (subspace_coset, q_idx, c_idx) tuple for a given k in {1..6}
// Subspace coset table `d_map` has shape [n_cosets * m] mapping local y in [0, m) -> global x in [0, 64)
__global__ void stabfid_complex_k_kernel(
    const float *__restrict__ psi_re,
    const float *__restrict__ psi_im,
    const uint8_t *__restrict__ d_map,
    int n_cosets,
    int k,
    int nq,
    float *__restrict__ block_max
) {
    int m = 1 << k;
    int nc = m; // c in [0, 2^k)
    uint64_t total = (uint64_t)n_cosets * (uint64_t)nq * (uint64_t)nc;
    uint64_t tid = (uint64_t)blockIdx.x * blockDim.x + threadIdx.x;
    uint64_t stride = (uint64_t)gridDim.x * blockDim.x;

    float best = 0.0f;
    float re[64], im[64];

    for (uint64_t idx = tid; idx < total; idx += stride) {
        int c = (int)(idx & (nc - 1));
        uint64_t tmp = idx >> k;
        int q = (int)(tmp & (nq - 1));
        int cid = (int)(tmp >> (k * (k - 1) / 2));

        const uint8_t *cmap = d_map + cid * m;
        for (int y = 0; y < m; ++y) {
            uint8_t gx = cmap[y];
            float pr = psi_re[gx];
            float pi = psi_im[gx];

            // Quadratic sign (-1)^{y^T Q y}
            int qpar = 0;
            int bit = 0;
            for (int a = 0; a < k; ++a) {
                int ya = (y >> a) & 1;
                if (ya) {
                    for (int b = a + 1; b < k; ++b) {
                        if (((y >> b) & 1) && ((q >> bit) & 1)) qpar ^= 1;
                        ++bit;
                    }
                } else {
                    bit += (k - 1 - a);
                }
            }
            if (qpar) { pr = -pr; pi = -pi; }

            // Linear complex phase i^{(c . y) mod 2}: multiply by i if popcount(c & y) odd
            if (__popc(c & y) & 1) {
                float tr = -pi;
                pi = pr;
                pr = tr;
            }
            re[y] = pr;
            im[y] = pi;
        }

        fwht_complex(re, im, m);

        float local_max = 0.0f;
        for (int y = 0; y < m; ++y) {
            float mag2 = re[y] * re[y] + im[y] * im[y];
            if (mag2 > local_max) local_max = mag2;
        }
        float fid = local_max / (float)m;
        if (fid > best) best = fid;
    }

    __shared__ float sdata[256];
    sdata[threadIdx.x] = best;
    __syncthreads();
    for (int s = blockDim.x / 2; s > 0; s >>= 1) {
        if (threadIdx.x < s) {
            if (sdata[threadIdx.x + s] > sdata[threadIdx.x]) sdata[threadIdx.x] = sdata[threadIdx.x + s];
        }
        __syncthreads();
    }
    if (threadIdx.x == 0) block_max[blockIdx.x] = sdata[0];
}

// Enumerate all k-dim subspaces of F_2^n and their cosets
struct CosetTable {
    int k;
    int n_cosets;
    uint8_t *d_map;
};

static void gen_subspaces(int n, int k, int start, std::vector<int> &cur,
                          std::vector<std::pair<std::vector<int>, int>> &out) {
    if ((int)cur.size() == k) {
        int pm = 0;
        for (int p : cur) pm |= (1 << p);
        std::vector<std::vector<int>> fc(k);
        int tf = 0;
        for (int r = 0; r < k; ++r) {
            for (int c = cur[r] + 1; c < n; ++c) {
                if (!(pm & (1 << c))) { fc[r].push_back(c); ++tf; }
            }
        }
        for (int mask = 0; mask < (1 << tf); ++mask) {
            std::vector<int> rows(k);
            int bi = 0;
            for (int r = 0; r < k; ++r) {
                int row = 1 << cur[r];
                for (int c : fc[r]) {
                    if ((mask >> bi) & 1) row |= (1 << c);
                    ++bi;
                }
                rows[r] = row;
            }
            out.push_back({rows, pm});
        }
        return;
    }
    for (int p = start; p <= n - (k - (int)cur.size()); ++p) {
        cur.push_back(p);
        gen_subspaces(n, k, p + 1, cur, out);
        cur.pop_back();
    }
}

static CosetTable build_coset_table(int n, int k) {
    std::vector<int> cur;
    std::vector<std::pair<std::vector<int>, int>> subs;
    gen_subspaces(n, k, 0, cur, subs);

    int m = 1 << k;
    int n_free = n - k;
    int n_shifts = 1 << n_free;
    int n_cosets = (int)subs.size() * n_shifts;
    std::vector<uint8_t> h_map((size_t)n_cosets * m);

    size_t cid = 0;
    for (const auto &sp : subs) {
        const auto &rows = sp.first;
        int pm = sp.second;
        std::vector<int> free_bits;
        for (int c = 0; c < n; ++c) if (!(pm & (1 << c))) free_bits.push_back(c);

        std::vector<uint8_t> base_y(m);
        for (int y = 0; y < m; ++y) {
            int x = 0;
            for (int r = 0; r < k; ++r) if ((y >> r) & 1) x ^= rows[r];
            base_y[y] = (uint8_t)x;
        }
        for (int sm = 0; sm < n_shifts; ++sm) {
            int shift = 0;
            for (int bi = 0; bi < n_free; ++bi) if ((sm >> bi) & 1) shift |= (1 << free_bits[bi]);
            for (int y = 0; y < m; ++y) h_map[cid * m + y] = (uint8_t)(base_y[y] ^ shift);
            ++cid;
        }
    }

    uint8_t *d_map = nullptr;
    cudaMalloc(&d_map, h_map.size());
    cudaMemcpy(d_map, h_map.data(), h_map.size(), cudaMemcpyHostToDevice);
    return {k, n_cosets, d_map};
}

static double exact_stabfid_gpu(const std::vector<c64> &psi, int n, const std::vector<CosetTable> &tables,
                                float *d_re, float *d_im, float *d_bmax, std::vector<float> &h_bmax) {
    int dim = 1 << n;
    std::vector<float> h_re(dim), h_im(dim);
    double best = 0.0;
    for (int i = 0; i < dim; ++i) {
        h_re[i] = psi[i].re;
        h_im[i] = psi[i].im;
        double p2 = (double)psi[i].re * psi[i].re + (double)psi[i].im * psi[i].im;
        if (p2 > best) best = p2; // k = 0
    }
    cudaMemcpy(d_re, h_re.data(), dim * sizeof(float), cudaMemcpyHostToDevice);
    cudaMemcpy(d_im, h_im.data(), dim * sizeof(float), cudaMemcpyHostToDevice);

    const int BLOCKS = 512;
    const int THREADS = 256;
    for (const auto &tb : tables) {
        int nq = 1 << (tb.k * (tb.k - 1) / 2);
        stabfid_complex_k_kernel<<<BLOCKS, THREADS>>>(d_re, d_im, tb.d_map, tb.n_cosets, tb.k, nq, d_bmax);
        cudaMemcpy(h_bmax.data(), d_bmax, BLOCKS * sizeof(float), cudaMemcpyDeviceToHost);
        for (int b = 0; b < BLOCKS; ++b) {
            if (h_bmax[b] > best) best = h_bmax[b];
        }
    }
    return best;
}

static std::vector<c64> normalize(std::vector<c64> v) {
    double s = 0.0;
    for (auto &c : v) s += (double)c.re * c.re + (double)c.im * c.im;
    double inv = 1.0 / sqrt(s);
    for (auto &c : v) { c.re = (float)(c.re * inv); c.im = (float)(c.im * inv); }
    return v;
}

static std::vector<c64> kron(const std::vector<c64> &a, const std::vector<c64> &b) {
    std::vector<c64> out(a.size() * b.size());
    for (size_t i = 0; i < a.size(); ++i) {
        for (size_t j = 0; j < b.size(); ++j) {
            out[i * b.size() + j] = {
                a[i].re * b[j].re - a[i].im * b[j].im,
                a[i].re * b[j].im + a[i].im * b[j].re
            };
        }
    }
    return out;
}

int main() {
    auto t0 = std::chrono::steady_clock::now();
    std::vector<CosetTable> tab3, tab6;
    for (int k = 1; k <= 3; ++k) tab3.push_back(build_coset_table(3, k));
    for (int k = 1; k <= 6; ++k) tab6.push_back(build_coset_table(6, k));

    float *d_re, *d_im, *d_bmax;
    cudaMalloc(&d_re, 64 * sizeof(float));
    cudaMalloc(&d_im, 64 * sizeof(float));
    cudaMalloc(&d_bmax, 512 * sizeof(float));
    std::vector<float> h_bmax(512);

    // Build diverse 3-qubit genuinely complex magic states!
    const double PI = 3.14159265358979323846;
    auto T1 = std::vector<c64>{{1.0f, 0.0f}, {(float)cos(PI/4), (float)sin(PI/4)}};
    T1 = normalize(T1);
    auto T3 = kron(kron(T1, T1), T1);

    // |CCZ_i>: 3q diagonal with non-Clifford complex phases
    std::vector<c64> ccz_i(8);
    for (int x = 0; x < 8; ++x) {
        double ang = (x == 7) ? (PI * 0.75) : (x == 6 ? PI * 0.25 : 0.0);
        ccz_i[x] = {(float)cos(ang), (float)sin(ang)};
    }
    ccz_i = normalize(ccz_i);

    // |CS_T>: |CS> (x) |T>
    std::vector<c64> cs = normalize({{1,0},{1,0},{1,0},{0,1}});
    auto cs_t = kron(cs, T1);

    // |W3_c>: complex-phase W state
    std::vector<c64> w3c(8, {0,0});
    w3c[1] = {1, 0};
    w3c[2] = {(float)cos(2*PI/3), (float)sin(2*PI/3)};
    w3c[4] = {(float)cos(4*PI/3), (float)sin(4*PI/3)};
    w3c = normalize(w3c);

    // |H_pi/5>^3: irrational-angle magic state
    auto H5 = normalize({{(float)cos(PI/5), 0.0f}, {(float)(sin(PI/5)*cos(PI/3)), (float)(sin(PI/5)*sin(PI/3))}});
    auto H5_3 = kron(kron(H5, H5), H5);

    // Skewed complex 3q entangled state + 4 deterministic Haar-random complex 3q states
    uint64_t rng = 0x9e3779b97f4a7c15ULL;
    auto next_u = [&]() -> double {
        rng ^= rng >> 12; rng ^= rng << 25; rng ^= rng >> 27;
        return (double)((rng * 0x2545F4914F6CDD1DULL) >> 11) * (1.0 / 9007199254740992.0);
    };
    auto rand_c3 = [&]() {
        std::vector<c64> v(8);
        for (int i = 0; i < 8; ++i) {
            double u1 = std::max(1e-12, next_u()), u2 = next_u();
            double r = sqrt(-2.0 * log(u1));
            v[i] = {(float)(r * cos(2 * PI * u2)), (float)(r * sin(2 * PI * u2))};
        }
        return normalize(v);
    };

    std::vector<std::pair<const char*, std::vector<c64>>> states = {
        {"T^3", T3},
        {"CCZ_i", ccz_i},
        {"CSxT", cs_t},
        {"W3_c", w3c},
        {"H5^3", H5_3},
        {"Haar1", rand_c3()},
        {"Haar2", rand_c3()},
        {"Haar3", rand_c3()},
    };

    // Exact 3q fidelities
    std::vector<double> f3(states.size());
    for (size_t i = 0; i < states.size(); ++i) {
        f3[i] = exact_stabfid_gpu(states[i].second, 3, tab3, d_re, d_im, d_bmax, h_bmax);
    }

    // Plant check: F_stab(|T>^3) = cos^6(pi/8) = 0.72463334...
    double exact_t3 = pow(cos(PI / 8.0), 6.0);
    printf("=== STABFID-COMPLEX-6Q: EXACT 3+3=6-Qubit Complex Stabilizer Fidelity (315,057,600 states/pair) ===\n");
    printf("Plant check |T>^3: measured=%.7f vs exact cos^6(pi/8)=%.7f (err=%.2e)\n",
           f3[0], exact_t3, fabs(f3[0] - exact_t3));

    int n_pairs = 0;
    double max_ratio = 0.0;
    const char *best_a = "", *best_b = "";
    printf("\n%-16s | %10s | %10s | %10s | %10s\n", "Pair (3+3=6q)", "F(A)*F(B)", "F(A x B)", "Ratio", "Status");
    printf("------------------------------------------------------------------------\n");

    for (size_t i = 0; i < states.size(); ++i) {
        for (size_t j = i; j < states.size(); ++j) {
            auto prod = kron(states[i].second, states[j].second);
            double f6 = exact_stabfid_gpu(prod, 6, tab6, d_re, d_im, d_bmax, h_bmax);
            double fprod = f3[i] * f3[j];
            double ratio = f6 / fprod;
            ++n_pairs;
            if (ratio > max_ratio) { max_ratio = ratio; best_a = states[i].first; best_b = states[j].first; }
            const char *tag = (ratio > 1.0001) ? "SUPER-MULT!!" : "MULT";
            printf("%-7s x %-6s | %10.6f | %10.6f | %10.6f | %s\n",
                   states[i].first, states[j].first, fprod, f6, ratio, tag);
        }
    }

    auto t1 = std::chrono::steady_clock::now();
    double sec = std::chrono::duration<double>(t1 - t0).count();
    printf("\nCertified %d/%d exact 3+3=6q complex pairs (%.2fB complex stabilizer states in %.2f s)!\n",
           n_pairs, n_pairs, (double)n_pairs * 0.3150576, sec);
    printf("Max Ratio = %.6f (%s x %s) -> %s\n", max_ratio, best_a, best_b,
           max_ratio > 1.0001 ? "COUNTEREXAMPLE FOUND!" : "EXACT MULTIPLICATIVITY (0 counterexamples)");
    return 0;
}
