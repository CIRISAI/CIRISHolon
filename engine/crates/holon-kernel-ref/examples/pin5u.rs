//! S5u's scripts on law 6 (`engine/kernel/briefs/WHOLE.md`, B12), run on the referee's module (`water5::whole5` and
//! `water5::fit5u`), and their records as `engine/kernel/pins5u.json`. `kernel/PINS5U_SHAPE.md` has the form.
//!
//! ```text
//! cargo run --release -p holon-kernel-ref --example pin5u            # the file, and the readings
//! cargo run --release -p holon-kernel-ref --example pin5u -- --print # the readings printed, nothing written
//! ```
//!
//! A script is a list of steps in the forms of `water5x`: a call of the module's export of that name, which leaves a
//! record, or a write of the gate's into the module's memory, whose name begins with `@`, which leaves none. The pins
//! carry the lists as `calls`, so the kernel's gate repeats them from the pins. `tests/kernel5u_ref.rs` takes this
//! file as a module. It refuses to run without `--release`.
#![allow(dead_code)]

use holon_kernel_ref::nucleus3::fnv_bytes;
use holon_kernel_ref::water5::law::{dimers, shape, Record, Table5l, LNODE5_BASE, LNODE_HEAD, LNODE_ROW};
use holon_kernel_ref::water5::poly5::{LBANK4_BYTES, REC3};
use holon_kernel_ref::water5::seat5::{JROW5_BASE, LBANK6_BYTES, REC5, SEAT};
use holon_kernel_ref::water5::sum5::{LBANK5_BYTES, REC4};
use holon_kernel_ref::water5::whole5::{Module, COL_FAR, COL_NEAR, COL_SECOND, COL_WAVES, SQUARES};
use holon_kernel_ref::water5::{fit5u, parse_table_wat, Mirror, Table5, CONST5_BASE, TERM5_OFF};
use holon_kernel_ref::water5j;
use holon_kernel_ref::water5l::Cell;
use holon_kernel_ref::water5x::{self, parse_map_wat, Arg, Reads, Step, BOX, BOX_BATH, WINDOW};
use holon_kernel_ref::water5z::{cell_json, rows, step_json, Hashes};
use std::time::Instant;
use Arg::{F, H, I};

pub const KERNEL: &str = concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel");
/// The scripts, in the order of the pins, and those of `pins5j.json` that U0 asks back under laws 0 to 5.
pub const NAMES: [&str; 8] = ["fit", "small", "off", "liquid", "weighed", "few", "doubt", "refuse"];
pub const BACK: [&str; 5] = ["same", "wide", "turn", "slabs", "refuse"];

/// S5j's fields that stand in every record, and this tier's own: the i32 of `$WU5` at 0, 4, 16, 20, 24 and 28, its
/// f64 from 160 to 216, and the law's hash.
const J_CELLS: usize = water5j::O_CELLS + 5;
const INTS: [(&str, usize); 6] =
    [("u_refused", 0), ("u_reason", 4), ("u_off", 16), ("u_waves", 20), ("u_seats", 24), ("u_close", 28)];
const REALS: [&str; 8] = ["u_near", "u_bend", "u_far", "u_charges", "u_high", "u_side", "u_pot", "u_sizes"];

pub fn fields() -> Vec<&'static str> {
    let j = water5j::fields();
    let ints = INTS.map(|(n, _)| n);
    [&j[..J_CELLS], &ints[..], &REALS[..], &["u_hash"][..], &j[J_CELLS..]].concat()
}

/// Where the two maps stand in this tier's memory (`src_s5u/00_memory.wat`), and `$WU5`.
pub const YMAP5: u32 = 0x8F8_0000;
pub const ZMAP5: u32 = 0x96C_0000;
pub const WU5: u32 = 0x68F_0000;
/// The small maps are the first rows of the module's own.
pub const FEW: [i32; 2] = [170, 80];
/// The rows that law 5's own fits, which law 6 stands on, have room for: they are formed on the first of a longer map.
pub const OLDER: [i32; 2] = [2048, 1536];

