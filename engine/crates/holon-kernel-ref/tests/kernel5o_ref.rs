//! O0 of S5o (`engine/kernel/briefs/LOOKS.md`, brief 23): the referee's own checks of the looks and the beat, read
//! before any other S5o test.
//!
//! (a) `pins5o.json` is what this referee computes, and `one` holds S5z's own records of `box`; (b) the three parts'
//! forces add to the whole within 1e-9 kJ/mol/Å, and their powers to the whole's; (c) a part's force is the slope of
//! its own energy; (d) 40 beats walk back; (e) the level of a look stands still where the step's own reading does
//! not; (f) the third looks and the pick are this file's own sums over the powers.
//!
//! ```text
//! cargo test --release -p holon-kernel-ref --test kernel5o_ref -- --nocapture --test-threads=1
//! ```

use holon_kernel_ref::water5::law::{dimers, shape, Table5l};
use holon_kernel_ref::water5::{parse_table_wat, Mirror, Table5};
use holon_kernel_ref::water5l::Cell;
use holon_kernel_ref::water5o::*;
use holon_kernel_ref::water5x::{parse_map_wat, BOX, BOX_BATH};
use holon_kernel_ref::water5z::{self, hashes, Hashes, Tables};
use std::sync::OnceLock;

/// The gas constant, kJ/mol/K, by the law's own digits.
const K_B: f64 = 0.008_314_462_6;

fn kernel_file(name: &str) -> String {
    let path = format!("{}/../../kernel/{name}", env!("CARGO_MANIFEST_DIR"));
    std::fs::read_to_string(&path).unwrap_or_else(|e| panic!("{path}: {e}"))
}

struct All {
    t: Table5,
    l: Table5l,
    xmap: Vec<u8>,
    ymap: Vec<u8>,
    map: Vec<u8>,
    h: Hashes,
    /// The Mirror after its three fits, and 120 waters under law 4 after 0.4 ps in a bath, the bath off.
    m: Mirror,
    warm: Mirror,
}

impl All {
    fn tables(&self) -> Tables<'_> {
        (&self.t, &self.l, &self.xmap, &self.ymap, &self.map)
    }
}

fn all() -> &'static All {
    static A: OnceLock<All> = OnceLock::new();
    A.get_or_init(|| {
        let t = parse_table_wat(&kernel_file("src_s5/9a_table5.wat")).expect("9a_table5.wat parses");
        let l = Table5l::new(&t, shape(), &dimers());
        let xmap = parse_map_wat(&kernel_file("src_s5x/9y_map5x.wat"));
        let ymap = parse_map_wat(&kernel_file("src_s5y/9r_map5y.wat"));
        let map = parse_map_wat(&kernel_file("src_s5z/9u_map5z.wat"));
        let (h, m) = hashes((&t, &l, &xmap, &ymap, &map));
        let mut warm = m.clone();
        assert_eq!(warm.z_law(4, 0, h.get("lf4")), 0);
        let (nz, side, rise, head) = BOX;
        assert_eq!(warm.k_column(nz, side, rise, head, h.get("fnv")), 1);
        warm.m_set_bath(1, BOX_BATH.0, BOX_BATH.1);
        assert_eq!(warm.k_steps(160), 0);
        warm.m_set_bath(0, BOX_BATH.0, BOX_BATH.1);
        All { t, l, xmap, ymap, map, h, m, warm }
    })
}

/// The forces of the pass with three weights.
fn forces_of(m: &Mirror, w: [f64; 3]) -> Vec<[f64; 3]> {
    let mut m = m.clone();
    m.weighted_pass(w);
    m.f5()[..3 * m.m_n() as usize].to_vec()
}

