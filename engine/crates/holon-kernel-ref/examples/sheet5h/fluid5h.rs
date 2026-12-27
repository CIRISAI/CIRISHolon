//! Line hot (issue #552, `engine/kernel/water_runs/notes/HOT.md`, task 4): `src/water5/fluid5v.rs` with one reading
//! more, [`Reading::Flat`], which holds the fluid's function to a critical point that slabs read. Every other line
//! is that file's, and that file stands byte for byte.
//!
//! The water of the cube's sheet (`engine/kernel/briefs/SHEET.md`, B6 to B8): one function for the fluid, one for
//! ice, the lines where two phases balance, and the sheet's nodes and elements in the `HSHEET05` format that S5p's
//! `p_boot` reads (`briefs/PHASES.md`, B3).
//!
//! No number of water's stands here. The function's 20 numbers come from readings of the walk
//! (`examples/sheet5v.rs`), so the file reads the water of any law: ice denser or lighter than the liquid, a melting
//! line of either slope, a liquid with no place at one atmosphere.
//!
//! **Units.** K, Pa, kg/m³, J/kg, J/kg/K. The zero of energy is the molecules at rest, far from each other.
//!
//! **The arithmetic.** f64 add, sub, mul, div, sqrt and comparisons. [`ln`] and [`exp`] are this file's own, so the
//! sheet's bytes are the same on every machine. The file stands on the standard library alone.
//!
//! | name | function |
//! |---|---|
//! | the fluid, `a/RT` | `ln ρ − 3 ln T + Σ n_ij δ^i τ^j`, `δ = ρ/300`, `τ = T0/T`, `i` 1 to 5, `j` 0 to 3 |
//! | the wider fluid, `a/RT` | `ln ρ − 3 ln T + Σ n_ijc δ^i τ^j w_c`, `w_0 = 1`, `w_c = exp(−δ^c)` |
//! | ice, `g` | `e + c (T − T_m) − T (s + c ln(T/T_m)) + v (1 + b (T − T_1)) (p − p²/2K)` |
//!
//! **The wider fluid.** A liquid that reaches from under its ice's melting to twice that needs more of `τ` than 20
//! numbers hold. [`WIDE`] names the forms. [`fit_wide`] takes the form and the ridge by the error of each reading as
//! the fit to all the others gives it, so the readings alone choose.
//!
//! **Terms with numbers of their own.** What the nuclei's counts add is a function of the same shape, and its numbers
//! are known before the fit ([`Known`]). They stand in the fluid after the form's, and the form is fitted to what they
//! leave of each reading.
//!
//! **The sheet.** A band between two rows holds a sequence of slots in the order of rising pressure: steam, the
//! liquid, ice. A slot has the same number of columns on every row, so two bands meet node on node. A column past its
//! slot's end on a row falls on the end's node, and a slot that closes on a row is one node there. Over the critical
//! temperature steam and the liquid meet in the node of the critical density, and no tie is laid.
use std::cell::RefCell;
use std::collections::HashMap;

/// The gas constant, J/mol/K.
pub const GAS: f64 = 8.31446261815324;
/// The density that `δ` is counted in, kg/m³.
pub const RHO_1: f64 = 300.0;
/// The powers of `δ`, 1 to 5, and of `τ`, 0 to 3. Number `n_ij` stands at place `4 (i − 1) + j`.
pub const PI: usize = 5;
pub const PJ: usize = 4;
pub const TERMS: usize = PI * PJ;
/// The most nodes, and the most elements, that the reader holds.
pub const MOST: usize = 65_536;

type Res<T> = Result<T, String>;

// ------------------------------------------------------------------------------------------- arithmetic

/// The natural logarithm of a normal double over 0: the exponent, and `2 atanh((m − 1)/(m + 1))` by its series.
pub fn ln(x: f64) -> f64 {
    assert!(x >= f64::MIN_POSITIVE && x.is_finite(), "ln of {x}");
    let b = x.to_bits();
    let mut e = ((b >> 52) as i64 - 1023) as f64;
    let mut m = f64::from_bits((b & 0x000f_ffff_ffff_ffff) | 0x3ff0_0000_0000_0000);
    if m > std::f64::consts::SQRT_2 {
        m *= 0.5;
        e += 1.0;
    }
    let f = (m - 1.0) / (m + 1.0);
    let s = f * f;
    let mut y = 0.0;
    for k in (0..12).rev() {
        y = y * s + 1.0 / (2 * k + 1) as f64;
    }
    e * LN2_HI + (2.0 * f * y + e * LN2_LO)
}

/// The exponential: `2^k` times the series at the remainder, 15 terms.
pub fn exp(x: f64) -> f64 {
    assert!(x > -700.0 && x < 700.0, "exp of {x}");
    let k = (x / std::f64::consts::LN_2).round();
    let r = (x - k * LN2_HI) - k * LN2_LO;
    let mut y = 1.0;
    for i in (1..15).rev() {
        y = 1.0 + (r / i as f64) * y;
    }
    y * f64::from_bits(((k as i64 + 1023) as u64) << 52)
}
/// `ln 2` as a head of 32 bits and its rest.
const LN2_HI: f64 = 6.93147180369123816490e-01;
const LN2_LO: f64 = 1.90821492927058770002e-10;

/// A zero of `f` between `a` and `b`, by Brent's steps, to the last bits of its place.
pub fn root(what: &str, f: impl Fn(f64) -> Res<f64>, mut a: f64, mut b: f64) -> Res<f64> {
    let (mut fa, mut fb) = (f(a)?, f(b)?);
    if fa == 0.0 {
        return Ok(a);
    }
    if fb == 0.0 {
        return Ok(b);
    }
    if (fa > 0.0) == (fb > 0.0) || fa.is_nan() || fb.is_nan() {
        return Err(format!("{what}: no change of sign between {a} ({fa}) and {b} ({fb})"));
    }
    let (mut c, mut fc) = (a, fa);
    let mut d = b - a;
    let mut e = d;
    for _ in 0..200 {
        if (fb > 0.0) == (fc > 0.0) {
            (c, fc) = (a, fa);
            d = b - a;
            e = d;
        }
        if fc.abs() < fb.abs() {
            (a, b, c) = (b, c, b);
            (fa, fb, fc) = (fb, fc, fb);
        }
        let tol = 2.3e-16 * b.abs();
        let m = 0.5 * (c - b);
        if m.abs() <= tol || fb == 0.0 {
            return Ok(b);
        }
        if e.abs() >= tol && fa.abs() > fb.abs() {
            let s = fb / fa;
            let (mut p, mut q);
            if a == c {
                p = 2.0 * m * s;
                q = 1.0 - s;
            } else {
                let (r, t) = (fb / fc, fa / fc);
                p = s * (2.0 * m * t * (t - r) - (b - a) * (r - 1.0));
                q = (t - 1.0) * (r - 1.0) * (s - 1.0);
            }
            if p > 0.0 {
                q = -q;
            } else {
                p = -p;
            }
            let (x, y) = (3.0 * m * q - (tol * q).abs(), (e * q).abs());
            if 2.0 * p < if x < y { x } else { y } {
                e = d;
                d = p / q;
            } else {
                d = m;
                e = m;
            }
        } else {
            d = m;
            e = m;
        }
        (a, fa) = (b, fb);
        b += if d.abs() > tol {
            d
        } else if m > 0.0 {
            tol
        } else {
            -tol
        };
        fb = f(b)?;
    }
    Ok(b)
}

/// The place of the least `f` between `a` and `b`, by the golden cut.
fn least(f: impl Fn(f64) -> f64, mut a: f64, mut b: f64) -> f64 {
    let g = 0.5 * (5.0f64.sqrt() - 1.0);
    let (mut x, mut y) = (b - g * (b - a), a + g * (b - a));
    let (mut fx, mut fy) = (f(x), f(y));
    for _ in 0..60 {
        if fx < fy {
            b = y;
            (y, fy) = (x, fx);
            x = b - g * (b - a);
            fx = f(x);
        } else {
            a = x;
            (x, fx) = (y, fy);
            y = a + g * (b - a);
            fy = f(y);
        }
    }
    0.5 * (a + b)
}

// ------------------------------------------------------------------------------------------- the fluid

/// A term `δ^i τ^j`, times `exp(−δ^c)` where `c` is over 0: `(i, j, c)`.
pub type Term = (usize, usize, usize);

