//! The referee for kernel tier A1, acuity on the kernel (`engine/kernel/SPEC_A1.md`, FROZEN 2026-12-04), written from the
//! spec alone. Section numbers and step names (F1..F5, M0..M8, L1..L4, AG0..AG12) are the spec's.
//!
//! The post-pass reads the frozen draw buffer (`draw::Draw::bytes`, `draw::Draw::rows`) and a camera block, and writes a new
//! buffer (`AcuFrame::bytes`), a new row table (`AcuFrame::rows`) and a 0x50-byte certificate (`AcuFrame::cert`).
//!
//! Operation order is binding. Every f64 expression below is written with explicit parentheses in the order of the spec; no
//! `mul_add` and no reordering appear in the per-mark path (the double-double code of the table generator and of
//! [`outside_proof`] uses `mul_add` because the spec asks for it there, and does not feed any kernel-compared value
//! except the generated table).

use crate::draw::{fold, Row, BASIS, RECORD};
use holon_draw::Camera;
use std::sync::OnceLock;

// ---- addresses (section 1) --------------------------------------------------------------------------------------------

pub const ACUBUF: u32 = 0x226_0000;
pub const ACUCAM: u32 = 0x25A_0000;
pub const ACUCERT: u32 = 0x25A_0200;
pub const ACUTHR: u32 = 0x25A_0400;
pub const ACUTAB: u32 = 0x25A_1000;
/// The end of the A1 region (603 pages).
pub const ACU_END: u32 = 0x25B_0000;
pub const CAM_BYTES: usize = 0x180;
pub const CERT_BYTES: usize = 0x50;
pub const ACU_ROW_BYTES: usize = 24;
/// Input rows A1 accepts (`DRAW_ROWS > 64` refuses, status 4).
pub const ROWS_IN_MAX: usize = 64;
/// Tiles in the camera block's table.
pub const TILES_MAX: usize = 4;

/// `U = 2^-48` and `V32 = 2^-20` (M4).
fn pow2(e: i32) -> f64 {
    f64::from_bits(((1023 + e) as u64) << 52)
}
fn guard_u() -> f64 {
    pow2(-48)
}
fn guard_v32() -> f64 {
    pow2(-20)
}
/// `SQRT2 = 0x1.6a09e667f3bcdp+0` (M3, Glyph).
fn sqrt2_const() -> f64 {
    f64::from_bits(0x3FF6_A09E_667F_3BCD)
}

/// The finiteness test of R10: `x - x != 0` is true for NaN and for both infinities.
#[inline]
fn nf(x: f64) -> bool {
    x - x != 0.0
}

// ---- the camera block (section 1) -------------------------------------------------------------------------------------

#[derive(Clone, Debug, PartialEq)]
pub struct AcuCam {
    pub enable: i32,
    pub cull: i32,
    pub m: [f64; 16],
    pub width: f64,
    pub height: f64,
    pub scale: f64,
    pub focus: [f64; 3],
    pub eps_px: f64,
    pub wnear: f64,
    pub margin_px: f64,
    pub tiles: Vec<(u64, [f64; 3])>,
}

impl AcuCam {
    /// The 0x180 bytes the host writes at `ACUCAM`. `ntile` is `tiles.len()` (so a gate can write `ntile = 5` to test the
    /// refusal); only the first four tiles have room in the block.
    pub fn block(&self) -> [u8; CAM_BYTES] {
        // one writer for the referee and the shipped wasm (`hl_acucam`)
        holon_draw_ladder::acu::write_block(&holon_draw_ladder::acu::Fields {
            enable: self.enable,
            cull: self.cull,
            m: &self.m,
            width: self.width,
            height: self.height,
            scale: self.scale,
            focus: self.focus,
            eps_px: self.eps_px,
            wnear: self.wnear,
            margin_px: self.margin_px,
            tiles: &self.tiles,
        })
    }

    /// The block for a `holon_draw::Camera`, with `enable = 1`.
    pub fn from_camera(c: &Camera, wnear: f64, eps_px: f64, margin_px: f64, cull: i32, tiles: &[(u64, [f64; 3])]) -> AcuCam {
        AcuCam {
            enable: 1,
            cull,
            m: c.m,
            width: c.width,
            height: c.height,
            scale: c.scale,
            focus: c.focus,
            eps_px,
            wnear,
            margin_px,
            tiles: tiles.to_vec(),
        }
    }

    /// The origin of tile `id`: the first table entry with that id, else `(0, 0, 0)`.
    pub fn origin_of(&self, id: u64) -> [f64; 3] {
        self.tiles.iter().take(TILES_MAX).find(|t| t.0 == id).map(|t| t.1).unwrap_or([0.0; 3])
    }
}

// ---- frame constants (F1..F5) -----------------------------------------------------------------------------------------

/// Which row of `m` supplies `u_ax` for plane `k` (the "axis row" column of F3).
pub const PLANE_AX: [usize; 6] = [2, 0, 0, 1, 1, 2];

#[derive(Clone, Debug)]
pub struct FrameConsts {
    /// F1.
    pub wf: f64,
    /// F2.
    pub gw: f64,
    /// F3 normals, `k = 0..5` = near, left, right, bottom, top, far.
    pub nrm: [[f64; 3]; 6],
    /// F3 `N_k`.
    pub nk: [f64; 6],
    /// F4.
    pub mpx: f64,
    pub mn: f64,
}

/// F1..F5. `Err(status)` is the certificate status of a refusal (1, 2 or 3; status 4 is the row count, tested in
/// [`acuity_apply`]).
pub fn frame_consts(cam: &AcuCam) -> Result<FrameConsts, u32> {
    if cam.enable != 1 {
        return Err(1);
    }
    if cam.tiles.len() > TILES_MAX {
        return Err(3);
    }
    let m = &cam.m;
    let fin_bad = m.iter().any(|&x| nf(x))
        || nf(cam.width)
        || nf(cam.height)
        || nf(cam.scale)
        || cam.focus.iter().any(|&x| nf(x))
        || nf(cam.eps_px)
        || nf(cam.wnear)
        || nf(cam.margin_px);
    if fin_bad {
        return Err(2);
    }
    if cam.width <= 0.0 || cam.height <= 0.0 || cam.scale <= 0.0 || cam.eps_px <= 0.0 || cam.wnear <= 0.0 || cam.margin_px < 0.0 {
        return Err(2);
    }
    if cam.cull != 0 && cam.cull != 1 {
        return Err(2);
    }
    let f = cam.focus;
    // F1
    let wf = ((m[12] * f[0] + m[13] * f[1]) + m[14] * f[2]) + m[15];
    if wf <= 0.0 {
        return Err(2);
    }
    // F2
    let gw = ((m[12] * m[12] + m[13] * m[13]) + m[14] * m[14]).sqrt();
    // F3
    let nrm = [
        [m[12] + m[8], m[13] + m[9], m[14] + m[10]],
        [m[12] + m[0], m[13] + m[1], m[14] + m[2]],
        [m[12] - m[0], m[13] - m[1], m[14] - m[2]],
        [m[12] + m[4], m[13] + m[5], m[14] + m[6]],
        [m[12] - m[4], m[13] - m[5], m[14] - m[6]],
        [m[12] - m[8], m[13] - m[9], m[14] - m[10]],
    ];
    let mut nk = [0.0f64; 6];
    for k in 0..6 {
        let n = nrm[k];
        nk[k] = ((n[0] * n[0] + n[1] * n[1]) + n[2] * n[2]).sqrt();
        if nk[k] == 0.0 {
            return Err(2);
        }
    }
    // F4
    let mn = if cam.width < cam.height { cam.width } else { cam.height };
    let mpx = (2.0 * cam.margin_px) / mn;
    Ok(FrameConsts { wf, gw, nrm, nk, mpx, mn })
}

// ---- the level tables (section 3), double-double series --------------------------------------------------------------

#[derive(Clone, Copy, Debug)]
struct Dd {
    hi: f64,
    lo: f64,
}

