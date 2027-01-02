//! Bit-for-bit referee of the HAND-5 kernel fragment (`engine/kernel/SPEC_HAND5.md`, stage A): the four-band integrand
//! `holon_unify::hand5::pol_integrand_f` at one point, with HAND-1's bit referee (`crate::hand1`) for the two lists' parts,
//! the kernel's own `sin` and `cos` (`loop1::sincos`), `f64::sqrt`, and no `mul_add`. Every sum and product follows the
//! binding operation order of SPEC_HAND5 section 3.

use crate::hand1;
use crate::loop1;
use holon_unify::lorentz::{C, M2};

/// P-W2: the mass undressed.
pub const PLANT_PW2: u32 = 0x01;
/// P-W3: the pair sum of `E`'s contact term left out.
pub const PLANT_PW3: u32 = 0x02;
/// P-W5: `m = mlam G + mlam`.
pub const PLANT_PW5: u32 = 0x04;
/// P-W8: the partner's scalar vertices as the adjoints of the thing's.
pub const PLANT_PW8: u32 = 0x08;
/// REV (SPEC_HAND5_AMEND1): the reversed carrier.
pub const CARRIER_REV: u32 = 0x10;
/// P-W10: the reversed carrier with `beat_rev_list()`'s matrix in both blocks.
pub const PLANT_PW10: u32 = 0x20;
pub const PLANT_MASK5: u32 = 0x3f;
/// HAND-8's P-M0 (`SPEC_HAND8_MASS_AMEND1.md`): bit `0x100` of the form word, the form's argument scaled by `1 + 1e-6`.
pub const FORM_PM0: i32 = 0x100;

const ZC: C = C { re: 0.0, im: 0.0 };

fn exp_i(t: f64) -> C {
    let (sn, cs) = loop1::sincos(t);
    C::new(cs, sn)
}

fn conj(z: C) -> C {
    C::new(z.re, -z.im)
}

/// A 4 by 4 complex matrix, index `2 b + s`.
#[derive(Clone, Copy, Debug)]
pub struct M4 {
    pub m: [[C; 4]; 4],
}

impl M4 {
    pub const ZERO: M4 = M4 { m: [[ZC; 4]; 4] };
    pub fn id() -> M4 {
        let mut r = M4::ZERO;
        for i in 0..4 {
            r.m[i][i] = C::ONE;
        }
        r
    }
    pub fn mul4(&self, b: &M4) -> M4 {
        let mut r = M4::ZERO;
        for i in 0..4 {
            for j in 0..4 {
                let mut acc = ZC;
                for l in 0..4 {
                    acc = acc + self.m[i][l] * b.m[l][j];
                }
                r.m[i][j] = acc;
            }
        }
        r
    }
    pub fn add4(&self, b: &M4) -> M4 {
        let mut r = *self;
        for i in 0..4 {
            for j in 0..4 {
                r.m[i][j] = self.m[i][j] + b.m[i][j];
            }
        }
        r
    }
    pub fn sub4(&self, b: &M4) -> M4 {
        let mut r = *self;
        for i in 0..4 {
            for j in 0..4 {
                r.m[i][j] = self.m[i][j] - b.m[i][j];
            }
        }
        r
    }
    pub fn sc4(&self, c: C) -> M4 {
        let mut r = *self;
        for i in 0..4 {
            for j in 0..4 {
                r.m[i][j] = self.m[i][j] * c;
            }
        }
        r
    }
    pub fn tr4m(&self) -> C {
        ((self.m[0][0] + self.m[1][1]) + self.m[2][2]) + self.m[3][3]
    }
}

fn trp(a: &M4, b: &M4, c: &M4, d: &M4) -> C {
    a.mul4(b).mul4(c).mul4(d).tr4m()
}

fn bdiag(x: &M2, y: &M2) -> M4 {
    let mut r = M4::ZERO;
    for i in 0..2 {
        for j in 0..2 {
            r.m[i][j] = x.m[i][j];
            r.m[2 + i][2 + j] = y.m[i][j];
        }
    }
    r
}

