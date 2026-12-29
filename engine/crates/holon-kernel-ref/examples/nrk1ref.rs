//! Campaign 118, NU-ROWS-KEPT-1 (`conformance/unify/NU_ROWS_KEPT1_STAKE.md`, frozen 701450b7d), line S: the referee of the new
//! fork's one fragment (`nu_rows_kept1/kernel/e2_rows.wat`), `nrk_rows`: the engine's reader at every site over one beat. Line T's
//! referee is `kr1ref`, unchanged. Every f64 in and out is the hex of its bits.
//!
//! usage: nrk1ref <request file> <answer file>
//!   request, whitespace-separated tokens:
//!     rows c s n0 n1 n2 start(2 complex) hops(15 x 4 complex, row-major)   -> re and im of <W_- psi | W_+ psi>
//!       on each branch, sign +1 and then -1: for h = 0 .. 14 the hop, then V = c 1 - sign i s S, S = pauli_dot(n)
use holon_kernel_ref::walkr::{pauli_dot, C, M2};

/// a matrix on a vector: each row's two products, then their sum
fn on(a: &M2, v: [C; 2]) -> [C; 2] {
    [a[0][0] * v[0] + a[0][1] * v[1], a[1][0] * v[0] + a[1][1] * v[1]]
}

/// `V = c 1 - sign i s S`, its parts formed as `e2_rows.wat` forms them
fn turn(n_axis: [f64; 3], sign: i32, c: f64, sn: f64) -> M2 {
    let sg = sign as f64 * sn;
    let sm = pauli_dot(n_axis);
    [
        [C::new(c + sg * sm[0][0].im, -(sg * sm[0][0].re)), C::new(0.0 + sg * sm[0][1].im, -(sg * sm[0][1].re))],
        [C::new(0.0 + sg * sm[1][0].im, -(sg * sm[1][0].re)), C::new(c + sg * sm[1][1].im, -(sg * sm[1][1].re))],
    ]
}

fn branch(hops: &[M2], v: &M2, start: [C; 2]) -> [C; 2] {
    hops.iter().fold(start, |x, h| on(v, on(h, x)))
}

fn main() {
    let args: Vec<String> = std::env::args().collect();
    let text = std::fs::read_to_string(&args[1]).expect("request");
    let mut tk = text.split_whitespace();
    assert_eq!(tk.next(), Some("rows"), "request kind");
    let w: Vec<f64> = tk.map(|s| f64::from_bits(u64::from_str_radix(s, 16).expect("hex"))).collect();
    assert_eq!(w.len(), 5 + 4 + 120, "request words");
    let z = |i: usize| C::new(w[i], w[i + 1]);
    let start = [z(5), z(7)];
    let hops: Vec<M2> = (0..15).map(|h| { let b = 9 + 8 * h; [[z(b), z(b + 2)], [z(b + 4), z(b + 6)]] }).collect();
    let axis = [w[2], w[3], w[4]];
    let p = branch(&hops, &turn(axis, 1, w[0], w[1]), start);
    let m = branch(&hops, &turn(axis, -1, w[0], w[1]), start);
    let o = m[0].conj() * p[0] + m[1].conj() * p[1];
    std::fs::write(&args[2], format!("{:016x}\n{:016x}\n", o.re.to_bits(), o.im.to_bits())).expect("answer");
}
