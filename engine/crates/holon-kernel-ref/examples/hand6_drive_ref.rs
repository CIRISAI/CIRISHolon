//! The twin of `engine/kernel/hand6_drive.mjs` (SPEC_HAND6_DRIVE.md): the same layout, steps, calls and sums, line for line, on
//! `holon_kernel_ref::hand5::eval5` (the certified point's Rust referee, bit for bit with `kernel_h5.wasm`). It sits in
//! `holon-kernel-ref` because `holon-unify` does not depend on the kernel's referee. Gate G-ZT compares its line with the
//! driver's in every bit pattern and count.
//! usage: hand6_drive_ref <lam> <N> <plants> <threads> [--nr n --nc n --np n] [--hscale 0.5] [--plant-onesided] [--plant-hball]
//!        [--layout path --order n [--mirror] [--points]]   amendment 6: the exterior on a tree of boxes, N its count; --points
//!        writes each mode's k, step and weight as raw little-endian doubles to stdout, the count and the weights' sum to stderr
//!        [--mass-rev]   amendment 6, the twin's alone: on forms 9, 10, 11 with bit 0x10, the reversed carrier whole, its mass on
//!        the reversed beat (HAND9_AMEND3 section 4 item 10; the kernel's bit leaves the mass on the forward beat)
use holon_kernel_ref::hand5::{eval5f, pol_integrand5f_g, CARRIER_REV};
use holon_kernel_ref::kept9::KeptPlants;

const PI: f64 = std::f64::consts::PI;
const TWO_PI: f64 = 2.0 * PI;
const PIO2_HI: f64 = 1.5707963267341256;
const PIO2_LO: f64 = 6.077100506506192e-11;
const LN2_HI: f64 = 0.6931471803691238;
const LN2_LO: f64 = 1.9082149292705877e-10;
const NL: usize = 16;
const NC: usize = 52;
const HMAX: f64 = 0.0009765625;
/// amendment 5: the cap on the forms 9, 10, 11
const HMAX9: f64 = 0.00048828125;

fn sincos6(x: f64) -> (f64, f64) {
    let two_over_pi = 2.0 / PI;
    let n = (x * two_over_pi + 0.5).floor();
    let y = (x - n * PIO2_HI) - n * PIO2_LO;
    let y2 = y * y;
    let mut s = 1.0 / 355687428096000.0;
    s = (-1.0 / 1307674368000.0) + y2 * s;
    s = (1.0 / 6227020800.0) + y2 * s;
    s = (-1.0 / 39916800.0) + y2 * s;
    s = (1.0 / 362880.0) + y2 * s;
    s = (-1.0 / 5040.0) + y2 * s;
    s = (1.0 / 120.0) + y2 * s;
    s = (-1.0 / 6.0) + y2 * s;
    s = y + (y * y2) * s;
    let mut c = -1.0 / 6402373705728000.0;
    c = (1.0 / 20922789888000.0) + y2 * c;
    c = (-1.0 / 87178291200.0) + y2 * c;
    c = (1.0 / 479001600.0) + y2 * c;
    c = (-1.0 / 3628800.0) + y2 * c;
    c = (1.0 / 40320.0) + y2 * c;
    c = (-1.0 / 720.0) + y2 * c;
    c = (1.0 / 24.0) + y2 * c;
    c = (-0.5) + y2 * c;
    c = 1.0 + y2 * c;
    match (((n as i64) % 4) + 4) % 4 {
        0 => (s, c),
        1 => (c, -s),
        2 => (-s, -c),
        _ => (-c, s),
    }
}

fn exp6(x: f64) -> f64 {
    if x < -700.0 {
        return 0.0;
    }
    let inv_ln2 = 1.0 / 0.6931471805599453;
    let n = (x * inv_ln2 + 0.5).floor();
    let y = (x - n * LN2_HI) - n * LN2_LO;
    let mut c = [0.0f64; 21];
    c[0] = 1.0;
    for k in 1..=20 {
        c[k] = c[k - 1] / (k as f64);
    }
    let mut p = c[20];
    for k in (0..20).rev() {
        p = c[k] + y * p;
    }
    p * f64::from_bits(((n as i64 + 1023) as u64) << 52)
}

