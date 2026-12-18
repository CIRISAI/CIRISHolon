//! MOVING-READ-1 driver (`conformance/omega/MOVING_READ1_STAKE.md`, frozen at b0dbf878).
//!
//! `moving_read1 <stage> [threads]`, stages in the stake's order:
//! - `g0`: the read with no place reproduces HELD-READS-1 (L = 16 and 32) and D2; sets the floor `phi`.
//! - `gates`: G1 (T1 on the V-C box, T3' on V-beat L = 16 places 0 and 2), G2 (colour), G3 (finder), G4, G5; every plant.
//! - `read-b`: test (b) on V-beat L = 16, places 0 and 2, d = +3 (smallest decisive run, step 3); and the frozen triple on V-frame.
//! - `read-a`: AS1 on V-C L = 6, place 0, d = +3 (step 4).
//! - `barx`: R-c3 and bar X with its plants (step 5).
//! The floor `phi` is passed to later stages through the environment variable `MR1_PHI` (printed by `g0`).
//! A bin, not an example, so that the crate's dev-dependencies are not built.

use holon_closure::held_reads::{self, beat_from_n, dot3, mul, omega_of, par_map, Q};
use holon_closure::moving_read::*;
use std::f64::consts::PI;

const H: f64 = 2.0 / 512.0;

fn phi_floor() -> f64 {
    std::env::var("MR1_PHI").ok().and_then(|s| s.parse().ok()).expect("set MR1_PHI to the floor printed by stage g0")
}

fn beat_period_k(k: [f64; 3]) -> usize {
    held_reads::period(held_reads::phase(true, k).1, held_reads::PERIOD_TOL)
}

fn frame_period_k(k: [f64; 3]) -> usize {
    held_reads::period(held_reads::phase(false, k).1, held_reads::PERIOD_TOL)
}

/// Returning modes of a carrier on the `L` grid (`k_a = 2 pi m / L`, `m < L`), off the cone.
fn returning(l: usize, beat: bool) -> Vec<[f64; 3]> {
    let mut v = Vec::new();
    for idx in 0..l * l * l {
        let k = held_reads::mode_k(idx, l);
        let p = if beat { beat_period_k(k) } else { frame_period_k(k) };
        if p == 0 {
            continue;
        }
        let (vn, _) = held_reads::phase(beat, k);
        if vn < held_reads::CONE_BAR {
            continue;
        }
        v.push(k);
    }
    v
}

// ------------------------------------------------------------------------------------------------------------------------------
// G0
// ------------------------------------------------------------------------------------------------------------------------------

/// The Bloch matrix (3x3, columns = images of s1, s2, s3) of the instrument's global read, through `Block::read`.
fn global_bloch(h: f64, n_axis: [f64; 3]) -> [[f64; 3]; 3] {
    let blk = Block::new(1, [0.3, 0.5, 0.7], Carrier::Beat { start: 0 }.subs(), 0, n_axis);
    let n = blk.dim();
    let mut out = [[0.0; 3]; 3];
    for a in 0..3 {
        let e = [(a == 0) as u8 as f64, (a == 1) as u8 as f64, (a == 2) as u8 as f64];
        let p = pauli_dot(e);
        let mut rho = vec![C::ZERO; n * n];
        for s in 0..2 {
            for t in 0..2 {
                rho[s * n + t] = p[s][t];
            }
        }
        blk.read(&mut rho, Channel::Global, 0.0, h);
        let r = [[rho[0], rho[1]], [rho[n], rho[n + 1]]];
        for b in 0..3 {
            let eb = [(b == 0) as u8 as f64, (b == 1) as u8 as f64, (b == 2) as u8 as f64];
            let pb = pauli_dot(eb);
            // tr(sigma_b r) / 2
            let mut tr = C::ZERO;
            for s in 0..2 {
                for t in 0..2 {
                    tr += pb[s][t] * r[t][s];
                }
            }
            out[b][a] = tr.re / 2.0;
        }
    }
    out
}

fn stage_g0(threads: usize) {
    println!("== G0: the read with no place reproduces the record (V-beat; HELD-READS-1 and D2)");
    let n = diag();
    let mut phi: f64 = 0.0;
    let bm = global_bloch(H, n);
    for l in [16usize, 32] {
        let modes = returning(l, true);
        let res = par_map(&modes, threads, |k| {
            let mut free = [false; 15];
            let mut e3free = [false; 15];
            let mut resid: f64 = 0.0;
            for p in 0..15 {
                let q = beat_from_n(&held_reads::SUBS, *k, p as f64);
                let v = [q[1], q[2], q[3]];
                let vn = dot3(v, v).sqrt();
                let ax = [v[0] / vn, v[1] / vn, v[2] / vn];
                let u = up_along(ax);
                let r = bloch(u);
                let cr = |nn: [f64; 3]| -> f64 {
                    let c = [r[1] * nn[2] - r[2] * nn[1], r[2] * nn[0] - r[0] * nn[2], r[0] * nn[1] - r[1] * nn[0]];
                    dot3(c, c).sqrt()
                };
                free[p] = cr(n) < held_reads::FREE_BAR;
                e3free[p] = cr([0.0, 0.0, 1.0]) < held_reads::FREE_BAR;
                if free[p] {
                    // D2: the Bloch map R_beat * read; eigenvalues {1, e^-h e^(+-2iw)} <=> M n = n, tr = 1 + 2 e^-h cos 2w, det = e^-2h
                    let rb = held_reads::rot_matrix_quat(q);
                    let m = held_reads::mm(&rb, &bm);
                    let mn = held_reads::mv(&m, n);
                    let w = omega_of(q);
                    let tr = m[0][0] + m[1][1] + m[2][2];
                    let det = held_reads::det3(&m);
                    let e = (-H).exp();
                    resid = resid
                        .max(((mn[0] - n[0]).powi(2) + (mn[1] - n[1]).powi(2) + (mn[2] - n[2]).powi(2)).sqrt())
                        .max((tr - (1.0 + 2.0 * e * (2.0 * w).cos())).abs())
                        .max((det - e * e).abs());
                }
            }
            (free, e3free, resid, beat_period_k(*k))
        });
        let mut counts = [0usize; 15];
        let mut distinct = 0;
        let (mut p3, mut p6) = (0, 0);
        let mut e3distinct = 0;
        for (free, e3, r, per) in &res {
            for p in 0..15 {
                if free[p] {
                    counts[p] += 1;
                }
            }
            if free.iter().any(|x| *x) {
                distinct += 1;
                if *per == 3 {
                    p3 += 1;
                }
                if *per == 6 {
                    p6 += 1;
                }
            }
            if e3.iter().any(|x| *x) {
                e3distinct += 1;
            }
            phi = phi.max(*r);
        }
        let expect_place = [0usize, 12, 20, 20, 12];
        let place_ok = (0..15).all(|p| counts[p] == expect_place[p % 5]);
        println!("L = {}: {} returning modes off the cone", l, modes.len());
        println!("  free per place 0..14: {:?}", counts);
        println!("  distinct free: {} (period 3: {}, period 6: {}); staked 108 = 54 + 54", distinct, p3, p6);
        println!("  counts match HELD-READS-1 at every place: {}", place_ok && distinct == 108 && p3 == 54 && p6 == 54);
        println!("  plant (spin axis e_3): distinct free {} (must not be 108; the record's axis count is 504) -> {}", e3distinct, if e3distinct != 108 { "CONVICTED" } else { "NOT CONVICTED" });
    }
    println!("  D2 residual (M n = n, trace, det) over every free (mode, place): {:.3e}", phi);
    let phi = phi.max(f64::EPSILON);
    println!("FLOOR phi = {:.6e} (the largest residual of G0's reproductions; at least machine epsilon)", phi);
    println!("zero bar 100 phi = {:.3e}; distinct bar > {:.3e}; G0 red if 100 phi > 1e-8: {}", 100.0 * phi, 100.0 * phi, 100.0 * phi > 1e-8);
}

