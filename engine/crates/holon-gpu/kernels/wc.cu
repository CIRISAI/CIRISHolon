// The WC lane (engine/kernel/SPEC_WC.md section 7): sections 1 and 2 of the WC tier, line for line, in the native
// layout: one thread per state over structure-of-arrays flavour vectors. L1's sincos and S4's exp are ported with
// their constants handed in by the host (the kernel's own bits). Compiled with -fmad=false (build.rs): no
// contraction the kernel never performs. Every operation is the kernel's c0_words.wat operation on the same operands
// in the same order.
//
// consts (doubles): [0] INVPIO2 [1] PIO2_1 [2] PIO2_1T [3..8] S1..S6 [9..14] C1..C6 [15] N0 [16] N2
// exp4: the 2112 bytes of EXP4 as 264 doubles (INV, LN2HI, LN2LO, C2..C5 at 0..6; rows (T_j, Tlo_j) from 8)
// amendment 1 (engine/kernel/SPEC_WC_AMEND1.md, WA5): n0, n2 and s are kernel arguments; kind 3 reads GTAB (constant
// memory, 128 x 15, row-major by mode) at the state's mode (META, copied from MTAB on the host at wc_carrier(3)).
// WA-P8 (built with -DWC_PLANT_AXIS): the lane reads the axis from its compiled constant (K[15], K[16]) instead.
// amendment 2 (engine/kernel/SPEC_WC_AMEND2.md, B7): after ht1 the launch passes rkind and BM0[0..9], BM1[0..9]; kind 1 replaces
// the read by f <- B f in one_read::read_bloch's order. WB-P7 (built with -DWC_PLANT_B0): b = 1 states read BM0.
// gt: the 46 g values (HALF16 16 (c-1) + m; CORNERS 32 + 2 (c-1) + m; AXIS32 36 + 5 (c-1) + m)

__device__ __forceinline__ void l1_sincos(const double *K, double x, double *sn, double *cs) {
    double n = rint(x * K[0]);
    double r = x - n * K[1];
    double w = n * K[2];
    double y0 = r - w;
    double y1 = (r - y0) - w;
    double z = y0 * y0;
    double v = z * y0;
    double q = K[4] + z * (K[5] + z * (K[6] + z * (K[7] + z * K[8])));
    double ks = y0 - ((z * (0.5 * y1 - v * q) - y1) - v * K[3]);
    double ww = z * z;
    double q2 = z * (K[9] + z * (K[10] + z * K[11])) + (ww * ww) * (K[12] + z * (K[13] + z * K[14]));
    double hz = 0.5 * z;
    double w1 = 1.0 - hz;
    double kc = w1 + (((1.0 - w1) - hz) + (z * q2 - y0 * y1));
    long long m = ((long long)n) & 3;
    if (m == 0) { *sn = ks; *cs = kc; }
    else if (m == 1) { *sn = kc; *cs = -ks; }
    else if (m == 2) { *sn = -ks; *cs = -kc; }
    else { *sn = -kc; *cs = ks; }
}

__device__ __forceinline__ double a_exp(const double *E, double x) {
    if (x <= -708.0) return 0.0;
    double kd = rint(x * E[0]);
    long long ki = (long long)kd;
    double r = (x - kd * E[1]) - kd * E[2];
    int j = (int)(ki & 127);
    long long e = ki >> 7;
    double p = r + (r * r) * (E[3] + r * (E[4] + r * (E[5] + r * E[6])));
    double t = E[8 + 2 * j];
    double y = t + ((t * p) + E[9 + 2 * j]);
    return y * __longlong_as_double((e + 1023) << 52);
}

__constant__ double wc_gtab[128 * 15];

__device__ __forceinline__ int wc_axis(int s) { int q = s % 5; int j = q <= 2 ? q : 4 - q; return (s / 5 + j) % 3; }
__device__ __forceinline__ int wc_size(int s) { return (s % 5) == 2 ? 2 : 1; }

