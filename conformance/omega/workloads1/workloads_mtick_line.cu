// WORKLOADS-1 S4b: GPU m-tick slab line kernel (Drive.lean::mTickEquiv, m_tick_slab_perm).
// Runs B = 256 independent 1D two-component walk lines of length n (512 or 4096) in global memory,
// z = 1, host-precomputed coin (c, s) = (cos(pi/4), sin(pi/4)), -fmad=false.
// Compares fused (1 outer-tick launch) vs separate (1 full + m-1 slab launches) and matches CPU -fma bit-for-bit.
// Usage: workloads_mtick_line <n> <B> <ticks> <reps> [--plant-no-reflect]
#include <cstdio>
#include <cstdlib>
#include <cstdint>
#include <cstring>
#include <cmath>
#include <vector>
#include <algorithm>
#include <time.h>
#include <cuda_runtime.h>

#define CK(x) do { cudaError_t e_ = (x); if (e_ != cudaSuccess) { fprintf(stderr, "CUDA %s at %s:%d\n", cudaGetErrorString(e_), __FILE__, __LINE__); exit(3); } } while (0)

static double now_ms() {
    struct timespec ts;
    clock_gettime(CLOCK_MONOTONIC, &ts);
    return (double)ts.tv_sec * 1e3 + (double)ts.tv_nsec * 1e-6;
}

// One full plain step on ring [0, n): coin then periodic shift by z=1.
// State layout per line b: 4 * n doubles: [4*y + 0..3] = (ur, ui, dr, di).
__device__ __forceinline__ void step_full_line(const double* __restrict__ src, double* __restrict__ dst,
                                               int n, double c, double s) {
    for (int y = 0; y < n; ++y) {
        int ym = (y == 0) ? (n - 1) : (y - 1);
        int yp = (y + 1 == n) ? 0 : (y + 1);
        // u'(y) comes from (y-1) coin's u: c*u - s*d
        double ur_m = src[4 * ym + 0], ui_m = src[4 * ym + 1];
        double dr_m = src[4 * ym + 2], di_m = src[4 * ym + 3];
        double ur_p = src[4 * yp + 0], ui_p = src[4 * yp + 1];
        double dr_p = src[4 * yp + 2], di_p = src[4 * yp + 3];
        dst[4 * y + 0] = c * ur_m - s * dr_m;
        dst[4 * y + 1] = c * ui_m - s * di_m;
        dst[4 * y + 2] = s * ur_p + c * dr_p;
        dst[4 * y + 3] = s * ui_p + c * di_p;
    }
}

// One reflecting slab step on [a, b) with z=1 (Drive.lean::reflFn). Outside [a, b) is identity.
// plant_no_reflect: drops reflection at right wall (b-1) -> loses norm & breaks bijection.
__device__ __forceinline__ void step_slab_line(const double* __restrict__ src, double* __restrict__ dst,
                                               int n, int a, int b, double c, double s, int plant_no_reflect) {
    for (int y = 0; y < a; ++y) {
        dst[4 * y + 0] = src[4 * y + 0]; dst[4 * y + 1] = src[4 * y + 1];
        dst[4 * y + 2] = src[4 * y + 2]; dst[4 * y + 3] = src[4 * y + 3];
    }
    for (int y = b; y < n; ++y) {
        dst[4 * y + 0] = src[4 * y + 0]; dst[4 * y + 1] = src[4 * y + 1];
        dst[4 * y + 2] = src[4 * y + 2]; dst[4 * y + 3] = src[4 * y + 3];
    }
    for (int y = a; y < b; ++y) {
        // u'(y): from u_c(y-1) if y > a, else reflected d_c(a)
        double u_r, u_i, d_r, d_i;
        if (y > a) {
            int ym = y - 1;
            u_r = c * src[4 * ym + 0] - s * src[4 * ym + 2];
            u_i = c * src[4 * ym + 1] - s * src[4 * ym + 3];
        } else {
            // (a, false) -> (a, true) under reflFn(a, b, 1)
            u_r = s * src[4 * a + 0] + c * src[4 * a + 2];
            u_i = s * src[4 * a + 1] + c * src[4 * a + 3];
        }
        // d'(y): from d_c(y+1) if y + 1 < b, else reflected u_c(b-1)
        if (y + 1 < b) {
            int yp = y + 1;
            d_r = s * src[4 * yp + 0] + c * src[4 * yp + 2];
            d_i = s * src[4 * yp + 1] + c * src[4 * yp + 3];
        } else {
            if (plant_no_reflect) {
                d_r = 0.0; d_i = 0.0;
            } else {
                int bm1 = b - 1;
                d_r = c * src[4 * bm1 + 0] - s * src[4 * bm1 + 2];
                d_i = c * src[4 * bm1 + 1] - s * src[4 * bm1 + 3];
            }
        }
        dst[4 * y + 0] = u_r; dst[4 * y + 1] = u_i;
        dst[4 * y + 2] = d_r; dst[4 * y + 3] = d_i;
    }
}