// ------------------------------------------------------------------------------------------------------------------------------
// G1 .. G5
// ------------------------------------------------------------------------------------------------------------------------------

fn g1(threads: usize, zero: f64) -> bool {
    println!("== G1 (i): T1, covariance of channel (a) under all 27 translations, V-C box L = 6");
    let bw = BoxWalk::new(6);
    let mut worst: f64 = 0.0;
    for (si, sigma) in [0.0, 1.5, 2.5, 4.0].iter().enumerate() {
        let mask = bw.mask(*sigma, false, false);
        let v = rand_vec(bw.dim(), 11 + si as u64);
        for n0 in 0..3 {
            for n1 in 0..3 {
                for n2 in 0..3 {
                    let d = [2.0 * PI / 3.0 * n0 as f64, 2.0 * PI / 3.0 * n1 as f64, 2.0 * PI / 3.0 * n2 as f64];
                    for i in 0..2 {
                        let a = bw.translate_k(&bw.kraus(&v, &mask, i, H, diag()), d);
                        let b = bw.kraus(&bw.translate_k(&v, d), &mask, i, H, diag());
                        worst = worst.max(vdiff(&a, &b) / vnorm(&v));
                    }
                }
            }
        }
    }
    let ok1 = worst <= zero;
    println!("  max ||K_i T v - T K_i v|| / ||v|| over 27 T, 2 Kraus, 4 planes: {:.3e} (zero bar {:.3e}) -> {}", worst, zero, if ok1 { "GREEN" } else { "RED" });

    println!("== G1 (ii): T3', first-order loss per application, V-beat L = 16, places 0 and 2, every returning plane wave");
    let modes = returning(16, true);
    let mut ok2 = true;
    let mut plant_worst: f64 = 0.0;
    for place in [0usize, 2] {
        let subs = Carrier::Beat { start: 0 }.subs();
        let plane = Plane { c: 0.0, d: 3.0 };
        let res = par_map(&modes, threads, |k| {
            let blk = Block::new(16, *k, subs.clone(), place, diag());
            let u = blk.band_plus().unwrap();
            let sigma = plane.sigma(&blk.subs, place, 0, 16);
            let f = blk.f();
            let c2 = blk.cos_theta().powi(2);
            let pred = f * (1.0 - f * c2);
            let got = first_order_loss(&blk, u, Channel::A, sigma);
            let dil = first_order_loss(&blk, u, Channel::Diluted, sigma);
            ((got - pred).abs() / pred, (dil - pred).abs() / pred)
        });
        let w = res.iter().map(|r| r.0).fold(0.0, f64::max);
        let pw = res.iter().map(|r| r.1).fold(0.0, f64::max);
        plant_worst = plant_worst.max(pw);
        ok2 &= w <= zero;
        println!("  place {}: {} modes, max relative |loss - f(1 - f cos^2)| / f(1 - f cos^2) = {:.3e} -> {}", place, modes.len(), w, if w <= zero { "GREEN" } else { "RED" });
        println!("    plant (the read with no place diluted by f): max relative deviation {:.3e} -> {}", pw, if pw > zero { "CONVICTED" } else { "NOT CONVICTED" });
    }
    ok1 && ok2 && plant_worst > zero
}

/// The colour relation on quaternions: find the permutation direction and the quaternion `V` (of the four candidates) with
/// `P_{s-1}(rho k) = V P_s(k) V^-1`, and return it.
fn find_colour() -> (bool, Q, f64) {
    let ks = [[0.31, 1.17, 2.05], [0.9, -0.4, 2.7], [1.3, 2.2, -0.6]];
    let mut best = (true, [0.5, 0.5, 0.5, 0.5], f64::INFINITY);
    for fwd in [true, false] {
        for vq in [[0.5, 0.5, 0.5, 0.5], [0.5, -0.5, -0.5, -0.5]] {
            let vinv = [vq[0], -vq[1], -vq[2], -vq[3]];
            let mut r: f64 = 0.0;
            for k in ks {
                let rk = if fwd { [k[2], k[0], k[1]] } else { [k[1], k[2], k[0]] };
                for s in 0..3 {
                    let sm = (s + 2) % 3;
                    let a = beat_from_n(&Carrier::Beat { start: sm }.subs(), rk, 0.0);
                    let b = mul(vq, mul(beat_from_n(&Carrier::Beat { start: s }.subs(), k, 0.0), vinv));
                    let d1 = (0..4).map(|i| (a[i] - b[i]).abs()).fold(0.0, f64::max);
                    let d2 = (0..4).map(|i| (a[i] + b[i]).abs()).fold(0.0, f64::max);
                    r = r.max(d1.min(d2));
                }
            }
            if r < best.2 {
                best = (fwd, vq, r);
            }
        }
    }
    best
}

