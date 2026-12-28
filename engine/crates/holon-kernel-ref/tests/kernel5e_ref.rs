//! E0 of S5e (`engine/kernel/briefs/KEPT.md`, brief 38): the referee's own checks of the kept sums, read before any
//! other S5e test.
//!
//! (a) `pins5e.json` is what this referee computes. (b) With `sums` clear the six scripts of S5g leave S5g's records,
//! and with it set every field but the spread's digest is still S5g's: the sums move no place and no push. (c) On
//! waters free of each other, each in a spring `k` with coins and a travel's width `w`, a pass adds `3 N k w^2`,
//! `3 N k`, `3 N` and `N w^2` to travel's four sums and nothing to a turning's first three: closed forms of this
//! file's own. (d) In the liquid the four kinds' sum of `w dV_s/dw` is the slope of the pass's own `V_s` by a
//! stretch of every width, read on three walks whose widths are 1 - e, 1 and 1 + e of the script's.
//!
//! ```text
//! cargo test --release -p holon-kernel-ref --test kernel5e_ref -- --nocapture --test-threads=1
//! ```

use holon_kernel_ref::water5::fine5::Module;
use holon_kernel_ref::water5l::Cell;
use holon_kernel_ref::water5x::{Arg, Reads, Step, BOX, BOX_BATH};
use holon_kernel_ref::water5z::Hashes;
use std::sync::OnceLock;
use Arg::{F, H, I};

#[allow(dead_code)]
#[path = "../examples/pin5e.rs"]
mod pins;
use pins::spread::{COLD, NO_LAW, ROOM, SPRING};
use pins::{hashes, module, pins_json, run_all, run_steps, script, Laid, FIELDS, KERNEL, NAMES, WIDTHS};

struct All {
    l: Laid,
    h: Hashes,
}

fn all() -> &'static All {
    static A: OnceLock<All> = OnceLock::new();
    A.get_or_init(|| {
        let l = Laid::read();
        let h = hashes(&l);
        All { l, h }
    })
}

fn call(name: &'static str, args: &[Arg]) -> Step {
    Step { name, args: args.to_vec(), reads: Reads::Plain }
}

fn near(a: f64, b: f64, bar: f64, what: &str) {
    assert!((a - b).abs() <= bar * b.abs().max(1e-300), "{what}: {a} against {b}");
}

/// The seventeen kept readings.
fn kept(s: &Module) -> [f64; 17] {
    std::array::from_fn(|k| s.u.m.g_read(30 + k as i32))
}

#[test]
fn a_the_pins_are_what_the_referee_computes() {
    let a = all();
    let runs = run_all(&a.l, &a.h);
    let file = std::fs::read_to_string(format!("{KERNEL}/pins5e.json")).expect("kernel/pins5e.json");
    assert!(pins_json(&a.h, &runs) == file, "kernel/pins5e.json is not what this referee computes");
    let n: usize = runs.iter().map(|r| r.recs.len()).sum();
    println!("E0 (a): pins5e.json, {n} records of {} scripts, by bits", runs.len());
}

#[test]
fn b_the_sums_move_no_place() {
    let a = all();
    let digest = FIELDS.iter().position(|f| *f == "g_digest").expect("a field");
    let mut same = 0;
    for name in &NAMES[..7] {
        let steps = pins::spread::script(name);
        let mut plain = pins::spread::module(&a.l);
        let old = run_steps(&mut plain, &steps, &a.h, |_, _| ());
        let again = pins::spread::run(name, &a.l, &a.h);
        assert!(old == again.recs, "{name}: the spread's own run is not one run");
        let mut forked = module(&a.l);
        let new = run_steps(&mut forked, &steps, &a.h, |_, _| ());
        assert_eq!(old.len(), new.len());
        let called: Vec<&Step> = steps.iter().filter(|t| !t.name.starts_with('@')).collect();
        for (i, (o, n)) in old.iter().zip(&new).enumerate() {
            for (f, (x, y)) in o.iter().zip(n).enumerate() {
                // the spread's digest reads the page, and so does the return of a call of it
                let page = f == digest || (f == 0 && called[i].name == "g_digest");
                assert!(page || x == y, "{name}, call {}: {} moves under the sums", i + 1, FIELDS[f]);
                same += 1;
            }
        }
        // the readings past 27 are 0.0 where the sums are clear
        assert!((30..48).all(|k| plain.u.m.g_read(k) == 0.0), "{name}: a kept reading stands where sums is clear");
    }
    println!("E0 (b): {same} fields of S5g's six scripts under the sums; every field but the spread's digest is S5g's");
}

