//! LORENTZ1: one-loop limiting speeds of the walker and the link. Stake: `conformance/unify/LORENTZ1_STAKE.md`.
//! Written before `src/lorentz.rs`. The fast tests run in the default `cargo test`; the production pieces are `#[ignore]`d
//! and write `conformance/unify/lorentz1_runs/<piece>.txt` (skipped when the file exists), each under 600 s.

use holon_unify::lorentz::*;
use std::f64::consts::PI;

fn k_samples() -> Vec<[f64; 3]> {
    vec![[0.3, -1.1, 2.0], [-2.7, 0.4, 0.9], [1.5, 1.5, -0.2], [3.0, -3.0, 1.0], [0.05, 0.02, -0.03]]
}

#[test]
fn the_frame_is_unitary_and_cos_omega_is_the_product() {
    for k in k_samples() {
        let u = frame(k);
        let uu = u.adj().mul(u);
        assert!((uu.m[0][0].re - 1.0).abs() < 1e-13 && uu.m[0][1].norm2() < 1e-26 && (uu.m[1][1].re - 1.0).abs() < 1e-13);
        let det = u.m[0][0].mul(u.m[1][1]).sub(u.m[0][1].mul(u.m[1][0]));
        assert!((det.re - 1.0).abs() < 1e-13 && det.im.abs() < 1e-13, "det U = 1");
        let s = k[0].cos() * k[1].cos() * k[2].cos();
        assert!((0.5 * u.tr().re - s).abs() < 1e-13, "half the trace is c1 c2 c3");
        assert!((omega(k).cos() - s).abs() < 1e-13);
        // the six words X Y Z Y X are one physics: omega is symmetric under every relabelling of the axes
        for p in [[k[1], k[0], k[2]], [k[2], k[1], k[0]], [k[0], k[2], k[1]]] {
            assert!((omega(p) - omega(k)).abs() < 1e-13);
        }
    }
}

#[test]
fn photon_walk_matches_the_half_angle_formula_and_the_stable_interval_is_one_to_two() {
    for l in k_samples() {
        let w = photon_omega(1.0, l);
        let c = (l[0] / 2.0).cos() * (l[1] / 2.0).cos() * (l[2] / 2.0).cos();
        assert!(((w / 2.0).cos() - c).abs() < 1e-13);
    }
    // sin^2(w/2) <= 1 on the whole zone only for rho in [1, 2]
    assert!(photon_omega(0.9, [PI, PI, PI]).is_nan());
    assert!(photon_omega(2.1, [PI, PI, PI]).is_nan() || photon_omega(2.1, [PI, PI, 0.0]).is_nan());
    for &r in &[1.0, 1.5, 2.0] {
        assert!(stable(r), "rho = {r}");
    }
    assert!(!stable(0.9) && !stable(2.1) && !stable(0.0));
}

#[test]
fn cubature_with_a_ball_reproduces_the_watson_integral_with_its_node_singularity() {
    let f = |k: [f64; 3]| [1.0 / (3.0 - k[0].cos() - k[1].cos() - k[2].cos())];
    let norm = (2.0 * PI).powi(3);
    let a = integrate_with_balls(&f, &[[0.0; 3]], 0.6, 1e-6, 20);
    let b = integrate_with_balls(&f, &[[0.0; 3]], 0.6, 1e-8, 22);
    let (va, vb) = (a.value[0] / norm, b.value[0] / norm);
    assert!((va - vb).abs() < 1e-6, "{va} {vb}");
    assert!((vb - 0.505462019717).abs() < 1e-6, "Watson integral {vb}");
    assert_eq!(b.capped, 0);
}

#[test]
fn the_sub_step_vertex_obeys_the_ward_identity_at_small_transfer() {
    // q . V(q; k) = U(k + q) - U(k) to O(q^3) for the midpoint vertex of the whole frame
    for k in k_samples() {
        for dir in 0..3 {
            let q = 0.02;
            let mut qv = [0.0; 3];
            qv[dir] = q;
            let v = vertex_spatial(dir, qv, k);
            let mut kq = k;
            kq[dir] += q;
            let d = frame(kq).sub(frame(k));
            let lhs = v.sc(C::new(-q, 0.0)); // V carries the factor -e of the minimal substitution
            let diff = lhs.sub(d);
            let mut n = 0.0;
            for i in 0..2 {
                for j in 0..2 {
                    n += diff.m[i][j].norm2();
                }
            }
            assert!(n.sqrt() < 2e-6, "k {k:?} dir {dir}: {}", n.sqrt());
        }
    }
}