fn kron(t: &[[C; 2]; 2], s: &M2) -> M4 {
    let mut r = M4::ZERO;
    for b in 0..2 {
        for bp in 0..2 {
            for i in 0..2 {
                for j in 0..2 {
                    r.m[2 * b + i][2 * bp + j] = t[b][bp] * s.m[i][j];
                }
            }
        }
    }
    r
}

fn cs4(c: C, s: C) -> M4 {
    let mut r = M4::ZERO;
    let mis = s * C::new(0.0, -1.0);
    for i in 0..4 {
        r.m[i][i] = c;
    }
    for t in 0..2 {
        r.m[t][2 + t] = mis;
        r.m[2 + t][t] = mis;
    }
    r
}

fn adj2(x: &M2) -> M2 {
    let mut r = M2::ZERO;
    for i in 0..2 {
        for j in 0..2 {
            r.m[i][j] = conj(x.m[j][i]);
        }
    }
    r
}

fn phi1(z: f64) -> C {
    if z.abs() < 1e-3 {
        let z2 = z * z;
        C::new((1.0 - (z2 / 6.0)) + ((z2 * z2) / 120.0), (z / 2.0) - ((z * z2) / 24.0))
    } else {
        (exp_i(z) - C::ONE) * C::new(0.0, (-1.0) / z)
    }
}

fn phi2(z: f64) -> C {
    if z.abs() < 1e-2 {
        let z2 = z * z;
        C::new((1.0 - (z2 / 12.0)) + ((z2 * z2) / 360.0), (z / 3.0) - ((z * z2) / 60.0))
    } else {
        let iz = C::new(0.0, z);
        ((exp_i(z) - C::ONE) - iz) * (iz * iz).inv().scale(2.0)
    }
}

fn e1(h: f64, x: f64, y: f64) -> C {
    (exp_i(h * x) * C::new(0.0, h)) * phi1(h * (y - x))
}

fn e2(h: f64, x: f64, y: f64) -> C {
    (exp_i(h * x) * C::new((-(h * h)) / 2.0, 0.0)) * phi2(h * (y - x))
}

fn fof(dp: C, dm: C) -> M4 {
    cs4((dp + dm).scale(0.5), (dp - dm) * C::new(0.0, -0.5))
}

fn fval(x: f64) -> M4 {
    fof(exp_i(0.5 * x), exp_i((-0.5) * x))
}
fn fd1(x: f64, y: f64) -> M4 {
    fof(e1(0.5, x, y), e1(-0.5, x, y))
}
fn fd2(x: f64, y: f64) -> M4 {
    fof(e2(0.5, x, y), e2(-0.5, x, y))
}