fn g2(zero: f64) -> bool {
    println!("== G2: colour, and only along the diagonal (V-beat box L = 6, three starts; MOVING_READ1_AMEND1)");
    let (fwd, vq, r) = find_colour();
    println!("  colour on quaternions: rho = {}, V = {:?}, residual {:.3e}", if fwd { "(k2,k0,k1)" } else { "(k1,k2,k0)" }, vq, r);
    let res = g2_box(6, fwd, vq);
    // amendment 1, section 2: a plant is read on the scale of the read's own size
    let scale = H.sqrt();
    let ok = res[0].1 <= zero && res[1].1 <= zero && res[2].1 <= zero;
    let p1 = res[3].1 / scale > 0.1;
    let p2 = res[4].1 / scale > 0.1;
    println!("  plants on the read's scale: along e_1 r' = {:.3}, spin e_1 r' = {:.3} (bar > 0.1)", res[3].1 / scale, res[4].1 / scale);
    // amendment 1, section 1: L = 6 cannot tell +3 cells from -3; the sign of the shift against the sign of d is read on L = 9
    println!("  the shift's sign on L = 9:");
    let r9 = g2_box(9, fwd, vq);
    let sign_ok = r9[0].1 <= zero && r9[2].1 <= zero && r9[0].2 != 0 && r9[0].2 == -r9[2].2 && r9[1].2 == 0;
    println!("  L = 9: shift {} for d = +3, {} for d = 0, {} for d = -3 (it follows the sign of d: {})", r9[0].2, r9[1].2, r9[2].2, sign_ok);
    println!("  G2 {}; plant along e_1 {}; plant spin e_1 {}", if ok && sign_ok { "GREEN" } else { "RED" }, if p1 { "CONVICTED" } else { "NOT CONVICTED" }, if p2 { "CONVICTED" } else { "NOT CONVICTED" });
    ok && sign_ok && p1 && p2
}

fn g2_box(l: usize, fwd: bool, vq: [f64; 4]) -> Vec<(&'static str, f64, i64)> {
    let bw = BoxWalk::new(l);
    let vrand = rand_vec(bw.dim(), 7);
    // positions map n -> rho n with the same direction as the momenta (k.x invariant)
    let colour = |v: &[C], shift: i64| -> Vec<C> {
        if fwd {
            bw.colour(v, vq, shift)
        } else {
            // inverse permutation: apply the forward one twice
            bw.colour(&bw.colour(v, [1.0, 0.0, 0.0, 0.0], 0), vq, shift)
        }
    };
    // one beat of start s from place p: Kraus i at the plane, then the beat's sub-steps; the plane sits on the absolute front
    // at the signed absolute frame `frame`: sigma = c + (d/3)(3 frame + S_p). Amendment 1: the image side of start s is start
    // (s + 2) mod 3 at frame s - 1 (one beat earlier for s = 0), since three colours move the plane by 9 cells.
    let beat_op = |v: &[C], s: usize, frame: f64, p: usize, i: usize, d: f64, spin: [f64; 3], along_e1: bool| -> Vec<C> {
        let subs = Carrier::Beat { start: s }.subs();
        let sabs = 3.0 * frame + front_partial(&subs, p);
        let sigma = (d / 3.0 * sabs).rem_euclid(l as f64);
        let mask = if along_e1 { bw.mask((d / 3.0 * sabs / 3.0).rem_euclid(l as f64), false, true) } else { bw.mask(sigma, false, false) };
        bw.period(&bw.kraus(v, &mask, i, H, spin), &subs, p)
    };
    let mut res = Vec::new();
    for (label, d, spin, e1) in [("d = +3", 3.0, diag(), false), ("d = 0", 0.0, diag(), false), ("d = -3", -3.0, diag(), false), ("plant: plane along e_1", 3.0, diag(), true), ("plant: spin axis e_1", 3.0, [1.0, 0.0, 0.0], false)] {
        let mut best = f64::INFINITY;
        let mut best_shift = 0;
        for shift in [-2i64, 0, 2] {
            let mut worst: f64 = 0.0;
            for s in 0..3 {
                let sm = (s + 2) % 3;
                for p in [0usize, 2] {
                    for i in 0..2 {
                        let a = colour(&beat_op(&vrand, s, s as f64, p, i, d, spin, e1), shift);
                        let b = beat_op(&colour(&vrand, shift), sm, s as f64 - 1.0, p, i, d, spin, e1);
                        // up to a global sign
                        let dd = vdiff(&a, &b).min(vdiff(&a, &b.iter().map(|c| -*c).collect::<Vec<C>>()));
                        worst = worst.max(dd / vnorm(&vrand));
                    }
                }
            }
            if worst < best {
                best = worst;
                best_shift = shift;
            }
        }
        println!("  {}: best over shift in {{-2, 0, +2}} half-cells along (1,1,1): {:.3e} at shift {}", label, best, best_shift);
        res.push((label, best, best_shift));
    }
    res
}

