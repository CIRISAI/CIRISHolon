//! HELD-CHARGE-1: the instrument. Stake `conformance/omega/HELD_CHARGE1_STAKE.md` (frozen); the reading of each section is in
//! `conformance/omega/HELD_CHARGE1_CODE_NOTES.md`. Every tolerance used by the campaign is named at its use with the stake's section.
//!
//! What is here: the per-mode flavour carrier (`p_modes`, `p_sequential_modes`, `d_*`, `share_modes`, `comb_*`), the exact `Q(sqrt2)`
//! arithmetic of Part B, the `sigma` orbits, the place weights, the held list, the drive fit moved out of `examples/held_reads1.rs`, and
//! `Plant`, the deliberate faults of section 10 that live in library code. Gate and branch logic is in `examples/held_charge1.rs`.
//! No randomness, std only.

use crate::held_reads::*;
use std::f64::consts::PI;

// ------------------------------------------------------------------------------------------------------------------------------
// the plants of section 10
// ------------------------------------------------------------------------------------------------------------------------------

/// One deliberate fault of stake section 10, or `None`. The library honours the ones that live in library code; the example honours the
/// rest (drive, orbits, held list). The numbering is the stake's: (i) is 1.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Plant {
    None,
    /// (i) the read is placed one sub-step late
    ReadEarly,
    /// (ii) the per-mode share is normalised by the lattice `D(15)`
    NormLattice,
    /// (iii) Richardson with the two-point formula labelled three-point
    TwoPointRich,
    /// (iv) held list from `e_1`
    HeldFromE1,
    /// (v) held list from `beat_cut`
    HeldBeatCut,
    /// (vi) one held mode replaced by a non-held neighbour
    HeldNeighbour,
    /// (vii) the lattice-16 list built with `k = 2 pi m32/16`
    Lat16Scale,
    /// (viii) a comb of two reads at one place applies one read
    CombOneRead,
    /// (ix) comb widths not normalised
    CombUnnormalised,
    /// (x) drive on all three axes alike
    DriveAllAlike,
    /// (xi) one-sided response
    OneSided,
    /// (xii) the second run of the ratio uses eps = 0.05
    EpsMislabel,
    /// (xiii) the origin added to the held list
    OriginAdded,
    /// (xiv) sigma as a swap
    SigmaSwap,
    /// (xv) orbit members from two orbits
    OrbitMix,
    /// (xvi) diagonal view starts `f` on `chi_axis`
    StartOnChi,
    /// (xvii) the `delta` ramp reversed in `p_modes`
    RampReversed,
    /// (xviii) one sub-step turned about an axis tilted 0.3 rad
    TiltedSub,
    /// (xix) read width scaled with the place
    WidthByPlace,
    /// (xx) `a_i` the signed cosine, the sign flipped at one place of one pattern
    SignedCos,
    /// (xxi) every tooth of a comb read at the pattern's first place (a place-dependent ratio then looks total-only)
    N1Collapse,
}

pub const PLANTS: [Plant; 21] = [
    Plant::ReadEarly,
    Plant::NormLattice,
    Plant::TwoPointRich,
    Plant::HeldFromE1,
    Plant::HeldBeatCut,
    Plant::HeldNeighbour,
    Plant::Lat16Scale,
    Plant::CombOneRead,
    Plant::CombUnnormalised,
    Plant::DriveAllAlike,
    Plant::OneSided,
    Plant::EpsMislabel,
    Plant::OriginAdded,
    Plant::SigmaSwap,
    Plant::OrbitMix,
    Plant::StartOnChi,
    Plant::RampReversed,
    Plant::TiltedSub,
    Plant::WidthByPlace,
    Plant::SignedCos,
    Plant::N1Collapse,
];

pub const PLANT_ROMAN: [&str; 21] = ["i", "ii", "iii", "iv", "v", "vi", "vii", "viii", "ix", "x", "xi", "xii", "xiii", "xiv", "xv", "xvi", "xvii", "xviii", "xix", "xx", "xxi"];

/// The sub-step and tilt of plant (xviii).
pub const TILT: (usize, f64) = (7, 0.3);

// ------------------------------------------------------------------------------------------------------------------------------
// exact arithmetic in Q(sqrt2)
// ------------------------------------------------------------------------------------------------------------------------------

fn gcd(a: i128, b: i128) -> i128 {
    let (mut a, mut b) = (a.abs(), b.abs());
    while b != 0 {
        let t = a % b;
        a = b;
        b = t;
    }
    a
}

/// `(a + b sqrt2)/d`, `d > 0`, `gcd(a, b, d) = 1`: the normal form is unique, so `==` is exact equality.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub struct Qs2 {
    pub a: i128,
    pub b: i128,
    pub d: i128,
}

impl Qs2 {
    pub fn new(a: i128, b: i128, d: i128) -> Qs2 {
        assert!(d != 0, "Qs2 with a zero denominator");
        let (mut a, mut b, mut d) = (a, b, d);
        if d < 0 {
            a = -a;
            b = -b;
            d = -d;
        }
        let g = gcd(gcd(a, b), d);
        if g > 1 {
            a /= g;
            b /= g;
            d /= g;
        }
        Qs2 { a, b, d }
    }
    pub fn int(n: i128) -> Qs2 {
        Qs2::new(n, 0, 1)
    }
    pub const ZERO: Qs2 = Qs2 { a: 0, b: 0, d: 1 };
    pub fn add(self, o: Qs2) -> Qs2 {
        Qs2::new(self.a * o.d + o.a * self.d, self.b * o.d + o.b * self.d, self.d * o.d)
    }
    pub fn neg(self) -> Qs2 {
        Qs2::new(-self.a, -self.b, self.d)
    }
    pub fn sub(self, o: Qs2) -> Qs2 {
        self.add(o.neg())
    }
    pub fn mul(self, o: Qs2) -> Qs2 {
        Qs2::new(self.a * o.a + 2 * self.b * o.b, self.a * o.b + self.b * o.a, self.d * o.d)
    }
    pub fn is_zero(self) -> bool {
        self.a == 0 && self.b == 0
    }
    /// `1/self`: `(c + e sqrt2)/d -> d (c - e sqrt2)/(c^2 - 2 e^2)`. Panics on zero.
    pub fn inv(self) -> Qs2 {
        assert!(!self.is_zero(), "Qs2 inverse of zero");
        let n = self.a * self.a - 2 * self.b * self.b;
        Qs2::new(self.d * self.a, -self.d * self.b, n)
    }
    pub fn div(self, o: Qs2) -> Qs2 {
        self.mul(o.inv())
    }
    /// The sign of the number: -1, 0, +1.
    pub fn sign(self) -> i32 {
        let (a, b) = (self.a, self.b);
        if a == 0 && b == 0 {
            0
        } else if a >= 0 && b >= 0 {
            1
        } else if a <= 0 && b <= 0 {
            -1
        } else if a > 0 {
            // a > 0 > b : a + b sqrt2 > 0 iff a^2 > 2 b^2
            if a * a > 2 * b * b {
                1
            } else {
                -1
            }
        } else {
            // a < 0 < b
            if 2 * b * b > a * a {
                1
            } else {
                -1
            }
        }
    }
    pub fn cmp(self, o: Qs2) -> std::cmp::Ordering {
        0.cmp(&self.sub(o).sign()).reverse()
    }
    pub fn to_f64(self) -> f64 {
        let (a, b, d) = (self.a as f64, self.b as f64, self.d as f64);
        let s2 = std::f64::consts::SQRT_2;
        if (self.a >= 0) == (self.b >= 0) || self.a == 0 || self.b == 0 {
            (a + b * s2) / d
        } else {
            // opposite signs: (a + b s2) = (a^2 - 2 b^2)/(a - b s2), no cancellation
            let num = (self.a * self.a - 2 * self.b * self.b) as f64;
            num / (a - b * s2) / d
        }
    }
    /// Exactly `n/3` for an integer `n`.
    pub fn is_multiple_of_third(self) -> bool {
        self.b == 0 && (3 * self.a) % self.d == 0
    }
    /// Plain text: `3/2`, `(2-1r2)/2`.
    pub fn show(self) -> String {
        if self.b == 0 {
            if self.d == 1 {
                format!("{}", self.a)
            } else {
                format!("{}/{}", self.a, self.d)
            }
        } else if self.a == 0 {
            format!("({}r2)/{}", self.b, self.d)
        } else {
            format!("({}{:+}r2)/{}", self.a, self.b, self.d)
        }
    }
}

