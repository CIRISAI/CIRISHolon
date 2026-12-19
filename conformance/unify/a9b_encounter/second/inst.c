// Second instrument. C99, complex binary64 done by hand (separate re/im), no FMA (-ffp-contract=off).
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>

typedef struct { double re, im; } cplx;
static inline cplx cmul(cplx a, cplx b) { cplx r; r.re = a.re*b.re - a.im*b.im; r.im = a.re*b.im + a.im*b.re; return r; }
static inline cplx cadd(cplx a, cplx b) { cplx r = { a.re+b.re, a.im+b.im }; return r; }
static inline cplx cconj(cplx a) { cplx r = { a.re, -a.im }; return r; }
static inline double abs2(cplx a) { return a.re*a.re + a.im*a.im; }

#define NW 108
#define NS 54
#define NP (NW*NW)

typedef struct { int n; int col[4]; cplx v[4]; } Row;

// N1: pairwise (recursive halving) sum; <=4 terms summed left to right; split at n/2 (floor).
static double psum(const double *v, long n) {
    if (n <= 4) { double s = v[0]; for (long i = 1; i < n; i++) s += v[i]; return s; }
    long h = n/2;
    return psum(v, h) + psum(v+h, n-h);
}
static cplx cpsum(const cplx *v, long n) {
    if (n <= 4) { cplx s = v[0]; for (long i = 1; i < n; i++) s = cadd(s, v[i]); return s; }
    long h = n/2;
    return cadd(cpsum(v, h), cpsum(v+h, n-h));
}

static const double PI = 3.14159265358979323846;
static double THETA, KAPPA;
static cplx A[2][2];
static cplx ZETA[3];
static const int HOPA[15] = {0,1,2,1,0,1,2,0,2,1,2,0,1,0,2};
static const int HOPW[15] = {1,1,2,1,1,1,1,2,1,1,1,1,2,1,1};

static void init_consts(void) {
    double s3 = 1.0/sqrt(3.0), h3 = sqrt(3.0)/2.0;
    A[0][0] = (cplx){ s3, 0}; A[0][1] = (cplx){ s3,-s3};
    A[1][0] = (cplx){ s3, s3}; A[1][1] = (cplx){-s3, 0};
    ZETA[0] = (cplx){1,0}; ZETA[1] = (cplx){-0.5, h3}; ZETA[2] = (cplx){-0.5,-h3};
    THETA = PI/60.0; KAPPA = PI/60.0;
}

static void sortrow(Row *r) {
    for (int i = 1; i < r->n; i++) {
        int c = r->col[i]; cplx v = r->v[i]; int j = i-1;
        while (j >= 0 && r->col[j] > c) { r->col[j+1] = r->col[j]; r->v[j+1] = r->v[j]; j--; }
        r->col[j+1] = c; r->v[j+1] = v;
    }
}
static void coords(int site, int *c) { c[0] = site/9; c[1] = (site/3)%3; c[2] = site%3; }
static int mksite(const int *c) { return c[0]*9 + c[1]*3 + c[2]; }

// Pauli sigma_a entries
static cplx sig(int a, int i, int j) {
    cplx z = {0,0};
    if (a == 0) { if (i != j) z.re = 1; }
    else if (a == 1) { if (i == 0 && j == 1) z.im = -1; if (i == 1 && j == 0) z.im = 1; }
    else { if (i == j) z.re = (i == 0) ? 1 : -1; }
    return z;
}

