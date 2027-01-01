/*
 * selftest.c - tests of the pieces of second.c against facts that follow from the sheet's own definitions.
 *
 * It includes second.c itself (without its main), so the functions tested are the ones the program runs. Each of them is
 * compared with a second, slow version written here directly from the sheet: projectors from eigenvectors, exponentials
 * from their Taylor series, one amplitude at a time. It prints deviations only, never a row value.
 */
#define SECOND_NO_MAIN
#include "second.c"
#include <complex.h>

typedef double complex Z;

static int checks = 0, failures = 0;
static void check(const char *what, double dev, double limit)
{
    const int ok = dev <= limit;        /* false for a NaN */
    checks++;
    failures += !ok;
    if (ok && limit > 0 && dev < 1e-16)         /* no smaller figure: it would tell how large the compared numbers are */
        printf("ok   %-86s <1e-16  (limit %.0e)\n", what, limit);
    else
        printf("%-4s %-86s %.1e (limit %.0e)\n", ok ? "ok" : "FAIL", what, dev, limit);
}
static void largest(double *m, double x) { if (!(x <= *m)) *m = x; }

static unsigned long long rng = 88172645463325252ULL;
static double rnd(void)
{
    rng ^= rng << 13;
    rng ^= rng >> 7;
    rng ^= rng << 17;
    return (double)(rng >> 11) * 0x1p-53 * 2.0 - 1.0;
}
static void random_vector(Vec v, long n)        /* of norm one */
{
    long double t = 0;
    for (long q = 0; q < n; q++) {
        v.re[q] = rnd();
        v.im[q] = rnd();
        t += (long double)v.re[q] * v.re[q] + (long double)v.im[q] * v.im[q];
    }
    const double f = (double)(1.0L / sqrtl(t));
    for (long q = 0; q < n; q++) {
        v.re[q] *= f;
        v.im[q] *= f;
    }
}
static void to_z(Vec v, Z *z) { for (long q = 0; q < NAMP; q++) z[q] = v.re[q] + I * v.im[q]; }
static double distance(Vec v, const Z *z)
{
    double m = 0;
    for (long q = 0; q < NAMP; q++)
        largest(&m, cabs(v.re[q] + I * v.im[q] - z[q]));
    return m;
}

/* ---------- the sheet once more, slowly ---------- */
typedef struct { int x[3][3], s[3], b[3]; } Conf;       /* of the three walkers: site, spin, bit */
static Conf conf_of(long q)
{
    Conf c;
    for (int w = 2; w >= 0; w--) {
        c.b[w] = (int)(q % 2); q /= 2;
        c.s[w] = (int)(q % 2); q /= 2;
        for (int a = 2; a >= 0; a--) { c.x[w][a] = (int)(q % 3); q /= 3; }
    }
    return c;
}
static long index_of(const Conf *c)
{
    long q = 0;
    for (int w = 0; w < 3; w++) {
        for (int a = 0; a < 3; a++) q = q * 3 + c->x[w][a];
        q = q * 2 + c->s[w];
        q = q * 2 + c->b[w];
    }
    return q;
}
static int together(const Conf *c, int i, int j)
{
    return c->x[i][0] == c->x[j][0] && c->x[i][1] == c->x[j][1] && c->x[i][2] == c->x[j][2];
}

static Z EV[3][2][2];           /* eigenvector of sigma_axis, eigenvalue +1 (0) or -1 (1), by spin */
static Z SIG[3][2][2], AZ[2][2];
static void slow_constants(void)
{
    const double h = sqrt(0.5);
    const Z ev[3][2][2] = { { { h, h }, { h, -h } }, { { h, I * h }, { h, -I * h } }, { { 1, 0 }, { 0, 1 } } };
    const Z sig[3][2][2] = { { { 0, 1 }, { 1, 0 } }, { { 0, -I }, { I, 0 } }, { { 1, 0 }, { 0, -1 } } };
    memcpy(EV, ev, sizeof ev);
    memcpy(SIG, sig, sizeof sig);
    for (int s = 0; s < 2; s++)
        for (int t = 0; t < 2; t++)
            AZ[s][t] = (sig[0][s][t] + sig[1][s][t] + sig[2][s][t]) / sqrt(3.0);
}

