//! NODES-READ-1: which of beat P's 36 nodes a read keeps. Stake `conformance/omega/NODES_READ1_STAKE.md`.
//! The nodes are found with BEAT-CYCLE-1's search (copied: the quaternion beat, Newton, the Jacobian).
//! `G(k)` is the flavour turn over one beat, summed from the fifteen sub-steps of `dial1.rs`; `gamma` is the
//! decay rate of `|f|^2` per beat of the 3x3 map "turn about z by `phi`, then the read of width `h`".
use std::collections::BTreeMap;

const PI: f64 = std::f64::consts::PI;
type Q = [f64; 4];

const SUBS: [(usize, f64); 15] = [(0, 1.0), (1, 1.0), (2, 2.0), (1, 1.0), (0, 1.0), (1, 1.0), (2, 1.0), (0, 2.0), (2, 1.0), (1, 1.0), (2, 1.0), (0, 1.0), (1, 2.0), (0, 1.0), (2, 1.0)];

// ---- BEAT-CYCLE-1's beat P and node search, copied ----

fn mul(a: Q, b: Q) -> Q {
    let (s1, s2) = (a[0], b[0]);
    let (v1, v2) = ([a[1], a[2], a[3]], [b[1], b[2], b[3]]);
    let dot = v1[0] * v2[0] + v1[1] * v2[1] + v1[2] * v2[2];
    let cr = [v1[1] * v2[2] - v1[2] * v2[1], v1[2] * v2[0] - v1[0] * v2[2], v1[0] * v2[1] - v1[1] * v2[0]];
    [s1 * s2 - dot, s1 * v2[0] + s2 * v1[0] + cr[0], s1 * v2[1] + s2 * v1[1] + cr[1], s1 * v2[2] + s2 * v1[2] + cr[2]]
}

fn rot(a: usize, th: f64) -> Q {
    let mut q = [th.cos(), 0.0, 0.0, 0.0];
    q[a + 1] = th.sin();
    q
}

fn frame(o: [usize; 3], k: [f64; 3]) -> Q {
    let (a, b, c) = (rot(o[0], k[o[0]] / 2.0), rot(o[1], k[o[1]] / 2.0), rot(o[2], k[o[2]]));
    mul(a, mul(b, mul(c, mul(b, a))))
}

/// Beat P: `F(3,1,2) F(2,3,1) F(1,2,3)`, frames applied right to left.
fn beat_p(k: [f64; 3]) -> Q {
    let mut u = [1.0, 0.0, 0.0, 0.0];
    for o in [[0usize, 1, 2], [1, 2, 0], [2, 0, 1]] {
        u = mul(frame(o, k), u);
    }
    u
}

fn v_of(k: [f64; 3]) -> [f64; 3] {
    let u = beat_p(k);
    [u[1], u[2], u[3]]
}

fn jac(k: [f64; 3]) -> [[f64; 3]; 3] {
    let h = 1e-6;
    let mut j = [[0.0; 3]; 3];
    for a in 0..3 {
        let (mut kp, mut km) = (k, k);
        kp[a] += h;
        km[a] -= h;
        let (vp, vm) = (v_of(kp), v_of(km));
        for i in 0..3 {
            j[i][a] = (vp[i] - vm[i]) / (2.0 * h);
        }
    }
    j
}

fn det(j: &[[f64; 3]; 3]) -> f64 {
    j[0][0] * (j[1][1] * j[2][2] - j[1][2] * j[2][1]) - j[0][1] * (j[1][0] * j[2][2] - j[1][2] * j[2][0]) + j[0][2] * (j[1][0] * j[2][1] - j[1][1] * j[2][0])
}

fn solve(j: &[[f64; 3]; 3], r: [f64; 3]) -> Option<[f64; 3]> {
    let d = det(j);
    if d.abs() < 1e-14 {
        return None;
    }
    let mut x = [0.0; 3];
    for c in 0..3 {
        let mut m = *j;
        for i in 0..3 {
            m[i][c] = r[i];
        }
        x[c] = det(&m) / d;
    }
    Some(x)
}

