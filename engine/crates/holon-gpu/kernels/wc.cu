// The WC lane (engine/kernel/SPEC_WC.md section 7): sections 1 and 2 of the WC tier, line for line, in the native
// layout: one thread per state over structure-of-arrays flavour vectors. L1's sincos and S4's exp are ported with
// their constants handed in by the host (the kernel's own bits). Compiled with -fmad=false (build.rs): no
// contraction the kernel never performs. Every operation is the kernel's c0_words.wat operation on the same operands
// in the same order.
//
// consts (doubles): [0] INVPIO2 [1] PIO2_1 [2] PIO2_1T [3..8] S1..S6 [9..14] C1..C6 [15] N0 [16] N2
// exp4: the 2112 bytes of EXP4 as 264 doubles (INV, LN2HI, LN2LO, C2..C5 at 0..6; rows (T_j, Tlo_j) from 8)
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

__device__ __forceinline__ int wc_axis(int s) { int q = s % 5; int j = q <= 2 ? q : 4 - q; return (s / 5 + j) % 3; }
__device__ __forceinline__ int wc_size(int s) { return (s % 5) == 2 ? 2 : 1; }

__device__ __forceinline__ double wc_g(const double *gt, int kind, int i, int s) {
    int a = wc_axis(s), c = wc_size(s), m, idx;
    if (kind == 0) { m = (i >> (a << 2)) & 15; idx = ((c - 1) << 4) + m; }
    else if (kind == 1) { m = ((i >> 1) >> a) & 1; idx = 32 + ((c - 1) << 1) + m; }
    else { m = (i / 4 == a) ? (i % 4 + 1) : 0; idx = 36 + (c - 1) * 5 + m; }
    return gt[idx];
}

__device__ __forceinline__ double wc_cum(const double *gt, int kind, int i, int p) {
    int top = p >= 15 ? 15 : p;
    double s = 0.0;
    for (int j = 0; j < top; j++) s = s + wc_g(gt, kind, i, j);
    if (p < 15) s = s + 0.0 * wc_g(gt, kind, i, p);
    return s;
}

__device__ __forceinline__ double wc_dot(const double *K, double f0, double f1, double f2) {
    return (f0 * K[15] + f1 * 0.0) + f2 * K[16];
}

// TRIG (8 doubles a state: c0 s0 c1 s1 c2 s2 c3 s3) and e of states [0, ns)
extern "C" __global__ void wc_settrig(const double *K, const double *E, const double *gt, int kind, int ns,
                                      const int *mask, double delta, double h, double *trig, double *ev) {
    int i = blockIdx.x * blockDim.x + threadIdx.x;
    if (i >= ns) return;
    double *row = trig + 8 * i;
    for (int q = 0; q < 8; q++) row[q] = 0.0;
    double prev = 0.0;
    int si = 0;
    for (int p = 0; p < 16; p++) {
        if ((mask[i] >> p) & 1) {
            double c = wc_cum(gt, kind, i, p);
            double seg = c - prev;
            prev = c;
            double sn, cs;
            l1_sincos(K, delta * seg, &sn, &cs);
            row[2 * si] = cs;
            row[2 * si + 1] = sn;
            si++;
        }
    }
    double seg = wc_cum(gt, kind, i, 15) - prev;
    double sn, cs;
    l1_sincos(K, delta * seg, &sn, &cs);
    row[2 * si] = cs;
    row[2 * si + 1] = sn;
    ev[i] = a_exp(E, -h);
}

// one beat over states [0, ns); writes f and rent per state (the host sums rent in rising index)
extern "C" __global__ void wc_beat(const double *K, const double *E, const double *gt, int kind, int ns, const int *mask,
                                   const double *trig, const double *ev, double *f0a, double *f1a, double *f2a,
                                   double *rent, double a, int moving, double dl, double ht, double ht1) {
    int i = blockIdx.x * blockDim.x + threadIdx.x;
    if (i >= ns) return;
    double f0 = f0a[i], f1 = f1a[i], f2 = f2a[i];
    double bef;
    if (moving) {
        double pre[16];
        pre[0] = 0.0;
        for (int s = 0; s < 15; s++) pre[s + 1] = pre[s] + dl * wc_g(gt, kind, i, s);
        int p = __ffs(mask[i]) - 1;
        double before = p >= 15 ? pre[15] : pre[p] + 0.0 * (dl * wc_g(gt, kind, i, p));
        double after = pre[15] - before;
        double e = a_exp(E, -((kind == 1 && (i & 1)) ? ht1 : ht));
        double sn, cs, x, y, d;
        l1_sincos(K, before, &sn, &cs);
        x = f0; y = f1;
        f0 = cs * x - sn * y;
        f1 = sn * x + cs * y;
        d = wc_dot(K, f0, f1, f2);
        f0 = K[15] * d + e * (f0 - K[15] * d);
        f1 = 0.0 * d + e * (f1 - 0.0 * d);
        f2 = K[16] * d + e * (f2 - K[16] * d);
        l1_sincos(K, after, &sn, &cs);
        x = f0; y = f1;
        f0 = cs * x - sn * y;
        f1 = sn * x + cs * y;
        bef = wc_dot(K, f0, f1, f2);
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
            double d = wc_dot(K, f0, f1, f2);
            f0 = K[15] * d + e * (f0 - K[15] * d);
            f1 = 0.0 * d + e * (f1 - 0.0 * d);
            f2 = K[16] * d + e * (f2 - K[16] * d);
        }
        bef = wc_dot(K, f0, f1, f2);
        f0 = f0 + a * (K[15] - f0);
        f1 = f1 + a * (0.0 - f1);
        f2 = f2 + a * (K[16] - f2);
    }
    double aft = wc_dot(K, f0, f1, f2);
    f0a[i] = f0; f1a[i] = f1; f2a[i] = f2;
    rent[i] = aft - bef;
}