/// `cos(pi j/4)` for `j = 0..7`, exactly.
fn cos_eighth(j: usize) -> Qs2 {
    match j % 8 {
        0 => Qs2::int(1),
        1 => Qs2::new(0, 1, 2),
        2 | 6 => Qs2::ZERO,
        3 => Qs2::new(0, -1, 2),
        4 => Qs2::int(-1),
        5 => Qs2::new(0, -1, 2),
        _ => Qs2::new(0, 1, 2),
    }
}

/// `g_s(k) = 1 - cos(c k_a)` of sub-step `s` at the mode with 32-lattice indices `m32`, exactly; `None` when some `m32` is not a multiple of 4
/// (the mode is then not on the multiples of `2 pi/8` and the f64 path of stake section 4 would be needed, which is not implemented).
pub fn g_exact(m32: [usize; 3], s: usize) -> Option<Qs2> {
    let (a, c) = SUBS[s];
    if m32[a] % 4 != 0 {
        return None;
    }
    let j = m32[a] / 4;
    let jj = (c as usize * j) % 8;
    Some(Qs2::int(1).sub(cos_eighth(jj)))
}

/// `cum_k(p)`, the sum of the first `p` exact `g_s`.
pub fn cum_exact(m32: [usize; 3], p: usize) -> Option<Qs2> {
    let mut acc = Qs2::ZERO;
    for s in 0..p.min(15) {
        acc = acc.add(g_exact(m32, s)?);
    }
    Some(acc)
}

/// `x_k(p) = cum_k(p)/Phi_k` exactly, and `Phi_k`; `None` if not on the grid or `Phi = 0`.
pub fn x_exact(m32: [usize; 3], p: usize) -> Option<Qs2> {
    let phi = cum_exact(m32, 15)?;
    if phi.is_zero() {
        return None;
    }
    Some(cum_exact(m32, p)?.div(phi))
}

// ------------------------------------------------------------------------------------------------------------------------------
// sigma, orbits, the held list
// ------------------------------------------------------------------------------------------------------------------------------

/// `sigma(k1, k2, k3) = (k3, k1, k2)`.
pub fn sigma_cyc<T: Copy>(a: [T; 3]) -> [T; 3] {
    [a[2], a[0], a[1]]
}

/// Plant (xiv): `sigma` as a swap.
pub fn sigma_swap<T: Copy>(a: [T; 3]) -> [T; 3] {
    [a[1], a[0], a[2]]
}

/// `g_s(sigma k) = g_{s-5}(k)` for all `s` (indices mod 15); the largest difference (the cosines are of the same float products, so it is 0).
pub fn g_sigma_check(k: [f64; 3]) -> f64 {
    let (g, gs) = (gvec(k), gvec(sigma_cyc(k)));
    (0..15).map(|s| (gs[s] - g[(s + 10) % 15]).abs()).fold(0.0, f64::max)
}

#[derive(Clone, Debug)]
pub struct HeldMode {
    pub m32: [usize; 3],
    pub k: [f64; 3],
    pub places: Vec<usize>,
}

/// The held list of the lattice `l` (a divisor of 32): the modes whose Bloch axis is parallel to the diagonal read at one or more of the
/// places `0..=14` (`FREE_BAR`), ascending in lattice index. The plants of the list live here.
pub fn held_list(l: usize, plant: Plant, threads: usize) -> Vec<HeldMode> {
    let diag = read_axes()[3].1;
    let n = if plant == Plant::HeldFromE1 { read_axes()[0].1 } else { diag };
    let nm = l * l * l;
    let scale = 32 / l;
    let mut out: Vec<HeldMode> = Vec::new();
    if plant == Plant::HeldBeatCut {
        let idxs: Vec<usize> = (0..nm).collect();
        let rows = par_map(&idxs, threads, |&idx| {
            let k = mode_k(idx, l);
            let mut pl = Vec::new();
            for p in 0..15usize {
                if let Some(s) = sin_theta(beat_cut(k, p), n) {
                    if s < FREE_BAR {
                        pl.push(p);
                    }
                }
            }
            pl
        });
        for (idx, pl) in rows.into_iter().enumerate() {
            if !pl.is_empty() {
                let m = mode_m(idx, l);
                out.push(HeldMode { m32: m.map(|x| x * scale), k: mode_k(idx, l), places: pl });
            }
        }
    } else {
        let places: Vec<f64> = (0..15).map(|p| p as f64).collect();
        let t = survey_free(l, &[n], &places, threads);
        let mut sets: std::collections::BTreeMap<u32, Vec<usize>> = std::collections::BTreeMap::new();
        for (p, v) in t.free[0].iter().enumerate() {
            for &m in v {
                sets.entry(m).or_default().push(p);
            }
        }
        for (idx, pl) in sets {
            let m = mode_m(idx as usize, l);
            let k = if plant == Plant::Lat16Scale && l == 16 { m.map(|x| 2.0 * PI * (x * scale) as f64 / 16.0) } else { mode_k(idx as usize, l) };
            out.push(HeldMode { m32: m.map(|x| x * scale), k, places: pl });
        }
    }
    if plant == Plant::HeldNeighbour && !out.is_empty() {
        let h = out.remove(0);
        let mut nb = h.clone();
        nb.m32[0] = (nb.m32[0] + 4) % 32;
        nb.k[0] = 2.0 * PI * nb.m32[0] as f64 / 32.0;
        nb.places = Vec::new();
        out.insert(0, nb);
    }
    if plant == Plant::OriginAdded {
        out.insert(0, HeldMode { m32: [0, 0, 0], k: [0.0; 3], places: (0..15).collect() });
    }
    out
}

/// One `sigma` orbit among the held modes: indices into the list in the order `k, sigma k, sigma^2 k` (a size-1 orbit is a fixed mode).
#[derive(Clone, Debug)]
pub struct Orbit {
    pub members: Vec<usize>,
    /// `sigma` took a member out of the held set (the orbit is open and its members are not an orbit).
    pub open: bool,
}