fn two_sum(a: f64, b: f64) -> (f64, f64) {
    let s = a + b;
    let bb = s - a;
    let e = (a - (s - bb)) + (b - bb);
    (s, e)
}
fn quick_two_sum(a: f64, b: f64) -> (f64, f64) {
    let s = a + b;
    (s, b - (s - a))
}
fn two_prod(a: f64, b: f64) -> (f64, f64) {
    let p = a * b;
    (p, a.mul_add(b, -p))
}
fn dd(x: f64) -> Dd {
    Dd { hi: x, lo: 0.0 }
}
fn dd_add(a: Dd, b: Dd) -> Dd {
    let (s1, s2) = two_sum(a.hi, b.hi);
    let (t1, t2) = two_sum(a.lo, b.lo);
    let s2 = s2 + t1;
    let (s1, s2) = quick_two_sum(s1, s2);
    let s2 = s2 + t2;
    let (hi, lo) = quick_two_sum(s1, s2);
    Dd { hi, lo }
}
fn dd_neg(a: Dd) -> Dd {
    Dd { hi: -a.hi, lo: -a.lo }
}
fn dd_sub(a: Dd, b: Dd) -> Dd {
    dd_add(a, dd_neg(b))
}
fn dd_mul(a: Dd, b: Dd) -> Dd {
    let (p1, p2) = two_prod(a.hi, b.hi);
    let p2 = p2 + (a.hi * b.lo + a.lo * b.hi);
    let (hi, lo) = quick_two_sum(p1, p2);
    Dd { hi, lo }
}
fn dd_mul_f(a: Dd, b: f64) -> Dd {
    let (p1, p2) = two_prod(a.hi, b);
    let p2 = p2 + a.lo * b;
    let (hi, lo) = quick_two_sum(p1, p2);
    Dd { hi, lo }
}
fn dd_div(a: Dd, b: Dd) -> Dd {
    let q1 = a.hi / b.hi;
    let r = dd_sub(a, dd_mul_f(b, q1));
    let q2 = r.hi / b.hi;
    let r = dd_sub(r, dd_mul_f(b, q2));
    let q3 = r.hi / b.hi;
    let (q1, q2) = quick_two_sum(q1, q2);
    dd_add(Dd { hi: q1, lo: q2 }, dd(q3))
}
fn dd_sqrt(a: Dd) -> Dd {
    if a.hi == 0.0 {
        return dd(0.0);
    }
    let x = a.hi.sqrt();
    let (p, e) = two_prod(x, x);
    let diff = dd_sub(a, Dd { hi: p, lo: e });
    dd_add(dd(x), dd(diff.hi / (2.0 * x)))
}
/// `sin(y)` for `|y| < 0.5` by the Taylor series, 16 terms: term_k = -term_{k-1} y^2 / ((2k)(2k+1)).
fn dd_sin(y: Dd) -> Dd {
    let y2 = dd_mul(y, y);
    let mut term = y;
    let mut sum = y;
    for k in 1..=16u32 {
        let d = ((2 * k) * (2 * k + 1)) as f64;
        term = dd_neg(dd_div(dd_mul(term, y2), dd(d)));
        sum = dd_add(sum, term);
    }
    sum
}
/// `pi` as a double-double: the two f64 whose sum is `pi` to 106 bits.
fn dd_pi() -> Dd {
    Dd { hi: f64::from_bits(0x4009_21FB_5444_2D18), lo: f64::from_bits(0x3CA1_A626_3314_5C07) }
}
/// A double-double rounded once to f64.
fn round1(a: Dd) -> f64 {
    a.hi + a.lo
}
/// `2 sin(arg)^2` as a double-double.
fn two_sin_sq(arg: Dd) -> Dd {
    let s = dd_sin(arg);
    dd_mul_f(dd_mul(s, s), 2.0)
}

/// Sides per level (section 3): tube, capsule, sphere, disc; capsule cap rings; arc body segments.
pub const TUBE_N: [u32; 4] = [8, 20, 48, 96];
pub const SPHERE_N: [u32; 4] = [10, 28, 64, 128];
pub const DISC_N: [u32; 4] = [24, 48, 96, 192];
pub const CAP_RINGS: [u32; 4] = [3, 5, 12, 24];
pub const ARC_SEGS: [u32; 4] = [16, 32, 64, 128];

/// The generated tables: `t[class][level]` is `T`, `s[class][level]` the shortfall fraction, `cb[level]` is `2 n_b^2`.
#[derive(Clone, Debug, PartialEq)]
pub struct AcuTables {
    pub t: [[f64; 4]; 4],
    pub s: [[f64; 4]; 4],
    pub cb: [f64; 4],
}

/// The tables from a double-double Taylor series of `sin` (no libm). `s` is `2 sin^2(arg)` per class, rounded once to f64
/// from the double-double; `t` is `2 / s` formed in double-double from the same `s` and rounded once.
pub fn tables() -> AcuTables {
    let pi = dd_pi();
    let sqrt2 = dd_sqrt(dd(2.0));
    let mut t = [[0.0f64; 4]; 4];
    let mut s = [[0.0f64; 4]; 4];
    for cls in 0..4usize {
        for l in 0..4usize {
            let sdd = match cls {
                0 | 2 => {
                    let n = if cls == 0 { TUBE_N[l] } else { DISC_N[l] };
                    // arg = pi / (2 n)
                    two_sin_sq(dd_div(pi, dd((2 * n) as f64)))
                }
                1 => {
                    let n = SPHERE_N[l];
                    // arg = sqrt(2) pi / (2 n)
                    two_sin_sq(dd_div(dd_mul(sqrt2, pi), dd((2 * n) as f64)))
                }
                _ => {
                    // x = sqrt((pi/n)^2 + (pi/(4 rings))^2), arg = x / 2
                    let a = dd_div(pi, dd(TUBE_N[l] as f64));
                    let b = dd_div(pi, dd((4 * CAP_RINGS[l]) as f64));
                    let x = dd_sqrt(dd_add(dd_mul(a, a), dd_mul(b, b)));
                    two_sin_sq(dd_mul_f(x, 0.5))
                }
            };
            s[cls][l] = round1(sdd);
            t[cls][l] = round1(dd_div(dd(2.0), sdd));
        }
    }
    let mut cb = [0.0f64; 4];
    for l in 0..4 {
        cb[l] = (2 * ARC_SEGS[l] * ARC_SEGS[l]) as f64;
    }
    AcuTables { t, s, cb }
}

fn tabs() -> &'static AcuTables {
    static T: OnceLock<AcuTables> = OnceLock::new();
    T.get_or_init(tables)
}

impl AcuTables {
    /// The 0x120 bytes of the data segment at `ACUTHR`: `t[class][level]` (16 f64, index `4 class + level`) at `+0x00`,
    /// `s` (16 f64) at `+0x80`, `cb` (4 f64) at `+0x100`.
    pub fn to_bytes(&self) -> Vec<u8> {
        let mut v = Vec::with_capacity(0x120);
        for c in 0..4 {
            for l in 0..4 {
                v.extend_from_slice(&self.t[c][l].to_le_bytes());
            }
        }
        for c in 0..4 {
            for l in 0..4 {
                v.extend_from_slice(&self.s[c][l].to_le_bytes());
            }
        }
        for l in 0..4 {
            v.extend_from_slice(&self.cb[l].to_le_bytes());
        }
        v
    }
}

/// The text of `engine/kernel/wip/kernel-d1/ba_table_acu.wat`: a comment line and one data segment at `ACUTHR`.
pub fn table_fragment(t: &AcuTables) -> String {
    let mut s = String::new();
    s.push_str(";; generated by holon-kernel-ref examples/pinacu.rs (acuity::tables, double-double series of sin, no libm): A1 level tables at ACUTHR 0x25A0400, f64 little-endian: T[class*4+level] at +0x00, s[class*4+level] at +0x80, CB[level] at +0x100\n");
    s.push_str("(data (i32.const 0x25A0400) \"");
    for b in t.to_bytes() {
        s.push_str(&format!("\\{:02x}", b));
    }
    s.push_str("\")\n");
    s
}

// ---- level selection (section 3) --------------------------------------------------------------------------------------

/// L1: the level of a non-arc mark of girth `g` pixels, class `cls`, at `eps`: the first `L` of 0, 1, 2 with `g <= T[cls][L] eps`
/// (`lim` is one f64 product), else 3.
pub fn pick_level(t: &AcuTables, cls: usize, g: f64, eps: f64) -> u8 {
    for l in 0..3usize {
        let lim = t.t[cls][l] * eps;
        if g <= lim {
            return l as u8;
        }
    }
    3
}

/// L4, non-arc: `err = (G * 0.5) s[cls][level]`.
pub fn level_err(t: &AcuTables, cls: usize, g: f64, level: u8) -> f64 {
    (g * 0.5) * t.s[cls][level as usize]
}

/// L2: `e_L = ((G * 0.5) s[cls][L]) + (S / CB[L])`.
pub fn arc_e(t: &AcuTables, cls: usize, g: f64, s_big: f64, l: usize) -> f64 {
    ((g * 0.5) * t.s[cls][l]) + (s_big / t.cb[l])
}

/// L2: the first `L` with `e_L <= eps`, or 3 if none; with the error of the level chosen.
pub fn arc_level(t: &AcuTables, cls: usize, g: f64, s_big: f64, eps: f64) -> (u8, f64) {
    for l in 0..4usize {
        let e = arc_e(t, cls, g, s_big, l);
        if e <= eps {
            return (l as u8, e);
        }
    }
    (3, arc_e(t, cls, g, s_big, 3))
}

