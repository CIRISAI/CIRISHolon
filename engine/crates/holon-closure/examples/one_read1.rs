//! ONE-READ-1: the referee's gates (`conformance/omega/ONE_READ1_STAKE.md`, frozen 2026-12-07; section 5's table assigns
//! G0, G8, G9, G6 (a) and (b) and the plants' landing checks to the referee). The holon-baryo half (the two-sector copies and
//! plants P1, P7, P8, P10) is `holon-baryo/examples/one_read1_baryo.rs`.
//!
//!     one_read1 g0      G0 (i), (ii) for this crate's copies, (iii) channel (a) of MOVING-READ-1
//!     one_read1 g6      G6 (a) the corner orbit shares in exact Q(sqrt2); G6 (b) the Forced table, the census search, squared charge, R_A
//!     one_read1 g8      G8 covariance: floor 1's read-outs at (chi, phi = 1 rad) against (chi, 0); only the relative differences print
//!     one_read1 g9      G9 the node law: the walk's slowest |f|^2 rate against the exact 3x3 eigenvalue; N4's ratios
//!     one_read1 plants  the landing values of P2, P3, P5, P6, P9 (P4 is lane R's)
//!     one_read1 g0l12   G0 (iii) at L = 12 under amendment 4's derived bar, and plant A4-P1
//!     one_read1 upkeep <chi_deg> <h> [delta a] [--staked]                section 8's upkeep and G7's origin at one point (RUN_PLAN.md)
//!     one_read1 share <chi_deg|diag> <s> [--selfcheck] [--staked]         R2, G6 (e) and G7's chi = 0 row at one point
//!     one_read1 lane4 <diag|e3|110|122> <h> <eta> <eps> <d> [n] [--staked]  floor 4's class sweep and campaign 131 at one point
//!
//! Every read below goes through `holon_closure::one_read`. Plain text records, one fact per line, a final GATE line per family.
use holon_closure::held_charge::*;
use holon_closure::held_reads::*;
use holon_closure::moving_read;
use holon_closure::one_read::{self, CMat};
use std::f64::consts::PI;

const TH: usize = 4;
const GRID_CHI_DEG: [f64; 6] = [15.0, 30.0, 45.0, 60.0, 75.0, 90.0];

// ---- a fixed pseudo-random stream (no dependency) ----
struct Rng(u64);
impl Rng {
    fn next(&mut self) -> f64 {
        self.0 = self.0.wrapping_mul(6364136223846793005).wrapping_add(1442695040888963407);
        ((self.0 >> 11) as f64) / ((1u64 << 53) as f64)
    }
    fn unit(&mut self) -> [f64; 3] {
        loop {
            let v = [2.0 * self.next() - 1.0, 2.0 * self.next() - 1.0, 2.0 * self.next() - 1.0];
            let r = dot3(v, v).sqrt();
            if r > 0.1 && r < 1.0 {
                return v.map(|x| x / r);
            }
        }
    }
}

fn axis(chi: f64, phi: f64) -> [f64; 3] {
    [chi.sin() * phi.cos(), chi.sin() * phi.sin(), chi.cos()]
}

fn gate(name: &str, ok: bool) -> bool {
    println!("GATE {}: {}", name, if ok { "PASS" } else { "RED" });
    ok
}

// =====================================================================================================================
// G0
// =====================================================================================================================
fn g0() -> bool {
    let mut rng = Rng(0x0e_0e_ad_01);
    println!("=== G0 (i): bloch(n, e) against read_matrix(n, e), 10^4 random (n, e), e in (0, 1)");
    let (mut w, mut wd) = (0.0f64, 0.0f64);
    for _ in 0..10_000 {
        let (n, e) = (rng.unit(), rng.next());
        let (b, r) = (one_read::bloch(n, e), read_matrix(n, e));
        let dm = one_read::bloch_minus_identity(n, 1.0 - e);
        for i in 0..3 {
            for j in 0..3 {
                w = w.max((b[i][j] - r[i][j]).abs());
                wd = wd.max((dm[i][j] + if i == j { 1.0 } else { 0.0 } - r[i][j]).abs());
            }
        }
    }
    println!("  worst |bloch - read_matrix| {:.3e}; worst |(bloch_minus_identity + I) - read_matrix| {:.3e} (bar 1e-15)", w, wd);
    let ok_i = w <= 1e-15 && wd <= 1e-15;

    println!("=== G0 (ii): this crate's inline copies against the shared path, 10^3 random states each");
    // read_vec (Held::beat, p_places, held_charge's p_one_mode, p_seq_one, p_comb_one)
    let (mut wv, mut wfl, mut bits_fl) = (0.0f64, 0.0f64, 0usize);
    for _ in 0..1000 {
        let (n, e) = (rng.unit(), rng.next());
        let f0 = [2.0 * rng.next() - 1.0, 2.0 * rng.next() - 1.0, 2.0 * rng.next() - 1.0];
        let mut f = f0;
        one_read::inline_read_vec(&mut f, &n, e);
        let g = one_read::read_bloch(&one_read::bloch(n, e), f0);
        let mut a = f0;
        one_read::apply_flavour(&mut a, &n, e);
        for q in 0..3 {
            wv = wv.max((f[q] - g[q]).abs());
            wfl = wfl.max((a[q] - g[q]).abs());
            if a[q].to_bits() != f[q].to_bits() {
                bits_fl += 1;
            }
        }
    }
    println!("  read_vec: worst {:.3e} against bloch (bar 1e-15); apply_flavour against bloch {:.3e}; apply_flavour against read_vec: {} of 3000 components differ in any bit", wv, wfl, bits_fl);
    let wv = wv.max(wfl);
    let wv = if bits_fl == 0 { wv } else { f64::INFINITY };
    // persists and predict_persists, one beat: overlap (1 + r . r_free)/2, r = M (read n), r_free = M n
    let (mut wp, mut wpp) = (0.0f64, 0.0f64);
    for _ in 0..1000 {
        let n = rng.unit();
        let h = 0.5 * rng.next() + 1e-3;
        let k = [2.0 * PI * rng.next(), 2.0 * PI * rng.next(), 2.0 * PI * rng.next()];
        let place = (15.0 * rng.next()).floor();
        // each copy is compared with the shared read inside its OWN rotation: persists builds the beat by the quaternion formula,
        // predict_persists by Rodrigues (first run of this harness used the quaternion matrix for both: g0_first_harness_fault.txt)
        let rd = one_read::read_bloch(&one_read::bloch(n, (-h).exp()), n);
        let shared_with = |m: &M3| { let (r, rf) = (mv(m, rd), mv(m, n)); 0.5 * (1.0 + dot3(r, rf)) };
        let q = beat_from(k, place);
        wp = wp.max((persists(k, place, n, h, 1) - shared_with(&rot_matrix_quat(q))).abs());
        wpp = wpp.max((predict_persists(k, place, n, h, 1) - shared_with(&rot_matrix_axis_angle(q))).abs());
    }
    println!("  persists: worst {:.3e}; predict_persists: worst {:.3e} (bar 1e-15)", wp, wpp);
    // held_charge's three loops call read_vec itself: checked as text
    let hc = include_str!("../src/held_charge.rs");
    let calls = ["read_vec(&mut f[pi], &n, e);", "read_vec(&mut f, &n, (-h).exp());", "read_vec(&mut f[ci], &n, (-(wf * h)).exp());"];
    let all_calls = calls.iter().all(|c| hc.contains(c));
    println!("  held_charge's p_one_mode, p_seq_one, p_comb_one call read_vec (text): {}", all_calls);
    let ok_ii = wv <= 1e-15 && wp <= 1e-15 && wpp <= 1e-15 && all_calls;

    println!("=== G0 (iii): MOVING-READ-1's channel (a) on the plane against kraus(P_on s_n, 2 exp(-h) - 1); Channel::Global against kraus(I (x) s_n, exp(-h))");
    let n_axis = moving_read::diag();
    let (mut wa, mut wg) = (0.0f64, 0.0f64);
    for trial in 0..200 {
        let l = 2 + trial % 3;
        let k = [2.0 * PI * rng.next(), 2.0 * PI * rng.next(), 2.0 * PI * rng.next()];
        let blk = moving_read::Block::new(l, k, SUBS.to_vec(), trial % 5, n_axis);
        let dim = blk.dim();
        let sigma = (l as f64) * 3.0 * rng.next();
        let h = 0.3 * rng.next() + 1e-3;
        // a random density matrix: G G^dag / tr
        let mut gm = CMat::zeros(dim);
        for v in gm.a.iter_mut() {
            *v = [rng.next() - 0.5, rng.next() - 0.5];
        }
        let mut rho = gm.mul(&gm.dag());
        let tr = rho.trace()[0];
        rho = rho.scale([1.0 / tr, 0.0]);
        // the record's channel, on its own representation
        let to_mr = |m: &CMat| -> Vec<moving_read::C> { m.a.iter().map(|x| moving_read::C::new(x[0], x[1])).collect() };
        let from_mr = |v: &[moving_read::C]| -> CMat { CMat { n: dim, a: v.iter().map(|c| [c.re, c.im]).collect() } };
        let mut ra = to_mr(&rho);
        blk.read(&mut ra, moving_read::Channel::A, sigma, h);
        let mut rg = to_mr(&rho);
        blk.read(&mut rg, moving_read::Channel::Global, sigma, h);
        // the shared path: A = |phi><phi| (x) s_n, and I (x) s_n
        let phi = blk.phi(sigma);
        let sn = one_read::pauli_dot(n_axis);
        let (mut a_on, mut a_all) = (CMat::zeros(dim), CMat::zeros(dim));
        for i in 0..phi.len() {
            for j in 0..phi.len() {
                let pij = phi[i] * phi[j].conj();
                for s in 0..2 {
                    for t in 0..2 {
                        let v = sn.at(s, t);
                        a_on.set(2 * i + s, 2 * j + t, [pij.re * v[0] - pij.im * v[1], pij.re * v[1] + pij.im * v[0]]);
                        if i == j {
                            a_all.set(2 * i + s, 2 * j + t, v);
                        }
                    }
                }
            }
        }
        let e = (-h).exp();
        let sa = one_read::apply(&one_read::kraus(&a_on, 2.0 * e - 1.0).unwrap(), &rho);
        let sg = one_read::apply(&one_read::kraus(&a_all, e).unwrap(), &rho);
        wa = wa.max(from_mr(&ra).max_diff(&sa));
        wg = wg.max(from_mr(&rg).max_diff(&sg));
    }
    println!("  Channel::A against kraus(P_on s_n, 2 e^-h - 1): worst {:.3e} (bar 1e-15); Channel::Global against kraus(I (x) s_n, e^-h): worst {:.3e} (reported)", wa, wg);
    let ok_iii = wa <= 1e-15;
    gate("G0 (i)", ok_i) & gate("G0 (ii) [this crate's copies]", ok_ii) & gate("G0 (iii)", ok_iii)
}

// =====================================================================================================================
// G6 (a), (b)
// =====================================================================================================================
fn g6() -> bool {
    println!("=== G6 (a): the corner orbit shares from cum, exact in Q(sqrt2)");
    let corner = |c: usize| -> [usize; 3] { [0, 1, 2].map(|a| if c >> a & 1 == 1 { 16 } else { 0 }) };
    let mut ok_a = true;
    let mut fo = vec![[Qs2::ZERO; 4]; 8];
    for c in 1..8 {
        let k0 = corner(c);
        let (k1, k2) = (sigma_cyc(k0), sigma_cyc(sigma_cyc(k0)));
        let phi = cum_exact(k0, 15).unwrap();
        let three = Qs2::int(3).mul(phi);
        for (i, p) in [0usize, 5, 10, 15].iter().enumerate() {
            let s = cum_exact(k0, *p).unwrap().add(cum_exact(k1, *p).unwrap()).add(cum_exact(k2, *p).unwrap());
            fo[c][i] = s.div(three);
        }
        let want = [Qs2::ZERO, Qs2::new(1, 0, 3), Qs2::new(2, 0, 3), Qs2::int(1)];
        let hit = (0..4).all(|i| fo[c][i] == want[i]);
        ok_a &= hit;
        println!("  corner {} (bits {:03b}): Phi = {}; F_O(0, 5, 10, 15) = {}, {}, {}, {}: {}", c, c, phi.show(), fo[c][0].show(), fo[c][1].show(), fo[c][2].show(), fo[c][3].show(), if hit { "exact" } else { "OFF" });
    }
    println!("  origin: Phi = {} (the edge; G7)", cum_exact([0, 0, 0], 15).unwrap().show());

    println!("=== G6 (b): Forced's table, the census search over 65,536, the squared charge, R_A from (a)'s shares");
    // Forced.lean, verbatim definitions
    let sg = |b: bool| -> i64 { if b { 1 } else { -1 } };
    type State = (bool, bool, bool, bool);
    let odd = |s: State| s.0 ^ (s.1 ^ s.2);
    let forced_bit = |s: State| !(s.3 ^ odd(s));
    let step_sum = |s: State| sg(s.0) + sg(s.1) + sg(s.2);
    let charge6 = |s: State, w2: bool| -> i64 { let _ = w2; 3 * sg(s.3) + step_sum(s) };
    let isospin4 = |s: State, w2: bool| sg(s.3) - sg(w2);
    let hyper12 = |s: State, w2: bool| 3 * sg(s.3) + 3 * sg(w2) + 2 * step_sum(s);
    let allowed = |s: State, w2: bool| sg(s.0) * sg(s.1) * sg(s.2) * sg(s.3) * sg(w2) == 1;
    let bin = |s: State, w2: bool| -> u32 { (25 * ((isospin4(s, w2) + 2) / 2) + (hyper12(s, w2) + 12)) as u32 };
    let state_at = |i: usize| -> State { (i & 1 == 1, i >> 1 & 1 == 1, i >> 2 & 1 == 1, i >> 3 & 1 == 1) };
    let table: [(u32, u32, bool); 16] = [(6, 25, true), (10, 29, false), (10, 29, false), (14, 33, true), (10, 29, false), (14, 33, true), (14, 33, true), (18, 37, false), (37, 56, false), (41, 60, true), (41, 60, true), (45, 64, false), (41, 60, true), (45, 64, false), (45, 64, false), (49, 68, true)];
    let table_eq = (0..16).all(|i| { let s = state_at(i); (bin(s, true), bin(s, false), forced_bit(s)) == table[i] });
    let forced_iff = (0..16).all(|i| { let s = state_at(i); [true, false].iter().all(|&w2| allowed(s, w2) == (w2 == forced_bit(s))) });
    let census = |bits: u32| -> Vec<u32> { let mut v: Vec<u32> = (0..16).map(|i| if bits >> i & 1 == 1 { table[i].0 } else { table[i].1 }).collect(); v.sort(); v };
    let forced_bits: u32 = (0..16).fold(0, |acc, i| acc | ((table[i].2 as u32) << i));
    let target = census(forced_bits);
    let hits: Vec<u32> = (0..65536u32).filter(|&b| census(b) == target).collect();
    println!("  table equals the states' own numbers: {}; forced_iff: {}; assignments with one generation's census: {} of 65,536, the forced one: {}", table_eq, forced_iff, hits.len(), hits == vec![forced_bits]);
    // squared charge over the 32 parity-allowed words, the proton, the neutron (units 1/36)
    let mut sq16 = 0i64;
    for i in 0..16 {
        for w2 in [true, false] {
            if allowed(state_at(i), w2) {
                sq16 += charge6(state_at(i), w2).pow(2);
            }
        }
    }
    let up = |c: usize| -> State { (c != 0, c != 1, c != 2, true) };
    let down = |c: usize| -> State { (c != 0, c != 1, c != 2, false) };
    let q6 = |s: State| charge6(s, forced_bit(s));
    let (sqp, sqn) = (q6(up(0)).pow(2) + q6(up(1)).pow(2) + q6(down(2)).pow(2), q6(up(0)).pow(2) + q6(down(1)).pow(2) + q6(down(2)).pow(2));
    println!("  squared charge (1/36): sixteen {} (192), proton {} (36), neutron {} (24)", sq16, sqp, sqn);
    // R_A: each forced word's charge from its corner's orbit share at place 5 |n|: Q = b + F_O - 1
    let share_of = |s: State| -> Qs2 {
        let c = (s.0 as usize) | (s.1 as usize) << 1 | (s.2 as usize) << 2;
        let m = (s.0 as usize) + (s.1 as usize) + (s.2 as usize);
        if c == 0 { Qs2::ZERO } else { fo[c][m] }
    };
    let qa = |s: State| -> Qs2 { Qs2::int(s.3 as i128).add(share_of(s)).sub(Qs2::int(1)) };
    let mut g16 = Qs2::ZERO;
    for i in 0..16 {
        let q = qa(state_at(i));
        g16 = g16.add(q.mul(q));
    }
    let gp = [up(0), up(1), down(2)].iter().fold(Qs2::ZERO, |a, s| a.add(qa(*s).mul(qa(*s))));
    let gn = [up(0), down(1), down(2)].iter().fold(Qs2::ZERO, |a, s| a.add(qa(*s).mul(qa(*s))));
    let ra = g16.div(gp);
    println!("  from the shares: G_16 = {}, G_p = {}, G_n = {}, R_A = {} (16/3), N_A = {} (2/3)", g16.show(), gp.show(), gn.show(), ra.show(), gn.div(gp).show());
    let ok_b = table_eq && forced_iff && hits == vec![forced_bits] && sq16 == 192 && sqp == 36 && sqn == 24 && ra == Qs2::new(16, 0, 3) && gn.div(gp) == Qs2::new(2, 0, 3);
    gate("G6 (a)", ok_a) & gate("G6 (b)", ok_b)
}

