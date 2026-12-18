//! HAND-9's G-K1 (`conformance/unify/HAND9_STAKE.md` section 3): the bit referee's link vertices `m1_a`, `m2_a` on the kept
//! form (`holon_kernel_ref::kept9`, f = 9) against the beat's operator on a lattice, built independently of the referee's
//! insertions.
//!
//! The lattice: sites `y in Z^3 mod 32`, the unit the half-cell (position `x = y / 2` cells), the spin with them
//! (dimension `2 x 32^3`). Momenta are lattice momenta, `p / 2 = 2 pi n / 32` (the LCG at seed `0x4839_2026` drawing the
//! integers `n in [-16, 16)`; for `l`, `n != 0, -16`). The beat's operator on branch `+-`: `W^A = F_0 F_1 ... F_14` in list
//! order (hop 14 acts first), `F_t = E_t R_t^A`, `E_t = cos th 1 +- i sin th (n.sigma)` the read (`th = pi/60`), `R_t^A`
//! the hop `exp(-i (tw_t / 2)(p_a - A) sigma_a)` as shifts: the `sigma_a = +1` part moves forward by `tw_t` half-cells with
//! the phase `e^{+i (tw_t / 2) A(x_mid)}`, the `-1` part back with `e^{-i (tw_t / 2) A(x_mid)}`, `x_mid` the midpoint of
//! the move (HAND-5's convention), on axis `a` only; hops on the other axes carry no link. The link `A(x) = a e^{i l.x} +
//! b e^{-i l.x}`; the adjoint is taken with `A` as a real field (the analytic continuation in `a`, `b`). `S = (1/2) tr_spin
//! W^A`, `N = (i/2) tr_spin(W^A n.sigma)`, `m^A = 1 - (1/4) sum_+- sum_X (X X^dag + X^dag X)`, each applied to a plane wave
//! as sparse products (no eigendecomposition). `m1_a = d/da <p + l| m^A |p>`, `m2_a` the coefficient of `a b` in
//! `<p| m^A |p>`, from the symmetric pairs at `eps = 1e-2, 5e-3, 2.5e-3` with two Richardson stages.
//! Bars: `m1_a` within `1e-9 (1 + |m1_a|)`, `m2_a` within `3e-9 (1 + |m2_a|)`.
//!
//!   hand9_gk1 [--plant-pk1a | --plant-pk1b] [--pairs N] [--threads T]
use holon_kernel_ref::kept9::{Kept9, KeptPlants, FORM_K9};
use holon_unify::lorentz::C;
use std::f64::consts::PI;

const L: usize = 32;
const NS: usize = L * L * L;

struct Lcg(u64);
impl Lcg {
    fn next(&mut self) -> u64 {
        self.0 = self.0.wrapping_mul(6364136223846793005).wrapping_add(1442695040888963407);
        self.0 >> 11
    }
    fn int(&mut self, n: u64) -> i64 { (self.next() % n) as i64 }
}

fn cx(re: f64, im: f64) -> C { C::new(re, im) }
fn cexp_i(t: f64) -> C { cx(t.cos(), t.sin()) }
fn idx(y: [usize; 3]) -> usize { (y[0] * L + y[1]) * L + y[2] }

/// A spinor field: `v[s][site]`.
type Field = [Vec<C>; 2];

fn zero() -> Field { [vec![cx(0.0, 0.0); NS], vec![cx(0.0, 0.0); NS]] }

fn plane(p: [f64; 3], spin: [C; 2]) -> Field {
    let mut f = zero();
    for y0 in 0..L { for y1 in 0..L { for y2 in 0..L {
        let ph = cexp_i(0.5 * (p[0] * y0 as f64 + p[1] * y1 as f64 + p[2] * y2 as f64));
        let i = idx([y0, y1, y2]);
        f[0][i] = spin[0] * ph;
        f[1][i] = spin[1] * ph;
    } } }
    f
}

/// Pauli matrices as 2 by 2 complex.
fn sigma(a: usize) -> [[C; 2]; 2] {
    let (o, z, i) = (cx(1.0, 0.0), cx(0.0, 0.0), cx(0.0, 1.0));
    match a { 0 => [[z, o], [o, z]], 1 => [[z, cx(0.0, -1.0)], [i, z]], _ => [[o, z], [z, cx(-1.0, 0.0)]] }
}

fn apply2(m: &[[C; 2]; 2], f: &Field) -> Field {
    let mut g = zero();
    for i in 0..NS {
        g[0][i] = m[0][0] * f[0][i] + m[0][1] * f[1][i];
        g[1][i] = m[1][0] * f[0][i] + m[1][1] * f[1][i];
    }
    g
}