__global__ void mtick_fused_kernel(double* buf0, double* buf1, int n, int B, int a, int b, int m,
                                   double c, double s, int plant_no_reflect) {
    int line = blockIdx.x * blockDim.x + threadIdx.x;
    if (line >= B) return;
    double* cur = buf0 + (size_t)line * 4 * n;
    double* nxt = buf1 + (size_t)line * 4 * n;
    step_full_line(cur, nxt, n, c, s);
    double* tmp = cur; cur = nxt; nxt = tmp;
    for (int k = 1; k < m; ++k) {
        step_slab_line(cur, nxt, n, a, b, c, s, plant_no_reflect);
        tmp = cur; cur = nxt; nxt = tmp;
    }
    // If m is odd, result is in buf1; copy or leave handled by host swap
}

__global__ void mtick_full_kernel(const double* src, double* dst, int n, int B, double c, double s) {
    int line = blockIdx.x * blockDim.x + threadIdx.x;
    if (line >= B) return;
    step_full_line(src + (size_t)line * 4 * n, dst + (size_t)line * 4 * n, n, c, s);
}

__global__ void mtick_slab_kernel(const double* src, double* dst, int n, int B, int a, int b,
                                  double c, double s, int plant_no_reflect) {
    int line = blockIdx.x * blockDim.x + threadIdx.x;
    if (line >= B) return;
    step_slab_line(src + (size_t)line * 4 * n, dst + (size_t)line * 4 * n, n, a, b, c, s, plant_no_reflect);
}

static uint64_t fnv_doubles(const double* a, size_t n) {
    uint64_t h = 14695981039346656037ULL;
    for (size_t i = 0; i < n; ++i) {
        uint64_t b; memcpy(&b, &a[i], 8);
        h ^= b; h *= 1099511628211ULL;
    }
    return h;
}

static void med_iqr(std::vector<double> v, double& med, double& iqr) {
    std::sort(v.begin(), v.end());
    size_t n = v.size();
    med = v[n / 2];
    iqr = v[(3 * n) / 4] - v[n / 4];
}

struct ModeRes { double kern_ms, kern_iqr, wall_ms, wall_iqr, norm; uint64_t hash0; };

static ModeRes run_mode(int n, int B, int ticks, int reps, int a, int b, int m, int fused,
                        double c, double s, int plant_no_reflect, const std::vector<double>& h_init,
                        cudaStream_t stream) {
    size_t bytes = (size_t)B * 4 * n * sizeof(double);
    double *d0, *d1;
    CK(cudaMalloc(&d0, bytes));
    CK(cudaMalloc(&d1, bytes));
    cudaEvent_t e0, e1;
    CK(cudaEventCreate(&e0)); CK(cudaEventCreate(&e1));
    int blk = 64;
    int grd = (B + blk - 1) / blk;
    std::vector<double> vk, vw;
    double norm0 = 0.0;
    uint64_t hash0 = 0;

    for (int r = -2; r < reps; ++r) {
        CK(cudaMemcpy(d0, h_init.data(), bytes, cudaMemcpyHostToDevice));
        CK(cudaStreamSynchronize(stream));
        double *cur = d0, *nxt = d1;
        double tw0 = now_ms();
        CK(cudaEventRecord(e0, stream));
        for (int t = 0; t < ticks; ++t) {
            if (fused) {
                mtick_fused_kernel<<<grd, blk, 0, stream>>>(cur, nxt, n, B, a, b, m, c, s, plant_no_reflect);
                if (m % 2 == 1) std::swap(cur, nxt);
            } else {
                mtick_full_kernel<<<grd, blk, 0, stream>>>(cur, nxt, n, B, c, s);
                std::swap(cur, nxt);
                for (int k = 1; k < m; ++k) {
                    mtick_slab_kernel<<<grd, blk, 0, stream>>>(cur, nxt, n, B, a, b, c, s, plant_no_reflect);
                    std::swap(cur, nxt);
                }
            }
        }
        CK(cudaEventRecord(e1, stream));
        CK(cudaStreamSynchronize(stream));
        double tw1 = now_ms();
        float kms = 0.0f;
        CK(cudaEventElapsedTime(&kms, e0, e1));
        if (r < 0) continue;
        vk.push_back((double)kms);
        vw.push_back(tw1 - tw0);
        if (r == 0) {
            std::vector<double> line0(4 * n);
            CK(cudaMemcpy(line0.data(), cur, 4 * n * sizeof(double), cudaMemcpyDeviceToHost));
            hash0 = fnv_doubles(line0.data(), line0.size());
            norm0 = 0.0;
            for (double v : line0) norm0 += v * v;
        }
    }
    CK(cudaEventDestroy(e0)); CK(cudaEventDestroy(e1));
    CK(cudaFree(d0)); CK(cudaFree(d1));
    double mk, ik, mw, iw;
    med_iqr(vk, mk, ik); med_iqr(vw, mw, iw);
    return {mk, ik, mw, iw, norm0, hash0};
}

