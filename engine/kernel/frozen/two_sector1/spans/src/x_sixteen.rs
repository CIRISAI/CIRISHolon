use holon_baryo::two_sector::*;
use holon_baryo::walk::*;
use holon_closure::frame::washout_k;

const LADDER: [f64; 3] = [32.0, 64.0, 128.0];
const KAPPA: f64 = 0.0358;
const P: f64 = 0.5;

/// Trace of the excess at the end: read after `j` of each frame's three sub-steps, with the width of the frame `b` ahead (0 past the end).
fn trace(t: &Ticks, j: usize, b: usize) -> f64 {
    let s2 = 2.0 * (P * (1.0 - P)).sqrt();
    let c2 = 2.0 * P - 1.0;
    let vec3 = [s2, -s2, c2];
    let eq = N_EQ_PER_FLAVOUR;
    let m = t.h.len();
    let width = |k: usize| -> f64 { if k < m { t.h[k..(k + 3).min(m)].iter().sum() } else { 0.0 } };
    let mut y = [eq, eq, 0.0f64];
    let read = |y: &mut [f64; 3], hh: f64| {
        let c = 0.5 * s2 * (y[0] - y[1]) + c2 * y[2];
        let f = ((-KAPPA * hh).exp() - 1.0) * c;
        for i in 0..3 {
            y[i] += f * vec3[i];
        }
    };
    let mut k = 0;
    while k < m {
        let q = 3.min(m - k);
        let w = width(k + 3 * b);
        let at = j.min(q);
        for i in 0..q {
            if i == at {
                read(&mut y, w);
            }
            y[0] = eq + (y[0] - eq) * (-t.om[k + i]).exp() + t.sv[k + i];
            y[2] *= (-0.5 * t.om[k + i]).exp();
        }
        if at == q {
            read(&mut y, w);
        }
        k += q;
    }
    y[0] + y[1] - 2.0 * eq
}

// ---- not part of the span: the wrapper ----
/// `trace(t, j, b)` of the bound span, unchanged.
pub fn trace_pub(t: &Ticks, j: usize, b: usize) -> f64 {
    trace(t, j, b)
}
/// The span's own constants, for the gate.
pub const SPAN_KAPPA: f64 = KAPPA;
pub const SPAN_P: f64 = P;
pub const SPAN_LADDER: [f64; 3] = LADDER;
pub fn span_washout_k() -> f64 {
    washout_k(2.24, 228.75, 0.9996, 2.0, 174.0).unwrap()
}