/// Singular values of `j`, ascending (Jacobi on `j^T j`).
fn svals(j: &[[f64; 3]; 3]) -> [f64; 3] {
    let mut a = [[0.0f64; 3]; 3];
    for p in 0..3 {
        for q in 0..3 {
            a[p][q] = (0..3).map(|i| j[i][p] * j[i][q]).sum();
        }
    }
    for _ in 0..60 {
        for (p, q) in [(0usize, 1usize), (0, 2), (1, 2)] {
            if a[p][q].abs() < 1e-300 {
                continue;
            }
            let th = 0.5 * (2.0 * a[p][q]).atan2(a[q][q] - a[p][p]);
            let (c, s) = (th.cos(), th.sin());
            let mut b = a;
            for i in 0..3 {
                b[i][p] = c * a[i][p] - s * a[i][q];
                b[i][q] = s * a[i][p] + c * a[i][q];
            }
            let mut d = b;
            for i in 0..3 {
                d[p][i] = c * b[p][i] - s * b[q][i];
                d[q][i] = s * b[p][i] + c * b[q][i];
            }
            a = d;
        }
    }
    let mut e = [a[0][0].max(0.0).sqrt(), a[1][1].max(0.0).sqrt(), a[2][2].max(0.0).sqrt()];
    e.sort_by(|x, y| x.partial_cmp(y).unwrap());
    e
}

struct Node {
    k: [f64; 3],
    gap_pi: bool,
    hand: i32,
    speeds: [f64; 3],
}

fn wrap(x: f64) -> f64 {
    let y = x.rem_euclid(2.0 * PI);
    if y > 2.0 * PI - 5e-5 { 0.0 } else { y }
}

fn tdist(a: [f64; 3], b: [f64; 3]) -> f64 {
    (0..3).map(|i| { let d = (a[i] - b[i]).abs(); d.min(2.0 * PI - d) }).fold(0.0, f64::max)
}

fn find(grid: usize, off: f64, corners: bool) -> Vec<Node> {
    let mut starts: Vec<[f64; 3]> = Vec::new();
    for c in 0..if corners { 8 } else { 0 } {
        starts.push([0, 1, 2].map(|a| if c >> a & 1 == 1 { PI } else { 0.0 }));
    }
    for m0 in 0..grid {
        for m1 in 0..grid {
            for m2 in 0..grid {
                starts.push([m0, m1, m2].map(|m| 2.0 * PI * (m as f64 + off) / grid as f64));
            }
        }
    }
    let mut nodes: Vec<Node> = Vec::new();
    for st in starts {
        let mut k = st;
        let mut ok = false;
        for _ in 0..80 {
            let v = v_of(k);
            let n = (v[0] * v[0] + v[1] * v[1] + v[2] * v[2]).sqrt();
            if n < 1e-11 {
                ok = true;
                break;
            }
            let Some(dk) = solve(&jac(k), v) else { break };
            let step = dk.iter().fold(0.0f64, |m, x| m.max(x.abs()));
            let f = if step > 0.5 { 0.5 / step } else { 1.0 };
            for a in 0..3 {
                k[a] -= f * dk[a];
            }
        }
        if !ok {
            continue;
        }
        let k = k.map(wrap);
        if nodes.iter().any(|n| tdist(n.k, k) < 1e-4) {
            continue;
        }
        let j = jac(k);
        let s = beat_p(k)[0];
        let sv = svals(&j);
        let simple = sv[0] > 1e-6;
        nodes.push(Node { k, gap_pi: s < 0.0, hand: if !simple { 0 } else if s * det(&j) > 0.0 { 1 } else { -1 }, speeds: sv.map(|x| x / 3.0) });
    }
    nodes.sort_by(|x, y| x.k.partial_cmp(&y.k).unwrap());
    nodes
}

// ---- the rotation law and the flavour turn over one beat ----

#[derive(Clone, Copy)]
enum Law {
    OneMinusCos,
    SinSq,
}

fn gfun(law: Law, x: f64) -> f64 {
    match law {
        Law::OneMinusCos => 1.0 - x.cos(),
        Law::SinSq => x.sin() * x.sin(),
    }
}

