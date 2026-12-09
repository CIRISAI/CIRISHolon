//! Amendment 1 section 10: the symmetry table. A beat-like symbol is a list of factors `(axis, c)` in time order, the factor being
//! `exp(-i c k_axis sigma_axis)` (`rot_mat(axis, c k_axis)`); every related beat (`U_{+-}`, `U_{--}`, `T(U)`, `C_adj(U)`, `C_s(U)`) is built
//! from the sub-step list, never from a closed form. Operators act on symbols as maps `k -> M2`.
use super::plant;
use crate::drift::*;
use crate::held_reads::*;
use std::f64::consts::PI;

pub type List = Vec<(usize, f64)>;

pub const ORD: [[usize; 3]; 3] = [[0, 1, 2], [1, 2, 0], [2, 0, 1]];

/// The frame `F_[a,b,c] = X_a(1) X_b(1) X_c(2) X_b(1) X_a(1)` as a list (time order), `c = z/2`.
pub fn frame_list(o: [usize; 3]) -> List {
    vec![(o[0], 0.5), (o[1], 0.5), (o[2], 1.0), (o[1], 0.5), (o[0], 0.5)]
}

/// Plant 69: a frame that is not a palindrome (sizes `1,2,1,1,1`).
pub fn frame_list_p(o: [usize; 3]) -> List {
    if plant(69) {
        return vec![(o[0], 0.5), (o[1], 1.0), (o[2], 0.5), (o[1], 0.5), (o[0], 0.5)];
    }
    frame_list(o)
}

pub fn beat_of(frames: &[[usize; 3]]) -> List {
    let mut v = Vec::new();
    for o in frames {
        v.extend(frame_list_p(*o));
    }
    v
}

/// `U = F_2 F_1 F_0` (frame 0 first).
pub fn u_list() -> List {
    beat_of(&ORD)
}

/// `U_{+-} = F_0 F_1 F_2` (frame 2 first).
pub fn upm_list() -> List {
    beat_of(&[ORD[2], ORD[1], ORD[0]])
}

/// `U_{--}`: frames `[0,2,1], [2,1,0], [1,0,2]` in time order. Plant 65: the turn order reversed with the sizes kept on the original axes.
pub fn umm_list() -> List {
    let fr = [[0usize, 2, 1], [2, 1, 0], [1, 0, 2]];
    if plant(65) {
        let mut v = Vec::new();
        for (r, o) in fr.iter().enumerate() {
            let big = ORD[r][2];
            let c = |x: usize| if x == big { 1.0 } else { 0.5 };
            v.extend(vec![(o[0], c(o[0])), (o[1], c(o[1])), (o[2], c(o[2])), (o[1], c(o[1])), (o[0], c(o[0]))]);
        }
        return v;
    }
    beat_of(&fr)
}

/// The inverse of a list: reversed, each factor inverted.
pub fn inv_list(l: &List) -> List {
    l.iter().rev().map(|&(a, c)| (a, -c)).collect()
}

/// `T(U) = U^{-1}`: every sub-step inverted and the whole list reversed. Plant 67: `T` built as `C_adj`.
pub fn t_list(l: &List) -> List {
    if plant(67) {
        return cadj_list(l);
    }
    inv_list(l)
}

/// `C_adj`: each frame (blocks of 5) replaced by its adjoint, frames kept in time order. Plant 66: the factors on axis 0 not inverted.
pub fn cadj_list(l: &List) -> List {
    let mut v = Vec::new();
    for f in l.chunks(5) {
        for &(a, c) in f.iter().rev() {
            if plant(66) && a == 0 {
                v.push((a, c));
            } else {
                v.push((a, -c));
            }
        }
    }
    v
}

/// `C_s(U)`: each frame's halves exchanged, giving `F_[c,b,a]`: frames `[2,1,0], [0,2,1], [1,0,2]`.
pub fn cs_list() -> List {
    let mut v = Vec::new();
    for o in ORD.iter() {
        v.extend(frame_list_p([o[2], o[1], o[0]]));
    }
    v
}

