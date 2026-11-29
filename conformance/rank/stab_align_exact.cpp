// stab_align_exact.cpp — Exact Zero-Float Integer BBCCGH (2019) Stabilizer-Alignment Checker
// Implements conformance/rank/STAB_ALIGN_PREREG.md (frozen in PR #43) with 128-bit exact integers!
//
// For any real Boolean phase state |f> = 2^{-n/2} sum_x (-1)^{f(x)} |x>:
//   1. Exact integer Pauli expectation table e(x, z) = 2^n <f|P(x,z)|f> in Z for all 4^n Paulis.
//   2. Canonical RREF enumeration of ALL r-dim isotropic subspaces G of F_2^{2n} (r = 1..n),
//      verified against the exact symplectic Gaussian binomial count for EVERY r!
//   3. Exact length-2^r integer FWHT -> A(G, s) = 2^{n+r} <f|Pi_{G,s}|f> in Z_{>=0}.
//   4. Exact 128-bit integer BBCCGH check: q^2 * A^2 <= 2^{3n + r} * p^2 where F(|f>) = p/q.
//
// Compile: g++ -O3 -march=native -fopenmp -std=c++17 conformance/rank/stab_align_exact.cpp -o /tmp/stab_align_exact

#include <cstdint>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <cmath>
#include <vector>
#include <string>
#include <algorithm>
#include <chrono>
#include <omp.h>

static uint64_t gcd64(uint64_t a, uint64_t b) {
    while (b) { uint64_t t = a % b; a = b; b = t; }
    return a;
}

// Expected exact number of r-dim isotropic subspaces of F_2^{2n}
static uint64_t exact_iso_count(int n, int r) {
    __uint128_t num = 1, den = 1;
    for (int j = 0; j < r; ++j) {
        num *= ((__uint128_t)1 << (2 * (n - j))) - 1;
        den *= ((__uint128_t)1 << (j + 1)) - 1;
    }
    return (uint64_t)(num / den);
}

// Symplectic inner product of two 2n-bit vectors (low n bits = x, high n bits = z)
static inline int symp(uint32_t a, uint32_t b, int n) {
    uint32_t mask = (1u << n) - 1u;
    uint32_t ax = a & mask, az = a >> n;
    uint32_t bx = b & mask, bz = b >> n;
    return (__builtin_popcount(ax & bz) ^ __builtin_popcount(az & bx)) & 1;
}

// Exact sign (+1 or -1) of multiplying two commuting Hermitian Paulis P(a)*P(b) = sgn * P(a^b)
// where P(x,z) = i^{popcount(x&z)} X^x Z^z.
static inline int pauli_mul_sign(uint32_t a, uint32_t b, int n) {
    uint32_t mask = (1u << n) - 1u;
    uint32_t ax = a & mask, az = a >> n;
    uint32_t bx = b & mask, bz = b >> n;
    uint32_t cx = ax ^ bx, cz = az ^ bz;
    int exp_i = __builtin_popcount(ax & az)
              + __builtin_popcount(bx & bz)
              - __builtin_popcount(cx & cz)
              + 2 * __builtin_popcount(az & bx);
    // exp_i is guaranteed even for commuting Paulis
    int mod4 = ((exp_i % 4) + 4) % 4;
    return (mod4 == 0) ? 1 : -1;
}

// Build exact integer table e(p) = 2^n <f|P(p)|f> for all p in [0, 4^n)
static std::vector<int32_t> build_pauli_exp_table(const std::vector<uint8_t> &tt, int n) {
    int dim = 1 << n;
    std::vector<int32_t> table((size_t)1 << (2 * n), 0);
    std::vector<int32_t> buf(dim);

    for (int x = 0; x < dim; ++x) {
        for (int u = 0; u < dim; ++u) {
            buf[u] = (tt[u] ^ tt[u ^ x]) ? -1 : 1;
        }
        // In-place exact integer FWHT over z
        for (int h = 1; h < dim; h <<= 1) {
            for (int i = 0; i < dim; i += (h << 1)) {
                for (int j = 0; j < h; ++j) {
                    int32_t a = buf[i + j], b = buf[i + j + h];
                    buf[i + j] = a + b;
                    buf[i + j + h] = a - b;
                }
            }
        }
        for (int z = 0; z < dim; ++z) {
            int w = __builtin_popcount(x & z);
            if (w & 1) {
                table[(z << n) | x] = 0;
            } else {
                int sgn = ((w >> 1) & 1) ? -1 : 1;
                table[(z << n) | x] = sgn * buf[z];
            }
        }
    }
    return table;
}