fn erfc6(x: f64) -> f64 {
    if x < 0.0 {
        return 2.0 - erfc6(-x);
    }
    let sqrt_pi = PI.sqrt();
    if x < 2.5 {
        let two_over_sqrt_pi = 2.0 / sqrt_pi;
        let mut term = x;
        let mut sum = x;
        let t2 = 2.0 * (x * x);
        for n in 1..80 {
            term = (term * t2) / ((2 * n + 1) as f64);
            sum = sum + term;
        }
        return 1.0 - (two_over_sqrt_pi * exp6(-(x * x))) * sum;
    }
    let mut t = x;
    for n in (1..=60).rev() {
        t = x + ((n as f64) * 0.5) / t;
    }
    exp6(-(x * x)) / (sqrt_pi * t)
}

fn psi(r: f64) -> f64 {
    erfc6((r - 0.45) / 0.05) * 0.5
}

fn legendre(n: usize, x: f64) -> (f64, f64) {
    let (mut p0, mut p1) = (1.0f64, x);
    for k in 2..=n {
        let pk = (((2 * k - 1) as f64) * x * p1 - ((k - 1) as f64) * p0) / (k as f64);
        p0 = p1;
        p1 = pk;
    }
    (p1, ((n as f64) * (x * p1 - p0)) / (x * x - 1.0))
}

fn gauss_legendre(n: usize, a: f64, b: f64) -> (Vec<f64>, Vec<f64>) {
    let (mut xs, mut ws) = (Vec::new(), Vec::new());
    for i in 0..n {
        let mut x = sincos6(PI * ((i as f64) + 0.75) / ((n as f64) + 0.5)).1;
        for _ in 0..100 {
            let (p, dp) = legendre(n, x);
            let dx = p / dp;
            x = x - dx;
            if dx.abs() < 1e-15 {
                break;
            }
        }
        let (_, dp) = legendre(n, x);
        xs.push(x);
        ws.push(2.0 / ((1.0 - x * x) * (dp * dp)));
    }
    let (half, mid) = ((b - a) * 0.5, (a + b) * 0.5);
    let nodes = (0..n).rev().map(|i| mid + half * xs[i]).collect();
    let weights = (0..n).rev().map(|i| half * ws[i]).collect();
    (nodes, weights)
}

struct Lay {
    rn: Vec<f64>,
    rw: Vec<f64>,
    cn: Vec<f64>,
    cw: Vec<f64>,
    dphi: f64,
    cph: Vec<f64>,
    sph: Vec<f64>,
}

fn ball_layout(nr: usize, nc: usize, np: usize) -> Lay {
    let (a, aw) = gauss_legendre(nr, 0.0, 0.3);
    let (b, bw) = gauss_legendre(nr, 0.3, 0.9);
    let (cn, cw) = gauss_legendre(nc, -1.0, 1.0);
    let dphi = TWO_PI / (np as f64);
    let (mut cph, mut sph) = (Vec::new(), Vec::new());
    for u in 0..np {
        let (s, c) = sincos6((u as f64) * dphi);
        cph.push(c);
        sph.push(s);
    }
    Lay { rn: [a, b].concat(), rw: [aw, bw].concat(), cn, cw, dphi, cph, sph }
}

#[derive(Clone)]
struct Cfg {
    lam: f64,
    plants: i32,
    n: usize,
    h: f64,
    hscale: f64,
    hball: bool,
    onesided: bool,
    /// SPEC_HAND6_DRIVE_AMEND3: HAND-8's mass form
    form: i32,
    /// SPEC_HAND6_DRIVE_AMEND6: the exterior's boxes (centre, side), the rule a side, the modes negated
    boxes: Option<Vec<([f64; 3], [f64; 3])>>,
    rule: (Vec<f64>, Vec<f64>),
    mirror: bool,
    mass_rev: bool,
}

