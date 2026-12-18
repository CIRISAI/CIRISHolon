//! PRICE-FORM-2 (`conformance/unify/PRICE_FORM2_STAKE.md`, frozen at c71748fd): the estimator, its error, the model
//! gates, the branch and the synthetic plants. Pure functions on cell values; the cells are the GPU-native kernel's
//! records (`conformance/unify/price_form2/runs/`), read by `examples/price_form2.rs`.
//!
//! A cell value is the three axes' `PV_j` (`I` units). Names: rows `A<m>`, `B<m>`, `C<m>`; the arm base `As<m>`; ST
//! `ST2`, `ST4`, `ST8` (`fac = 1/2, 1/4, 1/8`); IN `IN025_8`, `IN025_12`, `IN025_16`, `IN0125_6`, `IN0125_10`; DIR
//! `DIR8_<m>`, `DIR10_<m>`; W `W8_<m>`, `W10_<m>`; CORE `CORE1_3`, `CORE1_4` (fac 1, inner (0.125, 10); its `1e-5` cell
//! is `IN0125_10`), `CORE4_3/4/5` (fac 1/4, (0.125, 10)), `CORE4b_3/4/5` (fac 1/4, (0.25, 16)); SPLIT `SPLIT18_15`,
//! `SPLIT15_18`.

use std::collections::BTreeMap;
use std::f64::consts::PI;

pub type Cells = BTreeMap<String, [f64; 3]>;

/// `I* = -(16/9) pi ln 3`.
pub fn i_star() -> f64 {
    -(16.0 / 9.0) * PI * 3.0f64.ln()
}
pub fn a_of_i(i: f64) -> f64 {
    -2.0 * i / (PI * 3.0f64.ln())
}
pub const A_STAR: f64 = 32.0 / 9.0;
/// the stake's `E_A = 0.5794762893 E_I`
pub const EA_PER_EI: f64 = 0.5794762893;
pub const E_DEC: f64 = 1e-6;
pub const NU: f64 = 2e-8;
pub const A_PROJ: f64 = 3.55553;

pub fn mean3(v: [f64; 3]) -> f64 {
    (v[0] + v[1] + v[2]) / 3.0
}

/// Depth-Richardson, ratio `1/8`: `R(m, m+3) = I(m+3) + [I(m+3) - I(m)] / 7`.
pub fn rich(i_m: f64, i_m3: f64) -> f64 {
    i_m3 + (i_m3 - i_m) / 7.0
}
/// Aitken: `I3 + d q / (1 - q)`, `d = I3 - I2`, `q = d / (I2 - I1)`. Returns `(q, limit)`.
pub fn aitken(i1: f64, i2: f64, i3: f64) -> (f64, f64) {
    let d = i3 - i2;
    let q = d / (i2 - i1);
    (q, i3 + d * q / (1.0 - q))
}
/// `c1` from two depths: `I(m) = I_inf + c1 2^-m`.
pub fn c1_of(i_m: f64, i_m3: f64, m: i32) -> f64 {
    (i_m - i_m3) / (2f64.powi(-m) - 2f64.powi(-m - 3))
}

/// The quadratic in `rmin` through `(1e-3, I3)`, `(1e-4, I4)`, `(1e-5, I5)` at 0; the line through the last two at 0.
pub fn core_fit(i3: f64, i4: f64, i5: f64) -> (f64, f64) {
    let (x0, x1, x2) = (1e-3, 1e-4, 1e-5);
    let l0 = (x1 * x2) / ((x0 - x1) * (x0 - x2));
    let l1 = (x0 * x2) / ((x1 - x0) * (x1 - x2));
    let l2 = (x0 * x1) / ((x2 - x0) * (x2 - x1));
    let p2 = i3 * l0 + i4 * l1 + i5 * l2;
    let p1 = i5 - (i4 - i5) * x2 / (x1 - x2);
    (p2, p1)
}

#[derive(Clone, Debug, Default)]
pub struct Gate {
    pub name: String,
    pub ok: bool,
    pub detail: String,
}

