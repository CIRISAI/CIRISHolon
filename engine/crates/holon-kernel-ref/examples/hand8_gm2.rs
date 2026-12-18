//! HAND-8's G-M2, the node masses (`conformance/unify/HAND8_STAKE.md` section 3): at the ten orbit representatives of
//! `NoLogAtOne.rep`, the referee's `m` at `lam = 1` against the stake's section 7 closed forms within `1e-13`, on F5 and F3,
//! for both referees (`holon_kernel_ref::mass8::Mass8::m`, the kernel's; `holon_unify::hand6::mass`, the carrier's).
//! The closed forms are written with the hops' keeps at the orbit's exact cosines: `n1` hops of `tw = 1` and `n2` of
//! `tw = 2` (counted from `beat_list()`), `r = (2 + cos (tw k)) / 3`, every component of each representative with the same
//! `|cos|`; the stake's printed forms (`4 ln (6/5) + ln 2`, `5 ln 2`, `4 ln 3`, `8 ln 3`, `12 ln 3`, `3 (4 ln (3/2) + ln 3)`)
//! are evaluated beside. F3 is `1 - exp (-Gamma)` at each.
//! And G-M1's last clause: the referee's `m (p)` for F3 against `1 - exp (-Gamma (p))`, `Gamma = -ln prod_s r_s`, within
//! `1e-14 (1 + |m|)` at HAND-6's 1,400 G-Z1 modes (hand6_checks' `gz1_modes` at F3, lam = 1).
//! With `--plant-pm1` (P-M1, in the referee): `Mass8`'s argument scaled by `1 + 1e-6`; G-M2 must fail.
//!
//!   cargo run --release -p holon-kernel-ref --example hand8_gm2 [-- --plant-pm1]
use holon_kernel_ref::mass8::{Mass8, FORM_F3, FORM_F5};
use holon_unify::hand6::{gap_minima_f, mass, Form};
use holon_unify::lorentz3::beat_list;
use std::f64::consts::PI;

struct Lcg(u64);
impl Lcg {
    fn u(&mut self) -> f64 {
        self.0 = self.0.wrapping_mul(6364136223846793005).wrapping_add(1442695040888963407);
        (self.0 >> 11) as f64 / 9007199254740992.0
    }
    fn dir(&mut self) -> [f64; 3] {
        let c = 2.0 * self.u() - 1.0;
        let p = 2.0 * PI * self.u();
        let s = (1.0 - c * c).sqrt();
        [s * p.cos(), s * p.sin(), c]
    }
}

fn sc_platform(x: f64) -> (f64, f64) { (x.sin(), x.cos()) }

