//! S5j's scripts on law 5 (`engine/kernel/briefs/JOINED.md`, B9), run on the referee's `water5::seat5` and the tiers
//! under it, and the records `examples/pin5j.rs` writes as `kernel/pins5j.json`. `kernel/PINS5J_SHAPE.md` has the
//! form.
//!
//! A script is a list of steps in the forms of `water5x`: a call of the module's export of that name, which leaves a
//! record, or a write of the gate's into the module's memory, whose name begins with `@`, which leaves none. The pins
//! carry the lists as `calls`, so the kernel's gate repeats them from the pins.

use crate::nucleus3::fnv_bytes;
use crate::water5::law::{Record, Table5l, LBANK_HEAD, LNODE5_BASE, LNODE_HEAD, LNODE_ROW, LREC_BYTES};
use crate::water5::poly5::{COL_POLY, CUT, LBANK4_BYTES, REC3};
use crate::water5::seat5::*;
use crate::water5::sum5::{COL_SUM, LBANK5_BYTES, MATRIX, REC4, ZROW5_BASE};
use crate::water5::{fit5y, fit5z, Mirror, CONST5_BASE, CONST5_BYTES, TERM5_OFF};
use crate::water5l::Cell;
use crate::water5o::{self, CHOICES};
use crate::water5x::{self, Arg, Reads, Step, BOND, BOX, BOX_BATH, WINDOW};
use crate::water5z::{self, rows, Hashes, Tables};
use Arg::{F, H, I};

/// The scripts, in the order of the pins, and those of `pins5z.json` that J1 asks back.
pub const NAMES: [&str; 6] = ["same", "own", "wide", "turn", "slabs", "refuse"];
pub const BACK: [&str; 4] = ["fit", "lay", "box", "back"];

/// S5o's fields that stand in every record, and a record's fields: those, five of this module, and the law's eight of
/// a frame.
pub const O_CELLS: usize = water5o::Z_CELLS + 16;
pub fn fields() -> Vec<&'static str> {
    let o = water5o::fields();
    [&o[..O_CELLS], &["j_own", "j_sheet", "j_points", "j_hash", "j_digest"][..], &o[O_CELLS..]].concat()
}

// ------------------------------------------------------------------------------------------- the maps

/// A pair as a row of `$YMAP5` holds it: eighteen coordinates (bohr), the three parts of its energy (hartree), where
/// it came from.
#[derive(Clone, Debug)]
pub struct Pair {
    pub at: [f64; 18],
    pub parts: [f64; 3],
    pub from: f64,
}

/// A triple as a row of `$ZMAP5` holds it: twenty-seven coordinates (bohr), the mean field's third (hartree), what
/// CCSD adds where it is solved, the limit's part and the arms', where it came from.
#[derive(Clone, Debug)]
pub struct Third {
    pub at: [f64; 27],
    pub first: f64,
    pub second: Option<f64>,
    pub parts: [f64; 2],
    pub from: i32,
}

/// The head's 128 bytes (`seat5.rs`, 1).
pub fn head(h: &Head, n: i32, source: i32) -> Vec<u8> {
    let mut b = [n.to_le_bytes(), source.to_le_bytes()].concat();
    let [ax, ay, az] = h.alpha;
    for x in [h.q, ax, ay, az, h.arm, h.sine, h.cosine, h.d, h.c6, h.cut] {
        b.extend(x.to_le_bytes());
    }
    b.resize(HEAD, 0);
    b
}

/// `$YMAP5`'s head and rows.
pub fn pairs_map(h: &Head, source: i32, v: &[Pair]) -> Vec<u8> {
    let mut b = head(h, v.len() as i32, source);
    for p in v {
        for x in p.at.iter().chain(&p.parts).chain([&p.from]) {
            b.extend(x.to_le_bytes());
        }
    }
    b
}

/// `$ZMAP5`'s head and rows.
pub fn triples_map(h: &Head, source: i32, v: &[Third]) -> Vec<u8> {
    let mut b = head(h, v.len() as i32, source);
    for t in v {
        for x in t.at.iter().chain([&t.first]) {
            b.extend(x.to_le_bytes());
        }
        b.extend(t.from.to_le_bytes());
        b.extend(i32::from(t.second.is_some()).to_le_bytes());
        for x in [t.second.unwrap_or(0.0), t.parts[0], t.parts[1]] {
            b.extend(x.to_le_bytes());
        }
    }
    b
}

