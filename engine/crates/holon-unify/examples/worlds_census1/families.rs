//! The families of the stake, read from the stage records. `families` prints the branch of each family and writes `census_families.txt`
//! (`FAM <id> <branch> <detail>`). A family whose records are missing reads `UNREAD`, never a branch.

use crate::faults::Faults;
use crate::gates;
use crate::stage0;
use crate::stage1::{self, load_bands, Band, TEST_CUTS};
use crate::util::*;
use holon_closure::held_reads as hr;
use holon_unify::lorentz3::*;
use std::collections::HashMap;

/// Fine window in `PV` (stake W6a) and the five-window bar of level 2.
pub const WIN_PV: f64 = 2.18e-2;
pub const FIVE_WIN_PV: f64 = 0.109;

/// The columns Family 9 scans (the stake's list); the excluded columns are inputs and derived identities.
pub const SCANNED: [&str; 11] = ["X", "PV", "PV_in", "PV_out", "spread_L1", "spread_L2", "chg_L2_L3", "w_o", "F_offword", "free_counts", "overlap_frac"];
pub const EXCLUDED: [&str; 18] = ["J", "N", "frames", "slots", "R_IN", "c0", "vol_F", "F0", "F3m", "F_word", "sum_w", "K1", "K2", "K3", "K4", "K5", "K6", "vmax"];

/// The column names the scans run on (plants 20 and 30 act here).
pub fn scan_column_names(f: &Faults) -> Vec<String> {
    let mut v: Vec<String> = SCANNED.iter().map(|s| s.to_string()).collect();
    if f.scan_inputs {
        v.extend(EXCLUDED.iter().map(|s| s.to_string()));
    }
    if f.column_plant {
        v.push("injected_const".to_string());
    }
    v
}

pub struct Data {
    pub w: HashMap<String, Rec>,
    pub k: HashMap<u8, Rec>,
    pub b1: HashMap<String, Band>,
    pub b2: HashMap<String, Band>,
    pub b3: HashMap<String, Band>,
}

impl Data {
    pub fn load() -> Data {
        let mut w = HashMap::new();
        let mut k = HashMap::new();
        for r in stage0::load_stage0() {
            if r.tag == "W" {
                w.insert(r.s("name").to_string(), r);
            } else if r.tag == "K" {
                k.insert(u8::from_str_radix(r.s("cut"), 16).unwrap_or(0), r);
            }
        }
        Data { w, k, b1: load_bands(1), b2: load_bands(2), b3: load_bands(3) }
    }
    /// The record key of a world: kind R at `o = 0` is the kind C world (the same list).
    pub fn key(kind: Kind, cut: Cut, o: usize) -> String {
        World { kind: if o == 0 { Kind::C } else { kind }, cut, o }.name()
    }
    pub fn band(&self, lev: usize, kind: Kind, cut: Cut, o: usize) -> Option<&Band> {
        let m = match lev {
            1 => &self.b1,
            2 => &self.b2,
            _ => &self.b3,
        };
        m.get(&Self::key(kind, cut, o))
    }
}

pub struct Fam {
    pub lines: Vec<String>,
}

impl Fam {
    fn put(&mut self, id: &str, branch: &str, detail: String) {
        let l = format!("FAM {id} {branch} {detail}");
        println!("{l}");
        self.lines.push(l);
    }
}

fn spread(v: &[f64]) -> f64 {
    v.iter().cloned().fold(f64::NEG_INFINITY, f64::max) - v.iter().cloned().fold(f64::INFINITY, f64::min)
}

/// Offset weights `omega_o` of the three candidates, in the stake's order.
const CANDS: [&str; 3] = ["T_w", "T_0", "T_S"];

fn omega(cand: usize, w: &[f64]) -> Vec<f64> {
    match cand {
        0 => w.to_vec(),
        1 => vec![1.0 / w.len() as f64; w.len()],
        _ => vec![1.0; w.len()],
    }
}

