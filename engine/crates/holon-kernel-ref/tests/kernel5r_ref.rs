//! R0 of S5r (`engine/SCAFFOLD.md` section 15.6, `engine/kernel/SPEC_S5.md` Amendment 18): the referee's own
//! checks, read before any other S5r gate.
//!
//! (a) `pins5.json`, `pins5b.json` and `pins5b_h.json`, written again by this referee, are byte-unchanged;
//! (b) under rule 1 and under rule 2 a frame that holds every site gives the unframed run's `R5` and `V5` by
//! bits over 64 steps; (c) item 6's assertions hold in every S5r script; (d) `m_set_rule` under a frame returns
//! −1 and changes nothing. And `pins5r.json` is what this `Mirror` computes.
//!
//! ```text
//! cargo test --release -p holon-kernel-ref --test kernel5r_ref -- --nocapture --test-threads=1
//! ```
//!
//! (a) runs `examples/pin5.rs` and `examples/pin5b.rs` through cargo, as `ci-gates.sh` does. The scripts read the
//! table `examples/pin5.rs` forms, which is the release build's, so every test but (d) runs under `--release`
//! only.

use holon_kernel_ref::water5::*;
use holon_kernel_ref::water5r::*;

fn big<T: Send + 'static>(f: impl FnOnce() -> T + Send + 'static) -> T {
    std::thread::Builder::new().stack_size(256 << 20).spawn(f).expect("spawn").join().expect("the case")
}

fn table() -> Table5 {
    let path = concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel/src_s5/9a_table5.wat");
    let text = std::fs::read_to_string(path).expect("kernel/src_s5/9a_table5.wat (written by examples/pin5.rs)");
    parse_table_wat(&text).expect("9a_table5.wat parses")
}

fn release() -> bool {
    !cfg!(debug_assertions)
}

fn kernel_file(name: &str) -> String {
    format!("{}/../../kernel/{name}", env!("CARGO_MANIFEST_DIR"))
}

#[test]
fn r0a_s5as_and_s5bs_pins_are_byte_unchanged_when_written_again() {
    if !release() {
        println!("the pins are the release build's: not written under debug");
        return;
    }
    let names = ["pins5.json", "pins5b.json", "pins5b_h.json", "src_s5/9a_table5.wat", "src_s5/9b_table5b.wat"];
    let read = || names.map(|n| std::fs::read(kernel_file(n)).unwrap_or_else(|e| panic!("{n}: {e}")));
    let before = read();
    let cargo = std::env::var("CARGO").unwrap_or_else(|_| "cargo".to_string());
    let engine = format!("{}/../..", env!("CARGO_MANIFEST_DIR"));
    for (example, args) in [("pin5", &[][..]), ("pin5b", &[][..]), ("pin5b", &["--", "--horizon"][..])] {
        let out = std::process::Command::new(&cargo)
            .current_dir(&engine)
            .args(["run", "-q", "--release", "-p", "holon-kernel-ref", "--example", example])
            .args(args)
            .output()
            .expect("cargo runs");
        assert!(out.status.success(), "{example} {args:?} fails: {}", String::from_utf8_lossy(&out.stderr));
    }
    let after = read();
    for k in 0..names.len() {
        assert!(before[k] == after[k], "{} moved when this referee wrote it again", names[k]);
    }
    println!("R0 (a): pins5.json, pins5b.json, pins5b_h.json and the two tables, written again, are byte-unchanged ({} bytes)", after.iter().map(|b| b.len()).sum::<usize>());
}