/// The third water's two maps in law 5's head, from the bytes that `src_s5y/9r_map5y.wat` and `src_s5z/9u_map5z.wat`
/// lay: the arm and its half angle are record 1's, the charge and the bending the triples' own, no seat, no far pull,
/// the cut at 8 bohr. A row's energy stands in its first part.
pub fn older_maps(l: &Table5l, ymap: &[u8], map: &[u8]) -> (Vec<u8>, Vec<u8>) {
    let r = Record::read(&l.bank[LBANK_HEAD + LREC_BYTES..]);
    let word = |b: &[u8], k: usize| f64::from_le_bytes(b[8 * k..][..8].try_into().unwrap());
    let source = |b: &[u8]| i32::from_le_bytes(b[4..8].try_into().unwrap());
    assert_eq!(word(ymap, 1).to_bits(), word(map, 1).to_bits(), "one charge in both maps");
    let alpha = [2, 3, 4].map(|k| word(map, k));
    let h = Head { q: word(map, 1), alpha, arm: r.oh, sine: r.sinh, cosine: r.cosh, d: 0.0, c6: 0.0, cut: CUT };
    let pair = |i: usize| {
        let row = fit5y::row(ymap, i);
        Pair { at: row[..18].try_into().unwrap(), parts: [row[18], 0.0, 0.0], from: row[19] }
    };
    let third = |i: usize| {
        let row = fit5z::row(map, i);
        Third { at: row[..27].try_into().unwrap(), first: row[27], second: None, parts: [0.0; 2], from: row[28] as i32 }
    };
    let pairs: Vec<Pair> = (0..rows(ymap) as usize).map(pair).collect();
    let thirds: Vec<Third> = (0..rows(map) as usize).map(third).collect();
    (pairs_map(&h, source(ymap), &pairs), triples_map(&h, source(map), &thirds))
}

/// The bytes of the maps past the older ones: the module's own, which `src_s5j/9r_map5j.wat` and `9u_map5j.wat` lay,
/// and `wide_pairs` and `wide_triples` of the pins.
#[derive(Clone, Debug)]
pub struct Wide {
    pub own: [Vec<u8>; 2],
    pub pairs: Vec<u8>,
    pub triples: Vec<u8>,
}

/// Two hex digits a byte, and back.
pub fn hexed(b: &[u8]) -> String {
    b.iter().map(|x| format!("{x:02x}")).collect()
}
pub fn bytes(s: &str) -> Vec<u8> {
    (0..s.len() / 2).map(|i| u8::from_str_radix(&s[2 * i..2 * i + 2], 16).expect("two hex digits")).collect()
}

impl Wide {
    /// The two strings of a pins file beside the module's own maps.
    pub fn read(pins: &str, own: [Vec<u8>; 2]) -> Wide {
        let word = |key: &str| {
            let key = format!("\"{key}\":\"");
            let at = pins.find(&key).unwrap_or_else(|| panic!("the pins have no {key}")) + key.len();
            bytes(&pins[at..at + pins[at..].find('"').expect("a string ends")])
        };
        Wide { own, pairs: word("wide_pairs"), triples: word("wide_triples") }
    }
}

// ------------------------------------------------------------------------------------------- the hashes

const FROM_Z: [&str; 13] =
    ["fnv", "lf0", "lf1", "lf2", "lf3", "lf4", "lfn", "lfn2", "lfn3", "lfn4", "fx", "fz300", "fz241"];

/// A head's word put into a map's bytes.
fn with_word(map: &[u8], at: usize, x: f64) -> Vec<u8> {
    let mut b = map.to_vec();
    b[at..at + 8].copy_from_slice(&x.to_le_bytes());
    b
}

/// The place of the second word of the first flagged row.
fn flagged(triples: &[u8]) -> usize {
    let row = |i: usize| HEAD + 256 * i;
    let i = (0..rows(triples) as usize).find(|&i| triples[row(i) + 228] != 0).expect("a row is flagged");
    row(i) + 232
}

/// The dimers with law 5's word and rows written over their own from row 0 on.
fn nodes(l: &Table5l, over: &[Vec<f64>]) -> Vec<u8> {
    let mut b = l.nodes.clone();
    b[4..8].copy_from_slice(&5i32.to_le_bytes());
    for (k, x) in over.iter().enumerate() {
        for (i, x) in x.iter().enumerate() {
            b[LNODE_HEAD + LNODE_ROW * k + 8 * i..][..8].copy_from_slice(&x.to_le_bytes());
        }
    }
    b
}