/// A form as blocks: each `(I, J, c)` is every term of `i` from 1 to `I` and `j` from 0 to `J` under one `c`.
pub type Form = &'static [Term];
/// The brief's 20 terms.
pub const NARROW: Form = &[(PI, PJ - 1, 0)];
/// The wider forms, of 50, 55 and 80 terms.
pub const WIDE: [Form; 3] = [&[(5, 3, 0), (5, 5, 2)], &[(5, 3, 0), (5, 6, 2)], &[(4, 3, 0), (4, 5, 1), (5, 7, 2)]];

pub fn terms(form: Form) -> Vec<Term> {
    let mut out = vec![];
    for &(most_i, most_j, c) in form {
        for i in 1..=most_i {
            out.extend((0..=most_j).map(|j| (i, j, c)));
        }
    }
    out
}
/// Terms that a fluid holds beside its form's, each with its number.
pub type Known = [(Term, f64)];
/// The most of `c`, and one more.
const KINDS: usize = 3;

/// The fluid's function.
#[derive(Clone, Debug)]
pub struct Fluid {
    pub terms: Vec<Term>,
    pub n: Vec<f64>,
    pub t0: f64,
    /// The gas constant a kilogram, J/kg/K.
    pub rg: f64,
}

/// The terms of one `c` at one temperature: for each power of `δ`, the sum over the powers of `τ` of `n τ^j`, of
/// `j n τ^j` and of `j (1 − j) n τ^j`.
#[derive(Clone, Copy, Debug)]
struct Part {
    has: bool,
    a: [f64; PI],
    b: [f64; PI],
    c: [f64; PI],
}
/// The fluid's function at one temperature.
#[derive(Clone, Copy, Debug)]
pub struct Iso {
    pub t: f64,
    pub rt: f64,
    rg: f64,
    parts: [Part; KINDS],
}

/// The slopes of a state: the heats at constant volume and pressure (J/kg/K), the expansion (1/K), the stiffness
/// `ρ dp/dρ` (Pa) and the speed of sound (m/s).
#[derive(Clone, Copy, Debug)]
pub struct Slopes {
    pub cv: f64,
    pub cp: f64,
    pub expansion: f64,
    pub stiffness: f64,
    pub sound: f64,
}

impl Fluid {
    pub fn at(&self, t: f64) -> Iso {
        let ta = self.t0 / t;
        let none = Part { has: false, a: [0.0; PI], b: [0.0; PI], c: [0.0; PI] };
        let mut q = Iso { t, rt: self.rg * t, rg: self.rg, parts: [none; KINDS] };
        for (&(i, j, c), &n) in self.terms.iter().zip(&self.n) {
            let (x, jf, q) = (n * pow(ta, j), j as f64, &mut q.parts[c]);
            q.has = true;
            q.a[i - 1] += x;
            q.b[i - 1] += jf * x;
            q.c[i - 1] += jf * (1.0 - jf) * x;
        }
        q
    }
}

impl Iso {
    /// `Σ f(i, x, c) k_i δ^i w_c` over every part, `x = c δ^c`.
    fn sum(&self, k: impl Fn(&Part) -> &[f64; PI], rho: f64, f: impl Fn(f64, f64, f64) -> f64) -> f64 {
        let de = rho / RHO_1;
        let mut all = 0.0;
        for (c, q) in self.parts.iter().enumerate().filter(|x| x.1.has) {
            let (cf, dc, k) = (c as f64, if c == 0 { 0.0 } else { pow(de, c) }, k(q));
            let mut y = 0.0;
            for i in (0..PI).rev() {
                y = (y + f((i + 1) as f64, cf * dc, cf) * k[i]) * de;
            }
            all += if c == 0 { y } else { y * exp(-dc) };
        }
        all
    }
    pub fn p(&self, rho: f64) -> f64 {
        rho * self.rt * (1.0 + self.sum(|q| &q.a, rho, |i, x, _| i - x))
    }
    /// `dp/dρ` over `RT`.
    pub fn slope(&self, rho: f64) -> f64 {
        1.0 + self.sum(|q| &q.a, rho, |i, x, c| (i - x) * (i + 1.0 - x) - c * x)
    }
    pub fn u(&self, rho: f64) -> f64 {
        self.rt * (3.0 + self.sum(|q| &q.b, rho, |_, _, _| 1.0))
    }
    pub fn g(&self, rho: f64) -> f64 {
        self.rt * (ln(rho) - 3.0 * ln(self.t) + self.sum(|q| &q.a, rho, |i, x, _| i + 1.0 - x) + 1.0)
    }
    pub fn slopes(&self, rho: f64) -> Slopes {
        let pr = self.rt * self.slope(rho);
        let pt = rho
            * self.rg
            * (1.0 + self.sum(|q| &q.a, rho, |i, x, _| i - x) - self.sum(|q| &q.b, rho, |i, x, _| i - x));
        let cv = self.rg * (3.0 + self.sum(|q| &q.c, rho, |_, _, _| 1.0));
        let x = self.t * pt * pt / (rho * rho);
        Slopes {
            cv,
            cp: cv + x / pr,
            expansion: pt / (rho * pr),
            stiffness: rho * pr,
            sound: (pr + x / cv).max(0.0).sqrt(),
        }
    }
}
fn pow(x: f64, n: usize) -> f64 {
    (0..n).fold(1.0, |y, _| y * x)
}

// ------------------------------------------------------------------------------------------- the fit

/// A reading as the fit takes it.
#[derive(Clone, Copy, Debug)]
pub enum Reading {
    /// A pressure at a density and a temperature, its error, and the error of the density.
    Pressure { rho: f64, t: f64, p: f64, dp: f64, drho: f64 },
    /// An energy at a density and a temperature.
    Energy { rho: f64, t: f64, u: f64, du: f64 },
    /// The second coefficient of the pressure in the density, m³/kg.
    Virial { t: f64, b: f64, db: f64 },
    /// Vapour at pressure `p` in balance with the liquid of density `rho`.
    Balance { rho: f64, t: f64, p: f64, dp: f64 },
    /// The critical point: at `rho` and `t` the isotherm of `p/(ρ_1 R T)` in `δ` has no slope, within `ds`, and no
    /// curve, within `dc`.
    Flat { rho: f64, t: f64, ds: f64, dc: f64 },
}

/// A reading as rows of the least squares: the weight of each term, and what is due, each over the reading's error. A
/// density's error is the pressure that it moves by the stiffness of the function `now`, or of a gas.
/// What the `own` terms give stands on the side of what is due.
fn rows(readings: &[Reading], form: &[Term], own: &Known, t0: f64, rg: f64, now: Option<&Fluid>) -> Vec<Vec<f64>> {
    let mut rows: Vec<Vec<f64>> = vec![];
    let terms: Vec<Term> = form.iter().copied().chain(own.iter().map(|x| x.0)).collect();
    let near = |de: f64, c: usize| if c == 0 { 1.0 } else { exp(-pow(de, c)) };
    for q in readings {
        // `w` of the powers of `δ`, less `c δ^c` for the first, and of `τ`
        let mut add = |rho: f64, t: f64, w: &dyn Fn(f64, f64) -> f64, y: f64, dy: f64| {
            let (de, ta) = (rho / RHO_1, t0 / t);
            let mut r: Vec<f64> = terms
                .iter()
                .map(|&(i, j, c)| {
                    let x = if c == 0 { i as f64 } else { i as f64 - c as f64 * pow(de, c) };
                    w(x, j as f64) * pow(de, i) * pow(ta, j) * near(de, c) / dy
                })
                .collect();
            r.push(y / dy);
            rows.push(r);
        };
        match *q {
            Reading::Pressure { rho, t, p, dp, drho } => {
                let k = rho * rg * t;
                let stiff = now.map_or(k, |f| (k * f.at(t).slope(rho)).abs());
                let by = drho / rho * if stiff > k { stiff } else { k };
                add(rho, t, &|i, _| i, p / k - 1.0, (dp * dp + by * by).sqrt() / k);
            }
            Reading::Energy { rho, t, u, du } => add(rho, t, &|_, j| j, u / (rg * t) - 3.0, du / (rg * t)),
            Reading::Virial { t, b, db } => {
                let k = |&(i, j, _): &Term| if i == 1 { pow(t0 / t, j) / RHO_1 / db } else { 0.0 };
                rows.push(terms.iter().map(k).chain([b / db]).collect());
            }
            Reading::Balance { rho, t, p, dp } => {
                let Some(f) = now else { continue };
                // the vapour's density at `p`, and one Gibbs energy at the two places
                let iso = f.at(t);
                let mut rv = p / iso.rt;
                for _ in 0..40 {
                    rv = p / iso.rt / (iso.p(rv) / (rv * iso.rt)).clamp(0.4, 1.0);
                }
                let (dv, dl, ta, dy) = (rv / RHO_1, rho / RHO_1, t0 / t, dp / p);
                let k = |&(i, j, c): &Term| (pow(dv, i) * near(dv, c) - pow(dl, i) * near(dl, c)) * pow(ta, j) / dy;
                let y = (ln(rho / rv) + p / iso.rt * (1.0 / rho - 1.0 / rv)) / dy;
                rows.push(terms.iter().map(k).chain([y]).collect());
            }
            Reading::Flat { rho, t, ds, dc } => {
                // a term's share of `p/(ρ_1 R T)` is `(i − c δ^c) δ^(i+1) w_c τ^j`, and a gas's is `δ`: the first
                // and the second slope in `δ` by central steps of a thousandth of `δ`
                let (de, ta) = (rho / RHO_1, t0 / t);
                let h = 1e-3 * de;
                let part = |&(i, _, c): &Term, x: f64| {
                    (i as f64 - if c == 0 { 0.0 } else { c as f64 * pow(x, c) }) * pow(x, i + 1) * near(x, c)
                };
                let one = |k: &Term| (part(k, de + h) - part(k, de - h)) / (2.0 * h) * pow(ta, k.1) / ds;
                let two =
                    |k: &Term| (part(k, de + h) - 2.0 * part(k, de) + part(k, de - h)) / (h * h) * pow(ta, k.1) / dc;
                rows.push(terms.iter().map(one).chain([-1.0 / ds]).collect());
                rows.push(terms.iter().map(two).chain([0.0]).collect());
            }
        }
    }
    for r in rows.iter_mut().filter(|_| !own.is_empty()) {
        let given: f64 = r[form.len()..terms.len()].iter().zip(own).map(|(w, x)| w * x.1).sum();
        let due = r[terms.len()] - given;
        r.truncate(form.len());
        r.push(due);
    }
    rows
}
/// The form with the numbers `n`, and the `own` terms after them.
fn with_own(form: &[Term], n: Vec<f64>, own: &Known, t0: f64, rg: f64) -> Fluid {
    let terms = form.iter().copied().chain(own.iter().map(|x| x.0)).collect();
    Fluid { terms, n: n.into_iter().chain(own.iter().map(|x| x.1)).collect(), t0, rg }
}

