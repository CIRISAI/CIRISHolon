//! The twin of `engine/kernel/hand9_rays.mjs` (SPEC_HAND9_RAYS.md): the same cells, places, weights and sums on the referee's own
//! point `holon_kernel_ref::h5e::H5e::point`. The gate compares its line with the driver's in every bit pattern and count.
//! usage: hand9_rays_ref <form> <lam> <plants> <threads> <layout> <order> <inner> <polar> <panels> [--points | --fold]
//!        --points writes each point's place and weight as raw little-endian doubles to stdout, the count and the weight to stderr;
//!        --fold compares this fold with the instrument's `Beat2::fold` on the kernel's own directions
use holon_kernel_ref::beat2::{Beat2, Rule, Trig};
use holon_kernel_ref::h5e::H5e;
use std::io::Write;
use std::sync::atomic::{AtomicUsize, Ordering};
use std::sync::Mutex;

const PI: f64 = std::f64::consts::PI;
const TWO_PI: f64 = 2.0 * PI;
const R1: f64 = 0.5;

/// `hand6_num.mjs`'s sincos6, operation for operation.
fn sincos6(x: f64) -> (f64, f64) {
    let n = (x * (2.0 / PI) + 0.5).floor();
    let y = (x - n * 1.5707963267341256) - n * 6.077100506506192e-11;
    let y2 = y * y;
    let s = [-1.0 / 1307674368000.0, 1.0 / 6227020800.0, -1.0 / 39916800.0, 1.0 / 362880.0, -1.0 / 5040.0, 1.0 / 120.0, -1.0 / 6.0].iter().fold(1.0 / 355687428096000.0, |s, c| c + y2 * s);
    let s = y + (y * y2) * s;
    let c = [1.0 / 20922789888000.0, -1.0 / 87178291200.0, 1.0 / 479001600.0, -1.0 / 3628800.0, 1.0 / 40320.0, -1.0 / 720.0, 1.0 / 24.0, -0.5, 1.0].iter().fold(-1.0 / 6402373705728000.0, |t, c| c + y2 * t);
    match (n as i64).rem_euclid(4) {
        0 => (s, c),
        1 => (c, -s),
        2 => (-s, -c),
        _ => (-c, s),
    }
}

fn legendre(n: usize, x: f64) -> (f64, f64) {
    let (mut p0, mut p1) = (1.0, x);
    for k in 2..=n {
        let pk = (((2 * k - 1) as f64) * x * p1 - ((k - 1) as f64) * p0) / (k as f64);
        p0 = p1;
        p1 = pk;
    }
    (p1, ((n as f64) * (x * p1 - p0)) / (x * x - 1.0))
}

/// Gauss-Legendre on [-1, 1], ascending.
fn rule(n: usize) -> Vec<(f64, f64)> {
    let mut v = Vec::new();
    for i in 0..n {
        let mut x = sincos6(PI * ((i as f64) + 0.75) / ((n as f64) + 0.5)).1;
        for _ in 0..100 {
            let (p, dp) = legendre(n, x);
            let dx = p / dp;
            x -= dx;
            if dx.abs() < 1e-15 { break; }
        }
        let dp = legendre(n, x).1;
        // the driver's map to [-1, 1]: mid 0, half 1
        v.push((0.0 + 1.0 * x, 1.0 * (2.0 / ((1.0 - x * x) * (dp * dp)))));
    }
    v.reverse();
    v
}

/// The beat's scalar part at `k`: the fifteen hops on the right, one after another.
fn beat_s(k: [f64; 3]) -> f64 {
    let mut q = [1.0f64, 0.0, 0.0, 0.0];
    for (a, b, c) in [(2usize, 0usize, 1usize), (1, 2, 0), (0, 1, 2)] {
        for (ax, al) in [(a, 0.5), (b, 0.5), (c, 1.0), (b, 0.5), (a, 0.5)] {
            let (si, co) = sincos6(al * k[ax]);
            let [s, x, y, z] = q;
            q = match ax {
                0 => [s * co - x * si, s * si + x * co, y * co + z * si, z * co - y * si],
                1 => [s * co - y * si, x * co - z * si, s * si + y * co, z * co + x * si],
                _ => [s * co - z * si, x * co + y * si, y * co - x * si, s * si + z * co],
            };
        }
    }
    q[0]
}

