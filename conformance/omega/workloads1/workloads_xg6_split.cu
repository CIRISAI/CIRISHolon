// WORKLOADS-1 S3 item 3: XG6 / PRICE-FORM-2 launch-split benchmark.
// Splits a fixed batch of 8,192 heavy double-precision matrix-chain records (~13.7 ms total on sm_89,
// matching L2GPU P saturated batch size) over exact divisors L in {1, 2, 4, 16}, measured both
// async-pipelined and per-launch synced, verifying bit-identical outputs across all L (XG6).
// Built with: nvcc -O3 -arch=sm_89 -fmad=false -prec-div=true -prec-sqrt=true -ftz=false
// Usage: workloads_xg6_split <nrec> <iters> <reps>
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

// Deterministic f64 SU(2)-like 2x2 chain per record (no FMA, gather-only).
__global__ void xg6_chain_kernel(int lo, int count, int iters, const double* __restrict__ in, double* __restrict__ out) {
    int tid = blockIdx.x * blockDim.x + threadIdx.x;
    if (tid >= count) return;
    int idx = lo + tid;
    double a0 = in[4 * idx + 0], a1 = in[4 * idx + 1];
    double b0 = in[4 * idx + 2], b1 = in[4 * idx + 3];
    double c = 0.9998476951563913, s = 0.01745240643728351;
    for (int k = 0; k < iters; ++k) {
        double na0 = c * a0 - s * b0;
        double na1 = c * a1 - s * b1;
        double nb0 = s * a0 + c * b0;
        double nb1 = s * a1 + c * b1;
        a0 = na0; a1 = na1; b0 = nb0; b1 = nb1;
    }
    out[idx] = a0 * a0 + a1 * a1 + b0 * b0 + b1 * b1;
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

int main(int argc, char** argv) {
    int nrec = (argc > 1) ? atoi(argv[1]) : 8192;
    int iters = (argc > 2) ? atoi(argv[2]) : 25000;
    int reps = (argc > 3) ? atoi(argv[3]) : 9;

    std::vector<double> h_in((size_t)nrec * 4);
    for (int i = 0; i < nrec; ++i) {
        h_in[4 * i + 0] = sin(0.001 * (i + 1));
        h_in[4 * i + 1] = cos(0.0013 * (i + 1));
        h_in[4 * i + 2] = 0.5 * sin(0.0017 * (i + 1));
        h_in[4 * i + 3] = 0.5 * cos(0.0019 * (i + 1));
    }
    double *d_in, *d_out;
    CK(cudaMalloc(&d_in, h_in.size() * sizeof(double)));
    CK(cudaMalloc(&d_out, (size_t)nrec * sizeof(double)));
    CK(cudaMemcpy(d_in, h_in.data(), h_in.size() * sizeof(double), cudaMemcpyHostToDevice));

    cudaStream_t stream;
    CK(cudaStreamCreate(&stream));
    cudaEvent_t e0, e1;
    CK(cudaEventCreate(&e0)); CK(cudaEventCreate(&e1));

    int Ls[4] = {1, 2, 4, 16};
    uint64_t ref_hash = 0;
    double base_async_w = 0.0, base_sync_w = 0.0;

    for (int mode = 0; mode < 2; ++mode) { // 0 = async-pipelined, 1 = per-launch synced
        for (int li = 0; li < 4; ++li) {
            int L = Ls[li];
            int chunk = nrec / L;
            int blk = 256;
            int grd = (chunk + blk - 1) / blk;
            std::vector<double> vw, vk;
            uint64_t h = 0;
            for (int r = -2; r < reps; ++r) {
                CK(cudaStreamSynchronize(stream));
                double t0 = now_ms();
                CK(cudaEventRecord(e0, stream));
                for (int l = 0; l < L; ++l) {
                    xg6_chain_kernel<<<grd, blk, 0, stream>>>(l * chunk, chunk, iters, d_in, d_out);
                    if (mode == 1) CK(cudaStreamSynchronize(stream));
                }
                CK(cudaEventRecord(e1, stream));
                CK(cudaStreamSynchronize(stream));
                double t1 = now_ms();
                float kms = 0.0f;
                CK(cudaEventElapsedTime(&kms, e0, e1));
                if (r < 0) continue;
                vw.push_back(t1 - t0);
                vk.push_back((double)kms);
                if (r == 0) {
                    std::vector<double> h_out(nrec);
                    CK(cudaMemcpy(h_out.data(), d_out, (size_t)nrec * sizeof(double), cudaMemcpyDeviceToHost));
                    h = fnv_doubles(h_out.data(), h_out.size());
                }
            }
            if (mode == 0 && L == 1) ref_hash = h;
            double mw, iw, mk, ik;
            med_iqr(vw, mw, iw); med_iqr(vk, mk, ik);
            if (mode == 0 && L == 1) base_async_w = mw;
            if (mode == 1 && L == 1) base_sync_w = mw;
            double base = (mode == 0) ? base_async_w : base_sync_w;
            double s_launch = (mw - base) / mw;
            printf("S3_XG6 mode=%s nrec=%d iters=%d L=%d wall_ms=%.4f (iqr=%.4f rel=%.4f) kern_ms=%.4f s_launch=%.5f hash=%016llx match=%d\n",
                   mode == 0 ? "async" : "synced", nrec, iters, L, mw, iw, iw / mw, mk, s_launch,
                   (unsigned long long)h, h == ref_hash ? 1 : 0);
        }
    }
    CK(cudaEventDestroy(e0)); CK(cudaEventDestroy(e1));
    CK(cudaStreamDestroy(stream));
    CK(cudaFree(d_in)); CK(cudaFree(d_out));
    return 0;
}