/// The 20 numbers by least squares, each reading over its error. The fit is made four times, for the errors of the
/// densities stand on the function's own stiffness, the first time on a gas's.
pub fn fit(readings: &[Reading], own: &Known, t0: f64, rg: f64, ridge: f64) -> Res<Fluid> {
    let terms = terms(NARROW);
    let mut now: Option<Fluid> = None;
    for _ in 0..4 {
        let rows = rows(readings, &terms, own, t0, rg, now.as_ref());
        if rows.len() < TERMS {
            return Err(format!("{} readings for the function's {TERMS} numbers", rows.len()));
        }
        now = Some(with_own(&terms, solve(rows, vec![], ridge).0, own, t0, rg));
    }
    Ok(now.unwrap())
}

/// A function with the error of the readings left out: the root of the mean of the squares of what each row misses
/// by, in its own errors, when the fit is made to every other row.
pub struct Judged {
    pub fluid: Fluid,
    pub ridge: f64,
    /// The smoothness asked over the critical point, 0 where none is.
    pub smooth: f64,
    pub left_out: f64,
}
/// The error of the readings left out of a fit that stands.
pub fn left_out(readings: &[Reading], f: &Fluid, own: &Known, ridge: f64) -> f64 {
    let form = &f.terms[..f.terms.len() - own.len()];
    solve(rows(readings, form, own, f.t0, f.rg, Some(f)), vec![], ridge).1
}
/// How smooth a fluid is: rows that hold the fourth difference of `p/(ρ_1 R T)`, on steps of 0.2 of `δ`, to 0 within
/// `by`. They stand from `δ` 0.4 to 2.4 at the temperatures `T0/τ`, `τ` in `at`.
fn smooth(terms: &[Term], at: &[f64], by: f64) -> Vec<Vec<f64>> {
    let mut rows = vec![];
    for &ta in at {
        for k in 0..11 {
            let mid = 0.4 + 0.2 * k as f64;
            let one = |&(i, j, c): &Term| {
                let z = |de: f64| {
                    let (dc, w) = if c == 0 { (0.0, 1.0) } else { (pow(de, c), exp(-pow(de, c))) };
                    (i as f64 - c as f64 * dc) * pow(de, i + 1) * w
                };
                let sum: f64 = (0..5).map(|m| [1.0, -4.0, 6.0, -4.0, 1.0][m] * z(mid + 0.2 * (m as f64 - 2.0))).sum();
                sum * pow(ta, j) / by
            };
            rows.push(terms.iter().map(one).chain([0.0]).collect());
        }
    }
    rows
}
/// Where a fluid is one, from `T0` to 1.25 of it: a loop that a reading's scatter makes over the critical point is a
/// wave between the readings, and only these rows see it.
const ONE: [f64; 4] = [1.0, 1.0 / 1.05, 1.0 / 1.12, 1.0 / 1.25];
/// Under the critical point no reading stands between steam and the liquid, and a form of many numbers goes there where
/// its two ends send it: steam's branch climbs past the critical pressure, or the liquid's falls without an end. The
/// difference is held there too, within the push of a gas at `ρ_1`: that bounds the loop and leaves its shape free.
const LOOP: f64 = 1.0;
/// Eight temperatures by equal ratios from `T0` down to the coldest reading's, as `τ`.
fn under(readings: &[Reading], t0: f64) -> Vec<f64> {
    let of = |q: &Reading| match *q {
        Reading::Pressure { t, .. }
        | Reading::Energy { t, .. }
        | Reading::Balance { t, .. }
        | Reading::Flat { t, .. } => t,
        Reading::Virial { .. } => t0,
    };
    let down = ln(t0 / readings.iter().map(of).fold(t0, f64::min));
    (1..=8).map(|k| exp(down * k as f64 / 8.0)).collect()
}
/// The wider forms, each with three ridges a decade from 1e-7 to 1e-2, with no smoothness asked over the critical point
/// and with three, the loop held under it, the least error of the readings left out first.
pub fn fit_wide(readings: &[Reading], own: &Known, t0: f64, rg: f64) -> Vec<Judged> {
    // the stiffness that turns a density's error into a pressure's is one function's for every form
    let first = terms(WIDE[0]);
    let mut now: Option<Fluid> = None;
    for _ in 0..4 {
        let n = solve(rows(readings, &first, own, t0, rg, now.as_ref()), vec![], 1e-3).0;
        now = Some(with_own(&first, n, own, t0, rg));
    }
    let mut out = vec![];
    let cold = under(readings, t0);
    for terms in WIDE.map(terms) {
        let rows = rows(readings, &terms, own, t0, rg, now.as_ref());
        for by in [0.0, 0.1, 0.03, 0.01] {
            let mut more = smooth(&terms, &cold, LOOP);
            if by > 0.0 {
                more.extend(smooth(&terms, &ONE, by));
            }
            for ridge in (0..16).map(|k| 1e-7 * [1.0, 2.0, 5.0][k % 3] * pow(10.0, k / 3)) {
                let (n, left_out) = solve(rows.clone(), more.clone(), ridge);
                out.push(Judged { fluid: with_own(&terms, n, own, t0, rg), ridge, smooth: by, left_out });
            }
        }
    }
    out.sort_by(|a, b| a.left_out.total_cmp(&b.left_out));
    out
}

