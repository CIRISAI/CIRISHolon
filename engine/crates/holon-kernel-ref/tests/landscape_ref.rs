//! The referee's gates of tier LANDSCAPE (`engine/kernel/SPEC_LANDSCAPE.md` section 10, amendment 1): G-LS0 (the closed
//! form against the 4 by 4 product), G-LS7 (the carried routines against the certified ones, bit for bit), the
//! referee's reads of G-LS2 to G-LS6 (amendment 1 item 7), the generated node fragment (WAT_STYLE rule G2), and plants
//! P-LS0 and P-LS7, each with the number it shows. Run with `--release -- --nocapture` for the numbers.

use holon_kernel_ref::landscape::{
    self, closings, coord, floor_points, gap_at, node_offset, node_rows, nodes_segment, pins, Landscape, N, NROWS, PI,
};
use holon_kernel_ref::{bk_trig, hand1, loop1};
use holon_unify::lorentz::{C, M2};
use holon_unify::lorentz3;

// ------------------------------------------------------------------ G-LS0, the closed form

#[derive(Clone, Copy, Debug)]
struct Z(f64, f64);
impl Z {
    fn add(self, o: Z) -> Z {
        Z(self.0 + o.0, self.1 + o.1)
    }
    fn sub(self, o: Z) -> Z {
        Z(self.0 - o.0, self.1 - o.1)
    }
    fn mul(self, o: Z) -> Z {
        Z(self.0 * o.0 - self.1 * o.1, self.0 * o.1 + self.1 * o.0)
    }
    fn abs(self) -> f64 {
        (self.0 * self.0 + self.1 * self.1).sqrt()
    }
}
type M4 = [[Z; 4]; 4];
const Z0: Z = Z(0.0, 0.0);
fn m4mul(a: &M4, b: &M4) -> M4 {
    let mut r = [[Z0; 4]; 4];
    for i in 0..4 {
        for j in 0..4 {
            let mut s = Z0;
            for k in 0..4 {
                s = s.add(a[i][k].mul(b[k][j]));
            }
            r[i][j] = s;
        }
    }
    r
}
fn maxdiff(a: &M4, b: &M4) -> f64 {
    let mut w = 0.0f64;
    for i in 0..4 {
        for j in 0..4 {
            w = w.max(a[i][j].sub(b[i][j]).abs());
        }
    }
    w
}

struct Lcg(u64);
impl Lcg {
    fn g(&mut self) -> f64 {
        self.0 = self.0.wrapping_mul(6364136223846793005).wrapping_add(1442695040888963407);
        (self.0 >> 11) as f64 / 9007199254740992.0
    }
}

