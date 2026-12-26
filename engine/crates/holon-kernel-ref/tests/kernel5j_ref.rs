//! J0 and J1 of S5j (`engine/kernel/briefs/JOINED.md`, brief 18): the referee's own checks of law 5, read before any
//! other S5j test.
//!
//! (a) `pins5j.json` is what this referee computes, and its `refuse` meets every code of `seat5.rs`, 14; (b) J1:
//! S5z's maps in law 5's head give `pins5z.json`'s own records of `fit`, `lay`, `box` and `back` by bits; (c) under
//! law 5 the force on every site is the energy's slope; (d) the sheets' table is the integral of what the switch
//! leaves out, and the push on the slabs is their energy's slope; (e) the second fit adds to the first, and the same
//! words give the same numbers twice; (f) the clouds' own energy is the plain sum over the three charges.
//!
//! ```text
//! cargo test --release -p holon-kernel-ref --test kernel5j_ref -- --nocapture --test-threads=1
//! ```

use holon_kernel_ref::nucleus3::fnv_bytes;
use holon_kernel_ref::water5::law::{dimers, shape, Record, Table5l};
use holon_kernel_ref::water5::poly5::COL_POLY;
use holon_kernel_ref::water5::seat5::*;
use holon_kernel_ref::water5::sum5::{COL_SUM, MATRIX};
use holon_kernel_ref::water5::{parse_table_wat, Mirror, Table5};
use holon_kernel_ref::water5j::*;
use holon_kernel_ref::water5l::Cell;
use holon_kernel_ref::water5x::{parse_map_wat, BOX};
use holon_kernel_ref::water5z::{cell_json, rows, Hashes, Tables};
use std::sync::OnceLock;

fn kernel_file(name: &str) -> String {
    let path = format!("{}/../../kernel/{name}", env!("CARGO_MANIFEST_DIR"));
    std::fs::read_to_string(&path).unwrap_or_else(|e| panic!("{path}: {e}"))
}

/// The tables, the older maps, the hashes, and the Mirrors after the fits of the module's own maps and of the wide
/// ones.
struct All {
    t: Table5,
    l: Table5l,
    xmap: Vec<u8>,
    ymap: Vec<u8>,
    map: Vec<u8>,
    w: Wide,
    h: Hashes,
    m: Mirror,
    wide: Mirror,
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
        let [xmap, ymap, map] = ["src_s5x/9y_map5x.wat", "src_s5y/9r_map5y.wat", "src_s5z/9u_map5z.wat"]
            .map(|f| parse_map_wat(&kernel_file(f)));
        let (ymap, map) = older_maps(&l, &ymap, &map);
        let own = ["src_s5j/9r_map5j.wat", "src_s5j/9u_map5j.wat"].map(|f| parse_map_wat(&kernel_file(f)));
        let w = Wide::read(&kernel_file("pins5j.json"), own);
        let (h, m, wide) = hashes((&t, &l, &xmap, &ymap, &map), &w);
        All { t, l, xmap, ymap, map, w, h, m, wide }
    })
}

fn field(name: &str) -> usize {
    fields().iter().position(|x| *x == name).expect("a field")
}

/// A record's words, as the pins write them.
fn text(r: &[Cell]) -> String {
    format!("[{}]", r.iter().map(cell_json).collect::<Vec<_>>().join(","))
}

/// The lines of a script's records in a pins file.
fn records<'a>(pins: &'a str, name: &str) -> Vec<&'a str> {
    let at = pins.find("\"scripts\":{").expect("the pins have scripts");
    let key = format!("\"{name}\":[\n");
    let from = at + pins[at..].find(&key).expect("the pins have the script") + key.len();
    let to = from + pins[from..].find("]]").expect("a script ends") + 1;
    pins[from..to].split(",\n").collect()
}

#[test]
fn j0a_the_pins_are_what_this_referee_computes() {
    if cfg!(debug_assertions) {
        println!("the pins are the release build's: not read under debug");
        return;
    }
    let s = all();
    let runs = run_all(s.tables(), &s.h, &s.w);
    let met = |f: &str| -> std::collections::BTreeSet<String> {
        runs.iter().find(|r| r.name == "refuse").expect("a script").recs.iter().map(|r| cell_json(&r[field(f)])).collect()
    };
    let (z, y) = (met("z_why"), met("y_why"));
    println!("J0 (a): refuse meets the codes {z:?} of z_why and {y:?} of y_why");
    for code in ["2", "3", "4", "6", "7", "8", "9", "10"] {
        assert!(z.contains(code), "z_why {code}");
    }
    assert!(["3", "6", "7", "8"].iter().all(|c| y.contains(*c)));
    let mine = pins_json(&s.h, &s.m, &s.wide, s.tables(), &s.w, &runs);
    assert!(mine == kernel_file("pins5j.json"), "kernel/pins5j.json is not what this referee computes");
    println!("J0 (a): pins5j.json, {} records, by bits", runs.iter().map(|r| r.recs.len()).sum::<usize>());
}

