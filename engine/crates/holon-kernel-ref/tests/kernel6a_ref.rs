//! W0 of S6a (`engine/kernel/briefs/TOW.md`, brief 46, T1 and T4): the referee's own checks of the tow, read before
//! any other S6a test.
//!
//! (a) `pins6a.json` is what this referee computes; (b) the five ledgers are 0 after every beat of every script; (c)
//! the tow moves `PX` and `PY` alone, and none of their sums over the layers of a column of faces; (d) the masses
//! that rise and sink are gross, every level face holds what the brief's shares give in this file's own integers, and
//! one that only gives keeps its speed; (e) with the tow off S5h's scripts are S5h's pins by bits; (f) a film that
//! drains keeps its speed with the tow, and without it does not. Each of the six finds a fault of the tow.
//!
//! ```text
//! cargo test --release -p holon-kernel-ref --test kernel6a_ref -- --nocapture --test-threads=1
//! ```

use holon_kernel_ref::water5::beat5::Cells;
use holon_kernel_ref::water5::flow::{Flow, EMPTY, FULL, LID_M, SHARED};
use holon_kernel_ref::water5f::{booted, sheet_bytes, ATM, G0};
use holon_kernel_ref::water5h::{self, Run};
use holon_kernel_ref::water6a::*;
use std::sync::OnceLock;

const KERNEL: &str = concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel");
/// The units of `M` in a kg/m³ and of `E` in a J/m³.
const S40: f64 = 1_099_511_627_776.0;
const S18: f64 = 262_144.0;

/// The faults planted in the tow (`Cells::plant`).
const FAULTS: [(u32, &str); 5] = [
    (6, "the face that an amount leaves keeps it"),
    (7, "the share by the mass of one composite"),
    (8, "the quotients formed after the exchanges"),
    (9, "the last tick's masses for the beat's"),
    (10, "the net of a pair for its gross"),
];

fn sheet() -> &'static [u8] {
    static S: OnceLock<Vec<u8>> = OnceLock::new();
    S.get_or_init(|| sheet_bytes(&format!("{KERNEL}/sheet5.bin")))
}

fn file(name: &str) -> String {
    std::fs::read_to_string(format!("{KERNEL}/{name}")).unwrap_or_else(|e| panic!("{name}: {e}"))
}

/// A script's run with the tow on or off, and a fault in it.
fn run(name: &str, tow: bool, plant: u32) -> Run<'static> {
    let mut r = Run::new(name, sheet());
    (r.cells.tow, r.cells.plant) = (tow, plant);
    go(&mut r);
    r
}

/// Whether two runs of a script hold the same state at every record.
fn alike(a: &Run, b: &Run) -> bool {
    let states = |r: &Run| r.recs.iter().map(|r| (r.state, r.digest, r.chain)).collect::<Vec<_>>();
    states(a) == states(b)
}

#[test]
fn a_the_pins() {
    let runs: Vec<Run> = names().iter().map(|n| script(n, sheet())).collect();
    let text = pins_json(sheet(), &runs);
    assert!(text == file("pins6a.json"), "pins6a.json is not what this referee computes");
    println!("W0 (a): pins6a.json, {} bytes, is this referee's", text.len());
    // teeth: each fault parts from the pins of the pushed scripts of 3 ticks a beat
    for name in ["boilp.3", "triplep.3"] {
        let pinned = runs.iter().find(|r| r.name == name).expect("the script is pinned");
        assert!(alike(&run(name, true, 0), pinned));
        assert!(!alike(&run(name, false, 0), pinned), "{name}: no tow is not found");
        for (plant, what) in FAULTS {
            assert!(!alike(&run(name, true, plant), pinned), "{name}: {what} is not found");
        }
        println!("W0 (a): planted in {name}, no tow and {} faults of it: each parts from the pins", FAULTS.len());
    }
}

