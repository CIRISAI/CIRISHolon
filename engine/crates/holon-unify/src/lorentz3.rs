//! The one-loop walk machinery of `lorentz.rs` for an arbitrary list of sub-steps: the free walk and the vertices only
//! (no integrals). The single frame `S_1(1) S_2(1) S_3(2) S_2(1) S_1(1)` and beat P (three cycled frames, fifteen sub-steps;
//! `conformance/omega/BEAT_CYCLE1_STAKE.md`, `engine/crates/holon-closure/examples/beat_cycle1.rs`) share this one code path.
//!
//! Conventions (all copied from `lorentz.rs`, the `Walk::Split` walk): a sub-step on axis `a` with hop weight `alpha` is
//! `X(p) = exp(-i alpha p sigma_a) = cos(alpha p) - i sin(alpha p) sigma_a`, `p` the momentum component along `a`. A list is
//! read LEFT TO RIGHT as a MATRIX product (entry 0 is the leftmost factor, applied last), exactly as `lorentz::prod` multiplies
//! `xs(0) xs(1) ...`. A vertex with transfer `q` from `k`: factors LEFT of the insertion carry `k + q`, the inserted sub-step is
//! the derivative at `k_a + q_a/2`, factors RIGHT of it carry `k`; the first-order vertex carries the overall `-1`.
//!
//! Copied from `lorentz.rs` (private there, `lorentz.rs` untouched): the sub-step matrix `xs` (here [`step`]), the `k + q`
//! helper `add3`, and the contact term's logic (`contact_spatial_pair`). Public items (`C`, `M2`, `qhat`) are imported.
//!
//! Ward identity, sub-step by sub-step. `X(p+q) - X(p) = (2/alpha) sin(alpha q/2) X'(p + q/2)` (cos/sin sum-to-product), so with
//! `qhat_s = (2/alpha_s) sin(alpha_s q_a/2)` and `T_s = P_s(k+q) X'_s(k_a+q_a/2) S_s(k)` (prefix and suffix products) one has
//! `qhat_s T_s = P_s(k+q) [X_s(k+q) - X_s(k)] S_s(k)`. Summed over `s` this telescopes to `U(k+q) - U(k)`; since the vertex is
//! `V_a = -sum_{s on a} T_s`, `sum_s qhat_s (-V_s) = U(k+q) - U(k)` holds exactly when each sub-step carries its own `qhat_s`.

use crate::lorentz::{qhat, C, M2};

/// One sub-step: its axis (0, 1, 2), its hop weight `alpha` (0.5 half-cell, 1.0 double, as `lorentz::AL`) and the frame it belongs to.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct Sub {
    pub axis: usize,
    pub alpha: f64,
    pub frame: usize,
}

fn push_frame(o: [usize; 3], frame: usize, out: &mut Vec<Sub>) {
    for (axis, alpha) in [(o[0], 0.5), (o[1], 0.5), (o[2], 1.0), (o[1], 0.5), (o[0], 0.5)] {
        out.push(Sub { axis, alpha, frame });
    }
}

/// The single frame: axes `0 1 2 1 0`, weights `0.5 0.5 1 0.5 0.5` (`lorentz::AX`, `lorentz::AL`), frame 0.
pub fn frame_list() -> Vec<Sub> {
    let mut v = Vec::new();
    push_frame([0, 1, 2], 0, &mut v);
    v
}

/// Beat P in MATRIX order (entry 0 leftmost): `F(3,1,2) F(2,3,1) F(1,2,3)` (1-indexed axes), i.e. 0-indexed `F(2,0,1)`, `F(1,2,0)`, `F(0,1,2)`.
/// `beat_cycle1.rs` builds `u = mul(frame(o), u)` over `[[0,1,2],[1,2,0],[2,0,1]]`, so `F(0,1,2)` acts first (rightmost) and the
/// product is `F(2,0,1) F(1,2,0) F(0,1,2)`; its `mul(a,b)` is the matrix product `a b` and its frame `A B C B A` is the leftmost-first
/// product, the same as `lorentz.rs`. `frame` numbers the blocks in list order: 0 = `F(2,0,1)` (the last applied in time).
pub fn beat_list() -> Vec<Sub> {
    let mut v = Vec::new();
    for (m, o) in [[2, 0, 1], [1, 2, 0], [0, 1, 2]].into_iter().enumerate() {
        push_frame(o, m, &mut v);
    }
    v
}

/// BEAT-SURVEY-2, the d family: beat P with its sub-steps cut finer. Adjacent steps on one axis multiply to one step, so `U(k)` is P's at
/// every `k`; the vertices at finite photon momentum are not. `kind` 6: the central double step split `.5 .5`; 7: split `.25 .5 .25`;
/// 9: the outer halves also split `.25 .25`. Orders and frame labels as [`beat_list`].
pub fn beat_split_list(kind: usize) -> Vec<Sub> {
    let mut v = Vec::new();
    for (m, o) in [[2usize, 0, 1], [1, 2, 0], [0, 1, 2]].into_iter().enumerate() {
        let steps: Vec<(usize, f64)> = match kind {
            6 => vec![(o[0], 0.5), (o[1], 0.5), (o[2], 0.5), (o[2], 0.5), (o[1], 0.5), (o[0], 0.5)],
            7 => vec![(o[0], 0.5), (o[1], 0.5), (o[2], 0.25), (o[2], 0.5), (o[2], 0.25), (o[1], 0.5), (o[0], 0.5)],
            9 => vec![(o[0], 0.25), (o[0], 0.25), (o[1], 0.5), (o[2], 0.25), (o[2], 0.5), (o[2], 0.25), (o[1], 0.5), (o[0], 0.25), (o[0], 0.25)],
            _ => panic!("beat_split_list: kind must be 6, 7 or 9"),
        };
        for (axis, alpha) in steps {
            v.push(Sub { axis, alpha, frame: m });
        }
    }
    v
}

/// Frames `pal5(o)` (`(o0,.5)(o1,.5)(o2,1)(o1,.5)(o0,.5)`) for the given orders in matrix order, one block per order, labelled `labels[i]`.
fn pal5_blocks(orders: &[[usize; 3]], labels: &[usize]) -> Vec<Sub> {
    assert_eq!(orders.len(), labels.len());
    let mut v = Vec::new();
    for (o, &lab) in orders.iter().zip(labels.iter()) {
        push_frame(*o, lab, &mut v);
    }
    v
}

/// BEAT-SURVEY-2 appendix, `tri(o, a)`: `(o0,a)(o1,a)(o2,a)`, three sub-steps per frame, each axis once at weight `a`, so the hop weight
/// per axis is `J = 3 a` over the three frames (`N = 3`).
/// Orders as beat P (`[2,0,1] [1,2,0] [0,1,2]`), labels `0 1 2`. `alpha = 1` is b1, `alpha = 0.5` is b2.
pub fn beat_frame3_list(alpha: f64) -> Vec<Sub> {
    let mut v = Vec::new();
    for (m, o) in [[2usize, 0, 1], [1, 2, 0], [0, 1, 2]].into_iter().enumerate() {
        for axis in o {
            v.push(Sub { axis, alpha, frame: m });
        }
    }
    v
}

/// BEAT-SURVEY-2 `Pmirror` (c): `pal5` with orders `[1,0,2] [0,2,1] [2,1,0]`, labels `0 1 2`.
pub fn beat_mirror_list() -> Vec<Sub> {
    pal5_blocks(&[[1, 0, 2], [0, 2, 1], [2, 1, 0]], &[0, 1, 2])
}

/// BEAT-SURVEY-2 e2: `pal5` with orders `[1,2,0] [0,1,2]`, labels `0 1`.
pub fn beat_two_list() -> Vec<Sub> {
    pal5_blocks(&[[1, 2, 0], [0, 1, 2]], &[0, 1])
}

/// BEAT-SURVEY-2 e4: `pal5` with orders `[0,1,2] [2,0,1] [1,2,0] [0,1,2]`, labels `0 1 2 3`.
pub fn beat_four_list() -> Vec<Sub> {
    pal5_blocks(&[[0, 1, 2], [2, 0, 1], [1, 2, 0], [0, 1, 2]], &[0, 1, 2, 3])
}

/// BEAT-SURVEY-2 e6 `PP`: P twice, `pal5`, orders `[2,0,1] [1,2,0] [0,1,2] [2,0,1] [1,2,0] [0,1,2]`, labels `0..5`.
pub fn beat_pp_list() -> Vec<Sub> {
    pal5_blocks(&[[2, 0, 1], [1, 2, 0], [0, 1, 2], [2, 0, 1], [1, 2, 0], [0, 1, 2]], &[0, 1, 2, 3, 4, 5])
}

/// BEAT-SURVEY-2 f `PPrev`: P's three blocks reversed (labelled `5 4 3`, leftmost), then P (labelled `0 1 2`); orders in matrix order
/// `[0,1,2] [1,2,0] [2,0,1] [2,0,1] [1,2,0] [0,1,2]`.
pub fn beat_fwd_rev_list() -> Vec<Sub> {
    pal5_blocks(&[[0, 1, 2], [1, 2, 0], [2, 0, 1], [2, 0, 1], [1, 2, 0], [0, 1, 2]], &[5, 4, 3, 0, 1, 2])
}

/// BEAT-SURVEY-2 g1 `S`: the six orders `123 231 312 321 213 132` (1-indexed) as matrix-order `pal5` frames, i.e. 0-indexed
/// `[0,1,2] [1,2,0] [2,0,1] [2,1,0] [1,0,2] [0,2,1]`, labels `0..5`.
pub fn six_order_list() -> Vec<Sub> {
    pal5_blocks(&[[0, 1, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0], [1, 0, 2], [0, 2, 1]], &[0, 1, 2, 3, 4, 5])
}

/// The control of G3 in MATRIX order: `F(2,3,1) F(1,2,3) F(1,2,3)` (`Beat::Control` of `beat_cycle1.rs`, `u = F(seq2)..F(seq0)`).
/// This is the time order `F(1,2,3), F(1,2,3), F(2,3,1)` reversed.
pub fn control_list() -> Vec<Sub> {
    let mut v = Vec::new();
    for (m, o) in [[1, 2, 0], [0, 1, 2], [0, 1, 2]].into_iter().enumerate() {
        push_frame(o, m, &mut v);
    }
    v
}

/// Three EQUAL frames `F(1,2,3)` as one beat, labelled 0, 1, 2. A certificate: the loop on this list must give the single frame's
/// answer, since the walk is the single frame's taken three at a time and the photon is on the frame clock.
pub fn triple_list() -> Vec<Sub> {
    let mut v = Vec::new();
    for m in 0..3 {
        push_frame([0, 1, 2], m, &mut v);
    }
    v
}