// =====================================================================================================================
// G8
// =====================================================================================================================
/// RENT-CUT-1's held run at axis `n` (HALF16, place 0, delta = h = 0.02, a = 0.01, 4000 held beats): `(rho_ss, rent/rho_ss)`.
fn held_at(n: [f64; 3]) -> (f64, f64) {
    let lat = Lattice::HalfOffset16;
    let bits = vec![1u32; lat.n_modes()];
    let mut w = Held::with_groups(lat, DELTA, HREAD, Reads::One(Place(0.0)), bits, 1, None);
    w.n = n;
    w.f = vec![n; lat.n_modes()];
    w.recompute();
    let mut rent = 0.0;
    for _ in 0..4000 {
        rent = w.beat(Pump::Linear(0.01));
    }
    (w.rho(), rent / w.rho())
}

fn g8() -> bool {
    println!("=== G8: floor 1's read-outs at (chi, phi = 1 rad) against (chi, 0); relative differences only (the values are section 8's, read on the tier)");
    let mut worst = 0.0f64;
    for d in GRID_CHI_DEG {
        let chi = d * PI / 180.0;
        let (r0, u0) = held_at(axis(chi, 0.0));
        let (r1, u1) = held_at(axis(chi, 1.0));
        let (dr, du) = (((r1 - r0) / r0).abs(), ((u1 - u0) / u0).abs());
        worst = worst.max(dr).max(du);
        println!("  chi = {:>4.1} deg: |d rho_ss|/rho_ss {:.3e}, |d (rent/rho)|/(rent/rho) {:.3e}", d, dr, du);
    }
    println!("  worst {:.3e} (bar 1e-13)", worst);
    gate("G8", worst <= 1e-13)
}

// =====================================================================================================================
// G9
// =====================================================================================================================
// NODES-READ-1's closed form, copied verbatim (pinned below against the example's text).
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

type Dd = (f64, f64);
fn dd_two_sum(a: f64, b: f64) -> Dd {
    let s = a + b;
    let bb = s - a;
    (s, (a - (s - bb)) + (b - bb))
}
fn dd_add(a: Dd, b: Dd) -> Dd {
    let (s, e) = dd_two_sum(a.0, b.0);
    let e = e + a.1 + b.1;
    let hi = s + e;
    (hi, e - (hi - s))
}
fn dd_neg(a: Dd) -> Dd {
    (-a.0, -a.1)
}
fn dd_mul(a: Dd, b: Dd) -> Dd {
    let p = a.0 * b.0;
    let e = a.0.mul_add(b.0, -p) + a.0 * b.1 + a.1 * b.0;
    let hi = p + e;
    (hi, e - (hi - p))
}
fn dd_sqrt(a: Dd) -> Dd {
    if a.0 <= 0.0 {
        return (0.0, 0.0);
    }
    let x = a.0.sqrt();
    let r = dd_add(a, dd_neg(dd_mul((x, 0.0), (x, 0.0))));
    dd_add((x, 0.0), (r.0 / (2.0 * x), 0.0))
}

/// The walk's beat at a node, written as `M = I + D` with `D` carried directly (cancellation-free): the read at place 0 through the
/// shared path (`D_R = bloch_minus_identity(n, 1 - e)`), then the fifteen flavour turns about z by `delta g_s(k)`, each `I + D_s` with
/// `D_s = [[-2 sin^2(t/2), -sin t, 0], [sin t, -2 sin^2(t/2), 0], [0, 0, 0]]`; `(I + A)(I + B) = I + (A + B + A B)`.
fn walk_delta(k: [f64; 3], n: [f64; 3], delta: f64, h: f64) -> M3 {
    // the read's D through the shared path's cancellation-free form (first run used bloch(n, e) - I and lost digits near the
    // origin: g9_first_harness_fault.txt)
    // beta = 1.0 - e, e the exponential the instruments form (ONE-READ-1 amendment 1; the first runs used -expm1(-h))
    let mut d = one_read::bloch_minus_identity(n, 1.0 - (-h).exp());
    let g = gvec(k);
    for s in 0..15 {
        let t = delta * g[s];
        let (c1, sn) = (-2.0 * (t / 2.0).sin().powi(2), t.sin());
        let ds = [[c1, -sn, 0.0], [sn, c1, 0.0], [0.0, 0.0, 0.0]];
        let prod = mm(&ds, &d);
        for i in 0..3 {
            for j in 0..3 {
                d[i][j] = ds[i][j] + d[i][j] + prod[i][j];
            }
        }
    }
    d
}

/// The slowest `|f|^2` rate per beat of `I + D`, from the eigenvalues `mu` of `D` (characteristic polynomial and roots in double-double):
/// a real `mu` decays `|f|^2` at `-2 ln(1 + mu)`; a pair at `-ln((1 + re)^2 + im^2) = -ln(1 + s + pr)` with `s = mu + mu*`, `pr = |mu|^2`.
fn slowest_rate(d: &M3) -> f64 {
    let e = |i: usize, j: usize| -> Dd { (d[i][j], 0.0) };
    let minor = |a: Dd, dd: Dd, b: Dd, c: Dd| dd_add(dd_mul(a, dd), dd_neg(dd_mul(b, c)));
    let c2 = dd_add(dd_add(e(0, 0), e(1, 1)), e(2, 2));
    let c1 = dd_add(dd_add(minor(e(0, 0), e(1, 1), e(0, 1), e(1, 0)), minor(e(0, 0), e(2, 2), e(0, 2), e(2, 0))), minor(e(1, 1), e(2, 2), e(1, 2), e(2, 1)));
    let c0 = dd_add(
        dd_add(dd_mul(e(0, 0), minor(e(1, 1), e(2, 2), e(1, 2), e(2, 1))), dd_neg(dd_mul(e(0, 1), minor(e(1, 0), e(2, 2), e(1, 2), e(2, 0))))),
        dd_mul(e(0, 2), minor(e(1, 0), e(2, 1), e(1, 1), e(2, 0))),
    );
    let p = |x: Dd| dd_add(dd_mul(dd_add(dd_mul(dd_add(x, dd_neg(c2)), x), c1), x), dd_neg(c0));
    // the real root nearest 0 from below: every eigenvalue of D has real part in [-2, 0]; p(0) = -c0 >= 0 side is checked by sign
    let (mut lo, mut hi): (Dd, Dd) = ((-2.5, 0.0), (1e-300, 0.0));
    let plo = p(lo);
    let sgn = |v: Dd| v.0 > 0.0 || (v.0 == 0.0 && v.1 > 0.0);
    let slo = sgn(plo);
    for _ in 0..200 {
        let s = dd_add(lo, hi);
        let mid = (0.5 * s.0, 0.5 * s.1);
        if sgn(p(mid)) == slo { lo = mid } else { hi = mid }
    }
    let s2 = dd_add(lo, hi);
    let r: Dd = (0.5 * s2.0, 0.5 * s2.1);
    let ssum = dd_add(c2, dd_neg(r));
    let pr = dd_add(c1, dd_neg(dd_mul(r, ssum)));
    let disc = dd_add(dd_mul(ssum, ssum), dd_neg(dd_mul((4.0, 0.0), pr)));
    let rate_real = |mu: Dd| -2.0 * (mu.0 + mu.1).ln_1p();
    let mut rates = vec![rate_real(r)];
    if disc.0 < 0.0 {
        let x = dd_add(ssum, pr);
        rates.push(-(x.0 + x.1).ln_1p());
    } else {
        let sq = dd_sqrt(disc);
        let (a, b) = (dd_add(ssum, sq), dd_add(ssum, dd_neg(sq)));
        rates.push(rate_real((0.5 * a.0, 0.5 * a.1)));
        rates.push(rate_real((0.5 * b.0, 0.5 * b.1)));
    }
    rates.into_iter().fold(f64::INFINITY, f64::min)
}

/// Beat P's nodes, refined by Newton from NODES-READ-1's printed `k/pi` (`NODES_READ1_RUN.txt`), on `beat(true, k)`'s vector part.
fn nodes() -> Vec<[f64; 3]> {
    let printed: [[f64; 3]; 36] = [
        [0.0, 0.0, 0.0], [0.0, 0.0, 1.666667], [0.0, 1.666667, 0.0], [1.666667, 0.0, 0.0], [0.333333, 0.0, 0.0], [0.0, 0.0, 0.333333],
        [0.0, 0.333333, 0.0], [0.212071, 1.787929, 0.212071], [0.212071, 0.212071, 1.787929], [1.787929, 0.212071, 0.212071],
        [1.787929, 1.787929, 1.787929], [0.0, 1.333333, 0.0], [0.0, 0.0, 1.333333], [0.0, 0.666667, 0.0], [0.0, 0.0, 0.666667],
        [0.666667, 0.0, 0.0], [1.333333, 0.0, 0.0], [0.0, 0.0, 1.0], [0.0, 1.0, 0.0], [1.0, 0.0, 0.0], [0.0, 1.0, 1.0], [1.0, 0.0, 1.0],
        [1.0, 1.0, 0.0], [1.5, 0.5, 1.5], [0.5, 0.5, 0.5], [0.5, 1.5, 0.5], [0.5, 1.5, 1.5], [0.5, 0.5, 1.5], [1.5, 0.5, 0.5],
        [1.5, 1.5, 0.5], [1.5, 1.5, 1.5], [0.787929, 1.212071, 0.787929], [0.787929, 0.787929, 1.212071], [1.212071, 0.787929, 0.787929],
        [1.212071, 1.212071, 1.212071], [1.0, 1.0, 1.0],
    ];
    let v_of = |k: [f64; 3]| { let u = beat(true, k); [u[1], u[2], u[3]] };
    printed
        .iter()
        .map(|p| {
            let mut k = p.map(|x| x * PI);
            for _ in 0..60 {
                let v = v_of(k);
                if dot3(v, v).sqrt() < 1e-15 {
                    break;
                }
                let hh = 1e-7;
                let mut j = [[0.0; 3]; 3];
                for a in 0..3 {
                    let (mut kp, mut km) = (k, k);
                    kp[a] += hh;
                    km[a] -= hh;
                    let (vp, vm) = (v_of(kp), v_of(km));
                    for i in 0..3 {
                        j[i][a] = (vp[i] - vm[i]) / (2.0 * hh);
                    }
                }
                if det3(&j).abs() < 1e-14 {
                    break;
                }
                let dk = mv(&inv3(&j), v);
                for a in 0..3 {
                    k[a] -= dk[a];
                }
            }
            k
        })
        .collect()
}