/// A script's calls; those after which a ledger is open; its beats with a tow, whose slip moves water between layers
/// that move along themselves; and the kept doubles that are NaN.
fn ledgers(name: &str, plant: u32) -> [u64; 4] {
    let (mut calls, mut open, mut towed, mut nans, mut beat) = (0, 0, 0, 0, 0);
    let mut watch = |c: &Cells| {
        let slips = c.gross.up.iter().chain(&c.gross.down).any(|&x| x != 0);
        let moves = c.flow.px.iter().chain(&c.flow.py).any(|&p| p != 0);
        calls += 1;
        open += (c.books() != [0; 5]) as u64;
        towed += (c.head.beats != beat && slips && moves) as u64;
        nans += c.nans().len() as u64;
        beat = c.head.beats;
    };
    let mut r = Run::new(name, sheet());
    (r.cells.tow, r.cells.plant, r.per_call) = (true, plant, 1);
    r.watch = Some(&mut watch);
    go(&mut r);
    drop(r);
    [calls, open, towed, nans]
}

#[test]
fn b_the_ledgers() {
    let (mut calls, mut towed) = (0, 0);
    for name in names() {
        let [n, open, t, nans] = ledgers(&name, 0);
        assert_eq!((open, nans), (0, 0), "{name}: a ledger is open, or a kept double is a NaN");
        (calls, towed) = (calls + n, towed + t);
    }
    let scripts = names().len();
    println!("W0 (b): five ledgers at 0 after each of {calls} calls of {scripts} scripts, {towed} beats with a tow");
    assert!(towed > 1000, "the scripts hold {towed} beats with a tow");
    let [_, open, ..] = ledgers("triplep.3", 6);
    println!("W0 (b): planted, {}: a ledger is open after {open} calls", FAULTS[0].1);
    assert!(open > 0, "{} is not found", FAULTS[0].1);
}

/// The scripts that (c) and (d) go through, with steam, ice and motion, at 1 tick a beat, at 3 and at the pick.
const TWICE: [&str; 7] = ["triple5.3", "triple5.0", "triplep.3", "triplep.0", "odd.1", "odd.3", "walls5.3"];

/// A script gone through with each beat made twice from one state, without the tow and with it. `see` reads the two
/// after the beat.
fn twice(name: &str, plant: u32, mut see: impl FnMut(&Cells, &Cells)) {
    let mut whole = Run::new(name, sheet());
    (whole.cells.tow, whole.per_call) = (true, 1);
    go(&mut whole);
    let (mut without, mut with) = (Run::new(name, sheet()), Run::new(name, sheet()));
    (with.cells.tow, with.cells.plant) = (true, plant);
    for row in &whole.rows {
        for r in [&mut without, &mut with] {
            match row.name {
                "@boot" => r.boot(),
                "@rec" => {}
                call => {
                    r.call(call, &row.args);
                }
            }
        }
        if row.name != "f_beats" {
            continue;
        }
        let (a, b) = (&mut without.cells, &mut with.cells);
        see(a, b);
        // the one's level momenta laid in the other: every other kept word and account is the same by bits
        a.flow.px.clone_from(&b.flow.px);
        a.flow.py.clone_from(&b.flow.py);
        let (x, y) = ((a.state_hash(), a.f_digest()), (b.state_hash(), b.f_digest()));
        assert_eq!(x, y, "{name}, beat {}: the tow moves more than PX and PY", b.head.beats);
    }
}

/// The sums of `PX` and of `PY` over the layers of each column of faces.
fn columns(b: &Cells) -> [Vec<i128>; 2] {
    let f = &b.flow;
    let column = |p: &[i64], q: usize, layer: usize| p[q..].iter().step_by(layer).map(|&x| x as i128).sum();
    let sums = |p: &[i64], layer: usize| (0..layer).map(|q| column(p, q, layer)).collect();
    [sums(&f.px, (f.nx + 1) * f.ny), sums(&f.py, f.nx * (f.ny + 1))]
}

#[test]
fn c_the_layers() {
    // the faces whose momentum the tow moves, and the sums over the layers that it moves
    let apart = |name: &str, plant: u32| {
        let (mut faces, mut sums) = (0, 0);
        twice(name, plant, |without, with| {
            let (a, b) = (&without.flow, &with.flow);
            faces += a.px.iter().zip(&b.px).chain(a.py.iter().zip(&b.py)).filter(|(x, y)| x != y).count();
            let ([ax, ay], [bx, by]) = (columns(without), columns(with));
            sums += ax.iter().zip(&bx).chain(ay.iter().zip(&by)).filter(|(x, y)| x != y).count();
        });
        (faces, sums)
    };
    for name in TWICE {
        let (faces, sums) = apart(name, 0);
        println!("W0 (c): {name}: the tow moves {faces} momenta of faces, {sums} sums over the layers, nothing else");
        assert!(faces > 0, "{name}: the tow moves nothing");
        assert_eq!(sums, 0, "{name}: the tow moves a sum over the layers");
        let (_, sums) = apart(name, 6);
        assert!(sums > 0, "{name}: {} is not found", FAULTS[0].1);
    }
}

