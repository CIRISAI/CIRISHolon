//! HAND-5's referee (`conformance/unify/HAND5_STAKE.md`, frozen 2026-12-13): the four-band beat of a thing and its partner with the
//! read's mass between them, `W(k) = E(k) diag(U(k), U(k)^dagger) E(k)`, `E = cos(m/2) - i sin(m/2) tau_x`, `m = lambda G(k) / 3`
//! (`lean/CIRISHolon/MirrorCarrier.lean`, `node_carrier`).
//!
//! The carrier is a chain of factors in matrix order (entry 0 leftmost, the last in time): `E`, the thing's hops of `beat_list()` on
//! block 0 with HAND-1's scalar slots, the partner's hops (the reversed list, each hop's adjoint) on block 1 with its own slots at the
//! left edge of each frame block (the scalar with the SAME sign, stake section 2), then `E`. Each factor gives its value at `k`, its
//! first-order vertex from `k` to `k + q`, and its own second-order (contact) term at `k`; the chain assembles the vertices of `W` by
//! the product rule, the pairs of factors in the contact term carrying `k +- q` between them (as `lorentz3::contact_pair_l`).
//!
//! The link enters a hop as `k_a -> k_a - A` at the hop's midpoint (`lorentz3`'s convention: vertex `-X'(k + q/2)`, contact `X''(k)`);
//! it enters each turn `g_s(k) = 1 - cos(2 alpha_s k_a)` of `m` the same way (vertex `-g'(k + q/2)`, contact `g''(k)`), and `E` through
//! the divided differences of the entire function `f(x) = exp(-i x tau_x / 2)` (stake section 2: the first-order vertex
//! `f[m(k), m(k+q)] m_1`, the contact `sum_+- f[m(k), m(k+-q), m(k)] m_1 m_1 + f'(m(k)) m_2`).

use crate::lorentz::{C, M2};
use crate::lorentz3::{beat_list, beat_rev_list, slots_from_labels, FieldL, Sub};

/// A 4 by 4 complex matrix; index `2 b + s`, `b` the block (0 the thing, 1 the partner), `s` the spin.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct M4 {
    pub m: [[C; 4]; 4],
}