#[test]
fn the_frame_is_antiperiodic_under_a_pi_shift_of_k3_and_so_is_every_polarisation_integrand() {
    // U(k + pi e3) = -U(k): the omega = pi nodes are the omega = 0 nodes with the sea inverted; the integrand of every
    // static response of the filled lower band is odd under the shift (Re part), so the whole response vanishes (theorem T1).
    let o = Opts::default();
    for k in k_samples() {
        let k2 = [k[0], k[1], k[2] + PI];
        let (u, u2) = (frame(k), frame(k2));
        for i in 0..2 {
            for j in 0..2 {
                assert!((u.m[i][j].re + u2.m[i][j].re).abs() < 1e-13 && (u.m[i][j].im + u2.m[i][j].im).abs() < 1e-13);
            }
        }
        for f in [Field::Phi, Field::A(0), Field::A(1), Field::A(2)] {
            for dir in 0..3 {
                let mut q = [0.0; 3];
                q[dir] = 0.3;
                let (a, b) = (pol_integrand(f, q, &o, k), pol_integrand(f, q, &o, k2));
                assert!((a[0] + b[0]).abs() < 1e-12 * (1.0 + a[0].abs()), "{f:?} {dir}: {} {}", a[0], b[0]);
            }
        }
    }
}

#[test]
fn theorem_t1_the_filled_lower_band_has_no_static_response_to_phi_or_a() {
    let o = Opts::default();
    let q = 0.6;
    let ze = z_e(0, q, &o, 1e-5);
    let zb = z_b(0, 1, q, &o, 1e-5);
    let zl = pi_long(2, q, &o, 1e-5);
    assert!(ze.abs() < 1e-9 && zb.abs() < 1e-9 && zl.abs() < 1e-9, "{ze} {zb} {zl}");
}

#[test]
fn the_vertices_obey_the_ward_identity_exactly_with_the_link_momentum() {
    // q . Gamma(k, k+q) = S^-1(k+q) - S^-1(k): exact (machine precision) at every transfer, including lattice-scale ones
    for k in k_samples() {
        for q in [[0.3, -0.7, 1.1], [2.9, 0.4, -3.0], [-1.7, 2.2, 0.9], [1e-3, 0.0, 2e-3]] {
            let r = ward_residual(q, k, true, None);
            assert!(r < 1e-14, "link-momentum residual {r} at q {q:?}");
            for om in [0.0, 0.7, -2.1] {
                assert!(ward_residual_full(q, om, k) < 1e-14, "temporal+spatial residual at om {om}");
            }
        }
    }
}

#[test]
fn plant_the_band_limited_reading_and_a_dropped_insertion_fail_the_ward_identity() {
    let (k, q) = ([0.3, -1.1, 2.0], [1.9, -1.4, 2.2]);
    assert!(ward_residual(q, k, false, None) > 1e-2, "continuum momentum at a lattice-scale transfer");
    assert!(ward_residual(q, k, true, Some(4)) > 1e-2, "dropped insertion");
    assert!(ward_residual(q, k, true, None) < 1e-14);
}

#[test]
fn the_pure_gauge_photon_part_obeys_the_ward_reduction_exactly() {
    // Loop + contact of the pure-gauge photon part n n* F (right gauge vector: variant 2) equals -F0 S + S H S at every photon
    // momentum, S = z - U(p): the whole gauge-parameter dependence is the second-order term S H S, which vanishes faster than S
    // as the external scale goes to zero. The other three sign/orientation variants of the temporal gauge vector are the plants.
    let p = [0.05, 0.02, -0.03];
    for l in [[0.4, -0.7, 1.2], [1.9, 0.3, -2.0], [-2.8, 2.5, 0.1]] {
        assert!(gauge_identity_residual(2, 0.9, p, 1.0, l) < 1e-13);
        assert!(gauge_loop_residual(2, 0.9, p, 1.0, l) < 1e-13);
        for v in [0u8, 1, 3] {
            assert!(gauge_identity_residual(v, 0.9, p, 1.0, l) > 1e-2, "variant {v} must fail");
        }
        let (lo, li) = gauge_l(2, C::new(0.8, 0.3), l, [p[0] - l[0], p[1] - l[1], p[2] - l[2]], p);
        assert!(lo.tr().norm2().is_finite() && li.tr().norm2().is_finite());
    }
}

