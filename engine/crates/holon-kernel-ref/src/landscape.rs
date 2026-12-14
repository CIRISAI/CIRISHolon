//! The referee for tier LANDSCAPE (`engine/kernel/SPEC_LANDSCAPE.md`, FROZEN 2026-12-13 at `e562f5fe`): the
//! four-band carrier's gap `g = min(Phi, pi - Phi)` over one face of the walk's zone, as the read's strength rises,
//! by the closed form `cos Phi = s cos m`, `sin Phi = sqrt(s^2 sin^2 m + |v|^2)` of `W = E diag(U, U^dagger) E`
//! with `m = lambda G / 3` (`MirrorCarrier.carrier`, `NodeGap.sep_qn`, `NoLogAtOne`).
//!
//! [`Landscape`] owns the tier's whole memory image (`(memory 86 86)`, 5,636,096 bytes) laid out as section 4, so
//! the kernel's memory and this image are compared region by region. It carries its own sine and cosine
//! ([`sincos`], `loop1::sincos` written again), its own `atan` and `atan2` ([`atan2`], `bk_trig::atan2_k` and
//! `coarse::atan` written again) and its own fifteen-hop walk ([`walk`], HAND-1's `walk_matrix` and `vs_of` written
//! again), so it is self-contained outside its tests (`std` and `holon_draw` only) and the ladder page's crate
//! compiles this file by `#[path]`. G-LS7 (the test `landscape_ref.rs`) checks the three against the certified
//! routines bit for bit. No `mul_add`, no platform transcendental but `sqrt`; every sum and product is in the
//! order the contract writes.

use holon_draw::{Instance, Kind};

/// Bytes of the memory image: 86 pages.
pub const MEM_BYTES: usize = 86 * 65536;
/// Grid points a side of the face, and of the line behind it.
pub const N: usize = 60;
/// Points of the table: `60^3`.
pub const NT: usize = N * N * N;
/// Rows of NODES.
pub const NROWS: usize = 36;
/// Bytes of one mark record, and the records MARKS holds.
pub const MARK_BYTES: usize = 52;
pub const MARKS_MAX: usize = 4096;
/// A node row's gap at or under this is closed (section 5).
pub const CLOSE_EPS: f64 = 1e-9;

// Regions (section 4).
pub const HEADER: usize = 0x0000;
pub const HEADER_BYTES: usize = 256;
pub const STYLE: usize = 0x0100;
pub const PAINT: usize = 0x0180;
pub const NODES: usize = 0x0200;
pub const NODE_BYTES: usize = 64;
pub const NODEG: usize = 0x0C00;
pub const HREG: usize = 0x1000;
pub const DEPTH: usize = 0x8100;
pub const SREG: usize = 0x10000;
pub const VVREG: usize = 0x1C0000;
pub const GREG: usize = 0x370000;
pub const MARKS: usize = 0x520000;

// Header (section 5).
pub const H_REGIME: usize = 0;
pub const H_MARK_COUNT: usize = 4;
pub const H_LAM: usize = 8;
pub const H_HMIN: usize = 16;
pub const H_IMIN: usize = 24;
pub const H_JMIN: usize = 28;
pub const H_H0: usize = 32;
pub const H_NCLOSE: usize = 40;
/// `ls_digest` covers the header's first 48 bytes.
pub const DIGEST_HEADER: usize = 48;

/// The `f64` nearest `pi`, `pi / 2`, and SPEC_L2's `pi_lo`.
pub const PI: f64 = f64::from_bits(0x400921FB54442D18);
pub const PIO2: f64 = f64::from_bits(0x3FF921FB54442D18);
pub const PI_LO: f64 = f64::from_bits(0x3CA1A62633145C07);

// ------------------------------------------------------------------ the carried sine and cosine (section 2)

const INVPIO2: f64 = f64::from_bits(0x3fe45f306dc9c883);
const PIO2_1: f64 = f64::from_bits(0x3ff921fb54400000);
const PIO2_1T: f64 = f64::from_bits(0x3dd0b4611a626331);
/// `S1` to `S6` of `loop1.rs`.
pub const SC_S: [f64; 6] = [
    f64::from_bits(0xbfc5555555555549),
    f64::from_bits(0x3f8111111110f8a6),
    f64::from_bits(0xbf2a01a019c161d5),
    f64::from_bits(0x3ec71de357b1fe7d),
    f64::from_bits(0xbe5ae5e68a2b9ceb),
    f64::from_bits(0x3de5d93a5acfd57c),
];
/// `C1` to `C6` of `loop1.rs`.
pub const SC_C: [f64; 6] = [
    f64::from_bits(0x3fa555555555554c),
    f64::from_bits(0xbf56c16c16c15177),
    f64::from_bits(0x3efa01a019cb1590),
    f64::from_bits(0xbe927e4f809c52ad),
    f64::from_bits(0x3e21ee9ebdb4b1c4),
    f64::from_bits(0xbda8fae9be8838d4),
];

/// `ls_sincos(x) = (sin x, cos x)`: `loop1::sincos`, operation for operation. Panics where `!(|x| < 64)` (the
/// kernel executes `unreachable`; section 3 keeps every argument below `16`).
pub fn sincos(x: f64) -> (f64, f64) {
    sincos_with(x, &SC_C)
}

/// [`sincos`] with the cosine polynomial's constants given: plant P-LS7 passes one off by one bit.
pub fn sincos_with(x: f64, c: &[f64; 6]) -> (f64, f64) {
    if !(x.abs() < 64.0) {
        panic!("ls_sincos: |x| >= 64 or NaN (the kernel executes unreachable)");
    }
    let s = &SC_S;
    let n = (x * INVPIO2).round_ties_even();
    let r = x - n * PIO2_1;
    let w = n * PIO2_1T;
    let y0 = r - w;
    let y1 = (r - y0) - w;
    let z = y0 * y0;
    let v = z * y0;
    let q = s[1] + z * (s[2] + z * (s[3] + z * (s[4] + z * s[5])));
    let ks = y0 - ((z * (0.5 * y1 - v * q) - y1) - v * s[0]);
    let ww = z * z;
    let q = z * (c[0] + z * (c[1] + z * c[2])) + (ww * ww) * (c[3] + z * (c[4] + z * c[5]));
    let hz = 0.5 * z;
    let w1 = 1.0 - hz;
    let kcv = w1 + (((1.0 - w1) - hz) + (z * q - y0 * y1));
    match (n as i64) & 3 {
        0 => (ks, kcv),
        1 => (kcv, -ks),
        2 => (-ks, -kcv),
        _ => (-kcv, ks),
    }
}

