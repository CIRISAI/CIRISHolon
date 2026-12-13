//! SPEC_S1X amendment 8 section 6: lane W's table writer. Every table is the frozen instrument's: `Ticks::new(&source(K),
//! &edges_tau(n, Z0, Z1))` (crate 2), or FIRST-HEAT-2's cell, `ticks_abs(late_source(K, z0, start), edges_tau(n, z_s, Z1))`
//! (crate 4's `x_heat`), written as `m` (u64), `decays`, `OM`, `SV`, `H` (TS's format).
//! usage: wframes scripts <dir>                                   the scripts' tables (section 7)
//!        wframes ladder <dir> <prefix> <K> <n,n,...>             <prefix>_t<n> = Ticks::new(&source(K), &edges_tau(n, Z0, Z1))
//!        wframes cell <dir> <prefix> <K> <z0> <thermal|N_i> <n,n,...>   <prefix>_t<n> = FIRST-HEAT-2's cell
//!        wframes a2cell <dir> <prefix> <K> <z_ext> <z0> <thermal|N_i> <n,n,...> [step_mult]   FIRST-HEAT-2 A2's builder (crate 4 x_heat2)
//!        wframes a2zfirst                                       A2_CELLS and z_first per width (round-trip decimals)
//!        wframes kwash | zfirst <a> <M>                         FIRST-HEAT-3 amendment 5: the record K; z_first at a width
//!        wframes a2grid <z_ext> <step_mult>                     G-A2x's figures on the frozen spans
//! Each line printed: name, K, m, decays (bits), FNV-1a 64 of the file, sha256 is the caller's.
use holon_kernel_ref::two_sector_scripts::{fnv, Table};
use holon_kernel_ref::walkw_scripts::{tables, WTab};
use ts_baryo::two_sector::{edges_tau, Ticks};
use ts_baryo::walk::{source, Z0, Z1};
use walkw_frozen::x_heat;
use walkw_frozen::x_heat2;
use ts_baryo::walk::{geomspace, NZ};

fn tau(k: f64, n: f64) -> Table {
    let t = Ticks::new(&source(k), &edges_tau(n, Z0, Z1));
    Table { decays: t.decays, om: t.om, sv: t.sv, h: t.h }
}
fn cell(k: f64, z0: f64, n_i: Option<f64>, n: f64) -> Table {
    let (s, _i_s, z_s) = x_heat::late_source_pub(k, z0, n_i);
    let t = x_heat::ticks_abs_pub(&s, &edges_tau(n, z_s, Z1));
    Table { decays: t.decays, om: t.om, sv: t.sv, h: t.h }
}
/// SPEC_S1X amendment 8, amendment 2: the A2 builder on the grid extended to z_ext.
fn a2cell(k: f64, z_ext: f64, z0: f64, n_i: Option<f64>, n: f64, mult: f64) -> (Table, usize, f64) {
    let (g, _) = x_heat2::ext_grid_pub(z_ext, mult);
    let (s, i_s, z_s) = x_heat2::late_on_pub(g, k, z0, n_i);
    let t = x_heat::ticks_abs_pub(&s, &edges_tau(n, z_s, Z1));
    (Table { decays: t.decays, om: t.om, sv: t.sv, h: t.h }, i_s, z_s)
}
fn put(dir: &str, name: &str, k: f64, t: &Table) {
    let b = t.to_bytes();
    std::fs::write(format!("{}/{}.bin", dir, name), &b).unwrap();
    let d = fnv(b.chunks(8).map(|c| u64::from_le_bytes(c.try_into().unwrap())));
    println!("{} K={} m={} decays={:016x} fnv={:016x}", name, k, t.h.len(), t.decays.to_bits(), d);
}
fn rungs(s: &str) -> Vec<f64> {
    s.split(',').map(|x| x.parse().unwrap()).collect()
}