/// The worst errors of G-LS0 over its 1,000 points and four strengths: (W against the closed form, A^2, the minimal
/// polynomial, the trace). `plant`: the mirror taken as `U` in place of `U^dagger` (P-LS0).
fn g_ls0(plant: bool) -> [f64; 4] {
    let list = lorentz3::beat_list();
    let mut r = Lcg(0x4C53_2026);
    let mut worst = [0.0f64; 4];
    for _ in 0..1000 {
        let k = [(2.0 * r.g() - 1.0) * PI, (2.0 * r.g() - 1.0) * PI, (2.0 * r.g() - 1.0) * PI];
        let u = lorentz3::walk_matrix(&list, k);
        let (v, s) = lorentz3::vs_of(u);
        let g: f64 = k.iter().map(|&x| 4.0 * (1.0 - x.cos()) + (1.0 - (2.0 * x).cos())).sum();
        for lam in [0.13, 0.37, 0.81, 1.0] {
            let m = lam * g / 3.0;
            let (c, sh) = ((m / 2.0).cos(), (m / 2.0).sin());
            // E = c 1 - i sh tau_x; D = diag(U, U^dagger) (or diag(U, U), the plant)
            let mut e = [[Z0; 4]; 4];
            let mut d = [[Z0; 4]; 4];
            for b in 0..2 {
                for p in 0..2 {
                    e[2 * b + p][2 * b + p] = Z(c, 0.0);
                    e[2 * b + p][2 * (1 - b) + p] = Z(0.0, -sh);
                    for q in 0..2 {
                        let x = u.m[p][q];
                        d[p][q] = Z(x.re, x.im);
                        let y = if plant { u.m[p][q] } else { u.m[q][p] };
                        d[2 + p][2 + q] = if plant { Z(y.re, y.im) } else { Z(y.re, -y.im) };
                    }
                }
            }
            let w = m4mul(&m4mul(&e, &d), &e);
            // the closed form: s cos m 1 - i A, A = s sin m tau_x + (v . sigma) tau_z
            let vs = [[Z(v[2], 0.0), Z(v[0], -v[1])], [Z(v[0], v[1]), Z(-v[2], 0.0)]];
            let mut a = [[Z0; 4]; 4];
            for b in 0..2 {
                for p in 0..2 {
                    a[2 * b + p][2 * (1 - b) + p] = Z(s * m.sin(), 0.0);
                    for q in 0..2 {
                        let x = vs[p][q];
                        a[2 * b + p][2 * b + q] = a[2 * b + p][2 * b + q].add(if b == 0 { x } else { Z(-x.0, -x.1) });
                    }
                }
            }
            let mut cf = [[Z0; 4]; 4];
            for i in 0..4 {
                for j in 0..4 {
                    let diag = if i == j { Z(s * m.cos(), 0.0) } else { Z0 };
                    cf[i][j] = diag.sub(Z(0.0, 1.0).mul(a[i][j]));
                }
            }
            worst[0] = worst[0].max(maxdiff(&w, &cf));
            let a2 = m4mul(&a, &a);
            let lam2 = s * s * m.sin() * m.sin() + (v[0] * v[0] + v[1] * v[1] + v[2] * v[2]);
            let mut id = [[Z0; 4]; 4];
            for i in 0..4 {
                id[i][i] = Z(lam2, 0.0);
            }
            worst[1] = worst[1].max(maxdiff(&a2, &id));
            let w2 = m4mul(&w, &w);
            let mut p = [[Z0; 4]; 4];
            for i in 0..4 {
                for j in 0..4 {
                    p[i][j] = w2[i][j].sub(Z(2.0 * s * m.cos(), 0.0).mul(w[i][j])).add(if i == j { Z(1.0, 0.0) } else { Z0 });
                }
            }
            worst[2] = worst[2].max(maxdiff(&p, &[[Z0; 4]; 4]));
            let tr = w[0][0].add(w[1][1]).add(w[2][2]).add(w[3][3]);
            worst[3] = worst[3].max(tr.sub(Z(4.0 * s * m.cos(), 0.0)).abs());
        }
    }
    worst
}

#[test]
fn g_ls0_the_closed_form_and_its_plant() {
    let w = g_ls0(false);
    println!("G-LS0: 1,000 points x 4 strengths: W against s cos m - i A {:.3e} (bar 1e-15); A^2 {:.3e} (1e-15); W^2 - 2 s cos m W + 1 {:.3e} (1e-14); tr W - 4 s cos m {:.3e} (1e-15)", w[0], w[1], w[2], w[3]);
    assert!(w[0] <= 1e-15 && w[1] <= 1e-15 && w[2] <= 1e-14 && w[3] <= 1e-15, "G-LS0 red: {w:?}");
    let p = g_ls0(true);
    println!("P-LS0 (the mirror taken as U): W against the closed form {:.4} -> G-LS0 red", p[0]);
    assert!(p[0] > 1e-15, "P-LS0 not convicted");
}

// ------------------------------------------------------------------ G-LS7, the carried routines

/// HAND-1's sub-step and walk (`hand1.rs`), rebuilt from `holon_unify::lorentz`'s public `M2` and `loop1::sincos`.
fn hand1_walk(k: [f64; 3]) -> ([f64; 3], f64) {
    let mut r = M2::id();
    for &(axis, alpha) in landscape::BEAT.iter() {
        let (sn, cs) = loop1::sincos(alpha * k[axis]);
        let x = M2::id().sc(C::new(cs, 0.0)).add(M2::sigma(axis).sc(C::new(0.0, -sn)));
        r = r.mul(x);
    }
    lorentz3::vs_of(r)
}