/// G3's class finder: the elements of a finite candidate set that commute with the dynamics up to sign and have order three up
/// to sign; each is returned with its eigenspace dimensions on the three cube roots.
fn finder(dyns: &[Vec<C>], cands: &[(String, Vec<C>)], n: usize, bar: f64) -> Vec<(String, [usize; 3])> {
    let mm = |a: &[C], b: &[C]| -> Vec<C> {
        let mut r = vec![C::ZERO; n * n];
        for i in 0..n {
            for k in 0..n {
                let x = a[i * n + k];
                if x.re == 0.0 && x.im == 0.0 {
                    continue;
                }
                for j in 0..n {
                    r[i * n + j] += x * b[k * n + j];
                }
            }
        }
        r
    };
    let id: Vec<C> = (0..n * n).map(|i| if i / n == i % n { C::ONE } else { C::ZERO }).collect();
    let dist = |a: &[C], b: &[C]| -> f64 { a.iter().zip(b).map(|(x, y)| (*x - *y).abs()).fold(0.0, f64::max) };
    let neg = |a: &[C]| -> Vec<C> { a.iter().map(|c| -*c).collect() };
    let mut out = Vec::new();
    for (name, g) in cands {
        let commutes = dyns.iter().all(|d| {
            let (gd, dg) = (mm(g, d), mm(d, g));
            dist(&gd, &dg) < bar || dist(&gd, &neg(&dg)) < bar
        });
        if !commutes {
            continue;
        }
        let g2 = mm(g, g);
        let g3 = mm(&g2, g);
        let order3 = (dist(&g3, &id) < bar || dist(&g3, &neg(&id)) < bar) && dist(g, &id) > bar && dist(g, &neg(&id)) > bar;
        if !order3 {
            continue;
        }
        // eigenspace dimensions: g^3 = eps; dims d_l = (1/3) sum_r w^{-lr} tr(g^r) / eps-root
        let tr = |m: &[C]| -> C { (0..n).fold(C::ZERO, |a, i| a + m[i * n + i]) };
        let eps = if dist(&g3, &id) < bar { 1.0 } else { -1.0 };
        let base = if eps > 0.0 { 0.0 } else { PI / 3.0 };
        let trs = [C::new(n as f64, 0.0), tr(g), tr(&g2)];
        let mut dims = [0usize; 3];
        for l in 0..3 {
            let lam = base + 2.0 * PI * l as f64 / 3.0;
            let mut acc = C::ZERO;
            for r in 0..3 {
                acc += trs[r] * C::cis(-lam * r as f64);
            }
            dims[l] = (acc.re / 3.0).round() as usize;
        }
        out.push((name.clone(), dims));
    }
    out
}

fn kron(a: &[C], na: usize, b: &[C], nb: usize) -> Vec<C> {
    let n = na * nb;
    let mut r = vec![C::ZERO; n * n];
    for i in 0..na {
        for j in 0..na {
            for k in 0..nb {
                for l in 0..nb {
                    r[(i * nb + k) * n + j * nb + l] = a[i * na + j] * b[k * nb + l];
                }
            }
        }
    }
    r
}

fn perm3(p: [usize; 3]) -> Vec<C> {
    let mut m = vec![C::ZERO; 9];
    for i in 0..3 {
        m[p[i] * 3 + i] = C::ONE;
    }
    m
}

fn g3(zero: f64) -> bool {
    println!("== G3: the planted three-state register is seen (class finder over a declared candidate set)");
    let pq = su2(held_reads::beat(true, [0.37, 1.21, 2.03]));
    let p: Vec<C> = vec![pq[0][0], pq[0][1], pq[1][0], pq[1][1]];
    let id2 = vec![C::ONE, C::ZERO, C::ZERO, C::ONE];
    let perms: Vec<(&str, [usize; 3])> = vec![("1", [0, 1, 2]), ("X", [1, 2, 0]), ("X^2", [2, 0, 1]), ("T(01)", [1, 0, 2]), ("T(12)", [0, 2, 1]), ("T(02)", [2, 1, 0])];
    let cands: Vec<(String, Vec<C>)> = perms.iter().map(|(nm, pp)| (format!("1 (x) {}", nm), kron(&id2, 2, &perm3(*pp), 3))).collect();
    let dx = kron(&p, 2, &perm3([1, 2, 0]), 3);
    let fx = finder(&[dx], &cands, 6, 1e-12);
    println!("  on P (x) X: {:?}", fx);
    let okx = fx.iter().any(|(nm, d)| nm == "1 (x) X" && d[0] == d[1] && d[1] == d[2]);
    let dt = kron(&p, 2, &perm3([1, 0, 2]), 3);
    let ft = finder(&[dt], &cands, 6, 1e-12);
    println!("  on P (x) T2: {:?} (must hold no element of order three)", ft);
    let okt = ft.is_empty();
    // V-C with no read: U(3k) on the momentum grid of L = 6 is diagonal in k; a translation by (2 pi/3) n commutes iff U(3(k + delta)) =
    // +-U(3k) at every k. The candidate set is the 27 translations.
    let l: usize = 6;
    let subs = Carrier::Vc { start: 0 }.subs();
    let grid: Vec<[f64; 3]> = (0..(2 * l).pow(3)).map(|i| [(i / (4 * l * l)) as f64, ((i / (2 * l)) % (2 * l)) as f64, (i % (2 * l)) as f64].map(|m| 2.0 * PI * m / l as f64)).collect();
    let mut found = Vec::new();
    for n0 in 0..3 {
        for n1 in 0..3 {
            for n2 in 0..3 {
                if n0 + n1 + n2 == 0 {
                    continue;
                }
                let d = [n0, n1, n2].map(|x| 2.0 * PI / 3.0 * x as f64);
                let mut worst: f64 = 0.0;
                for k in &grid {
                    let a = beat_from_n(&subs, *k, 0.0);
                    let b = beat_from_n(&subs, [k[0] + d[0], k[1] + d[1], k[2] + d[2]], 0.0);
                    let dd = (0..4).map(|i| (a[i] - b[i]).abs()).fold(0.0, f64::max).min((0..4).map(|i| (a[i] + b[i]).abs()).fold(0.0, f64::max));
                    worst = worst.max(dd);
                }
                if worst < 1e-12 {
                    found.push([n0, n1, n2]);
                }
            }
        }
    }
    let has_fd = found.contains(&[1, 1, 1]);
    println!("  on V-C (no read), L = 6: {} of the 26 nontrivial translations by (2 pi/3) n commute; F_d = (1,1,1) among them: {}", found.len(), has_fd);
    println!("    (each translation has order three and permutes the momentum grid freely, so its classes are of equal dimension)");
    let _ = zero;
    let ok = okx && okt && has_fd;
    println!("  G3 {}", if ok { "GREEN" } else { "RED" });
    ok
}