impl M4 {
    pub const ZERO: M4 = M4 { m: [[C::ZERO; 4]; 4] };
    pub fn id() -> M4 {
        let mut r = M4::ZERO;
        for i in 0..4 {
            r.m[i][i] = C::ONE;
        }
        r
    }
    pub fn mul(&self, o: &M4) -> M4 {
        let mut r = M4::ZERO;
        for i in 0..4 {
            for l in 0..4 {
                let a = self.m[i][l];
                if a.re == 0.0 && a.im == 0.0 {
                    continue;
                }
                for j in 0..4 {
                    r.m[i][j] = r.m[i][j] + a * o.m[l][j];
                }
            }
        }
        r
    }
    pub fn add(&self, o: &M4) -> M4 {
        let mut r = *self;
        for i in 0..4 {
            for j in 0..4 {
                r.m[i][j] = r.m[i][j] + o.m[i][j];
            }
        }
        r
    }
    pub fn sub(&self, o: &M4) -> M4 {
        let mut r = *self;
        for i in 0..4 {
            for j in 0..4 {
                r.m[i][j] = r.m[i][j] - o.m[i][j];
            }
        }
        r
    }
    pub fn sc(&self, c: C) -> M4 {
        let mut r = *self;
        for i in 0..4 {
            for j in 0..4 {
                r.m[i][j] = r.m[i][j] * c;
            }
        }
        r
    }
    pub fn adj(&self) -> M4 {
        let mut r = M4::ZERO;
        for i in 0..4 {
            for j in 0..4 {
                r.m[i][j] = self.m[j][i].conj();
            }
        }
        r
    }
    pub fn tr(&self) -> C {
        self.m[0][0] + self.m[1][1] + self.m[2][2] + self.m[3][3]
    }
    pub fn maxnorm(&self) -> f64 {
        let mut x = 0.0f64;
        for i in 0..4 {
            for j in 0..4 {
                x = x.max(self.m[i][j].norm2().sqrt());
            }
        }
        x
    }
    /// `m2` on block `b`, the identity on the other block.
    pub fn emb_id(b: usize, m2: M2) -> M4 {
        let mut r = M4::id();
        for i in 0..2 {
            for j in 0..2 {
                r.m[2 * b + i][2 * b + j] = m2.m[i][j];
            }
        }
        r
    }
    /// `m2` on block `b`, zero on the other block.
    pub fn emb_zero(b: usize, m2: M2) -> M4 {
        let mut r = M4::ZERO;
        for i in 0..2 {
            for j in 0..2 {
                r.m[2 * b + i][2 * b + j] = m2.m[i][j];
            }
        }
        r
    }
    /// `tau_x` (blocks exchanged, the identity on spin).
    pub fn tau_x() -> M4 {
        let mut r = M4::ZERO;
        for s in 0..2 {
            r.m[s][2 + s] = C::ONE;
            r.m[2 + s][s] = C::ONE;
        }
        r
    }
    /// `tau_z` (`+1` on the thing's block, `-1` on the partner's).
    pub fn tau_z() -> M4 {
        let mut r = M4::id();
        r.m[2][2] = -C::ONE;
        r.m[3][3] = -C::ONE;
        r
    }
    /// `c 1 + s (-i tau_x)`: the general element of the algebra `f` lives in.
    pub fn cs(c: C, s: C) -> M4 {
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
}

/// `mix(theta) = cos theta - i sin theta tau_x` (`MirrorCarrier.mix`).
pub fn mix(theta: f64) -> M4 {
    M4::cs(C::new(theta.cos(), 0.0), C::new(theta.sin(), 0.0))
}

// ----- divided differences of e_a(x) = exp(i a x), a = +-1/2, and of f(x) = cos(x/2) - i sin(x/2) tau_x -------------------------------

/// `(e^{iz} - 1) / (iz)`, by its series near 0.
fn phi1(z: f64) -> C {
    if z.abs() < 1e-3 {
        // 1 + iz/2 - z^2/6 - i z^3/24 + z^4/120
        let z2 = z * z;
        C::new(1.0 - z2 / 6.0 + z2 * z2 / 120.0, z / 2.0 - z * z2 / 24.0)
    } else {
        (C::exp_i(z) - C::ONE) * C::new(0.0, -1.0 / z)
    }
}

/// `(e^{iz} - 1 - iz) / (iz)^2 * 2`, i.e. `2 sum_{n>=2} (iz)^{n-2} / n!`; equals 1 at 0.
fn phi2(z: f64) -> C {
    if z.abs() < 1e-2 {
        // 2 [1/2 + iz/6 - z^2/24 - i z^3/120 + z^4/720]
        let z2 = z * z;
        C::new(1.0 - z2 / 12.0 + z2 * z2 / 360.0, z / 3.0 - z * z2 / 60.0)
    } else {
        let iz = C::new(0.0, z);
        (C::exp_i(z) - C::ONE - iz) * (iz * iz).inv().scale(2.0)
    }
}

/// `e_a[x, y]` for `e_a(x) = e^{iax}`: `e^{iax} (ia) phi1(a (y - x))`.
fn e1(a: f64, x: f64, y: f64) -> C {
    C::exp_i(a * x) * C::new(0.0, a) * phi1(a * (y - x))
}

/// `e_a[x, x, y] = e^{iax} (ia)^2 / 2 phi2(a (y - x))`.
fn e2(a: f64, x: f64, y: f64) -> C {
    C::exp_i(a * x) * C::new(-a * a / 2.0, 0.0) * phi2(a * (y - x))
}

/// `c(x) = cos(x/2) = (e_{1/2} + e_{-1/2}) / 2`, `s(x) = sin(x/2) = (e_{1/2} - e_{-1/2}) / (2i)`; a divided difference of `f` is
/// `c[..] 1 + s[..] (-i tau_x)`.
fn f_of(d_plus: C, d_minus: C) -> M4 {
    let c = (d_plus + d_minus).scale(0.5);
    let s = (d_plus - d_minus) * C::new(0.0, -0.5);
    M4::cs(c, s)
}

pub fn f_val(x: f64) -> M4 {
    f_of(C::exp_i(0.5 * x), C::exp_i(-0.5 * x))
}
pub fn f_d1(x: f64, y: f64) -> M4 {
    f_of(e1(0.5, x, y), e1(-0.5, x, y))
}
/// `f[x, x, y]` (symmetric in its arguments, so also `f[x, y, x]`).
pub fn f_d2(x: f64, y: f64) -> M4 {
    f_of(e2(0.5, x, y), e2(-0.5, x, y))
}
/// `f'(x) = f[x, x]`.
pub fn f_der(x: f64) -> M4 {
    f_d1(x, x)
}

// ----- the hops ------------------------------------------------------------------------------------------------------------------

/// The hop `X_s(c) = exp(-i alpha c sigma_a)` and its derivatives in `c` (as `lorentz3::step`).
fn hop(s: &Sub, c: f64, order: u8) -> M2 {
    let a = s.alpha;
    let (cs, sn) = ((a * c).cos(), (a * c).sin());
    let x = M2::id().sc(C::new(cs, 0.0)).add(M2::sigma(s.axis).sc(C::new(0.0, -sn)));
    match order {
        0 => x,
        1 => M2::sigma(s.axis).mul(x).sc(C::new(0.0, -a)),
        _ => x.sc(C::new(-a * a, 0.0)),
    }
}

/// The read's mass `m(k) = lambda G(k) / 3`, `G = sum_s 1 - cos(2 alpha_s k_a)` over the beat's fifteen hops (`ReadLaw.law_is_subs`).
pub fn mass(lam: f64, k: [f64; 3]) -> f64 {
    lam / 3.0 * beat_list().iter().map(|s| 1.0 - (2.0 * s.alpha * k[s.axis]).cos()).sum::<f64>()
}

/// Plants of HAND-5 that act inside the referee (stake section 4). All false is the staked carrier.
#[derive(Clone, Copy, Debug, Default)]
pub struct Plant5 {
    /// P-W1: the partner's block copied (`U` for `U^dagger`).
    pub copy_mirror: bool,
    /// P-W2: the vertices of `m` left out (the mass undressed).
    pub undressed_mass: bool,
    /// P-W3: the first sum of `E`'s contact vertex left out.
    pub no_e_pair: bool,
    /// P-W5: `m = lambda (G + 1) / 3`.
    pub mass_offset: bool,
    /// P-W8: the partner's scalar taken as the adjoint (`U^dagger e^{+i phi}`).
    pub mirror_scalar_adjoint: bool,
}

#[derive(Clone, Copy, Debug)]
enum Factor {
    /// A hop on `block`; `dag` takes its adjoint (the partner's hops).
    Hop { block: usize, sub: Sub, dag: bool },
    /// The scalar's phase `e^{-i sign phi}` on `block`.
    Phase { block: usize, sign: f64 },
    /// `E = f(m)`.
    Mix,
}

/// HAND-8's form of the mass (`conformance/unify/HAND8_STAKE.md` section 2, `engine/kernel/SPEC_HAND8_MASS.md`), supplied by the
/// instrument's referee (`holon_kernel_ref::mass8`, the functions G-M0 pins bit for bit to the kernel) at its own strength: `m(k)`,
/// `m1_a(l, p)`, `m2_a(l, p)`, and `m1_a` with each hop's term weighted by its Ward momentum `(1 / alpha_s) sin(alpha_s l_a)` (G-W3).
pub trait FormMass {
    fn m(&self, k: [f64; 3]) -> f64;
    fn m1(&self, a: usize, l: [f64; 3], p: [f64; 3]) -> f64;
    fn m2(&self, a: usize, l: [f64; 3], p: [f64; 3]) -> f64;
    fn m1_ward(&self, a: usize, l: [f64; 3], p: [f64; 3]) -> f64;
}

/// The carrier as a chain, with its strength and plants.
#[derive(Clone)]
pub struct Carrier {
    pub lam: f64,
    pub plant: Plant5,
    fac: Vec<Factor>,
    turns: Vec<Sub>,
    /// HAND-8's form; `None` is HAND-5's mass `lambda G / 3`, every bit as frozen.
    form: Option<std::rc::Rc<dyn FormMass>>,
}

impl std::fmt::Debug for Carrier {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        f.debug_struct("Carrier").field("lam", &self.lam).field("plant", &self.plant).field("form", &self.form.is_some()).finish()
    }
}

