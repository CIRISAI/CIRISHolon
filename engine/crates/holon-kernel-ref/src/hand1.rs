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
pub fn walk_matrix(list: &[Sub], k: [f64; 3]) -> M2 {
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

pub fn pol_v1(list: &[Sub], slots: &[usize], field: usize, q: [f64; 3], k: [f64; 3], plants: u32) -> M2 {
    if field == 0 {
        phi_static_vertex_l(list, slots, q, k)
    } else {
        let a = field - 1;
        let a_eff = if (plants & PLANT_PH4) != 0 { (a + 1) % 3 } else { a };
        vertex_spatial_l_opt(list, a_eff, q, k, (plants & PLANT_PH3) != 0)
    }
}

pub fn pol_d2(list: &[Sub], slots: &[usize], field: usize, q: [f64; 3], k: [f64; 3], plants: u32) -> M2 {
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

// ---------------------------------------------------------------------------------------------------------------------
// Stage A2 (`engine/kernel/SPEC_HAND1_READ.md`): the read inside light's loop. Written from the specification's sections
// 3 to 5 with `loop1::sincos`, no platform transcendental and no `mul_add`.
// ---------------------------------------------------------------------------------------------------------------------

/// The read's axis, `sin(pi / 3)` and `cos(pi / 3)` as `f64` (SPEC_HAND1_READ section 1).
pub const N0: f64 = 0.8660254037844386;
pub const N2: f64 = 0.5000000000000001;

/// P-R1: the sum's first term scaled.
pub const RPLANT_R1: u32 = 0x01;
/// P-R1b: the hole's turn used for both things.
pub const RPLANT_R1B: u32 = 0x02;
/// P-R2: the keep applied along `n` as well.
pub const RPLANT_R2: u32 = 0x04;
/// P-R2b: the read's axis put along `z`.
pub const RPLANT_R2B: u32 = 0x08;
pub const RPLANT_MASK: u32 = 0x0f;

/// Section 3: the list's turn of a mode, `G(k)`.
pub fn turn_g_list(list: &[Sub], k: [f64; 3]) -> f64 {
    let mut g = 0.0f64;
    for s in list {
        let (_sn, cs) = loop1::sincos((2.0 * s.alpha) * k[s.axis]);
        g = g + (1.0 - cs);
    }
    g
}

/// Section 3 by list id.
pub fn turn_g(list_id: usize, k: [f64; 3]) -> f64 {
    let (list, _) = build_list(list_id);
    turn_g_list(&list, k)
}

#[inline]
fn read_axis(rplants: u32) -> [f64; 3] {
    if rplants & RPLANT_R2B != 0 {
        [0.0, 0.0, 1.0]
    } else {
        [N0, 0.0, N2]
    }
}

/// Section 4.2 step 1: the read on a vector.
fn read_p(eps: f64, n: [f64; 3], rplants: u32) -> [[f64; 3]; 3] {
    let mut p = [[0.0f64; 3]; 3];
    for i in 0..3 {
        for l in 0..3 {
            p[i][l] = if rplants & RPLANT_R2 != 0 {
                if i == l {
                    eps
                } else {
                    0.0
                }
            } else {
                (((1.0 - eps) * n[i]) * n[l]) + (if i == l { eps } else { 0.0 })
            };
        }
    }
    p
}

/// Section 4.2 steps 2 to 4: one beat on a flavour vector.
fn beat_m(phi: f64, p: &[[f64; 3]; 3]) -> [[f64; 3]; 3] {
    let (s, c) = loop1::sincos(phi);
    let rz = [[c, -s, 0.0], [s, c, 0.0], [0.0, 0.0, 1.0]];
    let mut m = [[0.0f64; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            m[i][j] = ((0.0 + (p[i][0] * rz[0][j])) + (p[i][1] * rz[1][j])) + (p[i][2] * rz[2][j]);
        }
    }
    m
}

/// Section 4.1: the pivot rule and the solve on the upper `r` rows and `r + 1` columns of `a`.
fn solve_read(a: &mut [[C; 10]; 9], r: usize) {
    for c in 0..r {
        let mut p = c;
        for x in (c + 1)..r {
            if !(a[p][c].norm2() > a[x][c].norm2()) {
                p = x;
            }
        }
        if p != c {
            for l in 0..=r {
                let t = a[c][l];
                a[c][l] = a[p][l];
                a[p][l] = t;
            }
        }
        let d = a[c][c].inv();
        for l in c..=r {
            a[c][l] = a[c][l] * d;
        }
        for row in 0..r {
            if row != c {
                let f = a[row][c];
                for l in c..=r {
                    let t = a[c][l];
                    a[row][l] = a[row][l] - (f * t);
                }
            }
        }
    }
}

/// Section 4.3: weight 0, two things read apart. `phi1` is the hole's turn, `phi2` the particle's.
pub fn pair_sum(phi1: f64, phi2: f64, eps: f64, z: C, rplants: u32) -> C {
    let n = read_axis(rplants);
    let p = read_p(eps, n, rplants);
    let (m1, m2) = (beat_m(phi1, &p), beat_m(phi2, &p));
    let mut a = [[C::ZERO; 10]; 9];
    for i in 0..3 {
        for j in 0..3 {
            for l in 0..3 {
                for m in 0..3 {
                    let v = z.scale((-m1[i][l]) * m2[j][m]);
                    a[3 * i + j][3 * l + m] = if i == l && j == m { C::new(1.0 + v.re, 0.0 + v.im) } else { v };
                }
            }
            a[3 * i + j][9] = C::new(n[i] * n[j], 0.0);
        }
    }
    solve_read(&mut a, 9);
    let mut s = C::ZERO;
    for i in 0..3 {
        for j in 0..3 {
            s = s + a[3 * i + j][9].scale(n[i] * n[j]);
        }
    }
    if rplants & RPLANT_R1 != 0 {
        s = C::new(s.re - 0.0199, s.im);
    }
    s
}

/// Section 4.4: weight 1, one line read once a beat, going forward with turn `phi_p` and coming back with `phi_h`.
pub fn line_sum(phi_p: f64, phi_h: f64, eps: f64, z: C, rplants: u32) -> C {
    let n = read_axis(rplants);
    let p = read_p(eps, n, rplants);
    let (pb, d) = (0.5 * (phi_p + phi_h), 0.5 * (phi_p - phi_h));
    let (s, c) = loop1::sincos(pb);
    let (sd, cd) = loop1::sincos(d);
    let mut t = [[C::ZERO; 4]; 4];
    t[0][0] = C::new(cd, 0.0);
    t[0][3] = C::new(0.0, -sd);
    t[1][1] = C::new(c, 0.0);
    t[1][2] = C::new(-s, 0.0);
    t[2][1] = C::new(s, 0.0);
    t[2][2] = C::new(c, 0.0);
    t[3][0] = C::new(0.0, -sd);
    t[3][3] = C::new(cd, 0.0);
    let mut mm = [[C::ZERO; 4]; 4];
    for j in 0..4 {
        mm[0][j] = t[0][j];
        for i in 0..3 {
            let mut v = C::ZERO;
            for l in 0..3 {
                v = v + t[1 + l][j].scale(p[i][l]);
            }
            mm[1 + i][j] = v;
        }
    }
    let mut a = [[C::ZERO; 10]; 9];
    for i in 0..4 {
        for j in 0..4 {
            let v = z * mm[i][j];
            a[i][j] = if i == j { C::ONE - v } else { C::ZERO - v };
        }
        a[i][4] = if i == 0 { C::ZERO } else { C::new(n[i - 1], 0.0) };
    }
    if sd == 0.0 {
        a[0][0] = C::ONE;
    }
    solve_read(&mut a, 4);
    let mut sum = C::ZERO;
    for i in 0..3 {
        sum = sum + a[1 + i][4].scale(n[i]);
    }
    if rplants & RPLANT_R1 != 0 {
        sum = C::new(sum.re - 0.01, sum.im);
    }
    sum
}

/// Section 4.5: HAND-1's integrand with the read inside the loop.
#[allow(clippy::too_many_arguments)]
pub fn pol_integrand_read(list_id: usize, field: usize, plants: u32, q: [f64; 3], k: [f64; 3], delta: f64, eps: f64, weight: u32, rplants: u32) -> [f64; 2] {
    assert!(list_id <= 4, "hand1: list_id {list_id} > 4");
    assert!(field <= 3, "hand1: field {field} > 3");
    assert!((plants & !PLANT_MASK) == 0, "hand1: invalid plant bits 0x{plants:x}");
    assert!(weight <= 1, "hand1: weight {weight} > 1");
    assert!((rplants & !RPLANT_MASK) == 0, "hand1: invalid read plant bits 0x{rplants:x}");
    let (list, slots) = build_list(list_id);
    let b0 = band_l(&list, k);
    let phi0 = delta * turn_g_list(&list, k);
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
        let phiq = if rplants & RPLANT_R1B != 0 { phi0 } else { delta * turn_g_list(&list, kq) };
        let z = bq.lu * b0.ll.inv();
        let s = if weight == 0 { pair_sum(phi0, phiq, eps, z, rplants) } else { line_sum(phiq, phi0, eps, z, rplants) };
        tot = tot + ((tr4(b0.pl, back, bq.pu, out) * s) * b0.ll.inv());
        if sg > 0.0 {
            pff = tr4(b0.pl, back, bq.pl, out) * (b0.ll * bq.ll).inv();
        }
    }
    let r = (C::I * b0.ll.inv()) * tot - C::I * pff;
    [r.re, r.im]
}

/// What the pair's sum is given at one point, for the sign `+1`: the hole's turn `delta G(k)`, the particle's turn
/// `delta G(k + q)` and `z = lambda_u(k + q) / lambda_l(k)` (SPEC_HAND1_READ section 4.5). Read by the gate's plant P-R1b.
pub fn pair_args(list_id: usize, q: [f64; 3], k: [f64; 3], delta: f64) -> (f64, f64, C) {
    let (list, _) = build_list(list_id);
    let b0 = band_l(&list, k);
    let kq = add3(k, q);
    let bq = band_l(&list, kq);
    (delta * turn_g_list(&list, k), delta * turn_g_list(&list, kq), bq.lu * b0.ll.inv())
}

impl Hand1 {
    /// The end of both exports (SPEC_HAND1_READ section 5): a value that is not finite is stored as zeros with return `2`.
    fn finish_read(&mut self, v: [f64; 2]) -> i32 {
        if (v[0] - v[0]) == 0.0 && (v[1] - v[1]) == 0.0 {
            self.out = v;
            self.last_rc = 1;
            1
        } else {
            self.out = [0.0, 0.0];
            self.last_rc = 2;
            2
        }
    }
    fn refuse_read(&mut self) -> i32 {
        self.out = [0.0, 0.0];
        self.refusals += 1;
        self.last_rc = 0;
        0
    }
    /// Mirrors `h1_pair_sum`.
    #[allow(clippy::too_many_arguments)]
    pub fn pair_sum(&mut self, phi1: f64, phi2: f64, eps: f64, zre: f64, zim: f64, weight: i32, rplants: i32) -> i32 {
        let ok = phi1.abs() < 64.0
            && phi2.abs() < 64.0
            && eps >= 0.0
            && eps <= 1.0
            && zre.abs() < 4.0
            && zim.abs() < 4.0
            && (0..=1).contains(&weight)
            && (rplants & !(RPLANT_MASK as i32)) == 0;
        if !ok {
            return self.refuse_read();
        }
        let z = C::new(zre, zim);
        let s = if weight == 0 { pair_sum(phi1, phi2, eps, z, rplants as u32) } else { line_sum(phi2, phi1, eps, z, rplants as u32) };
        self.finish_read([s.re, s.im])
    }
    /// Mirrors `h1_read_eval_args`.
    #[allow(clippy::too_many_arguments)]
    pub fn eval_read(&mut self, list_id: i32, field: i32, plants: i32, q: [f64; 3], k: [f64; 3], delta: f64, eps: f64, weight: i32, rplants: i32) -> i32 {
        let ok = (0..=4).contains(&list_id)
            && (0..=3).contains(&field)
            && (plants & !(PLANT_MASK as i32)) == 0
            && q[0].abs() < 16.0
            && q[1].abs() < 16.0
            && q[2].abs() < 16.0
            && k[0].abs() < 16.0
            && k[1].abs() < 16.0
            && k[2].abs() < 16.0
            && delta.abs() <= 2.0
            && eps >= 0.0
            && eps <= 1.0
            && (0..=1).contains(&weight)
            && (rplants & !(RPLANT_MASK as i32)) == 0;
        if !ok {
            return self.refuse_read();
        }
        let v = pol_integrand_read(list_id as usize, field as usize, plants as u32, q, k, delta, eps, weight as u32, rplants as u32);
        self.finish_read(v)
    }
}
