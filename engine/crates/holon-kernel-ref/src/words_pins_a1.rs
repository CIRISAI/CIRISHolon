//! SPEC_WC amendment 1's pin scripts (`engine/kernel/SPEC_WC_AMEND1.md` section 6), generic over an engine: the referee
//! (`words::Words`, written by `examples/pinwc.rs` stage `a1`), the kernel (`kernel/gatewca.mjs`, the same scripts in the
//! same order) and the lane (`holon-gpu`'s `wcgpu`) produce the same text when they agree in every pinned bit (WA1, WA5).
//!
//! The rows the host writes (the script axes' bits, NODES45's and HELD108's `k` and `g`, and the imitation rows) are
//! formed once by the referee in platform mode and carried in `kernel/wca_rows.json` ([`Rows`]); every engine reads the
//! same bits from there.

use crate::words::{axis_bits, n_axis, Words, AXIS32, CORNERS, HALF16, TABLE};
use crate::words_pins::{flav_bytes, fnv, hd, hx, rent_bytes, sets_json, state_json, WordsEngine, FNV0};

/// The script axes, in degrees (amendment 1, section 6): off every ONE-READ-1 staked angle.
pub const SCRIPT_AXES: [f64; 7] = [7.0, 22.0, 37.0, 52.0, 67.0, 83.0, 89.5];
/// The record's axis, used only by WA3.
pub const RECORD_AXIS: f64 = 60.0;
/// Node-law widths `h` (`delta = 1.5 h`).
pub const NODE_H: [f64; 2] = [3.0 / 512.0, 5.0 / 512.0];
/// Width scales off the grid.
pub const SCALES: [f64; 2] = [0.7, 1.3];
/// The moving mode's `T` in every amendment-1 script.
pub const T_MOVE: i32 = 256;
/// The axis of the moving-scaled script, the table imitation, the table over a carrier and the refuse script's unit test.
pub const AXIS_ONE: f64 = 37.0;
/// The held script's two axes, and the axis clears' `A` and `B`.
pub const HELD_AXES: [f64; 2] = [22.0, 67.0];
const PLACES3: i32 = (1 << 0) | (1 << 5) | (1 << 10);
const AT: [usize; 5] = [1, 2, 10, 100, 4000];
const AT_OFF: [usize; 4] = [1, 2, 10, 100];
const AT_MOVE: [usize; 5] = [1, 2, 10, 100, 256];

pub trait WordsEngineA1: WordsEngine {
    fn axis(&mut self, n0: f64, n2: f64) -> i32;
    fn table(&mut self, nmodes: i32, nstate: i32) -> i32;
    fn gtab(&mut self, m: i32, s_idx: i32, g: f64) -> i32;
    fn mode(&mut self, i: i32, m: i32) -> i32;
    fn wscale(&mut self, s: f64) -> i32;
    fn fset(&mut self, i: i32, f0: f64, f1: f64, f2: f64) -> i32;
    fn flav(&mut self, i: i32, q: i32) -> f64;
    /// The header's bytes `0x0 .. 0x67`.
    fn header(&self) -> Vec<u8>;
}

impl WordsEngineA1 for Words {
    fn axis(&mut self, n0: f64, n2: f64) -> i32 { Words::axis(self, n0, n2) }
    fn table(&mut self, nmodes: i32, nstate: i32) -> i32 { Words::table(self, nmodes, nstate) }
    fn gtab(&mut self, m: i32, s_idx: i32, g: f64) -> i32 { Words::gtab_set(self, m, s_idx, g) }
    fn mode(&mut self, i: i32, m: i32) -> i32 { Words::mode_set(self, i, m) }
    fn wscale(&mut self, s: f64) -> i32 { Words::wscale(self, s) }
    fn fset(&mut self, i: i32, f0: f64, f1: f64, f2: f64) -> i32 { Words::fset(self, i, f0, f1, f2) }
    fn flav(&mut self, i: i32, q: i32) -> f64 { Words::flav(self, i, q) }
    fn header(&self) -> Vec<u8> { Words::header_bytes(self) }
}

