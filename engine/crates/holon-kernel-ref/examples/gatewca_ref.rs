//! SPEC_WC amendment 1's gates that read the referee (`engine/kernel/SPEC_WC_AMEND1.md` section 7): WA2 (the referee against
//! the instrument, platform mode), WA3's first item (the record's axis bits), and WA4 (the node law, off the grid) on the
//! kernel's three columns, which `gatewca.mjs --dump` writes.
//!
//! `gatewca_ref [--rows kernel/wca_rows.json] [--cols <gatewca.mjs dump>] [--plant N] [--only WA2,WA4]`
//! The last line is a JSON object of every item read (`true` green, `false` red); an item not read is absent.

#[path = "words_nodes.rs"]
mod words_nodes;

use holon_closure::held_charge::{p_modes, p_modes_scaled};
/// SPEC_WC_AMEND1_BIND.md: p_modes_scaled at held_charge.rs blob b9c79533 (commit 500be23e); the referee refuses another digest
const HELD_CHARGE_SRC: &str = include_str!("../../holon-closure/src/held_charge.rs");
const HELD_CHARGE_BLOB: &str = "b9c79533395c79523db74abf110086054e499365";
use holon_closure::held_reads::{beat_matrix, chi_axis, gvec, Comb, Held, Lattice, Place, Pump, Reads, M3, NO_DRIVE};
use holon_kernel_ref::words::{axis_bits, mode_m, nstate, Trig, Words, CORNERS, HALF16, AXIS32, TABLE};
use holon_kernel_ref::words_pins_a1::{held_modes, k_digest, load_table, Rows, AXIS_ONE, HELD108_DIGEST, HELD_AXES, NODES45_DIGEST, NODE_H, RECORD_AXIS, SCRIPT_AXES, T_MOVE};
use std::collections::BTreeMap;

const PLACES3: i32 = (1 << 0) | (1 << 5) | (1 << 10);
const U: f64 = f64::EPSILON / 2.0;

fn reads_of(mask: i32) -> Reads {
    if mask == 1 {
        Reads::One(Place(0.0))
    } else {
        Reads::Many(Comb { m: 3, phase: 0.0 })
    }
}

