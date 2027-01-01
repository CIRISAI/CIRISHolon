/*
 * second.c - the second, independent program for the sheet SECOND_SPEC.md.
 *
 *     usage:  second <input list> <file of rows to write>
 *
 * The state is kept on the full space of 108^3 = 1,259,712 complex binary64 amplitudes: three walkers, each with its
 * site (27), its spin (2) and its own reader bit (2). Only the sheet was used in writing it. How to build and run it,
 * and every place where the sheet left a choice: README.md. Tests: selftest.c (includes this file), crosscheck.py.
 */
#define _DEFAULT_SOURCE
#include <ctype.h>
#include <errno.h>
#include <fenv.h>
#include <math.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <sys/resource.h>
#include <time.h>

/* ------------------------------------------------------------------------------------------------------------------
 * 1. Sizes and layout
 *    walker state c = (site * 2 + spin) * 2 + bit, site = 9 x0 + 3 x1 + x2;
 *    amplitude index = (c_1 * 108 + c_2) * 108 + c_3.  Real and imaginary parts stand in two arrays.
 * ---------------------------------------------------------------------------------------------------------------- */
enum { NSITE = 27, NW = 108, NHOP = 15 };
#define NW2 ((long)NW * NW)
#define NAMP ((long)NW * NW * NW)

typedef struct { double re, im; } Cx;
typedef struct { Cx m[2][2]; } Mat2;
typedef struct { double *re, *im; } Vec;

static inline Cx cx(double re, double im) { Cx z = { re, im }; return z; }
static inline Cx cmul(Cx a, Cx b) { return cx(a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re); }

static inline int wstate(int site, int spin, int bit) { return (site * 2 + spin) * 2 + bit; }

static const long STRIDE[4] = { 0, (long)NW * NW, NW, 1 };      /* of walker 1, 2, 3 in the amplitude index */

static void *xmalloc(size_t bytes)
{
    void *p = NULL;
    if (posix_memalign(&p, 64, bytes ? bytes : 64) != 0) {
        fprintf(stderr, "second: out of memory (%zu bytes)\n", bytes);
        exit(1);
    }
    return p;
}
static Vec vec_new(long n)
{
    Vec v = { xmalloc((size_t)n * sizeof(double)), xmalloc((size_t)n * sizeof(double)) };
    return v;
}
static void vec_free(Vec v) { free(v.re); free(v.im); }
static void vec_copy(Vec dst, Vec src, long n)
{
    memcpy(dst.re, src.re, (size_t)n * sizeof(double));
    memcpy(dst.im, src.im, (size_t)n * sizeof(double));
}

/* ------------------------------------------------------------------------------------------------------------------
 * 2. Constants of the sheet
 * ---------------------------------------------------------------------------------------------------------------- */
static const Mat2 SIGMA[3] = {
    { { { { 0, 0 }, { 1, 0 } }, { { 1, 0 }, { 0, 0 } } } },     /* axis 0: sigma_x */
    { { { { 0, 0 }, { 0, -1 } }, { { 0, 1 }, { 0, 0 } } } },    /* axis 1: sigma_y */
    { { { { 1, 0 }, { 0, 0 } }, { { 0, 0 }, { -1, 0 } } } }     /* axis 2: sigma_z */
};

/* the fifteen hops, (axis, weight), hop 1 first */
static const int HOPS[NHOP][2] = {
    { 0, 1 }, { 1, 1 }, { 2, 2 }, { 1, 1 }, { 0, 1 }, { 1, 1 }, { 2, 1 }, { 0, 2 },
    { 2, 1 }, { 1, 1 }, { 2, 1 }, { 0, 1 }, { 1, 2 }, { 0, 1 }, { 2, 1 }
};

/* A = (sigma_x + sigma_y + sigma_z) / sqrt 3, or -A */
static Mat2 make_A(int negative)
{
    const double r3 = sqrt(3.0);
    Mat2 a;
    for (int s = 0; s < 2; s++)
        for (int t = 0; t < 2; t++) {
            Cx z = cx((SIGMA[0].m[s][t].re + SIGMA[1].m[s][t].re + SIGMA[2].m[s][t].re) / r3,
                      (SIGMA[0].m[s][t].im + SIGMA[1].m[s][t].im + SIGMA[2].m[s][t].im) / r3);
            a.m[s][t] = negative ? cx(-z.re, -z.im) : z;
        }
    return a;
}

/* entry (s, t) of the projector on the eigenvector of sigma_axis with eigenvalue pm = +1 or -1: (1 + pm sigma)/2 */
static Cx projector(int axis, int pm, int s, int t)
{
    const Cx g = SIGMA[axis].m[s][t];
    return cx(((s == t ? 1.0 : 0.0) + pm * g.re) / 2.0, pm * g.im / 2.0);
}

/* ------------------------------------------------------------------------------------------------------------------
 * 3. The sparse maps (N2): each hop, read and factor its own map of at most four nonzero entries a row
 * ---------------------------------------------------------------------------------------------------------------- */

/* A sparse map on one walker's 108 states: n entries in every row. */
typedef struct {
    int n;
    int col[NW][4];
    double re[NW][4], im[NW][4];
} Map1;

static int shifted(int site, int axis, int by)
{
    int x[3] = { site / 9, (site / 3) % 3, site % 3 };
    x[axis] = ((x[axis] + by) % 3 + 3) % 3;
    return 9 * x[0] + 3 * x[1] + x[2];
}

/* The hop of one walker on `axis`, weight w: the part with spin pm along the axis moves by pm * w cells, so what
   arrives at `site` with spin pm came from site - pm * w. */
static void make_hop(Map1 *h, int axis, int w)
{
    for (int site = 0; site < NSITE; site++)
        for (int s = 0; s < 2; s++)
            for (int b = 0; b < 2; b++) {
                const int r = wstate(site, s, b);
                int n = 0;
                for (int pm = 1; pm >= -1; pm -= 2)
                    for (int t = 0; t < 2; t++) {
                        const Cx p = projector(axis, pm, s, t);
                        if (p.re == 0.0 && p.im == 0.0)
                            continue;
                        h->col[r][n] = wstate(shifted(site, axis, -pm * w), t, b);
                        h->re[r][n] = p.re;
                        h->im[r][n] = p.im;
                        n++;
                    }
                h->n = n;       /* the same in every row: 4 on axes 0 and 1, 1 on axis 2 */
            }
}