/// What (d) reads over a script.
#[derive(Default)]
struct Read {
    /// The faces that give or take an amount, and those that only give.
    faces: u64,
    givers: u64,
    /// The most by which a composite's mass is off what goes and comes, in units.
    mass: i64,
    /// The most by which two composites one over the other trade unlike volumes, in roundings of their masses.
    trade: f64,
    /// The most by which a face's momentum is off its shares, in units an amount.
    share: f64,
    /// The most by which a face that only gives is off the speed it had, in units of momentum an amount.
    kept: f64,
    /// Among the faces that only give, the greatest speed and the most that one moves by, m/s.
    fastest: f64,
    drift: f64,
    /// The composites that hold over a hundredth of ice or of steam by volume, over all the beats.
    ice: u64,
    steam: u64,
    /// The steam that meets the lid, in units of `M`. The lid gives it back, so no composite's mass moves by it.
    lid: i128,
    /// The ticks of the walk up to here.
    ticks: i64,
}

impl Read {
    /// An amount is rounded once, by half a unit at the most. The bar is six tenths of a unit an amount, which holds
    /// the rounding of the double before it.
    fn holds(&self) -> bool {
        self.mass == 0 && self.trade <= 0.6 && self.share <= 0.6 && self.kept <= 0.6
    }

    fn text(&self) -> String {
        let Read { mass, trade, share, kept, .. } = self;
        format!("masses off by {mass}, and an amount by {trade:.3} (trades), {share:.3} (shares), {kept:.3} (speeds)")
    }
}

/// The shares of the brief's T1 in integers of this file's own. The masses before the slip are the read's own, and
/// the momenta before it are those of the beat without the tow.
fn shares(r: &mut Read, without: &Cells, with: &Cells) {
    let (f, g) = (&with.flow, &with.gross);
    let (nx, ny, nc, sz) = (f.nx, f.ny, f.nc, f.sz);
    // the read keeps the volume of a kilogram and that volume times the density
    let density = |c: usize| if f.st[c] == EMPTY { 0.0 } else { f.vw[c] / f.vs[c] };
    let was: Vec<i64> = (0..nc).map(|c| (density(c) * S40).round() as i64).collect();
    // what enters a composite from the one under it, and from the one over it
    let from = |c: usize| [if c >= sz { g.up[c - sz] } else { 0 }, if c + sz < nc { g.down[c + sz] } else { 0 }];
    for c in 0..nc {
        let [below, above] = from(c);
        r.mass = r.mass.max((was[c] - g.up[c] - g.down[c] + below + above - f.m[c]).abs());
        r.ice += (f.st[c] != EMPTY && f.fi[c] > 0.01) as u64;
        r.steam += (f.st[c] != EMPTY && f.fv[c] > 0.01) as u64;
    }
    // denser water and the light phase under it trade equal volumes, and steam that rises by its own pressure adds to
    // the light one's
    let m = (with.head.sticks - r.ticks) as f64;
    for b in 0..nc - sz {
        let (light, heavy) = (f.vl[b], f.vh[b + sz]);
        if g.up[b] != 0 || g.down[b + sz] != 0 {
            let off = g.up[b] as f64 * light - g.down[b + sz] as f64 * heavy;
            let off = if f.lph[b] == 0 { (-off).max(0.0) } else { off.abs() };
            r.trade = r.trade.max(off / (m * (light + heavy)));
        }
    }
    (r.lid, r.ticks) = (f.acc[LID_M], with.head.sticks);
    // along x and along y: the step to the composite before a face, the faces of a row and of a layer, the momenta
    let x = (1, nx + 1, (nx + 1) * ny, &without.flow.px, &f.px);
    let y = (nx, nx, nx * (ny + 1), &without.flow.py, &f.py);
    for (ax, (step, row, layer, before, after)) in [x, y].into_iter().enumerate() {
        for a in 0..nc {
            let (i, j, k) = (a % nx, a / nx % ny, a / sz);
            if [i, j][ax] == 0 {
                continue;
            }
            let at = k * layer + j * row + i;
            let sides = [a - step, a];
            // the mass beside the face, or beside the one `down` lower and `up` higher
            let beside = |v: &[i64], down: usize, up: usize| -> i128 {
                sides.iter().map(|&c| v[c + up - down] as i128).sum()
            };
            // an amount in 1,024ths of a unit: a face's momentum times the mass that goes, over the mass beside it
            let amount = |at: usize, goes: i64, mass: i128| {
                if mass > 0 { before[at] as i128 * goes as i128 * 1024 / mass } else { 0 }
            };
            let (mut want, mut gives, mut takes) = (before[at] as i128 * 1024, 0, 0);
            for c in sides {
                for goes in [g.up[c], g.down[c]].into_iter().filter(|&m| m != 0) {
                    want -= amount(at, goes, beside(&was, 0, 0));
                    gives += 1;
                }
                let [below, above] = from(c);
                if below != 0 {
                    want += amount(at - layer, below, beside(&was, sz, 0));
                    takes += 1;
                }
                if above != 0 {
                    want += amount(at + layer, above, beside(&was, 0, sz));
                    takes += 1;
                }
            }
            if gives + takes == 0 {
                continue;
            }
            r.faces += 1;
            let off = (after[at] as i128 * 1024 - want).abs() as f64 / 1024.0;
            r.share = r.share.max(off / (gives + takes) as f64);
            if takes == 0 && before[at] != 0 {
                // the momentum that stays over the mass that stays is the momentum that was over the mass that was
                let (had, stays) = (beside(&was, 0, 0), beside(&f.m, 0, 0));
                let off = after[at] as i128 * had - before[at] as i128 * stays;
                let speed = |p: i64, mass: i128| p as f64 / (0.5 * mass as f64) * 1024.0;
                let (u, v) = (speed(before[at], had), speed(after[at], stays));
                r.givers += 1;
                r.kept = r.kept.max(off.abs() as f64 / had as f64 / gives as f64);
                r.fastest = r.fastest.max(u.abs());
                r.drift = r.drift.max((u - v).abs());
            }
        }
    }
}

