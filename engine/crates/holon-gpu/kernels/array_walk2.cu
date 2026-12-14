// ARRAY-DRIVE-1 amendments 7 and 8: medium W2 and modes SYNC, DIAL and SCRIPT. One block per SM; thread 0 of the block
// on the even SM of pair p runs that pair's cells.
// A forward outer tick: step 0, every position: coin every cell, publish the two boundary amplitudes that leave, wait
// for the two that enter, hop. Steps 1 .. m - 1, positions of a driven block of m steps only: coin, publish, wait for the
// block's own neighbours that also take that step, hop inside the block with reflecting walls (Drive.lean's reflFn).
// A backward outer tick (echo arms, from tick echo_n on, for echo_n ticks): the inverse of step 0, recorded as step 1:
// publish, wait, the inverse hop (R one cell left, L one cell right), the half-turns, then the inverse coin.
// The exchange is always the exact publication. w is the cycle count from the start of the wait to the poll that first
// saw a side's publication. An event fires when w is above that (position, side, step)'s threshold (DIAL) or when the
// host's script says so (SCRIPT); after the step's hop the boundary cell on a fired side takes the half-turn.
// Built with -fmad=false so every operation matches the twin's.
#define D 16
#define MS 4
#define POLL_CAP (1u << 28)
__device__ __forceinline__ unsigned int smid() { unsigned int s; asm volatile("mov.u32 %0, %%smid;" : "=r"(s)); return s; }

