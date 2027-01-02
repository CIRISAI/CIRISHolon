//! HAND-9 amendment 3 (`conformance/unify/HAND9_AMEND3.md`): light's exterior as one tree of boxes read from a layout file
//! (`engine/kernel/SPEC_HAND6_DRIVE_AMEND6.md` section 2), and the nodes' table of amendment 2 section 2. The driver's twin and the
//! gates read the layout here; the driver has a reader of its own.
use crate::hand6::{half_gap_f, node_velocity, torus_r, Form};
use std::f64::consts::PI;

/// A box: its centre and its three sides.
pub type Cell = ([f64; 3], [f64; 3]);

/// The layout's boxes in the file's order, and the boxes it leaves out. A line is a pre-order tree, read with an explicit stack.
pub fn read_layout(text: &str) -> (Vec<Cell>, Vec<Cell>) {
    let lines: Vec<&str> = text.lines().filter(|l| !l.is_empty() && !l.starts_with('#')).collect();
    assert_eq!(lines.len(), 65, "not a layout");
    let shift = match lines[0] { "shift 0" => 0.0, "shift 1" => 1.0, _ => panic!("not a layout") };
    let s0 = PI * 0.5;
    let org = -PI + shift * (s0 / 3.0);
    let (mut kept, mut out) = (Vec::new(), Vec::new());
    for (c, line) in lines[1..].iter().enumerate() {
        // what is still to come, last first: a box's level and place on each axis
        let mut todo: Vec<([u32; 3], [u64; 3])> = vec![([0; 3], [(c >> 4) as u64, ((c >> 2) & 3) as u64, (c & 3) as u64])];
        for ch in line.chars() {
            let (l, i) = todo.pop().expect("the cell's text runs on");
            let cell = || {
                let s = [0, 1, 2].map(|b| s0 / (1u64 << l[b]) as f64);
                ([0, 1, 2].map(|b| org + (i[b] as f64 + 0.5) * s[b]), s)
            };
            match ch {
                '-' => out.push(cell()),
                '.' => kept.push(cell()),
                'x' | 'y' | 'z' => {
                    let a = (ch as u8 - b'x') as usize;
                    let (mut l2, mut lo, mut hi) = (l, i, i);
                    l2[a] += 1;
                    lo[a] = 2 * i[a];
                    hi[a] = 2 * i[a] + 1;
                    todo.push((l2, hi));
                    todo.push((l2, lo));
                }
                _ => panic!("the layout's cell {c}: {ch}"),
            }
        }
        assert!(todo.is_empty(), "the cell's text ends early");
    }
    (kept, out)
}

fn wrap(x: f64) -> f64 { (x + PI).rem_euclid(2.0 * PI) - PI }

/// The box that holds `k` on the torus, `None` inside the origin's ball.
pub fn holder(cells: &[Cell], k: [f64; 3]) -> Option<usize> {
    cells.iter().position(|(c, s)| (0..3).all(|a| wrap(k[a] - c[a]).abs() <= 0.5 * s[a] * (1.0 + 1e-12)))
}

/// A node off the origin: its place, `R_n`, the least half-gap `g_n` in `r_n < R_n` by descent, `v_max`.
#[derive(Clone, Copy, Debug)]
pub struct Node { pub c: [f64; 3], pub big_r: f64, pub g: f64, pub v: f64 }

fn smax(v: [[f64; 3]; 3]) -> f64 {
    let mut x = [1.0f64, 0.7, 0.4];
    let mut n = 0.0;
    for _ in 0..400 {
        let y = [0, 1, 2].map(|i| v[i][0] * x[0] + v[i][1] * x[1] + v[i][2] * x[2]);
        let z = [0, 1, 2].map(|j| v[0][j] * y[0] + v[1][j] * y[1] + v[2][j] * y[2]);
        n = (z[0] * z[0] + z[1] * z[1] + z[2] * z[2]).sqrt();
        x = z.map(|t| t / n);
    }
    n.sqrt()
}

/// Amendment 2 section 2's table at a form and strength: the 35 nodes off the origin.
pub fn node_table(form: Form, lam: f64) -> Vec<Node> {
    let nd: Vec<[f64; 3]> = crate::hand5::nodes().into_iter().map(|x| x.0).collect();
    let far = |a: [f64; 3], b: [f64; 3]| torus_r([a[0] - b[0], a[1] - b[1], a[2] - b[2]]);
    (1..nd.len()).map(|i| {
        let c = nd[i];
        let near = (0..nd.len()).filter(|&j| j != i).map(|j| far(c, nd[j])).fold(f64::INFINITY, f64::min);
        let big_r = 0.25f64.min(near / 2.0).min(torus_r(c) - 0.9);
        let (mut k, mut f, mut step) = (c, half_gap_f(form, lam, c), big_r / 4.0);
        while step > 1e-12 {
            let mut moved = false;
            for d in 0..3 {
                for sg in [1.0, -1.0] {
                    let mut kt = k;
                    kt[d] += sg * step;
                    if far(kt, c) >= big_r { continue; }
                    let ft = half_gap_f(form, lam, kt);
                    if ft < f { k = kt; f = ft; moved = true; }
                }
            }
            if !moved { step *= 0.5; }
        }
        Node { c, big_r, g: f, v: smax(node_velocity(c).0) }
    }).collect()
}

/// `HAND9_STAKE.md` section 3: 200 modes on the spheres `g_n / v_max`, `3 g_n / v_max`, `30 g_n / v_max` about the nodes with
/// `g_n < 0.1`, for G-Z1 and G-K0 (LCG seed `0x4839_2026`).
pub fn sphere_modes(form: Form, lam: f64) -> Vec<[f64; 3]> {
    let b: Vec<Node> = node_table(form, lam).into_iter().filter(|n| n.g < 0.1).collect();
    let mut state = 0x4839_2026u64;
    let mut u = || {
        state = state.wrapping_mul(6364136223846793005).wrapping_add(1442695040888963407);
        (state >> 11) as f64 / 9007199254740992.0
    };
    (0..200).map(|i| {
        let n = b[i % b.len()];
        let r = [1.0, 3.0, 30.0][(i / b.len()) % 3] * n.g / n.v;
        let c = 2.0 * u() - 1.0;
        let p = 2.0 * PI * u();
        let s = (1.0 - c * c).sqrt();
        [n.c[0] + r * (s * p.cos()), n.c[1] + r * (s * p.sin()), n.c[2] + r * c]
    }).collect()
}