impl Carrier {
    /// The staked carrier on `beat_list()` (`rev = false`) or the carrier built on `beat_rev_list()` (G-W6). `both_fwd` builds the
    /// partner from the same list's matrix instead of its adjoint (P-W10, with `rev`).
    pub fn new(lam: f64, plant: Plant5, rev: bool, both_fwd: bool) -> Carrier {
        let list = if rev { beat_rev_list() } else { beat_list() };
        let mut fac = vec![Factor::Mix];
        let slots = slots_from_labels(&list);
        for (t, s) in list.iter().enumerate() {
            if slots.contains(&t) {
                fac.push(Factor::Phase { block: 0, sign: 1.0 });
            }
            fac.push(Factor::Hop { block: 0, sub: *s, dag: false });
        }
        // the partner: U^dagger in matrix order is the reversed list of adjoints; its frame blocks are the reversed blocks
        let copy = plant.copy_mirror || both_fwd;
        let mlist: Vec<Sub> = if copy { list.clone() } else { list.iter().rev().cloned().collect() };
        let mslots = slots_from_labels(&mlist);
        let msign = if plant.mirror_scalar_adjoint { -1.0 } else { 1.0 };
        for (t, s) in mlist.iter().enumerate() {
            if mslots.contains(&t) {
                fac.push(Factor::Phase { block: 1, sign: msign });
            }
            fac.push(Factor::Hop { block: 1, sub: *s, dag: !copy });
        }
        fac.push(Factor::Mix);
        Carrier { lam, plant, fac, turns: beat_list(), form: None }
    }

    /// The carrier with HAND-8's form of the mass in place of `lambda G / 3`; the form carries its own strength, which must be `lam`.
    pub fn with_form(mut self, form: std::rc::Rc<dyn FormMass>) -> Carrier {
        self.form = Some(form);
        self
    }

    pub fn m(&self, k: [f64; 3]) -> f64 {
        let base = match &self.form {
            Some(f) => f.m(k),
            None => mass(self.lam, k),
        };
        base + if self.plant.mass_offset { self.lam / 3.0 } else { 0.0 }
    }

    /// First vertex of `m` for the link on axis `a`, from `k` to `k + q`: `-lambda/3 sum_{s on a} g_s'(k_a + q_a/2)`, each turn
    /// weighted by its Ward momentum `(1/alpha) sin(alpha q_a)` when `ward`.
    fn m1(&self, a: usize, q: [f64; 3], k: [f64; 3], ward: bool) -> f64 {
        if self.plant.undressed_mass {
            return 0.0;
        }
        if let Some(f) = &self.form {
            return if ward { f.m1_ward(a, q, k) } else { f.m1(a, q, k) };
        }
        let c = k[a] + 0.5 * q[a];
        -self.lam / 3.0
            * self
                .turns
                .iter()
                .filter(|s| s.axis == a)
                .map(|s| {
                    let w = if ward { (s.alpha * q[a]).sin() / s.alpha } else { 1.0 };
                    w * 2.0 * s.alpha * (2.0 * s.alpha * c).sin()
                })
                .sum::<f64>()
    }

    /// Contact of `m` for the link on axis `a` at `k`: `lambda/3 sum_{s on a} g_s''(k_a)`; on HAND-8's form, `m2_a(q, k)` (stake
    /// section 2: `E2` takes the `l`-dependent `m2`, equal on F0).
    fn m2(&self, a: usize, q: [f64; 3], k: [f64; 3]) -> f64 {
        if self.plant.undressed_mass {
            return 0.0;
        }
        if let Some(f) = &self.form {
            return f.m2(a, q, k);
        }
        self.lam / 3.0
            * self.turns.iter().filter(|s| s.axis == a).map(|s| 4.0 * s.alpha * s.alpha * (2.0 * s.alpha * k[a]).cos()).sum::<f64>()
    }

