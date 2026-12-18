//! SPEC_S1X amendment 8: XW2 (a), XW2 (b) and XW3 on the referee.
//! - `a`: the referee in platform mode against the frozen instrument called directly, bit for bit, at every script point.
//! - `b`: the referee in platform mode, printing with `frame_join.rs`'s format strings, reprints FRAME_JOIN1_RUN.txt's seven rows
//!   (their upper-bound, root, joining and band lines), and FIRST-HEAT-2's `RUN.txt` lines 32 and 33's `A_late` and `A_th` fields;
//!   printed to `<out>/xw2b_*.txt` for the gate script to compare with the records.
//! - `3`: kernel mode against platform mode on every script call: each sector's excess within `1e-15 m`, the net within
//!   `2e-15 m / decays`, `A` within `0.5 (2 n2 b2 + n1 b1)`; grid, scan and roots printed, deciding nothing.
//! usage: gatew_ref <a|b|3> <tables_dir> <kernel_dir> [out_dir]
use holon_kernel_ref::two_sector::{slot, Mode};
use holon_kernel_ref::two_sector_scripts::Table;
use holon_kernel_ref::walkw::W;
use holon_kernel_ref::walkw_scripts::{self as sc, apply, Call};
use std::collections::HashMap;
use std::rc::Rc;
use ts_baryo::two_sector::{edges_tau, two_sector_ticks, TauLadder, Ticks};
use ts_baryo::walk::{geomspace, source, Order, Z0, Z1};
use ts_closure::frame::*;
use walkw_frozen::{x_heat, x_join};

fn ticks_of(t: &Table) -> Ticks {
    Ticks { om: t.om.clone(), sv: t.sv.clone(), h: t.h.clone(), decays: t.decays }
}

fn parse(line: &str) -> Call {
    let w: Vec<&str> = line.split_whitespace().collect();
    let x = |s: &str| f64::from_bits(u64::from_str_radix(s, 16).unwrap());
    let i = |s: &str| s.parse::<i32>().unwrap();
    match w[0] {
        "I" => Call::Init,
        "T" => Call::Table(i(w[1]), w[2].to_string()),
        "W" => Call::Poke(i(w[1]), w[2].parse().unwrap(), w[3].parse().unwrap(), x(w[4])),
        "F" => Call::Frames(i(w[1]), i(w[2]), x(w[3]), x(w[4])),
        "FO" => Call::FramesOwn(i(w[1]), x(w[2])),
        "N" => Call::Net(i(w[1]), x(w[2]), x(w[3])),
        "A" => Call::Aphys(x(w[1]), x(w[2])),
        "G" => Call::Grid(x(w[1]), i(w[2]), x(w[3]), x(w[4])),
        "S" => Call::Solve(x(w[1]), x(w[2]), x(w[3]), x(w[4]), x(w[5]), x(w[6]), x(w[7]), x(w[8]), i(w[9])),
        "D" => Call::Direct(x(w[1])),
        "R" => Call::Rhs(x(w[1])),
        "B" => Call::Base(i(w[1])),
        "E" => Call::SetNet(w[1].parse().unwrap(), w[2].parse().unwrap(), x(w[3])),
        o => panic!("unknown call {}", o),
    }
}

fn load_calls(kdir: &str, name: &str) -> Vec<Call> {
    std::fs::read_to_string(format!("{}/w_calls/{}.calls", kdir, name)).unwrap().lines().map(parse).collect()
}

const SCRIPTS: [&str; 5] = ["w-net", "w-aphys", "w-grid", "w-solve", "w-refuse"];

/// The `g` with `hh(g) == h` bit for bit, if the reader is in the instrument's form.
fn g_of(h: f64) -> Option<f64> {
    let g0 = (h / 1.66) * (h / 1.66);
    let mut b = g0.to_bits();
    b -= 8;
    for _ in 0..17 {
        let g = f64::from_bits(b);
        if x_join::hh_pub(g).to_bits() == h.to_bits() {
            return Some(g);
        }
        b += 1;
    }
    None
}