fn main() {
    let a: Vec<String> = std::env::args().collect();
    let dir = a.get(2).cloned().expect("usage: wframes <scripts|ladder|cell> <dir> ...");
    if !["a2grid", "a2zfirst", "kwash", "zfirst"].contains(&a[1].as_str()) {
        std::fs::create_dir_all(&dir).unwrap();
    }
    match a[1].as_str() {
        "scripts" => {
            for t in tables() {
                let tb = match t.kind {
                    WTab::Tau(n) => tau(t.k, n),
                    WTab::Abs { n, z0, n_i } => cell(t.k, z0, Some(n_i), n),
                };
                put(&dir, &t.name, t.k, &tb);
            }
        }
        "ladder" => {
            let (pre, k) = (&a[3], a[4].parse::<f64>().unwrap());
            for n in rungs(&a[5]) {
                put(&dir, &format!("{}_t{}", pre, n), k, &tau(k, n));
            }
        }
        "cell" => {
            let (pre, k, z0) = (&a[3], a[4].parse::<f64>().unwrap(), a[5].parse::<f64>().unwrap());
            let n_i = if a[6] == "thermal" { None } else { Some(a[6].parse::<f64>().unwrap()) };
            for n in rungs(&a[7]) {
                put(&dir, &format!("{}_t{}", pre, n), k, &cell(k, z0, n_i, n));
            }
        }
        "a2cell" => {
            let (pre, k, z_ext, z0) = (&a[3], a[4].parse::<f64>().unwrap(), a[5].parse::<f64>().unwrap(), a[6].parse::<f64>().unwrap());
            let n_i = if a[7] == "thermal" { None } else { Some(a[7].parse::<f64>().unwrap()) };
            let mult = a.get(9).map(|x| x.parse::<f64>().unwrap()).unwrap_or(1.0);
            for n in rungs(&a[8]) {
                let (tb, i_s, z_s) = a2cell(k, z_ext, z0, n_i, n, mult);
                print!("i_s={} z_s={:016x} z_s_fmt={:.8} ", i_s, z_s.to_bits(), z_s);
                put(&dir, &format!("{}_t{}", pre, n), k, &tb);
            }
        }
        "kwash" => {
            println!("{:e}", ts_closure::frame::washout_k(2.24, 228.75, 0.9996, 2.0, 174.0).unwrap());
        }
        "zfirst" => {
            let (zf, np) = x_heat2::z_first_pub(a[2].parse::<f64>().unwrap(), a[3].parse::<f64>().unwrap());
            println!("{{\"z_first\":{:e},\"np\":{:e}}}", zf, np);
        }
        "a2zfirst" => {
            for (a_w, m, kappa, p_th, z_pr) in x_heat2::a2_cells() {
                let (zf, np) = x_heat2::z_first_pub(a_w, m);
                println!("{{\"a\":{:e},\"m\":{:e},\"kappa\":{:e},\"a_th_printed\":{:e},\"z_printed\":{:e},\"z_first\":{:e},\"np\":{:e}}}", a_w, m, kappa, p_th, z_pr, zf, np);
            }
        }
        "a2grid" => {
            let (z_ext, mult) = (a[2].parse::<f64>().unwrap(), a[3].parse::<f64>().unwrap());
            let (g, j) = x_heat2::ext_grid_pub(z_ext, mult);
            let base = geomspace(Z0, Z1, NZ);
            let keep = (0..NZ).all(|i| g[i + j].to_bits() == base[i].to_bits());
            let st = x_heat2::record_step_pub();
            let mut worst = 0.0f64;
            for i in 0..j + 1 {
                worst = worst.max(((g[i + 1] / g[i]).ln() / st - 1.0).abs());
            }
            println!("{{\"prepended\":{},\"lowest\":{:e},\"keep\":{},\"worst\":{:e},\"reach\":{}}}", j, g[0], keep, worst, g[0] <= z_ext);
        }
        m => panic!("unknown mode {}", m),
    }
}
