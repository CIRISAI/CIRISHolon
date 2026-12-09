// WORKLOADS-1 S1: Lanes' device tier on the box (SPEC_S1X Appendix A, Lane B timing harness).
// Exact 3D walk sub-step S_a(z) (4 f64 = 32 B/cell, 5 sub-steps/frame: S0(1), S1(1), S2(2), S1(1), S0(1)),
// periodic boundary conditions, split into S slabs along axis 2 with halo h planes on each side refreshed
// before S_2(2), plus per-frame plane-digest and norm checkpoint.
// Built with: nvcc -O3 -arch=sm_89 -fmad=false -prec-div=true -prec-sqrt=true -ftz=false
// Usage: workloads_box_halo <n> <S> <frames> <reps> [--plant-halo-delay K] [--plant-halo-depth H]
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

// 4 f64 per cell: (u.re, u.im, d.re, d.im).
// Axis 0: P = 0.5*(u+d), Q = 0.5*(u-d), shift P +z, Q -z; u' = P'+Q', d' = P'-Q'.
// Axis 1: P = 0.5*(u-i*d), Q = 0.5*(u+i*d), shift P +z, Q -z; u' = P'+Q', d' = i*(P'-Q').
// Axis 2: P = u, Q = d, shift P +z, Q -z; u' = P', d' = Q'.
// Sub-step along axis 0 or 1: purely within each z-plane (reach 0 along axis 2, onsite_front_zero).
__global__ void substep_xy(const double* __restrict__ src, double* __restrict__ dst,
                           int n, int nz_slab, int halo, int axis, int zhop) {
    size_t plane_sz = (size_t)n * (size_t)n;
    size_t total = (size_t)nz_slab * plane_sz;
    size_t idx = (size_t)blockIdx.x * blockDim.x + threadIdx.x;
    size_t stride = (size_t)gridDim.x * blockDim.x;
    for (size_t t = idx; t < total; t += stride) {
        int lz = (int)(t / plane_sz);
        size_t rem = t - (size_t)lz * plane_sz;
        int y = (int)(rem / (size_t)n);
        int x = (int)(rem - (size_t)y * (size_t)n);
        int pz = lz + halo;
        size_t base_plane = (size_t)pz * plane_sz;
        int xm = (x - zhop + n) % n, xp = (x + zhop) % n;
        int ym = (y - zhop + n) % n, yp = (y + zhop) % n;
        size_t im = (axis == 0) ? (base_plane + (size_t)y * n + xm) : (base_plane + (size_t)ym * n + x);
        size_t ip = (axis == 0) ? (base_plane + (size_t)y * n + xp) : (base_plane + (size_t)yp * n + x);
        size_t io = base_plane + (size_t)y * n + x;
        double umr = src[4 * im + 0], umi = src[4 * im + 1], dmr = src[4 * im + 2], dmi = src[4 * im + 3];
        double upr = src[4 * ip + 0], upi = src[4 * ip + 1], dpr = src[4 * ip + 2], dpi = src[4 * ip + 3];
        double pr, pi, qr, qi, ur, ui, dr, di;
        if (axis == 0) {
            pr = 0.5 * (umr + dmr); pi = 0.5 * (umi + dmi);
            qr = 0.5 * (upr - dpr); qi = 0.5 * (upi - dpi);
            ur = pr + qr; ui = pi + qi;
            dr = pr - qr; di = pi - qi;
        } else {
            // u - i*d = (ur + di) + i*(ui - dr); u + i*d = (ur - di) + i*(ui + dr)
            pr = 0.5 * (umr + dmi); pi = 0.5 * (umi - dmr);
            qr = 0.5 * (upr - dpi); qi = 0.5 * (upi + dpr);
            ur = pr + qr; ui = pi + qi;
            // i*(P' - Q') = -(pi - qi) + i*(pr - qr)
            dr = -(pi - qi); di = (pr - qr);
        }
        dst[4 * io + 0] = ur; dst[4 * io + 1] = ui;
        dst[4 * io + 2] = dr; dst[4 * io + 3] = di;
    }
}

