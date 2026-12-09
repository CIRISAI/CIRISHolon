//! HAND-2, before its stake: the geometry of the electron's first cell on the beat. `s(k) = (1/2) Re tr U_beat(k) = cos Omega_beat(k)`;
//! the cell is the part of `{s > 0}` connected to the origin. Reports its volume, its extent on the axes and the diagonals, and which of
//! the beat's 36 nodes it holds or has on its edge. No response of light is computed.
use holon_unify::lorentz3::*;
use std::f64::consts::PI;

fn s_of(list: &[Sub], k: [f64; 3]) -> f64 {
    vs_of(walk_matrix(list, k)).1
}

fn main() {
    let beat = beat_list();
    for n in [96usize, 144, 192] {
        let h = 2.0 * PI / n as f64;
        let at = |i: usize| -PI + h * i as f64; // grid holds the origin at i = n / 2
        let idx = |a: usize, b: usize, c: usize| (a * n + b) * n + c;
        let pos: Vec<bool> = (0..n * n * n).map(|t| s_of(&beat, [at(t / (n * n)), at(t / n % n), at(t % n)]) > 0.0).collect();
        let mut seen = vec![false; n * n * n];
        let o = n / 2;
        let mut stack = vec![(o, o, o)];
        seen[idx(o, o, o)] = true;
        let mut count = 0u64;
        let mut ext = [0.0f64; 3];
        while let Some((a, b, c)) = stack.pop() {
            count += 1;
            for (d, v) in [a, b, c].into_iter().enumerate() {
                ext[d] = ext[d].max(at(v).abs());
            }
            for (da, db, dc) in [(1i64, 0i64, 0i64), (-1, 0, 0), (0, 1, 0), (0, -1, 0), (0, 0, 1), (0, 0, -1)] {
                let (x, y, z) = (((a as i64 + da).rem_euclid(n as i64)) as usize, ((b as i64 + db).rem_euclid(n as i64)) as usize, ((c as i64 + dc).rem_euclid(n as i64)) as usize);
                if pos[idx(x, y, z)] && !seen[idx(x, y, z)] {
                    seen[idx(x, y, z)] = true;
                    stack.push((x, y, z));
                }
            }
        }
        let total_pos = pos.iter().filter(|&&p| p).count();
        println!("grid {n}: the cell holds {count} points, volume {:.6} ({:.5} of the zone); all of s > 0 is {:.5} of the zone; largest |k_a| reached {:.4} {:.4} {:.4} (pi = {:.4})",
            count as f64 * h * h * h, count as f64 / (n * n * n) as f64, total_pos as f64 / (n * n * n) as f64, ext[0], ext[1], ext[2], PI);
    }
    // the fold on the axes and the diagonals, by bisection from the origin
    for (name, dir) in [("axis 0", [1.0, 0.0, 0.0]), ("axis 1", [0.0, 1.0, 0.0]), ("axis 2", [0.0, 0.0, 1.0]), ("(1,1,1)", [1.0, 1.0, 1.0]), ("(1,1,-1)", [1.0, 1.0, -1.0]), ("(1,-1,1)", [1.0, -1.0, 1.0]), ("(-1,1,1)", [-1.0, 1.0, 1.0]), ("(1,1,0)", [1.0, 1.0, 0.0])] {
        let nrm = (dir.iter().map(|x: &f64| x * x).sum::<f64>()).sqrt();
        let f = |t: f64| s_of(&beat, [dir[0] / nrm * t, dir[1] / nrm * t, dir[2] / nrm * t]);
        let mut t = 0.0;
        while f(t) > 0.0 && t < 6.0 { t += 1e-3; }
        let (mut a, mut b) = (t - 1e-3, t);
        for _ in 0..60 { let m = 0.5 * (a + b); if f(m) > 0.0 { a = m } else { b = m } }
        println!("first s = 0 along {name}: |k| = {:.6}", a);
    }
    // nodes: s at each, and the smallest |s| gradient-free distance proxy: is the node inside (s > 0 and connected by a straight line)?
    let th = ((5.0f64.sqrt() - 1.0) / 2.0).asin();
    let mut nodes = vec![[0.0; 3]];
    for a in 0..3 { for m in [1.0, -1.0, 2.0, -2.0] { let mut k = [0.0; 3]; k[a] = m * PI / 3.0; nodes.push(k); } }
    for m in 1..8 { nodes.push([(m & 1) as f64 * PI, (m >> 1 & 1) as f64 * PI, (m >> 2 & 1) as f64 * PI]); }
    for m in 0..8 {
        let e = [if m & 1 == 1 { -1.0 } else { 1.0 }, if m >> 1 & 1 == 1 { -1.0 } else { 1.0 }, if m >> 2 & 1 == 1 { -1.0 } else { 1.0 }];
        nodes.push([e[0] * PI / 2.0, e[1] * PI / 2.0, e[2] * PI / 2.0]);
        if e[0] * e[1] * e[2] < 0.0 { nodes.push([e[0] * th, e[1] * th, e[2] * th]); nodes.push([e[0] * (PI - th), e[1] * (PI - th), e[2] * (PI - th)]); }
    }
    let mut inside = 0;
    for k in &nodes {
        let line_pos = (0..=2000).all(|i| s_of(&beat, [k[0] * i as f64 / 2000.0, k[1] * i as f64 / 2000.0, k[2] * i as f64 / 2000.0]) > 0.0);
        if line_pos { inside += 1; println!("node ({:+.4}, {:+.4}, {:+.4}) pi is joined to the origin by a straight line inside s > 0", k[0] / PI, k[1] / PI, k[2] / PI); }
    }
    println!("{} of {} nodes are joined to the origin by a straight line inside s > 0; nodes have s = +-1, so none lies on s = 0", inside, nodes.len());
}