fn add3(a: [f64; 3], b: [f64; 3]) -> [f64; 3] {
    [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
}
fn neg3(a: [f64; 3]) -> [f64; 3] {
    [-a[0], -a[1], -a[2]]
}
fn scl3(s: f64, a: [f64; 3]) -> [f64; 3] {
    [s * a[0], s * a[1], s * a[2]]
}

struct Mass {
    mlam: f64,
    plants: u32,
    beat: Vec<hand1::Sub>,
    /// HAND-8's form (`SPEC_HAND8_MASS.md`): `0` HAND-5's mass, `3` or `5` through [`crate::mass8`]
    form: i32,
    lam: f64,
    hops: Vec<(usize, f64)>,
    /// HAND-9's referee switches (never in a kernel)
    kplants: crate::kept9::KeptPlants,
}

fn sincos_l1(x: f64) -> (f64, f64) {
    loop1::sincos(x)
}

impl Mass {
    fn m8(&self) -> crate::mass8::Mass8<'_> {
        crate::mass8::Mass8 { form: self.form & 0xff, lam: self.lam, plant_pm0: self.form & FORM_PM0 != 0, list: &self.hops, sincos: sincos_l1 }
    }
    /// HAND-9 (`SPEC_HAND9_MASS.md`): forms `9`, `10`, `11`, P-K0 as bit `0x100`.
    fn k9(&self) -> Option<crate::kept9::Kept9<'_>> {
        let f = self.form & 0xff;
        if f >= 9 {
            Some(crate::kept9::Kept9 { form: f, lam: self.lam, plant_pk0: self.form & FORM_PM0 != 0, plants: self.kplants, list: &self.hops, sincos: sincos_l1 })
        } else {
            None
        }
    }
    fn m(&self, p: [f64; 3]) -> f64 {
        if let Some(k) = self.k9() {
            return k.m(p);
        }
        if self.form != 0 {
            return self.m8().m(p);
        }
        let g = hand1::turn_g_list(&self.beat, p);
        let x = self.mlam * g;
        if self.plants & PLANT_PW5 != 0 {
            x + self.mlam
        } else {
            x
        }
    }
    fn m1(&self, a: usize, qq: [f64; 3], p: [f64; 3]) -> f64 {
        if self.plants & PLANT_PW2 != 0 {
            return 0.0;
        }
        if let Some(k) = self.k9() {
            return k.m1(a, qq, p);
        }
        if self.form != 0 {
            return self.m8().m1(a, qq, p);
        }
        let c = p[a] + (0.5 * qq[a]);
        let mut acc = 0.0f64;
        for s in self.beat.iter().filter(|s| s.axis == a) {
            let tw = 2.0 * s.alpha;
            let (sn, _) = loop1::sincos(tw * c);
            acc = acc + (tw * sn);
        }
        (-self.mlam) * acc
    }
    fn m2(&self, a: usize, l: [f64; 3], p: [f64; 3]) -> f64 {
        if self.plants & PLANT_PW2 != 0 {
            return 0.0;
        }
        if let Some(k) = self.k9() {
            return k.m2(a, l, p);
        }
        if self.form != 0 {
            return self.m8().m2(a, l, p);
        }
        let mut acc = 0.0f64;
        for s in self.beat.iter().filter(|s| s.axis == a) {
            let tw = 2.0 * s.alpha;
            let (_, cs) = loop1::sincos(tw * p[a]);
            acc = acc + ((tw * tw) * cs);
        }
        self.mlam * acc
    }
}

fn vs_of(m: &M2) -> ([f64; 3], f64) {
    let s = 0.5 * (m.m[0][0].re + m.m[1][1].re);
    let v0 = (-0.5) * (m.m[0][1].im + m.m[1][0].im);
    let v1 = 0.5 * (m.m[1][0].re - m.m[0][1].re);
    let v2 = 0.5 * (m.m[1][1].im - m.m[0][0].im);
    ([v0, v1, v2], s)
}

/// SPEC_HAND5 section 3.6.
fn filled(m: f64, u: &M2) -> (M4, C) {
    let (v, s) = vs_of(u);
    let vn = (((v[0] * v[0]) + (v[1] * v[1])) + (v[2] * v[2])).sqrt();
    let n = if vn > 1e-14 { [v[0] / vn, v[1] / vn, v[2] / vn] } else { [0.0, 0.0, 1.0] };
    let (sm, cm) = loop1::sincos(m);
    let mut ns = M2::ZERO;
    for a in 0..3 {
        ns = ns.add(M2::sigma(a).sc(C::new(n[a], 0.0)));
    }
    let mut pf = M4::ZERO;
    let mut an = 0.0;
    for sg in [1.0f64, -1.0] {
        let ps = M2::id().add(ns.sc(C::new(sg, 0.0))).sc(C::new(0.5, 0.0));
        let a0 = s * sm;
        let a2 = sg * vn;
        an = ((a0 * a0) + (a2 * a2)).sqrt();
        let (u0, u2) = if an > 1e-14 { (a0 / an, a2 / an) } else { (0.0, sg) };
        let t = [
            [C::new(0.5 * (1.0 - u2), 0.0), C::new((-0.5) * u0, 0.0)],
            [C::new((-0.5) * u0, 0.0), C::new(0.5 * (1.0 + u2), 0.0)],
        ];
        pf = pf.add4(&kron(&t, &ps));
    }
    (pf, C::new(cm * s, an))
}