#[derive(Clone, Debug)]
pub struct Est {
    /// per axis, then the axis mean in slot 3
    pub l_a: [f64; 4],
    pub l_b: [f64; 4],
    pub l_c: [f64; 4],
    pub k: [f64; 4],
    pub k_b: f64,
    pub k_1: f64,
    pub i_hat: [f64; 4],
    pub a_hat: f64,
    pub delta: f64,
    /// `E_T, E_st, E_in, E_dir, E_w, E_core, E_ln, E_add, s_ax`
    pub terms: [f64; 9],
    pub e_i: f64,
    pub e_a: f64,
    pub steps: BTreeMap<&'static str, f64>,
    /// every row's step ratios `q(12,15,18)` and `q(15,18,21)` (row A also `q(9,12,15)`)
    pub ratios: BTreeMap<&'static str, f64>,
    pub model_gates: Vec<Gate>,
}

pub const TERM_NAMES: [&str; 9] = ["E_T", "E_st", "E_in", "E_dir", "E_w", "E_core", "E_ln", "E_add", "s_ax"];

fn get(c: &Cells, n: &str) -> Result<[f64; 3], String> {
    c.get(n).copied().ok_or_else(|| format!("cell {n} absent"))
}
fn gm(c: &Cells, n: &str) -> Result<f64, String> {
    get(c, n).map(mean3)
}

/// Options for the plants: M-ORDER switched off (P5's second clause); calibration mode (no stencil, core, `ln` or axis
/// terms, and the B to C joint step without the stencil step).
#[derive(Clone, Copy, Debug, Default)]
pub struct Opts {
    pub cal: bool,
    pub m_order_off: bool,
}