// ------------------------------------------------------------------------------------------- the tables, the hashes

/// What a module is laid from: the tables, the crossing's map, the module's own two maps.
pub struct From {
    pub t: Table5,
    pub l: Table5l,
    pub xmap: Vec<u8>,
    pub pairs: Vec<u8>,
    pub triples: Vec<u8>,
}

pub fn read(name: &str) -> String {
    std::fs::read_to_string(format!("{KERNEL}/{name}")).unwrap_or_else(|e| panic!("{name}: {e}"))
}

impl From {
    pub fn read() -> From {
        let t = parse_table_wat(&read("src_s5/9a_table5.wat")).expect("9a_table5.wat parses");
        let l = Table5l::new(&t, shape(), &dimers());
        let [xmap, pairs, triples] = ["src_s5x/9y_map5x.wat", "src_s5u/9r_map5u.wat", "src_s5u/9u_map5u.wat"]
            .map(|f| parse_map_wat(&read(f)));
        From { t, l, xmap, pairs, triples }
    }
    pub fn module(&self) -> Module {
        Module::new(&self.t, &self.l, &self.xmap, &self.pairs, &self.triples)
    }
    fn map(&self, k: usize) -> (&[u8], usize) {
        [(&self.pairs[..], fit5u::ROW2), (&self.triples[..], fit5u::ROW3)][k]
    }
    /// The first `n` rows of a map under a head that counts them.
    fn first(&self, k: usize, n: i32) -> Vec<u8> {
        let (map, row) = self.map(k);
        let mut b = map[..fit5u::HEAD + (row * n as usize)].to_vec();
        b[..4].copy_from_slice(&n.to_le_bytes());
        b
    }
    /// The coordinates of row `i` of the pairs, bohr, from its first oxygen: a row keeps the places of the frame it was
    /// drawn from, and a scene's box ends at 32 angstrom.
    fn pair(&self, i: usize) -> Vec<f64> {
        let at = fit5u::HEAD + (fit5u::ROW2 * i);
        let of = |k: usize| f64::from_le_bytes(self.pairs[at + (8 * k)..][..8].try_into().unwrap());
        (0..18).map(|k| of(k) - of(k % 3)).collect()
    }
}

/// The rows of a map that law 5's fit reads, and the hash it takes: the head's and theirs.
fn older(map: &[u8], k: usize) -> (i32, u64) {
    let n = rows(map).min(OLDER[k]);
    (n, fnv_bytes(&map[..fit5u::HEAD + ([fit5u::ROW2, fit5u::ROW3][k] * n as usize)]))
}

/// The sixty rows of the pairs' map that `few` lays, and its forty triples.
fn sixty(s: &From) -> Vec<usize> {
    let n = rows(&s.pairs) as usize;
    (0..60).map(|k| (k * n) / 60).collect()
}
fn forty(s: &From) -> Vec<i32> {
    let n = rows(&s.triples);
    (0..40).map(|k| (k * n) / 40).collect()
}

/// The dimers with law 6's word, and with the sixty pairs over their first rows.
fn nodes(s: &From, over: bool) -> Vec<u8> {
    let mut b = s.l.nodes.clone();
    b[4..8].copy_from_slice(&6i32.to_le_bytes());
    for (k, i) in sixty(s).into_iter().enumerate().filter(|_| over) {
        for (c, x) in s.pair(i).into_iter().enumerate() {
            b[LNODE_HEAD + (LNODE_ROW * k) + (8 * c)..][..8].copy_from_slice(&x.to_le_bytes());
        }
    }
    b
}

/// A record 6 of the module that `u_fit` left.
fn six(u: &Module) -> u64 {
    fnv_bytes(&u.m.laws.bank[fit5u::REC6..fit5u::LBANK7_BYTES])
}