/// SPEC_HAND5 section 3: the integrand at one point.
pub fn pol_integrand5(field: usize, plants: u32, lam: f64, q: [f64; 3], k: [f64; 3]) -> [f64; 2] {
    assert!((plants & !PLANT_MASK5) == 0);
    pol_integrand5f(0, field, plants, lam, q, k)
}

/// The accepted form words: HAND-8's `{0, 3, 5}` and HAND-9's `{9, 10, 11}`, each nonzero one with bit `0x100`.
pub fn form_ok(form: i32) -> bool {
    let f = form & !FORM_PM0;
    [0, 3, 5, 9, 10, 11].contains(&f) && !(f == 0 && form != 0)
}

/// HAND-8 (`SPEC_HAND8_MASS.md`): the integrand with the form `form` in `{0, 3, 5}`; `form = 0` is [`pol_integrand5`] bit for bit.
pub fn pol_integrand5f(form: i32, field: usize, plants: u32, lam: f64, q: [f64; 3], k: [f64; 3]) -> [f64; 2] {
    pol_integrand5f_g(form, field, plants, lam, q, k, [0, 1, 2], crate::kept9::KeptPlants::default())
}

/// The forward and reversed lists with the beat's frames in the time order `frames` (base time frames; `[0, 1, 2]` is
/// `build_list(0)` and `build_list(1)` exactly; `[r, r + 1, r + 2] mod 3` the beat started `r` frames later).
pub fn lists_frames(frames: [usize; 3]) -> ((Vec<hand1::Sub>, Vec<usize>), (Vec<hand1::Sub>, Vec<usize>)) {
    if frames == [0, 1, 2] {
        return (hand1::build_list(0), hand1::build_list(1));
    }
    let base = hand1::build_list(0).0;
    // matrix frame j of the base is time frame 2 - j
    let tf = |i: usize| -> Vec<hand1::Sub> { base[5 * (2 - i)..5 * (2 - i) + 5].to_vec() };
    let mut fw = Vec::with_capacity(15);
    let mut rv = Vec::with_capacity(15);
    for j in 0..3 {
        for s in tf(frames[2 - j]) {
            fw.push(hand1::Sub { axis: s.axis, alpha: s.alpha, frame: j });
        }
    }
    for j in 0..3 {
        for s in tf(frames[j]) {
            rv.push(hand1::Sub { axis: s.axis, alpha: s.alpha, frame: 2 - j });
        }
    }
    ((fw, vec![0, 5, 10]), (rv, vec![0, 5, 10]))
}