/// Least squares by reflections, each column over its own length, with `ridge` as a row for each column: the numbers,
/// and the error of the rows left out, each by its own share in the fit. `more` are rows that are asked and not read:
/// they stand in the fit, and none of them is left out.
fn solve(mut a: Vec<Vec<f64>>, more: Vec<Vec<f64>>, ridge: f64) -> (Vec<f64>, f64) {
    let (m, n) = (a.len(), a[0].len() - 1);
    let mut size = vec![0.0; n];
    for (j, s) in size.iter_mut().enumerate() {
        *s = a.iter().map(|r| r[j] * r[j]).sum::<f64>().sqrt();
        a.iter_mut().for_each(|r| r[j] /= *s);
    }
    let own = a.clone();
    a.extend(more.into_iter().map(|mut r| {
        r.iter_mut().zip(&size).for_each(|(x, s)| *x /= s);
        r
    }));
    for j in 0..n {
        a.push((0..=n).map(|k| if k == j { ridge } else { 0.0 }).collect());
    }
    for c in 0..n {
        let mut h = a[c..].iter().map(|r| r[c] * r[c]).sum::<f64>().sqrt();
        if a[c][c] > 0.0 {
            h = -h;
        }
        let mut v: Vec<f64> = a[c..].iter().map(|r| r[c]).collect();
        v[0] -= h;
        let vv: f64 = v.iter().map(|x| x * x).sum();
        // the rows' sums first, then the rows: each row is one run of the memory
        let mut t = vec![0.0; n + 1];
        for (x, r) in v.iter().zip(&a[c..]) {
            t[c..].iter_mut().zip(&r[c..]).for_each(|(t, y)| *t += x * y);
        }
        t.iter_mut().for_each(|t| *t *= 2.0 / vv);
        for (x, r) in v.iter().zip(&mut a[c..]) {
            r[c..].iter_mut().zip(&t[c..]).for_each(|(y, t)| *y -= t * x);
        }
    }
    let mut x = vec![0.0; n];
    for i in (0..n).rev() {
        let t: f64 = (i + 1..n).map(|j| a[i][j] * x[j]).sum();
        x[i] = (a[i][n] - t) / a[i][i];
    }
    // a row's share is the square of its length over the triangle
    let mut all = 0.0;
    for r in &own {
        let mut z = r.clone();
        for i in 0..n {
            z[i] /= a[i][i];
            let y = z[i];
            z[i + 1..n].iter_mut().zip(&a[i][i + 1..n]).for_each(|(z, t)| *z -= t * y);
        }
        let share: f64 = z[..n].iter().map(|z| z * z).sum();
        let miss = r[n] - r[..n].iter().zip(&x).map(|(r, x)| r * x).sum::<f64>();
        let y = miss / (1.0 - share).max(1e-3);
        all += y * y / m as f64;
    }
    (x.iter().zip(&size).map(|(x, s)| x / s).collect(), all.sqrt())
}

// ------------------------------------------------------------------------------------------- ice

/// Ice's function: the energy `e`, the heat `c`, the entropy's constant `s` at `tm`; the volume `v` at `t1` and at no
/// pressure, its growth `b` a kelvin and the stiffness `k`.
#[derive(Clone, Copy, Debug)]
pub struct Ice {
    pub tm: f64,
    pub e: f64,
    pub c: f64,
    pub s: f64,
    pub v: f64,
    pub t1: f64,
    pub b: f64,
    pub k: f64,
}

impl Ice {
    pub fn g(&self, p: f64, t: f64) -> f64 {
        let w = p - p * p / (2.0 * self.k);
        self.e + self.c * (t - self.tm) - t * (self.s + self.c * ln(t / self.tm))
            + self.v * (1.0 + self.b * (t - self.t1)) * w
    }
    pub fn volume(&self, p: f64, t: f64) -> f64 {
        self.v * (1.0 + self.b * (t - self.t1)) * (1.0 - p / self.k)
    }
    /// The energy: `g + T s − p v`.
    pub fn u(&self, p: f64, t: f64) -> f64 {
        let w = p - p * p / (2.0 * self.k);
        let vg = self.v * (1.0 + self.b * (t - self.t1)) * w;
        self.e + self.c * (t - self.tm) + vg - t * self.v * self.b * w - p * self.volume(p, t)
    }
}

// ------------------------------------------------------------------------------------------- the lines

/// The ratio of two densities of a climb along an isotherm.
const STEP: f64 = 1.005;

/// Steam's least density on its line, kg/m³. The reader holds a place in an element within 1e-14 of the element's
/// width, and by a volume of 1e7 m³/kg that is a tenth of what ice gives way by from one column to the next.
const THINNEST: f64 = 1e-7;

/// The fluid and its ice, and the places where two phases balance.
pub struct Water {
    pub fluid: Fluid,
    pub ice: Ice,
    /// The critical temperature, density and pressure.
    pub tc: f64,
    pub rc: f64,
    pub pc: f64,
    /// The pressure where the three phases meet, at `ice.tm`.
    pub pt: f64,
    pub pmax: f64,
    /// Places of the liquid beside or near its vapour that were read, `(T, ρ)` in the order of `T`: a wider form's
    /// liquid is followed from them. With none, it is followed from steam's side.
    read: Vec<(f64, f64)>,
    known: RefCell<HashMap<(u8, u64), f64>>,
}

