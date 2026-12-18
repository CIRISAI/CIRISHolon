//! SPEC_WC amendment 2's matrices and pin scripts (`engine/kernel/SPEC_WC_AMEND2.md` sections 1, 4 and 5), generic over an engine:
//! the referee (`words::Words`, written by `examples/pinwc.rs` stage `a2`), the kernel (`kernel/gatewcb.mjs`, the same scripts in
//! the same order) and the lane (`holon-gpu`'s `wcgpu pinsb`) write the same text when they agree in every pinned bit (WB1, WB4).
//!
//! The kernel never forms a matrix. The referee forms `B = one_read::bloch(n, e)` with `e` in the mode in question and writes the
//! nine entries row by row into `kernel/bmats_a2.json` ([`Bmats`]); every engine reads the same bits from there.

use crate::words::{Trig, Words, CORNERS, HALF16, TABLE};
use crate::words_pins::{flav_bytes, fnv, hd, hx, rent_bytes, state_json, WordsEngine, FNV0};
use crate::words_pins_a1::{beat_script, load_table, moving_script, Rows, WordsEngineA1, AXIS_ONE, NODE_H, SCRIPT_AXES, T_MOVE};
use holon_closure::one_read::bloch;

pub type M3 = [[f64; 3]; 3];
/// The held scripts' width (`wc_params(0.02, 0.02, 0.01, 0, 1)`), beside the node-law widths.
pub const H_HELD: f64 = 0.02;
/// The moving scripts' axes and scales: `(22, 1.0)`, `(67, 1.0)` and `(37, 1.3)`.
pub const MOVE_KEYS: [(f64, f64); 3] = [(22.0, 1.0), (67.0, 1.0), (37.0, 1.3)];
const PLACES3: i32 = (1 << 0) | (1 << 5) | (1 << 10);
const AT_MOVE: [usize; 5] = [1, 2, 10, 100, 256];

/// Stage-a2 plants on the host's matrices (section 7): WB-P4 `B` from `held_reads::read_matrix`; WB-P5 the stationary `B` at width
/// `h (1 + 1e-6)`; WB-P11 the origin's `B` times `(1 + 2^-45)` entry by entry; WB-P13 the moving `B` one beat late.
pub const PLANT_B4_READ_MATRIX: u32 = 4;
pub const PLANT_B5_WIDTH: u32 = 5;
pub const PLANT_B11_ORIGIN: u32 = 11;
pub const PLANT_B13_LATE: u32 = 13;

pub trait WordsEngineA2: WordsEngineA1 {
    fn kind(&mut self, k: i32) -> i32;
    fn bmat(&mut self, slot: i32, q: i32, x: f64) -> i32;
    /// `t` as the header holds it.
    fn t_now(&self) -> i64;
    /// `bcount` as the header holds it.
    fn bcount(&self) -> i32;
    /// Header bytes `0x0 .. 0x6F`, then `BM0` and `BM1` (amendment 2's state digest, B6).
    fn header_a2(&self) -> Vec<u8>;
}

impl WordsEngineA2 for Words {
    fn kind(&mut self, k: i32) -> i32 { Words::kind(self, k) }
    fn bmat(&mut self, slot: i32, q: i32, x: f64) -> i32 { Words::bmat(self, slot, q, x) }
    fn t_now(&self) -> i64 { self.t }
    fn bcount(&self) -> i32 { self.bcount }
    fn header_a2(&self) -> Vec<u8> { self.header_a2_bytes() }
}

/// The matrices the host writes, in both modes (section 4, B8): positional, in the order of [`Bmats::to_json`].
pub struct Bmats {
    pub plant: u32,
    /// `(d, h, kernel, platform)` for `d` in the script axes and `h` in `{0.02, 3/512, 5/512}`.
    pub stationary: Vec<(f64, f64, M3, M3)>,
    /// The origin script's matrices, `(d, h, kernel, platform)` for the node-law widths (equal to `stationary`'s unless planted).
    pub origin: Vec<(f64, f64, M3, M3)>,
    /// `(d, s, kernel, platform)`: before beat `t`, `[BM0 (9), BM1 (9)]`, for `t` in `0 .. T_MOVE`.
    pub moving: Vec<(f64, f64, Vec<[f64; 18]>, Vec<[f64; 18]>)>,
}