/// Diagnostic for the amendment: near the origin, the walk's rate against the exact cubic, beside the read matrix's own leak along its
/// axis `n . D_R n` (zero in exact arithmetic) and the axis's `n . n - 1`, both read in double-double from the f64 bits.
fn g9diag() {
    println!("=== G9 diagnostic: N4's momenta; beta = 1.0 - e (e = exp(-h)), the walk with D_R = bloch_minus_identity(n, beta)");
    let dirs = [[1.0, 0.0, 0.0], [1.0 / 2f64.sqrt(), 1.0 / 2f64.sqrt(), 0.0], [1.0 / 3f64.sqrt(); 3]];
    for d in GRID_CHI_DEG {
        let chi = d * PI / 180.0;
        let n = axis(chi, 0.0);
        let nn = dd_add(dd_add(dd_mul((n[0], 0.0), (n[0], 0.0)), dd_mul((n[1], 0.0), (n[1], 0.0))), dd_add(dd_mul((n[2], 0.0), (n[2], 0.0)), (-1.0, 0.0)));
        for hn in [1.0f64, 2.0, 4.0] {
            let h = hn / 512.0;
            let beta = 1.0 - (-h as f64).exp();
            let dr = one_read::bloch_minus_identity(n, beta);
            let mut leak: Dd = (0.0, 0.0);
            for i in 0..3 {
                for j in 0..3 {
                    leak = dd_add(leak, dd_mul(dd_mul((n[i], 0.0), (dr[i][j], 0.0)), (n[j], 0.0)));
                }
            }
            let floor = 2.0 * (leak.0 + leak.1).abs();
            let delta = 1.5 * h;
            let mut line = String::new();
            for e in dirs {
                for q in [0.05, 0.1] {
                    let k = e.map(|x| x * q);
                    let mut dw = one_read::bloch_minus_identity(n, beta);
                    let g = gvec(k);
                    for s in 0..15 {
                        let t = delta * g[s];
                        let (c1, sn) = (-2.0 * (t / 2.0).sin().powi(2), t.sin());
                        let ds = [[c1, -sn, 0.0], [sn, c1, 0.0], [0.0, 0.0, 0.0]];
                        let prod = mm(&ds, &dw);
                        for i in 0..3 {
                            for j in 0..3 {
                                dw[i][j] = ds[i][j] + dw[i][j] + prod[i][j];
                            }
                        }
                    }
                    let w = slowest_rate(&dw);
                    let x = gamma(delta * g.iter().sum::<f64>(), h, chi.sin().powi(2));
                    line += &format!(" [{:.2e} abs {:.1e}]", w, (w - x).abs());
                }
            }
            println!("  chi {:>4.1} h {}/512: n.n-1 {:.1e}; n.D_R.n {:.2e}, floor 2|n.D_R.n| {:.2e}; rate [value, |walk - exact|] per direction and q:{}", d, hn, nn.0 + nn.1, leak.0 + leak.1, floor, line);
        }
    }
}

/// Amendment 1's plant on G9's N4: the read's axis mis-normalised by `1e-9` (`n -> (1 + 1e-9) n`), its `D_R = -beta (I - n n^T)` built
/// around `kraus`'s unit-axis refusal. Landing: the largest `|walk - exact|` over N4's momenta against the amended bar `16 eps beta`.
fn plant_axis_norm() {
    println!("=== A1-P1 the axis mis-normalised by 1e-9 (N4's momenta, chi = 15 deg and 60 deg, h = 2/512)");
    let dirs = [[1.0, 0.0, 0.0], [1.0 / 2f64.sqrt(), 1.0 / 2f64.sqrt(), 0.0], [1.0 / 3f64.sqrt(); 3]];
    for d in [15.0f64, 60.0] {
        let chi = d * PI / 180.0;
        let n0 = axis(chi, 0.0);
        let n = n0.map(|x| x * (1.0 + 1e-9));
        let h = 2.0f64 / 512.0;
        let beta = 1.0 - (-h).exp();
        let delta = 1.5 * h;
        let bar = 16.0 * f64::EPSILON / 2.0 * beta;
        let (mut worst, mut clean) = (0.0f64, 0.0f64);
        for e in dirs {
            for q in [0.05, 0.1] {
                let k = e.map(|x| x * q);
                let g = gvec(k);
                let exact = gamma(delta * g.iter().sum::<f64>(), h, chi.sin().powi(2));
                for (plant, slot) in [(true, &mut worst), (false, &mut clean)] {
                    let mut dw = [[0.0; 3]; 3];
                    if plant {
                        for i in 0..3 {
                            for j in 0..3 {
                                dw[i][j] = -beta * ((if i == j { 1.0 } else { 0.0 }) - n[i] * n[j]);
                            }
                        }
                    } else {
                        dw = one_read::bloch_minus_identity(n0, beta);
                    }
                    for s in 0..15 {
                        let t = delta * g[s];
                        let (c1, sn) = (-2.0 * (t / 2.0).sin().powi(2), t.sin());
                        let ds = [[c1, -sn, 0.0], [sn, c1, 0.0], [0.0, 0.0, 0.0]];
                        let prod = mm(&ds, &dw);
                        for i in 0..3 {
                            for j in 0..3 {
                                dw[i][j] = ds[i][j] + dw[i][j] + prod[i][j];
                            }
                        }
                    }
                    let w = slowest_rate(&dw);
                    let lim = bar.max(1e-12 * exact);
                    *slot = slot.max((w - exact).abs() / lim);
                }
            }
        }
        println!("  chi {} deg: largest |walk - exact| over the amended bar max(1e-12 Gamma, 16 eps beta): plant {:.3e}, clean {:.3e}; kraus refuses the plant's axis: {}", d, worst, clean, one_read::kraus(&one_read::pauli_dot(n), 0.5).is_err());
    }
}

fn g9() -> bool {
    let src = include_str!("nodes_read1.rs");
    let pin = include_str!("one_read1.rs");
    let body = |s: &str| -> String {
        let a = s.find("fn gamma(phi: f64, h: f64, s: f64) -> f64 {").unwrap();
        let b = a + s[a..].find("\n}\n").unwrap();
        s[a..b].to_string()
    };
    let pinned = body(src) == body(pin);
    println!("=== G9: the walk's slowest |f|^2 rate (I + D through the shared read, eigenvalues in double-double) against NODES-READ-1's exact cubic");
    println!("  gamma() is NODES-READ-1's, text identical: {}", pinned);
    let ks = nodes();
    let gs: Vec<f64> = ks.iter().map(|k| gvec(*k).iter().sum::<f64>()).collect();
    let resid = ks.iter().map(|k| { let u = beat(true, *k); (u[1] * u[1] + u[2] * u[2] + u[3] * u[3]).sqrt() }).fold(0.0f64, f64::max);
    let turning: Vec<usize> = (0..36).filter(|&i| gs[i] > 1e-9).collect();
    let mut gsorted: Vec<f64> = turning.iter().map(|&i| gs[i]).collect();
    gsorted.sort_by(|a, b| a.partial_cmp(b).unwrap());
    gsorted.dedup_by(|a, b| (*a - *b).abs() < 1e-9);
    println!("  36 nodes, largest |v| {:.2e}; turning nodes {}; their G: {:?}", resid, turning.len(), gsorted.iter().map(|g| format!("{:.9}", g)).collect::<Vec<_>>());
    let mut worst = 0.0f64;
    for d in GRID_CHI_DEG {
        let chi = d * PI / 180.0;
        let n = axis(chi, 0.0);
        for hn in [1.0, 2.0, 4.0] {
            let h = hn / 512.0;
            let delta = 1.5 * h;
            let mut wl = 0.0f64;
            for &i in &turning {
                let walk = slowest_rate(&walk_delta(ks[i], n, delta, h));
                let exact = gamma(delta * gs[i], h, chi.sin().powi(2));
                wl = wl.max(((walk - exact) / exact).abs());
            }
            worst = worst.max(wl);
            println!("  chi = {:>4.1} deg, h = {}/512: worst relative difference over 35 nodes {:.3e}", d, hn, wl);
        }
    }
    println!("=== G9, N4 (amendment 1): each walk rate within max(1e-12 Gamma, 16 u beta) of the exact cubic, u = 2^-53, beta = 1.0 - e;");
    println!("    the ratio Gamma(0.1 e)/Gamma(0.05 e) within the sum of the two relative bars");
    let dirs = [[1.0, 0.0, 0.0], [1.0 / 2f64.sqrt(), 1.0 / 2f64.sqrt(), 0.0], [1.0 / 3f64.sqrt(); 3]];
    let u = f64::EPSILON / 2.0;
    let (mut wn4, mut n4_ok) = (0.0f64, true);
    for d in GRID_CHI_DEG {
        let chi = d * PI / 180.0;
        let n = axis(chi, 0.0);
        let nn = dd_add(dd_add(dd_mul((n[0], 0.0), (n[0], 0.0)), dd_mul((n[1], 0.0), (n[1], 0.0))), dd_add(dd_mul((n[2], 0.0), (n[2], 0.0)), (-1.0, 0.0)));
        for hn in [1.0f64, 2.0, 4.0] {
            let h = hn / 512.0;
            let delta = 1.5 * h;
            let beta = 1.0 - (-h).exp();
            let floor = 16.0 * u * beta;
            let mut line = String::new();
            for e in dirs {
                let at = |q: f64| -> (f64, f64) {
                    let k = e.map(|x| x * q);
                    (slowest_rate(&walk_delta(k, n, delta, h)), gamma(delta * gvec(k).iter().sum::<f64>(), h, chi.sin().powi(2)))
                };
                let ((w1, x1), (w2, x2)) = (at(0.1), at(0.05));
                let (l1, l2) = (floor.max(1e-12 * x1), floor.max(1e-12 * x2));
                let (r1, r2) = ((w1 - x1).abs() / l1, (w2 - x2).abs() / l2);
                let rel = ((w1 / w2) / (x1 / x2) - 1.0).abs();
                let rbar = l1 / x1 + l2 / x2;
                n4_ok &= r1 <= 1.0 && r2 <= 1.0 && rel <= rbar;
                wn4 = wn4.max(r1).max(r2).max(rel / rbar);
                line += &format!(" [rates/bar {:.2e} {:.2e}; ratio {:.2e} of bar {:.2e}]", r1, r2, rel, rbar);
            }
            println!("  chi = {:>4.1} deg (n.n - 1 = {:.1e} in double-double), h = {}/512 (16 u beta = {:.3e}):{}", d, nn.0 + nn.1, hn, floor, line);
        }
    }
    println!("  worst over the nodes {:.3e} relative (bar 1e-12); N4's largest read over its amended bar {:.3e} (bar 1)", worst, wn4);
    gate("G9", pinned && turning.len() == 35 && worst <= 1e-12 && n4_ok)
}

// =====================================================================================================================
// =====================================================================================================================
// G1 and G5 at the records' own points (the referee's reads; the tier reads follow)
// =====================================================================================================================
#[derive(Clone, Copy, PartialEq)]
enum Form {
    /// the instrument's own operation order: `one_read::apply_flavour` (bit for bit `read_vec`)
    Carrier,
    /// the operator form: `one_read::bloch(n, e)` applied to the vector
    Operator,
    /// amendment 1's plant: the operator form with the width off by 1e-9 (`h -> h (1 + 1e-9)`)
    OperatorWidthPlant,
}

fn read_with(form: Form, f: &mut [f64; 3], n: &[f64; 3], h: f64) {
    match form {
        Form::Carrier => one_read::apply_flavour(f, n, (-h).exp()),
        Form::Operator => *f = one_read::read_bloch(&one_read::bloch(*n, (-h).exp()), *f),
        Form::OperatorWidthPlant => *f = one_read::read_bloch(&one_read::bloch(*n, (-(h * (1.0 + 1e-9))).exp()), *f),
    }
}

/// RENT-CUT-1 on HALF16, one read at place 0, `delta = h = 0.02`, `a = 0.01`, in `Held::beat`'s order (`Held::with_groups`'s segments:
/// a turn by `delta x 0` before the read, by `delta x cum(15)` after it). Returns `(rho_ss, rent/rho_ss, half, tenth, hundredth)`.
fn rentcut(form: Form) -> (f64, f64, usize, usize, usize) {
    upkeep_at(form, &half16_ks(), chi_axis(), DELTA, HREAD, 0.01)
}

fn half16_ks() -> Vec<[f64; 3]> {
    let lat = Lattice::HalfOffset16;
    (0..lat.n_modes()).map(|idx| lat.k_of(mode_m(idx, lat.l()))).collect()
}

/// The upkeep at one point: one read at place 0 per beat on the modes `ks`, axis `n`, turn `delta`, width `h`, pump `a`; `rentcut`'s
/// operations in its order (RUN_PLAN.md: section 8's upkeep, G7's origin with `ks = [0, 0, 0]`).
fn upkeep_at(form: Form, ks: &[[f64; 3]], n: [f64; 3], delta: f64, h: f64, a: f64) -> (f64, f64, usize, usize, usize) {
    let nm = ks.len();
    let trig: Vec<[(f64, f64); 2]> = ks
        .iter()
        .map(|k| {
            let g = gvec(*k);
            let c0 = cum(&g, 0.0);
            let segs = [c0 - 0.0, cum(&g, 15.0) - c0];
            segs.map(|s| { let th = delta * s; (th.cos(), th.sin()) })
        })
        .collect();
    let mut f = vec![n; nm];
    let beat = |f: &mut Vec<[f64; 3]>, pump: f64| -> (f64, f64) {
        let (mut sa, mut sb) = (0.0, 0.0);
        for i in 0..nm {
            let mut v = f[i];
            for si in 0..2 {
                let (c, s) = trig[i][si];
                let (x, y) = (v[0], v[1]);
                v[0] = c * x - s * y;
                v[1] = s * x + c * y;
                if si < 1 {
                    read_with(form, &mut v, &n, h);
                }
            }
            let bef = v[0] * n[0] + v[1] * n[1] + v[2] * n[2];
            for q in 0..3 {
                v[q] += pump * (n[q] - v[q]);
            }
            let aft = v[0] * n[0] + v[1] * n[1] + v[2] * n[2];
            f[i] = v;
            sa += aft;
            sb += bef;
        }
        (sa / nm as f64, (sa - sb) / nm as f64)
    };
    let (mut rho, mut rent) = (0.0, 0.0);
    for _ in 0..4000 {
        let (r, u) = beat(&mut f, a);
        rho = r;
        rent = u;
    }
    let (mut half, mut tenth, mut hund) = (0, 0, 0);
    for t in 1..=5000 {
        let (r, _) = beat(&mut f, 0.0);
        if half == 0 && r <= 0.5 * rho { half = t; }
        if tenth == 0 && r <= 0.1 * rho { tenth = t; }
        if hund == 0 && r <= 0.01 * rho { hund = t; }
    }
    (rho, rent / rho, half, tenth, hund)
}