/* The read exp(-i theta A (x) sigma_x) = cos theta - i sin theta A (x) sigma_x, for (A (x) sigma_x)^2 = 1. */
static void make_read(Map1 *m, const Mat2 *A, double ct, double st)
{
    m->n = 3;
    for (int site = 0; site < NSITE; site++)
        for (int s = 0; s < 2; s++)
            for (int b = 0; b < 2; b++) {
                const int r = wstate(site, s, b);
                m->col[r][0] = r;
                m->re[r][0] = ct;
                m->im[r][0] = 0.0;
                for (int t = 0; t < 2; t++) {
                    m->col[r][1 + t] = wstate(site, t, 1 - b);
                    m->re[r][1 + t] = st * A->m[s][t].im;
                    m->im[r][1 + t] = -st * A->m[s][t].re;
                }
            }
}

/* out = (the map on `walker`, the identity on the other two) in */
static void apply1(const Map1 *m, int walker, Vec in, Vec out)
{
    const long inner = STRIDE[walker], block = NW * inner;
    for (long o = 0; o < NAMP; o += block)
        for (int r = 0; r < NW; r++) {
            const double *cr = m->re[r], *ci = m->im[r];
            const int *col = m->col[r];
            double *restrict yr = out.re + o + r * inner;
            double *restrict yi = out.im + o + r * inner;
            const double *x0r = in.re + o + col[0] * inner, *x0i = in.im + o + col[0] * inner;
            if (m->n == 1) {
                const double a0 = cr[0], b0 = ci[0];
                for (long q = 0; q < inner; q++) {
                    yr[q] = a0 * x0r[q] - b0 * x0i[q];
                    yi[q] = a0 * x0i[q] + b0 * x0r[q];
                }
            } else if (m->n == 3) {
                const double *x1r = in.re + o + col[1] * inner, *x1i = in.im + o + col[1] * inner;
                const double *x2r = in.re + o + col[2] * inner, *x2i = in.im + o + col[2] * inner;
                const double a0 = cr[0], b0 = ci[0], a1 = cr[1], b1 = ci[1], a2 = cr[2], b2 = ci[2];
                for (long q = 0; q < inner; q++) {
                    yr[q] = ((a0 * x0r[q] - b0 * x0i[q]) + (a1 * x1r[q] - b1 * x1i[q])) + (a2 * x2r[q] - b2 * x2i[q]);
                    yi[q] = ((a0 * x0i[q] + b0 * x0r[q]) + (a1 * x1i[q] + b1 * x1r[q])) + (a2 * x2i[q] + b2 * x2r[q]);
                }
            } else {            /* n == 4 */
                const double *x1r = in.re + o + col[1] * inner, *x1i = in.im + o + col[1] * inner;
                const double *x2r = in.re + o + col[2] * inner, *x2i = in.im + o + col[2] * inner;
                const double *x3r = in.re + o + col[3] * inner, *x3i = in.im + o + col[3] * inner;
                const double a0 = cr[0], b0 = ci[0], a1 = cr[1], b1 = ci[1];
                const double a2 = cr[2], b2 = ci[2], a3 = cr[3], b3 = ci[3];
                for (long q = 0; q < inner; q++) {
                    yr[q] = ((a0 * x0r[q] - b0 * x0i[q]) + (a1 * x1r[q] - b1 * x1i[q]))
                          + ((a2 * x2r[q] - b2 * x2i[q]) + (a3 * x3r[q] - b3 * x3i[q]));
                    yi[q] = ((a0 * x0i[q] + b0 * x0r[q]) + (a1 * x1i[q] + b1 * x1r[q]))
                          + ((a2 * x2i[q] + b2 * x2r[q]) + (a3 * x3i[q] + b3 * x3r[q]));
                }
            }
        }
}

/* The 4 x 4 matrix of A (x) A on two spins, rows and columns (s, t) -> 2 s + t. */
static void make_AA(const Mat2 *A, Cx aa[4][4])
{
    for (int r = 0; r < 4; r++)
        for (int c = 0; c < 4; c++)
            aa[r][c] = cmul(A->m[r >> 1][c >> 1], A->m[r & 1][c & 1]);
}

/* The sum of four complex products, a row of a map on two spins. */
static inline Cx row4(const Cx u[4], const Cx v[4])
{
    const Cx p0 = cmul(u[0], v[0]), p1 = cmul(u[1], v[1]), p2 = cmul(u[2], v[2]), p3 = cmul(u[3], v[3]);
    return cx((p0.re + p1.re) + (p2.re + p3.re), (p0.im + p1.im) + (p2.im + p3.im));
}

/* F_ij = exp(-i k A_i A_j) = cos k - i sin k A_i A_j (for (A_i A_j)^2 = 1) on the spins of walkers i < j, applied
   where the two are at one site. With `exactly_two` the amplitudes with the third walker at that site are left alone. */
static void factor2(int i, int j, int exactly_two, const Mat2 *A, double ck, double sk, Vec v)
{
    const int third = 6 - i - j;
    Cx u[4][4], aa[4][4];
    make_AA(A, aa);
    for (int r = 0; r < 4; r++)
        for (int c = 0; c < 4; c++)
            u[r][c] = cx((r == c ? ck : 0.0) + sk * aa[r][c].im, -sk * aa[r][c].re);
    for (int site = 0; site < NSITE; site++)
        for (int bi = 0; bi < 2; bi++)
            for (int bj = 0; bj < 2; bj++) {
                long base[4];
                for (int r = 0; r < 4; r++)
                    base[r] = wstate(site, r >> 1, bi) * STRIDE[i] + wstate(site, r & 1, bj) * STRIDE[j];
                for (int c = 0; c < NW; c++) {
                    if (exactly_two && c / 4 == site)
                        continue;
                    Cx x[4];
                    for (int r = 0; r < 4; r++) {
                        const long q = base[r] + c * STRIDE[third];
                        x[r] = cx(v.re[q], v.im[q]);
                    }
                    for (int r = 0; r < 4; r++) {
                        const long q = base[r] + c * STRIDE[third];
                        const Cx y = row4(u[r], x);
                        v.re[q] = y.re;
                        v.im[q] = y.im;
                    }
                }
            }
}