/// amendment 6: the modes of box `u` in order, each its `k`, step and weight
fn box_modes(cfg: &Cfg, u: usize) -> Vec<([f64; 3], f64, f64)> {
    let (c, s) = cfg.boxes.as_ref().unwrap()[u];
    let (x, w) = &cfg.rule;
    let smin = s[0].min(s[1]).min(s[2]);
    let half = [s[0] * 0.5, s[1] * 0.5, s[2] * 0.5];
    let vol = (half[0] * half[1]) * half[2];
    let at = |a: usize, i: usize| {
        let mut k = c[a] + half[a] * x[i];
        if k >= PI { k = k - TWO_PI; }
        if cfg.mirror { -k } else { k }
    };
    let n = x.len();
    let mut out = Vec::with_capacity(n * n * n);
    for i in 0..n { for j in 0..n { for l in 0..n {
        let k = [at(0, i), at(1, j), at(2, l)];
        let r = ((k[0] * k[0] + k[1] * k[1]) + k[2] * k[2]).sqrt();
        out.push((k, step_of(r, cfg.hscale, false, cfg.hmax(), smin), (vol * ((w[i] * w[j]) * w[l])) * (1.0 - psi(r))));
    } } }
    out
}

impl Cfg {
    fn hmax(&self) -> f64 { if self.form & 0xff >= 9 { HMAX9 } else { HMAX } }
}

fn step_of(r: f64, hscale: f64, hball: bool, hmax: f64, smin: f64) -> f64 {
    let mut h = if hball { r / 2.0 } else { r / 64.0 };
    if !hball && smin / 64.0 < h {
        h = smin / 64.0;
    }
    if !hball && !(h < hmax) {
        h = hmax;
    }
    if hscale != 1.0 {
        h = h * hscale;
    }
    h
}

fn lines_of(cfg: &Cfg, k: [f64; 3], h: f64) -> [f64; NL] {
    let mut iv = [0.0f64; NC];
    let h2 = h * 0.5;
    for j in 0..NC {
        let (f, c) = (j / 13, j % 13);
        let mut q = [0.0f64; 3];
        if c > 0 {
            let (x, s) = ((c - 1) / 4, (c - 1) % 4);
            q[x] = match s {
                0 => h,
                1 => -h,
                2 => h2,
                _ => -h2,
            };
        }
        let v = if cfg.mass_rev {
            pol_integrand5f_g(cfg.form, f, cfg.plants as u32, cfg.lam, q, k, [0, 1, 2], KeptPlants { rev: true, ..Default::default() })
        } else {
            eval5f(cfg.form, f as i32, cfg.plants, cfg.lam, q, k).expect("the point refused")
        };
        assert!(v[0].is_finite(), "the point is not finite");
        iv[j] = v[0];
    }
    let mut l = [0.0f64; NL];
    for f in 0..4 {
        let i0 = iv[13 * f];
        for x in 0..3 {
            let b = 13 * f + 1 + 4 * x;
            l[3 * f + x] = if cfg.onesided {
                ((2.0 * (iv[b] - i0)) / (h * h)) / 2.0
            } else {
                let sh = ((iv[b] + iv[b + 1]) - 2.0 * i0) / (2.0 * (h * h));
                let sh2 = ((iv[b + 2] + iv[b + 3]) - 2.0 * i0) / (2.0 * (h2 * h2));
                (4.0 * sh2 - sh) / 3.0
            };
        }
        l[12 + f] = i0;
    }
    l
}