/// HELD-READS-1's thirds: the lattice share `F(p) = D(p)/D(15)`, `D = T (P(p) - P(0))`, Richardson on `T = 256, 512, 1024`, in
/// `p_places_n`'s order (one sum over the 4,096 modes in rising index).
fn thirds(form: Form) -> (f64, f64, f64) {
    let n = chi_axis();
    let places: [f64; 4] = [0.0, 5.0, 10.0, 15.0];
    let ts = [256usize, 512, 1024];
    let mut d = vec![[0.0f64; 3]; 3];
    for (ti, &t_n) in ts.iter().enumerate() {
        let tf = t_n as f64;
        let mut acc = [0.0f64; 4];
        for idx in 0..4096 {
            let m = mode_m(idx, 16);
            let k = m.map(|x| 2.0 * PI * (x as f64 + 0.5) / 16.0);
            let g = gvec_n(&SUBS, k);
            let mut f = vec![n; 4];
            for t in 0..t_n {
                let x = t as f64 / tf;
                let (delta, h) = (2.0 / tf * (1.0 + x), 2.0 / tf * (1.5 - x));
                let mut pre = [0.0f64; 16];
                let mut th = [0.0f64; 15];
                for s in 0..15 {
                    th[s] = delta * g[s] * 1.0;
                    pre[s + 1] = pre[s] + th[s];
                }
                for (pi, pl) in places.iter().enumerate() {
                    let before = if *pl >= 15.0 { pre[15] } else { let i = pl.floor() as usize; pre[i] + (pl - i as f64) * th[i] };
                    let after = pre[15] - before;
                    let (s1, c1) = before.sin_cos();
                    let (x0, y0) = (f[pi][0], f[pi][1]);
                    f[pi][0] = c1 * x0 - s1 * y0;
                    f[pi][1] = s1 * x0 + c1 * y0;
                    read_with(form, &mut f[pi], &n, h);
                    let (s2, c2) = after.sin_cos();
                    let (x0, y0) = (f[pi][0], f[pi][1]);
                    f[pi][0] = c2 * x0 - s2 * y0;
                    f[pi][1] = s2 * x0 + c2 * y0;
                }
            }
            for pi in 0..4 {
                acc[pi] += f[pi][0] * n[0] + f[pi][1] * n[1] + f[pi][2] * n[2];
            }
        }
        let p: Vec<f64> = acc.iter().map(|x| x / 4096.0).collect();
        for pi in 0..3 {
            d[ti][pi] = tf * (p[pi + 1] - p[0]);
        }
    }
    let r = |pi: usize| richardson(&[d[0][pi], d[1][pi], d[2][pi]]);
    (r(0) / r(2), r(1) / r(2), r(2))
}

/// NODES-READ-1 at its standing point (`chi = 60 deg`, `delta = 3/512`, `h = 2/512`, one read a beat): the beat map's columns from the
/// basis vectors (read at place 0, then the fifteen turns by `delta g_s`), and the slowest `|f|^2` rate of `M`.
fn node_rate(form: Form, k: [f64; 3], delta: f64, h: f64) -> f64 {
    let n = chi_axis();
    let g = gvec(k);
    let mut m = [[0.0f64; 3]; 3];
    for j in 0..3 {
        let mut v = [0.0f64; 3];
        v[j] = 1.0;
        read_with(form, &mut v, &n, h);
        for s in 0..15 {
            let (sn, c) = (delta * g[s]).sin_cos();
            let (x, y) = (v[0], v[1]);
            v[0] = c * x - sn * y;
            v[1] = sn * x + c * y;
        }
        for i in 0..3 {
            m[i][j] = v[i];
        }
    }
    let mut d = m;
    for i in 0..3 {
        d[i][i] -= 1.0;
    }
    slowest_rate(&d)
}

// =====================================================================================================================
// G4: MOVING-READ-1's AS1 at L = 12 with channel (a) through the shared path (`kraus(P_on s_n, 2 e^-h - 1)`), the record's procedure
// (`moving_read1.rs` `stage_read_a`, `rates`, `fidelity_series`, `rate_fit`), every other step the record's own
// =====================================================================================================================
fn g4() {
    use moving_read::{Block, Carrier, Plane, C};
    let l = 12usize;
    let h: f64 = 2.0 / 512.0;
    let zero = 3.543173e-13; // the record's zero bar: 100 x G0's floor 3.543173e-15 (KEYSTONE1_READ.md)
    let subs = Carrier::Vc { start: 0 }.subs();
    let plane = Plane { c: 0.0, d: 3.0 };
    let modes: Vec<[f64; 3]> = (0..l * l * l)
        .map(|i| mode_k(i, l))
        .filter(|k| {
            let q = beat_from_n(&subs, *k, 0.0);
            dot3([q[1], q[2], q[3]], [q[1], q[2], q[3]]).sqrt() > CONE_BAR
        })
        .collect();
    let m3 = 2 * l / 3;
    let sigma0 = plane.sigma(&subs, 0, 0, l);
    let read_class = ((2.0 * sigma0).round() as i64).rem_euclid(3) as usize;
    // the Kraus pairs depend only on sigma and the width: built once per distinct (sigma, h), shared by every mode
    let proto = Block::new(l, [0.1, 0.2, 0.3], subs.clone(), 0, moving_read::diag());
    let dim = proto.dim();
    let sn = one_read::pauli_dot(moving_read::diag());
    let mut cache: std::collections::BTreeMap<(u64, u64), [CMat; 2]> = std::collections::BTreeMap::new();
    for b in 0..512 {
        let sg = plane.sigma(&subs, 0, b, l);
        for hh in [h, h / 2.0] {
            cache.entry((sg.to_bits(), hh.to_bits())).or_insert_with(|| {
                let phi = proto.phi(sg);
                let mut a_on = CMat::zeros(dim);
                for i in 0..phi.len() {
                    for j in 0..phi.len() {
                        let pij = phi[i] * phi[j].conj();
                        for s in 0..2 {
                            for t in 0..2 {
                                let v = sn.at(s, t);
                                a_on.set(2 * i + s, 2 * j + t, [pij.re * v[0] - pij.im * v[1], pij.re * v[1] + pij.im * v[0]]);
                            }
                        }
                    }
                }
                one_read::kraus(&a_on, 2.0 * (-hh).exp() - 1.0).expect("kraus refused channel (a)'s generator")
            });
        }
    }
    println!("=== G4: AS1 at L = 12, place 0, d = +3, channel (a) through kraus(P_on s_n, 2 e^-h - 1); {} distinct Kraus pairs", cache.len());
    let fid_series = |blk: &Block, psi: &[C], hh: f64| -> Vec<f64> {
        let mut rho = blk.pure_vec(psi);
        let mut out = Vec::with_capacity(512);
        for b in 0..512 {
            let sg = plane.sigma(&blk.subs, blk.place, b, blk.l);
            let k = &cache[&(sg.to_bits(), hh.to_bits())];
            let r = CMat { n: dim, a: rho.iter().map(|c| [c.re, c.im]).collect() };
            let r = one_read::apply(k, &r);
            rho = r.a.iter().map(|x| C::new(x[0], x[1])).collect();
            blk.walk(&mut rho);
            out.push(blk.fidelity_vec(&rho, psi));
        }
        out
    };
    let res = par_map(&modes, TH, |k| {
        let blk = Block::new(l, *k, subs.clone(), 0, moving_read::diag());
        let u = blk.band_plus().unwrap();
        let mut out = [0.0f64; 3];
        for lc in 0..3 {
            let mut psi = vec![C::ZERO; blk.dim()];
            for r in 0..3 {
                let ph = C::cis(-2.0 * PI / 3.0 * (lc * r) as f64);
                let qi = (r * m3) % blk.qs.len();
                psi[2 * qi] += ph * u[0];
                psi[2 * qi + 1] += ph * u[1];
            }
            let nn = moving_read::vnorm(&psi);
            for x in psi.iter_mut() {
                *x = x.scale(1.0 / nn);
            }
            let g_h = moving_read::rate_fit(&fid_series(&blk, &psi, h), 64, 512);
            let g_h2 = moving_read::rate_fit(&fid_series(&blk, &psi, h / 2.0), 64, 512);
            out[lc] = (4.0 * g_h2 - g_h) / h;
        }
        out
    });
    let (mut n_one, mut gmin, mut gmax, mut zmax) = (0usize, f64::INFINITY, 0.0f64, 0.0f64);
    for r in &res {
        let others: Vec<f64> = (0..3).filter(|c| *c != read_class).map(|c| r[c]).collect();
        let main = r[read_class];
        if main > zero && others.iter().all(|x| x.abs() <= zero) && (others[0] - others[1]).abs() <= zero {
            n_one += 1;
        }
        gmin = gmin.min(main);
        gmax = gmax.max(main);
        zmax = zmax.max(others[0].abs()).max(others[1].abs());
    }
    println!("  modes off the cone {}; the read's class {}", modes.len(), read_class);
    println!("  AS1 (iii) through kraus: (Gamma, 0, 0) on {} of {}; Gamma_1 in [{:.9e}, {:.9e}]; largest |Gamma| of the other two classes {:.3e}", n_one, modes.len(), gmin, gmax, zmax);
    println!("  banked: 1296 of 1296; Gamma_1 1.194707e-1 (printed to 7 figures; stake G4 bar 5e-8 absolute); others at most 3.248e-13 (bar 3.543e-13)");
    println!("  |Gamma_1 - 1.194707e-1|: {:.3e} to {:.3e}", (gmin - 1.194707e-1).abs(), (gmax - 1.194707e-1).abs());
}

/// WC amendment 1's binding of its `k` lists: FNV-1a 64 over the f64 bits (little-endian bytes) of NODES45's and HELD108's `k`
/// triples in state order.
fn kdigest() {
    let fnv = |ks: &[[f64; 3]]| -> u64 {
        let mut h: u64 = 0xcbf29ce484222325;
        for k in ks {
            for x in k {
                for b in x.to_bits().to_le_bytes() {
                    h ^= b as u64;
                    h = h.wrapping_mul(0x100000001b3);
                }
            }
        }
        h
    };
    let mut n45 = nodes();
    let dirs = [[1.0, 0.0, 0.0], [1.0 / 2f64.sqrt(), 1.0 / 2f64.sqrt(), 0.0], [1.0 / 3f64.sqrt(); 3]];
    for e in dirs {
        for q in [0.05, 0.1, 0.2] {
            n45.push(e.map(|x| x * q));
        }
    }
    let h108: Vec<[f64; 3]> = held_list(32, Plant::None, TH).iter().map(|m| m.k).collect();
    println!("NODES45 k digest {:016x} ({} triples); HELD108 k digest {:016x} ({} triples)", fnv(&n45), n45.len(), fnv(&h108), h108.len());
}

fn records() {
    let u = f64::EPSILON / 2.0;
    let ef = 32.0 * u; // one application of either form: per component, relative to max |f| (section 2 of amendment 1)
    let s3 = 3f64.sqrt();
    println!("=== G1, RENT-CUT-1 (HALF16, place 0, delta = h = 0.02, a = 0.01): banked rho_ss 0.113704892949, rent/rho 0.07873, half 41, tenth 153, hundredth 340");
    let lat = Lattice::HalfOffset16;
    let inst = rent_run(lat, Reads::One(Place(0.0)), None, 0.01, 0.01, 0.0);
    println!("  instrument (rent_run): rho_ss {:.15e} rent/rho {:.12e} half {:?} tenth {:?} hundredth {:?}", inst.rho_ss, inst.rent_frac(), inst.fall_to(0.5), inst.fall_to(0.1), inst.fall_to(0.01));
    let rows = [(Form::Carrier, "carrier form (apply_flavour)"), (Form::Operator, "operator form (bloch)"), (Form::OperatorWidthPlant, "plant: operator form, width off by 1e-9")];
    let mut got = vec![];
    for (fm, name) in rows {
        let r = rentcut(fm);
        println!("  {}: rho_ss {:.15e} rent/rho {:.12e} half {} tenth {} hundredth {}", name, r.0, r.1, r.2, r.3, r.4);
        got.push(r);
    }
    let a = 0.01;
    let b_rho = s3 * ef / a;
    let b_frac = s3 * ef * (1.0 + got[0].1 / a) / got[0].0;
    println!("  derived bound, operator against carrier: |d rho_ss| <= sqrt3 E/a = {:.3e}; |d rent/rho| <= sqrt3 E (1 + r/a)/rho = {:.3e} (E = 32 u)", b_rho, b_frac);
    println!("  operator - carrier: rho_ss {:.3e}, rent/rho {:.3e}; plant - carrier: rho_ss {:.3e}, rent/rho {:.3e}", (got[1].0 - got[0].0).abs(), (got[1].1 - got[0].1).abs(), (got[2].0 - got[0].0).abs(), (got[2].1 - got[0].1).abs());

    println!("=== G1, HELD-READS-1's thirds (HALF16, T = 256, 512, 1024, three-point): banked F(5) = 0.333334, F(10) = 0.666666");
    let (_, f5i) = shares(Place(5.0), NO_DRIVE, &[256, 512, 1024], TH);
    let (_, f10i) = shares(Place(10.0), NO_DRIVE, &[256, 512, 1024], TH);
    println!("  instrument (shares): F(5) {:.12} F(10) {:.12}", f5i, f10i);
    let mut th3 = vec![];
    for (fm, name) in rows {
        let r = thirds(fm);
        println!("  {}: F(5) {:.12} F(10) {:.12} (D(15) {:.9e})", name, r.0, r.1, r.2);
        th3.push(r);
    }
    let dd = 2.0 * s3 * ef * (256f64.powi(2) / 3.0 + 2.0 * 512f64.powi(2) + 8.0 / 3.0 * 1024f64.powi(2));
    let d15 = th3[0].2.abs();
    let bf5 = (dd + th3[0].0.abs() * dd) / d15;
    let bf10 = (dd + th3[0].1.abs() * dd) / d15;
    println!("  derived bound: |d D| <= 2 sqrt3 E (T1^2/3 + 2 T2^2 + 8/3 T3^2) = {:.3e}; |d F(5)| <= {:.3e}, |d F(10)| <= {:.3e}", dd, bf5, bf10);
    println!("  operator - carrier: F(5) {:.3e} F(10) {:.3e}; plant - carrier: F(5) {:.3e} F(10) {:.3e}", (th3[1].0 - th3[0].0).abs(), (th3[1].1 - th3[0].1).abs(), (th3[2].0 - th3[0].0).abs(), (th3[2].1 - th3[0].1).abs());

    println!("=== G5, NODES-READ-1 at its standing point (chi = 60 deg, delta = 3/512, h = 2/512): banked Gamma by G");
    let banked = [(3.5, 4.8895e-3), (4.857980, 4.8863e-3), (7.5, 4.8843e-3), (8.0, 4.8841e-3), (16.0, 4.8831e-3), (18.0, 4.8831e-3), (23.725613, 4.8830e-3), (24.0, 4.8830e-3)];
    let ks = nodes();
    let (delta, h) = (3.0 / 512.0, 2.0 / 512.0);
    let gs: Vec<f64> = ks.iter().map(|k| gvec(*k).iter().sum::<f64>()).collect();
    let bnode = 2.0 * s3 * ef;
    let (mut wo, mut wp, mut wb) = (0.0f64, 0.0f64, 0.0f64);
    for (gb, gam) in banked {
        let i = (0..36).find(|&i| (gs[i] - gb).abs() < 1e-5).unwrap();
        let (c, o, p) = (node_rate(Form::Carrier, ks[i], delta, h), node_rate(Form::Operator, ks[i], delta, h), node_rate(Form::OperatorWidthPlant, ks[i], delta, h));
        let ex = gamma(delta * gs[i], h, 0.75);
        wo = wo.max((o - c).abs());
        wp = wp.max((p - c).abs());
        wb = wb.max(((o - gam) / gam).abs());
        println!("  G = {:>9.6}: banked {:.4e}; exact cubic {:.10e}; carrier {:.10e}; operator {:.10e} (|op - carrier| {:.2e}); plant {:.10e}", gs[i], gam, ex, c, o, (o - c).abs(), p);
    }
    let origin = node_rate(Form::Operator, ks[0], delta, h);
    println!("  origin (G = {:.1e}): operator rate {:.3e}, carrier rate {:.3e}", gs[0], origin, node_rate(Form::Carrier, ks[0], delta, h));
    let dirs = [[1.0, 0.0, 0.0], [1.0 / 2f64.sqrt(), 1.0 / 2f64.sqrt(), 0.0], [1.0 / 3f64.sqrt(); 3]];
    let mut line = String::new();
    let mut g05 = vec![];
    for e in dirs {
        let at = |q: f64| node_rate(Form::Operator, e.map(|x| x * q), delta, h);
        let (r1, r2) = (at(0.1), at(0.05));
        g05.push(r2);
        line += &format!(" {:.4}", r1 / r2);
    }
    let mean = g05.iter().sum::<f64>() / 3.0;
    let spread = (g05.iter().cloned().fold(f64::MIN, f64::max) - g05.iter().cloned().fold(f64::MAX, f64::min)) / mean;
    let min35 = (1..36).map(|i| node_rate(Form::Operator, ks[i], delta, h)).fold(f64::INFINITY, f64::min);
    println!("  operator form: N1 nodes with G < 1e-12: {}; N3 smallest of 35 over the q = 0.05 mean {:.1} (banked 3705.7, bar > 700); N4 ratios{} (banked 15.977 16.002 16.010, bar [15, 17]); N5 spread {:.2e} (banked 6.9e-4, bar < 2.1e-3)",
        gs.iter().filter(|g| **g < 1e-12).count(), min35 / mean, line, spread);
    println!("  derived bound on a node rate, operator against carrier: 2 sqrt3 E = {:.3e}; worst |op - carrier| {:.3e}; worst |plant - carrier| {:.3e}; worst |op - banked|/banked {:.3e} (banked printed to 5 figures)", bnode, wo, wp, wb);
}