struct Link { axis: usize, l: [f64; 3], a: f64, b: f64 }

impl Link {
    /// `A` at a point given in half-cells.
    fn at(&self, yh: [f64; 3]) -> C {
        let ph = 0.5 * (self.l[0] * yh[0] + self.l[1] * yh[1] + self.l[2] * yh[2]);
        cexp_i(ph) * cx(self.a, 0.0) + cexp_i(-ph) * cx(self.b, 0.0)
    }
}

/// `e^{i z}` for complex `z`.
fn cexp_iz(z: C) -> C { let e = (-z.im).exp(); cx(e * z.re.cos(), e * z.re.sin()) }

/// The hop `exp(-i (tw/2)(p_a - A) sigma_a)` on the field (`adj` its analytic adjoint).
fn hop(f: &Field, ax: usize, tw: usize, link: &Link, adj: bool) -> Field {
    let s = sigma(ax);
    let half = |sg: f64| -> [[C; 2]; 2] {
        let mut m = [[cx(0.0, 0.0); 2]; 2];
        for i in 0..2 { for j in 0..2 { m[i][j] = (if i == j { cx(0.5, 0.0) } else { cx(0.0, 0.0) }) + s[i][j] * cx(0.5 * sg, 0.0); } }
        m
    };
    let mut out = zero();
    for (sg, dir) in [(1.0f64, 1i64), (-1.0, -1i64)] {
        let pr = apply2(&half(sg), f);
        // forward move (no adj): psi'(y) = phase(y - d/2) psi(y - d), d = dir * tw along ax; adj: psi'(y) = conj-phase(y + d/2) psi(y + d)
        let d = if adj { -dir * tw as i64 } else { dir * tw as i64 };
        for y0 in 0..L { for y1 in 0..L { for y2 in 0..L {
            let y = [y0, y1, y2];
            let mut ys = y;
            ys[ax] = ((y[ax] as i64 - d).rem_euclid(L as i64)) as usize;
            let mut mid = [y0 as f64, y1 as f64, y2 as f64];
            mid[ax] -= d as f64 / 2.0;
            let ph = if ax == link.axis {
                // e^{+- i (tw/2) A(mid)}: + for the sigma = +1 part, - for -1; the adjoint flips it
                let sgn = sg * if adj { -1.0 } else { 1.0 };
                cexp_iz(link.at(mid) * cx(sgn * tw as f64 / 2.0, 0.0))
            } else { cx(1.0, 0.0) };
            let (i, j) = (idx(y), idx(ys));
            out[0][i] = out[0][i] + ph * pr[0][j];
            out[1][i] = out[1][i] + ph * pr[1][j];
        } } }
    }
    out
}

fn read_m(sg: f64, th: f64, adj: bool) -> [[C; 2]; 2] {
    // E = cos th 1 + i sg sin th (n.sigma) (the quaternion (cos th, -sg sin th n)); the adjoint conjugates
    let nn = 1.0 / 3f64.sqrt();
    let mut ns = [[cx(0.0, 0.0); 2]; 2];
    for a in 0..3 { let s = sigma(a); for i in 0..2 { for j in 0..2 { ns[i][j] = ns[i][j] + s[i][j] * cx(nn, 0.0); } } }
    let c = if adj { -1.0 } else { 1.0 };
    let mut m = [[cx(0.0, 0.0); 2]; 2];
    for i in 0..2 { for j in 0..2 { m[i][j] = (if i == j { cx(th.cos(), 0.0) } else { cx(0.0, 0.0) }) + ns[i][j] * cx(0.0, c * sg * th.sin()); } }
    m
}

/// `W^A f` (or `W^A^dag f`).
fn beat(f: &Field, hops: &[(usize, usize)], sg: f64, th: f64, link: &Link, adj: bool) -> Field {
    let mut g = [f[0].clone(), f[1].clone()];
    if !adj {
        for t in (0..15).rev() {
            let (ax, tw) = hops[t];
            g = hop(&g, ax, tw, link, false);
            g = apply2(&read_m(sg, th, false), &g);
        }
    } else {
        for t in 0..15 {
            let (ax, tw) = hops[t];
            g = apply2(&read_m(sg, th, true), &g);
            g = hop(&g, ax, tw, link, true);
        }
    }
    g
}