fn g4() -> bool {
    println!("== G4: T2 on V-C (every application in one class) and its plants");
    let subs = Carrier::Vc { start: 0 }.subs();
    let plane = Plane { c: 0.0, d: 3.0 };
    let l = 6;
    let mut ok = true;
    let mut cls_by_place = Vec::new();
    for j in 0..15 {
        let cl: Vec<i64> = (0..9).map(|b| ((2.0 * plane.sigma(&subs, j, b, l)).round() as i64).rem_euclid(3)).collect();
        ok &= cl.iter().all(|c| *c == cl[0]);
        cls_by_place.push(cl[0]);
    }
    println!("  class of the plane at places 0..14 (constant over 9 beats each: {}): {:?}", ok, cls_by_place);
    // plant 1: a diagonal plane that advances x1+x2+x3 by 1 per beat
    let cl: Vec<i64> = (0..3).map(|b| ((2.0 * (front_partial(&subs, 0) + b as f64)).round() as i64).rem_euclid(3)).collect();
    let p1 = { let mut s = cl.clone(); s.sort(); s.dedup(); s.len() == 3 };
    println!("  plant (advance 1 per beat): classes over three beats {:?} -> {}", cl, if p1 { "CONVICTED" } else { "NOT CONVICTED" });
    // plant 2: GC2's plant, one sub-step left at its original size, must break F_d
    let mut bad = subs.clone();
    bad[0].1 /= 3.0;
    let mut worst: f64 = 0.0;
    for i in 0..(2 * l).pow(3) {
        let k = [(i / (4 * l * l)) as f64, ((i / (2 * l)) % (2 * l)) as f64, (i % (2 * l)) as f64].map(|m| 2.0 * PI * m / l as f64);
        let a = beat_from_n(&bad, k, 0.0);
        let b = beat_from_n(&bad, [k[0] + 2.0 * PI / 3.0, k[1] + 2.0 * PI / 3.0, k[2] + 2.0 * PI / 3.0], 0.0);
        let dd = (0..4).map(|i| (a[i] - b[i]).abs()).fold(0.0, f64::max).min((0..4).map(|i| (a[i] + b[i]).abs()).fold(0.0, f64::max));
        worst = worst.max(dd);
    }
    let p2 = worst > 0.1;
    println!("  plant (GC2: one sub-step at its original size): max ||U(k + delta) -+ U(k)|| = {:.3} -> {}", worst, if p2 { "CONVICTED" } else { "NOT CONVICTED" });
    println!("  G4 {}", if ok { "GREEN" } else { "RED" });
    ok && p1 && p2
}

/// Embed a block vector in the full box.
fn embed(bw: &BoxWalk, blk: &Block, v: &[C]) -> Vec<C> {
    let mut out = vec![C::ZERO; bw.dim()];
    for (qi, q) in blk.qs.iter().enumerate() {
        let kk = [blk.k[0] + q, blk.k[1] + q, blk.k[2] + q];
        let pw = bw.plane_wave(kk, [v[2 * qi], v[2 * qi + 1]]);
        for i in 0..out.len() {
            out[i] += pw[i];
        }
    }
    out
}

fn g5(zero: f64) -> bool {
    println!("== G5: the transverse-momentum blocks reproduce the full box (V-C, L = 6), Kraus branch by branch on the block's basis");
    let l = 6;
    let bw = BoxWalk::new(l);
    let k = [2.0 * PI / 6.0, 2.0 * 2.0 * PI / 6.0, 0.0];
    let mut worst_gate: f64 = 0.0;
    let mut worst_plant: f64 = f64::INFINITY;
    for (d, place) in [(3.0, 0usize), (3.0, 2), (0.0, 0), (0.0, 2), (-3.0, 0), (-3.0, 2)] {
        let subs = Carrier::Vc { start: 0 }.subs();
        let blk = Block::new(l, k, subs.clone(), place, diag());
        let plane = Plane { c: 0.0, d };
        let mut wg: f64 = 0.0;
        let mut wp: f64 = 0.0;
        for b in 0..3 {
            let sigma = plane.sigma(&subs, place, b, l);
            let mask = bw.mask(sigma, false, false);
            let tilt = bw.mask(sigma, true, false);
            for e in 0..blk.dim() {
                let mut ev = vec![C::ZERO; blk.dim()];
                ev[e] = C::ONE;
                let full_in = embed(&bw, &blk, &ev);
                for i in 0..2 {
                    let bout = embed(&bw, &blk, &blk.kraus_period_vec(&ev, i, sigma, H));
                    let fout = bw.period(&bw.kraus(&full_in, &mask, i, H, diag()), &subs, place);
                    let tout = bw.period(&bw.kraus(&full_in, &tilt, i, H, diag()), &subs, place);
                    let nb = vnorm(&bout);
                    wg = wg.max(vdiff(&bout, &fout) / nb);
                    wp = wp.max(vdiff(&bout, &tout) / nb);
                }
            }
        }
        println!("  d = {:+}, place {}: max ||block - box|| / ||block|| = {:.3e}; tilted plant {:.3e}", d, place, wg, wp);
        worst_gate = worst_gate.max(wg);
        worst_plant = worst_plant.min(wp);
    }
    let ok = worst_gate <= zero;
    let pl = worst_plant > 0.1;
    println!("  G5 {} (worst {:.3e}, zero bar {:.3e}); plant {} (smallest {:.3e})", if ok { "GREEN" } else { "RED" }, worst_gate, zero, if pl { "CONVICTED" } else { "NOT CONVICTED" }, worst_plant);
    ok && pl
}

fn stage_gates(threads: usize) {
    let phi = phi_floor();
    let zero = 100.0 * phi;
    println!("floor phi = {:.6e}, zero bar = {:.3e}", phi, zero);
    let r1 = g1(threads, zero);
    let r2 = g2(zero);
    let r3 = g3(zero);
    let r4 = g4();
    let r5 = g5(zero);
    println!("== GATES (with plants): G1 {} G2 {} G3 {} G4 {} G5 {}", r1, r2, r3, r4, r5);
}

// ------------------------------------------------------------------------------------------------------------------------------
// reads
// ------------------------------------------------------------------------------------------------------------------------------

fn class_name(per: usize, v: [f64; 3]) -> &'static str {
    let sp = dot3(v, v).sqrt();
    match per {
        3 | 6 => "3/6",
        4 if sp < 1e-9 => "rest",
        4 => "4-moving",
        8 | 16 | 32 => "8/16/32",
        1 | 2 => "1/2",
        _ => "other",
    }
}