/// The flavour turn over one beat in units of `delta`: the sum of `g(c k_a)` over the fifteen sub-steps.
fn big_g(law: Law, k: [f64; 3]) -> f64 {
    SUBS.iter().map(|(a, c)| gfun(law, c * k[*a])).sum()
}

/// Paper item 1 in closed form: `sum over axes of 4 (1 - cos k) + (1 - cos 2k)`.
fn big_g_closed(k: [f64; 3]) -> f64 {
    k.iter().map(|x| 4.0 * (1.0 - x.cos()) + (1.0 - (2.0 * x).cos())).sum()
}

// ---- the 3x3 map: turn about z by phi, then the read of width h along n (angle chi from z) ----

fn mat(phi: f64, h: f64, chi: f64) -> [[f64; 3]; 3] {
    let n = [chi.sin(), 0.0, chi.cos()];
    let eps = (-h).exp();
    let (c, s) = (phi.cos(), phi.sin());
    let rz = [[c, -s, 0.0], [s, c, 0.0], [0.0, 0.0, 1.0]];
    let mut r = [[0.0f64; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            r[i][j] = (1.0 - eps) * n[i] * n[j] + if i == j { eps } else { 0.0 };
        }
    }
    let mut m = [[0.0f64; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            m[i][j] = (0..3).map(|l| r[i][l] * rz[l][j]).sum();
        }
    }
    m
}

fn apply(m: &[[f64; 3]; 3], v: [f64; 3]) -> [f64; 3] {
    [0, 1, 2].map(|i| m[i][0] * v[0] + m[i][1] * v[1] + m[i][2] * v[2])
}

/// Decay rate of `|f|^2` per beat, `-ln(lambda_max^2)`, from the characteristic cubic in closed form.
/// `s = sin^2(chi)`. With `u = 1 - lambda`, `u^3 - a2 u^2 + d1 u - p0 = 0`; every coefficient is a sum of
/// positive terms (no cancellation), so a rate of `1e-7` is resolved to full precision.
fn gamma(phi: f64, h: f64, s: f64) -> f64 {
    let eps = (-h).exp();
    let beta = -(-h).exp_m1();
    let sig = 2.0 * (phi / 2.0).sin().powi(2); // 1 - cos(phi)
    let p0 = beta * (1.0 + eps) * s * sig;
    let a2 = 2.0 * beta + sig * (2.0 * eps + beta * s);
    let d1 = beta * beta + sig * (2.0 * eps + (2.0 + eps) * beta * s);
    let e1 = 1.0 + 2.0 * eps - sig * (2.0 * eps + beta * s);
    let g = |u: f64| ((u - a2) * u + d1) * u - p0;
    // the largest real root lambda = 1 - u, the smallest u: scan up from below it, then bisect
    let u1 = if p0 == 0.0 {
        0.0
    } else {
        let mut lo = 0.0f64;
        let mut hi = 1e-3 * p0 / d1;
        let mut guard = 0;
        while g(hi) < 0.0 && guard < 20000 {
            lo = hi;
            hi *= 1.01;
            guard += 1;
        }
        for _ in 0..200 {
            let mid = 0.5 * (lo + hi);
            if g(mid) < 0.0 { lo = mid } else { hi = mid }
        }
        0.5 * (lo + hi)
    };
    let lam = 1.0 - u1;
    let g_real = -2.0 * (-u1).ln_1p();
    // the other two roots: lambda^2 + b lambda + c0, with product eps^2 / lam
    let b = lam - e1;
    let c0 = eps * eps / lam;
    let disc = b * b - 4.0 * c0;
    let g_pair = if disc < 0.0 {
        2.0 * h + (-u1).ln_1p() // modulus squared is c0
    } else {
        let r = 0.5 * (b.abs() + disc.sqrt());
        -2.0 * r.ln()
    };
    g_real.min(g_pair)
}