impl Water {
    /// The critical point from the function, and ice tied to the fluid's line at `ice.tm`: `ice.s` is formed here.
    pub fn new(fluid: Fluid, ice: Ice, pmax: f64) -> Res<Water> {
        Water::beside(fluid, ice, pmax, vec![])
    }
    /// The same, its liquid followed from places that were read. No reading lies under the dome, and there a wider
    /// form swings: its liquid's end is the first place down from the liquid where the isotherm falls. Within a
    /// hundredth of the critical temperature readings stand on both sides, and it is followed from steam's side.
    pub fn beside(fluid: Fluid, ice: Ice, pmax: f64, read: Vec<(f64, f64)>) -> Res<Water> {
        let (tc, rc) = critical(&fluid)?;
        let pc = fluid.at(tc).p(rc);
        let mut w = Water { fluid, ice, tc, rc, pc, pt: 0.0, pmax, read, known: RefCell::default() };
        let tm = ice.tm;
        if tm >= tc {
            return Err(format!(
                "ice melts at {tm} K and the fluid's critical point is at {tc} K: no line to tie it to"
            ));
        }
        w.pt = w.boil(tm)?;
        w.ice.s = 0.0;
        w.ice.s = (w.ice.g(w.pt, tm) - w.fluid.at(tm).g(w.liquid(w.pt, tm)?)) / tm;
        if w.heat_of_melting()? <= 0.0 {
            return Err(format!("at {tm} K the liquid holds less heat than ice"));
        }
        Ok(w)
    }
    fn keep(&self, kind: u8, t: f64, f: impl FnOnce() -> Res<f64>) -> Res<f64> {
        if let Some(y) = self.known.borrow().get(&(kind, t.to_bits())) {
            return Ok(*y);
        }
        let y = f()?;
        self.known.borrow_mut().insert((kind, t.to_bits()), y);
        Ok(y)
    }
    /// Under the critical temperature: the density where steam's branch ends.
    pub fn steam_end(&self, t: f64) -> Res<f64> {
        self.keep(0, t, || {
            let iso = self.fluid.at(t);
            let (m, h) = (self.turned(t)?, 0.004 * self.rc);
            let mut a = m;
            while iso.slope(a) < 0.0 {
                a -= h;
            }
            root("steam's end", |r| Ok(iso.slope(r)), a, m)
        })
    }
    /// Under the critical temperature: the density where the liquid's branch ends, the last place from steam's side
    /// where the isotherm falls. What the function does between the two ends lies under the dome.
    pub fn liquid_end(&self, t: f64) -> Res<f64> {
        self.keep(1, t, || {
            let iso = self.fluid.at(t);
            if let Some(from) = self.place(t).filter(|_| t < 0.99 * self.tc) {
                let mut r = from;
                while iso.slope(r) > 0.0 {
                    r /= STEP;
                    if r < 0.8 * self.rc {
                        return Err(format!("at {t} K the liquid has no end down to the critical density"));
                    }
                }
                if r == from {
                    return Err(format!("at {t} K the isotherm falls at the liquid's own {r} kg/m3"));
                }
                return root("the liquid's end", |r| Ok(iso.slope(r)), r, r * STEP);
            }
            let mut last = self.turned(t)?;
            self.climb(t, last, |r| last = if iso.slope(r) < 0.0 { r } else { last })?;
            root("the liquid's end", |r| Ok(iso.slope(r)), last, last * STEP)
        })
    }
    /// The liquid's density at `t` by the line between the two places that were read about it.
    fn place(&self, t: f64) -> Option<f64> {
        let q = &self.read;
        let k = q.iter().skip(1).take(q.len().checked_sub(2)?).take_while(|x| x.0 < t).count();
        let ((a, x), (b, y)) = (q[k], q[k + 1]);
        Some(x + (y - x) * (t - a) / (b - a))
    }
    /// A density where the isotherm falls, the first from steam's side.
    fn turned(&self, t: f64) -> Res<f64> {
        let iso = self.fluid.at(t);
        if let Some(r) = (1..700).map(|k| 0.004 * self.rc * k as f64).find(|&r| iso.slope(r) < 0.0) {
            return Ok(r);
        }
        let r = least(|r| iso.slope(r), 0.7 * self.rc, 1.3 * self.rc);
        if iso.slope(r) < 0.0 {
            Ok(r)
        } else {
            Err(format!("the isotherm at {t} K has no loop under the critical temperature {} K", self.tc))
        }
    }
    /// From a density up by equal ratios to the first that holds the top pressure.
    fn climb(&self, t: f64, from: f64, mut see: impl FnMut(f64)) -> Res<f64> {
        let iso = self.fluid.at(t);
        let mut r = from;
        while iso.p(r) < self.pmax {
            r *= STEP;
            see(r);
            if r > 6.0 * RHO_1 {
                return Err(format!("the fluid does not reach the top pressure at {t} K"));
            }
        }
        Ok(r)
    }
    /// The density at the sheet's top pressure; the critical density where the fluid holds more than that there.
    pub fn top(&self, t: f64) -> Res<f64> {
        self.keep(2, t, || {
            let iso = self.fluid.at(t);
            let from = if t >= self.tc { self.rc } else { self.liquid_end(t)? };
            let mut fell = false;
            let b = self.climb(t, from, |r| fell |= iso.slope(r) < 0.0 && (t >= self.tc || !self.read.is_empty()))?;
            if fell {
                return Err(format!("the isotherm at {t} K falls in the dense fluid, Tc {} K", self.tc));
            }
            if b == from {
                Ok(b)
            } else {
                root("the density at the top pressure", |r| Ok(iso.p(r) - self.pmax), b / STEP, b)
            }
        })
    }
    /// Whether the fluid has one dome: at every 2% of the temperatures from ice's melting to the critical one.
    pub fn whole(&self) -> Res<()> {
        (0..50).try_for_each(|k| self.one_dome(self.ice.tm + (self.tc - self.ice.tm) * k as f64 / 50.0))
    }
    /// Whether a sheet between the two temperatures stands on the function: at 40 rows and at 24 densities of steam
    /// and of the liquid a row, the pressure rises with the density, and the heat at constant volume is over 0. Under
    /// the critical temperature steam's branch ends under the critical pressure.
    pub fn sound(&self, tmin: f64, tmax: f64) -> Res<()> {
        for k in 0..=40 {
            let t = tmin + (tmax - tmin) * k as f64 / 40.0;
            let (iso, a) = (self.fluid.at(t), self.dense_from(t)?);
            let s = if t >= self.tc { self.rc } else { self.steam(a, t)? };
            let end = if t >= 0.95 * self.tc { 0.0 } else { iso.p(self.steam_end(t)?) };
            if end > self.pc {
                return Err(format!("at {t} K steam holds {end} Pa before it falls, over the critical {}", self.pc));
            }
            let mut places: Vec<f64> = (0..24).map(|i| s * (0.001 + 0.999 * pow(i as f64 / 23.0, 2))).collect();
            for i in 0..24 {
                let p = a + (self.pmax - a) * i as f64 / 23.0;
                if t >= self.tc || self.ice_wins(p, t)? <= 0.0 {
                    places.push(self.liquid(p, t)?);
                }
            }
            for r in places {
                {
                    let cv = iso.slopes(r).cv;
                    if !(cv > 0.0 && iso.slope(r) > 0.0) && (r / self.rc - 1.0).abs() > 0.05 {
                        return Err(format!("at {t} K and {r} kg/m3 the function's heat is {cv} J/kg/K"));
                    }
                }
            }
        }
        Ok(())
    }
    /// Whether the line at `t` is the fluid's only one: no density between vapour and liquid stands better. A wider
    /// form is asked within a twentieth of the critical temperature, where readings stand over the dome.
    fn one_dome(&self, t: f64) -> Res<()> {
        if !self.read.is_empty() && t < 0.95 * self.tc {
            return Ok(());
        }
        let (iso, p) = (self.fluid.at(t), self.boil(t)?);
        let (s, l) = (self.steam(p, t)?, self.liquid(p, t)?);
        let g = iso.g(s);
        for k in 1..200 {
            let r = s + (l - s) * k as f64 / 200.0;
            if iso.g(r) - iso.p(r) / r + p / r - g < -1e-7 * iso.rt {
                return Err(format!(
                    "two domes: at {t} K the fluid of {r} kg/m3 stands better than its vapour and its liquid"
                ));
            }
        }
        Ok(())
    }
    /// Steam's density at a pressure.
    pub fn steam(&self, p: f64, t: f64) -> Res<f64> {
        let (iso, s) = (self.fluid.at(t), self.steam_end(t)?);
        if p >= iso.p(s) {
            return Ok(s);
        }
        let mut lo = 0.5 * p / iso.rt;
        while iso.p(lo) > p {
            lo *= 0.5;
        }
        root("steam at a pressure", |r| Ok(iso.p(r) / p - 1.0), lo, s)
    }
    /// The liquid's density at a pressure; over the critical temperature the dense side of the critical density.
    pub fn liquid(&self, p: f64, t: f64) -> Res<f64> {
        let (iso, hi) = (self.fluid.at(t), self.top(t)?);
        if p >= self.pmax || iso.p(hi) <= p {
            return Ok(hi);
        }
        let lo = if t >= self.tc { self.rc } else { self.liquid_end(t)? };
        if iso.p(lo) >= p {
            return Ok(lo);
        }
        root("the liquid at a pressure", |r| Ok(iso.p(r) - p), lo, hi)
    }
    /// The coldest row a sheet of this water has: `tmin`, or the whole kelvin from which steam on its line is no
    /// thinner than `THINNEST`. Ice stands better than the liquid on every row under its melting.
    pub fn coldest(&self, tmin: f64) -> Res<f64> {
        let tm = self.ice.tm;
        let over = |t: f64| Ok(ln(self.steam(self.dense_from(t)?, t)? / THINNEST));
        let from = if over(tmin)? >= 0.0 { tmin } else { root("the coldest row", over, tmin, tm)?.ceil() };
        for k in 0..20 {
            let t = from + (tm - from) * k as f64 / 20.0;
            if self.ice_wins(self.dense_from(t)?, t)? <= 0.0 {
                return Err(format!("ice melts at {tm} K and at {t} K the function's liquid stands better than it"));
            }
        }
        Ok(from)
    }
    fn steam_less(&self, g: impl Fn(f64) -> Res<f64>, t: f64) -> Res<f64> {
        let iso = self.fluid.at(t);
        let f = |p: f64| Ok((iso.g(self.steam(p, t)?) - g(p)?) / iso.rt);
        let hi = iso.p(self.steam_end(t)?) * (1.0 - 1e-13);
        // the liquid's end holds the least pressure of its branch; under it there is no liquid
        let mut lo = 1e-3 * hi;
        while f(lo)? > 0.0 {
            lo *= 0.05;
            if lo < 1e-60 * hi {
                return Err(format!("at {t} K no steam balances the dense phase"));
            }
        }
        root("steam's line", f, lo, hi)
    }
    /// The pressure where steam and the liquid balance.
    pub fn boil(&self, t: f64) -> Res<f64> {
        self.keep(3, t, || {
            let iso = self.fluid.at(t);
            let (l, s) = (self.liquid_end(t)?, self.steam_end(t)?);
            let (pl, ps) = (iso.p(l), iso.p(s));
            if pl > 1e-3 * ps {
                let f = |p: f64| Ok((iso.g(self.steam(p, t)?) - iso.g(self.liquid(p, t)?)) / iso.rt);
                return root("the boiling line", f, pl * (1.0 + 1e-9), ps * (1.0 - 1e-13));
            }
            self.steam_less(|p| Ok(iso.g(self.liquid(p, t)?)), t)
        })
    }
    /// The pressure where steam and ice balance.
    pub fn sublime(&self, t: f64) -> Res<f64> {
        self.keep(4, t, || self.steam_less(|p| Ok(self.ice.g(p, t)), t))
    }
    /// Over 0 where ice is the stable one of the two dense phases. Under ice's melting and under every place that was
    /// read, a wider form's liquid falls apart: ice stands there with no rival.
    fn ice_wins(&self, p: f64, t: f64) -> Res<f64> {
        let l = match self.liquid(p, t) {
            Err(_) if t < self.ice.tm && self.read.first().is_some_and(|x| t < x.0) => return Ok(1.0),
            l => l?,
        };
        Ok(self.fluid.at(t).g(l) - self.ice.g(p, t))
    }
    pub fn heat_of_melting(&self) -> Res<f64> {
        let (t, p) = (self.ice.tm, self.pt);
        let r = self.liquid(p, t)?;
        Ok(self.fluid.at(t).u(r) + p / r - self.ice.u(p, t) - p * self.ice.volume(p, t))
    }
    pub fn heat_of_boiling(&self, t: f64) -> Res<f64> {
        let (iso, p) = (self.fluid.at(t), self.boil(t)?);
        let (s, l) = (self.steam(p, t)?, self.liquid(p, t)?);
        Ok(iso.u(s) + p / s - iso.u(l) - p / l)
    }
    /// The pressure where the dense side of a row starts.
    fn dense_from(&self, t: f64) -> Res<f64> {
        if t >= self.tc {
            Ok(self.fluid.at(t).p(self.rc))
        } else if t == self.ice.tm {
            Ok(self.pt)
        } else if t < self.ice.tm {
            self.sublime(t)
        } else {
            self.boil(t)
        }
    }
    /// The pressures of the melting line on a row, rising.
    fn melts(&self, t: f64) -> Res<Vec<f64>> {
        let (a, n) = (self.dense_from(t)?, 24);
        if a >= self.pmax {
            return Ok(vec![]);
        }
        let mut ps: Vec<f64> =
            (0..=n).map(|i| if i == n { self.pmax } else { a + (self.pmax - a) * i as f64 / n as f64 }).collect();
        ps.push(self.crest(t)?.0);
        ps.sort_by(f64::total_cmp);
        let mut out = vec![];
        let (mut q, mut f) = (ps[0], self.ice_wins(ps[0], t)?);
        for &x in &ps[1..] {
            if x == q {
                continue;
            }
            let y = self.ice_wins(x, t)?;
            if (f > 0.0) != (y > 0.0) {
                out.push(root("the melting line", |p| self.ice_wins(p, t), q, x)?);
            }
            (q, f) = (x, y);
        }
        Ok(out)
    }
    /// The pressure of a row where ice stands best against the liquid, and by how much.
    fn crest(&self, t: f64) -> Res<(f64, f64)> {
        let (a, n) = (self.dense_from(t)?, 24);
        let h = (self.pmax - a) / n as f64;
        let (mut k, mut m) = (0, f64::NEG_INFINITY);
        for i in 0..=n {
            let y = self.ice_wins(a + h * i as f64, t)?;
            if y > m {
                (m, k) = (y, i);
            }
        }
        let (lo, hi) = (if k == 0 { 0 } else { k - 1 }, if k == n { n } else { k + 1 });
        let p = least(|p| -self.ice_wins(p, t).unwrap_or(f64::NAN), a + h * lo as f64, a + h * hi as f64);
        let y = self.ice_wins(p, t)?;
        Ok(if y > m { (p, y) } else { (a + h * k as f64, m) })
    }
    /// The temperature where ice melts at a pressure, followed from the triple point.
    pub fn melting_at(&self, p: f64) -> Res<Option<f64>> {
        if p < self.pt || p > self.pmax {
            return Ok(None);
        }
        let f = |t: f64| self.ice_wins(p, t);
        let (mut a, mut b) = (self.ice.tm, self.ice.tm);
        let warm = f(a)? > 0.0;
        for _ in 0..120 {
            if warm {
                (a, b) = (b, b + 0.5);
            } else {
                (b, a) = (a, a - 0.5);
            }
            if b >= self.tc || a <= 0.5 * self.ice.tm {
                return Ok(None);
            }
            if (f(a)? > 0.0) != (f(b)? > 0.0) {
                return root("the melting line at a pressure", f, a, b).map(Some);
            }
        }
        Ok(None)
    }
    /// The temperature where the liquid boils at a pressure, or where ice goes to steam at it: `(T, boils)`.
    pub fn steam_at(&self, p: f64, tmin: f64) -> Res<Option<(f64, bool)>> {
        if p >= self.pc {
            return Ok(None);
        }
        if p > self.pt {
            return Ok(Some((
                root("boiling at a pressure", |t| Ok(ln(self.boil(t)? / p)), self.ice.tm, self.tc * (1.0 - 1e-6))?,
                true,
            )));
        }
        if self.sublime(tmin)? > p {
            return Ok(None);
        }
        Ok(Some((root("ice to steam at a pressure", |t| Ok(ln(self.sublime(t)? / p)), tmin, self.ice.tm)?, false)))
    }
}

