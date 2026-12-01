//! The two-sector walk: leptons and antileptons as two separate flavour density matrices, the decay with NO CP asymmetry (epsilon = 0),
//! the same washout and reader on both, and the ONLY difference the order of the two steps inside a frame (leptons evolve-then-read,
//! antileptons read-then-evolve). Written BEFORE `holon_baryo::two_sector` exists. Arithmetic on the two-flavour model's walk; no claim
//! about nature.
//!
//! STATED BEFORE RUNNING (tolerances):
//!  (a), (c), (d): exact or round-off, 1e-12 relative to the total yield per decay.
//!  (b): measured order |q - 1| < 0.05 (q = -slope of ln|net| on ln n over n = 128, 256, 512), and |net(512)| < |net(16)|/25 (1/n would give 32).
//!  (e): the net asymmetry per decay over the symmetric single-sector yield per decay equals -D(n) of `order_defect` to 1e-10 relative PLUS AN ABSOLUTE FLOOR OF 1e-12 added after the first run (it failed by 3e-10 relative where D = 1e-4 sits next to its sign change: the two sectors differ by rounding of order 1e-14 of the yield, which is large against a D that small; the floor is that rounding, not a physical tolerance) (two independent
//!       codes, one formula); and -n*net/(sym yield) equals the banked c to within 6*max(|c|, 0.05)/n + c_err at n = 512. The 6/n band comes
//!       from the next order: D = c/n + c2/n^2, so n D - c = c2/n, and c2 is of the order of c times the dimensionless width of the features
//!       in ln z (taken as up to 6).
//!  (f): total (lepton + antilepton) per decay over twice the single-sector symmetric yield is 1 to within 10/n^2 for n >= 64 (the 1/n terms
//!       of the two orders are equal and opposite, so the first correction is second order); the excess of each sector stays positive
//!       semidefinite and each sector's absolute population (excess plus equilibrium) has smallest eigenvalue >= 0.5 - 1e-12.
use holon_baryo::two_sector::*;
use holon_baryo::walk::*;

const POINTS: [(f64, f64, f64); 3] = [(10.0, 0.5, 1.0), (30.0, 0.3, 3.0), (100.0, 0.15, 0.5)];

fn yield_scale(n: &Net) -> f64 {
    n.total_per_decay.abs().max(1e-300)
}

/// (a) Same order in both sectors: no net asymmetry at any n, kappa, K, p.
#[test]
fn a_same_order_gives_no_net_asymmetry() {
    for &(k, p, kap) in POINTS.iter() {
        let s = source(k);
        for &n in [1.0, 4.0, 16.0, 64.0, 256.0].iter() {
            let e = edges_geo(n, 0.0);
            for ord in [Order::ER, Order::RE, Order::Sym] {
                let net = two_sector(&s, p, kap, &e, ord, ord, true, true);
                assert!(net.net_per_decay.abs() <= 1e-12 * yield_scale(&net), "K={} p={} kappa={} n={} {:?}: {:e}", k, p, kap, n, ord, net.net_per_decay);
            }
        }
    }
}

/// (b) Opposite orders: the net falls as 1/n and vanishes as n grows.
#[test]
fn b_continuum_limit_first_order_and_vanishing() {
    for &(k, p, kap) in POINTS.iter() {
        let s = source(k);
        let ladder = FRAME_LADDER;
        let net: Vec<f64> = ladder.iter().map(|&n| net_asymmetry_with(&s, p, kap, n).net_per_decay).collect();
        assert!(net.iter().all(|x| *x != 0.0 && x.is_finite()));
        let m = ladder.len();
        let x: Vec<f64> = ladder[m - 3..].iter().map(|n| n.ln()).collect();
        let y: Vec<f64> = net[m - 3..].iter().map(|v| v.abs().ln()).collect();
        let (mx, my) = (x.iter().sum::<f64>() / 3.0, y.iter().sum::<f64>() / 3.0);
        let slope = (0..3).map(|i| (x[i] - mx) * (y[i] - my)).sum::<f64>() / (0..3).map(|i| (x[i] - mx) * (x[i] - mx)).sum::<f64>();
        assert!((-slope - 1.0).abs() < 0.05, "K={} p={} kappa={}: order {}", k, p, kap, -slope);
        assert!(net[m - 1].abs() < net[0].abs() / 25.0, "K={} p={} kappa={}: {:e} -> {:e}", k, p, kap, net[0], net[m - 1]);
        // the sign does not change along the ladder
        assert!(net.iter().all(|v| v.signum() == net[0].signum()));
    }
}

