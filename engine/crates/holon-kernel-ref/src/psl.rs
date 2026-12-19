//! The bit referee of tier PSL (`engine/kernel/SPEC_PARTNER_SPEED_L.md`): PARTNER-SPEED-1's line L, the selectrons' share
//! of light's static response on HAND-8's F3 carrier (`conformance/unify/PARTNER_SPEED1_STAKE.md`, frozen `b7dc0d4c`).
//!
//! The selectron point at one mode and one momentum: the scalar's `I^sel_phi` by the pair form (derivations item 4) with
//! the time link's charge `ct` a beat, and the link's `I^sel_{A_a}` from the certified four-band point's `V2`, `OUT[g]`,
//! `BACK[g]` (`hand5::vertices5f`, the certified point's operations through its section 3.5), the selectron's frame
//! `kappa = 2 c` and `sin omega = sn` as the certified point's filled band forms `cos Phi` and `sin Phi`. Every operation in
//! the contract's order, the kernel's own `sincos` (`loop1`) and `atan2` (`beat2::atan2_k`, fdlibm on the whole plane: amendment 1), `f64::sqrt`, no `mul_add`.

use crate::{beat2, hand1, hand5, loop1, mass8};
use hand5::M4;
use holon_unify::lorentz::{C, M2};

/// P-K0: `K0 = ts W0`, the Hermitian part dropped (in `psl_mats` only).
pub const SELP_PK0: u32 = 0x01;
/// P-CHARGE: the time link with `ct = 1` a beat in place of `3`.
pub const SELP_PCHARGE: u32 = 0x02;
pub const SELP_MASK: u32 = 0x03;
/// The certified point's plants the tier accepts: HAND-5's P-W2 (the mass undressed), P-WARD's plant.
pub const PLANTS_OK: u32 = hand5::PLANT_PW2;

/// A 2 by 2 complex matrix on the mirror index (the two selectrons).
pub type T2 = [[C; 2]; 2];

fn zc() -> C {
    C::new(0.0, 0.0)
}

/// `(v, s)` of a walk matrix, HAND-1's `$h1_vs`.
fn vs(u: &M2) -> ([f64; 3], f64) {
    let s = 0.5 * (u.m[0][0].re + u.m[1][1].re);
    let v0 = (-0.5) * (u.m[0][1].im + u.m[1][0].im);
    let v1 = 0.5 * (u.m[1][0].re - u.m[0][1].re);
    let v2 = 0.5 * (u.m[1][1].im - u.m[0][0].im);
    ([v0, v1, v2], s)
}

/// The selectron's frame at a mode: `(c, sn) = (cos Phi, sin Phi)` from the walk matrix and the mass.
pub fn cs_of(u: &M2, m: f64) -> (f64, f64) {
    let (v, s) = vs(u);
    let vn = (((v[0] * v[0]) + (v[1] * v[1])) + (v[2] * v[2])).sqrt();
    let (sm, cm) = loop1::sincos(m);
    let a0 = s * sm;
    let c = cm * s;
    let sn = ((a0 * a0) + (vn * vn)).sqrt();
    (c, sn)
}

/// The form's mass at `p` (F0: `(lam / 3) G(p)`; F3, F5: HAND-8's `mass8`), as the certified point forms it.
pub fn mass_at(form: i32, lam: f64, p: [f64; 3]) -> f64 {
    let beat0 = hand1::build_list(0).0;
    if form == 0 {
        let mlam = lam / 3.0;
        mlam * hand1::turn_g_list(&beat0, p)
    } else {
        let hops: Vec<(usize, f64)> = beat0.iter().map(|s| (s.axis, s.alpha)).collect();
        let m8 = mass8::Mass8 { form: form & 0xff, lam, plant_pm0: form & hand5::FORM_PM0 != 0, list: &hops, sincos: loop1::sincos };
        m8.m(p)
    }
}

/// P-BIT: one ulp up.
fn ulp_up(x: f64) -> f64 {
    f64::from_bits(x.to_bits() + 1)
}

fn modes(q: [f64; 3], k: [f64; 3]) -> [[f64; 3]; 3] {
    let mut r = [k, k, k];
    for (g, sg) in [1.0f64, -1.0].iter().enumerate() {
        for i in 0..3 {
            r[1 + g][i] = k[i] + (sg * q[i]);
        }
    }
    r
}

