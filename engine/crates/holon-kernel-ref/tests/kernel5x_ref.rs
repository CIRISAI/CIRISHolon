//! T0 of S5x (`engine/kernel/briefs/CROSSING.md`, brief 13): the referee's own checks of the crossing, read before
//! any other S5x test.
//!
//! (a) `pins5x.json` is what this referee computes, and the law laid back after law 2 is the law's own pins; (b) the
//! fit's numbers are the engine record's; (c) at the record's 65 pairs the crossing is `served.json`'s `ct_table`,
//! the columns without the field are its `served_seam` at the fit's two amplitudes of the contacts, and all seven are
//! its total once the field's cut is taken out; (d) the term is the engine's `serve_blend`, energy and force, with
//! the host's exponential on both sides.
//!
//! (b) and (c) hold the fit to the engine's record on either map (`x_source`). On the engine's own pairs the bars are
//! its print's. The kernel's own pairs stand within 1.6e-10 hartree of the engine's, where both solves stop, and the
//! walls and the contacts answer such a change by 4e-7 of themselves: their bars are set over that.
//!
//! ```text
//! cargo test --release -p holon-kernel-ref --test kernel5x_ref -- --nocapture --test-threads=1
//! ```

use holon_kernel_ref::water5::cross::*;
use holon_kernel_ref::water5::law::*;
use holon_kernel_ref::water5::{parse_table_wat, Mirror, Table5};
use holon_kernel_ref::water5l::{self, Cell};
use holon_kernel_ref::water5x::*;
use holon_render::seam::{ct_coords, ct_pair_contacts, CtTable, SeamModel};
use std::sync::OnceLock;

fn release() -> bool {
    !cfg!(debug_assertions)
}

fn read(path: String) -> String {
    std::fs::read_to_string(&path).unwrap_or_else(|e| panic!("{path}: {e}"))
}
fn kernel_file(name: &str) -> String {
    read(format!("{}/../../kernel/{name}", env!("CARGO_MANIFEST_DIR")))
}
fn record_file(name: &str) -> String {
    read(format!("{}/../../../conformance/water_observatory/{name}", env!("CARGO_MANIFEST_DIR")))
}

/// The number after the first `"key":`.
fn number(text: &str, key: &str) -> f64 {
    let k = format!("\"{key}\":");
    let rest = text[text.find(&k).unwrap_or_else(|| panic!("no key {key}")) + k.len()..].trim_start();
    let end = rest.find(|c: char| !(c.is_ascii_digit() || "+-.eE".contains(c))).unwrap_or(rest.len());
    rest[..end].parse().unwrap_or_else(|e| panic!("{key}: {e}"))
}

/// The boot image, the law's tables, the map, the hashes and the Mirror after its fit.
struct Tables {
    t: Table5,
    l: Table5l,
    map: Vec<u8>,
    dimers: Vec<Dimer>,
    h: Hashes,
    m: Mirror,
}

fn tables() -> &'static Tables {
    static T: OnceLock<Tables> = OnceLock::new();
    T.get_or_init(|| {
        let t = parse_table_wat(&kernel_file("src_s5/9a_table5.wat")).expect("9a_table5.wat parses");
        let dimers = dimers();
        let l = Table5l::new(&t, shape(), &dimers);
        let map = parse_map_wat(&kernel_file("src_s5x/9y_map5x.wat"));
        let (h, m) = hashes(&t, &l, &map);
        Tables { t, l, map, dimers, h, m }
    })
}

// ---------------------------------------------------------------------------------------------- (a)

#[test]
fn t0a_the_pins_are_what_this_referee_computes() {
    if !release() {
        println!("the pins are the release build's: not read under debug");
        return;
    }
    let s = tables();
    let runs = run_all((&s.t, &s.l, &s.map), &s.h);
    let refuse = &runs[6].recs;
    // `x_refusals`, and the law's own count, whose calls `x_law` and `l_dimer` make
    assert_eq!((&refuse.last().unwrap()[20], &refuse.last().unwrap()[8]), (&Cell::Int(8), &Cell::Int(21)));
    // the law's own script `law0` ends in the seven calls that `back` ends in
    let (back, law0) = (&runs[5].recs, water5l::run("law0", &s.t, &s.l).recs);
    for (mine, its) in back.iter().rev().zip(law0.iter().rev()).take(7) {
        assert_eq!(mine[..LAW_CELLS], its[..LAW_CELLS], "law 0 after law 2 is not law 0");
    }
    let pins = pins_json(&s.h, &s.m, &runs);
    assert!(kernel_file("pins5x.json") == pins, "pins5x.json is not what this referee computes");
    let n: usize = runs.iter().map(|r| r.recs.len()).sum();
    println!("T0 (a): pins5x.json is what this referee computes, {n} records; law 0 after law 2 is the law's own");
}