fn straight_line_vertex(a: usize, q: [f64; 3], k: [f64; 3]) -> M2 {
    // frame-level minimal coupling U(k - eA): Gamma_a = int_0^1 dU/dk_a (k + t q) dt (so that q . Gamma = U(k+q) - U(k) exactly)
    let (x, w) = gauss_legendre(10);
    let mut tot = M2::ZERO;
    for i in 0..x.len() {
        let t = 0.5 * (x[i] + 1.0);
        let kt = [k[0] + t * q[0], k[1] + t * q[1], k[2] + t * q[2]];
        tot = tot.add(vertex_spatial(a, [0.0; 3], kt).sc(C::new(-0.5 * w[i], 0.0)));
    }
    tot
}

#[test]
fn the_frame_level_straight_line_vertex_differs_from_the_sub_step_vertex_by_a_transverse_term_of_first_order_in_q() {
    // D = Gamma^{straight} - (-V^{sub-step}); q . D = O(q^3) (both obey the Ward identity) while D itself is O(q): a coupling
    // to the field strength (a dimension-5 Pauli-type term), which does not enter the static limit of the speeds.
    let k = [0.3, -1.1, 2.0];
    let norm = |m: M2| (0..2).flat_map(|i| (0..2).map(move |j| m.m[i][j].norm2())).sum::<f64>().sqrt();
    let mut prev: Option<(f64, f64)> = None;
    for q0 in [0.08, 0.04, 0.02] {
        let q = [q0, 0.7 * q0, -0.5 * q0];
        let (mut qd, mut dn) = (M2::ZERO, 0.0);
        for a in 0..3 {
            let d = straight_line_vertex(a, q, k).add(vertex_spatial(a, q, k));
            dn += norm(d).powi(2);
            qd = qd.add(d.sc(C::new(q[a], 0.0)));
        }
        let (dn, qdn) = (dn.sqrt(), norm(qd));
        // q . Gamma^{straight} is exact
        let mut ward = M2::ZERO;
        for a in 0..3 {
            ward = ward.add(straight_line_vertex(a, q, k).sc(C::new(q[a], 0.0)));
        }
        let kq = [k[0] + q[0], k[1] + q[1], k[2] + q[2]];
        assert!(norm(ward.sub(frame(kq).sub(frame(k)))) < 1e-13);
        eprintln!("q0 {q0}: |D| {dn:.3e}  |q.D| {qdn:.3e}");
        if let Some((pd, pq)) = prev {
            assert!((dn / pd - 0.5).abs() < 0.1, "D is first order in q: ratio {}", dn / pd);
            assert!(qdn / pq < 0.2, "q.D is third order: ratio {}", qdn / pq);
        }
        prev = Some((dn, qdn));
    }
}

#[test]
fn plant_a_broken_gauge_vertex_fails_the_ward_identity() {
    // dropping one sub-step's insertion breaks q . V = U(k+q) - U(k); the correct vertex passes at the same q
    let (k, q) = ([0.3, -1.1, 2.0], 0.02);
    let mut qv = [0.0; 3];
    qv[0] = q;
    let mut kq = k;
    kq[0] += q;
    let d = frame(kq).sub(frame(k));
    let resid = |v: M2| {
        let diff = v.sc(C::new(-q, 0.0)).sub(d);
        (0..2).flat_map(|i| (0..2).map(move |j| (i, j))).map(|(i, j)| diff.m[i][j].norm2()).sum::<f64>().sqrt()
    };
    assert!(resid(vertex_spatial_opt(0, qv, k, None)) < 2e-6);
    assert!(resid(vertex_spatial_opt(0, qv, k, Some(4))) > 1e-3);
}

#[test]
fn plant_the_free_walk_gives_exactly_zero() {
    let o = Opts { e: 0.0, ..Opts::default() };
    assert_eq!(z_e(0, 0.3, &o, 1e-6), 0.0);
    assert_eq!(z_b(0, 1, 0.3, &o, 1e-6), 0.0);
    assert_eq!(big_a(0.1, 1.0, &o, 1e-5), (0.0, 0.0));
    assert_eq!(big_b(0, 0.1, 1.0, &o, 1e-5), (0.0, 0.0));
    let s = sigma(1.0, [0.2, 0.0, 0.0], 1.0, Closing::Inside, &o, 1e-5);
    assert!(s.comps.iter().all(|c| c.re == 0.0 && c.im == 0.0));
}