    fn val(&self, f: &Factor, k: [f64; 3]) -> M4 {
        match *f {
            Factor::Hop { block, sub, dag } => {
                let x = hop(&sub, k[sub.axis], 0);
                M4::emb_id(block, if dag { x.adj() } else { x })
            }
            Factor::Phase { .. } => M4::id(),
            Factor::Mix => f_val(self.m(k)),
        }
    }

    /// First-order vertex of one factor, `k -> k + q`; `ward` weights each elementary insertion by its Ward momentum.
    fn v1(&self, f: &Factor, field: FieldL, q: [f64; 3], k: [f64; 3], ward: bool) -> Option<M4> {
        match (*f, field) {
            (Factor::Hop { block, sub, dag }, FieldL::A(a)) if sub.axis == a => {
                let d = hop(&sub, k[a] + 0.5 * q[a], 1);
                let d = if dag { d.adj() } else { d };
                let w = if ward { 2.0 / sub.alpha * (sub.alpha * q[a] / 2.0).sin() } else { 1.0 };
                Some(M4::emb_zero(block, d.sc(C::new(-w, 0.0))))
            }
            (Factor::Phase { block, sign }, FieldL::Phi) => Some(M4::emb_zero(block, M2::id().sc(C::new(0.0, -sign)))),
            (Factor::Mix, FieldL::A(a)) => {
                let kq = [k[0] + q[0], k[1] + q[1], k[2] + q[2]];
                let m1 = self.m1(a, q, k, ward);
                Some(f_d1(self.m(k), self.m(kq)).sc(C::new(m1, 0.0)))
            }
            _ => None,
        }
    }

    /// The factor's own contact term at `k` (modes `+q` and `-q`, unit amplitude).
    fn v2(&self, f: &Factor, field: FieldL, q: [f64; 3], k: [f64; 3]) -> Option<M4> {
        match (*f, field) {
            (Factor::Hop { block, sub, dag }, FieldL::A(a)) if sub.axis == a => {
                let d = hop(&sub, k[a], 2);
                Some(M4::emb_zero(block, if dag { d.adj() } else { d }))
            }
            (Factor::Phase { block, .. }, FieldL::Phi) => Some(M4::emb_zero(block, M2::id().sc(C::new(-1.0, 0.0)))),
            (Factor::Mix, FieldL::A(a)) => {
                let mk = self.m(k);
                let mut t = f_der(mk).sc(C::new(self.m2(a, q, k), 0.0));
                if !self.plant.no_e_pair {
                    for sg in [1.0f64, -1.0] {
                        let qs = [sg * q[0], sg * q[1], sg * q[2]];
                        let kq = [k[0] + qs[0], k[1] + qs[1], k[2] + qs[2]];
                        let back = self.m1(a, [-qs[0], -qs[1], -qs[2]], kq, false);
                        let out = self.m1(a, qs, k, false);
                        t = t.add(&f_d2(mk, self.m(kq)).sc(C::new(back * out, 0.0)));
                    }
                }
                Some(t)
            }
            _ => None,
        }
    }

    /// `W(k)`.
    pub fn w(&self, k: [f64; 3]) -> M4 {
        let mut r = M4::id();
        for f in &self.fac {
            r = r.mul(&self.val(f, k));
        }
        r
    }

    fn prefix(&self, k: [f64; 3]) -> Vec<M4> {
        let mut p = Vec::with_capacity(self.fac.len() + 1);
        p.push(M4::id());
        for (i, f) in self.fac.iter().enumerate() {
            let nx = p[i].mul(&self.val(f, k));
            p.push(nx);
        }
        p
    }

    fn suffix(&self, k: [f64; 3]) -> Vec<M4> {
        let n = self.fac.len();
        let mut s = vec![M4::id(); n + 1];
        for i in (0..n).rev() {
            s[i] = self.val(&self.fac[i], k).mul(&s[i + 1]);
        }
        s
    }

    /// First-order vertex of `W` from `k` to `k + q` (`ward`: each insertion weighted by its Ward momentum).
    pub fn vertex1(&self, field: FieldL, q: [f64; 3], k: [f64; 3], ward: bool) -> M4 {
        let kq = [k[0] + q[0], k[1] + q[1], k[2] + q[2]];
        let pre = self.prefix(kq);
        let suf = self.suffix(k);
        let mut tot = M4::ZERO;
        for (i, f) in self.fac.iter().enumerate() {
            if let Some(v) = self.v1(f, field, q, k, ward) {
                tot = tot.add(&pre[i].mul(&v).mul(&suf[i + 1]));
            }
        }
        tot
    }