/* G(k) = exp(-i k A_1 A_2 A_3) on the three spins where all three walkers are at one site, as the sheet's three maps:
   A on walker 3's spin; A (x) A on the spins of walkers 1 and 2; cos k times the vector before the first of the three
   minus i sin k times the result. */
static void factor3(const Mat2 *A, double ck, double sk, Vec v)
{
    Cx aa[4][4];
    make_AA(A, aa);
    for (int site = 0; site < NSITE; site++)
        for (int bits = 0; bits < 8; bits++) {
            long q[4][2];                       /* (s_1, s_2), s_3 */
            Cx before[4][2], first[4][2], second[4][2];
            for (int r = 0; r < 4; r++)
                for (int s3 = 0; s3 < 2; s3++) {
                    q[r][s3] = wstate(site, r >> 1, bits >> 2) * STRIDE[1]
                             + wstate(site, r & 1, (bits >> 1) & 1) * STRIDE[2]
                             + wstate(site, s3, bits & 1) * STRIDE[3];
                    before[r][s3] = cx(v.re[q[r][s3]], v.im[q[r][s3]]);
                }
            for (int r = 0; r < 4; r++)
                for (int s3 = 0; s3 < 2; s3++) {
                    const Cx p0 = cmul(A->m[s3][0], before[r][0]), p1 = cmul(A->m[s3][1], before[r][1]);
                    first[r][s3] = cx(p0.re + p1.re, p0.im + p1.im);
                }
            for (int s3 = 0; s3 < 2; s3++) {
                const Cx x[4] = { first[0][s3], first[1][s3], first[2][s3], first[3][s3] };
                for (int r = 0; r < 4; r++)
                    second[r][s3] = row4(aa[r], x);
            }
            for (int r = 0; r < 4; r++)
                for (int s3 = 0; s3 < 2; s3++) {
                    v.re[q[r][s3]] = ck * before[r][s3].re + sk * second[r][s3].im;
                    v.im[q[r][s3]] = ck * before[r][s3].im - sk * second[r][s3].re;
                }
        }
}

/* ------------------------------------------------------------------------------------------------------------------
 * 4. The maps by their meeting, and the beat
 * ---------------------------------------------------------------------------------------------------------------- */
enum { PAIR, SET, SETM, FREE, TWO12, TWO13, TWO23, ORDB, ORDC, REVP, REVS, NMAP };
static const char *const MAPNAME[NMAP] = { "PAIR", "SET", "SETM", "FREE", "TWO12", "TWO13", "TWO23",
                                           "ORDB", "ORDC", "REVP", "REVS" };

typedef struct {
    Map1 hop[NHOP];
    Map1 read, read_neg;                /* with A, with -A */
    Mat2 A, A_neg;
    double c, s;                        /* cos and sin of pi/60, theta and kappa alike */
    double c0, s0;                      /* cos and sin of 0, for FREE */
} Tables;

static void make_tables(Tables *T)
{
    const double pi = 3.14159265358979323846;
    const double angle = pi / 60.0;     /* theta = kappa = pi/60 */
    /* N4: the only calls of cos and sin in the program */
    T->c = cos(angle);
    T->s = sin(angle);
    T->c0 = cos(0.0);
    T->s0 = sin(0.0);
    T->A = make_A(0);
    T->A_neg = make_A(1);
    for (int t = 0; t < NHOP; t++)
        make_hop(&T->hop[t], HOPS[t][0], HOPS[t][1]);
    make_read(&T->read, &T->A, T->c, T->s);
    make_read(&T->read_neg, &T->A_neg, T->c, T->s);
}

static void meeting(int map, const Tables *T, Vec v)
{
    const Mat2 *A = (map == REVP || map == REVS) ? &T->A_neg : &T->A;
    const double c = T->c, s = T->s;
    switch (map) {
    case PAIR:
    case REVP:
        factor2(1, 2, 0, A, c, s, v);
        factor2(1, 3, 0, A, c, s, v);
        factor2(2, 3, 0, A, c, s, v);
        break;
    case ORDB:
        factor2(2, 3, 0, A, c, s, v);
        factor2(1, 3, 0, A, c, s, v);
        factor2(1, 2, 0, A, c, s, v);
        break;
    case ORDC:
        factor2(1, 3, 0, A, c, s, v);
        factor2(2, 3, 0, A, c, s, v);
        factor2(1, 2, 0, A, c, s, v);
        break;
    case FREE:
        factor2(1, 2, 0, A, T->c0, T->s0, v);
        factor2(1, 3, 0, A, T->c0, T->s0, v);
        factor2(2, 3, 0, A, T->c0, T->s0, v);
        break;
    case SET:
    case REVS:
        factor2(1, 2, 1, A, c, s, v);
        factor2(1, 3, 1, A, c, s, v);
        factor2(2, 3, 1, A, c, s, v);
        factor3(A, c, s, v);
        break;
    case SETM:
        factor2(1, 2, 1, A, c, s, v);
        factor2(1, 3, 1, A, c, s, v);
        factor2(2, 3, 1, A, c, s, v);
        factor3(A, c, -s, v);           /* G(-kappa): the sine at -kappa is the negated sine at kappa */
        break;
    case TWO12: factor2(1, 2, 0, A, c, s, v); break;
    case TWO13: factor2(1, 3, 0, A, c, s, v); break;
    case TWO23: factor2(2, 3, 0, A, c, s, v); break;
    default:
        fprintf(stderr, "second: unknown map %d\n", map);
        exit(1);
    }
}

