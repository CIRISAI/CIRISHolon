//! SPEC_WC amendment 2's referee gates (`engine/kernel/SPEC_WC_AMEND2.md` section 6): WB2 (every matrix of `bmats_a2.json` against
//! `one_read::bloch(n, e)` called directly with the same `(n, e)` bits; NODES45 state 0's one-beat columns against `B`'s on the
//! kernel and the referee; the host check on the file's moving lists), WB3 (kind 1 against kind 0 in platform mode, the held, moving
//! and columns scripts, at the derived bars), WA4 (iii) as amended (the origin in both kinds from the kernel's columns: `K` and
//! `Gamma`, kind 0's FLAV after 1,000 beats) and WCG4 in kind 1 (on the kernel's held CORNERS pins).
//! `gatewcb_ref [--bmats kernel/bmats_a2.json] [--dump <gatewcb.mjs dump>] [--plant N] [--only WB2,WB3,WA4,WCG4]`
#[path = "words_nodes.rs"]
mod words_nodes;

use holon_closure::one_read::bloch;
use holon_kernel_ref::words::{Trig, Words, CORNERS, HALF16};
use holon_kernel_ref::words_pins_a1::{Rows, NODE_H, SCRIPT_AXES, T_MOVE};
use holon_kernel_ref::words_pins_a2::{columns, flat, held_k, moving_k, nodes_k, write18, Bmats, M3, H_HELD, MOVE_KEYS};
use std::collections::BTreeMap;

const U: f64 = f64::EPSILON / 2.0;
const PLACES3: i32 = (1 << 0) | (1 << 5) | (1 << 10);
const AT: [usize; 5] = [1, 2, 10, 100, 4000];
const AT_OFF: [usize; 4] = [1, 2, 10, 100];
const AT_MOVE: [usize; 5] = [1, 2, 10, 100, 256];

fn kernel_dir(file: &str) -> String {
    format!("{}/../../kernel/{}", env!("CARGO_MANIFEST_DIR"), file)
}

struct Report {
    items: BTreeMap<String, bool>,
}
impl Report {
    fn put(&mut self, k: &str, ok: bool, line: String) {
        println!("{}: {}  {}", k, if ok { "PASS" } else { "FAIL" }, line);
        self.items.insert(k.to_string(), ok);
    }
}

fn engine(trig: Trig, plant: u32) -> Words {
    let mut w = Words::new(trig);
    w.plant = plant;
    w.init();
    w
}

fn m_minus_i(c: &[f64]) -> M3 {
    let mut d = [[0.0; 3]; 3];
    for j in 0..3 {
        for q in 0..3 {
            d[q][j] = c[3 * j + q] - if q == j { 1.0 } else { 0.0 };
        }
    }
    d
}

/// Every `"0x…"` string inside the bracket that follows `"key":` at or after `from`; returns them and the index after.
fn hexes_at(s: &str, key: &str, from: usize) -> Option<(Vec<f64>, usize)> {
    let pat = format!("\"{}\":", key);
    let a = from + s[from..].find(&pat)? + pat.len();
    let b = s.as_bytes();
    let (mut depth, mut i, mut out) = (0i32, a, Vec::new());
    loop {
        match b[i] {
            b'[' | b'{' => depth += 1,
            b']' | b'}' => {
                depth -= 1;
                if depth == 0 {
                    break;
                }
            }
            b'"' => {
                let j = i + 1 + s[i + 1..].find('"')?;
                if s[i + 1..j].starts_with("0x") {
                    out.push(f64::from_bits(u64::from_str_radix(&s[i + 3..j], 16).ok()?));
                }
                i = j;
            }
            _ => {}
        }
        i += 1;
    }
    Some((out, i + 1))
}

fn worst_f(a: &Words, b: &Words) -> f64 {
    let mut w = 0.0f64;
    for i in 0..a.nstate {
        for q in 0..3 {
            w = w.max((a.f[i][q] - b.f[i][q]).abs());
        }
    }
    w
}

