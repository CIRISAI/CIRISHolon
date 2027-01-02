//! HAND-9's G-K0 pins (`engine/kernel/SPEC_HAND9_MASS.md` section 4; `conformance/unify/HAND9_STAKE.md` section 3): the bit
//! referee's outputs at the kept forms, as bits, for the forks' gates. The masses are `holon_kernel_ref::kept9` (forms 9, 10,
//! 11, P-K0 as bit `0x100` of the word) or `holon_kernel_ref::mass8` (forms 3, 5, P-M0 as bit `0x100`); the light point is
//! `holon_kernel_ref::hand5::pol_integrand5f`, the electron's `holon_kernel_ref::h5e` in kernel mode.
//!
//!   hand9_pins light <word> <lam> [plants]
//!       HAND-6's 1,400 G-Z1 modes (seed 0x4836_2026: 1,000 uniform, 200 on the spheres 0.01, 0.003, 0.001, 200 about the
//!       eight near-closings of HAND-6's form F0 at lam = 1) and the twelve combinations (field 0..3, axis x 0..2,
//!       q = h e_x with HAND-6's step rule), one line each in `hand6_checks pins8`'s format, which `gate_hand8_mass.mjs`
//!       reads: word lam plants field x k[3] q[3] re im mk mq0 mq1 mb0 mb1 ou0 ou1 bk0 bk1 m2k.
//!       With `--spheres <layout>` the modes are G-Z1's 200 about the word's own nodes at lam = 1 (`HAND9_AMEND3.md` section 4
//!       item 8), each with the step of the box of that layout that holds it.
//!   hand9_pins electron <out.json> <word>:<lam> ...
//!       `pin_h8e`'s sets at each (word, lam): 1,000 loop points (seed 0x4838_2030) through the masses and `h5e_sigma`,
//!       256 points inside F (seed 0x4838_2028) and L2's special points through `h5e_point`, and `h5e_form`'s refusals,
//!       in `pins_h8e.json`'s format. Threads from `H9_THREADS` (default 1).
use holon_kernel_ref::beat2::{scripts, Beat2, Trig};
use holon_kernel_ref::h5e::H5e;
use holon_kernel_ref::hand5::{pol_integrand5f, FORM_PM0};
use holon_kernel_ref::kept9::{Kept9, KeptPlants};
use holon_kernel_ref::mass8::Mass8;
use holon_unify::hand6::{gap_minima_f, torus_r, Form};
use holon_unify::hand9_box::{holder, read_layout, sphere_modes};
use std::f64::consts::PI;

const HMAX: f64 = 0.0009765625;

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

fn step_rule(r: f64) -> f64 {
    let h = r / 64.0;
    if h < HMAX { h } else { HMAX }
}

/// HAND-6's G-Z1 modes at `lam = 1` (`hand6_checks.rs`, `gz1_modes`, with HAND-6's form F0 for the near-closings).
fn gz1_modes() -> Vec<[f64; 3]> {
    let mut rng = Lcg(0x4836_2026);
    let mut modes: Vec<[f64; 3]> = (0..1000).map(|_| [PI * (2.0 * rng.u() - 1.0), PI * (2.0 * rng.u() - 1.0), PI * (2.0 * rng.u() - 1.0)]).collect();
    for (i, r) in [0.01, 0.003, 0.001].iter().enumerate() {
        for _ in 0..(if i < 2 { 67 } else { 66 }) {
            let d = rng.dir();
            modes.push([r * d[0], r * d[1], r * d[2]]);
        }
    }
    let nc: Vec<[f64; 3]> = gap_minima_f(Form::F0, 1.0, 60, 0.3).into_iter().take(8).map(|m| m.k).collect();
    for i in 0..200 {
        let c = nc[i % nc.len()];
        let d = rng.dir();
        let rr = 0.1 * rng.u().cbrt();
        modes.push([c[0] + rr * d[0], c[1] + rr * d[1], c[2] + rr * d[2]]);
    }
    modes
}

