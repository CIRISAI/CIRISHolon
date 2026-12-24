//! P0 of S5p (`engine/kernel/briefs/PHASES.md`, brief 3): the referee's own checks of the phases' reader, read
//! before any other S5p test.
//!
//! (a) `pins5p.json` is what this reader computes (the pin files from `pins5.json` to `pins5t.json`, written again
//! by the referee that holds the reader, are `kernel5w_ref`'s W0 (a) and W0 and `kernel5t_ref`'s C0 (a)); (b) the two inverses agree: for every answered
//! read of `each`, the state read by volume and energy and the state read again by its own pressure and enthalpy
//! have temperatures within `4.0e-9` of the element's range of temperature and volumes within `4.0e-9` of its
//! range of volume; (c) the forward map: at the nine places of every four-node element of shape 0 the read gives
//! back the place within 1.0e-9; (d) no `OUT` is a NaN in any script. Beside them: the scripts make B12's numbers
//! of calls, `refuse` is the brief's list and no refused call moves another word, the demo's readings that need
//! no second formulation are held to P5's bars on the referee, and the referee's three planted faults are caught.
//!
//! ```text
//! cargo test --release -p holon-kernel-ref --test kernel5p_ref -- --nocapture --test-threads=1
//! ```

use holon_kernel_ref::water5::phase::*;
use holon_kernel_ref::water5p::*;

fn release() -> bool {
    !cfg!(debug_assertions)
}

fn kernel_file(name: &str) -> String {
    format!("{}/../../kernel/{name}", env!("CARGO_MANIFEST_DIR"))
}

fn sheet() -> Sheet {
    read_sheet(&kernel_file("sheet5.bin"))
}

// ---------------------------------------------------------------------------------------------- (a)

/// The examples run through cargo; the files named are byte-unchanged afterwards.
fn written_again(names: &[&str], examples: &[(&str, &[&str])]) -> usize {
    let read = || names.iter().map(|n| std::fs::read(kernel_file(n)).unwrap_or_else(|e| panic!("{n}: {e}"))).collect::<Vec<_>>();
    let before = read();
    let cargo = std::env::var("CARGO").unwrap_or_else(|_| "cargo".to_string());
    let engine = format!("{}/../..", env!("CARGO_MANIFEST_DIR"));
    for (example, args) in examples {
        let out = std::process::Command::new(&cargo)
            .current_dir(&engine)
            .args(["run", "-q", "--release", "-p", "holon-kernel-ref", "--example", example])
            .args(*args)
            .output()
            .expect("cargo runs");
        assert!(out.status.success(), "{example} {args:?} fails: {}", String::from_utf8_lossy(&out.stderr));
    }
    let after = read();
    for k in 0..names.len() {
        assert!(before[k] == after[k], "{} moved when this referee wrote it again", names[k]);
    }
    after.iter().map(|b| b.len()).sum()
}

#[test]
fn p0a_pins5p_is_what_this_reader_computes() {
    if !release() {
        println!("the pins are the release build's: not written under debug");
        return;
    }
    let bytes = written_again(&["pins5p.json"], &[("pin5p", &[])]);
    println!("P0 (a): pins5p.json, written again, is byte-unchanged ({bytes} bytes)");
}

// ---------------------------------------------------------------------------------------------- (b)

/// An element's own ranges of temperature and of volume, over its nodes.
fn ranges(sheet: &Sheet, e: usize) -> (f64, f64) {
    let k = if sheet.four(e) { 4 } else { 3 };
    let n0 = &sheet.nodes[sheet.els[e].n[0] as usize];
    let (mut t0, mut t1, mut v0, mut v1) = (n0.t, n0.t, n0.v, n0.v);
    for j in 1..k {
        let n = &sheet.nodes[sheet.els[e].n[j] as usize];
        t0 = t0.min(n.t);
        t1 = t1.max(n.t);
        v0 = v0.min(n.v);
        v1 = v1.max(n.v);
    }
    (t1 - t0, v1 - v0)
}

#[derive(Default, Debug)]
struct Inverses {
    /// Reads by volume and energy with a hint, answered, and read again by pressure and enthalpy.
    pairs: u64,
    /// Reads by pressure and enthalpy off the sheet, and those another element answered.
    off: u64,
    other: u64,
    /// Pairs outside a bar.
    bad: u64,
    worst_t: f64,
    worst_v: f64,
}