#[test]
fn j1_law_4_comes_back() {
    let s = all();
    let pins = kernel_file("pins5z.json");
    for r in run_back(s.tables(), &s.h, &s.w) {
        let theirs = records(&pins, &r.name);
        assert_eq!(r.recs.len(), theirs.len(), "{}", r.name);
        for (i, (mine, theirs)) in r.recs.iter().zip(&theirs).enumerate() {
            assert_eq!(&text(&of_z(mine)), theirs, "{} record {i}", r.name);
        }
        println!("J1: {}: {} records are S5z's by bits", r.name, theirs.len());
    }
}

// ------------------------------------------------------------------------------------------- (c)

/// The wide Mirror under law 5 less the columns `off`.
fn five(off: i32) -> Mirror {
    let s = all();
    let mut m = s.wide.clone();
    m.m_boot();
    assert_eq!(m.z_law(5, off, s.h.get("wf5")), 0);
    m
}

#[test]
fn j0c_the_force_is_the_slope() {
    let s = all();
    let unit = Record::read(&s.wide.laws.bank[REC5..]).unit_l;
    let step = 1.0e-3;
    for off in [0, COL_CLOUD, COL_SEAT] {
        let mut m = five(off);
        let (mut most, mut top, mut sum) = (0.0f64, 0.0f64, 0.0f64);
        for i in (0..rows(&s.w.triples)).step_by(33) {
            // as it stands, and with the third water drawn out until its oxygen is 13 bohr from the first's
            for drawn in [false, true] {
                let at = HEAD + 256 * i as usize;
                let word = |k: usize| f64::from_le_bytes(s.w.triples[at + 8 * k..][..8].try_into().unwrap());
                let mut x: Vec<f64> = (0..27).map(word).collect();
                if drawn {
                    let d: Vec<f64> = (0..3).map(|c| x[18 + c] - x[c]).collect();
                    let r = d.iter().map(|x| x * x).sum::<f64>().sqrt();
                    (0..9).for_each(|k| x[18 + k] += d[k % 3] * (13.0 / r - 1.0));
                }
                let mut energy = |k: usize, by: f64| {
                    let mut y = x.clone();
                    y[k] += by * step;
                    for (k, y) in y.iter().enumerate() {
                        m.sum.map[at + 8 * k..][..8].copy_from_slice(&y.to_le_bytes());
                    }
                    assert_eq!(m.z_lay(i), 1);
                    (m.m_e_pot(), m.f5()[..9].concat())
                };
                let (_, f) = energy(0, 0.0);
                for c in 0..3 {
                    sum = sum.max((0..9).map(|k| f[3 * k + c]).sum::<f64>().abs());
                }
                for k in 0..27 {
                    let [a, b, c, d] = [1.0, -1.0, 2.0, -2.0].map(|by| energy(k, by).0);
                    let slope = -(8.0 * (a - b) - (c - d)) / (12.0 * step * unit);
                    most = most.max((slope - f[k]).abs());
                    top = top.max(f[k].abs());
                }
            }
        }
        println!("J0 (c): less the columns {off} the force is the slope within {most:.1e} of {top:.1e} kJ/mol a Å,");
        println!("J0 (c): and the nine forces of a triple sum to {sum:.1e}");
        assert!(most <= 1.0e-9 * top.max(1.0e3) && sum <= 1.0e-9);
    }
}

// ------------------------------------------------------------------------------------------- (d)

