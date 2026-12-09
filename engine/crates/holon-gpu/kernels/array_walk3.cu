// ARRAY-DRIVE-1 amendment 13: medium W3, the walk of amendments 7 and 8 with each position's steps of a tick given as
// a list, in mode SYNC (the exchange is the exact publication; no half-turn). One block per SM; thread 0 of the block
// on the even SM of pair p runs that pair's cells.
// A step's code: F0 the plain forward step (coin, then R one cell right and L one cell left, open at the line's ends);
// FR the forward step restricted to a block (the same, with reflecting walls where the neighbour does not take it:
// Drive.lean's reflFn); B0 and BR their inverses (the inverse hop, then the inverse coin; reflInv); SK the skip (one
// coin, then inside the block a hop of two with the wall rule of Drive.lean's slabFn, outside a hop of one); SKB its
// inverse (slabInv, then the inverse coin). The block of a skip arm is the last positions of the line.
// prog is [2 phases][npos][MS]: phase 0 for ticks below e1, phase 1 from e1 to below e2, nothing after.
// Built with -fmad=false so every operation matches the twin's.
#define D 16
#define MS 4
#define POLL_CAP (1u << 28)
#define F0 1
#define FR 2
#define B0 3
#define BR 4
#define SK 5
#define SKB 6
__device__ __forceinline__ unsigned long long gtimer() { unsigned long long t; asm volatile("mov.u64 %0, %%globaltimer;" : "=l"(t)); return t; }
__device__ __forceinline__ unsigned int smid() { unsigned int s; asm volatile("mov.u32 %0, %%smid;" : "=r"(s)); return s; }