pub fn orbits(list: &[HeldMode], sig: fn([usize; 3]) -> [usize; 3]) -> Vec<Orbit> {
    let find = |m: [usize; 3]| list.iter().position(|h| h.m32 == m);
    let mut seen = vec![false; list.len()];
    let mut out = Vec::new();
    for i in 0..list.len() {
        if seen[i] {
            continue;
        }
        let mut members = vec![i];
        seen[i] = true;
        let mut open = false;
        let mut cur = list[i].m32;
        loop {
            cur = sig(cur);
            match find(cur) {
                None => {
                    open = true;
                    break;
                }
                Some(j) if j == i => break,
                Some(j) => {
                    if seen[j] || members.len() >= 3 {
                        // a cycle that does not close on its start within three steps
                        open = true;
                        break;
                    }
                    seen[j] = true;
                    members.push(j);
                }
            }
        }
        out.push(Orbit { members, open });
    }
    out
}

/// `a_i = sqrt(1 - sin_theta_i^2)` at each place of the pattern (read along the diagonal), and `w_i = a_i/sum a_j` (stake section 2).
pub fn place_weights(k: [f64; 3], places: &[usize]) -> Vec<(f64, f64)> {
    let n = read_axes()[3].1;
    let a: Vec<f64> = places
        .iter()
        .map(|&p| {
            let s = sin_theta(beat_from(k, p as f64), n).unwrap_or(1.0);
            (1.0 - s * s).max(0.0).sqrt()
        })
        .collect();
    let tot: f64 = a.iter().sum();
    a.iter().map(|&x| (x, x / tot)).collect()
}

/// Plant (xx): the signed cosine `v . n/|v|` of the beat's Bloch axis at `place`.
pub fn place_a_signed(k: [f64; 3], place: usize) -> f64 {
    let n = read_axes()[3].1;
    let q = beat_from(k, place as f64);
    let v = [q[1], q[2], q[3]];
    dot3(v, n) / dot3(v, v).sqrt()
}

/// `u_i = (cum(p_{i+1}) - cum(p_i))/Phi` cyclic over the sorted places; reported, used in no branch.
pub fn place_u(k: [f64; 3], places: &[usize]) -> Vec<f64> {
    let g = gvec(k);
    let phi: f64 = g.iter().sum();
    let r = places.len();
    (0..r)
        .map(|i| {
            let c0 = cum(&g, places[i] as f64);
            let c1 = if i + 1 < r { cum(&g, places[i + 1] as f64) } else { cum(&g, places[0] as f64) + phi };
            (c1 - c0) / phi
        })
        .collect()
}

// ------------------------------------------------------------------------------------------------------------------------------
// the per-mode flavour carrier
// ------------------------------------------------------------------------------------------------------------------------------

/// The 4,096 half-offset momenta, in `p_places`'s index order and with its exact expression for `k`.
pub fn half_modes() -> Vec<[f64; 3]> {
    (0..4096).map(|idx| mode_m(idx, 16).map(|x| 2.0 * PI * (x as f64 + 0.5) / 16.0)).collect()
}

fn p_one_mode(k: [f64; 3], places: &[f64], sched: &[(f64, f64, f64)], d: Drive, n: [f64; 3], plant: Plant) -> Vec<f64> {
    let g = gvec(k);
    let start = if plant == Plant::StartOnChi { chi_axis() } else { n };
    let mut f = vec![start; places.len()];
    let nt = sched.len();
    for (t, &(delta0, h, boost)) in sched.iter().enumerate() {
        let delta = if plant == Plant::RampReversed { sched[nt - 1 - t].0 } else { delta0 };
        let mut pre = [0.0f64; 16];
        let mut th = [0.0f64; 15];
        for s in 0..15 {
            th[s] = delta * g[s] * if d.axes[SUBS[s].0] { boost } else { 1.0 };
            pre[s + 1] = pre[s] + th[s];
        }
        for (pi, pl0) in places.iter().enumerate() {
            let pl = if plant == Plant::ReadEarly { (*pl0 + 1.0).min(15.0) } else { *pl0 };
            let e = if plant == Plant::WidthByPlace { (-h * (1.0 + 0.1 * *pl0 / 15.0)).exp() } else { (-h).exp() };
            let before = if pl >= 15.0 {
                pre[15]
            } else {
                let i = pl.floor() as usize;
                pre[i] + (pl - i as f64) * th[i]
            };
            let after = pre[15] - before;
            let (s1, c1) = before.sin_cos();
            rotate_z(&mut f[pi], c1, s1);
            read_vec(&mut f[pi], &n, e);
            let (s2, c2) = after.sin_cos();
            rotate_z(&mut f[pi], c2, s2);
        }
    }
    (0..places.len()).map(|pi| f[pi][0] * n[0] + f[pi][1] * n[1] + f[pi][2] * n[2]).collect()
}

/// Rotation of `f` by `th` about the unit axis `u`.
fn rotate_about(f: &mut [f64; 3], u: [f64; 3], th: f64) {
    let (c, s) = (th.cos(), th.sin());
    let cr = [u[1] * f[2] - u[2] * f[1], u[2] * f[0] - u[0] * f[2], u[0] * f[1] - u[1] * f[0]];
    let ud = dot3(u, *f);
    for q in 0..3 {
        f[q] = f[q] * c + cr[q] * s + u[q] * ud * (1.0 - c);
    }
}

/// The step-by-step loop of `p_sequential` for one momentum at integer place `j`, with an optional tilt `(sub-step, rad)` (plant xviii).
fn p_seq_one(k: [f64; 3], j: usize, sched: &[(f64, f64, f64)], d: Drive, n: [f64; 3], tilt: Option<(usize, f64)>) -> f64 {
    let g = gvec(k);
    let mut f = n;
    for &(delta, h, boost) in sched {
        for i in 0..=15 {
            if i == j {
                read_vec(&mut f, &n, (-h).exp());
            }
            if i < 15 {
                let th = delta * g[i] * if d.axes[SUBS[i].0] { boost } else { 1.0 };
                match tilt {
                    Some((ti, tl)) if ti == i => rotate_about(&mut f, [tl.sin(), 0.0, tl.cos()], th),
                    _ => {
                        let (c, s) = (th.cos(), th.sin());
                        rotate_z(&mut f, c, s);
                    }
                }
            }
        }
    }
    f[0] * n[0] + f[1] * n[1] + f[2] * n[2]
}

/// `P_k(p)` per mode and place: `p_places` with the sum over modes removed, the momenta given, the read axis a parameter. `[mode][place]`.
pub fn p_modes(ks: &[[f64; 3]], places: &[f64], t_n: usize, d: Drive, n: [f64; 3], threads: usize) -> Vec<Vec<f64>> {
    p_modes_plant(ks, places, t_n, d, n, threads, Plant::None)
}

pub fn p_modes_plant(ks: &[[f64; 3]], places: &[f64], t_n: usize, d: Drive, n: [f64; 3], threads: usize, plant: Plant) -> Vec<Vec<f64>> {
    let sched = dial_sched(t_n, d);
    if plant == Plant::TiltedSub {
        // the turns no longer commute: the step-by-step loop, integer places only
        return par_map(ks, threads, |k| places.iter().map(|&p| p_seq_one(*k, p.round() as usize, &sched, d, n, Some(TILT))).collect());
    }
    par_map(ks, threads, |k| p_one_mode(*k, places, &sched, d, n, plant))
}