/// The hashes; the Mirror after the fits of the module's own maps; the Mirror after those of the wide maps. The
/// tables' two maps are the older ones.
pub fn hashes(tables: Tables, w: &Wide) -> (Hashes, Mirror, Mirror) {
    let (t, l, xmap, ymap, map) = tables;
    let x: Vec<(&str, u64)> = water5x::hashes(t, l, xmap).0.named().to_vec();
    let of_x = |k: &str| x.iter().find(|(n, _)| *n == k).unwrap_or_else(|| panic!("no hash {k}")).1;
    let upto = |n: i32| &map[..HEAD + 256 * n as usize];
    let mut m = Mirror::new_joined(t, l, xmap, ymap, map);
    let (fy, fz) = (fnv_bytes(ymap), fnv_bytes(map));
    let fits = (m.x_fit(of_x("fx")), m.y_fit(rows(ymap), fy), m.z_fit(rows(map), fz));
    assert_eq!(fits, (0, 0, 0), "the three fits stand, codes {} and {}", m.y_why(), m.z_why());
    let mut own = Mirror::new_joined(t, l, xmap, &w.own[0], &w.own[1]);
    let [oy, oz] = [&w.own[0], &w.own[1]].map(|b| fnv_bytes(b));
    let fits = (own.x_fit(of_x("fx")), own.y_fit(rows(&w.own[0]), oy), own.z_fit(rows(&w.own[1]), oz));
    assert_eq!(fits, (0, 0, 0), "the module's own fits stand, codes {} and {}", own.y_why(), own.z_why());
    let mut wide = Mirror::new_joined(t, l, xmap, &w.pairs, &w.triples);
    let (wy, wz) = (fnv_bytes(&w.pairs), fnv_bytes(&w.triples));
    let fits = (wide.x_fit(of_x("fx")), wide.y_fit(rows(&w.pairs), wy), wide.z_fit(rows(&w.triples), wz));
    assert_eq!(fits, (0, 0, 0), "the wide fits stand, codes {} and {}", wide.y_why(), wide.z_why());
    let bank = |m: &Mirror, at: usize, to: usize| fnv_bytes(&m.laws.bank[at..to]);
    let lfn = |k: i32| {
        let mut b = l.nodes.clone();
        b[4..8].copy_from_slice(&k.to_le_bytes());
        fnv_bytes(&b)
    };
    let mut h: Vec<(&str, u64)> = Vec::new();
    for k in FROM_Z {
        let x = match k {
            "lf3" => bank(&m, REC3, LBANK4_BYTES),
            "lf4" => bank(&m, REC4, LBANK5_BYTES),
            "lfn3" => lfn(3),
            "lfn4" => lfn(4),
            "fz300" => fnv_bytes(upto(water5z::FIRST)),
            "fz241" => fnv_bytes(upto(water5z::ODD)),
            _ => of_x(k),
        };
        h.push((k, x));
    }
    h.extend([
        ("fy", fy),
        ("fz", fz),
        ("lf5", bank(&m, REC5, LBANK6_BYTES)),
        ("lfn5", fnv_bytes(&nodes(l, &[]))),
        ("fzd", fnv_bytes(&with_word(map, AT_D, 0.5))),
        ("fzc", fnv_bytes(&with_word(map, AT_CUT, 10.0))),
        ("oy", oy),
        ("oz", oz),
        ("of5", bank(&own, REC5, LBANK6_BYTES)),
        ("wy", wy),
        ("wz", wz),
        ("wzinf", fnv_bytes(&with_word(&w.triples, flagged(&w.triples), f64::INFINITY))),
        ("wf3", bank(&wide, REC3, LBANK4_BYTES)),
        ("wf4", bank(&wide, REC4, LBANK5_BYTES)),
        ("wf5", bank(&wide, REC5, LBANK6_BYTES)),
        ("wfnt", fnv_bytes(&nodes(l, &turned()))),
    ]);
    (Hashes(h), own, wide)
}

// ------------------------------------------------------------------------------------------- the steps

