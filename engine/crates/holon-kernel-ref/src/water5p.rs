//! S5p, the phases (`engine/kernel/briefs/PHASES.md`, brief 3): the scripts of B12 on the referee's reader
//! (`water5::phase`), and the records `examples/pin5p.rs` writes as `kernel/pins5p.json` (B13;
//! `kernel/PINS5P_SHAPE.md`).
//!
//! A script is a program: its later calls take numbers its earlier calls gave. The kernel's gate writes the same
//! programs from the brief and reads the text of its own calls against `ops_fnv`, so the two are known to have
//! made the same calls with the same bits.

use crate::goldworm::sha256;
use crate::water5::phase::{Elem, Node, Phases};

/// The sheet (the brief's section 1): `engine/kernel/sheet5.bin`.
pub const SHEET_LEN: usize = 2_118_808;
pub const SHEET_SHA256: &str = "1a7edd5460cf21d9ff57e40ef3990810b6be1f8758502719f5936c89016d630d";
pub const SHEET_NE: i32 = 31_098;
/// The NaN of B12.
pub const NAN_BITS: u64 = 0x7ff8_0000_0000_0000;

/// B12's scripts, in the pins' order.
pub const SCRIPTS: [&str; 12] = ["heat", "press", "scenes", "lines", "each", "search", "corners", "edge", "chain", "triple", "refuse", "bent"];

/// The scripts recorded in full (B13); the others are hashed.
pub fn in_full(name: &str) -> bool {
    matches!(name, "heat" | "press" | "scenes" | "lines" | "edge" | "triple" | "refuse" | "bent")
}

/// A call's return: `p_c2`'s double, `p_digest`'s 64 bits, or an `i32`.
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Ret {
    I(i32),
    F(f64),
    D(i64),
}

/// The readings after one call (B13, in full).
#[derive(Clone, Debug, PartialEq)]
pub struct Full {
    pub ret: Ret,
    pub last: i32,
    pub refusals: i32,
    pub why: i32,
    pub tph: f64,
    pub out: [f64; 14],
    pub counts: [i64; 5],
    pub kind: i32,
    pub phase: [i32; 3],
}

/// One script's record.
#[derive(Clone, Debug, PartialEq)]
pub struct Record {
    pub name: &'static str,
    pub calls: u64,
    /// FNV-1a 64 of the calls' text, joined by `;`.
    pub ops_fnv: u64,
    /// FNV-1a 64 of every call's return, `p_last`, `p_tph` and the fourteen `p_out`, after the last call.
    pub fnv: u64,
    /// That hash after every 4,096th call and after the last (the hashed scripts).
    pub marks: Vec<u64>,
    /// Every call's readings (the scripts in full).
    pub full: Vec<Full>,
    pub counts: [i64; 5],
    pub refusals: i32,
}

/// The sheet's file, read by a script for itself: the nodes, the elements and each element's shape.
pub struct Sheet {
    pub bytes: Vec<u8>,
    pub nodes: Vec<Node>,
    pub els: Vec<Elem>,
}

impl Sheet {
    pub fn parse(bytes: &[u8]) -> Sheet {
        let u32at = |o: usize| u32::from_le_bytes(bytes[o..o + 4].try_into().unwrap());
        let i32at = |o: usize| i32::from_le_bytes(bytes[o..o + 4].try_into().unwrap());
        let f64at = |o: usize| f64::from_le_bytes(bytes[o..o + 8].try_into().unwrap());
        let (nn, ne) = (u32at(8) as usize, u32at(12) as usize);
        let nodes = (0..nn).map(|i| 16 + 32 * i).map(|o| Node { v: f64at(o), u: f64at(o + 8), t: f64at(o + 16), p: f64at(o + 24) }).collect();
        let e0 = 16 + 32 * nn;
        let els = (0..ne)
            .map(|e| e0 + 36 * e)
            .map(|o| Elem {
                n: [i32at(o), i32at(o + 4), i32at(o + 8), i32at(o + 12)],
                kind: bytes[o + 16],
                ph: [bytes[o + 17] as i8, bytes[o + 18] as i8, bytes[o + 19] as i8],
                nb: [i32at(o + 20), i32at(o + 24), i32at(o + 28), i32at(o + 32)],
            })
            .collect();
        Sheet { bytes: bytes.to_vec(), nodes, els }
    }

