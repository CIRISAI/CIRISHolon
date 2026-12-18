//! WC gates that read the referee against the instrument (SPEC_WC section 9): WCG2 and WCG2m.
//! `gatewc_ref [--plant N]`: with a plant the referee carries it (WP1, WP8 must turn WCG2 red; WP10 WCG2m).

use holon_closure::held_reads::{chi_axis, gvec, mode_m as hmode, p_places, Comb, Held, Lattice, Place, Reads, NO_DRIVE};
use holon_kernel_ref::words::{mode_m, Trig, Words, AXIS32, CORNERS, HALF16};

const PLACES3: i32 = (1 << 0) | (1 << 5) | (1 << 10);

fn reads_of(mask: i32) -> Reads {
    if mask == 1 {
        Reads::One(Place(0.0))
    } else {
        Reads::Many(Comb { m: 3, phase: 0.0 })
    }
}

/// Held's mode index for WC state `i` on carrier `kind`, at lattice `lat`.
fn held_index(kind: i32, i: usize, lat: Lattice) -> usize {
    let m = mode_m(kind, i);
    let l = lat.l();
    let scale = match (kind, lat) {
        (CORNERS, Lattice::Full32) => 16,
        _ => 1,
    };
    (m[0] * scale) * l * l + (m[1] * scale) * l + m[2] * scale
}