#[test]
fn j0d_the_sheets() {
    let s = all();
    let r = Record::read(&s.wide.laws.bank[REC5..]);
    let l = r.unit_l;
    let p0 = 58.0 * r.unit_e * l.powi(6);
    let (on, cut) = (12.0 * l, 14.0 * l);
    let table = table([p0, 0.0, 0.0, 0.0, on, cut]);
    // an even sheet at the height h by Simpson's rule over v = 1 / R² to 1 / h²
    let left = |v: f64| {
        let t = ((1.0 / (on * on) - v) / (1.0 / (on * on) - 1.0 / (cut * cut))).clamp(0.0, 1.0);
        v * t.powi(3) * (10.0 - 15.0 * t + 6.0 * t * t)
    };
    let mut most = 0.0f64;
    for k in 0..120usize {
        let h = 0.25 * k as f64;
        let to = if k == 0 { 1.0 / (on * on) } else { (1.0 / (h * h)).min(1.0 / (on * on)) };
        let n = 20_000;
        let share = |i: usize| if i == 0 || i == n { 1.0 } else { [2.0, 4.0][i % 2] };
        let part = |i: usize| left(to * i as f64 / n as f64) * share(i);
        let theirs = -0.5 * p0 * (0..=n).map(part).sum::<f64>() * to / (3.0 * n as f64);
        most = most.max((table[POINTS + k] - theirs).abs() / table[POINTS].abs());
        assert_eq!(table[POINTS + k].to_bits(), table[POINTS - k].to_bits());
    }
    println!("J0 (d): the sheets' table is the integral within {most:.1e} of its greatest");
    assert!(most <= 1.0e-8);
    // the far pull alone, three slabs: the slope of the energy as the slabs part, and the pushes' own sum
    let off = 1 | 4 | 8 | 16 | COL_POLY | COL_SUM | COL_SEAT | COL_CLOUD;
    let mut m = five(off);
    let mut lay = |rise: f64| {
        m.m_boot();
        assert_eq!(m.k_column(3, BOX.1, rise, BOX.3, s.h.get("fnv")), 1);
        // the bench's column stretches with its rise: an oxygen's height is its own number of rises
        let push = (0..360).map(|i| m.f5()[3 * i][2] * m.r5()[3 * i][2] / rise).sum::<f64>();
        (m.m_e_pot(), push, m.j_sheet(), m.f5()[..1080].iter().map(|f| f[2]).sum::<f64>())
    };
    for rise in [10.22, 13.0, 20.0] {
        // the sheets' shares have a slope with corners, one a half cell: a short step meets few
        let step = 1.0e-4;
        let [a, b, c, d] = [1.0, -1.0, 2.0, -2.0].map(|k| lay(rise + k * step).0);
        let slope = -(8.0 * (a - b) - (c - d)) / (12.0 * step);
        let (e, push, sheet, all) = lay(rise);
        println!("J0 (d): rise {rise}: {e:.3} kJ/mol, the sheets' {sheet:.3}; the push {push:.9}, the slope");
        println!("J0 (d): {slope:.9} kJ/mol a Å; the pushes sum to {all:.1e}");
        assert!((push - slope).abs() <= 1.0e-6 * push.abs().max(1.0));
    }
}

// ------------------------------------------------------------------------------------------- (e)

#[test]
fn j0e_the_second_fit_adds() {
    let s = all();
    // no bending in either head; every row's second word its first
    let (mut pairs, mut once) = (s.w.pairs.clone(), s.w.triples.clone());
    for b in [&mut pairs, &mut once] {
        b[16..40].fill(0);
    }
    let n = rows(&once);
    let mut twice = once.clone();
    for i in 0..n as usize {
        let at = HEAD + 256 * i;
        let first: [u8; 8] = once[at + 216..at + 224].try_into().unwrap();
        once[at + 228..at + 232].fill(0);
        twice[at + 228..at + 232].copy_from_slice(&1i32.to_le_bytes());
        twice[at + 232..at + 240].copy_from_slice(&first);
    }
    let numbers = |map: &[u8]| {
        let mut m = Mirror::new_joined(&s.t, &s.l, &s.xmap, &pairs, map);
        assert_eq!(m.x_fit(s.h.get("fx")), 0);
        assert_eq!(m.y_fit(rows(&pairs), fnv_bytes(&pairs)), 0);
        assert_eq!(m.z_fit(n, fnv_bytes(map)), 0, "code {}", m.z_why());
        (0..MATRIX as i32).map(|j| m.z_number(j)).collect::<Vec<_>>()
    };
    let (a, b) = (numbers(&once), numbers(&twice));
    assert!(a.iter().zip(&b).all(|(a, b)| (a + a).to_bits() == b.to_bits() || (*a == 0.0 && *b == 0.0)));
    println!("J0 (e): the words given twice give the {} numbers twice, by bits", a.len());
}

// ------------------------------------------------------------------------------------------- (f)

#[test]
fn j0f_the_clouds_own_energy() {
    let s = all();
    let mut m = s.wide.clone();
    assert_eq!(m.z_law(5, 0, s.h.get("wf5")), 0);
    let b = &s.w.pairs;
    let h = Head::read(b);
    let r = Record::read(&m.laws.bank[REC5..]);
    let at = [[0.0, h.d], [h.arm * h.sine, h.arm * h.cosine], [-h.arm * h.sine, h.arm * h.cosine]];
    let charge = [-2.0 * h.q, h.q, h.q];
    let g = |x: f64| (2.1875 - 2.1875 * x * x + 1.3125 * x.powi(4) - 0.3125 * x.powi(6)) / 14.0;
    let mut e = 0.0;
    for i in 0..3 {
        for j in 0..3 {
            let d = ((at[i][0] - at[j][0]) as f64).hypot(at[i][1] - at[j][1]);
            e -= 0.5 * charge[i] * charge[j] * g(d / 14.0) * r.unit_e;
        }
    }
    println!("J0 (f): the clouds' own energy is {:.6} kJ/mol a molecule, {e:.6} by the plain sum", m.j_own());
    assert!((m.j_own() - e).abs() <= 1.0e-9 * e.abs());
}