/// Per cut of the test set: `(m, weights, PV axis mean per offset)` at a level, or `None` when a reading is missing.
fn cut_table(d: &Data, kind: Kind, c: u8, lev: usize) -> Option<(usize, Vec<f64>, Vec<f64>, Vec<f64>)> {
    let cut = Cut(c);
    let m = cut.m();
    let mut w = Vec::new();
    let mut pv = Vec::new();
    let mut x = Vec::new();
    for o in 0..m {
        let b = d.band(lev, kind, cut, o)?;
        let rec = d.w.get(&World { kind: Kind::C, cut, o }.name())?;
        w.push(rec.f("wo"));
        pv.push(b.pvm());
        x.push(b.xm());
    }
    Some((m, w, pv, x))
}

/// Family 1 and 2 for one kind.
fn family_total(d: &Data, kind: Kind, fam: &mut Fam) {
    let id = if kind == Kind::C { "1C" } else { "1R" };
    let t3: Vec<_> = TEST_CUTS.iter().map(|&c| cut_table(d, kind, c, 3)).collect();
    let t2: Vec<_> = TEST_CUTS.iter().map(|&c| cut_table(d, kind, c, 2)).collect();
    if t3.iter().any(|t| t.is_none()) {
        fam.put(id, if kind == Kind::R { "R-PRICE-UNREAD" } else { "UNREAD" }, "level 3 readings of the test set are missing".into());
        fam.put(&id.replace('1', "2"), "UNREAD", "no total".into());
        return;
    }
    let t3: Vec<_> = t3.into_iter().map(|t| t.unwrap()).collect();
    let t2: Vec<Option<_>> = t2;
    let mut first: Option<usize> = None;
    let mut detail = String::new();
    for (ci, cn) in CANDS.iter().enumerate() {
        let tot = |t: &(usize, Vec<f64>, Vec<f64>, Vec<f64>)| -> f64 { omega(ci, &t.1).iter().zip(&t.2).map(|(a, b)| a * b).sum() };
        let v3: Vec<f64> = t3.iter().map(|t| tot(t)).collect();
        let ms: Vec<usize> = t3.iter().map(|t| t.0).collect();
        // spread, scaled for T_S by the larger m of the pair
        let worst = |v: &[f64]| -> f64 {
            let mut w = 0.0f64;
            for a in 0..v.len() {
                for b in a + 1..v.len() {
                    let s = if ci == 2 { ((v[a] - v[b]).abs()) / ms[a].max(ms[b]) as f64 } else { (v[a] - v[b]).abs() };
                    w = w.max(s);
                }
            }
            w
        };
        let s3 = worst(&v3);
        let s2 = if t2.iter().all(|t| t.is_some()) {
            let v2: Vec<f64> = t2.iter().map(|t| tot(t.as_ref().unwrap())).collect();
            Some(worst(&v2))
        } else {
            None
        };
        let chg: Vec<String> = t3.iter().zip(&t2).map(|(a, b)| match b {
            Some(b) => format!("{:.3e}", tot(a) - tot(b)),
            None => "n/a".into(),
        }).collect();
        let not_l2 = s2.map_or(false, |s| s > FIVE_WIN_PV);
        let conserved = !not_l2 && s3 <= WIN_PV;
        let big = chg.iter().filter_map(|c| c.parse::<f64>().ok()).fold(0.0f64, |a, x| a.max(x.abs()));
        let alt = if big > WIN_PV { format!("; with the window of twice the largest change ({:.3e}) it would read {}", 2.0 * big, if s3 <= 2.0 * big { "conserved" } else { "not conserved" }) } else { String::new() };
        detail += &format!("{cn}: spread L3 {s3:.4e} (bar {WIN_PV}), L2 {} (not conserved above {FIVE_WIN_PV}), per-cut L2->L3 change [{}] -> {}{alt}; ", s2.map_or("n/a".to_string(), |s| format!("{s:.4e}")), chg.join(" "), if conserved { "CONSERVED" } else { "not conserved" });
        if conserved && first.is_none() {
            first = Some(ci);
        }
    }
    let t_m: Vec<f64> = t3.iter().map(|t| t.2[0]).collect();
    detail += &format!("T_m (PV(c,0)) {:?} spread {:.4e}", t_m.iter().map(|x| format!("{x:.6}")).collect::<Vec<_>>(), spread(&t_m));
    match first {
        Some(ci) => {
            fam.put(id, &format!("CONSERVED({})", CANDS[ci]), detail);
            remainder(d, kind, ci, &t3, fam);
        }
        None => {
            fam.put(id, "INDEPENDENT", detail);
            fam.put(&id.replace('1', "2"), "NO-REMAINDER", "no price total is conserved".into());
        }
    }
}