// plants
// =====================================================================================================================
fn plants() {
    println!("=== P2 the kept axis damped, diag(e, e, 0.97), at a mode that does not turn (f = n): loss per read");
    let n = chi_axis();
    let e = (-HREAD).exp();
    let clean = one_read::read_bloch(&one_read::bloch(n, e), n);
    let clean_loss = -(dot3(clean, n)).ln();
    println!("  shared read: f . n after one read {:.17}, rate {:.3e} per read (G7's bar 1e-15); plant: rate {:.6} per read (lands at 0.0305)", dot3(clean, n), clean_loss.abs(), -(0.97f64).ln());

    println!("=== P3 the pump substituted for the read: the image of f = 0");
    let z = one_read::read_bloch(&one_read::bloch(n, e), [0.0; 3]);
    let pz = n.map(|x| 0.01 * x);
    println!("  shared read sends 0 to |.| = {:.1e}; the plant (a = 0.01) sends it to |a n| = {:.6} (lands at 0.01): G0 (i) red by {:.6}", dot3(z, z).sqrt(), dot3(pz, pz).sqrt(), dot3(pz, pz).sqrt());

    println!("=== P5 floor 1's axis at chi = 61 deg in the gate path (HALF16, place 0, RENT-CUT-1's run)");
    let (r61, _) = held_at(axis(61.0 * PI / 180.0, 0.0));
    println!("  rho_ss at 61 deg {:.12}; off 0.113704892949 by {:.3e} (G1's bar 1e-12)", r61, (r61 - 0.113704892949).abs());

    println!("=== P6 the read one sub-step late: the lattice share at place 6, three-point on T = 256, 512, 1024");
    let (_d15, f6) = shares(Place(6.0), NO_DRIVE, &[256, 512, 1024], TH);
    println!("  F(6) = {:.6} (WORD-COST-2's plant (i): 0.3994) against G1's F(5) = 0.333334 within 2e-6: off by {:.4}", f6, (f6 - 0.333334).abs());

    println!("=== P9 WidthByPlace on the 108 held modes at the banked view (chi = 60 deg, s = 1), HELD-CHARGE-1's staked ladder");
    let list = held_list(32, Plant::None, TH);
    let ks: Vec<[f64; 3]> = list.iter().map(|m| m.k).collect();
    let pl: Vec<f64> = (1..=14).map(|p| p as f64).collect();
    let sh = share_modes(&ks, &pl, &Ladder::staked(), NO_DRIVE, chi_axis(), TH, Plant::WidthByPlace);
    let not_sh: Vec<usize> = (0..ks.len()).filter(|&m| !sh.shareable(m)).collect();
    let mean_abs = sh.d15.iter().map(|x| x.abs()).sum::<f64>() / ks.len() as f64;
    let big = not_sh.iter().filter(|&&m| sh.d15[m].abs() >= 0.01 * mean_abs).count();
    println!("  held modes {}; not shareable {}; of those with |D_k(15)| >= 1% of the mean |D|: {} (R2 (ii) fires when this is nonzero)", ks.len(), not_sh.len(), big);
    let tabs = dtable_modes(&ks[..4], &[], &[512, 1024, 2048, 4096], NO_DRIVE, chi_axis(), TH, Plant::WidthByPlace);
    for m in 0..4 {
        println!("  mode {}: D_k(15) at T = 512, 1024, 2048, 4096: {:.4e} {:.4e} {:.4e} {:.4e}", m, tabs[0][m][0], tabs[1][m][0], tabs[2][m][0], tabs[3][m][0]);
    }
    let clean = dtable_modes(&ks[..4], &[], &[512, 1024, 2048, 4096], NO_DRIVE, chi_axis(), TH, Plant::None);
    for m in 0..4 {
        println!("  mode {} clean: D_k(15) at T = 512, 1024, 2048, 4096: {:.4e} {:.4e} {:.4e} {:.4e}", m, clean[0][m][0], clean[1][m][0], clean[2][m][0], clean[3][m][0]);
    }
    println!("=== P4 is lane R's (Gamma_1 at L = 12); not run here");
}

// =====================================================================================================================
// For amendment 2: G5's origin row (N2) read through a beat map, as a tier builds it: three beats from the basis vectors, the read at
// place 0 in the carrier order (WC kind 0) or as the one matrix `bloch(n, e)` (WC kind 1), then fifteen turns by `delta x 0`.
// =====================================================================================================================
fn origin_map(kind: u8, n: [f64; 3], delta: f64, h: f64) -> M3 {
    let e = (-h).exp();
    let b = one_read::bloch(n, e);
    let mut m = [[0.0f64; 3]; 3];
    for j in 0..3 {
        let mut v = [0.0f64; 3];
        v[j] = 1.0;
        match kind {
            0 => one_read::apply_flavour(&mut v, &n, e),
            1 => v = one_read::read_bloch(&b, v),
            3 => {
                // plant A2-P5: the kept term n_q d grown by 2^-48 (the blind side of slowest_rate's bracket)
                let d = v[0] * n[0] + v[1] * n[1] + v[2] * n[2];
                let k = 1.0 + (2.0f64).powi(-48);
                for q in 0..3 {
                    v[q] = n[q] * (d * k) + e * (v[q] - n[q] * d);
                }
            }
            4 => {
                // plant A2-P4: kind 1's host-written B multiplied by (1 + 2^-45) entry by entry
                let k = 1.0 + (2.0f64).powi(-45);
                let bp = b.map(|r| r.map(|x| x * k));
                v = one_read::read_bloch(&bp, v);
            }
            _ => {
                // plant A2-P1: the kept term n_q d shrunk by 2^-48 (first term of read_vec's line only)
                let d = v[0] * n[0] + v[1] * n[1] + v[2] * n[2];
                let k = 1.0 - (2.0f64).powi(-48);
                for q in 0..3 {
                    v[q] = n[q] * (d * k) + e * (v[q] - n[q] * d);
                }
            }
        }
        for _s in 0..15 {
            let (sn, c) = (delta * 0.0f64).sin_cos();
            let (x, y) = (v[0], v[1]);
            v[0] = c * x - sn * y;
            v[1] = sn * x + c * y;
        }
        for i in 0..3 {
            m[i][j] = v[i];
        }
    }
    m
}

fn amend2_plants() {
    let u = (2.0f64).powi(-53);
    println!("=== amendment 2, plants A2-P5 (kind 0, kept term grown by 2^-48) and A2-P4 (kind 1, B x (1 + 2^-45)) at the origin");
    let (mut p5min, mut p5max, mut p5g, mut p4min, mut p4max, mut bmax): (f64, f64, f64, f64, f64, f64) = (f64::INFINITY, 0.0, 0.0, f64::INFINITY, 0.0, 0.0);
    let mut pts: Vec<(f64, f64)> = vec![(60.0, 2.0 / 512.0)];
    for d in [7.0, 22.0, 37.0, 52.0, 67.0, 83.0, 89.5] {
        for hh in [3.0 / 512.0, 5.0 / 512.0] {
            pts.push((d, hh));
        }
    }
    for (d, h) in pts {
        let chi = d * PI / 180.0;
        let n = [chi.sin(), 0.0, chi.cos()];
        let nn = dd_add(dd_mul((n[0], 0.0), (n[0], 0.0)), dd_mul((n[2], 0.0), (n[2], 0.0)));
        let kq = |m: M3| -> (f64, f64) {
            let mut dm = m;
            for i in 0..3 {
                dm[i][i] -= 1.0;
            }
            let mut rq: Dd = (0.0, 0.0);
            for i in 0..3 {
                for j in 0..3 {
                    rq = dd_add(rq, dd_mul(dd_mul((n[i], 0.0), (n[j], 0.0)), (dm[i][j], 0.0)));
                }
            }
            (2.0 * ((rq.0 + rq.1) / (nn.0 + nn.1)).abs(), slowest_rate(&dm))
        };
        let (k5, g5) = kq(origin_map(3, n, 1.5 * h, h));
        let (k4, _) = kq(origin_map(4, n, 1.5 * h, h));
        let bb = one_read::bloch(n, (-h).exp());
        bmax = bmax.max(bb.iter().flatten().map(|x| (x * (1.0 + (2.0f64).powi(-45))).abs()).fold(0.0, f64::max));
        p5min = p5min.min(k5 / (6.0 * u));
        p5max = p5max.max(k5 / (6.0 * u));
        p5g = p5g.max(g5.abs());
        p4min = p4min.min(k4 / (129.0 * u));
        p4max = p4max.max(k4 / (129.0 * u));
        println!("  {:>5.1} deg, h = {}/512: A2-P5 K {:.3e} ({:.2} x 6 u), Gamma {:+.3e}; A2-P4 K {:.3e} ({:.2} x 129 u)", d, h * 512.0, k5, k5 / (6.0 * u), g5, k4, k4 / (129.0 * u));
    }
    println!("  A2-P5: K at {:.2} to {:.2} x 6 u; largest |Gamma| {:.3e} (the bracket's end where mu > 0)", p5min, p5max, p5g);
    println!("  A2-P4: K at {:.2} to {:.2} x 129 u; largest |entry| of the planted B {:.9}", p4min, p4max, bmax);
}