/// The hashes the scripts hand the calls, and the module after the fits of its own maps.
pub fn hashes(s: &From) -> (Hashes, Module) {
    let x: Vec<(&str, u64)> = water5x::hashes(&s.t, &s.l, &s.xmap).0.named().to_vec();
    let of = |k: &str| x.iter().find(|(n, _)| *n == k).unwrap_or_else(|| panic!("no hash {k}")).1;
    let fit = |pairs: &[u8], triples: &[u8]| {
        let mut u = Module::new(&s.t, &s.l, &s.xmap, pairs, triples);
        let ((ny, y), (nz, z)) = (older(pairs, 0), older(triples, 1));
        let got = (u.m.x_fit(of("fx")), u.m.y_fit(ny, y), u.m.z_fit(nz, z), u.u_fit());
        assert_eq!(got, (0, 0, 0, 0), "the fits stand: {} {} {}", u.m.y_why(), u.m.z_why(), u.f.u_reason());
        (y, z, u)
    };
    let (uy, uz, own) = fit(&s.pairs, &s.triples);
    let (sy, sz, small) = fit(&s.first(0, FEW[0]), &s.first(1, FEW[1]));
    let bank = |a: usize, b: usize| fnv_bytes(&own.m.laws.bank[a..b]);
    let h = vec![
        ("fnv", of("fnv")),
        ("lf0", of("lf0")),
        ("lf1", of("lf1")),
        ("fx", of("fx")),
        ("uy", uy),
        ("uz", uz),
        ("uf3", bank(REC3, LBANK4_BYTES)),
        ("uf4", bank(REC4, LBANK5_BYTES)),
        ("uf5", bank(REC5, LBANK6_BYTES)),
        ("uf6", six(&own)),
        ("lfn6", fnv_bytes(&nodes(s, false))),
        ("lfn60", fnv_bytes(&nodes(s, true))),
        ("sy", sy),
        ("sz", sz),
        ("sf6", six(&small)),
    ];
    (Hashes(h), own)
}

// ------------------------------------------------------------------------------------------- the steps

fn call(name: &'static str, args: &[Arg]) -> Step {
    Step { name, args: args.to_vec(), reads: Reads::Plain }
}
fn one(name: &'static str, i: i32) -> Step {
    call(name, &[I(i)])
}
fn forces(s: Step) -> Step {
    Step { reads: Reads::Forces, ..s }
}
fn boot() -> Step {
    call("m_boot", &[])
}
fn fits(y: (i32, &'static str), z: (i32, &'static str)) -> [Step; 4] {
    let told = |s: Step| Step { reads: Reads::Digests, ..s };
    [
        told(call("x_fit", &[H("fx", false)])),
        told(call("y_fit", &[I(y.0), H(y.1, false)])),
        told(call("z_fit", &[I(z.0), H(z.1, false)])),
        call("u_fit", &[]),
    ]
}
fn law(k: i32, off: i32, h: &'static str) -> Step {
    call("u_law", &[I(k), I(off), H(h, false)])
}
fn beat(m: i32, j: i32) -> Step {
    call("o_beat", &[F(0.01 / f64::from(m)), I(m), I(j)])
}
fn wi(at: u32, x: i32) -> Step {
    call("@i32", &[I(at as i32), I(x)])
}
fn wf(at: u32, x: &[f64]) -> Step {
    let mut a = vec![I(at as i32)];
    a.extend(x.iter().map(|&x| F(x)));
    call("@f64", &a)
}
fn back(n: i32) -> Step {
    call("@back", &[I(n)])
}
/// The bench's column in its bath, its drift held.
fn column(nz: i32) -> [Step; 3] {
    let (_, side, rise, head) = BOX;
    [
        call("k_column", &[I(nz), F(side), F(rise), F(head), H("fnv", false)]),
        call("m_set_bath", &[I(1), F(BOX_BATH.0), F(BOX_BATH.1)]),
        one("k_hold", 1),
    ]
}
fn still() -> Step {
    call("m_set_bath", &[I(0), F(BOX_BATH.0), F(BOX_BATH.1)])
}