extern "C" __global__ void __launch_bounds__(1024, 1) walk2_run(
    const int* pos_of_sm,          // [n_sm] chain position of the SM, or -1
    const int* ticks,              // [npos] steps an outer tick: 1, or m for a position of a driven block
    int* claim,                    // [n_sm] zeroed
    double* psi,                   // [npos * C * 2] amplitudes (R, L) per cell
    volatile double* pub,          // [npos * D * 2] published (to the right, to the left) by slot
    volatile unsigned int* key,    // [npos * D] the step key of each slot (0 = empty)
    double* rec,                   // [T * npos * C] |psi|^2 after each outer tick
    unsigned int* evw,             // [T * MS * npos * 2] the wait of each exchange, in cycles
    unsigned char* evf,            // [T * MS * npos * 2] 1 where the event fired
    unsigned long long* clk,       // [T * npos] the cycle counter at the end of each outer tick
    const unsigned int* thr,       // [npos * 2 * MS] threshold by (position, side, step)
    const unsigned char* script,   // [T * MS * npos * 2] the events of mode SCRIPT
    volatile int* abortf,          // [1] set to position + 1 by a position whose wait passed the cap
    unsigned int npos, unsigned int C, unsigned int T, double cth, double sth,
    int mode, int axis, int plant, unsigned int echo_n, unsigned int* placed)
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
    double* my = psi + (size_t)p * C * 2;
    for (unsigned int t = 0; t < T; ++t) {
        const int back = echo_n != 0u && t >= echo_n;
        const int idle = echo_n != 0u && t >= 2u * echo_n;
        const int k0 = back ? 1 : 0, k1 = idle ? 0 : (back ? 2 : tk);
        for (int k = k0; k < k1; ++k) {
            if (!back) {  // the coin of a forward step
                double c = cth, s = sth;
                if (plant == 1 && p == 5) { c = cth + 1e-12; }
                if (!(plant == 10 && p == 20 && k == 2)) {  // plant: this step's coin skipped
                    for (unsigned int i = 0; i < C; ++i) {
                        double r = my[2 * i], l = my[2 * i + 1];
                        my[2 * i] = c * r - s * l;
                        my[2 * i + 1] = s * r + c * l;
                    }
                }
            }
            // what leaves: forward, R of the last cell to the right and L of the first to the left; backward, L of the
            // last cell to the right and R of the first to the left
            const double toR = back ? my[2 * (C - 1) + 1] : my[2 * (C - 1)];
            const double toL = back ? my[0] : my[1];
            const unsigned int step = (unsigned)MS * t + (unsigned)k + 1u;
            const unsigned int slot = ((unsigned)MS * t + (unsigned)k) % D;
            pub[((size_t)p * D + slot) * 2] = toR;
            pub[((size_t)p * D + slot) * 2 + 1] = toL;
            __threadfence();
            key[(size_t)p * D + slot] = step;
            __threadfence();
            // which sides exchange: every neighbour in step 0 and in a backward step; in a later forward step, the
            // block's own neighbours that take that step
            const int plain = back || k == 0;
            const int need[2] = { hasL && (plain || ticks[p - 1] > k), hasR && (plain || ticks[p + 1] > k) };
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
            double in0 = 0.0, in1 = 0.0;  // what enters from the left neighbour, from the right neighbour
            int turn[2] = { 0, 0 };
            for (int side = 0; side < 2; ++side) {
                if (!need[side]) continue;
                const int q = side == 0 ? p - 1 : p + 1;
                double v = side == 0 ? pub[((size_t)q * D + slot) * 2] : pub[((size_t)q * D + slot) * 2 + 1];
                const size_t idx = ((size_t)((unsigned)MS * t + (unsigned)k) * npos + p) * 2 + side;
                int fire = mode == 1 ? (script[idx] != 0) : (w[side] > thr[((size_t)p * 2 + side) * MS + k]);
                turn[side] = fire;
                if (plant == 4 && p == 9 && t == 201 && k == 0 && side == 0) { turn[side] = 1; fire = 0; }  // a half-turn not recorded
                if (plant == 5 && p == 11) turn[side] = 0;                                                  // a recorded event not applied
                if (plant == 8 && p == 15) fire = 0;                                                        // a fired bit that is not the decision
                evw[idx] = w[side];
                evf[idx] = (unsigned char)fire;
                if (plant == 3 && p == 7 && side == 0 && k == 0) v = 0.0;
                if (side == 0) in0 = v; else in1 = v;
            }
            if (!back) {
                if (k > 0) {  // a later step's walls reflect: what would leave comes back into the same cell
                    if (!need[0]) in0 = toL;
                    if (!need[1]) in1 = toR;
                }
                // hop: R one cell right, L one cell left (a planted hop of two in position 3)
                int sh = (plant == 2 && p == 3 && k == 0) ? 2 : 1;
                for (int rep = 0; rep < sh; ++rep) {
                    for (unsigned int i = C - 1; i > 0; --i) my[2 * i] = my[2 * (i - 1)];
                    my[0] = rep == 0 ? in0 : 0.0;
                    for (unsigned int i = 0; i + 1 < C; ++i) my[2 * i + 1] = my[2 * (i + 1) + 1];
                    my[2 * (C - 1) + 1] = rep == 0 ? in1 : 0.0;
                }
            } else {
                // the inverse hop: R one cell left, L one cell right
                for (unsigned int i = 0; i + 1 < C; ++i) my[2 * i] = my[2 * (i + 1)];
                my[2 * (C - 1)] = in1;
                for (unsigned int i = C - 1; i > 0; --i) my[2 * i + 1] = my[2 * (i - 1) + 1];
                my[1] = in0;
            }
            // the half-turn, after the hop: cell 0 for the left side, cell C - 1 for the right
            for (int side = 0; side < 2; ++side) {
                if (!turn[side]) continue;
                const unsigned int i = side == 0 ? 0u : C - 1u;
                if (plant == 6 && p == 13) { my[2 * i + 1] = 0.0; continue; }  // not a turn
                if (axis == 0) { my[2 * i + 1] = -my[2 * i + 1]; }
                else { const double r = my[2 * i]; my[2 * i] = my[2 * i + 1]; my[2 * i + 1] = r; }
            }
            if (back) {  // the inverse coin (a planted forward coin in position 19)
                const double c = cth, s = (plant == 11 && p == 19) ? -sth : sth;
                for (unsigned int i = 0; i < C; ++i) {
                    double r = my[2 * i], l = my[2 * i + 1];
                    my[2 * i] = c * r + s * l;
                    my[2 * i + 1] = c * l - s * r;
                }
            }
        }
        double* r = rec + ((size_t)t * npos + p) * C;
        for (unsigned int i = 0; i < C; ++i) r[i] = my[2 * i] * my[2 * i] + my[2 * i + 1] * my[2 * i + 1];
        clk[(size_t)t * npos + p] = (unsigned long long)clock64();
    }
}