fn main() {
    let args: Vec<String> = std::env::args().collect();
    let plant: u32 = args.iter().position(|a| a == "--plant").map(|k| args[k + 1].parse().unwrap()).unwrap_or(0);
    let mut fails: Vec<String> = Vec::new();
    let mut g2_fail: Option<String> = None;
    let mut g2m_fail: Option<String> = None;
    let mut worst_rho = 0.0f64;
    let mut worst_rent = 0.0f64;
    let mut worst_km = 0.0f64;
    let mut compared = 0usize;

    // ---- WCG2: platform mode against Held, bit for bit; groups within 1e-12 relative; kernel against platform 1e-13
    let cases: Vec<(i32, Lattice)> = vec![
        (CORNERS, Lattice::Small { l: 2, half: false }),
        (CORNERS, Lattice::Full32),
        (HALF16, Lattice::HalfOffset16),
        (AXIS32, Lattice::Full32),
    ];
    for (kind, lat) in cases {
        for mask in [1i32, PLACES3] {
            let mut w = Words::new(Trig::Platform);
            w.plant = plant;
            w.params(0.02, 0.02, 0.01, 0, 1);
            w.set_carrier(kind);
            w.reads(0, w.nstate as i32, mask);
            let mut wk = Words::new(Trig::Kernel);
            wk.params(0.02, 0.02, 0.01, 0, 1);
            wk.set_carrier(kind);
            wk.reads(0, wk.nstate as i32, mask);
            let ns = w.nstate;
            let idx: Vec<usize> = (0..ns).map(|i| held_index(kind, i, lat)).collect();
            let mut bits = vec![0u32; lat.n_modes()];
            for &j in &idx {
                bits[j] = 1;
            }
            let mut h = Held::with_groups(lat, 0.02, 0.02, reads_of(mask), bits, 1, None);
            let mut rent_w = 0.0;
            for _ in 0..4000 {
                h.beat(holon_closure::held_reads::Pump::Linear(0.01));
                rent_w = w.beat(1);
                wk.beat(1);
            }
            for i in 0..ns {
                let hf = h.f[idx[i]];
                for q in 0..3 {
                    compared += 1;
                    if w.f[i][q].to_bits() != hf[q].to_bits() && g2_fail.is_none() {
                        g2_fail = Some(format!("kind {} {:?} mask {} state {} f[{}]: {:e} vs Held {:e}", kind, lat, mask, i, q, w.f[i][q], hf[q]));
                    }
                    worst_km = worst_km.max((w.f[i][q] - wk.f[i][q]).abs());
                }
            }
            // the groups: Held's group 0 is the distinct modes of the WC states (each corner once)
            let rho_w = w.rho(0, ns);
            let rho_h = h.rho_g(0);
            let rent_mean_w = rent_w / ns as f64;
            let rent_h = h.rent_g[0];
            let dr = ((rho_w - rho_h) / rho_h).abs();
            let dt = ((rent_mean_w - rent_h) / rent_h).abs();
            worst_rho = worst_rho.max(dr);
            worst_rent = worst_rent.max(dt);
            if !(dr <= 1e-12) && g2_fail.is_none() {
                g2_fail = Some(format!("kind {} {:?} mask {} rho {:e} vs {:e}", kind, lat, mask, rho_w, rho_h));
            }
            if !(dt <= 1e-12) && g2_fail.is_none() {
                g2_fail = Some(format!("kind {} {:?} mask {} rent {:e} vs {:e}", kind, lat, mask, rent_mean_w, rent_h));
            }
        }
    }
    if !(worst_km < 1e-13) && g2_fail.is_none() {
        g2_fail = Some(format!("kernel against platform mode: {:e}", worst_km));
    }

    // ---- WCG2m: the moving mode against p_places (mean) and its per-mode pass (bits), HALF16, T = 256
    let t_n = 256usize;
    let n = chi_axis();
    let mut worst_m = 0.0f64;
    for p in [0usize, 5, 10, 15] {
        let mut w = Words::new(Trig::Platform);
        w.plant = plant;
        w.params(0.02, 0.02, 0.01, 1, t_n as i32);
        w.set_carrier(HALF16);
        w.reads(0, 4096, 1 << p);
        for _ in 0..t_n {
            w.beat(0);
        }
        let mean_w = w.rho(0, 4096);
        let mean_i = p_places(&[p as f64], t_n, NO_DRIVE, 1)[0];
        let d = ((mean_w - mean_i) / mean_i).abs();
        worst_m = worst_m.max(d);
        if !(d <= 1e-12) && g2m_fail.is_none() {
            g2m_fail = Some(format!("p {} mean {:e} vs p_places {:e}", p, mean_w, mean_i));
        }
        // p_places_n's per-mode pass, transcribed (one place)
        let tf = t_n as f64;
        for i in 0..4096usize {
            let m = mode_m(HALF16, i);
            let hidx = m[0] * 256 + m[1] * 16 + m[2];
            let k = hmode(hidx, 16).map(|x| 2.0 * std::f64::consts::PI * (x as f64 + 0.5) / 16.0);
            let g = gvec(k);
            let mut f = n;
            let mut pre = [0.0f64; 16];
            let mut th = [0.0f64; 15];
            for t in 0..t_n {
                let x = t as f64 / tf;
                let (delta, h, boost) = (2.0 / tf * (1.0 + x), 2.0 / tf * (1.5 - x), 1.0 + 0.0 * 1.0);
                let e = (-h).exp();
                for s in 0..15 {
                    th[s] = delta * g[s] * if false { boost } else { 1.0 };
                    pre[s + 1] = pre[s] + th[s];
                }
                let pl = p as f64;
                let before = if pl >= 15.0 { pre[15] } else { let ii = pl.floor() as usize; pre[ii] + (pl - ii as f64) * th[ii] };
                let after = pre[15] - before;
                let (s1, c1) = before.sin_cos();
                let (x0, y0) = (f[0], f[1]);
                f[0] = c1 * x0 - s1 * y0;
                f[1] = s1 * x0 + c1 * y0;
                let dd = f[0] * n[0] + f[1] * n[1] + f[2] * n[2];
                for q in 0..3 {
                    f[q] = n[q] * dd + e * (f[q] - n[q] * dd);
                }
                let (s2, c2) = after.sin_cos();
                let (x0, y0) = (f[0], f[1]);
                f[0] = c2 * x0 - s2 * y0;
                f[1] = s2 * x0 + c2 * y0;
            }
            for q in 0..3 {
                if w.f[i][q].to_bits() != f[q].to_bits() && g2m_fail.is_none() {
                    g2m_fail = Some(format!("p {} state {} f[{}]: {:e} vs per-mode pass {:e}", p, i, q, w.f[i][q], f[q]));
                }
            }
        }
    }

    println!("WCG2: {}  ({} FLAV entries compared bit for bit; worst group rho {:.2e}, rent {:.2e} relative; kernel against platform {:.2e})",
        g2_fail.clone().map(|s| format!("FAIL {}", s)).unwrap_or("PASS".into()), compared, worst_rho, worst_rent, worst_km);
    println!("WCG2m: {}  (worst mean against p_places {:.2e} relative; 4 places x 4096 states compared bit for bit)",
        g2m_fail.clone().map(|s| format!("FAIL {}", s)).unwrap_or("PASS".into()), worst_m);
    if g2_fail.is_some() {
        fails.push("WCG2".into());
    }
    if g2m_fail.is_some() {
        fails.push("WCG2m".into());
    }
    println!("{{\"WCG2\":{},\"WCG2m\":{}}}", g2_fail.is_none(), g2m_fail.is_none());
    std::process::exit(if fails.is_empty() { 0 } else { 1 });
}