#[test]
fn o0a_the_pins_are_this_referees() {
    let a = all();
    let runs = run_all(a.tables(), &a.h);
    assert!(pins_json(&a.h, &a.ymap, &a.map, &runs) == kernel_file("pins5o.json"), "pins5o.json differs");
    // the box of S5z under a beat of one
    let z = water5z::run("box", a.tables(), &a.h);
    let mut mine = runs[0].recs.clone();
    let steps = script("one", &a.ymap, &a.map);
    mine.remove(steps.iter().position(|s| s.name == "o_beat").expect("a beat of one"));
    let cut = |r: &Vec<Cell>| [&r[..Z_CELLS], &r[Z_CELLS + 16..]].concat();
    let mine: Vec<Vec<Cell>> = mine.iter().map(cut).collect();
    assert_eq!(format!("{mine:?}"), format!("{:?}", z.recs), "one is one");
    let count: usize = runs.iter().map(|r| r.recs.len()).sum();
    println!("O0a: {count} records, and S5z's {} of `box`", z.recs.len());
}

#[test]
fn o0b_the_parts_add_to_the_whole() {
    let w = &all().warm;
    let whole = w.f5();
    let parts = [[1.0, 0.0, 0.0], [0.0, 1.0, 0.0], [0.0, 0.0, 1.0]].map(|x| forces_of(w, x));
    let beat = forces_of(w, [1.0, 4.0, 2.0]);
    let (mut miss, mut miss_beat) = (0.0f64, 0.0f64);
    for s in 0..parts[0].len() {
        for c in 0..3 {
            let [n, f, t] = [0, 1, 2].map(|p| parts[p][s][c]);
            miss = miss.max((((n + f) + t) - whole[s][c]).abs());
            miss_beat = miss_beat.max(((n + (4.0 * f)) + (2.0 * t) - beat[s][c]).abs());
        }
    }
    let size = |v: &[[f64; 3]]| (v.iter().flatten().map(|x| x * x).sum::<f64>() / v.len() as f64).sqrt();
    println!("O0b: the parts miss the whole by {miss:.2e} kJ/mol/A at most, a beat's pushes by {miss_beat:.2e}");
    println!("     a site's near {:.1}, far {:.2}, third {:.2}", size(&parts[0]), size(&parts[1]), size(&parts[2]));
    assert!(miss < 1e-9 && miss_beat < 1e-9);
    assert!(parts.iter().all(|p| size(p) > 0.1));
}

/// A part's force against its own energy: two waters, whose third part is 0, across the band. The near part's energy
/// is `s u`, the far part's `(1 - s) u`, `s` this test's own switch and `u` the whole pass's potential.
#[test]
fn o0c_a_parts_force_is_its_energys_slope() {
    let a = all();
    let mut m = a.m.clone();
    assert_eq!(m.z_law(1, 0, a.h.get("lf1")), 0);
    let near = |m: &Mirror| {
        let (p, q) = (m.r5()[0], m.r5()[3]);
        let r2: f64 = (0..3).map(|c| (p[c] - q[c]).powi(2)).sum();
        let t = ((r2 - 20.25) / 10.0).clamp(0.0, 1.0);
        1.0 - 10.0 * t.powi(3) + 15.0 * t.powi(4) - 6.0 * t.powi(5)
    };
    let mut worst = 0.0f64;
    let mut seen = [0; 3];
    for shift in [0.0, 1.4, 1.8, 2.1, 2.4, 2.65, 3.5] {
        assert_eq!(m.l_dimer(holon_kernel_ref::water5x::BOND, 0.0, 0.0, shift, a.h.get("lfn")), 1);
        let s = near(&m);
        seen[if s == 1.0 { 0 } else if s == 0.0 { 2 } else { 1 }] += 1;
        for part in 0..2 {
            let energy = |m: &Mirror| {
                let mut m = m.clone();
                m.weighted_pass([1.0; 3]);
                m.m_e_pot() * if part == 0 { near(&m) } else { 1.0 - near(&m) }
            };
            let f = forces_of(&m, if part == 0 { [1.0, 0.0, 0.0] } else { [0.0, 1.0, 0.0] });
            for site in 0..6 {
                for c in 0..3 {
                    let at = |d: f64| {
                        let mut n = m.clone();
                        n.nudge(site, c, d);
                        energy(&n)
                    };
                    let h = 1e-4;
                    let slope = (8.0 * (at(h) - at(-h)) - (at(2.0 * h) - at(-2.0 * h))) / (12.0 * h);
                    worst = worst.max((slope + f[site][c]).abs());
                }
            }
        }
    }
    println!("O0c: a part's force is off its slope by {worst:.2e} kJ/mol/A at most; near, band, far {seen:?}");
    assert!(worst < 1e-6 && seen.iter().all(|&n| n > 0));
}