/// The class of a mark (section 3 "Class of a mark"); `None` for an unlevelled kind.
pub fn class_of(kind: u8, variant: u8) -> Option<usize> {
    match kind {
        8 => Some(0),
        4 => Some(2),
        10 if variant & 0x0F == 0 => Some(2),
        7 => Some(1),
        2 | 3 => Some(if variant & 2 != 0 { 3 } else { 0 }),
        _ => None,
    }
}

// ---- per mark (M0..M8) ------------------------------------------------------------------------------------------------

#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Verdict {
    /// Culled by the near plane (needs `cull = 1` and `tag == 0`).
    Behind,
    /// Culled by a side plane or the far plane.
    Off,
    /// Emitted. `outside`: a culling plane exists but the mark is kept (tagged, or `cull = 0`), at level 0, in no maximum.
    Keep { level: u8, err: f64, reach_px: f64, centre_behind: bool, outside: bool, nonfinite: bool },
}

fn f32at(r: &[u8; RECORD], o: usize) -> f64 {
    f64::from(f32::from_le_bytes([r[o], r[o + 1], r[o + 2], r[o + 3]]))
}
fn rec_pos(r: &[u8; RECORD]) -> [f64; 3] {
    [f32at(r, 0), f32at(r, 4), f32at(r, 8)]
}
fn rec_size(r: &[u8; RECORD]) -> [f64; 3] {
    [f32at(r, 12), f32at(r, 16), f32at(r, 20)]
}
fn rec_aux(r: &[u8; RECORD]) -> [f64; 3] {
    [f32at(r, 24), f32at(r, 28), f32at(r, 32)]
}
fn rec_tag(r: &[u8; RECORD]) -> u32 {
    u32::from_le_bytes([r[44], r[45], r[46], r[47]])
}

/// M3: the bound `B` (world units), from the widened record fields.
fn bound_b(kind: u8, variant: u8, size: [f64; 3], pos: [f64; 3], aux: [f64; 3]) -> f64 {
    let (s0, s1, s2) = (size[0], size[1], size[2]);
    let own = match kind {
        1 | 9 => ((s0 * s0 + s1 * s1) + s2 * s2).sqrt() * 0.5,
        2 | 3 => s0.abs() * 0.5,
        4 => s0.abs(),
        5 | 6 => (((s0 * s0) * 0.25 + (s1 * s1) * 0.25) + s2 * s2).sqrt(),
        7 => {
            let mut m = s0.abs();
            if s1.abs() > m {
                m = s1.abs();
            }
            if s2.abs() > m {
                m = s2.abs();
            }
            m
        }
        8 => s0.abs(),
        10 => {
            if variant & 0x0F != 0 {
                s0.abs() * sqrt2_const()
            } else {
                s0.abs()
            }
        }
        _ => 0.0,
    };
    if kind == 2 || kind == 3 || kind == 8 {
        let d0 = aux[0] - pos[0];
        let d1 = aux[1] - pos[1];
        let d2 = aux[2] - pos[2];
        let mut l = ((d0 * d0 + d1 * d1) + d2 * d2).sqrt();
        if kind == 3 {
            let alt = 0.5 * l + (s1 * s1 + s2 * s2).sqrt();
            if alt > l {
                l = alt;
            }
        }
        own + l
    } else {
        own
    }
}

/// The clip components and magnitudes (M2) of a world position `p` (tile origin already added).
fn clip_of(m: &[f64; 16], p: [f64; 3]) -> ([f64; 4], [f64; 4]) {
    let mut c = [0.0f64; 4];
    let mut u = [0.0f64; 4];
    for r in 0..4 {
        c[r] = ((m[4 * r] * p[0] + m[4 * r + 1] * p[1]) + m[4 * r + 2] * p[2]) + m[4 * r + 3];
        u[r] = (((m[4 * r] * p[0]).abs() + (m[4 * r + 1] * p[1]).abs()) + (m[4 * r + 2] * p[2]).abs()) + m[4 * r + 3].abs();
    }
    (c, u)
}

/// The plane value `s_k` from the clip components (F3).
fn plane_value(k: usize, c: &[f64; 4]) -> f64 {
    match k {
        0 => c[3] + c[2],
        1 => c[3] + c[0],
        2 => c[3] - c[0],
        3 => c[3] + c[1],
        4 => c[3] - c[1],
        _ => c[3] - c[2],
    }
}

/// M0..M8 for one record. `kind` is the kind of the record's ROW; `origin` the tile's origin.
pub fn mark_verdict(cam: &AcuCam, fc: &FrameConsts, kind: u8, origin: [f64; 3], rec: &[u8; RECORD]) -> Verdict {
    let pos = rec_pos(rec);
    let size = rec_size(rec);
    let aux = rec_aux(rec);
    let tag = rec_tag(rec);
    let variant = rec[51];
    // M0
    if pos.iter().chain(size.iter()).chain(aux.iter()).any(|&x| nf(x)) {
        return Verdict::Keep { level: 0, err: 0.0, reach_px: 0.0, centre_behind: false, outside: false, nonfinite: true };
    }
    // M1
    let p = [origin[0] + pos[0], origin[1] + pos[1], origin[2] + pos[2]];
    // M2
    let (c, u) = clip_of(&cam.m, p);
    // M3
    let b = bound_b(kind, variant, size, pos, aux);
    // M4
    let wmax = c[3] + (b * fc.gw);
    let wmc = if wmax > 0.0 { wmax } else { 0.0 };
    let mut cut: Option<usize> = None;
    for k in 0..6usize {
        let s_k = plane_value(k, &c);
        let mut t = b * fc.nk[k];
        if (1..=4).contains(&k) {
            t = t + (fc.mpx * wmc);
        }
        let v = s_k + t;
        let ua = u[3] + u[PLANE_AX[k]];
        let g = (guard_u() * (ua + t)) + (guard_v32() * ua);
        if v + g < 0.0 {
            cut = Some(k);
            break;
        }
    }
    if let Some(k) = cut {
        if cam.cull == 1 && tag == 0 {
            return if k == 0 { Verdict::Behind } else { Verdict::Off };
        }
        return Verdict::Keep { level: 0, err: 0.0, reach_px: 0.0, centre_behind: false, outside: true, nonfinite: false };
    }
    let centre_behind = c[3] <= 0.0;
    // M6
    let wlo = c[3] - (b * fc.gw);
    let w_use = if wlo > cam.wnear { wlo } else { cam.wnear };
    // M5
    let reach_px = ((b * cam.scale) * fc.wf) / w_use;
    // M8: unlevelled kinds
    let cls = match class_of(kind, variant) {
        Some(c) => c,
        None => return Verdict::Keep { level: 0, err: 0.0, reach_px, centre_behind, outside: false, nonfinite: false },
    };
    // M7
    let rho = match kind {
        7 => {
            let mut m = size[0].abs();
            if size[1].abs() > m {
                m = size[1].abs();
            }
            if size[2].abs() > m {
                m = size[2].abs();
            }
            m
        }
        2 | 3 => size[0].abs() * 0.5,
        _ => size[0].abs(),
    };
    let g = (((2.0 * rho) * cam.scale) * fc.wf) / w_use;
    let t = tabs();
    let eps = cam.eps_px;
    let mut level: u8;
    let mut err: f64;
    if kind == 3 {
        let h = (size[1] * size[1] + size[2] * size[2]).sqrt();
        let q = (cam.scale * fc.wf) / w_use;
        let s_big = h * q;
        let r = arc_level(t, cls, g, s_big, eps);
        level = r.0;
        err = r.1;
        if centre_behind {
            // L3
            level = 3;
            err = arc_e(t, cls, g, s_big, 3);
        }
    } else {
        level = pick_level(t, cls, g, eps);
        if centre_behind {
            level = 3;
        }
        err = level_err(t, cls, g, level);
    }
    Verdict::Keep { level, err, reach_px, centre_behind, outside: false, nonfinite: false }
}

// ---- the frame (sections 4, 6, 7) -------------------------------------------------------------------------------------

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct AcuRow {
    pub tile: u64,
    pub first: u32,
    pub count: u32,
    pub kind: u8,
    pub pinned: u8,
    pub coarse: u8,
    pub level: u8,
}

impl AcuRow {
    /// `layer` 0 @16, `screen` 0 @17, `kind` @18, `pinned` @19, `coarse` @20, `level` @21, pad zero.
    pub fn to_bytes(&self) -> [u8; ACU_ROW_BYTES] {
        let mut b = [0u8; ACU_ROW_BYTES];
        b[0..8].copy_from_slice(&self.tile.to_le_bytes());
        b[8..12].copy_from_slice(&self.first.to_le_bytes());
        b[12..16].copy_from_slice(&self.count.to_le_bytes());
        b[18] = self.kind;
        b[19] = self.pinned;
        b[20] = self.coarse;
        b[21] = self.level;
        b
    }
}