/// READ-1 (stake section 12): `p_modes` with the read's strength `s(t, mode, place)` multiplying `h_t` (`t` the beat index, `mode` the index in `ks`,
/// `place` the read's place). With `s = 1` the result is `p_modes`, bit for bit (G-R4a): `exp(-h * 1.0)` is `exp(-h)`.
pub fn p_modes_strength(ks: &[[f64; 3]], places: &[f64], t_n: usize, d: Drive, n: [f64; 3], threads: usize, s: &(dyn Fn(usize, usize, f64) -> f64 + Sync)) -> Vec<Vec<f64>> {
    p_modes_read(ks, places, t_n, d, n, threads, s, None, 0)
}

/// The strength [`p_modes_read`] applies to the read of beat `t`, mode `mi`, at `place` (READ-1 quirks 9 and 19 live here, so that the place-law
/// routine of G-PLACE measures what the carrier would use).
pub fn strength_seen(s: &(dyn Fn(usize, usize, f64) -> f64 + Sync), t: usize, mi: usize, place: f64, quirk: u16) -> f64 {
    let parg = if quirk == 19 { 0.0 } else { place };
    let mut sv = s(t, mi, parg);
    if quirk == 9 {
        sv *= 1.0000001;
    }
    sv
}

/// [`p_modes_strength`] with an optional rotation `rho(t, mode, place)` (radians, about the read axis `n`) added to each read, and `quirk`: the
/// READ-1 plants that live in this function (8: the read's `e` is the Cayley form `(1 - h/2)/(1 + h/2)`; 9: `s` multiplied by `1.0000001`;
/// 19: the place argument of `s` and `rho` is always 0). `rho = None` skips the rotation entirely, so the default path is `p_modes`' own.
pub fn p_modes_read(
    ks: &[[f64; 3]],
    places: &[f64],
    t_n: usize,
    d: Drive,
    n: [f64; 3],
    threads: usize,
    s: &(dyn Fn(usize, usize, f64) -> f64 + Sync),
    rho: Option<&(dyn Fn(usize, usize, f64) -> f64 + Sync)>,
    quirk: u16,
) -> Vec<Vec<f64>> {
    let sched = dial_sched(t_n, d);
    let idx: Vec<usize> = (0..ks.len()).collect();
    par_map(&idx, threads, |&mi| {
        let k = ks[mi];
        let g = gvec(k);
        let mut f = vec![n; places.len()];
        for (t, &(delta, h, boost)) in sched.iter().enumerate() {
            let mut pre = [0.0f64; 16];
            let mut th = [0.0f64; 15];
            for sb in 0..15 {
                th[sb] = delta * g[sb] * if d.axes[SUBS[sb].0] { boost } else { 1.0 };
                pre[sb + 1] = pre[sb] + th[sb];
            }
            for (pi, pl0) in places.iter().enumerate() {
                let parg = if quirk == 19 { 0.0 } else { *pl0 };
                let sv = strength_seen(s, t, mi, *pl0, quirk);
                let e = if quirk == 8 { (1.0 - 0.5 * (h * sv)) / (1.0 + 0.5 * (h * sv)) } else { (-(h * sv)).exp() };
                let pl = *pl0;
                let before = if pl >= 15.0 {
                    pre[15]
                } else {
                    let i = pl.floor() as usize;
                    pre[i] + (pl - i as f64) * th[i]
                };
                let after = pre[15] - before;
                let (s1, c1) = before.sin_cos();
                rotate_z(&mut f[pi], c1, s1);
                read_vec(&mut f[pi], &n, e);
                if let Some(r) = rho {
                    let rv = r(t, mi, parg);
                    if rv != 0.0 {
                        rotate_about(&mut f[pi], n, rv);
                    }
                }
                let (s2, c2) = after.sin_cos();
                rotate_z(&mut f[pi], c2, s2);
            }
        }
        (0..places.len()).map(|pi| f[pi][0] * n[0] + f[pi][1] * n[1] + f[pi][2] * n[2]).collect::<Vec<f64>>()
    })
}

/// `p_modes` with the read's width scaled: `dial_sched`'s width `2.0 / tf * (1.5 - x)` becomes `s * (2.0 / tf * (1.5 - x))`, left operand
/// `s`; every other bit is `p_modes`'s. At `s = 1.0` the product is exact, so the result is `p_modes`'s bit for bit. The referee of WC's
/// width scale (SPEC_WC amendment 1, section 5; the kernel's `ht <- s * ht`).
pub fn p_modes_scaled(ks: &[[f64; 3]], places: &[f64], t_n: usize, d: Drive, n: [f64; 3], s: f64, threads: usize) -> Vec<Vec<f64>> {
    let sched: Vec<(f64, f64, f64)> = dial_sched(t_n, d).into_iter().map(|(delta, h, boost)| (delta, s * h, boost)).collect();
    par_map(ks, threads, |k| p_one_mode(*k, places, &sched, d, n, Plant::None))
}

/// `P_k` at integer `j` by the step-by-step loop (stake: for a list of momenta; the reference of G-REF).
pub fn p_sequential_modes(ks: &[[f64; 3]], j: usize, t_n: usize, d: Drive, n: [f64; 3], threads: usize) -> Vec<f64> {
    let sched = dial_sched(t_n, d);
    par_map(ks, threads, |k| p_seq_one(*k, j, &sched, d, n, None))
}

/// The mean over the modes in `p_places`'s summation order (chunks of `threads*4`, each summed in index order, then the chunks in order,
/// then `/ n`). With `threads` equal to `p_places`'s the result is bit for bit its.
pub fn lattice_mean(per_mode: &[Vec<f64>], threads: usize) -> Vec<f64> {
    let nm = per_mode.len();
    let np = per_mode[0].len();
    let parts = chunks(nm, threads * 4);
    let mut out = vec![0.0; np];
    for &(lo, hi) in &parts {
        let mut acc = vec![0.0f64; np];
        for idx in lo..hi {
            for pi in 0..np {
                acc[pi] += per_mode[idx][pi];
            }
        }
        for i in 0..np {
            out[i] += acc[i];
        }
    }
    out.iter().map(|x| x / nm as f64).collect()
}

/// Richardson as `richardson`, except plant (iii): three values are combined by the two-point formula on the first two.
pub fn rich(v: &[f64], plant: Plant) -> f64 {
    if plant == Plant::TwoPointRich && v.len() == 3 {
        richardson(&v[..2])
    } else {
        richardson(v)
    }
}

/// `T (P_k(p) - P_k(0))` at one `T`; `[mode][place index]`, the place list as given followed by place 15.
pub fn d_one_t(ks: &[[f64; 3]], places: &[f64], t_n: usize, d: Drive, n: [f64; 3], threads: usize, plant: Plant) -> Vec<Vec<f64>> {
    let mut all = vec![0.0];
    all.extend_from_slice(places);
    all.push(15.0);
    let p = p_modes_plant(ks, &all, t_n, d, n, threads, plant);
    p.iter().map(|row| (1..all.len()).map(|i| t_n as f64 * (row[i] - row[0])).collect()).collect()
}