/// WA3's record script with the insertion: `wc_axis(N0, N2)` and `wc_wscale(1.0)` immediately after every `wc_init`
/// (the frozen scripts call `init` exactly where `wclib.mjs`'s `setup` and the refuse block call `wc_init`).
pub struct AxisAfterInit<E: WordsEngineA1>(pub E);
impl<E: WordsEngineA1> WordsEngine for AxisAfterInit<E> {
    fn init(&mut self) {
        self.0.init();
        let n = n_axis();
        assert_eq!(self.0.axis(n[0], n[2]), 1);
        assert_eq!(self.0.wscale(1.0), 1);
    }
    fn params(&mut self, delta: f64, h: f64, a: f64, flags: i32, t_n: i32) -> i32 { self.0.params(delta, h, a, flags, t_n) }
    fn set_carrier(&mut self, kind: i32) -> i32 { self.0.set_carrier(kind) }
    fn reads(&mut self, lo: i32, hi: i32, mask: i32) -> i32 { self.0.reads(lo, hi, mask) }
    fn beat(&mut self, pump: i32) -> f64 { self.0.beat(pump) }
    fn rho(&self, lo: usize, hi: usize) -> f64 { self.0.rho(lo, hi) }
    fn rent_sum(&self, lo: usize, hi: usize) -> f64 { self.0.rent_sum(lo, hi) }
    fn rent_set(&mut self, bits: i32) -> f64 { self.0.rent_set(bits) }
    fn rho_set(&mut self, bits: i32) -> f64 { self.0.rho_set(bits) }
    fn push(&mut self, eps: f64) { self.0.push(eps) }
    fn save(&mut self) { self.0.save() }
    fn load(&mut self) { self.0.load() }
    fn refusals(&self) -> i32 { self.0.refusals() }
    fn nstate(&self) -> usize { self.0.nstate() }
    fn f(&self, i: usize) -> [f64; 3] { self.0.f(i) }
    fn rent(&self, i: usize) -> f64 { self.0.rent(i) }
    fn trig(&self, i: usize) -> [(f64, f64); 4] { self.0.trig(i) }
    fn e(&self, i: usize) -> f64 { self.0.e(i) }
}

/// The rows the host writes, formed by the referee in platform mode (`examples/pinwc.rs` stage `a1`).
#[derive(Clone, Debug, Default)]
pub struct Rows {
    pub ldd: String,
    pub rustc: String,
    /// `(d, n0, n2)` at each script axis, then the record's.
    pub axes: Vec<[f64; 3]>,
    pub record: [f64; 3],
    pub nodes_k: Vec<[f64; 3]>,
    pub nodes_g: Vec<[f64; 15]>,
    pub held_k: Vec<[f64; 3]>,
    pub held_g: Vec<[f64; 15]>,
    pub corners_g: Vec<[f64; 15]>,
    pub axis32_g: Vec<[f64; 15]>,
    pub half_g: Vec<[f64; 15]>,
}

/// FNV-1a 64 over a `k` list's f64 bits, little-endian bytes, in state order (amendment 1, section 2).
pub fn k_digest(ks: &[[f64; 3]]) -> u64 {
    let mut b = Vec::with_capacity(ks.len() * 24);
    for k in ks {
        for x in k {
            b.extend_from_slice(&x.to_le_bytes());
        }
    }
    fnv(FNV0, &b)
}
/// Section 2's bound digests.
pub const NODES45_DIGEST: u64 = 0x6d54_cf5f_a07b_8840;
pub const HELD108_DIGEST: u64 = 0xea8a_5f9d_85ab_e8a1;

/// The imitation rows: CORNERS' 8 modes (state `2c`'s `g`), AXIS32's 12, HALF16's first 128, from the frozen tables.
pub fn imitation_rows() -> (Vec<[f64; 15]>, Vec<[f64; 15]>, Vec<[f64; 15]>) {
    let rows = |kind: i32, states: Vec<usize>| -> Vec<[f64; 15]> {
        let mut w = Words::new(crate::words::Trig::Platform);
        w.init();
        assert_eq!(w.set_carrier(kind), 1);
        states.into_iter().map(|i| w.gvec(i)).collect()
    };
    (rows(CORNERS, (0..8).map(|c| 2 * c).collect()), rows(AXIS32, (0..12).collect()), rows(HALF16, (0..128).collect()))
}

fn arr<const N: usize>(v: &[f64; N]) -> String {
    format!("[{}]", v.iter().map(|x| hx(*x)).collect::<Vec<_>>().join(","))
}
fn arrs<const N: usize>(v: &[[f64; N]]) -> String {
    format!("[{}]", v.iter().map(arr).collect::<Vec<_>>().join(","))
}
fn esc(s: &str) -> String {
    s.replace('\\', "\\\\").replace('"', "\\\"")
}