#[derive(Clone, Debug)]
pub struct AcuFrame {
    pub rows: Vec<AcuRow>,
    /// `ACUBUF[0, emitted * 52)`.
    pub bytes: Vec<u8>,
    /// The 0x50 certificate bytes (section 6).
    pub cert: [u8; CERT_BYTES],
}

impl AcuFrame {
    pub fn emitted(&self) -> u32 {
        (self.bytes.len() / RECORD) as u32
    }
    /// `ACUTAB[0, rows * 24)`.
    pub fn rows_bytes(&self) -> Vec<u8> {
        self.rows.iter().flat_map(|r| r.to_bytes()).collect()
    }
    pub fn err_max(&self) -> f64 {
        f64::from_le_bytes(self.cert[0..8].try_into().unwrap())
    }
    pub fn excess(&self) -> f64 {
        f64::from_le_bytes(self.cert[8..16].try_into().unwrap())
    }
    pub fn reach_px_max(&self) -> f64 {
        f64::from_le_bytes(self.cert[16..24].try_into().unwrap())
    }
    /// The u32 certificate field at byte offset `off`.
    pub fn cert_u32(&self, off: usize) -> u32 {
        u32::from_le_bytes(self.cert[off..off + 4].try_into().unwrap())
    }
}

#[derive(Default)]
struct Cert {
    err_max: f64,
    reach_px_max: f64,
    input: u32,
    emitted: u32,
    culled_off: u32,
    culled_behind: u32,
    outside_kept: u32,
    behind_kept: u32,
    over_eps: u32,
    level: [u32; 4],
    rows_out: u32,
    nonfinite: u32,
}

fn cert_bytes(c: &Cert, status: u32, eps: f64) -> [u8; CERT_BYTES] {
    let mut b = [0u8; CERT_BYTES];
    let excess = if c.err_max > eps { c.err_max - eps } else { 0.0 };
    b[0..8].copy_from_slice(&c.err_max.to_le_bytes());
    b[8..16].copy_from_slice(&excess.to_le_bytes());
    b[16..24].copy_from_slice(&c.reach_px_max.to_le_bytes());
    b[0x18..0x1C].copy_from_slice(&status.to_le_bytes());
    b[0x1C..0x20].copy_from_slice(&c.input.to_le_bytes());
    b[0x20..0x24].copy_from_slice(&c.emitted.to_le_bytes());
    b[0x24..0x28].copy_from_slice(&c.culled_off.to_le_bytes());
    b[0x28..0x2C].copy_from_slice(&c.culled_behind.to_le_bytes());
    b[0x2C..0x30].copy_from_slice(&c.outside_kept.to_le_bytes());
    b[0x30..0x34].copy_from_slice(&c.behind_kept.to_le_bytes());
    b[0x34..0x38].copy_from_slice(&c.over_eps.to_le_bytes());
    for l in 0..4 {
        b[0x38 + 4 * l..0x3C + 4 * l].copy_from_slice(&c.level[l].to_le_bytes());
    }
    b[0x48..0x4C].copy_from_slice(&c.rows_out.to_le_bytes());
    b[0x4C..0x50].copy_from_slice(&c.nonfinite.to_le_bytes());
    b
}

/// The certificate after a refusal: `status` set, every counter and maximum zero (section 7).
pub fn refusal_cert(status: u32) -> [u8; CERT_BYTES] {
    cert_bytes(&Cert::default(), status, 0.0)
}

/// `acuity_apply`: `rows` and `buf` are `Draw::rows()` and `Draw::bytes()` of the build A1 post-processes. `Err(status)` is a
/// refusal (the certificate is then [`refusal_cert`]); the draw buffer and table are not touched in any case.
pub fn acuity_apply(cam: &AcuCam, rows: &[Row], buf: &[u8]) -> Result<AcuFrame, u32> {
    let fc = frame_consts(cam)?;
    if rows.len() > ROWS_IN_MAX {
        return Err(4);
    }
    let mut cert = Cert { input: (buf.len() / RECORD) as u32, ..Cert::default() };
    let eps = cam.eps_px;
    let mut out_rows: Vec<AcuRow> = Vec::new();
    let mut out: Vec<u8> = Vec::new();
    let mut out_count: u32 = 0;
    for row in rows {
        let origin = cam.origin_of(row.tile);
        let mut per_level: [Vec<usize>; 4] = [Vec::new(), Vec::new(), Vec::new(), Vec::new()];
        for i in 0..row.count as usize {
            let idx = row.first as usize + i;
            let rec: &[u8; RECORD] = buf[idx * RECORD..(idx + 1) * RECORD].try_into().unwrap();
            match mark_verdict(cam, &fc, row.kind, origin, rec) {
                Verdict::Behind => cert.culled_behind += 1,
                Verdict::Off => cert.culled_off += 1,
                Verdict::Keep { level, err, reach_px, centre_behind, outside, nonfinite } => {
                    per_level[level as usize].push(idx);
                    cert.emitted += 1;
                    cert.level[level as usize] += 1;
                    if nonfinite {
                        cert.nonfinite += 1;
                    } else if outside {
                        cert.outside_kept += 1;
                    } else {
                        if centre_behind {
                            cert.behind_kept += 1;
                        }
                        if err > eps {
                            cert.over_eps += 1;
                        }
                        cert.err_max = if err > cert.err_max { err } else { cert.err_max };
                        cert.reach_px_max = if reach_px > cert.reach_px_max { reach_px } else { cert.reach_px_max };
                    }
                }
            }
        }
        for l in 0..4usize {
            if per_level[l].is_empty() {
                continue;
            }
            out_rows.push(AcuRow {
                tile: row.tile,
                first: out_count,
                count: per_level[l].len() as u32,
                kind: row.kind,
                pinned: row.pinned,
                coarse: row.coarse,
                level: l as u8,
            });
            for &idx in &per_level[l] {
                out.extend_from_slice(&buf[idx * RECORD..(idx + 1) * RECORD]);
            }
            out_count += per_level[l].len() as u32;
        }
    }
    cert.rows_out = out_rows.len() as u32;
    let cb = cert_bytes(&cert, 0, eps);
    Ok(AcuFrame { rows: out_rows, bytes: out, cert: cb })
}

/// The digest that is compared (section 8): R5 with the level byte added after `kind`.
pub fn acuity_digest(f: &AcuFrame) -> u64 {
    let mut h = BASIS;
    for r in &f.rows {
        h = fold(h, &r.tile.to_le_bytes());
        h = fold(h, &[r.kind]);
        h = fold(h, &[r.level]);
        h = fold(h, &r.count.to_le_bytes());
        let a = r.first as usize * RECORD;
        h = fold(h, &f.bytes[a..a + r.count as usize * RECORD]);
    }
    h
}

// ---- AG5: the independent proof and the bound points ------------------------------------------------------------------

/// The points a mark's mesh is built from (tile-local, pos included): `pos`, `aux` (kinds 2, 3, 8), the arc's control point
/// (kind 3: the chord midpoint raised `size[1]` along z and moved `size[2]` along `z x chord`, unit, `draw.js:16-20`), and
/// the eight base-centred corners of a box or prism (`+-size[0]/2, +-size[1]/2, 0 or size[2]`).
pub fn bound_points(kind: u8, rec: &[u8; RECORD]) -> Vec<[f64; 3]> {
    let pos = rec_pos(rec);
    let size = rec_size(rec);
    let aux = rec_aux(rec);
    let mut v = vec![pos];
    if kind == 2 || kind == 3 || kind == 8 {
        v.push(aux);
    }
    if kind == 3 {
        let ch = [aux[0] - pos[0], aux[1] - pos[1], aux[2] - pos[2]];
        let mid = [pos[0] + 0.5 * ch[0], pos[1] + 0.5 * ch[1], pos[2] + 0.5 * ch[2]];
        // z x chord = (-chord_y, chord_x, 0)
        let (ax, ay) = (-ch[1], ch[0]);
        let hl = (ax * ax + ay * ay).sqrt();
        let (ux, uy) = if hl > 0.0 { (ax / hl, ay / hl) } else { (0.0, 0.0) };
        v.push([mid[0] + size[2] * ux, mid[1] + size[2] * uy, mid[2] + size[1]]);
    }
    if kind == 5 || kind == 6 {
        for sx in [-0.5f64, 0.5] {
            for sy in [-0.5f64, 0.5] {
                for z in [0.0f64, 1.0] {
                    v.push([pos[0] + sx * size[0], pos[1] + sy * size[1], pos[2] + z * size[2]]);
                }
            }
        }
    }
    v
}