int main(int argc, char** argv) {
    if (argc < 5) {
        fprintf(stderr, "usage: %s <n> <B> <ticks> <reps> [--plant-no-reflect]\n", argv[0]);
        return 2;
    }
    int n = atoi(argv[1]);
    int B = atoi(argv[2]);
    int ticks = atoi(argv[3]);
    int reps = atoi(argv[4]);
    int plant_nr = (argc > 5 && strcmp(argv[5], "--plant-no-reflect") == 0) ? 1 : 0;

    // Host-precomputed coin constants (exact bit match with CPU)
    double c = cos(M_PI / 4.0);
    double s = sin(M_PI / 4.0);

    // Non-uniform localized Gaussian packet centered at n/8 (inside all slabs f >= 0.25)
    std::vector<double> line0(4 * n, 0.0);
    double center = (double)(n / 8);
    double sig = 6.0;
    double n0 = 0.0;
    for (int y = 0; y < n; ++y) {
        double d = (double)y - center;
        double g = exp(-0.5 * (d / sig) * (d / sig));
        line0[4 * y + 0] = g;
        line0[4 * y + 1] = 0.25 * g;
        line0[4 * y + 2] = -0.5 * g;
        line0[4 * y + 3] = 0.125 * g;
        n0 += line0[4 * y + 0] * line0[4 * y + 0] + line0[4 * y + 1] * line0[4 * y + 1]
            + line0[4 * y + 2] * line0[4 * y + 2] + line0[4 * y + 3] * line0[4 * y + 3];
    }
    double inv = 1.0 / sqrt(n0);
    for (double& v : line0) v *= inv;

    std::vector<double> h_init((size_t)B * 4 * n);
    for (int l = 0; l < B; ++l) memcpy(&h_init[(size_t)l * 4 * n], line0.data(), 4 * n * sizeof(double));

    cudaStream_t stream;
    CK(cudaStreamCreate(&stream));

    double fracs[3] = {0.25, 0.50, 1.00};
    for (double f : fracs) {
        int a = 0, b = (int)floor(f * n);
        if (plant_nr && (f != 0.50)) continue;
        ModeRes base_f = run_mode(n, B, ticks, reps, a, b, 1, 1, c, s, plant_nr, h_init, stream);
        ModeRes base_s = run_mode(n, B, ticks, reps, a, b, 1, 0, c, s, plant_nr, h_init, stream);
        printf("S4_GPU n=%d B=%d f=%.2f m=1 fused_ms=%.4f (iqr=%.4f) sep_ms=%.4f norm=%.15f hash=%016llx match=%d\n",
               n, B, f, base_f.kern_ms, base_f.kern_iqr, base_s.kern_ms, base_f.norm,
               (unsigned long long)base_f.hash0, base_f.hash0 == base_s.hash0 ? 1 : 0);
        for (int m = 2; m <= 4; ++m) {
            if (plant_nr && m != 2) continue;
            ModeRes rf = run_mode(n, B, ticks, reps, a, b, m, 1, c, s, plant_nr, h_init, stream);
            ModeRes rs = run_mode(n, B, ticks, reps, a, b, m, 0, c, s, plant_nr, h_init, stream);
            double c_fused = (rf.kern_ms - base_f.kern_ms) / ((m - 1) * base_f.kern_ms);
            double c_sep   = (rs.kern_ms - base_s.kern_ms) / ((m - 1) * base_s.kern_ms);
            double c_fused_w = (rf.wall_ms - base_f.wall_ms) / ((m - 1) * base_f.wall_ms);
            double c_sep_w   = (rs.wall_ms - base_s.wall_ms) / ((m - 1) * base_s.wall_ms);
            printf("S4_GPU n=%d B=%d f=%.2f m=%d plant=%d fused_ms=%.4f (iqr=%.4f) sep_ms=%.4f c_fused=%.4f c_sep=%.4f c_fused_w=%.4f c_sep_w=%.4f norm=%.15f hash=%016llx match=%d\n",
                   n, B, f, m, plant_nr, rf.kern_ms, rf.kern_iqr, rs.kern_ms, c_fused, c_sep, c_fused_w, c_sep_w,
                   rf.norm, (unsigned long long)rf.hash0, rf.hash0 == rs.hash0 ? 1 : 0);
        }
    }
    CK(cudaStreamDestroy(stream));
    return 0;
}