impl Rows {
    pub fn axis(&self, d: f64) -> (f64, f64) {
        let r = self.axes.iter().chain(std::iter::once(&self.record)).find(|a| a[0] == d).expect("axis not in the rows");
        (r[1], r[2])
    }
    pub fn to_json(&self) -> String {
        let mut s = String::from("{\"spec\":\"SPEC_WC_AMEND1 rows\"");
        s += &format!(",\"ldd\":\"{}\",\"rustc\":\"{}\"", esc(&self.ldd), esc(&self.rustc));
        s += &format!(",\"axes\":{},\"record\":{}", arrs(&self.axes), arr(&self.record));
        s += &format!(",\"nodes45_digest\":{},\"nodes45_k\":{},\"nodes45_g\":{}", hd(k_digest(&self.nodes_k)), arrs(&self.nodes_k), arrs(&self.nodes_g));
        s += &format!(",\"held108_digest\":{},\"held108_k\":{},\"held108_g\":{}", hd(k_digest(&self.held_k)), arrs(&self.held_k), arrs(&self.held_g));
        s += &format!(",\"corners_g\":{},\"axis32_g\":{},\"half128_g\":{}", arrs(&self.corners_g), arrs(&self.axis32_g), arrs(&self.half_g));
        s += "}\n";
        s
    }
    /// Reads `to_json`'s text back (the lane's and the gates' way to the same bits).
    pub fn from_json(s: &str) -> Rows {
        fn hexes(s: &str, key: &str) -> Vec<f64> {
            let pat = format!("\"{}\":[", key);
            let a = s.find(&pat).unwrap_or_else(|| panic!("rows: no key {}", key)) + pat.len() - 1;
            let mut depth = 0i32;
            let mut out = Vec::new();
            let b = s.as_bytes();
            let mut i = a;
            loop {
                match b[i] {
                    b'[' => depth += 1,
                    b']' => {
                        depth -= 1;
                        if depth == 0 {
                            break;
                        }
                    }
                    b'"' => {
                        let j = i + 1 + s[i + 1..].find('"').unwrap();
                        out.push(f64::from_bits(u64::from_str_radix(&s[i + 3..j], 16).expect("hex")));
                        i = j;
                    }
                    _ => {}
                }
                i += 1;
            }
            out
        }
        fn rows<const N: usize>(v: Vec<f64>) -> Vec<[f64; N]> {
            assert_eq!(v.len() % N, 0);
            v.chunks(N).map(|c| { let mut r = [0.0; N]; r.copy_from_slice(c); r }).collect()
        }
        fn text(s: &str, key: &str) -> String {
            let pat = format!("\"{}\":\"", key);
            let a = s.find(&pat).map(|a| a + pat.len()).unwrap_or(0);
            let b = a + s[a..].find('"').unwrap_or(0);
            s[a..b].to_string()
        }
        let rec = hexes(s, "record");
        Rows {
            ldd: text(s, "ldd"),
            rustc: text(s, "rustc"),
            axes: rows(hexes(s, "axes")),
            record: [rec[0], rec[1], rec[2]],
            nodes_k: rows(hexes(s, "nodes45_k")),
            nodes_g: rows(hexes(s, "nodes45_g")),
            held_k: rows(hexes(s, "held108_k")),
            held_g: rows(hexes(s, "held108_g")),
            corners_g: rows(hexes(s, "corners_g")),
            axis32_g: rows(hexes(s, "axis32_g")),
            half_g: rows(hexes(s, "half128_g")),
        }
    }
}

/// The record's axis and the script axes as the host forms them (section 1): `(d, n0, n2)`.
pub fn axes_rows() -> (Vec<[f64; 3]>, [f64; 3]) {
    let a = SCRIPT_AXES.iter().map(|&d| { let (n0, n2) = axis_bits(d); [d, n0, n2] }).collect();
    let (r0, r2) = axis_bits(RECORD_AXIS);
    (a, [RECORD_AXIS, r0, r2])
}

/// Loads carrier 3's table: `wc_table`, the rows in row-major order, the modes in rising state order.
pub fn load_table<E: WordsEngineA1>(w: &mut E, g: &[[f64; 15]], modes: &[i32]) {
    assert_eq!(w.table(g.len() as i32, modes.len() as i32), 1, "wc_table refused");
    for (m, row) in g.iter().enumerate() {
        for (s, x) in row.iter().enumerate() {
            assert_eq!(w.gtab(m as i32, s as i32, *x), 1, "wc_gtab refused");
        }
    }
    for (i, m) in modes.iter().enumerate() {
        assert_eq!(w.mode(i as i32, *m), 1, "wc_mode refused");
    }
}