// ---------------------------------------------------------------------------------------------- (b)

#[test]
fn t0b_the_fit_is_the_records() {
    let s = tables();
    let (wall, table, beta) =
        (record_file("ct3/wall_ct3.json"), record_file("ct3/ct_table.json"), record_file("ct3/smooth/beta.json"));
    let w = |k: &str| number(&wall, k);
    // a constant of the fit, the record's, and the most they differ by, as a part of the record's: on the engine's
    // pairs, then on the kernel's own. The coordinates are printed to 1e-10 bohr, and the engine finds a contact's
    // amplitude by bisection to 1e-6 of itself
    let own = s.m.x_source() as usize;
    let lines = [
        (0, "the wall O-O, a", w("a"), [1.0e-8, 1.0e-6]),
        (1, "its rate", w("b"), [1.0e-12; 2]),
        (2, "the wall H-O, a", w("a_oh"), [1.0e-8, 1.0e-6]),
        (3, "its rate", w("b_oh"), [1.0e-12; 2]),
        (4, "the wall H-H, a", w("a_hh"), [1.0e-8, 1.0e-6]),
        (5, "its rate", w("b_hh"), [1.0e-12; 2]),
        (6, "the least distance O-O", w("r_min_oo"), [1.0e-10; 2]),
        (7, "the least distance H-O", w("r_min_oh"), [1.0e-10; 2]),
        (8, "the least distance H-H", w("r_min_hh"), [1.0e-10; 2]),
        (10, "c0", number(&table, "c0_per_bohr"), [1.0e-12; 2]),
        (13, "the sites", number(&table, "knots"), [0.0; 2]),
        (14, "the largest spread", number(&beta, "resolution_floor_hartree"), [1.0e-9, 1.0e-7]),
        (15, "the contact H-O, p", w("p"), [1.0e-6, 2.0e-6]),
        (16, "its rate", w("c"), [1.0e-12; 2]),
        // it answers the H-O amplitude in one least square: a part of that one's moves it by 3.5 parts of its own
        (17, "the contact H-H, p", w("p_hh"), [3.5e-6, 7.0e-6]),
        (18, "its rate", w("c_hh"), [1.0e-12; 2]),
        (24, "beta", number(&beta, "beta_per_bohr"), [1.0e-9, 1.0e-7]),
    ];
    for (k, name, theirs, bars) in lines {
        let (mine, bar) = (s.m.x_const(k), bars[own]);
        let off = (mine / theirs - 1.0).abs();
        println!("T0 (b): {name}: {mine:.13e}, the record's {theirs:.13e}, {off:.1e} of it apart");
        assert!(off <= bar, "{name}: {mine:e} against {theirs:e}, over {bar:e}");
    }
    // the pair that sets the rate
    let node = beta.split("\"beta_binding_node\": \"").nth(1).expect("the binding node").split('"').next().unwrap();
    assert_eq!(s.dimers[s.m.x_const(25) as usize].name, node);
    // each of the record's sites is one of the table's, and the spline is its value there
    let x = XTab::read(&s.m.cross.tab);
    let (mut apart, mut miss, mut taken) = (0.0f64, 0.0f64, [false; 64]);
    for site in table.split("{\"site\":").skip(1) {
        let y = ["r", "cos_theta_d", "u_dot_b", "q"].map(|k| number(site, k));
        let far = |i: usize| (0..4).map(|j| (x.lo[j] + x.rng[j] * x.x[j][i] - y[j]).abs()).fold(0.0, f64::max);
        let i = (0..x.n).min_by(|&a, &b| far(a).total_cmp(&far(b))).unwrap();
        assert!(!taken[i], "two of the record's sites are site {i}");
        taken[i] = true;
        apart = apart.max(far(i));
        miss = miss.max((spline(&x, y) - number(site, "e_ct")).abs());
    }
    assert_eq!(taken.iter().filter(|&&on| on).count(), x.n);
    println!("T0 (b): the {} sites are the record's within {apart:.1e}, their values within {miss:.1e} hartree", x.n);
    assert!(apart <= 1.0e-9 && miss <= [1.0e-11, 1.0e-9][own]);
}