pub fn eval(l: &List, k: [f64; 3]) -> M2 {
    let mut m = M2_ID;
    for &(a, c) in l {
        m = m2mul(&rot_mat(a, c * k[a]), &m);
    }
    m
}

pub fn neg3(k: [f64; 3]) -> [f64; 3] {
    [-k[0], -k[1], -k[2]]
}

pub fn madj(m: &M2) -> M2 {
    let mut o = M2_ZERO;
    for i in 0..2 {
        for j in 0..2 {
            o[i][j] = cconj(m[j][i]);
        }
    }
    o
}

pub fn mconj(m: &M2) -> M2 {
    let mut o = M2_ZERO;
    for i in 0..2 {
        for j in 0..2 {
            o[i][j] = cconj(m[i][j]);
        }
    }
    o
}

pub fn mdist(x: &M2, y: &M2) -> f64 {
    let mut d = 0.0f64;
    for i in 0..2 {
        for j in 0..2 {
            d = d.max(cnorm2(csub(x[i][j], y[i][j])).sqrt());
        }
    }
    d
}

pub fn conj_by(v: &M2, m: &M2) -> M2 {
    m2mul(&m2mul(v, m), &madj(v))
}

/// `V` of `Theta`: `i sigma_y` in the engine's basis (`sigma_1` is the imaginary one): `[[0, 1], [-1, 0]]`. Plant 64: `sigma_x`.
pub fn theta_v() -> M2 {
    if plant(64) {
        return [[(0.0, 0.0), (1.0, 0.0)], [(1.0, 0.0), (0.0, 0.0)]];
    }
    [[(0.0, 0.0), (1.0, 0.0)], [(-1.0, 0.0), (0.0, 0.0)]]
}

/// `Theta[G](k) = V G(-k)^* V^{-1}` for a symbol already evaluated at `-k`.
pub fn theta_of(g_at_minus_k: &M2) -> M2 {
    conj_by(&theta_v(), &mconj(g_at_minus_k))
}

pub fn sig(a: usize) -> M2 {
    match a {
        0 => [[(0.0, 0.0), (1.0, 0.0)], [(1.0, 0.0), (0.0, 0.0)]],
        1 => [[(0.0, 0.0), (0.0, -1.0)], [(0.0, 1.0), (0.0, 0.0)]],
        _ => [[(1.0, 0.0), (0.0, 0.0)], [(0.0, 0.0), (-1.0, 0.0)]],
    }
}

/// `cos omega` of an `SU(2)` symbol: `Re tr / 2`.
pub fn cos_om(m: &M2) -> f64 {
    0.5 * (m[0][0].0 + m[1][1].0)
}

// ------------------------------------------------------------------------------------------------------------------------------
// signed permutations and their spin rotations
// ------------------------------------------------------------------------------------------------------------------------------

/// A signed permutation `(gk)_i = s_i k_{p_i}`.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct SPerm {
    pub p: [usize; 3],
    pub s: [f64; 3],
}

impl SPerm {
    pub fn apply(&self, k: [f64; 3]) -> [f64; 3] {
        [self.s[0] * k[self.p[0]], self.s[1] * k[self.p[1]], self.s[2] * k[self.p[2]]]
    }
    /// `g^{-1} k`: `(g^{-1} k)_{p_i} = s_i k_i`.
    pub fn apply_inv(&self, k: [f64; 3]) -> [f64; 3] {
        let mut o = [0.0f64; 3];
        for i in 0..3 {
            o[self.p[i]] = self.s[i] * k[i];
        }
        o
    }
    pub fn mat(&self) -> [[f64; 3]; 3] {
        let mut m = [[0.0f64; 3]; 3];
        for i in 0..3 {
            m[i][self.p[i]] = self.s[i];
        }
        m
    }
    pub fn perm_sign(&self) -> f64 {
        let p = self.p;
        let inv = (p[0] > p[1]) as i32 + (p[0] > p[2]) as i32 + (p[1] > p[2]) as i32;
        if inv % 2 == 0 {
            1.0
        } else {
            -1.0
        }
    }
    pub fn det(&self) -> f64 {
        self.perm_sign() * self.s[0] * self.s[1] * self.s[2]
    }
    /// In `G12`: an even (cyclic) permutation with an even number of sign changes.
    pub fn in_g12(&self) -> bool {
        self.perm_sign() > 0.0 && self.s[0] * self.s[1] * self.s[2] > 0.0
    }
    /// The 12 mirrors of SYM-A: a transposition of two axes with an even number of sign changes.
    pub fn is_named_mirror(&self) -> bool {
        self.perm_sign() < 0.0 && self.s[0] * self.s[1] * self.s[2] > 0.0
    }
    pub fn name(&self) -> String {
        let sg = |x: f64| if x > 0.0 { "+" } else { "-" };
        format!("({}k{},{}k{},{}k{})", sg(self.s[0]), self.p[0], sg(self.s[1]), self.p[1], sg(self.s[2]), self.p[2])
    }
}

