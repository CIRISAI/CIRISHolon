//! PERIODS-32 census: the frame's return times on the 32-lattice in exact arithmetic, the referee run behind
//! paper 2's Corollary c:32 (`papers/2/returning_modes.tex`) and `CIRISHolon.Periods.Census32`.
//!
//! On the frame the walk at momentum `k = 2 pi n / 32` turns by `omega` with `cos omega = s = c0 c1 c2`,
//! `c_j = cos k_j` (`StraightLine.wave_frame_zero`). By `Periods.phase_period_iff`, the mode has period `P` exactly when
//! `s = cos(2 pi a / P)` for some `a` prime to `P`. Every `2 cos(2 pi n / 32) = z^n + z^-n` lies in `Z[z]`, `z` a primitive
//! 32nd root of unity, so `8 s` is an element of `Z[z]`, held as 16 integers on the basis `1, z, ..., z^15` (`z^16 = -1`).
//! The run compares `8 s` exactly with `8 cos(2 pi a / P)` for every `P` whose cosines lie in the field's rational and
//! 32nd-root part: `P` dividing 32 (`4 (z^e + z^-e)`, `e = 32 a / P`) and `P = 3, 6` (`-4`, `+4`). That these are all the
//! candidates is paper 2's Lemma l:galois; the run checks it independently in floating point (every `P` up to 128).
//!
//! Gates: G-EXACT, the exact census equals the floating-point one on all 32,768 modes; G-COUNT, the counts are paper 2's
//! `4, 4, 48, 5768, 48, 48, 96, 192` at periods `1, 2, 3, 4, 6, 8, 16, 32` and `26,560` never. Plant: the period-3 cosine
//! given the wrong sign, which G-EXACT must convict.
use holon_closure::held_reads::period;
const PI: f64 = std::f64::consts::PI;

type Cyc = [i64; 16];

/// `z^j` on the basis, for any integer `j`.
fn zpow(j: i64) -> Cyc {
    let mut v = [0i64; 16];
    let r = j.rem_euclid(32) as usize;
    if r < 16 {
        v[r] = 1;
    } else {
        v[r - 16] = -1;
    }
    v
}

fn add(a: &Cyc, b: &Cyc) -> Cyc {
    let mut v = [0i64; 16];
    for i in 0..16 {
        v[i] = a[i] + b[i];
    }
    v
}

fn scale(a: &Cyc, s: i64) -> Cyc {
    a.map(|x| s * x)
}

fn mul(a: &Cyc, b: &Cyc) -> Cyc {
    let mut v = [0i64; 16];
    for i in 0..16 {
        if a[i] == 0 {
            continue;
        }
        for j in 0..16 {
            let k = i + j;
            if k < 16 {
                v[k] += a[i] * b[j];
            } else {
                v[k - 16] -= a[i] * b[j];
            }
        }
    }
    v
}

/// `2 cos(2 pi n / 32) = z^n + z^-n`.
fn two_cos(n: i64) -> Cyc {
    add(&zpow(n), &zpow(-n))
}

fn gcd(a: i64, b: i64) -> i64 {
    if b == 0 { a.abs() } else { gcd(b, a % b) }
}

/// The candidates `(P, 8 cos(2 pi a / P))`, `a` prime to `P`, `0 <= a <= P / 2`, in increasing `P`.
fn candidates(plant: bool) -> Vec<(usize, Cyc)> {
    let mut c = Vec::new();
    for p in [1i64, 2, 3, 4, 6, 8, 16, 32] {
        if p == 3 || p == 6 {
            // cos(2 pi / 3) = -1/2, cos(2 pi / 6) = 1/2
            let sign = if p == 3 { -1 } else { 1 };
            let sign = if plant && p == 3 { -sign } else { sign };
            c.push((p as usize, scale(&zpow(0), 4 * sign)));
            continue;
        }
        for a in 0..=p / 2 {
            if gcd(a, p) == 1 {
                c.push((p as usize, scale(&two_cos(32 / p * a), 4)));
            }
        }
    }
    c
}

/// The exact period at `n`, or 0 when no candidate matches.
fn exact_period(n: [i64; 3], cands: &[(usize, Cyc)]) -> usize {
    let s8 = mul(&mul(&two_cos(n[0]), &two_cos(n[1])), &two_cos(n[2]));
    cands.iter().find(|(_, c)| *c == s8).map(|(p, _)| *p).unwrap_or(0)
}

fn float_period(n: [i64; 3]) -> usize {
    let s: f64 = n.iter().map(|x| (2.0 * PI * *x as f64 / 32.0).cos()).product();
    period(s.clamp(-1.0, 1.0).acos(), 1e-10)
}

fn census(plant: bool) -> (std::collections::BTreeMap<usize, usize>, usize) {
    let cands = candidates(plant);
    let mut counts = std::collections::BTreeMap::new();
    let mut disagree = 0usize;
    for n0 in 0..32 {
        for n1 in 0..32 {
            for n2 in 0..32 {
                let n = [n0, n1, n2];
                let e = exact_period(n, &cands);
                if e != float_period(n) {
                    disagree += 1;
                }
                *counts.entry(e).or_insert(0usize) += 1;
            }
        }
    }
    (counts, disagree)
}

fn main() {
    let want: [(usize, usize); 9] = [(0, 26560), (1, 4), (2, 4), (3, 48), (4, 5768), (6, 48), (8, 48), (16, 96), (32, 192)];
    let (counts, disagree) = census(false);
    println!("PERIODS-32 census, the frame on the 32-lattice, exact in Z[z], z a primitive 32nd root of unity");
    println!("period  modes  (0 = never returns)");
    for (p, c) in &counts {
        println!("{:>6}  {:>5}", p, c);
    }
    let total: usize = counts.values().sum();
    println!("modes: {}", total);
    let g_exact = disagree == 0;
    println!("G-EXACT: exact against floating point (every P up to 128), disagreements {} of {}: {}", disagree, total, if g_exact { "green" } else { "red" });
    let got: Vec<(usize, usize)> = counts.iter().map(|(p, c)| (*p, *c)).collect();
    let g_count = got == want;
    println!("G-COUNT: counts against paper 2, Corollary c:32: {}", if g_count { "green" } else { "red" });
    let (_, pd) = census(true);
    let p_ok = pd > 0;
    println!("plant (period-3 cosine with the wrong sign): G-EXACT disagreements {}: {}", pd, if p_ok { "convicted" } else { "NOT convicted" });
    if !(g_exact && g_count && p_ok) {
        std::process::exit(1);
    }
}