// ------------------------------------------------------------------ the carried atan and atan2 (section 2)

const ATANHI: [f64; 4] = [
    f64::from_bits(0x3FDDAC670561BB4F),
    f64::from_bits(0x3FE921FB54442D18),
    f64::from_bits(0x3FEF730BD281F69B),
    f64::from_bits(0x3FF921FB54442D18),
];
const ATANLO: [f64; 4] = [
    f64::from_bits(0x3C7A2B7F222F65E2),
    f64::from_bits(0x3C81A62633145C07),
    f64::from_bits(0x3C7007887AF0CBBD),
    f64::from_bits(0x3C91A62633145C07),
];
const AT: [f64; 11] = [
    f64::from_bits(0x3FD555555555550D),
    f64::from_bits(0xBFC999999998EBC4),
    f64::from_bits(0x3FC24924920083FF),
    f64::from_bits(0xBFBC71C6FE231671),
    f64::from_bits(0x3FB745CDC54C206E),
    f64::from_bits(0xBFB3B0F2AF749A6D),
    f64::from_bits(0x3FB10D66A0D03D51),
    f64::from_bits(0xBFADDE2D52DEFD9A),
    f64::from_bits(0x3FA97B4B24760DEB),
    f64::from_bits(0xBFA2B4442C6A6C2F),
    f64::from_bits(0x3F90AD3AE322DA11),
];

/// fdlibm `s_atan.c`: `coarse::atan`, operation for operation.
pub fn atan(x: f64) -> f64 {
    let ax = x.abs();
    let neg = x < 0.0;
    if ax >= 7.378697629483821e19 {
        let z = ATANHI[3] + ATANLO[3];
        return if neg { -z } else { z };
    }
    let mut xx = x;
    let id: i32;
    if ax < 0.4375 {
        if ax < 1.862645149230957e-9 {
            return x;
        }
        id = -1;
    } else if ax < 1.1875 {
        if ax < 0.6875 {
            id = 0;
            xx = (2.0 * ax - 1.0) / (2.0 + ax);
        } else {
            id = 1;
            xx = (ax - 1.0) / (ax + 1.0);
        }
    } else if ax < 2.4375 {
        id = 2;
        xx = (ax - 1.5) / (1.0 + 1.5 * ax);
    } else {
        id = 3;
        xx = -1.0 / ax;
    }
    let z = xx * xx;
    let w = z * z;
    let s1 = z * (AT[0] + w * (AT[2] + w * (AT[4] + w * (AT[6] + w * (AT[8] + w * AT[10])))));
    let s2 = w * (AT[1] + w * (AT[3] + w * (AT[5] + w * (AT[7] + w * AT[9]))));
    if id < 0 {
        return xx - xx * (s1 + s2);
    }
    let i = id as usize;
    let r = ATANHI[i] - ((xx * (s1 + s2) - ATANLO[i]) - xx);
    if neg {
        -r
    } else {
        r
    }
}

/// `ls_atan2(y, x)` for `y >= +0`: `bk_trig::atan2_k`, operation for operation (SPEC_L2 section 1).
pub fn atan2(y: f64, x: f64) -> f64 {
    if y == 0.0 {
        return if x > 0.0 || (x == 0.0 && x.is_sign_positive()) { 0.0 } else { PI };
    }
    if x == 0.0 {
        return PIO2;
    }
    let iy = (((y.to_bits() >> 32) as u32) & 0x7fff_ffff) as i32;
    let ix = (((x.to_bits() >> 32) as u32) & 0x7fff_ffff) as i32;
    let k = (iy - ix) >> 20;
    let z = if k > 60 {
        PIO2 + 0.5 * PI_LO
    } else if x < 0.0 && k < -60 {
        0.0
    } else {
        atan((y / x).abs())
    };
    if x > 0.0 {
        z
    } else {
        PI - (z - PI_LO)
    }
}

// ------------------------------------------------------------------ the carried walk (section 2)

/// A complex number, with `holon_unify::lorentz::C`'s operations.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct Cx {
    pub re: f64,
    pub im: f64,
}

#[inline]
fn cx(re: f64, im: f64) -> Cx {
    Cx { re, im }
}
/// `(a, b) (c, d) = (a c - b d, a d + b c)`, `C::mul`.
#[inline]
pub fn cmul(a: Cx, b: Cx) -> Cx {
    Cx { re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re }
}
#[inline]
pub fn cadd(a: Cx, b: Cx) -> Cx {
    Cx { re: a.re + b.re, im: a.im + b.im }
}

/// A 2 by 2 complex matrix, row major, with `holon_unify::lorentz::M2`'s operations.
pub type M2 = [[Cx; 2]; 2];

const ONE: Cx = Cx { re: 1.0, im: 0.0 };
const ZERO: Cx = Cx { re: 0.0, im: 0.0 };
/// `-C::I` and `-C::ONE` as `Neg` gives them: the zero part negated too.
const NEG_I: Cx = Cx { re: -0.0, im: -1.0 };
const POS_I: Cx = Cx { re: 0.0, im: 1.0 };
const NEG_ONE: Cx = Cx { re: -1.0, im: -0.0 };

/// `M2::id()`.
pub const ID: M2 = [[ONE, ZERO], [ZERO, ONE]];

/// `M2::sigma(a)`.
pub fn sigma(a: usize) -> M2 {
    match a {
        0 => [[ZERO, ONE], [ONE, ZERO]],
        1 => [[ZERO, NEG_I], [POS_I, ZERO]],
        _ => [[ONE, ZERO], [ZERO, NEG_ONE]],
    }
}

