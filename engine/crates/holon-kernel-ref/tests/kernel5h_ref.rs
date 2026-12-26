//! H0 of S5h (`engine/kernel/briefs/CELLS.md`, brief 24): the referee's own checks of the beat, read before any other
//! S5h test.
//!
//! (a) `pins5h.json` is what this referee computes; (b) the five ledgers are 0 after every beat of every scene, and
//! no kept double is a NaN; (c) with no slow pressure the walk's sum of `RP/C2` keeps still in a full closed box; (d)
//! a box folded, beaten and opened is the unfolded run's to the bit; (e) beats of one tick are the flow's own ticks
//! within H3's bars, and the same bars find three faults planted in the beat; (f) in a pool tilted from its rest the
//! picked beats stand near the flow's ticks at every second of 20, and a pick that does not foresee a crossing does not.
//!
//! ```text
//! cargo test --release -p holon-kernel-ref --test kernel5h_ref -- --nocapture --test-threads=1
//! ```

use holon_kernel_ref::water5::beat5::Cells;
use holon_kernel_ref::water5::flow::{Flow, EMPTY, FULL};
use holon_kernel_ref::water5f::{booted, cube, sheet_bytes, steps, Step, ATM, G0};
use holon_kernel_ref::water5h::*;
use std::sync::OnceLock;

const KERNEL: &str = concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel");

fn sheet() -> &'static [u8] {
    static S: OnceLock<Vec<u8>> = OnceLock::new();
    S.get_or_init(|| sheet_bytes(&format!("{KERNEL}/sheet5.bin")))
}

#[test]
fn a_the_pins() {
    let runs: Vec<Run> = names().iter().map(|n| script(n, sheet())).collect();
    let text = pins_json(sheet(), &runs);
    let file = std::fs::read_to_string(format!("{KERNEL}/pins5h.json")).expect("pins5h.json");
    assert!(text == file, "pins5h.json is not what this referee computes");
    println!("H0 (a): pins5h.json, {} bytes, is this referee's", text.len());
}

#[test]
fn b_the_ledgers() {
    for name in names() {
        let (mut calls, mut folded, mut nans) = (0u64, 0u64, 0usize);
        let mut watch = |c: &Cells| {
            assert_eq!(c.books(), [0; 5], "a ledger is open at beat {}", c.head.beats);
            nans += c.nans().len();
            calls += 1;
            folded += (c.head.fold != 0) as u64;
        };
        let mut r = Run::new(&name, sheet());
        r.per_call = 1;
        r.watch = Some(&mut watch);
        r.go();
        let (beats, recs) = (r.cells.head.beats, std::mem::take(&mut r.recs));
        drop(r);
        assert!(recs.iter().all(|r| r.books == [0; 5]));
        assert_eq!(nans, 0, "{name}: a kept double is a NaN");
        println!("H0 (b): {name}: five ledgers at 0 after each of {calls} calls, {folded} of them folded, {beats} beats at the end");
    }
}

#[test]
fn c_the_walks_sum() {
    // a full box under a sealed lid, set ringing by ten ticks of a push along x and y
    let c = cube(5);
    let mut b = Cells::new(Flow::new(booted(sheet())));
    assert_eq!(b.f_begin(c.0, c.1, c.2, c.3, c.4, c.5, ATM, G0), 0);
    assert_eq!(b.f_lid(0), 0);
    assert_eq!(b.f_pool(300.0, 5.0 * c.5), 0);
    assert!(b.flow.st.iter().all(|&s| s == FULL), "the box is full");
    assert_eq!(b.f_push(0.5, 0.3), 0);
    assert_eq!(b.f_ticks(10), 10);
    let (before, after, c2) = b.walk_alone(200);
    let sum = |p: &[f64]| p.iter().zip(&c2).map(|(p, c)| p / c).sum::<f64>();
    let moved: f64 = before.iter().zip(&after).zip(&c2).map(|((a, b), c)| (a - b).abs() / c).sum();
    let apart = (sum(&after) - sum(&before)).abs() / sum(&before);
    println!("H0 (c): 200 ticks of the walk move {moved:.4} kg/m³ of {:.4} by RP/C2, and the sum by {apart:.1e} of itself", sum(&before));
    assert!(moved > 1e-3 * sum(&before), "the walk moves pressure");
    assert!(apart <= 1e-9, "the walk's sum moves by {apart:e}");
}

