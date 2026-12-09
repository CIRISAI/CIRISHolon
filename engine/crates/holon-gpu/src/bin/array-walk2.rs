//! ARRAY-DRIVE-1 amendments 7 and 8: medium W2 and modes SYNC, DIAL and SCRIPT, on the card and in its twin on the CPU.
//!   array-walk2 spec                                  G-D-SPEC (i), (ii) and plant P7, on the CPU
//!   array-walk2 d0 <arm> <a.evw> <b.evw> <c.evw> <out.med>   the medians and the settings from three SYNC captures
//!   array-walk2 overlap <a.evf> <b.evf> <c.evf>        how far three captures' fired sets repeat
//!   array-walk2 rotate <arm> <z|x> <a.evf>             twin only: a capture's events rotated in time
//!   array-walk2 run <arm> <z|x> <sync|dial|script> <theta_deg> <plant> <out_stem> [med_file excess | list seed]
//! Arms: c0 s n w f b (amendment 7); kNmM, the last N positions at M steps a tick; eN, N steps forward then N backward.
//! Built once per size: AW2_C (cells a position, default 16) and AW2_SRC (the source's cell, default 2 C) at compile time.
//! The exchange is always the exact publication. The card records each exchange's wait in cycles and its fired bit; the
//! twin replays the walk from the fired bits. Writes <out_stem>.evw (u32), .evf (u8), .clk (u64).
use cudarc::driver::{CudaContext, LaunchConfig, PushKernelArg};
use cudarc::nvrtc::Ptx;
use std::io::Write;
const PTX: &str = include_str!("../../kernels/array_walk2.ptx");
const fn num(s: &str) -> usize { let b = s.as_bytes(); let mut i = 0; let mut v = 0; while i < b.len() { v = v * 10 + (b[i] - b'0') as usize; i += 1; } v }
const NPOS: usize = 38;
const C: usize = match option_env!("AW2_C") { Some(s) => num(s), None => 16 };
const SRC_CELL: usize = match option_env!("AW2_SRC") { Some(s) => num(s), None => 2 * C };
const T: usize = 800;
const MS: usize = 4;
const NCELL: usize = NPOS * C;
const NEV: usize = T * MS * NPOS * 2;

/// An arm: the steps a tick of each position, and for an echo arm the number of forward ticks.
struct Arm { ticks: Vec<i32>, echo: usize }
fn arm_of(arm: &str) -> Arm {
    if let Some(n) = arm.strip_prefix('e') { return Arm { ticks: vec![1; NPOS], echo: n.parse().unwrap() }; }
    if let Some(r) = arm.strip_prefix('k') { let (n, m) = r.split_once('m').unwrap(); let (n, m): (usize, i32) = (n.parse().unwrap(), m.parse().unwrap());
        return Arm { ticks: (0..NPOS).map(|p| if p + n >= NPOS { m } else { 1 }).collect(), echo: 0 }; }
    let ticks = (0..NPOS).map(|p| {
        let slab = (14..=21).contains(&p);
        let far = (30..=37).contains(&p);
        let inn = match arm { "s" => slab, "n" => (16..=19).contains(&p), "w" => [14, 15, 20, 21].contains(&p), "f" => far, "b" => slab || far, _ => false };
        if inn { 2 } else { 1 }
    }).collect();
    Arm { ticks, echo: 0 }
}
fn idx(t: usize, k: usize, p: usize, side: usize) -> usize { ((MS * t + k) * NPOS + p) * 2 + side }
impl Arm {
    /// The steps position `p` takes in outer tick `t`: (step index, backward).
    fn steps(&self, t: usize, p: usize) -> Vec<(usize, bool)> {
        if self.echo > 0 { if t >= 2 * self.echo { vec![] } else if t >= self.echo { vec![(1, true)] } else { vec![(0, false)] } }
        else { (0..self.ticks[p] as usize).map(|k| (k, false)).collect() }
    }
    fn back(&self, t: usize) -> bool { self.echo > 0 && t >= self.echo }
    /// Whether (position, side) exchanges in step k: every neighbour in step 0 and in a backward step; in a later
    /// forward step, a neighbour that also takes that step.
    fn exchanges(&self, k: usize, p: usize, side: usize) -> bool {
        let q = if side == 0 { if p == 0 { return false; } p - 1 } else { if p + 1 == NPOS { return false; } p + 1 };
        if self.echo > 0 { return k <= 1; }
        k == 0 || (self.ticks[p] as usize > k && self.ticks[q] as usize > k)
    }
    /// Whether the exchange (t, k, p, side) happens at all.
    fn live(&self, t: usize, k: usize, p: usize, side: usize) -> bool {
        self.steps(t, p).iter().any(|&(kk, _)| kk == k) && self.exchanges(k, p, side)
    }
}

struct Run { rec: Vec<f64>, left: Vec<f64>, right: Vec<f64>, psi: Vec<f64> }

