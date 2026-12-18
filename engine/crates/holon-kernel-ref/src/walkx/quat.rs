//! SPEC_S1X section 1's bound part of `held_reads.rs` at `10559da8` (sha256 `b985a895…`): `mul`, `rot`, `frame`, `beat`,
//! `omega_of`, `SUBS`, `substeps`, `period`, `par_map`, moved source for source with the mode switch threaded through.
use super::trig::Mode;

pub type Q = [f64; 4];

/// Map `f` over `items` on at most `threads` scoped threads (std only); the results come back in order.
pub fn par_map<T: Sync, R: Send, F: Fn(&T) -> R + Sync>(items: &[T], threads: usize, f: F) -> Vec<R> {
    let n = items.len();
    let next = std::sync::atomic::AtomicUsize::new(0);
    let out: std::sync::Mutex<Vec<Option<R>>> = std::sync::Mutex::new((0..n).map(|_| None).collect());
    let nt = threads.max(1).min(n.max(1));
    std::thread::scope(|s| {
        for _ in 0..nt {
            s.spawn(|| loop {
                let i = next.fetch_add(1, std::sync::atomic::Ordering::SeqCst);
                if i >= n {
                    break;
                }
                let r = f(&items[i]);
                out.lock().unwrap()[i] = Some(r);
            });
        }
    });
    out.into_inner().unwrap().into_iter().map(|x| x.unwrap()).collect()
}

pub fn mul(a: Q, b: Q) -> Q {
    let (v1, v2) = ([a[1], a[2], a[3]], [b[1], b[2], b[3]]);
    let dot = v1[0] * v2[0] + v1[1] * v2[1] + v1[2] * v2[2];
    let cr = [v1[1] * v2[2] - v1[2] * v2[1], v1[2] * v2[0] - v1[0] * v2[2], v1[0] * v2[1] - v1[1] * v2[0]];
    [a[0] * b[0] - dot, a[0] * v2[0] + b[0] * v1[0] + cr[0], a[0] * v2[1] + b[0] * v1[1] + cr[1], a[0] * v2[2] + b[0] * v1[2] + cr[2]]
}

/// The instrument calls `th.cos()` and `th.sin()`; the kernel mode one `l1_sincos(th)`.
pub fn rot(m: Mode, a: usize, th: f64) -> Q {
    let (s, c) = match m {
        Mode::Platform => (m.sin(th), m.cos(th)),
        Mode::Kernel => m.sin_cos(th),
    };
    let mut q = [c, 0.0, 0.0, 0.0];
    q[a + 1] = s;
    q
}

pub fn frame(m: Mode, o: [usize; 3], k: [f64; 3]) -> Q {
    let (a, b, c) = (rot(m, o[0], k[o[0]] / 2.0), rot(m, o[1], k[o[1]] / 2.0), rot(m, o[2], k[o[2]]));
    mul(a, mul(b, mul(c, mul(b, a))))
}

/// `p = false`: the frame (axis order 0,1,2). `p = true`: beat P, three frames in the cyclic axis orders.
pub fn beat(m: Mode, p: bool, k: [f64; 3]) -> Q {
    if !p {
        return frame(m, [0, 1, 2], k);
    }
    mul(frame(m, [2, 0, 1], k), mul(frame(m, [1, 2, 0], k), frame(m, [0, 1, 2], k)))
}

pub fn period(m: Mode, om: f64, tol: f64) -> usize {
    for n in 1..=128usize {
        let x = n as f64 * om;
        if ((m.cos(x) - 1.0).powi(2) + m.sin(x).powi(2)).sqrt() < tol {
            return n;
        }
    }
    0
}

/// The beat's 15 sub-steps in TIME order as `(axis, half-angle)`.
pub fn substeps(k: [f64; 3]) -> [(usize, f64); 15] {
    let orders = [[0usize, 1, 2], [1, 2, 0], [2, 0, 1]];
    let mut out = [(0usize, 0.0f64); 15];
    for (f, o) in orders.iter().enumerate() {
        let (a, b, c) = (o[0], o[1], o[2]);
        let seq = [(a, k[a] / 2.0), (b, k[b] / 2.0), (c, k[c]), (b, k[b] / 2.0), (a, k[a] / 2.0)];
        for i in 0..5 {
            out[5 * f + i] = seq[i];
        }
    }
    out
}

/// `omega = atan2(|v|, u0)`.
pub fn omega_of(m: Mode, q: Q) -> f64 {
    let vn = (q[1] * q[1] + q[2] * q[2] + q[3] * q[3]).sqrt();
    m.atan2p(vn, q[0])
}

pub const SUBS: [(usize, f64); 15] = [(0, 1.0), (1, 1.0), (2, 2.0), (1, 1.0), (0, 1.0), (1, 1.0), (2, 1.0), (0, 2.0), (2, 1.0), (1, 1.0), (2, 1.0), (0, 1.0), (1, 2.0), (0, 1.0), (2, 1.0)];
