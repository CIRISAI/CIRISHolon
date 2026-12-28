//! G0 of S5c (`engine/kernel/briefs/STEP.md`, brief 43): the referee's own checks of the count with the walk's step
//! in its weight, read before any other S5c test.
//!
//! (a) `pins5c.json` is what this referee computes, and `pins5n.json` is still S5n's; (b) the two sums are the host's
//! sine and cosine; (c) one frequency reads its closed forms at the spring's own frequency under each step; (d) two
//! frequencies of unlike heat read theirs, with the weight; (e) a step of zero is S5n's count by bits, its digests
//! with it; (f) `u_step` is refused by its codes.
//!
//! The closed forms of (c) and (d) are this file's own arithmetic, with the host's exponential, logarithm, sine and
//! cosine.
//!
//! ```text
//! cargo test --release -p holon-kernel-ref --test kernel5c_ref -- --nocapture --test-threads=1
//! ```

use holon_kernel_ref::water5::count5::*;
use holon_kernel_ref::water5::count5c::{turn, HEATS, NO_STEP, PUSHED, STEP};
use holon_kernel_ref::water5::law::{dimers, shape, Table5l};
use holon_kernel_ref::water5::{parse_table_wat, Mirror, Table5};
use holon_kernel_ref::water5c::{self, HEAT2, STEPS, WAVES2};
use holon_kernel_ref::water5n::{self, hashes, Hashes, WAVES};
use holon_kernel_ref::water5x::parse_map_wat;
use holon_kernel_ref::water5y::Tables;
use holon_render::tip3p::{ACCEL, K_B};
use std::f64::consts::PI;
use std::sync::OnceLock;

fn kernel_file(name: &str) -> String {
    let path = format!("{}/../../kernel/{name}", env!("CARGO_MANIFEST_DIR"));
    std::fs::read_to_string(&path).unwrap_or_else(|e| panic!("{path}: {e}"))
}

struct All {
    t: Table5,
    l: Table5l,
    xmap: Vec<u8>,
    map: Vec<u8>,
    h: Hashes,
}

impl All {
    fn tables(&self) -> Tables<'_> {
        (&self.t, &self.l, &self.xmap, &self.map)
    }
    fn fresh(&self) -> Mirror {
        Mirror::new_grown(&self.t, &self.l, &self.xmap, &self.map)
    }
    /// A new instance after the steps of a script up to its first `u_count`.
    fn written(&self, name: &str) -> Mirror {
        let script = water5c::script(name, &self.map);
        let n = script.iter().position(|s| s.name == "u_count").expect("the script counts");
        let mut m = self.fresh();
        water5c::run_steps(&mut m, &script[..n], &self.h, |_, _| ());
        m
    }
}

fn all() -> &'static All {
    static A: OnceLock<All> = OnceLock::new();
    A.get_or_init(|| {
        let t = parse_table_wat(&kernel_file("src_s5/9a_table5.wat")).expect("9a_table5.wat parses");
        let l = Table5l::new(&t, shape(), &dimers());
        let xmap = parse_map_wat(&kernel_file("src_s5x/9y_map5x.wat"));
        let map = parse_map_wat(&kernel_file("src_s5y/9r_map5y.wat"));
        let h = hashes((&t, &l, &xmap, &map));
        All { t, l, xmap, map, h }
    })
}

fn word(m: &Mirror, o: usize) -> f64 {
    f64::from_le_bytes(m.count.page[o..o + 8].try_into().unwrap())
}
fn near(a: f64, b: f64, bar: f64, what: &str) -> f64 {
    assert!((a - b).abs() <= bar * b.abs(), "{what}: {a} against {b}");
    (a / b - 1.0).abs()
}

/// The five reads of one spring of frequency `w` (rad/ps) at `kt`, a unit of share: free energy, energy, heat, first
/// order, and the energy over `w²`.
fn spring(act: f64, w: f64, kt: f64) -> [f64; 5] {
    let h = act * w / (2.0 * kt);
    let held = h / h.tanh() - 1.0;
    [(h.sinh() / h).ln(), held, (h / h.sinh()).powi(2) - 1.0, h * h / 6.0, held / (w * w)]
}

/// The closed forms of a motion that holds the heard frequencies `tones`, each with its part of the heard heat, under
/// a step: the five reads of a unit of weight, the heat, and the first order that the pushes show.
fn forms(act: f64, tones: &[(f64, f64)], step: f64, kt: f64) -> ([f64; 5], f64, f64) {
    let all: f64 = tones.iter().map(|t| t.1).sum();
    let mut r = [0.0f64; 5];
    let (mut norm, mut pushed) = (0.0, 0.0);
    for &(cm, part) in tones {
        let heard = 2.0 * PI * LIGHT * cm;
        let y = heard * step / 2.0;
        let (w, g) = if step == 0.0 { (heard, 1.0) } else { ((2.0 / step) * y.sin(), y / y.tan()) };
        let one = spring(act, w, kt);
        for k in 0..5 {
            r[k] += (part / all) * g * one[k];
        }
        norm += (part / all) * g;
        pushed += (part / all) * one[3];
    }
    (r.map(|x| x / norm), 1.0 / norm, pushed / norm)
}