fn remainder(d: &Data, kind: Kind, cand: usize, t3: &[(usize, Vec<f64>, Vec<f64>, Vec<f64>)], fam: &mut Fam) {
    let id = if kind == Kind::C { "2C" } else { "2R" };
    let tot: Vec<f64> = t3.iter().map(|t| omega(cand, &t.1).iter().zip(&t.2).map(|(a, b)| a * b).sum()).collect();
    let _ = d;
    let mut all = true;
    let mut ours = false;
    let mut detail = String::new();
    for (ci, t) in t3.iter().enumerate() {
        let ts = gates::tstar(&tot, ci, false);
        let om = omega(cand, &t.1);
        for o in 0..t.0 {
            let rest: f64 = (0..t.0).filter(|&q| q != o).map(|q| om[q] * t.2[q]).sum();
            let pv_rem = (ts - rest) / om[o];
            let x_rem = x_of_pv(pv_rem);
            let ok = (x_rem - t.3[o]).abs() <= WIN_X;
            all &= ok;
            if ci == 0 && o == 0 {
                ours = ok;
                detail += &format!("(P, 0): X_rem {x_rem:.7} vs X {:.7} (bar {WIN_X:e}); level 2 mean 0.0204696, level 3 0.0205132, closed form 0.0205144 and level 4 0.0205137979 beside; ", t.3[o]);
            }
            if !ok {
                detail += &format!("miss ({:02x},{o}): {:.3e}; ", TEST_CUTS[ci], (x_rem - t.3[o]).abs());
            }
        }
    }
    let br = if all { "REMAINDER-HOLDS-ALL" } else if ours { "REMAINDER-HOLDS-OURS" } else { "REMAINDER-MISSES-OURS" };
    fam.put(id, br, detail);
}

/// Family 3.
fn family_shared(d: &Data, fam: &mut Fam) {
    let recs = read_recs(&out_dir().join("overlap_sets.txt"));
    let Some(sh) = recs.iter().find(|r| r.tag == "SH") else {
        fam.put("3", "UNREAD", "overlap_sets.txt is missing (stage 0 on m <= 9)".into());
        return;
    };
    let (m90, e90, m368, e368) = (sh.u("a_all_missing_s90"), sh.u("a_all_extra_over_s90"), sh.u("a_p_missing_s368"), sh.u("a_p_extra_over_s368"));
    let pvin: Vec<f64> = TEST_CUTS.iter().flat_map(|&c| (0..Cut(c).m()).filter_map(move |o| Some((c, o)))).filter_map(|(c, o)| d.band(3, Kind::C, Cut(c), o).map(|b| b.pv_in.iter().sum::<f64>() / 3.0)).collect();
    let inner = if pvin.len() == 27 { Some(spread(&pvin)) } else { None };
    let detail = format!("A_all missing from S90 {m90}, beyond S90 {e90}; A_P missing from S368 {m368}, beyond S368 {e368}; inner-ball spread I = {}", inner.map_or("n/a (level 3 incomplete)".to_string(), |i| format!("{i:.4e} (bar {WIN_PV})")));
    if m90 > 0 || m368 > 0 {
        fam.put("3", "B0", format!("a derived containment fails: {detail}"));
        return;
    }
    let Some(i) = inner else {
        fam.put("3", "UNREAD", detail);
        return;
    };
    let exact = e90 == 0 && e368 == 0;
    let br = match (exact, i <= WIN_PV) {
        (true, false) => "SH-EXACT",
        (true, true) => "SH-EXACT-INNER",
        (false, false) => "SH-MORE",
        (false, true) => "SH-MORE-INNER",
    };
    fam.put("3", br, detail);
}

