//! SPEC_S1X XG2(e): DRIFT-2 amendment 2's mode arms, read at drawn points when steps 7 and 8 are built, in both of the referee's modes;
//! and the host arithmetic the contract puts beside them (section 2, "Host"): the textbook solver (A13) with G-SHIFT (d) and plant 28,
//! the train's schedules and the first-order phasor anchor with plant 70, the textbook train with its invariant and plant 71.
//!
//! usage: xg2e [--step 7|8] [--plant P28|P70|P71]   (the referee's own plant P75 is built in with S1X_PLANT=P75)   exit 1 on red
//!
//! Points (L1's generator, seed 0x5358_2026): 64 drawn `(k, a)`, `k` in `[-pi, pi]^3`, `a = floor(3 g)`; drawn strengths
//! `eps = (g - 0.5) 1.5` for G-SHIFT (a); the on-axis momenta `k = 0.3 e_a` (so that `omega (1 + |eps|)` stays below pi); 64 long-wave
//! points (`|k|` in `[0.01, 0.05]`) for G-SHIFT's first-order clauses at the strength 0.01; G-TRAIN (b) at 0.01. `v_a` is `v_of(k)[a]` (fn 5). G-SHIFT (d) at the bench strengths `+-0.1, +-0.2, +-0.4, +-0.6`.
use holon_kernel_ref::walkx::drift::{self as wd, cconj, cmul, cnorm2, Fault, C, V2};
use holon_kernel_ref::walkx::record::{self, NI};
use holon_kernel_ref::walkx::scripts::Gen;
use holon_kernel_ref::walkx::trig::{self, Mode};
use std::f64::consts::PI;

fn rec(k: [f64; 3], a: usize) -> [f64; NI] {
    let mut r = [0.0; NI];
    r[0] = k[0];
    r[1] = k[1];
    r[2] = k[2];
    r[3] = 1.0;
    r[4] = a as f64;
    r
}
fn ev(m: Mode, f: u32, r: &[f64; NI], lams: &[f64]) -> [f64; 48] {
    let o = record::eval(m, f, r, lams).unwrap();
    assert!(o[47] == 0.0, "a record of XG2(e) was refused");
    o
}
fn cexp(phi: f64) -> C {
    (phi.cos(), phi.sin())
}
fn cadd(a: C, b: C) -> C {
    (a.0 + b.0, a.1 + b.1)
}

/// The train's schedule: `nb` boundaries, alternating on (`eps`) and off (`0`), `delta` beats apart; the beats between boundary 1 and
/// boundary `nb` as LAMS, the band in force after boundary `nb` as `lam_end`. Plant 70: the boundaries at `2 delta` (`T/2` for `T/4`).
fn train(eps: f64, delta: usize, nb: usize, p70: bool) -> (Vec<f64>, f64) {
    let d = if p70 { 2 * delta } else { delta };
    let mut l = Vec::new();
    for j in 1..nb {
        let s = if j % 2 == 1 { eps } else { 0.0 };
        for _ in 0..d {
            l.push(s);
        }
    }
    (l, if nb % 2 == 1 { eps } else { 0.0 })
}

/// The textbook solver (A13): `d_+ = 1`, `d_- = 0` at `n = 1`; a sudden step to `n'` with `rho_n = n'/n` maps
/// `d_+' = ((1 + rho) d_+ + (1 - rho) d_-)/2`, `d_-' = ((1 - rho) d_+ + (1 + rho) d_-)/2`; between steps `d_+- -> e^{-+ i w} d_+-` per
/// beat, `w = w0 / n`. M1: `n = 1/(1 + delta s)`, `delta = eps`. Plant 28: `rho_n = 1 + eps` for `1/(1 + eps)` on a step on.
struct Text {
    dp: C,
    dm: C,
    n: f64,
    w0: f64,
    inv: f64,
}
impl Text {
    fn new(w0: f64) -> Text {
        Text { dp: (1.0, 0.0), dm: (0.0, 0.0), n: 1.0, w0, inv: 1.0 }
    }
    fn step(&mut self, n2: f64) {
        let rho = n2 / self.n;
        let (p, m) = (self.dp, self.dm);
        let h = |x: f64, a: C| (x * a.0 / 2.0, x * a.1 / 2.0);
        self.dp = cadd(h(1.0 + rho, p), h(1.0 - rho, m));
        self.dm = cadd(h(1.0 - rho, p), h(1.0 + rho, m));
        self.n = n2;
        self.inv *= rho;
    }
    fn beats(&mut self, t: usize) {
        let w = self.w0 / self.n;
        for _ in 0..t {
            self.dp = cmul(cexp(-w), self.dp);
            self.dm = cmul(cexp(w), self.dm);
        }
    }
    fn frac(&self, p71: bool) -> f64 {
        let (a, b) = (cnorm2(self.dp), cnorm2(self.dm));
        if p71 {
            b / a
        } else {
            b / (a + b)
        }
    }
}