fn add3(a: [f64; 3], b: [f64; 3]) -> [f64; 3] {
    [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
}

/// Sub-step matrix and its derivatives in the momentum (copy of `lorentz::xs`): order 0 `X`, 1 `X' = -i alpha sigma X`, 2 `X'' = -alpha^2 X`.
pub(crate) fn step(s: &Sub, c: f64, order: u8) -> M2 {
    let a = s.alpha;
    let (cs, sn) = ((a * c).cos(), (a * c).sin());
    let x = M2::id().sc(C::new(cs, 0.0)).add(M2::sigma(s.axis).sc(C::new(0.0, -sn)));
    match order {
        0 => x,
        1 => M2::sigma(s.axis).mul(x).sc(C::new(0.0, -a)),
        _ => x.sc(C::new(-a * a, 0.0)),
    }
}

pub(crate) fn prod_with(list: &[Sub], c: &[f64], ord: &[u8]) -> M2 {
    let mut r = M2::id();
    for (t, s) in list.iter().enumerate() {
        r = r.mul(step(s, c[t], ord[t]));
    }
    r
}

/// Ordered product of the sub-step matrices at momentum `k`.
pub fn walk_matrix(list: &[Sub], k: [f64; 3]) -> M2 {
    let mut r = M2::id();
    for s in list {
        r = r.mul(step(s, k[s.axis], 0));
    }
    r
}

/// `(v, s)` with `m = s - i v.sigma` (unitary, determinant one).
pub fn vs_of(m: M2) -> ([f64; 3], f64) {
    let s = 0.5 * (m.m[0][0] + m.m[1][1]).re;
    let v0 = -0.5 * (m.m[0][1] + m.m[1][0]).im;
    let v1 = 0.5 * (m.m[1][0] - m.m[0][1]).re;
    let v2 = 0.5 * (m.m[1][1].im - m.m[0][0].im);
    ([v0, v1, v2], s)
}

/// Quasi-energy per unit of the list: `atan2(|v|, s)` in `[0, pi]`.
pub fn omega_of(m: M2) -> f64 {
    let (v, s) = vs_of(m);
    (v[0] * v[0] + v[1] * v[1] + v[2] * v[2]).sqrt().atan2(s)
}

/// `T_s = P_s(k+q) X'_s(k_a + q_a/2) S_s(k)` for every sub-step (no minus sign), by prefix and suffix products (linear cost).
fn sub_terms(list: &[Sub], q: [f64; 3], k: [f64; 3]) -> Vec<M2> {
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
    (0..n)
        .map(|s| {
            let a = list[s].axis;
            pre[s].mul(step(&list[s], k[a] + 0.5 * q[a], 1)).mul(suf[s + 1])
        })
        .collect()
}

/// First-order vertex of the link `A_a` for the list: `-sum_{s on a} T_s` (the `-1` is the minimal substitution, as `lorentz::vertex_spatial`).
pub fn vertex_spatial_l(list: &[Sub], a: usize, q: [f64; 3], k: [f64; 3]) -> M2 {
    vertex_spatial_l_opt(list, a, q, k, None)
}

/// As `vertex_spatial_l` with one sub-step's insertion dropped (a plant: the broken gauge vertex; the index is into `list`).
pub fn vertex_spatial_l_opt(list: &[Sub], a: usize, q: [f64; 3], k: [f64; 3], drop: Option<usize>) -> M2 {
    let t = sub_terms(list, q, k);
    let mut tot = M2::ZERO;
    for (s, sub) in list.iter().enumerate() {
        if sub.axis == a && drop != Some(s) {
            tot = tot.add(t[s]);
        }
    }
    tot.sc(C::new(-1.0, 0.0))
}

/// Scalar-potential vertex `-i U(k)` of the list. On the beat a scalar potential constant over the whole beat gives exactly this
/// (one phase after the last sub-step, the incoming momentum `k` throughout). A potential that differs frame by frame is
/// [`vertex_phi_frame`].
pub fn vertex_phi_l(list: &[Sub], k: [f64; 3]) -> M2 {
    walk_matrix(list, k).sc(C::new(0.0, -1.0))
}

/// Scalar-potential vertex of frame `m` alone: the insertion of `-i` after the last sub-step IN TIME of frame `m`, which in the
/// matrix-ordered list is the LEFT boundary of the block of frame `m` (before its first entry). Entries left of it carry `k + q`, the
/// block and everything right of it carry `k` (the same side rule as the spatial vertex; for frame 0 of a single frame this is
/// `-i U(k)`, i.e. `vertex_phi`). Returns zero if no entry has frame `m`.
pub fn vertex_phi_frame(list: &[Sub], m: usize, q: [f64; 3], k: [f64; 3]) -> M2 {
    // the slot of frame `m` is the left edge of its LAST run (the only run, unless the list is wrapped: then the run at the right end)
    let bl = frame_blocks(list);
    let Some(&(i, _)) = bl.iter().rev().find(|&&(s, _)| list[s].frame == m) else { return M2::ZERO };
    let kq = add3(k, q);
    let mut r = M2::id();
    for (t, s) in list.iter().enumerate() {
        let c = if t < i { kq[s.axis] } else { k[s.axis] };
        r = r.mul(step(s, c, 0));
    }
    r.sc(C::new(0.0, -1.0))
}

/// Contact (seagull) term of the link `A_a`, photon momenta `+q` and `-q`, unit amplitude (mirror of `lorentz::contact_spatial_pair`):
/// the second derivative of each slot on `a` at momentum `k`, plus for every pair of slots `s < s'` on `a` and both signs `sg = +-1` the
/// product with first derivatives at both slots evaluated at `k_a + sg q_a/2`, the factors strictly between them (not the two slots)
/// carrying `k + sg q`, all others `k`.
pub fn contact_pair_l(list: &[Sub], a: usize, q: [f64; 3], k: [f64; 3]) -> M2 {
    let n = list.len();
    let slots: Vec<usize> = (0..n).filter(|&s| list[s].axis == a).collect();
    let kc: Vec<f64> = list.iter().map(|s| k[s.axis]).collect();
    let mut tot = M2::ZERO;
    for &s in &slots {
        let mut ord = vec![0u8; n];
        ord[s] = 2;
        tot = tot.add(prod_with(list, &kc, &ord));
    }
    for (i, &s) in slots.iter().enumerate() {
        for &sp in &slots[i + 1..] {
            for sg in [1.0, -1.0] {
                let kq = [k[0] + sg * q[0], k[1] + sg * q[1], k[2] + sg * q[2]];
                let mut c = vec![0.0; n];
                let mut ord = vec![0u8; n];
                for t in 0..n {
                    c[t] = if t < s || t > sp { k[list[t].axis] } else { kq[list[t].axis] };
                }
                c[s] = k[a] + 0.5 * sg * q[a];
                c[sp] = k[a] + 0.5 * sg * q[a];
                ord[s] = 1;
                ord[sp] = 1;
                tot = tot.add(prod_with(list, &c, &ord));
            }
        }
    }
    tot
}

pub fn maxnorm(r: M2) -> f64 {
    (0..2).flat_map(|i| (0..2).map(move |j| r.m[i][j].norm2().sqrt())).fold(0.0, f64::max)
}

/// Link momentum of one sub-step: `(2/alpha) sin(alpha q_a / 2)`.
fn qhat_sub(s: &Sub, q: f64) -> f64 {
    2.0 / s.alpha * (s.alpha * q / 2.0).sin()
}

/// `sum_s qhat_s(q_a(s)) (-V_s) - (U(k+q) - U(k))` in the max-norm, each sub-step weighted by its own `qhat_s`: zero to machine precision
/// for any list (derivation in the module comment).
pub fn ward_residual_l(list: &[Sub], q: [f64; 3], k: [f64; 3]) -> f64 {
    ward_residual_l_opt(list, q, k, None)
}

/// As `ward_residual_l`, with sub-step `drop` (index into `list`) left out of the vertex sum (the plant).
pub fn ward_residual_l_opt(list: &[Sub], q: [f64; 3], k: [f64; 3], drop: Option<usize>) -> f64 {
    let t = sub_terms(list, q, k);
    let mut lhs = M2::ZERO;
    for (s, sub) in list.iter().enumerate() {
        if drop != Some(s) {
            lhs = lhs.add(t[s].sc(C::new(qhat_sub(sub, q[sub.axis]), 0.0)));
        }
    }
    maxnorm(lhs.sub(walk_matrix(list, add3(k, q)).sub(walk_matrix(list, k))))
}

/// The residual with one `qhat` per AXIS (`lorentz::qhat(a, q_a)`: hop length 1/2 on axes 0, 1 and 1 on axis 2), which is what one link
/// field per axis implies. On the single frame it equals `ward_residual_l`; on the beat each axis has sub-steps of both weights, so it does not vanish.
pub fn ward_residual_axis_l(list: &[Sub], q: [f64; 3], k: [f64; 3]) -> f64 {
    let t = sub_terms(list, q, k);
    let mut lhs = M2::ZERO;
    for (s, sub) in list.iter().enumerate() {
        lhs = lhs.add(t[s].sc(C::new(qhat(sub.axis, q[sub.axis]), 0.0)));
    }
    maxnorm(lhs.sub(walk_matrix(list, add3(k, q)).sub(walk_matrix(list, k))))
}

/// The rotation `R = exp(-i (pi/3) n.sigma)`, `n = (1,1,1)/sqrt 3`: `R = 1/2 - (i/2)(sigma_0 + sigma_1 + sigma_2)`, `R sigma_b R^+ = sigma_{b+1}`.
fn cyc_rot() -> M2 {
    let mut r = M2::id().sc(C::new(0.5, 0.0));
    for a in 0..3 {
        r = r.add(M2::sigma(a).sc(C::new(0.0, -0.5)));
    }
    r
}

/// The screw symmetry of a list whose first five entries are a frame: with `kc = (k_2, k_0, k_1)`, relabelling the axes by `b -> b+1`
/// gives `F(o)(kc) = R F(o-1)(k) R^+`, so for beat P (matrix order `F_a F_b F_c`, `F_a = F(2,0,1)`) `U(kc) = R F_b F_c F_a R^+
/// = W U(k) W^+` with `W = R F_a(k)^+`. Returns `|| U(kc) - W U(k) W^+ ||` (max-norm). If the sign of `R` is the other way round the
/// roles of `R` and `R^+` swap, so the smaller of the two is returned (a failing control fails both).
pub fn screw_residual_list(list: &[Sub], k: [f64; 3]) -> f64 {
    let kc = [k[2], k[0], k[1]];
    let u = walk_matrix(list, k);
    let uc = walk_matrix(list, kc);
    // the first frame: the first run; on a wrapped list (kind R) the first run is only part of a frame, and the relabel-and-rotate
    // symmetry moves a chunk of `len / N` entries, so the chunk is the first `len / N` entries
    let (b0, b1) = if is_wrapped(list) { (0, list.len() / frame_count(list)) } else { frame_blocks(list)[0] };
    let fa = walk_matrix(&list[b0..b1], k);
    let mut best = f64::INFINITY;
    for r in [cyc_rot(), cyc_rot().adj()] {
        let w = r.mul(fa.adj());
        best = best.min(maxnorm(uc.sub(w.mul(u).mul(w.adj()))));
    }
    best
}

/// Gate G3 on beat P: [`screw_residual_list`] of [`beat_list`]. (`beat_cycle1.rs` tests only `s_P(cycled k) = s_P(k)`; this is the full
/// matrix statement, of which that is the trace.)
pub fn screw_residual(k: [f64; 3]) -> f64 {
    screw_residual_list(&beat_list(), k)
}

// =====================================================================================================================
// Arm F, pointwise layer (LORENTZ3 stake sections 2, 3, 4, 9): the frame-resolved vertices, the frame-resolved Ward identity,
// the integrand at one loop momentum `l` with the photon on the frame clock, the plants, the reversal covariance and the
// aliased phase. No cubature here.
//
// Conventions fixed here (where the stake is open, chosen so that the single frame reproduces `lorentz::sigma_loop` + `sigma_contact`):
//  * A BLOCK is a maximal run of equal `frame` labels in the list; block 0 is the leftmost (latest in time). The time position of
//    block b is `n_blocks - 1 - b` (`time_positions`). Labels are never used for time (stake 3 (iii)).
//  * The scalar potential `phi_b` of block b sits on the matrix boundary LEFT of block b (the link after the frame in time);
//    `vertex_phi_frame` is the same object looked up by label.
//  * The frame-resolved gauge functions of `ward_residual_frames` are indexed by block position: `c[0] = c_{-1}` (left of nothing,
//    i.e. the value attached to the right end of the matrix product), `c[1 + b] = c_b`. Result `c[n_blocks] U(k+q) - c[0] U(k)`.
// =====================================================================================================================

use crate::lorentz::{photon_omega, Closing};
use std::f64::consts::PI;

fn neg3(a: [f64; 3]) -> [f64; 3] {
    [-a[0], -a[1], -a[2]]
}

fn sub3(a: [f64; 3], b: [f64; 3]) -> [f64; 3] {
    [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
}

/// Maximal runs of equal frame labels, as `(start, end)` index ranges in list order.
pub fn frame_blocks(list: &[Sub]) -> Vec<(usize, usize)> {
    let mut v = Vec::new();
    let mut s = 0;
    for t in 1..=list.len() {
        if t == list.len() || list[t].frame != list[s].frame {
            v.push((s, t));
            s = t;
        }
    }
    v
}

/// Time position (frame index in time, 0 = earliest = rightmost block) of every list entry.
pub fn time_positions(list: &[Sub]) -> Vec<usize> {
    let bl = frame_blocks(list);
    let n = bl.len();
    let mut out = vec![0; list.len()];
    for (b, &(s, e)) in bl.iter().enumerate() {
        for t in s..e {
            out[t] = n - 1 - b;
        }
    }
    out
}

/// WORLDS-CENSUS-1: a list is WRAPPED when its first and last maximal runs carry one label (kind R: one frame in two parts at the two
/// matrix ends). The runs of a wrapped list are `frame_count + 1`; a list that is not wrapped has one run per frame.
pub fn is_wrapped(list: &[Sub]) -> bool {
    let bl = frame_blocks(list);
    bl.len() >= 2 && list[bl[0].0].frame == list[bl[bl.len() - 1].0].frame
}

/// The number of frames `N` (clock slots per beat): the runs of equal labels, one fewer when the list is wrapped. On every list of the
/// earlier campaigns (no label repeats at the two ends) this is `frame_blocks(list).len()`.
pub fn frame_count(list: &[Sub]) -> usize {
    frame_blocks(list).len() - is_wrapped(list) as usize
}

/// The clock slots of a list as positions (a slot at `s` lies between entry `s - 1` and entry `s`), read off the labels: the left edge of
/// every run, except that a wrapped list has no slot at the matrix end (its first run is the second part of the frame of its last run).
pub fn slots_from_labels(list: &[Sub]) -> Vec<usize> {
    let bl = frame_blocks(list);
    let skip = is_wrapped(list) as usize;
    bl.iter().skip(skip).map(|&(s, _)| s).collect()
}

/// The reversed beat `Rv = F(0,1,2) F(1,2,0) F(2,0,1)`: the blocks of `beat_list()` in reverse order, labels kept with their blocks.
pub fn beat_rev_list() -> Vec<Sub> {
    let f = beat_list();
    let mut v = Vec::new();
    for &(s, e) in frame_blocks(&f).iter().rev() {
        v.extend_from_slice(&f[s..e]);
    }
    v
}

/// Plant P6 (nearest non-trivial reading): frames are palindromes, so reversing the sub-steps inside one frame changes nothing. The
/// plant used is a PARTIAL block reversal: the first two blocks of the forward beat swapped, the third kept.
pub fn broken_reversal_list() -> Vec<Sub> {
    let f = beat_list();
    let bl = frame_blocks(&f);
    let mut v = Vec::new();
    for &(s, e) in [bl[1], bl[0], bl[2]].iter() {
        v.extend_from_slice(&f[s..e]);
    }
    v
}

/// `W_t = prod_{u<t} X_u(k+q) prod_{u>=t} X_u(k)`, `t = 0..=n`: `W_0 = U(k)`, `W_n = U(k+q)`. The scalar vertex at boundary t is `-i W_t`.
fn w_chain(list: &[Sub], q: [f64; 3], k: [f64; 3]) -> Vec<M2> {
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
    (0..=n).map(|t| pre[t].mul(suf[t])).collect()
}

/// Spatial vertex of component `a` restricted to the sub-steps whose label is `m`: `-sum_{s on a, frame m} T_s`.
pub fn vertex_spatial_frame(list: &[Sub], m: usize, a: usize, q: [f64; 3], k: [f64; 3]) -> M2 {
    let t = sub_terms(list, q, k);
    let mut tot = M2::ZERO;
    for (s, sub) in list.iter().enumerate() {
        if sub.axis == a && sub.frame == m {
            tot = tot.add(t[s]);
        }
    }
    tot.sc(C::new(-1.0, 0.0))
}

/// Scalar seagull of frame `m`: `+(1/2) U(p)` (LORENTZ1's value on `frame_list`; the potential on one time link twice, `eps_0 = -1`).
/// Zero if no entry carries the label.
pub fn contact_phi_frame(list: &[Sub], m: usize, p: [f64; 3]) -> M2 {
    if !list.iter().any(|s| s.frame == m) {
        return M2::ZERO;
    }
    walk_matrix(list, p).sc(C::new(0.5, 0.0))
}

/// `contact_pair_l` restricted to the slots of frame `m` (same-slot second derivatives and both-sign cross pairs inside the frame).
pub fn contact_pair_frame(list: &[Sub], m: usize, a: usize, q: [f64; 3], k: [f64; 3]) -> M2 {
    let n = list.len();
    let slots: Vec<usize> = (0..n).filter(|&s| list[s].axis == a && list[s].frame == m).collect();
    let kc: Vec<f64> = list.iter().map(|s| k[s.axis]).collect();
    let mut tot = M2::ZERO;
    for &s in &slots {
        let mut ord = vec![0u8; n];
        ord[s] = 2;
        tot = tot.add(prod_with(list, &kc, &ord));
    }
    for (i, &s) in slots.iter().enumerate() {
        for &sp in &slots[i + 1..] {
            for sg in [1.0, -1.0] {
                let kq = [k[0] + sg * q[0], k[1] + sg * q[1], k[2] + sg * q[2]];
                let mut c = vec![0.0; n];
                let mut ord = vec![0u8; n];
                for t in 0..n {
                    c[t] = if t < s || t > sp { k[list[t].axis] } else { kq[list[t].axis] };
                }
                c[s] = k[a] + 0.5 * sg * q[a];
                c[sp] = k[a] + 0.5 * sg * q[a];
                ord[s] = 1;
                ord[sp] = 1;
                tot = tot.add(prod_with(list, &c, &ord));
            }
        }
    }
    tot
}

/// Frame-resolved Ward identity (stake section 3). Gauge function constant per block, `c[0] = c_{-1}`, `c[1 + b] = c_b` (at most 3 blocks).
/// Spatial shift of sub-step s: `qhat_s c_{blk(s)}`; temporal shift on the link left of block b: `theta_b = c_b - c_{b-1}` (coefficient of
/// the vertex `-i W`, i.e. the term `theta_b W_{start(b)}`). Telescoped: `c_{nb-1} U(k+q) - c_{-1} U(k)`. With `flip` the temporal shift
/// takes the opposite sign (the wrong convention; the residual is then O(1)). Max-norm of lhs - rhs.
pub fn ward_residual_frames_opt(list: &[Sub], q: [f64; 3], k: [f64; 3], c: [f64; 4], flip: bool) -> f64 {
    let bl = frame_blocks(list);
    let nb = bl.len();
    // gauge values by run: `cv[0] = c_{-1}`, `cv[1 + b]` the value on run b. On a wrapped list (WORLDS-CENSUS-1, kind R) the first and the last
    // run are one frame, so they share a value (`c[1]`), `c_{-1}` is that value too (no slot at the matrix end, so no temporal shift there),
    // and the other runs take `c[2], c[3]`; the identity below then holds for the three free values.
    let cv: Vec<f64> = if is_wrapped(list) {
        let v = |b: usize| c[1 + b % (nb - 1)];
        std::iter::once(v(0)).chain((0..nb).map(v)).collect()
    } else {
        c[..=nb].to_vec()
    };
    let t = sub_terms(list, q, k);
    let w = w_chain(list, q, k);
    let mut lhs = M2::ZERO;
    for (b, &(s, e)) in bl.iter().enumerate() {
        for u in s..e {
            let f = cv[1 + b] * qhat_sub(&list[u], q[list[u].axis]);
            lhs = lhs.add(t[u].sc(C::new(f, 0.0)));
        }
        let theta = (if flip { -1.0 } else { 1.0 }) * (cv[1 + b] - cv[b]);
        lhs = lhs.add(w[s].sc(C::new(theta, 0.0)));
    }
    let rhs = walk_matrix(list, add3(k, q)).sc(C::new(cv[nb], 0.0)).sub(walk_matrix(list, k).sc(C::new(cv[0], 0.0)));
    maxnorm(lhs.sub(rhs))
}

/// [`ward_residual_frames_opt`] with the stake's convention.
pub fn ward_residual_frames(list: &[Sub], q: [f64; 3], k: [f64; 3], c: [f64; 4]) -> f64 {
    ward_residual_frames_opt(list, q, k, c, false)
}

/// Band data of the list matrix at `k` (as `lorentz::band` for the frame): projectors on `n.sigma = +-1`, eigenvalues `e^{-+ i Omega}`.
#[derive(Clone, Copy, Debug)]
pub struct BandL {
    pub pu: M2,
    pub pl: M2,
    pub lu: C,
    pub ll: C,
    pub om: f64,
}

pub fn band_l(list: &[Sub], k: [f64; 3]) -> BandL {
    band_l_m(walk_matrix(list, k))
}

/// [`band_l`] from the matrix itself (the body of `band_l`, unchanged; the driven and windowed walks of `bandprice_dial` build their own matrices).
pub fn band_l_m(m: M2) -> BandL {
    let (v, s) = vs_of(m);
    let vn = (v[0] * v[0] + v[1] * v[1] + v[2] * v[2]).sqrt();
    let n = if vn > 1e-14 { [v[0] / vn, v[1] / vn, v[2] / vn] } else { [0.0, 0.0, 1.0] };
    let mut ns = M2::ZERO;
    for a in 0..3 {
        ns = ns.add(M2::sigma(a).sc(C::new(n[a], 0.0)));
    }
    let h = C::new(0.5, 0.0);
    let om = vn.atan2(s);
    BandL { pu: M2::id().add(ns).sc(h), pl: M2::id().sub(ns).sc(h), lu: C::exp_i(-om), ll: C::exp_i(om), om }
}

/// `(Z - U_list(k))^{-1}` by its bands.
pub fn beat_propagator(list: &[Sub], z: C, k: [f64; 3]) -> M2 {
    let b = band_l(list, k);
    b.pu.sc((z - b.lu).inv()).add(b.pl.sc((z - b.ll).inv()))
}

// ---------------------------------------------------------------------------------------------------------------------
// The Dn sum in closed form.
//
// Setting. N = n_blocks, Z the beat fugacity, z = Z^{1/N} (principal, real for real Z > 0), U = U_list(k), eigenvalues lu = e^{-i Om}
// (projector pu, the particle) and ll = e^{+i Om} (pl, the hole), k = p - l, w = photon_omega(rho, l), sh = sin(w/2), g = cos(w/2),
// D(tau) = e^{-i w |tau|} / (4 sh). Out-vertex (left, later in the matrix) in block bo, in-vertex (right) in block bi,
// delta = bi - bo = (time position of out) - (time position of in), in [-(N-1), N-1].
//
// The electron line between the vertices is the beat propagator G = (Z - U)^{-1}, expanded by bands (Feynman assignment of LORENTZ1:
// pole of the upper band the particle, of the lower band the hole):
//   particle  pu/(Z - lu) = sum_{n>=0} pu lu^n Z^{-n-1}      J = n + 1 >= 1 beats from in-vertex to out-vertex
//   hole      pl/(Z - ll) = - sum_{n>=0} pl ll^{-n-1} Z^n    J = -n <= 0
// (one beat = the full beat matrix carried by each vertex; V_out U^{n} V_in contains the partial products between the insertions).
// Signed time between the vertices, in frames:  tau = J N + delta; the electron line carries z^{-tau} = Z^{-J} z^{-delta}.
// The time-ordered sum is therefore (per ordered block pair, delta = bi - bo)
//   M_delta = sum_{J>=1} pu lu^{J-1} Z^{-J} z^{-delta} D(J N + delta)  -  sum_{n>=0} pl ll^{-n-1} Z^n z^{-delta} D(|delta - n N|).
// Dn = J: all J are included, and at J = 0 (n = 0 of the hole) both time orderings occur, delta of either sign, plus delta = 0.
// For delta in [-(N-1), N-1] the particle tau = J N + delta >= 1, the hole tau = delta - nN is < 0 for n >= 1 and equals delta for n = 0.
//
// Particle (geometric series, E = e^{-i w N}, continued analytically from |Z| > 1 as LORENTZ1 does):
//   (1/(4 sh)) z^{-delta} e^{-i w delta} pu E/(Z - lu E)  =  pu * (1/(4 sh)) a^{-delta} / (a^N - lu),   a = z e^{+i w}.
// Hole, n = 0 term plus the geometric series of n >= 1 (|Z| < 1 converges):
//   - pl (1/(4 sh)) (1/ll) [ z^{-delta} e^{-i w |delta|} + b^{-delta} b^N/(ll - b^N) ],   b = z e^{-i w}.     (CLOSING INSIDE)
// This is the residue at the photon pole zeta = e^{-iw} of  F(zeta) zeta^{-delta-1} (-1/(ll - Z zeta^N)) z^{-delta}  (F the Fourier
// series of D) plus, for delta > 0, the pole at zeta = 0.  For delta <= 0 it collapses to  -pl (1/(4 sh)) b^{-delta}/(ll - b^N).
// Closing OUTSIDE the unit circle instead (poles: photon zeta = e^{+iw}, and the N roots zeta_r^N = ll/Z, |zeta_r| = 1/z; no pole at
// infinity because delta >= -N):
//   pl * { (1/(4 sh)) a^{-delta}/(a^N - ll)  -  (1/(N ll)) sum_{r=0}^{N-1} e^{-i delta phi_r} F(zeta_r) },
//   zeta_r = e^{i phi_r}/z, phi_r = (Om + 2 pi r)/N,  F(zeta) = i g e^{-iw} / ((1 - e^{-iw} zeta)(1 - e^{-iw}/zeta)).
// The particle coefficient is the photon residue at e^{+iw} in both closings. For N = 1, delta = 0 both reduce to lorentz.rs:
//   c_u = 1/(4 sh (z e^{iw} - lu)),  c_l(inside) = 1/(4 sh (z e^{-iw} - ll)),  c_l(outside) = lorentz's `t g`.
// The loop is  Sigma^loop = sum_{bo, bi} [ - vphi_out(bo) M_{bi-bo} vphi_in(bi) + sum_a Vs_out(bo, a) M_{bi-bo} Vs_in(bi, a) ]
// with vout = V(+l; k), vin = V(-l; p) (`sub_terms`), as lorentz's sigma_loop.
// ---------------------------------------------------------------------------------------------------------------------

#[allow(dead_code)]
#[derive(Clone, Copy)]
struct Ph {
    z: f64,
    zn: f64,
    w: f64,
    sh: f64,
    g: f64,
    n: usize,
}

// CORRECTION (LORENTZ3): the derivation above carried the line weight z^{-delta} and gave every J = 0 term to the hole. The correct
// weights (time-domain reference `lorentz3_ref`, header points 3-4) are Z^{-J} only, and the same-beat term (J = 0) with the out-vertex's
// block later than the in-vertex's (delta >= 1) is the PARTICLE with factor lu^{-1}. Closed forms, per ordered block pair (delta = bi - bo,
// E = e^{-i w N}, pref = 1/(4 sh)):
//   particle  cu = pref [ (delta >= 1) e^{-i w delta}/lu  +  e^{-i w delta} / (Z e^{+i w N} - lu) ]
//             (the second term is sum_{J>=1} Z^{-J} lu^{J-1} e^{-i w (J N + delta)}, geometric of ratio lu E/Z, continued from |Z| > 1)
//   hole      cl = -pref e^{+i w delta} [ (delta <= 0) + bn/(ll - bn) ] / ll,   bn = Z e^{-i w N}
//             (the sum over n >= n0 of Z^n ll^{-n-1} e^{-i w |delta - n N|}; for n >= 1, |delta - nN| = nN - delta; n0 = 0 if delta <= 0 else 1)
//   so for delta <= 0: cl = -pref e^{i w delta}/(ll - bn); for delta >= 1: cl = -pref e^{i w delta} bn / (ll (ll - bn)).
// N = 1, delta = 0 gives lorentz's c_u = pref/(Z e^{iw} - lu), c_l = pref/(Z e^{-iw} - ll) (Inside).
// `Closing::Outside`: the hole sum converges for |Z| < 1 and the outside-closing contour evaluation of a convergent series is the same
// number; no independent outside-closing form of the corrected sum is derived here, so Outside returns the Inside value.
// DropDn (P5) keeps only the J = 0 terms: the particle (delta >= 1) e^{-i w delta}/lu and the hole (delta <= 0) -e^{i w delta}/ll.

fn c_part(ph: &Ph, lam: C, d: i64, drop_dn: bool) -> C {
    let df = d as f64;
    let ed = C::exp_i(-ph.w * df);
    let first = if d >= 1 { ed * lam.inv() } else { C::ZERO };
    if drop_dn {
        return first.scale(0.25 / ph.sh);
    }
    let an = C::exp_i(ph.n as f64 * ph.w).scale(ph.zn);
    (first + ed * (an - lam).inv()).scale(0.25 / ph.sh)
}

fn c_hole(ph: &Ph, lam: C, d: i64, _closing: Closing, drop_dn: bool) -> C {
    let df = d as f64;
    let ed = C::exp_i(ph.w * df);
    if drop_dn {
        return if d <= 0 { -(ed * lam.inv()).scale(0.25 / ph.sh) } else { C::ZERO };
    }
    let bn = C::exp_i(-(ph.n as f64) * ph.w).scale(ph.zn);
    let inner = if d <= 0 { (lam - bn).inv() } else { bn * (lam * (lam - bn)).inv() };
    -(ed * inner).scale(0.25 / ph.sh)
}

/// Switches for the plants and the mirror diagnostic. All false is the arm-F integrand.
#[derive(Clone, Copy, Debug, Default)]
pub struct PlantOpts {
    /// P1: the contact term dropped (used by `sigma_total_l_opt`).
    pub no_contact: bool,
    /// P5: only the same-beat (J = 0) photon terms kept, all `|Dn| >= 1` terms dropped.
    pub drop_dn: bool,
    /// P4: the Feynman assignment inverted (particle band given the hole poles, hole band the particle poles).
    pub swap_closing: bool,
    /// diagnostic (G8): scalar vertices on the RIGHT edge of each block instead of the left.
    pub mirror_links: bool,
}

fn loop_impl(list: &[Sub], zb: f64, p: [f64; 3], rho: f64, closing: Closing, l: [f64; 3], o: &PlantOpts) -> M2 {
    loop_impl_w(list, zb, p, photon_omega(rho, l), closing, l, o)
}

/// [`loop_impl`] with the photon's phase per frame `w` given by the caller.
fn loop_impl_w(list: &[Sub], zb: f64, p: [f64; 3], w: f64, closing: Closing, l: [f64; 3], o: &PlantOpts) -> M2 {
    loop_core(&PlainOps(list), zb, p, w, closing, l, o, [1.0; 4])
}

/// What the loop needs from a walk: the list (axes and frame blocks), the matrix `U(k)`, the vertex terms `T_s(q; k)` and the chain `W_t`.
/// [`PlainOps`] is the list's own walk; `bandprice_dial` supplies the windowed walk (arm W) through the same loop.
pub trait WalkOps {
    fn list(&self) -> &[Sub];
    fn walk(&self, k: [f64; 3]) -> M2;
    fn terms(&self, q: [f64; 3], k: [f64; 3]) -> Vec<M2>;
    fn chain(&self, q: [f64; 3], k: [f64; 3]) -> Vec<M2>;
}

/// The list's own walk: `walk_matrix`, `sub_terms`, `w_chain`.
pub struct PlainOps<'a>(pub &'a [Sub]);

impl WalkOps for PlainOps<'_> {
    fn list(&self) -> &[Sub] {
        self.0
    }
    fn walk(&self, k: [f64; 3]) -> M2 {
        walk_matrix(self.0, k)
    }
    fn terms(&self, q: [f64; 3], k: [f64; 3]) -> Vec<M2> {
        sub_terms(self.0, q, k)
    }
    fn chain(&self, q: [f64; 3], k: [f64; 3]) -> Vec<M2> {
        w_chain(self.0, q, k)
    }
}

/// The body of `loop_impl_w` (arithmetic unchanged), over a [`WalkOps`] and with the polarisation weights `wts = [w_phi, w_0, w_1, w_2]`:
/// the scalar-vertex term is multiplied by `wts[0]`, the axis-`a` spatial term by `wts[1 + a]`; a weight equal to 1 skips the multiply, so
/// `wts = [1; 4]` over [`PlainOps`] is bit-for-bit the original.
pub fn loop_core(ops: &dyn WalkOps, zb: f64, p: [f64; 3], w: f64, closing: Closing, l: [f64; 3], o: &PlantOpts, wts: [f64; 4]) -> M2 {
    let list = ops.list();
    let wsc = |m: M2, x: f64| if x == 1.0 { m } else { m.sc(C::new(x, 0.0)) };
    // `bl`: the runs of the list (insertion groups), `ng` of them; `nb`: the frames `N` (the beat's clock slots). They are equal unless the
    // list is WRAPPED (WORLDS-CENSUS-1, kind R): then the first run is the later part (in time) of the frame whose earlier part is the last
    // run, so it sits one frame LATER than the leftmost slot: its time position is `N`, the delta range is `-N..N`, and it carries no
    // scalar vertex (the frame's one slot is the left edge of the last run). For every other list `ng == nb` and nothing below changes.
    let bl = frame_blocks(list);
    let ng = bl.len();
    let wrapped = is_wrapped(list);
    let nb = ng - wrapped as usize;
    let k = sub3(p, l);
    let bd = band_l_m(ops.walk(k));
    let ph = Ph { z: zb.powf(1.0 / nb as f64), zn: zb, w, sh: (w / 2.0).sin(), g: (w / 2.0).cos(), n: nb };
    let hole = |lam: C, d: i64| c_hole(&ph, lam, d, closing, o.drop_dn);
    let part = |lam: C, d: i64| c_part(&ph, lam, d, o.drop_dn);
    let mut mdel = Vec::new();
    for d in -(ng as i64 - 1)..=(ng as i64 - 1) {
        let (cu, cl) = if !o.swap_closing { (part(bd.lu, d), hole(bd.ll, d)) } else { (hole(bd.lu, d), part(bd.ll, d)) };
        mdel.push(bd.pu.sc(cu).add(bd.pl.sc(cl)));
    }
    let tout = ops.terms(l, k);
    let tin = ops.terms(neg3(l), p);
    let wout = ops.chain(l, k);
    let win = ops.chain(neg3(l), p);
    let mi = C::new(0.0, -1.0);
    let mut phi_out = Vec::new();
    let mut phi_in = Vec::new();
    let mut sp_out = Vec::new();
    let mut sp_in = Vec::new();
    for (b, &(s, e)) in bl.iter().enumerate() {
        let idx = if o.mirror_links { e } else { s };
        if wrapped && b == 0 {
            phi_out.push(M2::ZERO);
            phi_in.push(M2::ZERO);
        } else {
            phi_out.push(wout[idx].sc(mi));
            phi_in.push(win[idx].sc(mi));
        }
        let mut so = [M2::ZERO; 3];
        let mut si = [M2::ZERO; 3];
        for u in s..e {
            let a = list[u].axis;
            so[a] = so[a].sub(tout[u]);
            si[a] = si[a].sub(tin[u]);
        }
        sp_out.push(so);
        sp_in.push(si);
    }
    let mut tot = M2::ZERO;
    for bo in 0..ng {
        for bi in 0..ng {
            let d = bi as i64 - bo as i64;
            let m = mdel[(d + ng as i64 - 1) as usize];
            tot = tot.sub(wsc(phi_out[bo].mul(m).mul(phi_in[bi]), wts[0]));
            for a in 0..3 {
                tot = tot.add(wsc(sp_out[bo][a].mul(m).mul(sp_in[bi][a]), wts[1 + a]));
            }
        }
    }
    tot
}

/// Arm-F loop integrand at one photon momentum `l` (photon on the frame clock `photon_omega(rho, l)`), beat fugacity `z_beat`,
/// closing `closing`. See the derivation above. On `frame_list()` equals `lorentz::sigma_loop`.
pub fn sigma_loop_l(list: &[Sub], z_beat: f64, p: [f64; 3], rho: f64, closing: Closing, l: [f64; 3]) -> M2 {
    loop_impl(list, z_beat, p, rho, closing, l, &PlantOpts::default())
}

/// As [`sigma_loop_l`] with the plant switches of [`PlantOpts`] (`no_contact` is ignored here: it acts in `sigma_total_l_opt`).
pub fn sigma_loop_l_opt(list: &[Sub], z_beat: f64, p: [f64; 3], rho: f64, closing: Closing, l: [f64; 3], o: &PlantOpts) -> M2 {
    loop_impl(list, z_beat, p, rho, closing, l, o)
}

/// Contact part at `l` (equal-time photon `D(0) = 1/(4 sin(w/2))`): scalar seagulls `+(1/2) U(p)` per block, same-slot link terms
/// `-(1/2) alpha_s^2 U(p)` per sub-step, and for every pair of same-axis slots inside one block the one-sign (`p + l`) cross term, exactly
/// as `lorentz::sigma_contact`. On `frame_list()` equals it.
pub fn sigma_contact_l(list: &[Sub], p: [f64; 3], rho: f64, l: [f64; 3]) -> M2 {
    contact_w(list, p, photon_omega(rho, l), l)
}