/// The stake's estimator, its error and the model gates, on P's grid (or, with `opts.cal`, on a calibration channel).
pub fn estimate(c: &Cells, opts: Opts) -> Result<Est, String> {
    let row = |r: &str, m: i32| gm(c, &format!("{r}{m}"));
    let rowv = |r: &str, m: i32| get(c, &format!("{r}{m}"));
    // rung limits, per axis and mean
    let lim = |r: &str| -> Result<[f64; 4], String> {
        let (a, b) = (rowv(r, 18)?, rowv(r, 21)?);
        let mut o = [0.0; 4];
        for j in 0..3 {
            o[j] = rich(a[j], b[j]);
        }
        o[3] = rich(mean3(a), mean3(b));
        Ok(o)
    };
    let l_a = lim("A")?;
    let l_b = lim("B")?;
    let l_c = lim("C")?;
    let mut steps = BTreeMap::new();
    let mut ratios = BTreeMap::new();
    let mut gates = Vec::new();

    // source steps
    let (st_ab, st_bc, st_8) = if opts.cal {
        (0.0, 0.0, 0.0)
    } else {
        let (s2, s4, s8, b12) = (gm(c, "ST2")?, gm(c, "ST4")?, gm(c, "ST8")?, gm(c, "As12")?);
        (s2 - b12, s4 - s2, s8 - s4)
    };
    let as12 = gm(c, "As12")?;
    let in_ab = gm(c, "IN025_12")? - as12;
    let in_bc = gm(c, "IN0125_10")? - gm(c, "IN025_12")?;
    let r_as = rich(gm(c, "As15")?, gm(c, "As18")?);
    let b_of = |arm: &str, k: i32| -> Result<f64, String> {
        Ok(rich(gm(c, &format!("{arm}{k}_15"))?, gm(c, &format!("{arm}{k}_18"))?) - r_as)
    };
    let (dir_ab, dir_bc) = (b_of("DIR", 8)?, b_of("DIR", 10)? - b_of("DIR", 8)?);
    let (w_ab, w_bc) = (b_of("W", 8)?, b_of("W", 10)? - b_of("W", 8)?);
    let core_ab = if opts.cal { 0.0 } else { as12 - row("A", 12)? };
    for (n, v) in [
        ("st_AB", st_ab), ("st_BC", st_bc), ("st_8", st_8), ("in_AB", in_ab), ("in_BC", in_bc), ("dir_AB", dir_ab),
        ("dir_BC", dir_bc), ("w_AB", w_ab), ("w_BC", w_bc), ("core_AB", core_ab),
    ] {
        steps.insert(n, v);
    }

    // core correction
    let (k, k_b, k_1, e_core, core_ratios) = if opts.cal {
        ([0.0; 4], 0.0, 0.0, 0.0, [0.0; 2])
    } else {
        let arm = |p: &str, last: &str| -> Result<([f64; 4], f64, f64), String> {
            let (a3, a4, a5) = (get(c, &format!("{p}_3"))?, get(c, &format!("{p}_4"))?, get(c, last)?);
            let mut kk = [0.0; 4];
            for j in 0..3 {
                kk[j] = core_fit(a3[j], a4[j], a5[j]).0 - a5[j];
            }
            let (p2, p1) = core_fit(mean3(a3), mean3(a4), mean3(a5));
            kk[3] = p2 - mean3(a5);
            let ratio = (mean3(a4) - mean3(a3)) / (mean3(a5) - mean3(a4));
            Ok((kk, (p2 - p1).abs(), ratio))
        };
        let (k, e_core, r4) = arm("CORE4", "CORE4_5")?;
        let (kb, _, r4b) = arm("CORE4b", "CORE4b_5")?;
        let (k1, _, _) = arm("CORE1", "IN0125_10")?;
        (k, kb[3], k1[3], e_core, [r4, r4b])
    };
    let mut i_hat = [0.0; 4];
    for j in 0..4 {
        i_hat[j] = l_c[j] + k[j];
    }
    let a_hat = a_of_i(i_hat[3]);
    let delta = (a_hat - A_STAR).abs();

    // the error
    let r_c1518 = rich(row("C", 15)?, row("C", 18)?);
    let (q_c, ait_c) = aitken(row("C", 15)?, row("C", 18)?, row("C", 21)?);
    let e_t = (l_c[3] - r_c1518).abs().max((ait_c - l_c[3]).abs()).max(2e-8);
    let e_st = st_bc.abs() / 15.0;
    let e_ln = if opts.cal { 0.0 } else { (k_1 - k[3]).abs() / 255.0 };
    let e_add = ((l_c[3] - l_b[3]) - (st_bc + in_bc + dir_bc + w_bc)).abs();
    let s_ax = if opts.cal {
        0.0
    } else {
        let v = &i_hat[0..3];
        v.iter().cloned().fold(f64::MIN, f64::max) - v.iter().cloned().fold(f64::MAX, f64::min)
    };
    let terms = [e_t, e_st, in_bc.abs(), dir_bc.abs(), w_bc.abs(), e_core, e_ln, e_add, s_ax];
    let e_i: f64 = terms.iter().sum();
    let e_a = EA_PER_EI * e_i;
    let _ = q_c;

    // ---- model gates
    // M-ORDER on rows A, B, C: q from (12,15,18) and (15,18,21), |q - 1/8| <= 0.0125
    let mut mo_ok = true;
    let mut mo_det = String::new();
    for r in ["A", "B", "C"] {
        let (q1, _) = aitken(row(r, 12)?, row(r, 15)?, row(r, 18)?);
        let (q2, _) = aitken(row(r, 15)?, row(r, 18)?, row(r, 21)?);
        let key1: &'static str = match r { "A" => "A q(12,15,18)", "B" => "B q(12,15,18)", _ => "C q(12,15,18)" };
        let key2: &'static str = match r { "A" => "A q(15,18,21)", "B" => "B q(15,18,21)", _ => "C q(15,18,21)" };
        ratios.insert(key1, q1);
        ratios.insert(key2, q2);
        let ok = (q1 - 0.125).abs() <= 0.0125 && (q2 - 0.125).abs() <= 0.0125;
        mo_ok &= ok;
        mo_det += &format!("{r}: {q1:.6} {q2:.6} {}; ", if ok { "in" } else { "OUT" });
    }
    if let (Ok(a9), Ok(a12), Ok(a15)) = (row("A", 9), row("A", 12), row("A", 15)) {
        ratios.insert("A q(9,12,15)", aitken(a9, a12, a15).0);
    }
    if let (Ok(b9), Ok(b12), Ok(b15)) = (row("B", 9), row("B", 12), row("B", 15)) {
        ratios.insert("B q(9,12,15)", aitken(b9, b12, b15).0);
    }
    gates.push(Gate {
        name: "M-ORDER".into(),
        ok: mo_ok || opts.m_order_off,
        detail: format!("{mo_det}{}", if opts.m_order_off { "(switched off)" } else { "" }),
    });

    // M-MODE
    let rb = |m: i32| -> Result<f64, String> { Ok(rich(row("B", m)?, row("B", m + 3)?)) };
    let (rb9, rb12, rb15, rb18) = (rb(9)?, rb(12)?, rb(15)?, rb(18)?);
    let (x1, x2, x3) = ((rb18 - rb15).abs(), (rb15 - rb12).abs(), (rb12 - rb9).abs());
    let i1 = x1 < NU || x1 <= 0.5 * x2;
    let i2 = 0.5 * x2 < NU || 0.5 * x2 <= 0.25 * x3;
    let rc12 = rich(row("C", 12)?, row("C", 15)?);
    let (y1, y2) = ((l_c[3] - r_c1518).abs(), (r_c1518 - rc12).abs());
    let i3 = y1 < NU || y1 <= 0.5 * y2;
    gates.push(Gate {
        name: "M-MODE".into(),
        ok: i1 && i2 && i3,
        detail: format!("B: |dR| {x1:.3e} {x2:.3e} {x3:.3e} ({i1}, {i2}); C: {y1:.3e} {y2:.3e} ({i3})"),
    });

    // M-TRIPLE on rows B and C
    let mut mt_ok = true;
    let mut mt_det = String::new();
    for r in ["B", "C"] {
        let v = [
            aitken(row(r, 12)?, row(r, 15)?, row(r, 18)?).1,
            aitken(row(r, 15)?, row(r, 18)?, row(r, 21)?).1,
            rich(row(r, 15)?, row(r, 18)?),
            rich(row(r, 18)?, row(r, 21)?),
            {
                let (a, b) = (rich(row(r, 15)?, row(r, 18)?), rich(row(r, 18)?, row(r, 21)?));
                b + (b - a) / 63.0
            },
        ];
        let sp = v.iter().cloned().fold(f64::MIN, f64::max) - v.iter().cloned().fold(f64::MAX, f64::min);
        let ok = sp <= 5e-7;
        mt_ok &= ok;
        mt_det += &format!("{r}: spread {sp:.3e} ({}); ", if ok { "in" } else { "OUT" });
    }
    gates.push(Gate { name: "M-TRIPLE".into(), ok: mt_ok, detail: mt_det });

    // M-ROW
    let contract = |bc: f64, ab: f64| (bc.abs() < NU && ab.abs() < NU) || bc.abs() <= ab.abs() / 2.0;
    let in16 = gm(c, "IN025_16")?;
    let in10 = gm(c, "IN0125_10")?;
    let agree_in = (in16 - in10).abs() <= in_bc.abs().max(NU);
    let arm_agree = |arm: &str, ab: f64| -> Result<(bool, f64), String> {
        let a = rich(gm(c, &format!("{arm}8_12"))?, gm(c, &format!("{arm}8_15"))?);
        let b = rich(gm(c, &format!("{arm}8_15"))?, gm(c, &format!("{arm}8_18"))?);
        Ok(((a - b).abs() <= (ab.abs() / 2.0).max(NU), (a - b).abs()))
    };
    let (ad, add) = arm_agree("DIR", dir_ab)?;
    let (aw, adw) = arm_agree("W", w_ab)?;
    let (ci, cd, cw) = (contract(in_bc, in_ab), contract(dir_bc, dir_ab), contract(w_bc, w_ab));
    gates.push(Gate {
        name: "M-ROW".into(),
        ok: ci && cd && cw && agree_in && ad && aw,
        detail: format!(
            "contract in {ci} dir {cd} w {cw}; IN(0.25,16)-IN(0.125,10) {:.3e} ({agree_in}); R_DIR8 12/15 vs 15/18 {add:.3e} ({ad}); R_W8 {adw:.3e} ({aw})",
            in16 - in10
        ),
    });

    if !opts.cal {
        // M-ST
        let (r1, r2) = (st_bc / st_ab, st_8 / st_bc);
        let inb = |r: f64| (1.0 / 24.0..=1.0 / 12.0).contains(&r);
        let ok = st_ab.abs() < NU || (inb(r1) && inb(r2));
        ratios.insert("st_BC/st_AB", r1);
        ratios.insert("st_8/st_BC", r2);
        gates.push(Gate { name: "M-ST".into(), ok, detail: format!("st_BC/st_AB {r1:.5}, st_8/st_BC {r2:.5}") });
        // M-CORE
        let rin = |r: f64| (8.0..=12.5).contains(&r);
        let kk = (k[3] - k_b).abs();
        let ok = rin(core_ratios[0]) && rin(core_ratios[1]) && kk <= e_core.max(NU);
        ratios.insert("core ratio (0.125,10)", core_ratios[0]);
        ratios.insert("core ratio (0.25,16)", core_ratios[1]);
        gates.push(Gate {
            name: "M-CORE".into(),
            ok,
            detail: format!("ratios {:.4} {:.4}; |K - K'| {kk:.3e} against max(E_core {e_core:.3e}, nu)", core_ratios[0], core_ratios[1]),
        });
        // M-ADD
        let lhs = ((l_b[3] - l_a[3]) - (st_ab + in_ab + dir_ab + w_ab + core_ab)).abs();
        let bar = (0.05 * (l_b[3] - l_a[3]).abs()).max(5e-7);
        gates.push(Gate { name: "M-ADD".into(), ok: lhs <= bar, detail: format!("{lhs:.3e} against {bar:.3e}") });
    }

    Ok(Est { l_a, l_b, l_c, k, k_b, k_1, i_hat, a_hat, delta, terms, e_i, e_a, steps, ratios, model_gates: gates })
}