/// The critical point: the temperature where the least slope of the isotherm is 0, and its place.
fn critical(f: &Fluid) -> Res<(f64, f64)> {
    let low = |t: f64| {
        let iso = f.at(t);
        let h = 0.01 * RHO_1;
        let k = (30..220).min_by(|&a, &b| iso.slope(h * a as f64).total_cmp(&iso.slope(h * b as f64))).unwrap();
        let r = least(|r| iso.slope(r), h * (k - 1) as f64, h * (k + 1) as f64);
        (r, iso.slope(r))
    };
    let (mut a, mut b) = (f.t0, f.t0);
    while low(a).1 >= 0.0 {
        a *= 0.99;
        if a < 0.5 * f.t0 {
            return Err("the fluid has no loop down to half of T0: no liquid beside its vapour".into());
        }
    }
    while low(b).1 <= 0.0 {
        b *= 1.01;
        if b > 2.0 * f.t0 {
            return Err("the fluid keeps a loop up to twice T0".into());
        }
    }
    let t = root("the critical temperature", |t| Ok(low(t).1), a, b)?;
    Ok((t, low(t).0))
}

// ------------------------------------------------------------------------------------------- the sheet

/// How the sheet is laid (B8). The steps between the rows, in K, are of the cold, of the 55 K about the critical
/// point and of the hot.
#[derive(Clone, Copy, Debug)]
pub struct Laying {
    pub tmin: f64,
    pub tmax: f64,
    pub steps: [f64; 3],
    /// The next density: `ratio` times the last in thin steam, `root` times the last one's square root over it in
    /// dense steam, `step` over it (kg/m³) in the liquid. The least of the three is taken in steam.
    pub ratio: f64,
    pub root: f64,
    pub step: f64,
    /// Steam's least density, kg/m³.
    pub thin: f64,
    pub ice: usize,
}
impl Laying {
    /// For a water of temperature `t0`. An element's middle is off by a share of the temperature, so the densities of
    /// a hotter water stand closer.
    pub fn of(t0: f64) -> Laying {
        let near = if t0 > 310.0 { (310.0 / t0).sqrt() } else { 1.0 };
        Laying {
            tmin: 200.0,
            tmax: 500.0,
            steps: [2.5, 1.25, 5.0],
            ratio: 1.09,
            root: 0.5 * near,
            step: 5.5 * near,
            thin: 1e-5,
            ice: 4,
        }
    }
    /// The same for a wider form, whose water has more rows and more columns: a read takes longer where the nodes
    /// outgrow the processor's near memory, so they stand as far apart as the bar on an element's middle lets them.
    pub fn wider(self) -> Laying {
        let steps = self.steps.map(|x| 1.35 * x);
        Laying { steps, ratio: 1.1, root: 1.2 * self.root, step: 1.2 * self.step, ..self }
    }
}

/// An element: corners, kind, phases, neighbours.
#[derive(Clone, Copy, Debug)]
pub struct Element {
    pub n: [i32; 4],
    pub kind: u8,
    pub phase: [i8; 3],
    pub near: [i32; 4],
}

/// The sheet: nodes of `v`, `u`, `T`, `p`, and elements.
pub struct Sheet {
    pub nodes: Vec<[f64; 4]>,
    pub elements: Vec<Element>,
    pub rows: Vec<f64>,
    /// Where the melting line leaves by the top pressure, and where it turns back.
    pub melt_top: Option<f64>,
    pub melt_turn: Option<(f64, f64)>,
}

/// A slot of a band. The liquid under ice's band and the liquid over it are two slots of one phase.
#[derive(Clone, Copy, PartialEq, Eq, Hash, Debug)]
enum Slot {
    Steam,
    Liquid,
    Under,
    Over,
    Ice,
}
impl Slot {
    fn phase(self) -> i8 {
        match self {
            Slot::Steam => 0,
            Slot::Ice => 2,
            _ => 1,
        }
    }
}

struct Layer<'a> {
    w: &'a Water,
    o: Laying,
    nodes: Vec<[f64; 4]>,
    place: HashMap<(u64, u64), i32>,
    chains: HashMap<(u64, Slot), Vec<i32>>,
    /// Steam's densities, up to the critical one, and the liquid's fixed ones from it.
    thin: Vec<f64>,
    thick: Vec<f64>,
    turn: Option<(f64, f64)>,
    melt_top: Option<f64>,
}