#[test]
fn d_the_shares() {
    // to the script's end, or to the first beat that is off
    let read = |name: &str, plant: u32| {
        let mut r = Read::default();
        twice(name, plant, |without, with| {
            if r.holds() {
                shares(&mut r, without, with);
            }
        });
        r
    };
    let (mut givers, mut ice, mut steam, mut lid) = (0, 0, 0, 0);
    for name in TWICE {
        let r = read(name, 0);
        println!("W0 (d): {name}, {} faces: {}", r.faces, r.text());
        if r.givers > 0 {
            let (n, u, off) = (r.givers, r.fastest, r.drift);
            println!("W0 (d):   {n} faces only give, at up to {u:.2} m/s, and keep their speeds to {off:.1e} m/s");
        }
        assert!(r.holds(), "{name}: {}", r.text());
        (givers, ice, steam, lid) = (givers + r.givers, ice + r.ice, steam + r.steam, lid + r.lid);
    }
    assert!(givers > 100, "{givers} faces only give");
    assert!(ice > 0 && steam > 0 && lid > 0, "ice in {ice} composites, steam in {steam}, {lid} units at the lid");
    for (plant, what) in FAULTS {
        let r = read("triplep.3", plant);
        println!("W0 (d): planted, {what}: {}", r.text());
        assert!(!r.holds(), "{what} is not found");
    }
}

#[test]
fn e_the_tow_off() {
    let all = |tow: bool| water5h::names().iter().map(|n| run(n, tow, 0)).collect::<Vec<Run>>();
    let (off, on) = (all(false), all(true));
    let pins = file("pins5h.json");
    assert!(water5h::pins_json(sheet(), &off) == pins, "with the tow off the scripts are not S5h's pins");
    println!("W0 (e): the tow off: {} scripts are pins5h.json, {} bytes", off.len(), pins.len());
    let apart = on.iter().zip(&off).filter(|(a, b)| !alike(a, b)).map(|(a, _)| a.name.as_str());
    let apart: Vec<&str> = apart.collect();
    println!("W0 (e): the tow on: {} of them part from it: {}", apart.len(), apart.join(", "));
    assert!(!apart.is_empty(), "the tow is on and S5h's pins do not find it");
}