pub fn held_modes() -> Vec<i32> {
    (0..108 * 16).map(|i| (i / 16) as i32).collect()
}

/// The stationary beat script of SPEC_WC section 8 on the engine as it stands (FLAV after beats 1, 2, 10, 100, 4,000 with
/// the pump on, 100 off, then `wc_load` and `wc_push(1.0)`), with the set reads on CORNERS.
pub(crate) fn beat_script<E: WordsEngineA1>(w: &mut E, full: bool, sets: bool) -> (Vec<String>, Vec<String>, String) {
    let mut rows = Vec::new();
    let mut rets = Vec::new();
    for b in 1..=4000usize {
        let r = w.beat(1);
        if AT.contains(&b) {
            rets.push(hx(r));
            let mut s = state_json(w, full);
            if sets {
                s.pop();
                s += &format!(",{}}}", sets_json(w));
            }
            rows.push(format!("{{\"beat\":{},\"state\":{}}}", b, s));
        }
    }
    w.save();
    for b in 1..=100usize {
        let r = w.beat(0);
        if AT_OFF.contains(&b) {
            rets.push(hx(r));
            rows.push(format!("{{\"beat_off\":{},\"state\":{}}}", b, state_json(w, full)));
        }
    }
    w.load();
    w.push(1.0);
    (rows, rets, state_json(w, full))
}

/// The moving script: `T_MOVE` beats, pins at beats 1, 2, 10, 100 and 256.
pub(crate) fn moving_script<E: WordsEngineA1>(w: &mut E, sets: bool) -> Vec<String> {
    let mut rows = Vec::new();
    for b in 1..=T_MOVE as usize {
        let r = w.beat(0);
        if AT_MOVE.contains(&b) {
            let mut s = state_json(w, true);
            if sets {
                s.pop();
                s += &format!(",{}}}", sets_json(w));
            }
            rows.push(format!("{{\"beat\":{},\"ret\":{},\"state\":{}}}", b, hx(r), s));
        }
    }
    rows
}

/// Per-state `wc_rho(i, i + 1)`: FNV-1a 64 over the bits, the first 32 states, and FLAV's digest.
fn rho_states<E: WordsEngineA1>(w: &E) -> String {
    let n = w.nstate();
    let mut b = Vec::with_capacity(8 * n);
    let mut first = Vec::new();
    for i in 0..n {
        let r = w.rho(i, i + 1);
        b.extend_from_slice(&r.to_le_bytes());
        if i < 32 {
            first.push(hx(r));
        }
    }
    format!("{{\"rho_digest\":{},\"rho_first\":[{}],\"flav_digest\":{}}}", hd(fnv(FNV0, &b)), first.join(","), hd(fnv(FNV0, &flav_bytes(w))))
}

pub(crate) fn held_setup<E: WordsEngineA1>(w: &mut E, rows: &Rows, d: f64) {
    let (n0, n2) = rows.axis(d);
    w.init();
    assert_eq!(w.axis(n0, n2), 1);
    load_table(w, &rows.held_g, &held_modes());
    assert_eq!(w.set_carrier(TABLE), 1);
    assert_eq!(w.params(0.02, 0.02, 0.0, 1, T_MOVE), 1);
    for i in 0..w.nstate() {
        assert_eq!(w.reads(i as i32, i as i32 + 1, 1 << (i % 16)), 1);
    }
}