/// The masks of `off`: each part left out alone, the bending with the charges alone, and the charges' near field.
pub const OFFS: [i32; 7] = [
    128,
    COL_NEAR,
    COL_FAR,
    COL_WAVES,
    COL_SECOND,
    128 | COL_NEAR | COL_FAR,
    128 | COL_NEAR | COL_FAR | COL_WAVES | COL_SECOND,
];

/// The steps of a script.
pub fn script(name: &str, s: &From) -> Vec<Step> {
    let (ny, nz) = (rows(&s.pairs), rows(&s.triples));
    let own = || fits((older(&s.pairs, 0).0, "uy"), (older(&s.triples, 1).0, "uz"));
    let mut v = vec![boot(), call("k_reset", &[])];
    let laid = |v: &mut Vec<Step>| {
        v.extend(own());
        v.push(law(6, 0, "uf6"));
    };
    match name {
        "fit" => {
            v.extend(own());
            v.extend((0..128).map(|k| one("u_const", k)));
            v.extend((0..SQUARES as i32).step_by(7).map(|j| one("u_number", j)));
            for (w, n) in [(0, nz), (1, ny)] {
                v.extend((0..n).step_by(n as usize / 12).map(|i| call("u_left", &[I(w), I(i)])));
            }
            v.extend((0..ny).step_by(ny as usize / 16).map(|i| one("u_pair", i)));
            v.extend((0..nz).step_by(nz as usize / 16).map(|i| one("u_third", i)));
            // both fits on the first rows alone, and the law they leave
            let few = [(YMAP5, FEW[0]), (ZMAP5, FEW[1])].map(|(at, n)| wi(at, n));
            v.extend(few);
            v.extend(fits((FEW[0], "sy"), (FEW[1], "sz")));
            v.extend([0, 1, 2, 3, 4, 5, 41, 47, 48, 54, 65, 66, 67].map(|k| one("u_const", k)));
            v.push(law(6, 0, "sf6"));
            v.extend(column(1));
            v.push(one("k_steps", 2));
        }
        "small" => {
            laid(&mut v);
            v.extend(column(1));
            v.extend([one("k_steps", 1), one("k_steps", 31), one("k_steps", 32), still()]);
            v.extend((0..6).map(|k| one("u_energy", k)));
            v.extend([one("m_advance", 1), one("m_advance", 8)]);
        }
        "off" => {
            v.extend(own());
            for off in OFFS {
                v.extend([boot(), law(6, off, "uf6")]);
                v.extend(column(1));
                v.extend([one("k_steps", 4), still(), beat(4, 2), one("o_beats", 1)]);
            }
            // the reaches are words of the head: another small cloud's, another near cloud, more waves
            v.extend([boot(), law(6, 0, "uf6")]);
            v.extend(column(1));
            for (at, x) in [(40, 10.0), (32, 13.0), (48, 0.45)] {
                v.extend([wf(WU5 + at, &[x]), one("m_advance", 1), back(1)]);
            }
            // the earlier laws beside it
            v.extend([boot(), law(5, 0, "uf5")]);
            v.extend(column(1));
            v.extend([one("k_steps", 4), boot(), law(0, 0, "lf0")]);
            v.extend(column(1));
            v.push(one("k_steps", 4));
        }
        "liquid" => {
            laid(&mut v);
            v.extend(column(5));
            v.extend([one("k_steps", 1), one("k_steps", 7), still(), beat(3, 3), one("o_beats", 2)]);
            v.extend([beat(4, 2), one("o_beats", 2)]);
        }
        "weighed" => {
            laid(&mut v);
            v.extend(column(1));
            v.extend([one("k_steps", 32), still()]);
            for (m, j) in [(3, 3), (4, 2), (2, 2), (4, 4), (8, 4)] {
                v.push(beat(m, j));
                v.extend((0..2).map(|_| one("o_beats", 2)));
            }
            v.extend([call("o_beat", &[F(0.0025), I(1), I(1)]), call("o_look", &[])]);
            for _ in 0..3 {
                v.extend([one("m_advance", 1), call("o_look", &[])]);
            }
            v.push(call("o_pick", &[]));
        }
        "few" => {
            v.extend(own());
            v.push(wi(LNODE5_BASE + 4, 6));
            for (k, i) in sixty(s).into_iter().enumerate() {
                v.push(wf(LNODE5_BASE + (LNODE_HEAD + (LNODE_ROW * k)) as u32, &s.pair(i)));
            }
            v.push(law(6, 0, "uf6"));
            v.extend((0..60).map(|k| forces(call("l_dimer", &[I(k), F(0.0), F(0.0), F(0.0), H("lfn60", false)]))));
            v.extend(forty(s).into_iter().map(|i| forces(one("z_lay", i))));
        }
        "doubt" => {
            laid(&mut v);
            v.extend(column(1));
            v.extend([one("k_steps", 16), call("u_watch", &[]), one("u_doubt", 0), one("u_doubt", 1)]);
            v.extend([one("k_steps", 16), call("u_watch", &[]), one("u_doubt", 0), one("u_doubt", 1)]);
            v.extend((0..nz).step_by(nz as usize / 8).map(|i| one("u_gain", i)));
            v.extend([one("u_enter", 7), one("u_doubt", 0), one("u_doubt", 1), one("u_gain", 7)]);
        }
        "refuse" => refuse(&mut v, (ny, nz)),
        _ => panic!("no script {name}"),
    }
    v
}