fn amend2() {
    let u = (2.0f64).powi(-53);
    println!("=== amendment 2 (a): G5's origin rate (NODES-READ-1's N2) through a beat map; u = 2^-53 = {:.4e}; bar 6 u = {:.4e}", u, 6.0 * u);
    println!("  the row's read: K = 2 |n^T D n| / (n.n) in double-double from D's bits (the kept eigenvalue to first order, either sign), and Gamma = slowest_rate(D)");
    println!("  derived bound, kind 0: K <= 2 [(1 + 6 a b + beta (a^2 + b^2)) u + beta |1 - n.n|] (a = n0^2, b = n2^2), bar 6 u; kind 1: K <= 2 [2 E + beta |1 - n.n|], E = 32 u, bar 129 u = {:.4e}", 129.0 * u);
    let mut pts: Vec<(f64, f64, &str)> = vec![(60.0, 2.0 / 512.0, "record's point")];
    for d in [7.0, 22.0, 37.0, 52.0, 67.0, 83.0, 89.5] {
        for hh in [3.0 / 512.0, 5.0 / 512.0] {
            pts.push((d, hh, "off the grid"));
        }
    }
    let (mut worst_c, mut worst_ratio_bound, mut worst_entry, mut least_plant, mut worst_k1): (f64, f64, f64, f64, f64) = (0.0, 0.0, 0.0, f64::INFINITY, 0.0);
    for (d, h, tag) in pts {
        let chi = d * PI / 180.0;
        let n = [chi.sin(), 0.0, chi.cos()];
        let delta = 1.5 * h;
        let e = (-h).exp();
        let beta = 1.0 - e;
        let (a, b) = (n[0] * n[0], n[2] * n[2]);
        // |1 - n.n| in double-double from the bits
        let nn = dd_add(dd_mul((n[0], 0.0), (n[0], 0.0)), dd_mul((n[2], 0.0), (n[2], 0.0)));
        let dn = dd_add(nn, (-1.0, 0.0));
        let bound = 2.0 * ((1.0 + 6.0 * a * b + beta * (a * a + b * b)) * u + beta * (dn.0 + dn.1).abs());
        // the f64 dot in the kernel's order: (n0 n0 + 0 * 0) + n2 n2
        let dot = (n[0] * n[0] + n[1] * n[1]) + n[2] * n[2];
        let mut line = format!("  {:>5.1} deg, h = {}/512, {}: beta {:.6e}; n.n (f64, kernel order) == 1: {}; bound {:.3e} ({:.2} u)", d, h * 512.0, tag, beta, dot == 1.0, bound, bound / u);
        for kind in 0..3u8 {
            let m = origin_map(kind, n, delta, h);
            let mut dmat = m;
            for i in 0..3 {
                dmat[i][i] -= 1.0;
            }
            let rate = slowest_rate(&dmat);
            // the kept eigenvalue's first-order value n^T D n / |n|^2, in double-double
            let mut rq: Dd = (0.0, 0.0);
            for i in 0..3 {
                for j in 0..3 {
                    rq = dd_add(rq, dd_mul(dd_mul((n[i], 0.0), (n[j], 0.0)), (dmat[i][j], 0.0)));
                }
            }
            let mu = (rq.0 + rq.1) / (nn.0 + nn.1);
            if kind == 0 {
                // entries against the exact map e I + (1 - e) n n^T built from the bits, in double-double
                let mut emax: f64 = 0.0;
                for i in 0..3 {
                    for j in 0..3 {
                        let nij = dd_mul((n[i], 0.0), (n[j], 0.0));
                        let ex = dd_add(dd_mul((beta, 0.0), nij), (if i == j { e } else { 0.0 }, 0.0));
                        // (1 - e) n n^T + e I: beta = 1 - e is exact in f64 (Sterbenz)
                        let diff = dd_add((m[i][j], 0.0), dd_neg(ex));
                        emax = emax.max((diff.0 + diff.1).abs());
                    }
                }
                worst_entry = worst_entry.max(emax / u);
                worst_c = worst_c.max((2.0 * mu).abs().max(rate.abs()));
                worst_ratio_bound = worst_ratio_bound.max(bound / (6.0 * u));
                line += &format!("\n      kind 0 (carrier order): K {:.3e} ({:.3} of 6 u, mu {:+.3e}); Gamma {:+.3e}; largest entry error {:.2} u", (2.0 * mu).abs(), (2.0 * mu).abs() / (6.0 * u), mu, rate, emax / u);
            } else if kind == 1 {
                worst_k1 = worst_k1.max((2.0 * mu).abs().max(rate.abs()));
                line += &format!("\n      kind 1 (bloch matrix):  K {:.3e} ({:.4} of 129 u, mu {:+.3e}); Gamma {:+.3e}", (2.0 * mu).abs(), (2.0 * mu).abs() / (129.0 * u), mu, rate);
            } else {
                least_plant = least_plant.min((2.0 * mu).abs().min(rate.abs()) / (6.0 * u));
                line += &format!("\n      plant A2-P1 (kept term x (1 - 2^-48)): K {:.3e} = {:.2} x the bar 6 u; Gamma {:+.3e} = {:.2} x", (2.0 * mu).abs(), (2.0 * mu).abs() / (6.0 * u), rate, rate.abs() / (6.0 * u));
            }
        }
        println!("{}", line);
    }
    println!("  kind 0: worst of K and |Gamma| {:.3e} = {:.3} of 6 u; worst derived bound {:.3} of 6 u; worst entry error {:.2} u", worst_c, worst_c / (6.0 * u), worst_ratio_bound, worst_entry);
    println!("  kind 1: worst of K and |Gamma| {:.3e} = {:.4} of 129 u", worst_k1, worst_k1 / (129.0 * u));
    println!("  plant A2-P1: K and Gamma land at least {:.2} x the bar 6 u", least_plant);
    println!("  slowest_rate's bracket ends at +1e-300: where mu > 0 its Gamma reads 1.556e-60 (the bracket's end), so K is read beside it");
    println!("  the six grid angles, the f64 dot in the kernel's order (no rate read):");
    for d in GRID_CHI_DEG {
        let chi = d * PI / 180.0;
        let n = [chi.sin(), 0.0, chi.cos()];
        println!("    {:>4.0} deg: (n0 n0 + 0 0) + n2 n2 == 1.0: {}", d, (n[0] * n[0] + n[1] * n[1]) + n[2] * n[2] == 1.0);
    }
}

// =====================================================================================================================
// For amendment 2, section 5: G4 through the instrument's order (Block::read, Channel::A) and through kraus side by side at AS1's
// point, the derived operator-against-instrument bound computed per mode from the operator form's own series, plant A2-P2 (the
// operator form's width h (1 + 1e-6)) and plant A2-P3 (an untouched class's residue lifted to twice the allowance)
// =====================================================================================================================
fn g4amend2() {
    use moving_read::{Block, Carrier, Plane, C};
    let u = f64::EPSILON / 2.0;
    let l = 12usize;
    let h: f64 = 2.0 / 512.0;
    let zero = 3.543173e-13;
    let er = 256.0 * u; // one application of either form, Frobenius, per unit ||rho||_F (amendment 2, section 5)
    let subs = Carrier::Vc { start: 0 }.subs();
    let plane = Plane { c: 0.0, d: 3.0 };
    let modes: Vec<[f64; 3]> = (0..l * l * l)
        .map(|i| mode_k(i, l))
        .filter(|k| {
            let q = beat_from_n(&subs, *k, 0.0);
            dot3([q[1], q[2], q[3]], [q[1], q[2], q[3]]).sqrt() > CONE_BAR
        })
        .collect();
    let m3 = 2 * l / 3;
    let sigma0 = plane.sigma(&subs, 0, 0, l);
    let read_class = ((2.0 * sigma0).round() as i64).rem_euclid(3) as usize;
    let proto = Block::new(l, [0.1, 0.2, 0.3], subs.clone(), 0, moving_read::diag());
    let dim = proto.dim();
    let sn = one_read::pauli_dot(moving_read::diag());
    let mut cache: std::collections::BTreeMap<(u64, u64), [CMat; 2]> = std::collections::BTreeMap::new();
    for b in 0..512 {
        let sg = plane.sigma(&subs, 0, b, l);
        for hh in [h, h / 2.0, h * (1.0 + 1e-6), h / 2.0 * (1.0 + 1e-6)] {
            cache.entry((sg.to_bits(), hh.to_bits())).or_insert_with(|| {
                let phi = proto.phi(sg);
                let mut a_on = CMat::zeros(dim);
                for i in 0..phi.len() {
                    for j in 0..phi.len() {
                        let pij = phi[i] * phi[j].conj();
                        for s in 0..2 {
                            for t in 0..2 {
                                let v = sn.at(s, t);
                                a_on.set(2 * i + s, 2 * j + t, [pij.re * v[0] - pij.im * v[1], pij.re * v[1] + pij.im * v[0]]);
                            }
                        }
                    }
                }
                one_read::kraus(&a_on, 2.0 * (-hh).exp() - 1.0).expect("kraus refused channel (a)'s generator")
            });
        }
    }
    println!("=== amendment 2, section 5: G4 at AS1's point (L = 12, place 0, d = +3), dim {}, {} sites; E_R = 256 u = {:.3e}", dim, dim / 2, er);
    let op_series = |blk: &Block, psi: &[C], hh: f64| -> Vec<f64> {
        let mut rho = blk.pure_vec(psi);
        let mut out = Vec::with_capacity(512);
        for b in 0..512 {
            let sg = plane.sigma(&blk.subs, blk.place, b, blk.l);
            let k = &cache[&(sg.to_bits(), hh.to_bits())];
            let r = CMat { n: dim, a: rho.iter().map(|c| [c.re, c.im]).collect() };
            let r = one_read::apply(k, &r);
            rho = r.a.iter().map(|x| C::new(x[0], x[1])).collect();
            blk.walk(&mut rho);
            out.push(blk.fidelity_vec(&rho, psi));
        }
        out
    };
    // the fit's bound from a series: e_G = sum_t |w_t| t E_R / (F_t - t E_R), t = 64 .. 512
    let eg = |f: &[f64]| -> f64 {
        let n = 449.0;
        let (sx, sxx): (f64, f64) = (64..=512).fold((0.0, 0.0), |a, t| (a.0 + t as f64, a.1 + (t * t) as f64));
        let den = n * sxx - sx * sx;
        (64..=512usize).map(|t| {
            let w = ((n * t as f64 - sx) / den).abs();
            let d = t as f64 * er;
            assert!(f[t - 1] > d, "series too small for the bound");
            w * d / (f[t - 1] - d)
        }).sum()
    };
    // per mode: [class] -> (instrument first, operator first, plant first, bound on |op - instrument|)
    let res = par_map(&modes, TH, |k| {
        let blk = Block::new(l, *k, subs.clone(), 0, moving_read::diag());
        let uu = blk.band_plus().unwrap();
        let mut out = [[0.0f64; 4]; 3];
        for lc in 0..3 {
            let mut psi = vec![C::ZERO; blk.dim()];
            for r in 0..3 {
                let ph = C::cis(-2.0 * PI / 3.0 * (lc * r) as f64);
                let qi = (r * m3) % blk.qs.len();
                psi[2 * qi] += ph * uu[0];
                psi[2 * qi + 1] += ph * uu[1];
            }
            let nn = moving_read::vnorm(&psi);
            for x in psi.iter_mut() {
                *x = x.scale(1.0 / nn);
            }
            let ins = moving_read::rates(&blk, &psi, moving_read::Channel::A, plane, h);
            let (s1, s2) = (op_series(&blk, &psi, h), op_series(&blk, &psi, h / 2.0));
            let (g1, g2) = (moving_read::rate_fit(&s1, 64, 512), moving_read::rate_fit(&s2, 64, 512));
            let (p1, p2) = (moving_read::rate_fit(&op_series(&blk, &psi, h * (1.0 + 1e-6)), 64, 512), moving_read::rate_fit(&op_series(&blk, &psi, h / 2.0 * (1.0 + 1e-6)), 64, 512));
            out[lc] = [ins.first, (4.0 * g2 - g1) / h, (4.0 * p2 - p1) / h, (4.0 * eg(&s2) + eg(&s1)) / h];
        }
        out
    });
    let mut w = [0.0f64; 8]; // max |op-ins| read class, max bound read class, max |op-ins| zero classes, max bound zero classes, zero max ins, zero max op, plant shift min, plant shift / bound min
    w[6] = f64::INFINITY;
    w[7] = f64::INFINITY;
    let (mut gmin_i, mut gmax_i, mut gmin_o, mut gmax_o) = (f64::INFINITY, 0.0f64, f64::INFINITY, 0.0f64);
    let (mut n_ins, mut n_op, mut n_plant3) = (0usize, 0usize, 0usize);
    let allowance = zero; // on the referee the row stays as frozen
    for r in &res {
        let count = |v: [f64; 3]| {
            let others: Vec<f64> = (0..3).filter(|c| *c != read_class).map(|c| v[c]).collect();
            v[read_class] > zero && others.iter().all(|x| x.abs() <= zero) && (others[0] - others[1]).abs() <= zero
        };
        let ins = [r[0][0], r[1][0], r[2][0]];
        let op = [r[0][1], r[1][1], r[2][1]];
        n_ins += count(ins) as usize;
        n_op += count(op) as usize;
        // plant A2-P3: the first untouched class's residue lifted to twice the allowance
        let mut pl = ins;
        let zc = (0..3).find(|c| *c != read_class).unwrap();
        pl[zc] = pl[zc] + 2.0 * allowance;
        n_plant3 += count(pl) as usize;
        for c in 0..3 {
            let d = (r[c][1] - r[c][0]).abs();
            if c == read_class {
                w[0] = w[0].max(d);
                w[1] = w[1].max(r[c][3]);
                let shift = (r[c][2] - r[c][1]).abs();
                w[6] = w[6].min(shift);
                w[7] = w[7].min(shift / r[c][3]);
            } else {
                w[2] = w[2].max(d);
                w[3] = w[3].max(r[c][3]);
                w[4] = w[4].max(r[c][0].abs());
                w[5] = w[5].max(r[c][1].abs());
            }
        }
        gmin_i = gmin_i.min(ins[read_class]);
        gmax_i = gmax_i.max(ins[read_class]);
        gmin_o = gmin_o.min(op[read_class]);
        gmax_o = gmax_o.max(op[read_class]);
    }
    println!("  modes off the cone {}; the read's class {}", modes.len(), read_class);
    println!("  instrument (Block::read, Channel::A): (Gamma, 0, 0) on {} of {}; Gamma_1 in [{:.9e}, {:.9e}]; untouched classes at most {:.3e} ({:.3} of the zero bar)", n_ins, modes.len(), gmin_i, gmax_i, w[4], w[4] / zero);
    println!("  operator (kraus):                     (Gamma, 0, 0) on {} of {}; Gamma_1 in [{:.9e}, {:.9e}]; untouched classes at most {:.3e} ({:.3} of the zero bar)", n_op, modes.len(), gmin_o, gmax_o, w[5], w[5] / zero);
    println!("  Gamma_1 against banked 1.194707e-1: instrument {:.3e}, operator {:.3e}", (gmax_i - 1.194707e-1).abs().max((gmin_i - 1.194707e-1).abs()), (gmax_o - 1.194707e-1).abs().max((gmin_o - 1.194707e-1).abs()));
    println!("  read class: largest |op - instrument| {:.3e}; largest derived bound e_first {:.3e} (ratio {:.2e})", w[0], w[1], w[0] / w[1]);
    println!("  untouched classes: largest |op - instrument| {:.3e}; largest derived bound {:.3e}", w[2], w[3]);
    println!("  plant A2-P2 (operator width h (1 + 1e-6)): Gamma_1 moves at least {:.3e} on every mode, at least {:.1} x its bound; against banked + bound: {}", w[6], w[7], if w[6] > 5e-8 + w[1] { "red" } else { "green" });
    println!("  plant A2-P3 (an untouched class + 2 x 3.543e-13, on the instrument's rates): (Gamma, 0, 0) on {} of {}", n_plant3, modes.len());
}

