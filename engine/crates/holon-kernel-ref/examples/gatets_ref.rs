//! SPEC_TS TSG2 (a), (b) and TSG3: the referee against the frozen instrument, bit for bit; its printed lines against the banked
//! records, byte for byte; kernel mode against platform mode, within section 9's bars.
//! usage: gatets_ref <tables_dir> [a|b|3|4=<kernel records dir> ...]      (default: a, b, 3; the tables are `tsframes`' files;
//! part 4 is TSG4, the kernel's records from `gatets.mjs --out` against the instrument)
//! Plants (compiled in by `TS_PLANT`): TP9, TP10 (referee platform mode, TSG2 (a)), TP20 (referee kernel mode, TSG3), TP21 (this
//! printer, TSG2 (b)).
use holon_kernel_ref::two_sector::{slot, Mode, Ts, EQ, PLANT};
use holon_kernel_ref::two_sector_scripts::{self as sc, Call, Table};
use std::collections::HashMap;
use std::rc::Rc;
use ts_baryo::two_sector::{edges_tau, sector_walk, two_sector_ticks, Ticks, SOURCE_SHARE};
use ts_baryo::walk::{edges_geo, source, Order, FRAME_LADDER, Z0, Z1};
use ts_closure::one_read::{self, CMat};

#[allow(non_snake_case)]
fn PRINT_PLANT() -> bool {
    option_env!("TS_PLANT") == Some("TP21")
}

fn sh(cmd: &str) -> String {
    let o = std::process::Command::new("sh").arg("-c").arg(cmd).output().expect("sh");
    String::from_utf8_lossy(&o.stdout).to_string()
}

fn ticks(t: &Table) -> Ticks {
    Ticks { om: t.om.clone(), sv: t.sv.clone(), h: t.h.clone(), decays: t.decays }
}

fn table_of(tk: &Ticks) -> Table {
    Table { decays: tk.decays, om: tk.om.clone(), sv: tk.sv.clone(), h: tk.h.clone() }
}

fn order(o: i32) -> Order {
    [Order::Sym, Order::RE, Order::ER][o as usize]
}

fn ts_with(mode: Mode, t: &Table, p: f64, k: f64, t_odd: f64, kind: i32, w: i32, r: i32) -> Ts {
    let mut ts = Ts::new(mode);
    ts.write_tables(&t.om, &t.sv, &t.h);
    assert_eq!(ts.ts_frames(t.h.len() as i32, t.decays), 1);
    assert_eq!(ts.ts_params(p, k, t_odd, kind, w, r), 1);
    ts
}

// ---------------------------------------------------------------------- the instrument's walks for kinds 1, 2 and 4

fn evolve(y: &mut [f64; 3], om: f64, sv: f64) {
    let eq = EQ;
    y[0] = eq + (y[0] - eq) * (-om).exp() + sv;
    y[2] *= (-0.5 * om).exp();
}

/// A sector walk with the read `rd(y, e)` (ER or RE), the instrument's travel.
fn walk_rd(t: &Ticks, kap: f64, read_first: bool, rd: &dyn Fn(&mut [f64; 3], f64)) -> f64 {
    let mut y = [EQ, EQ, 0.0f64];
    for k in 0..t.h.len() {
        let e = (-kap * t.h[k]).exp();
        if read_first {
            rd(&mut y, e);
            evolve(&mut y, t.om[k], t.sv[k]);
        } else {
            evolve(&mut y, t.om[k], t.sv[k]);
            rd(&mut y, e);
        }
    }
    y[0] + y[1] - 2.0 * EQ
}

fn bmi_read(p: f64) -> impl Fn(&mut [f64; 3], f64) {
    move |y: &mut [f64; 3], e: f64| {
        let s2 = 2.0 * (p * (1.0 - p)).sqrt();
        let c2 = 2.0 * p - 1.0;
        let d = one_read::bloch_minus_identity([s2, 0.0, -c2], 1.0 - e);
        let du = one_read::read_bloch(&d, [y[2], 0.0, 0.5 * (y[0] - y[1])]);
        y[0] = y[0] + du[2];
        y[1] = y[1] - du[2];
        y[2] = y[2] + du[0];
    }
}