/// Every argument of the table and of the scripts (amendment 1 item 2): returns (walk points, walk differing,
/// walk_vn differing, sincos arguments, sincos differing, atan2 pairs, atan2 differing, planted sincos differing).
fn g_ls7() -> [usize; 8] {
    let mut out = [0usize; 8];
    let cs: Vec<f64> = (0..N).map(coord).collect();
    let mut pts: Vec<[f64; 3]> = Vec::with_capacity(N * N * N + NROWS);
    for i in 0..N {
        for j in 0..N {
            for l in 0..N {
                pts.push([cs[i], cs[j], cs[l]]);
            }
        }
    }
    pts.extend(node_rows().iter().map(|r| r.k));
    let mut sc_args: Vec<f64> = Vec::new();
    let mut table: Vec<[f64; 3]> = Vec::with_capacity(pts.len());
    for k in &pts {
        out[0] += 1;
        let w = landscape::walk(*k);
        let (v, s) = hand1_walk(*k);
        let same = |a: f64, b: f64| a.to_bits() == b.to_bits();
        if !(same(w[0], v[0]) && same(w[1], v[1]) && same(w[2], v[2]) && same(w[3], s)) {
            out[1] += 1;
        }
        let t = landscape::table_at(*k);
        if !same(t[1].sqrt(), hand1::walk_vn(0, *k)) {
            out[2] += 1;
        }
        table.push(t);
    }
    // the sine arguments of the table: each hop's angle, each gfun's x and 2x
    for &c in cs.iter().chain(node_rows().iter().flat_map(|r| r.k.iter())) {
        sc_args.extend([0.5 * c, 1.0 * c, c, 2.0 * c]);
    }
    // the scripts' strengths: m = (lam / 3) G at every point, and (sn, cs) of each
    let mut lams: Vec<f64> = Vec::new();
    for s in pins::scripts() {
        for c in &s.calls {
            if let pins::Call::SetLambda(x) = c {
                lams.push(landscape::clamp_lambda(*x));
            }
        }
        for p in &s.points {
            lams.push(landscape::clamp_lambda(p[3]));
        }
    }
    for lam in lams {
        let mlam = lam / 3.0;
        for t in &table {
            let m = mlam * t[2];
            sc_args.push(m);
            let (sm, cm) = landscape::sincos(m);
            let a = t[0] * sm;
            let sn = ((a * a) + t[1]).sqrt();
            let cs_ = t[0] * cm;
            out[5] += 1;
            if landscape::atan2(sn, cs_).to_bits() != bk_trig::atan2_k(sn, cs_).to_bits() {
                out[6] += 1;
            }
        }
    }
    let mut planted = landscape::SC_C;
    planted[2] = f64::from_bits(planted[2].to_bits() ^ 1);
    for &x in &sc_args {
        out[3] += 1;
        let (a, b) = landscape::sincos(x);
        let (c, d) = loop1::sincos(x);
        if a.to_bits() != c.to_bits() || b.to_bits() != d.to_bits() {
            out[4] += 1;
        }
        let (e, f) = landscape::sincos_with(x, &planted);
        if e.to_bits() != c.to_bits() || f.to_bits() != d.to_bits() {
            out[7] += 1;
        }
    }
    out
}

#[test]
fn g_ls7_the_carried_routines_bit_for_bit_and_its_plant() {
    let o = g_ls7();
    println!("G-LS7: walk at {} points (the table's 216,000 and the 36 nodes): {} differing from HAND-1's walk (loop1::sincos, holon_unify::lorentz's M2), {} with sqrt(VV) differing from hand1::walk_vn; sincos at {} arguments: {} differing from loop1::sincos; atan2 at {} pairs: {} differing from bk_trig::atan2_k", o[0], o[1], o[2], o[3], o[4], o[5], o[6]);
    assert_eq!((o[1], o[2], o[4], o[6]), (0, 0, 0, 0), "G-LS7 red");
    println!("P-LS7 (C3 of the cosine polynomial off by one bit): {} of {} sincos results differ -> G-LS7 red", o[7], o[3]);
    assert!(o[7] > 0, "P-LS7 not convicted");
}

// ------------------------------------------------------------------ the generated node fragment (rule G2)

#[test]
fn the_node_fragment_is_the_referees() {
    let path = concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel/src_landscape/05_nodes.wat");
    let text = std::fs::read_to_string(path).expect("05_nodes.wat");
    let mut bytes = Vec::new();
    for line in text.lines().filter(|l| l.trim_start().starts_with('"')) {
        let h = line.trim().trim_matches(|c| c == '"' || c == ')');
        for b in h.split('\\').filter(|x| !x.is_empty()) {
            bytes.push(u8::from_str_radix(&b[..2], 16).unwrap());
        }
    }
    assert_eq!(bytes, nodes_segment(), "05_nodes.wat is not the referee's segment: run gen_landscape_nodes");
}