fn widths_h() -> [f64; 3] {
    [H_HELD, NODE_H[0], NODE_H[1]]
}

fn form(n: [f64; 3], e: f64, plant: u32) -> M3 {
    if plant == PLANT_B4_READ_MATRIX {
        holon_closure::held_reads::read_matrix(n, e)
    } else {
        bloch(n, e)
    }
}

pub fn flat(b: &M3) -> [f64; 9] {
    [b[0][0], b[0][1], b[0][2], b[1][0], b[1][1], b[1][2], b[2][0], b[2][1], b[2][2]]
}

impl Bmats {
    /// Forms every matrix of section 1: `e` is the mode's `exp` of `-h` (stationary) or of `-ht(t)`, `-ht1(t)` after the scale
    /// (moving; past the end `ht1 = 0.0` and `exp(-0.0)` is computed).
    pub fn form(rows: &Rows, plant: u32) -> Bmats {
        let modes = [Words::new(Trig::Kernel), Words::new(Trig::Platform)];
        let mut stationary = Vec::new();
        let mut origin = Vec::new();
        for &d in SCRIPT_AXES.iter() {
            let (n0, n2) = rows.axis(d);
            let n = [n0, 0.0, n2];
            for h in widths_h() {
                let hw = if plant == PLANT_B5_WIDTH { h * (1.0 + 1e-6) } else { h };
                let b: Vec<M3> = modes.iter().map(|w| form(n, w.exp(-hw), plant)).collect();
                stationary.push((d, h, b[0], b[1]));
                if h != H_HELD {
                    let mut o = [b[0], b[1]];
                    if plant == PLANT_B11_ORIGIN {
                        for m in o.iter_mut() {
                            for r in m.iter_mut() {
                                for x in r.iter_mut() {
                                    *x *= 1.0 + f64::powi(2.0, -45);
                                }
                            }
                        }
                    }
                    origin.push((d, h, o[0], o[1]));
                }
            }
        }
        let mut moving = Vec::new();
        for &(d, s) in MOVE_KEYS.iter() {
            let (n0, n2) = rows.axis(d);
            let n = [n0, 0.0, n2];
            let mut lists: Vec<Vec<[f64; 18]>> = Vec::new();
            for w0 in modes.iter() {
                let mut w = Words::new(w0.trig);
                w.t_n = T_MOVE;
                w.ws = s;
                let mut v = Vec::new();
                for t in 0..T_MOVE as i64 {
                    w.t = if plant == PLANT_B13_LATE { t - 1 } else { t };
                    let (ht, ht1) = w.moving_widths();
                    let b0 = form(n, w.exp(-ht), plant);
                    let b1 = form(n, w.exp(-ht1), plant);
                    let mut x = [0.0; 18];
                    x[..9].copy_from_slice(&flat(&b0));
                    x[9..].copy_from_slice(&flat(&b1));
                    v.push(x);
                }
                lists.push(v);
            }
            let platform = lists.pop().unwrap();
            let kernel = lists.pop().unwrap();
            moving.push((d, s, kernel, platform));
        }
        Bmats { plant, stationary, origin, moving }
    }

    pub fn to_json(&self) -> String {
        let a9 = |b: &M3| flat(b).iter().map(|x| hx(*x)).collect::<Vec<_>>().join(",");
        let st = |v: &Vec<(f64, f64, M3, M3)>| {
            v.iter().map(|(d, h, k, p)| format!("{{\"d\":{},\"h\":{},\"kernel\":[{}],\"platform\":[{}]}}", hx(*d), hx(*h), a9(k), a9(p))).collect::<Vec<_>>().join(",")
        };
        let l18 = |l: &Vec<[f64; 18]>| l.iter().map(|x| format!("[{}]", x.iter().map(|y| hx(*y)).collect::<Vec<_>>().join(","))).collect::<Vec<_>>().join(",");
        let mv: Vec<String> = self.moving.iter().map(|(d, s, k, p)| format!("{{\"d\":{},\"s\":{},\"kernel\":[{}],\"platform\":[{}]}}", hx(*d), hx(*s), l18(k), l18(p))).collect();
        format!(
            "{{\"spec\":\"SPEC_WC_AMEND2 bmats\",\"plant\":{},\"stationary\":[{}],\"origin\":[{}],\"moving\":[{}]}}\n",
            self.plant,
            st(&self.stationary),
            st(&self.origin),
            mv.join(",")
        )
    }