// hop map on walker space (108). blind: both spin parts move +w.
static void build_hop(Row *m, int a, int w, int blind) {
    for (int o = 0; o < NW; o++) {
        int b = o%2, sp = (o/2)%2, site = o/4; int c[3]; coords(site, c);
        Row r; r.n = 0;
        for (int sg = 0; sg < 2; sg++) {   // sg 0: +1 part (moves +w), sg 1: -1 part (moves -w)
            int cc[3] = {c[0], c[1], c[2]};
            int move = (sg == 0) ? w : -w;
            if (blind) move = w;
            // site s.t. source moved to c: source coord = c - move
            cc[a] = ((c[a] - move) % 3 + 3) % 3;
            int src = mksite(cc);
            for (int s = 0; s < 2; s++) {
                cplx p;
                if (blind) { p = (cplx){ sp == s ? 1.0 : 0.0, 0 }; if (sg == 1) continue; }
                else {
                    cplx sg_ = sig(a, sp, s);
                    p.re = ((sp == s ? 1.0 : 0.0) + (sg == 0 ? sg_.re : -sg_.re)) * 0.5;
                    p.im = (sg == 0 ? sg_.im : -sg_.im) * 0.5;
                }
                if (p.re == 0 && p.im == 0) continue;
                r.col[r.n] = (src*2 + s)*2 + b; r.v[r.n] = p; r.n++;
            }
        }
        sortrow(&r); m[o] = r;
    }
}
// read exp(-i ang A (x) sigma_x) on spin and own bit
static void build_read(Row *m, double ang) {
    double cs = cos(ang), sn = sin(ang);
    cplx ms = {0, -sn};
    for (int o = 0; o < NW; o++) {
        int b = o%2, sp = (o/2)%2, site = o/4;
        Row r; r.n = 0;
        r.col[0] = o; r.v[0] = (cplx){cs, 0}; r.n = 1;
        for (int s = 0; s < 2; s++) {
            r.col[r.n] = (site*2 + s)*2 + (1-b); r.v[r.n] = cmul(ms, A[sp][s]); r.n++;
        }
        sortrow(&r); m[o] = r;
    }
}
// exp(-i ang A) on spin, every site
static void build_pe(Row *m, double ang) {
    double cs = cos(ang), sn = sin(ang);
    cplx ms = {0, -sn};
    for (int o = 0; o < NW; o++) {
        int b = o%2, sp = (o/2)%2, site = o/4;
        Row r; r.n = 0;
        for (int s = 0; s < 2; s++) {
            cplx v = cmul(ms, A[sp][s]);
            if (s == sp) v.re = cs + v.re;
            r.col[r.n] = (site*2 + s)*2 + b; r.v[r.n] = v; r.n++;
        }
        m[o] = r;
    }
}
// pair maps (11664 rows). mode: 0 same site, 1 cross (axis ax)
static int meet_ok(int site1, int site2, int mode, int ax) {
    if (site1 == site2) return 1;
    if (mode == 1) {
        int c1[3], c2[3]; coords(site1, c1); coords(site2, c2);
        for (int d = 0; d < 3; d++) if (d != ax && c1[d] != c2[d]) return 0;
        return 1;
    }
    return 0;
}
static void build_meet(Row *m, double ang, int mode, int ax) {
    double cs = cos(ang), sn = sin(ang);
    cplx ms = {0, -sn};
    for (int o = 0; o < NP; o++) {
        int i1 = o/NW, i2 = o%NW;
        int b1 = i1%2, s1 = (i1/2)%2, x1 = i1/4, b2 = i2%2, s2 = (i2/2)%2, x2 = i2/4;
        Row r; r.n = 0;
        if (!meet_ok(x1, x2, mode, ax)) { r.n = 1; r.col[0] = o; r.v[0] = (cplx){1,0}; m[o] = r; continue; }
        for (int t1 = 0; t1 < 2; t1++) for (int t2 = 0; t2 < 2; t2++) {
            cplx v = cmul(ms, cmul(A[s1][t1], A[s2][t2]));
            if (t1 == s1 && t2 == s2) v.re = cs + v.re;
            r.col[r.n] = ((x1*2+t1)*2+b1)*NW + ((x2*2+t2)*2+b2); r.v[r.n] = v; r.n++;
        }
        m[o] = r;
    }
}
static void build_swap(Row *m) {
    for (int o = 0; o < NP; o++) {
        int i1 = o/NW, i2 = o%NW;
        int b1 = i1%2, s1 = (i1/2)%2, x1 = i1/4, b2 = i2%2, s2 = (i2/2)%2, x2 = i2/4;
        Row r; r.n = 1; r.v[0] = (cplx){1,0};
        if (x1 == x2) r.col[0] = ((x1*2+s2)*2+b1)*NW + ((x2*2+s1)*2+b2);
        else r.col[0] = o;
        m[o] = r;
    }
}

