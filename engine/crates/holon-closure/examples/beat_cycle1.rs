//! BEAT-CYCLE-1: local beats built by cycling the kernel's frame. Stake `conformance/omega/BEAT_CYCLE1_STAKE.md`.
//! A beat is `U(k) = s - i v.sigma`, held as the unit quaternion `(s, v)`; nodes are the zeros of `v`.
type Q = [f64; 4];
const PI: f64 = std::f64::consts::PI;

/// `(s1 - i v1.sigma)(s2 - i v2.sigma)`.
fn mul(a: Q, b: Q) -> Q {
    let (s1, s2) = (a[0], b[0]);
    let (v1, v2) = ([a[1], a[2], a[3]], [b[1], b[2], b[3]]);
    let dot = v1[0] * v2[0] + v1[1] * v2[1] + v1[2] * v2[2];
    let cr = [v1[1] * v2[2] - v1[2] * v2[1], v1[2] * v2[0] - v1[0] * v2[2], v1[0] * v2[1] - v1[1] * v2[0]];
    [s1 * s2 - dot, s1 * v2[0] + s2 * v1[0] + cr[0], s1 * v2[1] + s2 * v1[1] + cr[1], s1 * v2[2] + s2 * v1[2] + cr[2]]
}

/// `exp(-i th sigma_a)`.
fn rot(a: usize, th: f64) -> Q {
    let mut q = [th.cos(), 0.0, 0.0, 0.0];
    q[a + 1] = th.sin();
    q
}

/// The kernel's frame `A_a B_b C_c B_b A_a`.
fn frame(o: [usize; 3], k: [f64; 3]) -> Q {
    let (a, b, c) = (rot(o[0], k[o[0]] / 2.0), rot(o[1], k[o[1]] / 2.0), rot(o[2], k[o[2]]));
    mul(a, mul(b, mul(c, mul(b, a))))
}

#[derive(Clone, Copy, PartialEq)]
enum Beat {
    Cayley,
    Kernel([usize; 3]),
    Control,
    P,
    S,
}

fn frames(b: Beat) -> f64 {
    match b {
        Beat::Cayley | Beat::Kernel(_) => 1.0,
        Beat::Control | Beat::P => 3.0,
        Beat::S => 6.0,
    }
}

fn beat(b: Beat, k: [f64; 3]) -> Q {
    let one;
    let seq: &[[usize; 3]] = match b {
        Beat::Cayley => {
            let h = [k[0].sin(), k[1].sin(), k[2].sin()];
            let n = 1.0 + (h[0] * h[0] + h[1] * h[1] + h[2] * h[2]) / 4.0;
            return [(2.0 - n) / n, h[0] / n, h[1] / n, h[2] / n];
        }
        Beat::Kernel(o) => {
            one = [o];
            &one
        }
        Beat::Control => &[[0, 1, 2], [0, 1, 2], [1, 2, 0]],
        Beat::P => &[[0, 1, 2], [1, 2, 0], [2, 0, 1]],
        Beat::S => &[[0, 1, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0], [1, 0, 2], [0, 2, 1]],
    };
    let mut u = [1.0, 0.0, 0.0, 0.0];
    for o in seq {
        u = mul(frame(*o, k), u);
    }
    u
}

fn v_of(b: Beat, k: [f64; 3]) -> [f64; 3] {
    let u = beat(b, k);
    [u[1], u[2], u[3]]
}

