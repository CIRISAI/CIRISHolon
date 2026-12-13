//! Pin writer for the HAND-5 electron fragment (`engine/kernel/SPEC_HAND5_ELECTRON.md` section 7, H5E-G1(a)): writes
//! `engine/kernel/pins_h5e.json` from the bit referee `holon_kernel_ref::h5e` in kernel mode. Every input is written as bits.
//!
//! - `sigma`: 512 points (`seed = 0x4835_2030`: `l` uniform in `[-1.3, 1.3]^3`, `z` in `{1, 1 +- 1e-3, 1 +- 2e-3}`, `p` zero
//!   or `0.02 (2 g - 1) e_j`), at `lam` in `{0, 0.25, 1}` with no plant, and each plant bit alone at `lam = 1`.
//! - `point`: 256 points inside `F` (L2's `point_points` at level 1, `seed = 0x4835_2028`) and L2's special points, at `lam`
//!   in `{0, 1}` with no plant, and each plant bit alone at `lam = 1`.
//! - `dir`: level 1, 16 directions (`seed = 0x4835_2031`, with `d = 0` and `ndir - 1`), at `lam` in `{0, 1}`.
//! - `refuse`: the refused calls with their returns and the running count.
//! Usage: `pin_h5e [sigma_count point_count dir_count]` (the defaults are the contract's).

use holon_kernel_ref::beat2::{scripts, Beat2, Trig};
use holon_kernel_ref::h5e::H5e;
use std::fmt::Write as _;

struct G(u64);
impl G {
    fn g(&mut self) -> f64 {
        self.0 = self.0.wrapping_mul(6364136223846793005).wrapping_add(1442695040888963407);
        ((self.0 >> 11) as f64) / (1u64 << 53) as f64
    }
}

const THREADS: usize = 4;
const PLANTS: [i32; 8] = [0x01, 0x02, 0x04, 0x08, 0x10, 0x20, 0x40, 0x80];

fn hx(x: f64) -> String {
    format!("\"0x{:016x}\"", x.to_bits())
}

