//! RENT-CUT-1: a maintained state on the walk, its upkeep, and its decay when the upkeep stops.
//! Stake `conformance/omega/RENT_CUT1_STAKE.md`. Modes, beat and read as S1R, with exact turns and a constant history.
const L: usize = 16;
const NM: usize = L * L * L;
const PI: f64 = std::f64::consts::PI;
const SUBS: [(usize, f64); 15] = [(0, 1.0), (1, 1.0), (2, 2.0), (1, 1.0), (0, 1.0), (1, 1.0), (2, 1.0), (0, 2.0), (2, 1.0), (1, 1.0), (2, 1.0), (0, 1.0), (1, 2.0), (0, 1.0), (2, 1.0)];

#[derive(Clone, Copy, PartialEq)]
enum Pump {
    Off,
    Linear(f64),
    Curved(f64),
}

#[derive(Clone)]
struct World {
    f: Vec<[f64; 3]>,
    g: Vec<[f64; 15]>,
    n: [f64; 3],
    delta: f64,
    h: f64,
    /// Plant (iii): the history moves by `1 + drift * t`.
    drift: f64,
    t: f64,
}

impl World {
    fn new(delta: f64, h: f64) -> World {
        let chi = PI / 3.0;
        let n = [chi.sin(), 0.0, chi.cos()];
        let mut g = Vec::with_capacity(NM);
        for i in 0..NM {
            let m = [i % L, (i / L) % L, i / (L * L)];
            let k = m.map(|x| 2.0 * PI * (x as f64 + 0.5) / L as f64);
            let mut row = [0.0; 15];
            for (s, (a, c)) in SUBS.iter().enumerate() {
                row[s] = 1.0 - (c * k[*a]).cos();
            }
            g.push(row);
        }
        World { f: vec![n; NM], g, n, delta, h, drift: 0.0, t: 0.0 }
    }

    fn rho(&self) -> f64 {
        let n = self.n;
        self.f.iter().map(|f| f[0] * n[0] + f[1] * n[1] + f[2] * n[2]).sum::<f64>() / NM as f64
    }

    /// One beat (the read, then fifteen turns), then the pump. Returns the rent: what the pump added to `rho`.
    fn beat(&mut self, pump: Pump) -> f64 {
        let n = self.n;
        let scale = 1.0 + self.drift * self.t;
        let (delta, e) = (self.delta * scale, (-self.h * scale).exp());
        for (f, g) in self.f.iter_mut().zip(&self.g) {
            let d = f[0] * n[0] + f[1] * n[1] + f[2] * n[2];
            for q in 0..3 {
                f[q] = n[q] * d + e * (f[q] - n[q] * d);
            }
            for gs in g {
                let (c, s) = ((delta * gs).cos(), (delta * gs).sin());
                let (x, y) = (f[0], f[1]);
                f[0] = c * x - s * y;
                f[1] = s * x + c * y;
            }
        }
        self.t += 1.0;
        let before = self.rho();
        for f in self.f.iter_mut() {
            let a = match pump {
                Pump::Off => 0.0,
                Pump::Linear(a) => a,
                Pump::Curved(a) => a * (1.0 - (f[0] * n[0] + f[1] * n[1] + f[2] * n[2])),
            };
            for q in 0..3 {
                f[q] += a * (n[q] - f[q]);
            }
        }
        self.rho() - before
    }
}

struct Run {
    rho_ss: f64,
    rent: f64,
    h1: f64,
    h2: f64,
    h3: f64,
    h4: f64,
    cut: Vec<f64>,
}