/* every amplitude times (-1)^(b_1 + b_2 + b_3) */
static void bit_sign(Vec v)
{
    for (int c1 = 0; c1 < NW; c1++)
        for (int c2 = 0; c2 < NW; c2++)
            for (int c3 = 0; c3 < NW; c3++)
                if (((c1 & 1) + (c2 & 1) + (c3 & 1)) & 1) {
                    const long q = ((long)c1 * NW + c2) * NW + c3;
                    v.re[q] = -v.re[q];
                    v.im[q] = -v.im[q];
                }
}

/* state = the beat of `map` on `start`; tmp is work space */
static void beat(int map, const Tables *T, Vec start, Vec state, Vec tmp)
{
    const Map1 *read = (map == REVP || map == REVS) ? &T->read_neg : &T->read;
    Vec a = state, b = tmp;
    vec_copy(a, start, NAMP);
    for (int t = 0; t < NHOP; t++) {
        for (int w = 1; w <= 3; w++) {
            apply1(&T->hop[t], w, a, b);
            const Vec x = a; a = b; b = x;
        }
        meeting(map, T, a);
        for (int w = 1; w <= 3; w++) {
            apply1(read, w, a, b);
            const Vec x = a; a = b; b = x;
        }
    }
    if (map == REVP || map == REVS)
        bit_sign(a);
    if (a.re != state.re)               /* not reached: fifteen times six swaps is an even number */
        vec_copy(state, a, NAMP);
}

/* ------------------------------------------------------------------------------------------------------------------
 * 5. The inputs and the start
 * ---------------------------------------------------------------------------------------------------------------- */
enum { SP_PZ, SP_MZ, SP_PX, SP_PY };
typedef struct { int n; int k[3][3]; int spinor[3]; } Input;

static void make_spinor(int which, Cx chi[2])
{
    const double h = 1.0 / sqrt(2.0);
    chi[0] = chi[1] = cx(0.0, 0.0);
    switch (which) {
    case SP_PZ: chi[0] = cx(1.0, 0.0); break;
    case SP_MZ: chi[1] = cx(1.0, 0.0); break;
    case SP_PX: chi[0] = cx(h, 0.0); chi[1] = cx(h, 0.0); break;
    default:    chi[0] = cx(h, 0.0); chi[1] = cx(0.0, h); break;        /* +y */
    }
}

/* Phi_0 = psi_1 psi_2 psi_3 with all bits 0 */
static void make_start(const Input *in, Vec v)
{
    const double half_r3 = sqrt(3.0) / 2.0, amp = 1.0 / sqrt(27.0);
    const Cx zeta[3] = { { 1.0, 0.0 }, { -0.5, half_r3 }, { -0.5, -half_r3 } };         /* zeta_3^m, m mod 3 */
    Cx psi[3][NSITE][2];
    for (int w = 0; w < 3; w++) {
        Cx chi[2];
        make_spinor(in->spinor[w], chi);
        for (int site = 0; site < NSITE; site++) {
            const int x[3] = { site / 9, (site / 3) % 3, site % 3 };
            const int m = (((in->k[w][0] * x[0] + in->k[w][1] * x[1] + in->k[w][2] * x[2]) % 3) + 3) % 3;
            for (int s = 0; s < 2; s++)
                psi[w][site][s] = cmul(cx(amp * zeta[m].re, amp * zeta[m].im), chi[s]);
        }
    }
    memset(v.re, 0, (size_t)NAMP * sizeof(double));
    memset(v.im, 0, (size_t)NAMP * sizeof(double));
    for (int p1 = 0; p1 < 2 * NSITE; p1++)
        for (int p2 = 0; p2 < 2 * NSITE; p2++) {
            const Cx p12 = cmul(psi[0][p1 >> 1][p1 & 1], psi[1][p2 >> 1][p2 & 1]);
            for (int p3 = 0; p3 < 2 * NSITE; p3++) {
                const Cx z = cmul(p12, psi[2][p3 >> 1][p3 & 1]);
                const long q = wstate(p1 >> 1, p1 & 1, 0) * STRIDE[1] + wstate(p2 >> 1, p2 & 1, 0) * STRIDE[2]
                             + wstate(p3 >> 1, p3 & 1, 0) * STRIDE[3];
                v.re[q] = z.re;
                v.im[q] = z.im;
            }
        }
}

/* ------------------------------------------------------------------------------------------------------------------
 * 6. Sums (N1: every sum of more than four terms is halved until at most four are left) and reduced matrices (N3)
 * ---------------------------------------------------------------------------------------------------------------- */

/* sum of |z|^2: the norm of a state, or HS2 of a matrix taken row by row */
static double sum_abs2(const double *re, const double *im, long n)
{
    if (n <= 4) {
        double t = 0.0;
        for (long q = 0; q < n; q++) {
            const double a = re[q] * re[q] + im[q] * im[q];
            t = q ? t + a : a;
        }
        return t;
    }
    const long h = n / 2;
    return sum_abs2(re, im, h) + sum_abs2(re + h, im + h, n - h);
}

/* HS2(Y - Z) for two matrices taken row by row */
static double hs2_diff(const double *yr, const double *yi, const double *zr, const double *zi, long n)
{
    if (n <= 4) {
        double t = 0.0;
        for (long q = 0; q < n; q++) {
            const double a = yr[q] - zr[q], b = yi[q] - zi[q], d = a * a + b * b;
            t = q ? t + d : d;
        }
        return t;
    }
    const long h = n / 2;
    return hs2_diff(yr, yi, zr, zi, h) + hs2_diff(yr + h, yi + h, zr + h, zi + h, n - h);
}

/* <x|y> = sum conj(x) y */
static Cx dot(const double *xr, const double *xi, const double *yr, const double *yi, long n)
{
    if (n <= 4) {
        Cx t = { 0.0, 0.0 };
        for (long q = 0; q < n; q++) {
            const Cx a = { xr[q] * yr[q] + xi[q] * yi[q], xr[q] * yi[q] - xi[q] * yr[q] };
            t = q ? cx(t.re + a.re, t.im + a.im) : a;
        }
        return t;
    }
    const long h = n / 2;
    const Cx a = dot(xr, xi, yr, yi, h), b = dot(xr + h, xi + h, yr + h, yi + h, n - h);
    return cx(a.re + b.re, a.im + b.im);
}