/// The opening of a scene of S5f on the beat.
fn opened(scene: &str) -> Cells {
    laid(steps(scene))
}

/// The box that a scene's first steps lay, up to its first tick.
fn laid(steps: Vec<Step>) -> Cells {
    let mut b = Cells::new(Flow::new(booted(sheet())));
    let mut dz = 0.0;
    for s in steps {
        let r = match s {
            Step::Box(nx, ny, nz, dx, dy, dzz) => {
                dz = dzz;
                b.f_begin(nx, ny, nz, dx, dy, dzz, ATM, G0) + b.f_guard(780.0, 208.0)
            }
            Step::Pool(t, layers) => b.f_pool(t, layers * dz),
            Step::Settle(n, speed) => b.f_settle(n, speed),
            Step::Heat(rate) => b.f_heat(rate),
            Step::Faces(mask, t) => mask.bytes().enumerate().map(|(s, d)| b.f_face(s as i32, (d == b'1') as i32, t)).sum(),
            Step::Push(x, y) => b.f_push(x, y),
            Step::Pull(g) => b.f_pull(g),
            Step::Ticks(..) | Step::Until(..) => break,
            other => panic!("{other:?} is in no opening here"),
        };
        assert_eq!(r, 0, "{s:?}");
    }
    b
}

#[test]
fn d_the_fold() {
    for (scene, push, both) in [("freeze5", None, 3), ("boil5", None, 3), ("slosh5", Some(0.5), 2)] {
        let run = |fold: bool, plant: u32| {
            let mut b = opened(scene);
            b.plant = plant;
            if let Some(gx) = push {
                b.f_push(gx, 0.0);
            }
            for k in 0..150 {
                if k == 60 && push.is_some() {
                    b.f_push(0.0, 0.0);
                }
                if !fold {
                    b.head.ask = 0;
                }
                assert_eq!(b.f_beats(1, 0, f64::INFINITY), 1);
                assert_eq!(b.head.fold, if fold { both } else { 0 }, "{scene}: beat {k}");
            }
            let told = (b.books(), (0..33).map(|i| b.f_acc(i)).collect::<Vec<_>>(), (0..5).map(|i| b.f_count(i)).collect::<Vec<_>>());
            b.f_open();
            let head = b.head;
            (told, b.f_digest(), b.state_hash(), head.beats, head.sticks, head.mnext, head.look.to_bits(), head.dp.to_bits())
        };
        let (a, b) = (run(true, 0), run(false, 0));
        assert!(a == b, "{scene}: the folded run is not the unfolded one's");
        println!("H0 (d): {scene}: 150 beats, {} ticks, folded {both} and opened: every kept array and account by bits", a.4);
    }
    // teeth: one energy a unit apart keeps the box as laid
    let mut b = opened("freeze5");
    b.flow.e[7] += 1;
    assert_eq!(b.f_fold(), 0, "a box one unit apart folds");
    b.plant = 4;
    assert_eq!(b.f_fold(), 3, "the planted fold asks nothing of the energies");
}