    /// Reads `to_json`'s text back, positionally (every hex token in order).
    pub fn from_json(s: &str) -> Bmats {
        let pl = s.find("\"plant\":").expect("bmats: plant") + 8;
        let plant: u32 = s[pl..].split(|c: char| !c.is_ascii_digit()).next().unwrap().parse().unwrap();
        let mut toks = s.split("\"0x").skip(1).map(|t| f64::from_bits(u64::from_str_radix(&t[..16], 16).expect("hex")));
        let mut next = || toks.next().expect("bmats: short");
        let mut m3 = |nx: &mut dyn FnMut() -> f64| -> M3 { let mut b = [[0.0; 3]; 3]; for r in b.iter_mut() { for x in r.iter_mut() { *x = nx(); } } b };
        let mut stationary = Vec::new();
        for _ in 0..SCRIPT_AXES.len() * 3 {
            let (d, h) = (next(), next());
            let k = m3(&mut next);
            let p = m3(&mut next);
            stationary.push((d, h, k, p));
        }
        let mut origin = Vec::new();
        for _ in 0..SCRIPT_AXES.len() * 2 {
            let (d, h) = (next(), next());
            let k = m3(&mut next);
            let p = m3(&mut next);
            origin.push((d, h, k, p));
        }
        let mut moving = Vec::new();
        for _ in 0..MOVE_KEYS.len() {
            let (d, sc) = (next(), next());
            let mut two = Vec::new();
            for _ in 0..2 {
                let mut v = Vec::new();
                for _ in 0..T_MOVE {
                    let mut x = [0.0; 18];
                    for y in x.iter_mut() {
                        *y = next();
                    }
                    v.push(x);
                }
                two.push(v);
            }
            let p = two.pop().unwrap();
            let k = two.pop().unwrap();
            moving.push((d, sc, k, p));
        }
        Bmats { plant, stationary, origin, moving }
    }

    pub fn st(&self, d: f64, h: f64, kernel: bool) -> M3 {
        let r = self.stationary.iter().find(|x| x.0 == d && x.1 == h).expect("bmats: no stationary key");
        if kernel { r.2 } else { r.3 }
    }
    pub fn org(&self, d: f64, h: f64, kernel: bool) -> M3 {
        let r = self.origin.iter().find(|x| x.0 == d && x.1 == h).expect("bmats: no origin key");
        if kernel { r.2 } else { r.3 }
    }
    pub fn mv(&self, d: f64, s: f64, kernel: bool) -> &Vec<[f64; 18]> {
        let r = self.moving.iter().find(|x| x.0 == d && x.1 == s).expect("bmats: no moving key");
        if kernel { &r.2 } else { &r.3 }
    }
}

/// Writes slot 0 (and slot 1 when `both`) row by row; every entry must be accepted.
pub fn write_b<E: WordsEngineA2>(w: &mut E, b0: &M3, b1: Option<&M3>) {
    for (slot, b) in [Some(b0), b1].iter().enumerate() {
        if let Some(b) = b {
            for (q, x) in flat(b).iter().enumerate() {
                assert_eq!(w.bmat(slot as i32, q as i32, *x), 1, "wc_bmat refused");
            }
        }
    }
}
pub fn write18<E: WordsEngineA2>(w: &mut E, x: &[f64; 18]) {
    for (k, v) in x.iter().enumerate() {
        assert_eq!(w.bmat((k / 9) as i32, (k % 9) as i32, *v), 1, "wc_bmat refused");
    }
}

/// The moving script in kind 1: the eighteen entries before every beat, pins at beats 1, 2, 10, 100, 256.
pub fn moving_script_k1<E: WordsEngineA2>(w: &mut E, list: &[[f64; 18]], full: bool, sets: bool) -> Vec<String> {
    let mut rows = Vec::new();
    for b in 1..=T_MOVE as usize {
        write18(w, &list[b - 1]);
        let r = w.beat(0);
        if AT_MOVE.contains(&b) {
            let mut s = state_json(w, full);
            if sets {
                s.pop();
                s += &format!(",{}}}", crate::words_pins::sets_json(w));
            }
            rows.push(format!("{{\"beat\":{},\"ret\":{},\"state\":{}}}", b, hx(r), s));
        }
    }
    rows
}