/* M(c, d) = sum over r of X[r][c] conj(Y[r][d]) for at most four rows r */
static void gram_leaf(const double *xr, const double *xi, const double *yr, const double *yi, int rows, int m,
                      double *restrict mr, double *restrict mi)
{
    const double *y0r = yr, *y1r = yr + m, *y2r = yr + 2L * m, *y3r = yr + 3L * m;
    const double *y0i = yi, *y1i = yi + m, *y2i = yi + 2L * m, *y3i = yi + 3L * m;
    for (int c = 0; c < m; c++) {
        double *restrict pr = mr + (long)c * m;
        double *restrict pi = mi + (long)c * m;
        const double a0 = xr[c], b0 = xi[c];
        if (rows == 1) {
            for (int d = 0; d < m; d++) {
                pr[d] = a0 * y0r[d] + b0 * y0i[d];
                pi[d] = b0 * y0r[d] - a0 * y0i[d];
            }
            continue;
        }
        const double a1 = xr[c + m], b1 = xi[c + m];
        if (rows == 2) {
            for (int d = 0; d < m; d++) {
                pr[d] = (a0 * y0r[d] + b0 * y0i[d]) + (a1 * y1r[d] + b1 * y1i[d]);
                pi[d] = (b0 * y0r[d] - a0 * y0i[d]) + (b1 * y1r[d] - a1 * y1i[d]);
            }
            continue;
        }
        const double a2 = xr[c + 2L * m], b2 = xi[c + 2L * m];
        if (rows == 3) {
            for (int d = 0; d < m; d++) {
                pr[d] = ((a0 * y0r[d] + b0 * y0i[d]) + (a1 * y1r[d] + b1 * y1i[d])) + (a2 * y2r[d] + b2 * y2i[d]);
                pi[d] = ((b0 * y0r[d] - a0 * y0i[d]) + (b1 * y1r[d] - a1 * y1i[d])) + (b2 * y2r[d] - a2 * y2i[d]);
            }
            continue;
        }
        const double a3 = xr[c + 3L * m], b3 = xi[c + 3L * m];
        for (int d = 0; d < m; d++) {
            pr[d] = ((a0 * y0r[d] + b0 * y0i[d]) + (a1 * y1r[d] + b1 * y1i[d]))
                  + ((a2 * y2r[d] + b2 * y2i[d]) + (a3 * y3r[d] + b3 * y3i[d]));
            pi[d] = ((b0 * y0r[d] - a0 * y0i[d]) + (b1 * y1r[d] - a1 * y1i[d]))
                  + ((b2 * y2r[d] - a2 * y2i[d]) + (b3 * y3r[d] - a3 * y3i[d]));
        }
    }
}

static void gram_rec(const double *xr, const double *xi, const double *yr, const double *yi, long rows, int m,
                     double *restrict mr, double *restrict mi, double *work)
{
    if (rows <= 4) {
        gram_leaf(xr, xi, yr, yi, (int)rows, m, mr, mi);
        return;
    }
    const long h = rows / 2, mm = (long)m * m;
    gram_rec(xr, xi, yr, yi, h, m, mr, mi, work);
    double *restrict tr = work, *restrict ti = work + mm;
    gram_rec(xr + h * m, xi + h * m, yr + h * m, yi + h * m, rows - h, m, tr, ti, work + 2 * mm);
    for (long q = 0; q < mm; q++)
        mr[q] += tr[q];
    for (long q = 0; q < mm; q++)
        mi[q] += ti[q];
}

/* M(c, d) = sum over the traced index r of X[r][c] conj(Y[r][d]), every entry a pairwise sum over r. With Y = X this
   is a reduced matrix, formed from the amplitudes; with two states it is the sheet's M_XY. */
static void gram(Vec x, Vec y, long rows, int m, Vec out)
{
    const long mm = (long)m * m;
    double *work = xmalloc((size_t)(2 * mm * 40) * sizeof(double));     /* deeper than any halving of a long */
    gram_rec(x.re, x.im, y.re, y.im, rows, m, out.re, out.im, work);
    free(work);
}

/* Copies the vector `in`, an array over nd digits of the given sizes (the last digit fastest), to out[r * m + c]:
   c runs over the digits named in keep[], r over the others, both in the order in which the digits stand. */
static void regroup_part(int nd, const int *size, int nkeep, const int *keep, const double *in, double *out)
{
    long stride[8];
    int digit[8] = { 0 }, kept[8] = { 0 };
    long m = 1, run_keep = 1, run_rest, total = 1;
    for (int a = 0; a < nkeep; a++)
        kept[keep[a]] = 1;
    for (int a = 0; a < nd; a++) {
        total *= size[a];
        if (kept[a])
            m *= size[a];
    }
    run_rest = m;
    for (int a = nd - 1; a >= 0; a--) {
        if (kept[a]) {
            stride[a] = run_keep;
            run_keep *= size[a];
        } else {
            stride[a] = run_rest;
            run_rest *= size[a];
        }
    }
    const int last = nd - 1;
    long off = 0;
    for (long q = 0; q < total; q += size[last]) {
        for (int d = 0; d < size[last]; d++)
            out[off + d * stride[last]] = in[q + d];
        for (int a = last - 1; a >= 0; a--) {
            off += stride[a];
            if (++digit[a] < size[a])
                break;
            off -= stride[a] * size[a];
            digit[a] = 0;
        }
    }
}
static void regroup(int nd, const int *size, int nkeep, const int *keep, Vec in, Vec out)
{
    regroup_part(nd, size, nkeep, keep, in.re, out.re);
    regroup_part(nd, size, nkeep, keep, in.im, out.im);
}