/* E = exp(-i k H) by its Taylor series, H an n x n matrix */
static void exp_series(int n, const Z *H, double k, Z *E)
{
    Z term[64], next[64];
    for (int a = 0; a < n * n; a++)
        E[a] = term[a] = (a % (n + 1) == 0) ? 1 : 0;
    for (int j = 1; j <= 40; j++) {
        for (int r = 0; r < n; r++)
            for (int c = 0; c < n; c++) {
                Z t = 0;
                for (int m = 0; m < n; m++)
                    t += term[r * n + m] * H[m * n + c];
                next[r * n + c] = t * (-I * k) / j;
            }
        for (int a = 0; a < n * n; a++) {
            term[a] = next[a];
            E[a] += term[a];
        }
    }
}
static void slow_hop(int w, int axis, int weight, const Z *in, Z *out)
{
    for (long q = 0; q < NAMP; q++) {
        const Conf c = conf_of(q);
        Z t = 0;
        for (int e = 0; e < 2; e++) {
            const int move = e == 0 ? weight : -weight;
            Conf from = c;
            from.x[w][axis] = ((c.x[w][axis] - move) % 3 + 3) % 3;
            for (int s = 0; s < 2; s++) {
                from.s[w] = s;
                t += EV[axis][e][c.s[w]] * conj(EV[axis][e][s]) * in[index_of(&from)];
            }
        }
        out[q] = t;
    }
}
static void slow_read(int w, double sign, double theta, const Z *in, Z *out)
{
    Z H[16], E[16];
    for (int r = 0; r < 4; r++)
        for (int c = 0; c < 4; c++)
            H[r * 4 + c] = sign * AZ[r >> 1][c >> 1] * SIG[0][r & 1][c & 1];
    exp_series(4, H, theta, E);
    for (long q = 0; q < NAMP; q++) {
        const Conf c = conf_of(q);
        Conf from = c;
        Z t = 0;
        for (int d = 0; d < 4; d++) {
            from.s[w] = d >> 1;
            from.b[w] = d & 1;
            t += E[(c.s[w] * 2 + c.b[w]) * 4 + d] * in[index_of(&from)];
        }
        out[q] = t;
    }
}
/* exp(-i k A_i A_j) where the two are at one site; `exactly`: and the third is elsewhere */
static void slow_pair(int i, int j, int exactly, double sign, double k, const Z *in, Z *out)
{
    const int third = 3 - i - j;
    Z H[16], E[16];
    for (int r = 0; r < 4; r++)
        for (int c = 0; c < 4; c++)
            H[r * 4 + c] = sign * AZ[r >> 1][c >> 1] * sign * AZ[r & 1][c & 1];
    exp_series(4, H, k, E);
    for (long q = 0; q < NAMP; q++) {
        const Conf c = conf_of(q);
        if (!together(&c, i, j) || (exactly && together(&c, i, third))) {
            out[q] = in[q];
            continue;
        }
        Conf from = c;
        Z t = 0;
        for (int d = 0; d < 4; d++) {
            from.s[i] = d >> 1;
            from.s[j] = d & 1;
            t += E[(c.s[i] * 2 + c.s[j]) * 4 + d] * in[index_of(&from)];
        }
        out[q] = t;
    }
}
/* exp(-i k A_1 A_2 A_3) where all three are at one site */
static void slow_triple(double sign, double k, const Z *in, Z *out)
{
    Z H[64], E[64];
    for (int r = 0; r < 8; r++)
        for (int c = 0; c < 8; c++)
            H[r * 8 + c] = sign * AZ[r >> 2][c >> 2] * sign * AZ[(r >> 1) & 1][(c >> 1) & 1] * sign * AZ[r & 1][c & 1];
    exp_series(8, H, k, E);
    for (long q = 0; q < NAMP; q++) {
        const Conf c = conf_of(q);
        if (!together(&c, 0, 1) || !together(&c, 0, 2)) {
            out[q] = in[q];
            continue;
        }
        Conf from = c;
        Z t = 0;
        for (int d = 0; d < 8; d++) {
            from.s[0] = d >> 2;
            from.s[1] = (d >> 1) & 1;
            from.s[2] = d & 1;
            t += E[(c.s[0] * 4 + c.s[1] * 2 + c.s[2]) * 8 + d] * in[index_of(&from)];
        }
        out[q] = t;
    }
}
/* the meeting and the beat of a map, by name; the vector is in *a, *b is work space, the two are exchanged on the way */
static void swap_z(Z **a, Z **b) { Z *t = *a; *a = *b; *b = t; }
static void slow_meeting(const char *map, double angle, Z **a, Z **b)
{
    static const struct { const char *name; int set; double kappa, kappa3, sign; int order[3]; } LIST[] = {
        /* order: the pairs taken, 12 = 0, 13 = 1, 23 = 2, -1 = none */
        { "PAIR", 0, 1, 0, 1, { 0, 1, 2 } },  { "SET", 1, 1, 1, 1, { 0, 1, 2 } },   { "SETM", 1, 1, -1, 1, { 0, 1, 2 } },
        { "FREE", 0, 0, 0, 1, { 0, 1, 2 } },  { "TWO12", 0, 1, 0, 1, { 0, -1, -1 } },
        { "TWO13", 0, 1, 0, 1, { 1, -1, -1 } }, { "TWO23", 0, 1, 0, 1, { 2, -1, -1 } },
        { "ORDB", 0, 1, 0, 1, { 2, 1, 0 } },  { "ORDC", 0, 1, 0, 1, { 1, 2, 0 } },
        { "REVP", 0, 1, 0, -1, { 0, 1, 2 } }, { "REVS", 1, 1, 1, -1, { 0, 1, 2 } } };
    static const int I1[3] = { 0, 0, 1 }, J1[3] = { 1, 2, 2 };
    for (size_t l = 0; l < sizeof LIST / sizeof *LIST; l++) {
        if (strcmp(LIST[l].name, map))
            continue;
        for (int o = 0; o < 3; o++) {
            const int p = LIST[l].order[o];
            if (p < 0)
                continue;
            slow_pair(I1[p], J1[p], LIST[l].set, LIST[l].sign, LIST[l].kappa * angle, *a, *b);
            swap_z(a, b);
        }
        if (LIST[l].set) {
            slow_triple(LIST[l].sign, LIST[l].kappa3 * angle, *a, *b);
            swap_z(a, b);
        }
        return;
    }
    printf("slow_meeting: no map %s\n", map);
    exit(1);
}
static void slow_beat(const char *map, double angle, Z **a, Z **b)
{
    /* the sheet's line of hops, typed a second time */
    static const char *const LINE = "(0,1) (1,1) (2,2) (1,1) (0,1) (1,1) (2,1) (0,2) (2,1) (1,1) (2,1) (0,1) (1,2) (0,1) (2,1)";
    const int reversed = !strncmp(map, "REV", 3);
    int t = 0;
    for (const char *p = strchr(LINE, '('); p; p = strchr(p + 1, '('), t++) {
        const int axis = p[1] - '0', weight = p[3] - '0';
        for (int w = 0; w < 3; w++) { slow_hop(w, axis, weight, *a, *b); swap_z(a, b); }
        slow_meeting(map, angle, a, b);
        for (int w = 0; w < 3; w++) { slow_read(w, reversed ? -1 : 1, angle, *a, *b); swap_z(a, b); }
    }
    if (t != 15) { printf("slow_beat: %d hops\n", t); exit(1); }
    if (reversed)
        for (long q = 0; q < NAMP; q++) {
            const Conf c = conf_of(q);
            (*a)[q] *= pow(-1.0, c.b[0] + c.b[1] + c.b[2]);
        }
}