fn fold_of(n: [f64; 3]) -> f64 {
    let s = |r: f64| beat_s([(0.5 * r) * n[0], (0.5 * r) * n[1], (0.5 * r) * n[2]]);
    let mut lo = 1.0;
    let mut hi = (0..60).find_map(|_| { let h = lo + 0.01; if s(h) <= 0.0 { Some(h) } else { lo = h; None } }).expect("no fold");
    for _ in 0..80 {
        let m = 0.5 * (lo + hi);
        if s(m) > 0.0 { lo = m } else { hi = m }
        if hi - lo < 1e-14 { break; }
    }
    0.5 * (lo + hi)
}

/// A cell: its face, its side, its corner, its halvings toward the fold.
#[derive(Clone, Copy)]
struct Cell { face: usize, h: f64, u: f64, v: f64, k: i32 }

fn read_rays(text: &str) -> Vec<Cell> {
    let l: Vec<&str> = text.lines().filter(|l| !l.is_empty() && !l.starts_with('#')).collect();
    assert!(l.len() == 97 && l[0] == "rays", "not a layout of rays");
    let mut out = Vec::new();
    for (b, line) in l[1..].iter().enumerate() {
        let mut todo = vec![(0u32, ((b >> 2) & 3) as u64, (b & 3) as u64)];
        for ch in line.chars() {
            let (l, i, j) = todo.pop().expect("the cell's text runs on");
            if ch == '+' {
                for (x, y) in [(1, 1), (1, 0), (0, 1), (0, 0)] { todo.push((l + 1, 2 * i + x, 2 * j + y)); }
            } else {
                assert!(ch.is_ascii_lowercase(), "the cell {b} ends badly");
                let h = 1.0 / (2u64 << l) as f64;
                out.push(Cell { face: b >> 4, h, u: -1.0 + h * i as f64, v: -1.0 + h * j as f64, k: (ch as u8 - b'a') as i32 });
            }
        }
        assert!(todo.is_empty(), "the cell {b} ends early");
    }
    out
}

struct Plan { cells: Vec<Cell>, polar: usize, panels: i32, gn: Vec<(f64, f64)>, gi: Vec<(f64, f64)>, gp: Vec<(f64, f64)> }

/// A unit's points and weights in the binding order.
fn unit(p: &Plan, u: usize) -> Vec<([f64; 3], f64)> {
    let mut out = Vec::new();
    if u < p.polar {
        let (z, wz) = p.gp[u];
        let (s, np) = ((1.0 - z * z).sqrt(), 2 * p.polar);
        let wa = wz * (TWO_PI / np as f64);
        for j in 0..np {
            let (sp, cp) = sincos6((TWO_PI * (j as f64 + 0.5)) / np as f64);
            let n = [s * cp, s * sp, z];
            for t in (0..p.panels).rev() {
                let hi = R1 / 2f64.powi(t);
                let (half, mid) = (0.25 * hi, 0.75 * hi);
                for &(x, w) in &p.gi {
                    let r = mid + half * x;
                    out.push((n.map(|c| r * c), (wa * (half * w)) * (r * r)));
                }
            }
        }
        return out;
    }
    let c = p.cells[u - p.polar];
    let (ax, hh) = (c.face >> 1, 0.5 * c.h);
    for &(xi, wi) in &p.gn {
        for &(xj, wj) in &p.gn {
            let (a, b) = (c.u + hh * (xi + 1.0), c.v + hh * (xj + 1.0));
            let q2 = (1.0 + a * a) + b * b;
            let nn = q2.sqrt();
            let mut e = [0.0; 3];
            e[ax] = (if c.face & 1 == 1 { 1.0 } else { -1.0 }) / nn;
            e[(ax + 1) % 3] = a / nn;
            e[(ax + 2) % 3] = b / nn;
            let wa = ((hh * wi) * (hh * wj)) / (q2 * nn);
            let rf = fold_of(e);
            let len = rf - R1;
            for t in 0..=c.k {
                let lo = if t == 0 { 0.0 } else { len / 2f64.powi(c.k - t + 1) };
                let hi = len / 2f64.powi(c.k - t);
                let half = 0.5 * (hi - lo);
                for &(x, w) in &p.gn {
                    let r = rf - (lo + half * (x + 1.0));
                    out.push((e.map(|c| r * c), (wa * (half * w)) * (r * r)));
                }
            }
        }
    }
    out
}

fn hex(x: f64) -> String { format!("0x{:016x}", x.to_bits()) }

