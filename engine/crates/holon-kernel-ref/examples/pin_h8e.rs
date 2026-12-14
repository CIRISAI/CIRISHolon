//! Pin writer for HAND-8's form selector on the electron (`engine/kernel/SPEC_HAND8_MASS.md` section 4, G-M0 (i)): writes
//! `engine/kernel/pins_h8e.json` from the bit referee `holon_kernel_ref::h5e` in kernel mode, at `f` in `{3, 5}` and `lam`
//! in `{0, 0.25, 1}`, no plant (with amendment 1: P-M0 is bit `0x100` of the form word). The mass rows are
//! `holon_kernel_ref::mass8`, which `h5e` calls for `f != 0`. Every input and output is written as bits.
//!
//! - `mass`: 1,000 loop points (`seed = 0x4838_2030`, drawn as `pin_h5e`'s sigma points): `m(p)`, `m(k)`, `m1_a(l, k)`,
//!   `m1_a(-l, p)`, `m2_a(l, p)` for `a = 0, 1, 2`, `k = p - l`.
//! - `sigma`: the same 1,000 loop points through `h5e_sigma` (40 words).
//! - `point`: 256 points inside `F` (L2's `point_points` at level 1, `seed = 0x4838_2028`) and L2's special points
//!   through `h5e_point` (14 words).
//! - `refuse`: `h5e_form` at `4`, `-1`, `6`, `0x100`, `0x104` (refused) and `0x103`, `0x105` (accepted) with the running count.
//! Usage: `pin_h8e [loop_count point_count]`; threads from `H8E_THREADS` (default 1).

use holon_kernel_ref::beat2::{scripts, Beat2, Trig};
use holon_kernel_ref::h5e::H5e;
use holon_kernel_ref::mass8::Mass8;

struct G(u64);
impl G {
    fn g(&mut self) -> f64 {
        self.0 = self.0.wrapping_mul(6364136223846793005).wrapping_add(1442695040888963407);
        ((self.0 >> 11) as f64) / (1u64 << 53) as f64
    }
}