/* ---------- the tests ---------- */
static void test_constants(const Tables *T)
{
    /* cos and sin of pi/60 against their series in long double */
    const long double x = 3.14159265358979323846264338327950288L / 60.0L;
    long double c = 0, s = 0, t = 1;
    for (int j = 0; j < 30; j++) {
        if (j % 2 == 0) c += (j % 4 == 0 ? t : -t); else s += (j % 4 == 1 ? t : -t);
        t *= x / (j + 1);
    }
    check("cos and sin of pi/60 agree with their series", fmax(fabs((double)(T->c - c)), fabs((double)(T->s - s))), 1e-16);
    check("cos 0 = 1 and sin 0 = 0", fabs(T->c0 - 1) + fabs(T->s0), 0);

    double d1 = 0, d2 = 0;
    for (int r = 0; r < 2; r++)
        for (int q = 0; q < 2; q++) {
            Z t2 = 0;
            const Z a = T->A.m[r][q].re + I * T->A.m[r][q].im, n = T->A_neg.m[r][q].re + I * T->A_neg.m[r][q].im;
            largest(&d1, cabs(a - AZ[r][q]));
            largest(&d1, cabs(a + n));
            largest(&d1, cabs(a - (T->A.m[q][r].re - I * T->A.m[q][r].im)));
            for (int m = 0; m < 2; m++)
                t2 += (T->A.m[r][m].re + I * T->A.m[r][m].im) * (T->A.m[m][q].re + I * T->A.m[m][q].im);
            largest(&d2, cabs(t2 - (r == q)));
        }
    check("A is (sx + sy + sz)/sqrt 3 and Hermitian, the other matrix is -A", d1, 1e-15);
    check("A A = 1", d2, 1e-15);
}

static void test_projectors(void)
{
    double sum = 0, ev = 0, eig = 0, prod = 0;
    for (int axis = 0; axis < 3; axis++) {
        Z P[2][2][2];
        for (int e = 0; e < 2; e++)
            for (int s = 0; s < 2; s++) {
                Z t2 = 0;
                for (int t = 0; t < 2; t++) {
                    const Cx p = projector(axis, e == 0 ? 1 : -1, s, t);
                    P[e][s][t] = p.re + I * p.im;
                    largest(&ev, cabs(P[e][s][t] - EV[axis][e][s] * conj(EV[axis][e][t])));
                    t2 += SIG[axis][s][t] * EV[axis][e][t];
                }
                largest(&eig, cabs(t2 - (e == 0 ? 1 : -1) * EV[axis][e][s]));
            }
        for (int s = 0; s < 2; s++)
            for (int t = 0; t < 2; t++) {
                largest(&sum, cabs(P[0][s][t] + P[1][s][t] - (s == t)));
                Z pp = 0, pm = 0;
                for (int m = 0; m < 2; m++) { pp += P[0][s][m] * P[0][m][t]; pm += P[0][s][m] * P[1][m][t]; }
                largest(&prod, cabs(pp - P[0][s][t]));
                largest(&prod, cabs(pm));
            }
    }
    check("the eigenvectors used in the tests belong to +1 and -1 of sx, sy, sz", eig, 1e-15);
    check("the hop's two projectors sum to one on every axis", sum, 0);
    check("P+ P+ = P+ and P+ P- = 0", prod, 0);
    check("the projectors are v v* of the eigenvectors", ev, 1e-15);
}