/// `each` on the elements of `range`, on a reader with `plant`.
fn inverses(sheet: &Sheet, plant: u32, range: std::ops::Range<usize>) -> Inverses {
    let mut inv = Inverses::default();
    let mut prev: Option<(i32, f64, f64)> = None;
    {
        let mut watch = |call: &Call, ret: Ret, m: &Phases| match (call, ret) {
            (Call::Vu(_, _, hint), Ret::I(q)) => {
                prev = if *hint >= 0 && q >= 0 { Some((q, m.out[0], m.out[2])) } else { None };
            }
            (Call::Ph(..), Ret::I(q)) => {
                let (e, t, v) = prev.take().expect("each reads by pressure and enthalpy after an answered read by volume and energy");
                if q < 0 {
                    inv.off += 1;
                    return;
                }
                if q != e {
                    inv.other += 1;
                }
                let (dt, dv) = ranges(sheet, e as usize);
                let (et, ev) = ((m.out[0] - t).abs(), (m.out[2] - v).abs());
                inv.pairs += 1;
                if !(et <= 4.0e-9 * dt) || !(ev <= 4.0e-9 * dv) {
                    inv.bad += 1;
                }
                inv.worst_t = inv.worst_t.max(et / dt);
                inv.worst_v = inv.worst_v.max(ev / dv);
            }
            _ => {}
        };
        let mut r = Run::booted("each", sheet);
        r.m.plant = plant;
        r.watch = Some(&mut watch);
        each_elements(&mut r, sheet, range);
    }
    inv
}

#[test]
fn p0b_the_two_inverses_agree() {
    let sheet = sheet();
    let range = if release() { 0..sheet.ne() } else { 0..2048 };
    let inv = inverses(&sheet, 0, range.clone());
    println!(
        "P0 (b): elements {range:?} of each: {} states read by volume and energy and again by their own pressure and enthalpy: the temperature within {:.3e} of the element's range of temperature, the volume within {:.3e} of its range of volume (bar 4.0e-9); off the sheet {}, answered by another element {}",
        inv.pairs, inv.worst_t, inv.worst_v, inv.off, inv.other
    );
    assert_eq!(inv.bad, 0, "the two inverses part");
    assert_eq!((inv.off, inv.other), (0, 0), "a state is not read again by its own pressure and enthalpy in its element");
    assert!(inv.pairs > 0);
}

// ---------------------------------------------------------------------------------------------- (c)

#[derive(Default, Debug)]
struct Forward {
    places: u64,
    bad: u64,
    worst: f64,
}

/// The nine places of every four-node element of shape 0, each read with its element as the hint.
fn forward(sheet: &Sheet, plant: u32) -> Forward {
    let mut m = Phases::new();
    assert_eq!(m.p_boot(&sheet.bytes), sheet.ne() as i32);
    m.plant = plant;
    let mut f = Forward::default();
    for e in 0..sheet.ne() {
        if sheet.shape(e) != 0 {
            continue;
        }
        for s in PL {
            for t in PL {
                let (v, u, _) = sheet.place4(e, s, t);
                let q = m.p_vu(v, u, e as i32);
                let (ds, dt) = ((m.out[3] - s).abs(), (m.out[4] - t).abs());
                f.places += 1;
                if q != e as i32 || !(ds <= 1.0e-9) || !(dt <= 1.0e-9) {
                    f.bad += 1;
                } else {
                    f.worst = f.worst.max(ds).max(dt);
                }
            }
        }
    }
    f
}

#[test]
fn p0c_the_forward_map_gives_the_place_back() {
    let sheet = sheet();
    let f = forward(&sheet, 0);
    println!("P0 (c): {} places of the four-node elements of shape 0: the place given back within {:.3e} (bar 1.0e-9)", f.places, f.worst);
    assert_eq!(f.bad, 0, "a place is not given back");
    assert!(f.places > 0);
}

// ---------------------------------------------------------------------------------------------- (d), and the scripts' own numbers

/// A script's record, the calls after which an `OUT` is a NaN, and the refused calls that moved another word.
fn played(sheet: &Sheet, name: &str, plant: u32) -> (Record, u64, u64) {
    let (mut nans, mut moved) = (0u64, 0u64);
    // a script but `refuse` begins on a booted reader: the words before its first call are that reader's
    let mut first = Phases::new();
    if name != "refuse" {
        first.p_boot(&sheet.bytes);
    }
    let mut before: (i32, Vec<u64>) = (0, first.words());
    let rec = {
        let mut watch = |_: &Call, _: Ret, m: &Phases| {
            if m.out.iter().any(|x| x.is_nan()) {
                nans += 1;
            }
            let now = (m.refusals, m.words());
            if now.0 != before.0 && now.1 != before.1 {
                moved += 1;
            }
            before = now;
        };
        script_with(name, sheet, plant, Some(&mut watch))
    };
    (rec, nans, moved)
}