/// Section 5's stationary setup in the host's order (B3): `wc_init`, `wc_axis`, `wc_carrier`, `wc_params`, `wc_reads`, then
/// `wc_kind(1)` and the entries when `b` is given.
pub fn held_k<E: WordsEngineA2>(w: &mut E, rows: &Rows, d: f64, kind: i32, mask: i32, b: Option<&M3>) {
    let (n0, n2) = rows.axis(d);
    w.init();
    assert_eq!(w.axis(n0, n2), 1);
    assert_eq!(w.set_carrier(kind), 1);
    assert_eq!(w.params(0.02, H_HELD, 0.01, 0, 1), 1);
    assert_eq!(w.reads(0, w.nstate() as i32, mask), 1);
    if let Some(b) = b {
        assert_eq!(w.kind(1), 1);
        write_b(w, b, None);
    }
}
pub fn moving_k<E: WordsEngineA2>(w: &mut E, rows: &Rows, d: f64, s: f64, kind: i32, mask: i32, k1: bool) {
    let (n0, n2) = rows.axis(d);
    w.init();
    assert_eq!(w.axis(n0, n2), 1);
    assert_eq!(w.set_carrier(kind), 1);
    assert_eq!(w.params(0.02, H_HELD, 0.01, 1, T_MOVE), 1);
    assert_eq!(w.reads(0, w.nstate() as i32, mask), 1);
    if s != 1.0 {
        assert_eq!(w.wscale(s), 1);
    }
    if k1 {
        assert_eq!(w.kind(1), 1);
    }
}
pub fn nodes_k<E: WordsEngineA2>(w: &mut E, rows: &Rows, d: f64, h: f64, b: Option<&M3>) {
    let (n0, n2) = rows.axis(d);
    let ident: Vec<i32> = (0..45).collect();
    w.init();
    assert_eq!(w.axis(n0, n2), 1);
    load_table(w, &rows.nodes_g, &ident);
    assert_eq!(w.set_carrier(TABLE), 1);
    assert_eq!(w.params(1.5 * h, h, 0.0, 0, 1), 1);
    assert_eq!(w.reads(0, 45, 1), 1);
    if let Some(b) = b {
        assert_eq!(w.kind(1), 1);
        write_b(w, b, None);
    }
}
/// One beat from `e_j` on every state, `j = 0, 1, 2`: the beat map's columns (`cols[i]` is column-major, `9` entries) and returns.
pub fn columns<E: WordsEngineA2>(w: &mut E, ns: i32) -> (Vec<Vec<f64>>, Vec<String>) {
    let mut cols = vec![Vec::new(); ns as usize];
    let mut rets = Vec::new();
    for j in 0..3 {
        let mut e = [0.0; 3];
        e[j] = 1.0;
        for i in 0..ns {
            assert_eq!(w.fset(i, e[0], e[1], e[2]), 1);
        }
        rets.push(hx(w.beat(0)));
        for i in 0..ns {
            for q in 0..3 {
                cols[i as usize].push(w.flav(i, q));
            }
        }
    }
    (cols, rets)
}
fn cols_json(cols: &[Vec<f64>]) -> String {
    cols.iter().map(|v| format!("[{}]", v.iter().map(|x| hx(*x)).collect::<Vec<_>>().join(","))).collect::<Vec<_>>().join(",")
}

/// The digest of the matrices' file's moving lists (pinned beside the stationary matrices in full).
fn moving_digest(bm: &Bmats) -> u64 {
    let mut b = Vec::new();
    for (_, _, k, p) in bm.moving.iter() {
        for x in k.iter().chain(p.iter()) {
            for y in x.iter() {
                b.extend_from_slice(&y.to_le_bytes());
            }
        }
    }
    fnv(FNV0, &b)
}