fn main() {
    let pm1 = std::env::args().any(|x| x == "--plant-pm1");
    let bl = beat_list();
    let hl8: Vec<(usize, f64)> = bl.iter().map(|s| (s.axis, s.alpha)).collect();
    // hops per axis by tw = 2 alpha
    let mut n = [[0usize; 2]; 3];
    for s in &bl {
        let tw = (2.0 * s.alpha).round() as usize;
        assert!(tw == 1 || tw == 2, "tw {tw}");
        n[s.axis][tw - 1] += 1;
    }
    println!("hops per axis (tw = 1, tw = 2): {:?}", n);
    // the golden angle: sin th = (sqrt 5 - 1) / 2, so cos^2 th = (sqrt 5 - 1) / 2 and cos 2 th = sqrt 5 - 2
    let s5 = 5f64.sqrt();
    let ct = ((s5 - 1.0) / 2.0).sqrt();
    let c2t = s5 - 2.0;
    let th = ((s5 - 1.0) / 2.0).asin();
    // per representative: the point, and per axis the exact (cos (k_a), cos (2 k_a))
    let r = |c: f64| (2.0 + c) / 3.0;
    let reps: Vec<(&str, [f64; 3], [(f64, f64); 3], Option<f64>)> = vec![
        ("0", [0.0, 0.0, 0.0], [(1.0, 1.0); 3], Some(0.0)),
        ("(pi/3) e_0", [PI / 3.0, 0.0, 0.0], [(0.5, -0.5), (1.0, 1.0), (1.0, 1.0)], Some(4.0 * (6f64 / 5.0).ln() + 2f64.ln())),
        ("(2pi/3) e_0", [2.0 * PI / 3.0, 0.0, 0.0], [(-0.5, -0.5), (1.0, 1.0), (1.0, 1.0)], Some(5.0 * 2f64.ln())),
        ("pi e_0", [PI, 0.0, 0.0], [(-1.0, 1.0), (1.0, 1.0), (1.0, 1.0)], Some(4.0 * 3f64.ln())),
        ("(pi, pi, 0)", [PI, PI, 0.0], [(-1.0, 1.0), (-1.0, 1.0), (1.0, 1.0)], Some(8.0 * 3f64.ln())),
        ("(pi, pi, pi)", [PI, PI, PI], [(-1.0, 1.0); 3], Some(12.0 * 3f64.ln())),
        ("(pi/2)(1, 1, 1)", [PI / 2.0; 3], [(0.0, -1.0); 3], Some(3.0 * (4.0 * 1.5f64.ln() + 3f64.ln()))),
        ("(pi/2)(1, 1, -1)", [PI / 2.0, PI / 2.0, -PI / 2.0], [(0.0, -1.0); 3], Some(3.0 * (4.0 * 1.5f64.ln() + 3f64.ln()))),
        ("th (1, 1, -1)", [th, th, -th], [(ct, c2t); 3], None),
        ("(pi - th)(1, 1, -1)", [PI - th, PI - th, -(PI - th)], [(-ct, c2t); 3], None),
    ];
    let mut worst = 0.0f64;
    let mut worst_printed = 0.0f64;
    for (fi, fname) in [(FORM_F5, "F5"), (FORM_F3, "F3")] {
        let m8 = Mass8 { form: fi, lam: 1.0, plant_pm0: pm1, list: &hl8, sincos: sc_platform };
        let hf = if fi == FORM_F5 { Form::F5 } else { Form::F3 };
        for (name, k, cs, printed) in &reps {
            let mut gam = 0.0f64;
            for a in 0..3 { gam -= n[a][0] as f64 * r(cs[a].0).ln() + n[a][1] as f64 * r(cs[a].1).ln(); }
            let closed = if fi == FORM_F5 { gam } else { 1.0 - (-gam).exp() };
            let (v8, vh) = (m8.m(*k), mass(hf, 1.0, *k));
            let dev = (v8 - closed).abs().max(if pm1 { 0.0 } else { (vh - closed).abs() });
            worst = worst.max(dev);
            let pr = printed.map(|g| if fi == FORM_F5 { g } else { 1.0 - (-g).exp() });
            if let Some(p) = pr { worst_printed = worst_printed.max((p - closed).abs()); }
            println!("  {fname} {name:>22}: closed {:.13}  mass8 {:.13}  hand6 {:.13}  |dev| {:.2e}{}", closed, v8, vh, dev,
                pr.map(|p| format!("  (stake's printed form {:.13}, differs {:.1e})", p, (p - closed).abs())).unwrap_or_default());
        }
    }
    // G-M1's F3 clause at the 1,400 G-Z1 modes (as hand6_checks gz1_modes, near closings of F3 at lam = 1)
    let mut rng = Lcg(0x4836_2026);
    let mut modes: Vec<[f64; 3]> = (0..1000).map(|_| [PI * (2.0 * rng.u() - 1.0), PI * (2.0 * rng.u() - 1.0), PI * (2.0 * rng.u() - 1.0)]).collect();
    for (i, r) in [0.01, 0.003, 0.001].iter().enumerate() {
        for _ in 0..(if i < 2 { 67 } else { 66 }) { let d = rng.dir(); modes.push([r * d[0], r * d[1], r * d[2]]); }
    }
    let nc: Vec<[f64; 3]> = gap_minima_f(Form::F3, 1.0, 60, 0.3).into_iter().take(8).map(|m| m.k).collect();
    for i in 0..200 {
        let c = nc[i % nc.len()];
        let d = rng.dir();
        let rr = 0.1 * rng.u().cbrt();
        modes.push([c[0] + rr * d[0], c[1] + rr * d[1], c[2] + rr * d[2]]);
    }
    let m3 = Mass8 { form: FORM_F3, lam: 1.0, plant_pm0: pm1, list: &hl8, sincos: sc_platform };
    let mut w3 = 0.0f64;
    for k in &modes {
        let mut pr = 1.0f64;
        for s in &bl { pr *= (2.0 + (2.0 * s.alpha * k[s.axis]).cos()) / 3.0; }
        let want = 1.0 - (-(-pr.ln())).exp();
        for v in [m3.m(*k), if pm1 { m3.m(*k) } else { mass(Form::F3, 1.0, *k) }] { w3 = w3.max((v - want).abs() / (1.0 + v.abs())); }
    }
    let ok3 = w3 <= 1e-14;
    println!("G-M1 (F3's m){}: {} modes; largest |m - (1 - exp (-Gamma))| / (1 + |m|) {:.3e} against 1e-14: {}", if pm1 { " [P-M1]" } else { "" }, modes.len(), w3, if ok3 { "green" } else { "RED" });
    let ok = worst <= 1e-13 && ok3;
    println!("G-M2{}: 10 orbits x 2 forms x {} referee(s); largest |m - closed form| {:.3e} against 1e-13: {}; the stake's printed forms against the hop count's {:.1e}",
        if pm1 { " [P-M1: mass8's argument x (1 + 1e-6)]" } else { "" }, if pm1 { 1 } else { 2 }, worst, if ok { "green" } else { "RED" }, worst_printed);
    std::process::exit(if ok { 0 } else { 1 });
}