/// B12's numbers of calls.
const CALLS: [(&str, u64); 11] = [
    ("heat", 8_194),
    ("press", 151),
    ("scenes", 32),
    ("lines", 128),
    ("each", 621_840),
    ("search", 39_993),
    ("corners", 31_227),
    ("edge", 128),
    ("chain", 400_000),
    ("triple", 72),
    ("refuse", 35),
];

/// The scripts whose reads search the whole sheet many times over: left to the release build.
fn searched(name: &str) -> bool {
    matches!(name, "press" | "each" | "search" | "corners" | "scenes")
}

#[test]
fn p0d_no_out_is_a_nan_in_any_script() {
    let sheet = sheet();
    for (name, calls) in CALLS {
        if !release() && searched(name) {
            println!("P0 (d): {name} is the release build's: not run under debug");
            continue;
        }
        let (rec, nans, moved) = played(&sheet, name, 0);
        println!("P0 (d): {name}: {} calls, counts {:?}, refusals {}; calls that left a NaN in OUT {nans}; refused calls that moved another word {moved}", rec.calls, rec.counts, rec.refusals);
        assert_eq!(rec.calls, calls, "{name} makes B12's number of calls");
        assert_eq!(nans, 0, "{name}: an OUT is a NaN");
        assert_eq!(moved, 0, "{name}: a refused call moved another word");
        assert_eq!(rec.refusals, if name == "refuse" { 28 } else { 0 }, "{name}: refusals");
        if in_full(name) {
            assert_eq!(rec.full.len() as u64, calls);
        } else {
            assert_eq!(rec.marks.len() as u64, calls / 4096 + 1);
        }
    }
}

#[test]
fn the_scripts_counts_are_the_searches_they_ask_for() {
    if !release() {
        println!("each, search and corners are the release build's: not run under debug");
        return;
    }
    let sheet = sheet();
    // each: every hinted read is the hint's; every read with none is one search
    let each = script("each", &sheet, None);
    let four = (0..sheet.ne()).filter(|e| sheet.four(*e)).count() as i64;
    let three = sheet.ne() as i64 - four;
    assert_eq!(each.counts, [18 * four + 3 * three, 0, four + three, 0, 0], "each");
    // chain: no search and no read off the sheet
    let chain = script("chain", &sheet, None);
    assert!(chain.counts[1] > 300_000 && chain.counts[2] == 0 && chain.counts[4] == 0, "chain: {:?}", chain.counts);
    assert_eq!(chain.counts[0] + chain.counts[1], 400_000);
    // edge: some read is answered at the second width
    let edge = script("edge", &sheet, None);
    assert!(edge.counts[3] > 0, "edge: {:?}", edge.counts);
    println!("each {:?}; chain {:?}; edge {:?}", each.counts, chain.counts, edge.counts);
}

// ---------------------------------------------------------------------------------------------- refuse

#[test]
fn refuse_is_the_briefs_list() {
    let sheet = sheet();
    let (rec, _, moved) = played(&sheet, "refuse", 0);
    assert_eq!(moved, 0);
    // (return, why) after each call, as B12 writes them; None where the return is an element
    let i = |v: i32| Some(Ret::I(v));
    let want: Vec<(Option<Ret>, i32)> = vec![
        (i(-2), 1),
        (i(-2), 1),
        (i(-2), 1),
        (i(-2), 1),
        (Some(Ret::F(0.0)), 1),
        (Some(Ret::D(0)), 1),
        (i(-2), 3),
        (i(-2), 3),
        (i(-2), 3),
        (i(-2), 3),
        (i(-2), 4),
        (i(-2), 4),
        (i(-2), 4),
        (i(-2), 5),
        (i(-2), 5),
        (i(-2), 5),
        (i(-2), 5),
        (i(-2), 6),
        (i(-2), 7),
        (i(-2), 8),
        (i(SHEET_NE), 8),
        (i(-2), 9),
        (i(-2), 2),
        (i(-2), 2),
        (i(-2), 2),
        (i(-2), 2),
        (i(-2), 2),
        (i(-2), 2),
        (i(-2), 2),
        (None, 2),
        (None, 2),
        (None, 2),
        (i(-1), 2),
        (Some(Ret::F(0.0)), 2),
        (i(-1), 2),
    ];
    assert_eq!(rec.full.len(), want.len());
    let mut refusals = 0;
    for (k, (f, (ret, why))) in rec.full.iter().zip(&want).enumerate() {
        if let Some(r) = ret {
            assert_eq!(f.ret, *r, "refuse: call {k}'s return");
        }
        assert_eq!(f.why, *why, "refuse: call {k}'s why");
        let refused = matches!(f.ret, Ret::I(-2)) || (k == 4 || k == 5);
        refusals += refused as i32;
        assert_eq!(f.refusals, refusals, "refuse: the refusals after call {k}");
    }
    // after the boot refused with code 8 every word but the two is 0
    let after8 = &rec.full[19];
    assert!(after8.last == -1 && after8.tph == 0.0 && after8.out.iter().all(|x| x.to_bits() == 0) && after8.counts == [0; 5] && after8.kind == -1);
    // the three reads of one place are one element of the liquid
    let e = match rec.full[29].ret {
        Ret::I(e) if e >= 0 => e,
        r => panic!("refuse: p_vu(1.0e-3, 0.0, -1) is {r:?}"),
    };
    for k in 29..32 {
        assert_eq!(rec.full[k].ret, Ret::I(e));
        assert_eq!((rec.full[k].kind, rec.full[k].phase), (0, [1, -1, -1]), "the liquid");
    }
    assert_eq!(rec.refusals, 28);
    println!("refuse: 35 calls as B12 lists them; p_refusals reads 28; the liquid's element is {e}");
}