#[test]
fn r0b_a_frame_that_holds_every_site_is_the_unframed_run() {
    if !release() {
        println!("the table is the release build's: not read under debug");
        return;
    }
    let steps = big(|| {
        let t = table();
        let mut u = Mirror::new(&t);
        u.m_boot();
        u.m_init(1, t.fnv1());
        u.m_set_bath(0, 300.0, 0.5);
        let mut framed = Vec::new();
        for k in [1, 2] {
            let mut f = Mirror::new(&t);
            f.m_boot();
            f.m_init(1, t.fnv1());
            assert_eq!(f.m_set_rule(k), 0);
            f.m_set_frame(0.0, 0.0, 0.0, f64::INFINITY);
            assert_eq!(f.m_rule(), k);
            framed.push(f);
        }
        let bits = |m: &Mirror| -> Vec<u64> {
            let n = 3 * m.m_n() as usize;
            m.r5()[..n].iter().chain(m.v5()[..n].iter()).flat_map(|p| p.iter().map(|x| x.to_bits())).collect()
        };
        for step in 1..=64 {
            u.m_advance(1);
            let want = bits(&u);
            for f in framed.iter_mut() {
                f.m_advance(1);
                assert!(bits(f) == want, "rule {}: R5 or V5 leaves the unframed run's at step {step}", f.m_rule());
                assert!((0..f.m_n() as usize).all(|i| f.m_coarse(i) == 0), "rule {}: a molecule is coarse at step {step}", f.m_rule());
            }
        }
        for f in &framed {
            assert_eq!(f.ledger_count(), 0, "rule {}: a row with nothing coarse", f.m_rule());
            assert_eq!(f.m_work().to_bits(), 0.0f64.to_bits(), "rule {}: work with nothing coarse", f.m_rule());
        }
        64
    });
    println!("R0 (b): rules 1 and 2 with half = +inf give the unframed run's R5 and V5 by bits over {steps} steps");
}

fn item6(name: &str, r: &Rescue, closed: bool) {
    assert_eq!(r.vel_split, 0, "{name}: a coarse element's sites hold more than one velocity at a force pass");
    assert_eq!(r.shift_moved, 0, "{name}: a returned pair has another minimum image than it left with");
    assert_eq!(r.over_bar, 0, "{name}: a returned pair is over its own bar");
    assert_eq!(r.delta_over, 0, "{name}: a returned pair's delta is over 2^-31");
    assert_eq!(r.unmatched_over, 0, "{name}: a pair with no record, or a record never returned, is over 2^-50 + 2^-47 a");
    if closed {
        assert_eq!(r.held(), 0, "{name}: a record is held after the close");
    }
}

/// The digests `ds`, each after the one before it, in `pins` from `at`; returns where the last one ends.
fn follow(pins: &str, mut at: usize, what: &str, ds: &[u64]) -> usize {
    for (k, &d) in ds.iter().enumerate() {
        let want = format!("\"0x{:016x}\"", d);
        match pins[at..].find(&want) {
            Some(o) => at += o + want.len(),
            None => panic!("{what}: value {k} ({want}) is not in pins5r.json after the one before it"),
        }
    }
    at
}