/// `refuse` past its opening two.
fn refuse(v: &mut Vec<Step>, (ny, nz): (i32, i32)) {
    let nan = f64::from_bits(0x7ff8_0000_0000_0000);
    let first = |k: i32| call("l_dimer", &[I(k), F(0.0), F(0.0), F(0.0), H("lfn6", false)]);
    let [x, y, z, u] = fits((ny.min(OLDER[0]), "uy"), (nz.min(OLDER[1]), "uz"));
    // 1. before a fit: codes 5 and 6, and record 6 is not in the bank
    v.extend([u.clone(), one("u_const", 0), one("u_pair", 0), law(6, 0, "uf6")]);
    v.extend([x, y, u.clone(), z, law(6, 0, "uf6")]);
    // 2. the maps' own counts: codes 3 and 11, and a head that is another's, code 9
    for (at, n) in [(YMAP5, 136), (ZMAP5, 57), (YMAP5, 4097), (ZMAP5, 3073), (YMAP5, -1)] {
        v.extend([wi(at, n), u.clone(), back(1)]);
    }
    for at in [YMAP5 + 8, YMAP5 + 88, ZMAP5 + 96] {
        v.extend([wf(at, &[0.25]), u.clone(), back(1)]);
    }
    v.push(u.clone());
    // 3. each reading past its range
    for (r, most) in [("u_const", 128), ("u_number", SQUARES as i32), ("u_pair", 4096), ("u_third", 3072)] {
        v.extend([one(r, most), one(r, -1)]);
    }
    v.extend([call("u_left", &[I(0), I(nz)]), call("u_left", &[I(1), I(ny)]), call("u_left", &[I(1), I(-1)])]);
    v.extend([one("u_doubt", 0), one("u_doubt", 2), one("u_doubt", -1), one("u_gain", 0), one("u_enter", -1)]);
    // 4. the mask, code 7; a record of another hash; no scene, code 10
    v.extend([512, 2048, 16384, -1].map(|off| law(6, off, "uf6")));
    v.extend([call("u_law", &[I(6), I(0), H("uf6", true)]), law(7, 0, "uf6"), call("u_watch", &[])]);
    v.extend([law(6, 0, "uf6"), call("u_watch", &[]), one("u_doubt", 0)]);
    // 5. the rules of the rows under law 6
    v.push(wi(LNODE5_BASE + 4, 6));
    let (nine, cloud) = (JROW5_BASE + 16, CONST5_BASE + TERM5_OFF as u32 + 32);
    for (at, x) in [(nine, nan), (nine + 32, 0.0), (nine + 40, 7.5), (cloud, 1.0), (cloud, 3.0), (cloud, nan)] {
        v.extend([wf(at, &[x]), first(0), back(1)]);
    }
    v.extend([wi(JROW5_BASE + 64, SEAT), first(0), back(1), first(0)]);
    // 6. a scene is live, code 1; a frame and an allotment, code 12
    v.extend([u.clone(), law(6, 0, "uf6"), call("m_set_frame", &WINDOW.map(F)), call("m_use_alloc", &[])]);
    v.extend([one("m_advance", 1), boot(), law(1, 0, "lf1"), call("u_watch", &[])]);
    // 7. a scene of three, then the law laid again by a fit of its own
    v.extend([law(6, 0, "uf6"), one("z_lay", 3), boot(), u, call("u_watch", &[]), law(6, 0, "uf6")]);
}