// ------------------------------------------------------------------ the referee's reads of G-LS2 to G-LS6

fn dist_pi(x: f64) -> f64 {
    (x - (x / PI).round() * PI).abs()
}

fn tabled() -> Landscape {
    let mut t = Landscape::new();
    t.ls_table();
    t
}

#[test]
fn g_ls2_to_g_ls6_on_the_referee() {
    let mut t = tabled();
    let rows = node_rows();
    // G-LS2
    let (mut worst, mut ratio, mut bad) = (0.0f64, 0.0f64, 0);
    for lam in [0.0, 0.25, 0.5, 1.0] {
        t.ls_set_lambda(lam);
        t.ls_frame();
        for r in 1..NROWS {
            let m = lam * landscape::orbit_mass(rows[r].orbit as usize);
            let g = t.ls_nodeg(r as i32);
            let b = 1.33e-14 + (lam / 3.0) * 1.07e-14 + 4.5e-16 + 3.0 * node_offset(&rows[r]);
            let e = (g - dist_pi(m)).abs().max((2.0 * g.sin() - 2.0 * m.sin().abs()).abs());
            worst = worst.max(e);
            ratio = ratio.max(e / b);
            if e > b {
                bad += 1;
            }
        }
    }
    println!("G-LS2 (referee): 140 row reads, {bad} outside B_node, worst error {worst:.3e}, worst over its bound {ratio:.3}");
    assert_eq!(bad, 0, "G-LS2 red on the referee");
    // G-LS3
    let mut bad = 0;
    for &(o, _, lam) in &closings() {
        t.ls_set_lambda(lam);
        t.ls_frame();
        let want: Vec<usize> = (1..NROWS).filter(|&r| rows[r].orbit as usize == o || (o == 6 && rows[r].orbit == 7)).collect();
        let closed: Vec<usize> = (1..NROWS).filter(|&r| t.ls_nodeg(r as i32) <= 1e-9).collect();
        let n = t.ls_marks() as usize;
        let flashes = n - 3601;
        if closed != want || t.ls_nclose() as usize != want.len() || flashes != want.len() {
            bad += 1;
        }
        for d in [-1e-3, 1e-3] {
            t.ls_set_lambda(lam + d);
            t.ls_frame();
            if t.ls_nclose() != 0 || (1..NROWS).any(|r| t.ls_nodeg(r as i32) <= 1e-4) || t.ls_marks() != 3601 {
                bad += 1;
            }
        }
    }
    let (mut lo, mut at) = (f64::INFINITY, 0);
    for n in 1..=1000 {
        t.ls_set_lambda(n as f64 / 1000.0);
        t.ls_frame();
        for r in 1..NROWS {
            if t.ls_nodeg(r as i32) < lo {
                lo = t.ls_nodeg(r as i32);
                at = n;
            }
        }
        if t.ls_nclose() != 0 {
            bad += 1;
        }
    }
    println!("G-LS3 (referee): six closings, {bad} faults; on the ladder the smallest node gap {lo:.3e} at n = {at}");
    assert!(bad == 0 && lo > 1e-9, "G-LS3 red on the referee");
    // G-LS4
    t.ls_set_lambda(1.0);
    t.ls_frame();
    let all_pos = (0..60).all(|i| (0..60).all(|j| t.ls_h(i, j) > 0.0));
    println!("G-LS4 (referee): h0 {}, every H > 0: {all_pos}, H(30, 30) {:.6}, hmin {:.6} at {:?}", t.ls_h0(), t.ls_h(30, 30), t.ls_hmin(), t.imin_jmin());
    assert!(t.ls_h0() == 0.0 && all_pos && t.ls_hmin() > 0.1, "G-LS4 red on the referee");
    // G-LS5
    let f = |k: [f64; 3]| {
        let g = gap_at(k[0], k[1], k[2], 1.0);
        if g < 0.0 {
            f64::INFINITY
        } else {
            g
        }
    };
    let mut bad = 0;
    let mut minf = f64::INFINITY;
    for sx in [1.0, -1.0] {
        for sy in [1.0, -1.0] {
            for sz in [1.0, -1.0] {
                let s0 = [sx * 0.52 * PI, sy * 0.52 * PI, sz * 0.52 * PI];
                let (x, fx) = nelder_mead(&f, s0);
                minf = minf.min(fx);
                let want = if sx * sy * sz < 0.0 { 0.11104 } else { 0.11178 };
                let c = [sx * PI / 2.0, sy * PI / 2.0, sz * PI / 2.0];
                let d = ((x[0] - c[0]).powi(2) + (x[1] - c[1]).powi(2) + (x[2] - c[2]).powi(2)).sqrt();
                println!("G-LS5 (referee): start {:?}: {fx:.6} at {d:.4} from its corner", [sx, sy, sz]);
                if (fx - want).abs() > 1e-4 || (d - 0.107).abs() > 0.01 {
                    bad += 1;
                }
            }
        }
    }
    let hmin = t.ls_hmin();
    let lhg = (3.0 + 1.75) * (1.5 * (2.0 * PI / 60.0));
    assert!(bad == 0 && hmin >= minf && hmin <= minf + lhg, "G-LS5 red on the referee");
    // G-LS6
    let (mut lo0, mut hi0, mut lo1, mut hi1) = (f64::INFINITY, 0.0f64, f64::INFINITY, 0.0f64);
    for (_, k) in floor_points() {
        let g0 = gap_at(k[0], k[1], k[2], 0.0);
        let g1 = gap_at(k[0], k[1], k[2], 1.0);
        lo0 = lo0.min(g0);
        hi0 = hi0.max(g0);
        lo1 = lo1.min(g1);
        hi1 = hi1.max(g1);
    }
    println!("G-LS6 (referee): the floor {lo0:.4} to {hi0:.4} at lam 0, {lo1:.4} to {hi1:.4} at lam 1");
    assert!(hi0 < 0.1 && lo1 > 1.0, "G-LS6 red on the referee");
}