static inline cplx rowapply(const Row *r, const cplx *in, int stride, int base) {
    cplx s = cmul(r->v[0], in[base + r->col[0]*stride]);
    for (int k = 1; k < r->n; k++) s = cadd(s, cmul(r->v[k], in[base + r->col[k]*stride]));
    return s;
}
// walker maps on the pair vector. which=1 acts on first index, 2 on second
static void apply_w(const Row *m, int which, const cplx *in, cplx *out) {
    for (int i1 = 0; i1 < NW; i1++) for (int i2 = 0; i2 < NW; i2++) {
        if (which == 1) out[i1*NW+i2] = rowapply(&m[i1], in, NW, i2);
        else out[i1*NW+i2] = rowapply(&m[i2], in, 1, i1*NW);
    }
}
static void apply_pair(const Row *m, const cplx *in, cplx *out) {
    for (int o = 0; o < NP; o++) out[o] = rowapply(&m[o], in, 1, 0);
}

// ---- starts
static cplx spinor(int kind, int s) { // 0:+z 1:-z 2:+x 3:+y
    double r2 = 1.0/sqrt(2.0);
    switch (kind) {
        case 0: return s == 0 ? (cplx){1,0} : (cplx){0,0};
        case 1: return s == 0 ? (cplx){0,0} : (cplx){1,0};
        case 2: return (cplx){r2, 0};
        default: return s == 0 ? (cplx){r2,0} : (cplx){0, r2};
    }
}
// psi108 with bit 0
static void make_start(cplx *psi, const int *k, int kind) {
    double nrm = 1.0/sqrt(27.0);
    memset(psi, 0, sizeof(cplx)*NW);
    for (int site = 0; site < 27; site++) {
        int c[3]; coords(site, c);
        int m = (k[0]*c[0] + k[1]*c[1] + k[2]*c[2]) % 3;
        cplx z = { nrm*ZETA[m].re, nrm*ZETA[m].im };
        for (int s = 0; s < 2; s++) psi[(site*2+s)*2+0] = cmul(z, spinor(kind, s));
    }
}