// Sub-step along axis 2: reads z - zhop (for u) and z + zhop (for d) from slab+halo buffer.
// When S == 1 (halo == 0), wraps periodically mod n.
__global__ void substep_z(const double* __restrict__ src, double* __restrict__ dst,
                          int n, int nz_slab, int halo, int zhop, int periodic_single) {
    size_t plane_sz = (size_t)n * (size_t)n;
    size_t total = (size_t)nz_slab * plane_sz;
    size_t idx = (size_t)blockIdx.x * blockDim.x + threadIdx.x;
    size_t stride = (size_t)gridDim.x * blockDim.x;
    for (size_t t = idx; t < total; t += stride) {
        int lz = (int)(t / plane_sz);
        size_t xy = t - (size_t)lz * plane_sz;
        int pz = lz + halo;
        int zm = periodic_single ? ((lz - zhop + nz_slab) % nz_slab) : (pz - zhop);
        int zp = periodic_single ? ((lz + zhop) % nz_slab) : (pz + zhop);
        size_t im = (size_t)zm * plane_sz + xy;
        size_t ip = (size_t)zp * plane_sz + xy;
        size_t io = (size_t)pz * plane_sz + xy;
        dst[4 * io + 0] = src[4 * im + 0];
        dst[4 * io + 1] = src[4 * im + 1];
        dst[4 * io + 2] = src[4 * ip + 2];
        dst[4 * io + 3] = src[4 * ip + 3];
    }
}

// Per-plane deterministic digest (FNV-1a over IEEE-754 bits in rising xy order) and plane norm.
__global__ void plane_checkpoint(const double* __restrict__ src, int n, int nz_slab, int halo,
                                 uint64_t* __restrict__ digests, double* __restrict__ norms) {
    int lz = blockIdx.x * blockDim.x + threadIdx.x;
    if (lz >= nz_slab) return;
    size_t plane_sz = (size_t)n * (size_t)n;
    size_t base = (size_t)(lz + halo) * plane_sz * 4;
    uint64_t h = 14695981039346656037ULL;
    double norm = 0.0;
    for (size_t i = 0; i < plane_sz; ++i) {
        double a0 = src[base + 4 * i + 0];
        double a1 = src[base + 4 * i + 1];
        double a2 = src[base + 4 * i + 2];
        double a3 = src[base + 4 * i + 3];
        norm += a0 * a0 + a1 * a1 + a2 * a2 + a3 * a3;
        uint64_t b0 = __double_as_longlong(a0);
        uint64_t b1 = __double_as_longlong(a1);
        uint64_t b2 = __double_as_longlong(a2);
        uint64_t b3 = __double_as_longlong(a3);
        h ^= b0; h *= 1099511628211ULL;
        h ^= b1; h *= 1099511628211ULL;
        h ^= b2; h *= 1099511628211ULL;
        h ^= b3; h *= 1099511628211ULL;
    }
    digests[lz] = h;
    norms[lz] = norm;
}

struct RunRes {
    double wall_ms, work_ms, halo_ms, ckpt_ms, launch_ms;
    std::vector<uint64_t> digests;
    double norm_sum;
};

