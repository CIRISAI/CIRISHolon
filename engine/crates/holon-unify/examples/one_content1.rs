//! ONE-CONTENT-1: the first matter table at the supersymmetric content, the partner window from the couplings alone,
//! and the count of independent predictions. Stake `conformance/unify/ONE_CONTENT1_STAKE.md` (campaigns 78 and 84).
//! `cargo run --release -p holon-unify --example one_content1` through the scheduler.
//! `holon-unify` does not depend on `holon-closure`, so the two `g*` conversions of `frame.rs` (`h = 1.66 sqrt(g*)`,
//! `n_M = M_Pl^2/(h M^2)`, `T = M_Pl/sqrt(h n)`) are written out here.
use holon_unify::proton::{lifetime_years, SUPER_K_E_PI0_YEARS};
use holon_unify::running::{unification_scale, Config, D_BAND};
use holon_unify::units::{EPOCH_GEV, M_PLANCK_GEV, M_Z_GEV};

const G_SM: f64 = 106.75;
const G_SUSY: f64 = 228.75;
const ETA_OBS: f64 = 6.1e-10;
const D_FIRST: f64 = 0.0096;
const D_SUSY: f64 = 8.92e-3;
const OLD_WINDOW: (f64, f64) = (522.0, 1724.0);

struct Tally {
    fails: u32,
    plant_miss: u32,
}

fn rel(a: f64, b: f64) -> f64 {
    (a / b - 1.0).abs()
}

fn say(t: &mut Tally, label: &str, detail: String, ok: bool) {
    println!("{label:<8} {detail}: {}", if ok { "holds" } else { "FAILS" });
    if !ok {
        t.fails += 1;
    }
}

fn plant(t: &mut Tally, label: &str, detail: String, caught: bool) {
    println!("{label:<8} {detail}: {}", if caught { "caught" } else { "NOT CAUGHT" });
    if !caught {
        t.plant_miss += 1;
    }
}

// ---- the first table's conversions, `CONST_TAU_WALK.md` ----
fn hubble_coeff(g: f64) -> f64 {
    1.66 * g.sqrt()
}
fn n_m(m_gev: f64, g: f64) -> f64 {
    M_PLANCK_GEV * M_PLANCK_GEV / (hubble_coeff(g) * m_gev * m_gev)
}
fn t_of_n(n: f64, g: f64) -> f64 {
    M_PLANCK_GEV / (hubble_coeff(g) * n).sqrt()
}
/// `eta / eta_obs = d A / (n_M eta_obs)`
fn eta_rel(a: f64, m_gev: f64, g: f64, d: f64) -> f64 {
    d * a / n_m(m_gev, g) / ETA_OBS
}

// plants: a wrong exponent in `g*`
fn hubble_wrong(g: f64) -> f64 {
    1.66 * g // `g*`, not `sqrt(g*)`
}
fn n_m_wrong(m_gev: f64, g: f64) -> f64 {
    M_PLANCK_GEV * M_PLANCK_GEV / (hubble_wrong(g) * m_gev * m_gev)
}
fn t_wrong(n: f64, g: f64) -> f64 {
    // T taken with the exponent of n_M: g*^(-1/2) relative to the SM value
    t_of_n(n, G_SM) * (G_SM / g).sqrt()
}