/// `X f` for a scalar field `f` (X = S: x = 0; X = N: x = 1), or its adjoint.
fn xop(f: &Vec<C>, x: usize, hops: &[(usize, usize)], sg: f64, th: f64, link: &Link, adj: bool) -> Vec<C> {
    let nn = 1.0 / 3f64.sqrt();
    let mut ns = [[cx(0.0, 0.0); 2]; 2];
    for a in 0..3 { let s = sigma(a); for i in 0..2 { for j in 0..2 { ns[i][j] = ns[i][j] + s[i][j] * cx(nn, 0.0); } } }
    let mut out = vec![cx(0.0, 0.0); NS];
    for s in 0..2 {
        // the column fed in: e_s (S) or n.sigma e_s (N)
        let col = if x == 0 { [if s == 0 { cx(1.0, 0.0) } else { cx(0.0, 0.0) }, if s == 1 { cx(1.0, 0.0) } else { cx(0.0, 0.0) }] } else { [ns[0][s], ns[1][s]] };
        let inp: Field = [f.iter().map(|&z| z * col[0]).collect(), f.iter().map(|&z| z * col[1]).collect()];
        // S^dag = (1/2) tr W^dag; N^dag = (-i/2) tr(n.sigma W^dag) = (-i/2) tr(W^dag n.sigma)
        let w = beat(&inp, hops, sg, th, link, adj);
        let fac = if x == 0 { cx(0.5, 0.0) } else if adj { cx(0.0, -0.5) } else { cx(0.0, 0.5) };
        for i in 0..NS { out[i] = out[i] + w[s][i] * fac; }
    }
    out
}

/// `<p'| m^A |p>`.
fn mel(pout: [f64; 3], pin: [f64; 3], hops: &[(usize, usize)], th: f64, link: &Link) -> C {
    let psi = plane(pin, [cx(1.0, 0.0), cx(0.0, 0.0)])[0].clone();
    let mut acc = vec![cx(0.0, 0.0); NS];
    for sg in [1.0f64, -1.0] {
        for x in 0..2 {
            let a1 = xop(&xop(&psi, x, hops, sg, th, link, true), x, hops, sg, th, link, false);
            let a2 = xop(&xop(&psi, x, hops, sg, th, link, false), x, hops, sg, th, link, true);
            for i in 0..NS { acc[i] = acc[i] + a1[i] + a2[i]; }
        }
    }
    let po = plane(pout, [cx(1.0, 0.0), cx(0.0, 0.0)])[0].clone();
    // the projections by Neumaier's compensated sum (the naive sum's sqrt(N) u = 2e-14 would set G-K1's floor)
    let mut s = Neu::default();
    let mut d = Neu::default();
    for i in 0..NS {
        let c = cx(po[i].re, -po[i].im);
        s.add(c * acc[i]);
        d.add(c * psi[i]);
    }
    let (s, d) = (s.get(), d.get());
    let n = NS as f64;
    d * cx(1.0 / n, 0.0) - s * cx(0.25 / n, 0.0)
}

#[derive(Default)]
struct Neu { s: [f64; 2], c: [f64; 2] }
impl Neu {
    fn add(&mut self, z: C) {
        for (k, x) in [z.re, z.im].into_iter().enumerate() {
            let t = self.s[k] + x;
            if self.s[k].abs() >= x.abs() { self.c[k] += (self.s[k] - t) + x; } else { self.c[k] += (x - t) + self.s[k]; }
            self.s[k] = t;
        }
    }
    fn get(&self) -> C { cx(self.s[0] + self.c[0], self.s[1] + self.c[1]) }
}

fn rich(f: &dyn Fn(f64) -> f64) -> f64 {
    let (x1, x2, x4) = (f(1e-2), f(5e-3), f(2.5e-3));
    let (y1, y2) = ((4.0 * x2 - x1) / 3.0, (4.0 * x4 - x2) / 3.0);
    (16.0 * y2 - y1) / 15.0
}