fn axis_x(d: &Data, lev: usize, kind: Kind, cut: Cut, o: usize) -> Option<f64> {
    d.band(lev, kind, cut, o).map(|b| b.xm())
}

/// Families 4a and 4b.
fn family_special(d: &Data, fam: &mut Fam) {
    let pals: Vec<Cut> = enumerate_cuts(9).into_iter().filter(|c| c.is_palindromic()).collect();
    // 4a
    let mut worst = 0.0f64;
    let mut missing = 0usize;
    for c in &pals {
        for o in 0..c.m() {
            let r = c.reflect_class(o).unwrap();
            match (axis_x(d, 2, Kind::C, *c, o), axis_x(d, 2, Kind::C, *c, r)) {
                (Some(a), Some(b)) => worst = worst.max((a - b).abs()),
                _ => missing += 1,
            }
        }
    }
    if missing > 0 {
        fam.put("4a", "UNREAD", format!("{missing} level-2 readings of palindromic cuts are missing"));
        fam.put("4b", "UNREAD", "level 2 incomplete".into());
        return;
    }
    fam.put("4a", if worst <= 1e-6 { "Rv-SYMMETRIC" } else { "Rv-BROKEN" }, format!("{} palindromic cuts (m <= 9): max |X(c,o) - X(c,Rv o)| {worst:.3e} (bar 1e-6) at level 2", pals.len()));
    // 4b
    #[derive(Clone)]
    struct Holder {
        prop: &'static str,
        cut: Cut,
        read: bool,
        holders: Vec<usize>,
    }
    let mut table: Vec<Holder> = Vec::new();
    let unique_margin = |score: &[f64], max: bool| -> Vec<usize> {
        // the class with the largest (or smallest) score by more than 1e-7 over the next
        let mut idx: Vec<usize> = (0..score.len()).collect();
        idx.sort_by(|&a, &b| if max { score[b].partial_cmp(&score[a]).unwrap() } else { score[a].partial_cmp(&score[b]).unwrap() });
        if idx.len() >= 2 && (score[idx[0]] - score[idx[1]]).abs() > 1e-7 { vec![idx[0]] } else { vec![] }
    };
    for c in &pals {
        let m = c.m();
        let x2: Vec<f64> = (0..m).map(|o| axis_x(d, 2, Kind::C, *c, o).unwrap()).collect();
        let is_test = TEST_CUTS.contains(&c.0);
        let x_p4: Vec<f64> = if is_test { (0..m).map(|o| axis_x(d, 3, Kind::C, *c, o).unwrap_or(x2[o])).collect() } else { x2.clone() };
        let p2: Vec<usize> = (0..m).filter(|&o| d.w.get(&World { kind: Kind::C, cut: *c, o }.name()).map_or(false, |r| r.b("w4b"))).collect();
        table.push(Holder { prop: "p2", cut: *c, read: true, holders: p2 });
        table.push(Holder { prop: "p4", cut: *c, read: true, holders: unique_margin(&x_p4, true) });
        let p6: Vec<usize> = (0..m).filter(|&o| (x2[(o + 1) % m] - x2[o]).abs() <= 1e-7).collect();
        table.push(Holder { prop: "p6", cut: *c, read: true, holders: p6 });
        if c.m() <= 8 {
            let pos = c.positions();
            let mut score = vec![0.0f64; m];
            let mut ok = true;
            for o in 0..m {
                for bit in 0..7 {
                    let Some(r) = c.refined(bit) else { continue };
                    let rp = r.positions();
                    let Some(ro) = rp.iter().position(|&y| pos_eq(y, pos[o])) else { ok = false; continue };
                    match axis_x(d, 2, Kind::C, r, ro) {
                        Some(xr) => score[o] = score[o].max((xr - x2[o]).abs()),
                        None => ok = false,
                    }
                }
            }
            table.push(Holder { prop: "p5", cut: *c, read: ok, holders: if ok { unique_margin(&score, false) } else { vec![] } });
        }
    }
    let mut n_u = 0usize;
    let mut pos_holders: Vec<Vec<f64>> = Vec::new();
    let mut fixed_everywhere = true;
    let mut detail = String::new();
    for prop in ["p2", "p4", "p5", "p6"] {
        let rows: Vec<&Holder> = table.iter().filter(|h| h.prop == prop && h.read).collect();
        let uniq = !rows.is_empty() && rows.iter().all(|h| h.holders.len() == 1);
        detail += &format!("{prop}: unique holder in {} of {} cuts read; ", rows.iter().filter(|h| h.holders.len() == 1).count(), rows.len());
        if uniq {
            n_u += 1;
            let ps: Vec<f64> = rows.iter().map(|h| h.cut.positions()[h.holders[0]]).collect();
            for h in &rows {
                if !h.cut.fixed_classes().contains(&h.holders[0]) {
                    fixed_everywhere = false;
                }
            }
            detail += &format!("holder positions {:?}; ", ps.iter().map(|x| format!("{x}")).collect::<Vec<_>>());
            pos_holders.push(ps);
        }
    }
    let coincide = pos_holders.len() >= 2 && pos_holders.iter().flatten().all(|&x| pos_eq(x, pos_holders[0][0]));
    let br = if n_u == 0 {
        "SPECIAL-NONE"
    } else if n_u == 1 {
        "SPECIAL-ONE"
    } else if !coincide {
        "SPECIAL-SEVERAL-SCATTERED"
    } else if fixed_everywhere {
        "SPECIAL-SEVERAL-COINCIDE-FIXED"
    } else {
        "SPECIAL-SEVERAL-COINCIDE-OTHER"
    };
    fam.put("4b", br, format!("n_u = {n_u}; {detail}"));
}

