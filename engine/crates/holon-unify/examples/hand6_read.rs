//! HAND-6's reader (`conformance/unify/HAND6_STAKE.md`, frozen, with `HAND6_AMEND1.md`): the driver's lines
//! (`engine/kernel/hand6_drive.mjs`, `SPEC_HAND6_DRIVE.md` section 2, bits only) to `D0`, `delta`, the gates read on the read's
//! own layout (G-Z2 (iii), G-Z3, G-Z5, G-Z6), the origin's mean (outcome 2), the plants applied in the reader (P-Z2b, P-Z6,
//! P-Z9), and the outcome. Lines: `E[3 f + x]` the coefficient of `q^2` of field `f` (0 the scalar, `a + 1` the link `A_a`) along
//! `e_x`, `E[12 + f]` the field's `q = 0` integrand; each `(2 pi)^-3` of its integral.
//!
//!   read <main> <N'> <N''> <ball 3/4> <step-halved>  [--plant-zero-consts] [--plant-p6] [--plant-p9] [--plant-z5c] [--delta-f x --e-f x]
//!   gz7 <forward> <reversed>
//!   zero <l g f> x 4 <sigma>   lambda* and the prices there (HAND6_AMEND6)
//!   gz5 <file> [<ball file>] [--plant-z5c]   the massless clauses (P-Z5b, P-Z5c of HAND6_AMEND2)
use std::collections::HashMap;
use std::f64::consts::PI;

const B: f64 = 2e-5;
const NL: usize = 16;

struct Line {
    kv: HashMap<String, String>,
}

impl Line {
    fn load(path: &str) -> Line {
        let t = std::fs::read_to_string(path).unwrap_or_else(|_| panic!("no file {path}"));
        let l = t.lines().find(|l| l.starts_with("OK ")).unwrap_or_else(|| panic!("no OK line in {path}"));
        let kv = l.split_whitespace().skip(1).filter_map(|w| w.split_once('=')).map(|(a, b)| (a.to_string(), b.to_string())).collect();
        Line { kv }
    }
    fn bits(&self, key: &str) -> f64 {
        let s = self.kv.get(key).unwrap_or_else(|| panic!("no field {key}"));
        f64::from_bits(u64::from_str_radix(s.trim_start_matches("0x"), 16).expect("bits"))
    }
    fn get(&self, key: &str) -> &str { self.kv.get(key).map(|s| s.as_str()).unwrap_or("") }
    fn e(&self) -> [f64; NL] { std::array::from_fn(|l| self.bits(&format!("E{l}_bits"))) }
    fn ext(&self) -> [f64; NL] { std::array::from_fn(|l| self.bits(&format!("EXT{l}_bits"))) }
    fn ball(&self) -> [f64; NL] { std::array::from_fn(|l| self.bits(&format!("BALL{l}_bits"))) }
}

fn c_o() -> f64 { -1.0 / (40.0 * PI * PI) }
fn c_long() -> f64 { 1.0 / (30.0 * PI * PI) }

fn pairs() -> Vec<(usize, usize)> { (0..3).flat_map(|j| [(j + 1) % 3, (j + 2) % 3].into_iter().map(move |a| (j, a))).collect() }

/// `D0(j, a) = -(E[a] + E[3 (a + 1) + j]) / 6 + C_O`.
fn d0(e: &[f64; NL], j: usize, a: usize, co: f64) -> f64 { -(e[a] + e[3 * (a + 1) + j]) / 6.0 + co }

/// `delta_plus,j = D0(j, j + 1) / 2`, `delta_minus,j = D0(j, j + 2) / 2`.
fn deltas(e: &[f64; NL], co: f64) -> ([f64; 3], [f64; 3]) {
    (std::array::from_fn(|j| d0(e, j, (j + 1) % 3, co) / 2.0), std::array::from_fn(|j| d0(e, j, (j + 2) % 3, co) / 2.0))
}

fn mean3(x: [f64; 3]) -> f64 { (x[0] + x[1] + x[2]) / 3.0 }