/// Kind 4 through `one_read::dilation` and `reduce`: (excess, worst).
fn walk_dil(t: &Ticks, p: f64, kap: f64, t_odd: f64, anti: bool) -> (f64, f64) {
    let s2 = 2.0 * (p * (1.0 - p)).sqrt();
    let c2 = 2.0 * p - 1.0;
    let nrm = (1.0 + t_odd * t_odd).sqrt();
    let gen = one_read::pauli_dot([s2 / nrm, t_odd / nrm, -c2 / nrm]);
    let eq = EQ;
    let mut n = CMat::zeros(2);
    n.set(0, 0, [eq, 0.0]);
    n.set(1, 1, [eq, 0.0]);
    let mut worst: f64 = 0.0;
    for k in 0..t.h.len() {
        let u = one_read::dilation(&gen, 0.5 * (-kap * t.h[k]).exp().acos());
        let u = if anti {
            let ua = u.dag().conj();
            worst = worst.max(ua.max_diff(&u));
            ua
        } else {
            u
        };
        let om = t.om[k];
        let ev = |n: &mut CMat| {
            let a = n.at(0, 0);
            n.set(0, 0, [eq + (a[0] - eq) * (-om).exp() + t.sv[k], a[1]]);
            let b = n.at(0, 1);
            n.set(0, 1, [b[0] * (-0.5 * om).exp(), b[1] * (-0.5 * om).exp()]);
            let b = n.at(0, 1);
            n.set(1, 0, [b[0], -b[1]]);
        };
        if anti {
            n = one_read::reduce(&u, &n);
            ev(&mut n);
        } else {
            ev(&mut n);
            n = one_read::reduce(&u, &n);
        }
    }
    (n.at(0, 0)[0] + n.at(1, 1)[0] - 2.0 * eq, worst)
}

struct Tally {
    name: String,
    n: usize,
    bad: usize,
    first: Option<String>,
}
impl Tally {
    fn new(name: &str) -> Tally {
        Tally { name: name.into(), n: 0, bad: 0, first: None }
    }
    fn eq(&mut self, what: impl Fn() -> String, a: f64, b: f64) {
        self.n += 1;
        if a.to_bits() != b.to_bits() {
            self.bad += 1;
            if self.first.is_none() {
                self.first = Some(format!("{}: tier {:e} ({:016x}) instrument {:e} ({:016x})", what(), a, a.to_bits(), b, b.to_bits()));
            }
        }
    }
    fn report(&self, red: &mut Vec<String>) {
        println!("TSG2(a) {}: {} comparisons, {} differ{}", self.name, self.n, self.bad, self.first.as_ref().map(|f| format!("; first: {}", f)).unwrap_or_default());
        if self.bad > 0 || self.n == 0 {
            red.push(format!("TSG2(a) {}", self.name));
        }
    }
}

// ---------------------------------------------------------------------- TSG2 (a)

