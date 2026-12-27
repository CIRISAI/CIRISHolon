//! V0 of S5v (`engine/kernel/briefs/SHEET.md`, brief 19): the referee's own checks of the book of the push and of the
//! handing, read before any other S5v test.
//!
//! (a) `pins5v.json` is what this referee computes; (b) the sum over the molecules is the sum over the pairs of
//! molecules, each pair's force read from a pass over that pair alone; (c) with no bath `Σ M Z V` moves by the step
//! times the book's sums; (d) the walk under the book is the bench's to the bit; (e) with the six typed numbers handed
//! the flow is S5f's to the bit, and with another six it is not.
//!
//! ```text
//! cargo test --release -p holon-kernel-ref --test kernel5v_ref -- --nocapture --test-threads=1
//! ```

use holon_kernel_ref::water5::flow::TYPED;
use holon_kernel_ref::water5::law::{dimers, shape, Table5l};
use holon_kernel_ref::water5::{parse_table_wat, Mirror, Table5};
use holon_kernel_ref::water5b::com_z;
use holon_kernel_ref::water5f::{booted, is_short, sheet_bytes, steps, Run};
use holon_kernel_ref::water5v::*;
use holon_kernel_ref::water5x::parse_map_wat;
use holon_kernel_ref::water5y::Hashes;
use std::sync::OnceLock;

const KERNEL: &str = concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel");
const ACCEL: f64 = 100.0;
const DT: f64 = 0.0025;

fn kernel_file(name: &str) -> String {
    std::fs::read_to_string(format!("{KERNEL}/{name}")).unwrap_or_else(|e| panic!("{name}: {e}"))
}

struct All {
    t: Table5,
    l: Table5l,
    xmap: Vec<u8>,
    map: Vec<u8>,
    h: Hashes,
    runs: Vec<VRun>,
}

fn all() -> &'static All {
    static A: OnceLock<All> = OnceLock::new();
    A.get_or_init(|| {
        let t = parse_table_wat(&kernel_file("src_s5/9a_table5.wat")).expect("9a_table5.wat parses");
        let l = Table5l::new(&t, shape(), &dimers());
        let xmap = parse_map_wat(&kernel_file("src_s5x/9y_map5x.wat"));
        let map = parse_map_wat(&kernel_file("src_s5y/9r_map5y.wat"));
        let h = hashes((&t, &l, &xmap, &map));
        let runs = run_all((&t, &l, &xmap, &map), &h);
        All { t, l, xmap, map, h, runs }
    })
}

fn end(name: &str) -> &'static Mirror {
    &all().runs.iter().find(|r| r.name == name).expect("a script").end
}

#[test]
fn a_the_pins() {
    let a = all();
    let sheet = sheet_bytes(&format!("{KERNEL}/sheet5.bin"));
    let flows = FLOWS.map(|n| (n, flow_run(n, &sheet, SIX)));
    let text = pins_json(&a.h, &a.map, &a.runs, &flows, &hand_run(&sheet));
    assert_eq!(text, kernel_file("pins5v.json"), "pins5v.json is not what this referee computes");
    println!("V0 (a): pins5v.json, {} bytes, is this referee's", text.len());
}

#[test]
fn b_the_pairs() {
    for name in ["gas", "box", "slab", "kinds"] {
        let m = end(name);
        let [molecules, pairs, size] = m.two_virials();
        let apart = (molecules - pairs).abs() / size;
        println!("V0 (b): {name}: over molecules {molecules:.6}, over pairs {pairs:.6} kJ/mol, {apart:.1e} of the pairs' {size:.1}");
        assert!(size > 1.0, "{name}: the pairs push on each other");
        assert!(apart <= 1e-10, "{name}: the two sums stand {apart:e} apart");
    }
}

/// `Σ M Z (V + (100 F/M) DT)`, `Z` from the middle between the walls: `Σ M Z V` with the velocity that leaves the
/// place the state stands at.
fn moment(m: &Mirror) -> f64 {
    let (r, v, f) = (m.r5(), m.v5(), m.f5());
    let mid = 0.5 * (m.floor5() + m.ceil5());
    (0..m.m_n() as usize)
        .map(|i| {
            let ns = m.nsites_of(i);
            let z = (0..ns).map(|k| m.mass_of(i, k) * r[3 * i + k][2]).sum::<f64>() / m.mtot_of(i);
            let mv: f64 = (0..ns).map(|k| m.mass_of(i, k) * v[3 * i + k][2]).sum();
            let push: f64 = (0..ns).map(|k| f[3 * i + k][2]).sum();
            (z - mid) * (mv + DT * ACCEL * push)
        })
        .sum()
}