/// The table's energy at four coordinates (hartree), the test's own reading of the spline.
fn spline(x: &XTab, y: [f64; 4]) -> f64 {
    let ys: Vec<f64> = (0..4).map(|j| (y[j] - x.lo[j]) / x.rng[j]).collect();
    let mut s = x.tail[0] + (0..4).map(|j| x.tail[1 + j] * ys[j]).sum::<f64>();
    for i in 0..x.n {
        let d2: f64 = (0..4).map(|j| (ys[j] - x.x[j][i]) * (ys[j] - x.x[j][i])).sum();
        s += x.w[i] * d2 * d2.sqrt();
    }
    -s * (-x.c0 * y[0]).exp()
}

// ---------------------------------------------------------------------------------------------- (c)

#[test]
fn t0c_the_65_pairs() {
    let s = tables();
    let served = record_file("compare0/served.json");
    let rows: Vec<&str> = served.split("{\"node\": \"").skip(1).collect();
    assert_eq!(rows.len(), DIMERS);
    let mut m = s.m.clone();
    m.laws.nodes[4..8].copy_from_slice(&2i32.to_le_bytes());
    let unit = Record::read(&m.laws.bank[REC2..]).unit_e;
    // the record reads the shortest contact alone; bit 0 leaves the field out
    let mut energy = |off: i32, k: usize| {
        m.m_boot();
        assert_eq!(m.x_law(2, off, s.h.lf2), 0);
        assert_eq!(m.l_dimer(k as i32, 0.0, 0.0, 0.0, s.h.lfn2), 1);
        (m.m_e_pot() / unit, m.x_pair(k as i32))
    };
    let r2 = Record::read(&s.m.laws.bank[REC2..]);
    // the engine finds the contacts' amplitudes by bisection to 1e-6: the record's prints at the fit's own two
    let wall = record_file("ct3/wall_ct3.json");
    let (ho, hh) = (s.m.x_const(15) / number(&wall, "p") - 1.0, s.m.x_const(17) / number(&wall, "p_hh") - 1.0);
    let (mut pair, mut alone, mut seam, mut total) = (0.0f64, 0.0f64, 0.0f64, 0.0f64);
    let (mut cut, mut amplitudes) = (0.0f64, 0.0f64);
    for (k, row) in rows.iter().enumerate() {
        let ct = number(row, "ct_table");
        let (crossing, own) = energy(125 + OFF_ARGMIN, k);
        pair = pair.max((own - ct).abs());
        alone = alone.max((crossing - ct).abs());
        let moved = number(row, "contact_ho") * ho + number(row, "contact_hh") * hh;
        amplitudes = amplitudes.max(moved.abs());
        seam = seam.max((energy(1 + OFF_ARGMIN, k).0 - moved - number(row, "served_seam")).abs());
        // the record's field has no cut and stands against the acceptor 40 bohr on along x; the module's is the
        // shifted force of LAW.md
        let sites = &s.dimers[k].sites;
        let q = [r2.q0, r2.q1, r2.q1];
        let mut field = 0.0;
        for a in 0..3 {
            for b in 0..3 {
                let far = |by: f64| {
                    let d = [0, 1, 2].map(|x| sites[a][x] - sites[3 + b][x] - [by, 0.0, 0.0][x]);
                    d.iter().map(|x| x * x).sum::<f64>().sqrt()
                };
                let (r, rc) = (far(0.0), r2.rc);
                let its = if r < rc { 1.0 / r - 1.0 / rc + (r - rc) / (rc * rc) } else { 0.0 };
                field += q[a] * q[b] * (its - (1.0 / r - 1.0 / far(40.0)));
            }
        }
        cut = cut.max(field.abs());
        total = total.max((energy(OFF_ARGMIN, k).0 - field - moved - number(row, "served_total")).abs());
    }
    println!("T0 (c): the 65 pairs, in hartree. x_pair is ct_table within {pair:.1e}, the crossing alone in the");
    println!("T0 (c): pass within {alone:.1e}. The columns without the field are served_seam within {seam:.1e}, and");
    println!("T0 (c): all seven served_total within {total:.1e}, once two known parts are out: the contacts'");
    println!("T0 (c): amplitudes, which move a pair by {amplitudes:.1e} at the most, and the field's cut, {cut:.1e}");
    let (crossing, columns) = [(1.0e-11, 1.0e-10), (1.0e-9, 1.0e-8)][s.m.x_source() as usize];
    assert!(pair <= crossing && alone <= crossing, "the crossing");
    assert!(seam <= columns && total <= columns, "the columns");
}