/// [`sigma_contact_l`] with the photon's phase per frame `w` given by the caller.
pub(crate) fn contact_w(list: &[Sub], p: [f64; 3], w: f64, l: [f64; 3]) -> M2 {
    let d0 = 0.25 / (w / 2.0).sin();
    let bl = frame_blocks(list);
    let a2: f64 = list.iter().map(|s| s.alpha * s.alpha).sum();
    let mut tot = walk_matrix(list, p).sc(C::new(0.5 * frame_count(list) as f64 - 0.5 * a2, 0.0));
    let n = list.len();
    let pl = add3(p, l);
    for &(b0, b1) in &bl {
        for s in b0..b1 {
            for sp in s + 1..b1 {
                if list[s].axis != list[sp].axis {
                    continue;
                }
                let a = list[s].axis;
                let mut c = vec![0.0; n];
                let mut ord = vec![0u8; n];
                for t in 0..n {
                    c[t] = if t < s || t > sp { p[list[t].axis] } else { pl[list[t].axis] };
                }
                c[s] = p[a] + 0.5 * l[a];
                c[sp] = p[a] + 0.5 * l[a];
                ord[s] = 1;
                ord[sp] = 1;
                tot = tot.add(prod_with(list, &c, &ord));
            }
        }
    }
    tot.sc(C::new(d0, 0.0))
}

/// Loop plus contact, with the plants (P1 drops the contact).
pub fn sigma_total_l_opt(list: &[Sub], z_beat: f64, p: [f64; 3], rho: f64, closing: Closing, l: [f64; 3], o: &PlantOpts) -> M2 {
    let lp = loop_impl(list, z_beat, p, rho, closing, l, o);
    if o.no_contact { lp } else { lp.add(sigma_contact_l(list, p, rho, l)) }
}

// ---------------------------------------------------------------------------------------------------------------------
// LORENTZ-3C, photon W: light on the beat's own band, resolved per frame.
//
// `w_B(l) = 2 asin sqrt(1 - s^2)`, `s = (1/2) Re tr U_whole(l/2)` with `U_whole` the list read as one block; the photon's phase per frame
// is `w_B / nb` and everything else is the frame-resolved loop and contact above. The band is built from the list in use: a reversed or
// a control list carries its own `w_B`.
// ---------------------------------------------------------------------------------------------------------------------

/// Photon W's phase per frame at `l` for `list`.
pub fn photon_w_band(list: &[Sub], l: [f64; 3]) -> f64 {
    let m = walk_matrix(list, [0.5 * l[0], 0.5 * l[1], 0.5 * l[2]]);
    photon_w_from_matrix(m, frame_count(list))
}

/// The body of [`photon_w_band`] from the matrix `U(l/2)` and the block count (arithmetic unchanged).
pub fn photon_w_from_matrix(m: M2, nblocks: usize) -> f64 {
    let (_, s) = vs_of(m);
    2.0 * (1.0 - s * s).max(0.0).sqrt().min(1.0).asin() / nblocks as f64
}

/// Loop plus contact at one `l` under photon W of `list` (closing inside), with the plant switches of [`PlantOpts`].
pub fn sigma_total_band(list: &[Sub], z_beat: f64, p: [f64; 3], l: [f64; 3], o: &PlantOpts) -> M2 {
    let w = photon_w_band(list, l);
    let lp = loop_impl_w(list, z_beat, p, w, Closing::Inside, l, o);
    if o.no_contact { lp } else { lp.add(contact_w(list, p, w, l)) }
}

/// `(A, B, mirror)` residuals of the reversal covariance of `fwd` against `rev_list` under photon W of each list (LORENTZ-3C gate CG7b).
pub fn reversal_band_candidates_for(fwd: &[Sub], rev_list: &[Sub], z: f64, p: [f64; 3], l: [f64; 3]) -> (f64, f64, f64) {
    let fw = sigma_total_band(fwd, z, p, l, &PlantOpts::default());
    let (pr, lr) = (neg3(p), neg3(l));
    let rv = sigma_total_band(rev_list, z, pr, lr, &PlantOpts::default());
    let rvm = sigma_total_band(rev_list, z, pr, lr, &PlantOpts { mirror_links: true, ..PlantOpts::default() });
    (maxnorm(rv.sub(tmap(fw))), maxnorm(rv.sub(fw.adj())), maxnorm(rvm.sub(tmap(fw))))
}

// ---------------------------------------------------------------------------------------------------------------------
// Reversal covariance (G8).
//
// Let T(M) = sigma_y M^T sigma_y (an anti-automorphism; for the sub-step X(p) = cos(alpha p) - i sin(alpha p) sigma_a one has
// T(X(p)) = X(-p), T(X'(p)) = -X'(-p), T(sigma_a) = -sigma_a, T(c M) = c T(M)). Then for any list T(U_list(k)) = U_{entry-reversed list}(-k);
// for a list of palindromic frames the entry-reversed list is the block-reversed one, so T(P(k)) = Rv(-k) (= P(k)^{-1}, G7).
// Vertices: T(T_s(q; k)) = -T_{s'}^{Rv}(q; -(k+q)) (prefix and suffix swap, momenta change sign), hence for the spatial vertices
//   T(V_a^{P}(q; k)) = -V_a^{Rv}(q; -(k+q)),  block b -> block nb-1-b.
// With p_R = -p, l_R = -l (so k_R = -k) the OUT vertex of P is carried by T into the IN vertex of Rv and vice versa; the two minus signs
// cancel. The projectors map pu_P(k) -> pu_R(-k), pl_P -> pl_R, the eigenvalues lu(k) = lu_R(-k), and a pair (bo, bi) -> (nb-1-bi, nb-1-bo)
// keeps delta = bi - bo, so M_delta is invariant. The contact term maps to itself (U(p) -> U_R(-p); the cross pair term to the same
// term at -p, -l). So candidate A (the stake's image):
//     I_Rv(Z; -p, -l)  =?  T[ I_P(Z; p, l) ].
// The scalar vertex is not covariant in this form: T(-i W_b) with the link LEFT of block b is the link RIGHT of the mirrored block (boundary
// nb-b, not nb-1-b): time reversal turns "the link after the frame" into "the link before the frame". So A is exact for the spatial and
// contact parts and fails for the scalar loop by the boundary shift. `PlantOpts::mirror_links` places the scalar link on the right edge
// of each block of Rv; with it A holds to rounding (diagnostic `mirror`, returned third).
// Candidate B (adjoint): for these matrices X^+ = T(X), X'^+ = T(X'), so M^+ replaces T on the vertices and projectors; the photon
// coefficients are complex-conjugated (c_u* = c_l for delta <= 0, i.e. the adjoint swaps the Feynman assignment, which combined with
// pu_P = pl_R(-k) is again the same assignment) but the scalar vertex picks up i -> -i, so B is T-image with the sign of the scalar loop
// flipped: I_Rv(Z; -p, -l) =?  [ I_P(Z; p, l) ]^+.
// `reversal_covariance_residual` returns the smaller of A and B; `reversal_covariance_candidates` returns (A, B, mirror).
// ---------------------------------------------------------------------------------------------------------------------

fn tmap(m: M2) -> M2 {
    let mt = M2 { m: [[m.m[0][0], m.m[1][0]], [m.m[0][1], m.m[1][1]]] };
    M2::sigma(1).mul(mt).mul(M2::sigma(1))
}

fn integrand_in(list: &[Sub], z: f64, p: [f64; 3], rho: f64, l: [f64; 3], o: &PlantOpts) -> M2 {
    sigma_total_l_opt(list, z, p, rho, Closing::Inside, l, o)
}

/// `(A, B, mirror)` residuals of the reversal covariance of the forward beat against `rev_list`, at `(z, p, l)`.
pub fn reversal_covariance_candidates_for(rev_list: &[Sub], z: f64, p: [f64; 3], rho: f64, l: [f64; 3]) -> (f64, f64, f64) {
    let fw = integrand_in(&beat_list(), z, p, rho, l, &PlantOpts::default());
    let (pr, lr) = (neg3(p), neg3(l));
    let rv = integrand_in(rev_list, z, pr, rho, lr, &PlantOpts::default());
    let rvm = integrand_in(rev_list, z, pr, rho, lr, &PlantOpts { mirror_links: true, ..PlantOpts::default() });
    (maxnorm(rv.sub(tmap(fw))), maxnorm(rv.sub(fw.adj())), maxnorm(rvm.sub(tmap(fw))))
}

pub fn reversal_covariance_candidates(z: f64, p: [f64; 3], rho: f64, l: [f64; 3]) -> (f64, f64, f64) {
    reversal_covariance_candidates_for(&beat_rev_list(), z, p, rho, l)
}

/// G8: the smaller of candidates A and B (see above) for the true reversed beat.
pub fn reversal_covariance_residual(z: f64, p: [f64; 3], rho: f64, l: [f64; 3]) -> f64 {
    let (a, b, _) = reversal_covariance_candidates(z, p, rho, l);
    a.min(b)
}

/// The same residual with `rev_list` in place of `beat_rev_list()` (plant P6).
pub fn reversal_covariance_residual_for(rev_list: &[Sub], z: f64, p: [f64; 3], rho: f64, l: [f64; 3]) -> f64 {
    let (a, b, _) = reversal_covariance_candidates_for(rev_list, z, p, rho, l);
    a.min(b)
}

/// `omega_list(-l) + n_frames w(l)` reduced mod `2 pi` to `(-pi, pi]` (`w` the frame-clock photon, `rho = 1`): zero on the aliased surface.
pub fn aliased_phase(list: &[Sub], l: [f64; 3]) -> f64 {
    let nb = frame_count(list) as f64;
    let x = omega_of(walk_matrix(list, neg3(l))) + nb * photon_omega(1.0, l);
    let mut r = x.rem_euclid(2.0 * PI);
    if r > PI {
        r -= 2.0 * PI;
    }
    r
}

// =====================================================================================================================
// The integral layer of arm F (LORENTZ3_STAKE sections 2, 3, 5 (G6), 9).
//
// The pointwise integrand is `sigma_total_l_opt` (loop plus contact); this layer integrates it over the zone with
// `lorentz::integrate_with_balls`, singular centres the origin's pair (`l = 0`, `l = p`) as `lorentz::sigma` does, with the same
// normalisation `1/(2 pi)^3` and the same absolute tolerance rule `tol (2 pi)^3`. For `p = 0` the ball radius is `0.45 (-ln z)/n_frames`,
// i.e. `0.45` times the FRAME decay constant, so on `frame_list()` it is `lorentz::sigma`'s radius. `A`, `B_j` follow `lorentz::big_a`,
// `lorentz::big_b` with `Z = exp(-n_frames mu)` (`Z_B = exp(-n_frames 0.6 mu)`).
//
// `B_j` sign: the stake writes `[tr(s_j S(+p)) - tr(s_j S(-p))]/(2 * 2i v_j)`; with `lorentz::big_b`'s `B = i (1/2)tr(s_j S)/v_j` (the
// LORENTZ1 quantity, which G1 must reproduce) the odd-part form is `B = i [c(+p) - c(-p)] / (2 v_j)`, `c = (1/2) tr(s_j S)`. That is
// what is coded (the literal `1/(2 * 2i)` of the stake has the opposite sign and does not reduce to LORENTZ1).
// =====================================================================================================================

use crate::lorentz::{fit, gauss_legendre, integrate_with_balls, Opts, SigmaVal};

const NORM_L: f64 = 1.0 / (8.0 * PI * PI * PI);

/// Plant switches for the integral pieces. `Outside` is the closing used for the G3 integrated comparison (not a plant).
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Plant {
    None,
    /// P1: contact term dropped
    NoContact,
    /// P4: particle and hole poles exchanged
    SwapClosing,
    /// P5: the `|Dn| >= 1` photon terms dropped
    DropDn,
    /// diagnostic: scalar links on the right edge of each block
    Mirror,
    /// closing outside the unit circle (G3)
    Outside,
}

impl Plant {
    pub fn opts(self) -> PlantOpts {
        let mut o = PlantOpts::default();
        match self {
            Plant::NoContact => o.no_contact = true,
            Plant::SwapClosing => o.swap_closing = true,
            Plant::DropDn => o.drop_dn = true,
            Plant::Mirror => o.mirror_links = true,
            _ => {}
        }
        o
    }
    pub fn closing(self) -> Closing {
        if self == Plant::Outside { Closing::Outside } else { Closing::Inside }
    }
    pub fn name(self) -> &'static str {
        match self {
            Plant::None => "none",
            Plant::NoContact => "nocontact",
            Plant::SwapClosing => "swapclosing",
            Plant::DropDn => "dropdn",
            Plant::Mirror => "mirror",
            Plant::Outside => "outside",
        }
    }
    pub fn parse(s: &str) -> Option<Plant> {
        Some(match s {
            "none" => Plant::None,
            "nocontact" => Plant::NoContact,
            "swapclosing" => Plant::SwapClosing,
            "dropdn" => Plant::DropDn,
            "mirror" => Plant::Mirror,
            "outside" => Plant::Outside,
            _ => return None,
        })
    }
}

/// A piece value: real and imaginary part, and the cubature's box counts.
#[derive(Clone, Copy, Debug)]
pub struct PieceVal {
    pub re: f64,
    pub im: f64,
    pub boxes: u64,
    pub capped: u64,
}

fn n_frames(list: &[Sub]) -> usize {
    frame_count(list)
}

fn half_tr_l(m: M2) -> [C; 4] {
    let h = C::new(0.5, 0.0);
    [m.tr() * h, M2::sigma(0).mul(m).tr() * h, M2::sigma(1).mul(m).tr() * h, M2::sigma(2).mul(m).tr() * h]
}

fn sing_centres_l(p: [f64; 3]) -> Vec<[f64; 3]> {
    if p == [0.0; 3] { vec![[0.0; 3]] } else { vec![[0.0; 3], p] }
}

fn ball_radius_l(list: &[Sub], p: [f64; 3], z_beat: f64) -> f64 {
    let pn = (p[0] * p[0] + p[1] * p[1] + p[2] * p[2]).sqrt();
    0.45 * if pn > 0.0 { pn } else { -z_beat.ln() / n_frames(list) as f64 }
}

/// `Sigma(Z, p)` over the zone, per `e^2` (times `o.e^2`): `(1/2) tr`, `(1/2) tr(s_j .)` components, loop plus contact. On `frame_list()`
/// equals `lorentz::sigma` (closing `closing`; `Plant::Outside` overrides the closing).
pub fn sigma_l(list: &[Sub], z_beat: f64, p: [f64; 3], rho: f64, closing: Closing, o: &Opts, tol: f64, plant: Plant) -> SigmaVal {
    if o.e == 0.0 {
        return SigmaVal { comps: [C::ZERO; 4], boxes: 0, capped: 0 };
    }
    let po = plant.opts();
    let closing = if plant == Plant::Outside { Closing::Outside } else { closing };
    let f = |l: [f64; 3]| {
        let m = sigma_total_l_opt(list, z_beat, p, rho, closing, l, &po);
        let c = half_tr_l(m);
        [c[0].re, c[0].im, c[1].re, c[1].im, c[2].re, c[2].im, c[3].re, c[3].im]
    };
    let c = integrate_with_balls(&f, &sing_centres_l(p), ball_radius_l(list, p, z_beat), tol * (2.0 * PI).powi(3), 20);
    let s = NORM_L * o.e * o.e;
    let v = c.value;
    SigmaVal {
        comps: [C::new(v[0] * s, v[1] * s), C::new(v[2] * s, v[3] * s), C::new(v[4] * s, v[5] * s), C::new(v[6] * s, v[7] * s)],
        boxes: c.boxes,
        capped: c.capped,
    }
}

/// `A(mu) = -[(1/2) tr S(Z,0) - (1/2) tr S(1,0)]/(Z - 1)`, `Z = exp(-n_frames mu)`, with the box counts.
pub fn big_a_piece(list: &[Sub], mu: f64, rho: f64, o: &Opts, tol: f64, plant: Plant) -> PieceVal {
    if o.e == 0.0 {
        return PieceVal { re: 0.0, im: 0.0, boxes: 0, capped: 0 };
    }
    let zb = (-(n_frames(list) as f64) * mu).exp();
    let po = plant.opts();
    let closing = plant.closing();
    let f = |l: [f64; 3]| {
        let d = sigma_loop_l_opt(list, zb, [0.0; 3], rho, closing, l, &po).sub(sigma_loop_l_opt(list, 1.0, [0.0; 3], rho, closing, l, &po));
        let c = d.tr() * C::new(0.5, 0.0);
        [c.re, c.im]
    };
    let c = integrate_with_balls(&f, &[[0.0; 3]], 0.45 * mu, tol * (2.0 * PI).powi(3), 20);
    let s = NORM_L * o.e * o.e;
    PieceVal { re: -c.value[0] * s / (zb - 1.0), im: -c.value[1] * s / (zb - 1.0), boxes: c.boxes, capped: c.capped }
}

pub fn big_a_l(list: &[Sub], mu: f64, rho: f64, o: &Opts, tol: f64, plant: Plant) -> (f64, f64) {
    let r = big_a_piece(list, mu, rho, o, tol, plant);
    (r.re, r.im)
}

/// `B_j(mu)` from the part of `Sigma` odd in `p`, at `Z_B = exp(-n_frames 0.6 mu)`, `p = +-0.8 mu e_j`, `v_j = vs_of(walk_matrix(list, p))`.
pub fn big_b_piece(list: &[Sub], j: usize, mu: f64, rho: f64, o: &Opts, tol: f64, plant: Plant) -> PieceVal {
    if o.e == 0.0 {
        return PieceVal { re: 0.0, im: 0.0, boxes: 0, capped: 0 };
    }
    let zb = (-(n_frames(list) as f64) * 0.6 * mu).exp();
    let mut p = [0.0; 3];
    p[j] = 0.8 * mu;
    let cl = plant.closing();
    let sp = sigma_l(list, zb, p, rho, cl, o, tol, plant);
    let sm = sigma_l(list, zb, neg3(p), rho, cl, o, tol, plant);
    let (v, _) = vs_of(walk_matrix(list, p));
    let b = C::I * (sp.comps[1 + j] - sm.comps[1 + j]) * C::new(0.5 / v[j], 0.0);
    PieceVal { re: b.re, im: b.im, boxes: sp.boxes + sm.boxes, capped: sp.capped + sm.capped }
}

pub fn big_b_l(list: &[Sub], j: usize, mu: f64, rho: f64, o: &Opts, tol: f64, plant: Plant) -> (f64, f64) {
    let r = big_b_piece(list, j, mu, rho, o, tol, plant);
    (r.re, r.im)
}

/// The p-independent sigma part: `(1/2) tr(s_j Sigma(Z_B, 0))`, `j = 0..2`, complex, at `Z_B = exp(-n_frames 0.6 mu)` (`p = 0` has the
/// origin pair coincide: one singular centre). Also the box counts.
pub fn node_shift_comps_l(list: &[Sub], mu: f64, rho: f64, o: &Opts, tol: f64) -> ([C; 3], u64, u64) {
    let zb = (-(n_frames(list) as f64) * 0.6 * mu).exp();
    let s = sigma_l(list, zb, [0.0; 3], rho, Closing::Inside, o, tol, Plant::None);
    ([s.comps[1], s.comps[2], s.comps[3]], s.boxes, s.capped)
}

/// Real parts of [`node_shift_comps_l`]; the imaginary parts and the projection on `(1,1,1)/sqrt3` come from `node_shift_comps_l` and [`proj111`].
pub fn node_shift_l(list: &[Sub], mu: f64, rho: f64, o: &Opts, tol: f64) -> [f64; 3] {
    let (c, _, _) = node_shift_comps_l(list, mu, rho, o, tol);
    [c[0].re, c[1].re, c[2].re]
}

/// Projection of a complex 3-vector on `(1,1,1)/sqrt3`.
pub fn proj111(c: [C; 3]) -> C {
    (c[0] + c[1] + c[2]).scale(1.0 / 3.0f64.sqrt())
}

// ---------------------------------------------------------------------------------------------------------------------
// G6: balls and the aliased surface
// ---------------------------------------------------------------------------------------------------------------------

/// A fixed regular point of the zone, away from the origin, `p`-scale points and the usual nodes.
pub const REGULAR_POINT: [f64; 3] = [1.3, -0.9, 2.1];

fn ball_int(f: &dyn Fn([f64; 3]) -> f64, c: [f64; 3], rs: f64) -> f64 {
    let (xr, wr) = gauss_legendre(24);
    let (xt, wt) = gauss_legendre(20);
    let nph = 40;
    let mut tot = 0.0;
    for ir in 0..xr.len() {
        let r = rs * (xr[ir] + 1.0) / 2.0;
        let wrr = wr[ir] * rs / 2.0 * r * r;
        for it in 0..xt.len() {
            let ct = xt[it];
            let st = (1.0 - ct * ct).sqrt();
            for ip in 0..nph {
                let ph = 2.0 * PI * (ip as f64 + 0.5) / nph as f64;
                let l = [c[0] + r * st * ph.cos(), c[1] + r * st * ph.sin(), c[2] + r * ct];
                tot += wrr * wt[it] * 2.0 * PI / nph as f64 * f(l);
            }
        }
    }
    tot * NORM_L
}

/// The integral (times `1/(2 pi)^3`) of the real part of component `comp` (0: `(1/2) tr`, `1 + j`: `(1/2) tr(s_j .)`) of the integrand
/// over the ball of radius `radius` at `l0`, and over an equal ball at [`REGULAR_POINT`]. `diff1` takes the loop integrand minus its
/// value at `Z = 1` (the integrand of `A`), otherwise loop plus contact. Closing inside.
pub fn ball_report_comp(list: &[Sub], z: f64, p: [f64; 3], rho: f64, l0: [f64; 3], radius: f64, comp: usize, diff1: bool) -> [f64; 2] {
    let po = PlantOpts::default();
    let f = |l: [f64; 3]| {
        let m = if diff1 {
            sigma_loop_l_opt(list, z, p, rho, Closing::Inside, l, &po).sub(sigma_loop_l_opt(list, 1.0, p, rho, Closing::Inside, l, &po))
        } else {
            sigma_total_l_opt(list, z, p, rho, Closing::Inside, l, &po)
        };
        half_tr_l(m)[comp].re
    };
    [ball_int(&f, l0, radius), ball_int(&f, REGULAR_POINT, radius)]
}

/// G6: `[ball at l0, equal ball at a regular point]` of the real part of `(1/2) tr` of the integrand (loop plus contact).
pub fn ball_report(list: &[Sub], z: f64, p: [f64; 3], rho: f64, l0: [f64; 3], radius: f64) -> [f64; 2] {
    ball_report_comp(list, z, p, rho, l0, radius, 0, false)
}

fn det3(a: [[f64; 3]; 3]) -> f64 {
    a[0][0] * (a[1][1] * a[2][2] - a[1][2] * a[2][1]) - a[0][1] * (a[1][0] * a[2][2] - a[1][2] * a[2][0]) + a[0][2] * (a[1][0] * a[2][1] - a[1][1] * a[2][0])
}

fn solve3(a: [[f64; 3]; 3], b: [f64; 3]) -> Option<[f64; 3]> {
    let d = det3(a);
    if d.abs() < 1e-300 {
        return None;
    }
    let mut x = [0.0; 3];
    for c in 0..3 {
        let mut m = a;
        for r in 0..3 {
            m[r][c] = b[r];
        }
        x[c] = det3(m) / d;
    }
    Some(x)
}

fn wrap_pi(x: f64) -> f64 {
    (x + PI).rem_euclid(2.0 * PI) - PI
}