fn tsg2a(tabs: &mut dyn FnMut(&str) -> Rc<Table>, red: &mut Vec<String>) {
    let specs = sc::tables();
    // (i) the script points: sector and net, every kind against its instrument
    let mut ts_sec = Tally::new("ts_sector kind 0 against sector_walk (state, excess, src, read, inj)");
    let mut ts_app = Tally::new("kind 0's every read against one_read::apply_sector");
    let mut ts_k12 = Tally::new("kinds 1 and 2 against walks through shared_read_bloch and bloch_minus_identity");
    let mut ts_k3 = Tally::new("kind 3 at the script points against x_dilated::sector (excess, worst)");
    let mut ts_k4 = Tally::new("kind 4 against walks through one_read::dilation and reduce (excess, worst)");
    let mut ts_w1 = Tally::new("ts_word(0b1) against ts_sector(ER)");
    let mut ts_net = Tally::new("ts_net kind 0 against two_sector_ticks (net, total)");
    for script in [sc::sector_script(&specs), sc::net_script(&specs)] {
        let mut cur: Option<(Rc<Table>, Ticks)> = None;
        let mut prm = (0.0, 0.0, 0.0, 0, 1, 1);
        for c in &script.calls {
            match c {
                Call::Table(n) => {
                    let t = tabs(n);
                    let tk = ticks(&t);
                    cur = Some((t, tk));
                }
                Call::Params(p, k, t, kind, w, r) => prm = (*p, *k, *t, *kind, *w, *r),
                Call::Sector(o) => {
                    let (t, tk) = cur.as_ref().unwrap();
                    let (p, k, t_odd, kind, w, r) = prm;
                    let mut ts = ts_with(Mode::Platform, t, p, k, t_odd, kind, w, r);
                    if kind == 0 {
                        ts.reads = Some(Vec::new());
                    }
                    let ex = ts.ts_sector(*o);
                    let what = || format!("{} p={} kappa={} kind={} w={} r={} order={}", script.name, p, k, kind, w, r, o);
                    match kind {
                        0 => {
                            let s = sector_walk(tk, p, k, order(*o), w == 1, r == 1);
                            ts_sec.eq(&what, ts.out0[slot::N00RE], s.state[0]);
                            ts_sec.eq(&what, ts.out0[slot::N11RE], s.state[1]);
                            ts_sec.eq(&what, ts.out0[slot::N01RE], s.state[2]);
                            ts_sec.eq(&what, ex, s.excess_trace);
                            ts_sec.eq(&what, ts.out0[slot::SRC], s.src_trace);
                            ts_sec.eq(&what, ts.out0[slot::RDT], s.read_trace);
                            ts_sec.eq(&what, ts.out0[slot::INJ], s.inj_p);
                            let (s2, c2) = (ts.s2, ts.c2);
                            for (before, e, after) in ts.reads.take().unwrap() {
                                let mut y = before;
                                one_read::apply_sector(&mut y, s2, c2, e);
                                for i in 0..3 {
                                    ts_app.eq(&what, after[i], y[i]);
                                }
                            }
                            if *o == 2 && w == 1 && r == 1 {
                                let wd = ts.ts_word(1);
                                ts_w1.eq(&what, wd, ex);
                            }
                        }
                        1 | 2 => {
                            let want = if kind == 1 {
                                walk_rd(tk, k, *o == 1, &|y: &mut [f64; 3], e: f64| ts_spans::x_bloch::shared_read_bloch_pub(y, p, e))
                            } else {
                                walk_rd(tk, k, *o == 1, &bmi_read(p))
                            };
                            ts_k12.eq(&what, ex, want);
                        }
                        3 => {
                            let (e, wst) = ts_spans::x_dilated::sector_pub(tk, p, k, *o == 1, t_odd, *o == 1);
                            ts_k3.eq(&what, ex, e);
                            ts_k3.eq(&what, ts.out0[slot::WORST], wst);
                        }
                        _ => {
                            let (e, wst) = walk_dil(tk, p, k, t_odd, *o == 1);
                            ts_k4.eq(&what, ex, e);
                            ts_k4.eq(&what, ts.out0[slot::WORST], wst);
                        }
                    }
                }
                Call::Net(a, b) => {
                    let (t, tk) = cur.as_ref().unwrap();
                    let (p, k, t_odd, kind, w, r) = prm;
                    if kind != 0 {
                        continue;
                    }
                    let mut ts = ts_with(Mode::Platform, t, p, k, t_odd, kind, w, r);
                    let net = ts.ts_net(*a, *b);
                    let s = two_sector_ticks(tk, p, k, order(*a), order(*b), w == 1, r == 1);
                    let what = || format!("net p={} kappa={} ({}, {})", p, k, a, b);
                    ts_net.eq(&what, net, s.net_per_decay);
                    ts_net.eq(&what, ts.out0[slot::TOTAL], s.total_per_decay);
                }
                _ => {}
            }
        }
    }
    for t in [&ts_sec, &ts_app, &ts_net, &ts_w1, &ts_k12, &ts_k3, &ts_k4] {
        t.report(red);
    }

    // (ii) FRAME-SIXTEEN-1's and FRAME-WORDS-1's own point, against the spans
    let kk = ts_spans::x_sixteen::span_washout_k();
    let s = source(kk);
    let mut t16 = Tally::new("ts_sixteen against x_sixteen::trace at FRAME-SIXTEEN-1's point, 8 (j, b) on 3 rungs");
    for &n in ts_spans::x_sixteen::SPAN_LADDER.iter() {
        let tk = Ticks::new(&s, &edges_tau(3.0 * n, Z0, Z1));
        let mut ts = ts_with(Mode::Platform, &table_of(&tk), ts_spans::x_sixteen::SPAN_P, ts_spans::x_sixteen::SPAN_KAPPA, 0.0, 0, 1, 1);
        for b in 0..2 {
            for j in 0..4 {
                let got = ts.ts_sixteen(j, b);
                t16.eq(|| format!("rung {} j={} b={}", n, j, b), got, ts_spans::x_sixteen::trace_pub(&tk, j as usize, b as usize));
            }
        }
    }
    t16.report(red);
    let mut tw = Tally::new("ts_word against x_words::trace on FRAME-WORDS-1's words, 3 rungs");
    let words = ["00", "10", "01", "11", "1000", "0100", "0010", "0001", "1100", "1001", "0110", "1111"];
    for &n in ts_spans::x_words::SPAN_LADDER.iter() {
        let tk = Ticks::new(&s, &edges_tau(n, Z0, Z1));
        let mut ts = ts_with(Mode::Platform, &table_of(&tk), ts_spans::x_words::SPAN_P, ts_spans::x_words::SPAN_KAPPA, 0.0, 0, 1, 1);
        for w in words {
            let bits: Vec<u8> = w.bytes().map(|b| b - b'0').collect();
            let mask = bits.iter().enumerate().map(|(j, &b)| (b as i32) << j).sum::<i32>();
            let got = ts.ts_word(mask);
            tw.eq(|| format!("rung {} word {}", n, w), got, ts_spans::x_words::trace_pub(&tk, &bits));
        }
    }
    tw.report(red);

    // (iii) dilated_read's 18 cases and its plant
    let mut td = Tally::new("kind 3 against x_dilated::sector on dilated_read's 18 cases, t_odd 0 and 0.3 (excess, worst)");
    for &(kk, p, kap) in &[(10.0, 0.5, 1.0), (30.0, 0.3, 3.0), (100.0, 0.15, 0.5)] {
        let s = source(kk);
        for &nf in FRAME_LADDER.iter() {
            let tk = Ticks::new(&s, &edges_geo(nf, 0.0));
            for t_odd in [0.0, 0.3] {
                let mut ts = ts_with(Mode::Platform, &table_of(&tk), p, kap, t_odd, 3, 1, 1);
                for anti in [false, true] {
                    let got = ts.ts_sector(if anti { 1 } else { 2 });
                    let (e, w) = ts_spans::x_dilated::sector_pub(&tk, p, kap, anti, t_odd, anti);
                    let what = || format!("K={} p={} kappa={} n={} t_odd={} anti={}", kk, p, kap, nf, t_odd, anti);
                    td.eq(&what, got, e);
                    td.eq(&what, ts.out0[slot::WORST], w);
                }
            }
        }
    }
    td.report(red);
}