#[test]
fn a_the_pins_are_what_the_referee_computes() {
    let a = all();
    let runs = water5c::run_all(a.tables(), &a.h);
    let records: usize = runs.iter().map(|r| r.recs.len()).sum();
    assert!(water5c::pins_json(&a.h, &a.map, &runs) == kernel_file("pins5c.json"), "pins5c.json is another referee's");
    let older = water5n::run_all(a.tables(), &a.h);
    assert!(water5n::pins_json(&a.h, &a.map, &older) == kernel_file("pins5n.json"), "pins5n.json is moved");
    println!("G0 (a): {records} records of {} scripts; S5n's pins stand", runs.len());
}

#[test]
fn b_the_two_sums_are_the_sine_and_the_cosine() {
    let mut most = [0.0f64; 2];
    for k in 1..=4096 {
        let y = (PI / 2.0) * (k as f64) / 4096.0;
        most[0] = most[0].max((turn(y * y, 1.0) - y.sin() / y).abs());
        most[1] = most[1].max((turn(y * y, 0.0) - y.cos()).abs());
    }
    assert!(most[0] < 5e-16 && most[1] < 5e-16, "the sums stand {most:?} from the host's");
    assert_eq!((turn(0.0, 1.0), turn(0.0, 0.0)), (1.0, 1.0));
    println!("G0 (b): sin y / y within {:.1e} and cos y within {:.1e} up to a quarter turn", most[0], most[1]);
}

/// The reads of a written ring against the closed forms of its tones, under the walk's own step and each of `STEPS`.
fn closed(name: &str, tones: [Vec<(f64, f64)>; 4]) -> f64 {
    let a = all();
    let m0 = a.written(name);
    let own = word(&m0, STEP);
    assert_eq!(own, 0.0025, "a start writes the walk's own step");
    let mut most = 0.0f64;
    for step in [own, STEPS[0], STEPS[1], STEPS[2]] {
        for t in [250.0, 300.0] {
            let mut m = m0.clone();
            assert_eq!((m.c_step(step), m.c_count(t)), (0, 0));
            let (kt, act) = (K_B * t, m.u_action());
            let mut heats = [0.0f64; 4];
            let mut sums = [0.0f64; 6];
            for q in 0..4 {
                let (r, heat, pushed) = forms(act, &tones[q], step, kt);
                let weight = if q == 0 { 3.0 } else { 1.0 };
                let mass = if q == 0 { 18.0 } else { word(&m, MOM + 8 * (q - 1)) };
                let what = |k: &str| format!("{name}: {k} of motion {q} under {step} ps at {t} K");
                for kind in 0..4 {
                    most = most.max(near(m.c_read(kind as i32, q as i32), weight * r[kind], 5e-3, &what("a read")));
                    sums[kind] += m.c_read(kind as i32, q as i32);
                }
                most = most.max(near(m.c_read(4, q as i32), r[4] * kt * ACCEL / mass, 5e-3, &what("the width")));
                if step == 0.0 {
                    assert_eq!((m.c_heat(q as i32), m.c_read(5, q as i32)), (0.0, 0.0), "{}", what("a word"));
                    continue;
                }
                most = most.max(near(m.c_heat(q as i32), heat, 5e-3, &what("the heat")));
                most = most.max(near(m.c_read(5, q as i32), weight * pushed, 5e-3, &what("the pushes' first order")));
                heats[q] = m.c_heat(q as i32);
                sums[5] += m.c_read(5, q as i32);
            }
            let [x, y, z] = [0, 1, 2].map(|a| word(&m, MOM + 8 * a));
            let part = act.powi(2) * ACCEL / 24.0 * (x / (y * z) + y / (z * x) + z / (x * y));
            for kind in 0..4 {
                near(m.c_read(kind, 4), sums[kind as usize] - if kind < 2 { part / kt } else { 0.0 }, 1e-12, "the whole");
            }
            if step != 0.0 {
                near(m.c_read(5, 4), sums[5], 1e-12, "the whole of the pushes' first order");
                near(m.c_heat(4), (3.0 * heats[0] + heats[1] + heats[2] + heats[3]) / 6.0, 1e-12, "the whole's heat");
            }
        }
    }
    most
}