#[test]
fn self_energy_closing_inside_and_outside_agree_and_the_origin_is_scalar() {
    let o = Opts::default();
    let a = sigma(0.9, [0.0; 3], 1.0, Closing::Inside, &o, 1e-6);
    let b = sigma(0.9, [0.0; 3], 1.0, Closing::Outside, &o, 1e-6);
    for i in 0..4 {
        assert!((a.comps[i].re - b.comps[i].re).abs() < 1e-7 && (a.comps[i].im - b.comps[i].im).abs() < 1e-7);
    }
    for i in 1..4 {
        assert!(a.comps[i].re.abs() < 1e-6 && a.comps[i].im.abs() < 1e-6, "sigma_{i} part {:?}", a.comps[i]);
    }
    assert!(a.comps[0].im.abs() < 1e-6, "Euclidean self-energy is real: {:?}", a.comps[0]);
}

#[test]
fn the_cone_and_the_log_cancellation_at_one_scale() {
    // G1 at mu = 0.2: delta_f,j = A - B_j >= 0 on all three axes; G3 (iii) is the production check (log slopes of A and B_j)
    let o = Opts::default();
    let a = big_a(0.2, 1.0, &o, 1e-4);
    for j in 0..3 {
        let b = big_b(j, 0.2, 1.0, &o, 1e-4);
        assert!(a.0 - b.0 >= 0.0, "delta_f,{j} = {}", a.0 - b.0);
        assert!(a.1.abs() < 1e-8 && b.1.abs() < 1e-8);
    }
}

#[test]
fn least_squares_fit_recovers_a_known_form() {
    let xs = [0.4, 0.2, 0.1, 0.05, 0.025];
    let ys: Vec<f64> = xs.iter().map(|&x: &f64| 0.7 + 2.0 * x * x - 0.5 * x * x * x.ln()).collect();
    let basis: [fn(f64) -> f64; 3] = [|_| 1.0, |x| x * x, |x| x * x * x.ln()];
    let c = fit(&xs, &ys, &basis);
    assert!((c[0] - 0.7).abs() < 1e-10 && (c[1] - 2.0).abs() < 1e-9 && (c[2] + 0.5).abs() < 1e-9);
}

// ---------------------------------------------------------------------------------------------------------------------
// Production pieces (ignored in the default run). Each writes its own file and is skipped when the file exists.
// ---------------------------------------------------------------------------------------------------------------------

fn runs_dir() -> std::path::PathBuf {
    let d = std::path::Path::new(env!("CARGO_MANIFEST_DIR")).join("../../../conformance/unify/lorentz1_runs");
    std::fs::create_dir_all(&d).unwrap();
    d
}

thread_local! {
    static CAY_PREFIX: std::cell::Cell<bool> = const { std::cell::Cell::new(false) };
}

fn piece(name: &str, body: impl FnOnce() -> String) {
    let name = if CAY_PREFIX.with(|c| c.get()) { format!("cay_{name}") } else { name.to_string() };
    let p = runs_dir().join(format!("{name}.txt"));
    if p.exists() {
        eprintln!("skip {name}: file exists");
        return;
    }
    let t = std::time::Instant::now();
    let s = body();
    std::fs::write(&p, format!("{s}\nseconds {:.1}\n", t.elapsed().as_secs_f64())).unwrap();
}

/// Env LORENTZ1_PIECE selects one piece: `pol:<q>:<tol-exponent>` or `se:<mu>:<rho>:<tol-exponent>`.
#[test]
#[ignore]
fn production_piece() {
    let Ok(specs) = std::env::var("LORENTZ1_PIECE") else { return };
    let t0 = std::time::Instant::now();
    for spec in specs.split(',') {
        // a piece list shares one scheduler job: stop starting pieces after the budget (default 420 s); the rest resume next job
        if t0.elapsed().as_secs_f64() > std::env::var("LORENTZ1_BUDGET").ok().and_then(|v| v.parse().ok()).unwrap_or(420.0) {
            break;
        }
        if let Some(rest) = spec.strip_prefix("cay-") {
            set_walk(Walk::Cayley);
            CAY_PREFIX.with(|c| c.set(true));
            run_piece(rest);
            CAY_PREFIX.with(|c| c.set(false));
            set_walk(Walk::Split);
        } else {
            run_piece(spec);
        }
    }
}