// ---- lone
static Row HOPS[15][NW];
static Row READ_T[NW], READ_5T[NW], READ_0[NW];
static void applyv(const Row *m, const cplx *in, cplx *out) {
    for (int i = 0; i < NW; i++) out[i] = rowapply(&m[i], in, 1, 0);
}
static void trace_pure(const cplx *psi, cplx *R) { // 54x54
    for (int i = 0; i < NS; i++) for (int j = 0; j < NS; j++)
        R[i*NS+j] = cadd(cmul(psi[i*2], cconj(psi[j*2])), cmul(psi[i*2+1], cconj(psi[j*2+1])));
}
static void lone_pure(const cplx *psi0, const Row *rd, const Row *rd5, int frame, cplx *R) {
    cplx a[NW], b[NW];
    memcpy(a, psi0, sizeof a);
    for (int t = 1; t <= 15; t++) {
        applyv(HOPS[t-1], a, b);
        if (!frame) applyv(rd, b, a);
        else if (t % 5 == 0) applyv(rd5, b, a);
        else memcpy(a, b, sizeof a);
    }
    trace_pure(a, R);
}
// density 108x108: L: M rho ; Rt: (.) M^dagger
static void dens_apply(const Row *m, cplx *rho, cplx *tmp) {
    for (int i = 0; i < NW; i++) for (int j = 0; j < NW; j++) tmp[i*NW+j] = rowapply(&m[i], rho, NW, j);
    for (int i = 0; i < NW; i++) for (int j = 0; j < NW; j++) {
        const Row *r = &m[j];
        cplx s = cmul(tmp[i*NW + r->col[0]], cconj(r->v[0]));
        for (int k = 1; k < r->n; k++) s = cadd(s, cmul(tmp[i*NW + r->col[k]], cconj(r->v[k])));
        rho[i*NW+j] = s;
    }
}
static void lone_fresh(const cplx *psi0, const Row *rd, cplx *R) {
    static cplx rho[NW*NW], tmp[NW*NW];
    memset(rho, 0, sizeof rho);
    for (int i = 0; i < NS; i++) for (int j = 0; j < NS; j++)
        rho[(i*2)*NW + j*2] = cmul(psi0[i*2], cconj(psi0[j*2]));
    for (int t = 1; t <= 15; t++) {
        dens_apply(HOPS[t-1], rho, tmp);
        dens_apply(rd, rho, tmp);
        for (int i = 0; i < NS; i++) for (int j = 0; j < NS; j++)
            R[i*NS+j] = cadd(rho[(i*2)*NW + j*2], rho[(i*2+1)*NW + j*2+1]);
        if (t < 15) {
            memset(rho, 0, sizeof rho);
            for (int i = 0; i < NS; i++) for (int j = 0; j < NS; j++) rho[(i*2)*NW + j*2] = R[i*NS+j];
        }
    }
}
static double hs2_diff(const cplx *X, const cplx *Y, long n) {
    double *t = malloc(sizeof(double)*n);
    for (long i = 0; i < n; i++) { cplx d = { X[i].re - Y[i].re, X[i].im - Y[i].im }; t[i] = abs2(d); }
    double r = psum(t, n); free(t); return r;
}

// ---- pair big sums
typedef struct { const cplx *Pa, *Pb; const cplx *r1, *r2; int mode; } Ctx;
static Ctx G;
static inline double term(long n) {
    long I = n / NP, J = n % NP;
    cplx e12 = cmul(G.Pa[I], cconj(G.Pa[J]));
    cplx o;
    if (G.mode == 0) { o = cmul(G.r1[(I/NW)*NW + J/NW], G.r2[(I%NW)*NW + J%NW]); }
    else o = cmul(G.Pb[I], cconj(G.Pb[J]));
    cplx d = { e12.re - o.re, e12.im - o.im };
    return abs2(d);
}
static double bigsum(long lo, long hi) {
    long n = hi - lo;
    if (n <= 4) { double s = term(lo); for (long i = lo+1; i < hi; i++) s += term(i); return s; }
    long h = n/2;
    return bigsum(lo, lo+h) + bigsum(lo+h, hi);
}

static cplx PSI[17][2][NW]; // unused placeholder

static Row *PM(void) { return malloc(sizeof(Row)*NP); }

static const char *MAPS[9] = {"RULE","FREE","CROSS","FRAME","END","SEQ","PE","SWAP","BLIND"};