fn stage_read_b(threads: usize) {
    let phi = phi_floor();
    let (zero, distinct) = (100.0 * phi, 100.0 * phi);
    println!("== TEST (b), V-beat L = 16, places 0 and 2, d = +3, h = 2/512 and h/2, 512 beats, fit 64..512");
    let l = 16;
    let modes = returning(l, true);
    println!("returning modes off the cone: {}", modes.len());
    println!("# table: place m0 m1 m2 period g cos2 first/f pred(1-f cos2) second gamma(h) gamma(h/2)");
    for place in [0usize, 2] {
        let subs = Carrier::Beat { start: 0 }.subs();
        let plane = Plane { c: 0.0, d: 3.0 };
        let res = par_map(&modes, threads, |k| {
            let blk = Block::new(l, *k, subs.clone(), place, diag());
            let u = blk.band_plus().unwrap();
            let psi = block_vec(&blk, u, 0);
            let r = rates(&blk, &psi, Channel::A, plane, H);
            let v = held_reads::group_velocity_beat(*k);
            let g = 1.0 - (v[0] + v[1] + v[2]) / 3.0;
            (r, blk.cos_theta().powi(2), g, beat_period_k(*k))
        });
        let f = 1.0 / (2.0 * l as f64);
        let mut r1: Vec<f64> = Vec::new();
        let mut dev: f64 = 0.0;
        let mut spared = 0;
        for (k, (r, c2, g, per)) in modes.iter().zip(&res) {
            let m = k.map(|x| (x * l as f64 / (2.0 * PI)).round() as i64);
            let x = r.first / f;
            r1.push(x);
            dev = dev.max((x - (1.0 - f * c2)).abs());
            if r.first.abs() <= zero {
                spared += 1;
            }
            println!("{} {} {} {} {} {:.12} {:.12} {:.12} {:.12} {:.6e} {:.6e} {:.6e}", place, m[0], m[1], m[2], per, g, c2, x, 1.0 - f * c2, r.second, r.g_h, r.g_h2);
        }
        let (mn, mx) = (r1.iter().cloned().fold(f64::INFINITY, f64::min), r1.iter().cloned().fold(0.0, f64::max));
        // function of g alone? group by g to 1e-9; spread inside each group
        let mut groups: std::collections::BTreeMap<i64, Vec<(f64, f64)>> = Default::default();
        for (r, _c2, g, _p) in &res {
            groups.entry((g * 1e9).round() as i64).or_default().push((r.first, r.second));
        }
        let spread = |sel: &dyn Fn(&(f64, f64)) -> f64| -> f64 {
            groups.values().map(|v| { let a: Vec<f64> = v.iter().map(sel).collect(); let lo = a.iter().cloned().fold(f64::INFINITY, f64::min); let hi = a.iter().cloned().fold(f64::NEG_INFINITY, f64::max); (hi - lo) / hi.abs().max(1e-300) }).fold(0.0, f64::max)
        };
        let s1 = spread(&|x| x.0);
        let s2 = spread(&|x| x.1);
        let dep1 = (mx - mn) / mx;
        let sec: Vec<f64> = res.iter().map(|x| x.0.second).collect();
        let dep2 = (sec.iter().cloned().fold(f64::NEG_INFINITY, f64::max) - sec.iter().cloned().fold(f64::INFINITY, f64::min)) / sec.iter().map(|x| x.abs()).fold(0.0, f64::max);
        println!("SUMMARY place {}: first/f in [{:.9}, {:.9}] (envelope [1 - f, 1] = [{:.9}, 1]); max |first/f - (1 - f cos^2)| = {:.3e}", place, mn, mx, 1.0 - f, dev);
        println!("SUMMARY place {}: spared (|Gamma_1| <= zero bar): {}", place, spared);
        println!("SUMMARY place {}: pattern dependence, first order (max-min)/max = {:.3e}, second order {:.3e} (distinct bar {:.3e})", place, dep1, dep2, distinct);
        println!("SUMMARY place {}: {} distinct g values; largest relative spread inside one g value: first order {:.3e}, second order {:.3e}", place, groups.len(), s1, s2);
        println!("SUMMARY place {}: Gamma_1 L = {:.6e} .. {:.6e}", place, mn * f * l as f64, mx * f * l as f64);
    }
    // the frozen triple and the fourth state on V-frame, L = 32, place 0, d = +3
    println!("== TEST (b) items 4-5: the frozen triple and the fourth state, V-frame L = 32, place 0, d = +3");
    let l = 32;
    let f = 1.0 / (2.0 * l as f64);
    let fmodes: Vec<([f64; 3], &'static str)> = returning(l, false)
        .into_iter()
        .filter_map(|k| {
            let v = held_reads::group_velocity(false, k, 1e-6, 1.0);
            let per = frame_period_k(k);
            let cls = class_name(per, v);
            let sv = v[0] + v[1] + v[2];
            let tag = match cls {
                "8/16/32" if sv < -0.5 => Some("axis against"),
                "rest" => Some("rest"),
                "3/6" if sv > 1.0 => Some("3/6 with"),
                "3/6" if sv < -1.0 => Some("3/6 against (fourth)"),
                _ => None,
            };
            tag.map(|t| (k, t))
        })
        .collect();
    let subs = Carrier::Frame.subs();
    let plane = Plane { c: 0.0, d: 3.0 };
    let res = par_map(&fmodes, threads, |(k, _)| {
        let blk = Block::new(l, *k, subs.clone(), 0, diag());
        let u = blk.band_plus().unwrap();
        let psi = block_vec(&blk, u, 0);
        rates(&blk, &psi, Channel::A, plane, H)
    });
    let mut by: std::collections::BTreeMap<&str, Vec<(f64, f64)>> = Default::default();
    for ((_, t), r) in fmodes.iter().zip(&res) {
        by.entry(t).or_default().push((r.first, r.second));
    }
    for (t, v) in &by {
        let (a1, b1) = (v.iter().map(|x| x.0).fold(f64::INFINITY, f64::min), v.iter().map(|x| x.0).fold(f64::NEG_INFINITY, f64::max));
        let (a2, b2) = (v.iter().map(|x| x.1).fold(f64::INFINITY, f64::min), v.iter().map(|x| x.1).fold(f64::NEG_INFINITY, f64::max));
        println!("  {:>22}: {:>4} modes; first/f in [{:.9}, {:.9}]; second in [{:.6e}, {:.6e}]", t, v.len(), a1 / f, b1 / f, a2, b2);
    }
    // triple ratios over all choices of representative: Gamma^2 ratios at first and second order
    let get = |t: &str| by.get(t).cloned().unwrap_or_default();
    let (ax, re, w36) = (get("axis against"), get("rest"), get("3/6 with"));
    for (ord, sel) in [("first", 0usize), ("second", 1)] {
        let val = |x: &(f64, f64)| if sel == 0 { x.0 } else { x.1 };
        let (mut lo2, mut hi2, mut lo3, mut hi3) = (f64::INFINITY, f64::NEG_INFINITY, f64::INFINITY, f64::NEG_INFINITY);
        let mut hit = 0usize;
        for a in &ax {
            for r in &re {
                let q2 = (val(r) / val(a)).powi(2);
                lo2 = lo2.min(q2);
                hi2 = hi2.max(q2);
                for w in &w36 {
                    let q3 = (val(w) / val(a)).powi(2);
                    if (q2 / 4.0 - 1.0).abs() < 0.005 && (q3 / 22.3923 - 1.0).abs() < 0.005 {
                        hit += 1;
                    }
                }
            }
            for w in &w36 {
                let q3 = (val(w) / val(a)).powi(2);
                lo3 = lo3.min(q3);
                hi3 = hi3.max(q3);
            }
        }
        println!("  frozen triple, {} order, Gamma^2 ratios: rest/axis in [{:.6}, {:.6}], (3/6 with)/axis in [{:.6}, {:.6}]; representative triples within 0.5% of 1:4:22.3923: {}", ord, lo2, hi2, lo3, hi3, hit);
    }
    let fourth = get("3/6 against (fourth)");
    let fmin = fourth.iter().map(|x| x.0.abs()).fold(f64::INFINITY, f64::min);
    println!("  fourth state: smallest |Gamma_1| = {:.6e} (zero bar {:.3e}): {}", fmin, zero, if fmin <= zero { "below" } else { "above" });
}

fn stage_read_a(threads: usize, l: usize) {
    let phi = phi_floor();
    let (zero, distinct) = (100.0 * phi, 100.0 * phi);
    println!("== TEST (a), AS1 on V-C L = {}, place 0, d = +3 (box per MOVING_READ1_AMEND2)", l);
    let subs = Carrier::Vc { start: 0 }.subs();
    let plane = Plane { c: 0.0, d: 3.0 };
    let place = 0;
    let modes: Vec<[f64; 3]> = (0..l * l * l)
        .map(|i| held_reads::mode_k(i, l))
        .filter(|k| {
            let q = beat_from_n(&subs, *k, 0.0);
            dot3([q[1], q[2], q[3]], [q[1], q[2], q[3]]).sqrt() > held_reads::CONE_BAR
        })
        .collect();
    let m3 = 2 * l / 3; // q index of 4 pi / 3
    let m1 = l / 3; // q index of 2 pi / 3
    let sigma0 = plane.sigma(&subs, place, 0, l);
    let read_class = ((2.0 * sigma0).round() as i64).rem_euclid(3);
    let res = par_map(&modes, threads, |k| {
        let blk = Block::new(l, *k, subs.clone(), place, diag());
        let u = blk.band_plus().unwrap();
        let w = C::cis(2.0 * PI / 3.0);
        let mut out = [0.0f64; 3];
        for lc in 0..3 {
            let mut psi = vec![C::ZERO; blk.dim()];
            for r in 0..3 {
                let ph = C::cis(-2.0 * PI / 3.0 * (lc * r) as f64);
                let _ = w;
                let qi = (r * m3) % blk.qs.len();
                psi[2 * qi] += ph * u[0];
                psi[2 * qi + 1] += ph * u[1];
            }
            let nn = vnorm(&psi);
            for x in psi.iter_mut() {
                *x = x.scale(1.0 / nn);
            }
            out[lc] = rates(&blk, &psi, Channel::A, plane, H).first;
        }
        // AS1 (i): covariance under F_d (q -> q + 2 pi/3) on a random block density
        let n = blk.dim();
        let rv = rand_vec(n * n, 5);
        let shift = |rho: &[C]| -> Vec<C> {
            let nq = blk.qs.len();
            let mut o = vec![C::ZERO; n * n];
            for i in 0..nq {
                for j in 0..nq {
                    for s in 0..2 {
                        for t in 0..2 {
                            o[(2 * ((i + m1) % nq) + s) * n + 2 * ((j + m1) % nq) + t] = rho[(2 * i + s) * n + 2 * j + t];
                        }
                    }
                }
            }
            o
        };
        let mut a = shift(&rv);
        blk.read(&mut a, Channel::A, sigma0, H);
        let mut b = rv.clone();
        blk.read(&mut b, Channel::A, sigma0, H);
        let b = shift(&b);
        let cov = vdiff(&a, &b) / vnorm(&rv);
        // AS1 (ii): |<copy r| P_on |copy r'>| = |phi_r phi_r'^*|
        let ph = blk.phi(sigma0);
        let off = (ph[0] * ph[m1].conj()).abs().min((ph[m1] * ph[2 * m1].conj()).abs());
        (out, cov, off)
    });
    let mut n_one = 0;
    let mut covw: f64 = 0.0;
    let mut offmin = f64::INFINITY;
    let (mut gmin, mut gmax) = (f64::INFINITY, 0.0f64);
    let mut zmax: f64 = 0.0;
    for (r, cov, off) in &res {
        covw = covw.max(*cov);
        offmin = offmin.min(*off);
        let others: Vec<f64> = (0..3).filter(|c| *c as i64 != read_class).map(|c| r[c]).collect();
        let main = r[read_class as usize];
        let ok = main > distinct && others.iter().all(|x| x.abs() <= zero) && (others[0] - others[1]).abs() <= zero;
        if ok {
            n_one += 1;
        }
        gmin = gmin.min(main);
        gmax = gmax.max(main);
        zmax = zmax.max(others[0].abs()).max(others[1].abs());
    }
    println!("modes off the cone: {}; the plane's class 2 sigma mod 3 = {}", modes.len(), read_class);
    println!("AS1 (i): max ||R(F rho F^dag) - F R(rho) F^dag|| / ||rho|| = {:.3e} (zero bar {:.3e}) -> {}", covw, zero, covw <= zero);
    println!("AS1 (ii): smallest copy-basis off-diagonal |<copy|P_on|copy'>| = {:.6e} (f = {:.6e}; distinct bar {:.3e}) -> {}", offmin, 1.0 / (2.0 * l as f64), distinct, offmin > distinct);
    println!("AS1 (iii): modes with class rates (Gamma, 0, 0): {} of {}; read class Gamma_1 in [{:.6e}, {:.6e}]; largest |Gamma_1| of the other two classes {:.3e}", n_one, modes.len(), gmin, gmax, zmax);
}

fn stage_barx(threads: usize) {
    let phi = phi_floor();
    let zero = 100.0 * phi;
    let jmax = 8;
    println!("== R-c3 and bar X (sphere: 2000 Fibonacci points; orientations: 20000 Fibonacci points; j <= {})", jmax);
    let pts = fibonacci_sphere(2000);
    let axes = fibonacci_sphere(20000);
    let fixed = barx_fixed(jmax);
    for e in &fixed {
        println!("  {}: Dm2_32 = {} +- {}; a_2 = {:+.4}, a_4 = {:+.4}", e.name, e.y, e.s, e.a[2], e.a[4]);
    }
    let (seg, rnd) = icecube_weightings(32, 400, jmax, 20261206);
    let uni = &seg[0];
    let vert = &seg[100];
    println!("  IceCube: uniform reference a_2 = {:+.4}, a_4 = {:+.4}; vertical a_2 = {:+.4}; random+single-bin shapes {} (a_2 from {:+.4} to {:+.4})", uni.a[2], uni.a[4], vert.a[2], rnd.len(), rnd.iter().map(|e| e.a[2]).fold(f64::INFINITY, f64::min), rnd.iter().map(|e| e.a[2]).fold(f64::NEG_INFINITY, f64::max));
    let mut iso = fixed.clone();
    iso.push(uni.clone());
    println!("  isotropic chi^2 (uniform reference) = {:.4} for 4 degrees of freedom", chi2(&iso, &vec![0.0; jmax + 1]));
    let evaluate = |label: &str, g: &[f64]| -> (f64, f64, f64, f64, f64) {
        let prof = harmonic_profile(g, &pts, &axes, jmax, threads);
        let (mut kill_min, mut ex_min, mut seg_kill, mut seg_ex) = (f64::INFINITY, f64::INFINITY, f64::INFINITY, f64::INFINITY);
        for ic in &seg {
            let (d, x) = barx_eval(&fixed, ic, &prof);
            seg_kill = seg_kill.min(d);
            seg_ex = seg_ex.min(x);
        }
        kill_min = kill_min.min(seg_kill);
        ex_min = ex_min.min(seg_ex);
        for ic in &rnd {
            let (d, x) = barx_eval(&fixed, ic, &prof);
            kill_min = kill_min.min(d);
            ex_min = ex_min.min(x);
        }
        let (dv, xv) = barx_eval(&fixed, vert, &prof);
        let r2max = prof.iter().map(|r| r[2].abs()).fold(0.0, f64::max);
        let rjmax = prof.iter().map(|r| (1..r.len()).map(|j| r[j].abs()).fold(0.0, f64::max)).fold(0.0, f64::max);
        println!("  {}: max |r_2| = {:.4e}, max |r_j>=1| = {:.4e}; least-excluding weighting: min Delta chi^2 = {:.3} (segment {:.3}), excluded fraction = {:.4} (segment {:.4}); vertical corner: min Delta chi^2 = {:.3}, excluded = {:.4}", label, r2max, rjmax, kill_min, seg_kill, ex_min, seg_ex, dv, xv);
        (kill_min, ex_min, dv, xv, rjmax)
    };
    // plants
    let s1: Vec<f64> = pts.iter().map(|p| 1.0 + 0.5 * legendre(2, p[2]) + 0.5 * legendre(4, p[2])).collect();
    let s1p: Vec<f64> = pts.iter().map(|p| 1.0 + 1.25 * legendre(2, p[2]) + 1.25 * legendre(4, p[2])).collect();
    let (_, _, s1v, _, _) = evaluate("plant S1 (0.5 P2 + 0.5 P4)", &s1);
    let (s1pk, _, _, _, _) = evaluate("plant S1' (1.25 P2 + 1.25 P4)", &s1p);
    println!("  plant S1 at the vertical corner: {} (min Delta chi^2 {:.2}); plant S1' at the least-excluding weighting: {} (min {:.2})", if s1v >= 9.0 { "FIRES" } else { "DOES NOT FIRE" }, s1v, if s1pk >= 9.0 { "FIRES" } else { "DOES NOT FIRE" }, s1pk);
    // R-c3: the first-order law T3' at speed 1 along p (k = eps p near the node), m^2 ~ Gamma^4
    for place in [0usize, 2] {
        for l in [16usize, 32] {
            let f = 1.0 / (2.0 * l as f64);
            let g: Vec<f64> = pts
                .iter()
                .map(|p| {
                    let eps = 1e-5;
                    let q = beat_from_n(&held_reads::SUBS, [eps * p[0], eps * p[1], eps * p[2]], place as f64);
                    let v = [q[1], q[2], q[3]];
                    let c = dot3(v, diag()) / dot3(v, v).sqrt();
                    (1.0 - f * c * c).powi(4)
                })
                .collect();
            let (k, x, _, xv, rj) = evaluate(&format!("R-c3 place {} L = {}", place, l), &g);
            println!("    -> j>=1 above zero bar: {}; kill (min >= 9): {}; excluded >= 1% at least-excluding: {} ({:.4}); vertical {:.4}", rj > zero, k >= 9.0, x >= 0.01, x, xv);
        }
    }
    // the spin axis near the node, for the record
    let p = [0.48, -0.6, 0.64];
    let q = beat_from_n(&held_reads::SUBS, [1e-5 * p[0], 1e-5 * p[1], 1e-5 * p[2]], 0.0);
    let v = [q[1], q[2], q[3]];
    println!("  near-node spin axis at p = {:?}: {:?}", p, v.map(|x| x / dot3(v, v).sqrt()));
}

fn main() {
    let args: Vec<String> = std::env::args().collect();
    let stage = args.get(1).map(|s| s.as_str()).unwrap_or("g0");
    let threads: usize = args.get(2).and_then(|s| s.parse().ok()).unwrap_or(4);
    match stage {
        "g0" => stage_g0(threads),
        "gates" => stage_gates(threads),
        "read-b" => stage_read_b(threads),
        "read-a" => stage_read_a(threads, args.get(3).and_then(|s| s.parse().ok()).unwrap_or(12)),
        "barx" => stage_barx(threads),
        _ => eprintln!("stages: g0 gates read-b read-a barx"),
    }
}
