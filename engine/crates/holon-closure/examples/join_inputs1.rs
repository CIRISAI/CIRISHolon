//! JOIN-INPUTS-1: the joining relation with the Higgs value `v` and the neutrino coupling `y` as stated inputs.
//! Stake `conformance/omega/JOIN_INPUTS1_STAKE.md` (campaigns 72 and 83). Run through the scheduler:
//! `cargo run --release -p holon-closure --example join_inputs1`.
//! The walk is not re-run: `n*` is the primary row of `conformance/omega/FRAME_JOIN1_RUN.txt`, held fixed.
use holon_closure::frame::*;

const G_SUSY: f64 = 228.75;
const V_REC: f64 = 174.0;
const V_EW: f64 = 246.0;
const SIN2B: f64 = 0.9996;
/// the primary row's `n*` and the two other recorded roots (tan beta 55 and 45), `FRAME_JOIN1_RUN.txt`
const N_STAR: f64 = 1.68561e4;
const N_OTHER: [f64; 2] = [7.30602e3, 4.05537e4];
const R1_REC: f64 = 1.92861;
const M_TILDE_1: f64 = 2.24;
const M_TILDE_2: f64 = 8.94;
const BAND: (f64, f64) = (0.5, 2.0);

struct Tally {
    fails: u32,
}

fn rel(a: f64, b: f64) -> f64 {
    (a / b - 1.0).abs()
}

fn say(t: &mut Tally, label: &str, detail: String, ok: bool) {
    println!("{label:<6} {detail}: {}", if ok { "holds" } else { "FAILS" });
    if !ok {
        t.fails += 1;
    }
}

fn plant(label: &str, detail: String, caught: bool, fails_flag: &mut u32) {
    println!("{label:<6} {detail}: {}", if caught { "caught" } else { "NOT CAUGHT" });
    if !caught {
        *fails_flag += 1;
    }
}

/// `r = N_pred / N_meas` through the engine function, with `v_eff = y v` (the relation depends on `y v` only).
fn r_engine(n_star: f64, v: f64, y: f64, n_meas: f64) -> f64 {
    final_horizon_from_epoch(n_star, G_SUSY, y * v).unwrap() / n_meas
}

/// The closed form of the stake's model section, written out: `sqrt(3/8pi) (M_Pl/(y v))^4 / (h n*)`.
fn r_closed(n_star: f64, v: f64, y: f64, n_meas: f64) -> f64 {
    let h = 1.66 * G_SUSY.sqrt();
    (3.0 / (8.0 * std::f64::consts::PI)).sqrt() * (PLANCK_MASS_GEV / (y * v)).powi(4) / (h * n_star) / n_meas
}

/// Plant: `v` entering as the third power (the constant is rescaled so that `v = 174` agrees).
fn r_v3(n_star: f64, v: f64, n_meas: f64) -> f64 {
    r_engine(n_star, V_REC, 1.0, n_meas) * (V_REC / v).powi(3)
}

/// Plant: `y` entering as the second power.
fn r_y2(n_star: f64, y: f64, n_meas: f64) -> f64 {
    r_engine(n_star, V_REC, 1.0, n_meas) / y.powi(2)
}

fn verdict(r: f64) -> &'static str {
    if r < BAND.0 {
        "MISS-LOW"
    } else if r > BAND.1 {
        "MISS-HIGH"
    } else {
        "MET"
    }
}

/// `y^2 = m~ T* / (v^2 sin^2 beta)`, `m~` in meV, `T*` in GeV: `frame_join.rs`'s `lam2`.
fn lambda2(m_tilde_mev: f64, t_star: f64) -> f64 {
    m_tilde_mev * 1.0e-12 * t_star / (V_REC * V_REC * SIN2B)
}