fn unit_sums(cfg: &Cfg, lay: &Lay, u: usize) -> ([f64; NL], usize) {
    let mut acc = [0.0f64; NL];
    let mut cnt = 0usize;
    let n = cfg.n;
    if u < n && cfg.boxes.is_some() {
        for (k, h, w) in box_modes(cfg, u) {
            let l = lines_of(cfg, k, h);
            for i in 0..NL {
                acc[i] = acc[i] + w * l[i];
            }
            cnt += 1;
        }
    } else if u < n {
        let hh = cfg.h;
        let k0 = -PI + ((u as f64) + 0.5) * hh;
        let w3 = (hh * hh) * hh;
        for i1 in 0..n {
            let k1 = -PI + ((i1 as f64) + 0.5) * hh;
            for i2 in 0..n {
                let k2 = -PI + ((i2 as f64) + 0.5) * hh;
                let r = ((k0 * k0 + k1 * k1) + k2 * k2).sqrt();
                let w = w3 * (1.0 - psi(r));
                let l = lines_of(cfg, [k0, k1, k2], step_of(r, cfg.hscale, false, cfg.hmax(), f64::INFINITY));
                for i in 0..NL {
                    acc[i] = acc[i] + w * l[i];
                }
                cnt += 1;
            }
        }
    } else {
        let p = u - n;
        let r = lay.rn[p];
        let h = step_of(r, cfg.hscale, cfg.hball, cfg.hmax(), f64::INFINITY);
        for t in 0..lay.cn.len() {
            let c = lay.cn[t];
            let s = (1.0 - c * c).sqrt();
            let wt = lay.cw[t] * lay.dphi;
            for v in 0..lay.cph.len() {
                let l = lines_of(cfg, [r * (s * lay.cph[v]), r * (s * lay.sph[v]), r * c], h);
                for i in 0..NL {
                    acc[i] = acc[i] + wt * l[i];
                }
                cnt += 1;
            }
        }
    }
    (acc, cnt)
}

fn hex(x: f64) -> String {
    format!("0x{:016x}", x.to_bits())
}