fn run_piece(spec: &str) {
    let o = Opts::default();
    let parts: Vec<&str> = spec.split(':').collect();
    match parts[0] {
        "pol" => {
            let q: f64 = parts[1].parse().unwrap();
            let tol = 10f64.powi(-parts[2].parse::<i32>().unwrap());
            piece(&format!("pol_q{q}_t{}", parts[2]), || {
                let mut s = String::new();
                for j in 0..3 {
                    s += &format!("ZE {j} {q} {:.12e}\n", z_e(j, q, &o, tol));
                }
                for j in 0..3 {
                    for a in 0..3 {
                        if a != j {
                            s += &format!("ZB {j} {a} {q} {:.12e}\n", z_b(j, a, q, &o, tol));
                        }
                    }
                }
                for a in 0..3 {
                    s += &format!("PL {a} {q} {:.12e}\n", pi_long(a, q, &o, tol));
                }
                s
            });
        }
        "se" => {
            let mu: f64 = parts[1].parse().unwrap();
            let rho: f64 = parts[2].parse().unwrap();
            let tol = 10f64.powi(-parts[3].parse::<i32>().unwrap());
            piece(&format!("se_mu{mu}_rho{rho}_t{}", parts[3]), || {
                let mut s = String::new();
                let a = big_a(mu, rho, &o, tol);
                s += &format!("A {mu} {rho} {:.12e} {:.3e}\n", a.0, a.1);
                for j in 0..3 {
                    let b = big_b(j, mu, rho, &o, tol);
                    s += &format!("B {j} {mu} {rho} {:.12e} {:.3e}\n", b.0, b.1);
                }
                s
            });
        }
        "A" | "B" => {
            // A:<mu>:<rho>:<te>  or  B:<j>:<mu>:<rho>:<te>
            let (j, off) = if parts[0] == "B" { (parts[1].parse::<usize>().unwrap(), 1) } else { (0, 0) };
            let mu: f64 = parts[1 + off].parse().unwrap();
            let rho: f64 = parts[2 + off].parse().unwrap();
            let te: i32 = parts[3 + off].parse().unwrap();
            let tol = 10f64.powi(-te);
            piece(&format!("{}{}_mu{mu}_rho{rho}_t{te}", parts[0], if off == 1 { j.to_string() } else { String::new() }), || {
                let r = if off == 1 { big_b(j, mu, rho, &o, tol) } else { big_a(mu, rho, &o, tol) };
                format!("{} j={j} mu={mu} rho={rho} tol=1e-{te} value={:.12e} imag={:.3e}", parts[0], r.0, r.1)
            });
        }
        "G" => {
            // G:<mu>:<rho>:<te>: the pure-gauge (A_L, B_L,j) at equal footing
            let mu: f64 = parts[1].parse().unwrap();
            let rho: f64 = parts[2].parse().unwrap();
            let te: i32 = parts[3].parse().unwrap();
            piece(&format!("G_mu{mu}_rho{rho}_t{te}"), || {
                let (a, b) = gauge_part(2, mu, rho, 10f64.powi(-te));
                format!("G mu={mu} rho={rho} tol=1e-{te} A_L={a:.9e} B_L={:.9e} {:.9e} {:.9e}", b[0], b[1], b[2])
            });
        }
        "one" => {
            // one:<E|B|L>:<j>:<a>:<q>:<tol exponent>
            let kind = parts[1];
            let j: usize = parts[2].parse().unwrap();
            let a: usize = parts[3].parse().unwrap();
            let q: f64 = parts[4].parse().unwrap();
            let te: i32 = parts[5].parse().unwrap();
            let tol = 10f64.powi(-te);
            piece(&format!("one_{kind}{j}{a}_q{q}_t{te}"), || {
                let field = if kind == "E" { Field::Phi } else { Field::A(a) };
                let p = polarization(field, j, q, &o, tol);
                let z = if kind == "E" { -p.e2 / (q * q) } else { p.e2 / (q * q) };
                format!("{kind} j={j} a={a} q={q} tol=1e-{te} Z={z:.12e} imag={:.3e} boxes={} capped={}", p.imag / (q * q), p.boxes, p.capped)
            });
        }
        _ => panic!("unknown piece"),
    }
}