fn xw2a(tdir: &str, kdir: &str) -> bool {
    let mut cache: HashMap<String, Rc<Table>> = HashMap::new();
    let mut tabs = |n: &str| -> Rc<Table> { cache.entry(n.to_string()).or_insert_with(|| Rc::new(Table::load(tdir, n))).clone() };
    let mut red = 0usize;
    for name in SCRIPTS {
        let calls = load_calls(kdir, name);
        let mut w = W::new(Mode::Platform);
        let mut cur: [Option<Rc<Table>>; 3] = [None, None, None];
        let mut n_cmp = [0usize; 8];
        let mut n_diff = [0usize; 8];
        let mut last_solve: Option<(f64, f64, f64, f64, f64, f64, f64, f64, i32)> = None;
        let mut net_modified = false;
        let tick = |k: usize, ok: bool, n_cmp: &mut [usize; 8], n_diff: &mut [usize; 8]| {
            n_cmp[k] += 1;
            if !ok {
                n_diff[k] += 1;
            }
        };
        for (ci, c) in calls.iter().enumerate() {
            let before = w.refusals;
            let (ret, _) = apply(&mut w, c, &mut cur, &mut tabs);
            let accepted = w.refusals == before;
            // the instrument's tables as the host wrote them (first m frames; pokes included)
            let tk = |w: &W, t: usize| -> Ticks {
                let m = w.m[t] as usize;
                Ticks { om: w.ts[t].om[..m].to_vec(), sv: w.ts[t].sv[..m].to_vec(), h: w.ts[t].h[..m].to_vec(), decays: w.decays[t] }
            };
            let ladder = |w: &W| TauLadder { rungs: (0..3).map(|t| (w.label[t], tk(w, t))).collect() };
            match c {
                Call::Net(t, p, k) if accepted => {
                    let r = two_sector_ticks(&tk(&w, *t as usize), *p, *k, Order::ER, Order::RE, true, true);
                    let ok = r.net_per_decay.to_bits() == ret
                        && r.lepton.excess_trace.to_bits() == w.out0[slot::EXCESS].to_bits()
                        && r.antilepton.excess_trace.to_bits() == w.out1[slot::EXCESS].to_bits();
                    if !ok {
                        println!("XW2(a) RED {} call {}: net {:e} against two_sector_ticks {:e}", name, ci, f64::from_bits(ret), r.net_per_decay);
                    }
                    tick(0, ok, &mut n_cmp, &mut n_diff);
                }
                Call::Aphys(p, k) if accepted => {
                    let lad = ladder(&w);
                    let inst = lad.a_phys(*p, *k, Order::ER, Order::RE);
                    let mut ok = inst.to_bits() == ret;
                    if w.decays.iter().all(|&d| d == 1.0) {
                        // the absolute ladder: rich_on's a, from the three nets
                        let nets: [f64; 3] = [0, 1, 2].map(|t| two_sector_ticks(&lad.rungs[t].1, *p, *k, Order::ER, Order::RE, true, true).net_per_decay);
                        let (a, _, _, _) = x_heat::rich_on_pub(&[w.label[0], w.label[1], w.label[2]], nets);
                        ok &= a.to_bits() == ret;
                        tick(2, a.to_bits() == ret, &mut n_cmp, &mut n_diff);
                    }
                    if !ok {
                        println!("XW2(a) RED {} call {}: aphys {:e} against a_phys {:e}", name, ci, f64::from_bits(ret), inst);
                    }
                    tick(1, ok, &mut n_cmp, &mut n_diff);
                }
                Call::Grid(p, ng, lo, hi) if accepted => {
                    net_modified = false;
                    let n = *ng as usize;
                    let lnk: Vec<f64> = geomspace(*lo, *hi, n).iter().map(|x| x.ln()).collect();
                    let lad = ladder(&w);
                    let mut ok = true;
                    for i in 0..n {
                        ok &= lnk[i].to_bits() == w.lnk[i].to_bits();
                        ok &= lad.a_phys(*p, lnk[i].exp(), Order::ER, Order::RE).to_bits() == w.a[i].to_bits();
                    }
                    if !ok {
                        println!("XW2(a) RED {} call {}: grid", name, ci);
                    }
                    tick(3, ok, &mut n_cmp, &mut n_diff);
                }
                Call::SetNet(..) => net_modified = true,
                Call::Solve(cc, y, h, d, e, s, a, b, n) if accepted && !net_modified => {
                    last_solve = Some((*cc, *y, *h, *d, *e, *s, *a, *b, *n));
                    let ng = w.ng as usize;
                    let (imax, amax) = x_join::upper(&w.a[..ng]);
                    let mut ok = imax as i32 == w.imax && amax.to_bits() == w.amax.to_bits() && (d / e * amax).to_bits() == w.nmax.to_bits();
                    let gs = geomspace(*a, *b, *n as usize);
                    for (i, &x) in gs.iter().enumerate() {
                        let f = x - x_join::rhs_with_pub(*cc, *y, *h, *d, *e, *s == 2.0, &w.lnk[..ng], &w.a[..ng], x);
                        ok &= f.to_bits() == w.fscan[i].to_bits();
                    }
                    if !ok {
                        println!("XW2(a) RED {} call {}: upper bound or FSCAN", name, ci);
                    }
                    tick(4, ok, &mut n_cmp, &mut n_diff);
                }
                Call::Direct(p) if accepted && !net_modified => {
                    let (cc, y, h, d, e, s, a, b, n) = last_solve.unwrap();
                    let ng = w.ng as usize;
                    let lad = ladder(&w);
                    let r = x_join::solve_with_pub(cc, y, h, d, e, s == 2.0, *p, &w.lnk[..ng], &w.a[..ng], &lad, a, b, n as usize);
                    let mut ok = r.len() as i32 == w.nroots;
                    for (q, root) in r.iter().enumerate() {
                        if q < 64 {
                            let mine = w.roots[q];
                            ok &= root.0.to_bits() == mine[0].to_bits() && root.1.to_bits() == mine[1].to_bits() && root.2.to_bits() == mine[2].to_bits() && root.3.to_bits() == mine[3].to_bits();
                        }
                    }
                    if !ok {
                        println!("XW2(a) RED {} call {}: roots ({} against {})", name, ci, r.len(), w.nroots);
                    }
                    tick(5, ok, &mut n_cmp, &mut n_diff);
                    // the instrument's own form: the verbatim solve
                    if e.to_bits() == x_join::ETA_OBS_PUB.to_bits() && a == 1.0 && b == 1e9 && n == 1200 {
                        if let Some(g) = g_of(h) {
                            let v = x_join::solve_pub(cc, y, g, d, s == 2.0, *p, &w.lnk[..ng], &w.a[..ng], &lad);
                            let okv = v.len() == r.len() && v.iter().zip(r.iter()).all(|(x, z)| x.0.to_bits() == z.0.to_bits() && x.1.to_bits() == z.1.to_bits() && x.2.to_bits() == z.2.to_bits() && x.3.to_bits() == z.3.to_bits());
                            if !okv {
                                println!("XW2(a) RED {} call {}: the verbatim solve differs", name, ci);
                            }
                            tick(6, okv, &mut n_cmp, &mut n_diff);
                        }
                    }
                }
                Call::Rhs(x) if accepted && !net_modified => {
                    let ng = w.ng as usize;
                    let v = x_join::rhs_with_pub(w.c, w.y, w.h, w.d, w.eta, w.scale == 2.0, &w.lnk[..ng], &w.a[..ng], *x);
                    let ok = v.to_bits() == ret;
                    if !ok {
                        println!("XW2(a) RED {} call {}: rhs {:e} against {:e}", name, ci, f64::from_bits(ret), v);
                    }
                    tick(7, ok, &mut n_cmp, &mut n_diff);
                }
                _ => {}
            }
        }
        let names = ["net", "aphys", "aphys/rich_on", "grid", "solve (bound, FSCAN)", "solve_with roots", "verbatim solve", "rhs"];
        let parts: Vec<String> = (0..8).filter(|&k| n_cmp[k] > 0).map(|k| format!("{} {}/{} equal", names[k], n_cmp[k] - n_diff[k], n_cmp[k])).collect();
        println!("XW2(a) {}: {}", name, parts.join("; "));
        red += n_diff.iter().sum::<usize>();
    }
    println!("XW2(a) {}", if red == 0 { "GREEN" } else { "RED" });
    red == 0
}