__device__ __forceinline__ double wc_g(const double *gt, const int *mode, int kind, int i, int s) {
    if (kind == 3) return wc_gtab[mode[i] * 15 + s];
    int a = wc_axis(s), c = wc_size(s), m, idx;
    if (kind == 0) { m = (i >> (a << 2)) & 15; idx = ((c - 1) << 4) + m; }
    else if (kind == 1) { m = ((i >> 1) >> a) & 1; idx = 32 + ((c - 1) << 1) + m; }
    else if (kind == 2) { m = (i / 4 == a) ? (i % 4 + 1) : 0; idx = 36 + (c - 1) * 5 + m; }
    return gt[idx];
}

__device__ __forceinline__ double wc_cum(const double *gt, const int *mode, int kind, int i, int p) {
    int top = p >= 15 ? 15 : p;
    double s = 0.0;
    for (int j = 0; j < top; j++) s = s + wc_g(gt, mode, kind, i, j);
    if (p < 15) s = s + 0.0 * wc_g(gt, mode, kind, i, p);
    return s;
}

// amendment 2, kind 1: row q of B (row-major) on the old f, ((B_q0 f0) + (B_q1 f1)) + (B_q2 f2)
__device__ __forceinline__ double wc_brow(const double *b, int q, double f0, double f1, double f2) {
    return (b[3 * q] * f0 + b[3 * q + 1] * f1) + b[3 * q + 2] * f2;
}

__device__ __forceinline__ double wc_dot(double n0, double n2, double f0, double f1, double f2) {
    return (f0 * n0 + f1 * 0.0) + f2 * n2;
}

// TRIG (8 doubles a state: c0 s0 c1 s1 c2 s2 c3 s3) and e of states [0, ns)
extern "C" __global__ void wc_settrig(const double *K, const double *E, const double *gt, const int *mode, int kind, int ns,
                                      const int *mask, double delta, double h, double *trig, double *ev) {
    int i = blockIdx.x * blockDim.x + threadIdx.x;
    if (i >= ns) return;
    double *row = trig + 8 * i;
    for (int q = 0; q < 8; q++) row[q] = 0.0;
    double prev = 0.0;
    int si = 0;
    for (int p = 0; p < 16; p++) {
        if ((mask[i] >> p) & 1) {
            double c = wc_cum(gt, mode, kind, i, p);
            double seg = c - prev;
            prev = c;
            double sn, cs;
            l1_sincos(K, delta * seg, &sn, &cs);
            row[2 * si] = cs;
            row[2 * si + 1] = sn;
            si++;
        }
    }
    double seg = wc_cum(gt, mode, kind, i, 15) - prev;
    double sn, cs;
    l1_sincos(K, delta * seg, &sn, &cs);
    row[2 * si] = cs;
    row[2 * si + 1] = sn;
    ev[i] = a_exp(E, -h);
}