/// `M2::mul`: each entry `(a_i0 b_0j) + (a_i1 b_1j)`, each complex product formed first.
pub fn mmul(a: &M2, b: &M2) -> M2 {
    let e = |i: usize, j: usize| cadd(cmul(a[i][0], b[0][j]), cmul(a[i][1], b[1][j]));
    [[e(0, 0), e(0, 1)], [e(1, 0), e(1, 1)]]
}

/// `M2::sc`: every entry times `c`.
pub fn msc(a: &M2, c: Cx) -> M2 {
    [[cmul(a[0][0], c), cmul(a[0][1], c)], [cmul(a[1][0], c), cmul(a[1][1], c)]]
}

/// `M2::add`.
pub fn madd(a: &M2, b: &M2) -> M2 {
    [[cadd(a[0][0], b[0][0]), cadd(a[0][1], b[0][1])], [cadd(a[1][0], b[1][0]), cadd(a[1][1], b[1][1])]]
}

/// `beat_list` (`list_id 0`) in matrix order: the frames `[2, 0, 1]`, `[1, 2, 0]`, `[0, 1, 2]`, each
/// `(o0, 0.5) (o1, 0.5) (o2, 1.0) (o1, 0.5) (o0, 0.5)`, as `(axis, alpha)`.
pub const BEAT: [(usize, f64); 15] = [
    (2, 0.5),
    (0, 0.5),
    (1, 1.0),
    (0, 0.5),
    (2, 0.5),
    (1, 0.5),
    (2, 0.5),
    (0, 1.0),
    (2, 0.5),
    (1, 0.5),
    (0, 0.5),
    (1, 0.5),
    (2, 1.0),
    (1, 0.5),
    (0, 0.5),
];

/// One sub-step at momentum component `c` (SPEC_HAND1 section 4.1, `order 0`):
/// `id.sc((cos, 0)).add(sigma(a).sc((0, -sin)))` with `(sin, cos) = ls_sincos(alpha c)`.
pub fn step(axis: usize, alpha: f64, c: f64) -> M2 {
    let (sn, cs) = sincos(alpha * c);
    madd(&msc(&ID, cx(cs, 0.0)), &msc(&sigma(axis), cx(0.0, -sn)))
}

/// The beat's matrix at `k` (SPEC_HAND1 section 4.2): `r = id`, then `r = r . step` in list order.
pub fn walk_matrix(k: [f64; 3]) -> M2 {
    let mut r = ID;
    for &(a, al) in BEAT.iter() {
        r = mmul(&r, &step(a, al, k[a]));
    }
    r
}

/// `vs_of` (SPEC_HAND1 section 4.3, step 2): `(v0, v1, v2, s)` with `U = s - i v . sigma`.
pub fn vs_of(m: &M2) -> [f64; 4] {
    let s = 0.5 * (m[0][0].re + m[1][1].re);
    let v0 = -0.5 * (m[0][1].im + m[1][0].im);
    let v1 = 0.5 * (m[1][0].re - m[0][1].re);
    let v2 = 0.5 * (m[1][1].im - m[0][0].im);
    [v0, v1, v2, s]
}

/// `ls_walk(k) = (v0, v1, v2, s)`.
pub fn walk(k: [f64; 3]) -> [f64; 4] {
    vs_of(&walk_matrix(k))
}

// ------------------------------------------------------------------ the gap (sections 1 and 3)

/// The grid's step, `2.0 * PI / 60.0`, computed once as written.
pub fn grid_step() -> f64 {
    (2.0 * PI) / 60.0
}

/// `c(j) = (-PI) + (f64(j) * (2.0 * PI / 60.0))`.
pub fn coord(j: usize) -> f64 {
    (-PI) + (j as f64 * grid_step())
}

/// `gfun(x) = (4.0 * (1.0 - cos x)) + (1.0 - cos 2x)`, both cosines by `ls_sincos`.
pub fn gfun(x: f64) -> f64 {
    let (_, cx) = sincos(x);
    let (_, c2x) = sincos(2.0 * x);
    (4.0 * (1.0 - cx)) + (1.0 - c2x)
}

/// The three table values at `k`: `S = s`, `VV = ((v0 v0) + (v1 v1)) + (v2 v2)`, `G = (gfun k1 + gfun k2) + gfun k3`.
pub fn table_at(k: [f64; 3]) -> [f64; 3] {
    let [v0, v1, v2, s] = walk(k);
    let vv = ((v0 * v0) + (v1 * v1)) + (v2 * v2);
    let g = (gfun(k[0]) + gfun(k[1])) + gfun(k[2]);
    [s, vv, g]
}

/// One point's gap from its table values at `mlam = lam / 3.0` (section 3): `m = mlam G`, `(sm, cm) = ls_sincos(m)`,
/// `a = S sm`, `sn = sqrt((a a) + VV)`, `cs = S cm`, `Phi = ls_atan2(sn, cs)`, `g = Phi` if `Phi <= PI - Phi`, else
/// `PI - Phi`.
#[inline]
pub fn gap(s: f64, vv: f64, g: f64, mlam: f64) -> f64 {
    let m = mlam * g;
    let (sm, cm) = sincos(m);
    let a = s * sm;
    let sn = ((a * a) + vv).sqrt();
    let cs = s * cm;
    let phi = atan2(sn, cs);
    if phi <= PI - phi {
        phi
    } else {
        PI - phi
    }
}

/// `ls_set_lambda`'s clamp: `lam` if `0.0 <= lam <= 1.0`, `1.0` if `lam > 1.0`, else `0.0` (a NaN gives `0.0`).
pub fn clamp_lambda(lam: f64) -> f64 {
    if lam > 1.0 {
        1.0
    } else if lam >= 0.0 {
        lam
    } else {
        0.0
    }
}

/// `ls_gap_at(k1, k2, k3, lam)`: one point's gap by section 3's operations at the clamped `lam`; `-1.0` unless every
/// `|k_a| <= 4.0` (amendment 1: a NaN gives `-1.0`).
pub fn gap_at(k1: f64, k2: f64, k3: f64, lam: f64) -> f64 {
    if !(k1.abs() <= 4.0) || !(k2.abs() <= 4.0) || !(k3.abs() <= 4.0) {
        return -1.0;
    }
    let [s, vv, g] = table_at([k1, k2, k3]);
    gap(s, vv, g, clamp_lambda(lam) / 3.0)
}