/// XW2 (b): FRAME_JOIN1_RUN.txt's rows and FIRST-HEAT-2's G-D2 fields, printed by the referee in platform mode.
fn xw2b(out: &str) -> bool {
    const ETA_OBS: f64 = 6.1e-10;
    const V: f64 = 174.0;
    const SIN2B: f64 = 0.9996;
    let n_meas = Universe::new(67.4, 0.685).unwrap().n_final();
    let k1 = washout_k(2.24, 228.75, SIN2B, 2.0, V).unwrap();
    let k2 = washout_k(8.94, 228.75, SIN2B, 2.0, V).unwrap();
    let k_sm = washout_k(2.24, 106.75, 1.0, 1.0, V).unwrap();
    // (k, y, c, g, d, plant_double)
    let rows = [
        (k1, 0.535, 4.83e-3, 228.75, 8.92e-3, false),
        (k1, 0.421, 4.83e-3, 228.75, 8.92e-3, false),
        (k1, 0.732, 4.83e-3, 228.75, 8.92e-3, false),
        (k2, 0.535, 4.83e-3, 228.75, 8.92e-3, false),
        (k1, 0.535, 9.66e-3, 228.75, 8.92e-3, false),
        (k1, 0.535, 4.83e-3, 228.75, 8.92e-3, true),
        (k_sm, 0.0100, 4.83e-3, 106.75, 9.6e-3, false),
    ];
    let mut lad_cache: HashMap<u64, Vec<Table>> = HashMap::new();
    let mut s = String::new();
    for (k, y, c, g, d, dbl) in rows {
        let tabs = lad_cache.entry(k.to_bits()).or_insert_with(|| {
            let src = source(k);
            [32.0, 64.0, 128.0]
                .iter()
                .map(|&n| {
                    let t = Ticks::new(&src, &edges_tau(n, Z0, Z1));
                    Table { decays: t.decays, om: t.om, sv: t.sv, h: t.h }
                })
                .collect()
        });
        let mut w = W::new(Mode::Platform);
        for (t, (tb, n)) in tabs.iter().zip([32.0, 64.0, 128.0]).enumerate() {
            w.write_table(t, &tb.om, &tb.sv, &tb.h);
            assert_eq!(w.sxw_frames(t as i32, tb.h.len() as i32, tb.decays, n), 1);
        }
        assert_eq!(w.sxw_grid(0.5, 150, 1e-8, 2.0), 150);
        let h = x_join::hh_pub(g);
        let nr = w.sxw_solve(c, y, h, d, ETA_OBS, if dbl { 2.0 } else { 1.0 }, 1.0, 1.0e9, 1200);
        w.sxw_direct(0.5);
        let amax = w.amax;
        let n_max = w.nmax;
        let sign = if w.a[w.imax as usize] > 0.0 { '+' } else { '-' };
        if option_env!("W_PLANT") == Some("WP15") {
            // plant WP15: one format width changed
            s += &format!(
                "    walk's full range (an UPPER bound on n*, maximum over kappa): kappa* = {:.5e}, |A_phys|max = {:.5e} (sign {}), n_max = {:.4e}, N_pred(n_max) = {:.4e}, ratio {:.4e}\n",
                w.kstar, amax, sign, n_max, final_horizon_from_epoch(n_max, g, V).unwrap(), final_horizon_from_epoch(n_max, g, V).unwrap() / n_meas
            );
        } else {
            s += &format!(
                "    walk's full range (an UPPER bound on n*, maximum over kappa): kappa* = {:.4e}, |A_phys|max = {:.5e} (sign {}), n_max = {:.4e}, N_pred(n_max) = {:.4e}, ratio {:.4e}\n",
                w.kstar, amax, sign, n_max, final_horizon_from_epoch(n_max, g, V).unwrap(), final_horizon_from_epoch(n_max, g, V).unwrap() / n_meas
            );
        }
        if nr <= 0 {
            s += "    NO-ROOT: no fixed point n = (d/eta)|A(kappa(n))| in [1, 1e9]\n";
            continue;
        }
        for i in 0..nr as usize {
            let [n, kappa, a_direct, n_direct] = w.roots[i];
            let tstar = epoch_temperature_gev(n, g).unwrap();
            let npred = final_horizon_from_epoch(n, g, V).unwrap();
            let r = npred / n_meas;
            let resid = (n_direct / n - 1.0).abs();
            let lam2 = (k * 0.0 + 2.24e-12 * tstar) / (V * V * SIN2B);
            let last = i + 1 == nr as usize;
            s += &format!(
                "    root {}{}: n* = {:.5e}  kappa = {:.5e}  T* = M = {:.4e} GeV  A_phys(direct) = {:+.5e}  n_direct = {:.5e}  residual {:.2e}{}\n",
                i, if last { " (primary: largest)" } else { "" }, n, kappa, tstar, a_direct, n_direct, resid, if resid > 0.01 { "  *** NOT READ: residual above 1 %" } else { "" }
            );
            s += &format!(
                "       N_pred = {:.5e}  r = N_pred/N_meas = {:.5}  m_light(N_pred) = {:.4} meV  lambda^2(m~ = 2.24 meV) = {:.3}  n* >= 30: {}\n",
                npred, r, lightest_mass_mev(npred).unwrap(), lam2, n >= 30.0
            );
            if last {
                let verdict = |r: f64| if r < 0.5 { "MISS-LOW" } else if r > 2.0 { "MISS-HIGH" } else { "MET" };
                s += &format!("       band [{}, {}]: {}\n", 0.5, 2.0, verdict(r));
                s += &format!("       with the joining coefficient as printed (4.883e65, SM g*): r = {:.5}\n", 4.883e65 / n / n_meas);
            }
        }
    }
    std::fs::write(format!("{}/xw2b_frame_join.txt", out), &s).unwrap();
    // FIRST-HEAT-2's G-D2 fields: A_late (empty start at z0) and A_th (thermal at Z0), K = 2.864, labels 32, 64, 128
    let k_rec = 2.864;
    let mut f = String::new();
    for (a, kappa, z0) in [(1.0, 0.03582, 3.910), (3.53, 0.10460, 1.339)] {
        let mut vals = Vec::new();
        for start in [Some(0.0), None] {
            let z = if start.is_some() { z0 } else { Z0 };
            let (src, _, z_s) = x_heat::late_source_pub(k_rec, z, start);
            let mut w = W::new(Mode::Platform);
            for (t, n) in [32.0, 64.0, 128.0].iter().enumerate() {
                let tk = x_heat::ticks_abs_pub(&src, &edges_tau(*n, z_s, Z1));
                w.write_table(t, &tk.om, &tk.sv, &tk.h);
                assert_eq!(w.sxw_frames(t as i32, tk.h.len() as i32, tk.decays, *n), 1);
            }
            vals.push(w.sxw_aphys(0.5, kappa));
        }
        f += &format!("a = {}: A_late {:+.7e}; A_th {:+.7e}\n", a, vals[0], vals[1]);
    }
    std::fs::write(format!("{}/xw2b_first_heat2.txt", out), &f).unwrap();
    print!("{}{}", s, f);
    true
}