fn call(name: &'static str, args: &[Arg]) -> Step {
    Step { name, args: args.to_vec(), reads: Reads::Plain }
}
fn reading(reads: Reads, s: Step) -> Step {
    Step { reads, ..s }
}
fn one(name: &'static str, i: i32) -> Step {
    call(name, &[I(i)])
}
fn boot() -> Step {
    call("m_boot", &[])
}
fn x_fit() -> Step {
    reading(Reads::Digests, call("x_fit", &[H("fx", false)]))
}
fn y_fit(n: i32, h: &'static str) -> Step {
    reading(Reads::Digests, call("y_fit", &[I(n), H(h, false)]))
}
fn z_fit(n: i32, h: &'static str) -> Step {
    reading(Reads::Digests, call("z_fit", &[I(n), H(h, false)]))
}
fn law(k: i32, off: i32, h: &'static str) -> Step {
    call("z_law", &[I(k), I(off), H(h, false)])
}
fn lay(i: i32) -> Step {
    reading(Reads::Forces, call("z_lay", &[I(i)]))
}
fn dimer(k: i32, z: f64, h: &'static str) -> Step {
    reading(Reads::Forces, call("l_dimer", &[I(k), F(0.0), F(0.0), F(z), H(h, false)]))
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
/// The bytes of the pins' own `name` at an address.
fn lay_map(at: u32, name: &'static str) -> Step {
    call("@map", &[I(at as i32), H(name, false)])
}

/// The word of the dimers' table that names their law.
const NODES_LAW: u32 = LNODE5_BASE + 4;

/// The bench's column, its bath on, its drift held.
fn column((nz, side, rise, head): (i32, f64, f64, f64)) -> [Step; 3] {
    [
        call("k_column", &[I(nz), F(side), F(rise), F(head), H("fnv", false)]),
        call("m_set_bath", &[I(1), F(BOX_BATH.0), F(BOX_BATH.1)]),
        one("k_hold", 1),
    ]
}

/// 120 waters in the bath, two beats' clocks, and frames in which the window takes molecules in and lets them out.
fn walk(v: &mut Vec<Step>) {
    v.extend(column(BOX));
    v.extend([one("k_steps", 32), one("k_steps", 32)]);
    v.push(call("m_set_bath", &[I(0), F(BOX_BATH.0), F(BOX_BATH.1)]));
    for (m, j) in &CHOICES[..2] {
        v.push(beat(*m, *j));
        v.extend((0..2).map(|_| one("o_beats", 2)));
    }
    v.extend([beat(4, 4), call("o_pick", &[]), call("o_beat", &[F(0.0025), I(1), I(1)]), call("o_look", &[])]);
    v.extend([one("m_advance", 1), call("o_look", &[])]);
    v.push(reading(Reads::Frame, call("m_set_frame", &WINDOW.map(F))));
    v.extend((0..6).map(|_| reading(Reads::Frame, one("m_frame", 4))));
}

/// The bond, its acceptor turned about its own oxygen by an eighth of a turn at a time, bohr. The bisector starts
/// away from the donor and the turn lies in the plane of the bond's own bisector and a line that is not its normal.
pub fn turned() -> Vec<Vec<f64>> {
    let (arm, half) = (1.8264f64, 51.97f64.to_radians());
    let donor = [[0.0; 3], [0.0, 0.0, arm], [arm * (2.0 * half).sin(), 0.0, arm * (2.0 * half).cos()]];
    let oxygen = [0.0, 0.0, 5.5];
    (0..8)
        .map(|k| {
            let (s, c) = (f64::from(k) * std::f64::consts::FRAC_PI_4).sin_cos();
            let mut v: Vec<f64> = donor.concat();
            v.extend(oxygen);
            for side in [1.0, -1.0] {
                let p = [side * arm * half.sin(), 0.0, arm * half.cos()];
                // the turn about (0.6, 0.8, 0)
                let (ux, uy) = (0.6, 0.8);
                let along = (ux * p[0] + uy * p[1]) * (1.0 - c);
                let q = [
                    p[0] * c + uy * p[2] * s + ux * along,
                    p[1] * c - ux * p[2] * s + uy * along,
                    p[2] * c + (ux * p[1] - uy * p[0]) * s,
                ];
                v.extend([oxygen[0] + q[0], oxygen[1] + q[1], oxygen[2] + q[2]]);
            }
            v
        })
        .collect()
}

/// `turn`'s shifts of the bond's acceptor along z (Å): its oxygens from 2.65 to 8.4 Å, past 12 and 14 bohr.
const DRAWN: [f64; 12] = [-0.25, 0.25, 0.75, 1.5, 2.5, 3.25, 3.5, 3.75, 4.0, 4.25, 4.5, 5.5];

/// `slabs`' columns: cells, rise (Å). The first is one slab, the last three.
const SLABS: [(i32, f64); 5] = [(1, 10.22), (2, 22.0), (2, 24.0), (2, 40.0), (3, 26.0)];

/// The steps of a script on the older maps, on the module's own and on the wide ones.
pub fn script(name: &str, ymap: &[u8], map: &[u8], w: &Wide) -> Vec<Step> {
    let (ny, n) = (rows(ymap), rows(map));
    let (wy, wz) = (rows(&w.pairs), rows(&w.triples));
    let mut v = vec![boot(), call("k_reset", &[])];
    let wide = |v: &mut Vec<Step>| {
        v.extend([lay_map(YMAP5_BASE, "wide_pairs"), lay_map(ZMAP5_BASE, "wide_triples")]);
        v.extend([y_fit(wy, "wy"), z_fit(wz, "wz")]);
    };
    let older = [lay_map(YMAP5_BASE, "older_pairs"), lay_map(ZMAP5_BASE, "older_triples")];
    match name {
        "same" => {
            v.extend(older);
            v.extend([x_fit(), y_fit(ny, "fy"), z_fit(n, "fz")]);
            for off in [0, COL_CLOUD] {
                v.extend([boot(), law(5, off, "lf5")]);
                v.extend((0..n).step_by(27).map(lay));
            }
            v.extend([boot(), law(5, 0, "lf5")]);
            walk(&mut v);
        }
        "own" => {
            let [oy, oz] = [0, 1].map(|k| rows(&w.own[k]));
            v.extend([x_fit(), y_fit(oy, "oy"), z_fit(oz, "oz")]);
            v.extend((0..5).map(|k| one("y_const", k)));
            v.extend((0..5).map(|k| one("z_const", k)));
            v.extend([boot(), law(5, 0, "of5")]);
            v.extend((0..oz).step_by(27).map(lay));
            walk(&mut v);
        }
        "wide" => {
            v.push(x_fit());
            wide(&mut v);
            v.extend((0..52).map(|k| one("y_const", k)));
            v.extend((0..wy).step_by(7).flat_map(|i| ["y_left", "y_pair", "y_doubt"].map(|r| one(r, i))));
            v.extend((0..136).step_by(5).map(|j| one("y_number", j)));
            v.extend((0..64).map(|k| one("z_const", k)));
            v.extend((0..MATRIX as i32).map(|j| one("z_number", j)));
            v.extend((0..wz).step_by(3).flat_map(|i| ["z_left", "z_triple", "z_doubt"].map(|r| one(r, i))));
            for off in [0, COL_POLY, COL_SUM, COL_SEAT, COL_PULL, COL_CLOUD, COL_SEAT | COL_PULL | COL_CLOUD] {
                v.extend([boot(), law(5, off, "wf5")]);
                v.extend((0..wz).step_by(if off == 0 { 5 } else { 25 }).map(lay));
            }
            v.extend([boot(), law(5, 0, "wf5")]);
            walk(&mut v);
            // law 5 without a far pull has no sheets, and law 0 has none of it
            v.extend([boot(), law(5, COL_PULL, "wf5")]);
            v.extend(column(BOX));
            v.extend([one("k_steps", 8), boot(), law(0, 0, "lf0")]);
            v.extend(column((2, 22.0, 7.62, 30.0)));
            v.push(one("k_steps", 8));
        }
        "turn" => {
            v.push(x_fit());
            wide(&mut v);
            v.push(wi(NODES_LAW, 5));
            for off in [0, COL_SEAT, COL_PULL] {
                v.extend([boot(), law(5, off, "wf5")]);
                v.extend(DRAWN.map(|z| dimer(BOND, z, "lfn5")));
            }
            for (k, x) in turned().iter().enumerate() {
                v.push(wf(LNODE5_BASE + (LNODE_HEAD + LNODE_ROW * k) as u32, x));
            }
            v.extend([boot(), law(5, 0, "wf5")]);
            v.extend((0..8).map(|k| dimer(k, 0.0, "wfnt")));
        }
        "slabs" => {
            v.push(x_fit());
            wide(&mut v);
            v.push(law(5, 0, "wf5"));
            for (nz, rise) in SLABS {
                v.extend(column((nz, BOX.1, rise, BOX.3)));
                v.push(one("k_steps", 4));
            }
            v.extend([beat(4, 2), one("o_beats", 2), boot(), law(5, COL_PULL, "wf5")]);
            v.extend(column((2, BOX.1, 22.0, BOX.3)));
            v.push(one("k_steps", 4));
        }
        "refuse" => {
            v.extend(older);
            refuse(&mut v, (ny, n), (wy, wz), w);
        }
        _ => panic!("no script {name}"),
    }
    v
}

/// `refuse` past its opening two and the older maps.
fn refuse(v: &mut Vec<Step>, (ny, n): (i32, i32), (wy, wz): (i32, i32), w: &Wide) {
    let nan = f64::from_bits(0x7ff8_0000_0000_0000);
    let first = |h: &'static str| call("l_dimer", &[I(0), F(0.0), F(0.0), F(0.0), H(h, false)]);
    // 1. law 5 before a fit, after `y_fit` alone, and after both
    v.extend([law(5, 0, "lf5"), x_fit(), y_fit(ny, "fy"), law(5, 0, "lf5"), z_fit(n, "fz")]);
    // 2. the triples' head is not the pairs': the seat, then the cut; the fit that stood stands
    v.extend([wf(ZMAP5_BASE + AT_D as u32, &[0.5]), z_fit(n, "fzd"), back(1)]);
    v.extend([wf(ZMAP5_BASE + AT_CUT as u32, &[10.0]), z_fit(n, "fzc"), z_fit(n, "fz"), back(1)]);
    v.push(one("z_triple", 1));
    // 3. too few rows and too many
    v.extend([136, 2049, -1].map(|k| y_fit(k, "fy")));
    v.extend([57, 1537, -1].map(|k| z_fit(k, "fz")));
    // 4. each reading at its region's last row and past it
    for (r, most) in [("y_pair", 2048), ("y_doubt", 2048), ("z_triple", 1536), ("z_doubt", 1536), ("z_lay", 1536)] {
        v.extend([one(r, most), one(r, -1)]);
    }
    // 5. the masks, the hash, and a column that law 5 has not
    v.extend([law(5, 4096, "lf5"), law(5, -1, "lf5"), law(4, 512, "lf4"), law(3, 256, "lf3")]);
    v.extend([call("z_law", &[I(5), I(0), H("lf5", true)]), law(5, 2, "lf5"), law(6, 0, "lf5")]);
    // 6. another head: laws 3 and 4 are not its own, and the older ones stand
    v.extend([lay_map(YMAP5_BASE, "wide_pairs"), y_fit(wy, "wy"), z_fit(n, "fz")]);
    v.extend([lay_map(ZMAP5_BASE, "wide_triples"), z_fit(wz, "wz")]);
    v.extend([law(3, 0, "wf3"), law(4, 0, "wf4"), law(4, 512, "wf4"), call("y_law", &[I(3), I(0), H("wf3", false)])]);
    v.extend([law(1, 0, "lf1"), law(5, 0, "wf5"), wi(NODES_LAW, 5), first("lfn5"), boot()]);
    // 7. a flagged row whose second word is infinite: code 4 past the first fit, and the readings stand
    v.extend([wf(ZMAP5_BASE + flagged(&w.triples) as u32, &[f64::INFINITY]), z_fit(wz, "wzinf"), back(1)]);
    v.extend([one("z_left", 0), one("z_number", 0), law(5, 0, "wf5")]);
    // 8. the rules of the rows of kinds 9 and 10 and of the cloud's word, on two molecules and on three
    let (nine, ten) = (JROW5_BASE + 16, JROW5_BASE + 64 + 16);
    let cloud = CONST5_BASE + TERM5_OFF as u32 + 32;
    for (at, x) in [
        (nine, 1.0e301),
        (nine, nan),
        (nine + 32, 0.0),
        (nine + 32, nan),
        (nine + 40, 6.0),
        (nine + 40, 7.5),
        (nine + 40, nan),
        (ten, 0.0),
        (ten, 0.51),
        (ten, nan),
        (cloud, 1.0),
        (cloud, nan),
    ] {
        v.extend([wf(at, &[x]), first("lfn5"), one("z_lay", 0), back(1)]);
    }
    // 9. a row of the other's kind in each place, and the cloud, kind 9 and kind 10 left standing under law 1 by
    // `y_law`, which `z_law` takes away
    v.extend([wi(JROW5_BASE, SEAT), first("lfn5"), back(1), wi(JROW5_BASE + 64, PULL), first("lfn5"), back(1)]);
    v.extend([back(1), call("y_law", &[I(1), I(0), H("lf1", false)]), first("lfn")]);
    v.extend([law(1, 0, "lf1"), wf(cloud, &[CLOUD]), first("lfn"), back(1), first("lfn")]);
}

// ------------------------------------------------------------------------------------------- the runs

/// The memory the gate writes into, by the module's addresses, and the bytes it found there.
fn swap(m: &mut Mirror, at: u32, b: &[u8]) -> Vec<u8> {
    let (at, n) = (at as usize, b.len());
    let within = |base: u32, bytes: usize| at >= base as usize && at + n <= base as usize + bytes;
    if within(CONST5_BASE, CONST5_BYTES) {
        let o = at - CONST5_BASE as usize;
        let old = m.const5()[o..o + n].to_vec();
        m.write_const5(o, b);
        return old;
    }
    let (base, region) = if within(LNODE5_BASE, m.laws.nodes.len()) {
        (LNODE5_BASE, &mut m.laws.nodes)
    } else if within(ZROW5_BASE, m.sum.row.len()) {
        (ZROW5_BASE, &mut m.sum.row)
    } else if within(JROW5_BASE, m.joined.row.len()) {
        (JROW5_BASE, &mut m.joined.row)
    } else if within(YMAP5_BASE, m.poly.map.len()) {
        (YMAP5_BASE, &mut m.poly.map)
    } else {
        assert!(within(ZMAP5_BASE, m.sum.map.len()), "the gate writes at 0x{at:x}");
        (ZMAP5_BASE, &mut m.sum.map)
    };
    let o = at - base as usize;
    let old = region[o..o + n].to_vec();
    region[o..o + n].copy_from_slice(b);
    old
}

/// A script's records.
#[derive(Clone, Debug)]
pub struct JRun {
    pub name: String,
    pub recs: Vec<Vec<Cell>>,
}

/// The record after a call, in the order of [`fields`].
pub fn record(m: &Mirror, ret: Cell, reads: Reads) -> Vec<Cell> {
    let mut r = water5o::record(m, ret, reads);
    let frame = r.split_off(O_CELLS);
    r.extend([
        Cell::Bits(m.j_own().to_bits()),
        Cell::Bits(m.j_sheet().to_bits()),
        Cell::Int(m.j_points() as i64),
        Cell::Bits(m.j_hash()),
        Cell::Bits(m.j_digest()),
    ]);
    r.extend(frame);
    r
}

/// The part of a record that `pins5z.json` holds.
pub fn of_z(r: &[Cell]) -> Vec<Cell> {
    [&r[..water5o::Z_CELLS], &r[O_CELLS + 5..]].concat()
}

/// A call of the module's by its export's name.
fn export(m: &mut Mirror, h: &Hashes, s: &Step) -> Cell {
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
    let nothing = |_: ()| 0;
    let real = |x: f64| Cell::Bits(x.to_bits());
    let ret = match s.name {
        "y_pair" => return real(m.y_pair(i(0))),
        "y_doubt" => return real(m.y_doubt(i(0))),
        "y_left" => return real(m.y_left(i(0))),
        "y_number" => return real(m.y_number(i(0))),
        "y_const" => return real(m.y_const(i(0))),
        "z_triple" => return real(m.z_triple(i(0))),
        "z_doubt" => return real(m.z_doubt(i(0))),
        "z_left" => return real(m.z_left(i(0))),
        "z_number" => return real(m.z_number(i(0))),
        "z_const" => return real(m.z_const(i(0))),
        "z_lay" => m.z_lay(i(0)),
        "z_fit" => m.z_fit(i(0), hash(1)),
        "z_law" => m.z_law(i(0), i(1), hash(2)),
        "y_fit" => m.y_fit(i(0), hash(1)),
        "y_law" => m.y_law(i(0), i(1), hash(2)),
        "x_fit" => m.x_fit(hash(0)),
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
        "m_set_frame" => nothing(m.m_set_frame(f(0), f(1), f(2), f(3))),
        "m_frame" => m.m_frame(i(0)),
        other => panic!("no export {other}"),
    };
    Cell::Int(ret as i64)
}

/// The steps of a script on a new instance of this tier's module, which opens with the two maps named.
fn run(name: &str, steps: Vec<Step>, tables: Tables, from: [&[u8]; 2], h: &Hashes, w: &Wide) -> JRun {
    let (t, l, xmap, ymap, map) = tables;
    let mut m = Mirror::new_joined(t, l, xmap, from[0], from[1]);
    let mut kept: Vec<(u32, Vec<u8>)> = Vec::new();
    let mut recs = Vec::new();
    for s in steps {
        let Some(write) = s.name.strip_prefix('@') else {
            let ret = export(&mut m, h, &s);
            recs.push(record(&m, ret, s.reads));
            continue;
        };
        let I(at) = s.args[0] else { panic!("{} takes an i32 first", s.name) };
        if write == "back" {
            for _ in 0..at {
                let (at, b) = kept.pop().expect("a write to take back");
                swap(&mut m, at, &b);
            }
            continue;
        }
        if write == "map" {
            let b = match s.args[1] {
                H("older_pairs", _) => ymap,
                H("older_triples", _) => map,
                H("wide_pairs", _) => &w.pairs,
                _ => &w.triples,
            };
            swap(&mut m, at as u32, b);
            continue;
        }
        let word = |a: &Arg| match *a {
            I(x) => x.to_le_bytes().to_vec(),
            F(x) => x.to_le_bytes().to_vec(),
            H(..) => panic!("a write takes no hash"),
        };
        let b: Vec<u8> = s.args[1..].iter().flat_map(word).collect();
        kept.push((at as u32, swap(&mut m, at as u32, &b)));
    }
    JRun { name: name.to_string(), recs }
}

/// Every script, two at a time, in the order of [`NAMES`].
pub fn run_all(tables: Tables, h: &Hashes, w: &Wide) -> Vec<JRun> {
    let own = [&w.own[0][..], &w.own[1][..]];
    in_twos(&NAMES, |n| run(n, script(n, tables.3, tables.4, w), tables, own, h, w))
}

/// J1: `pins5z.json`'s own lists of [`BACK`] on this module with the older maps, two at a time.
pub fn run_back(tables: Tables, h: &Hashes, w: &Wide) -> Vec<JRun> {
    let older = [tables.3, tables.4];
    in_twos(&BACK, |n| run(n, water5z::script(n, tables.3, tables.4), tables, older, h, w))
}

fn in_twos(names: &[&'static str], go: impl Fn(&'static str) -> JRun + Sync) -> Vec<JRun> {
    let mut out = Vec::new();
    for two in names.chunks(2) {
        std::thread::scope(|s| {
            let go = &go;
            let runs: Vec<_> = two.iter().map(|&n| s.spawn(move || go(n))).collect();
            out.extend(runs.into_iter().map(|r| r.join().expect("a script runs")));
        });
    }
    out
}

// ------------------------------------------------------------------------------------------- the pins' text

/// `pins5j.json`'s text (`kernel/PINS5J_SHAPE.md`). `m` and `wide` are the Mirrors after their three fits.
pub fn pins_json(h: &Hashes, m: &Mirror, wide: &Mirror, tables: Tables, w: &Wide, runs: &[JRun]) -> String {
    let named: Vec<String> = h.0.iter().map(|(n, x)| format!("\"{n}\":\"0x{x:016x}\"")).collect();
    let quoted: Vec<String> = fields().iter().map(|x| format!("\"{x}\"")).collect();
    let asked: Vec<String> = BACK.iter().map(|x| format!("\"{x}\"")).collect();
    let lines = |name: &str, v: Vec<String>| format!("\"{name}\":[\n{}]", v.join(",\n"));
    let steps = |n: &str| script(n, tables.3, tables.4, w).iter().map(water5z::step_json).collect();
    let calls: Vec<String> = NAMES.iter().map(|n| lines(n, steps(n))).collect();
    let rec = |c: &Vec<Cell>| format!("[{}]", c.iter().map(water5z::cell_json).collect::<Vec<_>>().join(","));
    let scripts: Vec<String> = runs.iter().map(|r| lines(&r.name, r.recs.iter().map(rec).collect())).collect();
    let five = |m: &Mirror| hexed(&m.laws.bank[REC5..LBANK6_BYTES]);
    format!(
        "{{\n\"tier\":\"S5j\",\n\"brief\":\"engine/kernel/briefs/JOINED.md\",\n\"hashes\":{{{}}},\n\
         \"back\":{{\"pins\":\"pins5z.json\",\"scripts\":[{}],\"cells\":{}}},\n\
         \"wide_pairs\":\"{}\",\n\"wide_triples\":\"{}\",\n\"record5\":\"{}\",\n\"wide5\":\"{}\",\n\
         \"fields\":[{}],\n\"calls\":{{\n{}\n}},\n\"scripts\":{{\n{}\n}}\n}}\n",
        named.join(","),
        asked.join(","),
        water5o::Z_CELLS,
        hexed(&w.pairs),
        hexed(&w.triples),
        five(m),
        five(wide),
        quoted.join(","),
        calls.join(",\n"),
        scripts.join(",\n")
    )
}