// ------------------------------------------------------------------ the nodes (section 6)

/// `gs = (sqrt 5 - 1) / 2`, `gc = sqrt gs`, `theta = ls_atan2(gs, gc)` (`NoLogAtOne.gs`, `gc`, `θn`).
pub fn golden() -> (f64, f64, f64) {
    let gs = (5.0f64.sqrt() - 1.0) / 2.0;
    let gc = gs.sqrt();
    (gs, gc, atan2(gs, gc))
}

/// `NoLogAtOne.orbitM` as `f64`: `0, 7/6, 5/2, 8/3, 16/3, 8, 6, 6, (6 - 4 gc) - 2 gs, (6 + 4 gc) - 2 gs`.
pub fn orbit_mass(o: usize) -> f64 {
    let (gs, gc, _) = golden();
    match o {
        0 => 0.0,
        1 => 7.0 / 6.0,
        2 => 5.0 / 2.0,
        3 => 8.0 / 3.0,
        4 => 16.0 / 3.0,
        5 => 8.0,
        6 | 7 => 6.0,
        8 => (6.0 - (4.0 * gc)) - (2.0 * gs),
        _ => (6.0 + (4.0 * gc)) - (2.0 * gs),
    }
}

/// One NODES row: the face cell and the line's index (for orbits 8 and 9 the nearest grid indices), the orbit, the
/// node's `k` (for orbits 0 to 7 the grid point's `c(i), c(j), c(l)`; for 8 and 9 the exact node), and for orbits 0
/// to 7 each component as a multiple `q` of `pi` (the exact node is `q pi`), else `None`.
#[derive(Clone, Copy, Debug)]
pub struct NodeRow {
    pub idx: [i32; 3],
    pub orbit: i32,
    pub k: [f64; 3],
    pub q: Option<[f64; 3]>,
}

/// The grid index of a node component `q pi`, `q` in `{0, +-1/3, +-2/3, 1, +-1/2}`: `30 + 30 q` mod 60.
fn grid_index(q: f64) -> usize {
    ((30.0 + 30.0 * q).round() as i64).rem_euclid(60) as usize
}

/// The 36 rows, in `NoLogAtOne.rep`'s orbit order and, within an orbit, in lexicographic order of `(k1, k2, k3)`.
pub fn node_rows() -> Vec<NodeRow> {
    let (_, _, theta) = golden();
    let mut rows = Vec::with_capacity(NROWS);
    let perms = |q: [f64; 3]| -> Vec<[f64; 3]> {
        let p = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
        p.iter().map(|o| [q[o[0]], q[o[1]], q[o[2]]]).collect()
    };
    let signs = |q: [f64; 3]| -> Vec<[f64; 3]> {
        let mut v = Vec::new();
        for sx in [1.0, -1.0] {
            for sy in [1.0, -1.0] {
                for sz in [1.0, -1.0] {
                    v.push([sx * q[0], sy * q[1], sz * q[2]]);
                }
            }
        }
        v
    };
    // the orbits of grid nodes, each as a set of multiples q of pi (pi and -pi are one point, taken as -pi = c(0))
    let grid_orbits: [Vec<[f64; 3]>; 8] = [
        vec![[0.0, 0.0, 0.0]],
        signs([1.0 / 3.0, 0.0, 0.0]).into_iter().flat_map(perms).collect(),
        signs([2.0 / 3.0, 0.0, 0.0]).into_iter().flat_map(perms).collect(),
        perms([1.0, 0.0, 0.0]),
        perms([1.0, 1.0, 0.0]),
        vec![[1.0, 1.0, 1.0]],
        signs([0.5, 0.5, 0.5]).into_iter().filter(|q| q[0] * q[1] * q[2] > 0.0).collect(),
        signs([0.5, 0.5, 0.5]).into_iter().filter(|q| q[0] * q[1] * q[2] < 0.0).collect(),
    ];
    for (o, set) in grid_orbits.iter().enumerate() {
        let mut pts: Vec<([usize; 3], [f64; 3])> = Vec::new();
        for q in set {
            let idx = [grid_index(q[0]), grid_index(q[1]), grid_index(q[2])];
            if !pts.iter().any(|(i, _)| *i == idx) {
                // the multiple as the grid point holds it: q = 1 is the point -pi
                let qq = [0, 1, 2].map(|a| if idx[a] == 0 { -1.0 } else { q[a] });
                pts.push((idx, qq));
            }
        }
        let mut pts: Vec<NodeRow> = pts
            .into_iter()
            .map(|(idx, q)| NodeRow {
                idx: [idx[0] as i32, idx[1] as i32, idx[2] as i32],
                orbit: o as i32,
                k: [coord(idx[0]), coord(idx[1]), coord(idx[2])],
                q: Some(q),
            })
            .collect();
        pts.sort_by(|a, b| a.k.partial_cmp(&b.k).unwrap());
        rows.extend(pts);
    }
    for (o, base) in [(8, theta), (9, PI - theta)] {
        let mut pts: Vec<NodeRow> = signs([base, base, base])
            .into_iter()
            .filter(|k| k[0] * k[1] * k[2] < 0.0)
            .map(|k| {
                let near = |x: f64| ((((x + PI) * 60.0) / (2.0 * PI)).round() as i64).rem_euclid(60) as i32;
                NodeRow { idx: [near(k[0]), near(k[1]), near(k[2])], orbit: o, k, q: None }
            })
            .collect();
        pts.sort_by(|a, b| a.k.partial_cmp(&b.k).unwrap());
        rows.extend(pts);
    }
    assert_eq!(rows.len(), NROWS);
    rows
}