impl Layer<'_> {
    fn node(&mut self, v: f64, u: f64, t: f64, p: f64) -> i32 {
        let next = self.nodes.len() as i32;
        let at = *self.place.entry((v.to_bits(), u.to_bits())).or_insert(next);
        if at == next {
            self.nodes.push([v, u, t, p]);
        }
        at
    }
    /// A node of the fluid; on a line it holds the line's own pressure.
    fn fluid(&mut self, rho: f64, t: f64, p: Option<f64>) -> i32 {
        let iso = self.w.fluid.at(t);
        self.node(1.0 / rho, iso.u(rho), t, p.unwrap_or(iso.p(rho)))
    }
    fn ice(&mut self, p: f64, t: f64) -> i32 {
        self.node(self.w.ice.volume(p, t), self.w.ice.u(p, t), t, p)
    }
    /// A slot's nodes on a row, between two pressures.
    fn chain(&mut self, t: f64, slot: Slot, lo: f64, hi: f64) -> Res<Vec<i32>> {
        if let Some(c) = self.chains.get(&(t.to_bits(), slot)) {
            return Ok(c.clone());
        }
        let w = self.w;
        let cold = t < w.tc;
        let mut out = vec![];
        if slot == Slot::Steam {
            let end = if cold { w.steam(lo, t)? } else { w.rc };
            for r in self.thin.clone() {
                out.push(if r < end * (1.0 - NEAR) {
                    self.fluid(r, t, None)
                } else {
                    self.fluid(end, t, cold.then_some(lo))
                });
            }
        } else if slot == Slot::Ice {
            for i in 0..=self.o.ice {
                let x = i as f64 / self.o.ice as f64;
                out.push(self.ice(
                    if hi <= lo {
                        lo
                    } else if i == self.o.ice {
                        hi
                    } else {
                        lo + (hi - lo) * x
                    },
                    t,
                ));
            }
        } else {
            // over the critical temperature the slot starts at the critical density, whatever the row's pressure
            // there
            let a = if cold { w.liquid(lo, t)? } else { w.liquid(lo, t)?.max(w.rc) };
            let b = if hi <= lo { a } else { w.liquid(hi, t)? };
            let from = (cold || a > w.rc).then_some(lo);
            let n = self.thick.len();
            for (i, r) in self.thick.clone().into_iter().enumerate() {
                out.push(if b <= a || i == 0 || r <= a * (1.0 + NEAR) && i + 1 < n {
                    self.fluid(a, t, from)
                } else if i + 1 == n || r >= b * (1.0 - NEAR) {
                    self.fluid(b, t, Some(hi))
                } else {
                    self.fluid(r, t, None)
                });
            }
        }
        self.chains.insert((t.to_bits(), slot), out.clone());
        Ok(out)
    }
    /// The nodes of a band's slots on one of its rows.
    fn row(&mut self, t: f64, band: &[Slot]) -> Res<Vec<Vec<i32>>> {
        let w = self.w;
        let (a, inner) = (w.dense_from(t)?, band.len() - 2);
        let near = |p: f64, q: f64, x: f64| (p - q).abs() > x * w.pmax;
        let mut b = match self.turn {
            Some((ts, ps)) if t >= ts && !band.contains(&Slot::Ice) => {
                let a0 = w.dense_from(ts)?;
                vec![if t == ts {
                    ps
                } else if a >= w.pmax {
                    a
                } else {
                    a + (ps - a0) / (w.pmax - a0) * (w.pmax - a)
                }]
            }
            _ if inner == 0 => vec![],
            turn => {
                let end = if Some(t) == self.melt_top {
                    Some((w.pmax, 1e-5))
                } else if t == w.ice.tm {
                    Some((w.pt, 1e-5))
                } else {
                    turn.filter(|x| x.0 == t).map(|x| (x.1, 0.02))
                };
                let mut b = w.melts(t)?;
                if let Some((p, x)) = end {
                    b.retain(|&q| near(q, p, x));
                    b.truncate(inner);
                    while b.len() < inner {
                        b.push(p);
                    }
                    b.sort_by(f64::total_cmp);
                }
                b
            }
        };
        if b.len() != inner {
            return Err(format!("{} melting pressures at {t} K where the band {band:?} has {inner}", b.len()));
        }
        b.insert(0, a);
        b.push(w.pmax);
        band.iter()
            .enumerate()
            .map(|(i, &s)| if i == 0 { self.chain(t, s, a, a) } else { self.chain(t, s, b[i - 1], b[i]) })
            .collect()
    }
}
/// A column nearer to its slot's end than this share of its density falls on the end.
const NEAR: f64 = 1e-3;

/// Lays the sheet. When the nodes or the elements pass what the reader holds, the rows are laid a tenth further
/// apart.
pub fn lay(w: &Water, o: Laying) -> Res<Sheet> {
    let mut o = o;
    loop {
        let s = lay_once(w, o)?;
        if s.nodes.len() <= MOST && s.elements.len() <= MOST {
            return Ok(s);
        }
        o.steps = o.steps.map(|x| 1.1 * x);
    }
}

