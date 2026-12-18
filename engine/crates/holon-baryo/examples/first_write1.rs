//! FILL-WRITE-1 (campaigns 117, 119): the first frame's write of the heaviest state, then the record's walk. Stake
//! `conformance/omega/FILL_WRITE1_STAKE.md` (frozen at `ef0d5dbf`); builder bound into frozen crate 4 by
//! `engine/kernel/SPEC_S1X_AMEND8_A4.md`. The items between the two span markers are copied verbatim into crate 4's
//! `x_write1.rs`.
//!
//! `write_on` writes `x = -d(n) N_eq` on H0's frames `n = (z / z_first)^2` below the profile's whole frame, hands over at the
//! first grid point at or past it, and from there runs `first_fill1.rs`'s `fill_on` integrator at `Rate::record()` line for
//! line. With `WProf::Start` it is `fill_on` filled in every bit.
//!
//! As a program: `first_write1 <K> <z_first> <z,z,...>` prints `n` and each profile's deficit at the given points. std only.
use holon_baryo::bessel_k_scaled;
use holon_baryo::n_eq;
use holon_baryo::walk::Source;
// ---- span 1 begins ----
/// The write's profile (stake section 1 and the beside rows; the two plants).
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum WProf {
    /// tier one's thirds at frames 3, 6, 9, from the walk's start (the primary)
    W9,
    /// the same thirds, the write starting at frame 1: whole at frame 10
    W9s,
    /// tier one written evenly, `n / 9`
    W9l,
    /// the heavy copy's own beat: thirds at frames 1, 2, 3
    W3,
    /// filled and held at `x = 0` to frame 9, then the record (R-REF's other reference; view P (ii))
    A2W,
    /// W9 handed over at the filled run's own `x` (view P (i))
    W9Xref,
    /// whole at the start: handover at `i_s` with `x = 0` (G-REDUCE)
    Start,
    /// plant P-W-STEP: thirds at frames 2, 4, 6
    PStep,
    /// plant P-REDUCE: whole at the start written `x = +N_eq(z_s)`
    PReduce,
}

/// The frame at which the profile is whole, and its deficit `d(n)` below it.
fn whole_frame(p: WProf) -> f64 {
    match p {
        WProf::W9 | WProf::W9l | WProf::A2W | WProf::W9Xref => 9.0,
        WProf::W9s => 10.0,
        WProf::W3 => 3.0,
        WProf::PStep => 6.0,
        WProf::Start | WProf::PReduce => 0.0,
    }
}

fn deficit(p: WProf, n: f64) -> f64 {
    match p {
        WProf::W9 | WProf::W9Xref => 1.0 - (n / 3.0).floor() / 3.0,
        WProf::W9s => 1.0 - ((n - 1.0) / 3.0).floor().max(0.0) / 3.0,
        WProf::W9l => 1.0 - n / 9.0,
        WProf::W3 => 1.0 - n.floor() / 3.0,
        WProf::PStep => 1.0 - (n / 2.0).floor() / 3.0,
        WProf::A2W | WProf::Start | WProf::PReduce => 0.0,
    }
}

/// H0's frame of a grid point, formed the same way on the builder and the host.
pub fn frame_of(z: f64, z_first: f64) -> f64 {
    (z / z_first) * (z / z_first)
}

/// The builder's output: the source, `x`, the start and the handover index.
pub struct Write {
    pub s: Source,
    pub x: Vec<f64>,
    pub i_s: usize,
    pub z_s: f64,
    pub i_w: usize,
}

/// One step of `fill_on`'s integrator at `Rate::record()`.
fn rec_step(z: &[f64], k: f64, i: usize, xi: f64) -> f64 {
    let zm = (z[i + 1] * z[i]).sqrt();
    let h = z[i + 1] - z[i];
    let (k1m, k2m) = (bessel_k_scaled(1, zm), bessel_k_scaled(2, zm));
    let dm = k * zm * k1m / k2m;
    let fm = 0.5 * zm * zm * k1m * (-zm).exp();
    let e = (-dm * h).exp();
    xi * e + fm * (1.0 - e) / dm
}

/// The write, then the record's walk (stake section 1).
pub fn write_on(z: Vec<f64>, k: f64, z0: f64, z_first: f64, p: WProf) -> Write {
    let n = z.len();
    let i_s = z.partition_point(|&v| v < z0);
    assert!(i_s < n - 1, "start z0 = {} lies beyond the grid", z0);
    let z_s = z[i_s];
    let k1: Vec<f64> = z.iter().map(|&v| bessel_k_scaled(1, v)).collect();
    let k2: Vec<f64> = z.iter().map(|&v| bessel_k_scaled(2, v)).collect();
    let mut w = vec![0.0; n];
    for i in i_s..n {
        w[i] = 0.25 * k * z[i].powi(3) * k1[i] * (-z[i]).exp();
    }
    let nw = whole_frame(p);
    let mut i_w = i_s;
    while i_w < n - 1 && frame_of(z[i_w], z_first) < nw {
        i_w += 1;
    }
    let mut x = vec![0.0; n];
    for i in i_s..i_w {
        x[i] = -deficit(p, frame_of(z[i], z_first)) * n_eq(z[i]);
    }
    x[i_w] = match p {
        WProf::W9Xref => {
            let mut xr = 0.0;
            for i in i_s..i_w {
                xr = rec_step(&z, k, i, xr);
            }
            xr
        }
        WProf::PReduce => n_eq(z_s),
        _ => 0.0,
    };
    for i in i_w..n - 1 {
        x[i + 1] = rec_step(&z, k, i, x[i]);
    }
    let mut g = vec![0.0; n];
    for i in i_s..n {
        let d = k * z[i] * k1[i] / k2[i];
        g[i] = d * x[i];
    }
    let mut wc = vec![0.0; n];
    for i in i_s + 1..n {
        wc[i] = wc[i - 1] + 0.5 * (w[i] + w[i - 1]) * (z[i] - z[i - 1]);
    }
    Write { s: Source { z, g, w, wc }, x, i_s, z_s, i_w }
}

/// A profile by name.
pub fn prof_of(s: &str) -> WProf {
    match s {
        "W9" => WProf::W9,
        "W9s" => WProf::W9s,
        "W9l" => WProf::W9l,
        "W3" => WProf::W3,
        "A2W" => WProf::A2W,
        "W9Xref" => WProf::W9Xref,
        "Start" => WProf::Start,
        "PStep" => WProf::PStep,
        "PReduce" => WProf::PReduce,
        o => panic!("unknown profile {}", o),
    }
}
// ---- span 1 ends ----

fn main() {
    let a: Vec<String> = std::env::args().collect();
    if a.len() < 4 {
        eprintln!("usage: first_write1 <K> <z_first> <z,z,...>");
        std::process::exit(2);
    }
    let zf: f64 = a[2].parse().unwrap();
    for v in a[3].split(',') {
        let z: f64 = v.parse().unwrap();
        let nn = frame_of(z, zf);
        let ds: Vec<String> = ["W9", "W9s", "W9l", "W3"].iter().map(|p| format!("{} {:e}", p, deficit(prof_of(p), nn))).collect();
        println!("z {:e} n {:e} {}", z, nn, ds.join(" "));
    }
}