    /// Contact term of `W` at `k`: each factor's own, and every pair `i < j` with both signs, the factors strictly between them at
    /// `k +- q`.
    pub fn vertex2(&self, field: FieldL, q: [f64; 3], k: [f64; 3]) -> M4 {
        let pre = self.prefix(k);
        let suf = self.suffix(k);
        let mut tot = M4::ZERO;
        for (i, f) in self.fac.iter().enumerate() {
            if let Some(v) = self.v2(f, field, q, k) {
                tot = tot.add(&pre[i].mul(&v).mul(&suf[i + 1]));
            }
        }
        for sg in [1.0f64, -1.0] {
            let qs = [sg * q[0], sg * q[1], sg * q[2]];
            let mq = [-qs[0], -qs[1], -qs[2]];
            let kq = [k[0] + qs[0], k[1] + qs[1], k[2] + qs[2]];
            let act: Vec<usize> = (0..self.fac.len()).filter(|&i| self.v1(&self.fac[i], field, qs, k, false).is_some()).collect();
            for (n, &i) in act.iter().enumerate() {
                let left = pre[i].mul(&self.v1(&self.fac[i], field, mq, kq, false).unwrap());
                let mut mid = M4::id();
                let mut last = i;
                for &j in &act[n + 1..] {
                    for t in last + 1..j {
                        mid = mid.mul(&self.val(&self.fac[t], kq));
                    }
                    let right = self.v1(&self.fac[j], field, qs, k, false).unwrap().mul(&suf[j + 1]);
                    tot = tot.add(&left.mul(&mid).mul(&right));
                    mid = mid.mul(&self.val(&self.fac[j], kq));
                    last = j;
                }
            }
        }
        tot
    }

    /// G-W3: `|| - sum_a vertex1_ward(A_a) - (W(k + q) - W(k)) ||_max`, every insertion with its own Ward momentum.
    pub fn ward_residual(&self, q: [f64; 3], k: [f64; 3]) -> f64 {
        let kq = [k[0] + q[0], k[1] + q[1], k[2] + q[2]];
        let mut lhs = M4::ZERO;
        for a in 0..3 {
            lhs = lhs.sub(&self.vertex1(FieldL::A(a), q, k, true));
        }
        lhs.sub(&self.w(kq).sub(&self.w(k))).maxnorm()
    }

    /// G-W8: `|| tau_z W tau_z - tau_x W^dagger tau_x ||_max`.
    pub fn partner_residual(&self, k: [f64; 3]) -> f64 {
        let w = self.w(k);
        let (tz, tx) = (M4::tau_z(), M4::tau_x());
        tz.mul(&w).mul(&tz).sub(&tx.mul(&w.adj()).mul(&tx)).maxnorm()
    }
}

// ----- bands of W -----------------------------------------------------------------------------------------------------------------

/// Eigen-decomposition of a Hermitian 4 by 4 matrix by cyclic Jacobi: (eigenvalues, columns of `v` the eigenvectors).
pub fn herm_eig(a0: &M4) -> ([f64; 4], M4) {
    let mut a = *a0;
    let mut v = M4::id();
    for _ in 0..60 {
        // stop, and skip a rotation, once an off-diagonal entry is below 1e-18 of the matrix's scale: smaller entries change no
        // eigenvalue or eigenvector at double precision, and rotating on them loses the unit phase to underflow
        let scale = (0..4).map(|i| a.m[i][i].re.abs()).fold(1e-300, f64::max);
        let mut big = false;
        for p in 0..4 {
            for q in p + 1..4 {
                big |= a.m[p][q].re.hypot(a.m[p][q].im) > 1e-18 * scale;
            }
        }
        if !big {
            break;
        }
        for p in 0..4 {
            for q in p + 1..4 {
                let apq = a.m[p][q];
                let r = apq.re.hypot(apq.im);
                if r <= 1e-18 * scale {
                    continue;
                }
                let eith = apq.scale(1.0 / r);
                let tau = (a.m[q][q].re - a.m[p][p].re) / (2.0 * r);
                let t = if tau >= 0.0 { 1.0 / (tau + (1.0 + tau * tau).sqrt()) } else { -1.0 / (-tau + (1.0 + tau * tau).sqrt()) };
                let c = 1.0 / (1.0 + t * t).sqrt();
                let s = t * c;
                let mut j = M4::id();
                j.m[p][p] = C::new(c, 0.0);
                j.m[p][q] = C::new(s, 0.0);
                j.m[q][p] = eith.conj().scale(-s);
                j.m[q][q] = eith.conj().scale(c);
                a = j.adj().mul(&a).mul(&j);
                v = v.mul(&j);
            }
        }
    }
    ([a.m[0][0].re, a.m[1][1].re, a.m[2][2].re, a.m[3][3].re], v)
}

/// The bands of a unitary `W`: eigenvalues `lambda_n` and projectors `P_n`; band `n` is filled when the phase of `lambda_n` is in
/// `(0, pi)` (stake section 2, Vacuum). Computed from `K = (W - W^dagger)/(2i)` (eigenvalues `sin phi`), with `(W + W^dagger)/2`
/// resolving `phi` against `pi - phi` inside a near-degenerate pair of `K`.
#[derive(Clone, Copy, Debug)]
pub struct Bands4 {
    pub lam: [C; 4],
    pub proj: [M4; 4],
    pub filled: [bool; 4],
    pub block: [usize; 4],
}