fn main() {
    let mut t = Tally { fails: 0 };
    let mut plant_miss = 0u32;
    let n_meas = Universe::new(67.4, 0.685).unwrap().n_final();
    let m_light = lightest_mass_mev(n_meas).unwrap();
    println!("N_meas = {n_meas:.6e}; m_light(N_meas) = {m_light:.5} meV; n* = {N_STAR:.5e}; g* = {G_SUSY}; v = {V_REC} GeV (record); joining constant {:.4e}", joining_constant(G_SUSY, V_REC).unwrap());

    println!("\n=== v at y_nu = 1");
    let r174 = r_engine(N_STAR, V_REC, 1.0, n_meas);
    let r246 = r_engine(N_STAR, V_EW, 1.0, n_meas);
    println!("r(174) = {r174:.5}  {};  r(246) = {r246:.5}  {}", verdict(r174), verdict(r246));
    say(&mut t, "V1", format!("r(174) = {r174:.5} against the record 1.92861 (relative {:.2e}, limit 1e-5)", rel(r174, R1_REC)), rel(r174, R1_REC) <= 1e-5);
    let ratio = r246 / r174;
    let ratio_paper = (V_REC / V_EW).powi(4);
    say(&mut t, "V2", format!("r(246)/r(174) = {ratio:.7} against (174/246)^4 = {ratio_paper:.7} (relative {:.2e}, limit 1e-6)", rel(ratio, ratio_paper)), rel(ratio, ratio_paper) <= 1e-6);
    say(&mut t, "V3", format!("r(246) = {r246:.5} against 0.48273 (relative {:.2e}, limit 3e-5)", rel(r246, 0.48273)), rel(r246, 0.48273) <= 3e-5);
    // r(y) = r_1 y^-4 in [1/2, 2]  <=>  y in [(r_1/2)^(1/4), (2 r_1)^(1/4)]
    let y_lo = (r174 / BAND.1).powf(0.25);
    let y_hi = (r174 / BAND.0).powf(0.25);
    let (m_lo, m_hi) = (y_lo * V_REC, y_hi * V_REC);
    say(&mut t, "V4", format!("band in m_D = y_nu v: [{m_lo:.2}, {m_hi:.2}] GeV against [172.426, 243.847]; 174 inside {}, 246 outside {}", V_REC >= m_lo && V_REC <= m_hi, V_EW > m_hi),
        rel(m_lo, 172.426) <= 1e-4 && rel(m_hi, 243.847) <= 1e-4 && V_REC >= m_lo && V_REC <= m_hi && V_EW > m_hi);

    println!("\n=== y at v = 174");
    let mut y1_ok = true;
    for y in [0.9, 1.1, 2f64.powf(0.25), 1.5] {
        let r = r_engine(N_STAR, V_REC, y, n_meas);
        let e = rel(r / r174, y.powi(-4));
        println!("   y_nu = {y:.6}: r = {r:.6}, r/r(1) = {:.7}, y_nu^-4 = {:.7}, relative {e:.2e}", r / r174, y.powi(-4));
        y1_ok &= e <= 1e-6;
    }
    say(&mut t, "Y1", "r(y_nu)/r(1) = y_nu^-4 at y = 0.9, 1.1, 2^(1/4), 1.5 (limit 1e-6)".into(), y1_ok);
    let deg = rel(r_engine(N_STAR, V_EW, 1.0, n_meas), r_engine(N_STAR, V_REC, V_EW / V_REC, n_meas));
    let mut cf = 0.0f64;
    for (v, y) in [(V_REC, 1.0), (V_EW, 1.0), (V_REC, 1.1786)] {
        cf = cf.max(rel(r_engine(N_STAR, v, y, n_meas), r_closed(N_STAR, v, y, n_meas)));
    }
    say(&mut t, "Y2", format!("r(246, 1) against r(174, 246/174): relative {deg:.2e}; engine against closed form, worst relative {cf:.2e} (limit 1e-9)"), deg <= 1e-9 && cf <= 1e-9);
    let y_need = r174.powf(0.25);
    say(&mut t, "Y3", format!("y_needed = r_1^(1/4) = {y_need:.5} (staked 1.178450); band in y_nu at v = 174: [{y_lo:.5}, {y_hi:.5}] (staked [0.990954, 1.401421])"),
        rel(y_need, 1.178450) <= 1e-4 && rel(y_lo, 0.990954) <= 1e-4 && rel(y_hi, 1.401421) <= 1e-4);

    println!("\n=== the coupling the frame's spectra give");
    let t_star = epoch_temperature_gev(N_STAR, G_SUSY).unwrap();
    let l2 = lambda2(M_TILDE_1, t_star);
    let y_spec = l2.sqrt();
    println!("   T* = {t_star:.4e} GeV; lambda^2(m~ = {M_TILDE_1} meV) = {l2:.5}; y_spec = {y_spec:.5}; y_needed = {y_need:.5} (relative {:.2e}); y_spec inside the y band: {}", rel(y_spec, y_need), y_spec >= y_lo && y_spec <= y_hi);
    say(&mut t, "Y4", format!("lambda^2 = {l2:.5} against the record 1.389 (absolute {:.2e}, limit 7e-4)", (l2 - 1.389).abs()), (l2 - 1.389).abs() <= 7e-4);
    let s4 = SIN2B * SIN2B;
    let mut y5_ok = true;
    for &(m, paper) in &[(M_TILDE_1, 0.99952), (M_TILDE_2, 0.062750)] {
        let ident = s4 * (m_light / m).powi(2);
        let mut worst = rel(ident, paper); // the staked paper value, 7 digits
        let mut line = format!("   m~ = {m} meV: identity {ident:.7} (staked {paper})");
        for &n in std::iter::once(&N_STAR).chain(N_OTHER.iter()) {
            let ts = epoch_temperature_gev(n, G_SUSY).unwrap();
            let y = lambda2(m, ts).sqrt();
            let r = r_engine(n, V_REC, y, n_meas);
            worst = worst.max(rel(r, ident));
            line += &format!("; n* = {n:.5e}: r(y_spec) = {r:.7}");
        }
        println!("{line}; worst relative {worst:.2e}");
        // the staked 7-digit paper value carries its own rounding (5e-7); the identity itself is held to 1e-9 below
        let id_only = [N_STAR, N_OTHER[0], N_OTHER[1]].iter().map(|&n| rel(r_engine(n, V_REC, lambda2(m, epoch_temperature_gev(n, G_SUSY).unwrap()).sqrt(), n_meas), ident)).fold(0.0f64, f64::max);
        y5_ok &= id_only <= 1e-9 && rel(ident, paper) <= 1e-5;
    }
    say(&mut t, "Y5", "r(y_spec) = sin^4 beta (m_light/m~)^2 at m~ = 2.24 and 8.94 meV, at three n* (identity 1e-9; paper value 1e-5)".into(), y5_ok);
    println!("   reading: with y taken from the spectrum the relation returns its own lightest neutrino; r = 0.99952 is the identity, not a test.");

    println!("\n=== plants");
    let v3_ratio = r_v3(N_STAR, V_EW, n_meas) / r_v3(N_STAR, V_REC, n_meas);
    plant("P-v3", format!("V2 test on v^-3: ratio {v3_ratio:.5} against {ratio_paper:.5} (relative {:.2e}, limit 1e-6)", rel(v3_ratio, ratio_paper)), rel(v3_ratio, ratio_paper) > 1e-6, &mut plant_miss);
    let y2 = 2f64.powf(0.25);
    let y2_ratio = r_y2(N_STAR, y2, n_meas) / r_y2(N_STAR, 1.0, n_meas);
    plant("P-y2", format!("Y1 test on y_nu^-2 at y_nu = 2^(1/4): ratio {y2_ratio:.5} against 0.5 (limit 1e-6)"), rel(y2_ratio, 0.5) > 1e-6, &mut plant_miss);
    let t_wrong = epoch_temperature_gev(N_STAR, 106.75).unwrap();
    let y_mix = lambda2(M_TILDE_1, t_wrong).sqrt();
    let r_mix = r_engine(N_STAR, V_REC, y_mix, n_meas);
    let ident = s4 * (m_light / M_TILDE_1).powi(2);
    plant("P-mix", format!("Y5 test with T* at g* = 106.75: r = {r_mix:.5}, identity {ident:.5} (ratio {:.4}, limit 1e-9)", r_mix / ident), rel(r_mix, ident) > 1e-9, &mut plant_miss);

    println!("\n=== branch");
    let branch = if t.fails > 0 || plant_miss > 0 {
        "B0 instrument fault (a check failed or a plant was not caught); not read"
    } else if verdict(r174) != "MET" {
        "B3 the record is not reproduced: r(174) outside [1/2, 2]"
    } else if r246 < BAND.0 {
        "B1 v = 174 holds, v = 246 does not (band in m_D = [172.426, 243.847] GeV; band in y at v = 174 = [0.991, 1.401])"
    } else {
        "B2 both v in the band"
    };
    println!("{branch}");
    println!("checks failed {}, plants not caught {}", t.fails, plant_miss);
}