/* the hop of one walker: the part with spin +1 along the axis goes +w cells, the part with -1 goes -w */
static void test_hop_moves(void)
{
    double dev = 0, rows = 0;
    Map1 h;
    for (int axis = 0; axis < 3; axis++)
        for (int w = 1; w <= 2; w++) {
            make_hop(&h, axis, w);
            for (int r = 0; r < NW; r++)
                for (int a = 0; a < h.n; a++)
                    for (int b = 0; b < a; b++)
                        largest(&rows, h.col[r][a] == h.col[r][b]);
            largest(&rows, h.n > 4);
            for (int x0 = 0; x0 < 3; x0++) for (int x1 = 0; x1 < 3; x1++) for (int x2 = 0; x2 < 3; x2++)
                for (int bit = 0; bit < 2; bit++)
                    for (int e = 0; e < 2; e++) {
                        Z in[NW] = { 0 }, want[NW] = { 0 };
                        int y[3] = { x0, x1, x2 };
                        y[axis] = (y[axis] + (e == 0 ? w : 3 - w)) % 3;
                        for (int s = 0; s < 2; s++) {
                            in[(9 * x0 + 3 * x1 + x2) * 4 + 2 * s + bit] = EV[axis][e][s];
                            want[(9 * y[0] + 3 * y[1] + y[2]) * 4 + 2 * s + bit] = EV[axis][e][s];
                        }
                        for (int r = 0; r < NW; r++) {
                            Z t = 0;
                            for (int a = 0; a < h.n; a++)
                                t += (h.re[r][a] + I * h.im[r][a]) * in[h.col[r][a]];
                            largest(&dev, cabs(t - want[r]));
                        }
                    }
        }
    check("the hop moves spin +1 along its axis by +w cells, spin -1 by -w, and leaves the bit", dev, 1e-15);
    check("every row of a hop has at most four entries, in different columns", rows, 0);
}

static void test_maps_slowly(const Tables *T, Vec v, Vec u, Vec w, Z *za, Z *zb)
{
    const double angle = acos(-1.0) / 60.0;
    char what[128];
    double dev = 0, nrm = 0;
    random_vector(v, NAMP);
    to_z(v, za);
    check("the random vector has norm one", fabs(norm2(v) - 1), 1e-14);
    for (int walker = 1; walker <= 3; walker++)
        for (int t = 0; t < NHOP; t++) {
            int seen = 0;
            for (int p = 0; p < t; p++)
                seen |= HOPS[p][0] == HOPS[t][0] && HOPS[p][1] == HOPS[t][1];
            apply1(&T->hop[t], walker, v, u);
            largest(&nrm, fabs(norm2(u) - norm2(v)));
            if (seen)
                continue;
            slow_hop(walker - 1, HOPS[t][0], HOPS[t][1], za, zb);
            largest(&dev, distance(u, zb));
        }
    check("each hop on each walker keeps the norm of a random vector", nrm, 1e-14);
    check("each hop on each walker agrees with the definition, amplitude by amplitude", dev, 1e-16);
    dev = nrm = 0;
    for (int walker = 1; walker <= 3; walker++)
        for (int neg = 0; neg < 2; neg++) {
            apply1(neg ? &T->read_neg : &T->read, walker, v, u);
            largest(&nrm, fabs(norm2(u) - norm2(v)));
            slow_read(walker - 1, neg ? -1 : 1, angle, za, zb);
            largest(&dev, distance(u, zb));
        }
    check("each read (A and -A) keeps the norm of a random vector", nrm, 1e-14);
    check("each read agrees with the series of exp(-i theta A (x) sigma_x)", dev, 1e-16);
    dev = nrm = 0;
    for (int p = 0; p < 3; p++)
        for (int exactly = 0; exactly < 2; exactly++)
            for (int neg = 0; neg < 2; neg++) {
                vec_copy(u, v, NAMP);
                factor2(PAIR_I[p] + 1, PAIR_J[p] + 1, exactly, neg ? &T->A_neg : &T->A, T->c, T->s, u);
                largest(&nrm, fabs(norm2(u) - norm2(v)));
                slow_pair(PAIR_I[p], PAIR_J[p], exactly, neg ? -1 : 1, angle, za, zb);
                largest(&dev, distance(u, zb));
            }
    check("each factor F_ij keeps the norm of a random vector", nrm, 1e-14);
    check("each F_ij agrees with the series of exp(-i kappa A_i A_j), at its sites and only there", dev, 1e-16);
    dev = nrm = 0;
    for (int m = 0; m < 2; m++)
        for (int neg = 0; neg < 2; neg++) {
            vec_copy(u, v, NAMP);
            factor3(neg ? &T->A_neg : &T->A, T->c, m ? -T->s : T->s, u);
            largest(&nrm, fabs(norm2(u) - norm2(v)));
            slow_triple(neg ? -1 : 1, m ? -angle : angle, za, zb);
            largest(&dev, distance(u, zb));
        }
    check("G(kappa) and G(-kappa) keep the norm of a random vector", nrm, 1e-14);
    check("G(+-kappa) agrees with the series of exp(-i k A_1 A_2 A_3), at its sites and only there", dev, 1e-16);

    dev = nrm = 0;
    for (int map = 0; map < NMAP; map++) {
        vec_copy(u, v, NAMP);
        meeting(map, T, u);
        largest(&nrm, fabs(norm2(u) - norm2(v)));
        Z *a = za, *b = zb;
        to_z(v, za);
        slow_meeting(MAPNAME[map], angle, &a, &b);
        largest(&dev, distance(u, a));
    }
    check("the eleven meetings keep the norm of a random vector", nrm, 1e-14);
    check("the eleven meetings agree with the slow ones", dev, 1e-16);

    /* whole beats, from a random vector with all kinds of bits */
    for (int map = 0; map < NMAP; map++) {
        beat(map, T, v, u, w);
        Z *a = za, *b = zb;
        to_z(v, za);
        slow_beat(MAPNAME[map], angle, &a, &b);
        snprintf(what, sizeof what, "the whole beat of %s keeps the norm of a random vector", MAPNAME[map]);
        check(what, fabs(norm2(u) - norm2(v)), 1e-13);
        snprintf(what, sizeof what, "the whole beat of %s agrees with the slow one", MAPNAME[map]);
        check(what, distance(u, a), 1e-16);
    }
}