static RunRes run_once(int n, int S, int frames, int halo_delay, int halo_depth,
                       const std::vector<double>& h_init, cudaStream_t stream) {
    int nz_slab = n / S;
    int halo = (S == 1) ? 0 : 2; // allocated halo = 2 planes each side
    int copy_h = (S == 1) ? 0 : halo_depth;
    size_t plane_elems = (size_t)n * (size_t)n * 4;
    size_t slab_planes = (size_t)(nz_slab + 2 * halo);
    size_t slab_bytes = slab_planes * plane_elems * sizeof(double);

    std::vector<double*> d_a(S), d_b(S);
    std::vector<uint64_t*> d_dig(S);
    std::vector<double*> d_nrm(S);
    for (int s = 0; s < S; ++s) {
        CK(cudaMalloc(&d_a[s], slab_bytes));
        CK(cudaMalloc(&d_b[s], slab_bytes));
        CK(cudaMemset(d_a[s], 0, slab_bytes));
        CK(cudaMemset(d_b[s], 0, slab_bytes));
        CK(cudaMemcpy(d_a[s] + (size_t)halo * plane_elems,
                      h_init.data() + (size_t)(s * nz_slab) * plane_elems,
                      (size_t)nz_slab * plane_elems * sizeof(double), cudaMemcpyHostToDevice));
        CK(cudaMalloc(&d_dig[s], (size_t)nz_slab * sizeof(uint64_t)));
        CK(cudaMalloc(&d_nrm[s], (size_t)nz_slab * sizeof(double)));
    }
    std::vector<uint64_t> h_dig(n, 0);
    std::vector<double> h_nrm(n, 0.0);

    // Events per frame: 3 intervals per frame (work1, halo, work2, ckpt) -> record start/end per interval.
    int n_ev = frames * 8;
    std::vector<cudaEvent_t> ev(n_ev);
    for (int i = 0; i < n_ev; ++i) CK(cudaEventCreate(&ev[i]));

    int blk = 256;
    int grd = (int)(((size_t)nz_slab * (size_t)n * (size_t)n + blk - 1) / blk);
    if (grd > 65535) grd = 65535;
    int cgrd = (nz_slab + 63) / 64;

    CK(cudaStreamSynchronize(stream));
    double t0 = now_ms();
    for (int f = 0; f < frames; ++f) {
        int e = f * 8;
        // work part 1: S0(1), S1(1)
        CK(cudaEventRecord(ev[e + 0], stream));
        for (int s = 0; s < S; ++s) substep_xy<<<grd, blk, 0, stream>>>(d_a[s], d_b[s], n, nz_slab, halo, 0, 1);
        for (int s = 0; s < S; ++s) substep_xy<<<grd, blk, 0, stream>>>(d_b[s], d_a[s], n, nz_slab, halo, 1, 1);
        CK(cudaEventRecord(ev[e + 1], stream));

        // halo refresh before S2(2)
        CK(cudaEventRecord(ev[e + 2], stream));
        if (S > 1 && copy_h > 0) {
            size_t cbytes = (size_t)copy_h * plane_elems * sizeof(double);
            int off_left = halo - copy_h; // if copy_h=1, copies only inner-most halo plane (h=1 plant!)
            for (int rep = 0; rep < halo_delay; ++rep) {
                for (int s = 0; s < S; ++s) {
                    int prev = (s + S - 1) % S;
                    int next = (s + 1) % S;
                    // Left halo of slab s gets last copy_h owned planes of prev
                    CK(cudaMemcpyAsync(d_a[s] + (size_t)off_left * plane_elems,
                                       d_a[prev] + (size_t)(halo + nz_slab - copy_h) * plane_elems,
                                       cbytes, cudaMemcpyDeviceToDevice, stream));
                    // Right halo of slab s gets first copy_h owned planes of next
                    CK(cudaMemcpyAsync(d_a[s] + (size_t)(halo + nz_slab) * plane_elems,
                                       d_a[next] + (size_t)halo * plane_elems,
                                       cbytes, cudaMemcpyDeviceToDevice, stream));
                }
            }
        }
        CK(cudaEventRecord(ev[e + 3], stream));

        // work part 2: S2(2), S1(1), S0(1)
        CK(cudaEventRecord(ev[e + 4], stream));
        for (int s = 0; s < S; ++s) substep_z<<<grd, blk, 0, stream>>>(d_a[s], d_b[s], n, nz_slab, halo, 2, S == 1 ? 1 : 0);
        for (int s = 0; s < S; ++s) substep_xy<<<grd, blk, 0, stream>>>(d_b[s], d_a[s], n, nz_slab, halo, 1, 1);
        for (int s = 0; s < S; ++s) substep_xy<<<grd, blk, 0, stream>>>(d_a[s], d_b[s], n, nz_slab, halo, 0, 1);
        std::swap(d_a, d_b);
        CK(cudaEventRecord(ev[e + 5], stream));

        // per-frame checkpoint: plane digests + norms D2H + sync
        CK(cudaEventRecord(ev[e + 6], stream));
        for (int s = 0; s < S; ++s) {
            plane_checkpoint<<<cgrd, 64, 0, stream>>>(d_a[s], n, nz_slab, halo, d_dig[s], d_nrm[s]);
            CK(cudaMemcpyAsync(h_dig.data() + s * nz_slab, d_dig[s], (size_t)nz_slab * sizeof(uint64_t), cudaMemcpyDeviceToHost, stream));
            CK(cudaMemcpyAsync(h_nrm.data() + s * nz_slab, d_nrm[s], (size_t)nz_slab * sizeof(double), cudaMemcpyDeviceToHost, stream));
        }
        CK(cudaEventRecord(ev[e + 7], stream));
        CK(cudaStreamSynchronize(stream));
    }
    double t1 = now_ms();

    // Query events strictly AFTER wall clock stops
    double work_ms = 0.0, halo_ms = 0.0, ckpt_ms = 0.0;
    for (int f = 0; f < frames; ++f) {
        int e = f * 8;
        float w1 = 0, hl = 0, w2 = 0, ck = 0;
        CK(cudaEventElapsedTime(&w1, ev[e + 0], ev[e + 1]));
        CK(cudaEventElapsedTime(&hl, ev[e + 2], ev[e + 3]));
        CK(cudaEventElapsedTime(&w2, ev[e + 4], ev[e + 5]));
        CK(cudaEventElapsedTime(&ck, ev[e + 6], ev[e + 7]));
        work_ms += (double)(w1 + w2);
        halo_ms += (double)hl;
        ckpt_ms += (double)ck;
    }
    double wall_ms = t1 - t0;
    double launch_ms = wall_ms - (work_ms + halo_ms + ckpt_ms);
    if (launch_ms < 0.0) launch_ms = 0.0;
    double nsum = 0.0;
    for (int z = 0; z < n; ++z) nsum += h_nrm[z];

    for (int i = 0; i < n_ev; ++i) CK(cudaEventDestroy(ev[i]));
    for (int s = 0; s < S; ++s) {
        CK(cudaFree(d_a[s])); CK(cudaFree(d_b[s]));
        CK(cudaFree(d_dig[s])); CK(cudaFree(d_nrm[s]));
    }
    return {wall_ms / frames, work_ms / frames, halo_ms / frames, ckpt_ms / frames, launch_ms / frames, h_dig, nsum};
}