fn read_vals(rho: f64) -> std::collections::BTreeMap<(String, u32, u64), f64> {
    // key: (kind, axis, mu in 1e-6) -> value
    let mut m = std::collections::BTreeMap::new();
    for e in std::fs::read_dir(runs_dir()).unwrap() {
        let p = e.unwrap().path();
        let Ok(t) = std::fs::read_to_string(&p) else { continue };
        let l = t.lines().next().unwrap_or("");
        let f: Vec<&str> = l.split_whitespace().collect();
        if f.len() < 6 || (f[0] != "A" && f[0] != "B") || p.file_name().unwrap().to_string_lossy().starts_with("cay_") {
            continue;
        }
        let get = |k: &str| f.iter().find(|x| x.starts_with(k)).map(|x| x[k.len()..].to_string());
        let (Some(j), Some(mu), Some(r), Some(v)) = (get("j="), get("mu="), get("rho="), get("value=")) else { continue };
        if (r.parse::<f64>().unwrap() - rho).abs() > 1e-9 {
            continue;
        }
        m.insert((f[0].to_string(), j.parse().unwrap(), (mu.parse::<f64>().unwrap() * 1e6).round() as u64), v.parse().unwrap());
    }
    m
}

/// Extrapolates delta_f,j = A - B_j to mu -> 0 for one rho from the piece files and writes SUMMARY_rho<rho>.txt.
#[test]
#[ignore]
fn analyse_runs() {
    let four_pi2 = 4.0 * PI * PI;
    for rho in [1.0, 1.25, 1.5, 1.75, 2.0] {
        let m = read_vals(rho);
        let mus: Vec<u64> = m.keys().filter(|k| k.0 == "A").map(|k| k.2).collect();
        if mus.len() < 2 {
            continue;
        }
        let mut s = format!("rho = {rho}\nmu list = {mus:?} (1e-6)\n");
        let mut avg0 = 0.0;
        let mut avg0_3 = 0.0;
        let mut n = 0;
        for j in 0..3u32 {
            let pts: Vec<(f64, f64)> = mus
                .iter()
                .filter_map(|&u| Some((u as f64 * 1e-6, m.get(&("A".into(), 0, u))? - m.get(&("B".into(), j, u))?)))
                .collect();
            if pts.len() < 3 {
                continue;
            }
            let xs: Vec<f64> = pts.iter().map(|p| p.0).collect();
            let ys: Vec<f64> = pts.iter().map(|p| p.1).collect();
            s += &format!("delta_f,{j}(mu): {}\n", pts.iter().map(|p| format!("{:.5}:{:.7}", p.0, p.1)).collect::<Vec<_>>().join("  "));
            let b4: [fn(f64) -> f64; 4] = [|_| 1.0, |x| x, |x| x * x.ln(), |x| x * x];
            let b3: [fn(f64) -> f64; 3] = [|_| 1.0, |x| x, |x| x * x.ln()];
            let c3 = fit(&xs, &ys, &b3);
            let d4 = if pts.len() >= 4 { Some(fit(&xs, &ys, &b4)[0]) } else { None };
            let d3 = c3[0];
            s += &format!("  mu->0: 3-term {d3:.7}  4-term {}\n", d4.map(|v| format!("{v:.7}")).unwrap_or("-".into()));
            avg0 += d4.unwrap_or(d3);
            avg0_3 += d3;
            n += 1;
        }
        if n == 3 {
            let (a4, a3) = (avg0 / 3.0, avg0_3 / 3.0);
            s += &format!("axis-averaged delta_f(0) = {a4:.7} (3-term {a3:.7}) per e^2\nkappa_f = 4 pi^2 delta_f = {:.4}; kappa = -kappa_f = {:.4}; c_e - c_gamma at alpha = 1/105: {:.3e}\n", four_pi2 * a4, -four_pi2 * a4, -four_pi2 * a4 / 105.0 / PI);
        }
        std::fs::write(runs_dir().join(format!("SUMMARY_rho{rho}.txt")), &s).unwrap();
        println!("{s}");
    }
}