/// `d_modes`: `D_k(p)` at one `T` (the table row of `dtable_modes`).
pub fn d_modes(ks: &[[f64; 3]], places: &[f64], t_n: usize, d: Drive, n: [f64; 3], threads: usize) -> Vec<Vec<f64>> {
    d_one_t(ks, places, t_n, d, n, threads, Plant::None)
}

/// Two three-point ladders (stake section 7). Reported value: ladder 2.
#[derive(Clone, Debug)]
pub struct Ladder {
    pub t1: Vec<usize>,
    pub t2: Vec<usize>,
}

impl Ladder {
    /// Level 0: `512, 1024, 2048` and `1024, 2048, 4096`; level 1 and 2 move up by factors of 4 (the resolution rule, section 7).
    pub fn level(l: usize) -> Ladder {
        match l {
            0 => Ladder { t1: vec![512, 1024, 2048], t2: vec![1024, 2048, 4096] },
            1 => Ladder { t1: vec![2048, 4096, 8192], t2: vec![4096, 8192, 16384] },
            _ => Ladder { t1: vec![8192, 16384, 32768], t2: vec![16384, 32768, 65536] },
        }
    }
    pub fn staked() -> Ladder {
        Ladder::level(0)
    }
    fn all_t(&self) -> Vec<usize> {
        let mut v: Vec<usize> = self.t1.iter().chain(self.t2.iter()).cloned().collect();
        v.sort();
        v.dedup();
        v
    }
}

/// `dtable_modes`: `D_k` at each `T` of `ts`: `[t][mode][place]`, the last place is 15.
pub fn dtable_modes(ks: &[[f64; 3]], places: &[f64], ts: &[usize], d: Drive, n: [f64; 3], threads: usize, plant: Plant) -> Vec<Vec<Vec<f64>>> {
    ts.iter().map(|&t| d_one_t(ks, places, t, d, n, threads, plant)).collect()
}

/// `D_k(p)`, `F_k(p)` per mode and place by Richardson on the two ladders; `rem` the two ladders' disagreement of `F`.
#[derive(Clone, Debug)]
pub struct Shares {
    pub places: Vec<f64>,
    pub d15: Vec<f64>,
    pub d15_1: Vec<f64>,
    pub d: Vec<Vec<f64>>,
    pub f: Vec<Vec<f64>>,
    pub f1: Vec<Vec<f64>>,
    pub rem: Vec<Vec<f64>>,
}

impl Shares {
    /// Stake section 7: `rem(D_k(15)) < |D_k(15)|/100`.
    pub fn shareable(&self, m: usize) -> bool {
        (self.d15[m] - self.d15_1[m]).abs() < self.d15[m].abs() / 100.0
    }
}

/// `share_modes`: `F_k(p) = D_k(p)/D_k(15)` per mode on a ladder (stake section 7). Plant (ii) normalises by the lattice (mean over the
/// given modes) `D(15)` instead of the mode's own.
pub fn share_modes(ks: &[[f64; 3]], places: &[f64], ladder: &Ladder, d: Drive, n: [f64; 3], threads: usize, plant: Plant) -> Shares {
    let ts = ladder.all_t();
    let tabs = dtable_modes(ks, places, &ts, d, n, threads, plant);
    let at = |t: usize| ts.iter().position(|x| *x == t).unwrap();
    let np = places.len();
    let nmod = ks.len();
    let comb = |tl: &[usize], m: usize, pi: usize| -> f64 {
        let v: Vec<f64> = tl.iter().map(|&t| tabs[at(t)][m][pi]).collect();
        rich(&v, plant)
    };
    let mut s = Shares { places: places.to_vec(), d15: vec![0.0; nmod], d15_1: vec![0.0; nmod], d: vec![vec![0.0; np]; nmod], f: vec![vec![0.0; np]; nmod], f1: vec![vec![0.0; np]; nmod], rem: vec![vec![0.0; np]; nmod] };
    for m in 0..nmod {
        s.d15[m] = comb(&ladder.t2, m, np);
        s.d15_1[m] = comb(&ladder.t1, m, np);
    }
    let (lat2, lat1) = (s.d15.iter().sum::<f64>() / nmod as f64, s.d15_1.iter().sum::<f64>() / nmod as f64);
    for m in 0..nmod {
        let (n2, n1) = if plant == Plant::NormLattice { (lat2, lat1) } else { (s.d15[m], s.d15_1[m]) };
        for pi in 0..np {
            s.d[m][pi] = comb(&ladder.t2, m, pi);
            s.f[m][pi] = s.d[m][pi] / n2;
            s.f1[m][pi] = comb(&ladder.t1, m, pi) / n1;
            s.rem[m][pi] = (s.f[m][pi] - s.f1[m][pi]).abs();
        }
    }
    s
}

/// `F` at the lattice level through the per-mode `P`: `F(p) = sum_k D_k(p) / sum_k D_k(15)` (the weights `w_k = D_k(15)/sum D(15)` applied to
/// `F_k`, written so that a mode with `D_k(15) = 0` does not give 0/0), the mean in `p_places`'s order, Richardson on `ts`.
pub fn lattice_f(ks: &[[f64; 3]], places: &[f64], ts: &[usize], d: Drive, n: [f64; 3], threads: usize, plant: Plant) -> Vec<f64> {
    let mut all = vec![0.0];
    all.extend_from_slice(places);
    all.push(15.0);
    let mut dl: Vec<Vec<f64>> = Vec::new();
    for &t in ts {
        let pm = p_modes_plant(ks, &all, t, d, n, threads, plant);
        let mean = lattice_mean(&pm, threads);
        dl.push((1..all.len()).map(|i| t as f64 * (mean[i] - mean[0])).collect());
    }
    let last = places.len();
    let d15 = rich(&dl.iter().map(|r| r[last]).collect::<Vec<_>>(), plant);
    (0..places.len()).map(|pi| rich(&dl.iter().map(|r| r[pi]).collect::<Vec<_>>(), plant) / d15).collect()
}

// ------------------------------------------------------------------------------------------------------------------------------
// combs: reads of given widths at given places
// ------------------------------------------------------------------------------------------------------------------------------

fn p_comb_one(k: [f64; 3], combs: &[Vec<(f64, f64)>], sched: &[(f64, f64, f64)], d: Drive, n: [f64; 3], plant: Plant) -> Vec<f64> {
    let g = gvec(k);
    let mut sorted: Vec<Vec<(f64, f64)>> = combs.to_vec();
    for c in sorted.iter_mut() {
        c.sort_by(|a, b| a.0.partial_cmp(&b.0).unwrap());
    }
    let mut f = vec![n; combs.len()];
    for &(delta, h, boost) in sched {
        let mut pre = [0.0f64; 16];
        let mut th = [0.0f64; 15];
        for s in 0..15 {
            th[s] = delta * g[s] * if d.axes[SUBS[s].0] { boost } else { 1.0 };
            pre[s + 1] = pre[s] + th[s];
        }
        for (ci, comb) in sorted.iter().enumerate() {
            let mut cur = 0.0f64;
            let mut last = f64::NAN;
            for &(pl, w) in comb {
                if plant == Plant::CombOneRead && pl == last {
                    continue;
                }
                last = pl;
                let before = if pl >= 15.0 {
                    pre[15]
                } else {
                    let i = pl.floor() as usize;
                    pre[i] + (pl - i as f64) * th[i]
                };
                let (s1, c1) = (before - cur).sin_cos();
                rotate_z(&mut f[ci], c1, s1);
                cur = before;
                let wf = if plant == Plant::CombUnnormalised { 1.0 } else { w };
                read_vec(&mut f[ci], &n, (-(wf * h)).exp());
            }
            let (s2, c2) = (pre[15] - cur).sin_cos();
            rotate_z(&mut f[ci], c2, s2);
        }
    }
    (0..combs.len()).map(|ci| f[ci][0] * n[0] + f[ci][1] * n[1] + f[ci][2] * n[2]).collect()
}

