//! RCHARGES1: which discrete R symmetry `Z_N^R` closes the proton, and whether four dimensions can
//! hold it. The stake is `conformance/unify/RCHARGES1_STAKE.md` (frozen). Exact integers, exhaustive.
//!
//! Charges are superfield R charges mod `N`; the superpotential carries `2`. A fermion's charge is
//! its superfield's minus 1, a gaugino's is 1.

/// One solution of arm A: `(N, q, h)`.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash)]
pub struct ArmA {
    pub n: u32,
    pub q: u32,
    pub h: u32,
}

/// What the anomaly counts. Only the gaugino switch exists (plant P-anomaly removes it).
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Switches {
    pub gaugino_in_anomaly: bool,
}

impl Switches {
    pub const FULL: Switches = Switches { gaugino_in_anomaly: true };
    pub const NO_GAUGINO: Switches = Switches { gaugino_in_anomaly: false };
}

/// One left-handed Weyl multiplet of the fermion content: its SU(3) and SU(2) dimensions, the
/// Dynkin index of each representation DOUBLED (fundamental 1, SU(3) adjoint 6, SU(2) adjoint 4,
/// singlet 0), and its R charge (an integer, not reduced).
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Entry {
    pub dim3: i64,
    pub dim2: i64,
    pub i3x2: i64,
    pub i2x2: i64,
    pub r: i64,
}

const fn e(dim3: i64, dim2: i64, i3x2: i64, i2x2: i64, r: i64) -> Entry {
    Entry { dim3, dim2, i3x2, i2x2, r }
}

/// The fermion content for arm A at `(q, h)`: three families of the 16's states (`Q, u^c, d^c, L,
/// e^c, nu^c`, fermion charge `q-1`), two Higgsino doublets from the 10 (charge `h-1`; the triplets
/// are heavy and not counted), and, if `gaugino`, the gluino and wino (charge 1).
pub fn content(q: u32, h: u32, gaugino: bool) -> Vec<Entry> {
    let fq = q as i64 - 1;
    let fh = h as i64 - 1;
    let mut v = Vec::new();
    for _family in 0..3 {
        v.push(e(3, 2, 1, 1, fq)); // Q
        v.push(e(3, 1, 1, 0, fq)); // u^c
        v.push(e(3, 1, 1, 0, fq)); // d^c
        v.push(e(1, 2, 0, 1, fq)); // L
        v.push(e(1, 1, 0, 0, fq)); // e^c
        v.push(e(1, 1, 0, 0, fq)); // nu^c
    }
    v.push(e(1, 2, 0, 1, fh)); // Higgsino doublet
    v.push(e(1, 2, 0, 1, fh)); // Higgsino doublet
    if gaugino {
        v.push(e(8, 1, 6, 0, 1)); // gluino, SU(3) adjoint, doubled index 2*3
        v.push(e(1, 3, 0, 4, 1)); // wino, SU(2) adjoint, doubled index 2*2
    }
    v
}

/// `(A_3, A_2)`: the true (undoubled) anomaly coefficients, `sum T(r) * dim(other group) * charge`.
/// The sums are formed with DOUBLED indices (`2T` is an integer for every entry), then halved; the
/// halving is exact (asserted), so the returned values are the true `A_3`, `A_2`, and the
/// congruence `A_3 = A_2 mod eta` is tested on them directly. `_n` is unused: the congruence is
/// taken by the caller, and charges enter unreduced.
pub fn anomalies(_n: u32, q: u32, h: u32, gaugino: bool) -> (i64, i64) {
    let mut a3x2 = 0i64;
    let mut a2x2 = 0i64;
    for f in content(q, h, gaugino) {
        a3x2 += f.i3x2 * f.dim2 * f.r;
        a2x2 += f.i2x2 * f.dim3 * f.r;
    }
    assert!(a3x2 % 2 == 0 && a2x2 % 2 == 0, "anomaly coefficient not an integer");
    (a3x2 / 2, a2x2 / 2)
}

/// `eta = N` for odd `N`, `N/2` for even.
pub fn eta(n: u32) -> u32 {
    if n % 2 == 1 { n } else { n / 2 }
}

/// A5: `A_3 = A_2 mod eta`.
pub fn a5_holds(n: u32, q: u32, h: u32, gaugino: bool) -> bool {
    let (a3, a2) = anomalies(n, q, h, gaugino);
    (a3 - a2).rem_euclid(eta(n) as i64) == 0
}

/// Arm A by the congruences A1, A2, A3, A5 directly.
pub fn arm_a(n_max: u32, sw: Switches) -> Vec<ArmA> {
    let mut out = Vec::new();
    for n in 3..=n_max {
        let m = n as i64;
        for q in 0..n {
            for h in 0..n {
                let (qi, hi) = (q as i64, h as i64);
                let a1 = (2 * qi + hi - 2).rem_euclid(m) == 0;
                let a2 = (2 * qi + 2 * hi - 2).rem_euclid(m) == 0;
                let a3 = (2 * hi - 2).rem_euclid(m) != 0;
                if a1 && a2 && a3 && a5_holds(n, q, h, sw.gaugino_in_anomaly) {
                    out.push(ArmA { n, q, h });
                }
            }
        }
    }
    out
}