#[test]
fn the_cayley_step_is_unitary_with_eight_omega_zero_nodes_and_obeys_the_ward_identity_exactly() {
    set_walk(Walk::Cayley);
    for k in k_samples() {
        let u = frame(k);
        let uu = u.adj().mul(u);
        assert!((uu.m[0][0].re - 1.0).abs() < 1e-13 && uu.m[0][1].norm2() < 1e-26);
        for q in [[0.3, -0.7, 1.1], [2.9, 0.4, -3.0]] {
            assert!(ward_residual(q, k, true, None) < 1e-14, "Cayley Ward at {q:?}");
        }
    }
    // every zone corner is omega = 0 (the split walk has four at omega = pi)
    for n in 0..8 {
        let k = [PI * (n & 1) as f64, PI * ((n >> 1) & 1) as f64, PI * ((n >> 2) & 1) as f64];
        assert!(omega(k) < 1e-12, "corner {n}");
    }
    set_walk(Walk::Split);
}

#[test]
fn the_cayley_polarisation_is_transverse_and_not_zero() {
    set_walk(Walk::Cayley);
    let o = Opts::default();
    let zb = z_b(0, 1, 0.4, &o, 1e-6);
    let zl = pi_long(1, 0.4, &o, 1e-6);
    let ze = z_e(0, 0.4, &o, 1e-6);
    eprintln!("cayley q=0.4: ZE {ze:.6e} ZB {zb:.6e} longitudinal {zl:.3e}");
    set_walk(Walk::Split);
    assert!(zb.abs() > 1e-4 && ze.abs() > 1e-4, "no cancellation between nodes: every corner is omega = 0");
    assert!(zl.abs() < 1e-2 * zb.abs(), "transversality");
}

/// The Cayley arm: delta_f from the self-energy pieces (`cay_A`, `cay_B`) and delta_gamma from the polarisation pieces
/// (`cay_one_*`), extrapolated to zero scale; writes `SUMMARY_cayley.txt`.
#[test]
#[ignore]
fn analyse_cayley() {
    let four_pi2 = 4.0 * PI * PI;
    let mut a: std::collections::BTreeMap<u64, f64> = Default::default();
    let mut b: std::collections::BTreeMap<(u32, u64), f64> = Default::default();
    let mut ze: std::collections::BTreeMap<(u32, u64), f64> = Default::default();
    let mut zb: std::collections::BTreeMap<(u32, u64), f64> = Default::default();
    for e in std::fs::read_dir(runs_dir()).unwrap() {
        let p = e.unwrap().path();
        if !p.file_name().unwrap().to_string_lossy().starts_with("cay_") {
            continue;
        }
        let t = std::fs::read_to_string(&p).unwrap();
        let f: Vec<&str> = t.lines().next().unwrap_or("").split_whitespace().collect();
        let get = |k: &str| f.iter().find(|x| x.starts_with(k)).map(|x| x[k.len()..].to_string());
        if f.is_empty() {
            continue;
        }
        match f[0] {
            "A" | "B" if get("mu=").is_some() => {
                let (j, mu, v) = (get("j=").unwrap().parse::<u32>().unwrap(), get("mu=").unwrap().parse::<f64>().unwrap(), get("value=").unwrap().parse::<f64>().unwrap());
                let key = (mu * 1e6).round() as u64;
                if f[0] == "A" { a.insert(key, v); } else { b.insert((j, key), v); }
            }
            "E" | "B_" => {}
            _ => {}
        }
        if f[0] == "E" || (f[0] == "B" && get("q=").is_some()) {
            let (j, aa, q, z) = (get("j=").unwrap().parse::<u32>().unwrap(), get("a=").unwrap().parse::<u32>().unwrap(), get("q=").unwrap().parse::<f64>().unwrap(), get("Z=").unwrap().parse::<f64>().unwrap());
            let key = (q * 1e6).round() as u64;
            if f[0] == "E" { ze.insert((j, key), z); } else { zb.insert((3 - j - aa, key), z); }
        }
    }
    let mut s = String::from("Cayley arm\n");
    let mus: Vec<u64> = a.keys().cloned().collect();
    let b4: [fn(f64) -> f64; 4] = [|_| 1.0, |x| x, |x| x * x.ln(), |x| x * x];
    let b3: [fn(f64) -> f64; 3] = [|_| 1.0, |x| x, |x| x * x.ln()];
    let (mut df4, mut df3, mut n) = (0.0, 0.0, 0);
    for j in 0..3u32 {
        let pts: Vec<(f64, f64)> = mus.iter().filter_map(|&u| Some((u as f64 * 1e-6, a.get(&u)? - b.get(&(j, u))?))).collect();
        if pts.len() < 3 { continue; }
        let (xs, ys): (Vec<f64>, Vec<f64>) = pts.iter().cloned().unzip();
        s += &format!("delta_f,{j}(mu): {}\n", pts.iter().map(|p| format!("{:.4}:{:.7}", p.0, p.1)).collect::<Vec<_>>().join("  "));
        let d3 = fit(&xs, &ys, &b3)[0];
        let d4 = if pts.len() >= 4 { fit(&xs, &ys, &b4)[0] } else { d3 };
        s += &format!("  mu->0: 3-term {d3:.7} 4-term {d4:.7}\n");
        df3 += d3; df4 += d4; n += 1;
    }
    let qs: Vec<u64> = ze.keys().map(|k| k.1).collect::<std::collections::BTreeSet<_>>().into_iter().collect();
    let mut dq = vec![];
    for &u in &qs {
        let me: Vec<f64> = (0..3u32).filter_map(|j| ze.get(&(j, u)).cloned()).collect();
        let mb: Vec<f64> = (0..3u32).filter_map(|c| zb.get(&(c, u)).cloned()).collect();
        if me.len() == 3 && mb.len() == 3 {
            let (e, bb) = (me.iter().sum::<f64>() / 3.0, mb.iter().sum::<f64>() / 3.0);
            s += &format!("q {:.3}: ZE {:?} ZB {:?}  mean ZE - mean ZB = {:.7}\n", u as f64 * 1e-6, me, mb, e - bb);
            dq.push((u as f64 * 1e-6, e - bb));
        }
    }
    let mut dg = f64::NAN;
    if dq.len() >= 3 {
        let (xs, ys): (Vec<f64>, Vec<f64>) = dq.iter().cloned().unzip();
        let bq: [fn(f64) -> f64; 3] = [|_| 1.0, |x| x * x, |x| x * x * x.ln()];
        dg = 0.5 * fit(&xs, &ys, &bq)[0];
        s += &format!("delta_gamma = (ZE - ZB)/2 at q -> 0: {dg:.7} (fit 1, q^2, q^2 ln q)\n");
    }
    if n == 3 {
        let (f4, f3) = (df4 / 3.0, df3 / 3.0);
        s += &format!("axis-averaged delta_f = {f4:.7} (3-term {f3:.7}); kappa_f = {:.4}; kappa_gamma = {:.4}; kappa = kappa_gamma - kappa_f = {:.4}\n", four_pi2 * f4, four_pi2 * dg, four_pi2 * (dg - f4));
    }
    std::fs::write(runs_dir().join("SUMMARY_cayley.txt"), &s).unwrap();
    println!("{s}");
}