#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Branch {
    NotRead,
    NotPinned,
    Is329,
    Not329,
}
impl Branch {
    pub fn name(&self) -> &'static str {
        match self {
            Branch::NotRead => "NOT READ",
            Branch::NotPinned => "NOT-PINNED",
            Branch::Is329 => "IS-32/9",
            Branch::Not329 => "NOT-32/9",
        }
    }
}

/// Exactly one branch, in the stake's order. `instrument_ok`: every instrument gate green.
pub fn branch(instrument_ok: bool, e: &Est) -> Branch {
    let model_ok = e.model_gates.iter().all(|g| g.ok);
    if !instrument_ok {
        Branch::NotRead
    } else if !model_ok || (e.delta <= e.e_a && e.e_a > E_DEC) || (e.e_a < e.delta && e.delta <= 2.0 * e.e_a) {
        Branch::NotPinned
    } else if e.delta <= e.e_a {
        Branch::Is329
    } else {
        Branch::Not329
    }
}

/// G-CAL2 on one channel: `|L_C - exact| <= E^cal` and `<= 1.7257e-6 max(1, |c1^cal| / 0.6366)`. Returns (ok, L_C,
/// E^cal, c1^cal, |L_C - exact|, the estimate).
pub fn gcal2(c: &Cells, exact: f64, opts: Opts) -> Result<(bool, f64, f64, f64, f64, Est), String> {
    let e = estimate(c, Opts { cal: true, ..opts })?;
    let c1 = c1_of(gm(c, "A12")?, gm(c, "A15")?, 12);
    let dev = (e.l_c[3] - exact).abs();
    let bar2 = 1.7257e-6 * (c1.abs() / 0.6366).max(1.0);
    let model_ok = e.model_gates.iter().all(|g| g.ok);
    Ok((dev <= e.e_i && dev <= bar2 && model_ok, e.l_c[3], e.e_i, c1, dev, e))
}