    pub fn nn(&self) -> usize {
        self.nodes.len()
    }

    pub fn ne(&self) -> usize {
        self.els.len()
    }

    pub fn four(&self, e: usize) -> bool {
        self.els[e].n[3] >= 0
    }

    fn node(&self, e: usize, j: usize) -> &Node {
        &self.nodes[self.els[e].n[j] as usize]
    }

    /// Whether two nodes are one place.
    fn at(&self, i: i32, j: i32) -> bool {
        let (a, b) = (&self.nodes[i as usize], &self.nodes[j as usize]);
        a.v == b.v && a.u == b.u
    }

    /// An element's shape, as B4 stores it.
    pub fn shape(&self, e: usize) -> u8 {
        let n = self.els[e].n;
        if n[3] < 0 {
            3
        } else if self.at(n[0], n[3]) {
            1
        } else if self.at(n[1], n[2]) {
            2
        } else {
            0
        }
    }

    /// The place `(s, t)` of a four-node element (B12): `(v, u, p)`.
    pub fn place4(&self, e: usize, s: f64, t: f64) -> (f64, f64, f64) {
        let (a, b, c, d) = (self.node(e, 0), self.node(e, 1), self.node(e, 2), self.node(e, 3));
        let (w0, w1, w2, w3) = ((1.0 - s) * (1.0 - t), s * (1.0 - t), s * t, (1.0 - s) * t);
        (w0 * a.v + w1 * b.v + w2 * c.v + w3 * d.v, w0 * a.u + w1 * b.u + w2 * c.u + w3 * d.u, w0 * a.p + w1 * b.p + w2 * c.p + w3 * d.p)
    }

    /// The place `(w0, w1, w2)` of a three-node element (B12): `(v, u)`.
    pub fn place3(&self, e: usize, w0: f64, w1: f64, w2: f64) -> (f64, f64) {
        let (a, b, c) = (self.node(e, 0), self.node(e, 1), self.node(e, 2));
        (w0 * a.v + w1 * b.v + w2 * c.v, w0 * a.u + w1 * b.u + w2 * c.u)
    }
}

/// The repository's generator (`src/97_atom4.wat`).
pub struct Gen(pub u64);

impl Gen {
    fn step(&mut self) {
        self.0 = self.0.wrapping_mul(6364136223846793005).wrapping_add(1442695040888963407);
    }
    pub fn frac(&mut self) -> f64 {
        self.step();
        (self.0 >> 11) as f64 * (1.0 / 9_007_199_254_740_992.0)
    }
    pub fn below(&mut self, n: u64) -> u64 {
        self.step();
        (self.0 >> 33) % n
    }
}

const FNV0: u64 = 0xcbf2_9ce4_8422_2325;

fn fnv_on(h: &mut u64, b: &[u8]) {
    for &v in b {
        *h = (*h ^ v as u64).wrapping_mul(0x0000_0100_0000_01b3);
    }
}

/// One call, as a test sees it.
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Call {
    Boot,
    Vu(f64, f64, i32),
    Ph(f64, f64, i32),
    C2,
    Tp(f64, f64),
    Lens(f64, i32),
    Digest,
}

/// A reader with a record beside it: every call is written into the text's hash, made, and recorded.
pub struct Run<'a> {
    pub m: Phases,
    name: &'static str,
    full: bool,
    calls: u64,
    ops: u64,
    fnv: u64,
    marks: Vec<u64>,
    rows: Vec<Full>,
    /// Called after every call with the call, its return and the reader.
    pub watch: Option<&'a mut dyn FnMut(&Call, Ret, &Phases)>,
}

fn hx(x: f64) -> String {
    format!("{:016x}", x.to_bits())
}