#[test]
fn c_the_theorem() {
    for name in ["gas", "box"] {
        // the script's last state, its bath off, on for 100 steps more
        let mut m = end(name).clone();
        // with the walls 0.3 Å inside the outermost molecules
        let centres: Vec<f64> = (0..m.m_n() as usize).map(|i| com_z(&m, i)).collect();
        let (lo, hi) = centres.iter().fold((f64::MAX, f64::MIN), |(a, b), &z| (a.min(z), b.max(z)));
        m.write_walls(lo + 0.3, hi - 0.3);
        m.m_set_bath(0, 400.0, 0.05);
        assert_eq!(m.v_steps(1), 0);
        m.v_reset();
        let mut from = moment(&m);
        let (mut left, mut moved) = (0.0f64, 0.0f64);
        for _ in 0..100 {
            let was = [m.v_sum(0), m.v_sum(1), m.v_sum(4)];
            assert_eq!(m.v_steps(1), 0);
            let to = moment(&m);
            let book: f64 = [0, 1, 4].iter().zip(was).map(|(&i, w)| m.v_sum(i) - w).sum();
            left += (to - from) - DT * ACCEL * book;
            moved += (to - from).abs();
            from = to;
        }
        println!("V0 (c): {name}: over 100 steps {moved:.3} amu Å²/ps moved, {:.1e} of it not the book's", left.abs() / moved);
        assert!(left.abs() <= 1e-10 * moved, "{name}: {left} of {moved}");
        assert!(m.v_sum(2) > 0.0 && m.v_sum(3) > 0.0, "{name}: both walls push");
    }
}

#[test]
fn d_the_walk() {
    // the box's script again, with the bench's own step in the book's place
    let a = all();
    let mut m = start((&a.t, &a.l, &a.xmap, &a.map));
    for s in script("box", &a.map) {
        use holon_kernel_ref::water5x::Arg::{F, H, I};
        match (s.name, &s.args[..]) {
            ("m_boot", _) => m.m_boot(),
            ("k_reset", _) => m.k_reset(),
            ("x_fit", &[H(n, _)]) => assert_eq!(m.x_fit(a.h.get(n)), 0),
            ("y_fit", &[I(k), H(n, _)]) => assert_eq!(m.y_fit(k, a.h.get(n)), 0),
            ("y_law", &[I(k), I(o), H(n, _)]) => assert_eq!(m.y_law(k, o, a.h.get(n)), 0),
            ("k_column", &[I(c), F(x), F(y), F(z), H(n, _)]) => assert_eq!(m.k_column(c, x, y, z, a.h.get(n)), 1),
            ("@f64", &[_, F(lo), F(hi)]) => m.write_walls(lo, hi),
            ("k_hold", &[I(on)]) => m.k_hold(on),
            ("m_set_bath", &[I(on), F(t), F(tau)]) => m.m_set_bath(on, t, tau),
            ("v_steps", &[I(n)]) => assert_eq!(m.k_steps(n), 0),
            ("v_reset", _) => {}
            other => panic!("{other:?}"),
        }
    }
    let b = end("box");
    assert_eq!((m.m_state_digest(), m.k_digest()), (b.m_state_digest(), b.k_digest()), "the book moved the walk");
    assert_eq!((m.v_count(), b.v_count()), (0, 240));
    println!("V0 (d): 240 steps under the book leave the bench's own state, 0x{:016x}", b.m_state_digest());
}

#[test]
fn e_the_handing() {
    let sheet = sheet_bytes(&format!("{KERNEL}/sheet5.bin"));
    let mut read = [false; 6];
    for name in FLOWS {
        let mut own = Run::new(booted(&sheet), 0, is_short(name), None);
        own.steps(&steps(name));
        let last = |r: &Run| r.recs.last().map(|x| (x.digest, x.state, x.chain)).expect("a record");
        let typed = flow_run(name, &sheet, TYPED);
        assert_eq!(last(&typed), last(&own), "{name}: the typed six handed are not S5f's bits");
        let moved: Vec<usize> = (0..6)
            .filter(|&k| {
                let mut one = TYPED;
                one[k] = SIX[k];
                last(&flow_run(name, &sheet, one)) != last(&own)
            })
            .collect();
        println!("V0 (e): {name}: S5f's bits on the typed six; each alone, the numbers {moved:?} of the six move it");
        moved.iter().for_each(|&k| read[k] = true);
        assert_ne!(last(&flow_run(name, &sheet, SIX)), last(&own), "{name}: another six leave S5f's bits");
    }
    assert_eq!(read, [true; 6], "a number that no script reads");
}