/* tau Phi: the states of walkers a and b, readers included, exchanged */
static void exchange(int a, int b, Vec in, Vec out)
{
    long st[4] = { 0, STRIDE[1], STRIDE[2], STRIDE[3] };
    const long x = st[a]; st[a] = st[b]; st[b] = x;
    for (int c1 = 0; c1 < NW; c1++)
        for (int c2 = 0; c2 < NW; c2++) {
            const long q = ((long)c1 * NW + c2) * NW, p = c1 * st[1] + c2 * st[2];
            for (int c3 = 0; c3 < NW; c3++) {
                out.re[q + c3] = in.re[p + c3 * st[3]];
                out.im[q + c3] = in.im[p + c3 * st[3]];
            }
        }
}

/* ------------------------------------------------------------------------------------------------------------------
 * 7. The quantities
 * ---------------------------------------------------------------------------------------------------------------- */

/* D from the two norms <X|X>, <Y|Y> and the overlap <X|Y> */
static double d_value(double nx, double ny, Cx o)
{
    return (nx * nx + ny * ny) - 2.0 * (o.re * o.re + o.im * o.im);
}
static double norm2(Vec v) { return sum_abs2(v.re, v.im, NAMP); }
static double D_of(Vec x, double nx, Vec y, double ny)
{
    return d_value(nx, ny, dot(x.re, x.im, y.re, y.im, NAMP));
}

/* P_ij from HS2 of M_XX, M_YY, M_XY */
static double p_value(double hxx, double hyy, double hxy) { return (hxx + hyy) - 2.0 * hxy; }

/* The reduced matrices of the three reader bits: all three (8 x 8), the pairs 12, 13, 23 (4 x 4), each one (2 x 2);
   each formed from the amplitudes. Row and column index: the kept bits as a binary number, the lowest walker first. */
typedef struct {
    double r3r[64], r3i[64];
    double r2r[3][16], r2i[3][16];
    double r1r[3][4], r1i[3][4];
} Readers;

static const int PAIR_I[3] = { 0, 0, 1 }, PAIR_J[3] = { 1, 2, 2 }, PAIR_K[3] = { 2, 1, 0 };    /* 12, 13, 23 */
static const char *const PAIRNAME[3] = { "12", "13", "23" };

static void readers_of(Vec v, Vec work, Readers *R)
{
    /* digits: (site, spin) of walker 1, its bit, the same of walker 2, of walker 3 */
    static const int size[6] = { 54, 2, 54, 2, 54, 2 };
    const int all[3] = { 1, 3, 5 };
    regroup(6, size, 3, all, v, work);
    gram(work, work, NAMP / 8, 8, (Vec){ R->r3r, R->r3i });
    for (int p = 0; p < 3; p++) {
        const int keep[2] = { 2 * PAIR_I[p] + 1, 2 * PAIR_J[p] + 1 };
        regroup(6, size, 2, keep, v, work);
        gram(work, work, NAMP / 4, 4, (Vec){ R->r2r[p], R->r2i[p] });
    }
    for (int w = 0; w < 3; w++) {
        const int keep[1] = { 2 * w + 1 };
        regroup(6, size, 1, keep, v, work);
        gram(work, work, NAMP / 2, 2, (Vec){ R->r1r[w], R->r1i[w] });
    }
}

static inline int bit_of(int b, int w) { return (b >> (2 - w)) & 1; }   /* walker w = 0, 1, 2 in the 8 x 8 index */

/* K = HS2(rho_R - rho_R1 (x) rho_R2 (x) rho_R3) */
static double K_of(const Readers *R)
{
    double zr[64], zi[64];
    for (int b = 0; b < 8; b++)
        for (int d = 0; d < 8; d++) {
            Cx f[3];
            for (int w = 0; w < 3; w++) {
                const int e = bit_of(b, w) * 2 + bit_of(d, w);
                f[w] = cx(R->r1r[w][e], R->r1i[w][e]);
            }
            const Cx z = cmul(cmul(f[0], f[1]), f[2]);
            zr[b * 8 + d] = z.re;
            zi[b * 8 + d] = z.im;
        }
    return hs2_diff(R->r3r, R->r3i, zr, zi, 64);
}

/* B_k = HS2(rho_R - rho_RiRj (x) rho_Rk), each factor on its own bits; p the pair (i, j), the other walker is k */
static double B_of(const Readers *R, int p)
{
    const int i = PAIR_I[p], j = PAIR_J[p], k = PAIR_K[p];
    double zr[64], zi[64];
    for (int b = 0; b < 8; b++)
        for (int d = 0; d < 8; d++) {
            const int e2 = (bit_of(b, i) * 2 + bit_of(b, j)) * 4 + (bit_of(d, i) * 2 + bit_of(d, j));
            const int e1 = bit_of(b, k) * 2 + bit_of(d, k);
            const Cx z = cmul(cx(R->r2r[p][e2], R->r2i[p][e2]), cx(R->r1r[k][e1], R->r1i[k][e1]));
            zr[b * 8 + d] = z.re;
            zi[b * 8 + d] = z.im;
        }
    return hs2_diff(R->r3r, R->r3i, zr, zi, 64);
}

/* J2_12 = HS2(rho_R1R2 - rho_R1 (x) rho_R2) */
static double J2_of(const Readers *R)
{
    double zr[16], zi[16];
    for (int b = 0; b < 4; b++)
        for (int d = 0; d < 4; d++) {
            const int e1 = (b >> 1) * 2 + (d >> 1), e2 = (b & 1) * 2 + (d & 1);
            const Cx z = cmul(cx(R->r1r[0][e1], R->r1i[0][e1]), cx(R->r1r[1][e2], R->r1i[1][e2]));
            zr[b * 4 + d] = z.re;
            zi[b * 4 + d] = z.im;
        }
    return hs2_diff(R->r2r[0], R->r2i[0], zr, zi, 16);
}

/* ------------------------------------------------------------------------------------------------------------------
 * 8. One input: the eleven beats and the 47 rows
 * ---------------------------------------------------------------------------------------------------------------- */
typedef struct {
    Vec start, tmp, phi[NMAP];          /* states */
    Vec view[3];                        /* regrouped copies */
    Vec m[5];                           /* 108 x 108 matrices */
} Space;