fn xw3(tdir: &str, kdir: &str) -> bool {
    let mut cache: HashMap<String, Rc<Table>> = HashMap::new();
    let mut tabs = |n: &str| -> Rc<Table> { cache.entry(n.to_string()).or_insert_with(|| Rc::new(Table::load(tdir, n))).clone() };
    let mut red = 0usize;
    let mut ratios: Vec<f64> = Vec::new();
    let (mut lnk_rel, mut fscan_rel, mut root_rel) = (0.0f64, 0.0f64, 0.0f64);
    let mut nroot_diff = 0usize;
    for name in SCRIPTS {
        let calls = load_calls(kdir, name);
        let mut wk = W::new(Mode::Kernel);
        let mut wp = W::new(Mode::Platform);
        let mut ck: [Option<Rc<Table>>; 3] = [None, None, None];
        let mut cp: [Option<Rc<Table>>; 3] = [None, None, None];
        for (ci, c) in calls.iter().enumerate() {
            let (bk, bp) = (wk.refusals, wp.refusals);
            let (rk, _) = apply(&mut wk, c, &mut ck, &mut tabs);
            let (rp, _) = apply(&mut wp, c, &mut cp, &mut tabs);
            if (wk.refusals == bk) != (wp.refusals == bp) {
                println!("XW3 RED {} call {}: refused in one mode only", name, ci);
                red += 1;
                continue;
            }
            if wk.refusals != bk {
                continue;
            }
            let bar_net = |w: &W, t: usize| 2e-15 * w.m[t] as f64 / w.decays[t];
            let bar_a = |w: &W| 0.5 * (2.0 * w.label[2] * bar_net(w, 2) + w.label[1] * bar_net(w, 1));
            match c {
                Call::Net(t, _, _) => {
                    let t = *t as usize;
                    let bx = 1e-15 * wk.m[t] as f64;
                    for (a, b) in [(wk.out0[slot::EXCESS], wp.out0[slot::EXCESS]), (wk.out1[slot::EXCESS], wp.out1[slot::EXCESS])] {
                        ratios.push((a - b).abs() / bx);
                    }
                    ratios.push((f64::from_bits(rk) - f64::from_bits(rp)).abs() / bar_net(&wk, t));
                }
                Call::Aphys(..) => ratios.push((f64::from_bits(rk) - f64::from_bits(rp)).abs() / bar_a(&wk)),
                Call::Grid(_, ng, ..) => {
                    for i in 0..*ng as usize {
                        ratios.push((wk.a[i] - wp.a[i]).abs() / bar_a(&wk));
                        ratios.push((wk.net1[i] - wp.net1[i]).abs() / bar_net(&wk, 1));
                        ratios.push((wk.net2[i] - wp.net2[i]).abs() / bar_net(&wk, 2));
                        lnk_rel = lnk_rel.max((wk.lnk[i] - wp.lnk[i]).abs() / wp.lnk[i].abs().max(1e-300));
                    }
                }
                Call::Solve(..) => {
                    for i in 0..wk.npts as usize {
                        fscan_rel = fscan_rel.max((wk.fscan[i] - wp.fscan[i]).abs() / wp.fscan[i].abs().max(1e-300));
                    }
                    if wk.nroots != wp.nroots {
                        nroot_diff += 1;
                    } else {
                        for q in 0..wk.nroots as usize {
                            root_rel = root_rel.max((wk.roots[q][0] - wp.roots[q][0]).abs() / wp.roots[q][0]);
                        }
                    }
                }
                _ => {}
            }
        }
    }
    ratios.sort_by(|a, b| a.partial_cmp(b).unwrap());
    let q = |f: f64| ratios[((ratios.len() as f64 - 1.0) * f) as usize];
    let over = ratios.iter().filter(|&&r| !(r <= 1.0)).count();
    println!("XW3 excess, net and A against their bars: {} values, median {:.3e}, 99.9th {:.3e}, largest {:.3e}; above the bar {}", ratios.len(), q(0.5), q(0.999), q(1.0), over);
    println!("XW3 printed, deciding nothing: LNK largest relative difference {:.3e}; FSCAN {:.3e}; roots {:.3e}; solves whose root count differs {}", lnk_rel, fscan_rel, root_rel, nroot_diff);
    red += over;
    println!("XW3 {}", if red == 0 { "GREEN" } else { "RED" });
    red == 0
}

fn main() {
    let a: Vec<String> = std::env::args().collect();
    let which = a.get(1).cloned().expect("usage: gatew_ref <a|b|3> <tables_dir> <kernel_dir> [out_dir]");
    let ok = match which.as_str() {
        "a" => xw2a(&a[2], &a[3]),
        "b" => {
            let out = a.get(4).cloned().unwrap_or_else(|| ".".into());
            std::fs::create_dir_all(&out).unwrap();
            xw2b(&out)
        }
        "3" => xw3(&a[2], &a[3]),
        w => panic!("unknown gate {}", w),
    };
    let _ = sc::REC_WORDS;
    std::process::exit(if ok { 0 } else { 1 });
}