/// The twin: the kernel's operations in the kernel's order, position by position, with the half-turn after each step's
/// hop wherever `fire` says (`before` = true is plant P7: the half-turn before the hop). Never planted otherwise.
fn twin(arm: &Arm, c: f64, s: f64, axis: i32, fire: &dyn Fn(usize, usize, usize, usize) -> bool, before: bool) -> Run {
    let mut psi = vec![0f64; NCELL * 2];
    psi[SRC_CELL * 2] = 1.0;
    let mut rec = vec![0f64; T * NCELL];
    let (mut left, mut right) = (vec![0f64; T], vec![0f64; T]);
    let (mut out_l, mut out_r) = (0f64, 0f64);
    let mut pubs = vec![(0f64, 0f64); NPOS];
    let turn = |my: &mut [f64], t: usize, k: usize, p: usize| {
        for side in 0..2 {
            if !arm.exchanges(k, p, side) || !fire(t, k, p, side) { continue; }
            let i = if side == 0 { 0 } else { C - 1 };
            if axis == 0 { my[2 * i + 1] = -my[2 * i + 1]; } else { my.swap(2 * i, 2 * i + 1); }
        }
    };
    for t in 0..T {
        let back = arm.back(t);
        for k in 0..MS {
            let on: Vec<bool> = (0..NPOS).map(|p| arm.steps(t, p).iter().any(|&(kk, _)| kk == k)).collect();
            if !on.iter().any(|&x| x) { continue; }
            // (the coin, forward) and what leaves
            for p in 0..NPOS { if !on[p] { continue; }
                let my = &mut psi[p * C * 2..(p + 1) * C * 2];
                if !back { for i in 0..C { let (r, l) = (my[2 * i], my[2 * i + 1]); my[2 * i] = c * r - s * l; my[2 * i + 1] = s * r + c * l; } }
                pubs[p] = if back { (my[2 * (C - 1) + 1], my[0]) } else { (my[2 * (C - 1)], my[1]) };
                if k == 0 || back { if p == 0 { out_l += pubs[p].1 * pubs[p].1; } if p + 1 == NPOS { out_r += pubs[p].0 * pubs[p].0; } }
            }
            let mut ins = vec![(0f64, 0f64); NPOS];
            for p in 0..NPOS { if !on[p] { continue; }
                let in0 = if arm.exchanges(k, p, 0) { pubs[p - 1].0 } else if k > 0 && !back { pubs[p].1 } else { 0.0 };
                let in1 = if arm.exchanges(k, p, 1) { pubs[p + 1].1 } else if k > 0 && !back { pubs[p].0 } else { 0.0 };
                ins[p] = (in0, in1);
            }
            for p in 0..NPOS { if !on[p] { continue; }
                let my = &mut psi[p * C * 2..(p + 1) * C * 2];
                if before { turn(my, t, k, p); }
                if !back {
                    for i in (1..C).rev() { my[2 * i] = my[2 * (i - 1)]; }
                    my[0] = ins[p].0;
                    for i in 0..C - 1 { my[2 * i + 1] = my[2 * (i + 1) + 1]; }
                    my[2 * (C - 1) + 1] = ins[p].1;
                } else {
                    for i in 0..C - 1 { my[2 * i] = my[2 * (i + 1)]; }
                    my[2 * (C - 1)] = ins[p].1;
                    for i in (1..C).rev() { my[2 * i + 1] = my[2 * (i - 1) + 1]; }
                    my[1] = ins[p].0;
                }
                if !before { turn(my, t, k, p); }
                if back { for i in 0..C { let (r, l) = (my[2 * i], my[2 * i + 1]); my[2 * i] = c * r + s * l; my[2 * i + 1] = c * l - s * r; } }
            }
        }
        for i in 0..NCELL { let (r, l) = (psi[2 * i], psi[2 * i + 1]); rec[t * NCELL + i] = r * r + l * l; }
        left[t] = out_l; right[t] = out_r;
    }
    Run { rec, left, right, psi }
}

/// The referee: the amendments' text on one array of cells, with no positions and no publications.
fn referee(arm: &Arm, c: f64, s: f64, axis: i32, fire: &dyn Fn(usize, usize, usize, usize) -> bool) -> Run {
    let m_of: Vec<usize> = (0..NCELL).map(|i| arm.ticks[i / C] as usize).collect();
    let (mut r, mut l) = (vec![0f64; NCELL], vec![0f64; NCELL]);
    r[SRC_CELL] = 1.0;
    let mut rec = vec![0f64; T * NCELL];
    let (mut left, mut right) = (vec![0f64; T], vec![0f64; T]);
    let (mut gone_l, mut gone_r) = (0f64, 0f64);
    let half = |r: &mut Vec<f64>, l: &mut Vec<f64>, i: usize| { if axis == 0 { l[i] = -l[i]; } else { std::mem::swap(&mut r[i], &mut l[i]); } };
    for t in 0..T {
        if arm.echo > 0 && t >= 2 * arm.echo {
            // nothing
        } else if arm.echo > 0 && t >= arm.echo {
            // the backward step: the inverse hop, the half-turns, the inverse coin
            gone_l += r[0] * r[0]; gone_r += l[NCELL - 1] * l[NCELL - 1];
            let (mut nr, mut nl) = (vec![0f64; NCELL], vec![0f64; NCELL]);
            for i in 0..NCELL { if i + 1 < NCELL { nr[i] = r[i + 1]; } if i > 0 { nl[i] = l[i - 1]; } }
            r = nr; l = nl;
            for p in 0..NPOS { if p > 0 && fire(t, 1, p, 0) { half(&mut r, &mut l, p * C); } if p + 1 < NPOS && fire(t, 1, p, 1) { half(&mut r, &mut l, p * C + C - 1); } }
            for i in 0..NCELL { let (a, b) = (r[i], l[i]); r[i] = c * a + s * b; l[i] = c * b - s * a; }
        } else {
            // step 0: the plain step everywhere
            for i in 0..NCELL { let (a, b) = (r[i], l[i]); r[i] = c * a - s * b; l[i] = s * a + c * b; }
            gone_l += l[0] * l[0]; gone_r += r[NCELL - 1] * r[NCELL - 1];
            let (mut nr, mut nl) = (vec![0f64; NCELL], vec![0f64; NCELL]);
            for i in 0..NCELL { if i > 0 { nr[i] = r[i - 1]; } if i + 1 < NCELL { nl[i] = l[i + 1]; } }
            r = nr; l = nl;
            for p in 0..NPOS { if p > 0 && fire(t, 0, p, 0) { half(&mut r, &mut l, p * C); } if p + 1 < NPOS && fire(t, 0, p, 1) { half(&mut r, &mut l, p * C + C - 1); } }
            // steps 1 .. m - 1: inside each block of cells that take the step, a coin and the hop with reflecting walls
            for k in 1..MS {
                let inb = |i: usize| m_of[i] > k;
                if !(0..NCELL).any(|i| inb(i)) { continue; }
                for i in 0..NCELL { if inb(i) { let (a, b) = (r[i], l[i]); r[i] = c * a - s * b; l[i] = s * a + c * b; } }
                let (mut nr, mut nl) = (r.clone(), l.clone());
                for i in 0..NCELL { if !inb(i) { continue; }
                    let first = i == 0 || !inb(i - 1);
                    let last = i + 1 == NCELL || !inb(i + 1);
                    nr[i] = if first { l[i] } else { r[i - 1] };
                    nl[i] = if last { r[i] } else { l[i + 1] };
                }
                r = nr; l = nl;
                for p in 0..NPOS { if arm.ticks[p] as usize <= k { continue; }
                    if p > 0 && arm.ticks[p - 1] as usize > k && fire(t, k, p, 0) { half(&mut r, &mut l, p * C); }
                    if p + 1 < NPOS && arm.ticks[p + 1] as usize > k && fire(t, k, p, 1) { half(&mut r, &mut l, p * C + C - 1); }
                }
            }
        }
        for i in 0..NCELL { rec[t * NCELL + i] = r[i] * r[i] + l[i] * l[i]; }
        left[t] = gone_l; right[t] = gone_r;
    }
    let mut psi = vec![0f64; NCELL * 2];
    for i in 0..NCELL { psi[2 * i] = r[i]; psi[2 * i + 1] = l[i]; }
    Run { rec, left, right, psi }
}

