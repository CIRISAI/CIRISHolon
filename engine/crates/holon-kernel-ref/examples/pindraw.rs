//! The pin writer and referee-side gates of the draw-buffer ABI (`kernel/DRAW_ABI.md`, scripts of section 6).
//!
//! With no argument: runs every script (the existing tiers' pin scripts with a build after each call that pins marks,
//! DG8a to DG8f on S1 fine at frame 3, DG9 on `draw_test_put`) and writes `engine/kernel/pinsdraw.json`; the shape is in
//! `kernel/PINSDRAW_SHAPE.md`. With an argument (`DG2`, `DG3`, `DG8`, `DG8C`, `DG9`, `ALL`): runs that referee-side gate,
//! prints one line per check then `<GATE> PASS` or `FAIL` (exit 1).
//!
//! The tiers' marks are the bytes their referee modules already expose: `Kernel::marks_bytes` (S0), `Kernel3::marks_bytes`
//! (S1, S1P), `Kernel2::marks_bytes` (S2), `Kernel3n::marks_bytes` (S3), `Mirror::marks_bytes` (S4), `Read1R::marks_bytes`
//! (S1R). The tile coarse bit is the tier's state word (`state() == 1`; S0, S1, S1P, S2, S1R), 1 for S3, 0 for S4.

use holon_kernel_ref::atom4::Mirror;
use holon_kernel_ref::draw::*;
use holon_kernel_ref::kernel3::Kernel3;
use holon_kernel_ref::links2::Kernel2;
use holon_kernel_ref::nucleus3::{rows as nuc_rows, Kernel3n};
use holon_kernel_ref::read1r::Read1R;
use holon_kernel_ref::Kernel;
use std::fmt::Write as _;

fn hd(x: u64) -> String {
    format!("\"0x{:016x}\"", x)
}
fn hex(b: &[u8]) -> String {
    let mut s = String::with_capacity(b.len() * 2);
    for v in b {
        let _ = write!(s, "{:02x}", v);
    }
    s
}
fn hf(x: f64) -> String {
    format!("\"0x{:016x}\"", x.to_bits())
}

fn row_json(r: &Row) -> String {
    format!("[{},{},{},{},{},{},{},{}]", hd(r.tile), r.first, r.count, r.layer, r.screen, r.kind, r.pinned, r.coarse)
}

fn built_json(b: &Built, with_bytes: bool) -> String {
    let rows: Vec<String> = b.rows.iter().map(row_json).collect();
    let mut s = format!(
        "{{\"ret\":{},\"count\":{},\"rows\":[{}],\"dropped\":{},\"skipped\":{},\"zeroed\":{},\"refusals\":{},\"digest\":{},\"frame_digest\":{},\"bytes_fnv\":{}",
        b.ret,
        b.count,
        rows.join(","),
        b.dropped,
        b.skipped,
        b.zeroed,
        b.refusals,
        hd(b.digest),
        hd(b.frame_digest),
        hd(fnv(&b.bytes))
    );
    if with_bytes {
        let _ = write!(s, ",\"bytes\":\"{}\"", hex(&b.bytes));
    }
    s.push('}');
    s
}

/// Records of `src` with a non-finite f32 among bytes 0..39.
fn nonfinite(src: &[u8]) -> u64 {
    let mut n = 0;
    for r in src.chunks_exact(RECORD) {
        if (0..10).any(|j| !f32::from_le_bytes([r[4 * j], r[4 * j + 1], r[4 * j + 2], r[4 * j + 3]]).is_finite()) {
            n += 1;
        }
    }
    n
}

/// One call of a script, after its build.
pub struct Call<'a> {
    pub label: &'a str,
    pub n: usize,
    pub coarse: bool,
    pub src: &'a [u8],
    pub built: &'a Built,
}

pub trait Sink {
    fn begin(&mut self, name: &str, tier: &str, tile: u64);
    fn call(&mut self, c: &Call);
    fn end(&mut self);
}

struct Runner<'a> {
    sink: &'a mut dyn Sink,
    d: Draw,
    tile: u64,
}