fn par<T: Send, F: Fn(usize) -> T + Sync>(n: usize, f: F) -> Vec<T> {
    let mut out: Vec<Option<T>> = (0..n).map(|_| None).collect();
    let chunk = n.div_ceil(THREADS).max(1);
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
    let (ns, np, nd) = if a.len() == 3 { (a[0], a[1], a[2]) } else { (512, 256, 16) };
    let mut js = String::new();
    js.push_str("{\n\"contract\": \"engine/kernel/SPEC_HAND5_ELECTRON.md\",\n");

    // ---- sigma
    let zs = [1.0, 1.0 + 1e-3, 1.0 - 1e-3, 1.0 + 2e-3, 1.0 - 2e-3];
    let mut g = G(0x4835_2030);
    let mut sp = Vec::new();
    for _ in 0..ns {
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
    let mut cases: Vec<(f64, i32)> = vec![(0.0, 0), (0.25, 0), (1.0, 0)];
    cases.extend(PLANTS.iter().map(|&b| (1.0, b)));
    let items: Vec<(f64, i32, usize)> = cases.iter().flat_map(|&(lam, pl)| (0..sp.len()).map(move |i| (lam, pl, i))).collect();
    let rows = par(items.len(), |n| {
        let (lam, pl, i) = items[n];
        let (z, p, l) = sp[i];
        let mut h = H5e::new(Trig::Kernel);
        assert_eq!(h.set(lam, pl), 1);
        let out = h.sigma(z, p, l).expect("in bounds");
        let mut s = format!("[{}, {}, {}, {}, {}, {}, {}, {}, {}, [", hx(lam), pl, hx(z), hx(p[0]), hx(p[1]), hx(p[2]), hx(l[0]), hx(l[1]), hx(l[2]));
        for (k, v) in out.iter().enumerate() {
            if k > 0 {
                s.push(',');
            }
            s.push_str(&hx(*v));
        }
        s.push_str("]]");
        s
    });
    js.push_str("\"sigma\": [\n");
    js.push_str(&rows.join(",\n"));
    js.push_str("\n],\n");
    eprintln!("sigma {} rows", rows.len());

    // ---- point
    let b = Beat2::new(Trig::Kernel);
    let mut pts = scripts::point_points(&b, 0x4835_2028, np);
    pts.extend(scripts::special_points());
    let mut cases: Vec<(f64, i32)> = vec![(0.0, 0), (1.0, 0)];
    cases.extend(PLANTS.iter().map(|&b| (1.0, b)));
    let items: Vec<(f64, i32, usize)> = cases.iter().flat_map(|&(lam, pl)| (0..pts.len()).map(move |i| (lam, pl, i))).collect();
    let rows = par(items.len(), |n| {
        let (lam, pl, i) = items[n];
        let l = pts[i];
        let mut h = H5e::new(Trig::Kernel);
        assert_eq!(h.set(lam, pl), 1);
        let o = h.point(l).expect("in bounds");
        let mut v: Vec<f64> = o.v.to_vec();
        v.extend([o.hz, o.hp, o.sa, o.sb[0], o.sb[1], o.sb[2]]);
        let vs: Vec<String> = v.iter().map(|x| hx(*x)).collect();
        format!("[{}, {}, {}, {}, {}, [{}]]", hx(lam), pl, hx(l[0]), hx(l[1]), hx(l[2]), vs.join(","))
    });
    js.push_str("\"point\": [\n");
    js.push_str(&rows.join(",\n"));
    js.push_str("\n],\n");
    eprintln!("point {} rows", rows.len());

    // ---- dir (level 1)
    let ndir = b.ndir();
    let mut g = G(0x4835_2031);
    let mut ds: Vec<i64> = vec![0, ndir as i64 - 1];
    while ds.len() < nd {
        ds.push(((g.g() * ndir as f64).floor() as i64).min(ndir as i64 - 1));
    }
    let items: Vec<(f64, i64)> = [0.0, 1.0].iter().flat_map(|&lam| ds.iter().map(move |&d| (lam, d))).collect();
    let rows = par(items.len(), |n| {
        let (lam, d) = items[n];
        let bb = Beat2::new(Trig::Kernel);
        let mut h = H5e::new(Trig::Kernel);
        assert_eq!(h.set(lam, 0), 1);
        let (part, cnt) = h.dir(&bb, d);
        let vs: Vec<String> = part.iter().map(|x| hx(*x)).collect();
        format!("[{}, 0, 1, {}, {}, [{}]]", hx(lam), d, cnt, vs.join(","))
    });
    js.push_str("\"dir\": [\n");
    js.push_str(&rows.join(",\n"));
    js.push_str("\n],\n");
    eprintln!("dir {} rows", rows.len());

    // ---- refusals (one referee, the running count)
    let mut h = H5e::new(Trig::Kernel);
    let mut rf = Vec::new();
    let r = h.set(-0.1, 0);
    rf.push(format!("[\"set\", {}, 0, {}, {}]", hx(-0.1), r, h.refusals));
    let r = h.set(4.5, 0);
    rf.push(format!("[\"set\", {}, 0, {}, {}]", hx(4.5), r, h.refusals));
    let r = h.set(1.0, 0x100);
    rf.push(format!("[\"set\", {}, 256, {}, {}]", hx(1.0), r, h.refusals));
    let r = h.sigma(2.0, [0.0; 3], [0.1, 0.2, 0.3]).is_some() as i32;
    rf.push(format!("[\"sigma\", {}, {}, {}, {}, {}, {}, {}, {}, {}]", hx(2.0), hx(0.0), hx(0.0), hx(0.0), hx(0.1), hx(0.2), hx(0.3), r, h.refusals));
    let r = h.sigma(1.0, [1.5, 0.0, 0.0], [0.1, 0.2, 0.3]).is_some() as i32;
    rf.push(format!("[\"sigma\", {}, {}, {}, {}, {}, {}, {}, {}, {}]", hx(1.0), hx(1.5), hx(0.0), hx(0.0), hx(0.1), hx(0.2), hx(0.3), r, h.refusals));
    let r = h.point([9.0, 0.0, 0.0]).is_some() as i32;
    rf.push(format!("[\"point\", {}, {}, {}, {}, {}]", hx(9.0), hx(0.0), hx(0.0), r, h.refusals));
    let (_, r) = h.dir(&b, -1);
    rf.push(format!("[\"dir\", -1, {}, {}]", r, h.refusals));
    let (_, r) = h.dir(&b, ndir as i64);
    rf.push(format!("[\"dir\", {}, {}, {}]", ndir, r, h.refusals));
    js.push_str("\"refuse\": [\n");
    js.push_str(&rf.join(",\n"));
    js.push_str("\n]\n}\n");

    let mut path = std::path::PathBuf::from(env!("CARGO_MANIFEST_DIR"));
    path.push("../../kernel/pins_h5e.json");
    std::fs::write(&path, &js).unwrap();
    let mut sum = String::new();
    let _ = write!(sum, "{}", js.len());
    eprintln!("wrote {} ({} bytes)", path.display(), sum);
}
