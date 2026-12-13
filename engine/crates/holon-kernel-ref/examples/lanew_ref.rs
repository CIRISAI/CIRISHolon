//! The referee's side of the stakes' lane-W gates (RANK-JOIN-1 amendment 1's G-PIN, FIRST-HEAT-3's G-A): the same table files and
//! calls as `engine/kernel/lanew_run.mjs`, on `walkw::W` in kernel mode (or platform mode with `--platform`), printed as the same
//! fields in hexadecimal bits, for the gate to compare with the kernel's line field by field.
//! usage: lanew_ref root <tables_dir> <prefix> <c> <y> <h> <d> <eta> <scale> [--platform]
//!        lanew_ref cell <tables_dir> <prefix> <kappa> <p> <n,n,n built> <l,l,l labels> [--platform]
//!        lanew_ref geom <lo> <hi> <n>   the frozen walk.rs's geomspace, one value's bits a line
//!        lanew_ref arith      RANK-JOIN-1's G-ARITH figures on the frozen frame.rs, one `name value` line each (17 significant)
//!        lanew_ref arith_at <n'> <m_mev> <g*> <s2> <v>   THIRD-JOIN-1's G-ARITH: washout_k(m, g*, s2, 2, v), final_horizon_from_epoch(n', g*, v) / N_meas,
//!                             lightest_mass_mev of that horizon, epoch_temperature_gev(n', g*), on holon_closure::frame (17 significant)
//!        root ... <scale> [<nlo> <nhi> <npts>] [--platform]   the scan is optional (default 1, 1e9, 1200; THIRD-JOIN-1 reads 1, 1e10, 1400)
use holon_kernel_ref::two_sector::Mode;
use holon_kernel_ref::two_sector_scripts::{fnv, Table};
use holon_kernel_ref::walkw::W;
use ts_closure::frame::*;

fn hx(x: f64) -> String {
    format!("{:016x}", x.to_bits())
}
fn load(w: &mut W, dir: &str, prefix: &str, built: &[f64], labels: &[f64]) {
    for (t, (&n, &l)) in built.iter().zip(labels.iter()).enumerate() {
        let tb = Table::load(dir, &format!("{}_t{}", prefix, n));
        w.write_table(t, &tb.om, &tb.sv, &tb.h);
        assert_eq!(w.sxw_frames(t as i32, tb.h.len() as i32, tb.decays, l), 1, "sxw_frames refused");
    }
}
fn list(s: &str) -> Vec<f64> {
    s.split(',').map(|x| x.parse().unwrap()).collect()
}