/// The nodes of the list's walk in the zone (`v(k) = 0`, gaps 0 and `pi`): local minima of `|v|` on a 40^3 periodic grid refined by Newton
/// (numerical Jacobian), deduplicated modulo `2 pi`, components wrapped to `[-pi, pi)`. Deterministic; the beat has 36.
pub fn node_list(list: &[Sub]) -> Vec<[f64; 3]> {
    let n = 40usize;
    let h = 2.0 * PI / n as f64;
    let vv = |k: [f64; 3]| vs_of(walk_matrix(list, k)).0;
    let nrm = |v: [f64; 3]| (v[0] * v[0] + v[1] * v[1] + v[2] * v[2]).sqrt();
    let pt = |i: usize, j: usize, k: usize| [-PI + (i as f64 + 0.5) * h, -PI + (j as f64 + 0.5) * h, -PI + (k as f64 + 0.5) * h];
    let mut g = vec![0.0; n * n * n];
    for i in 0..n {
        for j in 0..n {
            for k in 0..n {
                g[(i * n + j) * n + k] = nrm(vv(pt(i, j, k)));
            }
        }
    }
    let mut out: Vec<[f64; 3]> = Vec::new();
    for i in 0..n {
        for j in 0..n {
            for k in 0..n {
                let val = g[(i * n + j) * n + k];
                if val > 0.9 {
                    continue;
                }
                let mut is_min = true;
                'nb: for di in 0..3 {
                    for dj in 0..3 {
                        for dk in 0..3 {
                            if di == 1 && dj == 1 && dk == 1 {
                                continue;
                            }
                            let (a, b, c) = ((i + n + di - 1) % n, (j + n + dj - 1) % n, (k + n + dk - 1) % n);
                            if g[(a * n + b) * n + c] < val {
                                is_min = false;
                                break 'nb;
                            }
                        }
                    }
                }
                if !is_min {
                    continue;
                }
                let mut x = pt(i, j, k);
                let mut ok = false;
                for _ in 0..80 {
                    let v = vv(x);
                    if nrm(v) < 1e-13 {
                        ok = true;
                        break;
                    }
                    let e = 1e-6;
                    let mut jac = [[0.0; 3]; 3];
                    for a in 0..3 {
                        let (mut xp, mut xm) = (x, x);
                        xp[a] += e;
                        xm[a] -= e;
                        let (vp, vm) = (vv(xp), vv(xm));
                        for r in 0..3 {
                            jac[r][a] = (vp[r] - vm[r]) / (2.0 * e);
                        }
                    }
                    let Some(mut dx) = solve3(jac, v) else { break };
                    let dn = nrm(dx);
                    if dn > 0.3 {
                        for c in dx.iter_mut() {
                            *c *= 0.3 / dn;
                        }
                    }
                    for a in 0..3 {
                        x[a] -= dx[a];
                    }
                }
                if !ok && nrm(vv(x)) > 1e-10 {
                    continue;
                }
                let x = [wrap_pi(x[0]), wrap_pi(x[1]), wrap_pi(x[2])];
                let dup = out.iter().any(|y| (0..3).all(|a| wrap_pi(x[a] - y[a]).abs() < 1e-6));
                if !dup {
                    out.push(x);
                }
            }
        }
    }
    out
}

/// `(mean |integrand| near the aliased surface, mean |integrand| over the grid, number of surface points)`. Grid: 24^3 cell centres of the
/// zone. Surface: zero crossings of `aliased_phase` on grid edges (neighbouring points, `|jump| < pi` so the mod-`2 pi` wrap is not a
/// crossing, `|l| >= 0.3`), each sampled at the crossing and at `+-0.01`, `+-0.02` along the phase gradient. The integrand is loop plus
/// contact, closing inside, in the max-norm of its matrix.
pub fn aliased_weight_parts(list: &[Sub], z: f64, p: [f64; 3], rho: f64) -> (f64, f64, usize) {
    let n = 24usize;
    let h = 2.0 * PI / n as f64;
    let po = PlantOpts::default();
    let g = |l: [f64; 3]| maxnorm(sigma_total_l_opt(list, z, p, rho, Closing::Inside, l, &po));
    let pt = |i: usize, j: usize, k: usize| [-PI + (i as f64 + 0.5) * h, -PI + (j as f64 + 0.5) * h, -PI + (k as f64 + 0.5) * h];
    let mut ph = vec![0.0; n * n * n];
    let (mut gs, mut gn) = (0.0, 0usize);
    for i in 0..n {
        for j in 0..n {
            for k in 0..n {
                let l = pt(i, j, k);
                ph[(i * n + j) * n + k] = aliased_phase(list, l);
                let v = g(l);
                if v.is_finite() {
                    gs += v;
                    gn += 1;
                }
            }
        }
    }
    let (mut ss, mut sn, mut np) = (0.0, 0usize, 0usize);
    for i in 0..n {
        for j in 0..n {
            for k in 0..n {
                let a = ph[(i * n + j) * n + k];
                for d in 0..3 {
                    let idx = [i, j, k];
                    if idx[d] + 1 >= n {
                        continue;
                    }
                    let mut nb = idx;
                    nb[d] += 1;
                    let b = ph[(nb[0] * n + nb[1]) * n + nb[2]];
                    if !(a * b < 0.0) || (a - b).abs() >= PI {
                        continue;
                    }
                    let (l0, l1) = (pt(i, j, k), pt(nb[0], nb[1], nb[2]));
                    let t = a / (a - b);
                    let ls = [l0[0] + t * (l1[0] - l0[0]), l0[1] + t * (l1[1] - l0[1]), l0[2] + t * (l1[2] - l0[2])];
                    if (ls[0] * ls[0] + ls[1] * ls[1] + ls[2] * ls[2]).sqrt() < 0.3 {
                        continue;
                    }
                    let e = 1e-4;
                    let mut gr = [0.0; 3];
                    for c in 0..3 {
                        let (mut lp, mut lm) = (ls, ls);
                        lp[c] += e;
                        lm[c] -= e;
                        gr[c] = (aliased_phase(list, lp) - aliased_phase(list, lm)) / (2.0 * e);
                    }
                    let gnorm = (gr[0] * gr[0] + gr[1] * gr[1] + gr[2] * gr[2]).sqrt();
                    if !gnorm.is_finite() || gnorm < 1e-9 || gnorm > 1e3 {
                        continue;
                    }
                    np += 1;
                    for t in [-0.02, -0.01, 0.0, 0.01, 0.02] {
                        let l = [ls[0] + t * gr[0] / gnorm, ls[1] + t * gr[1] / gnorm, ls[2] + t * gr[2] / gnorm];
                        let v = g(l);
                        if v.is_finite() {
                            ss += v;
                            sn += 1;
                        }
                    }
                }
            }
        }
    }
    (if sn > 0 { ss / sn as f64 } else { 0.0 }, if gn > 0 { gs / gn as f64 } else { 0.0 }, np)
}

/// Ratio of the mean `|integrand|` within 0.02 of the aliased surface to the mean over the whole 24^3 grid (G6).
pub fn aliased_weight(list: &[Sub], z: f64, p: [f64; 3], rho: f64) -> f64 {
    let (s, g, _) = aliased_weight_parts(list, z, p, rho);
    if g > 0.0 { s / g } else { 0.0 }
}

// ---------------------------------------------------------------------------------------------------------------------
// Fits (stake section 2)
// ---------------------------------------------------------------------------------------------------------------------

/// The stake's fits of one series `y(mu)` (`mus` ascending): the four-term `{1, mu, mu ln mu, mu^2}` on all points, the three-term
/// `{1, mu, mu ln mu}` on the three smallest, the `ln(1/mu)` coefficient from `{1, ln mu, mu, mu ln mu}` (all points, G3), and the `1/mu`
/// diagnostic: five-term `{1, mu, mu ln mu, mu^2, 1/mu}` when there are five or more points, else (four points) the exact four-term
/// `{1, mu, mu ln mu, 1/mu}`. Returns `(c4, c3, ln_inv_coeff, inv_mu_coeff, inv_fit_intercept)`; `NaN` where there are too few points.
pub fn stake_fits(mus: &[f64], ys: &[f64]) -> (Vec<f64>, Vec<f64>, f64, f64, f64) {
    let n = mus.len();
    let b4: [fn(f64) -> f64; 4] = [|_| 1.0, |x| x, |x| x * x.ln(), |x| x * x];
    let b3: [fn(f64) -> f64; 3] = [|_| 1.0, |x| x, |x| x * x.ln()];
    let bl: [fn(f64) -> f64; 4] = [|_| 1.0, |x| x.ln(), |x| x, |x| x * x.ln()];
    let b5: [fn(f64) -> f64; 5] = [|_| 1.0, |x| x, |x| x * x.ln(), |x| x * x, |x| 1.0 / x];
    let bi4: [fn(f64) -> f64; 4] = [|_| 1.0, |x| x, |x| x * x.ln(), |x| 1.0 / x];
    let c4 = if n >= 4 { fit(mus, ys, &b4) } else { vec![f64::NAN; 4] };
    let c3 = if n >= 3 { fit(&mus[..3], &ys[..3], &b3) } else { vec![f64::NAN; 3] };
    let lc = if n >= 4 { -fit(mus, ys, &bl)[1] } else { f64::NAN };
    let (inv, icpt) = if n >= 5 {
        let c = fit(mus, ys, &b5);
        (c[4], c[0])
    } else if n == 4 {
        let c = fit(mus, ys, &bi4);
        (c[3], c[0])
    } else {
        (f64::NAN, f64::NAN)
    };
    (c4, c3, lc, inv, icpt)
}

// =====================================================================================================================
// The fast path: one pass of prefix and suffix products per photon momentum, and a threaded cubature.
//
// Cost per integrand point (n = 15 sub-steps, nb = 3 blocks). The slow path (`loop_impl` + `sigma_contact_l`) builds `sub_terms` twice
// (2 x [n + n prefix/suffix + 2n vertex] = 120 products), `w_chain` twice (2 x [2n + n+1] = 92), `walk_matrix` and `band_l`, the nb^2 (1 + 3)
// x 2 = 72 vertex-pair products, and for every same-axis slot pair of a block an n-factor product rebuilt from the sub-step matrices
// (6 pairs x 15 = 90 products, each factor with its own cos/sin): about 390 2x2 products and ~200 cos/sin pairs, and the loop is
// evaluated again from scratch for every fugacity. The fast path builds the four chains (prefix and suffix at k and at p: 60 products),
// the 6 block-boundary scalar vertices (6), the 60 vertex terms (60, two each), the 72 pair products (72) and the 6 contact pairs
// (about 4 each: 24): about 220 products and 6 cos/sin pairs per sub-step, with the vertex data shared by every fugacity (the A piece
// evaluates the loop at Z and at 1 from one point record).
// =====================================================================================================================

use crate::lorentz::Cub;
use std::sync::atomic::{AtomicUsize, Ordering};

/// Worker threads: env `LORENTZ3_THREADS`, default 16.
pub fn lorentz3_threads() -> usize {
    std::env::var("LORENTZ3_THREADS").ok().and_then(|v| v.parse::<usize>().ok()).filter(|&t| t >= 1).unwrap_or(16)
}

/// `[f(0), ..., f(n-1)]` in index order, the items handed out to `threads` workers by an atomic counter. The output order is the index
/// order whatever the timing, so anything summed from it in order is independent of the thread count.
fn par_map<R: Send, F: Fn(usize) -> R + Sync>(n: usize, threads: usize, f: F) -> Vec<R> {
    let t = threads.max(1).min(n.max(1));
    if t <= 1 {
        return (0..n).map(&f).collect();
    }
    let next = AtomicUsize::new(0);
    let mut out: Vec<Option<R>> = (0..n).map(|_| None).collect();
    std::thread::scope(|sc| {
        let hs: Vec<_> = (0..t)
            .map(|_| {
                sc.spawn(|| {
                    let mut v = Vec::new();
                    loop {
                        let i = next.fetch_add(1, Ordering::Relaxed);
                        if i >= n {
                            break;
                        }
                        v.push((i, f(i)));
                    }
                    v
                })
            })
            .collect();
        for h in hs {
            for (i, r) in h.join().unwrap() {
                out[i] = Some(r);
            }
        }
    });
    out.into_iter().map(|x| x.unwrap()).collect()
}

// Copies of the private constants and helpers of `lorentz.rs` (same values, same operation order, so every box's rule value and
// acceptance decision is bit-identical to the sequential routine's).
const GXP: [f64; 4] = [-0.8611363115940526, -0.3399810435848563, 0.3399810435848563, 0.8611363115940526];
const GWP: [f64; 4] = [0.3478548451374538, 0.6521451548625461, 0.6521451548625461, 0.3478548451374538];

fn rule_p<const N: usize>(f: &(dyn Fn([f64; 3]) -> [f64; N] + Sync), c: [f64; 3], h: [f64; 3]) -> [f64; N] {
    let mut r = [0.0; N];
    for i in 0..4 {
        for j in 0..4 {
            for k in 0..4 {
                let w = GWP[i] * GWP[j] * GWP[k] * h[0] * h[1] * h[2];
                let v = f([c[0] + h[0] * GXP[i], c[1] + h[1] * GXP[j], c[2] + h[2] * GXP[k]]);
                for n in 0..N {
                    r[n] += w * v[n];
                }
            }
        }
    }
    r
}

fn bump_p(t: f64) -> f64 {
    if t <= 0.0 {
        1.0
    } else if t >= 1.0 {
        0.0
    } else {
        let a = (-1.0 / t).exp();
        let b = (-1.0 / (1.0 - t)).exp();
        b / (a + b)
    }
}

fn psi_p(r: f64, rs: f64) -> f64 {
    bump_p((r - rs / 2.0) / (rs / 2.0))
}

fn dist_p(a: [f64; 3], b: [f64; 3]) -> f64 {
    ((a[0] - b[0]).powi(2) + (a[1] - b[1]).powi(2) + (a[2] - b[2]).powi(2)).sqrt()
}

type Nd<const N: usize> = ([f64; 3], [f64; 3], [f64; N], u32);

/// One expansion of `cubature_box`'s loop body: the eight children of `node`, their rule sum, whether `node` is accepted (and then the
/// sum is its value) and whether it is accepted capped.
fn expand_p<const N: usize>(f: &(dyn Fn([f64; 3]) -> [f64; N] + Sync), node: &Nd<N>, h0: [f64; 3], tol: f64, max_depth: u32) -> (Vec<Nd<N>>, [f64; N], bool, bool) {
    let (c, h, val, d) = *node;
    let hc = [h[0] / 2.0, h[1] / 2.0, h[2] / 2.0];
    let mut kids: Vec<Nd<N>> = Vec::with_capacity(8);
    let mut sum = [0.0; N];
    for sx in [-1.0, 1.0] {
        for sy in [-1.0, 1.0] {
            for sz in [-1.0, 1.0] {
                let cc = [c[0] + sx * hc[0], c[1] + sy * hc[1], c[2] + sz * hc[2]];
                let v = rule_p(f, cc, hc);
                for n in 0..N {
                    sum[n] += v[n];
                }
                kids.push((cc, hc, v, d + 1));
            }
        }
    }
    let err = (0..N).map(|n| (sum[n] - val[n]).abs()).fold(0.0, f64::max);
    let share = (h[0] * h[1] * h[2]) / (h0[0] * h0[1] * h0[2]);
    let accept = (err <= tol * share && d + 1 >= min_depth()) || d + 1 >= max_depth;
    let capped = accept && err > tol * share;
    (kids, sum, accept, capped)
}

/// The sequential depth-first loop of `cubature_box`, started from one node (its own box count excludes the root's rule).
/// Levels of bisection forced before the acceptance test may accept (the floor). `3` unless `LORENTZ_MIND` says otherwise.
fn min_depth() -> u32 {
    static M: std::sync::OnceLock<u32> = std::sync::OnceLock::new();
    *M.get_or_init(|| std::env::var("LORENTZ_MIND").ok().and_then(|s| s.parse().ok()).unwrap_or(3))
}

fn dfs_p<const N: usize>(f: &(dyn Fn([f64; 3]) -> [f64; N] + Sync), node: Nd<N>, h0: [f64; 3], tol: f64, max_depth: u32) -> Cub<N> {
    let mut out = Cub { value: [0.0; N], boxes: 0, capped: 0 };
    let mut stack = vec![node];
    while let Some(nd) = stack.pop() {
        let (kids, sum, accept, capped) = expand_p(f, &nd, h0, tol, max_depth);
        out.boxes += 8;
        if accept {
            if capped {
                out.capped += 1;
            }
            for n in 0..N {
                out.value[n] += sum[n];
            }
        } else {
            stack.extend(kids);
        }
    }
    out
}

/// `cubature_box` with the first three levels of its own bisection done breadth-first, every level's expansions on worker threads
/// (the acceptance test run at each node before descending, exactly as the sequential loop would), then each surviving depth-3 box
/// run depth-first on a worker. The set of accepted boxes, `boxes` and `capped` are identical to the sequential routine's. The value
/// sums the accepted-box values in a FIXED order (level 0, 1, 2 acceptances in node order, then the subtree results in subtree order),
/// independent of timing and of the thread count; against the sequential routine (a LIFO stack) it differs only by the order of the
/// floating-point additions, i.e. at rounding (~1e-16 relative), NOT bit-identical.
fn cubature_box_par<const N: usize>(f: &(dyn Fn([f64; 3]) -> [f64; N] + Sync), lo: [f64; 3], hi: [f64; 3], tol: f64, max_depth: u32, threads: usize) -> Cub<N> {
    let c0 = [(lo[0] + hi[0]) / 2.0, (lo[1] + hi[1]) / 2.0, (lo[2] + hi[2]) / 2.0];
    let h0 = [(hi[0] - lo[0]) / 2.0, (hi[1] - lo[1]) / 2.0, (hi[2] - lo[2]) / 2.0];
    let mut out = Cub { value: [0.0; N], boxes: 1, capped: 0 };
    let mut cur: Vec<Nd<N>> = vec![(c0, h0, rule_p(f, c0, h0), 0)];
    for _ in 0..3 {
        if cur.is_empty() {
            break;
        }
        let res = par_map(cur.len(), threads, |i| expand_p(f, &cur[i], h0, tol, max_depth));
        let mut next: Vec<Nd<N>> = Vec::new();
        for (kids, sum, accept, capped) in res {
            out.boxes += 8;
            if accept {
                if capped {
                    out.capped += 1;
                }
                for n in 0..N {
                    out.value[n] += sum[n];
                }
            } else {
                next.extend(kids);
            }
        }
        cur = next;
    }
    let subs = par_map(cur.len(), threads, |i| dfs_p(f, cur[i], h0, tol, max_depth));
    for s in subs {
        out.boxes += s.boxes;
        out.capped += s.capped;
        for n in 0..N {
            out.value[n] += s.value[n];
        }
    }
    out
}

/// `lorentz::integrate_with_balls` on `threads` workers: the same cutoff, the same adaptive cubature (same accepted boxes and counts,
/// see `cubature_box_par`) and the same ball quadrature, whose `(centre, radial node)` tasks are split across the workers and summed in
/// task order. Equal to the sequential value up to the order of floating-point additions (rounding), not bit-identical to it; bit-identical
/// from run to run and for any thread count.
pub fn integrate_with_balls_par_n<const N: usize>(f: &(dyn Fn([f64; 3]) -> [f64; N] + Sync), centers: &[[f64; 3]], rs: f64, tol: f64, max_depth: u32, threads: usize) -> Cub<N> {
    let g = |l: [f64; 3]| -> [f64; N] {
        let mut fac = 1.0;
        for c in centers {
            fac -= psi_p(dist_p(l, *c), rs);
        }
        if fac == 0.0 {
            return [0.0; N];
        }
        let mut v = f(l);
        for n in 0..N {
            v[n] *= fac;
        }
        v
    };
    let mut out = cubature_box_par(&g, [-PI; 3], [PI; 3], tol, max_depth, threads);
    let (xr, wr) = gauss_legendre(24);
    let (xt, wt) = gauss_legendre(20);
    let nph = 40;
    let nr = xr.len();
    let parts = par_map(centers.len() * nr, threads, |ti| {
        let c = centers[ti / nr];
        let ir = ti % nr;
        let mut acc = [0.0; N];
        let r = rs * (xr[ir] + 1.0) / 2.0;
        let wrr = wr[ir] * rs / 2.0 * r * r * psi_p(r, rs);
        for it in 0..xt.len() {
            let ct = xt[it];
            let st = (1.0 - ct * ct).sqrt();
            for ip in 0..nph {
                let ph = 2.0 * PI * (ip as f64 + 0.5) / nph as f64;
                let l = [c[0] + r * st * ph.cos(), c[1] + r * st * ph.sin(), c[2] + r * ct];
                let v = f(l);
                let w = wrr * wt[it] * 2.0 * PI / nph as f64;
                for n in 0..N {
                    acc[n] += w * v[n];
                }
            }
        }
        acc
    });
    for a in parts {
        for n in 0..N {
            out.value[n] += a[n];
        }
    }
    out
}

/// [`integrate_with_balls_par_n`] with the thread count of `LORENTZ3_THREADS` (default 16).
/// `integrate_with_balls_par_n` over the box `[lo, hi]` (every ball must lie inside it).
pub fn integrate_box_with_balls_par_n<const N: usize>(f: &(dyn Fn([f64; 3]) -> [f64; N] + Sync), centers: &[[f64; 3]], rs: f64, lo: [f64; 3], hi: [f64; 3], tol: f64, max_depth: u32, threads: usize) -> Cub<N> {
    let g = |l: [f64; 3]| -> [f64; N] {
        let mut fac = 1.0;
        for c in centers {
            fac -= psi_p(dist_p(l, *c), rs);
        }
        if fac == 0.0 {
            return [0.0; N];
        }
        let mut v = f(l);
        for n in 0..N {
            v[n] *= fac;
        }
        v
    };
    let mut out = cubature_box_par(&g, lo, hi, tol, max_depth, threads);
    let (xr, wr) = gauss_legendre(24);
    let (xt, wt) = gauss_legendre(20);
    let nph = 40;
    let nr = xr.len();
    let parts = par_map(centers.len() * nr, threads, |ti| {
        let c = centers[ti / nr];
        let ir = ti % nr;
        let mut acc = [0.0; N];
        let r = rs * (xr[ir] + 1.0) / 2.0;
        let wrr = wr[ir] * rs / 2.0 * r * r * psi_p(r, rs);
        for it in 0..xt.len() {
            let ct = xt[it];
            let st = (1.0 - ct * ct).sqrt();
            for ip in 0..nph {
                let ph = 2.0 * PI * (ip as f64 + 0.5) / nph as f64;
                let l = [c[0] + r * st * ph.cos(), c[1] + r * st * ph.sin(), c[2] + r * ct];
                let v = f(l);
                let w = wrr * wt[it] * 2.0 * PI / nph as f64;
                for n in 0..N {
                    acc[n] += w * v[n];
                }
            }
        }
        acc
    });
    for a in parts {
        for n in 0..N {
            out.value[n] += a[n];
        }
    }
    out
}

/// [`integrate_with_balls_par_n`] with the thread count of `LORENTZ3_THREADS` (default 16).
pub fn integrate_with_balls_par<const N: usize>(f: &(dyn Fn([f64; 3]) -> [f64; N] + Sync), centers: &[[f64; 3]], rs: f64, tol: f64, max_depth: u32) -> Cub<N> {
    integrate_with_balls_par_n(f, centers, rs, tol, max_depth, lorentz3_threads())
}

// ---- the pointwise fast path -----------------------------------------------------------------------------------------

/// Diagnostic switch read once: `LORENTZ3_FILL=frame`.
pub fn fill_by_frame() -> bool {
    static F: std::sync::OnceLock<bool> = std::sync::OnceLock::new();
    *F.get_or_init(|| std::env::var("LORENTZ3_FILL").map(|v| v == "frame").unwrap_or(false))
}

/// The frame-referred filling score at `k` (see `point_data`): in `[0, nb]`, `nb` when the list matrix's upper band is every frame's own.
pub fn fill_score(list: &[Sub], k: [f64; 3]) -> f64 {
    let bl = frame_blocks(list);
    let nb = bl.len();
    let bd = band_from(walk_matrix(list, k));
    let mut r = M2::id();
    let mut score = 0.0;
    for j in 0..nb {
        let (s0, e0) = bl[nb - 1 - j];
        let mut b = M2::id();
        for t in s0..e0 {
            b = b.mul(step(&list[t], k[list[t].axis], 0));
        }
        let t = r.mul(bd.pu).mul(dag2(r)).mul(band_from(b).pu);
        score += (t.m[0][0] + t.m[1][1]).re;
        r = b.mul(r);
    }
    score
}

fn dag2(m: M2) -> M2 {
    let mut o = M2::ZERO;
    for i in 0..2 {
        for j in 0..2 {
            o.m[i][j] = C::new(m.m[j][i].re, -m.m[j][i].im);
        }
    }
    o
}