// Enumerate ALL r-dim isotropic subspaces of F_2^{2n} in canonical RREF
// Pivot order: 0 <= p_0 < p_1 < ... < p_{r-1} < 2n.
// Row i has bit p_i = 1, bits < p_i equal to 0, and bits p_j (j > i) equal to 0.
struct IsoResult {
    uint64_t subgroups = 0;
    int64_t max_A = 0; // max over all (G, s) of A(G, s) = 2^{n+r} <f|Pi_{G,s}|f>
    uint32_t best_gens[8] = {0};
    int best_s = 0;
};

static inline void eval_subgroup_fwht(
    const uint32_t *gens, int r, int n,
    const int32_t *exp_tab,
    int64_t &max_A, uint32_t *best_gens, int &best_s
) {
    int m = 1 << r;
    uint32_t p_vec[128];
    int32_t phi_vec[128];
    int32_t val[128];
    p_vec[0] = 0;
    phi_vec[0] = 1;
    val[0] = exp_tab[0]; // 2^n

    for (int bit = 0; bit < r; ++bit) {
        int half = 1 << bit;
        uint32_t g = gens[bit];
        for (int y = 0; y < half; ++y) {
            uint32_t prev = p_vec[y];
            int sgn = phi_vec[y] * pauli_mul_sign(prev, g, n);
            uint32_t cur = prev ^ g;
            p_vec[y + half] = cur;
            phi_vec[y + half] = sgn;
            val[y + half] = sgn * exp_tab[cur];
        }
    }
    // Exact integer FWHT -> val[s] = sum_y (-1)^{s.y} phi(y) e(P(y)) = 2^{n+r} <f|Pi_{G,s}|f>
    for (int h = 1; h < m; h <<= 1) {
        for (int i = 0; i < m; i += (h << 1)) {
            for (int j = 0; j < h; ++j) {
                int32_t a = val[i + j], b = val[i + j + h];
                val[i + j] = a + b;
                val[i + j + h] = a - b;
            }
        }
    }
    for (int s = 0; s < m; ++s) {
        if (val[s] > max_A) {
            max_A = val[s];
            best_s = s;
            for (int i = 0; i < r; ++i) best_gens[i] = gens[i];
        }
    }
}

