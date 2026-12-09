// ARRAY-DRIVE-1 amendment 7: medium W2 and modes SYNC, DIAL and SCRIPT. One block per SM; thread 0 of the block on the
// even SM of pair p runs that pair's cells.
// An outer tick is two parts. Part 1, every position: coin every cell, publish the two boundary amplitudes that leave,
// wait for the two that enter, hop. Part 2, positions of a driven block only: coin, publish, wait for the block's own
// neighbours, hop inside the block with reflecting walls (Drive.lean's reflFn: the right-mover at the block's last cell
// becomes that cell's left-mover, the left-mover at its first cell that cell's right-mover; nothing crosses a wall).
// The exchange is always the exact publication. w is the cycle count from the start of the wait to the poll that first
// saw a side's publication. An event fires when w is above that (position, side, part)'s threshold (DIAL) or when the
// host's script says so (SCRIPT); after the part's hop the boundary cell on a fired side takes the half-turn.
// Built with -fmad=false so every operation matches the twin's.
#define D 16
#define POLL_CAP (1u << 28)
__device__ __forceinline__ unsigned int smid() { unsigned int s; asm volatile("mov.u32 %0, %%smid;" : "=r"(s)); return s; }

extern "C" __global__ void __launch_bounds__(1024, 1) walk2_run(
    const int* pos_of_sm,          // [n_sm] chain position of the SM, or -1
    const int* ticks,              // [npos] 1, or 2 for a position of a driven block
    int* claim,                    // [n_sm] zeroed
    double* psi,                   // [npos * C * 2] amplitudes (R, L) per cell
    volatile double* pub,          // [npos * D * 2] published (outR, outL) by slot
    volatile unsigned int* key,    // [npos * D] the step key of each slot (0 = empty)
    double* rec,                   // [T * npos * C] |psi|^2 after each outer tick
    unsigned int* evw,             // [T * 2 * npos * 2] the wait of each exchange, in cycles
    unsigned char* evf,            // [T * 2 * npos * 2] 1 where the event fired
    unsigned long long* clk,       // [T * npos] the cycle counter at the end of each outer tick
    const unsigned int* thr,       // [npos * 2 * 2] threshold by (position, side, part)
    const unsigned char* script,   // [T * 2 * npos * 2] the events of mode SCRIPT
    volatile int* abortf,          // [1] set to position + 1 by a position whose wait passed the cap
    unsigned int npos, unsigned int C, unsigned int T, double cth, double sth,
    int mode, int axis, int plant, unsigned int* placed)
{
    __shared__ int s_won;
    const unsigned int sm = smid();
    if (threadIdx.x == 0) { int old = atomicCAS(&claim[sm], 0, (int)blockIdx.x + 1); s_won = (old == 0); if (s_won) placed[sm] = blockIdx.x + 1; }
    __syncthreads();
    if (!s_won || threadIdx.x != 0) return;
    const int p = pos_of_sm[sm];
    if (p < 0) return;
    const int tk = ticks[p];
    const int hasL = p > 0, hasR = p + 1 < (int)npos;
    const int blkL = tk == 2 && hasL && ticks[p - 1] == 2;   // the left neighbour is in the same driven block
    const int blkR = tk == 2 && hasR && ticks[p + 1] == 2;
    double* my = psi + (size_t)p * C * 2;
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
            const unsigned int step = 2 * t + (unsigned)k + 1u;  // key: outer tick and part
            const unsigned int slot = (2 * t + (unsigned)k) % D;
            pub[((size_t)p * D + slot) * 2] = outR;
            pub[((size_t)p * D + slot) * 2 + 1] = outL;
            __threadfence();
            key[(size_t)p * D + slot] = step;
            __threadfence();
            // which sides exchange in this part: every neighbour in part 1, the block's own neighbours in part 2
            const int need[2] = { k == 0 ? hasL : blkL, k == 0 ? hasR : blkR };
            int got[2] = { !need[0], !need[1] };
            unsigned int w[2] = { 0u, 0u };
            unsigned int polls = 0;
            const unsigned long long c0 = (unsigned long long)clock64();
            while (!(got[0] && got[1])) {
                for (int side = 0; side < 2; ++side) {
                    if (got[side]) continue;
                    const int q = side == 0 ? p - 1 : p + 1;
                    if (key[(size_t)q * D + slot] == step) {
                        const unsigned long long d = (unsigned long long)clock64() - c0;
                        w[side] = d > 0xFFFFFFFEull ? 0xFFFFFFFEu : (unsigned int)d;
                        got[side] = 1;
                    }
                }
                ++polls;
                if (polls > POLL_CAP) { abortf[0] = p + 1; return; }
                if ((polls & 0xFFFFu) == 0u && abortf[0] != 0) return;
            }
            __threadfence();
            double inR = 0.0, inL = 0.0;
            int fire[2] = { 0, 0 }, turn[2] = { 0, 0 };
            for (int side = 0; side < 2; ++side) {
                if (!need[side]) continue;
                const int q = side == 0 ? p - 1 : p + 1;
                double v = side == 0 ? pub[((size_t)q * D + slot) * 2] : pub[((size_t)q * D + slot) * 2 + 1];
                const size_t idx = ((size_t)(2 * t + (unsigned)k) * npos + p) * 2 + side;
                fire[side] = mode == 1 ? (script[idx] != 0) : (w[side] > thr[((size_t)p * 2 + side) * 2 + k]);
                turn[side] = fire[side];
                if (plant == 4 && p == 9 && t == 200 && k == 0 && side == 0) { turn[side] = 1; fire[side] = 0; }  // a half-turn not recorded
                if (plant == 5 && p == 11) turn[side] = 0;                                                        // a recorded event not applied
                if (plant == 8 && p == 15) fire[side] = 0;                                                        // a fired bit that is not the decision
                evw[idx] = w[side];
                evf[idx] = (unsigned char)fire[side];
                if (plant == 3 && p == 7 && side == 0) v = 0.0;
                if (side == 0) inR = v; else inL = v;
            }
            if (k == 1) {  // the block's walls reflect
                if (!blkL) inR = outL;
                if (!blkR) inL = outR;
            }
            // hop: R one cell right, L one cell left (a planted hop of two in position 3)
            int sh = (plant == 2 && p == 3) ? 2 : 1;
            for (int rep = 0; rep < sh; ++rep) {
                for (unsigned int i = C - 1; i > 0; --i) my[2 * i] = my[2 * (i - 1)];
                my[0] = rep == 0 ? inR : 0.0;
                for (unsigned int i = 0; i + 1 < C; ++i) my[2 * i + 1] = my[2 * (i + 1) + 1];
                my[2 * (C - 1) + 1] = rep == 0 ? inL : 0.0;
            }
            // the half-turn, after the hop: cell 0 for the left side, cell C - 1 for the right
            for (int side = 0; side < 2; ++side) {
                if (!turn[side]) continue;
                const unsigned int i = side == 0 ? 0u : C - 1u;
                if (plant == 6 && p == 13) { my[2 * i + 1] = 0.0; continue; }  // not a turn
                if (axis == 0) { my[2 * i + 1] = -my[2 * i + 1]; }
                else { const double r = my[2 * i]; my[2 * i] = my[2 * i + 1]; my[2 * i + 1] = r; }
            }
        }
        double* r = rec + ((size_t)t * npos + p) * C;
        for (unsigned int i = 0; i < C; ++i) r[i] = my[2 * i] * my[2 * i] + my[2 * i + 1] * my[2 * i + 1];
        clk[(size_t)t * npos + p] = (unsigned long long)clock64();
    }
}