/// HAND-9's referee gates (G-K3, P-K3, and the referee's switches): [`pol_integrand5f`] on the beat with its frames in time
/// order `frames` and the kept form's switches `kp`.
pub fn pol_integrand5f_g(form: i32, field: usize, plants: u32, lam: f64, q: [f64; 3], k: [f64; 3], frames: [usize; 3], kp: crate::kept9::KeptPlants) -> [f64; 2] {
    assert!(field <= 3 && (plants & !PLANT_MASK5) == 0 && form_ok(form));
    let rev = plants & (CARRIER_REV | PLANT_PW10) != 0;
    let (fwd, bwd) = lists_frames(frames);
    let ((lf, sf), (lr, sr)) = if rev { (bwd, fwd.clone()) } else { (fwd.clone(), bwd) };
    let beat0 = fwd.0;
    let mut hops: Vec<(usize, f64)> = beat0.iter().map(|s| (s.axis, s.alpha)).collect();
    if kp.rev {
        hops.reverse();
    }
    let mass = Mass { mlam: lam / 3.0, plants, beat: beat0, form, lam, hops, kplants: kp };
    let sgs = [1.0f64, -1.0];
    let qs: Vec<[f64; 3]> = sgs.iter().map(|&sg| scl3(sg, q)).collect();
    let kq: Vec<[f64; 3]> = (0..2).map(|g| add3(k, qs[g])).collect();
    let nqs: Vec<[f64; 3]> = (0..2).map(|g| neg3(qs[g])).collect();

    // 3.1
    let d2t = hand1::pol_d2(&lf, &sf, field, q, k, 0);
    let out_t: Vec<M2> = (0..2).map(|g| hand1::pol_v1(&lf, &sf, field, qs[g], k, 0)).collect();
    let back_t: Vec<M2> = (0..2).map(|g| hand1::pol_v1(&lf, &sf, field, nqs[g], kq[g], 0)).collect();
    let (qr, kr) = (neg3(q), neg3(k));
    let qsr: Vec<[f64; 3]> = sgs.iter().map(|&sg| scl3(sg, qr)).collect();
    let kqr: Vec<[f64; 3]> = (0..2).map(|g| add3(kr, qsr[g])).collect();
    let d2r = hand1::pol_d2(&lr, &sr, field, qr, kr, 0);
    let out_r: Vec<M2> = (0..2).map(|g| hand1::pol_v1(&lr, &sr, field, qsr[g], kr, 0)).collect();
    let back_r: Vec<M2> = (0..2).map(|g| hand1::pol_v1(&lr, &sr, field, neg3(qsr[g]), kqr[g], 0)).collect();
    let uk = hand1::walk_matrix(&lf, k);
    let uq: Vec<M2> = (0..2).map(|g| hand1::walk_matrix(&lf, kq[g])).collect();

    // 3.2
    let minus = C::new(-1.0, 0.0);
    let (out_m, back_m, d2m): (Vec<M2>, Vec<M2>, M2) = if plants & PLANT_PW10 != 0 {
        (out_t.clone(), back_t.clone(), d2t)
    } else if field == 0 {
        if plants & PLANT_PW8 != 0 {
            ((0..2).map(|g| adj2(&back_t[g])).collect(), (0..2).map(|g| adj2(&out_t[g])).collect(), adj2(&d2t))
        } else {
            (out_r.clone(), back_r.clone(), d2r)
        }
    } else {
        ((0..2).map(|g| out_r[g].sc(minus)).collect(), (0..2).map(|g| back_r[g].sc(minus)).collect(), d2r)
    };
    let both = plants & PLANT_PW10 != 0;
    let pblock = |u: &M2| if both { *u } else { adj2(u) };
    let dk = bdiag(&uk, &pblock(&uk));
    let dq: Vec<M4> = (0..2).map(|g| bdiag(&uq[g], &pblock(&uq[g]))).collect();
    let dd2 = bdiag(&d2t, &d2m);
    let d_o: Vec<M4> = (0..2).map(|g| bdiag(&out_t[g], &out_m[g])).collect();
    let d_b: Vec<M4> = (0..2).map(|g| bdiag(&back_t[g], &back_m[g])).collect();

    // 3.3 and 3.4
    let mk = mass.m(k);
    let mq: Vec<f64> = (0..2).map(|g| mass.m(kq[g])).collect();
    let ek = fval(mk);
    let eq: Vec<M4> = (0..2).map(|g| fval(mq[g])).collect();
    let (e2k, eo, eb): (M4, Vec<M4>, Vec<M4>) = if field == 0 {
        (M4::ZERO, vec![M4::ZERO; 2], vec![M4::ZERO; 2])
    } else {
        let a = field - 1;
        let e1f = |qq: [f64; 3], p: [f64; 3]| {
            let pq = add3(p, qq);
            fd1(mass.m(p), mass.m(pq)).sc4(C::new(mass.m1(a, qq, p), 0.0))
        };
        let mut e2k = fd1(mk, mk).sc4(C::new(mass.m2(a, qs[0], k), 0.0));
        if plants & PLANT_PW3 == 0 {
            for g in 0..2 {
                let pq = add3(k, qs[g]);
                let bk = mass.m1(a, nqs[g], pq);
                let ou = mass.m1(a, qs[g], k);
                e2k = e2k.add4(&fd2(mk, mass.m(pq)).sc4(C::new(bk * ou, 0.0)));
            }
        }
        (e2k, (0..2).map(|g| e1f(qs[g], k)).collect(), (0..2).map(|g| e1f(nqs[g], kq[g])).collect())
    };

    // 3.5
    let mut v2 = e2k.mul4(&dk).mul4(&ek).add4(&ek.mul4(&dd2).mul4(&ek)).add4(&ek.mul4(&dk).mul4(&e2k));
    let mut outs = Vec::with_capacity(2);
    let mut backs = Vec::with_capacity(2);
    for g in 0..2 {
        v2 = v2
            .add4(&eb[g].mul4(&d_o[g]).mul4(&ek))
            .add4(&eb[g].mul4(&dq[g]).mul4(&eo[g]))
            .add4(&ek.mul4(&d_b[g]).mul4(&eo[g]));
        outs.push(eo[g].mul4(&dk).mul4(&ek).add4(&eq[g].mul4(&d_o[g]).mul4(&ek)).add4(&eq[g].mul4(&dq[g]).mul4(&eo[g])));
        backs.push(eb[g].mul4(&dq[g]).mul4(&eq[g]).add4(&ek.mul4(&d_b[g]).mul4(&eq[g])).add4(&ek.mul4(&dk).mul4(&eb[g])));
    }

    // 3.6 and 3.7
    let (pf0, l0) = filled(mk, &uk);
    let il0 = C::I * l0.inv();
    let mut r = il0 * pf0.mul4(&v2).tr4m();
    for g in 0..2 {
        let (pfq, lq) = filled(mq[g], &uq[g]);
        let pe = M4::id().sub4(&pfq);
        r = r + ((il0 * trp(&pf0, &backs[g], &pe, &outs[g])) * (l0 - conj(lq)).inv());
        if g == 0 {
            r = r - ((C::I * trp(&pf0, &backs[g], &pfq, &outs[g])) * (l0 * lq).inv());
        }
    }
    [r.re, r.im]
}