/// Family 5: the refinement flow.
fn family_refine(d: &Data, fam: &mut Fam) {
    let mut worst = f64::NEG_INFINITY;
    let mut exceptions = Vec::new();
    let mut n = 0usize;
    let mut miss = 0usize;
    for kind in [Kind::C, Kind::R] {
        let (mut w, mut cnt, mut ex) = (f64::NEG_INFINITY, 0usize, Vec::new());
        for (c, r, _) in refinement_edges(9) {
            let (cp, rp) = (c.positions(), r.positions());
            for (o, &x) in cp.iter().enumerate() {
                let Some(ro) = rp.iter().position(|&y| pos_eq(y, x)) else { continue };
                if kind == Kind::R && (o == 0 || ro == 0) {
                    if o != 0 || ro != 0 { continue; }
                }
                match (axis_x(d, 2, kind, r, ro), axis_x(d, 2, kind, c, o)) {
                    (Some(a), Some(b)) => {
                        cnt += 1;
                        let dx = a - b;
                        w = w.max(dx);
                        if dx >= -1e-7 {
                            ex.push(format!("{:02x}->{:02x} x={x}: {dx:.3e}", c.0, r.0));
                        }
                    }
                    _ => {
                        if kind == Kind::C {
                            miss += 1;
                        }
                    }
                }
            }
        }
        if kind == Kind::C {
            worst = w;
            exceptions = ex;
            n = cnt;
        } else {
            fam.put("5R", "REPORTED", format!("{cnt} pairs of kind R, largest change {w:.3e}, {} at or above -1e-7", ex.len()));
        }
    }
    if n == 0 || miss > 0 {
        fam.put("5", "UNREAD", format!("{n} of 2142 kind C pairs read at level 2 ({miss} missing)"));
        return;
    }
    // the full mask at level 1: lowest X at each of its positions among the cuts read
    let full = Cut(0x7f);
    let fp = full.positions();
    let mut lowest = true;
    let mut have = true;
    for (o, &x) in fp.iter().enumerate() {
        let Some(fx) = axis_x(d, 1, Kind::C, full, o) else { have = false; continue };
        for c in enumerate_cuts(9) {
            if let Some(i) = c.positions().iter().position(|&y| pos_eq(y, x)) {
                if let Some(cx) = axis_x(d, 1, Kind::C, c, i) {
                    if cx < fx - 1e-6 { lowest = false; }
                }
            }
        }
    }
    let detail = format!("{n} pairs (stake: 2,142), largest X(c+x) - X(c) {worst:.3e}; {} at or above -1e-7 {:?}; full mask lowest at level 1 (screen 1e-6): {}", exceptions.len(), &exceptions[..exceptions.len().min(8)], if have { lowest.to_string() } else { "n/a".into() });
    fam.put("5", if exceptions.is_empty() && lowest && have { "MONOTONE" } else if !have { "UNREAD" } else { "NOT-MONOTONE" }, detail);
}