// Recursive RREF enumerator for fixed pivot set piv[0..r-1]
static void enum_rref_rows(
    int row, int r, int n,
    const int *piv, const int *free_cols, int n_free,
    uint32_t *gens,
    const int32_t *exp_tab,
    uint64_t &count, int64_t &max_A, uint32_t *best_gens, int &best_s
) {
    if (row == r) {
        ++count;
        eval_subgroup_fwht(gens, r, n, exp_tab, max_A, best_gens, best_s);
        return;
    }
    int p = piv[row];
    // Free columns available to row `row` are those free_cols[j] > p
    int cols[16];
    int nc = 0;
    for (int j = 0; j < n_free; ++j) {
        if (free_cols[j] > p) cols[nc++] = free_cols[j];
    }
    // Solve linear symplectic constraints: symp(v, gens[k]) = 0 for all k < row!
    // Base vector has bit p set:
    uint32_t base = 1u << p;
    // Build small constraint matrix M[row][nc] and rhs[row] over F_2
    // Find nullspace basis of constraints on free bits cols[0..nc-1] -> exact, zero wasted loops!
    uint32_t mat[16] = {0};
    int rhs[16] = {0};
    for (int k = 0; k < row; ++k) {
        rhs[k] = symp(base, gens[k], n);
        uint32_t mrow = 0;
        for (int c = 0; c < nc; ++c) {
            if (symp(1u << cols[c], gens[k], n)) mrow |= (1u << c);
        }
        mat[k] = mrow;
    }
    // Gaussian elimination on mat[0..row-1]
    int lead[16];
    int n_piv = 0;
    uint32_t is_lead = 0;
    for (int c = 0; c < nc && n_piv < row; ++c) {
        int sel = -1;
        for (int k = n_piv; k < row; ++k) {
            if ((mat[k] >> c) & 1u) { sel = k; break; }
        }
        if (sel < 0) continue;
        std::swap(mat[n_piv], mat[sel]);
        std::swap(rhs[n_piv], rhs[sel]);
        for (int k = 0; k < row; ++k) {
            if (k != n_piv && ((mat[k] >> c) & 1u)) {
                mat[k] ^= mat[n_piv];
                rhs[k] ^= rhs[n_piv];
            }
        }
        lead[n_piv++] = c;
        is_lead |= (1u << c);
    }
    // Check consistency
    for (int k = n_piv; k < row; ++k) {
        if (rhs[k]) return; // No isotropic extension for this partial basis!
    }
    // Particular solution
    uint32_t part = base;
    for (int k = 0; k < n_piv; ++k) {
        if (rhs[k]) part |= (1u << cols[lead[k]]);
    }
    // Nullspace basis vectors for each non-lead column
    uint32_t null_vecs[16];
    int n_null = 0;
    for (int c = 0; c < nc; ++c) {
        if ((is_lead >> c) & 1u) continue;
        uint32_t nv = 1u << cols[c];
        for (int k = 0; k < n_piv; ++k) {
            if ((mat[k] >> c) & 1u) nv |= (1u << cols[lead[k]]);
        }
        null_vecs[n_null++] = nv;
    }
    // Enumerate all 2^{n_null} isotropic extensions via Gray code / direct loop
    int n_sol = 1 << n_null;
    for (int mask = 0; mask < n_sol; ++mask) {
        uint32_t v = part;
        for (int b = 0; b < n_null; ++b) {
            if ((mask >> b) & 1) v ^= null_vecs[b];
        }
        gens[row] = v;
        enum_rref_rows(row + 1, r, n, piv, free_cols, n_free, gens, exp_tab, count, max_A, best_gens, best_s);
    }
}

static IsoResult run_rank_r(int n, int r, const std::vector<int32_t> &exp_tab) {
    // Generate all C(2n, r) pivot combinations
    std::vector<std::vector<int>> piv_sets;
    std::vector<int> cur;
    auto gen_comb = [&](auto &self, int start) -> void {
        if ((int)cur.size() == r) { piv_sets.push_back(cur); return; }
        for (int p = start; p <= 2 * n - (r - (int)cur.size()); ++p) {
            cur.push_back(p);
            self(self, p + 1);
            cur.pop_back();
        }
    };
    gen_comb(gen_comb, 0);

    uint64_t total_count = 0;
    int64_t global_max_A = 0;
    uint32_t global_best_gens[8] = {0};
    int global_best_s = 0;

    #pragma omp parallel
    {
        uint64_t loc_count = 0;
        int64_t loc_max_A = 0;
        uint32_t loc_best_gens[8] = {0};
        int loc_best_s = 0;

        #pragma omp for schedule(dynamic)
        for (size_t idx = 0; idx < piv_sets.size(); ++idx) {
            const auto &ps = piv_sets[idx];
            int piv[8], free_cols[16];
            uint32_t pmask = 0;
            for (int i = 0; i < r; ++i) { piv[i] = ps[i]; pmask |= (1u << ps[i]); }
            int nf = 0;
            for (int c = 0; c < 2 * n; ++c) if (!((pmask >> c) & 1u)) free_cols[nf++] = c;
            uint32_t gens[8] = {0};
            enum_rref_rows(0, r, n, piv, free_cols, nf, gens, exp_tab.data(),
                           loc_count, loc_max_A, loc_best_gens, loc_best_s);
        }

        #pragma omp critical
        {
            total_count += loc_count;
            if (loc_max_A > global_max_A) {
                global_max_A = loc_max_A;
                global_best_s = loc_best_s;
                for (int i = 0; i < r; ++i) global_best_gens[i] = loc_best_gens[i];
            }
        }
    }

    IsoResult res;
    res.subgroups = total_count;
    res.max_A = global_max_A;
    res.best_s = global_best_s;
    for (int i = 0; i < r; ++i) res.best_gens[i] = global_best_gens[i];
    return res;
}