fn hx(x: f64) -> String {
    format!("\"0x{:016x}\"", x.to_bits())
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

fn main() {
    let a: Vec<usize> = std::env::args().skip(1).map(|x| x.parse().unwrap()).collect();
    let (nl, np) = if a.len() == 2 { (a[0], a[1]) } else { (1000, 256) };
    let threads: usize = std::env::var("H8E_THREADS").ok().and_then(|x| x.parse().ok()).unwrap_or(1);
    let zs = [1.0, 1.0 + 1e-3, 1.0 - 1e-3, 1.0 + 2e-3, 1.0 - 2e-3];
    let mut g = G(0x4838_2030);
    let mut sp = Vec::new();
    for _ in 0..nl {
        let l = [(2.0 * g.g() - 1.0) * 1.3, (2.0 * g.g() - 1.0) * 1.3, (2.0 * g.g() - 1.0) * 1.3];
        let z = zs[((5.0 * g.g()).floor() as usize).min(4)];
        let mut p = [0.0f64; 3];
        if g.g() >= 0.5 {
            let v = 0.02 * (2.0 * g.g() - 1.0);
            let j = ((3.0 * g.g()).floor() as usize).min(2);
            p[j] = v;
        }
        sp.push((z, p, l));
    }
    let b = Beat2::new(Trig::Kernel);
    let mut pts = scripts::point_points(&b, 0x4838_2028, np);
    pts.extend(scripts::special_points());
    let cases: Vec<(i32, f64)> = [3, 5].iter().flat_map(|&f| [0.0, 0.25, 1.0].iter().map(move |&l| (f, l))).collect();
    let mut js = String::from("{\n\"contract\": \"engine/kernel/SPEC_HAND8_MASS.md\",\n");

    let items: Vec<(i32, f64, usize)> = cases.iter().flat_map(|&(f, lam)| (0..sp.len()).map(move |i| (f, lam, i))).collect();
    let rows = par(items.len(), threads, |n| {
        let (f, lam, i) = items[n];
        let (z, p, l) = sp[i];
        let mut h = H5e::new(Trig::Kernel);
        assert_eq!(h.set(lam, 0), 1);
        assert_eq!(h.set_form(f), 1);
        let k = [p[0] - l[0], p[1] - l[1], p[2] - l[2]];
        let nl = [-l[0], -l[1], -l[2]];
        let list: Vec<(usize, f64)> = holon_unify::lorentz3::beat_list().iter().map(|s| (s.axis, s.alpha)).collect();
        let m8 = Mass8 { form: f, lam, plant_pm0: false, list: &list, sincos: holon_kernel_ref::loop1::sincos };
        let mut v = vec![m8.m(p), m8.m(k)];
        for a in 0..3 {
            v.push(m8.m1(a, l, k));
        }
        for a in 0..3 {
            v.push(m8.m1(a, nl, p));
        }
        for a in 0..3 {
            v.push(m8.m2(a, l, p));
        }
        let mv: Vec<String> = v.iter().map(|x| hx(*x)).collect();
        let out = h.sigma(z, p, l).expect("in bounds");
        let sv: Vec<String> = out.iter().map(|x| hx(*x)).collect();
        let head = format!("{}, {}, {}, {}, {}, {}, {}, {}, {}", f, hx(lam), hx(z), hx(p[0]), hx(p[1]), hx(p[2]), hx(l[0]), hx(l[1]), hx(l[2]));
        (format!("[{}, [{}]]", head, mv.join(",")), format!("[{}, [{}]]", head, sv.join(",")))
    });
    js.push_str("\"mass\": [\n");
    js.push_str(&rows.iter().map(|r| r.0.clone()).collect::<Vec<_>>().join(",\n"));
    js.push_str("\n],\n\"sigma\": [\n");
    js.push_str(&rows.iter().map(|r| r.1.clone()).collect::<Vec<_>>().join(",\n"));
    js.push_str("\n],\n");
    eprintln!("mass and sigma {} rows each", rows.len());

    let items: Vec<(i32, f64, usize)> = cases.iter().flat_map(|&(f, lam)| (0..pts.len()).map(move |i| (f, lam, i))).collect();
    let rows = par(items.len(), threads, |n| {
        let (f, lam, i) = items[n];
        let l = pts[i];
        let mut h = H5e::new(Trig::Kernel);
        assert_eq!(h.set(lam, 0), 1);
        assert_eq!(h.set_form(f), 1);
        let o = h.point(l).expect("in bounds");
        let mut v: Vec<f64> = o.v.to_vec();
        v.extend([o.hz, o.hp, o.sa, o.sb[0], o.sb[1], o.sb[2]]);
        let vs: Vec<String> = v.iter().map(|x| hx(*x)).collect();
        format!("[{}, {}, {}, {}, {}, [{}]]", f, hx(lam), hx(l[0]), hx(l[1]), hx(l[2]), vs.join(","))
    });
    js.push_str("\"point\": [\n");
    js.push_str(&rows.join(",\n"));
    js.push_str("\n],\n");
    eprintln!("point {} rows", rows.len());

    let mut h = H5e::new(Trig::Kernel);
    let mut rf = Vec::new();
    for f in [4, -1, 6, 0x100, 0x104, 0x103, 0x105] {
        let r = h.set_form(f);
        rf.push(format!("[{}, {}, {}]", f, r, h.refusals));
    }
    js.push_str("\"refuse\": [\n");
    js.push_str(&rf.join(",\n"));
    js.push_str("\n]\n}\n");
    let mut path = std::path::PathBuf::from(env!("CARGO_MANIFEST_DIR"));
    path.push("../../kernel/pins_h8e.json");
    std::fs::write(&path, &js).unwrap();
    eprintln!("wrote {} ({} bytes)", path.display(), js.len());
}