fn main() {
    let args: Vec<String> = std::env::args().skip(1).collect();
    let has = |s: &str| args.iter().any(|x| x == s);
    let opt = |s: &str, d: usize| args.iter().position(|x| x == s).map(|i| args[i + 1].parse().unwrap()).unwrap_or(d);
    let (pk1a, pk1b) = (has("--plant-pk1a"), has("--plant-pk1b"));
    let npairs = opt("--pairs", 200);
    let nthreads = opt("--threads", 4);
    let list: Vec<(usize, f64)> = holon_unify::lorentz3::beat_list().iter().map(|s| (s.axis, s.alpha)).collect();
    let hops: Vec<(usize, usize)> = list.iter().map(|&(a, al)| (a, (2.0 * al).round() as usize)).collect();
    let th = PI / 60.0;
    let mut rng = Lcg(0x4839_2026);
    let mut jobs = Vec::new();
    for i in 0..npairs {
        let along = i < npairs / 2;
        let axis = rng.int(3) as usize;
        let p = [0, 1, 2].map(|_| 2.0 * (2.0 * PI * (rng.int(32) - 16) as f64 / L as f64));
        let mut nl = 0i64;
        while nl == 0 || nl == -16 { nl = rng.int(32) - 16; }
        let dir = if along { axis } else { (axis + 1 + rng.int(2) as usize) % 3 };
        let mut l = [0.0; 3];
        l[dir] = 2.0 * (2.0 * PI * nl as f64 / L as f64);
        jobs.push((i, along, axis, p, l));
    }
    let results = std::sync::Mutex::new(Vec::new());
    let next = std::sync::atomic::AtomicUsize::new(0);
    std::thread::scope(|sc| {
        for _ in 0..nthreads {
            sc.spawn(|| loop {
                let j = next.fetch_add(1, std::sync::atomic::Ordering::Relaxed);
                if j >= jobs.len() { break; }
                let (i, along, axis, p, l) = jobs[j];
                let pl = [p[0] + l[0], p[1] + l[1], p[2] + l[2]];
                let d1 = |e: f64| {
                    let up = mel(pl, p, &hops, th, &Link { axis, l, a: e, b: 0.0 });
                    let dn = mel(pl, p, &hops, th, &Link { axis, l, a: -e, b: 0.0 });
                    (up.re - dn.re) / (2.0 * e)
                };
                let d2 = |e: f64| {
                    let f = |a: f64, b: f64| mel(p, p, &hops, th, &Link { axis, l, a, b }).re;
                    (f(e, e) - f(e, -e) - f(-e, e) + f(-e, -e)) / (4.0 * e * e)
                };
                let (v1, v2) = (rich(&d1), rich(&d2));
                let kp = KeptPlants { k1a: pk1a, k1b: pk1b, ..Default::default() };
                let k = Kept9 { form: FORM_K9, lam: 1.0, plant_pk0: false, plants: kp, list: &list, sincos: |x| (x.sin(), x.cos()) };
                let (r1, r2) = (k.m1(axis, l, p), k.m2(axis, l, p));
                let k0 = Kept9 { form: FORM_K9, lam: 1.0, plant_pk0: false, plants: KeptPlants { k1b: true, ..Default::default() }, list: &list, sincos: |x| (x.sin(), x.cos()) };
                let kf = Kept9 { form: FORM_K9, lam: 1.0, plant_pk0: false, plants: KeptPlants::default(), list: &list, sincos: |x| (x.sin(), x.cos()) };
                let dropped = kf.m2(axis, l, p) - k0.m2(axis, l, p);
                eprintln!("pair {i} {} axis {axis}: m1 lattice {v1:.12e} referee {r1:.12e}; m2 lattice {v2:.12e} referee {r2:.12e}", if along { "along" } else { "across" });
                results.lock().unwrap().push((i, along, (v1 - r1).abs() / (1.0 + r1.abs()), (v2 - r2).abs() / (1.0 + r2.abs()), dropped.abs()));
            });
        }
    });
    let r = results.into_inner().unwrap();
    let mx = |f: &dyn Fn(&(usize, bool, f64, f64, f64)) -> f64, along: bool| r.iter().filter(|x| x.1 == along).map(f).fold(0.0f64, f64::max);
    let (e1a, e2a, e1x, e2x) = (mx(&|x| x.2, true), mx(&|x| x.3, true), mx(&|x| x.2, false), mx(&|x| x.3, false));
    let dr = r.iter().map(|x| x.4).fold(0.0f64, f64::max);
    let ok = e1a.max(e1x) <= 1e-9 && e2a.max(e2x) <= 3e-9;
    let tag = if pk1a { " with P-K1a (the one-sided routing)" } else if pk1b { " with P-K1b (the cross terms dropped)" } else { "" };
    println!("G-K1{tag}: {} pairs; m1_a largest |lattice - referee| / (1 + |m1|): along {e1a:.3e}, across {e1x:.3e} (bar 1e-9); m2_a: along {e2a:.3e}, across {e2x:.3e} (bar 3e-9)", r.len());
    println!("  beside: P-K1b's dropped term, largest |.| over the pairs {dr:.3e}");
    println!("{}", if ok { "GATE GREEN" } else { "GATE RED" });
}
