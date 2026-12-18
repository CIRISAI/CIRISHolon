// ARRAY-DRIVE-1 amendment 6: the walk as the medium W. One block per SM; thread 0 of the block on the even SM of
// pair p runs that pair's cells. A tick: coin every cell, publish the two boundary amplitudes that leave, read the two
// that enter from the neighbours, shift. A position in the block makes two sub-ticks per outer tick and reads an
// outside neighbour's tick-t value for both (the wall rule held fixed). SYNC waits for the exact publication; FREE
// reads the latest. Built with -fmad=false so every operation matches the referee's.
#define D 16
__device__ __forceinline__ unsigned int smid() { unsigned int s; asm volatile("mov.u32 %0, %%smid;" : "=r"(s)); return s; }

extern "C" __global__ void __launch_bounds__(1024, 1) walk_run(
    const int* pos_of_sm,          // [n_sm] chain position of the SM, or -1
    const int* ticks,              // [npos] 1 or 2 sub-ticks an outer tick
    int* claim,                    // [n_sm] zeroed
    double* psi,                   // [npos * C * 2] amplitudes (R, L) per cell
    volatile double* pub,          // [npos * D * 2] published (outR, outL) by slot
    volatile unsigned int* key,    // [npos * D] the step key of each slot (0 = empty)
    volatile double* latest,       // [npos * 2] the latest published pair (FREE)
    double* rec,                   // [T * npos * C] |psi|^2 after each outer tick
    unsigned int npos, unsigned int C, unsigned int T, double cth, double sth, int sync, int plant,
    unsigned int* placed, unsigned long long* spins)
{
    __shared__ int s_won;
    const unsigned int sm = smid();
    if (threadIdx.x == 0) { int old = atomicCAS(&claim[sm], 0, (int)blockIdx.x + 1); s_won = (old == 0); if (s_won) placed[sm] = blockIdx.x + 1; }
    __syncthreads();
    if (!s_won || threadIdx.x != 0) return;
    const int p = pos_of_sm[sm];
    if (p < 0) return;
    const int tk = ticks[p];
    double* my = psi + (size_t)p * C * 2;
    unsigned long long nspin = 0;
    for (unsigned int t = 0; t < T; ++t) {
        for (int k = 0; k < tk; ++k) {
            double c = cth, s = sth;
            if (plant == 1 && p == 5) { c = cth + 1e-12; }
            for (unsigned int i = 0; i < C; ++i) {
                double r = my[2 * i], l = my[2 * i + 1];
                my[2 * i] = c * r - s * l;
                my[2 * i + 1] = s * r + c * l;
            }
            const double outR = my[2 * (C - 1)], outL = my[1];
            const unsigned int step = 2 * t + (unsigned)k + 1u;  // key: outer tick and sub-tick
            const unsigned int slot = (2 * t + (unsigned)k) % D;
            pub[((size_t)p * D + slot) * 2] = outR;
            pub[((size_t)p * D + slot) * 2 + 1] = outL;
            __threadfence();
            key[(size_t)p * D + slot] = step;
            latest[2 * p] = outR; latest[2 * p + 1] = outL;
            __threadfence();
            double inR = 0.0, inL = 0.0;
            for (int side = 0; side < 2; ++side) {
                const int q = side == 0 ? p - 1 : p + 1;
                if (q < 0 || q >= (int)npos) continue;
                const int tq = ticks[q];
                // which publication of q this sub-tick reads
                int kq;
                if (tk == 2 && tq == 2) kq = k; else if (tk == 2 && tq == 1) kq = 0; else if (tk == 1 && tq == 2) kq = 1; else kq = 0;
                const unsigned int want = 2 * t + (unsigned)kq + 1u, qs = (2 * t + (unsigned)kq) % D;
                double v;
                if (sync) {
                    while (key[(size_t)q * D + qs] != want) { ++nspin; }
                    __threadfence();
                    v = side == 0 ? pub[((size_t)q * D + qs) * 2] : pub[((size_t)q * D + qs) * 2 + 1];
                } else {
                    v = side == 0 ? latest[2 * q] : latest[2 * q + 1];
                }
                if (plant == 3 && p == 7 && side == 0) v = 0.0;
                if (side == 0) inR = v; else inL = v;
            }
            // shift: R one cell right, L one cell left (a planted shift of two in position 3)
            int sh = (plant == 2 && p == 3) ? 2 : 1;
            for (int rep = 0; rep < sh; ++rep) {
                for (unsigned int i = C - 1; i > 0; --i) my[2 * i] = my[2 * (i - 1)];
                my[0] = rep == 0 ? inR : 0.0;
                for (unsigned int i = 0; i + 1 < C; ++i) my[2 * i + 1] = my[2 * (i + 1) + 1];
                my[2 * (C - 1) + 1] = rep == 0 ? inL : 0.0;
            }
        }
        double* r = rec + ((size_t)t * npos + p) * C;
        for (unsigned int i = 0; i < C; ++i) r[i] = my[2 * i] * my[2 * i] + my[2 * i + 1] * my[2 * i + 1];
    }
    spins[p] = nspin;
}
