//! HAND-5's electron (`conformance/unify/HAND5_STAKE.md` with `HAND5_AMEND1.md`; contract `engine/kernel/SPEC_HAND5_ELECTRON.md`):
//! Route R's one-loop self-energy and band price with the electron's line on the four-band carrier
//! `W(k) = E(k) diag(U(k), U(k)^dagger) E(k)`, `E = cos(m/2) - i sin(m/2) tau_x`, `m = lambda G(k) / 3`.
//!
//! This is the instrument: written from the chain of factors (each factor's value, first-order vertex and own contact
//! term, as `hand5::Carrier`), the four runs of the contract's section 2 (`E_l` alone at time `N`; each frame slot with its
//! phase on both blocks, the thing's hops and the mirror's adjoint hops; `E_r` with slot 0), Route R's closed-form
//! photon-time coefficients (`lorentz3::c_part`, `c_hole`, copied), the factored bands (`hand5::filled_fm`), the readout `Q`
//! of amendment 1 and Route R's stencils. Platform trigonometry. Its time-domain reference is [`sigma_ref_w`]: the same
//! definition summed beat by beat, with `bands4`'s eigenprojectors and vertices formed by direct products.

use crate::hand5::{bands4, f_d1, f_d2, f_der, f_val, M4};
use crate::lorentz::{C, M2};
use crate::lorentz3::{beat_list, beat_rev_list, frame_blocks, photon_w_band, vs_of, walk_matrix, Sub};
use std::f64::consts::PI;

/// Plant switches of the contract's section 5 (and P-W2). All false is the staked electron.
#[derive(Clone, Copy, Debug, Default)]
pub struct PlantE {
    pub pw9a: bool,
    pub pw9b: bool,
    pub qfrozen: bool,
    pub swapb: bool,
    pub noe: bool,
    pub lefte0: bool,
    pub mirord: bool,
    pub noepair: bool,
    /// P-W2: the vertices of `m` left out.
    pub undressed: bool,
    /// P-W8 (amendment 1 section 2): the mirror's phase taken as the adjoint, `e^{+i phi}`.
    pub pw8: bool,
    /// NOE2 (amendment 1 section 4): `E`'s pair sum left out of its own second-order term.
    pub noe2: bool,
}

impl PlantE {
    pub fn from_bits(b: u32) -> PlantE {
        PlantE {
            pw9a: b & 0x01 != 0,
            pw9b: b & 0x02 != 0,
            qfrozen: b & 0x04 != 0,
            swapb: b & 0x08 != 0,
            noe: b & 0x10 != 0,
            lefte0: b & 0x20 != 0,
            mirord: b & 0x40 != 0,
            noepair: b & 0x80 != 0,
            undressed: false,
            pw8: false,
            noe2: false,
        }
    }
}

#[derive(Clone, Copy, Debug)]
enum Fac {
    Mix,
    Phase { block: usize, sign: f64 },
    Hop { block: usize, sub: Sub, dag: bool },
}

/// The field: `0` the scalar, `1 + a` the link on axis `a`.
pub type Field = usize;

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