impl<'a> Run<'a> {
    pub fn new(name: &'static str) -> Run<'a> {
        Run { m: Phases::new(), name, full: in_full(name), calls: 0, ops: FNV0, fnv: FNV0, marks: Vec::new(), rows: Vec::new(), watch: None }
    }

    /// A new reader with the sheet booted, as every script but `refuse` and `bent` begins (the boot is no call of
    /// the script).
    pub fn booted(name: &'static str, sheet: &Sheet) -> Run<'a> {
        let mut r = Run::new(name);
        let ne = r.m.p_boot(&sheet.bytes);
        assert_eq!(ne, sheet.ne() as i32, "the sheet is refused: code {}", r.m.why);
        r
    }

    fn done(&mut self, call: Call, text: &str, ret: Ret) {
        if self.calls > 0 {
            fnv_on(&mut self.ops, b";");
        }
        fnv_on(&mut self.ops, text.as_bytes());
        self.calls += 1;
        match ret {
            Ret::I(v) => fnv_on(&mut self.fnv, &v.to_le_bytes()),
            Ret::F(v) => fnv_on(&mut self.fnv, &v.to_le_bytes()),
            Ret::D(v) => fnv_on(&mut self.fnv, &v.to_le_bytes()),
        }
        fnv_on(&mut self.fnv, &self.m.p_last().to_le_bytes());
        fnv_on(&mut self.fnv, &self.m.p_tph().to_le_bytes());
        for i in 0..14 {
            fnv_on(&mut self.fnv, &self.m.p_out(i).to_le_bytes());
        }
        if self.full {
            self.rows.push(Full {
                ret,
                last: self.m.p_last(),
                refusals: self.m.p_refusals(),
                why: self.m.p_why(),
                tph: self.m.p_tph(),
                out: self.m.out,
                counts: self.m.counts,
                kind: self.m.p_kind(),
                phase: [self.m.p_phase(0), self.m.p_phase(1), self.m.p_phase(2)],
            });
        } else if self.calls % 4096 == 0 {
            self.marks.push(self.fnv);
        }
        if let Some(w) = self.watch.as_mut() {
            w(&call, ret, &self.m);
        }
    }

    /// `p_boot(len)` after the host has written `bytes` at `p_base`: the text holds the FNV-1a 64 of the `len`
    /// bytes the boot reads.
    pub fn boot(&mut self, bytes: &[u8]) -> i32 {
        let mut h = FNV0;
        fnv_on(&mut h, bytes);
        let r = self.m.p_boot(bytes);
        self.done(Call::Boot, &format!("boot {} {:016x}", bytes.len(), h), Ret::I(r));
        r
    }

    pub fn vu(&mut self, v: f64, u: f64, hint: i32) -> i32 {
        let r = self.m.p_vu(v, u, hint);
        self.done(Call::Vu(v, u, hint), &format!("vu {} {} {hint}", hx(v), hx(u)), Ret::I(r));
        r
    }

    pub fn ph(&mut self, p: f64, h: f64, hint: i32) -> i32 {
        let r = self.m.p_ph(p, h, hint);
        self.done(Call::Ph(p, h, hint), &format!("ph {} {} {hint}", hx(p), hx(h)), Ret::I(r));
        r
    }

    pub fn c2(&mut self) -> f64 {
        let r = self.m.p_c2();
        self.done(Call::C2, "c2", Ret::F(r));
        r
    }

    pub fn tp(&mut self, t: f64, p: f64) -> i32 {
        let r = self.m.p_tp(t, p);
        self.done(Call::Tp(t, p), &format!("tp {} {}", hx(t), hx(p)), Ret::I(r));
        r
    }

    pub fn lens(&mut self, p: f64, mode: i32) -> i32 {
        let r = self.m.p_lens(p, mode);
        self.done(Call::Lens(p, mode), &format!("lens {} {mode}", hx(p)), Ret::I(r));
        r
    }

    pub fn digest(&mut self) -> i64 {
        let r = self.m.p_digest();
        self.done(Call::Digest, "digest", Ret::D(r));
        r
    }

    pub fn out(&self, i: usize) -> f64 {
        self.m.out[i]
    }

    pub fn finish(mut self) -> Record {
        if !self.full {
            self.marks.push(self.fnv);
        }
        Record { name: self.name, calls: self.calls, ops_fnv: self.ops, fnv: self.fnv, marks: self.marks, full: self.rows, counts: self.m.counts, refusals: self.m.p_refusals() }
    }
}

/// `each`'s places of a four-node element along one axis, and its three places of a three-node element.
pub const PL: [f64; 3] = [0.125, 0.5, 0.875];
pub const W3: [[f64; 3]; 3] = [[0.5, 0.25, 0.25], [0.25, 0.5, 0.25], [0.25, 0.25, 0.5]];
/// `scenes`' temperatures and pressures in atmospheres.
pub const SCENES: [(f64, f64); 15] = [
    (300.0, 1.0),
    (213.0, 1.0),
    (466.0, 1.0),
    (273.16, 0.006),
    (305.0, 12000.0),
    (440.0, 50000.0),
    (665.0, 260.0),
    (205.0, 0.001),
    (690.0, 0.001),
    (205.0, 60000.0),
    (690.0, 60000.0),
    (150.0, 1.0),
    (900.0, 1.0),
    (300.0, 100000.0),
    (300.0, 1.0e-9),
];

/// `each`'s calls for the elements of `range` (B12).
pub fn each_elements(r: &mut Run, sheet: &Sheet, range: std::ops::Range<usize>) {
    for e in range {
        if !sheet.four(e) {
            for (k, w) in W3.iter().enumerate() {
                let (v, u) = sheet.place3(e, w[0], w[1], w[2]);
                r.vu(v, u, e as i32);
                if k == 0 {
                    r.vu(v, u, -1);
                    r.c2();
                }
            }
            continue;
        }
        for s in PL {
            for t in PL {
                let (v, u, _) = sheet.place4(e, s, t);
                let q = r.vu(v, u, e as i32);
                if q >= 0 {
                    let p = r.out(1);
                    r.ph(p, u + p * v, q);
                }
                if s == 0.5 && t == 0.5 {
                    r.vu(v, u, -1);
                    r.c2();
                }
            }
        }
        // a two-phase element: the middle of its side from b to c, and the sound speed there
        if sheet.els[e].kind == 1 {
            let (v, u, _) = sheet.place4(e, 1.0, 0.5);
            r.vu(v, u, e as i32);
            r.c2();
        }
    }
}

/// A script of B12 run on a new reader. `watch` sees every call.
pub fn script(name: &str, sheet: &Sheet, watch: Option<&mut dyn FnMut(&Call, Ret, &Phases)>) -> Record {
    script_with(name, sheet, 0, watch)
}

/// The same on a reader with a test's fault planted (`Phases::plant`).
pub fn script_with(name: &str, sheet: &Sheet, plant: u32, watch: Option<&mut dyn FnMut(&Call, Ret, &Phases)>) -> Record {
    let name: &'static str = SCRIPTS.iter().copied().find(|n| *n == name).unwrap_or_else(|| panic!("no script {name}"));
    let ne = sheet.ne();
    if name == "refuse" || name == "bent" {
        let mut r = Run::new(name);
        r.m.plant = plant;
        r.watch = watch;
        if name == "refuse" {
            refuse(&mut r, sheet);
        } else {
            bent(&mut r);
        }
        return r.finish();
    }
    let mut r = Run::booted(name, sheet);
    r.m.plant = plant;
    r.watch = watch;
    match name {
        "heat" => {
            let p = 101325.0;
            let mut e = -1;
            for i in 0..=4096 {
                e = r.ph(p, -459000.0 + i as f64 * 921.0, e);
                r.c2();
            }
        }
        "press" => {
            for k in 0..=150 {
                r.tp(300.0, 1.0e5 + k as f64 * 4.0e7);
            }
        }
        "scenes" => {
            for (t, a) in SCENES {
                r.tp(t, a * 101325.0);
                r.c2();
            }
            r.lens(101325.0, 0);
            r.lens(101325.0, 1);
        }
        "lines" => {
            let mut p = 0.5;
            for _ in 0..64 {
                if r.lens(p, 0) >= 0 {
                    // the dense side of the lens at a pressure a thousandth higher: the step of B7
                    let pp = p * 1.001;
                    r.ph(pp, r.out(12) + pp * r.out(9), -1);
                }
                r.lens(p, 1);
                p *= 1.4375;
            }
        }
        "each" => each_elements(&mut r, sheet, 0..ne),
        "search" => {
            let mut g = Gen(5);
            for _ in 0..20000 {
                let e = g.below(ne as u64) as usize;
                let s = -0.125 + 1.25 * g.frac();
                let t = -0.125 + 1.25 * g.frac();
                if sheet.four(e) {
                    let (v, u, p) = sheet.place4(e, s, t);
                    r.vu(v, u, -1);
                    r.ph(p, u + p * v, -1);
                } else {
                    let w2 = t * (1.0 - s);
                    let (v, u) = sheet.place3(e, 1.0 - s - w2, s, w2);
                    r.vu(v, u, -1);
                }
            }
        }
        "corners" => {
            for n in &sheet.nodes {
                r.vu(n.v, n.u, -1);
            }
        }
        "edge" => {
            let mut n = 0;
            for e in 0..ne {
                if n == 64 {
                    break;
                }
                if sheet.shape(e) != 0 {
                    continue;
                }
                let Some(k) = (0..4).find(|&j| sheet.els[e].nb[j] < 0) else { continue };
                n += 1;
                for d in [1.0e-11, 1.0e-7] {
                    let (s, t) = match k {
                        0 => (0.5, -d),
                        1 => (1.0 + d, 0.5),
                        2 => (0.5, 1.0 + d),
                        _ => (-d, 0.5),
                    };
                    let (v, u, _) = sheet.place4(e, s, t);
                    r.vu(v, u, -1);
                    r.vu(v, u, e as i32);
                }
            }
        }
        "chain" => {
            let mut g = Gen(7);
            let mut e = g.below(ne as u64) as usize;
            while !sheet.four(e) {
                e = g.below(ne as u64) as usize;
            }
            for _ in 0..200000 {
                let k = g.below(4) as usize;
                let prev = e as i32;
                let n = sheet.els[e].nb[k];
                if n >= 0 && sheet.four(n as usize) {
                    e = n as usize;
                }
                let s = 0.25 + 0.5 * g.frac();
                let t = 0.25 + 0.5 * g.frac();
                let (v, u, _) = sheet.place4(e, s, t);
                let q = r.vu(v, u, prev);
                if q >= 0 {
                    let p = r.out(1);
                    r.ph(p, u + p * v, prev);
                }
            }
        }
        "triple" => {
            for e in 0..ne {
                if sheet.four(e) {
                    continue;
                }
                for w in W3 {
                    let (v, u) = sheet.place3(e, w[0], w[1], w[2]);
                    r.vu(v, u, -1);
                    let p = r.out(1);
                    r.c2();
                    r.ph(p, u + p * v, -1);
                }
                // the side from b to c from outside it: the first share is held at 0 (B6)
                for w1 in [0.25, 0.5, 0.75] {
                    let (v, u) = sheet.place3(e, -4.0e-15, w1, (1.0 - w1) + 4.0e-15);
                    r.vu(v, u, e as i32);
                }
            }
        }
        _ => unreachable!(),
    }
    r.finish()
}

fn small_head(nn: u32, ne: u32) -> Vec<u8> {
    let mut b = b"HSHEET05".to_vec();
    b.extend_from_slice(&nn.to_le_bytes());
    b.extend_from_slice(&ne.to_le_bytes());
    b
}

fn small_node(b: &mut Vec<u8>, n: [f64; 4]) {
    n.iter().for_each(|x| b.extend_from_slice(&x.to_le_bytes()));
}

fn small_elem(b: &mut Vec<u8>, n: [i32; 4], kind: u8, ph: [i8; 3]) {
    n.iter().for_each(|x| b.extend_from_slice(&x.to_le_bytes()));
    b.push(kind);
    ph.iter().for_each(|x| b.push(*x as u8));
    (0..4).for_each(|_| b.extend_from_slice(&(-1i32).to_le_bytes()));
}

/// The sheet of `bent` (B12): one element of the liquid whose corner `c` lies inside the triangle of the other
/// three, so that the places near `c` are covered twice and the four-corner inverse has two roots that pass.
pub fn bent_sheet() -> Vec<u8> {
    let mut b = small_head(4, 1);
    for n in [[1.0e-3, 0.0, 300.0, 1.0e5], [3.0e-3, 0.0, 310.0, 2.0e5], [1.6e-3, 3.0e5, 320.0, 3.0e5], [1.0e-3, 1.0e6, 330.0, 4.0e5]] {
        small_node(&mut b, n);
    }
    small_elem(&mut b, [0, 1, 2, 3], 0, [1, -1, -1]);
    b
}

/// `bent` (B12): the bent sheet booted, and its covered-twice place read by the hint's test and by the search's.
fn bent(r: &mut Run) {
    r.boot(&bent_sheet());
    r.vu(1.66e-3, 3.3e5, 0);
    r.c2();
    let p = r.out(1);
    r.ph(p, 3.3e5 + p * 1.66e-3, 0);
    r.vu(1.66e-3, 3.3e5, -1);
    r.vu(2.2e-3, 6.0e5, -1);
    r.digest();
}

/// The two small sheets of `refuse` (B12): one with no volume above `V0`, one whose lists pass their region.
pub fn small_sheets() -> (Vec<u8>, Vec<u8>) {
    let (head, node, elem) = (small_head, small_node, small_elem);
    let mut a = head(3, 1);
    for (v, u) in [(1.0e-3, 0.0), (1.5e-3, 0.0), (1.0e-3, 1.0e3)] {
        node(&mut a, [v, u, 300.0, 1.0e5]);
    }
    elem(&mut a, [0, 1, 2, -1], 2, [0, 1, 2]);
    let mut b = head(4, 300);
    for n in [[1.0e-3, 0.0, 300.0, 1.0e5], [1.0e-3, 1.0e6, 310.0, 2.0e5], [1.0, 1.0e6, 310.0, 2.0e5], [1.0, 0.0, 300.0, 1.0e5]] {
        node(&mut b, n);
    }
    for _ in 0..300 {
        elem(&mut b, [0, 1, 2, 3], 0, [1, -1, -1]);
    }
    (a, b)
}

fn refuse(r: &mut Run, sheet: &Sheet) {
    let nan = f64::from_bits(NAN_BITS);
    let (nn, ne) = (sheet.nn(), sheet.ne());
    let e0 = 16 + 32 * nn;
    let n7 = 16 + 32 * 7;
    r.vu(1.0e-3, 0.0, -1);
    r.ph(101325.0, 0.0, -1);
    r.tp(300.0, 101325.0);
    r.lens(101325.0, 0);
    r.c2();
    r.digest();
    // the module's memory is 0 where no sheet has been written
    r.boot(&[0u8; 15]);
    let b = &sheet.bytes;
    r.boot(&b[..b.len() - 1]);
    let changed = |f: &dyn Fn(&mut Vec<u8>)| {
        let mut c = b.clone();
        f(&mut c);
        c
    };
    r.boot(&changed(&|c| c[0] = b'X'));
    r.boot(&changed(&|c| c[8..12].copy_from_slice(&65_537u32.to_le_bytes())));
    r.boot(&changed(&|c| c[n7..n7 + 8].copy_from_slice(&NAN_BITS.to_le_bytes())));
    r.boot(&changed(&|c| c[n7..n7 + 8].copy_from_slice(&(-1.0f64).to_le_bytes())));
    r.boot(&changed(&|c| c[n7 + 24..n7 + 32].copy_from_slice(&0.0f64.to_le_bytes())));
    r.boot(&changed(&|c| c[e0 + 16] = 3));
    r.boot(&changed(&|c| c[e0 + 4..e0 + 8].copy_from_slice(&(nn as i32).to_le_bytes())));
    r.boot(&changed(&|c| c[e0 + 17] = 8));
    r.boot(&changed(&|c| c[e0 + 20..e0 + 24].copy_from_slice(&(ne as i32).to_le_bytes())));
    r.boot(&changed(&|c| {
        let n0 = [c[e0], c[e0 + 1], c[e0 + 2], c[e0 + 3]];
        c[e0 + 4..e0 + 8].copy_from_slice(&n0)
    }));
    let (flat, wide) = small_sheets();
    r.boot(&flat);
    r.boot(&wide);
    r.boot(b);
    r.boot(b);
    // a state is read first, so that the refused reads after it have words to leave as they are
    r.vu(1.0e-3, 0.0, -1);
    r.vu(nan, 0.0, -1);
    r.vu(1.0e-3, f64::INFINITY, -1);
    r.ph(nan, 0.0, -1);
    r.tp(nan, 101325.0);
    r.tp(300.0, f64::NEG_INFINITY);
    r.lens(nan, 0);
    r.lens(101325.0, 2);
    r.vu(1.0e-3, 0.0, 99_999);
    r.vu(1.0e-3, 0.0, -7);
    r.vu(1.0e9, 0.0, -1);
    r.c2();
    r.ph(1.0e11, 0.0, -1);
}

/// The sheet's file beside the kernel, checked against the brief's length and sha256.
pub fn read_sheet(path: &str) -> Sheet {
    let bytes = std::fs::read(path).unwrap_or_else(|e| panic!("{path}: {e}"));
    assert_eq!(bytes.len(), SHEET_LEN, "{path} is not the brief's length");
    assert_eq!(sha256(&bytes), SHEET_SHA256, "{path} is not the brief's sheet");
    Sheet::parse(&bytes)
}