fn sm64(x: &mut u64) -> u64 { *x = x.wrapping_add(0x9E3779B97F4A7C15); let mut z = *x; z = (z ^ (z >> 30)).wrapping_mul(0xBF58476D1CE4E5B9); z = (z ^ (z >> 27)).wrapping_mul(0x94D049BB133111EB); z ^ (z >> 31) }
/// A synthetic event list: every exchange ("every"), a seeded share of them ("half", "tenth"), none, or the hand case.
fn list(arm: &Arm, name: &str, seed: u64) -> Vec<u8> {
    let mut v = vec![0u8; NEV]; let mut st = seed;
    for t in 0..T { for k in 0..MS { for p in 0..NPOS { for side in 0..2 {
        if !arm.live(t, k, p, side) { continue; }
        let u = (sm64(&mut st) >> 11) as f64 / (1u64 << 53) as f64;
        v[idx(t, k, p, side)] = match name { "every" => 1, "half" => (u < 0.5) as u8, "tenth" => (u < 0.1) as u8, "hand" => (t == 47 && k == 0 && p == 5 && side == 0) as u8, _ => 0 };
    } } } }
    v
}
fn bits_differ(a: &[f64], b: &[f64]) -> usize { a.iter().zip(b).filter(|(x, y)| x.to_bits() != y.to_bits()).count() }
fn hard(r: &[f64]) -> Vec<usize> { (0..T).map(|t| (0..NCELL).rev().find(|&i| r[t * NCELL + i] != 0.0).unwrap_or(0)).collect() }
fn soft(r: &[f64], th: f64) -> Vec<usize> { (0..T).map(|t| (0..NCELL).rev().find(|&i| r[t * NCELL + i] > th).unwrap_or(0)).collect() }
fn cross(fr: &[usize], cell: usize) -> Option<usize> { fr.iter().position(|&x| x >= cell) }
fn o(x: Option<usize>) -> i64 { x.map(|v| v as i64).unwrap_or(-1) }
/// The reads of "the walk under it": [f12 block, f12 far, f6 block, f6 far, left, inside, beyond, half, back].
/// `back` is the weight at the source's cell after the last tick (line D's W).
fn reads(rec: &[f64], right: &[f64]) -> [f64; 9] {
    let (b0, b1) = (14 * C, 22 * C);
    let (f12, f6, hf) = (soft(rec, 1e-12), soft(rec, 1e-6), hard(rec));
    let (wl, wi) = match cross(&hf, b1) { Some(tx) => ((SRC_CELL..b0).map(|i| rec[tx * NCELL + i]).sum::<f64>(), (b0..b1).map(|i| rec[tx * NCELL + i]).sum::<f64>()), None => (f64::NAN, f64::NAN) };
    let beyond = |t: usize| (b1..NCELL).map(|i| rec[t * NCELL + i]).sum::<f64>() + right[t];
    let be = beyond(T - 1);
    let half = (0..T).find(|&t| beyond(t) >= 0.5 * be);
    [o(cross(&f12, b0)) as f64, o(cross(&f12, b1)) as f64, o(cross(&f6, b0)) as f64, o(cross(&f6, b1)) as f64, wl, wi, be, o(half) as f64, rec[(T - 1) * NCELL + SRC_CELL]]
}
const READ_NAMES: [&str; 9] = ["f12_block", "f12_far", "f6_block", "f6_far", "left", "inside", "beyond", "half", "back"];