/// The spin trace of a 4 by 4 (mirror block outer, spin inner): `ts[b][b'] = M[2b][2b'] + M[2b+1][2b'+1]`.
pub fn ts(m: &M4) -> T2 {
    let mut t = [[zc(); 2]; 2];
    for b in 0..2 {
        for bp in 0..2 {
            t[b][bp] = m.m[2 * b][2 * bp] + m.m[2 * b + 1][2 * bp + 1];
        }
    }
    t
}

/// `herm(t)[i][j] = 0.5 (t[i][j] + conj t[j][i])`.
pub fn herm(t: &T2) -> T2 {
    let mut r = [[zc(); 2]; 2];
    for i in 0..2 {
        for j in 0..2 {
            r[i][j] = C::new(0.5 * (t[i][j].re + t[j][i].re), 0.5 * (t[i][j].im - t[j][i].im));
        }
    }
    r
}

/// `K1 = 0.5 (ts OUT + (ts BACK)^dagger)`.
pub fn k1_of(out: &M4, back: &M4) -> T2 {
    let (to, tb) = (ts(out), ts(back));
    let mut r = [[zc(); 2]; 2];
    for i in 0..2 {
        for j in 0..2 {
            r[i][j] = C::new(0.5 * (to[i][j].re + tb[j][i].re), 0.5 * (to[i][j].im - tb[j][i].im));
        }
    }
    r
}

/// `tr(K K^dagger)`: from `+0.0`, `(0,0), (0,1), (1,0), (1,1)`, each `re re + im im`.
pub fn hs(t: &T2) -> f64 {
    let mut acc = 0.0f64;
    for i in 0..2 {
        for j in 0..2 {
            acc = acc + ((t[i][j].re * t[i][j].re) + (t[i][j].im * t[i][j].im));
        }
    }
    acc
}

/// The point's output: the integrand and `(c, sn)` at `k`, `kq_0`, `kq_1`.
#[derive(Clone, Copy, Debug)]
pub struct PointOut {
    pub i: f64,
    pub cs: [(f64, f64); 3],
}

/// The time link's charge a beat.
pub fn charge(selp: u32) -> f64 {
    if selp & SELP_PCHARGE != 0 { 1.0 } else { 3.0 }
}

/// SPEC_PARTNER_SPEED_L section 1: the selectron point. `plant_bit` is P-BIT (the referee's own plant).
pub fn psl_point(field: usize, plants: u32, selp: u32, form: i32, lam: f64, q: [f64; 3], k: [f64; 3], plant_bit: bool) -> PointOut {
    assert!(field <= 3 && (plants & !PLANTS_OK) == 0 && (selp & !SELP_MASK) == 0);
    let bump = |m: f64| if plant_bit { ulp_up(m) } else { m };
    if field == 0 {
        let lf = hand1::build_list(0).0;
        let ps = modes(q, k);
        let mut cs = [(0.0, 0.0); 3];
        for (i, p) in ps.iter().enumerate() {
            let u = hand1::walk_matrix(&lf, *p);
            cs[i] = cs_of(&u, bump(mass_at(form, lam, *p)));
        }
        let ct = charge(selp);
        let ct2 = 2.0 * (ct * ct);
        let (ck, snk) = cs[0];
        let t0 = ck / snk;
        let tp = (ck + cs[1].0) / (snk + cs[1].1);
        let tm = (ck + cs[2].0) / (snk + cs[2].1);
        let i = (-ct2) * (t0 - (0.5 * (tp + tm)));
        PointOut { i, cs }
    } else {
        let v = hand5::vertices5f(form, field, plants, lam, q, k);
        let us = [v.uk, v.uq[0], v.uq[1]];
        let ms = [v.mk, v.mq[0], v.mq[1]];
        let mut cs = [(0.0, 0.0); 3];
        for i in 0..3 {
            cs[i] = cs_of(&us[i], bump(ms[i]));
        }
        let tr_k2 = (v.v2.m[0][0].re + v.v2.m[1][1].re) + (v.v2.m[2][2].re + v.v2.m[3][3].re);
        let hs0 = hs(&k1_of(&v.outs[0], &v.backs[0]));
        let hs1 = hs(&k1_of(&v.outs[1], &v.backs[1]));
        let (ck, snk) = cs[0];
        let fp = (-0.5) / snk;
        let dd = |g: usize| {
            let (cg, sng) = cs[1 + g];
            (-(ck + cg)) / (((4.0 * snk) * sng) * (snk + sng))
        };
        let i = ((fp * tr_k2) + ((0.5 * dd(0)) * hs0)) + ((0.5 * dd(1)) * hs1);
        PointOut { i, cs }
    }
}