static void run_pair(const cplx *phi0, int map, cplx *out) {
    static Row *mt = NULL; if (!mt) mt = PM();
    static Row hop1[NW], hopb[NW];
    static Row rd[NW], pe[NW];
    cplx *a = malloc(sizeof(cplx)*NP), *b = malloc(sizeof(cplx)*NP);
    memcpy(a, phi0, sizeof(cplx)*NP);
    build_read(rd, THETA);
    if (map == 6) build_pe(pe, KAPPA);
    if (map == 7) build_swap(mt);
    for (int t = 1; t <= 15; t++) {
        int ax = HOPA[t-1], w = HOPW[t-1];
        int blind = (map == 8);
        build_hop(hop1, ax, w, blind);
        if (map == 5) {
            apply_w(hop1, 1, a, b);
            build_meet(mt, KAPPA, 0, 0); apply_pair(mt, b, a);
            apply_w(hop1, 2, a, b);
            apply_pair(mt, b, a);
        } else {
            apply_w(hop1, 1, a, b);
            apply_w(hop1, 2, b, a);
            // a now holds both hopped
            if (map == 0 || map == 8) { build_meet(mt, KAPPA, 0, 0); apply_pair(mt, a, b); memcpy(a, b, sizeof(cplx)*NP); }
            else if (map == 1) { build_meet(mt, 0.0, 0, 0); apply_pair(mt, a, b); memcpy(a, b, sizeof(cplx)*NP); }
            else if (map == 2) { build_meet(mt, KAPPA, 1, ax); apply_pair(mt, a, b); memcpy(a, b, sizeof(cplx)*NP); }
            else if (map == 3) { if (t % 5 == 0) { build_meet(mt, 5.0*KAPPA, 0, 0); apply_pair(mt, a, b); memcpy(a, b, sizeof(cplx)*NP); } }
            else if (map == 4) { if (t == 15) { build_meet(mt, 15.0*KAPPA, 0, 0); apply_pair(mt, a, b); memcpy(a, b, sizeof(cplx)*NP); } }
            else if (map == 6) { apply_w(pe, 1, a, b); apply_w(pe, 2, b, a); }
            else if (map == 7) { apply_pair(mt, a, b); memcpy(a, b, sizeof(cplx)*NP); }
            // a holds state
            cplx *tmp; (void)tmp;
            // fallthrough to reads below with state in a
            apply_w(rd, 1, a, b); apply_w(rd, 2, b, a);
            continue;
        }
        // SEQ: state in a (after second meeting); reads
        apply_w(rd, 1, a, b); apply_w(rd, 2, b, a);
    }
    memcpy(out, a, sizeof(cplx)*NP);
    free(a); free(b);
}

static void rho_marg(const cplx *Phi, cplx *r1, cplx *r2) {
    cplx t[NW];
    for (int a = 0; a < NW; a++) for (int c = 0; c < NW; c++) {
        for (int b = 0; b < NW; b++) t[b] = cmul(Phi[a*NW+b], cconj(Phi[c*NW+b]));
        r1[a*NW+c] = cpsum(t, NW);
    }
    for (int b = 0; b < NW; b++) for (int d = 0; d < NW; d++) {
        for (int a = 0; a < NW; a++) t[a] = cmul(Phi[a*NW+b], cconj(Phi[a*NW+d]));
        r2[b*NW+d] = cpsum(t, NW);
    }
}
static double compute_J2(const cplx *Phi) {
    // bits: i1%2, i2%2 ; sum over (x1,s1,x2,s2) in increasing order
    cplx R[4][4];
    static cplx t[NS*NS];
    for (int p = 0; p < 4; p++) for (int q = 0; q < 4; q++) {
        int b1 = p>>1, b2 = p&1, c1 = q>>1, c2 = q&1;
        long n = 0;
        for (int u = 0; u < NS; u++) for (int v = 0; v < NS; v++)
            t[n++] = cmul(Phi[(u*2+b1)*NW + (v*2+b2)], cconj(Phi[(u*2+c1)*NW + (v*2+c2)]));
        R[p][q] = cpsum(t, n);
    }
    cplx R1[2][2], R2[2][2];
    for (int b = 0; b < 2; b++) for (int c = 0; c < 2; c++) {
        R1[b][c] = cadd(R[b*2+0][c*2+0], R[b*2+1][c*2+1]);
        R2[b][c] = cadd(R[0*2+b][0*2+c], R[1*2+b][1*2+c]);
    }
    double tt[16];
    for (int p = 0; p < 4; p++) for (int q = 0; q < 4; q++) {
        cplx pr = cmul(R1[p>>1][q>>1], R2[p&1][q&1]);
        cplx d = { R[p][q].re - pr.re, R[p][q].im - pr.im };
        tt[p*4+q] = abs2(d);
    }
    return psum(tt, 16);
}