/// Families 6 and 7 and the pass sets.
fn family_pass(d: &Data, fam: &mut Fam) {
    for kind in [Kind::C, Kind::R] {
        let (id6, id7) = if kind == Kind::C { ("6C", "7C") } else { ("6R", "7R") };
        let mut fails = Vec::new();
        let mut unread = 0usize;
        let mut n = 0usize;
        for w in enumerate_worlds(9, kind) {
            n += 1;
            let Some(rec) = d.w.get(&w.name()) else { unread += 1; continue };
            let (b1, b2) = (d.band(1, kind, w.cut, w.o), d.band(2, kind, w.cut, w.o));
            let w1b = match (b1, b2) {
                (Some(a), Some(b)) => Some(a.spread() <= 1e-6 && b.spread() <= 1e-7),
                _ => None,
            };
            let mut why = Vec::new();
            if !rec.b("w1a") { why.push("W1a"); }
            if !rec.b("w2") { why.push("W2"); }
            if !rec.b("w4a") { why.push("W4a"); }
            if w1b == Some(false) { why.push("W1b"); }
            if w1b.is_none() { unread += 1; }
            if !why.is_empty() {
                fails.push(format!("{}: {}", w.name(), why.join("+")));
            }
        }
        if unread > 0 && fails.is_empty() {
            fam.put(id6, "UNREAD", format!("{unread} of {n} worlds lack a stage record or a W1b reading"));
        } else {
            fam.put(id6, if fails.is_empty() { "ALL-PASS" } else { "SOME-FAIL" }, format!("{n} worlds with m <= 9; failing: {:?}; unread {unread}", &fails[..fails.len().min(20)]));
        }
        // 7: e(c)
        let mut dist: std::collections::BTreeMap<usize, usize> = std::collections::BTreeMap::new();
        let mut zero = Vec::new();
        let mut varies = false;
        let mut missing = false;
        for cut in enumerate_cuts(9) {
            let mut e = 0usize;
            for o in 0..cut.m() {
                match d.w.get(&Data::key(kind, cut, o)) {
                    Some(r) => e += r.b("w4b") as usize,
                    None => missing = true,
                }
            }
            *dist.entry(e).or_insert(0) += 1;
            if e == 0 { zero.push(cut.0); }
            if e >= 2 { varies = true; }
        }
        if missing {
            fam.put(id7, "UNREAD", "stage 0 records missing".into());
        } else if !zero.is_empty() {
            fam.put(id7, "B0", format!("e(c) = 0 for cuts {:?}: a derived fault (SH3)", zero));
        } else {
            fam.put(id7, if varies { "W4B-VARIES" } else { "W4B-ONE-PER-CUT" }, format!("distribution of e(c) over the cuts with m <= 9 {:?}", dist));
        }
    }
}

/// Family 8: the shift lemma.
fn family_nu(d: &Data, fam: &mut Fam) {
    let Some(p) = d.b1.get("Cc00o0") else {
        fam.put("8", "UNREAD", "P's level-1 reading is missing".into());
        return;
    };
    let ps = p.spread();
    let mut rows = Vec::new();
    let mut all = true;
    for n in stage1::nu_names() {
        match d.b1.get(&n) {
            Some(b) => {
                let s = b.spread();
                rows.push(format!("{n}: {s:.3e}"));
                all &= s > 1e-6 && s > 10.0 * ps;
            }
            None => {
                fam.put("8", "UNREAD", format!("{n} not run"));
                return;
            }
        }
    }
    fam.put("8", if all { "UNIFORM-FORCED" } else { "NU-OPEN" }, format!("P level-1 spread {ps:.3e}; different-per-frame lists {:?} (above 1e-6 and above ten times P's)", rows));
}