static void test_start(Vec v, Vec w, Z *z)
{
    /* inputs of my own, every spinor in every place */
    static const char *const LINES[4] = { "0,012,+z,201,-z,120,+x", "1,222,+y,110,+z,001,-z", "2,021,+x,000,+y,212,+z",
                                          "3,100,-z,121,+x,022,+y" };
    const long double h = sqrtl(0.5L);
    double dev = 0, nrm = 0, period = 0;
    for (int l = 0; l < 4; l++) {
        Input in;
        if (!parse_line(LINES[l], &in)) { check("parse_line", 1, 0); return; }
        make_start(&in, v);
        for (long q = 0; q < NAMP; q++) {
            const Conf c = conf_of(q);
            long double complex t = 1;          /* in long double: the test's own phases must not set the deviation */
            const char *field = LINES[l] + 2;
            for (int i = 0; i < 3; i++, field += 7) {
                const int dotp = (field[0] - '0') * c.x[i][0] + (field[1] - '0') * c.x[i][1] + (field[2] - '0') * c.x[i][2];
                const long double complex chi[4][2] = { { 1, 0 }, { 0, 1 }, { h, h }, { h, I * h } };
                const char *s = field + 4;
                const int which = s[1] == 'z' ? (s[0] == '+' ? 0 : 1) : s[1] == 'x' ? 2 : 3;
                t *= cexpl(I * 2 * acosl(-1.0L) * dotp / 3) / sqrtl(27.0L) * chi[which][c.s[i]] * (c.b[i] == 0);
            }
            z[q] = t;
        }
        largest(&dev, distance(v, z));
        largest(&nrm, fabs(norm2(v) - 1));
        for (int i = 0; i < 3; i++)
            for (int a = 0; a < 3; a++)
                in.k[i][a] += 3 * (1 + (i + a) % 2);    /* the same momenta mod 3 */
        make_start(&in, w);
        for (long q = 0; q < NAMP; q++)
            largest(&period, fabs(v.re[q] - w.re[q]) + fabs(v.im[q] - w.im[q]));
    }
    check("the start is the product of plane waves and spinors with all bits 0", dev, 1e-17);
    check("the start has norm one", nrm, 1e-14);
    check("the start depends on the momenta mod 3 only", period, 0);
}

static void test_sums(void)
{
    enum { MANY = 100003 };
    Vec x = vec_new(MANY), y = vec_new(MANY);
    double d1 = 0, d2 = 0, d3 = 0;
    static const long LENGTH[] = { 1, 2, 3, 4, 5, 6, 7, 8, 9, 64, 1000, 11664, MANY };
    random_vector(x, MANY);
    random_vector(y, MANY);
    for (size_t l = 0; l < sizeof LENGTH / sizeof *LENGTH; l++) {
        long double a = 0, br = 0, bi = 0, c = 0;
        for (long q = 0; q < LENGTH[l]; q++) {
            const long double xr = x.re[q], xi = x.im[q], yr = y.re[q], yi = y.im[q];
            a += xr * xr + xi * xi;
            br += xr * yr + xi * yi;
            bi += xr * yi - xi * yr;
            c += (xr - yr) * (xr - yr) + (xi - yi) * (xi - yi);
        }
        const Cx b = dot(x.re, x.im, y.re, y.im, LENGTH[l]);
        largest(&d1, fabs((double)(sum_abs2(x.re, x.im, LENGTH[l]) - a)));
        largest(&d2, fmax(fabs((double)(b.re - br)), fabs((double)(b.im - bi))));
        largest(&d3, fabs((double)(hs2_diff(x.re, x.im, y.re, y.im, LENGTH[l]) - c)));
    }
    check("the sum of |z|^2 agrees with a long double sum, lengths 1 to 100003", d1, 1e-15);
    check("the inner product sum conj(x) y agrees with a long double sum", d2, 1e-15);
    check("HS2 of a difference agrees with a long double sum", d3, 1e-15);
    vec_free(x);
    vec_free(y);
}

/* three "walkers" of 3, 4 and 5 states: P_ij by the sheet's M_XY against HS2 of the difference of the two-walker
   matrices, S_i against loops, W_i too; with the functions the program uses */