fn band_from(m: M2) -> BandL {
    let (v, s) = vs_of(m);
    let vn = (v[0] * v[0] + v[1] * v[1] + v[2] * v[2]).sqrt();
    let n = if vn > 1e-14 { [v[0] / vn, v[1] / vn, v[2] / vn] } else { [0.0, 0.0, 1.0] };
    let mut ns = M2::ZERO;
    for a in 0..3 {
        ns = ns.add(M2::sigma(a).sc(C::new(n[a], 0.0)));
    }
    let h = C::new(0.5, 0.0);
    let om = vn.atan2(s);
    BandL { pu: M2::id().add(ns).sc(h), pl: M2::id().sub(ns).sc(h), lu: C::exp_i(-om), ll: C::exp_i(om), om }
}

/// Everything at one photon momentum `l` that does not depend on the fugacity: band at `k = p - l`, block scalar and spatial vertices
/// (out `V(+l; k)`, in `V(-l; p)`), and the contact term (already times `D(0)`; zero if not asked for).
struct PointData {
    w: f64,
    bd: BandL,
    nb: usize,
    phi_out: Vec<M2>,
    phi_in: Vec<M2>,
    sp_out: Vec<[M2; 3]>,
    sp_in: Vec<[M2; 3]>,
    contact: M2,
}

fn point_data(list: &[Sub], p: [f64; 3], rho: f64, l: [f64; 3], mirror: bool, want_contact: bool) -> PointData {
    point_data_w(list, p, photon_omega(rho, l), l, mirror, want_contact)
}

/// `point_data` with the photon phase `w` given by the caller (arm F passes `photon_omega`, LORENTZ-3B the beat-clock phase).
fn point_data_w(list: &[Sub], p: [f64; 3], w: f64, l: [f64; 3], mirror: bool, want_contact: bool) -> PointData {
    let n = list.len();
    let bl = frame_blocks(list);
    let nb = bl.len();
    let k = sub3(p, l);
    let xk: Vec<M2> = list.iter().map(|s| step(s, k[s.axis], 0)).collect();
    let xp: Vec<M2> = list.iter().map(|s| step(s, p[s.axis], 0)).collect();
    let mut pre_p = Vec::with_capacity(n + 1);
    let mut pre_k = Vec::with_capacity(n + 1);
    pre_p.push(M2::id());
    pre_k.push(M2::id());
    for t in 0..n {
        pre_p.push(pre_p[t].mul(xp[t]));
        pre_k.push(pre_k[t].mul(xk[t]));
    }
    let mut suf_p = vec![M2::id(); n + 1];
    let mut suf_k = vec![M2::id(); n + 1];
    for t in (0..n).rev() {
        suf_p[t] = xp[t].mul(suf_p[t + 1]);
        suf_k[t] = xk[t].mul(suf_k[t + 1]);
    }
    let mut bd = band_from(suf_k[0]);
    // DIAGNOSTIC (LORENTZ3_FILL=frame, not an arm of the stake): fill the list-matrix eigenvector that is closer, summed over the beat's frames, to each frame's own
    // lower band, instead of the list matrix's lower band. On `triple_list()` the two share eigenvectors and differ where 3 Omega_f passes pi (the folded band).
    if fill_by_frame() {
        // score = sum over the beat's frames of tr(P_beat^u carried to that frame's start . P_frame^u of the frame acting there);
        // the list's rightmost block acts first.
        let mut r = M2::id();
        let mut score = 0.0;
        for j in 0..nb {
            let (s0, e0) = bl[nb - 1 - j];
            let mut b = M2::id();
            for t in s0..e0 {
                b = b.mul(xk[t]);
            }
            let bf = band_from(b);
            let carried = r.mul(bd.pu).mul(dag2(r));
            let t = carried.mul(bf.pu);
            score += (t.m[0][0] + t.m[1][1]).re;
            r = b.mul(r);
        }
        if score < 0.5 * nb as f64 {
            bd = BandL { pu: bd.pl, pl: bd.pu, lu: bd.ll, ll: bd.lu, om: -bd.om };
        }
    }
    let mi = C::new(0.0, -1.0);
    let mut phi_out = Vec::with_capacity(nb);
    let mut phi_in = Vec::with_capacity(nb);
    let mut sp_out = Vec::with_capacity(nb);
    let mut sp_in = Vec::with_capacity(nb);
    for &(s, e) in &bl {
        let idx = if mirror { e } else { s };
        phi_out.push(pre_p[idx].mul(suf_k[idx]).sc(mi));
        phi_in.push(pre_k[idx].mul(suf_p[idx]).sc(mi));
        let mut so = [M2::ZERO; 3];
        let mut si = [M2::ZERO; 3];
        for u in s..e {
            let a = list[u].axis;
            let xo = step(&list[u], k[a] + 0.5 * l[a], 1);
            let xi = step(&list[u], p[a] - 0.5 * l[a], 1);
            so[a] = so[a].sub(pre_p[u].mul(xo).mul(suf_k[u + 1]));
            si[a] = si[a].sub(pre_k[u].mul(xi).mul(suf_p[u + 1]));
        }
        sp_out.push(so);
        sp_in.push(si);
    }
    let contact = if want_contact {
        let d0 = 0.25 / (w / 2.0).sin();
        let a2: f64 = list.iter().map(|s| s.alpha * s.alpha).sum();
        let mut tot = suf_p[0].sc(C::new(0.5 * nb as f64 - 0.5 * a2, 0.0));
        let pl = add3(p, l);
        let xc: Vec<M2> = list.iter().map(|s| step(s, p[s.axis] + 0.5 * l[s.axis], 1)).collect();
        let xpl: Vec<M2> = list.iter().map(|s| step(s, pl[s.axis], 0)).collect();
        for &(b0, b1) in &bl {
            for s in b0..b1 {
                let left = pre_p[s].mul(xc[s]);
                let mut mid = M2::id();
                for sp in s + 1..b1 {
                    if list[sp].axis == list[s].axis {
                        tot = tot.add(left.mul(mid).mul(xc[sp]).mul(suf_p[sp + 1]));
                    }
                    mid = mid.mul(xpl[sp]);
                }
            }
        }
        tot.sc(C::new(d0, 0.0))
    } else {
        M2::ZERO
    };
    PointData { w, bd, nb, phi_out, phi_in, sp_out, sp_in, contact }
}

/// The loop at fugacity `zb` from the point record (the assembly of `loop_impl`).
fn loop_from(pd: &PointData, zb: f64, closing: Closing, o: &PlantOpts) -> M2 {
    let nb = pd.nb;
    let ph = Ph { z: zb.powf(1.0 / nb as f64), zn: zb, w: pd.w, sh: (pd.w / 2.0).sin(), g: (pd.w / 2.0).cos(), n: nb };
    let bd = &pd.bd;
    let hole = |lam: C, d: i64| c_hole(&ph, lam, d, closing, o.drop_dn);
    let part = |lam: C, d: i64| c_part(&ph, lam, d, o.drop_dn);
    let mut mdel = Vec::with_capacity(2 * nb - 1);
    for d in -(nb as i64 - 1)..=(nb as i64 - 1) {
        let (cu, cl) = if !o.swap_closing { (part(bd.lu, d), hole(bd.ll, d)) } else { (hole(bd.lu, d), part(bd.ll, d)) };
        mdel.push(bd.pu.sc(cu).add(bd.pl.sc(cl)));
    }
    let mut tot = M2::ZERO;
    for bo in 0..nb {
        for bi in 0..nb {
            let d = bi as i64 - bo as i64;
            let m = mdel[(d + nb as i64 - 1) as usize];
            tot = tot.sub(pd.phi_out[bo].mul(m).mul(pd.phi_in[bi]));
            for a in 0..3 {
                tot = tot.add(pd.sp_out[bo][a].mul(m).mul(pd.sp_in[bi][a]));
            }
        }
    }
    tot
}

/// Loop plus contact at one `l`, same mathematics and plants as `sigma_total_l_opt(list, z_beat, p, rho, closing, l, &plant.opts())`
/// (`Plant::Outside`'s closing override is the caller's, as in `sigma_l`), from one pass of prefix and suffix products.
pub fn sigma_point_fast(list: &[Sub], z_beat: f64, p: [f64; 3], rho: f64, closing: Closing, l: [f64; 3], plant: Plant) -> M2 {
    let o = plant.opts();
    let pd = point_data(list, p, rho, l, o.mirror_links, !o.no_contact);
    let lp = loop_from(&pd, z_beat, closing, &o);
    if o.no_contact { lp } else { lp.add(pd.contact) }
}

/// `sigma_l` on the fast path (fast integrand, threaded cubature). Same definition.
pub fn sigma_l_fast(list: &[Sub], z_beat: f64, p: [f64; 3], rho: f64, closing: Closing, o: &Opts, tol: f64, plant: Plant) -> SigmaVal {
    if o.e == 0.0 {
        return SigmaVal { comps: [C::ZERO; 4], boxes: 0, capped: 0 };
    }
    let closing = if plant == Plant::Outside { Closing::Outside } else { closing };
    let f = |l: [f64; 3]| {
        let m = sigma_point_fast(list, z_beat, p, rho, closing, l, plant);
        let c = half_tr_l(m);
        [c[0].re, c[0].im, c[1].re, c[1].im, c[2].re, c[2].im, c[3].re, c[3].im]
    };
    let c = integrate_with_balls_par(&f, &sing_centres_l(p), ball_radius_l(list, p, z_beat), tol * (2.0 * PI).powi(3), 20);
    let s = NORM_L * o.e * o.e;
    let v = c.value;
    SigmaVal {
        comps: [C::new(v[0] * s, v[1] * s), C::new(v[2] * s, v[3] * s), C::new(v[4] * s, v[5] * s), C::new(v[6] * s, v[7] * s)],
        boxes: c.boxes,
        capped: c.capped,
    }
}

/// `big_a_piece` on the fast path (the loop at `Z` and at 1 from one point record per `l`).
pub fn big_a_piece_fast(list: &[Sub], mu: f64, rho: f64, o: &Opts, tol: f64, plant: Plant) -> PieceVal {
    if o.e == 0.0 {
        return PieceVal { re: 0.0, im: 0.0, boxes: 0, capped: 0 };
    }
    let zb = (-(n_frames(list) as f64) * mu).exp();
    let po = plant.opts();
    let closing = plant.closing();
    let f = |l: [f64; 3]| {
        let pd = point_data(list, [0.0; 3], rho, l, po.mirror_links, false);
        let d = loop_from(&pd, zb, closing, &po).sub(loop_from(&pd, 1.0, closing, &po));
        let c = d.tr() * C::new(0.5, 0.0);
        [c.re, c.im]
    };
    let c = integrate_with_balls_par(&f, &[[0.0; 3]], 0.45 * mu, tol * (2.0 * PI).powi(3), 20);
    let s = NORM_L * o.e * o.e;
    PieceVal { re: -c.value[0] * s / (zb - 1.0), im: -c.value[1] * s / (zb - 1.0), boxes: c.boxes, capped: c.capped }
}

pub fn big_a_l_fast(list: &[Sub], mu: f64, rho: f64, o: &Opts, tol: f64, plant: Plant) -> (f64, f64) {
    let r = big_a_piece_fast(list, mu, rho, o, tol, plant);
    (r.re, r.im)
}

/// `big_b_piece` on the fast path.
pub fn big_b_piece_fast(list: &[Sub], j: usize, mu: f64, rho: f64, o: &Opts, tol: f64, plant: Plant) -> PieceVal {
    if o.e == 0.0 {
        return PieceVal { re: 0.0, im: 0.0, boxes: 0, capped: 0 };
    }
    let zb = (-(n_frames(list) as f64) * 0.6 * mu).exp();
    let mut p = [0.0; 3];
    p[j] = 0.8 * mu;
    let cl = plant.closing();
    let sp = sigma_l_fast(list, zb, p, rho, cl, o, tol, plant);
    let sm = sigma_l_fast(list, zb, neg3(p), rho, cl, o, tol, plant);
    let (v, _) = vs_of(walk_matrix(list, p));
    let b = C::I * (sp.comps[1 + j] - sm.comps[1 + j]) * C::new(0.5 / v[j], 0.0);
    PieceVal { re: b.re, im: b.im, boxes: sp.boxes + sm.boxes, capped: sp.capped + sm.capped }
}

pub fn big_b_l_fast(list: &[Sub], j: usize, mu: f64, rho: f64, o: &Opts, tol: f64, plant: Plant) -> (f64, f64) {
    let r = big_b_piece_fast(list, j, mu, rho, o, tol, plant);
    (r.re, r.im)
}

/// `node_shift_comps_l` on the fast path.
pub fn node_shift_comps_l_fast(list: &[Sub], mu: f64, rho: f64, o: &Opts, tol: f64) -> ([C; 3], u64, u64) {
    let zb = (-(n_frames(list) as f64) * 0.6 * mu).exp();
    let s = sigma_l_fast(list, zb, [0.0; 3], rho, Closing::Inside, o, tol, Plant::None);
    ([s.comps[1], s.comps[2], s.comps[3]], s.boxes, s.capped)
}

pub fn node_shift_l_fast(list: &[Sub], mu: f64, rho: f64, o: &Opts, tol: f64) -> [f64; 3] {
    let (c, _, _) = node_shift_comps_l_fast(list, mu, rho, o, tol);
    [c[0].re, c[1].re, c[2].re]
}

// ---------------------------------------------------------------------------------------------------------------------
// LORENTZ-3B (campaign 108): one photon field per beat. `LORENTZ3B_STAKE.md` section 1.
// The list is one block; the photon phase per beat is `w_B(l) = 2 asin sqrt(1 - s(l)^2)`, `s = (1/2) tr U(l/2)`; the loop runs over the
// photon's zone `[-2 pi, 2 pi]^3` with measure `d^3l/(4 pi)^3`.
// ---------------------------------------------------------------------------------------------------------------------

/// Switches of the 3B arm: the stake's arm is `ArmB::default()`.
#[derive(Clone, Copy, Debug, Default, PartialEq)]
pub struct ArmB {
    /// PB1: the photon phase `2 omega(l/2)` in `[0, 2 pi]`, not folded.
    pub unfolded: bool,
    /// PB2: the integral over a `2 pi` zone.
    pub single_zone: bool,
    /// PB3: contact dropped.
    pub no_contact: bool,
    /// PB4: closing swapped.
    pub swap_closing: bool,
}

/// The list as one block (every frame label 0).
pub fn whole_list(list: &[Sub]) -> Vec<Sub> {
    list.iter().map(|s| Sub { axis: s.axis, alpha: s.alpha, frame: 0 }).collect()
}

/// The beat-clock photon phase per beat at `l` (folded into `[0, pi]`; `unfolded` gives `2 omega(l/2)`).
pub fn photon_w_beat(list: &[Sub], l: [f64; 3], unfolded: bool) -> f64 {
    let m = walk_matrix(list, [0.5 * l[0], 0.5 * l[1], 0.5 * l[2]]);
    if unfolded {
        return 2.0 * omega_of(m);
    }
    let (_, s) = vs_of(m);
    2.0 * (1.0 - s * s).max(0.0).sqrt().min(1.0).asin()
}

/// Loop plus contact of the 3B arm at one `l`; `whole` must be a one-block list, `z` the fugacity per beat.
pub fn sigma_point_b(whole: &[Sub], z: f64, p: [f64; 3], l: [f64; 3], arm: ArmB) -> M2 {
    let w = photon_w_beat(whole, l, arm.unfolded);
    let pd = point_data_w(whole, p, w, l, false, !arm.no_contact);
    let o = PlantOpts { swap_closing: arm.swap_closing, ..PlantOpts::default() };
    let lp = loop_from(&pd, z, Closing::Inside, &o);
    if arm.no_contact { lp } else { lp.add(pd.contact) }
}

fn wrap_to(x: f64, lo: f64, period: f64) -> f64 {
    lo + (x - lo).rem_euclid(period)
}

/// The box, the ball centres wrapped into it and the ball radius of the 3B integral at external momentum `p`, regulator scale `mu`.
/// Centres: `l = 2 k_n` (photon soft points) and `l = p - k_n + 2 pi m` (electron nodes), `k_n` the list's nodes, all modulo the zone.
/// The box is the zone shifted by a fixed generic offset so that no ball meets a face. Radius `0.45 min(mu, |p|, nearest pair)`.
pub fn armb_geometry(whole: &[Sub], p: [f64; 3], mu: f64, single_zone: bool) -> ([f64; 3], [f64; 3], Vec<[f64; 3]>, f64) {
    let period = if single_zone { 2.0 * PI } else { 4.0 * PI };
    let off = [0.3719, 0.5303, 0.7107];
    let lo = [off[0] - period / 2.0, off[1] - period / 2.0, off[2] - period / 2.0];
    let hi = [lo[0] + period, lo[1] + period, lo[2] + period];
    let nodes = node_list(whole);
    let mut raw: Vec<[f64; 3]> = Vec::new();
    for k in &nodes {
        raw.push([2.0 * k[0], 2.0 * k[1], 2.0 * k[2]]);
        for m in 0..8 {
            let sh = [(m & 1) as f64 * 2.0 * PI, ((m >> 1) & 1) as f64 * 2.0 * PI, ((m >> 2) & 1) as f64 * 2.0 * PI];
            raw.push([p[0] - k[0] + sh[0], p[1] - k[1] + sh[1], p[2] - k[2] + sh[2]]);
        }
    }
    let mut cs: Vec<[f64; 3]> = Vec::new();
    for c in raw {
        let w = [wrap_to(c[0], lo[0], period), wrap_to(c[1], lo[1], period), wrap_to(c[2], lo[2], period)];
        if !cs.iter().any(|d| dist_p(*d, w) < 1e-6) {
            cs.push(w);
        }
    }
    let pn = (p[0] * p[0] + p[1] * p[1] + p[2] * p[2]).sqrt();
    let mut dmin = if pn > 0.0 { pn.min(mu) } else { mu };
    for i in 0..cs.len() {
        for j in 0..i {
            let mut d2 = 0.0;
            for a in 0..3 {
                let mut d = (cs[i][a] - cs[j][a]).abs();
                d = d.min(period - d);
                d2 += d * d;
            }
            dmin = dmin.min(d2.sqrt());
        }
    }
    let rs = 0.45 * dmin;
    for c in &cs {
        for a in 0..3 {
            assert!(c[a] - lo[a] > rs && hi[a] - c[a] > rs, "a ball meets a face of the box");
        }
    }
    (lo, hi, cs, rs)
}

/// `Sigma(z, p)` of the 3B arm (the four half-traces), `whole` a one-block list.
pub fn sigma_b(whole: &[Sub], z: f64, p: [f64; 3], mu: f64, tol: f64, arm: ArmB) -> SigmaVal {
    let (lo, hi, cs, rs) = armb_geometry(whole, p, mu, arm.single_zone);
    let f = |l: [f64; 3]| {
        let c = half_tr_l(sigma_point_b(whole, z, p, l, arm));
        [c[0].re, c[0].im, c[1].re, c[1].im, c[2].re, c[2].im, c[3].re, c[3].im]
    };
    let vol = (hi[0] - lo[0]).powi(3);
    let c = integrate_box_with_balls_par_n(&f, &cs, rs, lo, hi, tol * vol, 20, lorentz3_threads());
    let v = c.value;
    let s = 1.0 / vol;
    SigmaVal {
        comps: [C::new(v[0] * s, v[1] * s), C::new(v[2] * s, v[3] * s), C::new(v[4] * s, v[5] * s), C::new(v[6] * s, v[7] * s)],
        boxes: c.boxes,
        capped: c.capped,
    }
}

/// `(1/2) tr [Sigma(z, 0) - Sigma(1, 0)]` of the 3B arm in one integral (the contact cancels), and `(1/2) tr Sigma(1, 0)`'s loop part.
pub fn sig_diff_b(whole: &[Sub], z: f64, mu: f64, tol: f64, arm: ArmB) -> PieceVal {
    let (lo, hi, cs, rs) = armb_geometry(whole, [0.0; 3], mu, arm.single_zone);
    let o = PlantOpts { swap_closing: arm.swap_closing, ..PlantOpts::default() };
    let f = |l: [f64; 3]| {
        let w = photon_w_beat(whole, l, arm.unfolded);
        let pd = point_data_w(whole, [0.0; 3], w, l, false, false);
        let d = loop_from(&pd, z, Closing::Inside, &o).sub(loop_from(&pd, 1.0, Closing::Inside, &o));
        let c = d.tr() * C::new(0.5, 0.0);
        [c.re, c.im]
    };
    let vol = (hi[0] - lo[0]).powi(3);
    let c = integrate_box_with_balls_par_n(&f, &cs, rs, lo, hi, tol * vol, 20, lorentz3_threads());
    PieceVal { re: c.value[0] / vol, im: c.value[1] / vol, boxes: c.boxes, capped: c.capped }
}

/// `A(mu)` of the 3B arm; `nf` is the number of frames in the beat (`Z = exp(-nf mu)`).
pub fn big_a_b(whole: &[Sub], nf: usize, mu: f64, tol: f64, arm: ArmB) -> PieceVal {
    let z = (-(nf as f64) * mu).exp();
    let d = sig_diff_b(whole, z, mu, tol, arm);
    PieceVal { re: -d.re / (z - 1.0), im: -d.im / (z - 1.0), boxes: d.boxes, capped: d.capped }
}

/// `B_j(mu)` of the 3B arm.
pub fn big_b_b(whole: &[Sub], nf: usize, j: usize, mu: f64, tol: f64, arm: ArmB) -> PieceVal {
    let z = (-(nf as f64) * 0.6 * mu).exp();
    let mut p = [0.0; 3];
    p[j] = 0.8 * mu;
    let sp = sigma_b(whole, z, p, mu, tol, arm);
    let sm = sigma_b(whole, z, neg3(p), mu, tol, arm);
    let (v, _) = vs_of(walk_matrix(whole, p));
    let b = C::I * (sp.comps[1 + j] - sm.comps[1 + j]) * C::new(0.5 / v[j], 0.0);
    PieceVal { re: b.re, im: b.im, boxes: sp.boxes + sm.boxes, capped: sp.capped + sm.capped }
}

// ---------------------------------------------------------------------------------------------------------------------
// LORENTZ-1P: the arm-F integrand averaged over images `l + shift` (`LORENTZ1P_STAKE.md` section 1). With the eight shifts
// `2 pi eps`, `eps in {0,1}^3`, the integral over `[-pi, pi]^3` is the integral over the integrand's period `[-2 pi, 2 pi]^3`.
// ---------------------------------------------------------------------------------------------------------------------

/// The eight image shifts `step * eps`, `eps in {0,1}^3` (`step = 2 pi` is the stake's; another value is plant PP3).
pub fn image_shifts(step: f64) -> Vec<[f64; 3]> {
    (0..8).map(|m| [(m & 1) as f64 * step, ((m >> 1) & 1) as f64 * step, ((m >> 2) & 1) as f64 * step]).collect()
}

/// Mean over `shifts` of the arm-F loop-plus-contact integrand at `l + shift`.
pub fn sigma_point_img(list: &[Sub], z_beat: f64, p: [f64; 3], rho: f64, l: [f64; 3], shifts: &[[f64; 3]]) -> M2 {
    let mut tot = M2::ZERO;
    for sh in shifts {
        tot = tot.add(sigma_point_fast(list, z_beat, p, rho, Closing::Inside, add3(l, *sh), Plant::None));
    }
    tot.sc(C::new(1.0 / shifts.len() as f64, 0.0))
}

/// `Sigma(z, p)` with the image-mean integrand (the four half-traces).
pub fn sigma_img(list: &[Sub], z_beat: f64, p: [f64; 3], rho: f64, o: &Opts, tol: f64, shifts: &[[f64; 3]]) -> SigmaVal {
    let f = |l: [f64; 3]| {
        let c = half_tr_l(sigma_point_img(list, z_beat, p, rho, l, shifts));
        [c[0].re, c[0].im, c[1].re, c[1].im, c[2].re, c[2].im, c[3].re, c[3].im]
    };
    let c = integrate_with_balls_par(&f, &sing_centres_l(p), ball_radius_l(list, p, z_beat), tol * (2.0 * PI).powi(3), 20);
    let s = NORM_L * o.e * o.e;
    let v = c.value;
    SigmaVal {
        comps: [C::new(v[0] * s, v[1] * s), C::new(v[2] * s, v[3] * s), C::new(v[4] * s, v[5] * s), C::new(v[6] * s, v[7] * s)],
        boxes: c.boxes,
        capped: c.capped,
    }
}