/// The refuse script (section 6), returns as strings, then `refusals` and the state's digest.
fn refuse_script<E: WordsEngineA1>(w: &mut E, rows: &Rows) -> String {
    let (n0, n2) = rows.axis(AXIS_ONE);
    let mut r: Vec<String> = Vec::new();
    let i = |r: &mut Vec<String>, x: i32| r.push(x.to_string());
    w.init();
    i(&mut r, w.set_carrier(3)); // right after wc_init
    i(&mut r, w.axis(f64::NAN, n2));
    i(&mut r, w.axis(f64::INFINITY, n2));
    i(&mut r, w.axis(-0.1, n2));
    i(&mut r, w.axis(1.1, n2));
    i(&mut r, w.axis((1.0 + 1e-9) * n0, (1.0 + 1e-9) * n2));
    i(&mut r, w.table(0, 1));
    i(&mut r, w.table(129, 1));
    i(&mut r, w.table(1, 4097));
    i(&mut r, w.gtab(0, 0, 0.0)); // before wc_table
    i(&mut r, w.table(2, 3));
    i(&mut r, w.gtab(0, 1, 0.5)); // out of order
    i(&mut r, w.gtab(2, 0, 0.5)); // m = tab_nmodes
    i(&mut r, w.gtab(0, 15, 0.5)); // s_idx = 15
    i(&mut r, w.gtab(0, 0, -1e-300));
    i(&mut r, w.gtab(0, 0, 2.0000000000000004));
    i(&mut r, w.gtab(0, 0, f64::NAN));
    for slot in 0..29 {
        i(&mut r, w.gtab(slot / 15, slot % 15, slot as f64 / 16.0));
    }
    i(&mut r, w.mode(0, 0));
    i(&mut r, w.mode(2, 1)); // skips a state
    i(&mut r, w.mode(1, 2)); // m out of range
    i(&mut r, w.mode(1, 1));
    i(&mut r, w.mode(2, 0));
    i(&mut r, w.mode(3, 0)); // i out of range
    i(&mut r, w.set_carrier(3)); // one g missing
    i(&mut r, w.gtab(1, 14, 0.25));
    i(&mut r, w.table(2, 3));
    for slot in 0..30 {
        i(&mut r, w.gtab(slot / 15, slot % 15, (30 - slot) as f64 / 16.0));
    }
    i(&mut r, w.mode(0, 1));
    i(&mut r, w.mode(1, 0));
    i(&mut r, w.set_carrier(3)); // one state unmapped
    i(&mut r, w.mode(2, 1));
    i(&mut r, w.set_carrier(3));
    i(&mut r, w.set_carrier(4));
    i(&mut r, w.wscale(0.0));
    i(&mut r, w.wscale(4.000000000000001));
    i(&mut r, w.wscale(1.3));
    i(&mut r, w.fset(0, f64::NAN, 0.0, 0.0));
    i(&mut r, w.fset(3, 0.0, 0.0, 1.0)); // i = nstate
    i(&mut r, w.fset(1, 0.6, 0.0, 0.8));
    r.push(hx(w.flav(1, 3)));
    r.push(hx(w.flav(1, 0)));
    r.push(hx(w.flav(3, 0)));
    let mut b = flav_bytes(w);
    b.extend(rent_bytes(w));
    b.extend(w.header());
    format!(
        "{{\"returns\":[{}],\"refusals\":{},\"digest\":{}}}",
        r.iter().map(|x| format!("\"{}\"", x.trim_matches('"'))).collect::<Vec<_>>().join(","),
        w.refusals(),
        hd(fnv(FNV0, &b))
    )
}

