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
//!        wframes ffcell <dir> <prefix> <K> <z_ext> <z0> <start> <G> <z_first> <z_y> <G12|-> <P|S|noforce|euler> <n,n,...> [step_mult]
//!        wframes ffx <dir> <name> <K> <z_ext> <z0> <start> <G> <z_first> <z_y> <G12|-> <P|S|noforce|euler|late> <z,z,...>
//!        wframes ffarith <K> <M> <a> <z_first> <z_s>                SPEC_S1X amendment 8, amendment 3: FIRST-FILL-1 (crate 4 x_fill1)
//!        wframes fwcell <dir> <prefix> <K> <z_ext> <z0> <z_first> <prof> <n,n,...>   SPEC_S1X amendment 8, amendment 4: FILL-WRITE-1
//!        wframes fwx <dir> <name> <K> <z_ext> <z0> <z_first> <prof>          its x, g, w, wc tables and indices (crate 4 x_write1)
//!        (start: empty | filled | twice | x0=<v> | <N_i>; the added rate D_X = G / z_first, row 12's G12 / z_first)
//!        wframes dlcell <dir> <prefix> <width> <row> <line> <variant> <n,n,...>       SPEC_S1X amendment 8, amendment 6 (DL2-WASH-1)
//!        wframes dlode <dir> <prefix> <width> <row> <line> <variant> <s> <n,n,...>   G-ODE's continuation on [60, 120]
//!        (tables: m (u64), decays 1.0, OM_P, SV, H, OM_PERP)
//! Each line printed: name, K, m, decays (bits), FNV-1a 64 of the file, sha256 is the caller's.
use holon_kernel_ref::two_sector_scripts::{fnv, Table};
use holon_kernel_ref::walkw_scripts::{tables, WTab};
use ts_baryo::two_sector::{edges_tau, Ticks};
use ts_baryo::walk::{source, Z0, Z1};
use walkw_frozen::x_heat;
use walkw_frozen::x_heat2;
use ts_baryo::walk::{geomspace, NZ};
use walkw_frozen::x_fill1;
use walkw_frozen::x_write1;
use walkw_frozen::x_dl2;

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
/// SPEC_S1X amendment 8, amendment 3: FIRST-FILL-1's start and rate from the mode's arguments.
fn ff_start(s: &str) -> x_fill1::FStart {
    match s {
        "empty" => x_fill1::FStart::Abundance(0.0),
        "filled" => x_fill1::FStart::Filled,
        "twice" => x_fill1::FStart::TwiceEq,
        v if v.starts_with("x0=") => x_fill1::FStart::X0(v[3..].parse().unwrap()),
        v => x_fill1::FStart::Abundance(v.parse().unwrap()),
    }
}
fn ff_rate(g: &str, z_first: &str, z_y: &str, g12: &str, var: &str) -> x_fill1::Rate {
    let (g, zf, zy): (f64, f64, f64) = (g.parse().unwrap(), z_first.parse().unwrap(), z_y.parse().unwrap());
    let mut r = x_fill1::Rate::record();
    r.dx = if g == 0.0 { 0.0 } else { g / zf };
    r.z_y = zy;
    r.d12 = if g12 == "-" { None } else { Some(g12.parse::<f64>().unwrap() / zf) };
    r.src = var == "S";
    r.force = var != "noforce";
    r.euler = var == "euler";
    r
}
fn fput(dir: &str, name: &str, v: &[f64]) -> String {
    let b: Vec<u8> = v.iter().flat_map(|x| x.to_le_bytes()).collect();
    std::fs::write(format!("{}/{}.bin", dir, name), &b).unwrap();
    format!("{:016x}", fnv(v.iter().map(|x| x.to_bits())))
}
/// SPEC_S1X amendment 8, amendment 6: one DL2 table file.
fn dlput(dir: &str, name: &str, t: &(Vec<f64>, Vec<f64>, Vec<f64>, Vec<f64>)) {
    let m = t.2.len();
    let mut b: Vec<u8> = Vec::with_capacity(16 + 32 * m);
    b.extend_from_slice(&(m as u64).to_le_bytes());
    b.extend_from_slice(&1.0f64.to_le_bytes());
    for a in [&t.0, &t.1, &t.2, &t.3] {
        for x in a.iter() {
            b.extend_from_slice(&x.to_le_bytes());
        }
    }
    std::fs::write(format!("{}/{}.bin", dir, name), &b).unwrap();
    let d = fnv(b.chunks(8).map(|c| u64::from_le_bytes(c.try_into().unwrap())));
    println!("{} m={} fnv={:016x}", name, m, d);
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
    if !["a2grid", "a2zfirst", "kwash", "zfirst", "ffarith"].contains(&a[1].as_str()) {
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
        "ffcell" => {
            let (pre, k, z_ext, z0) = (&a[3], a[4].parse::<f64>().unwrap(), a[5].parse::<f64>().unwrap(), a[6].parse::<f64>().unwrap());
            let st = ff_start(&a[7]);
            let r = ff_rate(&a[8], &a[9], &a[10], &a[11], &a[12]);
            let mult = a.get(14).map(|x| x.parse::<f64>().unwrap()).unwrap_or(1.0);
            let (g, _) = x_heat2::ext_grid_pub(z_ext, mult);
            let (s, _x, i_s, z_s) = x_fill1::fill_on_pub(g, k, z0, st, r);
            for n in rungs(&a[13]) {
                let t = x_heat::ticks_abs_pub(&s, &edges_tau(n, z_s, Z1));
                print!("i_s={} z_s={:016x} z_s_fmt={:.8} ", i_s, z_s.to_bits(), z_s);
                put(&dir, &format!("{}_t{}", pre, n), k, &Table { decays: t.decays, om: t.om, sv: t.sv, h: t.h });
            }
        }
        "ffx" => {
            let (nm, k, z_ext, z0) = (&a[3], a[4].parse::<f64>().unwrap(), a[5].parse::<f64>().unwrap(), a[6].parse::<f64>().unwrap());
            let (g, _) = x_heat2::ext_grid_pub(z_ext, 1.0);
            let (s, x, i_s, z_s) = if a[12] == "late" {
                let n_i = if a[7] == "filled" { None } else if a[7] == "empty" { Some(0.0) } else { Some(a[7].parse::<f64>().unwrap()) };
                let (s, i_s, z_s) = x_heat2::late_on_pub(g, k, z0, n_i);
                let n = s.z.len();
                (s, vec![0.0; n], i_s, z_s)
            } else {
                x_fill1::fill_on_pub(g, k, z0, ff_start(&a[7]), ff_rate(&a[8], &a[9], &a[10], &a[11], &a[12]))
            };
            let dz = fput(&dir, &format!("{}_grid", nm), &s.z);
            let dx = fput(&dir, &format!("{}_x", nm), &x);
            let dg = fput(&dir, &format!("{}_g", nm), &s.g);
            let dw = fput(&dir, &format!("{}_w", nm), &s.w);
            let dc = fput(&dir, &format!("{}_wc", nm), &s.wc);
            let views: Vec<String> = a[13]
                .split(',')
                .map(|v| v.parse::<f64>().unwrap())
                .map(|v| {
                    let j = s.z.partition_point(|&q| q < v).min(s.z.len() - 1);
                    let ne = ts_baryo::n_eq(s.z[j]);
                    format!("{{\"z\":{:e},\"zi\":{:e},\"occ\":{:e}}}", v, s.z[j], (x[j] + ne) / ne)
                })
                .collect();
            println!(
                "{{\"n\":{},\"i_s\":{},\"z_s\":\"{:016x}\",\"fnv\":{{\"grid\":\"{}\",\"x\":\"{}\",\"g\":\"{}\",\"w\":\"{}\",\"wc\":\"{}\"}},\"views\":[{}]}}",
                s.z.len(), i_s, z_s.to_bits(), dz, dx, dg, dw, dc, views.join(",")
            );
        }
        "fwcell" => {
            let (pre, k, z_ext, z0, zf) = (&a[3], a[4].parse::<f64>().unwrap(), a[5].parse::<f64>().unwrap(), a[6].parse::<f64>().unwrap(), a[7].parse::<f64>().unwrap());
            let p = x_write1::prof_pub(&a[8]);
            let (g, _) = x_heat2::ext_grid_pub(z_ext, 1.0);
            let (s, _x, i_s, z_s, i_w) = x_write1::write_on_pub(g, k, z0, zf, p);
            for n in rungs(&a[9]) {
                let t = x_heat::ticks_abs_pub(&s, &edges_tau(n, z_s, Z1));
                print!("i_s={} z_s={:016x} z_s_fmt={:.8} i_w={} ", i_s, z_s.to_bits(), z_s, i_w);
                put(&dir, &format!("{}_t{}", pre, n), k, &Table { decays: t.decays, om: t.om, sv: t.sv, h: t.h });
            }
        }
        "fwx" => {
            let (nm, k, z_ext, z0, zf) = (&a[3], a[4].parse::<f64>().unwrap(), a[5].parse::<f64>().unwrap(), a[6].parse::<f64>().unwrap(), a[7].parse::<f64>().unwrap());
            let p = x_write1::prof_pub(&a[8]);
            let (g, _) = x_heat2::ext_grid_pub(z_ext, 1.0);
            let (s, x, i_s, z_s, i_w) = x_write1::write_on_pub(g, k, z0, zf, p);
            let dz = fput(&dir, &format!("{}_grid", nm), &s.z);
            let dx = fput(&dir, &format!("{}_x", nm), &x);
            let dg = fput(&dir, &format!("{}_g", nm), &s.g);
            let dw = fput(&dir, &format!("{}_w", nm), &s.w);
            let dc = fput(&dir, &format!("{}_wc", nm), &s.wc);
            let mut idx = Vec::new();
            for kk in 1..4 {
                let t = 3.0 * kk as f64;
                let ii = s.z.partition_point(|&q| x_write1::frame_pub(q, zf) < t);
                let ip = s.z.partition_point(|&q| q < zf * t.sqrt());
                let mut mn = f64::INFINITY;
                for j in i_s..s.z.len() {
                    mn = mn.min((x_write1::frame_pub(s.z[j], zf) - t).abs());
                }
                idx.push(format!("{{\"k\":{},\"i\":{},\"i_pp\":{},\"min\":{:e}}}", kk, ii, ip, mn));
            }
            println!(
                "{{\"n\":{},\"i_s\":{},\"i_w\":{},\"z_s\":\"{:016x}\",\"fnv\":{{\"grid\":\"{}\",\"x\":\"{}\",\"g\":\"{}\",\"w\":\"{}\",\"wc\":\"{}\"}},\"idx\":[{}]}}",
                s.z.len(), i_s, i_w, z_s.to_bits(), dz, dx, dg, dw, dc, idx.join(",")
            );
        }
        "ffarith" => {
            let v: Vec<f64> = a[2..7].iter().map(|x| x.parse().unwrap()).collect();
            let (k, m, aw, zf, zs) = (v[0], v[1], v[2], v[3], v[4]);
            let y2 = x_fill1::y2_of(k, m);
            let gy = x_fill1::g_of(x_fill1::gamma_y(y2), aw);
            let g12 = x_fill1::g_of(x_fill1::gamma_12(y2), aw);
            for (n, val) in [("y2", y2), ("eq29", x_fill1::eq29()), ("n_eq_fd", x_fill1::n_eq_fd()), ("gamma_y", x_fill1::gamma_y(y2)), ("G_Y", gy), ("D_Y", gy / zf), ("gamma_12", x_fill1::gamma_12(y2)), ("G_12", g12), ("G_gauge", x_fill1::g_gauge(aw)), ("g_U", x_fill1::g_u()), ("D_2zs", x_fill1::d_rec(k, 2.0 * zs)), ("T_1", 1.220890e19 / (2.0 * (1.66 * 228.75f64.sqrt()) * aw).sqrt())] {
                println!("{} {:.16e}", n, val);
            }
        }
        "dlcell" | "dlode" => {
            let pre = &a[3];
            let w = x_dl2::width_named(&a[4]);
            let (row, line, v) = (x_dl2::row_named(&a[5]), x_dl2::line_named(&a[6]), x_dl2::Var::named(&a[7]));
            let (sp, sq, zlo, zhi, rr) = if a[1] == "dlcell" {
                let (sp, sq) = x_dl2::dl_source(w, row, line, v);
                (sp, sq, Z0, Z1, &a[8])
            } else {
                let s: f64 = a[8].parse().unwrap();
                let (sp, sq) = x_dl2::dl_ode_source(w, row, line, v, s);
                (sp, sq, 60.0, 120.0, &a[9])
            };
            for n in rungs(rr) {
                let t = x_dl2::dl_ticks(&sp, &sq, &edges_tau(n, zlo, zhi));
                dlput(&dir, &format!("{}_t{}", pre, n), &t);
            }
        }
        m => panic!("unknown mode {}", m),
    }
}