/// The refusal rule of section 1: `Some` when accepted.
pub fn eval_psl(field: i32, plants: i32, selp: i32, form: i32, lam: f64, q: [f64; 3], k: [f64; 3], plant_bit: bool) -> Option<PointOut> {
    let ok_in = |x: f64| x.abs() < 16.0;
    if !(0..=3).contains(&field) || (plants & !(PLANTS_OK as i32)) != 0 || (selp & !(SELP_MASK as i32)) != 0
        || ![0, 3, 5, 3 | hand5::FORM_PM0, 5 | hand5::FORM_PM0].contains(&form) || !(lam >= 0.0 && lam <= 4.0)
        || !q.iter().chain(k.iter()).all(|&x| ok_in(x)) {
        return None;
    }
    Some(psl_point(field as usize, plants as u32, selp as u32, form, lam, q, k, plant_bit))
}

/// Section 2: the selectron's matrices for the gates.
#[derive(Clone, Copy, Debug)]
pub struct Mats {
    pub k0: T2,
    pub k2: T2,
    pub k1: [T2; 2],
    pub cs: [(f64, f64); 3],
    /// `W0^dagger OUT_0`: at field 0 and `q = 0`, the word's frame in a uniform scalar, `-i c_w 1`.
    pub p: M4,
}

fn adj4(a: &M4) -> M4 {
    let mut r = M4::ZERO;
    for i in 0..4 {
        for j in 0..4 {
            r.m[i][j] = C::new(a.m[j][i].re, -a.m[j][i].im);
        }
    }
    r
}

pub fn psl_mats(field: usize, plants: u32, selp: u32, form: i32, lam: f64, q: [f64; 3], k: [f64; 3], plant_bit: bool) -> Mats {
    assert!(field <= 3 && (plants & !PLANTS_OK) == 0 && (selp & !SELP_MASK) == 0);
    let v = hand5::vertices5f(form, field, plants, lam, q, k);
    let tw = ts(&v.w0k);
    let k0 = if selp & SELP_PK0 != 0 { tw } else { herm(&tw) };
    let k2 = herm(&ts(&v.v2));
    let k1 = [k1_of(&v.outs[0], &v.backs[0]), k1_of(&v.outs[1], &v.backs[1])];
    let us = [v.uk, v.uq[0], v.uq[1]];
    let ms = [v.mk, v.mq[0], v.mq[1]];
    let mut cs = [(0.0, 0.0); 3];
    for i in 0..3 {
        cs[i] = cs_of(&us[i], if plant_bit { ulp_up(ms[i]) } else { ms[i] });
    }
    let p = adj4(&v.w0k).mul4(&v.outs[0]);
    Mats { k0, k2, k1, cs, p }
}

/// Section 2: the instrument's pencil in a uniform `phi`.
#[derive(Clone, Copy, Debug)]
pub struct Pen {
    pub thp: f64,
    pub thm: f64,
    pub c: f64,
    pub sn: f64,
    pub ct: f64,
}

fn cmul(ar: f64, ai: f64, br: f64, bi: f64) -> (f64, f64) {
    ((ar * br) - (ai * bi), (ar * bi) + (ai * br))
}

pub fn psl_pencil(selp: u32, form: i32, lam: f64, phi: f64, k: [f64; 3], plant_bit: bool) -> Pen {
    assert!((selp & !SELP_MASK) == 0);
    let lf = hand1::build_list(0).0;
    let u = hand1::walk_matrix(&lf, k);
    let m = mass_at(form, lam, k);
    let (c, sn) = cs_of(&u, if plant_bit { ulp_up(m) } else { m });
    let ct = charge(selp);
    let (sx, cx) = loop1::sincos(ct * phi);
    let zp = cmul(cx, sx, c, sn);
    let zm = cmul(cx, sx, c, -sn);
    Pen { thp: beat2::atan2_k(zp.1, zp.0), thm: beat2::atan2_k(zm.1, zm.0), c, sn, ct }
}