fn main() {
    let mut a: Vec<String> = std::env::args().skip(1).collect();
    // amendment 3 section 4 item 4: the point's two steps times this (the twin's alone)
    let hscale: f64 = match a.iter().position(|x| x == "--hscale") {
        Some(i) => { let v = a[i + 1].parse().unwrap(); a.drain(i..i + 2); v }
        None => 1.0,
    };
    assert!(a.len() >= 9, "usage: hand9_rays_ref <form> <lam> <plants> <threads> <layout> <order> <inner> <polar> <panels> [--points | --fold] [--hscale s]");
    let int = |i: usize| a[i].parse::<usize>().unwrap();
    let (form, lam, plants, threads) = (int(0) as i32, a[1].parse::<f64>().unwrap(), int(2) as i32, int(3));
    let p = Plan { cells: read_rays(&std::fs::read_to_string(&a[4]).unwrap()), polar: int(7), panels: int(8) as i32, gn: rule(int(5)), gi: rule(int(6)), gp: rule(int(7)) };
    let units = p.polar + p.cells.len();
    let flag = a.get(9).map(String::as_str);
    if flag == Some("--fold") {
        let mut b = Beat2::new(Trig::Kernel);
        b.rule(Rule::six(6, 4, 1.0, 4, 6, 4));
        let worst = (0..b.ndir()).map(|d| (fold_of(b.direction(d).0) - b.fold_dir(d)).abs()).fold(0.0f64, f64::max);
        println!("FOLD directions={} worst={worst:.3e}", b.ndir());
        return;
    }
    if flag == Some("--points") {
        let mut o = std::io::BufWriter::new(std::io::stdout().lock());
        let (mut n, mut vol) = (0usize, 0.0);
        for u in 0..units {
            let mut s = 0.0;
            for (l, w) in unit(&p, u) {
                for x in [l[0], l[1], l[2], w] { o.write_all(&x.to_le_bytes()).unwrap(); }
                s += w;
                n += 1;
            }
            vol += s;
        }
        o.flush().unwrap();
        eprintln!("points={n} weight_bits={}", hex(vol));
        return;
    }
    let next = AtomicUsize::new(0);
    let sums = Mutex::new(vec![([0.0f64; 4], 0usize); units]);
    std::thread::scope(|sc| {
        for _ in 0..threads {
            sc.spawn(|| {
                let mut e = H5e::new(Trig::Kernel);
                assert!(e.set_form(form) == 1 && e.set(lam, plants) == 1, "the referee refused the form, the strength or the plants");
                e.hscale = hscale;
                loop {
                    let u = next.fetch_add(1, Ordering::Relaxed);
                    if u >= units { break; }
                    let pts = unit(&p, u);
                    let mut s = [0.0f64; 4];
                    for (l, w) in &pts {
                        let v = e.point(*l).expect("the referee refused a point").v;
                        for q in 0..3 { s[q] += w * v[q]; }
                        s[3] += w;
                    }
                    sums.lock().unwrap()[u] = (s, pts.len());
                }
            });
        }
    });
    let sums = sums.into_inner().unwrap();
    let (mut s, mut i, mut n) = ([0.0f64; 4], [0.0f64; 4], 0usize);
    for (u, (v, c)) in sums.iter().enumerate() {
        for q in 0..4 {
            s[q] += v[q];
            if u < p.polar { i[q] += v[q]; }
        }
        n += c;
    }
    let (p3, c) = ((TWO_PI * TWO_PI) * TWO_PI, 1.0 / ((24.0 * PI) * PI));
    let x = [0, 1, 2].map(|j| -(s[j] / p3 + c));
    let d = ((x[0] + x[1]) + x[2]) / 3.0;
    println!("OK form={form} lam={} plants={plants} cells={} order={} inner={} polar={} panels={}{} points={n} X0_bits={} X1_bits={} X2_bits={} D_bits={} S0_bits={} S1_bits={} S2_bits={} S3_bits={} I0_bits={} I1_bits={} I2_bits={} I3_bits={}",
        a[1], p.cells.len(), a[5], a[6], a[7], a[8], if hscale == 1.0 { String::new() } else { format!(" hscale={hscale}") }, hex(x[0]), hex(x[1]), hex(x[2]), hex(d), hex(s[0]), hex(s[1]), hex(s[2]), hex(s[3]), hex(i[0]), hex(i[1]), hex(i[2]), hex(i[3]));
}