pub fn bands4(w: &M4) -> Bands4 {
    let wd = w.adj();
    let kk = w.sub(&wd).sc(C::new(0.0, -0.5));
    let (ev, mut v) = herm_eig(&kk);
    // resolve clusters of K with H
    let h = w.add(&wd).sc(C::new(0.5, 0.0));
    let mut done = [false; 4];
    for i in 0..4 {
        if done[i] {
            continue;
        }
        let cl: Vec<usize> = (i..4).filter(|&j| !done[j] && (ev[j] - ev[i]).abs() < 1e-7).collect();
        for &j in &cl {
            done[j] = true;
        }
        if cl.len() > 1 {
            let n = cl.len();
            let mut hs = M4::ZERO;
            for (x, &a) in cl.iter().enumerate() {
                for (y, &b) in cl.iter().enumerate() {
                    let mut s = C::ZERO;
                    for r in 0..4 {
                        for c in 0..4 {
                            s = s + v.m[r][a].conj() * h.m[r][c] * v.m[c][b];
                        }
                    }
                    hs.m[x][y] = s;
                }
            }
            for x in n..4 {
                hs.m[x][x] = C::new(1e9 + x as f64, 0.0);
            }
            let (_, u) = herm_eig(&hs);
            let old = v;
            for (y, &b) in cl.iter().enumerate() {
                for r in 0..4 {
                    let mut s = C::ZERO;
                    for (x, &a) in cl.iter().enumerate() {
                        s = s + old.m[r][a] * u.m[x][y];
                    }
                    v.m[r][b] = s;
                }
            }
        }
    }
    let mut lam = [C::ZERO; 4];
    let mut proj = [M4::ZERO; 4];
    let mut filled = [false; 4];
    let mut block = [0usize; 4];
    for n in 0..4 {
        let mut p = M4::ZERO;
        for r in 0..4 {
            for c in 0..4 {
                p.m[r][c] = v.m[r][n] * v.m[c][n].conj();
            }
        }
        let l = p.mul(w).tr();
        lam[n] = l;
        proj[n] = p;
        filled[n] = l.im > 0.0;
        let w0 = v.m[0][n].norm2() + v.m[1][n].norm2();
        block[n] = if w0 >= 0.5 { 0 } else { 1 };
    }
    Bands4 { lam, proj, filled, block }
}

fn tr4(a: &M4, b: &M4, c: &M4, d: &M4) -> C {
    a.mul(b).mul(c).mul(d).tr()
}

/// HAND-5's integrand of `E2[field, q]` on `W`, per unit of `e^2`, before the zone's normalisation and before light's division by
/// `2 N_f` (the read is per block, stake section 2): `pol_integrand_l` with every filled band of `W`. `only_block` keeps the filled
/// bands of one block (G-W1 at `lambda = 0`, where the bands are the blocks').
pub fn pol_integrand_w(c: &Carrier, field: FieldL, q: [f64; 3], k: [f64; 3], only_block: Option<usize>) -> [f64; 2] {
    let keep = |b: &Bands4, n: usize| b.filled[n] && only_block.map_or(true, |x| b.block[n] == x);
    let b0 = bands4(&c.w(k));
    let d2 = c.vertex2(field, q, k);
    let mut r = C::ZERO;
    for n in 0..4 {
        if keep(&b0, n) {
            r = r + C::I * b0.lam[n].inv() * b0.proj[n].mul(&d2).tr();
        }
    }
    for sg in [1.0f64, -1.0] {
        let qs = [sg * q[0], sg * q[1], sg * q[2]];
        let kq = [k[0] + qs[0], k[1] + qs[1], k[2] + qs[2]];
        let bq = bands4(&c.w(kq));
        let out = c.vertex1(field, qs, k, false);
        let back = c.vertex1(field, [-qs[0], -qs[1], -qs[2]], kq, false);
        for n in 0..4 {
            if !keep(&b0, n) {
                continue;
            }
            for m in 0..4 {
                if bq.filled[m] {
                    if sg > 0.0 && keep(&bq, m) {
                        r = r - C::I * tr4(&b0.proj[n], &back, &bq.proj[m], &out) * (b0.lam[n] * bq.lam[m]).inv();
                    }
                } else {
                    r = r + C::I * b0.lam[n].inv() * tr4(&b0.proj[n], &back, &bq.proj[m], &out) * (b0.lam[n] - bq.lam[m]).inv();
                }
            }
        }
    }
    [r.re, r.im]
}

/// The 36 nodes of the beat with the sign `s` of `U = s 1` (`NODES.md`, item 3).
pub fn nodes() -> Vec<([f64; 3], f64)> {
    use std::f64::consts::PI;
    let mut v = vec![([0.0; 3], 1.0)];
    for a in 0..3 {
        for (x, s) in [(PI / 3.0, -1.0), (-PI / 3.0, -1.0), (2.0 * PI / 3.0, 1.0), (-2.0 * PI / 3.0, 1.0), (PI, -1.0)] {
            let mut k = [0.0; 3];
            k[a] = x;
            v.push((k, s));
        }
        let mut k = [PI; 3];
        k[a] = 0.0;
        v.push((k, 1.0));
    }
    v.push(([PI; 3], -1.0));
    let th = ((5f64.sqrt() - 1.0) / 2.0).asin();
    for e0 in [1.0, -1.0] {
        for e1 in [1.0, -1.0] {
            for e2 in [1.0, -1.0] {
                let e = [e0, e1, e2];
                v.push(([e0 * PI / 2.0, e1 * PI / 2.0, e2 * PI / 2.0], e0 * e1 * e2));
                if e0 * e1 * e2 < 0.0 {
                    v.push(([e[0] * th, e[1] * th, e[2] * th], -1.0));
                    v.push(([e[0] * (PI - th), e[1] * (PI - th), e[2] * (PI - th)], -1.0));
                }
            }
        }
    }
    v
}