/// The charge of a field by name: `"16"` carries `q`, `"10"` carries `h`.
pub fn field_charge(name: &str, q: u32, h: u32) -> i64 {
    match name {
        "16" => q as i64,
        "10" => h as i64,
        other => panic!("unknown field {other}"),
    }
}

/// The charge of a term: the sum of its fields' charges (not reduced).
pub fn term_charge(term: &[&str], q: u32, h: u32) -> i64 {
    term.iter().map(|f| field_charge(f, q, h)).sum()
}

/// The term list of arm A: Yukawa, neutrino operator, Higgsino mass.
pub const YUKAWA: [&str; 3] = ["16", "16", "10"];
pub const WEINBERG: [&str; 4] = ["16", "16", "10", "10"];
pub const MU: [&str; 2] = ["10", "10"];

/// Arm A built a second way: each term's charge is summed from its field list, and a term is
/// allowed iff its charge is `2 mod N`.
pub fn arm_a_naive(n_max: u32, sw: Switches) -> Vec<ArmA> {
    let mut out = Vec::new();
    for n in 3..=n_max {
        let m = n as i64;
        for q in 0..n {
            for h in 0..n {
                let allowed = |t: &[&str]| (term_charge(t, q, h) - 2).rem_euclid(m) == 0;
                if allowed(&YUKAWA)
                    && allowed(&WEINBERG)
                    && !allowed(&MU)
                    && a5_holds(n, q, h, sw.gaugino_in_anomaly)
                {
                    out.push(ArmA { n, q, h });
                }
            }
        }
    }
    out
}

/// A texture of arm B: `(N, q, h, h', a)`.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash)]
pub struct Texture {
    pub n: u32,
    pub q: u32,
    pub h: u32,
    pub hp: u32,
    pub a: u32,
}

/// B1, B2, B5, B6 on the full group, mod `N`.
pub fn is_texture(n: u32, q: u32, h: u32, hp: u32, a: u32) -> bool {
    let m = n as i64;
    let (q, h, hp, a) = (q as i64, h as i64, hp as i64, a as i64);
    (2 * q + h - 2).rem_euclid(m) == 0
        && (h + a + hp - 2).rem_euclid(m) == 0
        && (2 * hp - 2).rem_euclid(m) == 0
        && (h + hp - 2).rem_euclid(m) != 0
}

/// Every texture with `N = 3..=n_max`. For each `(N, q, h')` meeting B5, B1 fixes `h` and B2 fixes
/// `a`; B6 then decides. This is exhaustive over `(q, h, h', a)` in `0..N` because `h` and `a` are
/// determined mod `N` by the other charges.
pub fn textures(n_max: u32) -> Vec<Texture> {
    let mut out = Vec::new();
    for n in 3..=n_max {
        let m = n as i64;
        for q in 0..n {
            for hp in 0..n {
                if (2 * hp as i64 - 2).rem_euclid(m) != 0 {
                    continue;
                }
                let h = (2 - 2 * q as i64).rem_euclid(m) as u32;
                let a = (2 - h as i64 - hp as i64).rem_euclid(m) as u32;
                if is_texture(n, q, h, hp, a) {
                    out.push(Texture { n, q, h, hp, a });
                }
            }
        }
    }
    out
}

fn gcd(a: u32, b: u32) -> u32 {
    if b == 0 { a } else { gcd(b, a % b) }
}

/// The order `g = gcd(N, a)` of the surviving subgroup `Z_g^R` (`gcd(N, 0) = N`).
pub fn residual(t: &Texture) -> u32 {
    gcd(t.n, t.a)
}

/// The surviving symmetry forbids `16 16 16 16` iff `4q != 2 mod g` (nothing for `g = 1`).
pub fn residual_forbids_proton(t: &Texture) -> bool {
    let g = residual(t);
    g > 1 && (4 * t.q as i64 - 2).rem_euclid(g as i64) != 0
}

/// The surviving symmetry forbids `10 10` iff `2h != 2 mod g` (nothing for `g = 1`).
pub fn residual_forbids_mu(t: &Texture) -> bool {
    let g = residual(t);
    g > 1 && (2 * t.h as i64 - 2).rem_euclid(g as i64) != 0
}

/// The full group (the wrong test, for P-residual) forbids `16 16 16 16` iff `4q != 2 mod N`.
pub fn full_group_forbids_proton(t: &Texture) -> bool {
    (4 * t.q as i64 - 2).rem_euclid(t.n as i64) != 0
}