static void test_small(void)
{
    enum { N1 = 3, N2 = 4, N3 = 5, N = N1 * N2 * N3 };
    static const int size[3] = { N1, N2, N3 };
    double dp = 0, ds = 0, dm = 0, dxx = 0;
    for (int trial = 0; trial < 20; trial++) {
        Vec x = vec_new(N), y = vec_new(N), vx = vec_new(N), vy = vec_new(N);
        Vec mxx = vec_new(25), myy = vec_new(25), mxy = vec_new(25);
        random_vector(x, N);
        random_vector(y, N);
        for (long q = 0; q < N; q++) {          /* Y near X, as in the sheet's pairs of maps, in half of the trials */
            if (trial % 2) {
                y.re[q] = x.re[q] + 0.01 * y.re[q];
                y.im[q] = x.im[q] + 0.01 * y.im[q];
            }
        }
        for (int k = 0; k < 3; k++) {
            const int i = k == 0 ? 1 : 0, j = k == 2 ? 1 : 2, m = size[k], keep[1] = { k };
            regroup(3, size, 1, keep, x, vx);
            regroup(3, size, 1, keep, y, vy);
            gram(vx, vx, N / m, m, mxx);
            gram(vy, vy, N / m, m, myy);
            gram(vx, vy, N / m, m, mxy);
            const double p = p_value(sum_abs2(mxx.re, mxx.im, m * m), sum_abs2(myy.re, myy.im, m * m),
                                     sum_abs2(mxy.re, mxy.im, m * m));
            const double s = hs2_diff(mxx.re, mxx.im, myy.re, myy.im, m * m);
#define AT(v, a, b, c) (q_ = (k == 0 ? ((c) * N2 + (a)) * N3 + (b) : k == 1 ? ((a) * N2 + (c)) * N3 + (b) \
                             : ((a) * N2 + (b)) * N3 + (c)), (v).re[q_] + I * (v).im[q_])
            int q_;
            long double direct = 0, direct_s = 0;
            for (int a = 0; a < size[i]; a++) for (int b = 0; b < size[j]; b++)
                for (int a2 = 0; a2 < size[i]; a2++) for (int b2 = 0; b2 < size[j]; b2++) {
                    Z t = 0;
                    for (int c = 0; c < m; c++) {
                        const Z x1 = AT(x, a, b, c), x2 = AT(x, a2, b2, c), y1 = AT(y, a, b, c), y2 = AT(y, a2, b2, c);
                        t += x1 * conj(x2) - y1 * conj(y2);
                    }
                    direct += creal(t) * creal(t) + cimag(t) * cimag(t);
                }
            for (int c = 0; c < m; c++) for (int c2 = 0; c2 < m; c2++) {
                Z t = 0, u = 0, xx = 0;
                for (int a = 0; a < size[i]; a++) for (int b = 0; b < size[j]; b++) {
                    const Z x1 = AT(x, a, b, c), x2 = AT(x, a, b, c2), y1 = AT(y, a, b, c), y2 = AT(y, a, b, c2);
                    t += x1 * conj(x2) - y1 * conj(y2);
                    u += x1 * conj(y2);
                    xx += x1 * conj(x2);
                }
                direct_s += creal(t) * creal(t) + cimag(t) * cimag(t);
                largest(&dm, cabs(u - (mxy.re[c * m + c2] + I * mxy.im[c * m + c2])));
                largest(&dxx, cabs(xx - (mxx.re[c * m + c2] + I * mxx.im[c * m + c2])));
            }
#undef AT
            largest(&dp, fabs(p - (double)direct));
            largest(&ds, fabs(s - (double)direct_s));
        }
        vec_free(x); vec_free(y); vec_free(vx); vec_free(vy); vec_free(mxx); vec_free(myy); vec_free(mxy);
    }
    check("small vectors (3 x 4 x 5): M_XY agrees with its sum written out", dm, 1e-15);
    check("small vectors: the reduced matrix of each walker agrees with its sum written out", dxx, 1e-15);
    check("small vectors: P_ij from M_XY agrees with HS2(rho_ij^X - rho_ij^Y) computed directly", dp, 2e-15);
    check("small vectors: S_i agrees with its sum written out", ds, 1e-15);
}

static void test_exchange(Vec v, Vec u)
{
    double dev = 0;
    random_vector(v, NAMP);
    for (int p = 0; p < 3; p++) {
        const int i = PAIR_I[p], j = PAIR_J[p];
        exchange(i + 1, j + 1, v, u);
        for (long q = 0; q < NAMP; q++) {
            Conf c = conf_of(q);
            for (int a = 0; a < 3; a++) { const int t = c.x[i][a]; c.x[i][a] = c.x[j][a]; c.x[j][a] = t; }
            int t = c.s[i]; c.s[i] = c.s[j]; c.s[j] = t;
            t = c.b[i]; c.b[i] = c.b[j]; c.b[j] = t;
            const long r = index_of(&c);
            largest(&dev, fabs(u.re[q] - v.re[r]) + fabs(u.im[q] - v.im[r]));
        }
    }
    check("tau Phi for 12, 13, 23 is Phi with the two walkers' sites, spins and bits exchanged", dev, 0);
}

static void matrix_facts(const double *re, const double *im, int m, double *trace, double *herm)
{
    double t = 0, ti = 0;
    for (int a = 0; a < m; a++) {
        t += re[a * m + a];
        ti += fabs(im[a * m + a]);
        for (int b = 0; b < m; b++)
            largest(herm, fabs(re[a * m + b] - re[b * m + a]) + fabs(im[a * m + b] + im[b * m + a]));
    }
    largest(trace, fabs(t - 1) + ti);
}