/// Every script of section 5 but the record (WB0 regenerates `pinswc.json` and `pinswca.json` themselves), on any engine.
/// `kernel` picks the kernel-mode matrices (the kernel and the lane, and the referee in kernel mode).
pub fn pins_a2_json<E: WordsEngineA2>(new: &dyn Fn() -> E, rows: &Rows, bm: &Bmats, kernel: bool) -> String {
    let mut js = String::from("{\"spec\":\"SPEC_WC_AMEND2\",\"trig\":\"kernel\"");

    // ---- matrices: the stationary and origin B in both modes, in full; the moving lists by digest
    {
        let a9 = |b: &M3| flat(b).iter().map(|x| hx(*x)).collect::<Vec<_>>().join(",");
        let st: Vec<String> = bm.stationary.iter().map(|(d, h, k, p)| format!("{{\"d\":{},\"h\":{},\"kernel\":[{}],\"platform\":[{}]}}", hx(*d), hx(*h), a9(k), a9(p))).collect();
        let or: Vec<String> = bm.origin.iter().map(|(d, h, k, p)| format!("{{\"d\":{},\"h\":{},\"kernel\":[{}],\"platform\":[{}]}}", hx(*d), hx(*h), a9(k), a9(p))).collect();
        js += &format!(",\"matrices\":{{\"stationary\":[{}],\"origin\":[{}],\"moving_digest\":{}}}", st.join(","), or.join(","), hd(moving_digest(bm)));
    }

    // ---- held, kind 1, and the same in kind 0 (WB3's side by side)
    for (key, k1) in [("held_k1", true), ("held_k0", false)] {
        let mut parts = Vec::new();
        for &d in SCRIPT_AXES.iter() {
            let b = bm.st(d, H_HELD, kernel);
            for kind in [HALF16, CORNERS] {
                for mask in [1i32, PLACES3] {
                    let mut w = new();
                    held_k(&mut w, rows, d, kind, mask, if k1 { Some(&b) } else { None });
                    let (r, rets, push) = beat_script(&mut w, kind != HALF16, kind == CORNERS);
                    parts.push(format!("{{\"d\":{},\"carrier\":{},\"mask\":{},\"rows\":[{}],\"returns\":[{}],\"push\":{}}}", hx(d), kind, mask, r.join(","), rets.join(","), push));
                }
            }
        }
        js += &format!(",\"{}\":[{}]", key, parts.join(","));
    }

    // ---- moving, kind 1 and kind 0: HALF16 with one read at p in {0, 5, 10, 15} and CORNERS {0}, at (22, 1.0), (67, 1.0);
    // at (37, 1.3) CORNERS {0} and HALF16 p = 5
    for (key, k1) in [("moving_k1", true), ("moving_k0", false)] {
        let mut parts = Vec::new();
        for &(d, s) in MOVE_KEYS.iter() {
            let list = bm.mv(d, s, kernel).clone();
            let cases: Vec<(i32, i32)> = if s == 1.0 {
                vec![(HALF16, 1), (HALF16, 1 << 5), (HALF16, 1 << 10), (HALF16, 1 << 15), (CORNERS, 1)]
            } else {
                vec![(CORNERS, 1), (HALF16, 1 << 5)]
            };
            for (kind, mask) in cases {
                let mut w = new();
                moving_k(&mut w, rows, d, s, kind, mask, k1);
                let full = kind == CORNERS;
                let r = if k1 { moving_script_k1(&mut w, &list, full, full) } else { moving_script_full(&mut w, full) };
                parts.push(format!("{{\"d\":{},\"s\":{},\"carrier\":{},\"mask\":{},\"rows\":[{}]}}", hx(d), hx(s), kind, mask, r.join(",")));
            }
        }
        js += &format!(",\"{}\":[{}]", key, parts.join(","));
    }

    // ---- columns, kind 1 and kind 0: NODES45 at every script axis and width, one beat from e_j
    for (key, k1) in [("columns_k1", true), ("columns_k0", false)] {
        let mut parts = Vec::new();
        for &d in SCRIPT_AXES.iter() {
            for &h in NODE_H.iter() {
                let b = bm.st(d, h, kernel);
                let mut w = new();
                nodes_k(&mut w, rows, d, h, if k1 { Some(&b) } else { None });
                let (cols, rets) = columns(&mut w, 45);
                parts.push(format!("{{\"d\":{},\"h\":{},\"cols\":[{}],\"returns\":[{}]}}", hx(d), hx(h), cols_json(&cols), rets.join(",")));
            }
        }
        js += &format!(",\"{}\":[{}]", key, parts.join(","));
    }

    // ---- origin, both kinds: NODES45 state 0's columns (kind 1 through the origin's own matrices); kind 0, FLAV after 1,000 beats
    {
        let mut parts = Vec::new();
        for &d in SCRIPT_AXES.iter() {
            for &h in NODE_H.iter() {
                let b = bm.org(d, h, kernel);
                let mut w1 = new();
                nodes_k(&mut w1, rows, d, h, Some(&b));
                let (c1, _) = columns(&mut w1, 45);
                let mut w0 = new();
                nodes_k(&mut w0, rows, d, h, None);
                let (c0, _) = columns(&mut w0, 45);
                assert_eq!(w0.set_carrier(TABLE), 1);
                for _ in 0..1000 {
                    w0.beat(0);
                }
                let f = w0.f(0);
                parts.push(format!(
                    "{{\"d\":{},\"h\":{},\"cols_k0\":[{}],\"cols_k1\":[{}],\"flav1000_k0\":[{},{},{}]}}",
                    hx(d),
                    hx(h),
                    cols_json(&c0[..1]),
                    cols_json(&c1[..1]),
                    hx(f[0]),
                    hx(f[1]),
                    hx(f[2])
                ));
            }
        }
        js += &format!(",\"origin\":[{}]", parts.join(","));
    }

    // ---- after wc_init: kind 1 with eighteen entries, wc_init, then the record's axes script for 10 beats; beside kind 0's
    {
        let b = bm.st(AXIS_ONE, H_HELD, kernel);
        let mut st = Vec::new();
        for k1 in [true, false] {
            let mut w = new();
            if k1 {
                held_k(&mut w, rows, AXIS_ONE, CORNERS, PLACES3, Some(&b));
                // slot 0 written by the setup; slot 1 completes the eighteen
                let bc = w.bcount();
                assert_eq!(bc, 9);
                for (q, x) in flat(&b).iter().enumerate() {
                    assert_eq!(w.bmat(1, q as i32, *x), 1);
                }
            }
            w.init();
            assert_eq!(w.params(0.02, H_HELD, 0.01, 0, 1), 1);
            assert_eq!(w.set_carrier(CORNERS), 1);
            assert_eq!(w.reads(0, 16, PLACES3), 1);
            for _ in 0..10 {
                w.beat(1);
            }
            st.push(state_json(&w, true));
        }
        js += &format!(",\"after_init\":{{\"k1\":{},\"k0\":{},\"equal\":{}}}", st[0], st[1], st[0] == st[1]);
    }

    // ---- refuse
    js += &format!(",\"refuse\":{}", refuse_a2(&mut new(), rows, bm, kernel));
    js += "}\n";
    js
}