// ---------------------------------------------------------------------------------------------- the demo on the referee

fn int(r: Ret) -> i32 {
    match r {
        Ret::I(v) => v,
        _ => panic!("a call that returns an i32"),
    }
}

#[test]
fn the_demo_reads_as_p5_writes_it() {
    let sheet = sheet();
    // heat: calls 2i are the reads, 2i + 1 the sound speeds
    let heat = script("heat", &sheet, None);
    let reads: Vec<&Full> = heat.full.iter().step_by(2).collect();
    assert_eq!(reads.len(), 4097);
    assert!(reads.iter().all(|f| int(f.ret) >= 0), "heat: a read is off the sheet");
    let fall = reads.windows(2).map(|w| w[0].out[0] - w[1].out[0]).fold(0.0f64, f64::max);
    assert!(fall <= 1.0e-8, "heat: the temperature falls by {fall:e} K");
    let plateau = |a: i32, b: i32| {
        let t: Vec<f64> = reads.iter().filter(|f| f.kind == 1 && f.phase[0] == a && f.phase[1] == b).map(|f| f.out[0]).collect();
        let (lo, hi) = t.iter().fold((f64::INFINITY, f64::NEG_INFINITY), |(lo, hi), x| (lo.min(*x), hi.max(*x)));
        (t.len(), lo, hi)
    };
    let (n_melt, lo, hi) = plateau(2, 1);
    assert!(n_melt > 100 && hi - lo <= 1.0e-9 && (lo - 273.152519).abs() <= 0.1, "heat: melting reads {n_melt} from {lo} to {hi}");
    let (n_boil, blo, bhi) = plateau(0, 1);
    assert!(n_boil > 100 && bhi - blo <= 1.0e-9, "heat: boiling reads {n_boil} from {blo} to {bhi}");
    println!("heat: 4,097 reads answered; the largest fall of T {fall:.3e} K; {n_melt} reads in ice Ih with the liquid at {lo:.6} K (spread {:.2e}); {n_boil} in steam with the liquid at {blo:.6} K (spread {:.2e})", hi - lo, bhi - blo);

    // press (the release build's: 151 searches of the isobar)
    if release() {
        let press = script("press", &sheet, None);
        for (k, f) in press.full.iter().enumerate() {
            let want = if k <= 24 { 1 } else if k <= 53 { 4 } else { 5 };
            assert_eq!((f.kind, f.phase[0]), (0, want), "press: step {k}");
            if k > 0 {
                assert!(f.out[2] < press.full[k - 1].out[2], "press: the density does not rise at step {k}");
            }
        }
        println!("press: the liquid to k 24, ice VI from 25 to 53, ice VII from 54; the density rises at every step, from {:.3} to {:.3} kg/m3", 1.0 / press.full[0].out[2], 1.0 / press.full[150].out[2]);

        // scenes
        let scenes = script("scenes", &sheet, None);
        for (k, (t, _)) in SCENES.iter().enumerate() {
            let f = &scenes.full[2 * k];
            if k < 11 {
                assert!(int(f.ret) >= 0 && (f.out[0] - t).abs() <= 1.0e-6, "scenes: scene {k} reads {} K", f.out[0]);
            } else {
                assert_eq!(int(f.ret), -1, "scenes: scene {k}");
            }
        }
        let (boil, melt) = (&scenes.full[30], &scenes.full[31]);
        assert_eq!((boil.kind, boil.phase), (1, [0, 1, -1]), "scenes: the first lens is steam with the liquid");
        assert_eq!((melt.kind, melt.phase), (1, [2, 1, -1]), "scenes: the second lens is ice Ih with the liquid");
        let p = 101325.0;
        let dh = ((melt.out[12] + p * melt.out[9]) - (melt.out[11] + p * melt.out[8])).abs();
        assert!((dh - 333.43e3).abs() <= 0.005 * 333.43e3, "scenes: the heat of melting is {dh}");
        println!("scenes: eleven states within 1e-6 K of the temperature asked, four off the sheet; the heat of melting at one atmosphere {:.3} kJ/kg at {:.6} K, boiling at {:.6} K", dh / 1.0e3, melt.out[0], boil.out[0]);
    }

    // triple: the calls of a place are the read, the sound speed and the read by pressure and enthalpy
    let triple = script("triple", &sheet, None);
    let mut k = 0;
    let mut worst = 0.0f64;
    for e in (0..sheet.ne()).filter(|e| !sheet.four(*e)) {
        let a = &sheet.nodes[sheet.els[e].n[0] as usize];
        for w in W3 {
            let (f, c) = (&triple.full[k], &triple.full[k + 1]);
            assert_eq!(int(f.ret), e as i32, "triple: a place of element {e} reads another");
            assert!(f.out[0].to_bits() == a.t.to_bits() && f.out[1].to_bits() == a.p.to_bits(), "triple: element {e}'s T and p");
            for j in 0..3 {
                worst = worst.max((f.out[5 + j] - w[j]).abs());
            }
            assert_eq!(c.ret, Ret::F(0.0), "triple: p_c2 in element {e}");
            k += 3;
        }
    }
    assert_eq!(k, 72);
    assert!(worst <= 1.0e-12, "triple: a share is {worst:e} off its weight");
    println!("triple: eight triangles, each place read in its own element, the shares within {worst:.2e} of the weights, T and p the triangle's by bits, p_c2 0.0");

    // lines
    let lines = script("lines", &sheet, None);
    let found = |mode: usize| -> Vec<f64> { lines.full.iter().skip(mode).step_by(2).filter(|f| int(f.ret) >= 0).map(|f| f.out[0]).collect() };
    let (steam, melt) = (found(0), found(1));
    assert_eq!((steam.len(), melt.len()), (49, 44), "lines: the pressures at which a line is found");
    assert!(steam.windows(2).all(|w| w[1] > w[0]), "lines: steam's line does not rise at every step");
    assert!(melt.windows(2).take(35).all(|w| w[1] < w[0]) && melt.windows(2).skip(35).all(|w| w[1] > w[0]), "lines: the melting line");
    assert_eq!(melt.windows(2).skip(35).count(), 8);
    println!("lines: steam's line at 49 pressures, rising from {:.3} K to {:.3} K; the melting line at 44, falling for 35 steps to {:.3} K and rising for 8 to {:.3} K", steam[0], steam[48], melt[35], melt[43]);
}