fn gamma_of(e: &[f64; NL]) -> f64 {
    let (p, m) = deltas(e, c_o());
    (mean3(p) + mean3(m)) / 2.0
}

fn add(a: &[f64; NL], b: &[f64; NL]) -> [f64; NL] { std::array::from_fn(|l| a[l] + b[l]) }

/// The massless clauses: `m0_a = E[13 + a] / 6`, the scalar's `E[12] / 6`.
fn gz5(e: &[f64; NL]) -> bool {
    let m0: [f64; 3] = std::array::from_fn(|a| e[13 + a] / 6.0);
    let sc = e[12] / 6.0;
    let ok_m = m0.iter().all(|x| x.abs() <= B / 30.0);
    let ok_s = sc.abs() <= 1e-12;
    println!("G-Z5: |m0_a| = {:.3e} {:.3e} {:.3e} against b / 30 = {:.3e}: {}; the scalar's |q = 0 integral / 6| {:.3e} against 1e-12: {}",
        m0[0].abs(), m0[1].abs(), m0[2].abs(), B / 30.0, if ok_m { "green" } else { "RED" }, sc.abs(), if ok_s { "green" } else { "RED" });
    ok_m && ok_s
}

/// P-Z5c (HAND6_AMEND2): the ball's part of each link's `q = 0` line times `1 + 0.1`; prints the planted shift of `m0_a`.
fn plant_z5c(e: &mut [f64; NL], ball: &[f64; NL]) {
    for x in 0..3 { e[13 + x] += 0.1 * ball[13 + x]; }
    println!("P-Z5c: m0_a moved by {:.4e} {:.4e} {:.4e} (0.1 x the ball's part / 6), against 10 b / 30 = {:.2e}",
        0.1 * ball[13] / 6.0, 0.1 * ball[14] / 6.0, 0.1 * ball[15] / 6.0, 10.0 * B / 30.0);
}

