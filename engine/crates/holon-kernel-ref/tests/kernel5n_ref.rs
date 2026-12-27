//! N0 of S5n (`engine/kernel/briefs/COUNT.md`, brief 20): the referee's own checks of the count, read before any
//! other S5n test.
//!
//! (a) `pins5n.json` is what this referee computes; (b) the cosines are the host's, and the unit of action is the
//! brief's; (c) one frequency reads its closed forms; (d) a turning laid on a molecule is the turning a take reads,
//! and the sums are the products of the readings; (e) the walk goes on as it goes unheard; (f) the names over 1,200
//! are refused.
//!
//! The moments, the closed forms and the products of (b) to (d) are this file's own arithmetic, with the host's
//! exponential, logarithm and cosine.
//!
//! ```text
//! cargo test --release -p holon-kernel-ref --test kernel5n_ref -- --nocapture --test-threads=1
//! ```

use holon_kernel_ref::water5::count5::*;
use holon_kernel_ref::water5::law::{dimers, shape, Table5l};
use holon_kernel_ref::water5::{parse_table_wat, Mirror, Table5};
use holon_kernel_ref::water5n::{self, *};
use holon_kernel_ref::water5x::parse_map_wat;
use holon_kernel_ref::water5y::Tables;
use holon_render::tip3p::{ACCEL, K_B};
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
    /// A new instance after the first `n` steps of a script.
    fn after(&self, name: &str, n: usize) -> Mirror {
        let mut m = Mirror::new_grown(&self.t, &self.l, &self.xmap, &self.map);
        water5n::run_steps(&mut m, &script(name, &self.map)[..n], &self.h, |_, _| ());
        m
    }
    fn place(&self, name: &str, call: &str) -> usize {
        script(name, &self.map).iter().position(|s| s.name == call).expect("the script has the call")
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
fn cross(a: [f64; 3], b: [f64; 3]) -> [f64; 3] {
    [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
}
fn near(a: f64, b: f64, bar: f64, what: &str) {
    assert!((a - b).abs() <= bar * b.abs(), "{what}: {a} against {b}");
}

#[test]
fn a_the_pins_are_what_the_referee_computes() {
    let a = all();
    let runs = water5n::run_all(a.tables(), &a.h);
    let records: usize = runs.iter().map(|r| r.recs.len()).sum();
    assert!(pins_json(&a.h, &a.map, &runs) == kernel_file("pins5n.json"), "pins5n.json is another referee's");
    println!("N0 (a): {records} records of {} scripts", runs.len());
}

#[test]
fn b_the_cosines_and_the_unit_of_action() {
    let a = all();
    let m = a.after("cosine", a.place("cosine", "u_start") + 1);
    let most = (0..CIRCLE)
        .map(|k| (word(&m, UCOS + 8 * k) - (std::f64::consts::PI * k as f64 / 1024.0).cos()).abs())
        .fold(0.0, f64::max);
    assert!(most < 1e-15, "a cosine is {most:e} from the host's");
    near(m.u_action(), 0.0635078, 1e-6, "the unit of action");
    println!("N0 (b): the cosines within {most:.1e}; the unit of action {} kJ/mol ps", m.u_action());
}

#[test]
fn c_one_frequency_reads_its_closed_forms() {
    let a = all();
    let m0 = a.after("cosine", a.place("cosine", "u_count"));
    let mut most = 0.0f64;
    for t in [200.0, 250.0, 300.0] {
        let mut m = m0.clone();
        assert_eq!(m.u_count(t), 0);
        let kt = K_B * t;
        for (q, cm) in WAVES.into_iter().enumerate() {
            let om = 2.0 * std::f64::consts::PI * LIGHT * cm;
            let h = m.u_action() * om / (2.0 * kt);
            let weight = if q == 0 { 3.0 } else { 1.0 };
            let mass = if q == 0 { 18.0 } else { word(&m, MOM + 8 * (q - 1)) };
            let held = h / h.tanh() - 1.0;
            let due = [
                weight * (h.sinh() / h).ln(),
                weight * held,
                weight * ((h / h.sinh()).powi(2) - 1.0),
                weight * h * h / 6.0,
                held / (om * om) * kt * ACCEL / mass,
            ];
            for (kind, due) in due.into_iter().enumerate() {
                let is = m.u_read(kind as i32, q as i32);
                near(is, due, 5e-3, &format!("kind {kind} of motion {q} at {cm} cm-1 and {t} K"));
                most = most.max((is / due - 1.0).abs());
            }
        }
        let [x, y, z] = [0, 1, 2].map(|a| word(&m, MOM + 8 * a));
        let part = m.u_action().powi(2) * ACCEL / 24.0 * (x / (y * z) + y / (z * x) + z / (x * y));
        near(part, 0.052, 0.01, "the turning's own part");
        for kind in 0..4 {
            let parts: f64 = (0..4).map(|q| m.u_read(kind, q)).sum();
            near(m.u_read(kind, 4), parts - if kind < 2 { part / kt } else { 0.0 }, 1e-12, "the whole");
        }
    }
    println!("N0 (c): the closed forms within {:.2}%", 100.0 * most);
}

#[test]
fn d_a_turning_laid_is_the_turning_read() {
    let a = all();
    let mut m = a.after("odd", a.place("odd", "u_start"));
    let named = m.u_start(1, 1.0, 8.5);
    let names: Vec<usize> = (0..120).filter(|&q| (1.0..=8.5).contains(&m.r5()[3 * q][2])).collect();
    assert_eq!(named as usize, names.len());
    assert_eq!(names.len() % 2, 1, "the script names an odd count, {named}");
    let w = [16.0, 1.0, 1.0];
    let mut laid: Vec<Vec<[f64; 6]>> = Vec::new();
    let mut off = 0.0f64;
    for take in 0..7 {
        let mut row = Vec::new();
        for q in 0..120 {
            let r: [[f64; 3]; 3] = std::array::from_fn(|s| m.r5()[3 * q + s]);
            let c: [f64; 3] = std::array::from_fn(|x| (0..3).map(|s| w[s] * r[s][x]).sum::<f64>() / 18.0);
            let unit = |v: [f64; 3]| v.map(|x| x / v.iter().map(|x| x * x).sum::<f64>().sqrt());
            let ex = unit(std::array::from_fn(|x| r[1][x] - r[2][x]));
            let ez = unit(std::array::from_fn(|x| r[1][x] + r[2][x] - 2.0 * r[0][x]));
            let e = [ex, cross(ez, ex), ez];
            let six: [f64; 6] = std::array::from_fn(|k| ((q * 7 + k * 3 + take * 5) % 11) as f64 - 5.0);
            let turn: [f64; 3] = std::array::from_fn(|x| (0..3).map(|k| six[3 + k] * e[k][x]).sum());
            for s in 0..3 {
                let v = cross(turn, std::array::from_fn(|x| r[s][x] - c[x]));
                m.write_v5(9 * q + 3 * s, &std::array::from_fn::<f64, 3, _>(|x| six[x] + v[x]));
            }
            if names.contains(&q) {
                row.push(six);
            }
        }
        assert_eq!(m.u_take(), 0);
        let w = 12 * ((names.len() + 1) / 2);
        for (q, six) in row.iter().enumerate() {
            for k in 0..6 {
                off = off.max((m.count.ring[take * w + 12 * (q / 2) + 2 * k + q % 2] - six[k]).abs());
            }
        }
        laid.push(row);
    }
    assert!(off < 1e-8, "a reading is {off:e} from the one laid");
    // readings 0 and 2, 4 and 6 are multiplied, each with the rows before it, by the newest taken at 2 and 6
    for k in 0..7 {
        let mut due = [0.0f64; 4];
        let mut n = 0;
        for new in [0usize, 2, 4, 6].into_iter().filter(|&new| new >= k) {
            n += 1;
            for (x, y) in laid[new].iter().zip(&laid[new - k]) {
                due[0] += (0..3).map(|c| x[c] * y[c]).sum::<f64>();
                (0..3).for_each(|c| due[1 + c] += x[3 + c] * y[3 + c]);
            }
        }
        let o = USUM + SUM_ROW * k;
        assert_eq!(i64::from_le_bytes(m.count.page[o + 32..o + 40].try_into().unwrap()), n, "the products {k} apart");
        for (c, due) in due.into_iter().enumerate() {
            let is = word(&m, o + 8 * c);
            assert!((is - due).abs() < 1e-5, "sum {c}, {k} apart: {is} against {due}");
        }
    }
    println!("N0 (d): {named} molecules, seven takes; a reading within {off:.1e} of the one laid");
}

#[test]
fn e_the_walk_goes_on_as_it_goes_unheard() {
    let a = all();
    let at = a.place("odd", "u_start");
    let (mut heard, mut unheard) = (a.after("odd", at + 1), a.after("odd", at));
    assert_eq!((heard.u_steps(300), unheard.k_steps(300)), (0, 0));
    assert_eq!(heard.m_state_digest(), unheard.m_state_digest());
    assert_eq!((heard.k_digest(), heard.f5_digest()), (unheard.k_digest(), unheard.f5_digest()));
    println!("N0 (e): 300 steps heard and unheard end at {:016x}", heard.m_state_digest());
}

#[test]
fn f_names_over_the_most_are_refused() {
    let a = all();
    let mut m = Mirror::new_grown(&a.t, &a.l, &a.xmap, &a.map);
    assert_eq!(m.l_law(1, 0, a.h.get("lf1")), 0);
    assert_eq!((m.m_init_m(6, a.t.fnv1()), m.m_n()), (1, 1296));
    assert_eq!((m.u_start(2, -100.0, 100.0), m.u_why()), (-1, 3));
    let some = m.u_start(2, -100.0, 0.0);
    assert!((1..=NAMED as i32).contains(&some), "{some} waters are named");
    println!("N0 (f): 1,296 waters refused, {some} named");
}