/// Family 9: the three scans on the record.
pub fn family_scan(d: &Data, f: &Faults, fam: &mut Fam) {
    let tests: Vec<World> = [Kind::C, Kind::R].iter().flat_map(|&k| stage1::test_worlds(k)).collect();
    let rows: Vec<&World> = tests.iter().filter(|w| d.band(3, w.kind, w.cut, w.o).is_some() && d.w.contains_key(&Data::key(w.kind, w.cut, w.o))).collect();
    if rows.len() < 5 {
        fam.put("9", "UNREAD", format!("{} test worlds with a level-3 reading", rows.len()));
        return;
    }
    let names: Vec<String> = rows.iter().map(|w| w.name()).collect();
    let g3 = |w: &World| d.band(3, w.kind, w.cut, w.o).unwrap();
    let wr = |w: &World| d.w.get(&Data::key(w.kind, w.cut, w.o)).unwrap();
    let mut cols: Vec<(String, Vec<f64>)> = Vec::new();
    cols.push(("X".into(), rows.iter().map(|w| g3(w).xm()).collect()));
    cols.push(("PV".into(), rows.iter().map(|w| g3(w).pvm()).collect()));
    cols.push(("PV_in".into(), rows.iter().map(|w| mean3(g3(w).pv_in)).collect()));
    cols.push(("PV_out".into(), rows.iter().map(|w| mean3(g3(w).pv_out)).collect()));
    cols.push(("spread_L1".into(), rows.iter().map(|w| d.band(1, w.kind, w.cut, w.o).map_or(f64::NAN, |b| b.spread())).collect()));
    cols.push(("spread_L2".into(), rows.iter().map(|w| d.band(2, w.kind, w.cut, w.o).map_or(f64::NAN, |b| b.spread())).collect()));
    cols.push(("chg_L2_L3".into(), rows.iter().map(|w| d.band(2, w.kind, w.cut, w.o).map_or(f64::NAN, |b| g3(w).pvm() - b.pvm())).collect()));
    cols.push(("w_o".into(), rows.iter().map(|w| wr(w).f("wo")).collect()));
    cols.push(("F_offword".into(), rows.iter().map(|w| {
        let r = wr(w);
        let fv_ = r.vf("f");
        let m = w.cut.m();
        let off: Vec<f64> = (0..fv_.len()).filter(|p| p % m != 0).map(|p| fv_[p]).collect();
        off.iter().sum::<f64>() / off.len().max(1) as f64
    }).collect()));
    // a column with a NaN (a missing level) is left out of the scan, named in the output
    let (ok_cols, bad_cols): (Vec<_>, Vec<_>) = cols.into_iter().partition(|(_, v)| v.iter().all(|x| x.is_finite()));
    let mut cols = ok_cols;
    // counts over all worlds with m <= 9 (stage 0)
    let all9: Vec<&Rec> = d.w.values().filter(|r| r.u("m") <= 9).collect();
    let mut cnt_cols: Vec<(String, Vec<f64>)> = Vec::new();
    let mut sets: Vec<(String, Vec<Vec<f64>>)> = Vec::new();
    for (rn, _) in hr::census_reads() {
        let mut per: Vec<Vec<f64>> = vec![Vec::new(); 3];
        for r in &all9 {
            let v = r.vu(&format!("fr_{rn}"));
            for j in 0..3 {
                per[j].push(*v.get(j).unwrap_or(&0) as f64);
            }
        }
        for j in 0..3 {
            cnt_cols.push((format!("free_counts:{rn}:{j}"), per[j].clone()));
        }
        sets.push((format!("free_counts:{rn}"), per));
    }
    let ov = read_recs(&out_dir().join("census_overlap.txt"));
    if !ov.is_empty() {
        let p = "Cc00o0";
        let mut frac: HashMap<String, f64> = HashMap::new();
        for r in &ov {
            if r.s("a") == p { frac.insert(r.s("b").to_string(), r.f("frac")); }
            if r.s("b") == p { frac.insert(r.s("a").to_string(), r.f("frac")); }
        }
        let mut v: Vec<f64> = frac.values().cloned().collect();
        v.sort_by(|a, b| a.partial_cmp(b).unwrap());
        cnt_cols.push(("overlap_frac".into(), v));
    }
    if f.column_plant {
        cols.push(("injected_const".into(), vec![1.0; rows.len()]));
    }
    let mut flags = Vec::new();
    flags.extend(hr::scan_a(&cols));
    flags.extend(hr::scan_a(&cnt_cols));
    let skip: Vec<&str> = vec!["X", "PV", "PV_in", "PV_out"];
    flags.extend(hr::scan_b(&cols, &names, &skip, f.scan_div0));
    flags.extend(hr::scan_c(&sets));
    let list: Vec<String> = flags.iter().map(|x| format!("{}:{}:{}", x.scan, x.column, x.detail)).collect();
    fam.put("9", if flags.is_empty() { "NONE-UNLISTED" } else { "UNLISTED" }, format!("{} test worlds, {} count columns over {} worlds; columns without a level-3 or level-2 reading left out: {:?}; flags (verbatim) {:?}", rows.len(), cnt_cols.len(), all9.len(), bad_cols.iter().map(|c| c.0.clone()).collect::<Vec<_>>(), list));
}