/// The speed of (f)'s two layers along x, m/s.
const SPEED: f64 = 0.1;

/// A film of water over a full layer that is three tenths steam by volume, in a box of 3 by 1 by 3 composites of
/// 1 cm. Both layers move along x at [`SPEED`]. The film fills a ten thousandth of its composites. It stands at 290 K
/// and the layer under it at 300 K, so that the steam that rises into it condenses.
fn film(tow: bool) -> Cells {
    let edge = 0.01;
    let mut b = Cells::new(Flow::new(booted(sheet())));
    b.tow = tow;
    // the medium's pressure stands 5 Pa under the lower layer's own, so that this layer stays full
    assert_eq!(b.f_begin(3, 1, 3, edge, edge, edge, 3530.0, G0), 0);
    assert_eq!(b.f_pool(290.0, 1.0001 * edge), 0);
    let f = &mut b.flow;
    assert!(f.ph.p_tp(300.0, ATM) >= 0);
    let (v, u) = (f.ph.out[2], f.ph.tph - ATM * f.ph.out[2]);
    for c in 0..3 {
        f.m[c] = (0.7 / v * S40).round() as i64;
        f.e[c] = (0.7 / v * (u + f.gz[0]) * S18).round() as i64;
    }
    let s = f.sums();
    (f.base[0], f.base[1]) = (s[0], s[1] + f.qv as i128 * s[5]);
    // one beat at rest in the box as laid reads the layers as they now stand; then they move
    b.head.ask = 0;
    assert_eq!(b.f_beats(1, 1, f64::INFINITY), 1);
    let f = &mut b.flow;
    assert_eq!([f.st[1], f.st[4], f.st[7]], [FULL, SHARED, EMPTY]);
    for (at, a) in [(1, 1), (2, 2), (5, 4), (6, 5)] {
        f.px[at] = (SPEED * 0.5 * (f.m[a - 1] + f.m[a]) as f64 / 1024.0).round() as i64;
        f.base[2] += f.px[at] as i128;
    }
    b
}

/// The film's mass in the middle, kg/m³, and the speeds of its two inner faces, m/s.
fn film_now(b: &Cells) -> (f64, [f64; 2]) {
    let f = &b.flow;
    let speed = |a: usize| f.px[a + 1] as f64 / (0.5 * (f.m[a - 1] + f.m[a]) as f64) * 1024.0;
    (f.m[4] as f64 / S40, [speed(4), speed(5)])
}

#[test]
fn f_the_film() {
    // the bars: the film loses nine tenths of its mass; with the tow both faces stay within a hundredth of their
    // speed at every beat; without it they end at nine tenths or more of the speed that a kept momentum gives
    for (m, beats) in [(1, 20), (3, 5)] {
        // how many times thinner the film ends, its two speeds then, and the most they were off on the way
        let ends = [true, false].map(|tow| {
            let mut b = film(tow);
            let ((first, _), mut off) = (film_now(&b), 0.0f64);
            for _ in 0..beats {
                assert_eq!(b.f_beats(1, m, f64::INFINITY), 1);
                assert_eq!(b.books(), [0; 5], "a ledger is open");
                assert_eq!([b.f_count(1), b.f_count(4)], [0; 2], "a read is off the sheet, or an amount is refused");
                off = film_now(&b).1.iter().fold(off, |x, u| x.max((u - SPEED).abs()));
            }
            let (last, u) = film_now(&b);
            let word = if tow { "on" } else { "off" };
            println!("W0 (f): the tow {word}, {beats} beats of {m}: the film, {first:.2e} kg/m³, ends at {last:.2e}");
            println!("W0 (f):   its faces end at {:.4} and {:.4} m/s, at most {off:.1e} m/s off {SPEED}", u[0], u[1]);
            assert!(last < 0.1 * first, "the film does not drain");
            (first / last, u, off)
        });
        let [(_, _, off), (thinner, u, _)] = ends;
        assert!(off <= 0.01 * SPEED, "with the tow the film's speed moves by {off} m/s");
        assert!(u.iter().all(|&u| u >= 0.9 * thinner * SPEED), "without the tow the film's faces end at {u:?} m/s");
    }
}