// ---------------------------------------------------------------------- TSG2 (b)

fn record_lines(spec: &str) -> Vec<String> {
    sh(&format!("git show {}", spec)).lines().map(|l| l.to_string()).collect()
}

fn compare_lines(name: &str, mine: &[String], banked: &[String], red: &mut Vec<String>) {
    let bad = mine.iter().zip(banked).filter(|(a, b)| a != b).count() + mine.len().abs_diff(banked.len());
    println!("TSG2(b) {}: {} lines, {}", name, banked.len(), if bad == 0 { "byte for byte".to_string() } else { format!("{} DIFFER", bad) });
    if bad > 0 {
        for (a, b) in mine.iter().zip(banked).filter(|(a, b)| a != b).take(3) {
            println!("    referee: {}\n    record:  {}", a, b);
        }
        red.push(format!("TSG2(b) {}", name));
    }
}

fn tsg2b(red: &mut Vec<String>) {
    let kk = ts_spans::x_sixteen::span_washout_k();
    let s = source(kk);
    // FRAME-SIXTEEN-1: the unit line and the eight read-moment lines (FRAME_SIXTEEN1_RUN.txt lines 2 to 10)
    {
        let rungs: Vec<(f64, Table)> = [32.0, 64.0, 128.0].iter().map(|&n| (n, table_of(&Ticks::new(&s, &edges_tau(3.0 * n, Z0, Z1))))).collect();
        let mut tss: Vec<Ts> = rungs.iter().map(|(_, t)| ts_with(Mode::Platform, t, 0.5, 0.0358, 0.0, 0, 1, 1)).collect();
        let mut a = |j: i32, b: i32| -> f64 {
            let f: Vec<f64> = rungs.iter().zip(tss.iter_mut()).map(|((n, t), ts)| SOURCE_SHARE * n * (ts.ts_sixteen(j, b) - ts.ts_sixteen(3, 0)) / t.decays).collect();
            2.0 * f[2] - f[1]
        };
        let mut mine = Vec::new();
        let x = a(0, 0);
        mine.push(if PRINT_PLANT() { format!("unit X = A((0,0) | (0,3)) = {:+.5e}", x) } else { format!("unit X = A((0,0) | (0,3)) = {:+.6e}", x) });
        for b in 0..2 {
            for j in (0..4).rev() {
                let o = b as f64 + (3 - j) as f64 / 3.0;
                let r = a(j, b) / x;
                let off = if o > 0.0 { (r / o - 1.0) * 100.0 } else { r };
                mine.push(format!("  b = {}, j = {}: offset {:.4}, excess over X = {:+.5}, charge o - 1 = {:+.4}  (off by {:+.3}{})", b, j, o, r, o - 1.0, off, if o > 0.0 { " %" } else { "" }));
            }
        }
        let rec = record_lines("40ac0c9f:conformance/omega/FRAME_SIXTEEN1_RUN.txt");
        compare_lines("FRAME-SIXTEEN-1 unit and eight read moments", &mine, &rec[1..10], red);
    }
    // FRAME-WORDS-1: the whole printed run (its tables A and B, with the lines that introduce them)
    {
        let rungs: Vec<(f64, Table)> = [32.0, 64.0, 128.0].iter().map(|&n| (n, table_of(&Ticks::new(&s, &edges_tau(n, Z0, Z1))))).collect();
        let mut tss: Vec<Ts> = rungs.iter().map(|(_, t)| ts_with(Mode::Platform, t, 0.5, 0.0358, 0.0, 0, 1, 1)).collect();
        let mask = |w: &str| w.bytes().enumerate().map(|(j, b)| ((b - b'0') as i32) << j).sum::<i32>();
        let mut a = |l: &str, r: &str| -> ([f64; 3], f64) {
            let mut f = [0.0; 3];
            for (i, ((n, t), ts)) in rungs.iter().zip(tss.iter_mut()).enumerate() {
                f[i] = SOURCE_SHARE * n * (ts.ts_word(mask(l)) - ts.ts_word(mask(r))) / t.decays;
            }
            (f, 2.0 * f[2] - f[1])
        };
        let mut mine = Vec::new();
        let (_, x) = a("10", "01");
        mine.push(format!("K = {:.4}, kappa = {}, plant 10|01: A_phys = {:+.6e} (FRAME-CHECKS-1: +1.152116e-3): {}", kk, 0.0358, x, if (x / 1.152116e-3 - 1.0).abs() < 1e-4 { "pass" } else { "FAIL" }));
        let (n128, t128) = (&rungs[2].0, &rungs[2].1);
        let mut ts128 = ts_with(Mode::Platform, t128, 0.5, 0.0358, 0.0, 0, 1, 1);
        let mut tr = |w: &str| ts128.ts_word(mask(w));
        let per_decay_ref = (tr("10") - tr("01")) / t128.decays;
        mine.push(format!("net per decay of 10|01 at rung {}: {:+.6e}", n128, per_decay_ref));
        mine.push(String::new());
        mine.push("=== A: lepton | antilepton, two bits each".into());
        mine.push("word    n*net/2 at 32      at 64        at 128       128/64   Richardson     over 10|01   net per decay at 128 over 10|01's".into());
        let two = ["00", "10", "01", "11"];
        for l in two {
            for r in two {
                let (f, ri) = a(l, r);
                let pd = (tr(l) - tr(r)) / t128.decays;
                mine.push(format!(
                    "{}|{}  {:+.5e}  {:+.5e}  {:+.5e}  {:>7.4}  {:+.6e}  {:+.6}   {:+.4e}",
                    l,
                    r,
                    f[0],
                    f[1],
                    f[2],
                    if f[1] != 0.0 { f[2] / f[1] } else { f64::NAN },
                    ri,
                    ri / x,
                    pd / per_decay_ref
                ));
            }
        }
        mine.push(String::new());
        mine.push("=== B: four bits, one sector, against the antilepton at 1000".into());
        let (_, x1) = a("1000", "0100");
        let unit = -x1;
        mine.push(format!("X' = A(0100 | 1000) = {:+.6e}", unit));
        for (w, off) in [("1000", 0.0), ("0100", 1.0), ("0010", 2.0), ("0001", 3.0), ("1100", 0.5), ("1001", 1.5), ("0110", 1.5), ("1111", 1.5)] {
            let (f, ri) = a(w, "1000");
            mine.push(format!(
                "{}  mean offset {:<4}  rungs {:+.5e} {:+.5e} {:+.5e}  Richardson {:+.6e}  over X' = {:+.5}  line says {:+.2}  off by {:+.2} %",
                w,
                off,
                f[0],
                f[1],
                f[2],
                ri,
                ri / unit,
                off,
                if off != 0.0 { (ri / unit / off - 1.0) * 100.0 } else { 0.0 }
            ));
        }
        let rec = record_lines("579a6845:conformance/omega/FRAME_WORDS1_RUN.txt");
        compare_lines("FRAME-WORDS-1 tables A and B", &mine, &rec, red);
    }
    // dilated_read: its 18 rows and its last line (toy: kind 0's net; dilated: kind 3; plant: t_odd 0.3)
    {
        let mut mine = Vec::new();
        let mut worst: f64 = 0.0;
        for &(kk, p, kap) in &[(10.0, 0.5, 1.0), (30.0, 0.3, 3.0), (100.0, 0.15, 0.5)] {
            let s = source(kk);
            for &nf in FRAME_LADDER.iter() {
                let t = table_of(&Ticks::new(&s, &edges_geo(nf, 0.0)));
                let toy = ts_with(Mode::Platform, &t, p, kap, 0.0, 0, 1, 1).ts_net(2, 1);
                let mut d = ts_with(Mode::Platform, &t, p, kap, 0.0, 3, 1, 1);
                let l = d.ts_sector(2);
                let a = d.ts_sector(1);
                let idn = d.out0[slot::WORST];
                let net = (l - a) / t.decays;
                let mut dp = ts_with(Mode::Platform, &t, p, kap, 0.3, 3, 1, 1);
                let lp = dp.ts_sector(2);
                let ap = dp.ts_sector(1);
                let idp = dp.out0[slot::WORST];
                let rel = (net - toy).abs() / toy.abs();
                worst = worst.max(rel);
                mine.push(format!("{kk} {p} {kap} {nf} | {:.10e} | {:.10e} | rel {:.2e} | {:.1e} | {:.6e}, {:.2e}", toy, net, rel, idn, (lp - ap) / t.decays, idp));
            }
        }
        mine.push(format!("worst relative difference, dilated against toy: {:.2e}", worst));
        let rec = record_lines("7a6ba575:conformance/omega/antiparticle_frame1/dilated_read.txt");
        compare_lines("dilated_read 18 rows and last line", &mine, &rec[1..], red);
    }
    // TABLE 0: the first (b) line at each banked point
    {
        let mut mine = Vec::new();
        for &(k, p, kap) in &[(10.0, 0.5, 1.0), (30.0, 0.3, 3.0), (100.0, 0.15, 0.5)] {
            let s = source(k);
            let nets: Vec<f64> = FRAME_LADDER
                .iter()
                .map(|&n| ts_with(Mode::Platform, &table_of(&Ticks::new(&s, &edges_geo(n, 0.0))), p, kap, 0.0, 0, 1, 1).ts_net(2, 1))
                .collect();
            mine.push(format!("(b) net per decay at n = 16, 32, ..., 512: {}", nets.iter().map(|v| format!("{:.5e}", v)).collect::<Vec<_>>().join(" ")));
        }
        let rec: Vec<String> = record_lines("bf1f0369:conformance/baryo/overshoot1/TWO_SECTOR_WALK.md")[15..46].iter().filter(|l| l.starts_with("(b) net per decay")).cloned().collect();
        compare_lines("TABLE 0's first (b) line at the three banked points", &mine, &rec, red);
    }
    // FRAME-DERIVE-1: the net, A4 and A5 lines
    {
        let tk = Ticks::new(&s, &edges_tau(64.0, Z0, Z1));
        let t = table_of(&tk);
        let p = 0.5;
        let kappa = 0.0358;
        let net = ts_with(Mode::Platform, &t, p, kappa, 0.0, 0, 1, 1).ts_net(2, 1);
        let mean = t.h.iter().sum::<f64>() / t.h.len() as f64;
        let flat = Table { h: vec![mean; t.h.len()], ..t.clone() };
        let net_flat = ts_with(Mode::Platform, &flat, p, kappa, 0.0, 0, 1, 1).ts_net(2, 1);
        let mut hr = t.h.clone();
        hr.reverse();
        let rev = Table { h: hr, ..t.clone() };
        let net_rev = ts_with(Mode::Platform, &rev, p, kappa, 0.0, 0, 1, 1).ts_net(2, 1);
        let mine = vec![
            format!("net per decay, ER against RE: {:+.6e}", net),
            format!("  A4 every read width set to the mean: {:+.6e}  ({})", net_flat, if net_flat == 0.0 { "exactly 0: pass" } else { "FAIL" }),
            format!("  A5 read widths in reverse order: {:+.6e}, ratio to the unreversed {:+.4}  ({})", net_rev, net_rev / net, if net_rev / net < 0.0 { "sign changes: pass" } else { "FAIL" }),
        ];
        let rec: Vec<String> = record_lines("560cf1f5:conformance/omega/FRAME_DERIVE1_RUN.txt")
            .into_iter()
            .filter(|l| l.starts_with("net per decay, ER") || l.starts_with("  A4 every") || l.starts_with("  A5 read widths"))
            .collect();
        compare_lines("FRAME-DERIVE-1 net, A4 and A5", &mine, &rec, red);
    }
}