static void space_new(Space *S)
{
    S->start = vec_new(NAMP);
    S->tmp = vec_new(NAMP);
    for (int x = 0; x < NMAP; x++)
        S->phi[x] = vec_new(NAMP);
    for (int x = 0; x < 3; x++)
        S->view[x] = vec_new(NAMP);
    for (int x = 0; x < 5; x++)
        S->m[x] = vec_new(NW2);
}
static void space_free(Space *S)
{
    vec_free(S->start);
    vec_free(S->tmp);
    for (int x = 0; x < NMAP; x++)
        vec_free(S->phi[x]);
    for (int x = 0; x < 3; x++)
        vec_free(S->view[x]);
    for (int x = 0; x < 5; x++)
        vec_free(S->m[x]);
}

/* walker w's (0, 1, 2) states as the columns, the states of the two others (the lower walker first) as the rows */
static void view_of_walker(int w, Vec in, Vec out)
{
    static const int size[3] = { NW, NW, NW };
    const int keep[1] = { w };
    regroup(3, size, 1, keep, in, out);
}

/* Writes the rows of one input; returns how many, and in *off the largest |<Phi|Phi> - 1| met. */
static int run_input(const Input *in, const Tables *T, Space *S, FILE *f, double *off)
{
    static const int XY[2][2] = { { PAIR, SET }, { SET, SETM } };
    const int n = in->n;
    double norm[NMAP];
    int rows = 0;
    *off = 0.0;

    make_start(in, S->start);
    for (int x = 0; x < NMAP; x++) {
        beat(x, T, S->start, S->phi[x], S->tmp);
        norm[x] = norm2(S->phi[x]);
        if (!(fabs(norm[x] - 1.0) <= *off))
            *off = fabs(norm[x] - 1.0);
    }

    /* S_i and P_ij for the two (X, Y): for each walker k the matrices rho_k^X = M_XX of PAIR, SET, SETM and the two M_XY */
    double s_val[2][3], p_val[2][3], w_free[3], w_two[3];
    for (int k = 0; k < 3; k++) {
        double h[3], hxy[2];
        for (int x = 0; x < 3; x++) {
            view_of_walker(k, S->phi[x], S->view[x]);           /* x = PAIR, SET, SETM */
            gram(S->view[x], S->view[x], NW2, NW, S->m[x]);
            h[x] = sum_abs2(S->m[x].re, S->m[x].im, NW2);
        }
        for (int q = 0; q < 2; q++) {
            const int x = XY[q][0], y = XY[q][1];
            gram(S->view[x], S->view[y], NW2, NW, S->m[3 + q]);
            hxy[q] = sum_abs2(S->m[3 + q].re, S->m[3 + q].im, NW2);
            s_val[q][k] = hs2_diff(S->m[x].re, S->m[x].im, S->m[y].re, S->m[y].im, NW2);
            p_val[q][2 - k] = p_value(h[x], h[y], hxy[q]);      /* the pair without walker k: 23, 13, 12 */
        }
        view_of_walker(k, S->phi[FREE], S->view[0]);
        gram(S->view[0], S->view[0], NW2, NW, S->m[0]);
        w_free[k] = 1.0 - sum_abs2(S->m[0].re, S->m[0].im, NW2);
        /* the walker that the two-walker map leaves out: TWO23 for walker 1, TWO13 for 2, TWO12 for 3 */
        view_of_walker(k, S->phi[TWO23 - k], S->view[0]);
        gram(S->view[0], S->view[0], NW2, NW, S->m[0]);
        w_two[k] = 1.0 - sum_abs2(S->m[0].re, S->m[0].im, NW2);
    }
    for (int q = 0; q < 2; q++) {
        const int x = XY[q][0], y = XY[q][1];
        rows += fprintf(f, "D,%d,%s,%s,%.17e\n", n, MAPNAME[x], MAPNAME[y],
                        D_of(S->phi[x], norm[x], S->phi[y], norm[y])) > 0;
        for (int k = 0; k < 3; k++)
            rows += fprintf(f, "S,%d,%s,%s,%d,%.17e\n", n, MAPNAME[x], MAPNAME[y], k + 1, s_val[q][k]) > 0;
        for (int p = 0; p < 3; p++)
            rows += fprintf(f, "P,%d,%s,%s,%s,%.17e\n", n, MAPNAME[x], MAPNAME[y], PAIRNAME[p], p_val[q][p]) > 0;
    }

    /* the readers */
    Readers pair, set, free_, two12;
    readers_of(S->phi[PAIR], S->tmp, &pair);
    readers_of(S->phi[SET], S->tmp, &set);
    readers_of(S->phi[FREE], S->tmp, &free_);
    readers_of(S->phi[TWO12], S->tmp, &two12);
    for (int w = 0; w < 3; w++)
        rows += fprintf(f, "R1,%d,%d,%.17e\n", n, w + 1,
                        hs2_diff(pair.r1r[w], pair.r1i[w], set.r1r[w], set.r1i[w], 4)) > 0;
    for (int p = 0; p < 3; p++)
        rows += fprintf(f, "R2,%d,%s,%.17e\n", n, PAIRNAME[p],
                        hs2_diff(pair.r2r[p], pair.r2i[p], set.r2r[p], set.r2i[p], 16)) > 0;
    rows += fprintf(f, "R3,%d,%.17e\n", n, hs2_diff(pair.r3r, pair.r3i, set.r3r, set.r3i, 64)) > 0;
    for (int x = PAIR; x <= SET; x++) {
        const Readers *R = x == PAIR ? &pair : &set;
        rows += fprintf(f, "K,%d,%s,%.17e\n", n, MAPNAME[x], K_of(R)) > 0;
        for (int k = 0; k < 3; k++)
            rows += fprintf(f, "B,%d,%s,%d,%.17e\n", n, MAPNAME[x], k + 1, B_of(R, 2 - k)) > 0;
    }

    /* the free map and the two-walker maps */
    for (int k = 0; k < 3; k++)
        rows += fprintf(f, "W,%d,FREE,%d,%.17e\n", n, k + 1, w_free[k]) > 0;
    rows += fprintf(f, "K,%d,FREE,%.17e\n", n, K_of(&free_)) > 0;
    rows += fprintf(f, "W,%d,TWO12,3,%.17e\n", n, w_two[2]) > 0;
    rows += fprintf(f, "W,%d,TWO13,2,%.17e\n", n, w_two[1]) > 0;
    rows += fprintf(f, "W,%d,TWO23,1,%.17e\n", n, w_two[0]) > 0;
    rows += fprintf(f, "J2,%d,TWO12,%.17e\n", n, J2_of(&two12)) > 0;

    /* the orders and the reversed maps */
    static const int ORD[4][2] = { { PAIR, ORDB }, { PAIR, ORDC }, { PAIR, REVP }, { SETM, REVS } };
    for (int q = 0; q < 4; q++) {
        const int x = ORD[q][0], y = ORD[q][1];
        rows += fprintf(f, "D,%d,%s,%s,%.17e\n", n, MAPNAME[x], MAPNAME[y],
                        D_of(S->phi[x], norm[x], S->phi[y], norm[y])) > 0;
    }

    /* two walkers exchanged */
    for (int x = PAIR; x <= SET; x++)
        for (int p = 0; p < 3; p++) {
            exchange(PAIR_I[p] + 1, PAIR_J[p] + 1, S->phi[x], S->tmp);
            rows += fprintf(f, "T,%d,%s,%s,%.17e\n", n, MAPNAME[x], PAIRNAME[p],
                            D_of(S->phi[x], norm[x], S->tmp, norm2(S->tmp))) > 0;
        }
    return rows;
}