// ---------------------------------------------------------------------------------------------- (d)

/// The splitmix64 stream, in [0, 1).
struct Rng(u64);
impl Rng {
    fn u(&mut self) -> f64 {
        self.0 = self.0.wrapping_add(0x9e37_79b9_7f4a_7c15);
        let mut z = self.0;
        z = (z ^ (z >> 30)).wrapping_mul(0xbf58_476d_1ce4_e5b9);
        z = (z ^ (z >> 27)).wrapping_mul(0x94d0_49bb_1331_11eb);
        ((z ^ (z >> 31)) >> 11) as f64 / (1u64 << 53) as f64
    }
    /// A point of the ball of radius 1, in `N` directions, away from its centre.
    fn ball<const N: usize>(&mut self) -> [f64; N] {
        loop {
            let v = [(); N].map(|_| 2.0 * self.u() - 1.0);
            let n: f64 = v.iter().map(|x| x * x).sum();
            if n < 1.0 && n > 0.01 {
                return v.map(|x| x / n.sqrt());
            }
        }
    }
    /// Record 1's molecule with its oxygen at `o`, turned at chance.
    fn water(&mut self, s: &Shape, o: [f64; 3]) -> Sites {
        let [w, x, y, z] = self.ball::<4>();
        let turn = [
            [1.0 - 2.0 * (y * y + z * z), 2.0 * (x * y - w * z), 2.0 * (x * z + w * y)],
            [2.0 * (x * y + w * z), 1.0 - 2.0 * (x * x + z * z), 2.0 * (y * z - w * x)],
            [2.0 * (x * z - w * y), 2.0 * (y * z + w * x), 1.0 - 2.0 * (x * x + y * y)],
        ];
        let at = |v: [f64; 3]| [0, 1, 2].map(|i| o[i] + (0..3).map(|j| turn[i][j] * v[j]).sum::<f64>());
        [o, at([s.arm * s.sine, 0.0, s.arm * s.cosine]), at([-s.arm * s.sine, 0.0, s.arm * s.cosine])]
    }
}

/// The sites of the four contacts among a pair's six, in `ct_pair_contacts`' order.
const PLACES: [[usize; 5]; 4] = [[1, 3, 0, 4, 5], [2, 3, 0, 4, 5], [4, 0, 3, 1, 2], [5, 0, 3, 1, 2]];

/// The engine's energy and force on the six sites: `serve_blend`, or the shortest contact alone under the switch, as
/// its own argmin serves it.
fn engine(c: &CtTable, model: &SeamModel, argmin: bool, a: &Sites, b: &Sites) -> (f64, [[f64; 3]; 6]) {
    let pts = ct_pair_contacts(a[0], [a[1], a[2]], b[0], [b[1], b[2]]);
    let mut f = [[0.0; 3]; 6];
    if !argmin {
        let (e, g) = c.serve_blend(model, &pts);
        for (k, i, x) in (0..60).map(|n| (n / 15, n / 3 % 5, n % 3)) {
            f[PLACES[k][i]][x] -= g[k][i][x];
        }
        return (e, f);
    }
    let r: Vec<f64> = pts.iter().map(|&[h, o, d, h1, h2]| ct_coords(h, o, d, h1, h2).0[0]).collect();
    let k = (1..4).fold(0, |m, k| if r[k] < r[m] { k } else { m });
    let [h, o, d, h1, h2] = pts[k];
    let ((e, g), (sw, dsw)) = (c.serve(h, o, d, h1, h2), model.switch(r[k]));
    for x in 0..3 {
        for i in 0..5 {
            f[PLACES[k][i]][x] -= sw * g[i][x];
        }
        let along = dsw * e * (h[x] - o[x]) / r[k];
        f[PLACES[k][0]][x] -= along;
        f[PLACES[k][1]][x] += along;
    }
    (sw * e, f)
}