/// `p_comb_modes`: for every mode, `P` after reads at `(place, width factor)`, applied in place order, the turn split at each place;
/// `[mode][comb]`. One read of factor 1 at a place is `p_modes`'s read.
pub fn p_comb_modes(ks: &[[f64; 3]], combs: &[Vec<(f64, f64)>], t_n: usize, d: Drive, n: [f64; 3], threads: usize, plant: Plant) -> Vec<Vec<f64>> {
    let sched = dial_sched(t_n, d);
    par_map(ks, threads, |k| p_comb_one(*k, combs, &sched, d, n, plant))
}

/// One comb per mode (`pats[m]` for `ks[m]`).
pub fn p_comb_each(ks: &[[f64; 3]], pats: &[Vec<(f64, f64)>], t_n: usize, d: Drive, n: [f64; 3], threads: usize, plant: Plant) -> Vec<f64> {
    let sched = dial_sched(t_n, d);
    let idx: Vec<usize> = (0..ks.len()).collect();
    par_map(&idx, threads, |&m| {
        let mut c = pats[m].clone();
        if plant == Plant::N1Collapse {
            let p0 = c[0].0;
            for t in c.iter_mut() {
                t.0 = p0;
            }
        }
        p_comb_one(ks[m], &[c], &sched, d, n, plant)[0]
    })
}

/// `d_comb_modes` through Richardson: `C_k(S) = D_comb(S)/D_k(15)`, `D_comb = T (P(S) - P(S at place 0))`, the same widths; `d15` is the
/// single-width normaliser of the same ladder (`share_modes`). Returns `(ladder 2, ladder 1)`.
pub fn comb_shares(ks: &[[f64; 3]], pats: &[Vec<(f64, f64)>], ladder: &Ladder, d: Drive, n: [f64; 3], threads: usize, plant: Plant, sh: &Shares) -> (Vec<f64>, Vec<f64>) {
    let zero: Vec<Vec<(f64, f64)>> = pats.iter().map(|c| c.iter().map(|&(_, w)| (0.0, w)).collect()).collect();
    let ts = ladder.all_t();
    let dt: Vec<Vec<f64>> = ts
        .iter()
        .map(|&t| {
            let a = p_comb_each(ks, pats, t, d, n, threads, plant);
            let b = p_comb_each(ks, &zero, t, d, n, threads, plant);
            (0..ks.len()).map(|m| t as f64 * (a[m] - b[m])).collect()
        })
        .collect();
    let at = |t: usize| ts.iter().position(|x| *x == t).unwrap();
    let c2 = (0..ks.len()).map(|m| rich(&ladder.t2.iter().map(|&t| dt[at(t)][m]).collect::<Vec<_>>(), plant) / sh.d15[m]).collect();
    let c1 = (0..ks.len()).map(|m| rich(&ladder.t1.iter().map(|&t| dt[at(t)][m]).collect::<Vec<_>>(), plant) / sh.d15_1[m]).collect();
    (c2, c1)
}

// ------------------------------------------------------------------------------------------------------------------------------
// the drive fit, moved from examples/held_reads1.rs
// ------------------------------------------------------------------------------------------------------------------------------

/// The swinging drive's fit `z(p)` at the listed places: `((v0 - v2)/2, (v1 - v3)/2)` of `F(phi_i) - F(undriven)` by `E_b` (T = 512, 1024).
pub fn zfit_places(places: &[f64], eps: f64, axes: [bool; 3], base: &[f64], threads: usize) -> Vec<(f64, f64)> {
    zfit_places_ts(places, eps, axes, base, &[512, 1024], threads)
}

/// `zfit_places` on any `T` ladder (the base must be the undriven `F` on the same ladder).
pub fn zfit_places_ts(places: &[f64], eps: f64, axes: [bool; 3], base: &[f64], ts: &[usize], threads: usize) -> Vec<(f64, f64)> {
    let idx: Vec<usize> = (0..ts.len()).collect();
    let mut vs: Vec<Vec<f64>> = Vec::new();
    for i in 0..4 {
        let t = dtable(places, ts, Drive { eps, axes, swing: Some((4.0, i as f64 * PI / 2.0)) }, threads);
        vs.push((0..places.len()).map(|pi| t.f(pi, &idx) - base[pi]).collect());
    }
    (0..places.len()).map(|pi| ((vs[0][pi] - vs[2][pi]) / 2.0, (vs[1][pi] - vs[3][pi]) / 2.0)).collect()
}

pub fn zlen(z: (f64, f64)) -> f64 {
    (z.0 * z.0 + z.1 * z.1).sqrt()
}

/// DIAL-2's printed `z_1, z_2, z_3` (E_b, eps = 0.05, four cycles) for axes 1, 2, 3, G5's targets.
pub const DIAL2_Z: [[(f64, f64); 3]; 3] = [
    [(0.001764, -0.000511), (-0.003535, 0.001024), (0.001770, -0.000513)],
    [(0.001764, -0.000511), (0.001769, -0.000512), (-0.003533, 0.001022)],
    [(-0.003537, 0.001024), (0.001766, -0.000511), (0.001770, -0.000513)],
];

/// The same fit through `p_modes` with the lattice mean (`lattice_f`), the half-offset lattice. Plant (xi): the response is `(v0, v1)`.
pub fn zfit_lattice_modes(ks: &[[f64; 3]], places: &[f64], eps: f64, axes: [bool; 3], base: &[f64], ts: &[usize], threads: usize, plant: Plant) -> Vec<(f64, f64)> {
    let n = chi_axis();
    let mut vs: Vec<Vec<f64>> = Vec::new();
    for i in 0..4 {
        let f = lattice_f(ks, places, ts, Drive { eps, axes, swing: Some((4.0, i as f64 * PI / 2.0)) }, n, threads, Plant::None);
        vs.push((0..places.len()).map(|pi| f[pi] - base[pi]).collect());
    }
    if plant == Plant::OneSided {
        (0..places.len()).map(|pi| (vs[0][pi], vs[1][pi])).collect()
    } else {
        (0..places.len()).map(|pi| ((vs[0][pi] - vs[2][pi]) / 2.0, (vs[1][pi] - vs[3][pi]) / 2.0)).collect()
    }
}

/// `G_a(p) = sum of g_s over the first p sub-steps whose axis is a`.
pub fn g_axis(k: [f64; 3], a: usize, p: usize) -> f64 {
    let g = gvec(k);
    (0..p.min(15)).filter(|&s| SUBS[s].0 == a).map(|s| g[s]).sum()
}