// ------------------------------------------------------------------------------------------- the runs

/// The memory the gate writes into, by the module's addresses, and the bytes it found there.
fn swap(u: &mut Module, at: u32, b: &[u8]) -> Vec<u8> {
    let (at, n) = (at as usize, b.len());
    let within = |base: u32, bytes: usize| at >= base as usize && at + n <= base as usize + bytes;
    let const5 = u.m.const5().len();
    if within(CONST5_BASE, const5) {
        let o = at - CONST5_BASE as usize;
        let old = u.m.const5()[o..o + n].to_vec();
        u.m.write_const5(o, b);
        return old;
    }
    let head = within(WU5, u.f.words.len());
    let (base, region) = if head {
        (WU5, &mut u.f.words)
    } else if within(LNODE5_BASE, u.m.laws.nodes.len()) {
        (LNODE5_BASE, &mut u.m.laws.nodes)
    } else if within(JROW5_BASE, u.m.joined.row.len()) {
        (JROW5_BASE, &mut u.m.joined.row)
    } else if within(YMAP5, u.m.poly.map.len()) {
        (YMAP5, &mut u.m.poly.map)
    } else {
        assert!(within(ZMAP5, u.m.sum.map.len()), "the gate writes at 0x{at:x}");
        (ZMAP5, &mut u.m.sum.map)
    };
    let o = at - base as usize;
    let old = region[o..o + n].to_vec();
    region[o..o + n].copy_from_slice(b);
    if head {
        u.reform();
    }
    old
}

/// A script's records.
#[derive(Clone, Debug)]
pub struct Run {
    pub name: String,
    pub recs: Vec<Vec<Cell>>,
}

/// The record after a call, in the order of [`fields`].
pub fn record(u: &Module, ret: Cell, reads: Reads) -> Vec<Cell> {
    let mut r = water5j::record(&u.m, ret, reads);
    let frame = r.split_off(J_CELLS);
    let word = |at: usize| u64::from_le_bytes(u.f.words[at..at + 8].try_into().unwrap());
    let int = |at: usize| i32::from_le_bytes(u.f.words[at..at + 4].try_into().unwrap());
    r.extend(INTS.map(|(_, at)| Cell::Int(int(at) as i64)));
    r.extend((0..REALS.len()).map(|k| Cell::Bits(word(160 + (8 * k)))));
    r.push(Cell::Bits(u.f.u_hash(&u.m)));
    r.extend(frame);
    r
}