/* the reduced matrices of a full state: trace, hermiticity, marginals of marginals, K, B, J2 written out */
static void test_reduced(const char *name, Vec v, Vec w)
{
    char what[160];
    double trace = 0, herm = 0, marg = 0, slow = 0, kb = 0;
    Readers R;
    Vec m[3] = { vec_new(NW2), vec_new(NW2), vec_new(NW2) };
    readers_of(v, w, &R);
    matrix_facts(R.r3r, R.r3i, 8, &trace, &herm);
    for (int p = 0; p < 3; p++) matrix_facts(R.r2r[p], R.r2i[p], 4, &trace, &herm);
    for (int i = 0; i < 3; i++) matrix_facts(R.r1r[i], R.r1i[i], 2, &trace, &herm);
    for (int k = 0; k < 3; k++) {
        view_of_walker(k, v, w);
        gram(w, w, NW2, NW, m[k]);
        matrix_facts(m[k].re, m[k].im, NW, &trace, &herm);
    }

    /* rho_R straight from the amplitudes, one at a time */
    static long double sr[8][8], si[8][8];
    memset(sr, 0, sizeof sr);
    memset(si, 0, sizeof si);
    for (long q = 0; q < NAMP; q++) {
        const Conf c = conf_of(q);
        const int b = c.b[0] * 4 + c.b[1] * 2 + c.b[2];
        for (int d = 0; d < 8; d++) {
            Conf e = c;
            e.b[0] = d >> 2; e.b[1] = (d >> 1) & 1; e.b[2] = d & 1;
            const long r = index_of(&e);
            sr[b][d] += (long double)v.re[q] * v.re[r] + (long double)v.im[q] * v.im[r];
            si[b][d] += (long double)v.im[q] * v.re[r] - (long double)v.re[q] * v.im[r];
        }
    }
    for (int b = 0; b < 8; b++)
        for (int d = 0; d < 8; d++)
            largest(&slow, fabs((double)(R.r3r[b * 8 + d] - sr[b][d])) + fabs((double)(R.r3i[b * 8 + d] - si[b][d])));

    /* marginals: rho_R -> the pairs -> the single bits, and each walker's 108 x 108 matrix -> its bit */
    for (int p = 0; p < 3; p++) {
        const int i = PAIR_I[p], j = PAIR_J[p], k = PAIR_K[p];
        for (int b = 0; b < 4; b++)
            for (int d = 0; d < 4; d++) {
                Z t = 0;
                for (int c = 0; c < 2; c++) {
                    const int r = (b >> 1) << (2 - i) | (b & 1) << (2 - j) | c << (2 - k);
                    const int q = (d >> 1) << (2 - i) | (d & 1) << (2 - j) | c << (2 - k);
                    t += R.r3r[r * 8 + q] + I * R.r3i[r * 8 + q];
                }
                largest(&marg, cabs(t - (R.r2r[p][b * 4 + d] + I * R.r2i[p][b * 4 + d])));
            }
        for (int b = 0; b < 2; b++)
            for (int d = 0; d < 2; d++) {
                Z ti = 0, tj = 0;
                for (int c = 0; c < 2; c++) {
                    ti += R.r2r[p][(2 * b + c) * 4 + 2 * d + c] + I * R.r2i[p][(2 * b + c) * 4 + 2 * d + c];
                    tj += R.r2r[p][(2 * c + b) * 4 + 2 * c + d] + I * R.r2i[p][(2 * c + b) * 4 + 2 * c + d];
                }
                largest(&marg, cabs(ti - (R.r1r[i][b * 2 + d] + I * R.r1i[i][b * 2 + d])));
                largest(&marg, cabs(tj - (R.r1r[j][b * 2 + d] + I * R.r1i[j][b * 2 + d])));
            }
    }
    for (int k = 0; k < 3; k++)
        for (int b = 0; b < 2; b++)
            for (int d = 0; d < 2; d++) {
                Z t = 0;
                for (int a = 0; a < 54; a++)
                    t += m[k].re[(2 * a + b) * NW + 2 * a + d] + I * m[k].im[(2 * a + b) * NW + 2 * a + d];
                largest(&marg, cabs(t - (R.r1r[k][b * 2 + d] + I * R.r1i[k][b * 2 + d])));
            }

    /* K, B_k and J2_12 with the bits written out, from the slow rho_R and its marginals */
#define RR(a1, a2, a3, d1, d2, d3) ((Z)(sr[(a1) * 4 + (a2) * 2 + (a3)][(d1) * 4 + (d2) * 2 + (d3)] \
                                        + I * si[(a1) * 4 + (a2) * 2 + (a3)][(d1) * 4 + (d2) * 2 + (d3)]))
    Z r1[3][2][2] = { { { 0 } } }, r12[2][2][2][2], r13[2][2][2][2], r23[2][2][2][2];
    for (int a = 0; a < 2; a++) for (int b = 0; b < 2; b++) for (int c = 0; c < 2; c++) for (int d = 0; d < 2; d++) {
        r12[a][b][c][d] = RR(a, b, 0, c, d, 0) + RR(a, b, 1, c, d, 1);
        r13[a][b][c][d] = RR(a, 0, b, c, 0, d) + RR(a, 1, b, c, 1, d);
        r23[a][b][c][d] = RR(0, a, b, 0, c, d) + RR(1, a, b, 1, c, d);
        r1[0][a][b] += RR(a, c, d, b, c, d);
        r1[1][a][b] += RR(c, a, d, c, b, d);
        r1[2][a][b] += RR(c, d, a, c, d, b);
    }
    double K = 0, B[3] = { 0 }, J = 0;
    for (int q = 0; q < 64; q++) {
        const int a1 = q >> 5, a2 = (q >> 4) & 1, a3 = (q >> 3) & 1, d1 = (q >> 2) & 1, d2 = (q >> 1) & 1, d3 = q & 1;
        const Z r = RR(a1, a2, a3, d1, d2, d3);
        K += pow(cabs(r - r1[0][a1][d1] * r1[1][a2][d2] * r1[2][a3][d3]), 2);
        B[0] += pow(cabs(r - r1[0][a1][d1] * r23[a2][a3][d2][d3]), 2);
        B[1] += pow(cabs(r - r13[a1][a3][d1][d3] * r1[1][a2][d2]), 2);
        B[2] += pow(cabs(r - r12[a1][a2][d1][d2] * r1[2][a3][d3]), 2);
        if (a3 == 0 && d3 == 0)
            J += pow(cabs(r12[a1][a2][d1][d2] - r1[0][a1][d1] * r1[1][a2][d2]), 2);
    }