/// The 36 rows' first 40 bytes each, as the module's data segment holds them (the rest of each row zero).
pub fn nodes_segment() -> Vec<u8> {
    let mut b = vec![0u8; NROWS * NODE_BYTES];
    for (r, row) in node_rows().iter().enumerate() {
        let o = r * NODE_BYTES;
        for (a, v) in row.idx.iter().enumerate() {
            b[o + 4 * a..o + 4 * a + 4].copy_from_slice(&v.to_le_bytes());
        }
        b[o + 12..o + 16].copy_from_slice(&row.orbit.to_le_bytes());
        for (a, v) in row.k.iter().enumerate() {
            b[o + 16 + 8 * a..o + 24 + 8 * a].copy_from_slice(&v.to_le_bytes());
        }
    }
    b
}

/// The closing strengths of section 7, each `(orbit, j, lam_c)` with `lam_c = (f64(j) * PI) / M_o`, in increasing
/// order: `pi/8`, `0.397241`, `pi/6`, `3pi/16`, `pi/4`, `0.794481`.
pub fn closings() -> Vec<(usize, usize, f64)> {
    let mut v: Vec<(usize, usize, f64)> =
        [(5, 1), (5, 2), (6, 1), (4, 1), (9, 1), (9, 2)].iter().map(|&(o, j)| (o, j, (j as f64 * PI) / orbit_mass(o))).collect();
    v.sort_by(|a, b| a.2.partial_cmp(&b.2).unwrap());
    v
}

// ---- double-double, Dekker's products (no fused multiply-add), for the rows' offsets (amendment 1 item 9) ----
pub fn two_sum(a: f64, b: f64) -> (f64, f64) {
    let s = a + b;
    let bb = s - a;
    (s, (a - (s - bb)) + (b - bb))
}
pub fn split(a: f64) -> (f64, f64) {
    let c = 134217729.0 * a;
    let hi = c - (c - a);
    (hi, a - hi)
}
pub fn two_prod(a: f64, b: f64) -> (f64, f64) {
    let p = a * b;
    let (ah, al) = split(a);
    let (bh, bl) = split(b);
    (p, ((ah * bh - p) + ah * bl + al * bh) + al * bl)
}
/// `|c - q pi|` for `q = num / den`, with `pi = PI + PI_LO`, to about `1e-32`.
pub fn offset(c: f64, num: f64, den: f64) -> f64 {
    // x = num pi as a double-double (num is 0, 1 or 2: num PI is exact)
    let (xh, xl) = (num * PI, num * PI_LO);
    // y = x / den: hi = xh / den, the remainder x - hi den, its quotient
    let hi = xh / den;
    let (ph, pl) = two_prod(hi, den);
    let (rh, rl) = two_sum(xh, -ph);
    let lo = ((rh + rl) - pl + xl) / den;
    // c - (hi + lo)
    let (dh, dl) = two_sum(c, -hi);
    (dh + (dl - lo)).abs()
}
/// A grid row's component as `num / den` of `pi`.
pub fn ratio(q: f64) -> (f64, f64) {
    for den in [1.0, 2.0, 3.0] {
        let n = (q * den).round();
        if ((n / den) - q).abs() < 1e-12 {
            return (n, den);
        }
    }
    panic!("ratio: {q}");
}

/// A row's `||k_row - k_n||_1` (amendment 1 item 9): for orbits 0 to 7 in double-double, for the `theta` rows `0`.
pub fn node_offset(r: &NodeRow) -> f64 {
    match r.q {
        Some(q) => (0..3)
            .map(|a| {
                let (n, d) = ratio(q[a]);
                offset(r.k[a], n, d)
            })
            .fold(0.0, |s, x| s + x),
        None => 0.0,
    }
}

// ------------------------------------------------------------------ STYLE and PAINT (section 8)

/// The defaults of STYLE slots 0 to 4: `SCALE`, `HMAX`, `CELL`, `FLASH`, `CONE`.
pub fn style_defaults() -> [f64; 5] {
    [1.0, 2.0, grid_step(), 0.35, 0.25]
}
/// The defaults of PAINT slots 0 to 3; slots 4 to 7 are zero.
pub const PAINT_DEFAULTS: [[u8; 4]; 4] = [[18, 22, 30, 255], [212, 154, 54, 255], [255, 255, 255, 255], [237, 233, 223, 255]];
pub const S_SCALE: usize = 0;
pub const S_HMAX: usize = 1;
pub const S_CELL: usize = 2;
pub const S_FLASH: usize = 3;
pub const S_CONE: usize = 4;

/// `clamp01` (section 2), as two comparisons.
pub fn clamp01(x: f64) -> f64 {
    if x > 1.0 {
        1.0
    } else if x > 0.0 {
        x
    } else {
        0.0
    }
}

/// FNV-1a 64 over bytes, from a running hash.
pub fn fnv(mut h: u64, bytes: &[u8]) -> u64 {
    for &b in bytes {
        h = (h ^ b as u64).wrapping_mul(0x0000_0100_0000_01b3);
    }
    h
}
pub const FNV0: u64 = 0xcbf2_9ce4_8422_2325;

// ------------------------------------------------------------------ the tier

/// The whole state of tier LANDSCAPE: its memory image.
pub struct Landscape {
    mem: Vec<u8>,
}

impl Default for Landscape {
    fn default() -> Self {
        Self::new()
    }
}

impl Landscape {
    /// The image before any call: zero but NODES's data segment (`regime = 0`).
    pub fn new() -> Landscape {
        let mut mem = vec![0u8; MEM_BYTES];
        mem[NODES..NODES + NROWS * NODE_BYTES].copy_from_slice(&nodes_segment());
        Landscape { mem }
    }

    #[inline]
    fn i32_at(&self, o: usize) -> i32 {
        i32::from_le_bytes(self.mem[o..o + 4].try_into().unwrap())
    }
    #[inline]
    fn set_i32(&mut self, o: usize, v: i32) {
        self.mem[o..o + 4].copy_from_slice(&v.to_le_bytes());
    }
    #[inline]
    fn f64_at(&self, o: usize) -> f64 {
        f64::from_le_bytes(self.mem[o..o + 8].try_into().unwrap())
    }
    #[inline]
    fn set_f64(&mut self, o: usize, v: f64) {
        self.mem[o..o + 8].copy_from_slice(&v.to_le_bytes());
    }

