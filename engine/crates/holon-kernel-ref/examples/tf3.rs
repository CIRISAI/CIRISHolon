//! SPEC_S1X amendment 8, amendment 5: TF3-WALK-1's tables (crate 4's `x_tf3`), lane W3's referee (`walkw_tf3`, kernel and platform
//! modes), the general path, the tail in Rust, and the numbers of G-AMP, G-THERM and G-PAIR. Values in and out as f64 bits (hex).
//! usage: tf3 tables <dir> <pre> <variant> <k> <m> <rungs> <sv_scale>
//!        tf3 dl2tables <dir> <pre> <row> <line> <rungs>
//!        tf3 odetables <dir> <pre> <variant> <k> <m> <rungs> <s> <sv_scale> <xe1> <xe2> <xe3>
//!        tf3 tailtab <file> <variant> <k> <m> <dz> <s> <src> <xe1> <xe2> <xe3>
//!        tf3 ref <dir> <pre> <p> <pc> <ps> <kappa> <read> <rungs> [--platform] [--psym] [--start 12 x rungs]
//!        tf3 gen <file> <p> <pc> <ps> <kappa> <read>
//!        tf3 tail <tabfile> <p> <pc> <ps> <kappa> <nm> <h> <zend> <y x 12> [comm]
//!        tf3 therm <variant> <k> <m>
//!        tf3 pair
//! Table files: m (u64), decays (f64), H, W1, W2, W3, Q1, Q2, Q3, SV1, SV2, SV3.
use holon_kernel_ref::two_sector::Mode;
use holon_kernel_ref::walkw_tf3::{tail, TailSpec, T3};
use walkw_frozen::x_dl2;
use walkw_frozen::x_tf3::*;

fn hx(x: f64) -> String {
    format!("{:016x}", x.to_bits())
}
fn ux(s: &str) -> f64 {
    f64::from_bits(u64::from_str_radix(s, 16).unwrap())
}
fn list(s: &str) -> Vec<f64> {
    s.split(',').map(|x| x.parse().unwrap()).collect()
}
fn put(path: &str, cols: &[Vec<f64>]) {
    let m = cols[0].len();
    let mut b: Vec<u8> = Vec::with_capacity(16 + 80 * m);
    b.extend_from_slice(&(m as u64).to_le_bytes());
    b.extend_from_slice(&1.0f64.to_le_bytes());
    for c in cols {
        for v in c {
            b.extend_from_slice(&v.to_le_bytes());
        }
    }
    std::fs::write(path, b).unwrap();
}
fn get(path: &str) -> (Vec<Vec<f64>>, f64) {
    let b = std::fs::read(path).unwrap();
    let m = u64::from_le_bytes(b[0..8].try_into().unwrap()) as usize;
    let rd = |i: usize| f64::from_le_bytes(b[8 * i..8 * i + 8].try_into().unwrap());
    let cols = (0..10).map(|q| (0..m).map(|i| rd(2 + q * m + i)).collect()).collect();
    (cols, rd(1))
}
fn tail_get(path: &str) -> TailSpec {
    let b = std::fs::read(path).unwrap();
    let rd = |i: usize| f64::from_le_bytes(b[8 * i..8 * i + 8].try_into().unwrap());
    let n = u64::from_le_bytes(b[0..8].try_into().unwrap()) as usize;
    let mut sp = TailSpec { z0: rd(1), dz: rd(2), zc: rd(3), s: rd(4), mode: rd(5) as u32, src: rd(6), gs: [0.0; 7], gt: [0.0; 7], cj: [0.0; 3], rj: [0.0; 3], tab: vec![] };
    for k in 0..7 {
        sp.gs[k] = rd(7 + k);
        sp.gt[k] = rd(14 + k);
    }
    for j in 0..3 {
        sp.cj[j] = rd(21 + j);
        sp.rj[j] = rd(24 + j);
    }
    sp.tab = (0..n).map(|i| {
        let mut r = [0.0; 9];
        for q in 0..9 {
            r[q] = rd(27 + 9 * i + q);
        }
        r
    }).collect();
    sp
}
fn cfg(var: &str, k: f64, m: f64) -> Cfg {
    Cfg::named(var, k, m)
}