#undef RR
    largest(&kb, fabs(K_of(&R) - K));
    for (int k = 0; k < 3; k++)
        largest(&kb, fabs(B_of(&R, 2 - k) - B[k]));
    largest(&kb, fabs(J2_of(&R) - J));

    snprintf(what, sizeof what, "%s: the reduced matrices (3 of 108 x 108, 7 of the bits) have trace one", name);
    check(what, trace, 2e-14);
    snprintf(what, sizeof what, "%s: they are Hermitian", name);
    check(what, herm, 1e-15);
    snprintf(what, sizeof what, "%s: rho_R agrees with a sum over the amplitudes, one at a time", name);
    check(what, slow, 1e-15);
    snprintf(what, sizeof what, "%s: marginals of marginals are the marginals formed from the amplitudes", name);
    check(what, marg, 1e-14);
    snprintf(what, sizeof what, "%s: K, B_k and J2_12 agree with the same written out bit by bit", name);
    check(what, kb, 1e-15);
    for (int k = 0; k < 3; k++) vec_free(m[k]);
}

/* D between full states after the beat, against the same with its sums in long double */
static void test_overlaps(const Tables *T, Vec start, Vec x, Vec y, Vec w)
{
    static const int PQ[6][2] = { { PAIR, SET }, { SET, SETM }, { PAIR, ORDB }, { PAIR, ORDC }, { PAIR, REVP }, { SETM, REVS } };
    double dev = 0;
    for (int p = 0; p < 6; p++) {
        long double nx = 0, ny = 0, re = 0, im = 0;
        beat(PQ[p][0], T, start, x, w);
        beat(PQ[p][1], T, start, y, w);
        for (long q = 0; q < NAMP; q++) {
            const long double xr = x.re[q], xi = x.im[q], yr = y.re[q], yi = y.im[q];
            nx += xr * xr + xi * xi;
            ny += yr * yr + yi * yi;
            re += xr * yr + xi * yi;
            im += xr * yi - xi * yr;
        }
        const long double d = nx * nx + ny * ny - 2 * (re * re + im * im);
        largest(&dev, fabs((double)(D_of(x, norm2(x), y, norm2(y)) - d)));
    }
    check("D of the sheet's six pairs of maps agrees with the same states' D in long double", dev, 2e-15);
}

static void test_parse(void)
{
    static const char *const GOOD[] = { "3,000,+z,100,-z,200,+z\n", "16,112,+x,122,+y,102,-z\r\n", "0,012,+y,210,+x,222,-z" };
    static const char *const BAD[] = { "3,000,+z,100,-z,200", "3,000,+z,100,-z,200,+z,1", "3,00,+z,100,-z,200,+z", "x,000,+z,100,-z,200,+z",
                                       "3,000,z,100,-z,200,+z", "3,000,+z,100,-x,200,+z", "3,0a0,+z,100,-z,200,+z", "" };
    double bad = 0;
    Input in;
    for (int l = 0; l < 3; l++) bad += !parse_line(GOOD[l], &in);
    bad += !(parse_line(GOOD[0], &in) && in.n == 3 && in.k[0][0] == 0 && in.k[1][0] == 1 && in.k[1][1] == 0 && in.k[2][0] == 2
             && in.spinor[0] == SP_PZ && in.spinor[1] == SP_MZ && in.spinor[2] == SP_PZ);
    bad += !(parse_line(GOOD[2], &in) && in.k[0][0] == 0 && in.k[0][1] == 1 && in.k[0][2] == 2 && in.k[1][0] == 2 && in.k[1][1] == 1
             && in.spinor[0] == SP_PY && in.spinor[1] == SP_PX && in.spinor[2] == SP_MZ);
    for (size_t l = 0; l < sizeof BAD / sizeof *BAD; l++) bad += parse_line(BAD[l], &in);
    check("lines of the sheet's form are read as written, others are refused", bad, 0);
}

int main(void)
{
    (void)run_input; (void)space_new; (void)space_free;         /* the program's own, not called here */
    Tables *T = xmalloc(sizeof *T);
    Vec v = vec_new(NAMP), u = vec_new(NAMP), w = vec_new(NAMP);
    Z *za = xmalloc((size_t)NAMP * sizeof(Z)), *zb = xmalloc((size_t)NAMP * sizeof(Z));
    slow_constants();
    make_tables(T);
    test_constants(T);
    test_projectors();
    test_hop_moves();
    test_parse();
    test_start(v, w, za);
    test_sums();
    test_small();
    test_exchange(v, u);
    test_maps_slowly(T, v, u, w, za, zb);
    random_vector(v, NAMP);
    test_reduced("random vector", v, w);
    /* the states after the beat of an input of my own */
    Input in;
    if (!parse_line("5,012,+y,211,+x,120,-z", &in)) return 1;
    make_start(&in, v);
    for (int map = 0; map < NMAP; map++) {
        beat(map, T, v, u, w);
        test_reduced(MAPNAME[map], u, w);
    }
    Vec y = vec_new(NAMP);
    test_overlaps(T, v, u, y, w);
    printf("%d checks, %d failed\n", checks, failures);
    return failures != 0;
}