/// The moving script with every state in full or digested (kind 0's twin of `moving_script_k1`).
fn moving_script_full<E: WordsEngineA2>(w: &mut E, full: bool) -> Vec<String> {
    if full {
        return moving_script(w, true);
    }
    let mut rows = Vec::new();
    for b in 1..=T_MOVE as usize {
        let r = w.beat(0);
        if AT_MOVE.contains(&b) {
            rows.push(format!("{{\"beat\":{},\"ret\":{},\"state\":{}}}", b, hx(r), state_json(w, false)));
        }
    }
    rows
}

/// The refuse script of section 5: returns as strings, `bcount` after each refused `wc_bmat`, `t` after each beat; then
/// `refusals` and amendment 2's state digest.
fn refuse_a2<E: WordsEngineA2>(w: &mut E, rows: &Rows, bm: &Bmats, kernel: bool) -> String {
    let b = bm.st(AXIS_ONE, H_HELD, kernel);
    let bf = flat(&b);
    let list = bm.mv(MOVE_KEYS[2].0, MOVE_KEYS[2].1, kernel).clone();
    let (n0, n2) = rows.axis(AXIS_ONE);
    let (o0, o2) = rows.axis(SCRIPT_AXES[1]);
    let mut r: Vec<String> = Vec::new();
    let i = |r: &mut Vec<String>, x: i32| r.push(x.to_string());
    let bc = |r: &mut Vec<String>, w: &E| r.push(format!("bcount {}", w.bcount()));
    let beat = |r: &mut Vec<String>, w: &mut E, p: i32| {
        let x = w.beat(p);
        r.push(format!("{} t {}", hx(x).trim_matches('"'), w.t_now()));
    };
    let nine = |w: &mut E, slot: i32, upto: usize| {
        for q in 0..upto {
            assert_eq!(w.bmat(slot, q as i32, bf[q]), 1);
        }
    };
    w.init();
    i(&mut r, w.kind(2));
    i(&mut r, w.kind(-1));
    i(&mut r, w.bmat(0, 0, 0.5)); // in kind 0
    bc(&mut r, w);
    // stationary kind 1
    assert_eq!(w.axis(n0, n2), 1);
    assert_eq!(w.set_carrier(CORNERS), 1);
    assert_eq!(w.params(0.02, H_HELD, 0.01, 0, 1), 1);
    assert_eq!(w.reads(0, 16, 1), 1);
    i(&mut r, w.kind(1));
    i(&mut r, w.bmat(0, 1, 0.5)); // out of order
    bc(&mut r, w);
    i(&mut r, w.bmat(2, 0, 0.5)); // slot 2
    bc(&mut r, w);
    i(&mut r, w.bmat(0, 9, 0.5)); // q = 9
    bc(&mut r, w);
    i(&mut r, w.bmat(0, 0, f64::NAN));
    bc(&mut r, w);
    i(&mut r, w.bmat(0, 0, 1.0000000000000002));
    bc(&mut r, w);
    nine(w, 0, 8);
    beat(&mut r, w, 1); // 8 entries: refused
    assert_eq!(w.bmat(0, 8, bf[8]), 1);
    beat(&mut r, w, 1); // 9 entries: accepted
    // moving kind 1, T = 2
    assert_eq!(w.params(0.02, H_HELD, 0.01, 1, 2), 1);
    bc(&mut r, w);
    for k in 0..17 {
        assert_eq!(w.bmat((k / 9) as i32, (k % 9) as i32, list[0][k]), 1);
    }
    beat(&mut r, w, 0); // 17 entries: refused
    assert_eq!(w.bmat(1, 8, list[0][17]), 1);
    beat(&mut r, w, 0); // 18: accepted, t = 1
    bc(&mut r, w);
    beat(&mut r, w, 0); // no new entries: refused
    for k in 0..18 {
        assert_eq!(w.bmat((k / 9) as i32, (k % 9) as i32, list[1][k]), 1);
    }
    beat(&mut r, w, 0); // t = 2 = T after it
    for k in 0..18 {
        assert_eq!(w.bmat((k / 9) as i32, (k % 9) as i32, list[2][k]), 1);
    }
    beat(&mut r, w, 0); // at t = T: refused
    // M1: a setter between the entries and the beat clears them
    assert_eq!(w.params(0.02, H_HELD, 0.01, 0, 1), 1);
    nine(w, 0, 9);
    i(&mut r, w.axis(o0, o2));
    bc(&mut r, w);
    beat(&mut r, w, 1);
    nine(w, 0, 9);
    i(&mut r, w.params(0.02, H_HELD, 0.01, 0, 1));
    bc(&mut r, w);
    beat(&mut r, w, 1);
    assert_eq!(w.params(0.02, H_HELD, 0.01, 1, 4), 1);
    for k in 0..18 {
        assert_eq!(w.bmat((k / 9) as i32, (k % 9) as i32, list[0][k]), 1);
    }
    i(&mut r, w.wscale(1.3));
    bc(&mut r, w);
    beat(&mut r, w, 0);
    assert_eq!(w.params(0.02, H_HELD, 0.01, 0, 1), 1);
    nine(w, 0, 9);
    i(&mut r, w.set_carrier(CORNERS));
    bc(&mut r, w);
    beat(&mut r, w, 1);
    let mut d = flav_bytes(w);
    d.extend(rent_bytes(w));
    d.extend(w.header_a2());
    format!(
        "{{\"returns\":[{}],\"refusals\":{},\"t\":{},\"digest\":{}}}",
        r.iter().map(|x| format!("\"{}\"", x)).collect::<Vec<_>>().join(","),
        w.refusals(),
        w.t_now(),
        hd(fnv(FNV0, &d))
    )
}