#[test]
fn c_a_spring_adds_its_closed_forms() {
    let a = all();
    let (nz, side, rise, _) = BOX;
    let w2 = 0.0012f64;
    let mut v = vec![call("m_boot", &[]), call("k_reset", &[])];
    v.push(call("s_law", &[I(1), I(NO_LAW), H("lf1", false)]));
    v.push(call("k_column", &[I(nz), F(side), F(rise), F(ROOM), H("fnv", false)]));
    v.extend([call("m_set_bath", &[I(1), F(COLD), F(BOX_BATH.1)]), call("k_hold", &[I(0)])]);
    v.extend([call("g_start", &[I(1), I(11)]), call("g_spring", &[F(SPRING)])]);
    v.extend([call("g_widths", &[F(w2), F(0.01), F(0.0), F(0.02)]), call("g_mode", &[I(1)])]);
    v.push(call("k_steps", &[I(10)]));
    let mut s = module(&a.l);
    run_steps(&mut s, &v, &a.h, |_, _| ());
    let (n, passes) = (f64::from(120 * nz), 10.0f64);
    let r = kept(&s);
    assert_eq!(r[16], passes, "the count of the passes");
    let w = w2.sqrt();
    near(r[0], passes * 3.0 * n * SPRING * (w * w), 1e-9, "travel's sum of w dV_s/dw");
    near(r[4], passes * 3.0 * n * SPRING, 1e-9, "travel's sum of the springs' readings");
    assert_eq!(r[8], passes * 3.0 * n, "travel's sum of the draws' squares");
    near(r[12], passes * n * (w * w), 1e-12, "travel's sum of the widths' squares");
    // a spring on the centre turns no molecule: a turning's reading is the rounding's, and a kind laid by no width has none
    for q in [1usize, 3] {
        assert!(r[4 + q].abs() <= 1e-6 * r[4], "turning {q}'s reading {} beside travel's {}", r[4 + q], r[4]);
        assert_eq!(r[8 + q], passes * n, "turning {q}'s draws");
    }
    assert!(r[2] == 0.0 && r[6] == 0.0 && r[10] == 0.0 && r[14] == 0.0, "a kind of no width adds to no sum");
    near(r[13], passes * n * 0.01, 1e-12, "the first turning's widths");
    println!(
        "E0 (c): 10 passes of {n} waters in springs: travel's sums {:.6} {:.3} {} {:.6}, the closed forms'",
        r[0], r[4], r[8], r[12]
    );
}

/// Three steps of the liquid past a start, widths `x` of the script's: the potential and the kept readings.
fn stretched(a: &All, x: f64, turnings: bool) -> (f64, [f64; 17]) {
    let mut v = script("zero");
    v.truncate(6);
    let w: [f64; 4] = std::array::from_fn(|q| if q == 0 || turnings { WIDTHS[q] * (x * x) } else { 0.0 });
    v.extend([call("k_steps", &[I(2)]), call("g_start", &[I(1), I(38)]), call("g_widths", &w.map(F))]);
    v.extend([call("g_mode", &[I(1)]), call("k_steps", &[I(1)])]);
    let mut s = module(&a.l);
    let recs = run_steps(&mut s, &v, &a.h, |_, _| ());
    let pot = FIELDS.iter().position(|f| *f == "m_e_pot").expect("a field");
    let Cell::Bits(b) = recs.last().expect("a record")[pot] else { panic!("the potential's bits") };
    (f64::from_bits(b), kept(&s))
}

#[test]
fn d_the_sum_is_the_slope_of_the_spread_potential() {
    let a = all();
    let e = 1.0e-4f64;
    for (turnings, bar) in [(false, 1.0e-5), (true, 2.0e-2)] {
        let (lo, _) = stretched(a, 1.0 - e, turnings);
        let (hi, _) = stretched(a, 1.0 + e, turnings);
        let (_, r) = stretched(a, 1.0, turnings);
        let slope = (hi - lo) / (2.0 * e);
        let sum: f64 = r[..4].iter().sum();
        assert_eq!(r[16], 1.0, "one pass");
        near(sum, slope, bar, "the four kinds' sum of w dV_s/dw against the slope of V_s by a stretch of the widths");
        println!(
            "E0 (d): {}: the sum {sum:.6} kJ/mol, the slope of V_s {slope:.6}, {:.2e} apart; the kinds {:.4?}",
            if turnings { "travel and the turnings" } else { "travel alone" },
            (sum / slope - 1.0).abs(),
            &r[..4]
        );
    }
}