fn run(pump: Pump, a_pred: f64, drift: f64) -> Run {
    let eps = 1.0;
    let mut w = World::new(0.02, 0.02);
    let mut last = Vec::new();
    let mut rent = 0.0;
    for _ in 0..4000 {
        rent = w.beat(pump);
        last.push(w.rho());
    }
    let tail = &last[3900..];
    let h1 = tail.iter().fold(0.0f64, |m, x| m.max((x - tail[0]).abs()));
    let rho_ss = w.rho();
    w.drift = drift;
    w.t = 0.0;
    let held = w.clone();
    // the push, while held
    let (mut u, mut p) = (held.clone(), held.clone());
    let n = p.n;
    for f in p.f.iter_mut() {
        for q in 0..3 {
            f[q] += eps * n[q];
        }
    }
    let mut chi = vec![p.rho() - u.rho()];
    for _ in 0..6000 {
        u.beat(pump);
        p.beat(pump);
        chi.push(p.rho() - u.rho());
    }
    // the prediction, from chi alone, before the cut is run
    let pred: Vec<f64> = (0..=500usize).map(|t| a_pred / eps * (1.0 - a_pred).powi(-(t as i32)) * (0..=5500usize).map(|j| chi[j + t]).sum::<f64>()).collect();
    // the cut
    let mut c = held.clone();
    let mut cut = vec![c.rho()];
    for _ in 0..5000 {
        c.beat(Pump::Off);
        cut.push(c.rho());
    }
    let a = match pump {
        Pump::Linear(a) | Pump::Curved(a) => a,
        Pump::Off => 0.0,
    };
    let h2 = ((rho_ss - cut[1]) - a * (1.0 - cut[1])).abs();
    let h3 = (1..=500).fold(0.0f64, |m, t| m.max((cut[t] - pred[t]).abs()));
    // the restore
    c.drift = 0.0;
    for _ in 0..4000 {
        c.beat(pump);
    }
    Run { rho_ss, rent, h1, h2, h3, h4: (c.rho() - rho_ss).abs(), cut }
}

fn main() {
    let a = 0.01;
    let r = run(Pump::Linear(a), a, 0.0);
    println!("=== held: rho_ss = {:.12}; rent per beat = {:.12e} ({:.6} % of rho_ss)", r.rho_ss, r.rent, r.rent / r.rho_ss * 100.0);
    println!("H1 held: largest change over the last 100 held beats = {:.3e}  ({})", r.h1, if r.h1 < 1e-12 { "pass" } else { "FAIL" });
    println!("H2 the books: |first beat's loss - rent| = {:.3e}  ({})", r.h2, if r.h2 < 1e-12 { "pass" } else { "FAIL" });
    println!("H3 the decay, predicted: largest |rho_cut - rho_pred| over t = 1..500 = {:.3e}  ({})", r.h3, if r.h3 < 1e-10 { "pass" } else { "FAIL" });
    println!("H4 the restore: |rho - rho_ss| = {:.3e}  ({})", r.h4, if r.h4 < 1e-12 { "pass" } else { "FAIL" });
    println!("=== the decay after the cut");
    for t in [1usize, 10, 50, 100, 200, 500, 1000, 2000, 5000] {
        println!("  beat {:5}: rho = {:.9}  ({:.6} of held)", t, r.cut[t], r.cut[t] / r.rho_ss);
    }
    for frac in [0.5, 0.1, 0.01] {
        match r.cut.iter().position(|x| *x <= frac * r.rho_ss) {
            Some(t) => println!("  falls to {} of held at beat {}", frac, t),
            None => println!("  has not fallen to {} of held by beat 5000", frac),
        }
    }
    let rate = |t0: usize, t1: usize| -(r.cut[t1] / r.cut[t0]).ln() / (t1 - t0) as f64;
    println!("  decay rate per beat: beats 1 to 10: {:.6e}; 100 to 200: {:.6e}; 1000 to 2000: {:.6e}; 4000 to 5000: {:.6e}", rate(1, 10), rate(100, 200), rate(1000, 2000), rate(4000, 5000));
    println!("=== plants (H3 must fail, above 1e-6)");
    let p1 = run(Pump::Curved(a), a, 0.0);
    println!("(i) a pump that is not linear: H2 difference {:.3e}; H3 difference {:.3e}  ({})", p1.h2, p1.h3, if p1.h3 > 1e-6 { "convicted" } else { "NOT convicted" });
    let p2 = run(Pump::Linear(a), 0.011, 0.0);
    println!("(ii) the prediction made with a = 0.011: H3 difference {:.3e}  ({})", p2.h3, if p2.h3 > 1e-6 { "convicted" } else { "NOT convicted" });
    let p3 = run(Pump::Linear(a), a, 1e-4);
    println!("(iii) a history that moves: H3 difference {:.3e}  ({})", p3.h3, if p3.h3 > 1e-6 { "convicted" } else { "NOT convicted" });
}
