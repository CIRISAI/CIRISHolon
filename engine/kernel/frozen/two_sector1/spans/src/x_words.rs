use holon_baryo::two_sector::*;
use holon_baryo::walk::*;
use holon_closure::frame::washout_k;

const LADDER: [f64; 3] = [32.0, 64.0, 128.0];
const KAPPA: f64 = 0.0358;
const P: f64 = 0.5;

/// The trace of the excess over equilibrium at the end of the walk, for one word.
fn trace(t: &Ticks, word: &[u8]) -> f64 {
    let s2 = 2.0 * (P * (1.0 - P)).sqrt();
    let c2 = 2.0 * P - 1.0;
    let vec3 = [s2, -s2, c2];
    let eq = N_EQ_PER_FLAVOUR;
    let m = t.h.len();
    let set: Vec<usize> = word.iter().enumerate().filter(|(_, &b)| b == 1).map(|(j, _)| j).collect();
    let mut y = [eq, eq, 0.0f64];
    for k in 0..m {
        y[0] = eq + (y[0] - eq) * (-t.om[k]).exp() + t.sv[k];
        y[2] *= (-0.5 * t.om[k]).exp();
        if !set.is_empty() {
            let hh = set.iter().map(|&j| if k + j < m { t.h[k + j] } else { 0.0 }).sum::<f64>() / set.len() as f64;
            let c = 0.5 * s2 * (y[0] - y[1]) + c2 * y[2];
            let f = ((-KAPPA * hh).exp() - 1.0) * c;
            for j in 0..3 {
                y[j] += f * vec3[j];
            }
        }
    }
    y[0] + y[1] - 2.0 * eq
}

// ---- not part of the span: the wrapper ----
/// `trace(t, word)` of the bound span, unchanged.
pub fn trace_pub(t: &Ticks, word: &[u8]) -> f64 {
    trace(t, word)
}
pub const SPAN_KAPPA: f64 = KAPPA;
pub const SPAN_P: f64 = P;
pub const SPAN_LADDER: [f64; 3] = LADDER;
pub fn span_washout_k() -> f64 {
    washout_k(2.24, 228.75, 0.9996, 2.0, 174.0).unwrap()
}