fn jac(b: Beat, k: [f64; 3]) -> [[f64; 3]; 3] {
    let h = 1e-6;
    let mut j = [[0.0; 3]; 3];
    for a in 0..3 {
        let (mut kp, mut km) = (k, k);
        kp[a] += h;
        km[a] -= h;
        let (vp, vm) = (v_of(b, kp), v_of(b, km));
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
    simple: bool,
}

fn wrap(x: f64) -> f64 {
    let y = x.rem_euclid(2.0 * PI);
    if y > 2.0 * PI - 5e-5 { 0.0 } else { y }
}

fn tdist(a: [f64; 3], b: [f64; 3]) -> f64 {
    (0..3).map(|i| { let d = (a[i] - b[i]).abs(); d.min(2.0 * PI - d) }).fold(0.0, f64::max)
}

fn find(b: Beat, grid: usize, off: f64, corners: bool) -> (Vec<Node>, usize) {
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
    let mut converged = 0usize;
    for st in starts {
        let mut k = st;
        let mut ok = false;
        for _ in 0..80 {
            let v = v_of(b, k);
            let n = (v[0] * v[0] + v[1] * v[1] + v[2] * v[2]).sqrt();
            if n < 1e-11 {
                ok = true;
                break;
            }
            let Some(dk) = solve(&jac(b, k), v) else { break };
            let step = dk.iter().fold(0.0f64, |m, x| m.max(x.abs()));
            let f = if step > 0.5 { 0.5 / step } else { 1.0 };
            for a in 0..3 {
                k[a] -= f * dk[a];
            }
        }
        if !ok {
            continue;
        }
        converged += 1;
        let k = k.map(wrap);
        if nodes.iter().any(|n| tdist(n.k, k) < 1e-4) {
            continue;
        }
        let j = jac(b, k);
        let s = beat(b, k)[0];
        let sv = svals(&j);
        let simple = sv[0] > 1e-6;
        nodes.push(Node { k, gap_pi: s < 0.0, hand: if !simple { 0 } else if s * det(&j) > 0.0 { 1 } else { -1 }, speeds: sv.map(|x| x / frames(b)), simple });
    }
    nodes.sort_by(|x, y| x.k.partial_cmp(&y.k).unwrap());
    (nodes, converged)
}

fn is_corner(k: [f64; 3]) -> bool {
    k.iter().all(|x| x.abs() < 1e-4 || (x - PI).abs() < 1e-4)
}

fn report(name: &str, b: Beat) -> (Vec<Node>, bool) {
    let (nodes, conv) = find(b, 24, 0.37, true);
    let (again, conv2) = find(b, 30, 0.11, false);
    let same = nodes.len() == again.len() && nodes.iter().all(|n| again.iter().any(|m| tdist(m.k, n.k) < 1e-4 && m.hand == n.hand && m.gap_pi == n.gap_pi));
    println!("=== {}: {} nodes ({} of 13832 starts converged); second search: {} nodes ({} of 27000 converged), the same set: {}", name, nodes.len(), conv, again.len(), conv2, same);
    let mut sum = [0i32; 2];
    let mut not_simple = 0;
    for n in &nodes {
        sum[n.gap_pi as usize] += n.hand;
        not_simple += (!n.simple) as usize;
        println!("  k/pi = ({:.6}, {:.6}, {:.6}){} gap {} hand {:+} speeds {:.6} {:.6} {:.6}{}", n.k[0] / PI, n.k[1] / PI, n.k[2] / PI, if is_corner(n.k) { " corner" } else { "" },
            if n.gap_pi { "pi" } else { "0 " }, n.hand, n.speeds[0], n.speeds[1], n.speeds[2], if n.simple { "" } else { "  NOT SIMPLE" });
    }
    let cyc = nodes.iter().all(|n| nodes.iter().any(|m| tdist(m.k, [n.k[2], n.k[0], n.k[1]]) < 1e-4 && m.hand == n.hand && m.gap_pi == n.gap_pi));
    println!("  handedness sum: gap 0: {:+}, gap pi: {:+}; not simple: {}; off the corners: {}; carried to itself by the cycle: {}", sum[0], sum[1], not_simple, nodes.iter().filter(|n| !is_corner(n.k)).count(), cyc);
    (nodes, same)
}

/// KERNEL-READ-2's flavour read on beat P: `T x D` for a read after `j` of the 15 sub-steps.
fn read_p(j: usize, t_n: usize, phi: f64) -> f64 {
    const L: usize = 16;
    let subs: Vec<(usize, f64)> = [[0usize, 1, 2], [1, 2, 0], [2, 0, 1]].iter().flat_map(|o| [(o[0], 1.0), (o[1], 1.0), (o[2], 2.0), (o[1], 1.0), (o[0], 1.0)]).collect();
    let chi = PI / 3.0;
    let n = [chi.sin(), 0.0, chi.cos()];
    let tf = t_n as f64;
    let mut acc = 0.0;
    for m0 in 0..L {
        for m1 in 0..L {
            for m2 in 0..L {
                let k = [m0, m1, m2].map(|m| 2.0 * PI * (m as f64 + 0.5) / L as f64);
                let g: Vec<f64> = subs.iter().map(|(a, c)| 1.0 - (c * k[*a]).cos()).collect();
                let mut f = n;
                for t in 0..t_n {
                    let x = t as f64 / tf;
                    let (delta, h) = (phi / tf * (1.0 + x), 2.0 / tf * (1.5 - x));
                    for i in 0..=subs.len() {
                        if i == j {
                            let e = (-h).exp();
                            let d = f[0] * n[0] + f[1] * n[1] + f[2] * n[2];
                            for q in 0..3 {
                                f[q] = n[q] * d + e * (f[q] - n[q] * d);
                            }
                        }
                        if i < subs.len() {
                            let (c, s) = ((delta * g[i]).cos(), (delta * g[i]).sin());
                            let (a, b) = (f[0], f[1]);
                            f[0] = c * a - s * b;
                            f[1] = s * a + c * b;
                        }
                    }
                }
                acc += f[0] * n[0] + f[1] * n[1] + f[2] * n[2];
            }
        }
    }
    acc / (L * L * L) as f64
}

fn main() {
    let (cay, same) = report("plant: the Cayley step", Beat::Cayley);
    let g1 = same && cay.len() == 8 && cay.iter().all(|n| is_corner(n.k) && !n.gap_pi && n.simple && n.hand == n.k.iter().map(|x| if *x > 1.0 { -1 } else { 1 }).product::<i32>() && n.speeds.iter().all(|s| (s - 1.0).abs() < 1e-6));
    println!("  G1: {}", if g1 { "pass" } else { "FAIL" });
    let mut g2 = true;
    for o in [[0usize, 1, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0], [1, 0, 2], [0, 2, 1]] {
        let (ker, same) = report(&format!("plant: the kernel's frame F({},{},{})", o[0] + 1, o[1] + 1, o[2] + 1), Beat::Kernel(o));
        g2 &= same && ker.len() == 8 && ker.iter().all(|n| is_corner(n.k) && n.simple && n.hand == if n.k[o[1]] > 1.0 { -1 } else { 1 } && n.speeds.iter().all(|s| (s - 1.0).abs() < 1e-6))
            && ker.iter().filter(|n| n.gap_pi).map(|n| n.hand).sum::<i32>() == 0 && ker.iter().filter(|n| !n.gap_pi).map(|n| n.hand).sum::<i32>() == 0;
    }
    println!("  G2 (all six orders): {}", if g2 { "pass" } else { "FAIL" });

    let mut seed = 0x9E3779B97F4A7C15u64;
    let mut rnd = || {
        seed ^= seed << 13;
        seed ^= seed >> 7;
        seed ^= seed << 17;
        (seed >> 11) as f64 / (1u64 << 53) as f64 * 2.0 * PI
    };
    let (mut wp, mut wc) = (0.0f64, 0.0f64);
    for _ in 0..1000 {
        let k = [rnd(), rnd(), rnd()];
        let kc = [k[2], k[0], k[1]];
        wp = wp.max((beat(Beat::P, kc)[0] - beat(Beat::P, k)[0]).abs());
        wc = wc.max((beat(Beat::Control, kc)[0] - beat(Beat::Control, k)[0]).abs());
    }
    println!("=== G3, the screw: largest |s_P(cycled k) - s_P(k)| = {:.3e}; control F(2,3,1) F(1,2,3) F(1,2,3): {:.3e}  ({})", wp, wc, if wp < 1e-12 && wc > 1e-3 { "pass" } else { "FAIL" });

    let (_, same_p) = report("beat P: F(3,1,2) F(2,3,1) F(1,2,3)", Beat::P);
    let (_, same_s) = report("beat S: the six orders", Beat::S);
    println!("=== G4, two searches agree: P {}, S {}", same_p, same_s);

    println!("=== R1, a read at P's frame boundaries");
    for phi in [2.0, 1.2, 4.0, 6.0] {
        let ts = [128usize, 256, 512];
        let mut d = [[0.0f64; 3]; 3];
        for (ti, &t) in ts.iter().enumerate() {
            let p0 = read_p(0, t, phi);
            for (ji, j) in [5usize, 10, 15].iter().enumerate() {
                d[ji][ti] = t as f64 * (read_p(*j, t, phi) - p0);
            }
        }
        let late: Vec<f64> = d.iter().map(|x| 2.0 * x[2] - x[1]).collect();
        let early: Vec<f64> = d.iter().map(|x| 2.0 * x[1] - x[0]).collect();
        println!("  Phi = {}: T x D(whole beat) {:+.6e}; fractions {:+.6} {:+.6} (earlier pair {:+.6} {:+.6}); off the thirds by {:+.4} % {:+.4} %", phi, late[2], late[0] / late[2], late[1] / late[2],
            early[0] / early[2], early[1] / early[2], (late[0] / late[2] * 3.0 - 1.0) * 100.0, (late[1] / late[2] * 1.5 - 1.0) * 100.0);
        if phi == 2.0 {
            let r1 = (late[0] / late[2] * 3.0 - 1.0).abs() < 0.01 && (late[1] / late[2] * 1.5 - 1.0).abs() < 0.01;
            println!("  R1 (read at Phi = 2): {}", if r1 { "holds" } else { "FAILS" });
        }
    }
}