fn main() {
    let args: Vec<String> = std::env::args().collect();
    let get = |k: &str| args.iter().position(|a| a == k).map(|i| args[i + 1].clone());
    let step: u32 = get("--step").map(|s| s.parse().unwrap()).unwrap_or(8);
    let plant = get("--plant").unwrap_or_default();
    println!("XG2(e) step {} host plant {} referee plant {}", step, if plant.is_empty() { "none" } else { &plant }, trig::PLANT.unwrap_or("none"));
    let mut red: Vec<String> = Vec::new();
    let mut g = Gen::new();
    let pts: Vec<([f64; 3], usize, f64)> = (0..64)
        .map(|_| {
            let k = [(2.0 * g.g() - 1.0) * PI, (2.0 * g.g() - 1.0) * PI, (2.0 * g.g() - 1.0) * PI];
            let a = (3.0 * g.g()).floor() as usize;
            let e = (g.g() - 0.5) * 1.5;
            (k, a, e)
        })
        .collect();
    // the long-wave points of the clauses whose arithmetic is first order at long wave (f = eps v_a^2, the sign of f): |k| drawn in
    // [0.01, 0.05], the direction drawn, a = floor(3 g); the continuum regime the amendment reads (its T = 52 to 105 beats)
    let lw: Vec<([f64; 3], usize)> = (0..64)
        .map(|_| {
            let d = [2.0 * g.g() - 1.0, 2.0 * g.g() - 1.0, 2.0 * g.g() - 1.0];
            let nn = (d[0] * d[0] + d[1] * d[1] + d[2] * d[2]).sqrt();
            let r = 0.01 + 0.04 * g.g();
            ([r * d[0] / nn, r * d[1] / nn, r * d[2] / nn], (3.0 * g.g()).floor() as usize)
        })
        .collect();
    for m in [Mode::Platform, Mode::Kernel] {
        let mn = if m == Mode::Platform { "platform" } else { "kernel" };
        // ---- G-SHIFT (a): fn 21's O1 against fn 20's O1 at 64 beats, to 1e-9
        let mut worst_a = 0.0f64;
        for &(k, a, e) in &pts {
            let mut r = rec(k, a);
            r[5] = e;
            let o20 = ev(m, 20, &r, &[]);
            r[6] = 64.0;
            let o21 = ev(m, 21, &r, &[]);
            worst_a = worst_a.max((o21[1] - o20[1]).abs());
        }
        // on the axis (v_a^2 = 1): O0 = eps to 1e-12
        let mut worst_ax = 0.0f64;
        let mut vax = 0.0f64;
        for a in 0..3 {
            let mut k = [0.0; 3];
            k[a] = 0.3;
            let v = ev(m, 5, &rec(k, a), &[]);
            vax = vax.max((v[a] * v[a] - 1.0).abs());
            for e in [0.01, 0.1, -0.4, 0.6] {
                let mut r = rec(k, a);
                r[5] = e;
                worst_ax = worst_ax.max((ev(m, 20, &r, &[])[0] - e).abs());
            }
        }
        // at 0.01: |O0 - eps v_a^2| <= 2 eps^2; the sign of O0 is the sign of eps where v_a^2 > 0.01 (both signs read)
        let (mut worst_b, mut sign_bad, mut nsign) = (0.0f64, 0usize, 0usize);
        for &(k, a) in &lw {
            let v = ev(m, 5, &rec(k, a), &[]);
            let va2 = v[a] * v[a];
            for e in [0.01, -0.01] {
                let mut r = rec(k, a);
                r[5] = e;
                let o0 = ev(m, 20, &r, &[])[0];
                worst_b = worst_b.max((o0 - e * va2).abs() / (2.0 * e * e));
                if va2 > 0.01 {
                    nsign += 1;
                    if o0.signum() != e.signum() {
                        sign_bad += 1;
                    }
                }
            }
        }
        let ok = worst_a <= 1e-9 && worst_ax <= 1e-12 && worst_b <= 1.0 && sign_bad == 0;
        println!(
            "XG2(e) {} G-SHIFT (a): fn 21 against fn 20 worst {:.3e} (bar 1e-9); on the axis (|v_a^2 - 1| <= {:.1e}) |O0 - eps| worst {:.3e} (bar 1e-12); at 0.01 |O0 - eps v_a^2| / 2 eps^2 worst {:.3} (bar 1); sign of O0 against eps: {} of {} differ -> {}",
            mn, worst_a, vax, worst_ax, worst_b, sign_bad, nsign, if ok { "green" } else { "RED" }
        );
        if !ok {
            red.push(format!("G-SHIFT (a) {}", mn));
        }
        if step < 8 {
            continue;
        }
        // ---- G-TRAIN (a): fn 22 with one boundary and no beat equals fn 11 at tau = 0, bit for bit
        let mut neq = 0usize;
        for &(k, a, e) in &pts {
            let mut r = rec(k, a);
            r[7] = e;
            let o22 = ev(m, 22, &r, &[]);
            let mut r11 = rec(k, a);
            r11[5] = e;
            let o11 = ev(m, 11, &r11, &[]);
            if o22[2].to_bits() != o11[0].to_bits() {
                neq += 1;
            }
        }
        println!("XG2(e) {} G-TRAIN (a): fn 22 (no beat) against fn 11 (tau = 0): {} of 64 differ in bits -> {}", mn, neq, if neq == 0 { "green" } else { "RED" });
        if neq > 0 {
            red.push(format!("G-TRAIN (a) {}", mn));
        }
        // ---- G-TRAIN (b) and (d): at 0.01, the resonant train (Delta = T/4 rounded, T = 2 pi / omega(k; 0)), N = 1, 2, 4, 8
        let eps = 0.01;
        let (mut worst_tb, mut worst_d, mut nread) = (0.0f64, 0.0f64, 0usize);
        for &(k, a, _) in &pts {
            let mut r = rec(k, a);
            r[5] = eps;
            let o20 = ev(m, 20, &r, &[]);
            let (we, w0) = (o20[1], o20[2]);
            let delta = ((2.0 * PI / w0) / 4.0).round() as usize;
            if delta == 0 {
                continue;
            }
            // the bands at 0 and eps (fn 9), the overlaps a boundary makes
            let band = |l: f64| {
                let mut r = rec(k, a);
                r[5] = l;
                let o = ev(m, 9, &r, &[]);
                ([(o[0], o[1]), (o[2], o[3])], [(o[4], o[5]), (o[6], o[7])])
            };
            let (p0, m0) = band(0.0);
            let (pe, me) = band(eps);
            let ov = |x: V2, y: V2| wd::vdot(x, y);
            // the first-order amplitude: sum over boundaries j of (+ to + overlaps and e^{-i w} phases before j) x (the - from +
            // coupling at j) x (- to - overlaps and e^{+i w} phases after j), at the staked whole-beat t_j = (j - 1) Delta
            for nb in [1usize, 2, 4, 8] {
                let (lams, le) = train(eps, delta, nb, plant == "P70");
                let mut rr = rec(k, a);
                rr[6] = 0.0;
                rr[7] = le;
                rr[9] = lams.len() as f64;
                let o22 = ev(m, 22, &rr, &lams);
                let walk: C = (o22[0], o22[1]);
                worst_d = worst_d.max((o22[3] - 1.0).abs() / (1e-13 * ((lams.len() as f64) / 8.0).max(1.0)));
                let mut amp: C = (0.0, 0.0);
                let mut sumc = 0.0f64;
                for j in 1..=nb {
                    let on_before = |i: usize| i % 2 == 1; // after boundary i the drive is on
                    // + amplitude carried to boundary j
                    let mut pa: C = (1.0, 0.0);
                    for i in 1..j {
                        let (from, to) = if on_before(i) { (p0, pe) } else { (pe, p0) };
                        pa = cmul(ov(to, from), pa);
                        let w = if on_before(i) { we } else { w0 };
                        pa = cmul(cexp(-w * delta as f64), pa);
                    }
                    // the coupling at j: <u_-(after)|u_+(before)>
                    let (pb, ma) = if on_before(j) { (p0, me) } else { (pe, m0) };
                    let c = ov(ma, pb);
                    sumc += cnorm2(c).sqrt();
                    let mut x = cmul(c, pa);
                    for i in (j + 1)..=nb {
                        let (from, to) = if on_before(i) { (m0, me) } else { (me, m0) };
                        let w = if on_before(i - 1) { we } else { w0 };
                        x = cmul(cexp(w * delta as f64), x);
                        x = cmul(ov(to, from), x);
                    }
                    amp = cadd(amp, x);
                }
                // the residual: G-RAMP1's Dyson bound at second order, (sum |coupling|)^2 / 2, times 1.3
                let bar = 1.3 * sumc * sumc / 2.0;
                let d = cnorm2((walk.0 - amp.0, walk.1 - amp.1)).sqrt();
                worst_tb = worst_tb.max(d / bar);
                nread += 1;
            }
        }
        let ok = worst_tb <= 1.0 && worst_d <= 1.0 && nread > 0;
        println!("XG2(e) {} G-TRAIN (b): {} trains (N = 1, 2, 4, 8 at Delta = T/4) at 0.01, walk against the first-order phasor, worst ratio to the residual {:.3} (bar 1); (d) the norm, worst ratio to e_amp {:.3} -> {}", mn, nread, worst_tb, worst_d, if ok { "green" } else { "RED" });
        if !ok {
            red.push(format!("G-TRAIN (b)/(d) {}", mn));
        }
    }
    // ---- host: G-SHIFT (d), the textbook's phase rate after a sudden step at M1 is w0 (1 + eps), to 1e-12 relative; plant 28
    {
        // read where one beat's phase w0 (1 + |eps|) stays below pi, so that it is unwrapped beat by beat
        let (mut worst, mut nread, mut nskip) = (0.0f64, 0usize, 0usize);
        for &(k, a, _) in pts.iter() {
            let w0 = ev(Mode::Kernel, 20, &{
                let mut r = rec(k, a);
                r[5] = 0.1;
                r
            }, &[])[2];
            if w0 * 1.6 >= PI {
                nskip += 1;
                continue;
            }
            nread += 1;
            for eps in [0.1, 0.2, 0.4, 0.6, -0.1, -0.2, -0.4, -0.6] {
                let mut t = Text::new(w0);
                let n2 = if plant == "P28" { 1.0 + eps } else { 1.0 / (1.0 + eps) };
                t.step(n2);
                let mut s = 0.0;
                for _ in 0..64 {
                    let before = t.dp;
                    t.beats(1);
                    let z = cmul(cconj(before), t.dp);
                    s += -z.1.atan2(z.0);
                }
                let rate = s / 64.0;
                worst = worst.max((rate - w0 * (1.0 + eps)).abs() / (w0 * (1.0 + eps)).abs());
            }
        }
        let ok = worst <= 1e-12 && nread > 0;
        println!("XG2(e) host G-SHIFT (d): the textbook's phase rate after a sudden step (M1) against w0 (1 + eps), at {} points x 8 bench strengths ({} points with w0 1.6 >= pi not read), worst relative {:.3e} (bar 1e-12) -> {}", nread, nskip, worst, if ok { "green" } else { "RED" });
        if !ok {
            red.push("G-SHIFT (d)".to_string());
        }
    }
    if step >= 8 {
        // ---- host: the textbook train (M1) at the tuned spacing, its invariant and R_text < 1/2 (G-TRAIN (c), plant 71)
        let (mut worst_inv, mut nover, mut nread) = (0.0f64, 0usize, 0usize);
        for &(k, a, _) in pts.iter().take(16) {
            for eps in [0.4, 0.6, -0.4, -0.6] {
                let mut r = rec(k, a);
                r[5] = eps;
                let o20 = ev(Mode::Kernel, 20, &r, &[]);
                let wbar = (o20[1] + o20[2]) / 2.0;
                let delta = ((2.0 * PI / wbar) / 4.0).round().max(1.0) as usize;
                let mut t = Text::new(o20[2]);
                for j in 1..=8usize {
                    t.step(if j % 2 == 1 { 1.0 / (1.0 + eps) } else { 1.0 });
                    let (p, m) = (cnorm2(t.dp), cnorm2(t.dm));
                    worst_inv = worst_inv.max(((p - m) - t.inv).abs() / (p + m));
                    nread += 1;
                    if t.frac(plant == "P71") >= 0.5 {
                        nover += 1;
                    }
                    t.beats(delta);
                }
            }
        }
        let ok = worst_inv <= 1e-12 && nover == 0;
        println!("XG2(e) host G-TRAIN (c): textbook trains (M1, tuned spacing, |eps| 0.4 and 0.6, N <= 8): invariant worst {:.3e} relative (bar 1e-12); R_text >= 1/2 at {} of {} -> {}", worst_inv, nover, nread, if ok { "green" } else { "RED" });
        if !ok {
            red.push("G-TRAIN (c)".to_string());
        }
    }
    let _ = Fault::NONE;
    println!("XG2(e) {}{}", if red.is_empty() { "GREEN" } else { "RED: " }, red.join("; "));
    std::process::exit(if red.is_empty() { 0 } else { 1 });
}