fn main() {
    let args: Vec<String> = std::env::args().collect();
    let arg = |n: &str| args.iter().position(|a| a == n).and_then(|i| args.get(i + 1)).cloned();
    let plant: u32 = arg("--plant").map(|p| p.parse().unwrap()).unwrap_or(0);
    let only: Option<Vec<String>> = arg("--only").map(|s| s.split(',').map(|x| x.to_string()).collect());
    let want = |k: &str| only.as_ref().map(|o| o.iter().any(|x| k.starts_with(x.as_str()))).unwrap_or(true);
    let rows = Rows::from_json(&std::fs::read_to_string(kernel_dir("wca_rows.json")).expect("wca_rows.json"));
    let bm = Bmats::from_json(&std::fs::read_to_string(arg("--bmats").unwrap_or_else(|| kernel_dir("bmats_a2.json"))).expect("bmats"));
    let dump = arg("--dump").map(|p| std::fs::read_to_string(p).expect("dump"));
    let mut rep = Report { items: BTreeMap::new() };
    println!("bmats plant {}; referee plant {}", bm.plant, plant);

    // ---- WB2: the matrices against the shared path; state 0's columns; the host check on the file
    if want("WB2") {
        let modes = [Words::new(Trig::Kernel), Words::new(Trig::Platform)];
        let mut fail: Option<String> = None;
        let mut n_mat = 0usize;
        let same = |a: &M3, b: &M3| flat(a).iter().zip(flat(b).iter()).all(|(x, y)| x.to_bits() == y.to_bits());
        for (list, name) in [(&bm.stationary, "stationary"), (&bm.origin, "origin")] {
            for (d, h, k, p) in list.iter() {
                let (n0, n2) = rows.axis(*d);
                for (mi, b) in [k, p].iter().enumerate() {
                    let direct = bloch([n0, 0.0, n2], modes[mi].exp(-*h));
                    n_mat += 1;
                    if !same(b, &direct) && fail.is_none() {
                        fail = Some(format!("{} d {} h {} mode {}: B differs from bloch(n, e)", name, d, h * 512.0, mi));
                    }
                }
            }
        }
        for (d, s, k, p) in bm.moving.iter() {
            let (n0, n2) = rows.axis(*d);
            for (mi, l) in [k, p].iter().enumerate() {
                let mut w = Words::new(modes[mi].trig);
                w.t_n = T_MOVE;
                w.ws = *s;
                for t in 0..T_MOVE as usize {
                    w.t = t as i64;
                    let (ht, ht1) = w.moving_widths();
                    let b0 = flat(&bloch([n0, 0.0, n2], w.exp(-ht)));
                    let b1 = flat(&bloch([n0, 0.0, n2], w.exp(-ht1)));
                    n_mat += 2;
                    let ok = (0..9).all(|q| l[t][q].to_bits() == b0[q].to_bits() && l[t][9 + q].to_bits() == b1[q].to_bits());
                    if !ok && fail.is_none() {
                        fail = Some(format!("moving d {} s {} mode {} beat {}: B differs from bloch(n, e(ht)), bloch(n, e(ht1))", d, s, mi, t));
                    }
                }
            }
        }
        rep.put("WB2a", fail.is_none(), format!("{} matrices of bmats_a2.json equal bloch(n, e) in every bit (by construction){}", n_mat, fail.map(|f| format!("; {}", f)).unwrap_or_default()));

        // the host check (S3), on the file's moving lists in both modes
        let mut fail_h: Option<String> = None;
        let eye = [1.0, 0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0, 1.0];
        for (d, s, k, p) in bm.moving.iter() {
            for (mi, l) in [k, p].iter().enumerate() {
                for t in 0..T_MOVE as usize {
                    let ok = if t + 1 < T_MOVE as usize {
                        (0..9).all(|q| l[t][9 + q].to_bits() == l[t + 1][q].to_bits())
                    } else {
                        (0..9).all(|q| l[t][9 + q].to_bits() == f64::to_bits(eye[q]))
                    };
                    if !ok && fail_h.is_none() {
                        fail_h = Some(format!("d {} s {} mode {} beat {}", d, s, mi, t));
                    }
                }
            }
        }
        rep.put("WB2host", fail_h.is_none(), format!("the file's moving lists: BM1 before beat t equals BM0 before beat t + 1 for t < T - 1, BM1 before beat T - 1 is I, 3 x 2 x 256 beats{}", fail_h.map(|f| format!("; first miss {}", f)).unwrap_or_default()));

        // state 0: one kind 1 beat on e_j returns column j of B, on the referee (kernel mode) and on the kernel (the dump)
        let mut fail_c: Option<String> = None;
        let mut at = 0usize;
        for &d in SCRIPT_AXES.iter() {
            for &h in NODE_H.iter() {
                let b = bm.st(d, h, true);
                let mut w = engine(Trig::Kernel, 0);
                nodes_k(&mut w, &rows, d, h, Some(&b));
                let (cols, _) = columns(&mut w, 45);
                let mut kc: Option<Vec<f64>> = None;
                if let Some(s) = dump.as_ref() {
                    let sec = s.find("\"columns_k1\":").expect("dump: columns_k1");
                    let (v, next) = hexes_at(s, "cols", if at == 0 { sec } else { at }).expect("dump cols");
                    at = next;
                    kc = Some(v[..9].to_vec());
                }
                for j in 0..3 {
                    for q in 0..3 {
                        let want = b[q][j].to_bits();
                        if cols[0][3 * j + q].to_bits() != want && fail_c.is_none() {
                            fail_c = Some(format!("referee d {} h {} column {} entry {}", d, h * 512.0, j, q));
                        }
                        if let Some(k) = kc.as_ref() {
                            if k[3 * j + q].to_bits() != want && fail_c.is_none() {
                                fail_c = Some(format!("kernel d {} h {} column {} entry {}", d, h * 512.0, j, q));
                            }
                        }
                    }
                }
            }
        }
        rep.put("WB2b", fail_c.is_none(), format!("NODES45 state 0, one kind 1 beat on e_j: column j of B in every bit, 14 points, referee{} (by construction){}", if dump.is_some() { " and kernel" } else { "" }, fail_c.map(|f| format!("; {}", f)).unwrap_or_default()));
    }

    // ---- WB3: kind 1 against kind 0 in platform mode, at the derived bars
    if want("WB3") {
        let e = 32.0 * U;
        let s3 = 3f64.sqrt();
        // held
        let mut worst_held = 0.0f64;
        let mut fail_held: Option<String> = None;
        for &d in SCRIPT_AXES.iter() {
            let b = bm.st(d, H_HELD, false);
            for kind in [HALF16, CORNERS] {
                for mask in [1i32, PLACES3] {
                    let r = (mask & 0xFFFF).count_ones() as f64;
                    let ep = e * r + (6.0 * r + 10.0) * U;
                    let mut w1 = engine(Trig::Platform, plant);
                    held_k(&mut w1, &rows, d, kind, mask, Some(&b));
                    let mut w0 = engine(Trig::Platform, plant);
                    held_k(&mut w0, &rows, d, kind, mask, None);
                    let a = w0.a;
                    let mut check = |w1: &Words, w0: &Words, n_on: f64, n_off: f64, what: String| {
                        let bar = s3 * ep * (n_on.min(1.0 / a) + n_off);
                        let x = worst_f(w1, w0);
                        worst_held = worst_held.max(x / bar);
                        if !(x <= bar) && fail_held.is_none() {
                            fail_held = Some(format!("{}: {:.3e} against {:.3e}", what, x, bar));
                        }
                    };
                    for bt in 1..=4000usize {
                        w1.beat(1);
                        w0.beat(1);
                        if AT.contains(&bt) {
                            check(&w1, &w0, bt as f64, 0.0, format!("d {} carrier {} mask {} beat {}", d, kind, mask, bt));
                        }
                    }
                    for bt in 1..=100usize {
                        w1.beat(0);
                        w0.beat(0);
                        if AT_OFF.contains(&bt) {
                            check(&w1, &w0, 4000.0, bt as f64, format!("d {} carrier {} mask {} off beat {}", d, kind, mask, bt));
                        }
                    }
                }
            }
        }
        rep.put("WB3held", fail_held.is_none(), format!("7 axes x HALF16, CORNERS x {{0}}, {{0, 5, 10}}: every FLAV entry within sqrt 3 E'_r (min(N_on, 1/a) + N_off), E'_r = 32 u r + (6 r + 10) u; worst at {:.4} of its bar{}", worst_held, fail_held.map(|f| format!("; {}", f)).unwrap_or_default()));
        // moving
        let mut worst_mv = 0.0f64;
        let mut fail_mv: Option<String> = None;
        let epm = e + 12.0 * U;
        for &(d, s) in MOVE_KEYS.iter() {
            let list = bm.mv(d, s, false).clone();
            let cases: Vec<(i32, i32)> = if s == 1.0 {
                vec![(HALF16, 1), (HALF16, 1 << 5), (HALF16, 1 << 10), (HALF16, 1 << 15), (CORNERS, 1)]
            } else {
                vec![(CORNERS, 1), (HALF16, 1 << 5)]
            };
            for (kind, mask) in cases {
                let mut w1 = engine(Trig::Platform, plant);
                moving_k(&mut w1, &rows, d, s, kind, mask, true);
                let mut w0 = engine(Trig::Platform, plant);
                moving_k(&mut w0, &rows, d, s, kind, mask, false);
                for bt in 1..=T_MOVE as usize {
                    write18(&mut w1, &list[bt - 1]);
                    w1.beat(0);
                    w0.beat(0);
                    if AT_MOVE.contains(&bt) {
                        let bar = s3 * epm * bt as f64;
                        let x = worst_f(&w1, &w0);
                        worst_mv = worst_mv.max(x / bar);
                        if !(x <= bar) && fail_mv.is_none() {
                            fail_mv = Some(format!("d {} s {} carrier {} mask {} beat {}: {:.3e} against {:.3e}", d, s, kind, mask, bt, x, bar));
                        }
                    }
                }
            }
        }
        rep.put("WB3moving", fail_mv.is_none(), format!("(22, 1.0), (67, 1.0), (37, 1.3): every FLAV entry within sqrt 3 x 44 u x N at beats 1, 2, 10, 100, 256; worst at {:.4} of its bar{}", worst_mv, fail_mv.map(|f| format!("; {}", f)).unwrap_or_default()));
        // columns
        let bar_c = s3 * 38.0 * U;
        let mut worst_c = 0.0f64;
        for &d in SCRIPT_AXES.iter() {
            for &h in NODE_H.iter() {
                let b = bm.st(d, h, false);
                let mut w1 = engine(Trig::Platform, plant);
                nodes_k(&mut w1, &rows, d, h, Some(&b));
                let (c1, _) = columns(&mut w1, 45);
                let mut w0 = engine(Trig::Platform, plant);
                nodes_k(&mut w0, &rows, d, h, None);
                let (c0, _) = columns(&mut w0, 45);
                for i in 0..45 {
                    for k in 0..9 {
                        worst_c = worst_c.max((c1[i][k] - c0[i][k]).abs());
                    }
                }
            }
        }
        rep.put("WB3columns", worst_c <= bar_c, format!("NODES45, 7 axes x 2 widths, one beat from e_j: worst entry {:.3e} = {:.2} u (bar sqrt 3 x 38 u = {:.3e})", worst_c, worst_c / U, bar_c));
    }

    // ---- WA4 (iii), amended: the origin in both kinds from the kernel's columns
    if want("WA4") {
        match dump.as_ref() {
            None => println!("WA4 (iii): not read (no --dump)"),
            Some(s) => {
                let mut at = s.find("\"origin\":[").expect("dump: origin");
                let (mut k0w, mut g0w, mut f0w, mut k1w, mut g1w) = (0.0f64, 0.0f64, 0.0f64, 0.0f64, 0.0f64);
                let (mut pos0, mut pos1) = (0usize, 0usize);
                let mut lines = Vec::new();
                for &d in SCRIPT_AXES.iter() {
                    let (n0, n2) = rows.axis(d);
                    let n = [n0, 0.0, n2];
                    for &h in NODE_H.iter() {
                        let (c0, a1) = hexes_at(s, "cols_k0", at).expect("cols_k0");
                        let (c1, a2) = hexes_at(s, "cols_k1", a1).expect("cols_k1");
                        let (fl, a3) = hexes_at(s, "flav1000_k0", a2).expect("flav1000_k0");
                        at = a3;
                        let (d0, d1) = (m_minus_i(&c0), m_minus_i(&c1));
                        let (kk0, kk1) = (words_nodes::kept_k(&d0, n), words_nodes::kept_k(&d1, n));
                        let (gg0, gg1) = (words_nodes::rate(&d0), words_nodes::rate(&d1));
                        k0w = k0w.max(kk0);
                        k1w = k1w.max(kk1);
                        g0w = g0w.max(gg0.abs());
                        g1w = g1w.max(gg1.abs());
                        for q in 0..3 {
                            f0w = f0w.max((fl[q] - n[q]).abs());
                        }
                        if gg0 > 0.0 && gg0 < 1e-50 {
                            pos0 += 1;
                        }
                        if gg1 > 0.0 && gg1 < 1e-50 {
                            pos1 += 1;
                        }
                        lines.push(format!("{}deg h{}/512: kind 0 K {:.2} u Gamma {:.3e}; kind 1 K {:.2} u Gamma {:.3e}", d, (h * 512.0).round(), kk0 / U, gg0, kk1 / U, gg1));
                    }
                }
                let ok0 = k0w <= 6.0 * U && g0w <= 6.0 * U && f0w <= 1e-14;
                let ok1 = k1w <= 129.0 * U && g1w <= 129.0 * U;
                rep.put("WA4iii_k0", ok0, format!("K at most {:.3e} = {:.2} u, |Gamma| at most {:.3e} (bars 6 u = 6.661e-16); FLAV after 1,000 beats within {:.3e} of n (bar 1e-14); Gamma at its bracket's end at {} of 14", k0w, k0w / U, g0w, f0w, pos0));
                rep.put("WA4iii_k1", ok1, format!("K at most {:.3e} = {:.2} u, |Gamma| at most {:.3e} (bars 129 u = 1.432e-14); Gamma at its bracket's end at {} of 14", k1w, k1w / U, g1w, pos1));
                for l in lines {
                    println!("    {}", l);
                }
            }
        }
    }

    // ---- WCG4 in kind 1: CORNERS stationary, states 2c and 2c + 1 equal in every FLAV bit (the kernel's held_k1 pins)
    if want("WCG4") {
        if let Some(s) = dump.as_ref() {
            let a = s.find("\"held_k1\":[").expect("dump: held_k1");
            let b = s.find("\"held_k0\":[").expect("dump: held_k0");
            let sec = &s[a..b];
            let (mut n, mut bad) = (0usize, 0usize);
            let mut from = 0usize;
            while let Some(p) = sec[from..].find("\"f\":[") {
                let start = from + p;
                let (v, next) = hexes_at(sec, "f", start).expect("f");
                from = next;
                if v.len() == 48 {
                    n += 1;
                    for c in 0..8 {
                        if (0..3).any(|q| v[6 * c + q].to_bits() != v[6 * c + 3 + q].to_bits()) {
                            bad += 1;
                        }
                    }
                }
            }
            rep.put("WCG4k1", bad == 0 && n > 0, format!("{} CORNERS states pinned in kind 1 (held): the 8 pairs (2c, 2c + 1) equal in every FLAV bit, {} pairs differ (by construction: both sectors read BM0)", n, bad));
        }
    }

    let js: Vec<String> = rep.items.iter().map(|(k, v)| format!("\"{}\":{}", k, v)).collect();
    println!("{{{}}}", js.join(","));
    std::process::exit(if rep.items.values().all(|v| *v) { 0 } else { 1 });
}