static void med_iqr(std::vector<double> v, double& med, double& iqr) {
    std::sort(v.begin(), v.end());
    size_t n = v.size();
    med = v[n / 2];
    iqr = v[(3 * n) / 4] - v[n / 4];
}

int main(int argc, char** argv) {
    if (argc < 5) {
        fprintf(stderr, "usage: %s <n> <S> <frames> <reps> [--plant-halo-delay K] [--plant-halo-depth H]\n", argv[0]);
        return 2;
    }
    int n = atoi(argv[1]);
    int S = atoi(argv[2]);
    int frames = atoi(argv[3]);
    int reps = atoi(argv[4]);
    int halo_delay = 1;
    int halo_depth = 2;
    for (int i = 5; i + 1 < argc; i += 2) {
        if (strcmp(argv[i], "--plant-halo-delay") == 0) halo_delay = atoi(argv[i + 1]);
        else if (strcmp(argv[i], "--plant-halo-depth") == 0) halo_depth = atoi(argv[i + 1]);
    }

    // Deterministic non-uniform initial state with nonzero axis-2 gradient across every slab cut
    size_t total_cells = (size_t)n * (size_t)n * (size_t)n;
    std::vector<double> h_init(total_cells * 4);
    double n0 = 0.0;
    for (int z = 0; z < n; ++z) {
        double fz = sin(0.17 * (z + 1)) + 0.3 * cos(0.31 * (z + 2));
        for (int y = 0; y < n; ++y) {
            double fy = cos(0.23 * (y + 1));
            for (int x = 0; x < n; ++x) {
                size_t idx = ((size_t)z * n + y) * n + x;
                double fx = sin(0.19 * (x + 1));
                double a0 = fx * fy * fz;
                double a1 = 0.5 * fx * fz;
                double a2 = -0.7 * fy * fz;
                double a3 = 0.3 * (fx + fy) * fz;
                h_init[4 * idx + 0] = a0;
                h_init[4 * idx + 1] = a1;
                h_init[4 * idx + 2] = a2;
                h_init[4 * idx + 3] = a3;
                n0 += a0 * a0 + a1 * a1 + a2 * a2 + a3 * a3;
            }
        }
    }
    double inv_sqrt = 1.0 / sqrt(n0);
    for (size_t i = 0; i < h_init.size(); ++i) h_init[i] *= inv_sqrt;

    cudaStream_t stream;
    CK(cudaStreamCreate(&stream));

    // Reference S = 1 for XG7 bit-equality check
    RunRes ref = run_once(n, 1, frames, 1, 0, h_init, stream);

    // 2 warmups per process
    for (int w = 0; w < 2; ++w) (void)run_once(n, S, frames, halo_delay, halo_depth, h_init, stream);

    std::vector<double> vw, vwk, vhl, vck, vln;
    int diffs = 0;
    double norm_final = 0.0;
    uint64_t dig0 = 0;
    for (int r = 0; r < reps; ++r) {
        RunRes res = run_once(n, S, frames, halo_delay, halo_depth, h_init, stream);
        vw.push_back(res.wall_ms);
        vwk.push_back(res.work_ms);
        vhl.push_back(res.halo_ms);
        vck.push_back(res.ckpt_ms);
        vln.push_back(res.launch_ms);
        if (r == 0) {
            for (int z = 0; z < n; ++z) if (res.digests[z] != ref.digests[z]) ++diffs;
            norm_final = res.norm_sum;
            dig0 = res.digests[0];
        }
    }
    CK(cudaStreamDestroy(stream));

    double mw, iw, mwk, iwk, mhl, ihl, mck, ick, mln, iln;
    med_iqr(vw, mw, iw); med_iqr(vwk, mwk, iwk); med_iqr(vhl, mhl, ihl);
    med_iqr(vck, mck, ick); med_iqr(vln, mln, iln);

    printf("S1_BOX n=%d S=%d frames=%d reps=%d delay=%d depth=%d cells=%zu diffs=%d norm=%.15f dig0=%016llx\n",
           n, S, frames, reps, halo_delay, halo_depth, total_cells * (size_t)frames * 5, diffs, norm_final, (unsigned long long)dig0);
    printf("  wall_ms=%.4f (iqr=%.4f rel=%.4f) work_ms=%.4f (iqr=%.4f) halo_ms=%.4f (iqr=%.4f) ckpt_ms=%.4f (iqr=%.4f) launch_ms=%.4f\n",
           mw, iw, iw / mw, mwk, iwk, mhl, ihl, mck, ick, mln);
    printf("  shares: s_halo=%.5f s_ckpt=%.5f s_launch=%.5f s_overhead=%.5f sum_ratio=%.5f\n",
           mhl / mw, mck / mw, mln / mw, (mhl + mck + mln) / mw, (mwk + mhl + mck + mln) / mw);
    return 0;
}