/// (c) No reader, no asymmetry; no washout, no asymmetry.
#[test]
fn c_no_reader_and_no_washout_give_no_asymmetry() {
    for &(k, p, kap) in POINTS.iter() {
        let s = source(k);
        for &n in [1.0, 4.0, 16.0, 64.0, 256.0].iter() {
            let e = edges_geo(n, 0.0);
            let kappa0 = two_sector(&s, p, 0.0, &e, Order::ER, Order::RE, true, true);
            assert!(kappa0.net_per_decay.abs() <= 1e-12 * yield_scale(&kappa0), "kappa=0 K={} n={}: {:e}", k, n, kappa0.net_per_decay);
            let noread = two_sector(&s, p, kap, &e, Order::ER, Order::RE, true, false);
            assert!(noread.net_per_decay.abs() <= 1e-12 * yield_scale(&noread), "read off K={} n={}: {:e}", k, n, noread.net_per_decay);
            let nowash = two_sector(&s, p, kap, &e, Order::ER, Order::RE, false, true);
            assert!(nowash.net_per_decay.abs() <= 1e-12 * yield_scale(&nowash), "washout off K={} n={}: {:e}", k, n, nowash.net_per_decay);
        }
    }
}

/// (d) Swapping which sector takes which order flips the sign exactly.
#[test]
fn d_swapping_the_orders_flips_the_sign_exactly() {
    for &(k, p, kap) in POINTS.iter() {
        let s = source(k);
        let e = edges_geo(32.0, 0.0);
        let a = two_sector(&s, p, kap, &e, Order::ER, Order::RE, true, true);
        let b = two_sector(&s, p, kap, &e, Order::RE, Order::ER, true, true);
        assert_eq!(a.net_per_decay, -b.net_per_decay, "K={} p={} kappa={}", k, p, kap);
        assert!(a.net_per_decay.abs() > 1e-8, "the net is not zero at K={} p={} kappa={}: {:e}", k, p, kap, a.net_per_decay);
    }
}

/// (e) Consistency with the banked coefficient.
#[test]
fn e_net_asymmetry_is_c_over_n_times_the_symmetric_yield() {
    for &(k, p, kap) in POINTS.iter() {
        let s = source(k);
        
        let (c, c_err, _) = defect_coefficient_ladder(&s, p, kap, &FRAME_LADDER);
        for &n in [32.0, 128.0, 512.0].iter() {
            let (_, _, sym, d) = order_defect_with(&s, p, kap, n);
            let net = net_asymmetry_with(&s, p, kap, n);
            let dd = decays_with(&s, &edges_geo(n, 0.0));
            assert!((dd - net.decays).abs() <= 1e-15 * dd);
            // lepton = ER, antilepton = RE: net = Tr_ER - Tr_RE = -D Tr_sym
            let ratio = net.net_per_decay / (sym / dd);
            assert!((ratio + d).abs() <= 1e-10 * d.abs() + 1e-12, "K={} p={} kappa={} n={}: ratio {:e} vs -D {:e}", k, p, kap, n, ratio, -d);
        }
        let n = 512.0;
        let net = net_asymmetry_with(&s, p, kap, n);
        let sym = walk(&s, p, &[kap], &edges_geo(n, 0.0), Order::Sym, true, true)[0] / net.decays;
        let b = -n * net.net_per_decay / sym; // = c to leading order
        let tol = 6.0 * c.abs().max(0.05) / n + c_err;
        assert!((b - c).abs() <= tol, "K={} p={} kappa={}: n*net/sym = {:e} vs c = {:e} (tol {:e})", k, p, kap, -b, -c, tol);
    }
}