/// `(1/2) tr [Sigma(Z,0) - Sigma(1,0)]` with the image-mean integrand, in one integral (the contact cancels).
pub fn sig_diff_img(list: &[Sub], mu: f64, rho: f64, o: &Opts, tol: f64, shifts: &[[f64; 3]]) -> PieceVal {
    let zb = (-(n_frames(list) as f64) * mu).exp();
    let po = PlantOpts::default();
    let f = |l: [f64; 3]| {
        let mut acc = C::ZERO;
        for sh in shifts {
            let pd = point_data(list, [0.0; 3], rho, add3(l, *sh), false, false);
            let d = loop_from(&pd, zb, Closing::Inside, &po).sub(loop_from(&pd, 1.0, Closing::Inside, &po));
            acc = acc + d.tr() * C::new(0.5, 0.0);
        }
        let n = shifts.len() as f64;
        [acc.re / n, acc.im / n]
    };
    let c = integrate_with_balls_par(&f, &[[0.0; 3]], 0.45 * mu, tol * (2.0 * PI).powi(3), 20);
    let s = NORM_L * o.e * o.e;
    PieceVal { re: c.value[0] * s, im: c.value[1] * s, boxes: c.boxes, capped: c.capped }
}

/// `A(mu)` with the image-mean integrand.
pub fn big_a_img(list: &[Sub], mu: f64, rho: f64, o: &Opts, tol: f64, shifts: &[[f64; 3]]) -> PieceVal {
    let zb = (-(n_frames(list) as f64) * mu).exp();
    let d = sig_diff_img(list, mu, rho, o, tol, shifts);
    PieceVal { re: -d.re / (zb - 1.0), im: -d.im / (zb - 1.0), boxes: d.boxes, capped: d.capped }
}

/// `B_j(mu)` with the image-mean integrand.
pub fn big_b_img(list: &[Sub], j: usize, mu: f64, rho: f64, o: &Opts, tol: f64, shifts: &[[f64; 3]]) -> PieceVal {
    let zb = (-(n_frames(list) as f64) * 0.6 * mu).exp();
    let mut p = [0.0; 3];
    p[j] = 0.8 * mu;
    let sp = sigma_img(list, zb, p, rho, o, tol, shifts);
    let sm = sigma_img(list, zb, neg3(p), rho, o, tol, shifts);
    let (v, _) = vs_of(walk_matrix(list, p));
    let b = C::I * (sp.comps[1 + j] - sm.comps[1 + j]) * C::new(0.5 / v[j], 0.0);
    PieceVal { re: b.re, im: b.im, boxes: sp.boxes + sm.boxes, capped: sp.capped + sm.capped }
}

/// PG6: the arm-F integrand's four half-traces by direct cubature over the shifted period `[-pi, 3 pi]^3`, weight `1/(4 pi)^3`,
/// balls of radius `rs` on `{0, 2 pi}^3`. `contact` false is not used by the stake.
pub fn sigma_direct_period(list: &[Sub], z: f64, p: [f64; 3], rho: f64, tol: f64, rs: f64) -> SigmaVal {
    let f = |l: [f64; 3]| {
        let c = half_tr_l(sigma_point_fast(list, z, p, rho, Closing::Inside, l, Plant::None));
        [c[0].re, c[0].im, c[1].re, c[1].im, c[2].re, c[2].im, c[3].re, c[3].im]
    };
    let cs = image_shifts(2.0 * PI);
    let vol = (4.0 * PI).powi(3);
    let c = integrate_box_with_balls_par_n(&f, &cs, rs, [-PI; 3], [3.0 * PI; 3], tol * vol, 20, lorentz3_threads());
    let v = c.value;
    let s = 1.0 / vol;
    SigmaVal {
        comps: [C::new(v[0] * s, v[1] * s), C::new(v[2] * s, v[3] * s), C::new(v[4] * s, v[5] * s), C::new(v[6] * s, v[7] * s)],
        boxes: c.boxes,
        capped: c.capped,
    }
}

/// PG6's image side at the same point, with the same ball radius; `no_contact` is plant PP2.
pub fn sigma_img_point(list: &[Sub], z: f64, p: [f64; 3], rho: f64, tol: f64, rs: f64, no_contact: bool) -> SigmaVal {
    let shifts = image_shifts(2.0 * PI);
    let plant = if no_contact { Plant::NoContact } else { Plant::None };
    let f = |l: [f64; 3]| {
        let mut tot = M2::ZERO;
        for sh in &shifts {
            tot = tot.add(sigma_point_fast(list, z, p, rho, Closing::Inside, add3(l, *sh), plant));
        }
        let c = half_tr_l(tot.sc(C::new(0.125, 0.0)));
        [c[0].re, c[0].im, c[1].re, c[1].im, c[2].re, c[2].im, c[3].re, c[3].im]
    };
    let c = integrate_with_balls_par(&f, &[[0.0; 3]], rs, tol * (2.0 * PI).powi(3), 20);
    let v = c.value;
    let s = NORM_L;
    SigmaVal {
        comps: [C::new(v[0] * s, v[1] * s), C::new(v[2] * s, v[3] * s), C::new(v[4] * s, v[5] * s), C::new(v[6] * s, v[7] * s)],
        boxes: c.boxes,
        capped: c.capped,
    }
}

// ---------------------------------------------------------------------------------------------------------------------------------
// The log-spherical near zone. The loop integrand has features at every scale between the regulator and the zone around `l = 0`. In
// Cartesian boxes the cost grows as the regulator falls; in `(ln r, theta, phi)` the features sit at fixed places and the cost grows
// with `ln(1/mu)` only. The far part is the same Cartesian cubature on a mu-independent integrand.
// ---------------------------------------------------------------------------------------------------------------------------------

/// `int_{[-pi,pi]^3} f d^3l` as eight cubes of half-width `pi/2` centred on the eight points of `{0, pi}^3`, which tile the zone. The
/// loop integrand has a feature of the regulator's width at each of those points (the soft photon at `0`, and the points where the
/// electron's and the photon's phases sum to `2 pi`). Each cube is six pyramids, one per face: `l = c + s (u, v, +-1)` on the face's
/// axis with `s = e^t` in `[rmin, pi/2]` and `u, v` in `[-1, 1]`, Jacobian `s^3`. The part with `s < rmin` is dropped. Each pyramid is
/// cut into four `(u, v)` quadrants and slabs of `t` of width at most one, so every box is near a unit cube; `l` is wrapped into
/// `[-pi, pi)^3` before `f` is called, so an integrand that is not periodic is integrated on the centred cut, its jump lying on box
/// faces. Every box gets an equal share of `tol`. `_axis` and `_r0` are kept for the call sites.
pub fn integrate_logsph_par_n<const N: usize>(f: &(dyn Fn([f64; 3]) -> [f64; N] + Sync), _axis: usize, _r0: f64, rmin: f64, tol: f64, max_depth: u32, threads: usize) -> Cub<N> {
    let mut out = Cub { value: [0.0; N], boxes: 0, capped: 0 };
    let (t0, t1) = (rmin.ln(), (PI / 2.0).ln());
    let nslab = (t1 - t0).ceil() as usize;
    let dt = (t1 - t0) / nslab as f64;
    let share = tol / (8 * 6 * 4 * nslab) as f64;
    let wrap = |x: f64| x - 2.0 * PI * ((x + PI) / (2.0 * PI)).floor();
    for ci in 0..8 {
        let c = [if ci & 1 == 1 { PI } else { 0.0 }, if ci & 2 == 2 { PI } else { 0.0 }, if ci & 4 == 4 { PI } else { 0.0 }];
        for axis in 0..3 {
            let (a1, a2) = ((axis + 1) % 3, (axis + 2) % 3);
            for sign in [-1.0, 1.0] {
                let near = |u: [f64; 3]| -> [f64; N] {
                    let s = u[0].exp();
                    let mut l = c;
                    l[axis] += sign * s;
                    l[a1] += s * u[1];
                    l[a2] += s * u[2];
                    let mut v = f([wrap(l[0]), wrap(l[1]), wrap(l[2])]);
                    let jac = s * s * s;
                    for n in 0..N {
                        v[n] *= jac;
                    }
                    v
                };
                for q in 0..4 {
                    let (u0, v0) = (if q & 1 == 1 { 0.0 } else { -1.0 }, if q & 2 == 2 { 0.0 } else { -1.0 });
                    for k in 0..nslab {
                        let ta = t0 + dt * k as f64;
                        let r = cubature_box_par(&near, [ta, u0, v0], [ta + dt, u0 + 1.0, v0 + 1.0], share, max_depth, threads);
                        for n in 0..N {
                            out.value[n] += r.value[n];
                        }
                        out.boxes += r.boxes;
                        out.capped += r.capped;
                    }
                }
            }
        }
    }
    out
}

/// The near zone's radius and inner cut of the log-spherical path: `LORENTZ_LS_R0` (default 0.3) and `LORENTZ_LS_RMIN` times `mu`
/// (default `1e-7`).
pub fn logsph_params(mu: f64) -> (f64, f64) {
    let g = |k: &str, d: f64| std::env::var(k).ok().and_then(|v| v.parse::<f64>().ok()).unwrap_or(d);
    (g("LORENTZ_LS_R0", 0.3), g("LORENTZ_LS_RMIN", 1e-8) * mu)
}

/// [`sigma_img`] by the log-spherical path; the polar axis is the axis of `p` (axis 2 where `p = 0`), so `l = p` is at a pole.
pub fn sigma_img_ls(list: &[Sub], z_beat: f64, p: [f64; 3], rho: f64, o: &Opts, tol: f64, shifts: &[[f64; 3]], mu: f64) -> SigmaVal {
    let f = |l: [f64; 3]| {
        let c = half_tr_l(sigma_point_img(list, z_beat, p, rho, l, shifts));
        [c[0].re, c[0].im, c[1].re, c[1].im, c[2].re, c[2].im, c[3].re, c[3].im]
    };
    let axis = (0..3).find(|&a| p[a] != 0.0).unwrap_or(2);
    let (r0, rmin) = logsph_params(mu);
    let c = integrate_logsph_par_n(&f, axis, r0, rmin, tol * (2.0 * PI).powi(3), 24, lorentz3_threads());
    let s = NORM_L * o.e * o.e;
    let v = c.value;
    SigmaVal {
        comps: [C::new(v[0] * s, v[1] * s), C::new(v[2] * s, v[3] * s), C::new(v[4] * s, v[5] * s), C::new(v[6] * s, v[7] * s)],
        boxes: c.boxes,
        capped: c.capped,
    }
}

/// [`sig_diff_img`] by the log-spherical path.
pub fn sig_diff_img_ls(list: &[Sub], mu: f64, rho: f64, o: &Opts, tol: f64, shifts: &[[f64; 3]]) -> PieceVal {
    let zb = (-(n_frames(list) as f64) * mu).exp();
    let po = PlantOpts::default();
    let f = |l: [f64; 3]| {
        let mut acc = C::ZERO;
        for sh in shifts {
            let pd = point_data(list, [0.0; 3], rho, add3(l, *sh), false, false);
            let d = loop_from(&pd, zb, Closing::Inside, &po).sub(loop_from(&pd, 1.0, Closing::Inside, &po));
            acc = acc + d.tr() * C::new(0.5, 0.0);
        }
        let n = shifts.len() as f64;
        [acc.re / n, acc.im / n]
    };
    let (r0, rmin) = logsph_params(mu);
    let c = integrate_logsph_par_n(&f, 2, r0, rmin, tol * (2.0 * PI).powi(3), 24, lorentz3_threads());
    let s = NORM_L * o.e * o.e;
    PieceVal { re: c.value[0] * s, im: c.value[1] * s, boxes: c.boxes, capped: c.capped }
}

/// [`big_a_img`] by the log-spherical path.
pub fn big_a_img_ls(list: &[Sub], mu: f64, rho: f64, o: &Opts, tol: f64, shifts: &[[f64; 3]]) -> PieceVal {
    let zb = (-(n_frames(list) as f64) * mu).exp();
    let d = sig_diff_img_ls(list, mu, rho, o, tol, shifts);
    PieceVal { re: -d.re / (zb - 1.0), im: -d.im / (zb - 1.0), boxes: d.boxes, capped: d.capped }
}

/// [`big_b_img`] by the log-spherical path.
pub fn big_b_img_ls(list: &[Sub], j: usize, mu: f64, rho: f64, o: &Opts, tol: f64, shifts: &[[f64; 3]]) -> PieceVal {
    let zb = (-(n_frames(list) as f64) * 0.6 * mu).exp();
    let mut p = [0.0; 3];
    p[j] = 0.8 * mu;
    let sp = sigma_img_ls(list, zb, p, rho, o, tol, shifts, mu);
    let sm = sigma_img_ls(list, zb, neg3(p), rho, o, tol, shifts, mu);
    let (v, _) = vs_of(walk_matrix(list, p));
    let b = C::I * (sp.comps[1 + j] - sm.comps[1 + j]) * C::new(0.5 / v[j], 0.0);
    PieceVal { re: b.re, im: b.im, boxes: sp.boxes + sm.boxes, capped: sp.capped + sm.capped }
}

/// Diagnostic: `|(1/2) tr [loop(z) - loop(1)]|` of the image-mean integrand at one `l` (the integrand of `A` before its integral).
pub fn sig_diff_point_abs(list: &[Sub], mu: f64, rho: f64, l: [f64; 3], shifts: &[[f64; 3]]) -> f64 {
    let zb = (-(n_frames(list) as f64) * mu).exp();
    let po = PlantOpts::default();
    let mut acc = C::ZERO;
    for sh in shifts {
        let pd = point_data(list, [0.0; 3], rho, add3(l, *sh), false, false);
        let d = loop_from(&pd, zb, Closing::Inside, &po).sub(loop_from(&pd, 1.0, Closing::Inside, &po));
        acc = acc + d.tr() * C::new(0.5, 0.0);
    }
    (acc.re * acc.re + acc.im * acc.im).sqrt() / shifts.len() as f64
}

/// The image-mean `(1/2) tr [loop(z) - loop(1)]` at one `l` as `(re, im)`: exactly the body of [`sig_diff_img_ls`]'s closure
/// (the integrand of `A` before its integral), public for the L1 kernel's referee gate LG2 (`kernel/SPEC_L1.md` section 9).
pub fn sig_diff_point(list: &[Sub], mu: f64, rho: f64, l: [f64; 3], shifts: &[[f64; 3]]) -> (f64, f64) {
    let zb = (-(n_frames(list) as f64) * mu).exp();
    let po = PlantOpts::default();
    let mut acc = C::ZERO;
    for sh in shifts {
        let pd = point_data(list, [0.0; 3], rho, add3(l, *sh), false, false);
        let d = loop_from(&pd, zb, Closing::Inside, &po).sub(loop_from(&pd, 1.0, Closing::Inside, &po));
        acc = acc + d.tr() * C::new(0.5, 0.0);
    }
    let n = shifts.len() as f64;
    (acc.re / n, acc.im / n)
}

// =====================================================================================================================
// WORLDS-CENSUS-1 (stake `conformance/unify/WORLDS_CENSUS1_STAKE.md`): the cuts of the frame, the offsets of the beat, the two kinds.
//
// A frame sits on the weight line `[0, 3]` in five steps `[0,.5] [.5,1] [1,2] [2,2.5] [2.5,3]`; the seven interior points of the quarter grid
// `.25 .75 1.25 1.5 1.75 2.25 2.75` are the bits `b0..b6` of a CUT; every step is split at the points of the cut inside it, the same cut in
// each of the three frames. `m = 5 + |S|` sub-steps per frame. An OFFSET `o` rotates the matrix-order list left by `o` places. Kind C: the
// frame clock moves with the partition (slots at `0, m, 2m` of the rotated list). Kind R: only the read place moves (slots at `j, j+m, j+2m`
// with `j = (m - o) mod m`; the first and last runs of the list are two parts of one frame, which the labels say: both carry one label).
// =====================================================================================================================

/// The seven interior points of the quarter grid, in the order of the bits `b0..b6`.
pub const CUT_POINTS: [f64; 7] = [0.25, 0.75, 1.25, 1.5, 1.75, 2.25, 2.75];
/// The five steps of a frame on the weight line.
const FRAME_STEPS: [(f64, f64); 5] = [(0.0, 0.5), (0.5, 1.0), (1.0, 2.0), (2.0, 2.5), (2.5, 3.0)];
/// The three frames of beat P in matrix order (0-indexed axes, as `beat_list`).
pub const BEAT_ORDERS: [[usize; 3]; 3] = [[2, 0, 1], [1, 2, 0], [0, 1, 2]];

/// A cut of the frame: a 7-bit mask over [`CUT_POINTS`] (bit `i` is the point `CUT_POINTS[i]`).
#[derive(Clone, Copy, PartialEq, Eq, Hash, PartialOrd, Ord, Debug)]
pub struct Cut(pub u8);

impl Cut {
    /// Points in the cut.
    pub fn size(self) -> usize {
        (self.0 & 0x7f).count_ones() as usize
    }
    /// Sub-steps per frame, `5 + |S|`.
    pub fn m(self) -> usize {
        5 + self.size()
    }
    pub fn points(self) -> Vec<f64> {
        (0..7).filter(|i| self.0 >> i & 1 == 1).map(|i| CUT_POINTS[i]).collect()
    }
    /// The frame's sub-steps in matrix order as `(step index 0..5, width)`: every step split at the points of the cut inside it.
    pub fn pieces(self) -> Vec<(usize, f64)> {
        let pts = self.points();
        let mut v = Vec::new();
        for (i, &(a, b)) in FRAME_STEPS.iter().enumerate() {
            let mut edges = vec![a];
            edges.extend(pts.iter().cloned().filter(|&p| p > a && p < b));
            edges.push(b);
            for w in edges.windows(2) {
                v.push((i, w[1] - w[0]));
            }
        }
        v
    }
    /// The position `x` on the weight line of each offset class `o = 0 .. m-1`: the sum of the widths of the first `o` pieces.
    pub fn positions(self) -> Vec<f64> {
        let mut x = 0.0;
        let mut v = Vec::new();
        for (_, w) in self.pieces() {
            v.push(x);
            x += w;
        }
        v
    }
    /// The mirror cut under `x -> 3 - x` (bit `i` goes to bit `6 - i`).
    pub fn reflected(self) -> Cut {
        let mut r = 0u8;
        for i in 0..7 {
            if self.0 >> i & 1 == 1 {
                r |= 1 << (6 - i);
            }
        }
        Cut(r)
    }
    pub fn is_palindromic(self) -> bool {
        self.reflected() == self
    }
    /// The class at the reflected position `(3 - x) mod 3` of a palindromic cut (the reflection `Rv`); `None` for a cut that is not palindromic.
    pub fn reflect_class(self, o: usize) -> Option<usize> {
        if !self.is_palindromic() {
            return None;
        }
        let x = self.positions();
        let target = (3.0 - x[o]).rem_euclid(3.0);
        x.iter().position(|&y| (y - target).abs() < 1e-12 || (y - target - 3.0).abs() < 1e-12)
    }
    /// Offset classes that `Rv` fixes (`reflect_class(o) == o`).
    pub fn fixed_classes(self) -> Vec<usize> {
        (0..self.m()).filter(|&o| self.reflect_class(o) == Some(o)).collect()
    }
    /// The cut with the point `bit` added (`None` if already in the cut).
    pub fn refined(self, bit: usize) -> Option<Cut> {
        if self.0 >> bit & 1 == 1 { None } else { Some(Cut(self.0 | 1 << bit)) }
    }
}

/// All cuts with at most `n_max` sub-steps per frame (`n_max = 5 .. 12`), by `(m, mask)`.
pub fn enumerate_cuts(n_max: usize) -> Vec<Cut> {
    let mut v: Vec<Cut> = (0u8..128).map(Cut).filter(|c| c.m() <= n_max).collect();
    v.sort_by_key(|c| (c.m(), c.0));
    v
}

/// The offset classes of a cut: `0 .. m-1` (`o` and `o + m` are one list with the axes relabelled, the shift lemma).
pub fn offset_classes(cut: Cut) -> Vec<usize> {
    (0..cut.m()).collect()
}

#[derive(Clone, Copy, PartialEq, Eq, Hash, Debug, PartialOrd, Ord)]
pub enum Kind {
    C,
    R,
}

impl Kind {
    pub fn letter(self) -> char {
        match self {
            Kind::C => 'C',
            Kind::R => 'R',
        }
    }
}

/// A world: (kind, cut, offset class). Named `<kind>c<mask hex, two digits>o<offset>`; P is `Cc00o0` (`Rc00o0` is the same list).
#[derive(Clone, Copy, PartialEq, Eq, Hash, Debug, PartialOrd, Ord)]
pub struct World {
    pub kind: Kind,
    pub cut: Cut,
    pub o: usize,
}

impl World {
    pub fn name(&self) -> String {
        format!("{}c{:02x}o{}", self.kind.letter(), self.cut.0, self.o)
    }
    pub fn parse(s: &str) -> Option<World> {
        let b = s.as_bytes();
        if b.len() < 6 || b[1] != b'c' {
            return None;
        }
        let kind = match b[0] {
            b'C' => Kind::C,
            b'R' => Kind::R,
            _ => return None,
        };
        let mask = u8::from_str_radix(s.get(2..4)?, 16).ok()?;
        if mask > 0x7f || s.get(4..5)? != "o" {
            return None;
        }
        let o: usize = s.get(5..)?.parse().ok()?;
        let cut = Cut(mask);
        if o >= 3 * cut.m() {
            return None;
        }
        Some(World { kind, cut, o })
    }
    pub fn list(&self) -> CutList {
        beat_cut_list(self.cut, self.o, self.kind)
    }
    pub fn m(&self) -> usize {
        self.cut.m()
    }
    /// Position `x` of the offset class on the weight line.
    pub fn x(&self) -> f64 {
        self.cut.positions()[self.o % self.cut.m()]
    }
}

/// Every world of kind `kind` with at most `n_max` sub-steps per frame. Kind C: every offset class of every cut. Kind R: only the NEW ones
/// (`o != 0`; at `o = 0` the two kinds are the same list).
pub fn enumerate_worlds(n_max: usize, kind: Kind) -> Vec<World> {
    let mut v = Vec::new();
    for cut in enumerate_cuts(n_max) {
        for o in 0..cut.m() {
            if kind == Kind::R && o == 0 {
                continue;
            }
            v.push(World { kind, cut, o });
        }
    }
    v
}

/// The one-point refinements `(c, c + x, bit)` among cuts with `m(c) <= n_max - 1` (294 for `n_max = 9`).
pub fn refinement_edges(n_max: usize) -> Vec<(Cut, Cut, usize)> {
    let mut v = Vec::new();
    for c in enumerate_cuts(n_max - 1) {
        for bit in 0..7 {
            if let Some(r) = c.refined(bit) {
                v.push((c, r, bit));
            }
        }
    }
    v
}

/// A list with its clock slots (positions mod `3m`; a slot at `s` lies between entries `s - 1` and `s`) and `m`.
#[derive(Clone, Debug)]
pub struct CutList {
    pub list: Vec<Sub>,
    pub slots: Vec<usize>,
    /// sub-steps per frame (frame 0's length)
    pub m: usize,
}

/// Faults (the plants of the stake's table that act in the constructor), all false is the production constructor.
#[derive(Clone, Copy, Default, Debug)]
pub struct CutPlants {
    /// plant 1: the constructor ignores the mask and returns P's frame
    pub cut_noop: bool,
    /// plant 2: a split gets `.4` for one of its two halves
    pub cut_weight: bool,
    /// plant 3: the rotation is skipped
    pub offset_noop: bool,
    /// plant 4: kind C rotated, the slots placed by the kind R rule
    pub c_with_r_slots: bool,
    /// plant 5: rotation by `o + 1`
    pub offset_plus1: bool,
    /// plant 10: the cut in frame 0 only
    pub noncov_cut: bool,
    /// plant 14: a fourth slot at `3m`
    pub slots_four: bool,
    /// plant 22: kind R with the slots at `0, m, 2m`
    pub r_slots_follow: bool,
    /// plant 23: kind R puts a slot at the matrix end (the wrapped frame is split into two frames)
    pub r_end_slot: bool,
}