/// AG5: `V` and `u3 + u_ax` for plane `plane` (0..5), computed in double-double: `V = s_k + B N_k (+ mpx (c3 + B gw) for k = 1..4)`
/// with `s_k`, `N_k`, `gw` and `mpx` formed from exact products and sums, and `B` the referee's f64 bound.
pub fn outside_v(cam: &AcuCam, kind: u8, origin: [f64; 3], rec: &[u8; RECORD], plane: usize) -> (f64, f64) {
    let pos = rec_pos(rec);
    let size = rec_size(rec);
    let aux = rec_aux(rec);
    let variant = rec[51];
    let b = bound_b(kind, variant, size, pos, aux);
    let m = &cam.m;
    // exact p, exact clip components
    let mut p = [dd(0.0); 3];
    for i in 0..3 {
        let (s, e) = two_sum(origin[i], pos[i]);
        p[i] = Dd { hi: s, lo: e };
    }
    let mut c = [dd(0.0); 4];
    for r in 0..4 {
        let mut acc = dd(m[4 * r + 3]);
        for j in 0..3 {
            acc = dd_add(acc, dd_mul(dd(m[4 * r + j]), p[j]));
        }
        c[r] = acc;
    }
    let sk = match plane {
        0 => dd_add(c[3], c[2]),
        1 => dd_add(c[3], c[0]),
        2 => dd_sub(c[3], c[0]),
        3 => dd_add(c[3], c[1]),
        4 => dd_sub(c[3], c[1]),
        _ => dd_sub(c[3], c[2]),
    };
    let nx = |a: f64, bb: f64, minus: bool| -> Dd {
        let (s, e) = if minus { two_sum(a, -bb) } else { two_sum(a, bb) };
        Dd { hi: s, lo: e }
    };
    let (mi, minus) = match plane {
        0 => (2usize, false),
        1 => (0, false),
        2 => (0, true),
        3 => (1, false),
        4 => (1, true),
        _ => (2, true),
    };
    let n3 = [nx(m[12], m[4 * mi], minus), nx(m[13], m[4 * mi + 1], minus), nx(m[14], m[4 * mi + 2], minus)];
    let nk = dd_sqrt(dd_add(dd_add(dd_mul(n3[0], n3[0]), dd_mul(n3[1], n3[1])), dd_mul(n3[2], n3[2])));
    let mut v = dd_add(sk, dd_mul_f(nk, b));
    if (1..=4).contains(&plane) {
        let gw = dd_sqrt(dd_add(dd_add(dd_mul(dd(m[12]), dd(m[12])), dd_mul(dd(m[13]), dd(m[13]))), dd_mul(dd(m[14]), dd(m[14]))));
        let mn = if cam.width < cam.height { cam.width } else { cam.height };
        let mpx = dd_div(dd(2.0 * cam.margin_px), dd(mn));
        let wmax = dd_add(c[3], dd_mul_f(gw, b));
        let wmc = if wmax.hi > 0.0 { wmax } else { dd(0.0) };
        v = dd_add(v, dd_mul(mpx, wmc));
    }
    let (_, u) = clip_of(m, [origin[0] + pos[0], origin[1] + pos[1], origin[2] + pos[2]]);
    let ua = u[3] + u[PLANE_AX[plane]];
    (v.hi + v.lo, ua)
}

/// AG5: is plane `plane` a proof that the mark is outside? True iff `V <= -2^-21 (u3 + u_ax)` (see [`outside_v`]).
pub fn outside_proof(cam: &AcuCam, kind: u8, origin: [f64; 3], rec: &[u8; RECORD], plane: usize) -> bool {
    let (v, ua) = outside_v(cam, kind, origin, rec, plane);
    v <= -(pow2(-21) * ua)
}

// ---- AG0: the hull shortfall --------------------------------------------------------------------------------------------

struct Rng(u64);
impl Rng {
    fn next(&mut self) -> u64 {
        // xorshift64*
        let mut x = self.0;
        x ^= x >> 12;
        x ^= x << 25;
        x ^= x >> 27;
        self.0 = x;
        x.wrapping_mul(0x2545_F491_4F6C_DD1D)
    }
    fn unit(&mut self) -> f64 {
        (self.next() >> 11) as f64 / (1u64 << 53) as f64
    }
}

/// The largest `1 - h_mesh(u)` for a mesh of revolution about z whose vertices are `(r_i cos f_j, r_i sin f_j, z_i)`,
/// `f_j = 2 pi j / nseg`, over the normals of every triangle of both diagonal triangulations and `dirs` random directions.
/// `split`: for a capsule the cap about `(0, 0, 1)` serves `u_z > 0` and the cap about the origin serves `u_z <= 0`. `refz`: the
/// z of an interior point on the axis, used to orient facet normals outward.
fn revolution_shortfall(prof: &[(f64, f64)], nseg: usize, split: bool, refz: f64, dirs: usize) -> f64 {
    let step = 2.0 * std::f64::consts::PI / nseg as f64;
    // h(u): max over rows of (z' u_z + r u_r c), c = the best cosine over the columns (nearest column to the azimuth)
    let h_of = |u: [f64; 3]| -> f64 {
        let ur = (u[0] * u[0] + u[1] * u[1]).sqrt();
        let phi = u[1].atan2(u[0]);
        let c = if ur == 0.0 {
            1.0
        } else {
            let pos = phi.rem_euclid(2.0 * std::f64::consts::PI) / step;
            let j0 = pos.floor() as i64;
            let mut best = -2.0f64;
            for dj in 0..2i64 {
                let j = (j0 + dj).rem_euclid(nseg as i64);
                let cj = (step * j as f64 - phi).cos();
                if cj > best {
                    best = cj;
                }
            }
            best
        };
        let shift = if split && u[2] > 0.0 { 1.0 } else { 0.0 };
        let mut h = -2.0f64;
        for &(r, z) in prof {
            let d = ((z - shift) * u[2]) + (r * ur) * c;
            if d > h {
                h = d;
            }
        }
        h
    };
    let vert = |i: usize, j: usize| -> [f64; 3] {
        let f = step * (j % nseg) as f64;
        [prof[i].0 * f.cos(), prof[i].0 * f.sin(), prof[i].1]
    };
    let mut worst = 0.0f64;
    let mut consider = |u: [f64; 3]| {
        let s = 1.0 - h_of(u);
        if s > worst {
            worst = s;
        }
    };
    let tri_normal = |a: [f64; 3], b: [f64; 3], c: [f64; 3]| -> Option<[f64; 3]> {
        let e1 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
        let e2 = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
        let mut n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
        let l = (n[0] * n[0] + n[1] * n[1] + n[2] * n[2]).sqrt();
        if l < 1e-12 {
            return None;
        }
        for x in n.iter_mut() {
            *x /= l;
        }
        // outward: away from the interior reference point (the mesh is convex and contains it)
        let cen = [(a[0] + b[0] + c[0]) / 3.0, (a[1] + b[1] + c[1]) / 3.0, (a[2] + b[2] + c[2]) / 3.0];
        if n[0] * cen[0] + n[1] * cen[1] + n[2] * (cen[2] - refz) < 0.0 {
            for x in n.iter_mut() {
                *x = -*x;
            }
        }
        Some(n)
    };
    for i in 0..prof.len() - 1 {
        for j in 0..nseg {
            let a = vert(i, j);
            let b = vert(i + 1, j);
            let c = vert(i + 1, j + 1);
            let d = vert(i, j + 1);
            for (p, q, r) in [(a, c, d), (a, b, c), (a, b, d), (b, c, d)] {
                if let Some(n) = tri_normal(p, q, r) {
                    consider(n);
                }
            }
        }
    }
    let mut rng = Rng(0x9E37_79B9_7F4A_7C15);
    for _ in 0..dirs {
        let z = 2.0 * rng.unit() - 1.0;
        let f = 2.0 * std::f64::consts::PI * rng.unit();
        let r = (1.0 - z * z).sqrt();
        consider([r * f.cos(), r * f.sin(), z]);
    }
    worst
}