/// PARTNER-SPEED-1 (`conformance/unify/PARTNER_SPEED1_DERIVATIONS.md`, item 4): the four-band carrier's matrices at one
/// point, the same operations as [`pol_integrand5f`] up to its section 3.5 (that function is unchanged): `W0(k) = E D E`,
/// the second-order vertex `V2`, the first-order vertices `OUT[g]` (`k -> k + qs[g]`) and `BACK[g]`, the carrier at
/// `k + qs[g]`, and the masses. Index layout: mirror block outer, spin inner (`bdiag`, `kron`).
pub struct Vertices5 {
    pub w0k: M4,
    pub w0q: [M4; 2],
    pub v2: M4,
    pub outs: [M4; 2],
    pub backs: [M4; 2],
    pub mk: f64,
    pub mq: [f64; 2],
    pub uk: M2,
    pub uq: [M2; 2],
}

pub fn vertices5f(form: i32, field: usize, plants: u32, lam: f64, q: [f64; 3], k: [f64; 3]) -> Vertices5 {
    assert!(field <= 3 && (plants & !PLANT_MASK5) == 0 && [0, 3, 5, 3 | FORM_PM0, 5 | FORM_PM0].contains(&form));

    assert!(field <= 3 && (plants & !PLANT_MASK5) == 0 && [0, 3, 5, 3 | FORM_PM0, 5 | FORM_PM0].contains(&form));
    let rev = plants & (CARRIER_REV | PLANT_PW10) != 0;
    let (lt, lp) = if rev { (1, 0) } else { (0, 1) };
    let (lf, sf) = hand1::build_list(lt);
    let (lr, sr) = hand1::build_list(lp);
    let beat0 = hand1::build_list(0).0;
    let hops: Vec<(usize, f64)> = beat0.iter().map(|s| (s.axis, s.alpha)).collect();
    let mass = Mass { mlam: lam / 3.0, plants, beat: beat0, form, lam, hops, kplants: crate::kept9::KeptPlants::default() };
    let sgs = [1.0f64, -1.0];
    let qs: Vec<[f64; 3]> = sgs.iter().map(|&sg| scl3(sg, q)).collect();
    let kq: Vec<[f64; 3]> = (0..2).map(|g| add3(k, qs[g])).collect();
    let nqs: Vec<[f64; 3]> = (0..2).map(|g| neg3(qs[g])).collect();

    // 3.1
    let d2t = hand1::pol_d2(&lf, &sf, field, q, k, 0);
    let out_t: Vec<M2> = (0..2).map(|g| hand1::pol_v1(&lf, &sf, field, qs[g], k, 0)).collect();
    let back_t: Vec<M2> = (0..2).map(|g| hand1::pol_v1(&lf, &sf, field, nqs[g], kq[g], 0)).collect();
    let (qr, kr) = (neg3(q), neg3(k));
    let qsr: Vec<[f64; 3]> = sgs.iter().map(|&sg| scl3(sg, qr)).collect();
    let kqr: Vec<[f64; 3]> = (0..2).map(|g| add3(kr, qsr[g])).collect();
    let d2r = hand1::pol_d2(&lr, &sr, field, qr, kr, 0);
    let out_r: Vec<M2> = (0..2).map(|g| hand1::pol_v1(&lr, &sr, field, qsr[g], kr, 0)).collect();
    let back_r: Vec<M2> = (0..2).map(|g| hand1::pol_v1(&lr, &sr, field, neg3(qsr[g]), kqr[g], 0)).collect();
    let uk = hand1::walk_matrix(&lf, k);
    let uq: Vec<M2> = (0..2).map(|g| hand1::walk_matrix(&lf, kq[g])).collect();

    // 3.2
    let minus = C::new(-1.0, 0.0);
    let (out_m, back_m, d2m): (Vec<M2>, Vec<M2>, M2) = if plants & PLANT_PW10 != 0 {
        (out_t.clone(), back_t.clone(), d2t)
    } else if field == 0 {
        if plants & PLANT_PW8 != 0 {
            ((0..2).map(|g| adj2(&back_t[g])).collect(), (0..2).map(|g| adj2(&out_t[g])).collect(), adj2(&d2t))
        } else {
            (out_r.clone(), back_r.clone(), d2r)
        }
    } else {
        ((0..2).map(|g| out_r[g].sc(minus)).collect(), (0..2).map(|g| back_r[g].sc(minus)).collect(), d2r)
    };
    let both = plants & PLANT_PW10 != 0;
    let pblock = |u: &M2| if both { *u } else { adj2(u) };
    let dk = bdiag(&uk, &pblock(&uk));
    let dq: Vec<M4> = (0..2).map(|g| bdiag(&uq[g], &pblock(&uq[g]))).collect();
    let dd2 = bdiag(&d2t, &d2m);
    let d_o: Vec<M4> = (0..2).map(|g| bdiag(&out_t[g], &out_m[g])).collect();
    let d_b: Vec<M4> = (0..2).map(|g| bdiag(&back_t[g], &back_m[g])).collect();

    // 3.3 and 3.4
    let mk = mass.m(k);
    let mq: Vec<f64> = (0..2).map(|g| mass.m(kq[g])).collect();
    let ek = fval(mk);
    let eq: Vec<M4> = (0..2).map(|g| fval(mq[g])).collect();
    let (e2k, eo, eb): (M4, Vec<M4>, Vec<M4>) = if field == 0 {
        (M4::ZERO, vec![M4::ZERO; 2], vec![M4::ZERO; 2])
    } else {
        let a = field - 1;
        let e1f = |qq: [f64; 3], p: [f64; 3]| {
            let pq = add3(p, qq);
            fd1(mass.m(p), mass.m(pq)).sc4(C::new(mass.m1(a, qq, p), 0.0))
        };
        let mut e2k = fd1(mk, mk).sc4(C::new(mass.m2(a, qs[0], k), 0.0));
        if plants & PLANT_PW3 == 0 {
            for g in 0..2 {
                let pq = add3(k, qs[g]);
                let bk = mass.m1(a, nqs[g], pq);
                let ou = mass.m1(a, qs[g], k);
                e2k = e2k.add4(&fd2(mk, mass.m(pq)).sc4(C::new(bk * ou, 0.0)));
            }
        }
        (e2k, (0..2).map(|g| e1f(qs[g], k)).collect(), (0..2).map(|g| e1f(nqs[g], kq[g])).collect())
    };

    // 3.5
    let mut v2 = e2k.mul4(&dk).mul4(&ek).add4(&ek.mul4(&dd2).mul4(&ek)).add4(&ek.mul4(&dk).mul4(&e2k));
    let mut outs = Vec::with_capacity(2);
    let mut backs = Vec::with_capacity(2);
    for g in 0..2 {
        v2 = v2
            .add4(&eb[g].mul4(&d_o[g]).mul4(&ek))
            .add4(&eb[g].mul4(&dq[g]).mul4(&eo[g]))
            .add4(&ek.mul4(&d_b[g]).mul4(&eo[g]));
        outs.push(eo[g].mul4(&dk).mul4(&ek).add4(&eq[g].mul4(&d_o[g]).mul4(&ek)).add4(&eq[g].mul4(&dq[g]).mul4(&eo[g])));
        backs.push(eb[g].mul4(&dq[g]).mul4(&eq[g]).add4(&ek.mul4(&d_b[g]).mul4(&eq[g])).add4(&ek.mul4(&dk).mul4(&eb[g])));
    }

    let w0k = ek.mul4(&dk).mul4(&ek);
    let w0q = [eq[0].mul4(&dq[0]).mul4(&eq[0]), eq[1].mul4(&dq[1]).mul4(&eq[1])];
    Vertices5 { w0k, w0q, v2, outs: [outs[0], outs[1]], backs: [backs[0], backs[1]], mk, mq: [mq[0], mq[1]], uk, uq: [uq[0], uq[1]] }
}