/// Nelder and Mead (amendment 1 item 8), as `gate_landscape.mjs` runs it.
fn nelder_mead(f: &dyn Fn([f64; 3]) -> f64, x0: [f64; 3]) -> ([f64; 3], f64) {
    let mut s: Vec<[f64; 3]> = vec![x0];
    for a in 0..3 {
        let mut x = x0;
        x[a] += 0.05;
        s.push(x);
    }
    let mut fs: Vec<f64> = s.iter().map(|x| f(*x)).collect();
    for _ in 0..20000 {
        let mut ord: Vec<usize> = (0..4).collect();
        ord.sort_by(|&a, &b| fs[a].partial_cmp(&fs[b]).unwrap().then(a.cmp(&b)));
        s = ord.iter().map(|&i| s[i]).collect();
        fs = ord.iter().map(|&i| fs[i]).collect();
        if s.iter().all(|x| (0..3).all(|a| (x[a] - s[0][a]).abs() <= 1e-12)) {
            break;
        }
        let c: [f64; 3] = std::array::from_fn(|a| (s[0][a] + s[1][a] + s[2][a]) / 3.0);
        let at = |t: f64, w: [f64; 3]| -> [f64; 3] { std::array::from_fn(|a| c[a] + t * (w[a] - c[a])) };
        let xr = at(-1.0, s[3]);
        let fr = f(xr);
        if fr < fs[0] {
            let xe = at(-2.0, s[3]);
            let fe = f(xe);
            if fe < fr {
                s[3] = xe;
                fs[3] = fe;
            } else {
                s[3] = xr;
                fs[3] = fr;
            }
            continue;
        }
        if fr < fs[2] {
            s[3] = xr;
            fs[3] = fr;
            continue;
        }
        if fr < fs[3] {
            let xc = at(-0.5, s[3]);
            let fc = f(xc);
            if fc <= fr {
                s[3] = xc;
                fs[3] = fc;
                continue;
            }
        } else {
            let xc = at(0.5, s[3]);
            let fc = f(xc);
            if fc < fs[3] {
                s[3] = xc;
                fs[3] = fc;
                continue;
            }
        }
        for i in 1..4 {
            s[i] = std::array::from_fn(|a| s[0][a] + 0.5 * (s[i][a] - s[0][a]));
            fs[i] = f(s[i]);
        }
    }
    (s[0], fs[0])
}