fn spec() -> i32 {
    let th = 45f64.to_radians(); let (c, s) = (th.cos(), th.sin());
    let mut bad = 0usize;
    let arms: Vec<&str> = if SRC_CELL == 2 * C { vec!["c0", "s", "n", "w", "f", "b", "k8m3", "k8m4", "k36m2", "k36m4"] } else { vec!["e200", "e100"] };
    // (i) the referee against the twin, and the twin's hard front against its SYNC run
    for name_a in arms { let arm = arm_of(name_a);
        let never = |_: usize, _: usize, _: usize, _: usize| false;
        let sy = twin(&arm, c, s, 0, &never, false);
        let hs = hard(&sy.rec); let arrive = cross(&hs, NCELL - 1).unwrap_or(T - 1);
        if arm.echo > 0 { let w = sy.rec[(T - 1) * NCELL + SRC_CELL]; let okr = (w - 1.0).abs() <= 1e-12; if !okr { bad += 1; }
            println!("G-D-SPEC arm {name_a}: with no event the twin's weight at cell {SRC_CELL} after the last tick is within {:.3e} of 1{}", (w - 1.0).abs(), if okr { "" } else { "  RED" }); }
        for axis in 0..2 { for (li, name) in ["every", "half", "tenth", "none"].iter().enumerate() {
            let ev = list(&arm, name, 0x5EED_0000 + li as u64 * 97 + axis as u64);
            let fire = |t: usize, k: usize, p: usize, side: usize| ev[idx(t, k, p, side)] != 0;
            let (tw, rf) = (twin(&arm, c, s, axis, &fire, false), referee(&arm, c, s, axis, &fire));
            let (dw, da) = (bits_differ(&tw.rec, &rf.rec), bits_differ(&tw.psi, &rf.psi));
            let ht = hard(&tw.rec); let df = if arm.echo > 0 { 0 } else { (0..=arrive).filter(|&t| ht[t] != hs[t]).count() };
            let nd = (0..T).map(|t| (tw.rec[t * NCELL..(t + 1) * NCELL].iter().sum::<f64>() + tw.left[t] + tw.right[t] - 1.0).abs()).fold(0f64, f64::max);
            let p7 = twin(&arm, c, s, axis, &fire, true);
            let dp = bits_differ(&p7.rec, &rf.rec) + bits_differ(&p7.psi, &rf.psi);
            let nev = ev.iter().filter(|&&x| x != 0).count();
            let ok = dw == 0 && da == 0 && df == 0 && nd <= 1e-12 && (nev == 0 || dp > 0);
            if !ok { bad += 1; }
            println!("G-D-SPEC (i) arm {name_a} axis {} list {name}: {nev} events; referee against twin {dw} weights and {da} final amplitudes differ; hard front off SYNC's at {df} of {} ticks; total weight within {nd:.2e} of 1; back {:.6e}; P7 (half-turn before the hop) differs in {dp} values{}",
                if axis == 0 { "Z" } else { "X" }, arrive + 1, tw.rec[(T - 1) * NCELL + SRC_CELL], if ok { "" } else { "  RED" });
        } }
        if arm.echo == 0 { println!("arm {name_a}: SYNC hard front arrives at the last cell at tick {arrive}"); }
    }
    // (ii) the hand case (the 16-cell line with its source at cell 32)
    if C == 16 && SRC_CELL == 32 {
        let arm = arm_of("c0");
        let ev = list(&arm, "hand", 0);
        let fire = |t: usize, k: usize, p: usize, side: usize| ev[idx(t, k, p, side)] != 0;
        let want = |t: usize, i: usize| -> f64 { let cell: Option<usize> = if t <= 46 { Some(33 + t) } else if t <= 127 { Some(127 - t) } else { None }; if cell == Some(i) { 1.0 } else { 0.0 } };
        for (name, run) in [("twin", twin(&arm, 1.0, 0.0, 1, &fire, false)), ("referee", referee(&arm, 1.0, 0.0, 1, &fire)), ("P7 twin", twin(&arm, 1.0, 0.0, 1, &fire, true))] {
            let d = (0..T).map(|t| (0..NCELL).filter(|&i| run.rec[t * NCELL + i] != want(t, i)).count()).sum::<usize>();
            let planted = name == "P7 twin";
            if (d != 0) != planted { bad += 1; }
            println!("G-D-SPEC (ii) the hand case, {name}: {d} cells differ from the stated cells{}", if planted { if d > 0 { " (plant CAUGHT)" } else { " (plant MISSED)" } } else if d == 0 { "" } else { "  RED" });
        }
    }
    println!("G-D-SPEC on the CPU (C = {C}, source at cell {SRC_CELL}): {}", if bad == 0 { "GREEN" } else { "RED" });
    (bad != 0) as i32
}

fn read_u32(path: &str) -> Vec<u32> { std::fs::read(path).unwrap().chunks_exact(4).map(|b| u32::from_le_bytes([b[0], b[1], b[2], b[3]])).collect() }

fn d0(a: &[String]) -> i32 {
    let arm = arm_of(&a[2]);
    let caps: Vec<Vec<u32>> = a[3..6].iter().map(|p| read_u32(p)).collect();
    let mut med = vec![u32::MAX; NPOS * 2 * MS];
    let mut excess: Vec<u32> = Vec::new();
    for p in 0..NPOS { for side in 0..2 { for k in 0..MS {
        let mut ws: Vec<u32> = Vec::new();
        for cap in &caps { for t in 0..T { if arm.live(t, k, p, side) { ws.push(cap[idx(t, k, p, side)]); } } }
        if ws.is_empty() { continue; }
        ws.sort_unstable(); let m = ws[ws.len() / 2]; med[(p * 2 + side) * MS + k] = m;
        for &w in &ws { if w > m { excess.push(w - m); } }
    } } }
    excess.sort_unstable();
    let q = |x: f64| -> u32 { if excess.is_empty() { 0 } else { excess[(((excess.len() as f64) * x).ceil() as usize).clamp(1, excess.len()) - 1] } };
    println!("D0 arm {}: {} positive excesses; Q50 {} Q90 {} Q99 {} max {} cycles", a[2], excess.len(), q(0.5), q(0.9), q(0.99), excess.last().copied().unwrap_or(0));
    let row = |f: &dyn Fn(usize) -> String| (0..NPOS).map(|p| f(p)).collect::<Vec<_>>().join(" ");
    let m = |p: usize, side: usize, k: usize| { let v = med[(p * 2 + side) * MS + k]; if v == u32::MAX { "-".to_string() } else { v.to_string() } };
    println!("steps a tick  : {}", row(&|p| arm.ticks[p].to_string()));
    for k in 0..MS { if (0..NPOS).all(|p| med[(p * 2) * MS + k] == u32::MAX && med[(p * 2 + 1) * MS + k] == u32::MAX) { continue; }
        println!("median L step {k}: {}", row(&|p| m(p, 0, k)));
        println!("median R step {k}: {}", row(&|p| m(p, 1, k))); }
    let mut w = std::io::BufWriter::new(std::fs::File::create(&a[6]).unwrap());
    for v in &med { w.write_all(&v.to_le_bytes()).unwrap(); }
    0
}