/// The stage-A refusal rule of SPEC_HAND5 section 4: `Some(value)` when accepted, `None` when refused.
pub fn eval5(field: i32, plants: i32, lam: f64, q: [f64; 3], k: [f64; 3]) -> Option<[f64; 2]> {
    let ok_in = |x: f64| x.abs() < 16.0;
    if !(0..=3).contains(&field) || (plants & !0x3f) != 0 || !(lam >= 0.0 && lam <= 4.0) || !q.iter().chain(k.iter()).all(|&x| ok_in(x)) {
        return None;
    }
    Some(pol_integrand5(field as usize, plants as u32, lam, q, k))
}

/// HAND-8 (`SPEC_HAND8_MASS.md` section 1, amendment 1): [`eval5`] with the form word; a word outside `{0, 3, 5}` (with P-M0 as
/// bit `0x100` on `3` or `5`) is refused.
pub fn eval5f(form: i32, field: i32, plants: i32, lam: f64, q: [f64; 3], k: [f64; 3]) -> Option<[f64; 2]> {
    let ok_in = |x: f64| x.abs() < 16.0;
    if !form_ok(form) || !(0..=3).contains(&field) || (plants & !0x3f) != 0 || !(lam >= 0.0 && lam <= 4.0)
        || !q.iter().chain(k.iter()).all(|&x| ok_in(x)) {
        return None;
    }
    Some(pol_integrand5f(form, field as usize, plants as u32, lam, q, k))
}