// ---------------------------------------------------------------------------------------------- the referee's planted faults

#[test]
fn the_referees_planted_faults_are_caught() {
    let sheet = sheet();
    // 1: steam's pressure interpolated as the other phases' are: the two inverses part
    let inv = inverses(&sheet, 1, if release() { 0..sheet.ne() } else { 0..2048 });
    assert!(inv.bad + inv.off + inv.other > 0, "plant 1 is not caught");
    // 2: the discriminant of the four-corner inverse read as k1 k1 - 2 k0 k2: the place is not given back
    let f = forward(&sheet, 2);
    assert!(f.bad > 0, "plant 2 is not caught");
    // 3: the place of a three-corner element divided with no guard at its doubled corner: an OUT is a NaN
    let name = if release() { "corners" } else { "edge" };
    let (_, nans, _) = played(&sheet, name, 3);
    assert!(nans > 0 || !release(), "plant 3 is not caught");
    println!(
        "the referee's three planted faults are caught: steam's pressure interpolated as a solid's (the two inverses: {} of {} states outside the bar, {} off the sheet, {} in another element; the worst temperature {:.3e} of a range), the discriminant with a 2 ({} of {} places not given back), no guard at a doubled corner ({nans} calls of {name} leave a NaN)",
        inv.bad, inv.pairs, inv.off, inv.other, inv.worst_t, f.bad, f.places
    );
}
