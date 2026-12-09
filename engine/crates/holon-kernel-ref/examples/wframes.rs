//! SPEC_S1X amendment 8 section 6: lane W's table writer. Every table is the frozen instrument's: `Ticks::new(&source(K),
//! &edges_tau(n, Z0, Z1))` (crate 2), or FIRST-HEAT-2's cell, `ticks_abs(late_source(K, z0, start), edges_tau(n, z_s, Z1))`
//! (crate 4's `x_heat`), written as `m` (u64), `decays`, `OM`, `SV`, `H` (TS's format).
//! usage: wframes scripts <dir>                                   the scripts' tables (section 7)
//!        wframes ladder <dir> <prefix> <K> <n,n,...>             <prefix>_t<n> = Ticks::new(&source(K), &edges_tau(n, Z0, Z1))
//!        wframes cell <dir> <prefix> <K> <z0> <thermal|N_i> <n,n,...>   <prefix>_t<n> = FIRST-HEAT-2's cell
//! Each line printed: name, K, m, decays (bits), FNV-1a 64 of the file, sha256 is the caller's.
use holon_kernel_ref::two_sector_scripts::{fnv, Table};
use holon_kernel_ref::walkw_scripts::{tables, WTab};
use ts_baryo::two_sector::{edges_tau, Ticks};
use ts_baryo::walk::{source, Z0, Z1};
use walkw_frozen::x_heat;

fn tau(k: f64, n: f64) -> Table {
    let t = Ticks::new(&source(k), &edges_tau(n, Z0, Z1));
    Table { decays: t.decays, om: t.om, sv: t.sv, h: t.h }
}
fn cell(k: f64, z0: f64, n_i: Option<f64>, n: f64) -> Table {
    let (s, _i_s, z_s) = x_heat::late_source_pub(k, z0, n_i);
    let t = x_heat::ticks_abs_pub(&s, &edges_tau(n, z_s, Z1));
    Table { decays: t.decays, om: t.om, sv: t.sv, h: t.h }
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
    std::fs::create_dir_all(&dir).unwrap();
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
        m => panic!("unknown mode {}", m),
    }
}