/// The smallest `|phase|` of the eigenvalues of `M` relative to `s`: `min_n |arg(s lambda_n)|`.
pub fn min_phase(w: &M4, s: f64) -> f64 {
    let b = bands4(w);
    b.lam.iter().map(|l| (l.scale(s)).im.atan2((l.scale(s)).re).abs()).fold(f64::INFINITY, f64::min)
}

/// The 26 directions `{-1, 0, 1}^3 \ 0`, normalised.
pub fn dirs26() -> Vec<[f64; 3]> {
    let mut v = Vec::new();
    for a in -1..=1 {
        for b in -1..=1 {
            for c in -1..=1 {
                if (a, b, c) != (0, 0, 0) {
                    let n = ((a * a + b * b + c * c) as f64).sqrt();
                    v.push([a as f64 / n, b as f64 / n, c as f64 / n]);
                }
            }
        }
    }
    v
}

/// The speed per frame of the slowest phase leaving `k0` along `d` (Richardson on `h = 1e-4, 2e-4`, error `O(h^3)` removed):
/// `(8 phi(h) - phi(2h)) / (6 h) / 3`. `s` is the sign the phase is measured from.
pub fn speed_from(c: &Carrier, k0: [f64; 3], d: [f64; 3], s: f64) -> f64 {
    let h = 1e-4;
    let at = |t: f64| min_phase(&c.w([k0[0] + t * d[0], k0[1] + t * d[1], k0[2] + t * d[2]]), s);
    (8.0 * at(h) - at(2.0 * h)) / (6.0 * h) / 3.0
}

/// The speed per beat of the slowest cone of the BEAT (`lambda = 0`) at node `k0` over the 26 directions.
pub fn slowest_cone_beat(k0: [f64; 3], s: f64) -> f64 {
    let c0 = Carrier::new(0.0, Plant5::default(), false, false);
    dirs26().iter().map(|&d| 3.0 * speed_from(&c0, k0, d, s)).fold(f64::INFINITY, f64::min)
}

// ----- the factored form (the form the kernel mirrors) ----------------------------------------------------------------------------
//
// `U` and `U^dagger` share eigenvectors: `U = s - i v.sigma`, so on the spin projector `P_+- = (1 +- n.sigma)/2` the two blocks are
// `e^{-+i omega}` and `e^{+-i omega}`, and in each spin sector `W` is the 2 by 2 matrix in the blocks
// `W_+- = E (cos omega -+ i sin omega tau_z) E = cos omega (cos m - i sin m tau_x) -+ i sin omega tau_z` (`E tau_z E = tau_z`).
// Its eigenvalues are `e^{+-i Phi}`, `cos Phi = cos m cos omega`, `sin Phi = |a|`, `a = (cos omega sin m, 0, +- sin omega)`, each
// doubly degenerate over the spin; the filled band (eigenvalue `e^{+i Phi}`) is `P_F = sum_+- P_+- (x) (1 - a.tau/|a|)/2`.
// The vertices of `D = diag(U, U^dagger)` are HAND-1's: the thing's on `beat_list()` at `(q, k)`, the partner's on `beat_rev_list()`
// at `(-q, -k)` (`U^dagger(k) = U_rev(-k)`, `NODES.md` item 5), the link's first-order vertex with its sign changed.