/// The R1 to R3 held-out check on one row: `R(15, 18)` against the depth-21 value, within `E_T` formed from depths up
/// to 18. Returns `(R(15,18), I(21), R(18,21), E_T18, |R(15,18) - I(21)|, |R(15,18) - R(18,21)|)`.
pub fn heldout(i12: f64, i15: f64, i18: f64, i21: f64) -> (f64, f64, f64, f64, f64, f64) {
    let r1518 = rich(i15, i18);
    let r1215 = rich(i12, i15);
    let ait = aitken(i12, i15, i18).1;
    let et = (r1518 - r1215).abs().max((ait - r1518).abs()).max(2e-8);
    let r1821 = rich(i18, i21);
    (r1518, i21, r1821, et, (r1518 - i21).abs(), (r1518 - r1821).abs())
}

/// The controls (d6, d7, d9): `I_hat = R_C(15,18) + K`, `E^ctrl = |R_B(18,21) - R_B(15,18)| + |R_C(15,18) - R_B(15,18)
/// - st_BC| + |st_BC|/15 + E_core + s_ax`. Returns `(A_hat, E^ctrl in A, I_hat, E^ctrl in I)`.
pub fn control(c: &Cells) -> Result<(f64, f64, f64, f64), String> {
    let g = |n: &str| gm(c, n);
    let rb1518 = rich(g("B15")?, g("B18")?);
    let rb1821 = rich(g("B18")?, g("B21")?);
    let rc = rich(g("C15")?, g("C18")?);
    let st_bc = g("ST4")? - g("ST2")?;
    let (a3, a4, a5) = (get(c, "CORE4_3")?, get(c, "CORE4_4")?, get(c, "CORE4_5")?);
    let (p2, p1) = core_fit(mean3(a3), mean3(a4), mean3(a5));
    let k = p2 - mean3(a5);
    let (c15, c18) = (get(c, "C15")?, get(c, "C18")?);
    let mut ih = [0.0; 3];
    for j in 0..3 {
        ih[j] = rich(c15[j], c18[j]) + core_fit(a3[j], a4[j], a5[j]).0 - a5[j];
    }
    let s_ax = ih.iter().cloned().fold(f64::MIN, f64::max) - ih.iter().cloned().fold(f64::MAX, f64::min);
    let e = (rb1821 - rb1518).abs() + (rc - rb1518 - st_bc).abs() + st_bc.abs() / 15.0 + (p2 - p1).abs() + s_ax;
    let i_hat = rc + k;
    Ok((a_of_i(i_hat), EA_PER_EI * e, i_hat, e))
}