/// (K, ladder, kappa label, A_phys, printed excess/eta_obs at M = 1.06e16 GeV at g* = 106.75), `CONST_TAU_WALK.md`
const EXCESS: [(u32, &str, &str, f64, f64); 24] = [
    (10, "tau", "2.5e-5", 7.60040e-7, 1.5464e-4),
    (10, "tau", "3e-2", 8.20689e-4, 1.6698e-1),
    (10, "tau", "6e-2", 1.48043e-3, 3.0121e-1),
    (10, "tau", "1e-1", 2.15787e-3, 4.3905e-1),
    (10, "tau", "2e-1", 3.13740e-3, 6.3834e-1),
    (10, "tau", "max", 3.53378e-3, 7.1899e-1),
    (10, "geo", "2.5e-5", -2.83842e-6, -5.7751e-4),
    (10, "geo", "3e-2", -2.97738e-3, -6.0579e-1),
    (10, "geo", "6e-2", -5.21818e-3, -1.0617e0),
    (10, "geo", "1e-1", -7.32005e-3, -1.4894e0),
    (10, "geo", "2e-1", -9.66726e-3, -1.9669e0),
    (10, "geo", "max", -9.88980e-3, -2.0122e0),
    (46, "tau", "2.5e-5", 4.78653e-7, 9.7388e-5),
    (46, "tau", "3e-2", 5.01335e-4, 1.0200e-1),
    (46, "tau", "6e-2", 8.76726e-4, 1.7838e-1),
    (46, "tau", "1e-1", 1.22518e-3, 2.4928e-1),
    (46, "tau", "2e-1", 1.59743e-3, 3.2502e-1),
    (46, "tau", "max", 1.62288e-3, 3.3020e-1),
    (46, "geo", "2.5e-5", -8.00498e-7, -1.6287e-4),
    (46, "geo", "3e-2", -7.95653e-4, -1.6189e-1),
    (46, "geo", "6e-2", -1.31661e-3, -2.6788e-1),
    (46, "geo", "1e-1", -1.70005e-3, -3.4590e-1),
    (46, "geo", "2e-1", -1.75224e-3, -3.5652e-1),
    (46, "geo", "max", -1.84154e-3, -3.7468e-1),
];
/// (M, printed n_M at g* = 106.75)
const NM_ROWS: [(f64, f64); 4] = [(1.0e13, 8.691e10), (1.0e15, 8.691e6), (7.7e15, 1.466e5), (1.06e16, 7.735e4)];
const NM_PAPER_SUSY: [f64; 4] = [5.9368e10, 5.9368e6, 1.0013e5, 5.2838e4];
/// (K, kappa, n_M, T = M) of table (b), tau ladder, rows with n >= 30
const TABLE_B: [(u32, f64, f64, f64); 14] = [
    (10, 3e-2, 1.2916e4, 2.5940e16),
    (10, 6e-2, 2.3299e4, 1.9314e16),
    (10, 1e-1, 3.3960e4, 1.5997e16),
    (10, 1.1e-1, 3.6147e4, 1.5506e16),
    (10, 2e-1, 4.9376e4, 1.3267e16),
    (10, 5e-1, 5.3063e4, 1.2798e16),
    (10, 1.0, 3.3797e4, 1.6036e16),
    (46, 3e-2, 7.8899e3, 3.3189e16),
    (46, 6e-2, 1.3798e4, 2.5098e16),
    (46, 1e-1, 1.9282e4, 2.1231e16),
    (46, 1.1e-1, 2.0305e4, 2.0688e16),
    (46, 2e-1, 2.5140e4, 1.8593e16),
    (46, 5e-1, 1.8965e4, 2.1407e16),
    (46, 1.0, 6.1821e3, 3.7494e16),
];
/// the epoch of table (a): (K, n, printed T)
const EPOCH_ROWS: [(u32, f64, f64); 2] = [(10, 5.56e4, 1.25e16), (46, 2.55e4, 1.85e16)];

// ---- the unification run ----
fn unif(m_s: f64, tb: f64) -> holon_unify::running::Unification {
    let cfg = Config { tan_beta: tb, ..Config::stake(m_s) };
    unification_scale(&cfg).unwrap_or_else(|e| panic!("unification_scale(m_S = {m_s}, tan beta = {tb}) refused: {e:?}"))
}

/// The `m_S` (GeV) in `[lo, hi]` at which the decreasing function `f` crosses `target`; `None` if it does not cross.
fn cross_decreasing(f: &dyn Fn(f64) -> f64, target: f64, lo: f64, hi: f64) -> Option<f64> {
    if f(lo) < target || f(hi) > target {
        return None;
    }
    let (mut a, mut b) = (lo.ln(), hi.ln());
    for _ in 0..70 {
        let mid = 0.5 * (a + b);
        if f(mid.exp()) > target {
            a = mid;
        } else {
            b = mid;
        }
    }
    Some((0.5 * (a + b)).exp())
}

