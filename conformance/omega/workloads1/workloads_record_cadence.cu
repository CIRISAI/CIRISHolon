// WORKLOADS-1 S2: Record cadence on array_walk2.cu's exact plain-tick loop.
// Built with: nvcc -O3 -arch=sm_89 -fmad=false -prec-div=true -prec-sqrt=true -ftz=false
//   -DREC_MODE=0 (EVERY_TICK) | 1 (END_ONLY) | 2 (SPARSE_50) [-DPLANT_REC_DELAY=5]
// Usage: workloads_record_cadence <C> <T> <reps>
#include <cstdio>
#include <cstdlib>
#include <cstdint>
#include <cmath>
#include <vector>
#include <algorithm>
#include <cuda_runtime.h>

#define CK(x) do { cudaError_t e_ = (x); if (e_ != cudaSuccess) { fprintf(stderr, "CUDA %s at %s:%d\n", cudaGetErrorString(e_), __FILE__, __LINE__); exit(3); } } while (0)

#ifndef REC_MODE
#define REC_MODE 0
#endif
#ifndef PLANT_REC_DELAY
#define PLANT_REC_DELAY 1
#endif

#define D 16
#define POLL_CAP (1u << 28)

__global__ void __launch_bounds__(1024, 1) record_cadence_run(
    double* psi, volatile double* pub, volatile unsigned int* key,
    volatile double* rec, unsigned long long* blk_cycles, volatile int* abortf,
    unsigned int npos, unsigned int C, unsigned int T, double cth, double sth)
{
    if (threadIdx.x != 0) return;
    const int p = (int)blockIdx.x;
    if (p >= (int)npos) return;
    const int hasL = p > 0, hasR = p + 1 < (int)npos;
    double* my = psi + (size_t)p * C * 2;
    const unsigned long long c_start = (unsigned long long)clock64();
    for (unsigned int t = 0; t < T; ++t) {
        // Coin
        for (unsigned int i = 0; i < C; ++i) {
            double r = my[2 * i], l = my[2 * i + 1];
            my[2 * i] = cth * r - sth * l;
            my[2 * i + 1] = sth * r + cth * l;
        }
        // Publish boundary amplitudes
        const double toR = my[2 * (C - 1)];
        const double toL = my[1];
        const unsigned int step = t + 1u;
        const unsigned int slot = t % D;
        pub[((size_t)p * D + slot) * 2] = toR;
        pub[((size_t)p * D + slot) * 2 + 1] = toL;
        __threadfence();
        key[(size_t)p * D + slot] = step;
        __threadfence();
        // Wait for neighbours
        int got0 = !hasL, got1 = !hasR;
        unsigned int polls = 0;
        while (!(got0 && got1)) {
            if (!got0 && key[(size_t)(p - 1) * D + slot] == step) got0 = 1;
            if (!got1 && key[(size_t)(p + 1) * D + slot] == step) got1 = 1;
            ++polls;
            if (polls > POLL_CAP) { abortf[0] = p + 1; return; }
            if ((polls & 0xFFFFu) == 0u && abortf[0] != 0) return;
        }
        __threadfence();
        double in0 = hasL ? pub[((size_t)(p - 1) * D + slot) * 2] : 0.0;
        double in1 = hasR ? pub[((size_t)(p + 1) * D + slot) * 2 + 1] : 0.0;
        // Hop
        for (unsigned int i = C - 1; i > 0; --i) my[2 * i] = my[2 * (i - 1)];
        my[0] = in0;
        for (unsigned int i = 0; i + 1 < C; ++i) my[2 * i + 1] = my[2 * (i + 1) + 1];
        my[2 * (C - 1) + 1] = in1;

        // Record write (compile-time cadence mode)
#if REC_MODE == 0
        // EVERY_TICK
        volatile double* r = rec + ((size_t)t * npos + p) * C;
        for (unsigned int i = 0; i < C; ++i) {
            double w = my[2 * i] * my[2 * i] + my[2 * i + 1] * my[2 * i + 1];
            r[i] = w;
#if PLANT_REC_DELAY > 1
            for (int d = 1; d < PLANT_REC_DELAY; ++d) {
                rec[(((size_t)d * T + t) * npos + p) * C + i] = w;
            }
#endif
        }
#elif REC_MODE == 1
        // END_ONLY
        if (t + 1u == T) {
            volatile double* r = rec + (size_t)p * C;
            for (unsigned int i = 0; i < C; ++i) r[i] = my[2 * i] * my[2 * i] + my[2 * i + 1] * my[2 * i + 1];
        }
#elif REC_MODE == 2
        // SPARSE_50: t % 50 == 0 and t == T - 1 (slot 12 for T = 600)
        if ((t % 50u == 0u) || (t + 1u == T)) {
            size_t rslot = (t + 1u == T) ? ((T + 49u) / 50u) : (t / 50u);
            volatile double* r = rec + (rslot * npos + p) * C;
            for (unsigned int i = 0; i < C; ++i) r[i] = my[2 * i] * my[2 * i] + my[2 * i + 1] * my[2 * i + 1];
        }
#endif
    }
    const unsigned long long c_end = (unsigned long long)clock64();
    blk_cycles[p] = c_end - c_start;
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
    if (argc < 4) {
        fprintf(stderr, "usage: %s <C> <T> <reps>\n", argv[0]);
        return 2;
    }
    unsigned int npos = 38;
    unsigned int C = (unsigned int)atoi(argv[1]);
    unsigned int T = (unsigned int)atoi(argv[2]);
    int reps = atoi(argv[3]);
    double cth = cos(M_PI / 4.0), sth = sin(M_PI / 4.0);

    std::vector<double> h_init((size_t)npos * C * 2, 0.0);
    h_init[((size_t)(npos / 2) * C + C / 2) * 2] = 1.0;

    size_t rec_slots = (REC_MODE == 0) ? ((size_t)T * PLANT_REC_DELAY) : ((REC_MODE == 1) ? 1 : ((T + 49u) / 50u + 1));
    double *d_psi, *d_pub, *d_rec;
    unsigned int *d_key;
    unsigned long long *d_clk;
    int *d_abort;
    CK(cudaMalloc(&d_psi, h_init.size() * sizeof(double)));
    CK(cudaMalloc(&d_pub, (size_t)npos * D * 2 * sizeof(double)));
    CK(cudaMalloc(&d_key, (size_t)npos * D * sizeof(unsigned int)));
    CK(cudaMalloc(&d_rec, rec_slots * npos * C * sizeof(double)));
    CK(cudaMalloc(&d_clk, npos * sizeof(unsigned long long)));
    CK(cudaMalloc(&d_abort, sizeof(int)));

    std::vector<double> vmax, vmed;
    uint64_t psi_hash = 0, rec_hash = 0;
    double norm = 0.0;
    for (int r = -2; r < reps; ++r) {
        CK(cudaMemcpy(d_psi, h_init.data(), h_init.size() * sizeof(double), cudaMemcpyHostToDevice));
        CK(cudaMemset(d_key, 0, (size_t)npos * D * sizeof(unsigned int)));
        CK(cudaMemset(d_abort, 0, sizeof(int)));
        record_cadence_run<<<npos, 1024>>>(d_psi, d_pub, d_key, d_rec, d_clk, d_abort, npos, C, T, cth, sth);
        CK(cudaDeviceSynchronize());
        int ab = 0; CK(cudaMemcpy(&ab, d_abort, sizeof(int), cudaMemcpyDeviceToHost));
        if (ab != 0) { fprintf(stderr, "ABORTED at pos %d\n", ab); return 4; }
        if (r < 0) continue; // 2 warmups
        std::vector<unsigned long long> h_clk(npos);
        CK(cudaMemcpy(h_clk.data(), d_clk, npos * sizeof(unsigned long long), cudaMemcpyDeviceToHost));
        std::vector<double> per_tick(npos);
        for (unsigned int p = 0; p < npos; ++p) per_tick[p] = (double)h_clk[p] / (double)T;
        std::sort(per_tick.begin(), per_tick.end());
        vmax.push_back(per_tick.back());
        vmed.push_back(per_tick[npos / 2]);
        if (r == 0) {
            std::vector<double> h_psi(h_init.size());
            CK(cudaMemcpy(h_psi.data(), d_psi, h_psi.size() * sizeof(double), cudaMemcpyDeviceToHost));
            psi_hash = fnv_doubles(h_psi.data(), h_psi.size());
            size_t final_slot = (REC_MODE == 0) ? (T - 1) : ((REC_MODE == 1) ? 0 : ((T + 49u) / 50u));
            std::vector<double> h_rec((size_t)npos * C);
            CK(cudaMemcpy(h_rec.data(), d_rec + final_slot * npos * C, h_rec.size() * sizeof(double), cudaMemcpyDeviceToHost));
            rec_hash = fnv_doubles(h_rec.data(), h_rec.size());
            norm = 0.0;
            for (double v : h_rec) norm += v;
        }
    }
    double mmax, imax, mmed, imed;
    med_iqr(vmax, mmax, imax);
    med_iqr(vmed, mmed, imed);
    printf("S2_REC mode=%d plant=%d C=%u T=%u npos=%u reps=%d cyc_max=%.2f (iqr=%.2f rel=%.4f) cyc_med=%.2f norm=%.15f psi_h=%016llx rec_h=%016llx\n",
           REC_MODE, PLANT_REC_DELAY, C, T, npos, reps, mmax, imax, imax / mmax, mmed, norm,
           (unsigned long long)psi_hash, (unsigned long long)rec_hash);
    CK(cudaFree(d_psi)); CK(cudaFree(d_pub)); CK(cudaFree(d_key));
    CK(cudaFree(d_rec)); CK(cudaFree(d_clk)); CK(cudaFree(d_abort));
    return 0;
}