    // ---- regions, for the gates ------------------------------------------------------------------------------

    pub fn memory(&self) -> &[u8] {
        &self.mem
    }
    pub fn header_bytes(&self) -> &[u8] {
        &self.mem[HEADER..HEADER + HEADER_BYTES]
    }
    pub fn style_bytes(&self) -> &[u8] {
        &self.mem[STYLE..STYLE + 128]
    }
    pub fn paint_bytes(&self) -> &[u8] {
        &self.mem[PAINT..PAINT + 32]
    }
    pub fn nodes_bytes(&self) -> &[u8] {
        &self.mem[NODES..NODES + NROWS * NODE_BYTES]
    }
    pub fn nodeg_bytes(&self) -> &[u8] {
        &self.mem[NODEG..NODEG + NROWS * 8]
    }
    pub fn h_bytes(&self) -> &[u8] {
        &self.mem[HREG..HREG + N * N * 8]
    }
    pub fn depth_bytes(&self) -> &[u8] {
        &self.mem[DEPTH..DEPTH + N * N * 4]
    }
    /// The three table arrays, `S`, `VV`, `G`, each `216,000 x 8` bytes.
    pub fn table_bytes(&self) -> [&[u8]; 3] {
        [&self.mem[SREG..SREG + NT * 8], &self.mem[VVREG..VVREG + NT * 8], &self.mem[GREG..GREG + NT * 8]]
    }
    /// MARKS over `mark_count x 52` bytes.
    pub fn marks_bytes(&self) -> &[u8] {
        let n = self.ls_mark_count().clamp(0, MARKS_MAX as i32) as usize;
        &self.mem[MARKS..MARKS + n * MARK_BYTES]
    }
    pub fn regime(&self) -> i32 {
        self.i32_at(H_REGIME)
    }
    pub fn lam(&self) -> f64 {
        self.f64_at(H_LAM)
    }
    pub fn imin_jmin(&self) -> (i32, i32) {
        (self.i32_at(H_IMIN), self.i32_at(H_JMIN))
    }
    /// The table values of one grid point `t = (i 60 + j) 60 + l`.
    pub fn table_point(&self, t: usize) -> [f64; 3] {
        [self.f64_at(SREG + 8 * t), self.f64_at(VVREG + 8 * t), self.f64_at(GREG + 8 * t)]
    }
    /// NODES row `r` as the memory holds it: `(i, j, l, orbit)`, `k`, and `S, VV, G`.
    pub fn node(&self, r: usize) -> ([i32; 4], [f64; 3], [f64; 3]) {
        let o = NODES + NODE_BYTES * r;
        (
            [self.i32_at(o), self.i32_at(o + 4), self.i32_at(o + 8), self.i32_at(o + 12)],
            [self.f64_at(o + 16), self.f64_at(o + 24), self.f64_at(o + 32)],
            [self.f64_at(o + 40), self.f64_at(o + 48), self.f64_at(o + 56)],
        )
    }
    pub fn depth(&self, i: usize, j: usize) -> i32 {
        self.i32_at(DEPTH + 4 * (i * N + j))
    }

    // ---- the exports (section 9) -----------------------------------------------------------------------------

    /// `ls_table()`: the table once; at `regime = 0` it begins with `ls_style_reset`.
    pub fn ls_table(&mut self) {
        if self.regime() == 0 {
            self.ls_style_reset();
        }
        let cs: Vec<f64> = (0..N).map(coord).collect();
        for i in 0..N {
            for j in 0..N {
                for l in 0..N {
                    let t = (i * N + j) * N + l;
                    let [s, vv, g] = table_at([cs[i], cs[j], cs[l]]);
                    self.set_f64(SREG + 8 * t, s);
                    self.set_f64(VVREG + 8 * t, vv);
                    self.set_f64(GREG + 8 * t, g);
                }
            }
        }
        for r in 0..NROWS {
            let (_, k, _) = self.node(r);
            let [s, vv, g] = table_at(k);
            let o = NODES + NODE_BYTES * r;
            self.set_f64(o + 40, s);
            self.set_f64(o + 48, vv);
            self.set_f64(o + 56, g);
        }
        self.set_i32(H_REGIME, 1);
    }

    /// `ls_set_lambda(lam)`: stores the clamped strength.
    pub fn ls_set_lambda(&mut self, lam: f64) {
        self.set_f64(H_LAM, clamp_lambda(lam));
    }

    /// `ls_frame()`: `H` and `DEPTH` over the face, each node row's own gap, then the readouts.
    pub fn ls_frame(&mut self) {
        let mlam = self.lam() / 3.0;
        for i in 0..N {
            for j in 0..N {
                let origin = i == 30 && j == 30;
                let mut best = f64::INFINITY;
                let mut depth = -1i32;
                for l in 0..N {
                    if origin && l == 30 {
                        continue;
                    }
                    let t = (i * N + j) * N + l;
                    let [s, vv, g] = self.table_point(t);
                    let x = gap(s, vv, g, mlam);
                    if x < best {
                        best = x;
                        depth = l as i32;
                    }
                }
                self.set_f64(HREG + 8 * (i * N + j), best);
                self.set_i32(DEPTH + 4 * (i * N + j), depth);
            }
        }
        for r in 0..NROWS {
            let (_, _, [s, vv, g]) = self.node(r);
            let x = gap(s, vv, g, mlam);
            self.set_f64(NODEG + 8 * r, x);
        }
        let mut hmin = f64::INFINITY;
        let (mut imin, mut jmin) = (-1i32, -1i32);
        for i in 0..N {
            for j in 0..N {
                if i == 30 && j == 30 {
                    continue;
                }
                let h = self.f64_at(HREG + 8 * (i * N + j));
                if h < hmin {
                    hmin = h;
                    imin = i as i32;
                    jmin = j as i32;
                }
            }
        }
        self.set_f64(H_HMIN, hmin);
        self.set_i32(H_IMIN, imin);
        self.set_i32(H_JMIN, jmin);
        let h0 = self.f64_at(NODEG);
        self.set_f64(H_H0, h0);
        let mut nclose = 0;
        for r in 1..NROWS {
            if self.f64_at(NODEG + 8 * r) <= CLOSE_EPS {
                nclose += 1;
            }
        }
        self.set_i32(H_NCLOSE, nclose);
    }