fn frame_pieces(cut: Cut, order: [usize; 3], label: usize, weight_plant: bool, out: &mut Vec<Sub>) {
    let axes = [order[0], order[1], order[2], order[1], order[0]];
    let mut split_seen = false;
    let pieces = cut.pieces();
    let mut prev_step = usize::MAX;
    for (idx, &(step, w)) in pieces.iter().enumerate() {
        let mut alpha = w;
        // the plant: the SECOND piece of the first split step gets .4
        if weight_plant && !split_seen && prev_step == step {
            alpha = 0.4;
            split_seen = true;
        }
        let _ = idx;
        prev_step = step;
        out.push(Sub { axis: axes[step], alpha, frame: label });
    }
}

/// The list of a world with its slots (the stake's `beat_cut_list(cut, o, kind)`), `o = 0 .. 3m-1`.
pub fn beat_cut_list(cut: Cut, o: usize, kind: Kind) -> CutList {
    beat_cut_list_plant(cut, o, kind, &CutPlants::default())
}

/// [`beat_cut_list`] with the constructor plants of the stake.
pub fn beat_cut_list_plant(cut: Cut, o: usize, kind: Kind, pl: &CutPlants) -> CutList {
    let cut_eff = if pl.cut_noop { Cut(0) } else { cut };
    let mut base: Vec<Sub> = Vec::new();
    for (b, order) in BEAT_ORDERS.iter().enumerate() {
        let c = if pl.noncov_cut && b > 0 { Cut(0) } else { cut_eff };
        frame_pieces(c, *order, b, pl.cut_weight, &mut base);
    }
    let n = base.len();
    let m = cut_eff.m();
    let rot = if pl.offset_noop { 0 } else if pl.offset_plus1 { (o + 1) % n } else { o % n };
    let mut list: Vec<Sub> = base[rot..].iter().chain(base[..rot].iter()).cloned().collect();
    if pl.noncov_cut {
        // different cuts in different frames: slots at the frame starts of the unrotated list (offsets are not defined for these lists)
        let m0 = cut_eff.m();
        return CutList { list: base.clone(), slots: vec![0, m0, m0 + 5], m: m0 };
    }
    let r_rule = |o: usize| -> Vec<usize> {
        let j = (m - o % m) % m;
        vec![j, j + m, j + 2 * m]
    };
    let slots = match kind {
        Kind::C => {
            // the frame is begun at another place: the labels are re-cut into three runs of `m`
            for (i, s) in list.iter_mut().enumerate() {
                s.frame = i / m;
            }
            if pl.c_with_r_slots {
                r_rule(o)
            } else if pl.slots_four {
                vec![0, m, 2 * m, 3 * m]
            } else {
                vec![0, m, 2 * m]
            }
        }
        Kind::R => {
            // the labels travel with the entries (the first and last runs carry one label when `j != 0`)
            let j = (m - o % m) % m;
            if pl.r_slots_follow {
                vec![0, m, 2 * m]
            } else if pl.r_end_slot {
                if j > 0 {
                    for s in list.iter_mut().take(j) {
                        s.frame = 3; // the wrapped frame split in two: a slot at the matrix end
                    }
                    vec![0, j, j + m, j + 2 * m]
                } else {
                    vec![0, m, 2 * m]
                }
            } else if pl.slots_four {
                let mut v = r_rule(o);
                v.push(3 * m);
                v
            } else {
                r_rule(o)
            }
        }
    };
    CutList { list, slots, m }
}

/// A list with a different cut in each frame (the shift lemma's test): frame `b` cut by `cuts[b]`, slots at the frame starts, kind C labels.
pub fn beat_frames_list(cuts: [Cut; 3]) -> CutList {
    let mut list = Vec::new();
    let mut slots = Vec::new();
    for (b, order) in BEAT_ORDERS.iter().enumerate() {
        slots.push(list.len());
        frame_pieces(cuts[b], *order, b, false, &mut list);
    }
    CutList { list, slots, m: cuts[0].m() }
}

/// The census's `shift_invariant(list, slots)`: the sub-step sequence and the slot positions equal themselves under (relabel the axes
/// `a -> a + 1`, move the first frame, `f0` entries, to the end), `f0` the distance from the first slot to the next. Three slots are required.
pub fn shift_invariant(list: &[Sub], slots: &[usize]) -> bool {
    let n = list.len();
    let mut s: Vec<usize> = slots.iter().map(|&x| x % n.max(1)).collect();
    s.sort();
    s.dedup();
    if n == 0 || s.len() != 3 {
        return false;
    }
    let f0 = s[1] - s[0];
    if f0 == 0 || 3 * f0 != n {
        return false;
    }
    for i in 0..n {
        let a = &list[i];
        let b = &list[(i + f0) % n];
        if (b.axis + 1) % 3 != a.axis || a.alpha != b.alpha {
            return false;
        }
    }
    s.iter().all(|&x| s.contains(&((x + n - f0) % n)))
}

/// `word_bits`: `(frames + 2, sub-steps per frame)` of a list, the stake's two definitional counts (W3a, W3b). `frames` is the list's frame count
/// `N`; the plant `w3a_from_m` computes it from the sub-steps per frame instead (`frames = m - 2`, which is right only when `m = 5`).
pub fn word_bits(list: &[Sub], w3a_from_m: bool) -> (usize, usize) {
    let f = frame_count(list);
    let m = list.len() / f;
    let frames = if w3a_from_m { m - 2 } else { f };
    (frames + 2, m)
}

/// The unit quaternion `(s, v)` of the list matrix at `k`: `exp(-i alpha k_a sigma_a)` is `cos + sin e_a`, and the product runs in matrix order.
pub fn walk_quat(list: &[Sub], k: [f64; 3]) -> [f64; 4] {
    let mut q = [1.0, 0.0, 0.0, 0.0];
    for s in list {
        let th = s.alpha * k[s.axis];
        let (sn, cs) = th.sin_cos();
        let mut r = [cs, 0.0, 0.0, 0.0];
        r[1 + s.axis] = sn;
        q = qmul(q, r);
    }
    q
}

fn qmul(a: [f64; 4], b: [f64; 4]) -> [f64; 4] {
    [
        a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3],
        a[0] * b[1] + a[1] * b[0] + a[2] * b[3] - a[3] * b[2],
        a[0] * b[2] - a[1] * b[3] + a[2] * b[0] + a[3] * b[1],
        a[0] * b[3] + a[1] * b[2] - a[2] * b[1] + a[3] * b[0],
    ]
}

/// The quasi-energy `omega = atan2(|v|, s)` of the list at `k`.
pub fn omega_quat(list: &[Sub], k: [f64; 3]) -> f64 {
    let q = walk_quat(list, k);
    (q[1] * q[1] + q[2] * q[2] + q[3] * q[3]).sqrt().atan2(q[0])
}

/// The speed in cells per frame on each axis, `v_a = (d omega / d k_a) / N`, by the central difference of step `h` (W5, G-SPEED-ALL).
pub fn speed_vec(list: &[Sub], k: [f64; 3], h: f64, per_frame: bool) -> [f64; 3] {
    let div = if per_frame { frame_count(list) as f64 } else { 1.0 };
    let mut v = [0.0; 3];
    for a in 0..3 {
        let (mut kp, mut km) = (k, k);
        kp[a] += h;
        km[a] -= h;
        v[a] = (omega_quat(list, kp) - omega_quat(list, km)) / (2.0 * h) / div;
    }
    v
}

/// `max_a |v_a|` at `k` (`speed_per_beat` plant: no division by `N`).
pub fn speed_max(list: &[Sub], k: [f64; 3], per_beat_plant: bool) -> f64 {
    speed_vec(list, k, 1e-5, !per_beat_plant).iter().fold(0.0f64, |a, x| a.max(x.abs()))
}

/// The reflection `Rv` on worlds of a palindromic cut: the same cut, the class at the mirrored position, the same kind. `None` if the cut is not palindromic.
pub fn reflect_world(w: World) -> Option<World> {
    w.cut.reflect_class(w.o).map(|o| World { o, ..w })
}

#[cfg(test)]
mod worlds_census_tests {
    use super::*;

    #[test]
    fn counts_match_the_stake() {
        let cuts: Vec<usize> = (5..=12).map(|n| enumerate_cuts(n).len()).collect();
        assert_eq!(cuts, vec![1, 8, 29, 64, 99, 120, 127, 128]);
        let c: Vec<usize> = (5..=12).map(|n| enumerate_worlds(n, Kind::C).len()).collect();
        assert_eq!(c, vec![5, 47, 194, 474, 789, 999, 1076, 1088]);
        let r: Vec<usize> = (5..=12).map(|n| enumerate_worlds(n, Kind::R).len()).collect();
        assert_eq!(r, vec![4, 39, 165, 410, 690, 879, 949, 960]);
        assert_eq!(refinement_edges(9).len(), 294);
        let pairs: usize = refinement_edges(9).iter().map(|(c, _, _)| c.m()).sum();
        assert_eq!(pairs, 2142);
        let pal = |n: usize| enumerate_cuts(n).into_iter().filter(|c| c.is_palindromic()).count();
        assert_eq!((pal(12), pal(9), pal(8)), (16, 11, 8));
    }

    #[test]
    fn the_four_banked_cuts_are_the_old_constructors() {
        let eq = |a: &[Sub], b: &[Sub]| {
            assert_eq!(a.len(), b.len());
            for (x, y) in a.iter().zip(b) {
                assert_eq!((x.axis, x.alpha.to_bits(), x.frame), (y.axis, y.alpha.to_bits(), y.frame));
            }
        };
        eq(&beat_cut_list(Cut(0x00), 0, Kind::C).list, &beat_list());
        eq(&beat_cut_list(Cut(0x08), 0, Kind::C).list, &beat_split_list(6));
        eq(&beat_cut_list(Cut(0x14), 0, Kind::C).list, &beat_split_list(7));
        eq(&beat_cut_list(Cut(0x55), 0, Kind::C).list, &beat_split_list(9));
        eq(&beat_cut_list(Cut(0x00), 0, Kind::R).list, &beat_list());
        assert_eq!(beat_cut_list(Cut(0x55), 0, Kind::C).slots, vec![0, 9, 18]);
    }

    #[test]
    fn slots_and_labels_agree() {
        for cut in enumerate_cuts(9) {
            let m = cut.m();
            for o in 0..m {
                let c = beat_cut_list(cut, o, Kind::C);
                assert_eq!(c.slots, vec![0, m, 2 * m]);
                assert_eq!(slots_from_labels(&c.list), c.slots);
                assert!(!is_wrapped(&c.list));
                let r = beat_cut_list(cut, o, Kind::R);
                let j = (m - o) % m;
                assert_eq!(r.slots, vec![j, j + m, j + 2 * m]);
                assert_eq!(slots_from_labels(&r.list), r.slots);
                assert_eq!(is_wrapped(&r.list), j != 0);
                assert_eq!(frame_count(&r.list), 3);
                assert_eq!(frame_count(&c.list), 3);
                if o == 0 {
                    for (x, y) in c.list.iter().zip(r.list.iter()) {
                        assert_eq!((x.axis, x.alpha, x.frame), (y.axis, y.alpha, y.frame));
                    }
                }
            }
        }
    }

    #[test]
    fn walk_is_the_conjugate_of_p_at_every_offset_and_kind() {
        let p = beat_list();
        for cut in [Cut(0x00), Cut(0x08), Cut(0x14), Cut(0x55), Cut(0x7f), Cut(0x21)] {
            let base = beat_cut_list(cut, 0, Kind::C).list;
            let mut rng = 12345u64;
            let mut next = || {
                rng = rng.wrapping_mul(6364136223846793005).wrapping_add(1442695040888963407);
                ((rng >> 11) as f64 / (1u64 << 53) as f64) * 6.0 - 3.0
            };
            for _ in 0..20 {
                let k = [next(), next(), next()];
                assert!(maxnorm(walk_matrix(&base, k).sub(walk_matrix(&p, k))) < 1e-14);
                for o in 0..cut.m() {
                    for kind in [Kind::C, Kind::R] {
                        let l = beat_cut_list(cut, o, kind).list;
                        let v = walk_matrix(&base[..o], k);
                        let conj = v.adj().mul(walk_matrix(&base, k)).mul(v);
                        assert!(maxnorm(walk_matrix(&l, k).sub(conj)) < 1e-14);
                    }
                }
            }
        }
    }

    #[test]
    fn world_names_round_trip() {
        for kind in [Kind::C, Kind::R] {
            for w in enumerate_worlds(12, kind) {
                assert_eq!(World::parse(&w.name()), Some(w));
            }
        }
        assert_eq!(World::parse("Cc00o0").unwrap().cut, Cut(0));
        assert_eq!(World::parse("P"), None);
        assert_eq!(World::parse("d6"), None);
    }

    #[test]
    fn positions_and_reflection() {
        assert_eq!(Cut(0).positions(), vec![0.0, 0.5, 1.0, 2.0, 2.5]);
        assert_eq!(Cut(0).reflect_class(0), Some(0));
        assert_eq!(Cut(0).reflect_class(1), Some(4));
        assert_eq!(Cut(0).reflect_class(2), Some(3));
        assert_eq!(Cut(0).fixed_classes(), vec![0]);
        // d6 has the point 1.5: also a fixed class at x = 1.5
        let d6 = Cut(0x08);
        let fx = d6.fixed_classes();
        assert_eq!(fx.len(), 2);
        assert!((d6.positions()[fx[1]] - 1.5).abs() < 1e-15);
        assert_eq!(Cut(0x01).reflect_class(0), None);
    }

    #[test]
    fn shift_invariant_counts_128_of_a_slice_and_catches_the_frame_zero_cut() {
        for cut in enumerate_cuts(12) {
            let c = beat_cut_list(cut, 0, Kind::C);
            assert!(shift_invariant(&c.list, &c.slots));
            for o in 0..cut.m() {
                let r = beat_cut_list(cut, o, Kind::R);
                assert!(shift_invariant(&r.list, &r.slots), "{cut:?} {o}");
            }
        }
        // different cuts in the frames: only the three equal ones pass (checked on all masks of frame 0 with frames 1, 2 uncut and a few mixed)
        let mut pass = 0;
        for a in 0..128u8 {
            let l = beat_frames_list([Cut(a), Cut(0), Cut(0)]);
            if shift_invariant(&l.list, &l.slots) {
                pass += 1;
                assert_eq!(a, 0);
            }
        }
        assert_eq!(pass, 1);
        let l = beat_frames_list([Cut(5), Cut(5), Cut(5)]);
        assert!(shift_invariant(&l.list, &l.slots));
        let l = beat_frames_list([Cut(5), Cut(5), Cut(6)]);
        assert!(!shift_invariant(&l.list, &l.slots));
    }

    #[test]
    fn word_bits_counts() {
        assert_eq!(word_bits(&beat_list(), false), (5, 5));
        assert_eq!(word_bits(&beat_split_list(6), false), (5, 6));
        assert_eq!(word_bits(&beat_pp_list(), false), (8, 5));
        assert_ne!(word_bits(&beat_split_list(6), true), (5, 6));
    }

    #[test]
    fn walk_quat_agrees_with_the_matrix() {
        let l = beat_cut_list(Cut(0x2a), 3, Kind::R).list;
        let k = [0.3, -1.2, 2.2];
        let m = walk_matrix(&l, k);
        let (v, s) = vs_of(m);
        let q = walk_quat(&l, k);
        assert!((q[0] - s).abs() < 1e-13);
        let vn = (v[0] * v[0] + v[1] * v[1] + v[2] * v[2]).sqrt();
        let qn = (q[1] * q[1] + q[2] * q[2] + q[3] * q[3]).sqrt();
        assert!((vn - qn).abs() < 1e-13);
    }

    #[test]
    fn plants_in_the_constructor_change_what_they_name() {
        let good = beat_cut_list(Cut(0x08), 2, Kind::R);
        let base = beat_cut_list(Cut(0x08), 0, Kind::C);
        let pl = |f: &dyn Fn(&mut CutPlants)| {
            let mut p = CutPlants::default();
            f(&mut p);
            p
        };
        assert_eq!(beat_cut_list_plant(Cut(0x08), 0, Kind::C, &pl(&|p| p.cut_noop = true)).list.len(), 15);
        let w = beat_cut_list_plant(Cut(0x08), 0, Kind::C, &pl(&|p| p.cut_weight = true)).list;
        assert!(w.iter().any(|s| s.alpha == 0.4));
        assert_ne!(good.list.iter().map(|s| s.axis).collect::<Vec<_>>(), beat_cut_list_plant(Cut(0x08), 2, Kind::R, &pl(&|p| p.offset_noop = true)).list.iter().map(|s| s.axis).collect::<Vec<_>>());
        assert_eq!(beat_cut_list_plant(Cut(0x08), 2, Kind::C, &pl(&|p| p.c_with_r_slots = true)).slots, vec![4, 10, 16]);
        assert_eq!(beat_cut_list_plant(Cut(0x08), 0, Kind::C, &pl(&|p| p.slots_four = true)).slots.len(), 4);
        assert_eq!(beat_cut_list_plant(Cut(0x08), 2, Kind::R, &pl(&|p| p.r_slots_follow = true)).slots, vec![0, 6, 12]);
        let nc = beat_cut_list_plant(Cut(0x08), 0, Kind::C, &pl(&|p| p.noncov_cut = true));
        assert!(!shift_invariant(&nc.list, &nc.slots));
        assert_eq!(base.slots, vec![0, 6, 12]);
    }
}

// ---------------------------------------------------------------------------------------------------------------------
// HAND-1: the static response of the filled lower band on a list (`conformance/unify/HAND1_STAKE.md`, section 2)
// ---------------------------------------------------------------------------------------------------------------------

/// The static field of HAND-1: the scalar potential on every frame's time link, or the link `A_a` on every sub-step along `a`.
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum FieldL {
    Phi,
    A(usize),
}

/// Switches for HAND-1's plants. All false is the staked integrand.
#[derive(Clone, Copy, Debug, Default)]
pub struct PolPlant {
    /// P-H2: the second-order term of the link left out.
    pub no_link_d2: bool,
    /// P-H8: the pairs across frames left out of both second-order terms.
    pub no_cross_frame: bool,
    /// P-H3: one sub-step's insertion dropped from the link's first-order vertex (index into the list).
    pub drop: Option<usize>,
    /// P-H4: the link on axis `a` read with the vertices of axis `a + 1`.
    pub shift_axis: bool,
}

/// First-order vertex of a static scalar field on every frame's time link: `-i` inserted at each clock slot, entries left of the slot at
/// `k + q`, the rest at `k`. On the single frame it is `lorentz::vertex_phi`.
pub fn phi_static_vertex_l(list: &[Sub], q: [f64; 3], k: [f64; 3]) -> M2 {
    let kq = add3(k, q);
    let mut tot = M2::ZERO;
    for &i in &slots_from_labels(list) {
        let mut r = M2::id();
        for (t, s) in list.iter().enumerate() {
            r = r.mul(step(s, if t < i { kq[s.axis] } else { k[s.axis] }, 0));
        }
        tot = tot.add(r);
    }
    tot.sc(C::new(0.0, -1.0))
}

/// Second-order term (net transfer zero, one pair of modes `+q`, `-q`, unit amplitude) of the static scalar field: `-U(k)` for each slot,
/// and for every pair of slots `i < i'` and both signs `-1` times the product with `k + sg q` on the entries between them.
pub fn phi_static_d2_l(list: &[Sub], q: [f64; 3], k: [f64; 3], cross: bool) -> M2 {
    let slots = slots_from_labels(list);
    let mut tot = walk_matrix(list, k).sc(C::new(-(slots.len() as f64), 0.0));
    if !cross {
        return tot;
    }
    for (n, &i) in slots.iter().enumerate() {
        for &ip in &slots[n + 1..] {
            for sg in [1.0, -1.0] {
                let kq = [k[0] + sg * q[0], k[1] + sg * q[1], k[2] + sg * q[2]];
                let mut r = M2::id();
                for (t, s) in list.iter().enumerate() {
                    r = r.mul(step(s, if t >= i && t < ip { kq[s.axis] } else { k[s.axis] }, 0));
                }
                tot = tot.sub(r);
            }
        }
    }
    tot
}

/// The link's second-order term with only the pairs inside one frame (plant P-H8).
fn contact_pair_in_frame(list: &[Sub], a: usize, q: [f64; 3], k: [f64; 3]) -> M2 {
    let n = list.len();
    let slots: Vec<usize> = (0..n).filter(|&s| list[s].axis == a).collect();
    let kc: Vec<f64> = list.iter().map(|s| k[s.axis]).collect();
    let mut tot = M2::ZERO;
    for &s in &slots {
        let mut ord = vec![0u8; n];
        ord[s] = 2;
        tot = tot.add(prod_with(list, &kc, &ord));
    }
    for (i, &s) in slots.iter().enumerate() {
        for &sp in &slots[i + 1..] {
            if list[s].frame != list[sp].frame {
                continue;
            }
            for sg in [1.0, -1.0] {
                let kq = [k[0] + sg * q[0], k[1] + sg * q[1], k[2] + sg * q[2]];
                let mut c = vec![0.0; n];
                let mut ord = vec![0u8; n];
                for t in 0..n {
                    c[t] = if t < s || t > sp { k[list[t].axis] } else { kq[list[t].axis] };
                }
                c[s] = k[a] + 0.5 * sg * q[a];
                c[sp] = k[a] + 0.5 * sg * q[a];
                ord[s] = 1;
                ord[sp] = 1;
                tot = tot.add(prod_with(list, &c, &ord));
            }
        }
    }
    tot
}

fn pol_v1(list: &[Sub], field: FieldL, q: [f64; 3], k: [f64; 3], o: &PolPlant) -> M2 {
    match field {
        FieldL::Phi => phi_static_vertex_l(list, q, k),
        FieldL::A(a) => vertex_spatial_l_opt(list, if o.shift_axis { (a + 1) % 3 } else { a }, q, k, o.drop),
    }
}

fn pol_d2(list: &[Sub], field: FieldL, q: [f64; 3], k: [f64; 3], o: &PolPlant) -> M2 {
    match field {
        FieldL::Phi => phi_static_d2_l(list, q, k, !o.no_cross_frame),
        FieldL::A(_) if o.no_link_d2 => M2::ZERO,
        FieldL::A(a) if o.no_cross_frame => contact_pair_in_frame(list, a, q, k),
        FieldL::A(a) => contact_pair_l(list, a, q, k),
    }
}

fn tr4(a: M2, b: M2, c: M2, d: M2) -> C {
    a.mul(b).mul(c).mul(d).tr()
}

/// Integrand of `E2[field, q]` on a list: `lorentz::pol_integrand` with the list's matrix, band, vertices and second-order terms.
/// Returns (real, imaginary), per unit of `e^2`, before the zone's normalisation.
pub fn pol_integrand_l(list: &[Sub], field: FieldL, q: [f64; 3], k: [f64; 3], o: &PolPlant) -> [f64; 2] {
    let b0 = band_l(list, k);
    let mut tot = b0.pl.mul(pol_d2(list, field, q, k, o)).tr();
    let mut pff = C::ZERO;
    for sg in [1.0f64, -1.0] {
        let qs = [sg * q[0], sg * q[1], sg * q[2]];
        let kq = add3(k, qs);
        let bq = band_l(list, kq);
        let out = pol_v1(list, field, qs, k, o);
        let back = pol_v1(list, field, neg3(qs), kq, o);
        tot = tot + tr4(b0.pl, back, bq.pu, out) * (b0.ll - bq.lu).inv();
        if sg > 0.0 {
            pff = tr4(b0.pl, back, bq.pl, out) * (b0.ll * bq.ll).inv();
        }
    }
    let r = C::I * b0.ll.inv() * tot - C::I * pff;
    [r.re, r.im]
}