/// SPEC_HAND5_AMEND1 section 3: the 64-point Gauss-Legendre box rule on the integrand; `None` when a point is refused.
pub fn box64_5(field: i32, plants: i32, lam: f64, q: [f64; 3], c: [f64; 3], h: [f64; 3]) -> Option<[f64; 2]> {
    const GX: [f64; 4] = [-0.8611363115940526, -0.3399810435848563, 0.3399810435848563, 0.8611363115940526];
    const GW: [f64; 4] = [0.3478548451374538, 0.6521451548625461, 0.6521451548625461, 0.3478548451374538];
    let (mut r0, mut r1) = (0.0f64, 0.0f64);
    for i in 0..4 {
        let k0 = c[0] + (h[0] * GX[i]);
        let gwi = GW[i];
        for j in 0..4 {
            let k1 = c[1] + (h[1] * GX[j]);
            let gwij = gwi * GW[j];
            for l in 0..4 {
                let k2 = c[2] + (h[2] * GX[l]);
                let w = (((gwij * GW[l]) * h[0]) * h[1]) * h[2];
                let v = eval5(field, plants, lam, q, [k0, k1, k2])?;
                r0 = r0 + (w * v[0]);
                r1 = r1 + (w * v[1]);
            }
        }
    }
    Some([r0, r1])
}