/// The largest shortfall `h_true - h_mesh` in units of the radius, of the real mesh of `class` (0 tube cross-section, 1
/// sphere, 2 disc, 3 capsule) with `n` sides (`n` segments for the sphere, `n / 2` stacks) and `rings` cap rings: the normals
/// of every triangle of both diagonal triangulations and 2 x 10^6 random directions (AG0). Meshes: `draw.js:1520`
/// (`sphereMesh`), `1534` (`tubeMesh`), `1574` (`capsuleMesh`); a tube and a disc are measured by their regular `n`-gon.
pub fn hull_shortfall(class: u8, n: u32, rings: u32) -> f64 {
    const DIRS: usize = 2_000_000;
    let n = n as usize;
    match class {
        0 | 2 => {
            // regular n-gon of unit circumradius: directions are the edge normals and random angles
            let step = 2.0 * std::f64::consts::PI / n as f64;
            // the shortfall is 2 sin^2(d / 2) of the angular distance d to the nearest vertex (no cancellation in 1 - cos d)
            let short = |phi: f64| -> f64 {
                let j0 = (phi.rem_euclid(2.0 * std::f64::consts::PI) / step).floor() as i64;
                let mut d = 4.0f64;
                for dj in 0..2i64 {
                    let j = (j0 + dj).rem_euclid(n as i64);
                    let dd = (step * j as f64 - phi).abs();
                    let dd = dd.rem_euclid(2.0 * std::f64::consts::PI);
                    let dd = if dd > std::f64::consts::PI { 2.0 * std::f64::consts::PI - dd } else { dd };
                    if dd < d {
                        d = dd;
                    }
                }
                // the nearest vertex is at most half a step away; the clamp removes the rounding of `step * j - phi`
                let d = if d > step / 2.0 { step / 2.0 } else { d };
                2.0 * (d / 2.0).sin().powi(2)
            };
            let mut worst = 0.0f64;
            for j in 0..n {
                let s = short(step * (j as f64 + 0.5));
                if s > worst {
                    worst = s;
                }
            }
            let mut rng = Rng(0x9E37_79B9_7F4A_7C15);
            for _ in 0..DIRS {
                let s = short(2.0 * std::f64::consts::PI * rng.unit());
                if s > worst {
                    worst = s;
                }
            }
            worst
        }
        1 => {
            let stacks = n / 2;
            let prof: Vec<(f64, f64)> = (0..=stacks)
                .map(|i| {
                    let t = std::f64::consts::PI * i as f64 / stacks as f64;
                    (t.sin(), t.cos())
                })
                .collect();
            revolution_shortfall(&prof, n, false, 0.0, DIRS)
        }
        _ => {
            let rg = rings as usize;
            let mut prof: Vec<(f64, f64)> = Vec::new();
            for k in (0..=rg).rev() {
                let f = (std::f64::consts::PI / 2.0) * (k as f64 / rg as f64);
                prof.push((f.cos(), -f.sin()));
            }
            for k in 0..=rg {
                let f = (std::f64::consts::PI / 2.0) * (k as f64 / rg as f64);
                prof.push((f.cos(), 1.0 + f.sin()));
            }
            revolution_shortfall(&prof, n, true, 0.5, DIRS)
        }
    }
}


// ---- per-frame referee evaluations the gates pin (AG4, AG5, AG6, AG7(c)) -------------------------------------------------

/// M4 alone: the first culling plane of a finite record (whatever `cull` and the tag say), with the float `v` and `ua = u3 + u_ax`
/// of every plane tried. `None` for a non-finite record or a mark no plane culls.
pub fn first_plane(cam: &AcuCam, fc: &FrameConsts, kind: u8, origin: [f64; 3], rec: &[u8; RECORD]) -> Option<usize> {
    let (pos, size, aux) = (rec_pos(rec), rec_size(rec), rec_aux(rec));
    if pos.iter().chain(size.iter()).chain(aux.iter()).any(|&x| nf(x)) {
        return None;
    }
    let p = [origin[0] + pos[0], origin[1] + pos[1], origin[2] + pos[2]];
    let (c, u) = clip_of(&cam.m, p);
    let b = bound_b(kind, rec[51], size, pos, aux);
    let wmax = c[3] + (b * fc.gw);
    let wmc = if wmax > 0.0 { wmax } else { 0.0 };
    for k in 0..6usize {
        let mut t = b * fc.nk[k];
        if (1..=4).contains(&k) {
            t = t + (fc.mpx * wmc);
        }
        let v = plane_value(k, &c) + t;
        let ua = u[3] + u[PLANE_AX[k]];
        let g = (guard_u() * (ua + t)) + (guard_v32() * ua);
        if v + g < 0.0 {
            return Some(k);
        }
    }
    None
}

/// The girth `G`, the arc's `S` (0.0 for a non-arc) and the class of a levelled mark, from its own formulae (M5..M7); `None` for an
/// unlevelled kind or a non-finite record.
fn girth_of(cam: &AcuCam, fc: &FrameConsts, kind: u8, origin: [f64; 3], rec: &[u8; RECORD]) -> Option<(f64, f64, usize)> {
    let (pos, size, aux) = (rec_pos(rec), rec_size(rec), rec_aux(rec));
    if pos.iter().chain(size.iter()).chain(aux.iter()).any(|&x| nf(x)) {
        return None;
    }
    let cls = class_of(kind, rec[51])?;
    let p = [origin[0] + pos[0], origin[1] + pos[1], origin[2] + pos[2]];
    let (c, _) = clip_of(&cam.m, p);
    let b = bound_b(kind, rec[51], size, pos, aux);
    let wlo = c[3] - (b * fc.gw);
    let w_use = if wlo > cam.wnear { wlo } else { cam.wnear };
    let rho = match kind {
        7 => size[0].abs().max(size[1].abs()).max(size[2].abs()),
        2 | 3 => size[0].abs() * 0.5,
        _ => size[0].abs(),
    };
    let g = (((2.0 * rho) * cam.scale) * fc.wf) / w_use;
    let s_big = if kind == 3 { (size[1] * size[1] + size[2] * size[2]).sqrt() * ((cam.scale * fc.wf) / w_use) } else { 0.0 };
    Some((g, s_big, cls))
}

/// AG4's per-frame verdicts. A mark is WITHIN if (not an arc) `G <= T[cls][3] eps`, or (arc) `e_3 <= eps`, at its `w_use`.
#[derive(Clone, Debug, PartialEq)]
pub struct Ag4 {
    /// Emitted, non-outside, non-non-finite, levelled marks.
    pub levelled: u32,
    /// Every one of them WITHIN.
    pub all_within: bool,
    /// Marks with `err > eps` (the certificate's `over_eps`).
    pub n_over: u32,
    /// Input record indices (into the draw buffer) of those marks.
    pub over_idx: Vec<u32>,
}

pub fn ag4_report(cam: &AcuCam, rows: &[Row], buf: &[u8]) -> Result<Ag4, u32> {
    let fc = frame_consts(cam)?;
    let t = tabs();
    let eps = cam.eps_px;
    let mut r = Ag4 { levelled: 0, all_within: true, n_over: 0, over_idx: Vec::new() };
    for row in rows {
        let origin = cam.origin_of(row.tile);
        for i in 0..row.count as usize {
            let idx = row.first as usize + i;
            let rec: &[u8; RECORD] = buf[idx * RECORD..(idx + 1) * RECORD].try_into().unwrap();
            if let Verdict::Keep { err, outside: false, nonfinite: false, .. } = mark_verdict(cam, &fc, row.kind, origin, rec) {
                if let Some((g, s_big, cls)) = girth_of(cam, &fc, row.kind, origin, rec) {
                    r.levelled += 1;
                    let within = if row.kind == 3 { arc_e(t, cls, g, s_big, 3) <= eps } else { g <= t.t[cls][3] * eps };
                    if !within {
                        r.all_within = false;
                    }
                    if err > eps {
                        r.n_over += 1;
                        r.over_idx.push(idx as u32);
                    }
                }
            }
        }
    }
    Ok(r)
}

/// AG5's per-frame results.
#[derive(Clone, Debug, PartialEq)]
pub struct Ag5 {
    /// FNV-1a 64 over the input indices (u32 LE) of the culled marks, in input order.
    pub culled_fnv: u64,
    /// The largest `V / (u3 + u_ax)` over the culled marks, at the plane that culled each (the bar is `<= -2^-21`); `-inf` if none.
    pub worst: f64,
    /// The largest `(|p - pos| + radius) / B - 1` over the points of [`bound_points`] of every finite mark (the bar is `<= 2^-30`).
    pub bound_worst: f64,
    /// Kept (emitted, non-outside) marks that the double-double test shows outside by more than `2^-21 (u3 + u_ax)`.
    pub kept_inside: u32,
}