    fn style(&self, s: usize) -> f64 {
        self.f64_at(STYLE + 8 * s)
    }
    fn paint(&self, s: usize) -> [u8; 4] {
        self.mem[PAINT + 4 * s..PAINT + 4 * s + 4].try_into().unwrap()
    }

    fn put_mark(&mut self, n: usize, inst: &Instance) {
        let mut b = Vec::with_capacity(MARK_BYTES);
        inst.pack_as(&mut b, false);
        self.mem[MARKS + n * MARK_BYTES..MARKS + (n + 1) * MARK_BYTES].copy_from_slice(&b);
    }

    /// `ls_marks() -> mark_count`: the land, the closings' flashes, light's own cone (section 8).
    pub fn ls_marks(&mut self) -> i32 {
        let scale = self.style(S_SCALE);
        let hmax = self.style(S_HMAX);
        let cell = self.style(S_CELL);
        let flash = self.style(S_FLASH);
        let cone = self.style(S_CONE);
        let p0 = self.paint(0);
        let p1 = self.paint(1);
        let mut n = 0usize;
        for i in 0..N {
            for j in 0..N {
                let h_ = self.f64_at(HREG + 8 * (i * N + j));
                let d = self.depth(i, j);
                let t = clamp01(h_ / (PI / 2.0)).sqrt();
                let h = hmax * t;
                let mut inst = Instance::new(
                    Kind::Box,
                    [(coord(i) * scale) as f32, (coord(j) * scale) as f32, (h / 2.0) as f32],
                    [cell as f32, cell as f32, h as f32],
                );
                inst.aux = [h_ as f32, (d as f64) as f32, 0.0];
                let ch = |c: usize| {
                    let b0 = p0[c] as f64;
                    let b1 = p1[c] as f64;
                    (b0 + (t * (b1 - b0))) as u32 as u8
                };
                inst.rgba = [ch(0), ch(1), ch(2), 255];
                self.put_mark(n, &inst);
                n += 1;
            }
        }
        let p2 = self.paint(2);
        for r in 1..NROWS {
            if self.f64_at(NODEG + 8 * r) <= CLOSE_EPS {
                let (idx, _, _) = self.node(r);
                let mut inst = Instance::new(
                    Kind::Sphere,
                    [(coord(idx[0] as usize) * scale) as f32, (coord(idx[1] as usize) * scale) as f32, (hmax + 0.5) as f32],
                    [flash as f32, 0.0, 0.0],
                );
                inst.rgba = [p2[0], p2[1], p2[2], 255];
                inst.variant = 0x30;
                inst.tag = 2;
                self.put_mark(n, &inst);
                n += 1;
            }
        }
        let p3 = self.paint(3);
        let mut inst = Instance::new(Kind::Sphere, [0.0, 0.0, 0.5], [cone as f32, 0.0, 0.0]);
        inst.rgba = [p3[0], p3[1], p3[2], 255];
        inst.tag = 1;
        inst.pin = true;
        self.put_mark(n, &inst);
        n += 1;
        self.set_i32(H_MARK_COUNT, n as i32);
        n as i32
    }

    pub fn ls_marks_ptr(&self) -> i32 {
        MARKS as i32
    }
    pub fn ls_mark_count(&self) -> i32 {
        self.i32_at(H_MARK_COUNT)
    }
    /// `ls_digest()`: FNV-1a 64 over MARKS `[0, mark_count x 52)`, then the header's bytes `[0, 48)`.
    pub fn ls_digest(&self) -> i64 {
        let h = fnv(FNV0, self.marks_bytes());
        fnv(h, &self.mem[HEADER..HEADER + DIGEST_HEADER]) as i64
    }
    pub fn ls_hmin(&self) -> f64 {
        self.f64_at(H_HMIN)
    }
    pub fn ls_h0(&self) -> f64 {
        self.f64_at(H_H0)
    }
    pub fn ls_nclose(&self) -> i32 {
        self.i32_at(H_NCLOSE)
    }
    /// `ls_h(i, j)`: `H` of a face cell, `-1.0` outside 0 to 59.
    pub fn ls_h(&self, i: i32, j: i32) -> f64 {
        if !(0..60).contains(&i) || !(0..60).contains(&j) {
            return -1.0;
        }
        self.f64_at(HREG + 8 * (i as usize * N + j as usize))
    }
    /// `ls_nodeg(r)`: a node row's own gap, `-1.0` outside 0 to 35.
    pub fn ls_nodeg(&self, r: i32) -> f64 {
        if !(0..36).contains(&r) {
            return -1.0;
        }
        self.f64_at(NODEG + 8 * r as usize)
    }
    pub fn ls_gap_at(&self, k1: f64, k2: f64, k3: f64, lam: f64) -> f64 {
        gap_at(k1, k2, k3, lam)
    }
    /// `ls_style(slot, v)`: one STYLE slot; a slot outside 0 to 15 is ignored.
    pub fn ls_style(&mut self, slot: i32, v: f64) {
        if (0..16).contains(&slot) {
            self.set_f64(STYLE + 8 * slot as usize, v);
        }
    }
    /// `ls_paint(slot, rgba)`: one PAINT slot, the four bytes little-endian; a slot outside 0 to 7 is ignored.
    pub fn ls_paint(&mut self, slot: i32, rgba: i32) {
        if (0..8).contains(&slot) {
            self.set_i32(PAINT + 4 * slot as usize, rgba);
        }
    }
    /// `ls_style_reset()`: STYLE's defaults and `0.0` in slots 5 to 15, and PAINT's defaults (amendment 1).
    pub fn ls_style_reset(&mut self) {
        let d = style_defaults();
        for s in 0..16 {
            self.set_f64(STYLE + 8 * s, if s < 5 { d[s] } else { 0.0 });
        }
        for s in 0..8 {
            let p = if s < 4 { PAINT_DEFAULTS[s] } else { [0; 4] };
            self.mem[PAINT + 4 * s..PAINT + 4 * s + 4].copy_from_slice(&p);
        }
    }
}