/// The referee's masses at a word: `(m, m1_a, m2_a)` as closures over the hop list.
enum Masses<'a> {
    K(Kept9<'a>),
    M(Mass8<'a>),
}
impl<'a> Masses<'a> {
    fn new(word: i32, lam: f64, list: &'a [(usize, f64)]) -> Masses<'a> {
        let f = word & 0xff;
        let pl = word & FORM_PM0 != 0;
        if f >= 9 {
            Masses::K(Kept9 { form: f, lam, plant_pk0: pl, plants: KeptPlants::default(), list, sincos: holon_kernel_ref::loop1::sincos })
        } else {
            Masses::M(Mass8 { form: f, lam, plant_pm0: pl, list, sincos: holon_kernel_ref::loop1::sincos })
        }
    }
    fn m(&self, p: [f64; 3]) -> f64 {
        match self { Masses::K(k) => k.m(p), Masses::M(m) => m.m(p) }
    }
    fn m1(&self, a: usize, l: [f64; 3], p: [f64; 3]) -> f64 {
        match self { Masses::K(k) => k.m1(a, l, p), Masses::M(m) => m.m1(a, l, p) }
    }
    fn m2(&self, a: usize, l: [f64; 3], p: [f64; 3]) -> f64 {
        match self { Masses::K(k) => k.m2(a, l, p), Masses::M(m) => m.m2(a, l, p) }
    }
}

fn hx(x: f64) -> String {
    format!("{:016x}", x.to_bits())
}

fn par<T: Send, F: Fn(usize) -> T + Sync>(n: usize, threads: usize, f: F) -> Vec<T> {
    let mut out: Vec<Option<T>> = (0..n).map(|_| None).collect();
    let chunk = n.div_ceil(threads).max(1);
    std::thread::scope(|s| {
        for (ci, part) in out.chunks_mut(chunk).enumerate() {
            let f = &f;
            s.spawn(move || {
                for (k, slot) in part.iter_mut().enumerate() {
                    *slot = Some(f(ci * chunk + k));
                }
            });
        }
    });
    out.into_iter().map(|x| x.unwrap()).collect()
}

fn threads() -> usize {
    std::env::var("H9_THREADS").ok().and_then(|x| x.parse().ok()).unwrap_or(1)
}

fn light(word: i32, lam: f64, plants: u32, spheres: Option<&String>) {
    assert!(word & 0xff != 0, "light pins at forms 3, 5, 9, 10, 11");
    let hops: Vec<(usize, f64)> = holon_kernel_ref::hand1::build_list(0).0.iter().map(|s| (s.axis, s.alpha)).collect();
    let pw2 = plants & 1 != 0;
    // HAND9_AMEND3 section 4 item 8: G-Z1's 200 modes about the word's own nodes at lam = 1, each with the step of its box
    let (modes, steps): (Vec<[f64; 3]>, Vec<f64>) = match spheres {
        Some(path) => {
            let cells = read_layout(&std::fs::read_to_string(path).expect("the layout")).0;
            let modes = sphere_modes(Form::of_word(word).expect("a form word"), 1.0);
            let steps = modes.iter().map(|&k| {
                let s = cells[holder(&cells, k).expect("a box")].1;
                (torus_r(k) / 64.0).min(s[0].min(s[1]).min(s[2]) / 64.0).min(f64::powi(2.0, -11))
            }).collect();
            (modes, steps)
        }
        None => { let m = gz1_modes(); let s = m.iter().map(|&k| step_rule(torus_r(k))).collect(); (m, s) }
    };
    let lines = par(modes.len(), threads(), |i| {
        let ms = Masses::new(word, lam, &hops);
        let k = modes[i];
        let h = steps[i];
        let mut s = String::new();
        for f in 0..4usize {
            for x in 0..3usize {
                let mut q = [0.0; 3];
                q[x] = h;
                let r = pol_integrand5f(word, f, plants, lam, q, k);
                let a = if f == 0 { 0 } else { f - 1 };
                let qs = [q, [-q[0], -q[1], -q[2]]];
                let kq: Vec<[f64; 3]> = (0..2).map(|g| [k[0] + qs[g][0], k[1] + qs[g][1], k[2] + qs[g][2]]).collect();
                let mb: Vec<[f64; 3]> = (0..2).map(|g| [kq[g][0] + (-qs[g][0]), kq[g][1] + (-qs[g][1]), kq[g][2] + (-qs[g][2])]).collect();
                let mut v = vec![ms.m(k)];
                for g in 0..2 {
                    v.push(ms.m(kq[g]));
                }
                for g in 0..2 {
                    v.push(ms.m(mb[g]));
                }
                if f == 0 {
                    v.extend([0.0f64; 5]);
                } else {
                    let z = |x: f64| if pw2 { 0.0 } else { x };
                    for g in 0..2 {
                        v.push(z(ms.m1(a, qs[g], k)));
                    }
                    for g in 0..2 {
                        let nq = [-qs[g][0], -qs[g][1], -qs[g][2]];
                        v.push(z(ms.m1(a, nq, kq[g])));
                    }
                    v.push(z(ms.m2(a, qs[0], k)));
                }
                s.push_str(&format!("{word} {} {plants} {f} {x} {} {} {} {} {} {} {} {} {}\n", hx(lam), hx(k[0]), hx(k[1]), hx(k[2]), hx(q[0]), hx(q[1]), hx(q[2]),
                    hx(r[0]), hx(r[1]), v.iter().map(|&y| hx(y)).collect::<Vec<_>>().join(" ")));
            }
        }
        s
    });
    for l in lines {
        print!("{l}");
    }
}

fn jx(x: f64) -> String {
    format!("\"0x{:016x}\"", x.to_bits())
}

fn electron(out: &str, cases: &[(i32, f64)]) {
    let th = threads();
    let zs = [1.0, 1.0 + 1e-3, 1.0 - 1e-3, 1.0 + 2e-3, 1.0 - 2e-3];
    let mut g = Lcg(0x4838_2030);
    let mut sp = Vec::new();
    for _ in 0..1000 {
        let l = [(2.0 * g.u() - 1.0) * 1.3, (2.0 * g.u() - 1.0) * 1.3, (2.0 * g.u() - 1.0) * 1.3];
        let z = zs[((5.0 * g.u()).floor() as usize).min(4)];
        let mut p = [0.0f64; 3];
        if g.u() >= 0.5 {
            let v = 0.02 * (2.0 * g.u() - 1.0);
            let j = ((3.0 * g.u()).floor() as usize).min(2);
            p[j] = v;
        }
        sp.push((z, p, l));
    }
    let b = Beat2::new(Trig::Kernel);
    let mut pts = scripts::point_points(&b, 0x4838_2028, 256);
    pts.extend(scripts::special_points());
    let list: Vec<(usize, f64)> = holon_unify::lorentz3::beat_list().iter().map(|s| (s.axis, s.alpha)).collect();
    let mut js = String::from("{\n\"contract\": \"engine/kernel/SPEC_HAND9_MASS.md\",\n");

    let items: Vec<(i32, f64, usize)> = cases.iter().flat_map(|&(f, lam)| (0..sp.len()).map(move |i| (f, lam, i))).collect();
    let rows = par(items.len(), th, |n| {
        let (f, lam, i) = items[n];
        let (z, p, l) = sp[i];
        let mut h = H5e::new(Trig::Kernel);
        assert_eq!(h.set(lam, 0), 1);
        assert_eq!(h.set_form(f), 1);
        let k = [p[0] - l[0], p[1] - l[1], p[2] - l[2]];
        let nl = [-l[0], -l[1], -l[2]];
        let ms = Masses::new(f, lam, &list);
        let mut v = vec![ms.m(p), ms.m(k)];
        for a in 0..3 {
            v.push(ms.m1(a, l, k));
        }
        for a in 0..3 {
            v.push(ms.m1(a, nl, p));
        }
        for a in 0..3 {
            v.push(ms.m2(a, l, p));
        }
        let mv: Vec<String> = v.iter().map(|x| jx(*x)).collect();
        let o = h.sigma(z, p, l).expect("in bounds");
        let sv: Vec<String> = o.iter().map(|x| jx(*x)).collect();
        let head = format!("{}, {}, {}, {}, {}, {}, {}, {}, {}", f, jx(lam), jx(z), jx(p[0]), jx(p[1]), jx(p[2]), jx(l[0]), jx(l[1]), jx(l[2]));
        (format!("[{}, [{}]]", head, mv.join(",")), format!("[{}, [{}]]", head, sv.join(",")))
    });
    js.push_str("\"mass\": [\n");
    js.push_str(&rows.iter().map(|r| r.0.clone()).collect::<Vec<_>>().join(",\n"));
    js.push_str("\n],\n\"sigma\": [\n");
    js.push_str(&rows.iter().map(|r| r.1.clone()).collect::<Vec<_>>().join(",\n"));
    js.push_str("\n],\n");
    eprintln!("mass and sigma {} rows each", rows.len());

    let items: Vec<(i32, f64, usize)> = cases.iter().flat_map(|&(f, lam)| (0..pts.len()).map(move |i| (f, lam, i))).collect();
    let rows = par(items.len(), th, |n| {
        let (f, lam, i) = items[n];
        let l = pts[i];
        let mut h = H5e::new(Trig::Kernel);
        assert_eq!(h.set(lam, 0), 1);
        assert_eq!(h.set_form(f), 1);
        let o = h.point(l).expect("in bounds");
        let mut v: Vec<f64> = o.v.to_vec();
        v.extend([o.hz, o.hp, o.sa, o.sb[0], o.sb[1], o.sb[2]]);
        let vs: Vec<String> = v.iter().map(|x| jx(*x)).collect();
        format!("[{}, {}, {}, {}, {}, [{}]]", f, jx(lam), jx(l[0]), jx(l[1]), jx(l[2]), vs.join(","))
    });
    js.push_str("\"point\": [\n");
    js.push_str(&rows.join(",\n"));
    js.push_str("\n],\n");
    eprintln!("point {} rows", rows.len());

    // h5e_form's refusals: the words HAND-8 refused and accepted, and HAND-9's
    let mut h = H5e::new(Trig::Kernel);
    let mut rf = Vec::new();
    for f in [4, -1, 6, 0x100, 0x104, 0x103, 0x105, 8, 12, 0x109, 0x10a, 0x10b, 0x10c, 0x209, 9, 10, 11, 0x0b | 0x200] {
        let r = h.set_form(f);
        rf.push(format!("[{}, {}, {}]", f, r, h.refusals));
    }
    js.push_str("\"refuse\": [\n");
    js.push_str(&rf.join(",\n"));
    js.push_str("\n]\n}\n");
    std::fs::write(out, &js).unwrap();
    eprintln!("wrote {} ({} bytes)", out, js.len());
}

fn main() {
    let a: Vec<String> = std::env::args().skip(1).collect();
    match a.first().map(|s| s.as_str()) {
        Some("light") => {
            let sp = a.iter().position(|x| x == "--spheres").map(|i| a[i + 1].clone());
            light(a[1].parse().unwrap(), a[2].parse().unwrap(), a.get(3).and_then(|x| x.parse().ok()).unwrap_or(0), sp.as_ref())
        }
        Some("electron") => {
            let cases: Vec<(i32, f64)> = a[2..].iter().map(|c| { let (w, l) = c.split_once(':').unwrap(); (w.parse().unwrap(), l.parse().unwrap()) }).collect();
            electron(&a[1], &cases)
        }
        _ => panic!("usage: hand9_pins light <word> <lam> [plants] | electron <out.json> <word>:<lam> ..."),
    }
}