pub fn ag5_report(cam: &AcuCam, rows: &[Row], buf: &[u8]) -> Result<Ag5, u32> {
    let fc = frame_consts(cam)?;
    let mut h = BASIS;
    let mut worst = f64::NEG_INFINITY;
    let mut bound_worst = f64::NEG_INFINITY;
    let mut kept_inside = 0u32;
    for row in rows {
        let origin = cam.origin_of(row.tile);
        for i in 0..row.count as usize {
            let idx = row.first as usize + i;
            let rec: &[u8; RECORD] = buf[idx * RECORD..(idx + 1) * RECORD].try_into().unwrap();
            let v = mark_verdict(cam, &fc, row.kind, origin, rec);
            let (pos, size, aux) = (rec_pos(rec), rec_size(rec), rec_aux(rec));
            let finite = !pos.iter().chain(size.iter()).chain(aux.iter()).any(|&x| nf(x));
            if finite {
                let b = bound_b(row.kind, rec[51], size, pos, aux);
                let rad = match row.kind {
                    2 | 3 => size[0].abs() * 0.5,
                    8 => size[0].abs(),
                    _ => 0.0,
                };
                for q in bound_points(row.kind, rec) {
                    let d = (((q[0] - pos[0]) * (q[0] - pos[0]) + (q[1] - pos[1]) * (q[1] - pos[1])) + (q[2] - pos[2]) * (q[2] - pos[2])).sqrt() + rad;
                    let ex = if b > 0.0 { d / b - 1.0 } else if d > 0.0 { f64::INFINITY } else { 0.0 };
                    if ex > bound_worst {
                        bound_worst = ex;
                    }
                }
            }
            match v {
                Verdict::Behind | Verdict::Off => {
                    h = fold(h, &(idx as u32).to_le_bytes());
                    if let Some(k) = first_plane(cam, &fc, row.kind, origin, rec) {
                        let (vv, ua) = outside_v(cam, row.kind, origin, rec, k);
                        let ratio = vv / ua;
                        if ratio > worst {
                            worst = ratio;
                        }
                    }
                }
                Verdict::Keep { outside: false, nonfinite: false, .. } => {
                    // a cheap float prefilter: only a mark more than half the bar outside on some plane needs the double-double test
                    let p = [origin[0] + pos[0], origin[1] + pos[1], origin[2] + pos[2]];
                    let (c, u) = clip_of(&cam.m, p);
                    let b = bound_b(row.kind, rec[51], size, pos, aux);
                    let wmax = c[3] + (b * fc.gw);
                    let wmc = if wmax > 0.0 { wmax } else { 0.0 };
                    for k in 0..6usize {
                        let mut t = b * fc.nk[k];
                        if (1..=4).contains(&k) {
                            t = t + (fc.mpx * wmc);
                        }
                        let ua = u[3] + u[PLANE_AX[k]];
                        if plane_value(k, &c) + t <= -(pow2(-22) * ua) && outside_proof(cam, row.kind, origin, rec, k) {
                            kept_inside += 1;
                            break;
                        }
                    }
                }
                _ => {}
            }
        }
    }
    if bound_worst == f64::NEG_INFINITY {
        bound_worst = 0.0;
    }
    Ok(Ag5 { culled_fnv: h, worst, bound_worst, kept_inside })
}

/// AG7(c): the input indices of marks whose clearance `min_k (s_k / N_k + B)` is within `2^-20 (u3 + u_ax) / N_k` of 0 (for the
/// plane that attains the minimum). Non-finite records are not listed.
pub fn band_idx(cam: &AcuCam, rows: &[Row], buf: &[u8]) -> Result<Vec<u32>, u32> {
    let fc = frame_consts(cam)?;
    let mut out = Vec::new();
    for row in rows {
        let origin = cam.origin_of(row.tile);
        for i in 0..row.count as usize {
            let idx = row.first as usize + i;
            let rec: &[u8; RECORD] = buf[idx * RECORD..(idx + 1) * RECORD].try_into().unwrap();
            let (pos, size, aux) = (rec_pos(rec), rec_size(rec), rec_aux(rec));
            if pos.iter().chain(size.iter()).chain(aux.iter()).any(|&x| nf(x)) {
                continue;
            }
            let p = [origin[0] + pos[0], origin[1] + pos[1], origin[2] + pos[2]];
            let (c, u) = clip_of(&cam.m, p);
            let b = bound_b(row.kind, rec[51], size, pos, aux);
            let mut best = (f64::INFINITY, 0usize);
            for k in 0..6usize {
                let cl = plane_value(k, &c) / fc.nk[k] + b;
                if cl < best.0 {
                    best = (cl, k);
                }
            }
            let k = best.1;
            if best.0.abs() <= (pow2(-20) * (u[3] + u[PLANE_AX[k]])) / fc.nk[k] {
                out.push(idx as u32);
            }
        }
    }
    Ok(out)
}

/// AG6 ladder: 4096 log-spaced `G` in `[1, 2 x 10^4]` and, for each level, `T eps` and its two f64 neighbours; the level of each.
pub fn ladder_g(cls: usize, eps: f64) -> Vec<(f64, u8)> {
    let t = tabs();
    let mut v: Vec<f64> = (0..4096).map(|i| (2.0e4f64).powf(i as f64 / 4095.0).max(1.0)).collect();
    for l in 0..4usize {
        let lim = t.t[cls][l] * eps;
        v.push(f64::from_bits(lim.to_bits() - 1));
        v.push(lim);
        v.push(f64::from_bits(lim.to_bits() + 1));
    }
    v.into_iter().map(|g| (g, pick_level(t, cls, g, eps))).collect()
}

/// AG6 arc ladder: 64 log-spaced `G` in `[1, 2 x 10^4]` by 64 log-spaced `S` in `[0.01, 10^6]`, and the arc level of each pair.
pub fn ladder_arc(cls: usize, eps: f64) -> (Vec<f64>, Vec<f64>, Vec<Vec<u8>>) {
    let t = tabs();
    let gs: Vec<f64> = (0..64).map(|i| (2.0e4f64).powf(i as f64 / 63.0).max(1.0)).collect();
    let ss: Vec<f64> = (0..64).map(|j| 0.01 * (1.0e8f64).powf(j as f64 / 63.0)).collect();
    let lv = gs.iter().map(|&g| ss.iter().map(|&s| arc_level(t, cls, g, s, eps).0).collect()).collect();
    (gs, ss, lv)
}

// ---- tests ---------------------------------------------------------------------------------------------------------------

#[cfg(test)]
mod tests {
    use super::*;
    use crate::draw::{Draw, TileIn, TILE_A};

    fn close(a: f64, b: f64, rel: f64) -> bool {
        (a - b).abs() <= rel * b.abs()
    }

    /// The table of section 3 to its five printed figures: half a unit in the fifth figure is at most 5e-5 of the value.
    #[test]
    fn table_matches_the_spec_to_five_figures() {
        let t = tables();
        let want_t = [
            [26.274, 162.45, 934.11, 3735.4],
            [20.601, 159.21, 830.36, 3320.4],
            [233.78, 934.11, 3735.4, 14940.7],
            [18.294, 81.391, 467.22, 1867.9],
        ];
        let want_s = [
            [0.076120, 0.012312, 0.0021411, 0.00053541],
            [0.097083, 0.012562, 0.0024086, 0.00060233],
            [0.0085551, 0.0021411, 0.00053541, 0.00013386],
            [0.10932, 0.024573, 0.0042806, 0.0010707],
        ];
        for c in 0..4 {
            for l in 0..4 {
                assert!(close(t.t[c][l], want_t[c][l], 5e-5), "T[{}][{}] = {}", c, l, t.t[c][l]);
                assert!(close(t.s[c][l], want_s[c][l], 5e-5), "s[{}][{}] = {}", c, l, t.s[c][l]);
            }
        }
        assert_eq!(t.cb, [512.0, 2048.0, 8192.0, 32768.0]);
    }

    /// The series against libm: within relative 2^-49 (AG0's bar), and the fragment is 0x120 bytes of data.
    #[test]
    fn series_agrees_with_libm() {
        let t = tables();
        let pi = std::f64::consts::PI;
        let bar = pow2(-49);
        for l in 0..4 {
            let s0 = 2.0 * (pi / (2.0 * TUBE_N[l] as f64)).sin().powi(2);
            assert!(((t.s[0][l] - s0) / s0).abs() <= bar);
            let s1 = 2.0 * (2f64.sqrt() * pi / (2.0 * SPHERE_N[l] as f64)).sin().powi(2);
            assert!(((t.s[1][l] - s1) / s1).abs() <= bar);
        }
        assert_eq!(t.to_bytes().len(), 0x120);
        assert!(table_fragment(&t).contains("(data (i32.const 0x25A0400)"));
    }

    /// The worked check of section 3: a fine sphere (n = 28), G = 130, 541, 1845, 2736 px, picks levels 1, 2, 3, 3 and
    /// certifies 0.82, 0.65, 0.56, 0.82 px.
    #[test]
    fn worked_check() {
        let t = tables();
        let want = [(130.0, 1u8, 0.82), (541.0, 2, 0.65), (1845.0, 3, 0.56), (2736.0, 3, 0.82)];
        for (g, lv, e) in want {
            let l = pick_level(&t, 1, g, 1.0);
            assert_eq!(l, lv, "G = {}", g);
            let err = level_err(&t, 1, g, l);
            assert!((err - e).abs() < 0.006, "G = {}: err {}", g, err);
            assert!(err <= 1.0);
        }
    }