/// The rho scan of the photon family at mu = 0.05: delta_f(rho) axis-averaged, and the same shifted by the rho = 1
/// extrapolation offset (delta_f(0) - delta_f(0.05) at rho = 1); kappa(rho) = -4 pi^2 delta_f(rho) (delta_gamma = 0 for the split walk).
#[test]
#[ignore]
fn analyse_scan() {
    let four_pi2 = 4.0 * PI * PI;
    let m1 = read_vals(1.0);
    let at = |m: &std::collections::BTreeMap<(String, u32, u64), f64>| -> Option<f64> {
        let a = m.get(&("A".into(), 0, 50000))?;
        let mut s = 0.0;
        for j in 0..3 {
            s += a - m.get(&("B".into(), j, 50000))?;
        }
        Some(s / 3.0)
    };
    let base = at(&m1).unwrap();
    let off = 0.0775832 - base; // the rho = 1 mu -> 0 axis average (analyse_runs, 4-term fit) minus its mu = 0.05 value
    let mut s = format!("rho scan at mu = 0.05 (axis average of A - B_j), offset to mu -> 0 from rho = 1: {off:.6}\n");
    for rho in [1.0, 1.25, 1.5, 1.75, 2.0] {
        let m = read_vals(rho);
        match at(&m) {
            Some(d) => s += &format!("rho {rho}: delta_f(0.05) {d:.6}  est delta_f(0) {:.6}  kappa {:.3}\n", d + off, -four_pi2 * (d + off)),
            None => s += &format!("rho {rho}: incomplete\n"),
        }
    }
    std::fs::write(runs_dir().join("SUMMARY_scan.txt"), &s).unwrap();
    println!("{s}");
}