/// A call of the module's by its export's name.
fn export(u: &mut Module, h: &Hashes, s: &Step) -> Cell {
    let i = |k: usize| match s.args[k] {
        I(x) => x,
        _ => panic!("{} takes an i32 at {k}", s.name),
    };
    let f = |k: usize| match s.args[k] {
        F(x) => x,
        _ => panic!("{} takes an f64 at {k}", s.name),
    };
    let hash = |k: usize| match s.args[k] {
        H(n, turned) => h.get(n) ^ turned as u64,
        _ => panic!("{} takes a hash at {k}", s.name),
    };
    let real = |x: f64| Cell::Bits(x.to_bits());
    let nothing = |_: ()| 0;
    let Module { m, f: fit } = u;
    match s.name {
        "u_const" => return real(fit.u_const(i(0))),
        "u_number" => return real(fit.u_number(i(0))),
        "u_left" => return real(fit.u_left(i(0), i(1))),
        "u_pair" => return real(fit.u_pair(m, i(0))),
        "u_third" => return real(fit.u_third(m, i(0))),
        "u_doubt" => return real(fit.u_doubt(i(0))),
        "u_gain" => return real(fit.u_gain(m, i(0))),
        "u_energy" => return real(u.u_energy(i(0))),
        _ => {}
    }
    let ret = match s.name {
        "u_enter" => fit.u_enter(m, i(0)),
        "u_watch" => u.u_watch(),
        "u_fit" => u.u_fit(),
        "u_law" => u.u_law(i(0), i(1), hash(2)),
        "m_set_frame" | "m_use_alloc" if u.framed() => 0,
        _ => u.call(|m: &mut Mirror| match s.name {
            "x_fit" => m.x_fit(hash(0)),
            "y_fit" => m.y_fit(i(0), hash(1)),
            "z_fit" => m.z_fit(i(0), hash(1)),
            "z_lay" => m.z_lay(i(0)),
            "l_dimer" => m.l_dimer(i(0), f(1), f(2), f(3), hash(4)),
            "o_beat" => m.o_beat(f(0), i(1), i(2)),
            "o_beats" => m.o_beats(i(0)),
            "o_look" => m.o_look(),
            "o_pick" => m.o_pick(),
            "m_boot" => nothing(m.m_boot()),
            "k_reset" => nothing(m.k_reset()),
            "k_column" => m.k_column(i(0), f(1), f(2), f(3), hash(4)),
            "m_set_bath" => nothing(m.m_set_bath(i(0), f(1), f(2))),
            "k_hold" => nothing(m.k_hold(i(0))),
            "k_steps" => m.k_steps(i(0)),
            "m_advance" => nothing(m.m_advance(i(0))),
            other => panic!("no export {other}"),
        }),
    };
    Cell::Int(ret as i64)
}

/// A script of [`NAMES`] on a new instance of this tier's module.
pub fn run(name: &str, s: &From, h: &Hashes) -> Run {
    let mut u = s.module();
    let mut kept: Vec<(u32, Vec<u8>)> = Vec::new();
    let mut recs = Vec::new();
    for t in script(name, s) {
        let Some(write) = t.name.strip_prefix('@') else {
            let ret = export(&mut u, h, &t);
            recs.push(record(&u, ret, t.reads));
            continue;
        };
        let I(at) = t.args[0] else { panic!("{} takes an i32 first", t.name) };
        if write == "back" {
            for _ in 0..at {
                let (at, b) = kept.pop().expect("a write to take back");
                swap(&mut u, at, &b);
            }
            continue;
        }
        let word = |a: &Arg| match *a {
            I(x) => x.to_le_bytes().to_vec(),
            F(x) => x.to_le_bytes().to_vec(),
            H(..) => panic!("a write takes no hash"),
        };
        let b: Vec<u8> = t.args[1..].iter().flat_map(word).collect();
        kept.push((at as u32, swap(&mut u, at as u32, &b)));
    }
    Run { name: name.to_string(), recs }
}

/// Every script, two at a time, in the order of [`NAMES`].
pub fn run_all(s: &From, h: &Hashes) -> Vec<Run> {
    let mut out = Vec::new();
    for two in NAMES.chunks(2) {
        std::thread::scope(|k| {
            let runs: Vec<_> = two.iter().map(|&n| k.spawn(move || run(n, s, h))).collect();
            out.extend(runs.into_iter().map(|r| r.join().expect("a script runs")));
        });
    }
    out
}