    /// Monotone: `T` rises with level in every class; the level never falls as `G` rises; an arc's level never falls as `G`
    /// or `S` rises, and `e_L` falls with `L`.
    #[test]
    fn monotone() {
        let t = tables();
        for c in 0..4 {
            for l in 0..3 {
                assert!(t.t[c][l] < t.t[c][l + 1]);
                assert!(t.s[c][l] > t.s[c][l + 1]);
            }
            for &eps in &[0.5, 1.0, 2.0] {
                let mut last = 0u8;
                for i in 0..4096 {
                    let g = (1.0f64 * (2.0e4f64).powf(i as f64 / 4095.0)).max(1.0);
                    let l = pick_level(&t, c, g, eps);
                    assert!(l >= last);
                    last = l;
                }
                // the flip is exactly at T eps, `<=` keeps the lower level
                for l in 0..3usize {
                    let lim = t.t[c][l] * eps;
                    assert_eq!(pick_level(&t, c, lim, eps), l as u8);
                    assert!(pick_level(&t, c, f64::from_bits(lim.to_bits() + 1), eps) > l as u8);
                }
            }
            let mut last_by_s = [0u8; 4096];
            for si in 0..8 {
                let s_big = 10f64.powi(si) * 0.01;
                let mut last = 0u8;
                for i in 0..512 {
                    let g = 1.0 + 40.0 * i as f64;
                    let (lv, _) = arc_level(&t, c, g, s_big, 1.0);
                    assert!(lv >= last);
                    last = lv;
                    if i < 4096 {
                        assert!(lv >= last_by_s[i]);
                        last_by_s[i] = lv;
                    }
                }
            }
            for l in 0..3 {
                assert!(arc_e(&t, c, 300.0, 50.0, l) > arc_e(&t, c, 300.0, 50.0, l + 1));
            }
        }
    }

    fn rec(kind: u8, pos: [f32; 3], size: [f32; 3], aux: [f32; 3], tag: u32, variant: u8) -> [u8; RECORD] {
        let mut r = [0u8; RECORD];
        for (i, v) in pos.iter().chain(size.iter()).chain(aux.iter()).enumerate() {
            r[4 * i..4 * i + 4].copy_from_slice(&v.to_le_bytes());
        }
        r[40..44].copy_from_slice(&[255, 255, 255, 255]);
        r[44..48].copy_from_slice(&tag.to_le_bytes());
        r[48] = kind;
        r[51] = variant;
        r
    }

    /// An end-to-end frame under an orthographic camera (w = 1, so `G = 2 rho scale`): a sphere of radius 100 at the focus
    /// is kept at level 2 with certified error `100 s[1][2]`; a sphere a million units to the right is culled.
    #[test]
    fn small_frame() {
        let mut src = Vec::new();
        src.extend_from_slice(&rec(7, [0.0; 3], [100.0; 3], [0.0; 3], 0, 0));
        src.extend_from_slice(&rec(7, [1.0e6, 0.0, 0.0], [100.0; 3], [0.0; 3], 0, 0));
        src.extend_from_slice(&rec(7, [1.0e6, 0.0, 0.0], [100.0; 3], [0.0; 3], 5, 0));
        let mut d = Draw::new();
        let b = d.build(&[TileIn { tile: TILE_A, coarse: false, marks: &src }]);
        let cam0 = Camera::map([0.0; 3], 1.0, 1280.0, 800.0);
        let cam = AcuCam::from_camera(&cam0, 1.0, 1.0, 1.5, 1, &[(TILE_A, [0.0; 3])]);
        let f = acuity_apply(&cam, &b.rows, &b.bytes).expect("apply");
        // the tagged far mark is kept at level 0 and priced nowhere
        assert_eq!(f.emitted(), 2);
        assert_eq!(f.cert_u32(0x24), 1); // culled_off
        assert_eq!(f.cert_u32(0x2C), 1); // outside_kept
        assert_eq!(f.cert_u32(0x1C), 3); // input
        assert_eq!(f.cert_u32(0x20) + f.cert_u32(0x24) + f.cert_u32(0x28), 3);
        let t = tables();
        assert_eq!(f.err_max().to_bits(), ((200.0 * 0.5) * t.s[1][2]).to_bits());
        assert_eq!(f.excess(), 0.0);
        assert_eq!(f.rows.len(), 2);
        assert_eq!((f.rows[0].level, f.rows[1].level), (0, 2));
        assert_eq!(f.rows[1].first, 1);
        assert_eq!(f.bytes.len(), 2 * RECORD);
        let sum: u32 = (0..4).map(|l| f.cert_u32(0x38 + 4 * l)).sum();
        assert_eq!(sum, f.emitted());
        assert_eq!(acuity_digest(&f), acuity_digest(&f));
        // refusals
        let mut bad = cam.clone();
        bad.enable = 0;
        assert_eq!(acuity_apply(&bad, &b.rows, &b.bytes).err(), Some(1));
        let mut bad = cam.clone();
        bad.cull = 2;
        assert_eq!(acuity_apply(&bad, &b.rows, &b.bytes).err(), Some(2));
        let mut bad = cam.clone();
        bad.tiles = vec![(1, [0.0; 3]); 5];
        assert_eq!(acuity_apply(&bad, &b.rows, &b.bytes).err(), Some(3));
        // cull = 0 keeps everything, the outside marks at level 0
        let mut nocull = cam.clone();
        nocull.cull = 0;
        let g = acuity_apply(&nocull, &b.rows, &b.bytes).expect("apply");
        assert_eq!(g.emitted(), 3);
        assert_eq!(g.cert_u32(0x2C), 2);
    }

    /// The culled mark has a proof, the kept one has none.
    #[test]
    fn outside_proof_agrees() {
        let far = rec(7, [1.0e6, 0.0, 0.0], [100.0; 3], [0.0; 3], 0, 0);
        let near = rec(7, [0.0; 3], [100.0; 3], [0.0; 3], 0, 0);
        let cam0 = Camera::map([0.0; 3], 1.0, 1280.0, 800.0);
        let cam = AcuCam::from_camera(&cam0, 1.0, 1.0, 1.5, 1, &[]);
        assert!(outside_proof(&cam, 7, [0.0; 3], &far, 2));
        assert!(!outside_proof(&cam, 7, [0.0; 3], &near, 2));
        assert_eq!(bound_points(5, &rec(5, [0.0; 3], [1.0, 1.0, 10.0], [0.0; 3], 0, 0)).len(), 9);
    }

    #[test]
    fn hull_shortfall_is_within_the_closed_form() {
        let t = tables();
        for l in 0..2 {
            assert!(hull_shortfall(0, TUBE_N[l], 0) <= t.s[0][l] * (1.0 + 1e-12));
            assert!(hull_shortfall(1, SPHERE_N[l], 0) <= t.s[1][l] * (1.0 + 1e-12));
            assert!(hull_shortfall(2, DISC_N[l], 0) <= t.s[2][l] * (1.0 + 1e-12));
            assert!(hull_shortfall(3, TUBE_N[l], CAP_RINGS[l]) <= t.s[3][l] * (1.0 + 1e-12));
        }
    }

    /// Task 2 of the joined kernel: the shipped wasm's `hl_acucam` and the referee's `AcuCam::block` write the same bytes for pass 0.
    #[test]
    fn hl_acucam_equals_the_referees_block() {
        use holon_draw_ladder::abi::{hl_acucam, hl_band, hl_view_world};
        for &(z, yaw, pitch, w, h) in &[(-35.72, 0.72, 0.5, 1280.0, 800.0), (-35.72, 0.72, 0.5, 390.0, 844.0), (-34.7, 0.72, 0.5, 1280.0, 800.0)] {
            hl_band(0.0, 0.0, 0);
            assert!(hl_view_world(z, yaw, pitch, w, h, 1.0, 0.0) >= 1);
            let mut got = [0u8; CAM_BYTES];
            assert_eq!(hl_acucam(got.as_mut_ptr()) as usize, CAM_BYTES);
            // the referee's side: the same pass built straight from the ladder, the block from `AcuCam`
            let mut l = holon_draw_ladder::Ladder::standard(holon_draw::ladder::Band { z_lo: 0.0, z_hi: 0.0, clamp: false });
            let passes = l.passes(z, yaw, pitch, w, h, 1.0, 0.0);
            let p = &passes[0];
            let fc = holon_draw_ladder::acu::folded(&p.camera);
            let mut h_ = 0.0f64;
            let mut tiles: Vec<(u64, [f64; 3])> = Vec::new();
            for b in p.frame.batches.iter().filter(|b| !b.screen) {
                h_ = h_.max(b.params[holon_draw::PARAM_FLOOR_CASING] as f64).max(b.params[holon_draw::PARAM_FLOOR] as f64);
                if !tiles.iter().any(|t| t.0 == b.tile) {
                    tiles.push((b.tile, [b.offset[0] as f64, b.offset[1] as f64, b.offset[2] as f64]));
                }
            }
            let wf = ((fc.m[12] * fc.focus[0] + fc.m[13] * fc.focus[1]) + fc.m[14] * fc.focus[2]) + fc.m[15];
            let cam = AcuCam::from_camera(&fc, wf * 0.02, 1.0, h_ + 1.5, 0, &tiles);
            assert_eq!(cam.block().to_vec(), got.to_vec(), "z={z} {w}x{h}");
        }
    }
}
