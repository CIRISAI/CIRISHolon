//! ONE-TAN-BETA (conformance/unify/ONE_TAN_BETA_NOTE.md): the tan beta at which the join closes, with the join's factor
//! sqrt 3 (ThirdShare.lean, OwedPay.lean `join_factor_whole_over_copy`), the cell 4 sqrt(ln 2) / 3 (ClosedGroup.lean),
//! JOIN-RATE-1's F_half = 1/2 and F_coup = 1.53446, and THIRD-JOIN-1 amendment 4's located coefficient at that cell,
//! m_c = 1.17630 +- 2.53e-4 (LOCM4.txt). The loop's reader rate is c m y^2 T and nothing else carries m or y
//! (THIRD-JOIN-1 G-MY, difference 0.000e0), so at the cell the join closes where m y^2 = m_c y_H^2:
//! y_J = y_H sqrt(m_c / m). The masses engine (holon-unify `predict`, as third_top.rs calls it) then gives the tan beta at
//! which the unified coupling is y_J and the top pole mass there. Only `predict` is called.
//! usage: one_tan_beta
use holon_unify::masses::*;

const Y_H: f64 = 0.5773502691896258;
const WINDOW: [f64; 3] = [833.0, 1000.0, 2764.0];
const M_C: f64 = 1.17630; // THIRD-JOIN-1 amendment 4, LOCM4.txt
const E_M: f64 = 2.53e-4;
const F_HALF: f64 = 0.5; // JOIN-RATE-1 line H, H-HALF
const F_COUP: f64 = 1.53446; // JOIN-RATE-1 line C

/// tan beta at m_S where the unified coupling y_u equals `y`, on [40, 57], third_top.rs's bracket and G-MONO-T's range, 45 halvings (third_top.rs's root, y in place of y_H)
fn root_y(ms: f64, y: f64) -> Result<(f64, Pred), String> {
    let f = |tb: f64| -> Result<f64, String> { predict(&Point::new(ms, tb)).map(|p| p.y_u - y).map_err(|e| format!("Err at tan beta {tb}: {e:?}")) };
    let (mut lo, mut hi) = (40.0f64, 57.0f64);
    let (flo, fhi) = (f(lo)?, f(hi)?);
    if !(flo < 0.0 && fhi > 0.0) {
        return Err(format!("no bracket for y = {y}: {flo:e} at 40, {fhi:e} at 57"));
    }
    for _ in 0..45 {
        let mid = 0.5 * (lo + hi);
        if mid == lo || mid == hi {
            break;
        }
        if f(mid)? < 0.0 { lo = mid } else { hi = mid }
    }
    let tb = 0.5 * (lo + hi);
    let p = predict(&Point::new(ms, tb)).map_err(|e| format!("{e:?}"))?;
    Ok((tb, p))
}

/// tan beta at m_S = 1000 where the top pole mass equals `mt` (top_closure.rs's root)
fn root_mt(mt: f64) -> (f64, Pred) {
    let ms = 1000.0;
    let f = |tb: f64| predict(&Point::new(ms, tb)).unwrap().m_t_pole - mt;
    let (mut lo, mut hi) = (40.0f64, 57.0f64);
    for _ in 0..50 {
        let mid = 0.5 * (lo + hi);
        if f(mid) < 0.0 { lo = mid } else { hi = mid }
    }
    let tb = 0.5 * (lo + hi);
    (tb, predict(&Point::new(ms, tb)).unwrap())
}

fn row(label: &str, x: f64) {
    let m = F_HALF * F_COUP * x;
    let y = Y_H * (M_C / m).sqrt();
    let ey = 0.5 * y * E_M / M_C;
    println!("{label}: X = {x:.6}  m = F_half F_coup X = {m:.6}  y_J = y_H sqrt(m_c / m) = {y:.6} +- {ey:.1e}");
    let (c, s) = MT_POLE_PDG;
    for &ms in &WINDOW {
        match (root_y(ms, y), root_y(ms, y - ey), root_y(ms, y + ey)) {
            (Ok((tb, p)), Ok((tbl, pl)), Ok((tbh, ph))) => println!(
                "  m_S = {ms}: tan beta = {tb:.4} [{tbl:.4}, {tbh:.4}]  m_t = {:.3} GeV [{:.3}, {:.3}]  m_t - {c} = {:+.3} GeV ({:+.2} %, {:+.2} of {s})  M_U = {:.4e}  alpha_s = {:.5}",
                p.m_t_pole, pl.m_t_pole, ph.m_t_pole, p.m_t_pole - c, 100.0 * (p.m_t_pole - c) / c, (p.m_t_pole - c) / s, p.m_u, p.alpha_s
            ),
            (a, _, _) => println!("  m_S = {ms}: {:?}", a.err()),
        }
    }
}

fn main() {
    println!("ONE-TAN-BETA; y_H = 1/sqrt 3 = {Y_H:.16}; m_c = {M_C} +- {E_M} at the cell 4 sqrt(ln 2) / 3 (THIRD-JOIN-1 amendment 4); F_half = {F_HALF}, F_coup = {F_COUP} (JOIN-RATE-1); masses engine predict, Point::new (Delta_b = 0), window m_S = 833, 1000, 2764 GeV");
    let x_c = M_C / (F_HALF * F_COUP);
    println!("X_c = m_c / (F_half F_coup) = {x_c:.5}: the product of F_y F_susy F_U at which the join closes at y_H");
    row("the join's factor as the owed product, X = sqrt 3", 3f64.sqrt());
    row("the owed product at one, X = 1", 1.0);
    row("the record's X_c (check: y_J = y_H)", x_c);
    let (c, s) = MT_POLE_PDG;
    println!("the top's own tan beta at m_S = 1000:");
    for mt in [c - s, c, c + s] {
        let (tb, p) = root_mt(mt);
        let m_need = M_C * (Y_H / p.y_u).powi(2);
        println!(
            "  m_t = {mt:.2}: tan beta = {tb:.4}  y_u = {:.6}  the join closes there at m = m_c (y_H / y_u)^2 = {m_need:.5}, X = {:.5} (X / sqrt 3 = {:.5})",
            p.y_u,
            m_need / (F_HALF * F_COUP),
            m_need / (F_HALF * F_COUP) / 3f64.sqrt()
        );
    }
    // MASSES-1's rule at m_S = 1000 alone (third_top.rs `band`, `overlaps`): the top at the join's tan beta meets when
    // 1.03 m_t >= c - s and 0.97 m_t <= c + s, so m_t in [(c - s) / 1.03, (c + s) / 0.97]; the product X at each edge
    let (mlo, mhi) = ((c - s) / (1.0 + THEORY), (c + s) / (1.0 - THEORY));
    println!("MASSES-1's bar at m_S = 1000: the top at the join's tan beta meets for m_t in [{mlo:.4}, {mhi:.4}] GeV");
    let mut xs = Vec::new();
    for mt in [mlo, mhi] {
        let (tb, p) = root_mt(mt);
        let x = M_C * (Y_H / p.y_u).powi(2) / (F_HALF * F_COUP);
        xs.push(x);
        println!("  edge m_t = {mt:.4}: tan beta = {tb:.4}  y_u = {:.6}  X = {x:.5}", p.y_u);
    }
    println!("the product F_y F_susy F_U for which one tan beta serves the join and the top under MASSES-1's bar: [{:.4}, {:.4}]", xs[1], xs[0]);
}