// ---------------------------------------------------------------------- TSG3

fn pct(v: &mut Vec<f64>, q: f64) -> f64 {
    if v.is_empty() {
        return 0.0;
    }
    // TS ruling 3: total_cmp orders every value, NaN included
    v.sort_by(|a, b| a.total_cmp(b));
    v[((v.len() - 1) as f64 * q).round() as usize]
}

fn tsg3(tabs: &mut dyn FnMut(&str) -> Rc<Table>, red: &mut Vec<String>) {
    let specs = sc::tables();
    // ratios to the bar, per class: kinds 0 to 2 excess, kinds 3 and 4 excess, nets
    let mut cls: HashMap<&str, Vec<f64>> = HashMap::new();
    let mut rel34: Vec<f64> = Vec::new();
    let mut mism = 0usize;
    for script in sc::scripts(&specs) {
        if script.name == "refuse" {
            continue;
        }
        let pr = sc::run(Mode::Platform, &script, tabs);
        let kr = sc::run(Mode::Kernel, &script, tabs);
        let mut m = 0usize;
        let mut dec = 1.0;
        let mut kind = 0;
        let mut cur: Option<Rc<Table>> = None;
        for (i, c) in script.calls.iter().enumerate() {
            match c {
                Call::Table(n) => cur = Some(tabs(n)),
                Call::FramesOwn => {
                    let t = cur.as_ref().unwrap();
                    m = t.h.len();
                    dec = t.decays;
                }
                Call::Params(_, _, _, k, _, _) => kind = *k,
                Call::Sector(_) | Call::Net(_, _) | Call::Sixteen(_, _) | Call::Word(_) => {
                    let (p, k) = (&pr[i], &kr[i]);
                    let refused = |r: &Vec<u64>| f64::from_bits(r[0]) == f64::NEG_INFINITY;
                    if refused(p) != refused(k) {
                        mism += 1;
                        continue;
                    }
                    if refused(p) {
                        continue;
                    }
                    let bar = if kind >= 3 { 1e-12 * m as f64 } else { 1e-15 * m as f64 };
                    let key = if kind >= 3 { "kinds 3, 4 excess" } else { "kinds 0 to 2 excess" };
                    let ex = |r: &Vec<u64>, o: usize| f64::from_bits(r[1 + o * 16 + slot::EXCESS]);
                    cls.entry(key).or_default().push((ex(p, 0) - ex(k, 0)).abs() / bar);
                    if let Call::Net(_, _) = c {
                        cls.entry(key).or_default().push((ex(p, 1) - ex(k, 1)).abs() / bar);
                        let net = |r: &Vec<u64>| f64::from_bits(r[1 + slot::NET]);
                        cls.entry("nets").or_default().push((net(p) - net(k)).abs() / (2.0 * bar / dec));
                        if kind >= 3 && net(p) != 0.0 {
                            rel34.push(((net(p) - net(k)) / net(p)).abs());
                        }
                    }
                }
                _ => {}
            }
        }
    }
    let mut keys: Vec<_> = cls.keys().cloned().collect();
    keys.sort();
    for k in keys {
        let v = cls.get_mut(k).unwrap();
        // TS ruling 3: a ratio that is not finite is over the bar
        let nonfin = v.iter().filter(|x| !x.is_finite()).count();
        let (n, med, p999, max) = (v.len(), pct(v, 0.5), pct(v, 0.999), pct(v, 1.0));
        let ok = max <= 1.0 && nonfin == 0;
        println!("TSG3 {}: {} values; ratio to the bar: median {:.3e}, 99.9th {:.3e}, largest {:.3e}; not finite {} ({})", k, n, med, p999, max, nonfin, if ok { "within" } else { "OVER" });
        if !ok || n == 0 {
            red.push(format!("TSG3 {}", k));
        }
    }
    let rm = pct(&mut rel34, 1.0);
    println!("TSG3 kinds 3 and 4 net, relative difference (reported, decides nothing): largest {:.3e} over {}", rm, rel34.len());
    println!("TSG3 refusal classes: {} calls refused in one mode only", mism);
    if mism > 0 {
        red.push("TSG3 refusals".into());
    }
}