/// The decay rate by iterating the map on `f = n` (normalised each beat), after a warm-up.
fn direct_gamma(phi: f64, h: f64, chi: f64, warm: usize, steps: usize) -> f64 {
    let m = mat(phi, h, chi);
    let mut v = [chi.sin(), 0.0, chi.cos()];
    for _ in 0..warm {
        let w = apply(&m, v);
        let r = (w[0] * w[0] + w[1] * w[1] + w[2] * w[2]).sqrt();
        v = w.map(|x| x / r);
    }
    let mut acc = 0.0;
    for _ in 0..steps {
        let w = apply(&m, v);
        let r2 = w[0] * w[0] + w[1] * w[1] + w[2] * w[2];
        acc += r2.ln();
        let r = r2.sqrt();
        v = w.map(|x| x / r);
    }
    -acc / steps as f64
}

fn half(g: f64) -> f64 {
    if g > 0.0 { std::f64::consts::LN_2 / g } else { f64::INFINITY }
}

// ---- helpers on nodes ----

fn near_zero(x: f64) -> bool {
    x.abs() < 1e-6 || (x - 2.0 * PI).abs() < 1e-6
}

fn is_origin(k: [f64; 3]) -> bool {
    k.iter().all(|x| near_zero(*x))
}

fn is_corner(k: [f64; 3]) -> bool {
    k.iter().all(|x| near_zero(*x) || (x - PI).abs() < 1e-6)
}

/// Two entries zero and one at `pi/3` or `5 pi/3`.
fn six_shape(k: [f64; 3]) -> bool {
    let zeros = k.iter().filter(|x| near_zero(**x)).count();
    let third = k.iter().filter(|x| (**x - PI / 3.0).abs() < 1e-6 || (**x - 5.0 * PI / 3.0).abs() < 1e-6).count();
    zeros == 2 && third == 1
}

fn kpi(k: [f64; 3]) -> String {
    format!("({:.6}, {:.6}, {:.6})", k[0] / PI, k[1] / PI, k[2] / PI)
}

/// N1 under a law: the nodes with `G < 1e-12`, and whether the staked shape holds.
fn n1_test(law: Law, nodes: &[Node], tag: &str) -> (bool, Vec<usize>) {
    let n = nodes.len();
    let gs: Vec<f64> = nodes.iter().map(|nd| big_g(law, nd.k)).collect();
    let zeros: Vec<usize> = (0..n).filter(|&i| gs[i] < 1e-12).collect();
    println!("  {}: nodes with G < 1e-12: {}", tag, zeros.len());
    for &i in &zeros {
        println!("    k/pi = {}  G = {:.3e}{}", kpi(nodes[i].k), gs[i], if is_corner(nodes[i].k) { "  corner" } else { "" });
    }
    let a = zeros.len() == 1 && is_origin(nodes[zeros[0]].k) && nodes[zeros[0]].speeds.iter().all(|s| (s - 1.0).abs() < 1e-6);
    let others: Vec<usize> = (0..n).filter(|i| !zeros.contains(i)).collect();
    let min = others.iter().map(|&i| gs[i]).fold(f64::INFINITY, f64::min);
    let low: Vec<usize> = others.iter().cloned().filter(|&i| gs[i] < min + 1e-6).collect();
    let b = (min - 3.5).abs() < 1e-6 && low.len() == 6 && low.iter().all(|&i| six_shape(nodes[i].k));
    println!("  {}: smallest G among the others {:.9}, at {} nodes", tag, min, low.len());
    let table: [(f64, usize); 5] = [(7.5, 6), (8.0, 3), (16.0, 3), (18.0, 8), (24.0, 1)];
    let c = table.iter().all(|&(t, cnt)| (0..n).filter(|&i| (gs[i] - t).abs() < 1e-6).count() == cnt);
    println!("  {}: (a) one unrotated node, the origin, speeds 1 1 1: {}; (b) smallest 3.5 at the six: {}; (c) counts at 7.5, 8, 16, 18, 24: {}", tag, a, b, c);
    (a && b && c, zeros)
}

/// Gamma near the origin at `k = q e`, at turn scale `delta`, read `h`, `s = sin^2 chi`.
fn near(q: f64, e: [f64; 3], delta: f64, h: f64, s: f64) -> f64 {
    let k = [q * e[0], q * e[1], q * e[2]];
    gamma(delta * big_g(Law::OneMinusCos, k), h, s)
}