// ------------------------------------------------------------------ the floor's rule (G-LS6)

/// The eleven floor points `F_n` of G-LS6, each with its `P_n`: on the plane through `P_n = (1 - n/12) (pi/3, 0, 0) +
/// (n/12) (theta, -theta, theta)` across the segment, the least beat gap (`gap_at(.., 0.0)`) over the disc of radius
/// `0.15` on the square grid of step `0.005` (`a, b = i 0.005`, `i = -30 .. 30`, `a` the outer loop), axes from
/// `e_1`, `e_2` by Gram and Schmidt against the segment, ties to the first.
pub fn floor_points() -> Vec<([f64; 3], [f64; 3])> {
    let (_, _, theta) = golden();
    let a0 = [PI / 3.0, 0.0, 0.0];
    let b0 = [theta, -theta, theta];
    let dot = |x: [f64; 3], y: [f64; 3]| ((x[0] * y[0]) + (x[1] * y[1])) + (x[2] * y[2]);
    let unit = |x: [f64; 3]| {
        let n = dot(x, x).sqrt();
        [x[0] / n, x[1] / n, x[2] / n]
    };
    let d = unit([b0[0] - a0[0], b0[1] - a0[1], b0[2] - a0[2]]);
    let e1 = [1.0, 0.0, 0.0];
    let e2 = [0.0, 1.0, 0.0];
    let p1 = dot(e1, d);
    let u1 = unit([e1[0] - p1 * d[0], e1[1] - p1 * d[1], e1[2] - p1 * d[2]]);
    let q1 = dot(e2, d);
    let q2 = dot(e2, u1);
    let u2 = unit([e2[0] - q1 * d[0] - q2 * u1[0], e2[1] - q1 * d[1] - q2 * u1[1], e2[2] - q1 * d[2] - q2 * u1[2]]);
    let mut out = Vec::with_capacity(11);
    for n in 1..=11 {
        let t = n as f64 / 12.0;
        let p = [0, 1, 2].map(|c| (1.0 - t) * a0[c] + t * b0[c]);
        let mut best = f64::INFINITY;
        let mut at = p;
        for ia in -30i32..=30 {
            for ib in -30i32..=30 {
                let a = ia as f64 * 0.005;
                let b = ib as f64 * 0.005;
                if (a * a) + (b * b) > 0.15 * 0.15 {
                    continue;
                }
                let k = [0, 1, 2].map(|c| p[c] + a * u1[c] + b * u2[c]);
                let g = gap_at(k[0], k[1], k[2], 0.0);
                if g < best {
                    best = g;
                    at = k;
                }
            }
        }
        out.push((p, at));
    }
    out
}

// ------------------------------------------------------------------ the G-LS1 scripts (section 10)

/// The G-LS1 scripts, drawn from splitmix64 with seed 3.
pub mod pins {
    use super::Landscape;

    pub struct SplitMix(pub u64);
    impl SplitMix {
        pub fn next_u64(&mut self) -> u64 {
            self.0 = self.0.wrapping_add(0x9E37_79B9_7F4A_7C15);
            let mut z = self.0;
            z = (z ^ (z >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);
            z = (z ^ (z >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);
            z ^ (z >> 31)
        }
        /// The next 53 bits over `2^53`.
        pub fn u(&mut self) -> f64 {
            (self.next_u64() >> 11) as f64 / 9007199254740992.0
        }
        /// `floor(u m)`.
        pub fn pick(&mut self, m: i32) -> i32 {
            (self.u() * m as f64) as i32
        }
    }

    #[derive(Clone, Debug, PartialEq)]
    pub enum Call {
        Table,
        SetLambda(f64),
        Frame,
        Style(i32, f64),
        Paint(i32, i32),
        Marks,
    }

    /// One script: its calls and the 64 `ls_gap_at` points `(k1, k2, k3, lam)` read after every call.
    pub struct Script {
        pub calls: Vec<Call>,
        pub points: Vec<[f64; 4]>,
    }

    /// The 24 scripts (amendment 1: the 64 points are drawn after the script's calls, each `k_a = 8 (u - 0.5)` and
    /// `lam = u`, in that order).
    pub fn scripts() -> Vec<Script> {
        let mut r = SplitMix(3);
        let d = super::style_defaults();
        let mut out = Vec::with_capacity(24);
        for _ in 0..24 {
            let mut calls = vec![Call::Table];
            let n = 4 + r.pick(17);
            for _ in 0..n {
                match r.pick(6) {
                    0..=2 => {
                        calls.push(Call::SetLambda(r.u()));
                        calls.push(Call::Frame);
                    }
                    3 => {
                        let slot = r.pick(5);
                        calls.push(Call::Style(slot, d[slot as usize] * (0.5 + r.u())));
                    }
                    4 => {
                        let slot = r.pick(4);
                        calls.push(Call::Paint(slot, (r.next_u64() >> 32) as u32 as i32));
                    }
                    _ => calls.push(Call::Marks),
                }
            }
            let points = (0..64)
                .map(|_| {
                    let k1 = 8.0 * (r.u() - 0.5);
                    let k2 = 8.0 * (r.u() - 0.5);
                    let k3 = 8.0 * (r.u() - 0.5);
                    [k1, k2, k3, r.u()]
                })
                .collect();
            out.push(Script { calls, points });
        }
        out
    }

    /// Make one call; its result, if it has one, as text.
    pub fn apply(t: &mut Landscape, c: &Call) -> Option<String> {
        match *c {
            Call::Table => {
                t.ls_table();
                None
            }
            Call::SetLambda(x) => {
                t.ls_set_lambda(x);
                None
            }
            Call::Frame => {
                t.ls_frame();
                None
            }
            Call::Style(s, v) => {
                t.ls_style(s, v);
                None
            }
            Call::Paint(s, v) => {
                t.ls_paint(s, v);
                None
            }
            Call::Marks => Some(t.ls_marks().to_string()),
        }
    }
}