/// The nearest `p/q` with `q <= qmax` to `x`: `(p, q, |x - p/q|)`.
pub fn nearest_rational(x: f64, qmax: i64) -> (i64, i64, f64) {
    let mut best = (0, 1, f64::MAX);
    for q in 1..=qmax {
        let p = (x * q as f64).round() as i64;
        let d = (x - p as f64 / q as f64).abs();
        if d < best.2 {
            best = (p, q, d);
        }
    }
    best
}

/// G-ORDER: the four commits (amendment, freeze, row-A record, PRICE-FORM-1's branch banked) and the first
/// PRICE-FORM-2 cell beyond row A, as unix times, strictly in that order.
pub fn g_order(amend: i64, freeze: i64, row_a: i64, pf1_banked: i64, first_beyond: i64) -> bool {
    amend < freeze && freeze < row_a && row_a <= pf1_banked && pf1_banked < first_beyond
}

// ------------------------------------------------------------------ synthetic cells (plants P6 to P10, P13, P15, P16, P18)

/// The model D1 to D5 with its floors; every setting's error as the stake writes it.
#[derive(Clone, Debug)]
pub struct Synth {
    pub limit: f64,
    pub c2: f64,
    /// stencil `S fac^4`
    pub s: f64,
    /// dropped core content `a1 rmin + a2 rmin^2`
    pub a1: f64,
    pub a2: f64,
    /// a second depth mode: `(ratio per 3 depths, tail at depth 15)`
    pub mode2: Option<(f64, f64)>,
    /// row C's depth ratio replaced (P18)
    pub q_c: Option<f64>,
    /// the inner arm not contracting (P10)
    pub in_flat: bool,
    /// CORE arms at inner order 6 with D7's panel-width error (P16)
    pub core_order6: bool,
    /// one axis of row C raised (P13)
    pub axis_c: f64,
}
impl Synth {
    pub fn p7() -> Synth {
        Synth { limit: i_star(), c2: 0.1, s: 2e-10, a1: 0.7, a2: -3.0, mode2: None, q_c: None, in_flat: false, core_order6: false, axis_c: 0.0 }
    }
    fn c1(ngd: i32, ngw: i32) -> f64 {
        0.6366 - 0.01 * (ngd - 6) as f64 - 0.005 * (ngw - 6) as f64
    }
    fn inner(&self, panel: f64, ngi: i32, rmin: f64) -> f64 {
        if self.core_order6 && ngi == 6 {
            // D7: order 6, the last panel's width moves with rmin
            let npan = ((0.0 - rmin.ln()) / panel).ceil();
            let w = -rmin.ln() / npan;
            return 3e-5 * (w / panel).powi(12) * if panel < 0.2 { 0.023 } else { 1.0 };
        }
        let base = match (panel == 0.25, ngi) {
            (true, 6) => 3e-5,
            (true, 8) => 1e-6,
            (true, 12) => 1.2e-9,
            (true, 16) => 1e-13,
            (false, 6) => 7e-7,
            (false, 10) => 1e-13,
            _ => 0.0,
        };
        if self.in_flat && !(panel == 0.25) && ngi == 10 {
            // in_BC = in_AB: (0.125, 10) sits as far below (0.25, 12) as (0.25, 12) below (0.25, 6)
            return 2.0 * 1.2e-9 - 3e-5;
        }
        base
    }
    fn dirw(ng: i32) -> f64 {
        match ng {
            6 => 2e-7,
            8 => 3e-10,
            _ => 1e-13,
        }
    }
    /// one cell at `(m_dir, ng_dir, panel, ng_in, m_w, ng_w, rmin, fac)`; `row_c` marks row C (P18, P13)
    pub fn cell(&self, md: i32, ngd: i32, panel: f64, ngi: i32, mw: i32, ngw: i32, rmin: f64, fac: f64, row_c: bool) -> [f64; 3] {
        let m = md.min(mw);
        let depth = if row_c && self.q_c.is_some() {
            let q = self.q_c.unwrap();
            Self::c1(ngd, ngw) * 2f64.powi(-12) * q.powf((m - 12) as f64 / 3.0)
        } else {
            Self::c1(ngd, ngw) * 0.5 * (2f64.powi(-md) + 2f64.powi(-mw)) + self.c2 * 4f64.powi(-m)
        };
        let mode2 = self.mode2.map_or(0.0, |(r, t)| t * r.powf((m - 15) as f64 / 3.0));
        let v = self.limit + depth + mode2 + self.s * fac.powi(4) + self.inner(panel, ngi, rmin) + Self::dirw(ngd) + Self::dirw(ngw)
            - (self.a1 * rmin + self.a2 * rmin * rmin);
        let ax = if row_c { self.axis_c } else { 0.0 };
        [v + 1e-13 + ax, v - 1e-13, v]
    }
    /// every cell of P's grid
    pub fn grid(&self) -> Cells {
        let mut c = Cells::new();
        let mut put = |n: String, v: [f64; 3]| {
            c.insert(n, v);
        };
        for m in [9, 12, 15, 18, 21] {
            put(format!("A{m}"), self.cell(m, 6, 0.25, 6, m, 6, 1e-6, 1.0, false));
            put(format!("B{m}"), self.cell(m, 8, 0.25, 12, m, 8, 1e-5, 0.5, false));
        }
        for m in [12, 15, 18, 21] {
            put(format!("C{m}"), self.cell(m, 10, 0.125, 10, m, 10, 1e-5, 0.25, true));
        }
        for m in [12, 15, 18] {
            put(format!("As{m}"), self.cell(m, 6, 0.25, 6, m, 6, 1e-5, 1.0, false));
            put(format!("DIR8_{m}"), self.cell(m, 8, 0.25, 6, m, 6, 1e-5, 1.0, false));
            put(format!("W8_{m}"), self.cell(m, 6, 0.25, 6, m, 8, 1e-5, 1.0, false));
        }
        for m in [15, 18] {
            put(format!("DIR10_{m}"), self.cell(m, 10, 0.25, 6, m, 6, 1e-5, 1.0, false));
            put(format!("W10_{m}"), self.cell(m, 6, 0.25, 6, m, 10, 1e-5, 1.0, false));
        }
        for (k, f) in [(2, 0.5), (4, 0.25), (8, 0.125)] {
            put(format!("ST{k}"), self.cell(12, 6, 0.25, 6, 12, 6, 1e-5, f, false));
        }
        for (n, p, g) in [("IN025_8", 0.25, 8), ("IN025_12", 0.25, 12), ("IN025_16", 0.25, 16), ("IN0125_6", 0.125, 6), ("IN0125_10", 0.125, 10)] {
            put(n.into(), self.cell(12, 6, p, g, 12, 6, 1e-5, 1.0, false));
        }
        let (pa, ga, pb, gb) = if self.core_order6 { (0.125, 6, 0.25, 6) } else { (0.125, 10, 0.25, 16) };
        for (k, r) in [(3, 1e-3), (4, 1e-4), (5, 1e-5)] {
            put(format!("CORE4_{k}"), self.cell(12, 6, pa, ga, 12, 6, r, 0.25, false));
            put(format!("CORE4b_{k}"), self.cell(12, 6, pb, gb, 12, 6, r, 0.25, false));
            if k < 5 {
                put(format!("CORE1_{k}"), self.cell(12, 6, 0.125, 10, 12, 6, r, 1.0, false));
            }
        }
        c
    }
}