fn main() {
    let args: Vec<String> = std::env::args().skip(1).collect();
    let (mut nr, mut nc, mut np, mut hscale, mut onesided, mut hball) = (48usize, 48usize, 96usize, 1.0f64, false, false);
    let (mut no_ext, mut no_ball) = (false, false);
    let mut form = 0i32;
    let (mut layout, mut order, mut mirror, mut points, mut mass_rev) = (None::<String>, 0usize, false, false, false);
    let mut pos = Vec::new();
    let mut i = 0;
    while i < args.len() {
        match args[i].as_str() {
            "--nr" => { i += 1; nr = args[i].parse().unwrap(); }
            "--nc" => { i += 1; nc = args[i].parse().unwrap(); }
            "--np" => { i += 1; np = args[i].parse().unwrap(); }
            "--hscale" => { i += 1; hscale = args[i].parse().unwrap(); }
            "--plant-onesided" => onesided = true,
            "--plant-hball" => hball = true,
            "--no-ext" => no_ext = true,
            "--no-ball" => no_ball = true,
            "--form" => { i += 1; form = args[i].parse().unwrap(); }
            "--layout" => { i += 1; layout = Some(args[i].clone()); }
            "--order" => { i += 1; order = args[i].parse().unwrap(); }
            "--mirror" => mirror = true,
            "--points" => points = true,
            "--mass-rev" => mass_rev = true,
            a => pos.push(a.to_string()),
        }
        i += 1;
    }
    let lam: f64 = pos[0].parse().unwrap();
    let n: usize = pos[1].parse().unwrap();
    let plants: i32 = pos[2].parse().unwrap();
    let threads: usize = pos[3].parse().unwrap();
    assert!(!mass_rev || (form >= 9 && plants == CARRIER_REV as i32), "--mass-rev is the reversed carrier's, on forms 9, 10, 11 with bit 0x10 alone");
    let boxes = layout.as_ref().map(|p| holon_unify::hand9_box::read_layout(&std::fs::read_to_string(p).expect("the layout")).0);
    if let Some(b) = &boxes {
        assert_eq!(b.len(), n, "N must be the layout's count of boxes");
    }
    let rule = if boxes.is_some() { gauss_legendre(order, -1.0, 1.0) } else { (Vec::new(), Vec::new()) };
    let cfg = Cfg { lam, plants, n, h: TWO_PI / (n as f64), hscale, hball, onesided, form, boxes, rule, mirror, mass_rev };
    if points {
        use std::io::Write;
        let mut out = std::io::BufWriter::new(std::io::stdout().lock());
        let (mut cnt, mut vol) = (0usize, 0.0f64);
        for u in 0..n {
            for (k, h, w) in box_modes(&cfg, u) {
                for v in [k[0], k[1], k[2], h, w] { out.write_all(&v.to_le_bytes()).unwrap(); }
                vol = vol + w;
                cnt += 1;
            }
        }
        out.flush().unwrap();
        eprintln!("POINTS N={n} points_ext={cnt} weight_bits={}", hex(vol));
        return;
    }
    let lay = ball_layout(nr, nc, np);
    let units = n + 2 * nr;
    let results: Vec<([f64; NL], usize)> = {
        let mut res = vec![([0.0f64; NL], 0usize); units];
        std::thread::scope(|sc| {
            let hs: Vec<_> = (0..threads)
                .map(|t| {
                    let (cfg, lay) = (&cfg, &lay);
                    sc.spawn(move || (t..units).step_by(threads).filter(|&u| if u < n { !no_ext } else { !no_ball }).map(|u| (u, unit_sums(cfg, lay, u))).collect::<Vec<_>>())
                })
                .collect();
            for h in hs {
                for (u, r) in h.join().unwrap() {
                    res[u] = r;
                }
            }
        });
        res
    };
    let (mut ext, mut ball) = ([0.0f64; NL], [0.0f64; NL]);
    let (mut pext, mut pball) = (0usize, 0usize);
    for u in 0..n {
        for l in 0..NL {
            ext[l] = ext[l] + results[u].0[l];
        }
        pext += results[u].1;
    }
    for p in 0..2 * nr {
        let r = lay.rn[p];
        let wp = (lay.rw[p] * (r * r)) * psi(r);
        for l in 0..NL {
            ball[l] = ball[l] + wp * results[n + p].0[l];
        }
        pball += results[n + p].1;
    }
    let two_pi_3 = (TWO_PI * TWO_PI) * TWO_PI;
    let e: Vec<f64> = (0..NL).map(|l| (ext[l] + ball[l]) / two_pi_3).collect();
    let (a0, a1) = (results[n].0, results[n + 1].0);
    let line = format!(
        "OK lam={} N={} plants={} nr={} nc={} np={} hscale={}{}{} points_ext={} points_ball={} kcalls={} ",
        pos[0], n, plants, nr, nc, np, if hscale == 1.0 { "1".to_string() } else { format!("{}", hscale) },
        if onesided { " plant=onesided" } else { "" }, if hball { " plant=hball" } else { "" }, pext, pball, NC * (pext + pball)
    );
    let line = line.replace(" points_ext=", &format!("{}{} points_ext=", if no_ext { " no_ext=1" } else { "" }, if no_ball { " no_ball=1" } else { "" }));
    let line = if form != 0 { line.replacen(" nr=", &format!(" form={} nr=", form), 1) } else { line };
    let line = match &cfg.boxes { Some(_) => line.replacen(" nr=", &format!(" order={order}{} nr=", if mirror { " mirror=1" } else { "" }), 1), None => line };
    let mut line = if mass_rev { line.replacen(" nr=", " massrev=1 nr=", 1) } else { line };
    line += &(0..NL).map(|l| format!("E{}_bits={}", l, hex(e[l]))).collect::<Vec<_>>().join(" ");
    line += " ";
    line += &(0..NL).map(|l| format!("EXT{}_bits={} BALL{}_bits={}", l, hex(ext[l] / two_pi_3), l, hex(ball[l] / two_pi_3))).collect::<Vec<_>>().join(" ");
    line += &format!(" r0_bits={} r1_bits={} ", hex(lay.rn[0]), hex(lay.rn[1]));
    line += &(0..NL).map(|l| format!("A0_{}_bits={} A1_{}_bits={}", l, hex(a0[l]), l, hex(a1[l]))).collect::<Vec<_>>().join(" ");
    println!("{} threads={} secs=0", line, threads);
}