extern "C" __global__ void __launch_bounds__(1024, 1) walk3_run(
    const int* pos_of_sm,          // [n_sm] chain position of the SM, or -1
    const unsigned char* prog,     // [2 * npos * MS] the step codes
    const unsigned char* blk,      // [npos] 1 for a position of the skip block
    int* claim,                    // [n_sm] zeroed
    double* psi,                   // [npos * C * 2] amplitudes (R, L) per cell
    volatile double* pub,          // [npos * D * 4] published by slot: to the right (two), to the left (two)
    volatile unsigned int* key,    // [npos * D] the step key of each slot (0 = empty)
    double* rec,                   // [T * npos * C] |psi|^2 after each outer tick
    unsigned long long* clk,       // [T * npos] the cycle counter at the end of each outer tick
    unsigned long long* gts,       // [T * npos] the global timer (ns) at the end of each outer tick (amendment 14)
    volatile int* abortf,          // [1] set to position + 1 by a position whose wait passed the cap
    unsigned int npos, unsigned int C, unsigned int T, unsigned int e1, unsigned int e2, double cth, double sth,
    int plant, unsigned int* placed)
{
    __shared__ int s_won;
    const unsigned int sm = smid();
    if (threadIdx.x == 0) { int old = atomicCAS(&claim[sm], 0, (int)blockIdx.x + 1); s_won = (old == 0); if (s_won) placed[sm] = blockIdx.x + 1; }
    __syncthreads();
    if (!s_won || threadIdx.x != 0) return;
    const int p = pos_of_sm[sm];
    if (p < 0) return;
    const int hasL = p > 0, hasR = p + 1 < (int)npos;
    const int inb = blk[p], inbL = hasL && blk[p - 1], inbR = hasR && blk[p + 1];
    double* my = psi + (size_t)p * C * 2;
    for (unsigned int t = 0; t < T; ++t) {
        const unsigned int ph = t < e1 ? 0u : (t < e2 ? 1u : 2u);
        for (int k = 0; ph < 2u && k < MS; ++k) {
            const int code = prog[((size_t)ph * npos + p) * MS + k];
            if (code == 0) continue;
            const int fwd = code == F0 || code == FR || code == SK;
            if (fwd) {
                for (unsigned int i = 0; i < C; ++i) {
                    double r = my[2 * i], l = my[2 * i + 1];
                    my[2 * i] = cth * r - sth * l;
                    my[2 * i + 1] = sth * r + cth * l;
                }
            }
            // what leaves
            double toR0 = 0.0, toR1 = 0.0, toL0 = 0.0, toL1 = 0.0;
            if (code == F0 || code == FR) { toR0 = my[2 * (C - 1)]; toL0 = my[1]; }
            else if (code == B0 || code == BR) { toR0 = my[2 * (C - 1) + 1]; toL0 = my[0]; }
            else if (code == SK) {
                if (inb) { toR0 = my[2 * (C - 2)]; toR1 = my[2 * (C - 1)]; toL0 = my[1]; toL1 = my[3]; }
                else { toR0 = my[2 * (C - 1)]; toL0 = my[1]; }
            } else {
                if (inb) { toR0 = my[2 * (C - 2) + 1]; toR1 = my[2 * (C - 1) + 1]; toL0 = my[0]; toL1 = my[2]; }
                else { toR0 = my[2 * (C - 1) + 1]; toL0 = my[0]; }
            }
            const unsigned int step = (unsigned)MS * t + (unsigned)k + 1u;
            const unsigned int slot = ((unsigned)MS * t + (unsigned)k) % D;
            volatile double* mine = pub + ((size_t)p * D + slot) * 4;
            mine[0] = toR0; mine[1] = toR1; mine[2] = toL0; mine[3] = toL1;
            __threadfence();
            key[(size_t)p * D + slot] = step;
            __threadfence();
            // which sides exchange: every neighbour in a plain step or a skip; in a restricted step, a neighbour that
            // takes the same step
            const int restricted = code == FR || code == BR;
            const int need[2] = { hasL && (!restricted || prog[((size_t)ph * npos + (p - 1)) * MS + k] == code),
                                  hasR && (!restricted || prog[((size_t)ph * npos + (p + 1)) * MS + k] == code) };
            int got[2] = { !need[0], !need[1] };
            unsigned int polls = 0;
            while (!(got[0] && got[1])) {
                for (int side = 0; side < 2; ++side) {
                    if (got[side]) continue;
                    const int q = side == 0 ? p - 1 : p + 1;
                    if (key[(size_t)q * D + slot] == step) got[side] = 1;
                }
                ++polls;
                if (polls > POLL_CAP) { abortf[0] = p + 1; return; }
                if ((polls & 0xFFFFu) == 0u && abortf[0] != 0) return;
            }
            __threadfence();
            double qR0 = 0.0, qR1 = 0.0, rL0 = 0.0, rL1 = 0.0;  // the left neighbour's (to the right), the right neighbour's (to the left)
            if (need[0]) { volatile double* q = pub + ((size_t)(p - 1) * D + slot) * 4; qR0 = q[0]; qR1 = q[1]; }
            if (need[1]) { volatile double* q = pub + ((size_t)(p + 1) * D + slot) * 4; rL0 = q[2]; rL1 = q[3]; }
            if (code == F0 || code == FR || (code == SK && !inb)) {
                double in0 = need[0] ? qR0 : (restricted ? toL0 : 0.0);
                double in1 = need[1] ? ((code == SK && inbR) ? rL1 : rL0) : (restricted ? toR0 : 0.0);
                for (unsigned int i = C - 1; i > 0; --i) my[2 * i] = my[2 * (i - 1)];
                my[0] = in0;
                for (unsigned int i = 0; i + 1 < C; ++i) my[2 * i + 1] = my[2 * (i + 1) + 1];
                my[2 * (C - 1) + 1] = in1;
                if (plant == 13 && code == SK && inbR) my[2 * (C - 2) + 1] = rL0;  // the naive hop of two lands here
            } else if (code == B0 || code == BR || (code == SKB && !inb)) {
                double in0 = need[0] ? ((code == SKB && inbL) ? qR1 : qR0) : (restricted ? toL0 : 0.0);
                double in1 = need[1] ? rL0 : (restricted ? toR0 : 0.0);
                if (plant == 12 && code == BR && p == 30 && !need[0]) in0 = 0.0;  // the wall lets the weight go
                for (unsigned int i = 0; i + 1 < C; ++i) my[2 * i] = my[2 * (i + 1)];
                my[2 * (C - 1)] = in1;
                for (unsigned int i = C - 1; i > 0; --i) my[2 * i + 1] = my[2 * (i - 1) + 1];
                my[1] = in0;
            } else if (code == SK) {
                // inside the block: R two cells right, L two cells left, with slabFn's wall rule at the block's ends
                double a0, a1, b0, b1;
                if (inbL) { a0 = qR0; a1 = qR1; } else { a0 = hasL ? qR0 : 0.0; a1 = toL0; }
                if (inbR) { b0 = rL0; b1 = rL1; } else { b1 = hasR ? rL0 : 0.0; b0 = toR1; }
                if (plant == 13 && !inbL && hasL) a1 = 0.0;  // no right-mover from the wall
                for (unsigned int i = C - 1; i >= 2; --i) my[2 * i] = my[2 * (i - 2)];
                my[0] = a0; my[2] = a1;
                for (unsigned int i = 0; i + 2 < C; ++i) my[2 * i + 1] = my[2 * (i + 2) + 1];
                my[2 * (C - 2) + 1] = b0; my[2 * (C - 1) + 1] = b1;
            } else {
                // SKB inside the block: R two cells left, L two cells right, with slabInv's wall rule
                double a0, a1, b0, b1;
                if (inbR) { a0 = rL0; a1 = rL1; } else { a0 = hasR ? rL0 : 0.0; a1 = toR0; }
                if (inbL) { b0 = qR0; b1 = qR1; } else { b1 = hasL ? qR0 : 0.0; b0 = toL1; }
                const double oldL0 = my[1];
                if (plant == 15 && !inbL) b0 = 0.0;  // the forward wall rule in a backward step
                for (unsigned int i = 0; i + 2 < C; ++i) my[2 * i] = my[2 * (i + 2)];
                my[2 * (C - 2)] = a0; my[2 * (C - 1)] = a1;
                for (unsigned int i = C - 1; i >= 2; --i) my[2 * i + 1] = my[2 * (i - 2) + 1];
                my[1] = b0; my[3] = b1;
                if (plant == 15 && !inbL) my[2] = oldL0;
            }
            if (!fwd) {
                for (unsigned int i = 0; i < C; ++i) {
                    double r = my[2 * i], l = my[2 * i + 1];
                    my[2 * i] = cth * r + sth * l;
                    my[2 * i + 1] = cth * l - sth * r;
                }
            }
        }
        double* r = rec + ((size_t)t * npos + p) * C;
        for (unsigned int i = 0; i < C; ++i) r[i] = my[2 * i] * my[2 * i] + my[2 * i + 1] * my[2 * i + 1];
        clk[(size_t)t * npos + p] = (unsigned long long)clock64();
        gts[(size_t)t * npos + p] = gtimer();
    }
}