fn main() {
    let a: Vec<String> = std::env::args().collect();
    let mode = if a.iter().any(|x| x == "--platform") { Mode::Platform } else { Mode::Kernel };
    let mut w = W::new(mode);
    w.sxw_init();
    match a[1].as_str() {
        "root" => {
            let v: Vec<f64> = a[4..10].iter().map(|x| x.parse().unwrap()).collect();
            // THIRD-JOIN-1: an optional scan `<nlo> <nhi> <npts>` after the six reader values (default 1, 1e9, 1200)
            let sc: Vec<&String> = a[10..].iter().filter(|x| x.as_str() != "--platform").collect();
            let (nlo, nhi, npts): (f64, f64, i32) =
                if sc.len() >= 3 { (sc[0].parse().unwrap(), sc[1].parse().unwrap(), sc[2].parse().unwrap()) } else { (1.0, 1.0e9, 1200) };
            load(&mut w, &a[2], &a[3], &[32.0, 64.0, 128.0], &[32.0, 64.0, 128.0]);
            assert_eq!(w.sxw_grid(0.5, 150, 1e-8, 2.0), 150);
            let nr = w.sxw_solve(v[0], v[1], v[2], v[3], v[4], v[5], nlo, nhi, npts);
            w.sxw_direct(0.5);
            let roots: Vec<String> = (0..nr as usize).map(|q| format!("[{}]", w.roots[q].iter().map(|x| format!("\"{}\"", hx(*x))).collect::<Vec<_>>().join(","))).collect();
            let ad = fnv(w.a[..150].iter().map(|x| x.to_bits()));
            let fd = fnv(w.fscan[..npts as usize].iter().map(|x| x.to_bits()));
            println!(
                "{{\"nroots\":{},\"roots\":[{}],\"imax\":{},\"amax\":\"{}\",\"kstar\":\"{}\",\"nmax\":\"{}\",\"a_digest\":\"{:016x}\",\"fscan_digest\":\"{:016x}\"}}",
                nr, roots.join(","), w.imax, hx(w.amax), hx(w.kstar), hx(w.nmax), ad, fd
            );
        }
        "cell" => {
            let kappa: f64 = a[4].parse().unwrap();
            let p: f64 = a[5].parse().unwrap();
            let (built, labels) = (list(&a[6]), list(&a[7]));
            load(&mut w, &a[2], &a[3], &built, &labels);
            let nets: Vec<String> = (0..3).map(|t| format!("\"{}\"", hx(w.sxw_net(t, p, kappa)))).collect();
            let av = w.sxw_aphys(p, kappa);
            let nv: Vec<f64> = (0..3).map(|t| w.sxw_net(t, p, kappa)).collect();
            let (ra, _, rerr, rorder) = walkw_frozen::x_heat::rich_on_pub(&[labels[0], labels[1], labels[2]], [nv[0], nv[1], nv[2]]);
            // the frozen instrument on the same tables: two_sector_ticks and rich_on (platform arithmetic)
            let inst: Vec<f64> = built
                .iter()
                .map(|&n| {
                    let tb = Table::load(&a[2], &format!("{}_t{}", a[3], n));
                    let tk = ts_baryo::two_sector::Ticks { om: tb.om, sv: tb.sv, h: tb.h, decays: tb.decays };
                    ts_baryo::two_sector::two_sector_ticks(&tk, p, kappa, ts_baryo::walk::Order::ER, ts_baryo::walk::Order::RE, true, true).net_per_decay
                })
                .collect();
            let (ia, _, _, _) = walkw_frozen::x_heat::rich_on_pub(&[labels[0], labels[1], labels[2]], [inst[0], inst[1], inst[2]]);
            println!(
                "{{\"nets\":[{}],\"a\":\"{}\",\"a_fmt\":\"{:+.7e}\",\"rich_a\":\"{}\",\"err\":{:e},\"order\":{},\"inst_a\":\"{}\"}}",
                nets.join(","), hx(av), av, hx(ra), rerr, rorder, hx(ia)
            );
        }
        "arith" => {
            let ms = 0.782187e-12;
            let s2 = 0.9996;
            let m_d = 104.574;
            let n_meas = Universe::new(67.4, 0.685).unwrap().n_final();
            let m1 = lightest_mass_mev(n_meas).unwrap() * 1e-12;
            let t_pin = epoch_temperature_gev(1.68561e4, 228.75).unwrap();
            let t_need = 174.0 * 174.0 / m1;
            let r_rec = (t_pin / t_need) * (t_pin / t_need);
            let k_lo = (m1 / ms) * s2 / 2f64.sqrt();
            let g0 = m_d * m_d * s2 / ms;
            let t_e = g0 / 2.02450;
            let rows: Vec<(&str, f64)> = vec![
                ("m_D_K", 0.601 * 174.0),
                ("K_1", m_d * m_d * s2 / t_pin / ms),
                ("m_D_J", 174.0 * 1.92861f64.powf(0.25)),
                ("m_D_band_lo", 174.0 * (1.92861f64 / 2.0).powf(0.25)),
                ("m_D_band_hi", 174.0 * (2.0f64 * 1.92861).powf(0.25)),
                ("r_R1", 1.92861 * (174.0f64 / 104.574).powi(4)),
                ("T_need_174", t_need),
                ("T_pin", t_pin),
                ("r_record", r_rec),
                ("K_lo", k_lo),
                ("G0", g0),
                ("n_threshold", frames_per_hubble_time_at(t_e, 228.75).unwrap()),
                ("T_threshold", t_e),
                ("m1_over_mstar", m1 / ms),
                ("plant_T_4.76e4_hSM", epoch_temperature_gev(4.76e4, 106.75).unwrap()),
                ("plant_T_pin_hSM", epoch_temperature_gev(1.68561e4, 106.75).unwrap()),
            ];
            for (n, v) in rows {
                println!("{} {:.16e}", n, v);
            }
        }
        "arith_at" => {
            // THIRD-JOIN-1 section 3: the closed loop's four closed forms at one pass, from holon_closure::frame (17 significant)
            use holon_closure::frame as hf;
            let v: Vec<f64> = a[2..7].iter().map(|x| x.parse().unwrap()).collect();
            let (np, m, g, s2, vv) = (v[0], v[1], v[2], v[3], v[4]);
            let n_meas = hf::Universe::new(67.4, 0.685).unwrap().n_final();
            let nf = hf::final_horizon_from_epoch(np, g, vv).unwrap();
            println!("washout_k {:.16e}", hf::washout_k(m, g, s2, 2.0, vv).unwrap());
            println!("r {:.16e}", nf / n_meas);
            println!("lightest_mev {:.16e}", hf::lightest_mass_mev(nf).unwrap());
            println!("t_star_gev {:.16e}", hf::epoch_temperature_gev(np, g).unwrap());
        }
        "geom" => {
            // the frozen walk.rs's geomspace, as bits
            let (lo, hi, n): (f64, f64, usize) = (a[2].parse().unwrap(), a[3].parse().unwrap(), a[4].parse().unwrap());
            for v in ts_baryo::walk::geomspace(lo, hi, n) {
                println!("{}", hx(v));
            }
        }
        m => panic!("unknown mode {}", m),
    }
}