/// (f) Conservation and positivity.
#[test]
fn f_total_yield_and_positivity() {
    for &(k, p, kap) in POINTS.iter() {
        let s = source(k);
        for &n in [64.0, 128.0, 256.0, 512.0].iter() {
            let e = edges_geo(n, 0.0);
            let net = two_sector(&s, p, kap, &e, Order::ER, Order::RE, true, true);
            let sym = walk(&s, p, &[kap], &e, Order::Sym, true, true)[0] / net.decays;
            let r = net.total_per_decay / (2.0 * sym) - 1.0;
            assert!(r.abs() <= 10.0 / (n * n), "K={} p={} kappa={} n={}: total/2sym - 1 = {:e}", k, p, kap, n, r);
            for sec in [&net.lepton, &net.antilepton] {
                assert!(sec.min_excess_eig >= -1e-12, "excess eigenvalue {:e}", sec.min_excess_eig);
                assert!(sec.min_abs_eig >= 0.5 - 1e-12, "absolute eigenvalue {:e}", sec.min_abs_eig);
            }
        }
    }
}

/// The sector is the single-matrix walk acting on the excess: lepton (ER) excess trace is `walk` ER, antilepton (RE) is `walk` RE,
/// to round-off, and the equilibrium (1/2 each flavour) is untouched by the reader and drops out of the net.
#[test]
fn g_each_sector_is_the_single_matrix_walk_on_its_excess() {
    for &(k, p, kap) in POINTS.iter() {
        let s = source(k);
        let e = edges_geo(48.0, 0.0);
        let net = two_sector(&s, p, kap, &e, Order::ER, Order::RE, true, true);
        let er = walk(&s, p, &[kap], &e, Order::ER, true, true)[0];
        let re = walk(&s, p, &[kap], &e, Order::RE, true, true)[0];
        assert!((net.lepton.excess_trace - er).abs() <= 1e-12 * er.abs());
        assert!((net.antilepton.excess_trace - re).abs() <= 1e-12 * re.abs());
        // the source is the decay rate itself into each sector, with no epsilon: equal in both, and no read adds trace
        assert_eq!(net.lepton.src_trace, net.antilepton.src_trace);
        assert!(net.lepton.read_trace.abs() < 1e-12 && net.antilepton.read_trace.abs() < 1e-12);
    }
}

/// The K > 46 rows of `conformance/baryo/overshoot1/TWO_SECTOR_K60_STAKE.md`: the plant (same order gives zero at every new K) and the
/// convergence check (order within 0.05 of 1 at a kappa where the net is not at its sign change), written before the K > 46 runs.
#[test]
fn h_washout_50_to_60_plant_and_convergence() {
    for &k in [50.0, 55.0, 55.2, 60.0].iter() {
        let s = source(k);
        for &p in [0.3, 0.5].iter() {
            for &kap in [0.1, 0.2, 0.3, 1.0].iter() {
                for &n in FRAME_LADDER.iter() {
                    let e = edges_geo(n, 0.0);
                    for ord in [Order::ER, Order::RE, Order::Sym] {
                        let r = two_sector(&s, p, kap, &e, ord, ord, true, true);
                        assert!(r.net_per_decay.abs() <= 1e-12 * r.total_per_decay.abs(), "K={} p={} kappa={} n={} {:?}", k, p, kap, n, ord);
                    }
                }
            }
            let b = bias_scan(&s, p, &[0.2], &FRAME_LADDER)[0].clone();
            assert!((b.order - 1.0).abs() < 0.05, "K={} p={}: order {}", k, p, b.order);
            assert!(b.a_lim < 0.0, "K={} p={}: the net is negative at kappa 0.2", k, p);
        }
    }
}

// NORMALISATION NOTE (added with the K > 46 rows): every A quoted beside these tests (the stake's 3.02e-3 at the joining relation's n* = 4.76e4,
// and the table's A_max column) is in the BANKED normalisation, which is twice the per-decay value (one decay feeds one sector, see
// CONST_TAU_WALK.md): the stake's target 3.02e-3 is 1.51e-3 per decay. The tests above compare ratios and orders and quote no A; no number changed.