/// Summary lines for the predictions Q2, Q3, Q5, Q12 (the numbers; the verdicts are the stake's).
fn predictions(d: &Data, fam: &mut Fam) {
    let w: Vec<&Rec> = d.w.values().collect();
    if w.is_empty() {
        return;
    }
    let n = |k: &str| w.iter().filter(|r| r.b(k)).count();
    fam.put("Q2", "COUNTS", format!("{} worlds: W1a {}, W2 {} (m <= 9: {} of {}), W4a {} (m <= 9: {} of {}), W5 {}", w.len(), n("w1a"), n("w2"), w.iter().filter(|r| r.u("m") <= 9 && r.b("w2")).count(), w.iter().filter(|r| r.u("m") <= 9).count(), n("w4a"), w.iter().filter(|r| r.u("m") <= 9 && r.b("w4a")).count(), w.iter().filter(|r| r.u("m") <= 9).count(), n("w5")));
    let sp = |bm: &HashMap<String, Band>| bm.values().map(|b| b.spread()).fold(0.0, f64::max);
    fam.put("Q3", "SPREADS", format!("largest axis spread: level 1 {:.3e} (bar 1e-6), level 2 {:.3e} (bar 1e-7), level 3 {:.3e}", sp(&d.b1), sp(&d.b2), sp(&d.b3)));
    let mut least = f64::INFINITY;
    for kind in [Kind::C, Kind::R] {
        for c in enumerate_cuts(9) {
            let xs: Vec<f64> = (0..c.m()).filter_map(|o| axis_x(d, 2, kind, c, o)).collect();
            if xs.len() == c.m() { least = least.min(spread(&xs)); }
        }
    }
    fam.put("Q5", "OFFSET-SPREAD", format!("least spread of X over the offset classes of a cut with m <= 9 at level 2: {least:.3e} (Q5: above 1e-5)"));
}

pub fn run(_args: &[String]) {
    let d = Data::load();
    let f = Faults::default();
    let mut fam = Fam { lines: Vec::new() };
    if let Ok(t) = std::fs::read_to_string(out_dir().join("gates.txt")) {
        if t.lines().any(|l| l.contains(" FAIL ")) {
            fam.put("0", "B0", "a gate is red; nothing is read".into());
            std::fs::write(out_dir().join("census_families.txt"), fam.lines.join("\n") + "\n").unwrap();
            return;
        }
        fam.put("0", "GATES-GREEN", format!("{} gate lines, none red", t.lines().count()));
    } else {
        fam.put("0", "UNREAD", "gates.txt is missing".into());
    }
    family_total(&d, Kind::C, &mut fam);
    family_total(&d, Kind::R, &mut fam);
    family_shared(&d, &mut fam);
    family_special(&d, &mut fam);
    family_refine(&d, &mut fam);
    family_pass(&d, &mut fam);
    family_nu(&d, &mut fam);
    family_scan(&d, &f, &mut fam);
    predictions(&d, &mut fam);
    std::fs::write(out_dir().join("census_families.txt"), fam.lines.join("\n") + "\n").unwrap();
}