static std::vector<uint8_t> make_tt(int n, const std::vector<uint32_t> &monos) {
    int dim = 1 << n;
    std::vector<uint8_t> tt(dim, 0);
    for (int x = 0; x < dim; ++x) {
        uint8_t v = 0;
        for (uint32_t m : monos) if ((x & m) == m) v ^= 1;
        tt[x] = v;
    }
    return tt;
}

static bool check_state(const char *name, int n, const std::vector<uint8_t> &tt, bool mutate_drop_rank_factor = false) {
    auto t0 = std::chrono::steady_clock::now();
    auto exp_tab = build_pauli_exp_table(tt, n);

    // First compute r = n (k = 0) to get exact rational F(|f>) = p / q = max_A / 2^{2n}
    IsoResult res_n = run_rank_r(n, n, exp_tab);
    uint64_t expected_n = exact_iso_count(n, n);
    if (res_n.subgroups != expected_n) {
        fprintf(stderr, "PLANT KILL: subgroup count mismatch at n=%d r=%d: got %llu expected %llu\n",
                n, n, (unsigned long long)res_n.subgroups, (unsigned long long)expected_n);
        exit(1);
    }
    uint64_t den0 = 1ULL << (2 * n);
    uint64_t g = gcd64((uint64_t)res_n.max_A, den0);
    uint64_t p = (uint64_t)res_n.max_A / g;
    uint64_t q = den0 / g;
    double F = (double)p / (double)q;

    bool aligned = true;
    double max_nontriv_ratio = 0.0;
    int max_nontriv_r = 0;
    double per_rank_ratio[8] = {0};

    // Explicit r = 0 (k = n, Pi = I) check: 1 <= 2^{n/2} * F  <=>  q^2 <= 2^n * p^2
    {
        int shift0 = mutate_drop_rank_factor ? 0 : n;
        __uint128_t lhs0 = (__uint128_t)q * q;
        __uint128_t rhs0 = ((__uint128_t)1 << shift0) * (__uint128_t)p * (__uint128_t)p;
        double denom0 = (mutate_drop_rank_factor ? 1.0 : std::pow(2.0, 0.5 * n)) * F;
        double ratio0 = 1.0 / denom0;
        per_rank_ratio[0] = ratio0;
        if (ratio0 > max_nontriv_ratio) { max_nontriv_ratio = ratio0; max_nontriv_r = 0; }
        if (lhs0 > rhs0) aligned = false;
    }

    for (int r = 1; r <= n; ++r) {
        IsoResult res = (r == n) ? res_n : run_rank_r(n, r, exp_tab);
        uint64_t exp_cnt = exact_iso_count(n, r);
        if (res.subgroups != exp_cnt) {
            fprintf(stderr, "PLANT KILL: subgroup count mismatch at n=%d r=%d: got %llu expected %llu\n",
                    n, r, (unsigned long long)res.subgroups, (unsigned long long)exp_cnt);
            exit(1);
        }
        int k = n - r;
        int shift = mutate_drop_rank_factor ? (2 * (n + r)) : (3 * n + r);
        // Exact 128-bit integer check: q^2 * A^2 <= 2^{3n + r} * p^2 (or 2^{2(n+r)} * p^2 if mutated)
        __uint128_t lhs = (__uint128_t)q * q * (__uint128_t)res.max_A * (__uint128_t)res.max_A;
        __uint128_t rhs = ((__uint128_t)1 << shift) * (__uint128_t)p * (__uint128_t)p;
        double ov = (double)res.max_A / (double)(1ULL << (n + r));
        double bound = (mutate_drop_rank_factor ? 1.0 : std::pow(2.0, 0.5 * k)) * F;
        double ratio = ov / bound;
        per_rank_ratio[r] = ratio;
        if (r < n && ratio > max_nontriv_ratio) { max_nontriv_ratio = ratio; max_nontriv_r = r; }
        if (lhs > rhs) {
            aligned = false;
            if (!mutate_drop_rank_factor) {
                printf("  [VIOLATION!!] %s (n=%d) at r=%d (k=%d): ov=%.8f > 2^(k/2)*F=%.8f (ratio=%.8f)\n",
                       name, n, r, k, ov, bound, ratio);
                printf("    Witness generators (2n-bit x|z): ");
                for (int i = 0; i < r; ++i) printf("0x%X ", res.best_gens[i]);
                printf("| s=0x%X\n", res.best_s);
            }
        }
    }
    auto t1 = std::chrono::steady_clock::now();
    double ms = std::chrono::duration<double, std::milli>(t1 - t0).count();
    printf("n=%d | %-26s | F=%3llu/%-3llu | r=0..%d ratios: [",
           n, name, (unsigned long long)p, (unsigned long long)q, n - 1);
    for (int r = 0; r < n; ++r) printf("%s%.4f", r ? ", " : "", per_rank_ratio[r]);
    printf("] | max=%.4f (r=%d) | %s | %.1f ms\n",
           max_nontriv_ratio, max_nontriv_r,
           aligned ? "ALIGNED" : "MISALIGNED", ms);
    return aligned;
}