/// `pins5u.json`'s text (`kernel/PINS5U_SHAPE.md`). `u` is the module after the fits of its own maps.
pub fn pins_json(h: &Hashes, u: &Module, s: &From, runs: &[Run]) -> String {
    let named: Vec<String> = h.0.iter().map(|(n, x)| format!("\"{n}\":\"0x{x:016x}\"")).collect();
    let quote = |v: &[&str]| v.iter().map(|x| format!("\"{x}\"")).collect::<Vec<_>>().join(",");
    let lines = |name: &str, v: Vec<String>| format!("\"{name}\":[\n{}]", v.join(",\n"));
    let calls: Vec<String> = NAMES.iter().map(|n| lines(n, script(n, s).iter().map(step_json).collect())).collect();
    let rec = |c: &Vec<Cell>| format!("[{}]", c.iter().map(cell_json).collect::<Vec<_>>().join(","));
    let scripts: Vec<String> = runs.iter().map(|r| lines(&r.name, r.recs.iter().map(rec).collect())).collect();
    format!(
        "{{\n\"tier\":\"S5u\",\n\"brief\":\"engine/kernel/briefs/WHOLE.md\",\n\"hashes\":{{{}}},\n\
         \"back\":{{\"pins\":\"pins5j.json\",\"scripts\":[{}],\"cells\":{J_CELLS}}},\n\"record6\":\"{}\",\n\
         \"fields\":[{}],\n\"calls\":{{\n{}\n}},\n\"scripts\":{{\n{}\n}}\n}}\n",
        named.join(","),
        quote(&BACK),
        water5j::hexed(&u.m.laws.bank[fit5u::REC6..fit5u::LBANK7_BYTES]),
        quote(&fields()),
        calls.join(",\n"),
        scripts.join(",\n")
    )
}

fn main() {
    if cfg!(debug_assertions) {
        eprintln!("pin5u: the pins are the release build's; run with --release");
        std::process::exit(2);
    }
    let arg = std::env::args().nth(1).unwrap_or_default();
    if !["", "--print"].contains(&arg.as_str()) {
        eprintln!("pin5u: unknown argument {arg:?} (none or `--print`)");
        std::process::exit(2);
    }
    let clock = Instant::now();
    let s = From::read();
    let (h, mut u) = hashes(&s);
    println!("pin5u: the fits, {:.2} s", clock.elapsed().as_secs_f64());
    let unit = Record::read(&u.m.laws.bank[REC5..]).unit_e;
    let [n, m, ridge, _, out, at] = [0, 1, 2, 3, 4, 5].map(|k| u.f.u_const(k));
    println!("  {n} triples, {m} pairs; ridge {ridge:e}; left out {out:.3} and {at:.3} of the shells' weights");
    println!("  the pairs left out {:.4} kJ/mol", u.f.u_const(67) * unit);
    let runs = run_all(&s, &h);
    println!("pin5u: the scripts on the referee, {:.2} s", clock.elapsed().as_secs_f64());
    let place = |f: &str| fields().iter().position(|x| *x == f).expect("a field");
    let real = |r: &[Cell], f: &str| match r[place(f)] {
        Cell::Bits(b) => f64::from_bits(b),
        Cell::Int(i) => i as f64,
        _ => f64::NAN,
    };
    for r in &runs {
        let last = r.recs.last().expect("a record");
        let n = real(last, "m_n").max(1.0);
        let part = ["u_near", "u_bend", "u_far", "u_charges"].map(|f| (real(last, f) * unit) / n);
        let (name, k, waves) = (&r.name, r.recs.len(), real(last, "u_waves"));
        println!("  {name}: {k} records; {n} waters, {part:.4?} kJ/mol a molecule, {waves} waves");
    }
    let refused = runs.iter().find(|r| r.name == "refuse").expect("a script");
    let met: std::collections::BTreeSet<i64> = refused.recs.iter().map(|r| real(r, "u_reason") as i64).collect();
    println!("  refuse meets the codes {met:?}");
    let json = pins_json(&h, &u, &s, &runs);
    assert!(json.len() < 3_000_000, "the pins are {} bytes", json.len());
    if arg == "--print" {
        return println!("pin5u: --print, nothing written ({} bytes)", json.len());
    }
    std::fs::write(format!("{KERNEL}/pins5u.json"), &json).expect("pins5u.json");
    println!("pin5u: wrote kernel/pins5u.json, {} bytes", json.len());
}