fn lay_once(w: &Water, o: Laying) -> Res<Sheet> {
    let (tc, tt) = (w.tc, w.ice.tm);
    if !(o.tmin < tt && tc < o.tmax) {
        return Err(format!(
            "the rows run from {} to {} K, and the triple and the critical point stand at {tt} and {tc} K",
            o.tmin, o.tmax
        ));
    }
    // where the melting line leaves by the top pressure, on the side it leans to
    let high = |t: f64| w.ice_wins(w.pmax, t);
    let f0 = high(tt)?;
    let mut melt_top = None;
    let h = if f0 > 0.0 { 0.005 * tc } else { -0.005 * tc };
    let mut a = tt;
    while a > o.tmin && a < o.tmax {
        let b = (a + h).clamp(o.tmin, o.tmax);
        if (high(b)? > 0.0) != (f0 > 0.0) {
            melt_top = Some(root("the melting line's end", high, a, b)?);
            break;
        }
        a = b;
    }
    // where it turns back inside the pressures
    let mut turn = None;
    let inside = |t: f64| -> Res<bool> {
        let (p, a) = (w.crest(t)?.0, w.dense_from(t)?);
        Ok(p > a * 1.001 + 1e-4 * w.pmax && p < w.pmax * (1.0 - 1e-4))
    };
    let mut a = tt + 1e-4 * tc;
    if w.crest(a)?.1 > 0.0 && inside(a)? {
        while a + 0.001 * tc < o.tmax {
            let b = a + 0.001 * tc;
            if w.crest(b)?.1 <= 0.0 {
                let t = root("the melting line's turn", |t| Ok(w.crest(t)?.1), a, b)?;
                if inside(t)? {
                    turn = Some((t, w.crest(t)?.0));
                }
                break;
            }
            a = b;
        }
    }

    // the rows: every event is one; between two of them the steps are the laying's, closing in on the critical point
    // a wider form's dome is the flatter one at its top, and its last row stands closer
    let cap = if w.read.is_empty() { CAP } else { 0.6 * CAP };
    let near = tc * (1.0 - cap);
    let mut events: Vec<f64> =
        [Some(o.tmin), melt_top, Some(tt), turn.map(|x| x.0), Some(near), Some(tc), Some(o.tmax)]
            .into_iter()
            .flatten()
            .collect();
    events.sort_by(f64::total_cmp);
    events.dedup();
    let [cold, mid, hot] = o.steps;
    // how fast the liquid beside its vapour thins, kg/m3/K at every kelvin from the triple point: where it thins fast
    // the rows stand closer
    let mut thins = vec![];
    while tt + (thins.len() as f64 + 1.0) < near {
        let t = tt + thins.len() as f64;
        thins.push(w.liquid(w.boil(t)?, t)? - w.liquid(w.boil(t + 1.0)?, t + 1.0)?);
    }
    let width = |t: f64| {
        let (base, edge) = if t < tc {
            let fast = if t < tt { 0.0 } else { thins.get((t - tt) as usize).copied().unwrap_or(0.0) };
            let base: f64 = if t < tc - 30.0 { cold } else { mid };
            (base.min(if fast > 0.0 { THIN / fast } else { base }), 0.4 * (tc - t))
        } else {
            (if t < tc + 25.0 { mid } else { hot }, 0.5 * (t - tc) + cap * tc)
        };
        if base < edge {
            base
        } else {
            edge
        }
    };
    let last = melt_top.unwrap_or(0.0).max(turn.map_or(0.0, |x| x.0));
    let mut rows = vec![events[0]];
    let mut bands: Vec<Vec<Slot>> = vec![];
    for e in events.windows(2) {
        let (a, b, middle) = (e[0], e[1], 0.5 * (e[0] + e[1]));
        const M: usize = 2000;
        let mut acc = vec![0.0];
        for i in 0..M {
            acc.push(acc[i] + (b - a) / M as f64 / width(a + (b - a) * (i as f64 + 0.5) / M as f64));
        }
        // the melting line crosses every pressure between the triple point and its end, so eight bands follow it
        // there
        let line = a.min(b) >= tt.min(last) && a.max(b) <= tt.max(last) && last > 0.0;
        let n = if a == near { 1 } else { (acc[M].ceil() as usize).max(if line { 8 } else { 1 }) };
        use Slot::*;
        let r = if middle < tt || middle < last || melt_top.is_none() { w.melts(middle)?.len() } else { 0 };
        let long: &[Slot] = match (turn.is_some(), middle < tt) {
            (false, true) => &[Steam, Ice, Liquid],
            (false, false) => &[Steam, Liquid, Ice],
            (true, true) => &[Steam, Ice, Over],
            (true, false) if r > 0 || middle < turn.unwrap().0 => &[Steam, Under, Ice, Over],
            (true, false) => &[Steam, Under, Over],
        };
        let count = if long == [Steam, Under, Over] { 3 } else { 2 + r };
        if count > long.len() {
            return Err(format!("at {middle} K the melting line crosses the row {r} times"));
        }
        for i in 1..=n {
            let mut t = b;
            if i < n {
                let x = acc[M] * i as f64 / n as f64;
                let j = acc.iter().position(|&y| y >= x).unwrap();
                t = a + (b - a) * ((j - 1) as f64 + (x - acc[j - 1]) / (acc[j] - acc[j - 1])) / M as f64;
            }
            rows.push(t);
            bands.push(long[..count].to_vec());
        }
    }

    for &t in rows.iter().filter(|&&t| t >= tt && t < tc) {
        w.one_dome(t)?;
    }

    // steam's densities up to the critical one, thin enough for ice's steam on the first row
    let first = 0.1 * w.steam(w.dense_from(o.tmin)?, o.tmin)?;
    let mut thin = vec![if first < o.thin { first } else { o.thin }];
    loop {
        let r = thin[thin.len() - 1];
        let next = r + (r * (o.ratio - 1.0)).min(o.root * r.sqrt()).min(o.step);
        if next + 0.5 * o.step >= w.rc {
            break;
        }
        thin.push(next);
    }
    thin.push(w.rc);
    // the liquid's: the same steps from the critical one, past the densest liquid of any row
    let mut thick = vec![w.rc];
    for (j, band) in bands.iter().enumerate() {
        if band.iter().any(|s| s.phase() == 1) {
            let most = w.top(rows[j])?.max(w.top(rows[j + 1])?);
            while thick[thick.len() - 1] < most {
                thick.push(w.rc + o.step * thick.len() as f64);
            }
        }
    }
    thick.push(w.rc + o.step * thick.len() as f64);

    let mut l =
        Layer { w, o, nodes: vec![], place: HashMap::new(), chains: HashMap::new(), thin, thick, turn, melt_top };
    let mut elements: Vec<Element> = vec![];
    let mut put = |n: [i32; 4], kind: u8, phase: [i8; 3]| elements.push(Element { n, kind, phase, near: [-1; 4] });
    for (j, band) in bands.iter().enumerate() {
        let (a, b) = (l.row(rows[j], band)?, l.row(rows[j + 1], band)?);
        for (k, s) in band.iter().enumerate() {
            for i in 0..a[k].len() - 1 {
                if a[k][i] != a[k][i + 1] || b[k][i] != b[k][i + 1] {
                    put([a[k][i], b[k][i], b[k][i + 1], a[k][i + 1]], 0, [s.phase(), -1, -1]);
                }
            }
            if let Some(next) = band.get(k + 1) {
                let q = [*a[k].last().unwrap(), *b[k].last().unwrap(), b[k + 1][0], a[k + 1][0]];
                if q[0] != q[3] || q[1] != q[2] {
                    put(q, 1, [s.phase(), next.phase(), -1]);
                }
            }
        }
    }
    // the triangle of the three phases, the dense two in the order of falling volume
    let (i, v) = (l.ice(w.pt, tt), l.fluid(w.steam(w.pt, tt)?, tt, Some(w.pt)));
    let q = l.fluid(w.liquid(w.pt, tt)?, tt, Some(w.pt));
    if l.nodes[i as usize][0] > l.nodes[q as usize][0] {
        put([v, i, q, -1], 2, [0, 2, 1]);
    } else {
        put([v, q, i, -1], 2, [0, 1, 2]);
    }
    let mut s = Sheet { nodes: l.nodes, elements, rows, melt_top, melt_turn: turn };
    join(&mut s)?;
    unfolded(&s)?;
    Ok(s)
}
/// The most that the liquid beside its vapour thins from a row to the next, kg/m³.
const THIN: f64 = 16.0;
/// The last row under the critical temperature stands this share of it below.
const CAP: f64 = 3.86e-4;

/// Finds each element's neighbours. A side belongs to two elements at most, and the outline is one closed line.
fn join(s: &mut Sheet) -> Res<()> {
    let mut sides: HashMap<(i32, i32), Vec<(usize, usize)>> = HashMap::new();
    for (e, q) in s.elements.iter().enumerate() {
        let m = if q.kind == 2 { 3 } else { 4 };
        for k in 0..m {
            let (a, b) = (q.n[k], q.n[(k + 1) % m]);
            if a != b {
                sides.entry((a.min(b), a.max(b))).or_default().push((e, k));
            }
        }
    }
    let mut next: HashMap<i32, Vec<i32>> = HashMap::new();
    let mut outline = 0;
    for (&(a, b), w) in &sides {
        match w[..] {
            [_] => {
                outline += 1;
                next.entry(a).or_default().push(b);
                next.entry(b).or_default().push(a);
            }
            [(e, k), (f, l)] => {
                s.elements[e].near[k] = f as i32;
                s.elements[f].near[l] = e as i32;
            }
            _ => return Err(format!("a side of {} elements at {:?}", w.len(), s.nodes[a as usize])),
        }
    }
    if let Some((a, _)) = next.iter().find(|x| x.1.len() != 2) {
        return Err(format!("the outline crosses itself at {:?}", s.nodes[*a as usize]));
    }
    let start = *next.keys().min().unwrap();
    let (mut from, mut at, mut n) = (-1, start, 0);
    loop {
        let z = &next[&at];
        let to = if z[0] == from { z[1] } else { z[0] };
        (from, at, n) = (at, to, n + 1);
        if at == start {
            break;
        }
    }
    if n == outline {
        Ok(())
    } else {
        Err(format!("a hole: the outline has {outline} sides and one closed line of them {n}"))
    }
}

/// Every element has an area, and a four-corner one is not folded.
fn unfolded(s: &Sheet) -> Res<()> {
    for q in &s.elements {
        let c: Vec<[f64; 4]> = q.n.iter().filter(|&&i| i >= 0).map(|&i| s.nodes[i as usize]).collect();
        let area = |i: usize, j: usize, k: usize| {
            (c[j][0] - c[i][0]) * (c[k][1] - c[i][1]) - (c[j][1] - c[i][1]) * (c[k][0] - c[i][0])
        };
        let ok = if q.kind == 2 || q.n[0] == q.n[3] {
            area(0, 1, 2) != 0.0
        } else if q.n[1] == q.n[2] {
            area(0, 1, 3) != 0.0
        } else {
            let y = [area(0, 1, 3), area(1, 2, 0), area(2, 3, 1), area(3, 0, 2)];
            y.iter().all(|x| *x != 0.0 && (*x > 0.0) == (y[0] > 0.0))
        };
        if !ok {
            return Err(format!("an element of phases {:?} is folded, its corners (v, u, T, p) {c:?}", q.phase));
        }
    }
    Ok(())
}

impl Sheet {
    /// The file: `HSHEET05`, the two counts, the nodes, the elements.
    pub fn bytes(&self) -> Vec<u8> {
        let mut b = b"HSHEET05".to_vec();
        b.extend((self.nodes.len() as u32).to_le_bytes());
        b.extend((self.elements.len() as u32).to_le_bytes());
        self.nodes.iter().flatten().for_each(|x| b.extend(x.to_le_bytes()));
        for e in &self.elements {
            e.n.iter().for_each(|x| b.extend(x.to_le_bytes()));
            b.push(e.kind);
            b.extend(e.phase.map(|x| x as u8));
            e.near.iter().for_each(|x| b.extend(x.to_le_bytes()));
        }
        b
    }
}