#[test]
fn o0d_the_beat_walks_back() {
    for (law, h) in LAWS {
        let mut m = all().warm.clone();
        if law != 4 {
            m = all().m.clone();
            assert_eq!(m.z_law(law, 0, all().h.get(h)), 0);
            let (nz, side, rise, head) = BOX;
            assert_eq!(m.k_column(nz, side, rise, head, all().h.get("fnv")), 1);
            m.m_set_bath(1, BOX_BATH.0, BOX_BATH.1);
            m.k_steps(160);
            m.m_set_bath(0, BOX_BATH.0, BOX_BATH.1);
        }
        for (steps, looks) in [(3, 3), (4, 2), (2, 1)] {
            let mut m = m.clone();
            let tau = 0.01 / f64::from(steps);
            assert_eq!(m.o_beat(tau, steps, looks), 0);
            let from = m.r5().to_vec();
            assert_eq!(m.o_beats(40), 0);
            let mut far = 0.0f64;
            let most = |m: &Mirror| {
                let d = |s: usize| (0..3).map(|c| (m.r5()[s][c] - from[s][c]).powi(2)).sum::<f64>().sqrt();
                (0..3 * m.m_n() as usize).map(d).fold(0.0, f64::max)
            };
            far = far.max(most(&m));
            m.turn(tau);
            assert_eq!(m.o_beats(40), 0);
            let miss = most(&m);
            println!("O0d: law {law}, {steps} steps and {looks} looks: {far:.2} A out, back within {miss:.2e} A");
            assert!(miss < 1e-6 && far > 0.1);
        }
    }
}

fn noise(v: &[f64]) -> f64 {
    let n = v.len() as f64;
    let (mt, mv) = ((n - 1.0) / 2.0, v.iter().sum::<f64>() / n);
    let (mut a, mut b) = (0.0, 0.0);
    for (i, x) in v.iter().enumerate() {
        a += (i as f64 - mt).powi(2);
        b += (i as f64 - mt) * (x - mv);
    }
    let left = |(i, x): (usize, &f64)| (x - mv - (b / a) * (i as f64 - mt)).powi(2);
    (v.iter().enumerate().map(left).sum::<f64>() / n).sqrt()
}

#[test]
fn o0e_the_level_stands() {
    let mut m = all().warm.clone();
    let n = f64::from(m.m_n());
    let read = |m: &mut Mirror, steps: i32, count: usize| {
        let (mut l, mut e) = (Vec::new(), Vec::new());
        for _ in 0..count {
            m.m_advance(steps);
            l.push(1e3 * m.o_level() / n);
            e.push(1e3 * m.m_energy() / n);
        }
        (l, e)
    };
    let (l, e) = read(&mut m, 1, 200);
    let (nl, ne) = (noise(&l), noise(&e));
    println!("O0e: 0.5 ps at clocks of one, J/mol a molecule: the level's noise {nl:.1}, the step's {ne:.1}");
    assert!(nl < ne / 5.0);
    // the change to a beat of 10 fs moves the level little beside the noise of either walk
    let before = l[150..].iter().sum::<f64>() / 50.0;
    assert_eq!(m.o_beat(0.01 / 3.0, 3, 3), 0);
    let (l, _) = read(&mut m, 3, 50);
    let after = l.iter().sum::<f64>() / 50.0;
    println!("     then 0.5 ps at 10 fs in 3: noise {:.1}, the mean moved by {:.1}", noise(&l), after - before);
    assert!((after - before).abs() < 100.0);
}