pub fn all_sperms() -> Vec<SPerm> {
    let perms = [[0usize, 1, 2], [1, 2, 0], [2, 0, 1], [0, 2, 1], [2, 1, 0], [1, 0, 2]];
    let mut v = Vec::new();
    for p in perms {
        for m in 0..8 {
            let s = [if m & 1 == 0 { 1.0 } else { -1.0 }, if m & 2 == 0 { 1.0 } else { -1.0 }, if m & 4 == 0 { 1.0 } else { -1.0 }];
            v.push(SPerm { p, s });
        }
    }
    v
}

/// The `SU(2)` element with `V sigma_a V^{-1} = sum_b R_{ba} sigma_b` for a proper rotation `R` (columns are the images of the axes); `None`
/// if no candidate satisfies the relation to `1e-12`.
pub fn su2_of_rotation(r: [[f64; 3]; 3]) -> Option<M2> {
    // quaternion of R (Shepperd), then try q and its conjugate in the engine's `mat_of_q`
    let tr = r[0][0] + r[1][1] + r[2][2];
    let q: [f64; 4] = if tr > 0.0 {
        let s = (tr + 1.0).sqrt() * 2.0;
        [0.25 * s, (r[2][1] - r[1][2]) / s, (r[0][2] - r[2][0]) / s, (r[1][0] - r[0][1]) / s]
    } else if r[0][0] > r[1][1] && r[0][0] > r[2][2] {
        let s = (1.0 + r[0][0] - r[1][1] - r[2][2]).sqrt() * 2.0;
        [(r[2][1] - r[1][2]) / s, 0.25 * s, (r[0][1] + r[1][0]) / s, (r[0][2] + r[2][0]) / s]
    } else if r[1][1] > r[2][2] {
        let s = (1.0 + r[1][1] - r[0][0] - r[2][2]).sqrt() * 2.0;
        [(r[0][2] - r[2][0]) / s, (r[0][1] + r[1][0]) / s, 0.25 * s, (r[1][2] + r[2][1]) / s]
    } else {
        let s = (1.0 + r[2][2] - r[0][0] - r[1][1]).sqrt() * 2.0;
        [(r[1][0] - r[0][1]) / s, (r[0][2] + r[2][0]) / s, (r[1][2] + r[2][1]) / s, 0.25 * s]
    };
    for cand in [q, [q[0], -q[1], -q[2], -q[3]]] {
        let v = mat_of_q(cand);
        let mut ok = true;
        for a in 0..3 {
            let lhs = conj_by(&v, &sig(a));
            let mut rhs = M2_ZERO;
            for b in 0..3 {
                let s = sig(b);
                for i in 0..2 {
                    for j in 0..2 {
                        rhs[i][j] = cadd(rhs[i][j], (s[i][j].0 * r[b][a], s[i][j].1 * r[b][a]));
                    }
                }
            }
            if mdist(&lhs, &rhs) > 1e-12 {
                ok = false;
            }
        }
        if ok {
            return Some(v);
        }
    }
    None
}

/// `V_g`, the spin rotation of `R(g) = det(g) g`.
pub fn spin_of(g: &SPerm) -> M2 {
    let m = g.mat();
    let d = g.det();
    // R maps axis a to sum_b R_ba e_b; g maps k to gk, (gk)_i = s_i k_{p_i}: the matrix m with m[i][p_i] = s_i
    let mut r = [[0.0f64; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            r[i][j] = d * m[i][j];
        }
    }
    su2_of_rotation(r).expect("spin rotation of a proper rotation")
}