fn add3(a: [f64; 3], b: [f64; 3]) -> [f64; 3] {
    [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
}
fn neg3(a: [f64; 3]) -> [f64; 3] {
    [-a[0], -a[1], -a[2]]
}

/// The electron's carrier as a chain of factors in matrix order, grouped into runs with their photon times.
#[derive(Clone, Debug)]
pub struct Elec {
    pub lam: f64,
    pub plant: PlantE,
    fac: Vec<(Fac, usize)>,
    /// time position of each run
    pub times: [i64; 4],
    pub rev: bool,
    /// the beat's list in matrix order (`beat_list()` for the staked carrier; addendum 1: the beat started at another frame)
    pub list: Vec<Sub>,
}

impl Elec {
    /// The staked electron on `beat_list()` (`rev = false`), or the carrier built on `beat_rev_list()` (for the Ward gate).
    pub fn new(lam: f64, plant: PlantE, rev: bool) -> Elec {
        let list = if rev { beat_rev_list() } else { beat_list() };
        Elec::new_with_list(lam, plant, list, rev)
    }

    /// The carrier on a given beat list (addendum 1): the read at that beat's boundary, everything else as [`Elec::new`].
    pub fn new_with_list(lam: f64, plant: PlantE, list: Vec<Sub>, rev: bool) -> Elec {
        let bl = frame_blocks(&list);
        assert_eq!(bl.len(), 3);
        let mut fac = vec![(Fac::Mix, 0usize)];
        for r in 1..=3usize {
            fac.push((Fac::Phase { block: 0, sign: 1.0 }, r));
            fac.push((Fac::Phase { block: 1, sign: if plant.pw8 { -1.0 } else { 1.0 } }, r));
            let (s, e) = bl[r - 1];
            for t in s..e {
                fac.push((Fac::Hop { block: 0, sub: list[t], dag: false }, r));
            }
            // the mirror's run r is the adjoint of the list's block 3 - r, its entries reversed (MIRORD: runs 1 and 2 exchanged)
            let mb = match (plant.mirord, r) {
                (true, 1) => 1,
                (true, 2) => 2,
                _ => 3 - r,
            };
            let (ms, me) = bl[mb];
            for t in (ms..me).rev() {
                fac.push((Fac::Hop { block: 1, sub: list[t], dag: true }, r));
            }
        }
        fac.push((Fac::Mix, 3));
        let times = if plant.lefte0 { [0, 2, 1, 0] } else { [3, 2, 1, 0] };
        Elec { lam, plant, fac, times, rev, list }
    }

    pub fn m(&self, k: [f64; 3]) -> f64 {
        // as hand5::mass, on this carrier's own list (the same operations when the list is beat_list())
        self.lam / 3.0 * self.list.iter().map(|s| 1.0 - (2.0 * s.alpha * k[s.axis]).cos()).sum::<f64>()
    }

    fn m1(&self, a: usize, q: [f64; 3], k: [f64; 3], ward: bool) -> f64 {
        if self.plant.undressed {
            return 0.0;
        }
        let c = k[a] + 0.5 * q[a];
        -self.lam / 3.0
            * self
                .list
                .iter()
                .filter(|s| s.axis == a)
                .map(|s| {
                    let w = if ward { (s.alpha * q[a]).sin() / s.alpha } else { 1.0 };
                    w * 2.0 * s.alpha * (2.0 * s.alpha * c).sin()
                })
                .sum::<f64>()
    }

    fn m2(&self, a: usize, k: [f64; 3]) -> f64 {
        if self.plant.undressed {
            return 0.0;
        }
        self.lam / 3.0 * self.list.iter().filter(|s| s.axis == a).map(|s| 4.0 * s.alpha * s.alpha * (2.0 * s.alpha * k[a]).cos()).sum::<f64>()
    }

    fn val(&self, f: &Fac, k: [f64; 3]) -> M4 {
        match *f {
            Fac::Hop { block, sub, dag } => {
                let x = hop(&sub, k[sub.axis], 0);
                M4::emb_id(block, if dag { x.adj() } else { x })
            }
            Fac::Phase { .. } => M4::id(),
            Fac::Mix => f_val(self.m(k)),
        }
    }

    /// First-order vertex of one factor from `k` to `k + q`.
    fn v1(&self, f: &Fac, field: Field, q: [f64; 3], k: [f64; 3], ward: bool) -> Option<M4> {
        match *f {
            Fac::Hop { block, sub, dag } if field == 1 + sub.axis => {
                let a = sub.axis;
                let d = hop(&sub, k[a] + 0.5 * q[a], 1);
                let d = if dag { d.adj() } else { d };
                let w = if ward { 2.0 / sub.alpha * (sub.alpha * q[a] / 2.0).sin() } else { 1.0 };
                Some(M4::emb_zero(block, d.sc(C::new(-w, 0.0))))
            }
            Fac::Phase { block, sign } if field == 0 => Some(M4::emb_zero(block, M2::id().sc(C::new(0.0, -sign)))),
            Fac::Mix if field >= 1 && !self.plant.noe => {
                let a = field - 1;
                let kq = add3(k, q);
                Some(f_d1(self.m(k), self.m(kq)).sc(C::new(self.m1(a, q, k, ward), 0.0)))
            }
            _ => None,
        }
    }

    /// The factor's own contact term at `k` (photon modes `+q` and `-q`, unit amplitude, both orderings).
    fn v2(&self, f: &Fac, field: Field, q: [f64; 3], k: [f64; 3]) -> Option<M4> {
        match *f {
            Fac::Hop { block, sub, dag } if field == 1 + sub.axis => {
                let d = hop(&sub, k[sub.axis], 2);
                Some(M4::emb_zero(block, if dag { d.adj() } else { d }))
            }
            Fac::Phase { block, .. } if field == 0 => Some(M4::emb_zero(block, M2::id().sc(C::new(-1.0, 0.0)))),
            Fac::Mix if field >= 1 && !self.plant.noe => {
                let a = field - 1;
                let mk = self.m(k);
                let mut t = f_der(mk).sc(C::new(self.m2(a, k), 0.0));
                for sg in if self.plant.noe2 { vec![] } else { vec![1.0f64, -1.0] } {
                    let qs = [sg * q[0], sg * q[1], sg * q[2]];
                    let kq = add3(k, qs);
                    let back = self.m1(a, neg3(qs), kq, false);
                    let out = self.m1(a, qs, k, false);
                    t = t.add(&f_d2(mk, self.m(kq)).sc(C::new(back * out, 0.0)));
                }
                Some(t)
            }
            _ => None,
        }
    }

    pub fn w(&self, k: [f64; 3]) -> M4 {
        let mut r = M4::id();
        for (f, _) in &self.fac {
            r = r.mul(&self.val(f, k));
        }
        r
    }

    fn prefix(&self, k: [f64; 3]) -> Vec<M4> {
        let mut p = vec![M4::id()];
        for (i, (f, _)) in self.fac.iter().enumerate() {
            let nx = p[i].mul(&self.val(f, k));
            p.push(nx);
        }
        p
    }

    fn suffix(&self, k: [f64; 3]) -> Vec<M4> {
        let n = self.fac.len();
        let mut s = vec![M4::id(); n + 1];
        for i in (0..n).rev() {
            s[i] = self.val(&self.fac[i].0, k).mul(&s[i + 1]);
        }
        s
    }

    /// The vertices of every run for every field, transfer `q` from `k` (prefix at `k + q`, suffix at `k`).
    pub fn run_vertices(&self, q: [f64; 3], k: [f64; 3], ward: bool) -> [[M4; 4]; 4] {
        let pre = self.prefix(add3(k, q));
        let suf = self.suffix(k);
        let mut v = [[M4::ZERO; 4]; 4];
        for (i, (f, r)) in self.fac.iter().enumerate() {
            for field in 0..4 {
                if let Some(x) = self.v1(f, field, q, k, ward) {
                    v[*r][field] = v[*r][field].add(&pre[i].mul(&x).mul(&suf[i + 1]));
                }
            }
        }
        v
    }

    /// The loop at beat fugacity `zb` (closing inside) and the contact, at external `p`, photon momentum `l`.
    pub fn sigma(&self, zb: f64, p: [f64; 3], l: [f64; 3]) -> M4 {
        sigma_closed_c(self, C::new(zb, 0.0), p, l)
    }

    /// The equal-time terms of one beat: every run's own second-order terms (halved) and its pairs (one sign, `p + l` between).
    pub fn contact(&self, p: [f64; 3], l: [f64; 3], w: f64) -> M4 {
        let d0 = 0.25 / (w / 2.0).sin();
        let pre = self.prefix(p);
        let suf = self.suffix(p);
        let pl = add3(p, l);
        let mut tot = M4::ZERO;
        for field in 0..4 {
            let eps = if field == 0 { -1.0 } else { 1.0 };
            let mut acc = M4::ZERO;
            for (i, (f, _)) in self.fac.iter().enumerate() {
                if let Some(x) = self.v2(f, field, l, p) {
                    acc = acc.add(&pre[i].mul(&x).mul(&suf[i + 1]).sc(C::new(0.5, 0.0)));
                }
            }
            let n = self.fac.len();
            for i in 0..n {
                let Some(vl) = self.v1(&self.fac[i].0, field, neg3(l), pl, false) else { continue };
                let mut mid = M4::id();
                for j in i + 1..n {
                    if self.fac[j].1 != self.fac[i].1 {
                        break;
                    }
                    if let Some(vr) = self.v1(&self.fac[j].0, field, l, p, false) {
                        let skip = self.plant.noepair && matches!(self.fac[j].0, Fac::Mix);
                        if !skip {
                            acc = acc.add(&pre[i].mul(&vl).mul(&mid).mul(&vr).mul(&suf[j + 1]));
                        }
                    }
                    mid = mid.mul(&self.val(&self.fac[j].0, pl));
                }
            }
            tot = tot.add(&acc.sc(C::new(eps, 0.0)));
        }
        tot.sc(C::new(d0, 0.0))
    }

    /// The four-band readout projector `Q(p)` (amendment 1), with the plants.
    pub fn q_of(&self, p: [f64; 3]) -> M4 {
        let j = (0..3).find(|&i| p[i] != 0.0).unwrap_or(2);
        let zero = p[0] == 0.0 && p[1] == 0.0 && p[2] == 0.0;
        let u = walk_matrix(&self.list, p);
        let (v, s) = vs_of(u);
        let vn = (v[0] * v[0] + v[1] * v[1] + v[2] * v[2]).sqrt();
        let n = if vn > 1e-14 { [v[0] / vn, v[1] / vn, v[2] / vn] } else { [0.0, 0.0, 1.0] };
        let sm = self.m(p).sin();
        let an = ((s * sm) * (s * sm) + vn * vn).sqrt();
        let (a, b) = if an > 1e-14 { ((s * sm) / an, vn / an) } else { (0.0, 1.0) };
        let mut ns = M2::ZERO;
        for i in 0..3 {
            ns = ns.add(M2::sigma(i).sc(C::new(n[i], 0.0)));
        }
        let q0 = kron([[C::ONE, C::ZERO], [C::ZERO, C::ZERO]], M2::id());
        let q = if zero || self.plant.qfrozen {
            q0
        } else {
            M4::id()
                .add(&kron([[C::new(b, 0.0), C::ZERO], [C::ZERO, C::new(-b, 0.0)]], M2::id()))
                .add(&kron([[C::ZERO, C::new(a, 0.0)], [C::new(a, 0.0), C::ZERO]], ns))
                .sc(C::new(0.5, 0.0))
        };
        if self.plant.pw9a {
            // amendment 1 section 8: the spin axis fixed at e_j over the p_j stencil (e_2 at p = 0)
            let mut n = [0.0; 3];
            n[j] = 1.0;
            let mut ns = M2::ZERO;
            for i in 0..3 {
                ns = ns.add(M2::sigma(i).sc(C::new(n[i], 0.0)));
            }
            let ps = M2::id().sub(ns).sc(C::new(0.5, 0.0));
            let t = [[C::new(0.5 * (1.0 + b), 0.0), C::new(-0.5 * a, 0.0)], [C::new(-0.5 * a, 0.0), C::new(0.5 * (1.0 - b), 0.0)]];
            return kron(t, ps).sc(C::new(2.0, 0.0));
        }
        if self.plant.pw9b {
            return M4::id().sub(&q);
        }
        q
    }

    /// `(a, [c_0, c_1, c_2])` of `Sigma` read with `Q` (amendment 1).
    pub fn readout(&self, q: &M4, sig: &M4) -> (C, [C; 3]) {
        let a = trq(q, sig).scale(0.5);
        let o: Vec<M4> = (0..3).map(|i| q.mul(&sig4(i)).mul(q)).collect();
        let r: Vec<C> = o.iter().map(|x| trq(x, sig)).collect();
        let mut g = [[0.0; 3]; 3];
        for i in 0..3 {
            for k in 0..3 {
                g[i][k] = trq(&o[i], &o[k]).re;
            }
        }
        if self.plant.pw9a {
            let tg = g[0][0] + g[1][1] + g[2][2];
            return (a, [r[0].scale(1.0 / tg), r[1].scale(1.0 / tg), r[2].scale(1.0 / tg)]);
        }
        let det = g[0][0] * (g[1][1] * g[2][2] - g[1][2] * g[2][1]) - g[0][1] * (g[1][0] * g[2][2] - g[1][2] * g[2][0])
            + g[0][2] * (g[1][0] * g[2][1] - g[1][1] * g[2][0]);
        let mut c = [C::ZERO; 3];
        for j in 0..3 {
            let mut num = C::ZERO;
            for i in 0..3 {
                num = num + r[i].scale(cofactor(&g, i, j));
            }
            c[j] = num.scale(1.0 / det);
        }
        (a, c)
    }

    /// Route R's steps with the four-band electron: `Omega -> Phi(-l)`, `|v| -> sin Phi`.
    pub fn steps(&self, l: [f64; 3], fac: f64) -> (f64, f64) {
        let wb = 3.0 * photon_w_band(&self.list, l);
        let nl = neg3(l);
        let (v, s) = vs_of(walk_matrix(&self.list, nl));
        let vn = (v[0] * v[0] + v[1] * v[1] + v[2] * v[2]).sqrt();
        let (sm, cm) = self.m(nl).sin_cos();
        let an = ((s * sm) * (s * sm) + vn * vn).sqrt();
        let t = wb + an.atan2(cm * s);
        let rho = t.min(2.0 * PI - t).max(0.0);
        ((0.01 * rho).clamp(1e-13, 0.02) * fac, (0.01 * an.min(rho)).clamp(1e-12, 0.02) * fac)
    }

    /// `(A, [B_j])`, `g_j = A + B_j`, and the stencils' scales `(S_A, [S_B,j])`.
    pub fn derivative(&self, l: [f64; 3], fac: f64) -> (f64, [f64; 3], f64, [f64; 3]) {
        let (hz, hp) = self.steps(l, fac);
        let q0 = self.q_of([0.0; 3]);
        let fz = |z: f64| self.readout(&q0, &self.sigma(z, [0.0; 3], l)).0;
        let zs = [fz(1.0 + 2.0 * hz), fz(1.0 + hz), fz(1.0 - hz), fz(1.0 - 2.0 * hz)];
        let sa = zs.iter().map(|z| z.norm2().sqrt()).fold(0.0, f64::max);
        let dz = st5(zs[0], zs[1], zs[2], zs[3], hz);
        let mut b = [0.0; 3];
        let mut sb = [0.0; 3];
        for j in 0..3 {
            let fc = |pv: f64| {
                let mut p = [0.0; 3];
                p[j] = pv;
                self.readout(&self.q_of(p), &self.sigma(1.0, p, l)).1[j]
            };
            let cs = [fc(2.0 * hp), fc(hp), fc(-hp), fc(-2.0 * hp)];
            sb[j] = cs.iter().map(|z| z.norm2().sqrt()).fold(0.0, f64::max);
            b[j] = -st5(cs[0], cs[1], cs[2], cs[3], hp).im / 3.0;
        }
        (dz.re, b, sa, sb)
    }

    pub fn g_all(&self, l: [f64; 3]) -> [f64; 3] {
        let (a, b, _, _) = self.derivative(l, 1.0);
        [a + b[0], a + b[1], a + b[2]]
    }

    /// The frame-resolved Ward identity on the four runs (wrapped: runs 0 and 3 one gauge value). `c = [c_1, c_2, c_3]` are
    /// the gauge values of runs 1, 2, 3 (run 0 takes run 3's). Max-norm of lhs - rhs.
    pub fn ward_frames(&self, q: [f64; 3], k: [f64; 3], c: [f64; 3]) -> f64 {
        let cv = [c[2], c[0], c[1], c[2]]; // run 0 (E_l) shares run 3's value
        let pre = self.prefix(add3(k, q));
        let suf = self.suffix(k);
        let mut lhs = M4::ZERO;
        let mut first_of_run = [usize::MAX; 4];
        for (i, (f, r)) in self.fac.iter().enumerate() {
            if first_of_run[*r] == usize::MAX {
                first_of_run[*r] = i;
            }
            for field in 1..4 {
                if let Some(x) = self.v1(f, field, q, k, true) {
                    lhs = lhs.sub(&pre[i].mul(&x).mul(&suf[i + 1]).sc(C::new(cv[*r], 0.0)));
                }
            }
        }
        // temporal shifts at the left edge of runs 1, 2, 3: theta_r = c_r - c_{r-1}; none at run 0 (c_{-1} = c(run 0))
        for r in 1..4 {
            let i = first_of_run[r];
            let wt = pre[i].mul(&suf[i]);
            lhs = lhs.add(&wt.sc(C::new(cv[r] - cv[r - 1], 0.0)));
        }
        let rhs = self.w(add3(k, q)).sub(&self.w(k)).sc(C::new(cv[3], 0.0));
        lhs.sub(&rhs).maxnorm()
    }
}

impl Elec {
    /// Ward-weighted first-order vertex of one factor summed over the three link fields (a static gauge transformation).
    fn v1_gauge(&self, f: &Fac, q: [f64; 3], k: [f64; 3]) -> Option<M4> {
        let mut t: Option<M4> = None;
        for b in 1..4 {
            if let Some(x) = self.v1(f, b, q, k, true) {
                t = Some(match t { Some(y) => y.add(&x), None => x });
            }
        }
        t
    }

    /// One factor's own second-order term with the `+q` leg contracted by the gauge weights and the `-q` leg on `field`.
    fn v2_gauge(&self, f: &Fac, field: Field, q: [f64; 3], k: [f64; 3]) -> Option<M4> {
        match *f {
            Fac::Hop { block, sub, dag } if field == 1 + sub.axis => {
                let a = sub.axis;
                let d = hop(&sub, k[a], 2);
                let w = 2.0 / sub.alpha * (sub.alpha * q[a] / 2.0).sin();
                Some(M4::emb_zero(block, if dag { d.adj() } else { d }).sc(C::new(w, 0.0)))
            }
            Fac::Mix if field >= 1 && !self.plant.noe => {
                let a = field - 1;
                let mk = self.m(k);
                // m1 summed over the three axes with Ward weights: -(m(k' + q) - m(k')); m2 with the turn's weight sin(al q_a)/al
                let m1w = |kp: [f64; 3]| (0..3).map(|b| self.m1(b, q, kp, true)).sum::<f64>();
                let m2w = if self.plant.undressed {
                    0.0
                } else {
                    self.lam / 3.0
                        * self.list.iter().filter(|s| s.axis == a).map(|s| (s.alpha * q[a]).sin() / s.alpha * 4.0 * s.alpha * s.alpha * (2.0 * s.alpha * k[a]).cos()).sum::<f64>()
                };
                let mut t = f_der(mk).sc(C::new(m2w, 0.0));
                if !self.plant.noe2 {
                    let kq = add3(k, q);
                    let kmq = add3(k, neg3(q));
                    // the +q leg first: k -> k + q, then the -q leg on a
                    t = t.add(&f_d2(mk, self.m(kq)).sc(C::new(self.m1(a, neg3(q), kq, false) * m1w(k), 0.0)));
                    // the -q leg first: k -> k - q, then the +q leg
                    t = t.add(&f_d2(mk, self.m(kmq)).sc(C::new(m1w(kmq) * self.m1(a, neg3(q), k, false), 0.0)));
                }
                Some(t)
            }
            _ => None,
        }
    }

    /// Amendment 1 section 4: the second-order Ward identity. The full second-order vertex for modes `+q` (contracted by the
    /// gauge weights) and `-q` (on `field`), from `k` to `k`, minus `V1(-q; k) - V1(-q; k + q)`. Max-norm.
    pub fn ward2(&self, q: [f64; 3], k: [f64; 3], field: Field) -> f64 {
        let nq = neg3(q);
        let kq = add3(k, q);
        let kmq = add3(k, nq);
        let pre = self.prefix(k);
        let suf = self.suffix(k);
        let n = self.fac.len();
        let mut lhs = M4::ZERO;
        for i in 0..n {
            if let Some(x) = self.v2_gauge(&self.fac[i].0, field, q, k) {
                lhs = lhs.add(&pre[i].mul(&x).mul(&suf[i + 1]));
            }
        }
        for i in 0..n {
            for j in i + 1..n {
                // the +q leg on the right (first): between at k + q
                if let (Some(l), Some(r)) = (self.v1(&self.fac[i].0, field, nq, kq, false), self.v1_gauge(&self.fac[j].0, q, k)) {
                    let mut m = pre[i].mul(&l);
                    for t in i + 1..j {
                        m = m.mul(&self.val(&self.fac[t].0, kq));
                    }
                    lhs = lhs.add(&m.mul(&r).mul(&suf[j + 1]));
                }
                // the -q leg on the right: between at k - q
                if let (Some(l), Some(r)) = (self.v1_gauge(&self.fac[i].0, q, kmq), self.v1(&self.fac[j].0, field, nq, k, false)) {
                    let mut m = pre[i].mul(&l);
                    for t in i + 1..j {
                        m = m.mul(&self.val(&self.fac[t].0, kmq));
                    }
                    lhs = lhs.add(&m.mul(&r).mul(&suf[j + 1]));
                }
            }
        }
        let mut v_k = M4::ZERO;
        let mut v_kq = M4::ZERO;
        let a = self.run_vertices(nq, k, false);
        let b = self.run_vertices(nq, kq, false);
        for r in 0..4 {
            v_k = v_k.add(&a[r][field]);
            v_kq = v_kq.add(&b[r][field]);
        }
        // as the first order: the contracted leg gives W(k) - W(k + q) there, V1(-q; k) - V1(-q; k + q) here
        lhs.sub(&v_k.sub(&v_kq)).maxnorm()
    }
}

/// `tr(A B)`.
pub fn trq(a: &M4, b: &M4) -> C {
    let mut s = C::ZERO;
    for i in 0..4 {
        for j in 0..4 {
            s = s + a.m[i][j] * b.m[j][i];
        }
    }
    s
}

pub fn sig4(i: usize) -> M4 {
    kron([[C::ONE, C::ZERO], [C::ZERO, C::ONE]], M2::sigma(i))
}

fn cofactor(g: &[[f64; 3]; 3], i: usize, j: usize) -> f64 {
    let rs: Vec<usize> = (0..3).filter(|&x| x != i).collect();
    let cs: Vec<usize> = (0..3).filter(|&x| x != j).collect();
    let mi = g[rs[0]][cs[0]] * g[rs[1]][cs[1]] - g[rs[0]][cs[1]] * g[rs[1]][cs[0]];
    if (i + j) % 2 == 0 { mi } else { -mi }
}

pub fn kron(t: [[C; 2]; 2], s: M2) -> M4 {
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

pub fn st5(fp2: C, fp1: C, fm1: C, fm2: C, h: f64) -> C {
    (fm2 - fp2 + (fp1 - fm1).scale(8.0)).scale(1.0 / (12.0 * h))
}

// ---- the time-domain reference ----------------------------------------------------------------------------------------------

impl Elec {
    /// The vertex of run `r` for `field`, by direct products (no prefix or suffix vectors).
    fn ref_vertex(&self, r: usize, field: Field, q: [f64; 3], k: [f64; 3]) -> M4 {
        let kq = add3(k, q);
        let mut tot = M4::ZERO;
        for (i, (f, rr)) in self.fac.iter().enumerate() {
            if *rr != r {
                continue;
            }
            let Some(x) = self.v1(f, field, q, k, false) else { continue };
            let mut m = M4::id();
            for (t, (g, _)) in self.fac.iter().enumerate() {
                let y = if t < i { self.val(g, kq) } else if t > i { self.val(g, k) } else { x };
                m = m.mul(&y);
            }
            tot = tot.add(&m);
        }
        tot
    }

    /// The reference's contact: for every run, each factor's own term (halved) and each ordered pair inside the run, by direct
    /// products.
    fn ref_contact(&self, p: [f64; 3], l: [f64; 3], w: f64) -> M4 {
        let pl = add3(p, l);
        let n = self.fac.len();
        let mut tot = M4::ZERO;
        for field in 0..4 {
            let eps = if field == 0 { -1.0 } else { 1.0 };
            for i in 0..n {
                if let Some(x) = self.v2(&self.fac[i].0, field, l, p) {
                    let mut m = M4::id();
                    for t in 0..n {
                        m = m.mul(&if t == i { x } else { self.val(&self.fac[t].0, p) });
                    }
                    tot = tot.add(&m.sc(C::new(0.5 * eps, 0.0)));
                }
                for j in i + 1..n {
                    if self.fac[j].1 != self.fac[i].1 {
                        continue;
                    }
                    let (Some(a), Some(b)) = (self.v1(&self.fac[i].0, field, neg3(l), pl, false), self.v1(&self.fac[j].0, field, l, p, false)) else {
                        continue;
                    };
                    let mut m = M4::id();
                    for t in 0..n {
                        let y = if t == i { a } else if t == j { b } else if t > i && t < j { self.val(&self.fac[t].0, pl) } else { self.val(&self.fac[t].0, p) };
                        m = m.mul(&y);
                    }
                    tot = tot.add(&m.sc(C::new(eps, 0.0)));
                }
            }
        }
        tot.sc(C::new(0.25 / (w / 2.0).sin(), 0.0))
    }
}

/// The photon-time coefficients summed beat by beat (`lorentz3_ref::lag_coeffs`, written for one band's eigenvalue).
fn lag_part(delta: i64, n: usize, w: f64, zb: C, lu: C, t_max: usize) -> C {
    let nn = n as i64;
    let pref = 0.25 / (w / 2.0).sin();
    let zinv = zb.inv();
    let mut cu = C::ZERO;
    if delta >= 1 {
        cu = cu + lu.inv() * C::exp_i(-w * delta as f64);
    }
    let t1 = zinv * C::exp_i(-w * (nn + delta) as f64);
    let r = lu * C::exp_i(-w * nn as f64) * zinv;
    let jwin = t_max / n + 1;
    let jexp = if r.norm2() <= 1.0 { jwin } else { jwin.min(3) };
    let mut term = t1;
    for _ in 1..=jexp {
        cu = cu + term;
        term = term * r;
    }
    cu = cu + term * (C::ONE - r).inv();
    cu.scale(pref)
}

fn lag_hole(delta: i64, n: usize, w: f64, zb: C, ll: C, t_max: usize) -> C {
    let nn = n as i64;
    let pref = 0.25 / (w / 2.0).sin();
    let n0 = if delta >= 1 { 1 } else { 0 };
    let nmax = t_max / n + 1;
    let linv = ll.inv();
    let mut zn = C::ONE;
    let mut lp = linv;
    let mut sum = C::ZERO;
    for m in 0..=nmax {
        if m >= n0 {
            let tau = (delta - m as i64 * nn).abs() as f64;
            sum = sum + zn * lp * C::exp_i(-w * tau);
        }
        zn = zn * zb;
        lp = lp * linv;
    }
    -(sum.scale(pref))
}

/// The time-domain reference of [`Elec::sigma`] at beat fugacity `zb` (complex; the hole series needs `|zb| < 1`). It is the
/// definition: no plant of `e` enters it except the mass's own (P-W2), so a planted closed form must differ from it.
pub fn sigma_ref_w(e: &Elec, zb: C, p: [f64; 3], l: [f64; 3], t_max: usize) -> M4 {
    let e = &Elec::new_with_list(e.lam, PlantE { undressed: e.plant.undressed, ..PlantE::default() }, e.list.clone(), e.rev);
    let w = photon_w_band(&e.list, l);
    let k = [p[0] - l[0], p[1] - l[1], p[2] - l[2]];
    let b = bands4(&e.w(k));
    let mut tot = M4::ZERO;
    for bo in 0..4 {
        for bi in 0..4 {
            let d = e.times[bo] - e.times[bi];
            let mut mm = M4::ZERO;
            for nb in 0..4 {
                let cf = if b.filled[nb] { lag_hole(d, 3, w, zb, b.lam[nb], t_max) } else { lag_part(d, 3, w, zb, b.lam[nb], t_max) };
                mm = mm.add(&b.proj[nb].sc(cf));
            }
            for f in 0..4 {
                let t = e.ref_vertex(bo, f, l, k).mul(&mm).mul(&e.ref_vertex(bi, f, neg3(l), p));
                tot = if f == 0 { tot.sub(&t) } else { tot.add(&t) };
            }
        }
    }
    tot.add(&e.ref_contact(p, l, w))
}

/// The closed form at a complex beat fugacity, for the comparison with [`sigma_ref_w`] (the same as [`Elec::sigma`] at real `zb`).
pub fn sigma_closed_c(e: &Elec, zb: C, p: [f64; 3], l: [f64; 3]) -> M4 {
    let w = photon_w_band(&e.list, l);
    let k = [p[0] - l[0], p[1] - l[1], p[2] - l[2]];
    let vo = e.run_vertices(l, k, false);
    let vi = e.run_vertices(neg3(l), p, false);
    let (pf, lf) = filled_on(&e.list, e.m(k), k);
    let (plo, pup) = (pf, M4::id().sub(&pf));
    let (ll, lu) = (lf, lf.conj());
    let sh = (w / 2.0).sin();
    let part = |lam: C, d: i64| {
        let ed = C::exp_i(-w * d as f64);
        let first = if d >= 1 { ed * lam.inv() } else { C::ZERO };
        let an = C::exp_i(3.0 * w) * zb;
        (first + ed * (an - lam).inv()).scale(0.25 / sh)
    };
    let hole = |lam: C, d: i64| {
        let ed = C::exp_i(w * d as f64);
        let bn = C::exp_i(-3.0 * w) * zb;
        let inner = if d <= 0 { (lam - bn).inv() } else { bn * (lam * (lam - bn)).inv() };
        -(ed * inner).scale(0.25 / sh)
    };
    let mut tot = M4::ZERO;
    for bo in 0..4 {
        for bi in 0..4 {
            let d = e.times[bo] - e.times[bi];
            let (cu, cl) = (part(lu, d), hole(ll, d));
            // SWAPB (the contract's section 3.3): the particle band takes the hole coefficient and the hole band the particle's
            let (bu, bl) = if e.plant.swapb { (cl, cu) } else { (cu, cl) };
            let m = pup.sc(bu).add(&plo.sc(bl));
            for f in 0..4 {
                let t = vo[bo][f].mul(&m).mul(&vi[bi][f]);
                tot = if f == 0 { tot.sub(&t) } else { tot.add(&t) };
            }
        }
    }
    tot.add(&e.contact(p, l, w))
}

/// Route R's `g_all` on `beat_list()` (`lorentz3c_formula::derivative`, `fac = 1`), for the `lambda = 0` reduction.
pub fn route_r_g(l: [f64; 3]) -> [f64; 3] {
    use crate::lorentz3::{omega_of, sigma_total_band, PlantOpts};
    let list = beat_list();
    let po = PlantOpts::default();
    let wb = 3.0 * photon_w_band(&list, l);
    let m = walk_matrix(&list, neg3(l));
    let (v, _) = vs_of(m);
    let vn = (v[0] * v[0] + v[1] * v[1] + v[2] * v[2]).sqrt();
    let t = wb + omega_of(m);
    let rho = t.min(2.0 * PI - t).max(0.0);
    let hz = (0.01 * rho).clamp(1e-13, 0.02);
    let hp = (0.01 * vn.min(rho)).clamp(1e-12, 0.02);
    let half = |x: M2| x.tr() * C::new(0.5, 0.0);
    let fz = |z: f64| half(sigma_total_band(&list, z, [0.0; 3], l, &po));
    let dz = st5(fz(1.0 + 2.0 * hz), fz(1.0 + hz), fz(1.0 - hz), fz(1.0 - 2.0 * hz), hz);
    let mut g = [0.0; 3];
    for j in 0..3 {
        let fc = |pv: f64| {
            let mut p = [0.0; 3];
            p[j] = pv;
            half(M2::sigma(j).mul(sigma_total_band(&list, 1.0, p, l, &po)))
        };
        let dc = st5(fc(2.0 * hp), fc(hp), fc(-hp), fc(-2.0 * hp), hp);
        g[j] = dz.re + (-dc.im / 3.0);
    }
    g
}

// ---- amendment 2: the arithmetic bar of H5E-G2(b) -------------------------------------------------------------------------
//
// Route R's Sigma on a list at (Z, p, l), evaluated a second time on absolute values (every entry |x|, every sum a sum of
// absolute values, every product of absolute values): the forward-error bound of the expression (Higham, Accuracy and
// Stability, section 3.1), with the photon's phase w carried apart because its rounding is amplified by 1 / sin(w_B / 2).

type R2 = [[f64; 2]; 2];

fn rmul(a: &R2, b: &R2) -> R2 {
    let mut r = [[0.0; 2]; 2];
    for i in 0..2 {
        for j in 0..2 {
            r[i][j] = a[i][0] * b[0][j] + a[i][1] * b[1][j];
        }
    }
    r
}
fn radd(a: &R2, b: &R2) -> R2 {
    [[a[0][0] + b[0][0], a[0][1] + b[0][1]], [a[1][0] + b[1][0], a[1][1] + b[1][1]]]
}
fn rsc(a: &R2, s: f64) -> R2 {
    [[a[0][0] * s, a[0][1] * s], [a[1][0] * s, a[1][1] * s]]
}
const RID: R2 = [[1.0, 0.0], [0.0, 1.0]];

/// `|X_s(c)|` on absolute values, order 0, 1, 2.
fn habs(s: &Sub, c: f64, ord: u8) -> R2 {
    let (cs, sn) = ((s.alpha * c).cos().abs(), (s.alpha * c).sin().abs());
    let x = if s.axis == 2 { [[cs + sn, 0.0], [0.0, cs + sn]] } else { [[cs, sn], [sn, cs]] };
    match ord {
        0 => x,
        1 => {
            let p = if s.axis == 2 { x } else { [[x[1][0], x[1][1]], [x[0][0], x[0][1]]] };
            rsc(&p, s.alpha)
        }
        _ => rsc(&x, s.alpha * s.alpha),
    }
}

/// What the bar is built from, at one point: `S` (the absolute evaluation of every term), `S_w` (each term's absolute value
/// times the bound on its logarithmic derivative in w) and `dw` (the bound on the photon phase's rounding).
pub struct AbsBound {
    pub s: R2,
    pub sw: R2,
    pub dw: f64,
}

/// The absolute evaluation of `lorentz3::sigma_total_band(list, z, p, l)` (closing inside, not wrapped, N frames).
pub fn route_r_abs(list: &[Sub], z: f64, p: [f64; 3], l: [f64; 3]) -> AbsBound {
    let u = f64::EPSILON / 2.0;
    let n = list.len();
    let bl = frame_blocks(list);
    let nb = bl.len() as f64;
    let w = photon_w_band(list, l);
    // the photon: s = (1/2) Re tr U(l/2), rounded along the chain's 3 n + 2 levels (two products and a sum a matrix product)
    let half = [0.5 * l[0], 0.5 * l[1], 0.5 * l[2]];
    let mut ua = RID;
    for s in list {
        ua = rmul(&ua, &habs(s, half[s.axis], 0));
    }
    let ds = ((3 * n + 2) as f64) * u * 0.5 * (ua[0][0] + ua[1][1]);
    let x = (nb * w / 2.0).sin(); // sin(w_B / 2)
    let dw = (2.0 / nb) * ds / x.abs().max(1e-300);
    let k = [p[0] - l[0], p[1] - l[1], p[2] - l[2]];
    let kl = add3(k, l);
    let nl = neg3(l);
    // chains on absolute values
    let chains = |q: [f64; 3], kq: [f64; 3], kk: [f64; 3]| -> (Vec<[R2; 3]>, Vec<R2>) {
        let mut pre = vec![RID; n + 1];
        for t in 0..n {
            pre[t + 1] = rmul(&pre[t], &habs(&list[t], kq[list[t].axis], 0));
        }
        let mut suf = vec![RID; n + 1];
        for t in (0..n).rev() {
            suf[t] = rmul(&habs(&list[t], kk[list[t].axis], 0), &suf[t + 1]);
        }
        let mut sp = vec![[[[0.0; 2]; 2]; 3]; bl.len()];
        let mut ph = vec![[[0.0; 2]; 2]; bl.len()];
        for (b, &(s0, e0)) in bl.iter().enumerate() {
            for t in s0..e0 {
                let a = list[t].axis;
                let tt = rmul(&rmul(&pre[t], &habs(&list[t], kk[a] + 0.5 * q[a], 1)), &suf[t + 1]);
                sp[b][a] = radd(&sp[b][a], &tt);
            }
            ph[b] = rmul(&pre[s0], &suf[s0]);
        }
        (sp, ph)
    };
    let (so, po) = chains(l, kl, k);
    let (si, pi) = chains(nl, k, p);
    // the band at k: projectors (1 +- n.sigma)/2 with n = v/|v| conditioned by |v|_abs / |v|
    let um = walk_matrix(list, k);
    let (v, sv) = vs_of(um);
    let vn = (v[0] * v[0] + v[1] * v[1] + v[2] * v[2]).sqrt();
    let mut uk = RID;
    for s in list {
        uk = rmul(&uk, &habs(s, k[s.axis], 0));
    }
    let vabs = 0.5 * (uk[0][1] + uk[1][0] + uk[0][0] + uk[1][1]);
    let cn = 1.0 + vabs / vn.max(1e-300);
    let pa: R2 = [[0.5 * (1.0 + cn), 0.5 * cn * 2f64.sqrt()], [0.5 * cn * 2f64.sqrt(), 0.5 * (1.0 + cn)]];
    let om = vn.atan2(sv);
    let sh = (w / 2.0).sin().abs();
    let mut s = [[0.0; 2]; 2];
    let mut sw = [[0.0; 2]; 2];
    for bo in 0..bl.len() {
        for bi in 0..bl.len() {
            let d = bi as f64 - bo as f64;
            // |c| and its conditioning: a reciprocal of a difference of two unit-size numbers is conditioned by (2 + |Z|) / |den|
            let ea = C::exp_i(nb * w).scale(z) - C::exp_i(-om);
            let eb = C::exp_i(om) - C::exp_i(-nb * w).scale(z);
            let (da, db) = (ea.norm2().sqrt(), eb.norm2().sqrt());
            let cu = 0.25 / sh * ((if d >= 1.0 { 1.0 } else { 0.0 }) + (1.0 + z) / (da * da));
            let cl = 0.25 / sh * ((1.0 + z) / (db * db)) * (if d >= 1.0 { z.max(1.0) } else { 1.0 });
            let su = 0.25 / sh * ((if d >= 1.0 { 1.0 } else { 0.0 }) + 1.0 / da) * (d.abs() + 1.0 / (2.0 * sh) + nb * z / da + nb);
            let sl = 0.25 / sh * (1.0 / db) * (d.abs() + 1.0 / (2.0 * sh) + nb * z / db + nb);
            let terms = |c: f64, sens: f64, s: &mut R2, sw: &mut R2| {
                let mut add = |x: R2| {
                    *s = radd(s, &rsc(&x, c));
                    *sw = radd(sw, &rsc(&x, sens));
                };
                add(rmul(&rmul(&po[bo], &pa), &pi[bi]));
                for a in 0..3 {
                    add(rmul(&rmul(&so[bo][a], &pa), &si[bi][a]));
                }
            };
            terms(cu, su, &mut s, &mut sw);
            terms(cl, sl, &mut s, &mut sw);
        }
    }
    // the contact: own terms and the pairs of each run, times D(0) = 1/(4 sh), whose logarithmic derivative is 1/(2 tan(w/2))
    let mut ct = rsc(&rmul(&RID, &RID), 0.5 * nb + 0.5 * list.iter().map(|s| s.alpha * s.alpha).sum::<f64>());
    let mut up = RID;
    for s in list {
        up = rmul(&up, &habs(s, p[s.axis], 0));
    }
    ct = rsc(&ct, up[0][0].max(up[0][1]).max(1.0));
    let pl = add3(p, l);
    for &(b0, b1) in &bl {
        for s0 in b0..b1 {
            for s1 in s0 + 1..b1 {
                if list[s0].axis != list[s1].axis {
                    continue;
                }
                let a = list[s0].axis;
                let mut m = RID;
                for t in 0..n {
                    let x = if t == s0 || t == s1 {
                        habs(&list[t], p[a] + 0.5 * l[a], 1)
                    } else if t > s0 && t < s1 {
                        habs(&list[t], pl[list[t].axis], 0)
                    } else {
                        habs(&list[t], p[list[t].axis], 0)
                    };
                    m = rmul(&m, &x);
                }
                ct = radd(&ct, &m);
            }
        }
    }
    let d0 = 0.25 / sh;
    s = radd(&s, &rsc(&ct, d0));
    sw = radd(&sw, &rsc(&ct, d0 / (2.0 * sh)));
    AbsBound { s, sw, dw }
}

/// The rounding count of amendment 2 (H5E-G2(b)): the longest chain of rounded operations in one code's evaluation of one
/// entry of Sigma, outside the photon's phase (carried by `dw`). Counted in `SPEC_HAND5_ELECTRON_AMEND2.md` section 3.
pub const G2B_ROUNDINGS: f64 = 218.0;

/// `hand5::filled_fm` on a given beat list (the same operations when the list is `beat_list()`).
pub fn filled_on(list: &[Sub], m: f64, k: [f64; 3]) -> (M4, C) {
    let (v, s) = vs_of(walk_matrix(list, k));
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
        let qf = [[C::new(0.5 * (1.0 - u[2]), 0.0), C::new(-0.5 * u[0], 0.0)], [C::new(-0.5 * u[0], 0.0), C::new(0.5 * (1.0 + u[2]), 0.0)]];
        pf = pf.add(&kron(qf, pspin));
    }
    (pf, C::new(cm * s, sin_phi))
}

/// Addendum 1: the beat started at its frame `f` (0 the staked beat, 1 its second frame, 2 its third), in matrix order:
/// the blocks of `beat_list()` rotated so the frame acting first in time is the original's frame `f`.
pub fn beat_started_at(f: usize) -> Vec<Sub> {
    let b = beat_list();
    let bl = frame_blocks(&b);
    // time order of the original: blocks 2, 1, 0 (block 2 acts first); started at frame f: time order (2 - f), ..., cyclic
    let time: Vec<usize> = (0..3).map(|t| (2 + 3 - ((t + f) % 3)) % 3).collect();
    let mut v = Vec::new();
    for &bi in time.iter().rev() {
        let (s0, e0) = bl[bi];
        for (i, sub) in b[s0..e0].iter().enumerate() {
            let _ = i;
            v.push(Sub { axis: sub.axis, alpha: sub.alpha, frame: 2 - time.iter().position(|&x| x == bi).unwrap() });
        }
    }
    v
}

// ---- the read on every frame (draft stake HAND-7): the carrier and its turn ------------------------------------------------

/// The read on every frame: `W = W_c W_b W_a` in matrix order over `beat_list()`'s frame blocks `a, b, c` (block 2 acts
/// first), each `W_f = E_f diag(F_f, F_f^dagger) E_f`, `E_f = mix(m_f / 2)`, `m_f = lambda G_f / 3` with `G_f` the frame's
/// own five hops' turns (`sum_f G_f = G`, `ReadLeak.beat_leak`).
pub fn per_frame_w(lam: f64, k: [f64; 3]) -> M4 {
    let list = beat_list();
    let bl = frame_blocks(&list);
    let mut w = M4::id();
    for &(s0, e0) in &bl {
        let fr = walk_matrix(&list[s0..e0], k);
        let gf: f64 = list[s0..e0].iter().map(|s| 1.0 - (2.0 * s.alpha * k[s.axis]).cos()).sum();
        let mf = lam / 3.0 * gf;
        let e = f_val(mf);
        let mut d = M4::ZERO;
        for i in 0..2 {
            for j in 0..2 {
                d.m[i][j] = fr.m[i][j];
                d.m[2 + i][2 + j] = fr.adj().m[i][j];
            }
        }
        w = w.mul(&e.mul(&d).mul(&e));
    }
    w
}

/// One frame of [`per_frame_w`], block `b` of `beat_list()` (0 acts last in time).
pub fn per_frame_factor(lam: f64, b: usize, k: [f64; 3]) -> M4 {
    let list = beat_list();
    let (s0, e0) = frame_blocks(&list)[b];
    let fr = walk_matrix(&list[s0..e0], k);
    let gf: f64 = list[s0..e0].iter().map(|s| 1.0 - (2.0 * s.alpha * k[s.axis]).cos()).sum();
    let e = f_val(lam / 3.0 * gf);
    let mut d = M4::ZERO;
    for i in 0..2 {
        for j in 0..2 {
            d.m[i][j] = fr.m[i][j];
            d.m[2 + i][2 + j] = fr.adj().m[i][j];
        }
    }
    e.mul(&d).mul(&e)
}

// ---- HAND-7 review B1/B4: the one-sided frame (a travel and then a read) ---------------------------------------------------

/// The mirror's choice for the one-sided carrier: `SameSlot` puts each frame's own adjoint `F_f^dagger` in its slot (the
/// mirror block is `U(-k)`); `Reversed` puts HAND-5's `U^dagger` frame by frame (slot `t` holds `F_{3-t}^dagger`, the
/// mirror's frames in reversed time), so thing and mirror are degenerate at `lambda = 0`.
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum MirrorKind {
    SameSlot,
    Reversed,
}

fn emb2(a: &M2, b: &M2) -> M4 {
    let mut d = M4::ZERO;
    for i in 0..2 {
        for j in 0..2 {
            d.m[i][j] = a.m[i][j];
            d.m[2 + i][2 + j] = b.m[i][j];
        }
    }
    d
}

/// One slot of the one-sided carrier, time slot `t` (0 acts first): `mix(m_t) diag(F_thing, F_mirror)`, the read after the
/// travel; `m_t = lambda G_t / 3` with `G_t` the thing frame's own five hops.
pub fn one_sided_slot(lam: f64, mk: MirrorKind, t: usize, k: [f64; 3]) -> M4 {
    let list = beat_list();
    let bl = frame_blocks(&list);
    let (s0, e0) = bl[2 - t];
    let fr = walk_matrix(&list[s0..e0], k);
    let mb = match mk {
        MirrorKind::SameSlot => 2 - t,
        MirrorKind::Reversed => t,
    };
    let (ms, me) = bl[mb];
    let fm = walk_matrix(&list[ms..me], k).adj();
    let gt: f64 = list[s0..e0].iter().map(|s| 1.0 - (2.0 * s.alpha * k[s.axis]).cos()).sum();
    crate::hand5::mix(lam / 3.0 * gt).mul(&emb2(&fr, &fm))
}

/// The one-sided carrier `W = S_2 S_1 S_0` (matrix order, slot 0 acts first).
pub fn one_sided_w(lam: f64, mk: MirrorKind, k: [f64; 3]) -> M4 {
    one_sided_slot(lam, mk, 2, k).mul(&one_sided_slot(lam, mk, 1, k)).mul(&one_sided_slot(lam, mk, 0, k))
}

/// The half-gap of a unitary 4 by 4: `min_n min(|phi_n|, pi - |phi_n|)` over its eigenphases.
pub fn half_gap4(w: &M4) -> f64 {
    let b = bands4(w);
    b.lam.iter().map(|l| {
        let p = l.im.atan2(l.re).abs();
        p.min(PI - p)
    }).fold(f64::INFINITY, f64::min)
}

// ---- the read after every hop (ReadLeak.beat_leak: fifteen reads a beat) -----------------------------------------------------

/// One time slot `j` (0 acts first) of the per-hop carrier: `mix(m_j) diag(X_thing, X_mirror)`, the read after the hop,
/// `m_j = lambda (1 - cos (2 al k_a)) / 3`, the hop's share of the beat's leak `G / 3` (`ReadLeak.colour_leak`).
/// `SameSlot`: the mirror's hop is the thing hop's adjoint; `Reversed`: HAND-5's `U^dagger` hop by hop (slot `j` holds
/// the adjoint of the thing's hop at time `14 - j`).
pub fn per_hop_slot(lam: f64, mk: MirrorKind, j: usize, k: [f64; 3]) -> M4 {
    let list = beat_list();
    let th = list[14 - j];
    let mi = match mk {
        MirrorKind::SameSlot => list[14 - j],
        MirrorKind::Reversed => list[j],
    };
    let x = walk_matrix(&[th], k);
    let y = walk_matrix(&[mi], k).adj();
    let mj = lam / 3.0 * (1.0 - (2.0 * th.alpha * k[th.axis]).cos());
    crate::hand5::mix(mj).mul(&emb2(&x, &y))
}

/// The per-hop carrier, matrix order slot 14 leftmost.
pub fn per_hop_w(lam: f64, mk: MirrorKind, k: [f64; 3]) -> M4 {
    let mut w = M4::id();
    for j in (0..15).rev() {
        w = w.mul(&per_hop_slot(lam, mk, j, k));
    }
    w
}

/// The product of the first `n` time slots (the conjugator of the turn: `n = 5`, the first frame).
pub fn per_hop_first(lam: f64, mk: MirrorKind, n: usize, k: [f64; 3]) -> M4 {
    let mut w = M4::id();
    for j in (0..n).rev() {
        w = w.mul(&per_hop_slot(lam, mk, j, k));
    }
    w
}

// ---- the compounded keep (ReadLeak.hop_keep): a read after each hop keeps prod (1 - p_i) ------------------------------------

/// Each hop's leak at strength `lambda`: `lambda p_i`, `p_i = (1 - cos (2 al k_a)) / 3` (`ReadLeak.colour_leak`).
pub fn hop_leaks(lam: f64, k: [f64; 3]) -> Vec<f64> {
    beat_list().iter().map(|s| lam * (1.0 - (2.0 * s.alpha * k[s.axis]).cos()) / 3.0).collect()
}

/// The beat's compounded leak `K_b = 1 - prod_i (1 - lambda p_i)` and its decay `Gamma = -sum_i ln (1 - lambda p_i)`.
pub fn kb_gamma(lam: f64, k: [f64; 3]) -> (f64, f64) {
    let p = hop_leaks(lam, k);
    let keep: f64 = p.iter().map(|x| 1.0 - x).product();
    (1.0 - keep, -p.iter().map(|x| (1.0 - x).ln()).sum::<f64>())
}

/// The once-a-beat carrier `E diag(U, U^dagger) E`, `E = mix(m / 2)`, with the mass `m` given.
pub fn once_w(m: f64, k: [f64; 3]) -> M4 {
    let u = walk_matrix(&beat_list(), k);
    let e = f_val(m);
    e.mul(&emb2(&u, &u.adj())).mul(&e)
}

/// The per-hop carrier with each hop's read as its own factor `mix(theta_j)`, `theta_j = form(lambda p_j)`.
pub fn per_hop_w_form(lam: f64, mk: MirrorKind, form: fn(f64) -> f64, k: [f64; 3]) -> M4 {
    let list = beat_list();
    let mut w = M4::id();
    for j in (0..15).rev() {
        let th = list[14 - j];
        let mi = match mk {
            MirrorKind::SameSlot => list[14 - j],
            MirrorKind::Reversed => list[j],
        };
        let x = walk_matrix(&[th], k);
        let y = walk_matrix(&[mi], k).adj();
        let p = lam * (1.0 - (2.0 * th.alpha * k[th.axis]).cos()) / 3.0;
        w = w.mul(&crate::hand5::mix(form(p)).mul(&emb2(&x, &y)));
    }
    w
}

/// The first `n` time slots of [`per_hop_w_form`] (the turn's conjugator, `n = 5`).
pub fn per_hop_first_form(lam: f64, mk: MirrorKind, form: fn(f64) -> f64, n: usize, k: [f64; 3]) -> M4 {
    let list = beat_list();
    let mut w = M4::id();
    for j in (0..n).rev() {
        let th = list[14 - j];
        let mi = match mk {
            MirrorKind::SameSlot => list[14 - j],
            MirrorKind::Reversed => list[j],
        };
        let x = walk_matrix(&[th], k);
        let y = walk_matrix(&[mi], k).adj();
        let p = lam * (1.0 - (2.0 * th.alpha * k[th.axis]).cos()) / 3.0;
        w = w.mul(&crate::hand5::mix(form(p)).mul(&emb2(&x, &y)));
    }
    w
}

/// The time-first frame of the beat, `diag(F, F)` on both blocks (the once-a-beat carrier's turn conjugator).
pub fn first_frame_both(k: [f64; 3]) -> M4 {
    let list = beat_list();
    let bl = frame_blocks(&list);
    let (s0, e0) = bl[2];
    let f = walk_matrix(&list[s0..e0], k);
    emb2(&f, &f)
}

/// The slots' adjoints in the slots' own order (the own-adjoint mirror of a whole list).
pub fn own_adjoint(list: &[Sub], k: [f64; 3]) -> M2 {
    let mut r = M2::id();
    for s in list {
        r = r.mul(walk_matrix(&[*s], k).adj());
    }
    r
}

/// The once-a-beat carrier under the own-adjoint mirror, `E diag(U, U~) E`, `U~` the slots' adjoints in their own order.
pub fn once_w_own(m: f64, k: [f64; 3]) -> M4 {
    let list = beat_list();
    let u = walk_matrix(&list, k);
    let e = f_val(m);
    e.mul(&emb2(&u, &own_adjoint(&list, k))).mul(&e)
}

/// Its turn conjugator: the time-first frame and that frame's own adjoint.
pub fn first_frame_own(k: [f64; 3]) -> M4 {
    let list = beat_list();
    let bl = frame_blocks(&list);
    let (s0, e0) = bl[2];
    emb2(&walk_matrix(&list[s0..e0], k), &own_adjoint(&list[s0..e0], k))
}

// ---- the read once a frame, three a beat, with the compounded keep (the lead, 2026-12-14: "isnt it thirds?") ------------

/// A frame's leak compounded over its own five hops: `l_f = 1 - prod_{s in f} (1 - lambda p_s)`, so that the beat's keep
/// `prod_f (1 - l_f)` is the compounded keep `1 - K_b`. `t` is the time slot (0 acts first; block `2 - t`).
pub fn frame_leak(lam: f64, t: usize, k: [f64; 3]) -> f64 {
    let list = beat_list();
    let (s0, e0) = frame_blocks(&list)[2 - t];
    1.0 - list[s0..e0].iter().map(|s| 1.0 - lam * (1.0 - (2.0 * s.alpha * k[s.axis]).cos()) / 3.0).product::<f64>()
}

/// One frame's factor with its read: one-sided `mix(theta) diag(F, M)` (a travel and then a read) or straddled
/// `mix(theta / 2) diag(F, M) mix(theta / 2)`, `theta = form(l_f)`; the mirror as [`MirrorKind`].
pub fn frame_read_slot(lam: f64, mk: MirrorKind, form: fn(f64) -> f64, straddle: bool, t: usize, k: [f64; 3]) -> M4 {
    let list = beat_list();
    let bl = frame_blocks(&list);
    let (s0, e0) = bl[2 - t];
    let fr = walk_matrix(&list[s0..e0], k);
    let mb = match mk {
        MirrorKind::SameSlot => 2 - t,
        MirrorKind::Reversed => t,
    };
    let (ms, me) = bl[mb];
    let fm = walk_matrix(&list[ms..me], k).adj();
    let th = form(frame_leak(lam, t, k));
    let d = emb2(&fr, &fm);
    if straddle {
        let e = f_val(th);
        e.mul(&d).mul(&e)
    } else {
        crate::hand5::mix(th).mul(&d)
    }
}

/// The beat of three frame reads, `S_2 S_1 S_0` in matrix order.
pub fn frame_read_w(lam: f64, mk: MirrorKind, form: fn(f64) -> f64, straddle: bool, k: [f64; 3]) -> M4 {
    frame_read_slot(lam, mk, form, straddle, 2, k)
        .mul(&frame_read_slot(lam, mk, form, straddle, 1, k))
        .mul(&frame_read_slot(lam, mk, form, straddle, 0, k))
}