/// How far the beats end from the flow's own ticks at the same time, over the wet composites: kelvins, kg/m³. The
/// scene's push is let go half way.
fn apart(scene: &str, m: i32, plant: u32) -> [f64; 2] {
    let mut f = opened(scene);
    let mut b = opened(scene);
    b.plant = plant;
    for t in [0.5 * SPAN, SPAN] {
        b.f_beats(1_000_000, m, t);
        while f.f_time() < t - 1e-9 {
            f.f_tick(f.f_dt().min(t - f.f_time()));
        }
        f.f_push(0.0, 0.0);
        b.f_push(0.0, 0.0);
    }
    b.f_open();
    let (x, y) = (&f.flow, &b.flow);
    let mut out = [0.0f64; 2];
    for c in 0..x.nc {
        assert_eq!(x.st[c] == EMPTY, y.st[c] == EMPTY, "{scene}: composite {c} is wet in one alone");
        if x.st[c] != EMPTY {
            out[0] = out[0].max((x.t[c] - y.t[c]).abs());
            out[1] = out[1].max((x.m[c] - y.m[c]).abs() as f64 / 1_099_511_627_776.0);
        }
    }
    out
}

/// The time the two run to, s: 500 ticks of the flow at 5 a side.
const SPAN: f64 = 21.8;

#[test]
fn e_one_is_one() {
    // H3's bars: 0.05 K and 0.5 kg/m³ a composite
    for scene in ["freeze5", "slosh5"] {
        let [t, r] = apart(scene, 1, 0);
        println!("H0 (e): {scene}, beats of 1 over {SPAN} s: at most {t:.5} K and {r:.5} kg/m³ from the flow");
        assert!(t <= 0.05 && r <= 0.5, "{scene}: a beat of one tick is not the flow's tick");
    }
    let [t, _] = apart("slosh5", 4, 0);
    println!("H0 (e): slosh5, beats of 4: at most {t:.5} K");
    assert!(t <= 0.05);
    // the same bars find each fault
    for (plant, m, what) in [(1, 1, "the walk's last speed for its mean"), (2, 4, "its last pressure for its mean"), (3, 1, "Q kept")] {
        let [t, r] = apart("slosh5", m, plant);
        println!("H0 (e): planted, {what}, beats of {m}: {t:.5} K and {r:.5} kg/m³");
        assert!(t > 0.05 || r > 0.5, "{what} is not found");
    }
    // the pick's own distance, told and not held here: FH2 holds it on the scenes of 15 and 27 a side
    for scene in ["freeze5", "slosh5", "boil5"] {
        let [t, r] = apart(scene, 0, 0);
        println!("H0 (e): {scene}, the pick's beats: at most {t:.5} K and {r:.5} kg/m³");
    }
}

#[test]
fn f_the_crossing() {
    // a tilted pool of 9 a side, whose surface passes from one layer to the next: how far the pick's beats end from
    // the flow's own ticks, the root mean square over the composites wet in both, kg/m³
    let apart = |plant: u32| {
        let mut f = laid(tilted(9));
        let mut b = laid(tilted(9));
        b.plant = plant;
        let (mut most, mut before) = (0.0f64, None);
        for t in 1..=20 {
            let t = t as f64;
            b.f_beats(1_000_000, 0, t);
            while f.f_time() < t - 1e-9 {
                f.f_tick(f.f_dt().min(t - f.f_time()));
            }
            assert_eq!(b.books(), [0; 5]);
            let (x, y) = (&f.flow, &b.flow);
            let wet: Vec<usize> = (0..x.nc).filter(|&c| x.st[c] != EMPTY && y.st[c] != EMPTY).collect();
            let sum: f64 = wet.iter().map(|&c| ((x.m[c] - y.m[c]) as f64 / 1_099_511_627_776.0).powi(2)).sum();
            most = most.max((sum / wet.len() as f64).sqrt());
            before.get_or_insert(b.head.beats);
        }
        (most, b.head.sticks as f64 / b.head.beats as f64)
    };
    let (seen, blind) = (apart(0), apart(5));
    println!("H0 (f): a tilted pool of 9 a side, 20 s: {:.3} kg/m³ from the flow at {:.2} ticks a beat", seen.0, seen.1);
    println!("H0 (f): planted, the crossing not foreseen: {:.3} kg/m³ at {:.2} ticks a beat", blind.0, blind.1);
    assert!(seen.0 <= 6.0, "the crossing is not the flow's");
    assert!(blind.0 > 12.0, "a crossing not foreseen is not found");
}