// ---------------------------------------------------------------------- TSG4

/// The kernel's records, as `gatets.mjs --out` writes them: 35 little-endian u64 per call.
fn load_recs(dir: &str, name: &str) -> Vec<Vec<u64>> {
    let b = std::fs::read(format!("{}/{}.bin", dir, name)).unwrap_or_else(|e| panic!("kernel records {}: {}", name, e));
    b.chunks(8 * 35).map(|r| r.chunks(8).map(|c| u64::from_le_bytes(c.try_into().unwrap())).collect()).collect()
}

/// TSG4: the kernel's numbers (read from its records) against the frozen instrument called directly, never through the
/// referee, within TSG3's bars, at the scripts' off-grid points.
fn tsg4(tabs: &mut dyn FnMut(&str) -> Rc<Table>, kdir: &str, red: &mut Vec<String>) {
    let specs = sc::tables();
    let mut cls: HashMap<String, (usize, f64, String)> = HashMap::new();
    // TS ruling 3: the ratios that are not finite, per class
    let mut nonfin: HashMap<String, usize> = HashMap::new();
    let mut note = |key: &str, ratio: f64, what: &dyn Fn() -> String| {
        let e = cls.entry(key.to_string()).or_insert((0, 0.0, String::new()));
        e.0 += 1;
        if !ratio.is_finite() {
            *nonfin.entry(key.to_string()).or_insert(0) += 1;
        }
        if !(ratio <= e.1) {
            e.1 = ratio;
            e.2 = what();
        }
    };
    let names: Vec<&str> = ["sector", "net", "words"].into_iter().filter(|n| std::path::Path::new(&format!("{}/{}.bin", kdir, n)).exists()).collect();
    for script in sc::scripts(&specs).into_iter().filter(|s| names.contains(&s.name)) {
        let kr = load_recs(kdir, script.name);
        assert_eq!(kr.len(), script.calls.len(), "{}: record count", script.name);
        let mut cur: Option<(Rc<Table>, Ticks)> = None;
        let mut prm = (0.0, 0.0, 0.0, 0, 1, 1);
        for (i, c) in script.calls.iter().enumerate() {
            let r = &kr[i];
            let ret = f64::from_bits(r[0]);
            match c {
                Call::Table(n) => {
                    let t = tabs(n);
                    let tk = ticks(&t);
                    cur = Some((t, tk));
                }
                Call::Params(p, k, t, kind, w, rd) => prm = (*p, *k, *t, *kind, *w, *rd),
                Call::Sector(o) => {
                    let (_, tk) = cur.as_ref().unwrap();
                    let (p, k, t_odd, kind, w, rd) = prm;
                    let m = tk.h.len() as f64;
                    let what = || format!("sector p={} kappa={} t_odd={} kind={} w={} r={} order={} m={}", p, k, t_odd, kind, w, rd, o, m);
                    let (want, key) = match kind {
                        0 => (sector_walk(tk, p, k, order(*o), w == 1, rd == 1).excess_trace, "kind 0 ts_sector against sector_walk"),
                        1 => (walk_rd(tk, k, *o == 1, &|y: &mut [f64; 3], e: f64| ts_spans::x_bloch::shared_read_bloch_pub(y, p, e)), "kind 1 against shared_read_bloch walks"),
                        2 => (walk_rd(tk, k, *o == 1, &bmi_read(p)), "kind 2 against bloch_minus_identity walks"),
                        3 => (ts_spans::x_dilated::sector_pub(tk, p, k, *o == 1, t_odd, *o == 1).0, "kind 3 against x_dilated::sector"),
                        _ => (walk_dil(tk, p, k, t_odd, *o == 1).0, "kind 4 against dilation and reduce"),
                    };
                    let bar = if kind >= 3 { 1e-12 * m } else { 1e-15 * m };
                    note(key, (ret - want).abs() / bar, &what);
                }
                Call::Net(a, b) => {
                    let (_, tk) = cur.as_ref().unwrap();
                    let (p, k, _, kind, w, rd) = prm;
                    if kind != 0 {
                        continue;
                    }
                    let m = tk.h.len() as f64;
                    let s = two_sector_ticks(tk, p, k, order(*a), order(*b), w == 1, rd == 1);
                    let what = || format!("net p={} kappa={} ({}, {}) m={}", p, k, a, b, m);
                    note("kind 0 ts_net against two_sector_ticks", (ret - s.net_per_decay).abs() / (2.0 * 1e-15 * m / tk.decays), &what);
                }
                Call::Word(1) => {
                    let (_, tk) = cur.as_ref().unwrap();
                    let (p, k, _, kind, w, rd) = prm;
                    if kind != 0 || w != 1 || rd != 1 {
                        continue;
                    }
                    let m = tk.h.len() as f64;
                    let want = sector_walk(tk, p, k, Order::ER, true, true).excess_trace;
                    let what = || format!("word 1 p={} kappa={} m={}", p, k, m);
                    note("ts_word(0b1) against sector_walk(ER)", (ret - want).abs() / (1e-15 * m), &what);
                }
                _ => {}
            }
        }
    }
    let mut keys: Vec<_> = cls.keys().cloned().collect();
    keys.sort();
    for k in keys {
        let (n, max, what) = &cls[&k];
        let nf = nonfin.get(&k).copied().unwrap_or(0);
        let ok = *max <= 1.0 && nf == 0;
        println!("TSG4 {}: {} values; largest ratio to the bar {:.3e}; not finite {} ({}){}", k, n, max, nf, if ok { "within" } else { "OVER" }, if !ok { format!(" at {}", what) } else { String::new() });
        if !ok || *n == 0 {
            red.push(format!("TSG4 {}", k));
        }
    }
    if cls.is_empty() {
        red.push("TSG4 nothing read".into());
    }
}