int main() {
    printf("=== STAB-ALIGN EXACT ZERO-FLOAT INTEGER VERIFICATION (PR #43 FREEZE) ===\n\n");

    // 1. n=3 Plant verification + NEGATIVE MUTATION PLANT (proves violation detector fires!)
    check_state("Plant n=3 |CCZ>", 3, make_tt(3, {0b111}));
    bool neg_ok = !check_state("Plant SA-NEG |CCZ> (no 2^k/2)", 3, make_tt(3, {0b111}), true);
    if (!neg_ok) { fprintf(stderr, "PLANT SA-NEG FAILED: violation detector did not fire!\n"); return 1; }
    printf("Plant SA-NEG PASS: removing 2^(k/2) rank factor cleanly triggers MISALIGNED.\n");

    auto print_banner = [](int n) {
        uint64_t tot_sub = 0, tot_proj = 1; // +1 for r=0 (Pi = I)
        for (int r = 1; r <= n; ++r) {
            uint64_t c = exact_iso_count(n, r);
            tot_sub += c;
            tot_proj += c * (1ULL << r);
        }
        printf("\n--- n = %d (%llu projectors incl. r=0, %llu r>=1 subgroups/state) ---\n",
               n, (unsigned long long)tot_proj, (unsigned long long)tot_sub);
    };

    // 2. n=4 Plants + Unique Quartic Orbit |CCCCZ> (settles ALL real 4-qubit Boolean phase states!)
    print_banner(4);
    check_state("Plant SA-1 |+>^4",         4, make_tt(4, {}));
    check_state("Plant SA-2 |CCZ> x |+>",   4, make_tt(4, {0b0111}));
    check_state("TARGET n=4 |CCCCZ>",       4, make_tt(4, {0b1111}));

    // 3. n=5 Plants + ALL 2 non-zero GL(5,2) cubic orbits of RM(3,5)/RM(2,5) (1 + 155 + 868 = 1024 exact!) + |C^4Z>
    print_banner(5);
    check_state("Plant SA-1 |+>^5",                  5, make_tt(5, {}));
    check_state("Plant SA-2 C5-1 (x0x1x2)",          5, make_tt(5, {7}));
    check_state("TARGET C5-2 (x0x1x4 + x0x2x3)",     5, make_tt(5, {19, 13}));
    check_state("TARGET n=5 |CCCCCZ> (deg-5)",       5, make_tt(5, {31}));

    // 4. n=6 Plants + ALL 5 non-zero GL(6,2) cubic orbits of RM(3,6)/RM(2,6)
    //    (1 + 1395 + 54684 + 166656 + 357120 + 468720 = 1,048,576 exact!)
    print_banner(6);
    check_state("Plant SA-1 |+>^6",                  6, make_tt(6, {}));
    check_state("Plant SA-2 C6-1 (x0x1x2)",          6, make_tt(6, {7}));
    check_state("TARGET C6-2 (x0x1x4+x0x2x3)",       6, make_tt(6, {19, 13}));
    check_state("TARGET C6-3 (5-term irred)",        6, make_tt(6, {21, 37, 41, 38, 26}));
    check_state("TARGET C6-4 (CCZ x CCZ)",           6, make_tt(6, {49, 14}));
    check_state("TARGET C6-5 (3-term irred)",        6, make_tt(6, {35, 21, 14}));
    return 0;
}
