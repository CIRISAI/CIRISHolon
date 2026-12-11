//! Bit-for-bit referee of the HAND-1 kernel fragment (`engine/kernel/SPEC_HAND1.md`, stage A):
//! `holon_unify::lorentz3::pol_integrand_l` at one point, using the kernel's own transcendentals
//! (`loop1::sincos` and `beat2::atan2_k`), never platform `f64::sin`, `f64::cos` or `f64::atan2`,
//! and no `mul_add`. Every sum and product follows the binding operation order of SPEC_HAND1.md.

use crate::bk_trig::atan2_k;
use crate::loop1;
use holon_unify::lorentz::{C, M2};

#[derive(Clone, Copy, Debug)]
pub struct Sub {
    pub axis: usize,
    pub alpha: f64,
    pub frame: usize,
}

fn vs_of(m: M2) -> ([f64; 3], f64) {
    let s = 0.5 * (m.m[0][0] + m.m[1][1]).re;
    let v0 = -0.5 * (m.m[0][1] + m.m[1][0]).im;
    let v1 = 0.5 * (m.m[1][0] - m.m[0][1]).re;
    let v2 = 0.5 * (m.m[1][1].im - m.m[0][0].im);
    ([v0, v1, v2], s)
}

/// Plant bit P-H2: the link's second-order term left out (`no_link_d2`).
pub const PLANT_PH2: u32 = 0x01;
/// Plant bit P-H3: sub-step 7 dropped from the link's first-order vertex (`drop = Some(7)`).
pub const PLANT_PH3: u32 = 0x02;
/// Plant bit P-H4: the link on axis `a` read with the first-order vertices of axis `(a + 1) % 3` (`shift_axis`).
pub const PLANT_PH4: u32 = 0x04;
/// Plant bit P-H8: cross-frame pairs left out of both second-order terms (`no_cross_frame`).
pub const PLANT_PH8: u32 = 0x08;
/// Mask of all defined plant bits.
pub const PLANT_MASK: u32 = 0x0f;

/// The five list identifiers of SPEC_HAND1 section 3.
pub const LIST_NAMES: [&str; 5] = ["beat_list", "beat_rev_list", "triple_list", "control_list", "frame_list"];

/// The four field identifiers of SPEC_HAND1 section 2.
pub const FIELD_NAMES: [&str; 4] = ["phi", "A0", "A1", "A2"];

/// The six `q` vectors tested: `{0.4, 0.0125} * e_a` for `a = 0, 1, 2`.
pub const Q_VECS: [[f64; 3]; 6] = [
    [0.4, 0.0, 0.0],
    [0.0125, 0.0, 0.0],
    [0.0, 0.4, 0.0],
    [0.0, 0.0125, 0.0],
    [0.0, 0.0, 0.4],
    [0.0, 0.0, 0.0125],
];

fn push_frame(o: [usize; 3], frame: usize, out: &mut Vec<Sub>) {
    for (axis, alpha) in [(o[0], 0.5), (o[1], 0.5), (o[2], 1.0), (o[1], 0.5), (o[0], 0.5)] {
        out.push(Sub { axis, alpha, frame });
    }
}

/// Build `(list, slots)` for `list_id` in `0..=4` (SPEC_HAND1 section 3).
pub fn build_list(list_id: usize) -> (Vec<Sub>, Vec<usize>) {
    let mut v = Vec::with_capacity(15);
    match list_id {
        0 => {
            // beat_list
            push_frame([2, 0, 1], 0, &mut v);
            push_frame([1, 2, 0], 1, &mut v);
            push_frame([0, 1, 2], 2, &mut v);
            (v, vec![0, 5, 10])
        }
        1 => {
            // beat_rev_list
            push_frame([0, 1, 2], 2, &mut v);
            push_frame([1, 2, 0], 1, &mut v);
            push_frame([2, 0, 1], 0, &mut v);
            (v, vec![0, 5, 10])
        }
        2 => {
            // triple_list
            push_frame([0, 1, 2], 0, &mut v);
            push_frame([0, 1, 2], 1, &mut v);
            push_frame([0, 1, 2], 2, &mut v);
            (v, vec![0, 5, 10])
        }
        3 => {
            // control_list
            push_frame([1, 2, 0], 0, &mut v);
            push_frame([0, 1, 2], 1, &mut v);
            push_frame([0, 1, 2], 2, &mut v);
            (v, vec![0, 5, 10])
        }
        4 => {
            // frame_list
            push_frame([0, 1, 2], 0, &mut v);
            (v, vec![0])
        }
        _ => panic!("hand1::build_list: list_id {list_id} out of range 0..=4"),
    }
}