impl<'a> Runner<'a> {
    fn new(sink: &'a mut dyn Sink) -> Runner<'a> {
        Runner { sink, d: Draw::new(), tile: 0 }
    }
    fn start(&mut self, name: &str, tier: &str, tile: u64) {
        self.d = Draw::new();
        self.tile = tile;
        self.sink.begin(name, tier, tile);
    }
    fn call(&mut self, label: &str, marks: &[u8], n: usize, coarse: bool) {
        assert!(marks.len() >= n * RECORD, "{}: marks shorter than the count", label);
        let src = &marks[..n * RECORD];
        let b = self.d.build(&[TileIn { tile: self.tile, coarse, marks: src }]);
        self.sink.call(&Call { label, n, coarse, src, built: &b });
    }
    fn finish(&mut self) {
        self.sink.end();
    }
}

fn s0_go(r: &mut Runner, k: &mut Kernel, n: i32) {
    k.frame(n);
    r.call(&format!("frame {}", n), k.marks_bytes(), k.marks_bytes().len() / RECORD, k.state() == 1);
}

fn s0_script(r: &mut Runner) {
    for a in [1.0f64, 0.9] {
        let tag = if a == 1.0 { "1.0" } else { "0.9" };
        r.start(&format!("S0.straight.{}", tag), "S0", TILE_S0);
        let mut k = Kernel::new(a);
        for _ in 0..300 {
            k.frame(1);
            r.call("frame 1", k.marks_bytes(), k.marks_bytes().len() / RECORD, k.state() == 1);
        }
        r.finish();
    }
    for a in [1.0f64, 0.9] {
        let tag = if a == 1.0 { "1.0" } else { "0.9" };
        r.start(&format!("S0.zoom.{}", tag), "S0", TILE_S0);
        let mut k = Kernel::new(a);
        for _ in 0..100 {
            s0_go(r, &mut k, 1);
        }
        k.set_view(2.0, 300);
        s0_go(r, &mut k, 50);
        k.set_view(8.0, 75);
        s0_go(r, &mut k, 50);
        k.set_view(1.0, 601);
        for _ in 0..100 {
            s0_go(r, &mut k, 1);
        }
        r.finish();
    }
}

fn s1_call(r: &mut Runner, k: &mut Kernel3, n: i32) {
    k.frame(n);
    r.call(&format!("frame {}", n), k.marks_bytes(), k.mark_count() as usize, k.state() == 1);
}

fn s1_scripts(r: &mut Runner) {
    r.start("S1.straight3", "S1", TILE_S1);
    let mut k = Kernel3::new();
    k.init();
    for _ in 0..13 {
        s1_call(r, &mut k, 1);
    }
    r.finish();
    r.start("S1.coarse13", "S1", TILE_S1);
    k.init();
    for _ in 0..13 {
        s1_call(r, &mut k, 1);
    }
    k.set_view(4.0);
    s1_call(r, &mut k, 0);
    r.finish();
    r.start("S1.zoom3", "S1", TILE_S1);
    k.init();
    for _ in 0..5 {
        s1_call(r, &mut k, 1);
    }
    k.set_view(4.0);
    s1_call(r, &mut k, 4);
    k.set_view(1.0);
    for _ in 0..4 {
        s1_call(r, &mut k, 1);
    }
    r.finish();
    // S1P: the cycled walk
    r.start("S1P.straight3p", "S1P", TILE_S1);
    k.init();
    assert_eq!(k.cycle(1), 1);
    for _ in 0..12 {
        s1_call(r, &mut k, 1);
    }
    r.finish();
    r.start("S1P.coarse12p", "S1P", TILE_S1);
    k.init();
    assert_eq!(k.cycle(1), 1);
    for _ in 0..12 {
        s1_call(r, &mut k, 1);
    }
    k.set_view(4.0);
    s1_call(r, &mut k, 0);
    r.finish();
    r.start("S1P.zoom3p", "S1P", TILE_S1);
    k.init();
    assert_eq!(k.cycle(1), 1);
    for _ in 0..4 {
        s1_call(r, &mut k, 1);
    }
    k.set_view(4.0);
    s1_call(r, &mut k, 4);
    k.set_view(1.0);
    for _ in 0..4 {
        s1_call(r, &mut k, 1);
    }
    r.finish();
}

fn s2_call(r: &mut Runner, k: &mut Kernel2, n: i32) {
    k.frame(n);
    r.call(&format!("frame {}", n), k.marks_bytes(), k.mark_count() as usize, k.state() == 1);
}

fn s2_scripts(r: &mut Runner) {
    let mut k = Kernel2::new();
    for kind in 0..3 {
        r.start(&format!("S2.straight2.k{}", kind), "S2", TILE_S2);
        k.init(kind);
        for _ in 0..64 {
            s2_call(r, &mut k, 1);
        }
        r.finish();
    }
    r.start("S2.zoom2", "S2", TILE_S2);
    k.init(1);
    for _ in 0..16 {
        s2_call(r, &mut k, 1);
    }
    k.set_view(4.0);
    s2_call(r, &mut k, 32);
    k.set_view(1.0);
    for _ in 0..16 {
        s2_call(r, &mut k, 1);
    }
    r.finish();
    r.start("S2.refuse2", "S2", TILE_S2);
    k.init(2);
    for _ in 0..16 {
        s2_call(r, &mut k, 1);
    }
    k.set_view(4.0);
    for _ in 0..8 {
        s2_call(r, &mut k, 1);
    }
    k.set_view(1.0);
    for _ in 0..40 {
        s2_call(r, &mut k, 1);
    }
    r.finish();
}

fn s1r_word(r: &mut Runner, name: &str, t: i32, place: i32, flags: i32) {
    r.start(name, "S1R", TILE_S1R);
    let mut k = Read1R::new();
    assert_eq!(k.init(t, place, flags), 1);
    k.frame(t);
    r.call(&format!("frame {}", t), k.marks_bytes(), k.mark_count() as usize, k.state() == 1);
    r.finish();
}

fn s1r_scripts(r: &mut Runner) {
    for t in [128, 256, 512] {
        for place in [0, 5, 10, 15] {
            s1r_word(r, &format!("S1R.word.T{}.p{}", t, place), t, place, 0);
        }
    }
    for place in [0, 15] {
        s1r_word(r, &format!("S1R.still.p{}", place), 128, place, 1);
    }
    for place in [0, 5, 10, 15] {
        s1r_word(r, &format!("S1R.unread.p{}", place), 512, place, 2);
    }
    r.start("S1R.zoom1r", "S1R", TILE_S1R);
    let mut z = Read1R::new();
    z.init(128, 5, 0);
    for (n, view) in [(40, None), (40, Some(4.0)), (48, Some(1.0))] {
        if let Some(v) = view {
            z.set_view(v);
        }
        z.frame(n);
        r.call(&format!("frame {}", n), z.marks_bytes(), z.mark_count() as usize, z.state() == 1);
    }
    r.finish();
    r.start("S1R.refuse", "S1R", TILE_S1R);
    let mut k = Read1R::new();
    k.init(128, 5, 0);
    k.frame(128);
    r.call("frame 128", k.marks_bytes(), k.mark_count() as usize, k.state() == 1);
    r.finish();
}

fn s3_scripts(r: &mut Runner) {
    r.start("S3.all3n", "S3", TILE_S3);
    let mut k = Kernel3n::new();
    k.init();
    for row in nuc_rows() {
        k.assemble(row.z, row.a);
        k.frame(1);
        r.call(&format!("assemble {} {}; frame 1", row.z, row.a), k.marks_bytes(), k.mark_count() as usize, true);
    }
    r.finish();
    r.start("S3.fence3n", "S3", TILE_S3);
    k.init();
    // the 15 calls of pin3n's fence, a build after each
    enum C {
        A(i32, i32),
        F,
        V(f64),
    }
    let seq = [
        C::A(2, 3),
        C::F,
        C::A(92, 238),
        C::A(6, 12),
        C::F,
        C::V(0.01),
        C::F,
        C::F,
        C::F,
        C::F,
        C::F,
        C::V(0.5),
        C::F,
        C::A(1, 1),
        C::F,
        C::V(0.01),
        C::A(6, 13),
        C::F,
    ];
    let mut calls = 0;
    for c in &seq {
        let label = match c {
            C::A(z, a) => {
                k.assemble(*z, *a);
                format!("assemble {} {}", z, a)
            }
            C::F => {
                k.frame(1);
                "frame 1".to_string()
            }
            C::V(v) => {
                k.set_view(*v);
                continue;
            }
        };
        calls += 1;
        r.call(&label, k.marks_bytes(), k.mark_count() as usize, true);
    }
    assert_eq!(calls, 15);
    r.finish();
}

fn s4_scripts(r: &mut Runner) {
    let mut m = Mirror::kernel();
    for c in 0..2 {
        r.start(&format!("S4.acuity4.c{}", c), "S4", TILE_S4);
        m.a_boot();
        m.a_init(c, 1, 1, 0);
        for _ in 0..32 {
            m.a_frame(1);
            r.call("frame 1", m.marks_bytes(), m.mark_count() as usize, false);
        }
        m.a_snapshot();
        m.a_init(c, 1, 1, 0);
        m.a_set_frame(20.0, 20.0, 20.0, 10.0);
        for _ in 0..32 {
            m.a_frame(1);
            r.call("frame 1 framed", m.marks_bytes(), m.mark_count() as usize, false);
        }
        r.finish();
    }
    r.start("S4.fence4", "S4", TILE_S4);
    m.a_boot();
    for &(z, a) in &[(1, 2), (2, 4), (92, 238), (1, 1)] {
        m.a_init(0, z, a, 1);
        r.call(&format!("a_init 0 {} {} 1", z, a), m.marks_bytes(), m.mark_count() as usize, false);
    }
    m.a_frame(3);
    r.call("a_frame 3", m.marks_bytes(), m.mark_count() as usize, false);
    for (cx, cy, cz, h) in [(19.25, 20.0, 20.0, 0.5), (0.0, 0.0, 0.0, 0.5), (0.0, 0.0, 0.0, f64::INFINITY)] {
        m.a_set_frame(cx, cy, cz, h);
        m.a_frame(1);
        r.call(&format!("a_set_frame; a_frame 1 (half {})", h), m.marks_bytes(), m.mark_count() as usize, false);
    }
    r.finish();
}

pub fn run_scripts(sink: &mut dyn Sink) {
    // a Mirror and a Sim are large: the caller runs this on a thread with a big stack
    let mut r = Runner::new(sink);
    s0_script(&mut r);
    s1_scripts(&mut r);
    s2_scripts(&mut r);
    s1r_scripts(&mut r);
    s3_scripts(&mut r);
    s4_scripts(&mut r);
}

// ---- the JSON sink --------------------------------------------------------------------------------------------------

#[derive(Default)]
struct JsonSink {
    scripts: Vec<String>,
    cur: Option<(String, String, u64, Vec<String>)>,
    nonfinite: u64,
    records: u64,
    calls: u64,
}

impl Sink for JsonSink {
    fn begin(&mut self, name: &str, tier: &str, tile: u64) {
        self.cur = Some((name.to_string(), tier.to_string(), tile, Vec::new()));
    }
    fn call(&mut self, c: &Call) {
        let b = built_json(c.built, false);
        let body = &b[1..b.len() - 1];
        let j = format!("{{\"label\":\"{}\",\"n\":{},\"coarse\":{},{}}}", c.label, c.n, c.coarse as u8, body);
        self.records += c.n as u64;
        self.nonfinite += nonfinite(c.src);
        self.calls += 1;
        self.cur.as_mut().expect("call outside a script").3.push(j);
    }
    fn end(&mut self) {
        let (name, tier, tile, calls) = self.cur.take().expect("end outside a script");
        self.scripts.push(format!("{{\"name\":\"{}\",\"tier\":\"{}\",\"tile\":{},\"calls\":[{}]}}", name, tier, hd(tile), calls.join(",")));
    }
}

// ---- the fixed scripts: worked example, DG8, DG9 --------------------------------------------------------------------

fn s1_fine_frame3() -> Vec<u8> {
    let mut k = Kernel3::new();
    k.init();
    for _ in 0..3 {
        k.frame(1);
    }
    assert_eq!(k.state(), 0, "S1 at frame 3 is fine");
    let n = k.mark_count() as usize;
    k.marks_bytes()[..n * RECORD].to_vec()
}

/// A memory image for `test_two_tiles`: `bytes` at `base`.
fn mem_at(base: u32, bytes: Vec<u8>) -> impl Fn(u32, usize) -> Vec<u8> {
    move |a: u32, n: usize| {
        let o = (a - base) as usize;
        assert!(o + n <= bytes.len(), "the referee read past its memory image");
        bytes[o..o + n].to_vec()
    }
}

/// The source record i of DG8e.
fn e_record(i: u32) -> [u8; RECORD] {
    make_record(i as f32, 1, 0, 0)
}

#[allow(dead_code)]
struct Dg8 {
    json: String,
    n: usize,
    a: Built,
    b: Built,
    d: Built,
    e: Built,
    e_last: [u8; RECORD],
    f: Vec<(i32, i32, i32, i32, i32, Built)>,
    accept: Built,
    refusal_rets: [i32; 2],
    refusals_after_a: u32,
    cap_after: i32,
    marks: Vec<u8>,
    tagged_state: u32,
    cc: (u64, u64, u64),
}

const DG8_N0: usize = 8;

fn dg8(cc: (u64, u64, u64)) -> Dg8 {
    let marks = s1_fine_frame3();
    let n = marks.len() / RECORD;
    assert!(n > 4 && n >= DG8_N0 + 2, "S1 fine at frame 3 has {} records", n);
    let tagged_state = tagged(&marks, n);
    let mut d = Draw::new();

    // (a)
    assert_eq!(d.set_cap(4), 1);
    let a = d.build(&[TileIn { tile: TILE_S1, coarse: false, marks: &marks }]);
    let r0 = d.set_cap(0);
    let r1 = d.set_cap(65537);
    let refusals_after_a = d.refusals();
    let cap_after = d.cap();
    assert_eq!(d.set_cap(65536), 1);

    // (b)
    let mut mb = marks.clone();
    mb[48] = 13;
    let b = d.build(&[TileIn { tile: TILE_S1, coarse: false, marks: &mb }]);

    // (d)
    let mut md = marks.clone();
    md[DG8_N0 * RECORD + 44..DG8_N0 * RECORD + 48].copy_from_slice(&2u32.to_le_bytes());
    let src0 = MARKS3 as i32;
    let src1 = (MARKS3 as usize + DG8_N0 * RECORD) as i32;
    assert_eq!(d.set_cap(DG8_N0 as i32), 1);
    let ret = d.test_two_tiles(src0, DG8_N0 as i32, src1, (n - DG8_N0) as i32, &mem_at(MARKS3, md));
    let dd = d.built(ret);
    assert_eq!(d.set_cap(65536), 1);

    // (e)
    let mut me = Vec::with_capacity(70000 * RECORD);
    for i in 0..70000u32 {
        me.extend_from_slice(&e_record(i));
    }
    let ret = d.test_two_tiles(MARKS3 as i32, 70000, MARKS3 as i32, 0, &mem_at(MARKS3, me));
    let e = d.built(ret);
    let e_last = e_record(65535);

    // (f): after a-e on this instance
    let none = mem_at(MARKS3, Vec::new());
    let mut f = Vec::new();
    for (s0, n0, s1, n1) in [(DRAWBUF as i32, 10, MARKS3 as i32, 0), (MARKS3 as i32, -1, MARKS3 as i32, 0), (0x8000_0000u32 as i32, 1, MARKS3 as i32, 0)] {
        let ret = d.test_two_tiles(s0, n0, s1, n1, &none);
        f.push((s0, n0, s1, n1, ret, d.built(ret)));
    }
    let ret = d.test_two_tiles(DRAWBUF as i32, 0, MARKS3 as i32, 0, &none);
    let accept = d.built(ret);

    let mut json = String::new();
    let _ = write!(
        json,
        "{{\"state\":{{\"script\":\"S1.straight3\",\"frame\":3,\"n\":{},\"tagged\":{},\"marks\":\"{}\"}},",
        n,
        tagged_state,
        hex(&marks)
    );
    let _ = write!(
        json,
        "\"a\":{{\"cap\":4,\"set_cap_ret\":1,\"build\":{},\"refusal_calls\":[{{\"arg\":0,\"ret\":{},\"refusals\":1}},{{\"arg\":65537,\"ret\":{},\"refusals\":2}}],\"cap_after\":{},\"restore_ret\":1}},",
        built_json(&a, true),
        r0,
        r1,
        cap_after
    );
    let _ = write!(json, "\"b\":{{\"poke\":{{\"record\":0,\"offset\":48,\"value\":13}},\"build\":{}}},", built_json(&b, true));
    let _ = write!(json, "\"c\":{{\"scripts\":{},\"records\":{},\"nonfinite\":{}}},", cc.0, cc.1, cc.2);
    let _ = write!(
        json,
        "\"d\":{{\"n0\":{},\"n1\":{},\"src0\":{},\"src1\":{},\"poke\":{{\"record\":{},\"offset\":44,\"value\":2}},\"cap\":{},\"t_total\":2,\"ret\":{},\"build\":{},\"restore_ret\":1}},",
        DG8_N0,
        n - DG8_N0,
        src0 as u32,
        src1 as u32,
        DG8_N0,
        DG8_N0,
        dd.ret,
        built_json(&dd, true)
    );
    let _ = write!(
        json,
        "\"e\":{{\"n\":70000,\"src0\":{},\"record\":\"record i: f32(i) LE at bytes 0..3, bytes 4..39 zero, rgba 255,255,255,255 at 40..43, tag 0, kind 1, detail 0, flags 0, variant 0\",\"ret\":{},\"build\":{},\"row0\":{},\"last\":\"{}\",\"last_index\":65535}},",
        MARKS3,
        e.ret,
        built_json(&e, false),
        row_json(&e.rows[0]),
        hex(&e_last)
    );
    let calls: Vec<String> = f
        .iter()
        .map(|(s0, n0, s1, n1, ret, b)| {
            format!(
                "{{\"src0\":{},\"n0\":{},\"src1\":{},\"n1\":{},\"ret\":{},\"count\":{},\"rows\":{},\"dropped\":{},\"skipped\":{},\"zeroed\":{},\"refusals\":{}}}",
                s0,
                n0,
                s1,
                n1,
                ret,
                b.count,
                b.rows.len(),
                b.dropped,
                b.skipped,
                b.zeroed,
                b.refusals
            )
        })
        .collect();
    let _ = write!(json, "\"f\":{{\"calls\":[{}],\"accept_n0\":{{\"src0\":{},\"n0\":0,\"src1\":{},\"n1\":0,\"build\":{}}}}}}}", calls.join(","), DRAWBUF, MARKS3, built_json(&accept, false));
    Dg8 { json, n, a, b, d: dd, e, e_last, f, accept, refusal_rets: [r0, r1], refusals_after_a, cap_after, marks, tagged_state, cc }
}

const NAN: f64 = f64::NAN;

/// (case, kind, tile, args pos size aux angle)
fn dg9_cases() -> Vec<(&'static str, i32, u64, [f64; 10])> {
    let fin = [0.1, -2.5, 3.0, 1.0, 2.0, 3.0, 0.5, 0.25, 0.125, 0.7];
    let mut v = vec![("finite", 7, 0x4BF0u64, fin)];
    let mut c = fin;
    c[0] = NAN;
    c[4] = f64::INFINITY;
    v.push(("nan_px_inf_sy", 5, 0x4BF1, c));
    let mut c = fin;
    c[6] = 1e300;
    v.push(("huge_ax", 8, 0x4BF0, c));
    let mut c = fin;
    c[2] = 3.5e38;
    v.push(("f32_overflow_pz", 5, 0x4BF0, c));
    let mut c = fin;
    c[7] = 1e-50;
    v.push(("underflow_ay", 5, 0x4BF0, c));
    let mut c = fin;
    c[9] = f64::NEG_INFINITY;
    v.push(("neg_inf_angle", 10, 0x4BF1, c));
    v.push(("kind0", 0, 0x4BF0, fin));
    v.push(("kind11", 11, 0x4BF0, fin));
    v.push(("kind1", 1, 0x123456789ABCDEF0, fin));
    v
}

fn dg9_run(d: &mut Draw, kind: i32, tile: u64, a: &[f64; 10]) -> Built {
    let ret = d.test_put(kind, tile, a[0], a[1], a[2], a[3], a[4], a[5], a[6], a[7], a[8], a[9]);
    d.built(ret)
}

fn dg9_json() -> String {
    let mut d = Draw::new();
    let mut out = Vec::new();
    for (name, kind, tile, a) in dg9_cases() {
        let b = dg9_run(&mut d, kind, tile, &a);
        let refb = if name == "finite" || name == "kind1" {
            format!("\"{}\"", hex(&pack_put_ref(kind as u8, [a[0], a[1], a[2]], [a[3], a[4], a[5]], [a[6], a[7], a[8]], a[9])))
        } else {
            "null".to_string()
        };
        let args: Vec<String> = a.iter().map(|x| hf(*x)).collect();
        out.push(format!(
            "{{\"case\":\"{}\",\"kind\":{},\"tile\":{},\"args\":[{}],\"ret\":{},\"build\":{},\"ref\":{}}}",
            name,
            kind,
            hd(tile),
            args.join(","),
            b.ret,
            built_json(&b, true),
            refb
        ));
    }
    format!("[{}]", out.join(","))
}

fn worked_json() -> String {
    let (s0, s1) = worked_sources();
    let (_, b) = worked_example();
    let recs: Vec<String> = s0.chunks(RECORD).chain(s1.chunks(RECORD)).map(|r| format!("\"{}\"", hex(r))).collect();
    format!(
        "{{\"cap\":4,\"t_total\":{},\"records\":[{}],\"n0\":6,\"n1\":2,\"build\":{}}}",
        tagged(&s0, 6) + tagged(&s1, 2),
        recs.join(","),
        built_json(&b, true)
    )
}

fn constants_json() -> String {
    format!(
        "{{\"record\":{},\"row_bytes\":{},\"buf_records\":{},\"cap_default\":{},\"drawbuf\":{},\"drawtab\":{},\"mem_end\":{},\"guard_end\":{},\"marks3\":{},\"basis\":{},\"tiles\":{{\"S0\":{},\"S1\":{},\"S2\":{},\"S3\":{},\"S4\":{},\"S1R\":{},\"A\":{},\"B\":{}}}}}",
        RECORD,
        ROW_BYTES,
        BUF_RECORDS,
        BUF_RECORDS,
        DRAWBUF,
        DRAWTAB,
        MEM_END,
        GUARD_END,
        MARKS3,
        hd(BASIS),
        hd(TILE_S0),
        hd(TILE_S1),
        hd(TILE_S2),
        hd(TILE_S3),
        hd(TILE_S4),
        hd(TILE_S1R),
        hd(TILE_A),
        hd(TILE_B)
    )
}

fn write_pins() {
    let mut sink = JsonSink::default();
    run_scripts(&mut sink);
    let cc = (sink.scripts.len() as u64, sink.records, sink.nonfinite);
    println!("{} scripts, {} calls, {} native records, {} with a non-finite f32", cc.0, sink.calls, cc.1, cc.2);
    let d8 = dg8(cc);
    println!("DG8 state: S1 fine at frame 3, n = {}, tagged {}", d8.n, d8.tagged_state);
    let zero = {
        let mut d = Draw::new();
        d.begin(0);
        d.end();
        format!("{{\"digest\":{},\"frame_digest\":{}}}", hd(d.digest()), hd(d.frame_digest()))
    };
    let json = format!(
        "{{\"constants\":{},\"zero\":{},\"worked\":{},\"scripts\":[{}],\"dg8\":{},\"dg9\":{}}}\n",
        constants_json(),
        zero,
        worked_json(),
        sink.scripts.join(","),
        d8.json,
        dg9_json()
    );
    let path = concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel/pinsdraw.json");
    std::fs::write(path, json).expect("write pinsdraw.json");
    println!("wrote {}", path);
}

// ---- the referee-side gates -----------------------------------------------------------------------------------------

#[derive(Default)]
struct Report {
    lines: Vec<(String, bool)>,
}

impl Report {
    fn check(&mut self, what: &str, ok: bool) {
        println!("  {} {}", if ok { "ok  " } else { "FAIL" }, what);
        self.lines.push((what.to_string(), ok));
    }
    fn pass(&self) -> bool {
        self.lines.iter().all(|l| l.1)
    }
}

/// DG2, DG3 and DG8c over every build of every script.
#[derive(Default)]
struct GateSink {
    calls: u64,
    digest_bad: u64,
    rows_bad: Vec<String>,
    outcome_bad: u64,
    nonfinite: u64,
    records: u64,
    coarse_tile_calls: u64,
    pinned_rows: u64,
    multi_kind: u64,
    cur: String,
}

fn rows_ok(b: &Built, tile: u64, coarse: bool) -> Result<(), String> {
    let mut next = 0u32;
    let mut prev: Option<(u8, u8)> = None;
    for r in &b.rows {
        if r.count == 0 {
            return Err("a count-0 row".into());
        }
        if r.first != next {
            return Err(format!("first {} != prefix sum {}", r.first, next));
        }
        next += r.count;
        if r.tile != tile || r.layer != 0 || r.screen != 0 || !kind_ok(r.kind) {
            return Err("tile, layer, screen or kind".into());
        }
        if r.pinned == 1 && (!coarse || r.coarse != 0) {
            return Err("a pinned row of a fine tile, or with coarse 1".into());
        }
        if r.pinned == 0 && r.coarse != coarse as u8 {
            return Err("an ordinary row's coarse byte differs from the tile's".into());
        }
        let key = (r.kind, r.pinned);
        if let Some(p) = prev {
            if key <= p {
                return Err(format!("rows out of order: {:?} after {:?}", key, p));
            }
        }
        prev = Some(key);
        // every record of the row carries the row's kind and, in a coarse tile, the pinned split
        let a = r.first as usize * RECORD;
        for rec in b.bytes[a..a + r.count as usize * RECORD].chunks_exact(RECORD) {
            if rec[48] != r.kind || (coarse && (rec[50] & 1 == 1) != (r.pinned == 1)) {
                return Err("a record in the wrong row".into());
            }
        }
    }
    if next != b.count || b.bytes.len() != b.count as usize * RECORD {
        return Err("counts do not sum".into());
    }
    Ok(())
}

impl Sink for GateSink {
    fn begin(&mut self, name: &str, _tier: &str, _tile: u64) {
        self.cur = name.to_string();
    }
    fn call(&mut self, c: &Call) {
        self.calls += 1;
        let b = c.built;
        if b.digest != b.frame_digest {
            self.digest_bad += 1;
        }
        let tile = b.rows.first().map(|r| r.tile);
        if let Some(t) = tile {
            if let Err(e) = rows_ok(b, t, c.coarse) {
                self.rows_bad.push(format!("{} {}: {}", self.cur, c.label, e));
            }
        }
        if b.count as usize + b.dropped as usize + b.skipped as usize != c.n || b.zeroed != 0 || b.refusals != 0 || b.dropped != 0 || b.skipped != 0 {
            self.outcome_bad += 1;
        }
        self.nonfinite += nonfinite(c.src);
        self.records += c.n as u64;
        if c.coarse {
            self.coarse_tile_calls += 1;
        }
        self.pinned_rows += b.rows.iter().filter(|r| r.pinned == 1).count() as u64;
        let mut kinds = [0u32; 11];
        for r in &b.rows {
            kinds[r.kind as usize] += r.count;
        }
        if kinds.iter().any(|&k| k >= 2) {
            self.multi_kind += 1;
        }
    }
    fn end(&mut self) {}
}

fn gate_scripts(rep: &mut Report, which: &str) {
    let mut g = GateSink::default();
    run_scripts(&mut g);
    println!("  {} builds over the scripts, {} native records", g.calls, g.records);
    match which {
        "DG2" => {
            rep.check("every scripted build: hand-folded digest equals Frame::digest of the hand-assembled batches", g.digest_bad == 0);
        }
        "DG3" => {
            rep.check("rows: prefix sums, no count-0 row, tile/layer/screen/kind, pinned and coarse bytes, order, records in their rows", g.rows_bad.is_empty());
            for l in g.rows_bad.iter().take(5) {
                println!("       {}", l);
            }
            rep.check("outcomes: count + dropped + skipped = source records, no drop at the default cap", g.outcome_bad == 0);
            rep.check("the scripts reach a pinned row (a coarse tile's holon) and a state with two records of one kind", g.pinned_rows > 0 && g.multi_kind > 0);
        }
        "DG8C" => {
            rep.check(&format!("bytes 0..39 of {} copy-path records are finite f32", g.records), g.nonfinite == 0);
        }
        _ => unreachable!(),
    }
}

fn gate_dg2(rep: &mut Report) {
    gate_scripts(rep, "DG2");
    let (_, b) = worked_example();
    rep.check("the cap-4 worked example: digest equals Frame::digest", b.digest == b.frame_digest);
    let mut d = Draw::new();
    d.begin(0);
    d.end();
    rep.check("zero rows: digest = basis = Frame::digest", d.digest() == BASIS && d.frame_digest() == BASIS);
    let (d8, _) = (dg8((0, 0, 0)), ());
    rep.check("DG8 builds (cap 4, bad kind, two tiles, 65536 boundary): digest equals Frame::digest", [&d8.a, &d8.b, &d8.d, &d8.e].iter().all(|b| b.digest == b.frame_digest));
}

fn gate_dg3(rep: &mut Report) {
    gate_scripts(rep, "DG3");
    let (_, b) = worked_example();
    rep.check("worked example: rows (0x4BF0, kind 5, first 0, count 3) and (0x4BF1, kind 7, first 3, count 1)", b.rows.len() == 2 && (b.rows[0].first, b.rows[0].count, b.rows[0].kind) == (0, 3, 5) && (b.rows[1].first, b.rows[1].count, b.rows[1].kind) == (3, 1, 7));
    rep.check("worked example: count 4, dropped 3, skipped 1, 4 + 3 + 1 = 8 source records", (b.count, b.dropped, b.skipped) == (4, 3, 1));
}

fn gate_dg8c(rep: &mut Report) {
    gate_scripts(rep, "DG8C");
}

fn gate_dg8(rep: &mut Report) {
    let mut s = JsonSink::default();
    run_scripts(&mut s);
    let d = dg8((s.scripts.len() as u64, s.records, s.nonfinite));
    let n = d.n as u32;
    rep.check(&format!("state: S1 fine at frame 3 has n = {} > 4 records, tagged {}", n, d.tagged_state), n > 4 && n as usize >= DG8_N0 + 2 && d.tagged_state == 1);
    let holon_in = |b: &Built| b.bytes.chunks_exact(RECORD).any(|r| rec_tag_of(r) != 0);
    rep.check("a: cap 4: count 4, holon (tagged) present, dropped = n - 4", d.a.count == 4 && holon_in(&d.a) && d.a.dropped == n - 4);
    rep.check("a: set_cap(0) and set_cap(65537) return 0, refusals 2, cap unchanged", d.refusal_rets == [0, 0] && d.refusals_after_a == 2 && d.cap_after == 4);
    rep.check("a: the build's rows are the S1 fine rows at cap 4 (Box then Sphere)", d.a.rows.iter().map(|r| r.kind).collect::<Vec<_>>() == vec![5, 7]);
    rep.check("b: kind 13 poked: skipped 1, dropped 0, count n - 1", d.b.skipped == 1 && d.b.dropped == 0 && d.b.count == n - 1 && d.b.refusals == 0);
    rep.check(&format!("d: n0 = {}: count n0, dropped n - n0, tiles 0x4BF0 then 0x4BF1, every tagged record present", DG8_N0), d.d.ret == DG8_N0 as i32 && d.d.count == DG8_N0 as u32 && d.d.dropped == n - DG8_N0 as u32 && d.d.rows.first().map(|r| r.tile) == Some(TILE_A) && d.d.rows.last().map(|r| r.tile) == Some(TILE_B));
    let tagged_out = d.d.bytes.chunks_exact(RECORD).filter(|r| rec_tag_of(r) != 0).count();
    rep.check("d: both tagged records (the poked tag and the holon) are in the frame", tagged_out == 2);
    let tile0_count: u32 = d.d.rows.iter().filter(|r| r.tile == TILE_A).map(|r| r.count).sum();
    rep.check("d: tile 0 admits n0 - 2 records", tile0_count == DG8_N0 as u32 - 2);
    rep.check("e: 70000 records at the default cap: count 65536, dropped 4464, one row (0x4BF0, first 0, count 65536)", d.e.ret == 65536 && d.e.dropped == 4464 && d.e.rows.len() == 1 && (d.e.rows[0].tile, d.e.rows[0].first, d.e.rows[0].count) == (TILE_A, 0, 65536));
    rep.check("e: the last record is source record 65535", d.e.bytes[65535 * RECORD..] == d.e_last[..]);
    let after = (d.e.dropped, d.e.skipped, d.e.zeroed, d.e.refusals);
    rep.check("f: three refusals return -1 with count 0, rows 0 and every counter as after e", d.f.iter().all(|(_, _, _, _, ret, b)| *ret == -1 && b.count == 0 && b.rows.is_empty() && (b.dropped, b.skipped, b.zeroed, b.refusals) == after));
    rep.check("f: an n = 0 source is accepted (ret 0)", d.accept.ret == 0 && d.accept.count == 0);
    let _ = &d.marks;
}

fn rec_tag_of(r: &[u8]) -> u32 {
    u32::from_le_bytes([r[44], r[45], r[46], r[47]])
}

fn gate_dg9(rep: &mut Report) {
    let mut d = Draw::new();
    for (name, kind, tile, a) in dg9_cases() {
        let b = dg9_run(&mut d, kind, tile, &a);
        let ok = match name {
            "finite" | "kind1" => {
                b.ret == 1 && b.count == 1 && b.zeroed == 0 && b.bytes == pack_put_ref(kind as u8, [a[0], a[1], a[2]], [a[3], a[4], a[5]], [a[6], a[7], a[8]], a[9]) && b.rows.len() == 1 && b.rows[0].tile == tile
            }
            "nan_px_inf_sy" => b.ret == 1 && b.count == 1 && b.zeroed == 2 && b.refusals == 0 && b.bytes[0..4] == [0; 4] && b.bytes[16..20] == [0; 4],
            "huge_ax" | "f32_overflow_pz" | "neg_inf_angle" => b.ret == 1 && b.zeroed == 1 && b.refusals == 0,
            "underflow_ay" => b.ret == 1 && b.zeroed == 0,
            _ => b.ret == 0 && b.count == 0 && b.rows.is_empty(),
        };
        rep.check(&format!("DG9 {}: kind {} ret {} count {} rows {} zeroed {}", name, kind, b.ret, b.count, b.rows.len(), b.zeroed), ok && b.digest == b.frame_digest);
    }
}

fn run_gate(name: &str) -> bool {
    let mut rep = Report::default();
    match name {
        "DG2" => gate_dg2(&mut rep),
        "DG3" => gate_dg3(&mut rep),
        "DG8C" => gate_dg8c(&mut rep),
        "DG8" => gate_dg8(&mut rep),
        "DG9" => gate_dg9(&mut rep),
        "ALL" => {
            for g in ["DG2", "DG3", "DG8C", "DG8", "DG9"] {
                println!("{}", g);
                match g {
                    "DG2" => gate_dg2(&mut rep),
                    "DG3" => gate_dg3(&mut rep),
                    "DG8C" => gate_dg8c(&mut rep),
                    "DG8" => gate_dg8(&mut rep),
                    _ => gate_dg9(&mut rep),
                }
            }
        }
        other => {
            eprintln!("unknown gate {} (DG2, DG3, DG8, DG8C, DG9, ALL)", other);
            std::process::exit(2);
        }
    }
    println!("{} {}", name, if rep.pass() { "PASS" } else { "FAIL" });
    rep.pass()
}

fn main() {
    let arg = std::env::args().nth(1);
    let ok = std::thread::Builder::new()
        .stack_size(256 << 20)
        .spawn(move || match arg {
            None => {
                write_pins();
                true
            }
            Some(a) => run_gate(&a.to_uppercase()),
        })
        .expect("spawn")
        .join()
        .expect("pindraw");
    if !ok {
        std::process::exit(1);
    }
}