// ------------------------------------------------------------------------------------------------------------------------------
// tests (small: a handful of modes and small T; nothing here runs a staked lattice)
// ------------------------------------------------------------------------------------------------------------------------------

#[cfg(test)]
mod tests {
    use super::*;

    const TH: usize = 2;

    #[test]
    fn held_charge_qs2_arithmetic() {
        let r2 = Qs2::new(0, 1, 1);
        assert_eq!(r2.mul(r2), Qs2::int(2));
        let x = Qs2::new(3, 2, 4);
        assert_eq!(x.div(x), Qs2::int(1));
        assert_eq!(x.mul(x.inv()), Qs2::int(1));
        assert_eq!(Qs2::new(2, 4, 4), Qs2::new(1, 2, 2));
        assert!((Qs2::new(1, -1, 1).to_f64() - (1.0 - 2f64.sqrt())).abs() < 1e-16);
        assert_eq!(Qs2::new(1, -1, 1).sign(), -1);
        assert_eq!(Qs2::new(3, -2, 1).sign(), 1);
        assert_eq!(Qs2::new(-3, 2, 1).sign(), -1);
        assert_eq!(Qs2::new(-2, 2, 1).sign(), 1);
        assert!(Qs2::new(2, 0, 3).is_multiple_of_third());
        assert!(!Qs2::new(1, 0, 2).is_multiple_of_third());
        assert!(!Qs2::new(0, 1, 3).is_multiple_of_third());
        assert_eq!(Qs2::new(1, 0, 2).cmp(Qs2::new(1, 0, 3)), std::cmp::Ordering::Greater);
    }

    #[test]
    fn held_charge_g_exact_matches_gvec() {
        // every mode of the 8-lattice is on multiples of 2 pi/8
        for idx in 0..512usize {
            let m = mode_m(idx, 8);
            let m32 = m.map(|x| x * 4);
            let k = mode_k(idx, 8);
            let g = gvec(k);
            for s in 0..15 {
                let ge = g_exact(m32, s).unwrap().to_f64();
                assert!((ge - g[s]).abs() < 1e-14, "g_s at {:?} s={}", m32, s);
            }
            if let Some(x) = x_exact(m32, 5) {
                let phi: f64 = g.iter().sum();
                assert!((x.to_f64() - cum(&g, 5.0) / phi).abs() < 1e-13);
            }
        }
        assert!(g_exact([1, 0, 0], 0).is_none());
    }

    #[test]
    fn held_charge_sigma_and_orbits() {
        for idx in 0..512usize {
            let k = mode_k(idx, 8);
            assert_eq!(g_sigma_check(k), 0.0);
            let m = mode_m(idx, 8);
            assert_eq!(sigma_cyc(sigma_cyc(sigma_cyc(m))), m);
        }
        let list = held_list(8, Plant::None, TH);
        assert_eq!(list.len(), 108);
        let orbs = orbits(&list, sigma_cyc);
        assert!(orbs.iter().all(|o| !o.open && (o.members.len() == 3 || o.members.len() == 1)));
        assert_eq!(orbs.iter().map(|o| o.members.len()).sum::<usize>(), 108);
        assert!(orbs.iter().any(|o| o.members.len() == 3));
        let sw = orbits(&list, sigma_swap);
        assert!(!sw.iter().any(|o| o.members.len() == 3 && !o.open));
        // set(sigma k) = set(k) + 5
        for o in orbs.iter().filter(|o| o.members.len() == 3) {
            let (a, b) = (&list[o.members[0]], &list[o.members[1]]);
            let mut sh: Vec<usize> = a.places.iter().map(|p| (p + 5) % 15).collect();
            sh.sort();
            assert_eq!(sh, b.places);
        }
    }

    #[test]
    fn held_charge_held_list_plants() {
        let l = held_list(8, Plant::None, TH);
        assert_eq!(l.len(), 108);
        assert!(l.iter().all(|h| h.m32.iter().all(|m| m % 4 == 0)));
        assert_eq!(held_list(8, Plant::OriginAdded, TH).len(), 109);
        assert!(held_list(8, Plant::HeldFromE1, TH).len() > 108);
        let cut = held_list(8, Plant::HeldBeatCut, TH);
        assert!(cut.len() != 108 || cut.iter().map(|h| h.places.len()).sum::<usize>() != l.iter().map(|h| h.places.len()).sum::<usize>());
        let nb = held_list(8, Plant::HeldNeighbour, TH);
        assert_eq!(nb.iter().map(|h| h.places.len()).sum::<usize>() + l[0].places.len(), l.iter().map(|h| h.places.len()).sum::<usize>());
        let (a, b) = (held_list(16, Plant::None, TH), held_list(16, Plant::Lat16Scale, TH));
        assert!(a.iter().zip(b.iter()).any(|(x, y)| (x.k[0] - y.k[0]).abs() > 1e-9 || (x.k[1] - y.k[1]).abs() > 1e-9));
    }

    #[test]
    fn held_charge_p_modes_scaled_at_one_is_p_modes_bit_for_bit() {
        // the 108 held modes of the 32 lattice (SPEC_WC amendment 1's HELD108), every integer place, T = 256, off the axis of record
        let ks: Vec<[f64; 3]> = held_list(32, Plant::None, TH).iter().map(|h| h.k).collect();
        let pl: Vec<f64> = (0..=15).map(|p| p as f64).collect();
        let chi = 22.0 * PI / 180.0;
        let n = [chi.sin(), 0.0, chi.cos()];
        let a = p_modes(&ks, &pl, 256, NO_DRIVE, n, TH);
        let b = p_modes_scaled(&ks, &pl, 256, NO_DRIVE, n, 1.0, TH);
        assert_eq!(ks.len(), 108);
        for (x, y) in a.iter().zip(b.iter()) {
            for (u, v) in x.iter().zip(y.iter()) {
                assert_eq!(u.to_bits(), v.to_bits());
            }
        }
        // s != 1 moves every mode (the width scale reaches the read)
        let c = p_modes_scaled(&ks, &pl, 256, NO_DRIVE, n, 1.3, TH);
        assert!(a.iter().zip(c.iter()).all(|(x, y)| x.iter().zip(y.iter()).any(|(u, v)| u.to_bits() != v.to_bits())));
    }

    #[test]
    fn held_charge_p_modes_is_p_places_bit_for_bit() {
        let half = half_modes();
        let pl: Vec<f64> = (0..=15).map(|p| p as f64).collect();
        // a small slice of the lattice is not p_places's lattice; the full 4096 at a small T is
        let a = p_places(&pl, 8, NO_DRIVE, TH);
        let pm = p_modes(&half, &pl, 8, NO_DRIVE, chi_axis(), TH);
        let b = lattice_mean(&pm, TH);
        for i in 0..pl.len() {
            assert_eq!(a[i].to_bits(), b[i].to_bits(), "place {}", i);
        }
    }