#[test]
fn o0f_the_thirds_and_the_pick() {
    let mut m = all().warm.clone();
    assert_eq!(m.o_beat(LOOK_STEP, 1, 1), 0);
    assert_eq!(m.o_look(), 0);
    let mut whole = 0.0f64;
    let (mut p, mut t): (Vec<Vec<f64>>, Vec<f64>) = (vec![Vec::new(); 3], Vec::new());
    let mut last = m.v5().to_vec();
    for q in 0..440 {
        let f = m.f5().to_vec();
        m.m_advance(1);
        // the whole's power by this file's own sum
        let v = m.v5().to_vec();
        assert_eq!(m.o_look(), q + 1);
        let sum: f64 = (0..3).map(|k| m.o_power(k, q)).sum();
        let site = |s: usize| (0..3).map(|c| f[s][c] * 0.5 * (v[s][c] + last[s][c])).sum::<f64>();
        let own: f64 = (0..3 * m.m_n() as usize).map(site).sum();
        whole = whole.max((own - sum).abs());
        last = v;
        (0..3).for_each(|k| p[k].push(m.o_power(k as i32, q)));
        t.push(m.o_power(4, q));
    }
    println!("O0f: the parts' powers miss the whole's by {whole:.2e} kJ/mol/ps at most");
    assert!(whole < 1e-6);
    let n = f64::from(m.m_n());
    let third = |k: usize, d: usize| {
        let v = &p[k];
        let z: Vec<f64> = (0..v.len() - 2 * d).map(|q| (v[q] - 2.0 * v[q + d] + v[q + 2 * d]).powi(2)).collect();
        d as f64 * LOOK_STEP / 2.0 * (z.iter().sum::<f64>() / z.len() as f64).sqrt() / n
    };
    for d in 1..9 {
        let v: Vec<f64> = (0..3).map(|k| third(k, d)).collect();
        let [a, b, c] = [0, 1, 2].map(|k| 1e3 * v[k]);
        println!("     {:4.1} fs: near {a:.2}, far {b:.3}, third {c:.2} J/mol", 2.5 * d as f64);
        for k in 0..3 {
            let mine = m.o_third(k as i32, d as i32);
            assert!((mine / v[k] - 1.0).abs() < 1e-12, "{k} {d}: {mine} {}", v[k]);
        }
    }
    let look = |k: usize, x: f64| match x {
        x if x < 1.0 => third(k, 1) * x,
        _ => third(k, x as usize) * (x / x.trunc()).powi(3),
    };
    let e = K_B * (t.iter().sum::<f64>() / t.len() as f64) / n.sqrt();
    // a beat of `b` times 2.5 fs in `s` steps with `j` looks: its looks in squares, and those of the parts that beat
    let far = |b: i32| look(1, f64::from(b));
    let whole = |b: i32, s: i32, j: i32| {
        let near = look(0, f64::from(b) / f64::from(s));
        (near.powi(2) + look(2, f64::from(b) / f64::from(j)).powi(2) + far(b).powi(2)).sqrt()
    };
    let beats = |b: i32, j: i32| look(2, f64::from(b) / f64::from(j)).hypot(far(b));
    let top = 1 << [2, 4, 8].into_iter().take_while(|&b| far(b) < e / 16.0).count();
    let mut choice = None;
    for b in [8, 4, 2, 1].into_iter().filter(|&b| b <= top) {
        let steps = (1..=8).filter(|&s| b * 5 > s && b <= 4 * s).find(|&s| whole(b, s, s) < e / 6.0);
        if let (None, Some(s)) = (choice, steps) {
            let fits = |j: &i32| s % j == 0 && (*j == s || (whole(b, s, *j) < e / 6.0 && beats(b, *j) < e / 16.0));
            choice = (1..=s).find(fits).map(|j| (b, s, j));
        }
    }
    let (b, s, j) = choice.expect("a choice stands");
    assert_eq!(m.o_pick(), s);
    let r = record(&m, Cell::Int(0), holon_kernel_ref::water5x::Reads::Plain);
    let at = |name: &str| r[fields().iter().position(|x| *x == name).unwrap()].clone();
    assert_eq!(format!("{:?}", [at("m"), at("j")]), format!("{:?}", [s, j].map(|x| Cell::Int(x.into()))));
    println!("     the pick: {} fs in {s} steps and {j} looks, e {:.1} J/mol", 2.5 * f64::from(b), 1e3 * e);
}