/// A member of `Vset`: `V_g` with the re-cut `j` (`j = 0`: none). `V[S](k) = V_g Rc_j[S](g^{-1} k) V_g^{-1}`.
pub fn vset_apply(g: &SPerm, vg: &M2, j: usize, l: &List, k: [f64; 3]) -> M2 {
    let mut lr = l.clone();
    let len = lr.len();
    lr.rotate_left(j % len);
    conj_by(vg, &eval(&lr, g.apply_inv(k)))
}

// ------------------------------------------------------------------------------------------------------------------------------
// the mode set
// ------------------------------------------------------------------------------------------------------------------------------

/// The stake's `32^3` lattice and the 16 cross-check (`2 pi m/L`, symmetric lift) and `n_rand` random `k` at the seed.
pub fn modes(n_rand: usize, seed: u64) -> Vec<[f64; 3]> {
    let mut v = Vec::new();
    for l in [32usize, 16] {
        for i in 0..l * l * l {
            let m = [i / (l * l), (i / l) % l, i % l];
            v.push(m.map(|x| {
                let xi = if 2 * x > l { x as f64 - l as f64 } else { x as f64 };
                2.0 * PI * xi / l as f64
            }));
        }
    }
    let mut r = Rng(seed);
    for _ in 0..n_rand {
        v.push([(r.next() * 2.0 - 1.0) * PI, (r.next() * 2.0 - 1.0) * PI, (r.next() * 2.0 - 1.0) * PI]);
    }
    v
}

/// The fixed seed of the random modes (the instrument's choice; the stake fixes a seed without naming it).
pub const SEED: u64 = 0x0D21_F7_2026_1204;

/// `Delta_3(k) = v_0 . (v_1 x v_2)` with `F_r = c - i v_r . sigma` (frame quaternion vector parts). Plant 68: `v_2 . (v_1 x v_0)`.
pub fn delta3(k: [f64; 3]) -> f64 {
    let vs: Vec<[f64; 3]> = ORD.iter().map(|o| eval_q(&frame_list_p(*o), k)).map(|q| [q[1], q[2], q[3]]).collect();
    let (a, b, c) = if plant(68) { (vs[2], vs[1], vs[0]) } else { (vs[0], vs[1], vs[2]) };
    let cr = [b[1] * c[2] - b[2] * c[1], b[2] * c[0] - b[0] * c[2], b[0] * c[1] - b[1] * c[0]];
    a[0] * cr[0] + a[1] * cr[1] + a[2] * cr[2]
}

/// The quaternion of a list (`rot` factors, newest on the left).
pub fn eval_q(l: &List, k: [f64; 3]) -> Q {
    let mut acc: Q = [1.0, 0.0, 0.0, 0.0];
    for &(a, c) in l {
        acc = mul(rot(a, c * k[a]), acc);
    }
    acc
}

/// The cyclic relabelling `c` (`(ck)_{a+1} = k_a`) as a signed permutation: `(ck)_i = k_{i-1}`.
pub fn cyc() -> SPerm {
    SPerm { p: [2, 0, 1], s: [1.0, 1.0, 1.0] }
}

/// The `SU(2)` element with `V sigma_a V^{-1} = sigma_{a+1}`.
pub fn v_c() -> M2 {
    // R e_a = e_{a+1}
    let mut r = [[0.0f64; 3]; 3];
    for a in 0..3 {
        r[(a + 1) % 3][a] = 1.0;
    }
    su2_of_rotation(r).unwrap()
}

/// `V` with `V sigma_a V^{-1} = -sigma_{t(a)}` for the transposition `t` (a half-turn).
pub fn v_half_turn(t: [usize; 3]) -> M2 {
    let mut r = [[0.0f64; 3]; 3];
    for a in 0..3 {
        r[t[a]][a] = -1.0;
    }
    su2_of_rotation(r).unwrap()
}

pub fn perm_k(t: [usize; 3], k: [f64; 3]) -> [f64; 3] {
    [k[t[0]], k[t[1]], k[t[2]]]
}