fn overlap(a: &[String]) -> i32 {
    let f: Vec<Vec<u8>> = a[2..5].iter().map(|p| std::fs::read(p).unwrap()).collect();
    let (mut all, mut any) = (0usize, 0usize);
    for i in 0..NEV { let n = f.iter().filter(|v| v[i] != 0).count(); if n == 3 { all += 1; } if n > 0 { any += 1; } }
    println!("OVERLAP fired in all three {all}, in any {any}, overlap {:.4}; per capture {} {} {}", if any > 0 { all as f64 / any as f64 } else { f64::NAN },
        f[0].iter().filter(|&&x| x != 0).count(), f[1].iter().filter(|&&x| x != 0).count(), f[2].iter().filter(|&&x| x != 0).count());
    0
}

/// Twin only, outside the amendments' reads: a capture's own fired events with each (position, side, step)'s sequence
/// rotated in time by a seeded offset. The runs of consecutive events are kept; their alignment with the walk is not.
fn rotate(a: &[String]) -> i32 {
    let arm = arm_of(&a[2]); let axis: i32 = if a[3] == "x" { 1 } else { 0 };
    let fv = std::fs::read(&a[4]).unwrap();
    let th = 45f64.to_radians(); let (c, s) = (th.cos(), th.sin());
    let fire0 = |t: usize, k: usize, p: usize, side: usize| fv[idx(t, k, p, side)] != 0;
    let own = twin(&arm, c, s, axis, &fire0, false); let ro = reads(&own.rec, &own.right);
    let mut out: Vec<[f64; 9]> = Vec::new();
    for seed in 0..8u64 { let mut st = 0xB0A7_0000u64 + seed * 6151; let mut ev = vec![0u8; NEV];
        for p in 0..NPOS { for side in 0..2 { for k in 0..MS { if !arm.exchanges(k, p, side) { continue; }
            let off = (sm64(&mut st) % T as u64) as usize;
            for t in 0..T { ev[idx((t + off) % T, k, p, side)] = fv[idx(t, k, p, side)]; }
        } } }
        let fr = |t: usize, k: usize, p: usize, side: usize| arm.live(t, k, p, side) && ev[idx(t, k, p, side)] != 0;
        let r = twin(&arm, c, s, axis, &fr, false); out.push(reads(&r.rec, &r.right));
    }
    for (i, n) in READ_NAMES.iter().enumerate() { let (lo, hi) = out.iter().fold((f64::INFINITY, f64::NEG_INFINITY), |(lo, hi), r| (lo.min(r[i]), hi.max(r[i])));
        println!("ROTATE {n}: the capture {:.6e}; rotated {lo:.6e} to {hi:.6e}{}", ro[i], if ro[i] < lo || ro[i] > hi { " OUTSIDE" } else { "" }); }
    0
}