const M_LO: f64 = M_Z_GEV;
const M_HI: f64 = 1.0e5;

/// Window `|D| <= band` at `tb`: (lower edge or the floor, upper edge or `M_HI`, lower is the floor).
fn window_d(band: f64, tb: f64) -> (f64, f64, bool) {
    let d = |m: f64| unif(m, tb).d;
    let (lo, floor) = if d(M_LO) <= band { (M_LO, true) } else { (cross_decreasing(&d, band, M_LO, M_HI).unwrap_or(f64::NAN), false) };
    let hi = cross_decreasing(&d, -band, M_LO, M_HI).unwrap_or(M_HI);
    (lo, hi, floor)
}

fn tau_p(m_s: f64, tb: f64) -> f64 {
    let u = unif(m_s, tb);
    lifetime_years(u.m_u, u.inv_u, 1.0).unwrap()
}

fn contains(w: (f64, f64), v: (f64, f64)) -> bool {
    w.0 <= v.0 && w.1 >= v.1
}

// ---- part (c): the dependency table ----
struct P {
    n: u8,
    what: &'static str,
    ins: &'static [&'static str],
    outs: &'static [&'static str],
}

const PREDS: [P; 15] = [
    P { n: 1, what: "w = -1, Lambda = 3/N^2", ins: &["H0OL"], outs: &["N"] },
    P { n: 2, what: "share curve, 55.78 km/s/Mpc", ins: &["N", "H0OL"], outs: &["CURVE"] },
    P { n: 3, what: "neutrino sum 61.36 meV", ins: &["N", "NUFIT"], outs: &["SUM"] },
    P { n: 4, what: "partner window 522 to 1724 GeV", ins: &["EPOCH1", "PDG24", "READER"], outs: &["WINDOW"] },
    P { n: 5, what: "one coupling 1/26.025", ins: &["PDG24", "READER", "MS"], outs: &["MU", "ALPHAU"] },
    P { n: 6, what: "tan beta 45 to 55", ins: &["WALK", "READER", "N", "JOINREL"], outs: &["TANB"] },
    P { n: 7, what: "proton lifetime", ins: &["MU", "ALPHAU"], outs: &["TAUP"] },
    P { n: 8, what: "right-handed neutrino mass", ins: &["WALK1", "CHARGES"], outs: &["EPOCH1"] },
    P { n: 9, what: "step law, constant read", ins: &["STEPLAW"], outs: &["DIFF0"] },
    P { n: 10, what: "no phase, sectors alike give zero", ins: &["STEPLAW"], outs: &["SYM0"] },
    P { n: 11, what: "origin of matter, final horizon 1.979e61", ins: &["WALK1", "WALK", "READER", "N", "JOINREL"], outs: &["EPOCH1", "TSTAR", "NPRED"] },
    P { n: 12, what: "order coefficient at washout 50, 55, 60", ins: &["ORDERC"], outs: &["COEF"] },
    P { n: 13, what: "SU(3) meson 3.7238", ins: &["LINKS"], outs: &["MESON"] },
    P { n: 14, what: "cell width", ins: &["CELLW"], outs: &["WIDTH"] },
    P { n: 15, what: "four-qubit stabilizer fidelity", ins: &["STABF"], outs: &["FID4"] },
];