/// Every script of amendment 1's section 6 but the record (WA3 regenerates `pinswc.json` itself), on any engine.
pub fn pins_a1_json<E: WordsEngineA1>(new: &dyn Fn() -> E, rows: &Rows) -> String {
    let mut js = String::from("{\"spec\":\"SPEC_WC_AMEND1\",\"trig\":\"kernel\"");
    js += &format!(",\"nodes45_digest\":{},\"held108_digest\":{}", hd(k_digest(&rows.nodes_k)), hd(k_digest(&rows.held_k)));

    // ---- axes: HALF16 and CORNERS under {0} and {0, 5, 10} at every script axis, from wc_axis
    let mut parts = Vec::new();
    for &d in SCRIPT_AXES.iter() {
        let (n0, n2) = rows.axis(d);
        for kind in [HALF16, CORNERS] {
            for mask in [1i32, PLACES3] {
                let mut w = new();
                w.init();
                assert_eq!(w.params(0.02, 0.02, 0.01, 0, 1), 1);
                assert_eq!(w.set_carrier(kind), 1);
                assert_eq!(w.reads(0, w.nstate() as i32, mask), 1);
                assert_eq!(w.axis(n0, n2), 1);
                let (r, rets, push) = beat_script(&mut w, kind != HALF16, kind == CORNERS);
                parts.push(format!("{{\"d\":{},\"carrier\":{},\"mask\":{},\"rows\":[{}],\"returns\":[{}],\"push\":{}}}", hx(d), kind, mask, r.join(","), rets.join(","), push));
            }
        }
    }
    js += &format!(",\"axes\":[{}]", parts.join(","));

    // ---- B8: one stationary run at s = 1.3, pinned beside s = 1.0's
    {
        let (n0, n2) = rows.axis(AXIS_ONE);
        let mut st = Vec::new();
        for s in [1.0, 1.3] {
            let mut w = new();
            w.init();
            w.params(0.02, 0.02, 0.01, 0, 1);
            w.set_carrier(CORNERS);
            w.reads(0, 16, PLACES3);
            assert_eq!(w.axis(n0, n2), 1);
            assert_eq!(w.wscale(s), 1);
            for _ in 0..4000 {
                w.beat(1);
            }
            st.push(state_json(&w, true));
        }
        js += &format!(",\"b8\":{{\"d\":{},\"s1\":{},\"s13\":{},\"equal\":{}}}", hx(AXIS_ONE), st[0], st[1], st[0] == st[1]);
    }

    // ---- nodes: NODES45 at every script axis and node-law h, the beat map's three columns, then 1,000 beats
    let mut parts = Vec::new();
    let ident: Vec<i32> = (0..45).collect();
    for &d in SCRIPT_AXES.iter() {
        let (n0, n2) = rows.axis(d);
        for &h in NODE_H.iter() {
            let delta = 1.5 * h;
            let mut w = new();
            w.init();
            assert_eq!(w.axis(n0, n2), 1);
            load_table(&mut w, &rows.nodes_g, &ident);
            assert_eq!(w.set_carrier(TABLE), 1);
            assert_eq!(w.params(delta, h, 0.0, 0, 1), 1);
            assert_eq!(w.reads(0, 45, 1), 1);
            let mut cols = vec![Vec::new(); 45];
            let mut rets = Vec::new();
            for j in 0..3 {
                let mut e = [0.0; 3];
                e[j] = 1.0;
                for i in 0..45 {
                    assert_eq!(w.fset(i, e[0], e[1], e[2]), 1);
                }
                rets.push(hx(w.beat(0)));
                for i in 0..45 {
                    for q in 0..3 {
                        cols[i as usize].push(hx(w.flav(i, q)));
                    }
                }
            }
            assert_eq!(w.set_carrier(TABLE), 1);
            for _ in 0..1000 {
                w.beat(0);
            }
            let c: Vec<String> = cols.iter().map(|v| format!("[{}]", v.join(","))).collect();
            parts.push(format!("{{\"d\":{},\"h\":{},\"cols\":[{}],\"returns\":[{}],\"after\":{}}}", hx(d), hx(h), c.join(","), rets.join(","), state_json(&w, true)));
        }
    }
    js += &format!(",\"nodes\":[{}]", parts.join(","));

    // ---- held: HELD108 in the moving mode at two axes and three width scales
    let mut parts = Vec::new();
    for &d in HELD_AXES.iter() {
        for s in [1.0, SCALES[0], SCALES[1]] {
            let mut w = new();
            held_setup(&mut w, rows, d);
            assert_eq!(w.wscale(s), 1);
            for _ in 0..T_MOVE {
                w.beat(0);
            }
            parts.push(format!("{{\"d\":{},\"s\":{},\"read\":{}}}", hx(d), hx(s), rho_states(&w)));
        }
    }
    js += &format!(",\"held\":[{}]", parts.join(","));

    // ---- moving, scaled: CORNERS at AXIS_ONE, masks {0} and {0, 5, 10}, T = 256, s in SCALES
    let mut parts = Vec::new();
    {
        let (n0, n2) = rows.axis(AXIS_ONE);
        for mask in [1i32, PLACES3] {
            for &s in SCALES.iter() {
                let mut w = new();
                w.init();
                assert_eq!(w.params(0.02, 0.02, 0.01, 1, T_MOVE), 1);
                assert_eq!(w.set_carrier(CORNERS), 1);
                assert_eq!(w.reads(0, 16, mask), 1);
                assert_eq!(w.axis(n0, n2), 1);
                assert_eq!(w.wscale(s), 1);
                let r = moving_script(&mut w, true);
                parts.push(format!("{{\"mask\":{},\"s\":{},\"rows\":[{}]}}", mask, hx(s), r.join(",")));
            }
        }
    }
    js += &format!(",\"moving_scaled\":[{}]", parts.join(","));

    // ---- axis clears: a held run at A, wc_save, wc_axis(B), RENT, wc_load, FLAV; then HELD108 moving across the change
    {
        let (a0, a2) = rows.axis(HELD_AXES[0]);
        let (b0, b2) = rows.axis(HELD_AXES[1]);
        let mut w = new();
        w.init();
        w.params(0.02, 0.02, 0.01, 0, 1);
        w.set_carrier(CORNERS);
        w.reads(0, 16, PLACES3);
        assert_eq!(w.axis(a0, a2), 1);
        for _ in 0..100 {
            w.beat(1);
        }
        w.save();
        assert_eq!(w.axis(b0, b2), 1);
        let rent: Vec<String> = (0..16).map(|i| hx(w.rent(i))).collect();
        w.load();
        let after = state_json(&w, true);
        let mut m = new();
        held_setup(&mut m, rows, HELD_AXES[0]);
        for _ in 0..100 {
            m.beat(0);
        }
        assert_eq!(m.axis(b0, b2), 1);
        for _ in 0..T_MOVE {
            m.beat(0);
        }
        js += &format!(",\"axis_clears\":{{\"rent\":[{}],\"after_load\":{},\"moving\":{}}}", rent.join(","), after, rho_states(&m));
    }

    // ---- table imitation: carrier 3 holding CORNERS', AXIS32's and HALF16's first 128 rows; the beat and moving scripts
    let mut parts = Vec::new();
    {
        let (n0, n2) = rows.axis(AXIS_ONE);
        let cases: [(&str, &Vec<[f64; 15]>, Vec<i32>); 3] = [
            ("corners", &rows.corners_g, (0..16).map(|i| i >> 1).collect()),
            ("axis32", &rows.axis32_g, (0..12).collect()),
            ("half128", &rows.half_g, (0..128).collect()),
        ];
        for (name, g, modes) in cases.iter() {
            let ns = modes.len() as i32;
            for mask in [1i32, PLACES3] {
                let mut w = new();
                w.init();
                assert_eq!(w.axis(n0, n2), 1);
                load_table(&mut w, g, modes);
                assert_eq!(w.set_carrier(TABLE), 1);
                assert_eq!(w.params(0.02, 0.02, 0.01, 0, 1), 1);
                assert_eq!(w.reads(0, ns, mask), 1);
                let (r, rets, push) = beat_script(&mut w, true, false);
                parts.push(format!("{{\"rows\":\"{}\",\"mode\":\"held\",\"mask\":{},\"pins\":[{}],\"returns\":[{}],\"push\":{}}}", name, mask, r.join(","), rets.join(","), push));
            }
            for mask in [1i32 << 0, 1 << 5, 1 << 10, 1 << 15] {
                let mut w = new();
                w.init();
                assert_eq!(w.axis(n0, n2), 1);
                load_table(&mut w, g, modes);
                assert_eq!(w.set_carrier(TABLE), 1);
                assert_eq!(w.params(0.02, 0.02, 0.01, 1, T_MOVE), 1);
                assert_eq!(w.reads(0, ns, mask), 1);
                let r = moving_script(&mut w, false);
                parts.push(format!("{{\"rows\":\"{}\",\"mode\":\"moving\",\"mask\":{},\"pins\":[{}]}}", name, mask, r.join(",")));
            }
        }
    }
    js += &format!(",\"imitation\":[{}]", parts.join(","));

    // ---- table over a carrier: wc_table, the rows and the modes, wc_carrier(1), wc_carrier(3), ten beats
    {
        let (n0, n2) = rows.axis(AXIS_ONE);
        let mut w = new();
        w.init();
        assert_eq!(w.params(0.02, 0.02, 0.01, 0, 1), 1);
        assert_eq!(w.axis(n0, n2), 1);
        let modes: Vec<i32> = (0..16).map(|i| i >> 1).collect();
        load_table(&mut w, &rows.corners_g, &modes);
        assert_eq!(w.set_carrier(CORNERS), 1);
        assert_eq!(w.set_carrier(TABLE), 1);
        let rets: Vec<String> = (0..10).map(|_| hx(w.beat(1))).collect();
        js += &format!(",\"over\":{{\"returns\":[{}],\"state\":{}}}", rets.join(","), state_json(&w, true));
    }

    // ---- refuse
    {
        let mut w = new();
        js += &format!(",\"refuse\":{}", refuse_script(&mut w, rows));
    }
    js += "}\n";
    js
}