fn main() {
    let a: Vec<String> = std::env::args().collect();
    if a.len() >= 2 && a[1] == "spec" { std::process::exit(spec()); }
    if a.len() >= 7 && a[1] == "d0" { std::process::exit(d0(&a)); }
    if a.len() >= 5 && a[1] == "overlap" { std::process::exit(overlap(&a)); }
    if a.len() >= 5 && a[1] == "rotate" { std::process::exit(rotate(&a)); }
    if a.len() < 8 || a[1] != "run" { eprintln!("usage: array-walk2 spec | d0 <arm> <3 evw> <out.med> | overlap <3 evf> | rotate <arm> <z|x> <evf> | run <arm> <z|x> <sync|dial|script> <theta_deg> <plant> <out_stem> [med_file excess | list seed]"); std::process::exit(2); }
    let name_a = a[2].as_str();
    let arm = arm_of(name_a);
    let axis: i32 = if a[3] == "x" { 1 } else { 0 };
    let mode: i32 = if a[4] == "script" { 1 } else { 0 };
    let th: f64 = a[5].parse::<f64>().unwrap().to_radians();
    let plant: i32 = a[6].parse().unwrap();
    let stem = &a[7];
    let (c, s) = if a[5] == "0" { (1.0, 0.0) } else { (th.cos(), th.sin()) };
    let ticks = arm.ticks.clone();
    // thresholds (DIAL) or the list (SCRIPT)
    let mut thr = vec![u32::MAX; NPOS * 2 * MS];
    let mut label = "SYNC".to_string();
    if a[4] == "dial" { let med = read_u32(&a[8]); let x: u32 = a[9].parse().unwrap(); for i in 0..thr.len() { thr[i] = if med[i] == u32::MAX { u32::MAX } else { med[i].saturating_add(x) }; } label = format!("DIAL excess > {x}"); }
    let script: Vec<u8> = if mode == 1 { label = format!("SCRIPT {}", a[8]); list(&arm, &a[8], a[9].parse().unwrap()) } else { vec![0u8; NEV] };
    let e = |x: cudarc::driver::DriverError| format!("{x:?}");
    let ctx = CudaContext::new(0).expect("context");
    let st = ctx.default_stream();
    let m = ctx.load_module(Ptx::from_src(PTX)).expect("module");
    let f = m.load_function("walk2_run").expect("walk2_run");
    let n_sm = 76usize;
    let pos_of_sm: Vec<i32> = (0..n_sm).map(|sm| if sm % 2 == 0 && sm / 2 < NPOS { (sm / 2) as i32 } else { -1 }).collect();
    let mut psi0 = vec![0f64; NCELL * 2];
    psi0[SRC_CELL * 2] = 1.0;
    let d = 16usize;
    let pos_d = st.memcpy_stod(&pos_of_sm).map_err(e).unwrap();
    let ticks_d = st.memcpy_stod(&ticks).map_err(e).unwrap();
    let mut claim = st.alloc_zeros::<i32>(n_sm).map_err(e).unwrap();
    let mut psi = st.memcpy_stod(&psi0).map_err(e).unwrap();
    let mut pubb = st.alloc_zeros::<f64>(NPOS * d * 2).map_err(e).unwrap();
    let mut key = st.alloc_zeros::<u32>(NPOS * d).map_err(e).unwrap();
    let mut rec = st.alloc_zeros::<f64>(T * NCELL).map_err(e).unwrap();
    let mut evw = st.alloc_zeros::<u32>(NEV).map_err(e).unwrap();
    let mut evf = st.alloc_zeros::<u8>(NEV).map_err(e).unwrap();
    let mut clk = st.alloc_zeros::<u64>(T * NPOS).map_err(e).unwrap();
    let thr_d = st.memcpy_stod(&thr).map_err(e).unwrap();
    let script_d = st.memcpy_stod(&script).map_err(e).unwrap();
    let mut abortf = st.alloc_zeros::<i32>(1).map_err(e).unwrap();
    let mut placed = st.alloc_zeros::<u32>(n_sm).map_err(e).unwrap();
    let (np, cc, tt, en) = (NPOS as u32, C as u32, T as u32, arm.echo as u32);
    let t0 = std::time::Instant::now();
    {
        let mut b = st.launch_builder(&f);
        b.arg(&pos_d).arg(&ticks_d).arg(&mut claim).arg(&mut psi).arg(&mut pubb).arg(&mut key).arg(&mut rec).arg(&mut evw).arg(&mut evf).arg(&mut clk)
            .arg(&thr_d).arg(&script_d).arg(&mut abortf).arg(&np).arg(&cc).arg(&tt).arg(&c).arg(&s).arg(&mode).arg(&axis).arg(&plant).arg(&en).arg(&mut placed);
        unsafe { b.launch(LaunchConfig { grid_dim: (n_sm as u32, 1, 1), block_dim: (1024, 1, 1), shared_mem_bytes: 0 }) }.map_err(e).unwrap();
    }
    let g = st.memcpy_dtov(&rec).map_err(e).unwrap();
    let secs = t0.elapsed().as_secs_f64();
    let gpsi = st.memcpy_dtov(&psi).map_err(e).unwrap();
    let wv = st.memcpy_dtov(&evw).map_err(e).unwrap();
    let fv = st.memcpy_dtov(&evf).map_err(e).unwrap();
    let clkv = st.memcpy_dtov(&clk).map_err(e).unwrap();
    let ab = st.memcpy_dtov(&abortf).map_err(e).unwrap()[0];
    let plc = st.memcpy_dtov(&placed).map_err(e).unwrap();
    let placed_of = |plc: &[u32]| (0..n_sm).filter(|&sm| pos_of_sm[sm] >= 0 && plc[sm] > 0).count();
    let placed_n = placed_of(&plc);
    let mut plc9 = plc.clone(); plc9[18] = 0;  // plant P9: one position's entry cleared
    println!("arm {name_a} axis {} {label} theta {} plant {plant} C {C} source {SRC_CELL}: placed {placed_n} of {NPOS}; card {secs:.3} s{}", a[3], a[5], if ab != 0 { format!("; ABORTED by position {} (a wait passed the cap): the capture is void", ab - 1) } else { String::new() });
    if ab != 0 { std::process::exit(3); }
    let fire = |t: usize, k: usize, p: usize, side: usize| fv[idx(t, k, p, side)] != 0;
    let never = |_: usize, _: usize, _: usize, _: usize| false;
    let tw = twin(&arm, c, s, axis, &fire, false);
    let sy = twin(&arm, c, s, axis, &never, false);
    // G-D-BITS
    let (dw, da) = (bits_differ(&g, &tw.rec), bits_differ(&gpsi, &tw.psi));
    let first = (0..T * NCELL).find(|&i| g[i].to_bits() != tw.rec[i].to_bits());
    // G-D-FIRED
    let mut dfired = 0usize; let mut nex = 0usize; let mut nfire = 0usize;
    for t in 0..T { for k in 0..MS { for p in 0..NPOS { for side in 0..2 { let i = idx(t, k, p, side);
        if !arm.live(t, k, p, side) { if fv[i] != 0 { dfired += 1; } continue; }
        nex += 1; if fv[i] != 0 { nfire += 1; }
        let want = if mode == 1 { script[i] != 0 } else { wv[i] > thr[(p * 2 + side) * MS + k] };
        if (fv[i] != 0) != want { dfired += 1; }
    } } } }
    // G-D-NORM
    let inside = |r: &[f64], t: usize| r[t * NCELL..(t + 1) * NCELL].iter().sum::<f64>();
    let norm_dev = (0..T).map(|t| (inside(&tw.rec, t) + tw.left[t] + tw.right[t] - 1.0).abs()).fold(0f64, f64::max);
    // G-D-CONE on the card's record (forward arms)
    let mut reach = SRC_CELL; let mut cone_card = 0usize;
    if arm.echo == 0 { for t in 0..T { let step = if reach + 1 < NCELL { ticks[(reach + 1) / C] as usize } else { 1 }; reach = (reach + step).min(NCELL - 1); for i in reach + 1..NCELL { if g[t * NCELL + i] != 0.0 { cone_card += 1; } } } }
    // G-D-FRONT (forward arms)
    let (hc, hs) = (hard(&g), hard(&sy.rec));
    let arr = cross(&hs, NCELL - 1);
    let arrive = arr.unwrap_or(T - 1);
    let dfront = if arm.echo > 0 { 0 } else { (0..=arrive).filter(|&t| hc[t] != hs[t]).count() };
    let dfront_after = if arm.echo > 0 { 0 } else { (arrive + 1..T).filter(|&t| hc[t] != hs[t]).count() };
    // G-E-RETURN (echo arms): the weight at the source's cell after the last tick
    let w_back = g[(T - 1) * NCELL + SRC_CELL];
    // G-D-SPEC (iii) in SCRIPT: the card against the referee; the hand case against its stated cells
    let mut spec3 = String::new();
    if mode == 1 {
        let ev = &script; let fr = |t: usize, k: usize, p: usize, side: usize| ev[idx(t, k, p, side)] != 0;
        let rf = referee(&arm, c, s, axis, &fr);
        spec3 = format!("G-D-SPEC (iii): the card against the referee: {} weights and {} final amplitudes differ", bits_differ(&g, &rf.rec), bits_differ(&gpsi, &rf.psi));
        if a[8] == "hand" { let want = |t: usize, i: usize| -> f64 { let cell: Option<usize> = if t <= 46 { Some(33 + t) } else if t <= 127 { Some(127 - t) } else { None }; if cell == Some(i) { 1.0 } else { 0.0 } };
            let dh = (0..T).map(|t| (0..NCELL).filter(|&i| g[t * NCELL + i] != want(t, i)).count()).sum::<usize>(); spec3 += &format!("; the hand case on the card: {dh} cells differ from the stated cells"); }
    }
    // in-sector count: fired events at cells whose weight after that tick is nonzero in the replay
    let mut insector = vec![0usize; NPOS];
    for t in 0..T { for k in 0..MS { for p in 0..NPOS { for side in 0..2 { if arm.live(t, k, p, side) && fire(t, k, p, side) { let i = if side == 0 { p * C } else { p * C + C - 1 }; if tw.rec[t * NCELL + i] != 0.0 { insector[p] += 1; } } } } } }
    let rd = reads(&g, &tw.right);
    // surrogates, twin only: S-i independent events at each (position, side, step)'s own share; S-ii the capture's own
    // events with their outer ticks permuted within each (position, side, step), over the ticks that exchange lives on
    let mut sur: [Vec<[f64; 9]>; 2] = [Vec::new(), Vec::new()];
    if nfire > 0 && plant == 0 {
        for which in 0..2 { for seed in 0..8u64 {
            let mut st2 = 0xD1A1_0000u64 + seed * 7919 + which as u64 * 104729;
            let mut ev = vec![0u8; NEV];
            for p in 0..NPOS { for side in 0..2 { for k in 0..MS {
                let tl: Vec<usize> = (0..T).filter(|&t| arm.live(t, k, p, side)).collect();
                if tl.is_empty() { continue; }
                let mut col: Vec<u8> = tl.iter().map(|&t| fv[idx(t, k, p, side)]).collect();
                let n = col.len();
                if which == 0 { let share = col.iter().filter(|&&x| x != 0).count() as f64 / n as f64; for j in 0..n { col[j] = (((sm64(&mut st2) >> 11) as f64 / (1u64 << 53) as f64) < share) as u8; } }
                else { for j in (1..n).rev() { let i2 = (sm64(&mut st2) % (j as u64 + 1)) as usize; col.swap(j, i2); } }
                for (j, &t) in tl.iter().enumerate() { ev[idx(t, k, p, side)] = col[j]; }
            } } }
            let fr = |t: usize, k: usize, p: usize, side: usize| ev[idx(t, k, p, side)] != 0;
            let r = twin(&arm, c, s, axis, &fr, false);
            sur[which].push(reads(&r.rec, &r.right));
        } }
    }
    // the chip's ordering and its time
    let row = |f: &dyn Fn(usize) -> String| (0..NPOS).map(|p| f(p)).collect::<Vec<_>>().join(" ");
    let stat = |p: usize, side: usize, k: usize| -> Option<(u32, u32, usize)> {
        let tl: Vec<usize> = (0..T).filter(|&t| arm.live(t, k, p, side)).collect(); if tl.is_empty() { return None; }
        let mut ws: Vec<u32> = tl.iter().map(|&t| wv[idx(t, k, p, side)]).collect(); ws.sort_unstable();
        Some((ws[ws.len() / 2], ws[ws.len() * 9 / 10], tl.iter().filter(|&&t| fv[idx(t, k, p, side)] != 0).count())) };
    let sh = |x: Option<(u32, u32, usize)>, f: &dyn Fn((u32, u32, usize)) -> String| x.map(|v| f(v)).unwrap_or("-".to_string());
    let t_last = if arm.echo > 0 { 2 * arm.echo - 1 } else { T - 1 };
    let mut cyc = vec![0u64; NPOS];
    for p in 0..NPOS { let mut dts: Vec<u64> = (1..=t_last).map(|t| clkv[t * NPOS + p].wrapping_sub(clkv[(t - 1) * NPOS + p])).collect(); dts.sort_unstable(); cyc[p] = dts[dts.len() / 2]; }
    let mut cs = cyc.clone(); cs.sort_unstable(); let cyc_med = cs[NPOS / 2];
    // the cycles from the end of tick 0 to the end of the tick the hard front reaches the last cell, at the last position
    let y = match arr { Some(ta) if arm.echo == 0 && ta > 0 => clkv[ta * NPOS + NPOS - 1].wrapping_sub(clkv[NPOS - 1]) as i64, _ => -1 };
    println!("G-D-BITS: {dw} of {} recorded weights and {da} of {} final amplitudes differ from the twin's replay{}", T * NCELL, NCELL * 2, match first { Some(i) => format!(" (first at tick {}, cell {})", i / NCELL, i % NCELL), None => String::new() });
    println!("G-D-FIRED: {dfired} entries where the fired bit is not the decision; {nfire} of {nex} exchanges fired (share {:.5})", nfire as f64 / nex.max(1) as f64);
    println!("G-D-NORM: the replay's weight inside plus left through the ends is within {norm_dev:.3e} of 1 at every tick");
    if arm.echo == 0 {
        println!("G-D-CONE: weight beyond the reachable cell on the card: {cone_card} entries");
        println!("G-D-FRONT: the card's hard front differs from SYNC's twin at {dfront} of {} ticks up to the arrival at the last cell (tick {}); after it, at {dfront_after}", arrive + 1, o(arr));
    } else { println!("G-E-RETURN: the weight at cell {SRC_CELL} after the last tick is {w_back:.15e} (within {:.3e} of 1)", (w_back - 1.0).abs()); }
    println!("G-D-PLACED: {placed_n} of {NPOS}; plant P9 (one entry cleared) reads {}", placed_of(&plc9));
    if plant == 4 { println!("P4 sector: the unplanted SYNC twin's weight at cell {} after tick 201 is {:.6e}", 9 * C, sy.rec[201 * NCELL + 9 * C]); }
    if plant == 10 { println!("P10 sector: the unplanted SYNC twin's weight in position 20 summed over all ticks is {:.6e}", (0..T).map(|t| (20 * C..21 * C).map(|i| sy.rec[t * NCELL + i]).sum::<f64>()).sum::<f64>()); }
    if plant == 11 { println!("P11 sector: the unplanted SYNC twin's weight in position 19 at the first backward tick is {:.6e}", (19 * C..20 * C).map(|i| sy.rec[arm.echo * NCELL + i]).sum::<f64>()); }
    if !spec3.is_empty() { println!("{spec3}"); }
    println!("hard front: reaches the block at tick {}, its far side at {}, the last cell at {}", o(cross(&hc, 14 * C)), o(cross(&hc, 22 * C)), o(cross(&hc, NCELL - 1)));
    for (i, n) in READ_NAMES.iter().enumerate() {
        let rng = |v: &Vec<[f64; 9]>| if v.is_empty() { "-".to_string() } else { let (lo, hi) = v.iter().fold((f64::INFINITY, f64::NEG_INFINITY), |(lo, hi), r| (lo.min(r[i]), hi.max(r[i]))); format!("{lo:.6e} to {hi:.6e}") };
        let out = |v: &Vec<[f64; 9]>| if v.is_empty() { "" } else { let (lo, hi) = v.iter().fold((f64::INFINITY, f64::NEG_INFINITY), |(lo, hi), r| (lo.min(r[i]), hi.max(r[i]))); if rd[i] < lo || rd[i] > hi { " OUTSIDE" } else { "" } };
        println!("READ {n}: card {:.6e}; S-i {}{}; S-ii {}{}", rd[i], rng(&sur[0]), out(&sur[0]), rng(&sur[1]), out(&sur[1]));
    }
    println!("steps a tick : {}", row(&|p| ticks[p].to_string()));
    for k in 0..MS { for (side, sn) in [(0usize, "L"), (1, "R")] {
        if (0..NPOS).all(|p| stat(p, side, k).is_none()) { continue; }
        println!("wait median {sn} step {k}: {}", row(&|p| sh(stat(p, side, k), &|v| v.0.to_string())));
        println!("fired       {sn} step {k}: {}", row(&|p| sh(stat(p, side, k), &|v| v.2.to_string())));
    } }
    println!("in-sector   : {}", row(&|p| insector[p].to_string()));
    println!("cycles/tick : {}", row(&|p| cyc[p].to_string()));
    println!("SUM arm={name_a} axis={} label={} plant={plant} C={C} bits={dw} amps={da} fired_bad={dfired} norm={norm_dev:.3e} cone={cone_card} front={dfront} front_after={dfront_after} placed={placed_n} nfire={nfire} nex={nex} hf_end={} Y={y} cyc_med={cyc_med} back={w_back:.15e} left={:.6e} inside={:.6e} beyond={:.6e} half={} secs={secs:.3}",
        a[3], label.replace(' ', "_"), o(cross(&hc, NCELL - 1)), rd[4], rd[5], rd[6], rd[7]);
    let mut w = std::io::BufWriter::new(std::fs::File::create(format!("{stem}.evw")).unwrap());
    for v in wv.iter() { w.write_all(&v.to_le_bytes()).unwrap(); }
    std::fs::write(format!("{stem}.evf"), &fv).unwrap();
    let mut w2 = std::io::BufWriter::new(std::fs::File::create(format!("{stem}.clk")).unwrap());
    for v in clkv.iter() { w2.write_all(&v.to_le_bytes()).unwrap(); }
}