#[inline]
fn exp_i(t: f64) -> C {
    let (s, c) = loop1::sincos(t);
    C { re: c, im: s }
}

#[inline]
fn add3(a: [f64; 3], b: [f64; 3]) -> [f64; 3] {
    [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
}

#[inline]
fn neg3(a: [f64; 3]) -> [f64; 3] {
    [-a[0], -a[1], -a[2]]
}

/// SPEC_HAND1 section 4.1: `step(t, c, order)`.
fn step(s: &Sub, c: f64, order: u8) -> M2 {
    let a = s.alpha;
    let (sn, cs) = loop1::sincos(a * c);
    let x = M2::id().sc(C::new(cs, 0.0)).add(M2::sigma(s.axis).sc(C::new(0.0, -sn)));
    match order {
        0 => x,
        1 => M2::sigma(s.axis).mul(x).sc(C::new(0.0, -a)),
        _ => x.sc(C::new((-a) * a, 0.0)),
    }
}

/// SPEC_HAND1 section 4.2: `walk_matrix(k)`.
fn walk_matrix(list: &[Sub], k: [f64; 3]) -> M2 {
    let mut r = M2::id();
    for s in list {
        r = r.mul(step(s, k[s.axis], 0));
    }
    r
}

/// `|v|` of the walk matrix of `list_id` at `k` (the vector part of `U = s - i v . sigma`): zero exactly at a node.
/// Read by gate G-D2a of `engine/kernel/SPEC_HAND1_DRIVE_AMEND3.md`; no integrand is formed.
pub fn walk_vn(list_id: usize, k: [f64; 3]) -> f64 {
    let (list, _) = build_list(list_id);
    let (v, _) = vs_of(walk_matrix(&list, k));
    ((v[0] * v[0] + v[1] * v[1]) + v[2] * v[2]).sqrt()
}

struct Band {
    pu: M2,
    pl: M2,
    lu: C,
    ll: C,
}

/// SPEC_HAND1 section 4.3: `band_l(k)`.
fn band_l(list: &[Sub], k: [f64; 3]) -> Band {
    let (v, s) = vs_of(walk_matrix(list, k));
    let vn = ((v[0] * v[0] + v[1] * v[1]) + v[2] * v[2]).sqrt();
    let n = if vn > 1e-14 { [v[0] / vn, v[1] / vn, v[2] / vn] } else { [0.0, 0.0, 1.0] };
    let mut ns = M2::ZERO;
    for a in 0..3 {
        ns = ns.add(M2::sigma(a).sc(C::new(n[a], 0.0)));
    }
    let h = C::new(0.5, 0.0);
    let om = atan2_k(vn, s);
    Band {
        pu: M2::id().add(ns).sc(h),
        pl: M2::id().sub(ns).sc(h),
        lu: exp_i(-om),
        ll: exp_i(om),
    }
}

/// SPEC_HAND1 section 4.4: `phi_static_vertex_l(q, k)`.
fn phi_static_vertex_l(list: &[Sub], slots: &[usize], q: [f64; 3], k: [f64; 3]) -> M2 {
    let kq = add3(k, q);
    let mut tot = M2::ZERO;
    for &i in slots {
        let mut r = M2::id();
        for (t, s) in list.iter().enumerate() {
            let c = if t < i { kq[s.axis] } else { k[s.axis] };
            r = r.mul(step(s, c, 0));
        }
        tot = tot.add(r);
    }
    tot.sc(C::new(0.0, -1.0))
}

/// SPEC_HAND1 section 4.5: `vertex_spatial_l_opt(a, q, k, drop_7)`.
fn vertex_spatial_l_opt(list: &[Sub], a: usize, q: [f64; 3], k: [f64; 3], drop_7: bool) -> M2 {
    let n = list.len();
    let kq = add3(k, q);
    let mut pre = Vec::with_capacity(n + 1);
    pre.push(M2::id());
    for t in 0..n {
        pre.push(pre[t].mul(step(&list[t], kq[list[t].axis], 0)));
    }
    let mut suf = vec![M2::id(); n + 1];
    for t in (0..n).rev() {
        suf[t] = step(&list[t], k[list[t].axis], 0).mul(suf[t + 1]);
    }
    let mut tot = M2::ZERO;
    for (s, sub) in list.iter().enumerate() {
        if sub.axis == a && !(drop_7 && s == 7) {
            let mid = k[a] + 0.5 * q[a];
            let term = pre[s].mul(step(sub, mid, 1)).mul(suf[s + 1]);
            tot = tot.add(term);
        }
    }
    tot.sc(C::new(-1.0, 0.0))
}

/// SPEC_HAND1 section 4.6: `phi_static_d2_l(q, k, cross)`.
fn phi_static_d2_l(list: &[Sub], slots: &[usize], q: [f64; 3], k: [f64; 3], cross: bool) -> M2 {
    let mut tot = walk_matrix(list, k).sc(C::new(-(slots.len() as f64), 0.0));
    if !cross {
        return tot;
    }
    for (ni, &i) in slots.iter().enumerate() {
        for &ip in &slots[ni + 1..] {
            for sg in [1.0f64, -1.0] {
                let kq = [k[0] + sg * q[0], k[1] + sg * q[1], k[2] + sg * q[2]];
                let mut r = M2::id();
                for (t, s) in list.iter().enumerate() {
                    let c = if t >= i && t < ip { kq[s.axis] } else { k[s.axis] };
                    r = r.mul(step(s, c, 0));
                }
                tot = tot.sub(r);
            }
        }
    }
    tot
}

/// SPEC_HAND1 section 4.7: `contact_pair(a, q, k, cross)`.
fn contact_pair(list: &[Sub], a: usize, q: [f64; 3], k: [f64; 3], cross: bool) -> M2 {
    let n = list.len();
    let ax_slots: Vec<usize> = (0..n).filter(|&s| list[s].axis == a).collect();
    let mut tot = M2::ZERO;
    for &s in &ax_slots {
        let mut r = M2::id();
        for (t, sub) in list.iter().enumerate() {
            let ord = if t == s { 2 } else { 0 };
            r = r.mul(step(sub, k[sub.axis], ord));
        }
        tot = tot.add(r);
    }
    for (i, &s) in ax_slots.iter().enumerate() {
        for &sp in &ax_slots[i + 1..] {
            if !cross && list[s].frame != list[sp].frame {
                continue;
            }
            for sg in [1.0f64, -1.0] {
                let kq = [k[0] + sg * q[0], k[1] + sg * q[1], k[2] + sg * q[2]];
                let cm = k[a] + (0.5 * sg) * q[a];
                let mut r = M2::id();
                for (t, sub) in list.iter().enumerate() {
                    let (c, ord) = if t < s || t > sp {
                        (k[sub.axis], 0)
                    } else if t == s || t == sp {
                        (cm, 1)
                    } else {
                        (kq[sub.axis], 0)
                    };
                    r = r.mul(step(sub, c, ord));
                }
                tot = tot.add(r);
            }
        }
    }
    tot
}

fn pol_v1(list: &[Sub], slots: &[usize], field: usize, q: [f64; 3], k: [f64; 3], plants: u32) -> M2 {
    if field == 0 {
        phi_static_vertex_l(list, slots, q, k)
    } else {
        let a = field - 1;
        let a_eff = if (plants & PLANT_PH4) != 0 { (a + 1) % 3 } else { a };
        vertex_spatial_l_opt(list, a_eff, q, k, (plants & PLANT_PH3) != 0)
    }
}

fn pol_d2(list: &[Sub], slots: &[usize], field: usize, q: [f64; 3], k: [f64; 3], plants: u32) -> M2 {
    let cross = (plants & PLANT_PH8) == 0;
    if field == 0 {
        phi_static_d2_l(list, slots, q, k, cross)
    } else if (plants & PLANT_PH2) != 0 {
        M2::ZERO
    } else {
        contact_pair(list, field - 1, q, k, cross)
    }
}

#[inline]
fn tr4(a: M2, b: M2, c: M2, d: M2) -> C {
    a.mul(b).mul(c).mul(d).tr()
}

/// SPEC_HAND1 section 4.8: `pol_integrand_l` at one point using kernel transcendentals.
pub fn pol_integrand(list_id: usize, field: usize, plants: u32, q: [f64; 3], k: [f64; 3]) -> [f64; 2] {
    assert!(list_id <= 4, "hand1: list_id {list_id} > 4");
    assert!(field <= 3, "hand1: field {field} > 3");
    assert!((plants & !PLANT_MASK) == 0, "hand1: invalid plant bits 0x{plants:x}");
    let (list, slots) = build_list(list_id);
    let b0 = band_l(&list, k);
    let d2 = pol_d2(&list, &slots, field, q, k, plants);
    let mut tot = b0.pl.mul(d2).tr();
    let mut pff = C::ZERO;
    for sg in [1.0f64, -1.0] {
        let qs = [sg * q[0], sg * q[1], sg * q[2]];
        let kq = add3(k, qs);
        let nqs = neg3(qs);
        let bq = band_l(&list, kq);
        let out = pol_v1(&list, &slots, field, qs, k, plants);
        let back = pol_v1(&list, &slots, field, nqs, kq, plants);
        tot = tot + tr4(b0.pl, back, bq.pu, out) * (b0.ll - bq.lu).inv();
        if sg > 0.0 {
            pff = tr4(b0.pl, back, bq.pl, out) * (b0.ll * bq.ll).inv();
        }
    }
    let r = (C::I * b0.ll.inv()) * tot - C::I * pff;
    [r.re, r.im]
}

/// Stateful mirror of the HAND-1 kernel fragment's exports (`h1_init`, `h1_eval`, `h1_refusals`).
#[derive(Clone, Debug, Default)]
pub struct Hand1 {
    pub refusals: i32,
    pub last_rc: i32,
    pub out: [f64; 2],
}

impl Hand1 {
    pub fn new() -> Hand1 {
        Hand1::default()
    }
    pub fn init(&mut self) {
        self.refusals = 0;
        self.last_rc = 0;
        self.out = [0.0, 0.0];
    }
    /// Mirrors `h1_eval` / `h1_eval_args`: validates inputs, returns `1` on success and `0` on refusal.
    pub fn eval(&mut self, list_id: i32, field: i32, plants: i32, q: [f64; 3], k: [f64; 3]) -> i32 {
        let ok = (0..=4).contains(&list_id)
            && (0..=3).contains(&field)
            && (plants & !(PLANT_MASK as i32)) == 0
            && q[0].abs() < 32.0
            && q[1].abs() < 32.0
            && q[2].abs() < 32.0
            && k[0].abs() < 32.0
            && k[1].abs() < 32.0
            && k[2].abs() < 32.0;
        if !ok {
            self.out = [0.0, 0.0];
            self.refusals += 1;
            self.last_rc = 0;
            return 0;
        }
        self.out = pol_integrand(list_id as usize, field as usize, plants as u32, q, k);
        self.last_rc = 1;
        1
    }
}