#[test]
fn c_one_frequency_reads_its_closed_forms() {
    let most = closed("cosine", WAVES.map(|w| vec![(w, 1.0)]));
    println!("G0 (c): one frequency a motion, four steps, 250 and 300 K: the closed forms within {:.2}%", 100.0 * most);
}

#[test]
fn d_two_frequencies_read_theirs_with_the_weight() {
    let tones: [Vec<(f64, f64)>; 4] = std::array::from_fn(|q| vec![(WAVES[q], 1.0), (WAVES2[q], HEAT2[q])]);
    let most = closed("two", tones.clone());
    // the weight left out is seen: the turning about z, 600 and 1,500 cm-1, under a step of 5 fs
    let a = all();
    let mut m = a.written("two");
    assert_eq!((m.c_step(0.005), m.c_count(250.0)), (0, 0));
    let (kt, act) = (K_B * 250.0, m.u_action());
    let with = forms(act, &tones[3], 0.005, kt).0[0];
    let without: f64 = {
        let all: f64 = tones[3].iter().map(|t| t.1).sum();
        tones[3].iter().map(|&(cm, p)| (p / all) * spring(act, 400.0 * (PI * LIGHT * cm * 0.005).sin(), kt)[0]).sum()
    };
    assert!((without / with - 1.0).abs() > 0.02, "the weight moves the read by {}", without / with - 1.0);
    near(m.c_read(0, 3), with, 5e-3, "the turning about z with the weight");
    println!(
        "G0 (d): two frequencies a motion: the closed forms within {:.2}%; the weight left out reads {:+.1}%",
        100.0 * most,
        100.0 * (without / with - 1.0)
    );
}

#[test]
fn e_a_step_of_zero_is_s5n_by_bits() {
    let a = all();
    let mut records = 0;
    for name in ["hear", "odd", "cosine"] {
        let script = water5n::script(name, &a.map);
        let (mut old, mut new) = (a.fresh(), a.fresh());
        let was = water5n::run_steps(&mut old, &script, &a.h, |_, _| ());
        let is = water5c::run_at_zero(&mut new, &script, &a.h);
        assert_eq!(was.len(), is.len());
        for (k, (x, y)) in was.iter().zip(&is).enumerate() {
            assert!(x == y, "{name}, record {k}: S5c at a step of zero is not S5n");
        }
        assert!(old.count.page == new.count.page, "{name}: the pages part");
        records += was.len();
    }
    // and the walk's own step moves the reads
    let script = water5n::script("hear", &a.map);
    let at = script.iter().position(|s| s.name == "u_count").unwrap();
    let mut m = a.fresh();
    water5c::run_at_zero(&mut m, &script[..at], &a.h);
    assert_eq!((m.c_count(300.0), m.c_step(0.0025)), (0, 0));
    let old = m.c_read(0, 4);
    assert_eq!(m.c_count(300.0), 0);
    let new = m.c_read(0, 4);
    assert!(new < old && new > 0.97 * old, "the step moves the free energy from {old} to {new}");
    println!(
        "G0 (e): {records} records of hear, odd and cosine are S5n's by bits; under its own 2.5 fs `hear` reads {:+.2}%",
        100.0 * (new / old - 1.0)
    );
}

#[test]
fn f_u_step_is_refused_by_its_codes() {
    let a = all();
    let mut m = a.fresh();
    assert_eq!((m.c_step(0.0025), m.u_why(), m.u_refusals()), (-1, 5, 1));
    let mut m = a.written("cosine");
    let page = m.count.page.clone();
    for t in [-1.0e-9, 0.0050001, f64::NAN, f64::INFINITY] {
        let n = m.u_refusals();
        assert_eq!((m.c_step(t), m.u_why(), m.u_refusals()), (-1, NO_STEP, n + 1), "a step of {t}");
        assert!(m.count.page[GAP..] == page[GAP..], "a refused step moves a byte");
    }
    assert_eq!((m.c_step(-0.0), word(&m, STEP).to_bits()), (0, 0), "a zero of either sign is zero");
    assert_eq!((m.c_step(0.005), word(&m, STEP)), (0, 0.005));
    assert_eq!(m.c_count(250.0), 0);
    assert!((0..5).all(|q| m.c_heat(q) > 1.0 && m.c_read(5, q) > 0.0), "the heats stand over 1");
    assert_eq!((m.c_heat(-1), m.c_heat(5), m.c_read(5, -1), m.c_read(5, 5), m.c_read(6, 0)), (0.0, 0.0, 0.0, 0.0, 0.0));
    assert_eq!((word(&m, HEATS + 32), word(&m, PUSHED + 32)), (m.c_heat(4), m.c_read(5, 4)));
    println!("G0 (f): u_step is refused before a start (5) and out of its bounds (10), and moves nothing then");
}