/* ------------------------------------------------------------------------------------------------------------------
 * 9. The input list and the program
 * ---------------------------------------------------------------------------------------------------------------- */

/* One line `<n>,<k1>,<s1>,<k2>,<s2>,<k3>,<s3>`; 1 if it is well formed, else 0. */
static int parse_line(const char *line, Input *in)
{
    char buf[256], *field[7], *p = buf, *end;
    size_t len = strlen(line);
    while (len && isspace((unsigned char)line[len - 1]))
        len--;
    if (len >= sizeof buf)
        return 0;
    memcpy(buf, line, len);
    buf[len] = '\0';
    for (int a = 0; a < 7; a++) {
        field[a] = p;
        char *comma = strchr(p, ',');
        if ((a < 6) != (comma != NULL))
            return 0;
        if (comma) {
            *comma = '\0';
            p = comma + 1;
        }
    }
    if (!isdigit((unsigned char)field[0][0]))
        return 0;
    errno = 0;
    const long n = strtol(field[0], &end, 10);
    if (*end || errno || n > 1000000)
        return 0;
    in->n = (int)n;
    for (int w = 0; w < 3; w++) {
        const char *k = field[1 + 2 * w], *s = field[2 + 2 * w];
        if (strlen(k) != 3 || !isdigit((unsigned char)k[0]) || !isdigit((unsigned char)k[1])
            || !isdigit((unsigned char)k[2]))
            return 0;
        for (int a = 0; a < 3; a++)
            in->k[w][a] = k[a] - '0';
        if (!strcmp(s, "+z")) in->spinor[w] = SP_PZ;
        else if (!strcmp(s, "-z")) in->spinor[w] = SP_MZ;
        else if (!strcmp(s, "+x")) in->spinor[w] = SP_PX;
        else if (!strcmp(s, "+y")) in->spinor[w] = SP_PY;
        else return 0;
    }
    return 1;
}

#ifndef SECOND_NO_MAIN
static double seconds(void)
{
    struct timespec t;
    clock_gettime(CLOCK_MONOTONIC, &t);
    return (double)t.tv_sec + 1e-9 * (double)t.tv_nsec;
}

int main(int argc, char **argv)
{
    if (argc != 3) {
        fprintf(stderr, "usage: %s <input list> <file of rows to write>\n", argv[0]);
        return 2;
    }
    if (fegetround() != FE_TONEAREST) {
        fprintf(stderr, "second: the rounding mode is not round to nearest\n");
        return 1;
    }

    /* the whole list is read and checked before anything is computed */
    FILE *f = fopen(argv[1], "r");
    if (!f) {
        fprintf(stderr, "second: cannot read %s: %s\n", argv[1], strerror(errno));
        return 1;
    }
    enum { MAXIN = 1000 };
    static Input input[MAXIN];
    int count = 0, lineno = 0;
    char line[512];
    while (fgets(line, sizeof line, f)) {
        lineno++;
        if (line[strspn(line, " \t\r\n")] == '\0')
            continue;           /* an empty line */
        if (count == MAXIN || !parse_line(line, &input[count])) {
            fprintf(stderr, "second: %s, line %d is not of the form <n>,<k1>,<s1>,<k2>,<s2>,<k3>,<s3>\n", argv[1], lineno);
            return 1;
        }
        count++;
    }
    fclose(f);

    f = fopen(argv[2], "w");
    if (!f) {
        fprintf(stderr, "second: cannot write %s: %s\n", argv[2], strerror(errno));
        return 1;
    }
    Tables *T = xmalloc(sizeof *T);
    Space S;
    make_tables(T);
    space_new(&S);
    const double t0 = seconds();
    int rows = 0;
    for (int a = 0; a < count; a++) {
        const double t1 = seconds();
        double off;
        rows += run_input(&input[a], T, &S, f, &off);
        if (fflush(f) != 0 || ferror(f)) {
            fprintf(stderr, "second: writing %s failed\n", argv[2]);
            return 1;
        }
        fprintf(stderr, "input %d done: %.1f s, largest |<Phi|Phi> - 1| over the maps %.1e\n", input[a].n,
                seconds() - t1, off);
    }
    if (fclose(f) != 0) {
        fprintf(stderr, "second: writing %s failed\n", argv[2]);
        return 1;
    }
    struct rusage u;
    getrusage(RUSAGE_SELF, &u);
    fprintf(stderr, "%d inputs, %d rows, %.1f s, peak memory %.0f MB\n", count, rows, seconds() - t0,
            (double)u.ru_maxrss / 1024.0);
    space_free(&S);
    free(T);
    return 0;
}
#endif