fn main() {
    let a: Vec<String> = std::env::args().skip(1).collect();
    let has = |s: &str| a.iter().any(|x| x == s);
    let val = |s: &str| a.iter().position(|x| x == s).map(|i| a[i + 1].parse::<f64>().unwrap());
    let ok = match a[0].as_str() {
        "gz7" => {
            let (f, r) = (Line::load(&a[1]), Line::load(&a[2]));
            let d = (gamma_of(&f.e()) - gamma_of(&r.e())).abs();
            let ok = d <= 1e-10;
            println!("G-Z7: plants {} against {} on N = {}, nr = {}: |delta_gamma difference| {:.3e} against 1e-10: {}", r.get("plants"), f.get("plants"), f.get("N"), f.get("nr"), d, if ok { "green" } else { "RED" });
            ok
        }
        "zero" => {
            // zero l1 g1 f1 l2 g2 f2 l3 g3 f3 l4 g4 f4 sigma (HAND6_AMEND6): lambda* by the quadratic through the first three
            // (lambda, delta_gamma, delta_f), the alternative through the three bracketing it other than the first set,
            // and the prices at lambda* interpolated the same way
            let v: Vec<f64> = a[1..].iter().filter(|x| !x.starts_with("--")).map(|x| x.parse().unwrap()).collect();
            let pts: Vec<(f64, f64, f64)> = (0..4).map(|i| (v[3 * i], v[3 * i + 1], v[3 * i + 2])).collect();
            let sigma = v[12];
            let lag = |xs: [f64; 3], ys: [f64; 3], x: f64| -> f64 {
                (0..3).map(|i| { let mut t = ys[i]; for j in 0..3 { if j != i { t *= (x - xs[j]) / (xs[i] - xs[j]); } } t }).sum()
            };
            let zero_of = |idx: [usize; 3]| -> (f64, f64) {
                let xs = [pts[idx[0]].0, pts[idx[1]].0, pts[idx[2]].0];
                let ds = [pts[idx[0]].1 - pts[idx[0]].2, pts[idx[1]].1 - pts[idx[1]].2, pts[idx[2]].1 - pts[idx[2]].2];
                // bisection on the bracket of a sign change among the three, then the slope
                let mut br = None;
                for i in 0..2 { if ds[i] * ds[i + 1] <= 0.0 { br = Some((xs[i], xs[i + 1])); } }
                let (mut lo, mut hi) = br.unwrap_or((xs[1], xs[2]));
                let f = |x: f64| lag(xs, ds, x);
                for _ in 0..200 { let m = 0.5 * (lo + hi); if f(lo) * f(m) <= 0.0 { hi = m; } else { lo = m; } }
                let z = 0.5 * (lo + hi);
                let hh = 1e-6;
                (z, (f(z + hh) - f(z - hh)) / (2.0 * hh))
            };
            let (z, slope) = zero_of([0, 1, 2]);
            // the alternative: the ladder's 0.95 in place of the strength farthest from lambda*
            let far = (0..3).max_by(|&i, &j| (pts[i].0 - z).abs().total_cmp(&(pts[j].0 - z).abs())).unwrap();
            let mut alt: Vec<usize> = (0..3).filter(|&i| i != far).collect();
            alt.push(3);
            let (z2, _) = zero_of([alt[0], alt[1], alt[2]]);
            let e_reads = sigma / slope.abs();
            let e_fit = (z - z2).abs();
            println!("lambda* = {:.7} (the quadratic through {} {} {}); d' = {:.5e}; error: the reads' {:.3e} + the fit's {:.3e} = {:.3e} (the alternative through {} {} {}: {:.7})",
                z, pts[0].0, pts[1].0, pts[2].0, slope, e_reads, e_fit, e_reads + e_fit, pts[alt[0]].0, pts[alt[1]].0, pts[alt[2]].0, z2);
            let price = |k: usize, idx: [usize; 3], x: f64| -> f64 {
                let xs = [pts[idx[0]].0, pts[idx[1]].0, pts[idx[2]].0];
                let ys = if k == 1 { [pts[idx[0]].1, pts[idx[1]].1, pts[idx[2]].1] } else { [pts[idx[0]].2, pts[idx[1]].2, pts[idx[2]].2] };
                lag(xs, ys, x)
            };
            for (k, nm) in [(1usize, "delta_gamma"), (2, "delta_f")] {
                let p1 = price(k, [0, 1, 2], z);
                let p2 = price(k, [alt[0], alt[1], alt[2]], z2);
                println!("{nm}(lambda*) = {:.9e}; the alternative's (at its own zero) {:.9e}, difference {:.3e}", p1, p2, (p1 - p2).abs());
            }
            true
        }
        "gz6" => {
            // gz6 <main>: G-Z6 and the axes on the main line alone (the lead's early read)
            let m = Line::load(&a[1]);
            let (p, mm) = deltas(&m.e(), c_o());
            let spread = |x: [f64; 3]| x.iter().cloned().fold(f64::NEG_INFINITY, f64::max) - x.iter().cloned().fold(f64::INFINITY, f64::min);
            println!("lam {} N {} nr {}: delta_plus,j = {:.9e} {:.9e} {:.9e} (spread {:.3e}); delta_minus,j = {:.9e} {:.9e} {:.9e} (spread {:.3e})",
                m.get("lam"), m.get("N"), m.get("nr"), p[0], p[1], p[2], spread(p), mm[0], mm[1], mm[2], spread(mm));
            println!("G-Z6 (reported, amendment 4): b / 3 = {:.3e}: {} b / 3; delta_gamma = {:.9e}", B / 3.0,
                if spread(p) <= B / 3.0 && spread(mm) <= B / 3.0 { "within" } else { "above" }, (mean3(p) + mean3(mm)) / 2.0);
            true
        }
        "gz5" => {
            // gz5 <file> [<ball file>]: with a second file, the exterior of the first and the ball of the second
            let f = Line::load(&a[1]);
            let mut e = f.e();
            let mut ball = f.ball();
            if a.len() > 2 && !a[2].starts_with("--") {
                let g = Line::load(&a[2]);
                ball = g.ball();
                e = add(&f.ext(), &ball);
                println!("file: plants {} N {} (exterior) with the ball of nr {} nc {} np {}", f.get("plants"), f.get("N"), g.get("nr"), g.get("nc"), g.get("np"));
            } else {
                println!("file: plants {} N {} nr {}", f.get("plants"), f.get("N"), f.get("nr"));
            }
            if has("--plant-z5c") { plant_z5c(&mut e, &ball); }
            gz5(&e)
        }
        "read" => {
            let (m, np, npp, b34, half) = (Line::load(&a[1]), Line::load(&a[2]), Line::load(&a[3]), Line::load(&a[4]), Line::load(&a[5]));
            let lam = m.get("lam").to_string();
            for (nm, f) in [("N'", &np), ("N''", &npp), ("ball 3/4", &b34), ("step-halved", &half)] {
                if f.get("lam") != lam { panic!("{nm} is at lam {} against the read's {lam}", f.get("lam")); }
            }
            let mut e = m.e();
            if has("--plant-z5c") { plant_z5c(&mut e, &m.ball()); }
            let co = if has("--plant-zero-consts") { 0.0 } else { c_o() };
            let cl = if has("--plant-zero-consts") { 0.0 } else { c_long() };
            println!("HAND-6 read at lam = {lam}: N = {} nr = {} nc = {} np = {}; points {} + {}, kernel calls {}", m.get("N"), m.get("nr"), m.get("nc"), m.get("np"), m.get("points_ext"), m.get("points_ball"), m.get("kcalls"));
            let mut ok = true;
            // G-Z2 (iii): Z_long,a = E[3 (a + 1) + a] / 6 + C_long
            let zl: [f64; 3] = std::array::from_fn(|x| e[3 * (x + 1) + x] / 6.0 + cl);
            let g3 = zl.iter().all(|z| z.abs() <= B / 10.0);
            println!("G-Z2 (iii){}: |Z_long,a(0)| = {:.3e} {:.3e} {:.3e} against b / 10 = {:.1e}: {}", if has("--plant-zero-consts") { " [P-Z2b: constants 0]" } else { "" },
                zl[0].abs(), zl[1].abs(), zl[2].abs(), B / 10.0, if g3 { "green" } else { "RED" });
            ok &= g3;
            // G-Z3: the four differences, each pair
            let ext_m = m.ext();
            let ball_m = m.ball();
            let e_np = add(&np.ext(), &ball_m);
            let e_npp = add(&npp.ext(), &ball_m);
            let e_b34 = add(&ext_m, &b34.ball());
            let e_h = e_np;
            let e_h2 = half.e();
            let mut worst = [0.0f64; 4];
            for (j, x) in pairs() {
                let d = d0(&e, j, x, co);
                worst[0] = worst[0].max((d - d0(&e_np, j, x, co)).abs());
                worst[1] = worst[1].max((d - d0(&e_npp, j, x, co)).abs());
                worst[2] = worst[2].max((d - d0(&e_b34, j, x, co)).abs());
                worst[3] = worst[3].max((d0(&e_h, j, x, co) - d0(&e_h2, j, x, co)).abs());
            }
            let ng = 3.0 * worst.iter().cloned().fold(0.0, f64::max) / 2.0;
            let g3z = ng <= B / 3.0;
            println!("G-Z3: max |D0(N) - D0(N')| {:.3e}, |D0(N) - D0(N'')| {:.3e}, |D0(ball) - D0(ball 3/4)| {:.3e}, |D0(h) - D0(h/2)| {:.3e} (N' = {}, N'' = {}, ball 3/4 nr = {}, h/2 on N' = {}); N_gamma = {:.3e} against b / 3 = {:.3e}: {}",
                worst[0], worst[1], worst[2], worst[3], np.get("N"), npp.get("N"), b34.get("nr"), half.get("N"), ng, B / 3.0, if g3z { "green" } else { "RED" });
            ok &= g3z;
            ok &= gz5(&e);
            // G-Z6
            let (mut p, mm) = deltas(&e, co);
            if has("--plant-p6") { p[0] += 1e-4; }
            let spread = |x: [f64; 3]| x.iter().cloned().fold(f64::NEG_INFINITY, f64::max) - x.iter().cloned().fold(f64::INFINITY, f64::min);
            // amendment 4: G-Z6 reports the three axes and their spread; it does not bar the read
            println!("G-Z6 (reported, amendment 4){}: delta_plus,j = {:.9e} {:.9e} {:.9e}, spread {:.3e}; delta_minus,j = {:.9e} {:.9e} {:.9e}, spread {:.3e}; b / 3 = {:.3e}: {} b / 3; the electron's spread at lam = 1 7.12e-4",
                if has("--plant-p6") { " [P-Z6: delta_plus,0 + 1e-4]" } else { "" }, p[0], p[1], p[2], spread(p), mm[0], mm[1], mm[2], spread(mm), B / 3.0,
                if spread(p) <= B / 3.0 && spread(mm) <= B / 3.0 { "within" } else { "above" });
            // outcome 2: mu_O from the ball's two smallest radial nodes, extrapolated in r^2
            let (r0, r1) = (m.bits("r0_bits"), m.bits("r1_bits"));
            let tp3 = (2.0 * PI).powi(3);
            let p9 = if has("--plant-p9") { 1.0 / (12.0 * PI * PI) } else { 0.0 };
            let mut mu_w = 0.0f64;
            for (j, x) in pairs() {
                let xs: Vec<f64> = [("A0", r0), ("A1", r1)].iter().map(|(nm, r)| {
                    let s = -(m.bits(&format!("{nm}_{x}_bits")) + m.bits(&format!("{nm}_{}_bits", 3 * (x + 1) + j))) / 6.0;
                    r * r * r * s / tp3 + p9
                }).collect();
                let mu = (r1 * r1 * xs[0] - r0 * r0 * xs[1]) / (r1 * r1 - r0 * r0);
                mu_w = mu_w.max(mu.abs());
            }
            let runs = mu_w * (0.9 / r0).ln() > B / 3.0;
            println!("outcome 2's test{}: max |mu_O| {:.3e}, |mu_O| ln (0.9 / r_1) = {:.3e} (r_1 = {:.3e}) against b / 3: {}", if has("--plant-p9") { " [P-Z9]" } else { "" }, mu_w, mu_w * (0.9 / r0).ln(), r0, if runs { "FIRES" } else { "does not fire" });
            let dp = mean3(p);
            let dm = mean3(mm);
            let dg = (dp + dm) / 2.0;
            println!("delta_plus = {:.9e}, delta_minus = {:.9e}, delta_gamma = {:.9e}; N_gamma = {:.3e}", dp, dm, dg, ng);
            let outcome = if !ok { "NOT READ".to_string() } else if runs { "RUNS".to_string() } else if (dp - dm).abs() > B { "TWO".to_string() } else {
                match (val("--delta-f"), val("--e-f")) {
                    (Some(df), Some(ef)) => {
                        let d = dg - df;
                        let cell = if d < -B { "LIGHT-FASTER" } else if d <= B { "ONE-SPEED" } else { "LIGHT-SLOWER" };
                        let sign = if d.abs() > ng + ef { if d > 0.0 { "+" } else { "-" } } else { "unresolved" };
                        format!("{cell}: d = delta_gamma - delta_f = {:.9e} (delta_f = {:.13e}, e_f = {:.3e}, N_gamma = {:.3e}, b = {:.0e}); the ladder's sign here {sign}", d, df, ef, ng, B)
                    }
                    _ => "the table waits for delta_f".to_string(),
                }
            };
            println!("outcome: {outcome}");
            ok && !runs
        }
        _ => { eprintln!("unknown subcommand"); std::process::exit(2) }
    };
    std::process::exit(if ok { 0 } else { 1 });
}