// one beat over states [0, ns); writes f and rent per state (the host sums rent in rising index)
extern "C" __global__ void wc_beat(const double *K, const double *E, const double *gt, const int *mode, int kind, int ns, const int *mask,
                                   const double *trig, const double *ev, double *f0a, double *f1a, double *f2a,
                                   double *rent, double a, int moving, double dl, double ht, double ht1,
                                   int rkind,
                                   double p0, double p1, double p2, double p3, double p4, double p5, double p6, double p7, double p8,
                                   double q0, double q1, double q2, double q3, double q4, double q5, double q6, double q7, double q8,
                                   double n0, double n2, double s) {
    const double bm0[9] = {p0, p1, p2, p3, p4, p5, p6, p7, p8};
    const double bm1[9] = {q0, q1, q2, q3, q4, q5, q6, q7, q8};
#ifdef WC_PLANT_AXIS
    n0 = K[15]; n2 = K[16];
#endif
    int i = blockIdx.x * blockDim.x + threadIdx.x;
    if (i >= ns) return;
    double f0 = f0a[i], f1 = f1a[i], f2 = f2a[i];
    double bef;
    if (moving) {
        double pre[16];
        pre[0] = 0.0;
        for (int sb = 0; sb < 15; sb++) pre[sb + 1] = pre[sb] + dl * wc_g(gt, mode, kind, i, sb);
        int p = __ffs(mask[i]) - 1;
        double before = p >= 15 ? pre[15] : pre[p] + 0.0 * (dl * wc_g(gt, mode, kind, i, p));
        double after = pre[15] - before;
        // amendment 1: the width scale, left operand, as the kernel's ht <- s * ht, ht1 <- s * ht1
        double hs = s * ht, hs1 = s * ht1;
        double sn, cs, x, y, d;
        l1_sincos(K, before, &sn, &cs);
        x = f0; y = f1;
        f0 = cs * x - sn * y;
        f1 = sn * x + cs * y;
        if (rkind == 0) {
            double e = a_exp(E, -((kind == 1 && (i & 1)) ? hs1 : hs));
            d = wc_dot(n0, n2, f0, f1, f2);
            f0 = n0 * d + e * (f0 - n0 * d);
            f1 = 0.0 * d + e * (f1 - 0.0 * d);
            f2 = n2 * d + e * (f2 - n2 * d);
        } else {
#ifdef WC_PLANT_B0
            const double *b = bm0;
#else
            const double *b = (kind == 1 && (i & 1)) ? bm1 : bm0;
#endif
            double g0 = wc_brow(b, 0, f0, f1, f2), g1 = wc_brow(b, 1, f0, f1, f2);
            f2 = wc_brow(b, 2, f0, f1, f2);
            f0 = g0; f1 = g1;
        }
        l1_sincos(K, after, &sn, &cs);
        x = f0; y = f1;
        f0 = cs * x - sn * y;
        f1 = sn * x + cs * y;
        bef = wc_dot(n0, n2, f0, f1, f2);
    } else {
        int npos = __popc(mask[i] & 0xFFFF);
        const double *row = trig + 8 * i;
        double e = ev[i];
        for (int si = 0;; si++) {
            double c = row[2 * si], s = row[2 * si + 1];
            double x = f0, y = f1;
            f0 = c * x - s * y;
            f1 = s * x + c * y;
            if (si >= npos) break;
            if (rkind == 0) {
                double d = wc_dot(n0, n2, f0, f1, f2);
                f0 = n0 * d + e * (f0 - n0 * d);
                f1 = 0.0 * d + e * (f1 - 0.0 * d);
                f2 = n2 * d + e * (f2 - n2 * d);
            } else {
                double g0 = wc_brow(bm0, 0, f0, f1, f2), g1 = wc_brow(bm0, 1, f0, f1, f2);
                f2 = wc_brow(bm0, 2, f0, f1, f2);
                f0 = g0; f1 = g1;
            }
        }
        bef = wc_dot(n0, n2, f0, f1, f2);
        f0 = f0 + a * (n0 - f0);
        f1 = f1 + a * (0.0 - f1);
        f2 = f2 + a * (n2 - f2);
    }
    double aft = wc_dot(n0, n2, f0, f1, f2);
    f0a[i] = f0; f1a[i] = f1; f2a[i] = f2;
    rent[i] = aft - bef;
}

// amendment 1, wc_axis' clears: each thread stores to its own slot (f <- n, RENT <- 0) for states [0, ns)
extern "C" __global__ void wc_axis_clear(int ns, double n0, double n2, double *f0a, double *f1a, double *f2a, double *rent) {
    int i = blockIdx.x * blockDim.x + threadIdx.x;
    if (i >= ns) return;
    f0a[i] = n0; f1a[i] = 0.0; f2a[i] = n2; rent[i] = 0.0;
}