    #[test]
    fn held_charge_sequential_matches_p_modes() {
        let ks = [[0.7, 1.9, 2.6], [2.2, 0.4, 1.3]];
        let pl: Vec<f64> = (0..=15).map(|p| p as f64).collect();
        let pm = p_modes(&ks, &pl, 64, NO_DRIVE, chi_axis(), TH);
        for j in 0..=15usize {
            let s = p_sequential_modes(&ks, j, 64, NO_DRIVE, chi_axis(), TH);
            for m in 0..2 {
                assert!((pm[m][j] - s[m]).abs() < 1e-12, "j={} m={}", j, m);
            }
        }
        // the plants on the carrier are far from the reference
        for pt in [Plant::ReadEarly, Plant::RampReversed, Plant::WidthByPlace] {
            let pf = p_modes_plant(&ks, &pl, 64, NO_DRIVE, chi_axis(), TH, pt);
            let worst = (0..2).map(|m| (1..15).map(|j| (pf[m][j] - pm[m][j]).abs()).fold(0.0, f64::max)).fold(0.0, f64::max);
            assert!(worst > 1e-6, "{:?} moved P by only {:e}", pt, worst);
        }
    }

    #[test]
    fn held_charge_theorem_on_a_few_modes() {
        let ks = [[0.7, 1.9, 2.6], [2.2, 0.4, 1.3], [1.1, 1.1, 1.1]];
        let pl: Vec<f64> = (1..=14).map(|p| p as f64).collect();
        let sh = share_modes(&ks, &pl, &Ladder::staked(), NO_DRIVE, chi_axis(), TH, Plant::None);
        for (m, k) in ks.iter().enumerate() {
            assert!(sh.shareable(m));
            let g = gvec(*k);
            let phi: f64 = g.iter().sum();
            for (pi, p) in pl.iter().enumerate() {
                let bar = (10.0 * sh.rem[m][pi]).max(2e-6);
                assert!((sh.f[m][pi] - cum(&g, *p) / phi).abs() <= bar, "mode {} place {}: {} vs {}", m, p, sh.f[m][pi], cum(&g, *p) / phi);
            }
        }
        // the plants that must break the identity do
        for pt in [Plant::ReadEarly, Plant::TiltedSub, Plant::WidthByPlace] {
            let sp = share_modes(&ks[..1], &pl, &Ladder::staked(), NO_DRIVE, chi_axis(), TH, pt);
            let g = gvec(ks[0]);
            let phi: f64 = g.iter().sum();
            let worst = (0..14).map(|pi| (sp.f[0][pi] - cum(&g, pl[pi]) / phi).abs() / (10.0 * sp.rem[0][pi]).max(2e-6)).fold(0.0, f64::max);
            assert!(worst > 1.0, "{:?} stayed inside the bar ({:.3})", pt, worst);
        }
        // plant (ii)
        let sn = share_modes(&ks, &[15.0], &Ladder::staked(), NO_DRIVE, chi_axis(), TH, Plant::NormLattice);
        assert!((0..3).any(|m| (sn.f[m][0] - 1.0).abs() > 1e-6));
    }

    #[test]
    fn held_charge_comb_identities() {
        let ks = [[0.7, 1.9, 2.6], [2.2, 0.4, 1.3]];
        let n = chi_axis();
        let t = 64;
        let one = p_comb_modes(&ks, &[vec![(7.0, 1.0)]], t, NO_DRIVE, n, TH, Plant::None);
        let pm = p_modes(&ks, &[7.0], t, NO_DRIVE, n, TH);
        for m in 0..2 {
            assert!((one[m][0] - pm[m][0]).abs() < 1e-12);
        }
        let split = p_comb_modes(&ks, &[vec![(7.0, 0.2), (7.0, 0.3), (7.0, 0.5)], vec![(7.0, 0.4), (7.0, 0.6)]], t, NO_DRIVE, n, TH, Plant::None);
        let two = p_comb_modes(&ks, &[vec![(4.0, 0.25), (4.0, 0.5)], vec![(4.0, 0.75)]], t, NO_DRIVE, n, TH, Plant::None);
        for m in 0..2 {
            assert!((split[m][0] - pm[m][0]).abs() < 1e-12 && (split[m][1] - pm[m][0]).abs() < 1e-12);
            assert!((two[m][0] - two[m][1]).abs() < 1e-12);
        }
        // a comb at places 1..15 is a read after every sub-step
        let full = p_comb_modes(&ks, &[(1..=15).map(|p| (p as f64, 1.0)).collect()], t, NO_DRIVE, n, TH, Plant::None);
        let sched = dial_sched(t, NO_DRIVE);
        for m in 0..2 {
            let g = gvec(ks[m]);
            let mut f = n;
            for &(delta, h, _) in &sched {
                for i in 0..15 {
                    let (s, c) = (delta * g[i]).sin_cos();
                    rotate_z(&mut f, c, s);
                    read_vec(&mut f, &n, (-h).exp());
                }
            }
            assert!((f[0] * n[0] + f[1] * n[1] + f[2] * n[2] - full[m][0]).abs() < 1e-12);
        }
        // plants (viii), (ix)
        let b8 = p_comb_modes(&ks, &[vec![(4.0, 0.25), (4.0, 0.5)], vec![(4.0, 0.75)]], t, NO_DRIVE, n, TH, Plant::CombOneRead);
        assert!((b8[0][0] - b8[0][1]).abs() > 1e-9);
        let b9 = p_comb_modes(&ks, &[vec![(7.0, 0.2), (7.0, 0.3), (7.0, 0.5)]], t, NO_DRIVE, n, TH, Plant::CombUnnormalised);
        assert!((b9[0][0] - pm[0][0]).abs() > 1e-9);
    }

    #[test]
    fn held_charge_place_weights_and_signed_plant() {
        let l = held_list(8, Plant::None, TH);
        for h in &l {
            let w = place_weights(h.k, &h.places);
            assert!(w.iter().all(|(a, _)| *a >= 1.0 - 1e-9 && *a <= 1.0));
            assert!((w.iter().map(|x| x.1).sum::<f64>() - 1.0).abs() < 1e-12);
            let u = place_u(h.k, &h.places);
            assert!((u.iter().sum::<f64>() - 1.0).abs() < 1e-9);
            for &p in &h.places {
                assert!((place_a_signed(h.k, p).abs() - 1.0).abs() < 1e-9);
            }
        }
    }

    #[test]
    fn held_charge_n1_collapse_plant_moves_the_comb() {
        let l = held_list(8, Plant::None, TH);
        let h = l.iter().find(|h| h.places.len() == 2).unwrap();
        let ks = vec![h.k];
        let pl: Vec<f64> = (1..=14).map(|p| p as f64).collect();
        let sh = share_modes(&ks, &pl, &Ladder::staked(), NO_DRIVE, chi_axis(), TH, Plant::None);
        let ones = vec![h.places.iter().map(|&p| (p as f64, 1.0)).collect::<Vec<_>>()];
        let (a, _) = comb_shares(&ks, &ones, &Ladder::staked(), NO_DRIVE, chi_axis(), TH, Plant::None, &sh);
        let (b, _) = comb_shares(&ks, &ones, &Ladder::staked(), NO_DRIVE, chi_axis(), TH, Plant::N1Collapse, &sh);
        assert!((a[0] - b[0]).abs() > 1e-4, "{} vs {}", a[0], b[0]);
    }
}