int main(int argc, char **argv) {
    init_consts();
    const char *outpath = argc > 1 ? argv[1] : "rows.csv";
    FILE *f = fopen(outpath, "w");
    for (int t = 0; t < 15; t++) build_hop(HOPS[t], HOPA[t], HOPW[t], 0);
    // ---- lone
    static cplx R1[NS*NS], R2[NS*NS], R3[NS*NS];
    const char *QN[4] = {"KF","KM","IKF","IKM"};
    for (int kk = 0; kk < 27; kk++) {
        int k[3] = {kk/9, (kk/3)%3, kk%3};
        for (int s = 0; s < 2; s++) {
            cplx psi[NW]; make_start(psi, k, s);
            double val[4];
            for (int inert = 0; inert < 2; inert++) {
                double th = inert ? 0.0 : THETA;
                build_read(READ_T, th); build_read(READ_5T, 5.0*th);
                lone_pure(psi, READ_T, READ_5T, 0, R1);
                lone_fresh(psi, READ_T, R2);
                lone_pure(psi, READ_T, READ_5T, 1, R3);
                val[inert*2+0] = hs2_diff(R1, R2, NS*NS);
                val[inert*2+1] = hs2_diff(R1, R3, NS*NS);
            }
            for (int q = 0; q < 4; q++) fprintf(f, "lone,%d%d%d,%d,%s,%.17e\n", k[0],k[1],k[2], s, QN[q], val[q]);
        }
    }
    fflush(f);
    // ---- pair
    static cplx *Phi[17][9];
    cplx *r1 = malloc(sizeof(cplx)*NW*NW), *r2 = malloc(sizeof(cplx)*NW*NW);
    for (int i = 0; i < 17; i++) {
        cplx p1[NW], p2[NW];
        if (i < 16) {
            int k1[3] = {i>>3, 0, 0}, k2[3] = {(i>>1)&1, 0, 0};
            make_start(p1, k1, (i>>2)&1); make_start(p2, k2, i&1);
        } else {
            int k1[3] = {1,1,2}, k2[3] = {1,2,2};
            make_start(p1, k1, 2); make_start(p2, k2, 3);
        }
        cplx *phi0 = malloc(sizeof(cplx)*NP);
        for (int a = 0; a < NW; a++) for (int b = 0; b < NW; b++) phi0[a*NW+b] = cmul(p1[a], p2[b]);
        for (int m = 0; m < 9; m++) {
            Phi[i][m] = malloc(sizeof(cplx)*NP);
            run_pair(phi0, m, Phi[i][m]);
            rho_marg(Phi[i][m], r1, r2);
            G.Pa = Phi[i][m]; G.Pb = NULL; G.r1 = r1; G.r2 = r2; G.mode = 0;
            double j1 = bigsum(0, (long)NP*NP);
            double j2 = compute_J2(Phi[i][m]);
            fprintf(f, "pair,%d,%s,J1,%.17e\n", i, MAPS[m], j1);
            fprintf(f, "pair,%d,%s,J2,%.17e\n", i, MAPS[m], j2);
            fflush(f);
        }
        free(phi0);
        fprintf(stderr, "pair %d done\n", i);
    }
    // ---- when
    const int XM[5] = {2,3,4,5,6};
    const char *XN[5] = {"CROSS","FRAME","END","SEQ","PE"};
    for (int i = 0; i < 17; i++) for (int x = 0; x < 5; x++) {
        G.Pa = Phi[i][0]; G.Pb = Phi[i][XM[x]]; G.mode = 1;
        double d = bigsum(0, (long)NP*NP);
        fprintf(f, "when,%d,%s,%.17e\n", i, XN[x], d);
        fflush(f);
    }
    fclose(f);
    return 0;
}