/// Held's mode index for WC state `i` on carrier `kind`, at lattice `lat` (WCG2's maps).
fn held_index(kind: i32, i: usize, lat: Lattice) -> usize {
    let m = mode_m(kind, i);
    let l = lat.l();
    let scale = match (kind, lat) {
        (CORNERS, Lattice::Full32) => 16,
        _ => 1,
    };
    (m[0] * scale) * l * l + (m[1] * scale) * l + m[2] * scale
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

fn platform(plant: u32) -> Words {
    let mut w = Words::new(Trig::Platform);
    w.plant = plant;
    w.init();
    w
}

/// The beat map's three columns of every state of NODES45 (section 6's nodes script on one engine): `cols[i][3 j + q]`.
fn node_columns(w: &mut Words, rows: &Rows, n0: f64, n2: f64, delta: f64, h: f64) -> Vec<[f64; 9]> {
    w.init();
    assert_eq!(w.axis(n0, n2), 1);
    let ident: Vec<i32> = (0..45).collect();
    load_table(w, &rows.nodes_g, &ident);
    assert_eq!(w.set_carrier(TABLE), 1);
    assert_eq!(w.params(delta, h, 0.0, 0, 1), 1);
    assert_eq!(w.reads(0, 45, 1), 1);
    let mut cols = vec![[0.0; 9]; 45];
    for j in 0..3 {
        let mut e = [0.0; 3];
        e[j] = 1.0;
        for i in 0..45 {
            assert_eq!(w.fset(i, e[0], e[1], e[2]), 1);
        }
        w.beat(0);
        for i in 0..45 {
            for q in 0..3 {
                cols[i as usize][3 * j + q as usize] = w.flav(i, q);
            }
        }
    }
    cols
}

fn m_minus_i(c: &[f64; 9]) -> M3 {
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
    Some((out, i))
}

fn main() {
    let args: Vec<String> = std::env::args().collect();
    let arg = |n: &str| args.iter().position(|a| a == n).map(|k| args[k + 1].clone());
    let plant: u32 = arg("--plant").map(|p| p.parse().unwrap()).unwrap_or(0);
    let only: Option<Vec<String>> = arg("--only").map(|s| s.split(',').map(|x| x.to_string()).collect());
    let want = |g: &str| only.as_ref().map(|o| o.iter().any(|x| x == g)).unwrap_or(true);
    let rows_path = arg("--rows").unwrap_or_else(|| format!("{}/../../kernel/wca_rows.json", env!("CARGO_MANIFEST_DIR")));
    let rows = Rows::from_json(&std::fs::read_to_string(&rows_path).expect("read the rows file"));
    let mut rep = Report { items: BTreeMap::new() };

    // ---- the routines' pins and the rows' provenance
    let pins = words_nodes::text_pins();
    let blob = words_nodes::git_blob_id(words_nodes::SOURCE);
    let pins_ok = pins.iter().all(|p| p.1) && blob == words_nodes::SOURCE_BLOB;
    rep.put("PINS", pins_ok, format!("{} of {} routines text-identical to one_read1.rs; source blob {} (bound {})", pins.iter().filter(|p| p.1).count(), pins.len(), blob, words_nodes::SOURCE_BLOB));
    println!("rows: {} | {}", rows.ldd, rows.rustc);

    // ---- WA3, first item: the referee's d = 60.0 axis equals chi_axis() in both bits (holds by construction)
    if want("WA3") {
        let (r0, r2) = axis_bits(RECORD_AXIS);
        let c = chi_axis();
        let ok = r0.to_bits() == c[0].to_bits() && r2.to_bits() == c[2].to_bits() && rows.record[1].to_bits() == c[0].to_bits() && rows.record[2].to_bits() == c[2].to_bits();
        rep.put("WA3a", ok, format!("d = 60.0: ({:#018x}, {:#018x}); chi_axis() ({:#018x}, {:#018x}); angle {:#018x} (by construction)", r0.to_bits(), r2.to_bits(), c[0].to_bits(), c[2].to_bits(), (60.0f64 * std::f64::consts::PI / 180.0).to_bits()));
    }

    if want("WA2") {
        // the rows file's axes are the host's: equal to the referee's formation at every script axis
        let axes_ok = SCRIPT_AXES.iter().zip(rows.axes.iter()).all(|(d, a)| {
            let (n0, n2) = axis_bits(*d);
            a[0] == *d && a[1].to_bits() == n0.to_bits() && a[2].to_bits() == n2.to_bits()
        }) && rows.axes.len() == SCRIPT_AXES.len();

        // ---- WA2 (i): at every script axis, FLAV after 4,000 held beats equals Held's at that axis (EXACT); rho per group
        // within 1e-12 relative; and kernel mode within 1e-13 absolute of platform mode
        let mut fail_i: Option<String> = if axes_ok { None } else { Some("the rows file's axis bits differ from axis_bits(d)".into()) };
        let (mut compared, mut worst_rho, mut worst_rent, mut worst_km) = (0usize, 0.0f64, 0.0f64, 0.0f64);
        for (k, &d) in SCRIPT_AXES.iter().enumerate() {
            let (n0, n2) = (rows.axes[k][1], rows.axes[k][2]);
            let cases: [(i32, Lattice); 3] = [(CORNERS, Lattice::Small { l: 2, half: false }), (CORNERS, Lattice::Full32), (HALF16, Lattice::HalfOffset16)];
            for (kind, lat) in cases {
                for mask in [1i32, PLACES3] {
                    let mut w = platform(plant);
                    w.params(0.02, 0.02, 0.01, 0, 1);
                    w.set_carrier(kind);
                    w.reads(0, w.nstate as i32, mask);
                    assert_eq!(w.axis(n0, n2), 1);
                    let mut wk = Words::new(Trig::Kernel);
                    wk.init();
                    wk.params(0.02, 0.02, 0.01, 0, 1);
                    wk.set_carrier(kind);
                    wk.reads(0, wk.nstate as i32, mask);
                    wk.axis(n0, n2);
                    let ns = w.nstate;
                    let idx: Vec<usize> = (0..ns).map(|i| held_index(kind, i, lat)).collect();
                    let mut bits = vec![0u32; lat.n_modes()];
                    for &j in &idx {
                        bits[j] = 1;
                    }
                    let mut h = Held::with_groups(lat, 0.02, 0.02, reads_of(mask), bits, 1, None);
                    h.n = [n0, 0.0, n2];
                    h.f = vec![h.n; lat.n_modes()];
                    h.recompute();
                    let mut rent_w = 0.0;
                    for _ in 0..4000 {
                        h.beat(Pump::Linear(0.01));
                        rent_w = w.beat(1);
                        wk.beat(1);
                    }
                    for i in 0..ns {
                        let hf = h.f[idx[i]];
                        for q in 0..3 {
                            compared += 1;
                            if w.f[i][q].to_bits() != hf[q].to_bits() && fail_i.is_none() {
                                fail_i = Some(format!("d {} kind {} {:?} mask {} state {} f[{}]: {:e} vs Held {:e}", d, kind, lat, mask, i, q, w.f[i][q], hf[q]));
                            }
                            worst_km = worst_km.max((w.f[i][q] - wk.f[i][q]).abs());
                        }
                    }
                    let (rho_w, rho_h) = (w.rho(0, ns), h.rho_g(0));
                    let (rent_w, rent_h) = (rent_w / ns as f64, h.rent_g[0]);
                    let dr = ((rho_w - rho_h) / rho_h).abs();
                    let dt = ((rent_w - rent_h) / rent_h).abs();
                    worst_rho = worst_rho.max(dr);
                    worst_rent = worst_rent.max(dt);
                    // WA2 (i) bars rho per group; the group rent is reported (Held sums aft and bef apart, so a small rent cancels)
                    if !(dr <= 1e-12) && fail_i.is_none() {
                        fail_i = Some(format!("d {} kind {} {:?} mask {}: rho {:e} vs {:e}, rent {:e} vs {:e}", d, kind, lat, mask, rho_w, rho_h, rent_w, rent_h));
                    }
                }
            }
        }
        rep.put("WA2i", fail_i.is_none(), format!("{} FLAV entries against Held bit for bit at {} axes; worst group rho {:.2e} relative (bar 1e-12); group rent {:.2e} relative (reported){}", compared, SCRIPT_AXES.len(), worst_rho, worst_rent, fail_i.map(|s| format!("; {}", s)).unwrap_or_default()));
        rep.put("WA2k", worst_km < 1e-13, format!("kernel mode against platform mode, worst FLAV entry {:.2e} after 4,000 beats (bar 1e-13)", worst_km));

        // ---- WA2 (ii): carrier 3 imitating CORNERS, AXIS32 and HALF16's first 128, every FLAV and RENT bit, held and moving;
        // the g rows equal gvec(k); the k lists match section 2's digests
        let mut fail_ii: Option<String> = None;
        let mut cmp_ii = 0usize;
        let (n0, n2) = rows.axis(AXIS_ONE);
        let cases: [(&str, &Vec<[f64; 15]>, Vec<i32>, i32); 3] = [
            ("corners", &rows.corners_g, (0..16).map(|i| i >> 1).collect(), CORNERS),
            ("axis32", &rows.axis32_g, (0..12).collect(), AXIS32),
            ("half128", &rows.half_g, (0..128).collect(), HALF16),
        ];
        for (name, g, modes, kind) in cases.iter() {
            let ns = modes.len();
            for (flags, masks) in [(0, vec![1i32, PLACES3]), (1, vec![1 << 0, 1 << 5, 1 << 10, 1 << 15])] {
                for mask in masks {
                    let mut t = platform(plant);
                    t.axis(n0, n2);
                    load_table(&mut t, g, modes);
                    assert_eq!(t.set_carrier(TABLE), 1);
                    t.params(0.02, 0.02, 0.01, flags, T_MOVE);
                    t.reads(0, ns as i32, mask);
                    let mut c = platform(0);
                    c.params(0.02, 0.02, 0.01, flags, T_MOVE);
                    c.set_carrier(*kind);
                    c.reads(0, nstate(*kind) as i32, mask);
                    c.axis(n0, n2);
                    let beats = if flags == 0 { 4100 } else { T_MOVE as usize };
                    for b in 0..beats {
                        let pump = if flags == 0 && b < 4000 { 1 } else { 0 };
                        if flags == 0 && b == 4000 {
                            t.save();
                            c.save();
                        }
                        t.beat(pump);
                        c.beat(pump);
                        for i in 0..ns {
                            // the moving mode compares only b = 0 states (carrier 3 has no b = 1 width)
                            if flags == 1 && *kind == CORNERS && i % 2 == 1 {
                                continue;
                            }
                            cmp_ii += 1;
                            let same = (0..3).all(|q| t.f[i][q].to_bits() == c.f[i][q].to_bits()) && t.rent[i].to_bits() == c.rent[i].to_bits();
                            if !same && fail_ii.is_none() {
                                fail_ii = Some(format!("{} flags {} mask {} beat {} state {}: {:?} vs {:?}", name, flags, mask, b + 1, i, t.f[i], c.f[i]));
                            }
                        }
                    }
                    if flags == 0 {
                        t.load();
                        c.load();
                        t.push(1.0);
                        c.push(1.0);
                        for i in 0..ns {
                            if (0..3).any(|q| t.f[i][q].to_bits() != c.f[i][q].to_bits()) && fail_ii.is_none() {
                                fail_ii = Some(format!("{} mask {} push state {}", name, mask, i));
                            }
                        }
                    }
                }
            }
        }
        let g_ok = rows.nodes_k.iter().zip(rows.nodes_g.iter()).chain(rows.held_k.iter().zip(rows.held_g.iter())).all(|(k, g)| gvec(*k).iter().zip(g.iter()).all(|(a, b)| a.to_bits() == b.to_bits()));
        let (dn, dh) = (k_digest(&rows.nodes_k), k_digest(&rows.held_k));
        let dig_ok = dn == NODES45_DIGEST && dh == HELD108_DIGEST && rows.nodes_k.len() == 45 && rows.held_k.len() == 108;
        if !g_ok && fail_ii.is_none() {
            fail_ii = Some("a g row differs from gvec(k)".into());
        }
        if !dig_ok && fail_ii.is_none() {
            fail_ii = Some(format!("k digests NODES45 {:016x} HELD108 {:016x}, bound {:016x} {:016x}", dn, dh, NODES45_DIGEST, HELD108_DIGEST));
        }
        rep.put("WA2ii", fail_ii.is_none(), format!("{} state-beats of carrier 3 against CORNERS, AXIS32, HALF16 in every FLAV and RENT bit (held and moving); g rows equal gvec(k) (by construction): {}; k digests NODES45 {:016x}, HELD108 {:016x}{}", cmp_ii, g_ok, dn, dh, fail_ii.map(|s| format!("; {}", s)).unwrap_or_default()));

        // ---- WA2 (iii): HELD108 in the moving mode at s = 1.0 against held_charge::p_modes, at s = 0.7, 1.3 against p_modes_scaled (bound), per mode and place (EXACT)
        let mut fail_iii: Option<String> = None;
        let hc_blob = words_nodes::git_blob_id(HELD_CHARGE_SRC);
        if hc_blob != HELD_CHARGE_BLOB {
            fail_iii = Some(format!("held_charge.rs blob {} differs from the bound {}: refused", hc_blob, HELD_CHARGE_BLOB));
        }
        let places: Vec<f64> = (0..16).map(|p| p as f64).collect();
        let mut reads_iii = 0usize;
        if fail_iii.is_none() { for &s in [1.0f64, 0.7, 1.3].iter() { for &d in HELD_AXES.iter() {
            let (n0, n2) = rows.axis(d);
            let mut w = platform(plant);
            w.axis(n0, n2);
            load_table(&mut w, &rows.held_g, &held_modes());
            assert_eq!(w.set_carrier(TABLE), 1);
            w.params(0.02, 0.02, 0.0, 1, T_MOVE);
            for i in 0..w.nstate {
                w.reads(i as i32, i as i32 + 1, 1 << (i % 16));
            }
            assert_eq!(w.wscale(s), 1);
            for _ in 0..T_MOVE {
                w.beat(0);
            }
            let pm = if s == 1.0 { p_modes(&rows.held_k, &places, T_MOVE as usize, NO_DRIVE, [n0, 0.0, n2], 4) } else { p_modes_scaled(&rows.held_k, &places, T_MOVE as usize, NO_DRIVE, [n0, 0.0, n2], s, 4) };
            for m in 0..108 {
                for p in 0..16 {
                    let r = w.rho(16 * m + p, 16 * m + p + 1);
                    reads_iii += 1;
                    if r.to_bits() != pm[m][p].to_bits() && fail_iii.is_none() {
                        fail_iii = Some(format!("s {} d {} mode {} place {}: {:e} vs p_modes(_scaled) {:e}", s, d, m, p, r, pm[m][p]));
                    }
                }
            }
        } } }
        rep.put("WA2iii", fail_iii.is_none(), format!("HELD108 at s = 1.0, 0.7, 1.3, axes {:?}: {} reads against p_modes (s = 1) and p_modes_scaled (held_charge.rs blob {}, bound {}) bit for bit{}", HELD_AXES, reads_iii, hc_blob, HELD_CHARGE_BLOB, fail_iii.map(|s| format!("; {}", s)).unwrap_or_default()));

        // ---- WA2 (iv): NODES45's three columns within 1e-14 absolute of beat_matrix per entry
        let mut worst_iv = 0.0f64;
        for (k, _) in SCRIPT_AXES.iter().enumerate() {
            let (n0, n2) = (rows.axes[k][1], rows.axes[k][2]);
            for &h in NODE_H.iter() {
                let delta = 1.5 * h;
                let mut w = platform(plant);
                let cols = node_columns(&mut w, &rows, n0, n2, delta, h);
                for i in 0..45 {
                    let m = beat_matrix(&rows.nodes_g[i], &[0.0], delta, h, None, [n0, 0.0, n2]);
                    for j in 0..3 {
                        for q in 0..3 {
                            worst_iv = worst_iv.max((cols[i][3 * j + q] - m[q][j]).abs());
                        }
                    }
                }
            }
        }
        rep.put("WA2iv", worst_iv <= 1e-14, format!("NODES45 columns against beat_matrix, worst entry {:.3e} ({:.2} u) over 7 axes x 2 widths x 45 states (bar 1e-14)", worst_iv, worst_iv / U));
    }

    // ---- WA4: the node law, off the grid, on the kernel's columns
    if want("WA4") {
        // (i) N1 on the table bits (by construction)
        let gsum: Vec<f64> = rows.nodes_g.iter().map(|g| { let mut s = 0.0; for x in g.iter() { s += *x; } s }).collect();
        let origin_zero = rows.nodes_g[0].iter().all(|x| x.to_bits() == 0);
        let gmin = gsum[1..36].iter().cloned().fold(f64::INFINITY, f64::min);
        let at_min = gsum[1..36].iter().filter(|g| (**g - 3.5).abs() <= 1e-12).count();
        let others = gsum[1..36].iter().filter(|g| (**g - 3.5).abs() > 1e-12).all(|g| *g > 3.5 + 1e-9);
        rep.put("WA4i", origin_zero && (gmin - 3.5).abs() <= 1e-12 && at_min == 6 && others, format!("origin g all 0.0: {}; smallest G of states 1..35 {:.15} at {} states; every other above 3.5 + 1e-9: {} (by construction)", origin_zero, gmin, at_min, others));

        match arg("--cols") {
            None => println!("WA4 (ii)-(iv): not read (no --cols: the kernel's columns come from gatewca.mjs --dump)"),
            Some(p) => {
                let s = std::fs::read_to_string(&p).expect("read the kernel's dump");
                let mut at = s.find("\"nodes\":").expect("no nodes in the dump");
                let (mut worst_ii, mut worst_origin, mut worst_flav) = (0.0f64, 0.0f64, 0.0f64);
                let (mut n3_min, mut n4_lo, mut n4_hi, mut n5_max) = (f64::INFINITY, f64::INFINITY, 0.0f64, 0.0f64);
                let mut origin_rows: Vec<String> = Vec::new();
                let mut origin_pos = 0usize;
                let mut fail_ii: Option<String> = None;
                for (k, &d) in SCRIPT_AXES.iter().enumerate() {
                    let n = [rows.axes[k][1], 0.0, rows.axes[k][2]];
                    for &h in NODE_H.iter() {
                        let delta = 1.5 * h;
                        let (cols, next) = hexes_at(&s, "cols", at).expect("cols");
                        assert_eq!(cols.len(), 45 * 9, "dump's columns");
                        let (after, next2) = hexes_at(&s, "after", next).expect("after");
                        at = next2;
                        let rate = |i: usize| -> f64 {
                            let mut c = [0.0; 9];
                            c.copy_from_slice(&cols[9 * i..9 * i + 9]);
                            words_nodes::rate(&m_minus_i(&c))
                        };
                        let rates: Vec<f64> = (0..45).map(rate).collect();
                        for i in 1..45 {
                            let r = words_nodes::rate(&words_nodes::walk(rows.nodes_k[i], n, delta, h));
                            let dlt = (rates[i] - r).abs();
                            worst_ii = worst_ii.max(dlt);
                            if !(dlt <= 8.0 * U) && fail_ii.is_none() {
                                fail_ii = Some(format!("d {} h {} state {}: kernel {:e} walk {:e}", d, h * 512.0, i, rates[i], r));
                            }
                        }
                        worst_origin = worst_origin.max(rates[0].abs());
                        // reported only (the lead, 2026-12-07: WA4 (iii)'s blind side, fixed by amendment 2): the origin's rate with the sign
                        // of the kept eigenvalue beside it, read as n^T D n / (n . n) on the kernel's columns; a positive one sends
                        // slowest_rate to its bracket's end
                        {
                            let mut c = [0.0; 9];
                            c.copy_from_slice(&cols[0..9]);
                            let dm = m_minus_i(&c);
                            let mut q = 0.0;
                            for a in 0..3 { for b in 0..3 { q += n[a] * dm[a][b] * n[b]; } }
                            let nn = n[0] * n[0] + n[2] * n[2];
                            origin_rows.push(format!("{}deg h{}/512: rate {:.3e}, kept {:+.3e} ({})", d, (h * 512.0).round(), rates[0], q / nn, if q > 0.0 { "positive" } else if q < 0.0 { "negative" } else { "zero" }));
                            if q > 0.0 { origin_pos += 1; }
                        }
                        // the dump's "after" state: flav_digest, rent_digest, then f[i][0..3] ...
                        let f0 = [after[2], after[3], after[4]];
                        for q in 0..3 {
                            worst_flav = worst_flav.max((f0[q] - n[q]).abs());
                        }
                        let q05: Vec<f64> = (0..3).map(|dir| rates[36 + 3 * dir]).collect();
                        let mean = (q05[0] + q05[1] + q05[2]) / 3.0;
                        let smallest = rates[1..36].iter().cloned().fold(f64::INFINITY, f64::min);
                        n3_min = n3_min.min(smallest / mean);
                        for dir in 0..3 {
                            let r = rates[36 + 3 * dir + 1] / rates[36 + 3 * dir];
                            n4_lo = n4_lo.min(r);
                            n4_hi = n4_hi.max(r);
                        }
                        let (mx, mn) = (q05.iter().cloned().fold(0.0, f64::max), q05.iter().cloned().fold(f64::INFINITY, f64::min));
                        n5_max = n5_max.max((mx - mn) / mean);
                    }
                }
                rep.put("WA4ii", fail_ii.is_none(), format!("states 1..44, kernel rate against walk_delta: worst {:.3e} = {:.2} u (bar 8 u){}", worst_ii, worst_ii / U, fail_ii.map(|s| format!("; {}", s)).unwrap_or_default()));
                rep.put("WA4iii", worst_origin <= 1e-15 && worst_flav <= 1e-14, format!("origin rate at most {:.3e} (bar 1e-15); its FLAV after 1,000 beats within {:.3e} of n (bar 1e-14); reported: the kept eigenvalue positive at {} of {} points [{}]", worst_origin, worst_flav, origin_pos, origin_rows.len(), origin_rows.join("; ")));
                let ok4 = n3_min > 700.0 && n4_lo >= 15.0 && n4_hi <= 17.0 && n5_max < 2.1e-3;
                rep.put("WA4iv", ok4, format!("N3 ratio at least {:.1} (bar 700); N4 in [{:.4}, {:.4}] (bar [15, 17]); N5 spread at most {:.3e} (bar 2.1e-3)", n3_min, n4_lo, n4_hi, n5_max));
            }
        }

        // the record's printed values, reproduced in platform mode at the record's point only (chi = 60, h = 2/512)
        let (h, delta) = (2.0 / 512.0, 3.0 / 512.0);
        let mut w = platform(0);
        let cols = node_columns(&mut w, &rows, rows.record[1], rows.record[2], delta, h);
        let rates: Vec<f64> = (0..45).map(|i| words_nodes::rate(&m_minus_i(&cols[i]))).collect();
        let g35: Vec<usize> = (1..36).filter(|&i| (gsum[i] - 3.5).abs() <= 1e-12).collect();
        let smallest = rates[1..36].iter().cloned().fold(f64::INFINITY, f64::min);
        let q = |dir: usize, qi: usize| rates[36 + 3 * dir + qi];
        let reference = (q(0, 0) + q(1, 0) + q(2, 0)) / 3.0;
        let spread = {
            let v = [q(0, 0), q(1, 0), q(2, 0)];
            (v.iter().cloned().fold(0.0, f64::max) - v.iter().cloned().fold(f64::INFINITY, f64::min)) / reference
        };
        // (value, printed, half a unit in its last printed digit), NODES_READ1_RUN.txt lines 10 to 15, 65, 71 to 75
        let mut checks: Vec<(String, f64, f64, f64)> = Vec::new();
        for &i in &g35 {
            checks.push((format!("Gamma at G = 3.5 node {}", i), rates[i], 4.8895e-3, 5e-8));
        }
        checks.push(("smallest Gamma of the 35".into(), smallest, 4.8830e-3, 5e-8));
        checks.push(("reference (mean at |q| = 0.05)".into(), reference, 1.3177e-6, 5e-11));
        checks.push(("N3 ratio".into(), smallest / reference, 3705.7, 5e-2));
        let printed = [[1.31714e-6, 2.10438e-5, 3.41817e-4], [1.31782e-6, 2.10878e-5, 3.44764e-4], [1.31805e-6, 2.11025e-5, 3.45752e-4]];
        let half = [5e-12, 5e-11, 5e-10];
        let ratios = [15.9770, 16.0020, 16.0104];
        for dir in 0..3 {
            for qi in 0..3 {
                checks.push((format!("Gamma dir {} q {}", dir, [0.05, 0.1, 0.2][qi]), q(dir, qi), printed[dir][qi], half[qi]));
            }
            checks.push((format!("N4 ratio dir {}", dir), q(dir, 1) / q(dir, 0), ratios[dir], 5e-5));
        }
        checks.push(("N5 spread".into(), spread, 6.945e-4, 5e-8));
        let mut worst = 0.0f64;
        let mut bad: Option<String> = None;
        for (name, v, p, bar) in &checks {
            worst = worst.max((v - p).abs() / bar);
            if !((v - p).abs() <= *bar) && bad.is_none() {
                bad = Some(format!("{}: {:e} against printed {:e}", name, v, p));
            }
        }
        rep.put("WA4rec", bad.is_none() && g35.len() == 6, format!("{} printed values reproduced in platform mode at the record's point (6 nodes at G = 3.5), worst at {:.3} of half a unit{}", checks.len(), worst, bad.map(|s| format!("; {}", s)).unwrap_or_default()));
    }

    let js: Vec<String> = rep.items.iter().map(|(k, v)| format!("\"{}\":{}", k, v)).collect();
    println!("{{{}}}", js.join(","));
    std::process::exit(if rep.items.values().all(|v| *v) { 0 } else { 1 });
}