/// N3 under `s`: every node but the origin has Gamma > 1e-12 and the smallest over the reference
/// (the mean of the three directions at `|q| = 0.05`) exceeds `bar`. Returns (holds, smallest, reference).
fn n3_test(nodes: &[Node], origin: usize, delta: f64, h: f64, s: f64, bar: f64, dirs: &[[f64; 3]; 3]) -> (bool, f64, f64) {
    let gmin = (0..nodes.len()).filter(|&i| i != origin).map(|i| gamma(delta * big_g(Law::OneMinusCos, nodes[i].k), h, s)).fold(f64::INFINITY, f64::min);
    let rf = dirs.iter().map(|e| near(0.05, *e, delta, h, s)).sum::<f64>() / 3.0;
    let ok = gmin > 1e-12 && rf > 0.0 && gmin / rf > bar;
    (ok, gmin, rf)
}

fn main() {
    let s_model = (PI / 3.0).sin().powi(2);
    let t = 512.0f64;
    let (delta, h) = (1.5 * 2.0 / t, 2.0 / t);
    let delta10 = 10.0 * delta;
    let dirs: [[f64; 3]; 3] = [[1.0, 0.0, 0.0], [1.0 / 2f64.sqrt(), 1.0 / 2f64.sqrt(), 0.0], [1.0 / 3f64.sqrt(); 3]];

    // ---- G0, instrument ----
    println!("=== G0, instrument (standing values: Phi = 2, T = 512, delta = {:.6e}, h = {:.6e}; sin^2 chi = {:.12})", delta, h, s_model);
    let nodes = find(24, 0.37, true);
    let again = find(30, 0.11, false);
    let same = nodes.len() == again.len() && nodes.iter().all(|n| again.iter().any(|m| tdist(m.k, n.k) < 1e-4 && m.hand == n.hand && m.gap_pi == n.gap_pi));
    let worst_v = nodes.iter().map(|n| { let v = v_of(n.k); (v[0] * v[0] + v[1] * v[1] + v[2] * v[2]).sqrt() }).fold(0.0f64, f64::max);
    let worst_gc = nodes.iter().map(|n| (big_g(Law::OneMinusCos, n.k) - big_g_closed(n.k)).abs()).fold(0.0f64, f64::max);
    println!("  nodes found: {} (second search {}, same set: {}); largest |v| at a node {:.3e}; largest |G(SUBS) - G(closed)| {:.3e}", nodes.len(), again.len(), same, worst_v, worst_gc);
    let g0a = nodes.len() == 36 && same && worst_v < 1e-9 && worst_gc < 1e-12;
    // the closed-form cubic against the explicit matrix
    let chi = PI / 3.0;
    let mut worst_inv = 0.0f64;
    for (phi, hh) in [(0.0205, 0.0039), (0.2, 0.0039), (1.4, 0.0039), (0.3, 0.5)] {
        let m = mat(phi, hh, chi);
        let tr = m[0][0] + m[1][1] + m[2][2];
        let e2 = (m[0][0] * m[1][1] - m[0][1] * m[1][0]) + (m[0][0] * m[2][2] - m[0][2] * m[2][0]) + (m[1][1] * m[2][2] - m[1][2] * m[2][1]);
        let dt = det(&m);
        let (eps, beta, sig) = ((-hh as f64).exp(), -(-hh as f64).exp_m1(), 1.0 - phi.cos());
        let e1c = 1.0 + 2.0 * eps - sig * (2.0 * eps + beta * s_model);
        let e2c = eps * (2.0 + eps) - eps * sig * (2.0 - beta * s_model);
        worst_inv = worst_inv.max((tr - e1c).abs()).max((e2 - e2c).abs()).max((dt - eps * eps).abs());
    }
    println!("  cubic's coefficients against the explicit 3x3 map: largest difference {:.3e}", worst_inv);
    let g0b = worst_inv < 1e-13;
    // the closed-form rate against the map iterated
    let mut g0c = true;
    for (name, phi, warm, steps) in [("node G = 3.5, standing", delta * 3.5, 20000usize, 400000usize), ("|q| = 0.05, standing", delta * 0.01, 20000, 2000000), ("node G = 24, 10 x delta", delta10 * 24.0, 20000, 400000)] {
        let (cf, di) = (gamma(phi, h, s_model), direct_gamma(phi, h, chi, warm, steps));
        let ok = (cf - di).abs() < 0.02 * cf;
        println!("  {}: closed form {:.6e}, map iterated {:.6e}  ({})", name, cf, di, if ok { "agree" } else { "DISAGREE" });
        g0c &= ok;
    }
    let g0 = g0a && g0b && g0c;
    println!("G0: {}", if g0 { "holds" } else { "FAILS" });
    if nodes.len() != 36 {
        println!("branch: B1: instrument fault (the search did not return 36 nodes)");
        return;
    }

    // ---- the 36 nodes ----
    println!("=== the 36 nodes of beat P, by G (Gamma per beat and half-life in beats; standing, then 10 x delta)");
    let gs: Vec<f64> = nodes.iter().map(|n| big_g(Law::OneMinusCos, n.k)).collect();
    let mut order: Vec<usize> = (0..nodes.len()).collect();
    order.sort_by(|&a, &b| gs[a].partial_cmp(&gs[b]).unwrap());
    for &i in &order {
        let n = &nodes[i];
        let (g1, g10) = (gamma(delta * gs[i], h, s_model), gamma(delta10 * gs[i], h, s_model));
        println!("  k/pi = {} gap {} hand {:+} speeds {:.6} {:.6} {:.6}  G = {:.6}  Gamma {:.4e} (half-life {:.1})  10x: {:.4e} ({:.1})",
            kpi(n.k), if n.gap_pi { "pi" } else { "0 " }, n.hand, n.speeds[0], n.speeds[1], n.speeds[2], gs[i], g1, half(g1), g10, half(g10));
    }
    println!("=== the orbits by G");
    let mut groups: BTreeMap<i64, Vec<usize>> = BTreeMap::new();
    for i in 0..nodes.len() {
        groups.entry((gs[i] * 1e6).round() as i64).or_default().push(i);
    }
    for (key, v) in &groups {
        let g = *key as f64 / 1e6;
        let (g1, g10) = (gamma(delta * gs[v[0]], h, s_model), gamma(delta10 * gs[v[0]], h, s_model));
        println!("  G = {:>10.6}: {} nodes; Gamma {:.4e} (half-life of |f|^2 {:.1} beats); at 10 x delta {:.4e} ({:.1})", g, v.len(), g1, half(g1), g10, half(g10));
    }

    // ---- N1 ----
    println!("=== N1");
    let (n1, zeros) = n1_test(Law::OneMinusCos, &nodes, "g = 1 - cos");
    println!("N1: {}", if n1 { "holds" } else { "FAILS" });
    let origin = zeros.first().cloned().unwrap_or(0);

    // ---- N2 ----
    println!("=== N2, Gamma at the origin node");
    let (o1, o10) = (gamma(delta * gs[origin], h, s_model), gamma(delta10 * gs[origin], h, s_model));
    let n2 = o1.abs() < 1e-14 && o10.abs() < 1e-14 && gs[origin] < 1e-12;
    println!("  G = {:.3e}; Gamma standing {:.3e}; at 10 x delta {:.3e}", gs[origin], o1, o10);
    println!("N2: {}", if n2 { "holds" } else { "FAILS" });

    // ---- N3 ----
    println!("=== N3, the others against the origin's neighbourhood");
    let (n3, gmin, rf) = n3_test(&nodes, origin, delta, h, s_model, 700.0, &dirs);
    println!("  standing: smallest Gamma among the 35 {:.4e}; reference (mean of three directions at |q| = 0.05) {:.4e}; ratio {:.1} (bar 700, paper 3.7e3)", gmin, rf, gmin / rf);
    let gmax = (0..nodes.len()).filter(|&i| i != origin).map(|i| gamma(delta * gs[i], h, s_model)).fold(0.0f64, f64::max);
    println!("  reported: Gamma over the 35 runs {:.4e} to {:.4e} (half-lives {:.1} to {:.1} beats); Gamma x T at the smallest {:.3}; at the reference {:.3e}", gmin, gmax, half(gmax), half(gmin), gmin * t, rf * t);
    println!("N3: {}", if n3 { "holds" } else { "FAILS" });
    let (n3b, gmin10, rf10) = n3_test(&nodes, origin, delta10, h, s_model, 7.0, &dirs);
    println!("  10 x delta: smallest Gamma among the 35 {:.4e}; reference {:.4e}; ratio {:.2} (bar 7, paper 37)", gmin10, rf10, gmin10 / rf10);
    println!("N3b: {}", if n3b { "holds" } else { "FAILS" });

    // ---- N4, N5 ----
    println!("=== N4, N5: near the origin (standing values)");
    let names = ["(1,0,0)", "(1,1,0)/sqrt2", "(1,1,1)/sqrt3"];
    let mut n4 = true;
    let mut g05 = [0.0f64; 3];
    for (d, e) in dirs.iter().enumerate() {
        let gq: Vec<f64> = [0.05, 0.1, 0.2].iter().map(|q| near(*q, *e, delta, h, s_model)).collect();
        g05[d] = gq[0];
        let (r1, r2) = (gq[1] / gq[0], gq[2] / gq[1]);
        println!("  e = {:<14} Gamma at |q| = 0.05, 0.1, 0.2: {:.5e} {:.5e} {:.5e}; ratios {:.4} (0.05 -> 0.1), {:.4} (0.1 -> 0.2, reported)", names[d], gq[0], gq[1], gq[2], r1, r2);
        n4 &= (15.0..=17.0).contains(&r1);
    }
    println!("N4: {}", if n4 { "holds" } else { "FAILS" });
    let mean = (g05[0] + g05[1] + g05[2]) / 3.0;
    let spread = g05.iter().cloned().fold(0.0f64, f64::max) - g05.iter().cloned().fold(f64::INFINITY, f64::min);
    let n5 = spread / mean < 2.1e-3;
    println!("  spread of Gamma over the three directions at |q| = 0.05: {:.3e} of the mean (bar 2.1e-3, paper 6.9e-4)", spread / mean);
    println!("N5: {}", if n5 { "holds" } else { "FAILS" });
    println!("  reported, |q| = 0.05, 0.1, 0.2 at 10 x delta, direction (1,0,0):");
    for q in [0.05, 0.1, 0.2] {
        println!("    |q| = {}: Gamma {:.5e}", q, near(q, dirs[0], delta10, h, s_model));
    }

    // ---- plants ----
    println!("=== plant P1: g = sin^2 instead of 1 - cos");
    let (p1n1, p1zeros) = n1_test(Law::SinSq, &nodes, "g = sin^2");
    let p1 = !p1n1 && p1zeros.len() > 1 && p1zeros.len() == 8 && p1zeros.iter().all(|&i| is_corner(nodes[i].k));
    println!("  N1's test returns {}; unrotated nodes {} (expected the eight corners)", p1n1, p1zeros.len());
    println!("P1: {}", if p1 { "pass (convicted)" } else { "FAIL" });
    println!("=== plant P2: the read along z itself (n = z, sin^2 chi = 0)");
    let (p2n3, p2min, p2rf) = n3_test(&nodes, origin, delta, h, 0.0, 700.0, &dirs);
    println!("  smallest Gamma among the 35 {:.3e}; reference {:.3e}; N3's test returns {}", p2min, p2rf, p2n3);
    let p2 = !p2n3 && p2min.abs() < 1e-12;
    println!("P2: {}", if p2 { "pass (convicted)" } else { "FAIL" });

    // ---- branch ----
    let branch = if !g0 || !p1 || !p2 {
        "B1: instrument or plant fault".to_string()
    } else if !n1 {
        format!("B2: N1 fails: {} nodes are unrotated (listed above)", zeros.len())
    } else if !n2 || !n3 || !n3b {
        "B3: N1 holds and N2 or N3 fails".to_string()
    } else if !n4 || !n5 {
        "B4: N4 or N5 fails: the survivor is not isotropic to the staked order".to_string()
    } else {
        format!("B5: at the origin node the read leaves the flavour vector untouched; at the other 35 the flavour coherence |f|^2 decays with half-lives {:.1} to {:.1} beats at the standing values", half(gmax), half(gmin))
    };
    println!("branch: {}", branch);
}