#[test]
fn r0c_item_6_holds_in_every_script_and_pins5r_is_this_mirrors() {
    if !release() {
        println!("the table is the release build's: not read under debug");
        return;
    }
    let (fences, free, floor, runs) = big(|| {
        let t = table();
        let fences = [run_fence5r(&t, 1), run_fence5r(&t, 2)];
        let free = run_free5(&t, false);
        let floor = run_free5(&t, true);
        let mut runs = Vec::new();
        for k in [1, 2] {
            for p in [1, 2] {
                runs.push(run_rescue5(&t, k, p, &free));
            }
        }
        (fences, free, floor, runs)
    });
    for f in &fences {
        let name = format!("fence5r({})", f.k);
        assert_eq!((f.set_ret, f.refused_ret), (0, -1), "{name}: m_set_rule's returns");
        assert!(f.recs[3..].iter().all(|q| q.rule == f.k), "{name}: the rule after the refused call");
        item6(&name, &f.rescue, true);
        assert!(f.bound.is_finite() && f.work.abs() <= f.bound, "{name}: |m_work| {:e} against B {:e}", f.work.abs(), f.bound);
        println!("R0 (c): {name}: returned {}, |m_work| {:.3e} <= B {:.3e}", f.rescue.ret_n, f.work.abs(), f.bound);
    }
    for r in &runs {
        let name = format!("rescue5({}, {})", r.k, r.p);
        item6(&name, &r.rescue, r.halt.is_none());
        println!(
            "R0 (c): {name}: {} frames{}; In {} Out {} returned {}; no record or held {}",
            r.frames.len(),
            match r.halt {
                Some(h) => format!(", HALT in frame {h}"),
                None => String::new(),
            },
            r.rescue.n_in,
            r.rescue.n_out,
            r.rescue.ret_n,
            r.rescue.unmatched
        );
    }
    // pins5r.json holds these runs
    let pins = std::fs::read_to_string(kernel_file("pins5r.json")).expect("pins5r.json (examples/pin5r.rs writes it)");
    let section = |key: &str, from: usize| -> usize { from + pins[from..].find(key).unwrap_or_else(|| panic!("pins5r.json has no {key} after byte {from}")) };
    let mut at = section("\"fence5r\":", 0);
    for f in &fences {
        at = follow(&pins, at, "fence5r", &f.recs.iter().map(|q| q.rec.state).collect::<Vec<_>>());
        at = follow(&pins, at, "fence5r", &[f.f5, f.work.to_bits(), f.bound.to_bits()]);
    }
    at = section("\"free5\":", at);
    at = follow(&pins, at, "free5", &free.states);
    at = section("\"floor5\":", at);
    at = follow(&pins, at, "floor5", &floor.states);
    at = section("\"rescue5\":", at);
    for r in &runs {
        at = follow(&pins, at, "rescue5", &r.frames.iter().map(|f| f.state).collect::<Vec<_>>());
        at = follow(&pins, at, "rescue5", &r.frames.iter().map(|f| f.ratio.to_bits()).collect::<Vec<_>>());
        at = follow(&pins, at, "rescue5", &r.window.iter().map(|w| w.0).collect::<Vec<_>>());
        at = follow(&pins, at, "rescue5", &[r.last_state, r.work.to_bits(), r.work_sum.to_bits(), r.bound.to_bits()]);
    }
    println!("pins5r.json holds this Mirror's fence5r, free5, floor5 and rescue5 ({} bytes read)", at);
}

#[test]
fn r0d_m_set_rule_under_a_frame_is_refused() {
    if !release() {
        println!("the table is the release build's: not read under debug");
        return;
    }
    big(|| {
        let t = table();
        let mut m = Mirror::new(&t);
        m.m_boot();
        assert_eq!(m.m_rule(), 0, "m_boot leaves rule 0");
        m.m_init(1, t.fnv1());
        assert_eq!(m.m_rule(), 0, "m_init leaves rule 0");
        for (k, want) in [(1, 1), (2, 2), (4, 0), (-1, 0), (0, 0), (2, 2)] {
            assert_eq!(m.m_set_rule(k), 0, "m_set_rule({k}) with no frame");
            assert_eq!(m.m_rule(), want, "m_set_rule({k}) stores {want}");
        }
        let side = m.m_side();
        m.m_set_frame(0.5 * side, 0.5 * side, 0.0, 0.25 * side);
        let before = (m.m_state_digest(), m.f5_digest(), m.m_work().to_bits(), m.ledger_count());
        for k in [0, 1, 2, 7] {
            assert_eq!(m.m_set_rule(k), -1, "m_set_rule({k}) under a frame");
            assert_eq!(m.m_rule(), 2, "m_set_rule({k}) under a frame changes the rule");
        }
        assert_eq!(before, (m.m_state_digest(), m.f5_digest(), m.m_work().to_bits(), m.ledger_count()), "a refused m_set_rule changes something");
        m.m_init(1, t.fnv1());
        assert_eq!(m.m_rule(), 0, "m_init clears the rule");
        assert_eq!(m.m_set_rule(1), 0, "m_set_rule after m_init, no frame");
    });
    println!("R0 (d): m_set_rule under a frame returns -1 and changes nothing; m_init and m_boot leave rule 0");
}