/// Second-order shift of the quasi-energy of ONE state of the list (projector `p`, an eigenprojector of the list's matrix at `k`) in the
/// static field: both bands at `k +- q` are intermediate states. HAND-1's G-H1b compares it on three equal frames with the single frame.
pub fn state_shift_l(list: &[Sub], p: M2, field: FieldL, q: [f64; 3], k: [f64; 3], o: &PolPlant) -> C {
    let lam = p.mul(walk_matrix(list, k)).tr();
    let mut tot = p.mul(pol_d2(list, field, q, k, o)).tr();
    for sg in [1.0f64, -1.0] {
        let qs = [sg * q[0], sg * q[1], sg * q[2]];
        let kq = add3(k, qs);
        let bq = band_l(list, kq);
        let out = pol_v1(list, field, qs, k, o);
        let back = pol_v1(list, field, neg3(qs), kq, o);
        tot = tot + tr4(p, back, bq.pu, out) * (lam - bq.lu).inv() + tr4(p, back, bq.pl, out) * (lam - bq.ll).inv();
    }
    C::I * lam.inv() * tot
}

/// `E2[field, q e_axis]` of the filled lower band of the list, per unit of `e^2` and per cell, over ONE application of the list (a beat).
/// `tol` is absolute on the returned value. Returns (value, imaginary part, boxes, capped boxes).
pub fn polarization_l(list: &[Sub], field: FieldL, axis_q: usize, q: f64, o: &PolPlant, tol: f64) -> (f64, f64, u64, u64) {
    let mut qv = [0.0; 3];
    qv[axis_q] = q;
    let two_pi_3 = (2.0 * std::f64::consts::PI).powi(3);
    let f = |k: [f64; 3]| pol_integrand_l(list, field, qv, k, o);
    let c = crate::lorentz::cubature3(&f, tol * two_pi_3, 22);
    (c.value[0] / two_pi_3, c.value[1] / two_pi_3, c.boxes, c.capped)
}

// ---------------------------------------------------------------------------------------------------------------------
// HAND-3: the read inside light's loop (`conformance/unify/HAND3_STAKE.md`; `lean/CIRISHolon/Contact.lean`)
// ---------------------------------------------------------------------------------------------------------------------

/// The read's strength: `delta` (the turn of the flavour vector about `z` for each unit of the list's `G`) and `h` (the read keeps
/// `exp(-h)` of what lies across its axis), with the record's axis at 60 degrees from `z`.
#[derive(Clone, Copy, Debug)]
pub struct ReadOn {
    pub delta: f64,
    pub h: f64,
}

/// The list's turn of a mode over one application: `G(k) = sum over sub-steps of 1 - cos(2 alpha k_axis)` (for the beat this is
/// `StraightLine.Phi`, `sum_a 4 (1 - cos k_a) + (1 - cos 2 k_a)`).
pub fn turn_g(list: &[Sub], k: [f64; 3]) -> f64 {
    list.iter().map(|s| 1.0 - (2.0 * s.alpha * k[s.axis]).cos()).sum()
}

/// One beat on a flavour vector, `Contact.beat`: the turn about `z` by `phi`, then the read about `n` with keep `exp(-h)`
/// (`holon-closure/examples/nodes_read1.rs`, `mat`, with `chi` = 60 degrees).
pub fn beat_matrix(phi: f64, h: f64) -> [[f64; 3]; 3] {
    let chi = std::f64::consts::PI / 3.0;
    let n = [chi.sin(), 0.0, chi.cos()];
    let eps = (-h).exp();
    let (c, s) = (phi.cos(), phi.sin());
    let rz = [[c, -s, 0.0], [s, c, 0.0], [0.0, 0.0, 1.0]];
    let mut m = [[0.0f64; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            m[i][j] = (0..3).map(|l| ((1.0 - eps) * n[i] * n[l] + if i == l { eps } else { 0.0 }) * rz[l][j]).sum();
        }
    }
    m
}

/// What a pair keeps, summed over the beats it lasts: `S(z) = sum_{t >= 0} c_1(t) c_2(t) z^t`, `c_i(t) = n . M_i^t n` the share of thing
/// `i` still along the read's axis after `t` beats. In closed form `S = (n x n) . (1 - z M_1 x M_2)^{-1} (n x n)`, a 9 by 9 solve.
/// With both things unturned `c = 1` and `S = 1 / (1 - z)`.
pub fn pair_kept_sum(phi1: f64, phi2: f64, h: f64, z: C) -> C {
    let chi = std::f64::consts::PI / 3.0;
    let n = [chi.sin(), 0.0, chi.cos()];
    let (m1, m2) = (beat_matrix(phi1, h), beat_matrix(phi2, h));
    let mut a = [[C::ZERO; 10]; 9];
    for i in 0..3 {
        for j in 0..3 {
            for l in 0..3 {
                for m in 0..3 {
                    let v = z.scale(-m1[i][l] * m2[j][m]);
                    a[3 * i + j][3 * l + m] = if i == l && j == m { C::ONE + v } else { v };
                }
            }
            a[3 * i + j][9] = C::new(n[i] * n[j], 0.0);
        }
    }
    for c in 0..9 {
        let p = (c..9).max_by(|&x, &y| a[x][c].norm2().partial_cmp(&a[y][c].norm2()).unwrap()).unwrap();
        a.swap(c, p);
        let d = a[c][c].inv();
        for l in c..10 {
            a[c][l] = a[c][l] * d;
        }
        for r in 0..9 {
            if r != c {
                let f = a[r][c];
                for l in c..10 {
                    let t = a[c][l];
                    a[r][l] = a[r][l] - f * t;
                }
            }
        }
    }
    let mut tot = C::ZERO;
    for i in 0..3 {
        for j in 0..3 {
            tot = tot + a[3 * i + j][9].scale(n[i] * n[j]);
        }
    }
    tot
}

/// HAND-3's integrand: [`pol_integrand_l`] with the read inside the loop. A contact makes two things, a hole at `k` and a particle at
/// `k +- q`; each is turned and read every beat, and the pair counts at beat `t` by what both still keep. The between-band sum
/// `1 / (lambda_l(k) - lambda_u(k +- q))` becomes `S(z) / lambda_l(k)` with `z = lambda_u(k +- q) / lambda_l(k)`. The within-band term is
/// not a pair and is unchanged. With `delta = 0` every `S` is `1 / (1 - z)` and this is `pol_integrand_l`.
pub fn pol_integrand_read(list: &[Sub], field: FieldL, q: [f64; 3], k: [f64; 3], rd: &ReadOn) -> [f64; 2] {
    let o = PolPlant::default();
    let b0 = band_l(list, k);
    let phi0 = rd.delta * turn_g(list, k);
    let mut tot = b0.pl.mul(pol_d2(list, field, q, k, &o)).tr();
    let mut pff = C::ZERO;
    for sg in [1.0f64, -1.0] {
        let qs = [sg * q[0], sg * q[1], sg * q[2]];
        let kq = add3(k, qs);
        let bq = band_l(list, kq);
        let out = pol_v1(list, field, qs, k, &o);
        let back = pol_v1(list, field, neg3(qs), kq, &o);
        let s = pair_kept_sum(phi0, rd.delta * turn_g(list, kq), rd.h, bq.lu * b0.ll.inv());
        tot = tot + tr4(b0.pl, back, bq.pu, out) * s * b0.ll.inv();
        if sg > 0.0 {
            pff = tr4(b0.pl, back, bq.pl, out) * (b0.ll * bq.ll).inv();
        }
    }
    let r = C::I * b0.ll.inv() * tot - C::I * pff;
    [r.re, r.im]
}

/// [`pol_integrand_read`] with the one-line weight: each between-band sum is `S(z) / lambda_l(k)` with `S` from [`line_kept_sum`],
/// the line going forward at `k +- q` and coming back at `k`. With `delta = 0` this is `pol_integrand_l`.
pub fn pol_integrand_line(list: &[Sub], field: FieldL, q: [f64; 3], k: [f64; 3], rd: &ReadOn) -> [f64; 2] {
    let o = PolPlant::default();
    let b0 = band_l(list, k);
    let phi0 = rd.delta * turn_g(list, k);
    let mut tot = b0.pl.mul(pol_d2(list, field, q, k, &o)).tr();
    let mut pff = C::ZERO;
    for sg in [1.0f64, -1.0] {
        let qs = [sg * q[0], sg * q[1], sg * q[2]];
        let kq = add3(k, qs);
        let bq = band_l(list, kq);
        let out = pol_v1(list, field, qs, k, &o);
        let back = pol_v1(list, field, neg3(qs), kq, &o);
        let s = line_kept_sum(rd.delta * turn_g(list, kq), phi0, rd.h, bq.lu * b0.ll.inv());
        tot = tot + tr4(b0.pl, back, bq.pu, out) * s * b0.ll.inv();
        if sg > 0.0 {
            pff = tr4(b0.pl, back, bq.pl, out) * (b0.ll * bq.ll).inv();
        }
    }
    let r = C::I * b0.ll.inv() * tot - C::I * pff;
    [r.re, r.im]
}

/// What ONE LINE keeps (`conformance/unify/HAND2_NOTE.md`, "The pair's weight, from the Lean"). A virtual pair is one line, going forward
/// at a mode whose turn is `phi_p` and coming back at one whose turn is `phi_h`; its flavour state is a count part and a vector part
/// (`Read.State`). One beat: the vector turned about `z` by the mean turn; then, with `d` half the difference of the turns, the count
/// part and the vector's `z` part mixed (`x0 -> x0 cos d - i y_z sin d`, `y_z -> y_z cos d - i x0 sin d`); then the read, which keeps the
/// count (`Read.count_kept`) and reads the vector about `n`. Light's vertex carries the charge carrier's axis `n`, so the weight at beat
/// `t` is the vector part along `n` that comes back from a start along `n`, and `S(z) = sum_t w(t) z^t` is a 4 by 4 solve. With equal
/// turns `w(t) = n . M^t n`.
pub fn line_kept_sum(phi_p: f64, phi_h: f64, h: f64, z: C) -> C {
    let chi = std::f64::consts::PI / 3.0;
    let n = [chi.sin(), 0.0, chi.cos()];
    let eps = (-h).exp();
    let (pb, d) = (0.5 * (phi_p + phi_h), 0.5 * (phi_p - phi_h));
    let (c, s) = (pb.cos(), pb.sin());
    let (cd, sd) = (d.cos(), d.sin());
    // step 1 and 2 as a 4 by 4 complex matrix on (x0, x, y, z)
    let mut t = [[C::ZERO; 4]; 4];
    t[0][0] = C::new(cd, 0.0);
    t[0][3] = C::new(0.0, -sd);
    t[1][1] = C::new(c, 0.0);
    t[1][2] = C::new(-s, 0.0);
    t[2][1] = C::new(s, 0.0);
    t[2][2] = C::new(c, 0.0);
    t[3][0] = C::new(0.0, -sd);
    t[3][3] = C::new(cd, 0.0);
    // step 3, the read on the vector part
    let mut m = [[C::ZERO; 4]; 4];
    for j in 0..4 {
        m[0][j] = t[0][j];
        for i in 0..3 {
            let mut v = C::ZERO;
            for l in 0..3 {
                v = v + t[1 + l][j].scale((1.0 - eps) * n[i] * n[l] + if i == l { eps } else { 0.0 });
            }
            m[1 + i][j] = v;
        }
    }
    let mut a = [[C::ZERO; 5]; 4];
    for i in 0..4 {
        for j in 0..4 {
            let v = z * m[i][j];
            a[i][j] = if i == j { C::ONE - v } else { C::ZERO - v };
        }
        a[i][4] = if i == 0 { C::ZERO } else { C::new(n[i - 1], 0.0) };
    }
    if sd == 0.0 {
        // equal turns: the count part is not mixed in and starts at zero, so it stays zero; its row is taken out
        a[0][0] = C::ONE;
    }
    for col in 0..4 {
        let p = (col..4).max_by(|&x, &y| a[x][col].norm2().partial_cmp(&a[y][col].norm2()).unwrap()).unwrap();
        a.swap(col, p);
        let dinv = a[col][col].inv();
        for l in col..5 {
            a[col][l] = a[col][l] * dinv;
        }
        for r in 0..4 {
            if r != col {
                let f = a[r][col];
                for l in col..5 {
                    let tt = a[col][l];
                    a[r][l] = a[r][l] - f * tt;
                }
            }
        }
    }
    (0..3).fold(C::ZERO, |acc, i| acc + a[1 + i][4].scale(n[i]))
}

#[cfg(test)]
mod survey2_list_tests {
    //! Structure only (no integrals): sub-step counts, axes and weights per block, the labels in matrix order, the hop weight per axis
    //! per frame, the block count and `frame_blocks`. The expected sequences are typed here from the BEAT-SURVEY-2 appendix, not read back
    //! from the constructors.
    use super::*;

    /// `expect[b]` is the block `b` as `(axis, alpha)` pairs; `labels[b]` its label.
    fn check(list: &[Sub], labels: &[usize], expect: &[Vec<(usize, f64)>], per_axis: f64) {
        let bl = frame_blocks(list);
        assert_eq!(bl.len(), labels.len(), "block count");
        assert_eq!(bl.len(), expect.len());
        let total: usize = expect.iter().map(|b| b.len()).sum();
        assert_eq!(list.len(), total, "total sub-steps");
        for (b, &(s, e)) in bl.iter().enumerate() {
            assert_eq!(e - s, expect[b].len(), "block {b} length");
            let mut w = [0.0f64; 3];
            for (t, sub) in list[s..e].iter().enumerate() {
                assert_eq!(sub.frame, labels[b], "block {b} label");
                assert_eq!((sub.axis, sub.alpha), expect[b][t], "block {b} entry {t}");
                w[sub.axis] += sub.alpha;
            }
            for a in 0..3 {
                assert!((w[a] - per_axis).abs() < 1e-15, "block {b} axis {a} weight {} != {per_axis}", w[a]);
            }
        }
        // labels distinct per block, J equal on the axes
        let mut seen = labels.to_vec();
        seen.sort();
        seen.dedup();
        assert_eq!(seen.len(), labels.len());
        let mut h = [0.0f64; 3];
        for sub in list {
            h[sub.axis] += sub.alpha;
        }
        assert!((h[0] - h[1]).abs() < 1e-12 && (h[1] - h[2]).abs() < 1e-12);
        assert!((h[0] - per_axis * labels.len() as f64).abs() < 1e-12);
    }
    fn pal5(o: [usize; 3]) -> Vec<(usize, f64)> {
        vec![(o[0], 0.5), (o[1], 0.5), (o[2], 1.0), (o[1], 0.5), (o[0], 0.5)]
    }
    fn tri(o: [usize; 3], a: f64) -> Vec<(usize, f64)> {
        vec![(o[0], a), (o[1], a), (o[2], a)]
    }
    const PO: [[usize; 3]; 3] = [[2, 0, 1], [1, 2, 0], [0, 1, 2]];

    #[test]
    fn p_and_controls_exist_as_before() {
        check(&beat_list(), &[0, 1, 2], &PO.iter().map(|&o| pal5(o)).collect::<Vec<_>>(), 1.0);
        check(&control_list(), &[0, 1, 2], &[[1, 2, 0], [0, 1, 2], [0, 1, 2]].iter().map(|&o| pal5(o)).collect::<Vec<_>>(), 1.0);
    }
    #[test]
    fn b1_b2() {
        check(&beat_frame3_list(1.0), &[0, 1, 2], &PO.iter().map(|&o| tri(o, 1.0)).collect::<Vec<_>>(), 1.0);
        check(&beat_frame3_list(0.5), &[0, 1, 2], &PO.iter().map(|&o| tri(o, 0.5)).collect::<Vec<_>>(), 0.5);
        assert_eq!(beat_frame3_list(1.0).len(), 9);
    }
    #[test]
    fn pmirror() {
        check(&beat_mirror_list(), &[0, 1, 2], &[[1, 0, 2], [0, 2, 1], [2, 1, 0]].iter().map(|&o| pal5(o)).collect::<Vec<_>>(), 1.0);
    }
    #[test]
    fn e2_e4() {
        check(&beat_two_list(), &[0, 1], &[[1, 2, 0], [0, 1, 2]].iter().map(|&o| pal5(o)).collect::<Vec<_>>(), 1.0);
        check(&beat_four_list(), &[0, 1, 2, 3], &[[0, 1, 2], [2, 0, 1], [1, 2, 0], [0, 1, 2]].iter().map(|&o| pal5(o)).collect::<Vec<_>>(), 1.0);
    }
    #[test]
    fn pp_pprev_s() {
        let o6 = [[2, 0, 1], [1, 2, 0], [0, 1, 2], [2, 0, 1], [1, 2, 0], [0, 1, 2]];
        check(&beat_pp_list(), &[0, 1, 2, 3, 4, 5], &o6.iter().map(|&o| pal5(o)).collect::<Vec<_>>(), 1.0);
        let or = [[0, 1, 2], [1, 2, 0], [2, 0, 1], [2, 0, 1], [1, 2, 0], [0, 1, 2]];
        check(&beat_fwd_rev_list(), &[5, 4, 3, 0, 1, 2], &or.iter().map(|&o| pal5(o)).collect::<Vec<_>>(), 1.0);
        let os = [[0, 1, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0], [1, 0, 2], [0, 2, 1]];
        check(&six_order_list(), &[0, 1, 2, 3, 4, 5], &os.iter().map(|&o| pal5(o)).collect::<Vec<_>>(), 1.0);
    }
    #[test]
    fn d_family_matches_the_appendix() {
        let d6 = |o: [usize; 3]| vec![(o[0], 0.5), (o[1], 0.5), (o[2], 0.5), (o[2], 0.5), (o[1], 0.5), (o[0], 0.5)];
        let d7 = |o: [usize; 3]| vec![(o[0], 0.5), (o[1], 0.5), (o[2], 0.25), (o[2], 0.5), (o[2], 0.25), (o[1], 0.5), (o[0], 0.5)];
        let d9 = |o: [usize; 3]| vec![(o[0], 0.25), (o[0], 0.25), (o[1], 0.5), (o[2], 0.25), (o[2], 0.5), (o[2], 0.25), (o[1], 0.5), (o[0], 0.25), (o[0], 0.25)];
        check(&beat_split_list(6), &[0, 1, 2], &PO.iter().map(|&o| d6(o)).collect::<Vec<_>>(), 1.0);
        check(&beat_split_list(7), &[0, 1, 2], &PO.iter().map(|&o| d7(o)).collect::<Vec<_>>(), 1.0);
        check(&beat_split_list(9), &[0, 1, 2], &PO.iter().map(|&o| d9(o)).collect::<Vec<_>>(), 1.0);
        assert_eq!((beat_split_list(6).len(), beat_split_list(7).len(), beat_split_list(9).len()), (18, 21, 27));
    }
    #[test]
    fn first_frame_by_label_is_the_leftmost_block() {
        // the general screw residual reads frame_blocks(list)[0]: for every list it is the first block in matrix order
        for l in [beat_frame3_list(1.0), beat_mirror_list(), beat_pp_list(), beat_fwd_rev_list(), six_order_list(), beat_split_list(9)] {
            assert_eq!(frame_blocks(&l)[0].0, 0);
            assert!(frame_blocks(&l)[0].1 < l.len());
        }
    }
}

// =====================================================================================================================
// BANDPRICE-DIAL-1 (stake `conformance/unify/BANDPRICE_DIAL1_STAKE.md`, section 8): the driven lists, the polarisation-resolved and the
// two-list integrands, the analytic speed. Nothing above this line changes an undriven number: `sigma_total_band` is untouched, and
// `loop_core` over `PlainOps` with `wts = [1; 4]` is the old `loop_impl_w`.
// =====================================================================================================================

/// The list with `alpha -> (1 + eps) alpha` on every sub-step of axis `axis`, in all frames. `eps = 0` returns bit-identical sub-steps
/// (`alpha * 1.0`).
pub fn drive_axis(list: &[Sub], axis: usize, eps: f64) -> Vec<Sub> {
    list.iter().map(|s| if s.axis == axis { Sub { axis: s.axis, alpha: s.alpha * (1.0 + eps), frame: s.frame } } else { *s }).collect()
}

/// The list relabelled by the cyclic shift of the axes `b -> b + 1` (the screw `R sigma_b R^+ = sigma_{b+1}`), frames and weights kept.
/// Stake G-CYC: `X_{j+1}[shifted list, drive a+1] = X_j[list, drive a]`.
pub fn shifted_list(list: &[Sub]) -> Vec<Sub> {
    list.iter().map(|s| Sub { axis: (s.axis + 1) % 3, alpha: s.alpha, frame: s.frame }).collect()
}

/// `sum alpha` over the sub-steps on axis `j`, in list order: `v_j = speed p_j` for the walk at small `p` (the evaluator's divisor).
pub fn speed_axis(list: &[Sub], j: usize) -> f64 {
    let mut t = 0.0;
    for s in list {
        if s.axis == j {
            t += s.alpha;
        }
    }
    t
}

/// Plant P5's ingredient: the contact term of `list` at `(p, l)` with the photon phase per frame `w` given by the caller.
pub fn contact_band(list: &[Sub], p: [f64; 3], w: f64, l: [f64; 3]) -> M2 {
    contact_w(list, p, w, l)
}

/// The contact term with the polarisation weights `wts = [w_phi, w_0, w_1, w_2]`: the scalar seagull `+(1/2) nb U(p)` carries `wts[0]`, every
/// same-slot link term `-(1/2) alpha_s^2 U(p)` and every same-axis cross pair on axis `a` carries `wts[1 + a]` (each of those has two link
/// vertices on `a`). Same arithmetic as `contact_w`; `wts = [1; 4]` reproduces it to rounding (`sigma_total_band_pol` returns the
/// unweighted function itself at `[1; 4]`).
pub fn contact_wts(list: &[Sub], p: [f64; 3], w: f64, l: [f64; 3], wts: [f64; 4]) -> M2 {
    let d0 = 0.25 / (w / 2.0).sin();
    let bl = frame_blocks(list);
    let mut a2w = 0.0;
    for s in list {
        a2w += wts[1 + s.axis] * s.alpha * s.alpha;
    }
    let mut tot = walk_matrix(list, p).sc(C::new(0.5 * bl.len() as f64 * wts[0] - 0.5 * a2w, 0.0));
    let n = list.len();
    let pl = add3(p, l);
    for &(b0, b1) in &bl {
        for s in b0..b1 {
            for sp in s + 1..b1 {
                if list[s].axis != list[sp].axis {
                    continue;
                }
                let a = list[s].axis;
                let mut c = vec![0.0; n];
                let mut ord = vec![0u8; n];
                for t in 0..n {
                    c[t] = if t < s || t > sp { p[list[t].axis] } else { pl[list[t].axis] };
                }
                c[s] = p[a] + 0.5 * l[a];
                c[sp] = p[a] + 0.5 * l[a];
                ord[s] = 1;
                ord[sp] = 1;
                tot = tot.add(prod_with(list, &c, &ord).sc(C::new(wts[1 + a], 0.0)));
            }
        }
    }
    tot.sc(C::new(d0, 0.0))
}

/// `sigma_total_band` with the pieces of the origin weighted: `w = [w_phi, w_0, w_1, w_2]` multiplies the scalar-vertex terms (loop and
/// seagull), and the axis-`a` spatial terms (loop, same-slot and cross-pair contact). Bit-for-bit `sigma_total_band` at `w = [1; 4]`
/// (it is returned unchanged there). Stake section 1 (the map `M`) and G-POL.
pub fn sigma_total_band_pol(list: &[Sub], z: f64, p: [f64; 3], l: [f64; 3], w: [f64; 4], o: &PlantOpts) -> M2 {
    if w == [1.0; 4] {
        return sigma_total_band(list, z, p, l, o);
    }
    let wb = photon_w_band(list, l);
    let lp = loop_core(&PlainOps(list), z, p, wb, Closing::Inside, l, o, w);
    if o.no_contact { lp } else { lp.add(contact_wts(list, p, wb, l, w)) }
}

/// Arm E (stake sections 0 and 9): the walk, the vertices (`sub_terms`, `w_chain`), the contact term and the electron band from `elist`;
/// only the photon's band `photon_w_band` from `plist` (the block count of the loop is `elist`'s; both lists have three blocks).
/// Equals `sigma_total_band` when the lists agree.
pub fn sigma_total_band_two(elist: &[Sub], plist: &[Sub], z: f64, p: [f64; 3], l: [f64; 3], o: &PlantOpts) -> M2 {
    let wb = photon_w_band(plist, l);
    let lp = loop_impl_w(elist, z, p, wb, Closing::Inside, l, o);
    if o.no_contact { lp } else { lp.add(contact_w(elist, p, wb, l)) }
}