fn the_term() {
    let s = tables();
    let t = XTab::read(&s.m.cross.tab);
    // the engine solves its own system on the table's sites and their values
    let mut c = Box::new(CtTable::empty());
    assert!(c.begin(t.n, t.c0));
    for i in 0..t.n {
        let y = [0, 1, 2, 3].map(|j| t.lo[j] + t.rng[j] * t.x[j][i]);
        assert!(c.knot(i, y, spline(&t, y)));
    }
    c.finish();
    assert!(c.is_loaded(), "{:?}", c.status);
    assert!(c.set_blend(t.beta));
    let model = SeamModel { r_cut: XCUT, ..SeamModel::NO_WALL };
    let water = shape_engine();
    for (argmin, name) in [(false, "serve_blend"), (true, "its shortest contact")] {
        let row = [1.0, 1.0, t.c0, t.beta, XCUT - XBAND, XCUT];
        let served = Served { t: t.clone(), p: row, argmin, exp: f64::exp };
        let mut rng = Rng(5);
        let (mut energy, mut force, mut sum, mut most, mut reads) = (0.0f64, 0.0f64, 0.0f64, 0.0f64, 0);
        for case in 0..100_000 {
            // the record's pairs, then pairs at chance, O-O from 4.6 to 12.2 bohr
            let (a, b) = if case < DIMERS {
                let d = &s.dimers[case].sites;
                ([d[0], d[1], d[2]], [d[3], d[4], d[5]])
            } else {
                let r = 4.6 + 7.6 * rng.u();
                let o = rng.ball::<3>().map(|x| x * r);
                (rng.water(&water, [0.0; 3]), rng.water(&water, o))
            };
            let (e0, f0) = engine(&c, &model, argmin, &a, &b);
            let mut scratch = [[[0.0; 3]; 3]; 4];
            let [fi, fj, gi, gj] = &mut scratch;
            let (e, size) = x_read(&served, &a, &b, [0.0; 2], false, fi, fj);
            let (out, none) = x_read(&served, &a, &b, [0.0; 2], true, gi, gj);
            assert_eq!((out.to_bits(), none), (e.to_bits(), 0.0), "an Out pair's energy");
            assert_eq!((&*gi, &*gj), (&[[0.0; 3]; 3], &[[0.0; 3]; 3]), "an Out pair writes a force");
            let f = [fi[0], fi[1], fi[2], fj[0], fj[1], fj[2]];
            energy = energy.max((e - e0).abs());
            reads += (e != 0.0) as usize;
            let mut sizes = 0.0;
            for x in 0..3 {
                sum = sum.max(f.iter().map(|v| v[x]).sum::<f64>().abs());
                for i in 0..6 {
                    force = force.max((f[i][x] - f0[i][x]).abs());
                    most = most.max(f[i][x].abs());
                    sizes += f[i][x].abs();
                }
            }
            assert!(size >= sizes * (1.0 - 1.0e-12), "the sum of sizes {size:e} is under the forces' {sizes:e}");
        }
        println!(
            "T0 (d): {name} at 100000 pairs, {reads} with a crossing: energy within {energy:.1e} hartree, force \
             within {force:.1e} hartree a bohr of {most:.1e}; the six forces sum to {sum:.1e} at the most"
        );
        assert!(energy <= 1.0e-14 && force <= 2.0e-14 && sum <= 1.0e-15);
    }
}

#[test]
fn t0d_the_term_is_the_engines() {
    // the engine's table is large
    let run = std::thread::Builder::new().stack_size(64 << 20).spawn(the_term).expect("spawn");
    run.join().expect("the case")
}