// =====================================================================================================================
// RUN_PLAN harnesses (conformance/omega/one_read1/RUN_PLAN.md): the referee's side of floors 1, 4 and 5's sweep rows, one grid point
// per call. A point on the stake's staked grid (section 7), a section 8 point or a gate edge is refused without `--staked`: no staked
// row is read before its tier is certified.
// =====================================================================================================================
fn staked_ok() -> bool {
    std::env::args().any(|a| a == "--staked")
}
fn in_set(x: f64, set: &[f64]) -> bool {
    set.iter().any(|v| x == *v)
}
fn refuse_on_grid(name: &str, on: bool) {
    if on && !staked_ok() {
        eprintln!("{}: the point is on the stake's grid, a section 8 point or a gate edge; refused without --staked (RUN_PLAN.md)", name);
        std::process::exit(3);
    }
}
fn arg_f(i: usize) -> f64 {
    std::env::args().nth(i).unwrap_or_else(|| panic!("argument {} missing", i)).parse().expect("a number")
}
const GRID_H1: [f64; 5] = [0.005, 0.01, 0.02, 0.04, 0.08];
const GRID_S: [f64; 3] = [0.5, 1.0, 2.0];

/// Section 8's upkeep (HALF16 place 0) and G7's origin row at one `(chi, h, delta, a)`, both forms.
fn upkeep_point(chi_deg: f64, h: f64, delta: f64, a: f64) {
    let n = axis(chi_deg.to_radians(), 0.0);
    println!("=== upkeep at chi = {} deg, h = {}, delta = {}, a = {} (HALF16, one read at place 0)", chi_deg, h, delta, a);
    let ks = half16_ks();
    for (form, name) in [(Form::Carrier, "carrier (apply_flavour)"), (Form::Operator, "operator (bloch)")] {
        let (rho, rr, half, tenth, hund) = upkeep_at(form, &ks, n, delta, h, a);
        let (orho, orr, _, _, _) = upkeep_at(form, &[[0.0, 0.0, 0.0]], n, delta, h, a);
        let orent = orr * orho;
        println!("  {}: rho_ss {:.16}; rent/rho_ss {:.14}; half, tenth, hundredth {}, {}, {}; the origin: rent {:.3e} (G7 bar 1e-15), |rho_ss - 1| {:.3e} (bar 1e-14)",
            name, rho, rr, half, tenth, hund, orent.abs(), (orho - 1.0).abs());
    }
}

/// HELD-CHARGE-1's shares with the width scaled by `s` (`p_modes_scaled`), on `share_modes`'s ladders and in its order.
struct ShS {
    d15: Vec<f64>,
    d15_1: Vec<f64>,
    f: Vec<Vec<f64>>,
    rem: Vec<Vec<f64>>,
}
fn share_scaled(ks: &[[f64; 3]], places: &[f64], n: [f64; 3], s: f64) -> ShS {
    let lad = Ladder::staked();
    let mut ts: Vec<usize> = lad.t1.iter().chain(lad.t2.iter()).cloned().collect();
    ts.sort();
    ts.dedup();
    let mut all = vec![0.0];
    all.extend_from_slice(places);
    all.push(15.0);
    let tabs: Vec<Vec<Vec<f64>>> = ts
        .iter()
        .map(|&t| {
            let p = p_modes_scaled(ks, &all, t, NO_DRIVE, n, s, TH);
            p.iter().map(|row| (1..all.len()).map(|i| t as f64 * (row[i] - row[0])).collect()).collect()
        })
        .collect();
    let at = |t: usize| ts.iter().position(|x| *x == t).unwrap();
    let np = places.len();
    let comb = |tl: &[usize], m: usize, pi: usize| -> f64 {
        let v: Vec<f64> = tl.iter().map(|&t| tabs[at(t)][m][pi]).collect();
        richardson(&v)
    };
    let nm = ks.len();
    let mut o = ShS { d15: vec![0.0; nm], d15_1: vec![0.0; nm], f: vec![vec![0.0; np]; nm], rem: vec![vec![0.0; np]; nm] };
    for m in 0..nm {
        o.d15[m] = comb(&lad.t2, m, np);
        o.d15_1[m] = comb(&lad.t1, m, np);
        for pi in 0..np {
            o.f[m][pi] = comb(&lad.t2, m, pi) / o.d15[m];
            o.rem[m][pi] = (o.f[m][pi] - comb(&lad.t1, m, pi) / o.d15_1[m]).abs();
        }
    }
    o
}

/// R2, G6 (e) and G7's `chi = 0` row at one `(axis, s)` on the 108 held modes, places 1 to 14. `selfcheck` also compares
/// `share_scaled` at `s = 1` with `share_modes` bit for bit.
fn share_point(n: [f64; 3], label: &str, s: f64, selfcheck: bool) {
    const BAR_WORDS: f64 = 2e-6; // HELD-CHARGE-1's G-THM: bar = max(2e-6, 10 rem)
    let list = held_list(32, Plant::None, TH);
    let ks: Vec<[f64; 3]> = list.iter().map(|h| h.k).collect();
    let pl: Vec<f64> = (1..=14).map(|p| p as f64).collect();
    let sh = share_scaled(&ks, &pl, n, s);
    println!("=== share at {}, s = {}: {} held modes, places 1 to 14, ladders 512..2048 and 1024..4096", label, s, ks.len());
    if selfcheck {
        assert!(s == 1.0, "the self-check is at s = 1");
        let r = share_modes(&ks, &pl, &Ladder::staked(), NO_DRIVE, n, TH, Plant::None);
        let mut diff = 0usize;
        for m in 0..ks.len() {
            diff += (r.d15[m].to_bits() != sh.d15[m].to_bits()) as usize + (r.d15_1[m].to_bits() != sh.d15_1[m].to_bits()) as usize;
            for pi in 0..pl.len() {
                diff += (r.f[m][pi].to_bits() != sh.f[m][pi].to_bits()) as usize + (r.rem[m][pi].to_bits() != sh.rem[m][pi].to_bits()) as usize;
            }
        }
        println!("  self-check: share_scaled at s = 1 against share_modes: {} of {} values differ in any bit", diff, ks.len() * (2 + 2 * pl.len()));
    }
    let mean_abs = sh.d15.iter().map(|x| x.abs()).sum::<f64>() / ks.len() as f64;
    let (mut n_share, mut n_edge, mut n_ii, mut n_i, mut worst) = (0usize, 0usize, 0usize, 0usize, 0.0f64);
    let mut shareable = vec![false; ks.len()];
    for (m, k) in ks.iter().enumerate() {
        if (sh.d15[m] - sh.d15_1[m]).abs() < sh.d15[m].abs() / 100.0 {
            shareable[m] = true;
            n_share += 1;
            let g = gvec(*k);
            let phi: f64 = g.iter().sum();
            let mut bad = false;
            for (pi, p) in pl.iter().enumerate() {
                let r = (sh.f[m][pi] - cum(&g, *p) / phi).abs() / BAR_WORDS.max(10.0 * sh.rem[m][pi]);
                worst = worst.max(r);
                bad |= r > 1.0;
            }
            n_i += bad as usize;
        } else if sh.d15[m].abs() < mean_abs / 100.0 {
            n_edge += 1;
        } else {
            n_ii += 1;
        }
    }
    let orbs = orbits(&list, sigma_cyc);
    let (mut no, mut w5, mut w10) = (0usize, 0.0f64, 0.0f64);
    for o in &orbs {
        if o.open || !o.members.iter().all(|&m| shareable[m]) {
            continue;
        }
        no += 1;
        let fo = |pi: usize| o.members.iter().map(|&m| sh.f[m][pi]).sum::<f64>() / o.members.len() as f64;
        w5 = w5.max((fo(4) - 1.0 / 3.0).abs());
        w10 = w10.max((fo(9) - 2.0 / 3.0).abs());
    }
    let dmax = sh.d15.iter().fold(0.0f64, |a, x| a.max(x.abs()));
    println!("  shareable {}; not shareable at the edge (|D_k(15)| below 1 % of the mean |D| {:.4e}) {}; R2 (ii) {}; R2 (i), shareable failing F_k = cum/Phi at max(2e-6, 10 rem): {} (worst ratio {:.3e})",
        n_share, mean_abs, n_edge, n_ii, n_i, worst);
    println!("  closed orbits all shareable {} of {}; per orbit |F_O(5) - 1/3| at most {:.3e}, |F_O(10) - 2/3| at most {:.3e}; largest |D_k(15)| {:.3e} (G7 at chi = 0: bar 1e-12)",
        no, orbs.len(), w5, w10, dmax);
}

/// Floor 4 at one point through the instrument order (`Block::read`, Channel::A), section 7's class sweep and section 8's campaign 131:
/// spin axis `n0`, width `h`, a width ramp `h_t = h (1 + eta t/512)`, the axis turned off `n0` by `eps t` per beat about
/// `w` (`(1, -1, 0)/sqrt 2`, or with `--turn 112` the control `(1, 1, -2)/sqrt 6`, ONE-READ-1 amendment 4), the plane's speed `d`. The rates are the record's (`rate_fit` 64..512 at `h` and `h/2`, first order by
/// Richardson). `nmodes` takes the first modes off the cone in index order (0 = all).
fn lane4_point(n0: [f64; 3], label: &str, h: f64, eta: f64, eps: f64, d: f64, nmodes: usize, w: [f64; 3]) {
    use moving_read::{Block, Carrier, Plane, C};
    let l = 12usize;
    let zero = 3.543173e-13;
    let subs = Carrier::Vc { start: 0 }.subs();
    let plane = Plane { c: 0.0, d };
    let mut modes: Vec<[f64; 3]> = (0..l * l * l)
        .map(|i| mode_k(i, l))
        .filter(|k| {
            let q = beat_from_n(&subs, *k, 0.0);
            dot3([q[1], q[2], q[3]], [q[1], q[2], q[3]]).sqrt() > CONE_BAR
        })
        .collect();
    if nmodes > 0 {
        modes.truncate(nmodes);
    }
    let m3 = 2 * l / 3;
    let turned = |t: usize| -> [f64; 3] {
        let th = eps * t as f64;
        let (sn, c) = th.sin_cos();
        let wxn = [w[1] * n0[2] - w[2] * n0[1], w[2] * n0[0] - w[0] * n0[2], w[0] * n0[1] - w[1] * n0[0]];
        let wd = dot3(w, n0);
        [0, 1, 2].map(|i| n0[i] * c + wxn[i] * sn + w[i] * wd * (1.0 - c))
    };
    println!("=== floor 4 at axis {}, h = {:e}, eta = {}, eps = {} about ({:.6}, {:.6}, {:.6}), d = {}: {} modes off the cone, L = 12, place 0, Channel::A (instrument order)", label, h, eta, eps, w[0], w[1], w[2], d, modes.len());
    let res = par_map(&modes, TH, |k| {
        let mut blk = Block::new(l, *k, subs.clone(), 0, n0);
        let u = blk.band_plus().unwrap();
        let mut out = [0.0f64; 3];
        for lc in 0..3 {
            let mut psi = vec![C::ZERO; blk.dim()];
            for r in 0..3 {
                let ph = C::cis(-2.0 * PI / 3.0 * (lc * r) as f64);
                let qi = (r * m3) % blk.qs.len();
                psi[2 * qi] += ph * u[0];
                psi[2 * qi + 1] += ph * u[1];
            }
            let nn = moving_read::vnorm(&psi);
            for x in psi.iter_mut() {
                *x = x.scale(1.0 / nn);
            }
            let mut series = |hh: f64| -> Vec<f64> {
                let mut rho = blk.pure_vec(&psi);
                let mut f = Vec::with_capacity(512);
                for b in 0..512 {
                    let nb = if eps == 0.0 { n0 } else { turned(b) };
                    blk.n_axis = nb;
                    blk.sn = moving_read::pauli_dot(nb);
                    let sigma = plane.sigma(&blk.subs, blk.place, b, blk.l);
                    let hb = if eta == 0.0 { hh } else { hh * (1.0 + eta * b as f64 / 512.0) };
                    blk.read(&mut rho, moving_read::Channel::A, sigma, hb);
                    blk.walk(&mut rho);
                    f.push(blk.fidelity_vec(&rho, &psi));
                }
                f
            };
            let g_h = moving_read::rate_fit(&series(h), 64, 512);
            let g_h2 = moving_read::rate_fit(&series(h / 2.0), 64, 512);
            out[lc] = (4.0 * g_h2 - g_h) / h;
        }
        out
    });
    let mut lo = [f64::INFINITY; 3];
    let mut hi = [0.0f64; 3];
    for r in &res {
        for c in 0..3 {
            lo[c] = lo[c].min(r[c].abs());
            hi[c] = hi[c].max(r[c].abs());
        }
    }
    let ncls: Vec<usize> = (0..3).map(|c| res.iter().filter(|r| (0..3).filter(|x| *x != c).all(|x| r[x].abs() <= zero) && r[c].abs() > zero).count()).collect();
    for c in 0..3 {
        println!("  class {}: |Gamma| in [{:.9e}, {:.9e}]; modes with this class alone above the zero bar 3.543e-13: {}", c, lo[c], hi[c], ncls[c]);
    }
}

fn axis_named(s: &str) -> ([f64; 3], &'static str) {
    let r3 = 3f64.sqrt();
    match s {
        "diag" => ([1.0 / r3, 1.0 / r3, 1.0 / r3], "(1,1,1)/sqrt3"),
        "e3" => ([0.0, 0.0, 1.0], "e_3"),
        "110" => ([std::f64::consts::FRAC_1_SQRT_2, std::f64::consts::FRAC_1_SQRT_2, 0.0], "(1,1,0)/sqrt2"),
        "122" => ([1.0 / 3.0, 2.0 / 3.0, 2.0 / 3.0], "(1,2,2)/3"),
        _ => panic!("axis: diag, e3, 110 or 122"),
    }
}

