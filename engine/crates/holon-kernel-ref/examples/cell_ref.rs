//! The CELL tier's referee at the command line (`kernel/SPEC_CELL.md`).
//!   cell_ref cell1 <g> <lfac> <lcap>          the twin against CELL1's instrument on the frame, the three axes
//!   cell_ref nodes <F|B> <t> [tol]            the simple nodes of the frame or the beat (gate G5); tol is Newton's stop
//!   cell_ref rows <F|B> <t> <axis> <g> <lfac> <lcap> <i0> <i1>   the twin's row sum, value and bits
//!   cell_ref chain <crit|crit2|dimer|inside> <L>     the plants' chains: the segment entropy from a host table
use holon_kernel_ref::cell::{self, Sub};
use holon_unify::cell as cell1;

fn prog(kind: &str, t: usize) -> Vec<Sub> {
    if kind == "F" {
        let mut p = cell::frame(0, 1, 2);
        p.rotate_left(t % 5);
        p
    } else {
        cell::beat(t)
    }
}

fn det(j: &[[f64; 3]; 3]) -> f64 {
    j[0][0] * (j[1][1] * j[2][2] - j[1][2] * j[2][1]) - j[0][1] * (j[1][0] * j[2][2] - j[1][2] * j[2][0])
        + j[0][2] * (j[1][0] * j[2][1] - j[1][1] * j[2][0])
}

fn solve(j: &[[f64; 3]; 3], r: [f64; 3]) -> Option<[f64; 3]> {
    let d = det(j);
    if d.abs() < 1e-14 {
        return None;
    }
    let mut x = [0.0; 3];
    for c in 0..3 {
        let mut m = *j;
        for row in 0..3 {
            m[row][c] = r[row];
        }
        x[c] = det(&m) / d;
    }
    Some(x)
}

/// Newton's method on `v(q) = 0` from a grid of starts; returns the distinct zeros mod `2 pi` and whether each is simple.
fn nodes(p: &[Sub], grid: usize, tol: f64) -> Vec<([f64; 3], bool)> {
    let v = |q: [f64; 3]| cell::walk(p, q).1;
    let jac = |q: [f64; 3]| {
        let h = 1e-6;
        let mut j = [[0.0; 3]; 3];
        for c in 0..3 {
            let (mut qp, mut qm) = (q, q);
            qp[c] += h;
            qm[c] -= h;
            let (vp, vm) = (v(qp), v(qm));
            for row in 0..3 {
                j[row][c] = (vp[row] - vm[row]) / (2.0 * h);
            }
        }
        j
    };
    let mut found: Vec<([f64; 3], bool)> = Vec::new();
    for i0 in 0..grid {
        for i1 in 0..grid {
            for i2 in 0..grid {
                let mut q = [
                    cell::TWO_PI * (i0 as f64 + 0.37) / grid as f64,
                    cell::TWO_PI * (i1 as f64 + 0.41) / grid as f64,
                    cell::TWO_PI * (i2 as f64 + 0.43) / grid as f64,
                ];
                let mut ok = false;
                for _ in 0..60 {
                    let r = v(q);
                    let n = (r[0] * r[0] + r[1] * r[1] + r[2] * r[2]).sqrt();
                    if n < tol {
                        ok = true;
                        break;
                    }
                    match solve(&jac(q), r) {
                        Some(dq) => {
                            let step = (dq[0] * dq[0] + dq[1] * dq[1] + dq[2] * dq[2]).sqrt();
                            let sc = if step > 0.5 { 0.5 / step } else { 1.0 };
                            for c in 0..3 {
                                q[c] -= sc * dq[c];
                            }
                        }
                        None => break,
                    }
                }
                if !ok {
                    continue;
                }
                for c in 0..3 {
                    q[c] = q[c].rem_euclid(cell::TWO_PI);
                    if (q[c] - cell::TWO_PI).abs() < 1e-7 {
                        q[c] = 0.0;
                    }
                }
                let dup = found.iter().any(|(f, _)| {
                    (0..3).all(|c| {
                        let d = (f[c] - q[c]).abs();
                        d < 1e-6 || (d - cell::TWO_PI).abs() < 1e-6
                    })
                });
                if !dup {
                    found.push((q, det(&jac(q)).abs() > 1e-6));
                }
            }
        }
    }
    found
}

fn main() {
    let a: Vec<String> = std::env::args().collect();
    match a[1].as_str() {
        "cell1" => {
            let g: usize = a[2].parse().unwrap();
            let lfac: f64 = a[3].parse().unwrap();
            let lcap: usize = a[4].parse().unwrap();
            let p = cell::frame(0, 1, 2);
            for axis in 0..3 {
                let twin = cell::rows(&p, axis, g, lfac, lcap, 0, g) / (g * g) as f64;
                let old = cell1::k_cell(cell1::Row::Walk, axis, g, lfac, lcap);
                println!("axis {} twin {:.9} cell1 {:.9} diff {:.3e}", axis + 1, twin, old, (twin - old).abs());
            }
        }
        "nodes" => {
            let p = prog(&a[2], a[3].parse().unwrap());
            let tol: f64 = if a.len() > 4 { a[4].parse().unwrap() } else { 1e-13 };
            let f = nodes(&p, 12, tol);
            let simple = f.iter().filter(|x| x.1).count();
            println!("nodes {} simple {}", f.len(), simple);
            let mut list: Vec<String> = f
                .iter()
                .map(|(q, _)| format!("{:.6} {:.6} {:.6}", q[0] / cell::PI, q[1] / cell::PI, q[2] / cell::PI))
                .collect();
            list.sort();
            for l in list {
                println!("  {}", l);
            }
        }
        "rows" => {
            let p = prog(&a[2], a[3].parse().unwrap());
            let axis: usize = a[4].parse().unwrap();
            let g: usize = a[5].parse().unwrap();
            let lfac: f64 = a[6].parse().unwrap();
            let lcap: usize = a[7].parse().unwrap();
            let (i0, i1): (usize, usize) = (a[8].parse().unwrap(), a[9].parse().unwrap());
            let s = cell::rows(&p, axis, g, lfac, lcap, i0, i1);
            println!("rows {} {} axis {} g {} i {}..{} sum {:.12} bits {:016x}", a[2], a[3], axis, g, i0, i1, s, s.to_bits());
        }
        "chain" => {
            let l: usize = a[3].parse().unwrap();
            let m = cell::points(l);
            let nt: Vec<[f64; 3]> = (0..m)
                .map(|j| {
                    let q = (cell::TWO_PI * (j as f64)) / (m as f64) - cell::PI;
                    let (s, c) = cell::sincos(q);
                    match a[2].as_str() {
                        // the critical chain, filled where cos q > 0, beside its complement: twice its entropy
                        "crit" => [0.0, 0.0, if c > 0.0 { -1.0 } else { 1.0 }],
                        // two cones in each orbital: the band doubled
                        "crit2" => {
                            let (_, c2) = cell::sincos(2.0 * q);
                            [0.0, 0.0, if c2 > 0.0 { -1.0 } else { 1.0 }]
                        }
                        // the singlet across the cell boundary
                        "dimer" => [c, s, 0.0],
                        // the singlet inside the cell
                        _ => [1.0, 0.0, 0.0],
                    }
                })
                .collect();
            println!("chain {} L {} S_seg {:.12}", a[2], l, cell::seg(&nt, l));
        }
        _ => panic!("unknown mode"),
    }
}