fn main() {
    let args: Vec<String> = std::env::args().collect();
    let dir = args.get(1).cloned().expect("usage: gatets_ref <tables_dir> [a|b|3 ...]");
    let parts: Vec<String> = if args.len() > 2 { args[2..].to_vec() } else { vec!["a".into(), "b".into(), "3".into()] };
    println!("referee plant: {}", PLANT.unwrap_or("none"));
    let mut cache: HashMap<String, Rc<Table>> = HashMap::new();
    let mut tabs = |n: &str| -> Rc<Table> { cache.entry(n.to_string()).or_insert_with(|| Rc::new(Table::load(&dir, n))).clone() };
    let mut red = Vec::new();
    for p in &parts {
        let t0 = std::time::Instant::now();
        match p.as_str() {
            "a" => tsg2a(&mut tabs, &mut red),
            "b" => tsg2b(&mut red),
            "3" => tsg3(&mut tabs, &mut red),
            q if q.starts_with("4=") => tsg4(&mut tabs, &q[2..], &mut red),
            _ => panic!("unknown part {}", p),
        }
        println!("(part {} took {:.1} s)", p, t0.elapsed().as_secs_f64());
    }
    if red.is_empty() {
        println!("GATETS_REF GREEN ({})", parts.join(" "));
    } else {
        println!("GATETS_REF RED: {}", red.join("; "));
        std::process::exit(1);
    }
}