/// ONE-READ-1 amendment 4, item 4: G0 (iii) at `L = 12` (V-C, place 0, the diagonal axis), 200 drawn states, seed `0x0e_0e_ad_12`;
/// one application of Channel::A against `kraus(P_on s_n, 2 e^-h - 1)`, `|diff|_F / |rho|_F` against `B(n, h) = E_K(n, h) + 4 u`.
/// `plant`: A4-P1, `kraus`'s `c0` taken as `c0 + 1e-9` in the `kraus` copy only.
fn g0_l12(plant: bool) -> bool {
    use moving_read::{Block, Carrier};
    let u = f64::EPSILON / 2.0;
    let l = 12usize;
    let mut rng = Rng(0x0e_0e_ad_12);
    let n_axis = moving_read::diag();
    let sig_n = n_axis[2].abs() + (n_axis[0] * n_axis[0] + n_axis[1] * n_axis[1]).sqrt();
    let s2 = sig_n * sig_n;
    let subs = Carrier::Vc { start: 0 }.subs();
    let bound = |n: usize, h: f64| -> f64 {
        let g = 2f64.sqrt() * (n as f64 + 2.0) * u;
        let x = (-h).exp();
        let (c0, s1) = (1.0 - x.sqrt(), (1.0 - x).sqrt());
        2.0 * g * (1.0 + c0 * s2).powi(2) + 2.0 * g * s1 * s1 * s2 + 2.0 * c0 * s2 * (g + 12.0 * u) * (1.0 + c0 * s2) + 20.0 * u + 4.0 * u
    };
    let sn = one_read::pauli_dot(n_axis);
    let (mut worst, mut ratios, mut at_rec) = (0.0f64, Vec::new(), 0usize);
    let h_rec = 2.0 / 512.0;
    for draw in 0..200 {
        let k = [2.0 * PI * rng.next(), 2.0 * PI * rng.next(), 2.0 * PI * rng.next()];
        let sigma = (l as f64) * 3.0 * rng.next();
        let hd = 1.0 / 512.0 + 3.0 / 512.0 * rng.next();
        let h = if draw % 4 == 0 { at_rec += 1; h_rec } else { hd };
        let blk = Block::new(l, k, subs.clone(), 0, n_axis);
        let dim = blk.dim();
        let mut gm = CMat::zeros(dim);
        for v in gm.a.iter_mut() {
            *v = [rng.next() - 0.5, rng.next() - 0.5];
        }
        let mut rho = gm.mul(&gm.dag());
        let tr = rho.trace()[0];
        rho = rho.scale([1.0 / tr, 0.0]);
        let mut ra: Vec<moving_read::C> = rho.a.iter().map(|x| moving_read::C::new(x[0], x[1])).collect();
        blk.read(&mut ra, moving_read::Channel::A, sigma, h);
        let phi = blk.phi(sigma);
        let mut a_on = CMat::zeros(dim);
        for i in 0..phi.len() {
            for j in 0..phi.len() {
                let pij = phi[i] * phi[j].conj();
                for s in 0..2 {
                    for t in 0..2 {
                        let v = sn.at(s, t);
                        a_on.set(2 * i + s, 2 * j + t, [pij.re * v[0] - pij.im * v[1], pij.re * v[1] + pij.im * v[0]]);
                    }
                }
            }
        }
        let e = 2.0 * (-h).exp() - 1.0;
        let mut kk = one_read::kraus(&a_on, e).expect("kraus refused channel (a)'s generator");
        if plant {
            // K0 = I - c0 A A rebuilt with c0 + 1e-9: K0 + (-(1e-9)) A A
            let a2 = a_on.mul(&a_on);
            kk[0] = kk[0].add(&a2.scale([-1e-9, 0.0]));
        }
        let sa = one_read::apply(&kk, &rho);
        let (mut d2, mut r2) = (0.0f64, 0.0f64);
        for (x, y) in ra.iter().zip(sa.a.iter()) {
            d2 += (x.re - y[0]).powi(2) + (x.im - y[1]).powi(2);
        }
        for y in rho.a.iter() {
            r2 += y[0] * y[0] + y[1] * y[1];
        }
        let ratio = (d2.sqrt() / r2.sqrt()) / bound(dim, h);
        worst = worst.max(ratio);
        ratios.push(ratio);
        println!("  draw {:>3}: h = {:.9e}, sigma = {:.6}, |rho|_F = {:.4e}, ratio to B {:.4e}", draw, h, sigma, r2.sqrt(), ratio);
    }
    ratios.sort_by(|a, b| a.partial_cmp(b).unwrap());
    println!("=== G0 (iii) at L = 12 (amendment 4, item 4){}: 200 drawn states, {} at h = 2/512; B(48, 2/512) = {:.3e} ({:.1} u)",
        if plant { ", PLANT A4-P1 (c0 + 1e-9 in kraus only)" } else { "" }, at_rec, bound(48, h_rec), bound(48, h_rec) / u);
    println!("  |Channel::A - kraus|_F / |rho|_F over B(n, h): median {:.3e}, largest {:.3e} (bar 1)", ratios[100], worst);
    gate(if plant { "G0 (iii) L = 12 under A4-P1 (must be RED)" } else { "G0 (iii) L = 12" }, worst <= 1.0)
}

/// Scratch for SPEC_S1X amendment 6 (draft): the read's axis per beat on lane R, landed on the referee (platform mode, the instrument's
/// `Block` mutated in place as `lane4_point` does), off every staked point: `L = 9`, place 1, V-C, `d = +1`, `h = 3/512`, 64 periods,
/// `eps = 3e-3` about `(0, 1, -1)/sqrt 2`, the first three modes off the cone, the three class states. Prints, per plant, the first
/// period whose RHO differs in any bit from the clean path, the largest |dF| over the periods and `|dRHO|_F` at the last period.
fn axis6_scratch() {
    use moving_read::{Block, Carrier, Plane, C};
    let l = 9usize;
    let (h, eps, periods) = (3.0 / 512.0, 3e-3, 64usize);
    let subs = Carrier::Vc { start: 0 }.subs();
    let plane = Plane { c: 0.0, d: 1.0 };
    let n0 = moving_read::diag();
    let r2 = std::f64::consts::FRAC_1_SQRT_2;
    let w = [0.0, r2, -r2];
    let turned = |t: f64| -> [f64; 3] {
        let th = eps * t;
        let (sn, c) = th.sin_cos();
        let wxn = [w[1] * n0[2] - w[2] * n0[1], w[2] * n0[0] - w[0] * n0[2], w[0] * n0[1] - w[1] * n0[0]];
        let wd = dot3(w, n0);
        [0, 1, 2].map(|i| n0[i] * c + wxn[i] * sn + w[i] * wd * (1.0 - c))
    };
    let modes: Vec<[f64; 3]> = (0..l * l * l)
        .map(|i| mode_k(i, l))
        .filter(|k| {
            let q = beat_from_n(&subs, *k, 1.0);
            dot3([q[1], q[2], q[3]], [q[1], q[2], q[3]]).sqrt() > CONE_BAR
        })
        .take(3)
        .collect();
    // axis schedule per plant: Some(axis) is written before the read of beat b; None leaves the block's axis as it is
    let sched = |plant: &str, b: usize| -> Option<[f64; 3]> {
        match plant {
            "clean" => Some(turned(b as f64)),
            "not_turned" => if b == 32 { None } else { Some(turned(b as f64)) },
            "sign" => Some(turned(-(b as f64))),
            "off_by_one" => Some(turned((b + 1) as f64)),
            "eps0_axis" => Some(n0),
            "eps0_plain" => None,
            _ => Some(turned(b as f64)),
        }
    };
    let run = |k: [f64; 3], lc: usize, plant: &str| -> (Vec<Vec<C>>, Vec<f64>) {
        let mut blk = Block::new(l, k, subs.clone(), 1, n0);
        let u = blk.band_plus().unwrap();
        let m3 = 2 * l / 3;
        let mut psi = vec![C::ZERO; blk.dim()];
        for r in 0..3 {
            let ph = C::cis(-2.0 * PI / 3.0 * (lc * r) as f64);
            let qi = (r * m3) % blk.qs.len();
            psi[2 * qi] += ph * u[0];
            psi[2 * qi + 1] += ph * u[1];
        }
        let nn = moving_read::vnorm(&psi);
        for x in psi.iter_mut() {
            *x = x.scale(1.0 / nn);
        }
        let mut rho = blk.pure_vec(&psi);
        let (mut rhos, mut fs) = (vec![], vec![]);
        for b in 0..periods {
            if let Some(nb) = sched(plant, b) {
                blk.n_axis = nb;
                blk.sn = moving_read::pauli_dot(nb);
                if plant == "zero_rho" {
                    for x in rho.iter_mut() {
                        *x = C::ZERO;
                    }
                }
            }
            let sigma = plane.sigma(&blk.subs, blk.place, b, blk.l);
            blk.read(&mut rho, moving_read::Channel::A, sigma, h);
            blk.walk(&mut rho);
            fs.push(blk.fidelity_vec(&rho, &psi));
            rhos.push(rho.clone());
        }
        (rhos, fs)
    };
    println!("=== SPEC_S1X amendment 6 scratch: L = 9, place 1, d = +1, h = 3/512, 64 periods, eps = 3e-3 about (0,1,-1)/sqrt2; 3 modes x 3 class states");
    let diff = |a: &(Vec<Vec<C>>, Vec<f64>), b: &(Vec<Vec<C>>, Vec<f64>)| -> (Option<usize>, f64, f64) {
        let mut first = None;
        let mut df = 0.0f64;
        for t in 0..periods {
            let same = a.0[t].iter().zip(b.0[t].iter()).all(|(x, y)| x.re.to_bits() == y.re.to_bits() && x.im.to_bits() == y.im.to_bits());
            if !same && first.is_none() {
                first = Some(t);
            }
            df = df.max((a.1[t] - b.1[t]).abs());
        }
        let fro = a.0[periods - 1].iter().zip(b.0[periods - 1].iter()).map(|(x, y)| (x.re - y.re).powi(2) + (x.im - y.im).powi(2)).sum::<f64>().sqrt();
        (first, df, fro)
    };
    for (mi, k) in modes.iter().enumerate() {
        for lc in 0..3 {
            let clean = run(*k, lc, "clean");
            let e0a = run(*k, lc, "eps0_axis");
            let e0p = run(*k, lc, "eps0_plain");
            let (f0, d0, r0) = diff(&e0a, &e0p);
            let mut line = format!("  mode {} class {}: eps = 0, axis written every beat against no write: first differing period {:?}, |dF| {:.3e}, |dRHO|_F {:.3e};", mi, lc, f0, d0, r0);
            for plant in ["not_turned", "sign", "off_by_one", "zero_rho"] {
                let (f, d, r) = diff(&run(*k, lc, plant), &clean);
                line += &format!(" {}: first {:?}, |dF| {:.3e}, |dRHO|_F {:.3e};", plant, f, d, r);
            }
            println!("{}", line);
        }
    }
}

fn main() {
    let args: Vec<String> = std::env::args().collect();
    let what = args.get(1).map(|s| s.as_str()).unwrap_or("all");
    let mut ok = true;
    if what == "g0" || what == "all" {
        ok &= g0();
    }
    if what == "g6" || what == "all" {
        ok &= g6();
    }
    if what == "g4" {
        g4();
    }
    if what == "g4amend2" {
        g4amend2();
    }
    if what == "amend2" {
        amend2();
        amend2_plants();
    }
    if what == "kdigest" {
        kdigest();
    }
    if what == "records" {
        records();
    }
    if what == "axis6" {
        axis6_scratch();
    }
    if what == "g0l12" {
        ok &= g0_l12(false);
        let caught = !g0_l12(true);
        println!("  A4-P1 caught: {}", caught);
        ok &= caught;
    }
    if what == "upkeep" {
        let (chi, h) = (arg_f(2), arg_f(3));
        let (delta, a) = if std::env::args().len() > 5 && !std::env::args().nth(4).unwrap().starts_with("--") { (arg_f(4), arg_f(5)) } else { (0.02, 0.01) };
        let grid = in_set(chi, &GRID_CHI_DEG) && in_set(h, &GRID_H1) && delta == 0.02 && a == 0.01;
        let beside = chi == 60.0 && h == 0.02 && ((delta == 0.02 && (a == 0.005 || a == 0.02)) || (a == 0.01 && (delta == 0.01 || delta == 0.04)));
        refuse_on_grid("upkeep", grid || beside);
        upkeep_point(chi, h, delta, a);
    }
    if what == "share" {
        let which = std::env::args().nth(2).expect("chi in degrees, or diag");
        let s = arg_f(3);
        let (n, label, on) = if which == "diag" {
            (moving_read::diag(), "the diagonal".to_string(), s == 1.0)
        } else {
            let chi: f64 = which.parse().expect("chi");
            (axis(chi.to_radians(), 0.0), format!("chi = {} deg", chi), (in_set(chi, &GRID_CHI_DEG) && in_set(s, &GRID_S)) || chi == 0.0)
        };
        refuse_on_grid("share", on);
        share_point(n, &label, s, std::env::args().any(|a| a == "--selfcheck"));
    }
    if what == "lane4" {
        let (n0, label) = axis_named(&std::env::args().nth(2).expect("axis"));
        let (h, eta, eps, d) = (arg_f(3), arg_f(4), arg_f(5), arg_f(6));
        let nmodes = std::env::args().nth(7).filter(|a| !a.starts_with("--") && a != "112").map(|x| x.parse().expect("nmodes")).unwrap_or(0);
        let hs = [1.0 / 512.0, 2.0 / 512.0, 4.0 / 512.0, 16.0 / 512.0];
        let is_diag = label.starts_with("(1,1,1)");
        let class = eta == 0.0 && eps == 0.0 && d == 3.0 && in_set(h, &hs);
        let c131 = is_diag && h == 2.0 / 512.0
            && ((eps == 0.0 && d == 3.0 && (eta == 0.1 || eta == 0.5)) || (eta == 0.0 && d == 3.0 && (eps == 1e-3 || eps == 1e-2)) || (eta == 0.0 && eps == 0.0 && (d == 0.0 || d == 2.0)));
        refuse_on_grid("lane4", class || c131);
        let r2 = std::f64::consts::FRAC_1_SQRT_2;
        let r6 = 1.0 / 6f64.sqrt();
        let w = if std::env::args().any(|a| a == "--turn") && std::env::args().any(|a| a == "112") { [r6, r6, -2.0 * r6] } else { [r2, -r2, 0.0] };
        lane4_point(n0, label, h, eta, eps, d, nmodes, w);
    }
    if what == "g9diag" {
        g9diag();
        plant_axis_norm();
    }
    if what == "g9" || what == "all" {
        ok &= g9();
    }
    if what == "g8" || what == "all" {
        ok &= g8();
    }
    if what == "plants" || what == "all" {
        plants();
    }
    if what != "plants" {
        println!("REFEREE GATES ({}): {}", what, if ok { "PASS" } else { "RED" });
    }
}