fn avail(p: &P) -> Vec<&'static str> {
    p.ins.iter().chain(p.outs.iter()).copied().collect()
}
/// `i` depends on `j`: every input atom of `i` is among `j`'s inputs or outputs.
fn depends(i: &P, j: &P) -> bool {
    i.n != j.n && !i.ins.is_empty() && i.ins.iter().all(|a| avail(j).contains(a))
}
/// `i` is fed by `j`: an input atom of `i` is an output atom of `j`.
fn fed_by(i: &P, j: &P) -> bool {
    i.n != j.n && i.ins.iter().any(|a| j.outs.contains(a))
}
/// C1: counted when it depends on no other; for a mutual pair the lower number is counted.
fn c1(preds: &[P]) -> Vec<u8> {
    preds
        .iter()
        .filter(|i| preds.iter().all(|j| !depends(i, j) || (depends(j, i) && j.n > i.n)))
        .map(|p| p.n)
        .collect()
}
/// C2: the C1 predictions that are fed by no other prediction's output.
fn c2(preds: &[P], c1s: &[u8]) -> Vec<u8> {
    preds.iter().filter(|i| c1s.contains(&i.n) && preds.iter().all(|j| !fed_by(i, j))).map(|p| p.n).collect()
}

fn main() {
    let mut t = Tally { fails: 0, plant_miss: 0 };
    let f_n = (G_SM / G_SUSY).sqrt();
    let f_eta = (G_SUSY / G_SM).sqrt();
    let f_t = (G_SM / G_SUSY).powf(0.25);
    println!("g* = {G_SM} -> {G_SUSY}; h = {:.4} -> {:.4}; factors: n_M {f_n:.6}, eta {f_eta:.6}, n 1, T {f_t:.6}", hubble_coeff(G_SM), hubble_coeff(G_SUSY));

    println!("\n=== (a) the first matter table at g* = 228.75");
    // A1 baseline at g* = 106.75
    let mut worst_nm = 0.0f64;
    for &(m, printed) in &NM_ROWS {
        worst_nm = worst_nm.max(rel(n_m(m, G_SM), printed));
    }
    let mut worst_eta = 0.0f64;
    for &(_, _, _, a, printed) in &EXCESS {
        worst_eta = worst_eta.max(rel(eta_rel(a, 1.06e16, G_SM, D_FIRST), printed));
    }
    let mut worst_ep = 0.0f64;
    for &(_, n, tp) in &EPOCH_ROWS {
        worst_ep = worst_ep.max(rel(t_of_n(n, G_SM), tp));
    }
    let mut worst_b = 0.0f64;
    for &(_, _, n, tp) in &TABLE_B {
        worst_b = worst_b.max(rel(t_of_n(n, G_SM), tp));
    }
    say(&mut t, "A1", format!("baseline at g* = 106.75: n_M worst {worst_nm:.2e} (1e-3); 24 excess entries worst {worst_eta:.2e} (1e-3); epoch T worst {worst_ep:.2e} (3e-3); 14 table-(b) T worst {worst_b:.2e} (1e-3)"),
        worst_nm <= 1e-3 && worst_eta <= 1e-3 && worst_ep <= 3e-3 && worst_b <= 1e-3);

    // A2 power law at g* = 228.75 against the recomputation at 106.75
    let mut w2 = 0.0f64;
    for &(m, _) in &NM_ROWS {
        w2 = w2.max(rel(n_m(m, G_SUSY) / n_m(m, G_SM), f_n));
    }
    for &(_, _, _, a, _) in &EXCESS {
        w2 = w2.max(rel(eta_rel(a, 1.06e16, G_SUSY, D_FIRST) / eta_rel(a, 1.06e16, G_SM, D_FIRST), f_eta));
    }
    for &(_, n, _) in EPOCH_ROWS.iter() {
        w2 = w2.max(rel(t_of_n(n, G_SUSY) / t_of_n(n, G_SM), f_t));
    }
    for &(_, _, n, _) in &TABLE_B {
        w2 = w2.max(rel(t_of_n(n, G_SUSY) / t_of_n(n, G_SM), f_t));
    }
    say(&mut t, "A2", format!("every recomputed entry against factor x its g* = 106.75 value: worst relative {w2:.2e} (limit 1e-9); factors n_M {f_n:.6}, eta {f_eta:.6}, T {f_t:.6}"), w2 <= 1e-9);

    // A3 values
    let nm_new: Vec<f64> = NM_ROWS.iter().map(|&(m, _)| n_m(m, G_SUSY)).collect();
    let nm_ok = nm_new.iter().zip(NM_PAPER_SUSY.iter()).all(|(a, b)| rel(*a, *b) <= 1e-3);
    println!("   n_M at g* = 228.75: {:?}", nm_new.iter().map(|x| format!("{x:.4e}")).collect::<Vec<_>>());
    let mut tau_new = Vec::new();
    for m in [1.0e13, 1.0e15, 7.7e15, 1.06e16] {
        for &(k, lad, kap, a, _) in &EXCESS {
            if lad == "tau" {
                tau_new.push((m, k, kap, eta_rel(a, m, G_SUSY, D_FIRST)));
            }
        }
    }
    let max_entry = EXCESS.iter().find(|e| e.0 == 10 && e.1 == "tau" && e.2 == "max").map(|e| eta_rel(e.3, 1.06e16, G_SUSY, D_FIRST)).unwrap();
    let at_least_one: Vec<_> = tau_new.iter().filter(|x| x.3 >= 1.0).collect();
    println!("   tau-ladder entries >= 1 at g* = 228.75: {:?}; K = 10 kappa = 0.2 entry at M = 1.06e16: {:.4}", at_least_one, EXCESS.iter().find(|e| e.0 == 10 && e.1 == "tau" && e.2 == "2e-1").map(|e| eta_rel(e.3, 1.06e16, G_SUSY, D_FIRST)).unwrap());
    say(&mut t, "A3", format!("n_M values within 1e-3: {nm_ok}; K = 10 maximum at M = 1.06e16 = {max_entry:.4} (staked 1.0525, 1e-3); tau entries >= 1: {} (staked exactly 1 of {})", at_least_one.len(), tau_new.len()),
        nm_ok && rel(max_entry, 1.0525) <= 1e-3 && at_least_one.len() == 1);
    {
        let mut cnt = 0usize;
        let mut mx = f64::MIN;
        for m in [1.0e13, 1.0e15, 7.7e15, 1.06e16] {
            for &(_, lad, _, a, _) in &EXCESS {
                if lad == "tau" {
                    let x = eta_rel(a, m, G_SUSY, D_SUSY);
                    mx = mx.max(x);
                    if x >= 1.0 {
                        cnt += 1;
                    }
                }
            }
        }
        println!("   reported, supersymmetric d = {D_SUSY:e}: tau entries >= 1: {cnt}; largest {mx:.4} (paper 0.978, none)");
    }

    // epoch and window
    let edges_new = (EPOCH_GEV.0 * f_t, EPOCH_GEV.1 * f_t);
    println!("   epoch edges: printed ({:.4e}, {:.4e}) -> ({:.5e}, {:.5e}); from n: K = 10 {:.5e} -> {:.5e}, K = 46 {:.5e} -> {:.5e}",
        EPOCH_GEV.0, EPOCH_GEV.1, edges_new.0, edges_new.1, t_of_n(5.56e4, G_SM), t_of_n(5.56e4, G_SUSY), t_of_n(2.55e4, G_SM), t_of_n(2.55e4, G_SUSY));
    let m_u = |m: f64| unif(m, 50.0).m_u;
    let old_hi = cross_decreasing(&m_u, EPOCH_GEV.1, M_LO, M_HI);
    let old_lo = cross_decreasing(&m_u, EPOCH_GEV.0, M_LO, M_HI);
    let new_hi = cross_decreasing(&m_u, edges_new.1, M_LO, M_HI);
    let new_lo = cross_decreasing(&m_u, edges_new.0, M_LO, M_HI);
    println!("   unscaled edges: m_S = {:?} and {:?} (RUNNING1: 522 and 1724)", old_hi, old_lo);
    say(&mut t, "A5", format!("bisection at the unscaled epoch gives {:?} and {:?} against 522 and 1724 (1 %)", old_hi, old_lo),
        old_hi.map_or(false, |x| rel(x, OLD_WINDOW.0) <= 0.01) && old_lo.map_or(false, |x| rel(x, OLD_WINDOW.1) <= 0.01));
    let (nh, nl) = (new_hi.unwrap_or(f64::NAN), new_lo.unwrap_or(f64::NAN));
    println!("   window at g* = 228.75 (d fixed): [{nh:.1}, {nl:.1}] GeV; 3000 GeV inside: {}", nh <= 3000.0 && 3000.0 <= nl);
    say(&mut t, "A4", format!("edges {nh:.1} and {nl:.1} GeV against brackets [840, 1020] and [2790, 3410]"), (840.0..=1020.0).contains(&nh) && (2790.0..=3410.0).contains(&nl));
    let f_d = (D_FIRST / D_SUSY).sqrt();
    let (e2_lo, e2_hi) = (edges_new.0 * f_d, edges_new.1 * f_d);
    println!("   reported, second version (d = {D_SUSY:e}, T x {f_d:.6}): epoch ({e2_lo:.5e}, {e2_hi:.5e}); window [{:?}, {:?}] GeV (paper 835, 2770)",
        cross_decreasing(&m_u, e2_hi, M_LO, M_HI), cross_decreasing(&m_u, e2_lo, M_LO, M_HI));

    println!("   plants");
    let wn = n_m_wrong(1.0e15, G_SUSY) / n_m_wrong(1.0e15, G_SM);
    plant(&mut t, "P-exp", format!("A2 on h ~ g*: n_M factor {wn:.4} against {f_n:.6} (limit 1e-9)"), rel(wn, f_n) > 1e-9);
    let wt = t_wrong(5.56e4, G_SUSY) / t_wrong(5.56e4, G_SM);
    plant(&mut t, "P-T", format!("A2 on T ~ g*^(-1/2): factor {wt:.4} against {f_t:.6} (limit 1e-9)"), rel(wt, f_t) > 1e-9);

    println!("\n=== (b) the partner window from the couplings alone");
    println!("   inputs removed (W_A keeps the 1 to 10 TeV prior of D_BAND; W_B does not): the epoch interval {:?}, g* = 106.75 inside it, tan beta set by the reader (scanned: 10, 30, 50). D_BAND = {D_BAND}.", EPOCH_GEV);
    let band_b = 3.0 * 0.0009 / (0.1179f64 * 0.1179);
    println!("   W_B band = 3 sigma of alpha_s alone = {band_b:.5}");
    let mut b1_ok = true;
    for tb in [50.0, 30.0, 10.0] {
        let (lo, hi, floor) = window_d(D_BAND, tb);
        let ok = contains((lo, hi), OLD_WINDOW);
        println!("   W_A tan beta {tb}: [{lo:.1}{}, {hi:.1}] GeV; contains [522, 1724]: {ok}", if floor { " (floor M_Z)" } else { "" });
        b1_ok &= ok && (tb != 50.0 || floor);
    }
    say(&mut t, "B1", "W_A at tan beta 10, 30, 50 contains [522, 1724]; the tan beta 50 lower edge is the floor M_Z".into(), b1_ok);
    let (a_lo, a_hi, _) = window_d(D_BAND, 50.0);
    say(&mut t, "B2", format!("W_A upper edge at tan beta 50 = {a_hi:.1} GeV in [3.0e4, 4.85e4]"), (3.0e4..=4.85e4).contains(&a_hi));
    let (b_lo, b_hi, _) = window_d(band_b, 50.0);
    let mut b3_all = true;
    let (mut u_lo, mut u_hi) = (f64::INFINITY, 0.0f64);
    for tb in [50.0, 30.0, 10.0] {
        let (lo, hi, _) = window_d(band_b, tb);
        println!("   W_B tan beta {tb}: [{lo:.1}, {hi:.1}] GeV; contains 1724: {}; excludes 522: {}", hi > OLD_WINDOW.1, lo > OLD_WINDOW.0);
        b3_all &= lo > OLD_WINDOW.0 && hi > OLD_WINDOW.1;
        u_lo = u_lo.min(lo);
        u_hi = u_hi.max(hi);
    }
    println!("   union of W_B over tan beta 10, 30, 50 (the couplings-only window): [{u_lo:.1}, {u_hi:.1}] GeV");
    println!("   W_B contains the present window: {}", contains((b_lo, b_hi), OLD_WINDOW));
    say(&mut t, "B3", format!("W_B = [{b_lo:.1}, {b_hi:.1}] GeV against brackets [620, 840] (above 522: {}) and [3430, 4650] (above 1724: {})", b_lo > OLD_WINDOW.0, b_hi > OLD_WINDOW.1),
        (620.0..=840.0).contains(&b_lo) && b_lo > OLD_WINDOW.0 && (3430.0..=4650.0).contains(&b_hi) && b_hi > OLD_WINDOW.1 && b3_all);
    let tau = |m: f64| tau_p(m, 50.0);
    let p_hi = cross_decreasing(&tau, SUPER_K_E_PI0_YEARS, M_LO, M_HI).unwrap_or(M_HI);
    let w_p = (a_lo, a_hi.min(p_hi));
    let tau_in = [OLD_WINDOW.0, 1000.0, OLD_WINDOW.1].iter().map(|&m| tau(m)).fold(f64::INFINITY, f64::min);
    println!("   W_p = [{:.1}, {:.1}] GeV (proton limit {SUPER_K_E_PI0_YEARS:e} yr, k = 1); least tau_p over 522, 1000, 1724 GeV = {tau_in:.3e} yr", w_p.0, w_p.1);
    say(&mut t, "B4", format!("W_p upper edge {:.1} GeV in [1.41e4, 2.35e4]; above 1724; least tau_p in the present window {tau_in:.3e} >= {SUPER_K_E_PI0_YEARS:e}", w_p.1),
        (1.41e4..=2.35e4).contains(&w_p.1) && w_p.1 > OLD_WINDOW.1 && tau_in >= SUPER_K_E_PI0_YEARS);
    say(&mut t, "B5", format!("baseline bisection {:?} and {:?} (same run as A5)", old_hi, old_lo), old_hi.map_or(false, |x| rel(x, OLD_WINDOW.0) <= 0.01) && old_lo.map_or(false, |x| rel(x, OLD_WINDOW.1) <= 0.01));
    let (p_lo, p_hi2, _) = window_d(D_BAND / 10.0, 50.0);
    plant(&mut t, "P-band", format!("|D| <= {:.3} gives [{p_lo:.1}, {p_hi2:.1}] GeV; contains [522, 1724]: {}", D_BAND / 10.0, contains((p_lo, p_hi2), OLD_WINDOW)), !contains((p_lo, p_hi2), OLD_WINDOW));

    println!("\n=== (c) the fifteen predictions: inputs and counted independent");
    for p in PREDS.iter() {
        let deps: Vec<u8> = PREDS.iter().filter(|j| depends(p, j)).map(|j| j.n).collect();
        let feeds: Vec<u8> = PREDS.iter().filter(|j| fed_by(p, j)).map(|j| j.n).collect();
        println!("   {:>2} {:<44} in {:?} out {:?}; depends on {:?}; fed by {:?}", p.n, p.what, p.ins, p.outs, deps, feeds);
    }
    let c1s = c1(&PREDS);
    let c2s = c2(&PREDS, &c1s);
    println!("   C1 (a function of another's inputs and output alone; mutual pairs counted once): {} independent: {:?}", c1s.len(), c1s);
    println!("   C2 (of those, using no other prediction's output): {} independent: {:?}", c2s.len(), c2s);
    let merge = |a: &'static str| -> &'static str { if ["WALK1", "WALK", "STEPLAW", "ORDERC"].contains(&a) { "MODEL" } else { a } };
    let merged: Vec<P> = PREDS.iter().map(|p| P { n: p.n, what: p.what, ins: Box::leak(p.ins.iter().map(|a| merge(*a)).collect::<Vec<&'static str>>().into_boxed_slice()), outs: p.outs }).collect();
    let c1m = c1(&merged);
    println!("   C3 (WALK1, WALK, STEPLAW, ORDERC merged into MODEL; reported): C1 {} {:?}; C2 {:?}", c1m.len(), c1m, c2(&merged, &c1m));
    let mut no_epoch: Vec<P> = Vec::new();
    for p in PREDS.iter() {
        no_epoch.push(if p.n == 4 { P { n: 4, what: p.what, ins: &["PDG24", "READER"], outs: p.outs } } else { P { n: p.n, what: p.what, ins: p.ins, outs: p.outs } });
    }
    let c1n = c1(&no_epoch);
    println!("   C2 with row 4's EPOCH1 removed (reported): C1 {} {:?}; C2 {:?}", c1n.len(), c1n, c2(&no_epoch, &c1n));
    // plant: prediction 4 listing WALK1 and no PDG24 becomes a function of 11's inputs
    let mut altered: Vec<P> = Vec::new();
    for p in PREDS.iter() {
        altered.push(if p.n == 4 { P { n: 4, what: p.what, ins: &["WALK1", "READER"], outs: p.outs } } else { P { n: p.n, what: p.what, ins: p.ins, outs: p.outs } });
    }
    let c1_alt = c1(&altered);
    plant(&mut t, "P-table", format!("prediction 4 with inputs WALK1, READER: C1 counts {} (was {}); 4 counted: {}", c1_alt.len(), c1s.len(), c1_alt.contains(&4)), c1_alt.len() + 1 == c1s.len() && !c1_alt.contains(&4));
    println!("   (reported, not staked: the counts above are the stake's table under its rule)");

    println!("\n=== branches");
    let a1_ok = worst_nm <= 1e-3 && worst_eta <= 1e-3 && worst_ep <= 3e-3 && worst_b <= 1e-3;
    let a5_ok = old_hi.map_or(false, |x| rel(x, OLD_WINDOW.0) <= 0.01) && old_lo.map_or(false, |x| rel(x, OLD_WINDOW.1) <= 0.01);
    let a3_ok = nm_ok && rel(max_entry, 1.0525) <= 1e-3 && at_least_one.len() == 1;
    let a4_ok = (840.0..=1020.0).contains(&nh) && (2790.0..=3410.0).contains(&nl);
    let a_branch = if !a1_ok || !a5_ok || t.plant_miss > 0 {
        "A-B1: instrument fault (A1 or A5 failed, or a plant was missed); not read"
    } else if w2 > 1e-9 {
        "A-B2: the scaling residual exceeds 1e-9"
    } else if a3_ok && a4_ok {
        "A-B3: A3 and A4 hold"
    } else if a3_ok {
        "A-B4: A3 holds, A4 fails; read the edges"
    } else {
        "A-B5: A3 fails; read the values"
    };
    println!("part (a): {a_branch}");
    let b_branch = if t.plant_miss > 0 || old_hi.is_none() {
        "B-B1: instrument fault"
    } else if !b1_ok {
        "B-B2: W_A fails to contain the present window at some tan beta"
    } else if !((3.0e4..=4.85e4).contains(&a_hi) && (620.0..=840.0).contains(&b_lo) && (3430.0..=4650.0).contains(&b_hi) && (1.41e4..=2.35e4).contains(&w_p.1)) {
        "B-B3: W_A contains it, a bracket failed"
    } else {
        "B-B4: all hold; the couplings alone at 3 sigma of alpha_s allow about 730 to 4040 GeV at tan beta 50; W_A (RUNNING1 band, 1 to 10 TeV prior) contains 522 to 1724 with margin; the present window is not a coupling result"
    };
    println!("part (b): {b_branch}");
    println!("checks failed {}, plants not caught {}", t.fails, t.plant_miss);
}