fn main() {
    let a: Vec<String> = std::env::args().collect();
    match a[1].as_str() {
        "tables" => {
            let c = cfg(&a[4], ux(&a[5]), ux(&a[6]));
            let rungs = list(&a[7]);
            let svs: f64 = a[8].parse().unwrap();
            let (cols, xe) = window(&c, &rungs, svs);
            let mut ms = vec![];
            for (q, n) in rungs.iter().enumerate() {
                put(&format!("{}/{}_t{}.bin", a[2], a[3], n), &cols[q]);
                ms.push(cols[q][0].len());
            }
            let dec = decays_1(c.k, &rungs);
            println!("{{\"xe\":[\"{}\",\"{}\",\"{}\"],\"m\":{:?},\"cn\":\"{}\",\"c\":[\"{}\",\"{}\",\"{}\"],\"dec\":[{}]}}", hx(xe[0]), hx(xe[1]), hx(xe[2]), ms, hx(c.c_n()), hx(c.c_j(0)), hx(c.c_j(1)), hx(c.c_j(2)), dec.iter().map(|x| format!("\"{}\"", hx(*x))).collect::<Vec<_>>().join(","));
        }
        "dl2tables" => {
            let w = x_dl2::width_named("cell");
            let (row, line) = (x_dl2::row_named(&a[4]), x_dl2::line_named(&a[5]));
            for n in list(&a[6]) {
                put(&format!("{}/{}_t{}.bin", a[2], a[3], n), &dl2_columns(w, row, line, n));
            }
            println!("ok");
        }
        "odetables" => {
            let c = cfg(&a[4], ux(&a[5]), ux(&a[6]));
            let s: f64 = a[8].parse().unwrap();
            let svs: f64 = a[9].parse().unwrap();
            let xe = [ux(&a[10]), ux(&a[11]), ux(&a[12])];
            for n in list(&a[7]) {
                let npts: usize = a.get(13).map(|x| x.parse().unwrap()).unwrap_or(2000);
                put(&format!("{}/{}_t{}.bin", a[2], a[3], n), &ode_columns_n(&c, xe, n, s, svs, npts));
            }
            println!("ok");
        }
        "tailtab" => {
            let c = cfg(&a[3], ux(&a[4]), ux(&a[5]));
            let dz: f64 = a[6].parse().unwrap();
            let s: f64 = a[7].parse().unwrap();
            let src: f64 = a[8].parse().unwrap();
            let xe = [ux(&a[9]), ux(&a[10]), ux(&a[11])];
            let (z, tab) = tail_table(&c, xe, dz, s);
            let cn = c.c_n();
            let (gs, gt) = series(cn, c.const_width, 6);
            let mode = match c.mode {
                Mode3::Phys => 0.0,
                Mode3::TwoCopy => 1.0,
                Mode3::Off => 2.0,
            };
            let qon = if c.q_on && c.mode != Mode3::Off { 1.0 } else { 0.0 };
            let mut b: Vec<u8> = vec![];
            b.extend_from_slice(&(z.len() as u64).to_le_bytes());
            for v in [60.0, dz, Z_C, s, mode, src] {
                b.extend_from_slice(&f64::to_le_bytes(v));
            }
            for k in 0..7 {
                b.extend_from_slice(&(qon * gs[k]).to_le_bytes());
            }
            for k in 0..7 {
                b.extend_from_slice(&(qon * gt[k]).to_le_bytes());
            }
            for j in 0..3 {
                b.extend_from_slice(&c.c_j(j).to_le_bytes());
            }
            for j in 0..3 {
                b.extend_from_slice(&r_of(j).to_le_bytes());
            }
            for r in &tab {
                for v in r {
                    b.extend_from_slice(&v.to_le_bytes());
                }
            }
            std::fs::write(&a[2], b).unwrap();
            let (g7s, g7t) = series(cn, c.const_width, 7);
            let g7 = qon * (g7s[7] + g7t[7]);
            let mut ncs = vec![];
            for j in 0..3 {
                let zz: Vec<f64> = (0..z.len()).map(|i| 60.0 + i as f64 * dz).collect();
                let x = x_continue(c.k, j, &zz, xe[j]);
                ncs.push(n_eq(Z_C / r_of(j)) + x[zz.len() - 1]);
            }
            println!("{{\"n\":{},\"zc\":\"{}\",\"g7\":\"{}\",\"m7\":\"{}\",\"nzc\":[\"{}\",\"{}\",\"{}\"]}}", z.len(), hx(Z_C), hx(g7), hx(moment(7)), hx(ncs[0]), hx(ncs[1]), hx(ncs[2]));
        }
        "dl2tail" => {
            // G-DL2's tail: DL2-WASH-1's rates (rec = false) on [60, Z_C], its c_j past it (F = 1), the record's normalisation
            let w = x_dl2::width_named("cell");
            let (row, line) = (x_dl2::row_named(&a[3]), x_dl2::line_named(&a[4]));
            let dz: f64 = a[5].parse().unwrap();
            let v = x_dl2::Var::primary();
            let (zon1, zonj) = x_dl2::switch_ons(w, row, line, v);
            let n = ((Z_C - 60.0) / dz).round() as usize + 1;
            let jp = if row == x_dl2::Row::O3 { 2 } else { 1 };
            let mut b: Vec<u8> = vec![];
            b.extend_from_slice(&(n as u64).to_le_bytes());
            for vv in [60.0, dz, Z_C, 1.0, 1.0, 1.0] {
                b.extend_from_slice(&f64::to_le_bytes(vv));
            }
            let g0: [f64; 7] = [0.5, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0];
            for k in 0..7 {
                b.extend_from_slice(&g0[k].to_le_bytes());
            }
            for k in 0..7 {
                b.extend_from_slice(&g0[k].to_le_bytes());
            }
            let c1 = x_dl2::c_of(v, w.m, x_dl2::M1_D * x_dl2::M1_D);
            let (mj, _) = x_dl2::perp_mass(row);
            let cp = if row == x_dl2::Row::Off { 0.0 } else { x_dl2::c_of(v, w.m, mj * mj) };
            let c1u = if row == x_dl2::Row::Off { 0.0 } else { c1 };
            let mut cj = [c1u, 0.0, 0.0];
            cj[jp] = cp;
            for j in 0..3 {
                b.extend_from_slice(&cj[j].to_le_bytes());
            }
            for j in 0..3 {
                b.extend_from_slice(&r_of(j).to_le_bytes());
            }
            for i in 0..n {
                let z = 60.0 + i as f64 * dz;
                let (rp, rq) = x_dl2::rates_on(w, row, v, z, 1.0, false, zon1, zonj);
                let mut r = [0.0; 9];
                r[0] = rp;
                r[jp] = rq;
                for q in 0..9 {
                    b.extend_from_slice(&r[q].to_le_bytes());
                }
            }
            std::fs::write(&a[2], b).unwrap();
            println!("ok");
        }
        "srcchk" => {
            // G-SRC: j = 1 equals walk::source(K) in every bit; w_j equals DL2-WASH-1's on-shell term in every bit; P-SRC
            let k = ux(&a[2]);
            let rec = holon_baryo_source(k);
            let (g0, w0, _) = source_j(k, 0, false);
            let s1 = g0.iter().zip(rec.0.iter()).all(|(x, y)| x.to_bits() == y.to_bits()) && w0.iter().zip(rec.1.iter()).all(|(x, y)| x.to_bits() == y.to_bits());
            let z = holon_baryo_grid();
            let mut s2 = true;
            let mut ps = false;
            for j in 1..3 {
                let r = r_of(j);
                let (_, wj, _) = source_j(k, j, false);
                let (_, wp, _) = source_j(k, j, true);
                for i in 0..z.len() {
                    let on = (1.0 / r) * x_dl2::w_rec(k * r, z[i] / r);
                    s2 &= wj[i].to_bits() == on.to_bits();
                    ps |= wp[i].to_bits() != on.to_bits();
                }
            }
            println!("{{\"src1\":{},\"wj\":{},\"psrc\":{}}}", s1, s2, ps);
        }
        "ref" => {
            let mode = if a.iter().any(|x| x == "--platform") { Mode::Platform } else { Mode::Kernel };
            let psym = a.iter().any(|x| x == "--psym");
            let (p, pc, ps, kappa): (f64, f64, f64, f64) = (ux(&a[4]), ux(&a[5]), ux(&a[6]), ux(&a[7]));
            let read = a[8] == "1";
            let rungs = list(&a[9]);
            let starts: Option<Vec<f64>> = a.iter().position(|x| x == "--start").map(|i| a[i + 1..i + 1 + 12 * rungs.len()].iter().map(|s| ux(s)).collect());
            let mut nets = vec![];
            let mut ends = vec![];
            for (q, n) in rungs.iter().enumerate() {
                let mut d = T3::new(mode);
                let (cols, dec) = get(&format!("{}/{}_t{}.bin", a[2], a[3], n));
                d.cols = cols;
                d.decays = dec;
                d.p_sym = psym;
                if let Some(s) = &starts {
                    for e in 0..12 {
                        d.start[e] = s[12 * q + e];
                    }
                }
                nets.push(d.net(p, pc, ps, kappa, read));
                ends.push(d.out);
            }
            let e: Vec<String> = ends.iter().map(|o| format!("[{}]", o.iter().map(|x| format!("\"{}\"", hx(*x))).collect::<Vec<_>>().join(","))).collect();
            println!("{{\"nets\":[{}],\"ends\":[{}]}}", nets.iter().map(|x| format!("\"{}\"", hx(*x))).collect::<Vec<_>>().join(","), e.join(","));
        }
        "gen" => {
            let (cols, dec) = get(&a[2]);
            let (p, pc, ps, kappa) = (ux(&a[3]), ux(&a[4]), ux(&a[5]), ux(&a[6]));
            let (net, l, b) = gen_pair(&cols, dec, p, pc, ps, kappa, a[7] == "1", [[0.0; 6]; 2]);
            let all: Vec<String> = l.iter().chain(b.iter()).map(|x| format!("\"{}\"", hx(*x))).collect();
            println!("{{\"net\":\"{}\",\"ends\":[{}]}}", hx(net), all.join(","));
        }
        "tail" => {
            let sp = tail_get(&a[2]);
            let (p, pc, ps, kappa) = (ux(&a[3]), ux(&a[4]), ux(&a[5]), ux(&a[6]));
            let nm: f64 = a[7].parse().unwrap();
            let h: f64 = a[8].parse().unwrap();
            let zend: f64 = a[9].parse().unwrap();
            let mut y0 = [0.0; 12];
            for e in 0..12 {
                y0[e] = ux(&a[10 + e]);
            }
            let comm = match a.get(22).map(|s| s.as_str()) {
                Some("nocomm") => 0.0,
                Some("flip") => -1.0,
                _ => 1.0,
            };
            let nmc = if a.get(22).map(|s| s.as_str()) == Some("nonm") { 1.0 } else { nm };
            let t = [p.sqrt(), (1.0 - p).sqrt() * pc, (1.0 - p).sqrt() * ps];
            let (y, nst) = tail(&sp, y0, t, kappa, nmc, h, zend, comm);
            let trl = (y[0] + y[1]) + y[2];
            let trb = (y[6] + y[7]) + y[8];
            let f = nm * (trl - trb);
            println!("{{\"y\":[{}],\"f\":\"{}\",\"nst\":{}}}", y.iter().map(|x| format!("\"{}\"", hx(*x))).collect::<Vec<_>>().join(","), hx(f), nst);
        }
        "therm" => {
            let c = cfg(&a[2], ux(&a[3]), ux(&a[4]));
            let cn = c.c_n();
            let cw = c.const_width;
            // K1 against the record's Bessel function
            let mut kmax: f64 = 0.0;
            for &x in &[0.01, 0.3, 1.0, 1.9, 2.1, 5.0, 20.0, 60.0] {
                let (_, k1) = k01(x);
                let r = holon_baryo_k1(x);
                kmax = kmax.max((k1 / r - 1.0).abs());
            }
            println!("K1 against the record's bessel_k_scaled at 8 points: max relative {:e}", kmax);
            // G-AMP: closed forms against Simpson over u (M = 1, s = x)
            let mut amp = 0.0f64;
            let mut ampp = 0.0f64;
            for &x in &[1e-3, 0.01, 0.1, 0.3, 0.6, 0.85, 1.2, 1.6, 2.5, 5.0, 20.0, 100.0] {
                let b = bw(x, cn, cw);
                let rp = (x - 1.0) * b;
                let (p, q) = pq(x);
                let s_closed = (x * x / 2.0) * b + rp * p + q;
                let t_closed = x * x / (1.0 + x) + x * x.ln_1p() / (x + 2.0);
                let nsim = 1 << 16;
                let hh = x / nsim as f64;
                let (mut ss, mut tt) = (0.0, 0.0);
                for i in 0..=nsim {
                    let u = -x + i as f64 * hh;
                    let wgt = if i == 0 || i == nsim { 1.0 } else if i % 2 == 1 { 4.0 } else { 2.0 };
                    let up = u - 1.0;
                    let tp = -x - u - 1.0;
                    ss += wgt * (x + u) * (b + 1.0 / (up * up) + rp / up);
                    tt += wgt * (x / 2.0) * (1.0 / (tp * tp) + 1.0 / (up * up) + 1.0 / (tp * up));
                }
                ss *= hh / 3.0;
                tt *= hh / 3.0;
                amp = amp.max((s_closed / ss - 1.0).abs()).max((t_closed / tt - 1.0).abs());
                ampp = ampp.max((2.0 * t_closed / tt - 1.0).abs());
                println!("G-AMP x {:e}: S {:.12e} against {:.12e}; T {:.12e} against {:.12e}", x, s_closed, ss, t_closed, tt);
            }
            println!("G-AMP max relative {:e}; plant P-AMP (T without the 1/2): G_t(0) {} against 0.5, max relative {:e}", amp, 2.0 * series(cn, cw, 2).1[0], ampp);
            // G-THERM (i)
            let (gs, gt) = series(cn, cw, 21);
            println!("series c_N {:e}: g_s {:?}", cn, &gs[0..4]);
            println!("series g_t {:?}", &gt[0..4]);
            let gk: Vec<f64> = (0..=21).map(|k| gs[k] + gt[k]).collect();
            for &zj in &[60.0f64, 200.0] {
                NODES.with(|c| c.set(0));
                let (fs, ft) = therm(zj, cn, cw, true, false, true);
                let nq = NODES.with(|c| c.get());
                let (fs2, ft2) = therm(zj, cn, cw, true, true, true);
                let (ss, st) = f_series(&gs, &gt, zj, 6);
                let f = fs + ft;
                let u = 2.0f64.powi(-53);
                let t7 = gk[7] * moment(7) / zj.powi(14);
                // amendment 1: the ratio condition over the k >= 7 with |t_k| >= u |F|
                let mut rmax: f64 = 0.0;
                for k in 7..=20 {
                    let tk = gk[k] * moment(k) / zj.powi(2 * k as i32);
                    if tk.abs() < u * f.abs() {
                        break;
                    }
                    let tk1 = gk[k + 1] * moment(k + 1) / zj.powi(2 * k as i32 + 2);
                    rmax = rmax.max((tk1 / tk).abs());
                }
                let quad = (f - (fs2 + ft2)).abs();
                let diff = (f - (ss + st)).abs();
                let floor = 4.0 * nq as f64 * u * f.abs();
                let bound = 2.0 * t7.abs() + quad + floor;
                println!("G-THERM (i) z_j {}: F {:.15e} (F_s {:.15e}, F_t {:.15e}), halving {:e}, nodes {}, rounding floor {:e}; series to k = 6 {:.15e}; |diff| {:e} against 2|t_7| + halving + floor {:e}; max ratio over the resolved k >= 7 {:e}: {}", zj, f, fs, ft, quad, nq, floor, ss + st, diff, bound, rmax, diff <= bound && rmax <= 0.5);
            }
            // G-THERM (ii): convergence in c_N at z_j = 1, with and without the subtraction
            for &ris in &[true, false] {
                let f: Vec<f64> = [1.0, 0.5, 0.25, 0.125].iter().map(|&s| { let (a, b) = therm(1.0, cn * s, cw, ris, false, true); a + b }).collect();
                let d1 = (f[1] - f[2]).abs();
                let d2 = (f[2] - f[3]).abs();
                println!("G-THERM (ii) ris {}: F(c), F(c/2), F(c/4), F(c/8) {:.12e} {:.12e} {:.12e} {:.12e}; |F(c/4) - F(c/8)| / |F(c/2) - F(c/4)| {:.6}: {}", ris, f[0], f[1], f[2], f[3], d2 / d1, d2 <= 0.6 * d1);
            }
            for &zj in &[0.1f64, 1.0, 3.0, 10.0, 30.0] {
                let (fs, ft) = therm(zj, cn, cw, true, false, true);
                let (fsc, ftc) = therm(zj, cn, true, true, false, true);
                println!("F at z_j {}: F_s {:.10e}, F_t {:.10e}; constant width F_s {:.10e}, F_t {:.10e}", zj, fs, ft, fsc, ftc);
            }
        }
        "pair" => {
            // G-PAIR: one E on set states against sigma' = sigma e + SV, delta' = delta e g
            let u = 2.0f64.powi(-53);
            let mut worst: f64 = 0.0;
            let mut worstp: f64 = 0.0;
            let cases: [(f64, f64, f64, f64, f64); 3] = [(0.31, -0.17, 0.83, 0.27, 0.011), (-0.0021, 0.0043, 0.37, 0.91, 0.0), (1.7e-3, 9.1e-4, 0.999, 0.12, 2.3e-4)];
            for &(nl, nb, e, g, sv) in &cases {
                let s = sv * 0.5;
                let d = ((nl - nb) * 0.5) * (e * (1.0 - g));
                let (l2, b2) = (((nl * e) + s) - d, ((nb * e) + s) + d);
                let dp = ((nl - nb) * 0.5) * (e * (1.0 - g * g));
                let (l3, b3) = (((nl * e) + s) - dp, ((nb * e) + s) + dp);
                let sig = (nl + nb) * e + sv;
                let del = (nl - nb) * e * g;
                let scale = (nl.abs() + nb.abs()) * e + sv.abs() + (nl - nb).abs() * e;
                let er = ((l2 + b2) - sig).abs().max(((l2 - b2) - del).abs()) / scale;
                let erp = ((l3 + b3) - sig).abs().max(((l3 - b3) - del).abs()) / scale;
                worst = worst.max(er);
                worstp = worstp.max(erp);
            }
            println!("G-PAIR max error / scale {:e} against 8u {:e}: {}; plant P-PAIR {:e}: {}", worst, 8.0 * u, worst <= 8.0 * u, worstp, if worstp > 8.0 * u { "convicts" } else { "MISSED" });
        }
        m => panic!("unknown mode {}", m),
    }
}

fn holon_baryo_k1(x: f64) -> f64 {
    x_dl2_k1(x)
}
fn x_dl2_k1(x: f64) -> f64 {
    // the record's scaled K1 times exp(-x)
    let wr = x_dl2::w_rec(4.0, x); // 0.25 * 4 * x^3 * K1s(x) * exp(-x) = x^3 K1(x)
    wr / (x * x * x)
}

fn holon_baryo_source(k: f64) -> (Vec<f64>, Vec<f64>) {
    record_source(k)
}
fn holon_baryo_grid() -> Vec<f64> {
    record_grid()
}