/// `tau (x) spin`: the 4 by 4 matrix with blocks `t[b][b'] * s`.
fn kron(t: [[C; 2]; 2], s: M2) -> M4 {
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

/// `diag(x, y)` in the blocks.
fn bdiag(x: M2, y: M2) -> M4 {
    let mut r = M4::ZERO;
    for i in 0..2 {
        for j in 0..2 {
            r.m[i][j] = x.m[i][j];
            r.m[2 + i][2 + j] = y.m[i][j];
        }
    }
    r
}

/// The filled projector `P_F(k)` and its eigenvalue `e^{i Phi}`; the empty projector is `1 - P_F` with `e^{-i Phi}`.
pub fn filled_f(lam: f64, k: [f64; 3]) -> (M4, C) {
    filled_fm(mass(lam, k), k)
}

/// [`filled_f`] at a given mass `m` (the carrier's, with its plants).
pub fn filled_fm(m: f64, k: [f64; 3]) -> (M4, C) {
    use crate::lorentz3::{vs_of, walk_matrix};
    let (v, s) = vs_of(walk_matrix(&beat_list(), k));
    let vn = (v[0] * v[0] + v[1] * v[1] + v[2] * v[2]).sqrt();
    let n = if vn > 1e-14 { [v[0] / vn, v[1] / vn, v[2] / vn] } else { [0.0, 0.0, 1.0] };
    let (cm, sm) = (m.cos(), m.sin());
    let mut ns = M2::ZERO;
    for a in 0..3 {
        ns = ns.add(M2::sigma(a).sc(C::new(n[a], 0.0)));
    }
    let h = C::new(0.5, 0.0);
    let mut pf = M4::ZERO;
    let mut sin_phi = 0.0;
    for sg in [1.0f64, -1.0] {
        let pspin = M2::id().add(ns.sc(C::new(sg, 0.0))).sc(h);
        let a = [s * sm, 0.0, sg * vn];
        let an = (a[0] * a[0] + a[2] * a[2]).sqrt();
        sin_phi = an;
        let u = if an > 1e-14 { [a[0] / an, 0.0, a[2] / an] } else { [0.0, 0.0, sg] };
        // (1 - u.tau)/2 with tau_x, tau_z
        let qf = [[C::new(0.5 * (1.0 - u[2]), 0.0), C::new(-0.5 * u[0], 0.0)], [C::new(-0.5 * u[0], 0.0), C::new(0.5 * (1.0 + u[2]), 0.0)]];
        pf = pf.add(&kron(qf, pspin));
    }
    (pf, C::new(cm * s, sin_phi))
}

/// The vertices of `D` in the factored form: first order from `k` to `k + q`, and the contact term at `k`.
fn d_vertex1(field: FieldL, q: [f64; 3], k: [f64; 3], adj_scalar: bool) -> M4 {
    use crate::lorentz3::{phi_static_vertex_l, vertex_spatial_l};
    let (f, r) = (beat_list(), beat_rev_list());
    let (nq, nk) = ([-q[0], -q[1], -q[2]], [-k[0], -k[1], -k[2]]);
    match field {
        // P-W8 (SPEC_HAND5 section 3.2): the partner's scalar vertex as the adjoint of the thing's reverse vertex
        FieldL::Phi if adj_scalar => {
            let kq = [k[0] + q[0], k[1] + q[1], k[2] + q[2]];
            bdiag(phi_static_vertex_l(&f, q, k), phi_static_vertex_l(&f, nq, kq).adj())
        }
        FieldL::Phi => bdiag(phi_static_vertex_l(&f, q, k), phi_static_vertex_l(&r, nq, nk)),
        FieldL::A(a) => bdiag(vertex_spatial_l(&f, a, q, k), vertex_spatial_l(&r, a, nq, nk).sc(C::new(-1.0, 0.0))),
    }
}

fn d_vertex2(field: FieldL, q: [f64; 3], k: [f64; 3], adj_scalar: bool) -> M4 {
    use crate::lorentz3::{contact_pair_l, phi_static_d2_l};
    let (f, r) = (beat_list(), beat_rev_list());
    let (nq, nk) = ([-q[0], -q[1], -q[2]], [-k[0], -k[1], -k[2]]);
    match field {
        FieldL::Phi if adj_scalar => bdiag(phi_static_d2_l(&f, q, k, true), phi_static_d2_l(&f, q, k, true).adj()),
        FieldL::Phi => bdiag(phi_static_d2_l(&f, q, k, true), phi_static_d2_l(&r, nq, nk, true)),
        FieldL::A(a) => bdiag(contact_pair_l(&f, a, q, k), contact_pair_l(&r, a, nq, nk)),
    }
}

fn d_val(k: [f64; 3]) -> M4 {
    let u = crate::lorentz3::walk_matrix(&beat_list(), k);
    bdiag(u, u.adj())
}

/// HAND-5's integrand in the factored form; equals [`pol_integrand_w`] (`hand5_checks`, the factored check).
pub fn pol_integrand_f(c: &Carrier, field: FieldL, q: [f64; 3], k: [f64; 3]) -> [f64; 2] {
    let mixf = Factor::Mix;
    let e = |p: [f64; 3]| c.val(&mixf, p);
    let e1 = |qq: [f64; 3], p: [f64; 3]| c.v1(&mixf, field, qq, p, false).unwrap_or(M4::ZERO);
    let e2 = |p: [f64; 3]| c.v2(&mixf, field, q, p).unwrap_or(M4::ZERO);
    let (ek, dk) = (e(k), d_val(k));
    let adjs = c.plant.mirror_scalar_adjoint;
    let (pf0, l0) = filled_fm(c.m(k), k);
    // contact term of W = E D E at k
    let mut v2 = e2(k).mul(&dk).mul(&ek).add(&ek.mul(&d_vertex2(field, q, k, adjs)).mul(&ek)).add(&ek.mul(&dk).mul(&e2(k)));
    let mut outs = Vec::new();
    for sg in [1.0f64, -1.0] {
        let qs = [sg * q[0], sg * q[1], sg * q[2]];
        let mq = [-qs[0], -qs[1], -qs[2]];
        let kq = [k[0] + qs[0], k[1] + qs[1], k[2] + qs[2]];
        let (ekq, dkq) = (e(kq), d_val(kq));
        // back: kq -> k (transfer -qs) ; out: k -> kq (transfer qs)
        let (eb, db) = (e1(mq, kq), d_vertex1(field, mq, kq, adjs));
        let (eo, d_o) = (e1(qs, k), d_vertex1(field, qs, k, adjs));
        v2 = v2.add(&eb.mul(&d_o).mul(&ek)).add(&eb.mul(&dkq).mul(&eo)).add(&ek.mul(&db).mul(&eo));
        let out = eo.mul(&dk).mul(&ek).add(&ekq.mul(&d_o).mul(&ek)).add(&ekq.mul(&dkq).mul(&eo));
        let back = eb.mul(&dkq).mul(&ekq).add(&ek.mul(&db).mul(&ekq)).add(&ek.mul(&dk).mul(&eb));
        outs.push((kq, out, back));
    }
    let il0 = C::I * l0.inv();
    let mut r = il0 * pf0.mul(&v2).tr();
    for (n, (kq, out, back)) in outs.iter().enumerate() {
        let (pfq, lq) = filled_fm(c.m(*kq), *kq);
        let peq = M4::id().sub(&pfq);
        r = r + il0 * tr4(&pf0, back, &peq, out) * (l0 - lq.conj()).inv();
        if n == 0 {
            r = r - C::I * tr4(&pf0, back, &pfq, out) * (l0 * lq).inv();
        }
    }
    [r.re, r.im]
}
