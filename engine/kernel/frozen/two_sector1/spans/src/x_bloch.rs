use holon_closure::one_read;
fn shared_read_bloch(y: &mut [f64; 3], p: f64, e: f64) {
    let s2 = 2.0 * (p * (1.0 - p)).sqrt();
    let c2 = 2.0 * p - 1.0;
    let b = one_read::bloch([s2, 0.0, -c2], e);
    let half = 0.5 * (y[0] + y[1]);
    let u = one_read::read_bloch(&b, [y[2], 0.0, 0.5 * (y[0] - y[1])]);
    *y = [half + u[2], half - u[2], u[0]];
}

// ---- not part of the span: the wrapper ----
/// `shared_read_bloch(y, p, e)` of the bound span, unchanged.
pub fn shared_read_bloch_pub(y: &mut [f64; 3], p: f64, e: f64) {
    shared_read_bloch(y, p, e)
}
