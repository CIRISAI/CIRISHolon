//! ARRAY-DRIVE-1 amendment 13: medium W3, the walk of amendments 7 and 8 with each position's steps of a tick given
//! as a list, so that a block can be driven, driven backward, skipped, or echoed. Mode SYNC only.
//!   array-walk3 spec                                   G-D-SPEC and G-W3-W2, on the CPU
//!   array-walk3 run <arm> <source cell> <plant> <out_stem>   one capture on the card, its gates and reads
//!   array-walk3 front <arm> <stem> [shuffle]            amendment 14: the slowdown's onsets, order and pace, on both clocks
//!   array-walk3 early <arm> <c0 stems,> <arm stems,>    amendment 14, line Q: far positions ahead of the front
//! Arms: c0; eT; kNmM (M from -2 to 4) and kNmMeT; zN and zNeT; rNeT (amendment 13, section 3); mN, a block of N in
//! the middle at two steps a tick (amendment 14).
//! Writes <out_stem>.json (the gates and the reads), <out_stem>.clk (u64, the cycle counter after each tick) and
//! <out_stem>.gts (u64, the global timer in ns after each tick).
use cudarc::driver::{CudaContext, LaunchConfig, PushKernelArg};
use cudarc::nvrtc::Ptx;
use std::io::Write;
const PTX: &str = include_str!("../../kernels/array_walk3.ptx");
const NPOS: usize = 38;
const C: usize = 16;
const T: usize = 800;
const MS: usize = 4;
const NCELL: usize = NPOS * C;
const THETA_DEG: f64 = 45.0;
const F0: u8 = 1;
const FR: u8 = 2;
const B0: u8 = 3;
const BR: u8 = 4;
const SK: u8 = 5;
const SKB: u8 = 6;

#[derive(Clone, Copy, PartialEq, Debug)]
enum Kind { Plain, Drive(i32), Skip, Region }
/// An arm: its kind, its block of positions [p0, p1), the ticks of its two phases, and the step codes of each.
struct Arm { kind: Kind, p0: usize, p1: usize, e1: usize, e2: usize, prog: [Vec<u8>; 2], blk: Vec<u8> }

/// The steps of one forward tick of a block position of a driven block at `m` steps a tick.
fn drive_steps(m: i32) -> Vec<u8> {
    let mut v = vec![F0];
    if m >= 1 { v.extend(std::iter::repeat(FR).take((m - 1) as usize)); } else { v.extend(std::iter::repeat(BR).take((1 - m) as usize)); }
    v
}
fn arm_of(name: &str) -> Arm {
    let (body, echo) = match name.rfind('e') { Some(i) if i > 0 || name.len() > 1 && name.starts_with('e') => {
            let (a, b) = name.split_at(i); (if a.is_empty() { "c0" } else { a }, b[1..].parse::<usize>().unwrap_or(0)) }
        _ => (name, 0) };
    let (kind, p0, p1) = if body == "c0" { (Kind::Plain, 0, 0) }
        else if let Some(r) = body.strip_prefix('k') { let (n, m) = r.split_once('m').expect("kNmM"); let n: usize = n.parse().unwrap(); (Kind::Drive(m.parse().unwrap()), NPOS - n, NPOS) }
        else if let Some(r) = body.strip_prefix('z') { let n: usize = r.parse().unwrap(); assert!(n >= 2 && n < NPOS); (Kind::Skip, NPOS - n, NPOS) }
        else if let Some(r) = body.strip_prefix('m') { let n: usize = r.parse().unwrap(); (Kind::Drive(2), (NPOS - n) / 2, (NPOS - n) / 2 + n) }
        else if let Some(r) = body.strip_prefix('r') { let n: usize = r.parse().unwrap(); (Kind::Region, (NPOS - n) / 2, (NPOS - n) / 2 + n) }
        else { panic!("arm?") };
    let inb = |p: usize| p >= p0 && p < p1;
    let mut prog = [vec![0u8; NPOS * MS], vec![0u8; NPOS * MS]];
    let mut put = |ph: usize, p: usize, k: usize, c: u8| { assert!(k < MS, "more than {MS} steps a tick"); prog[ph][p * MS + k] = c; };
    match kind {
        Kind::Plain => for p in 0..NPOS { put(0, p, 0, F0); put(1, p, 0, B0); },
        Kind::Skip => for p in 0..NPOS { put(0, p, 0, SK); put(1, p, 0, SKB); },
        Kind::Drive(m) => {
            let st = drive_steps(m);
            let n = st.len();
            for p in 0..NPOS {
                put(0, p, 0, F0);
                if inb(p) { for k in 1..n { put(0, p, k, st[k]); } }
                // the tick backward: the block's later steps inverted in the reverse order, then the plain step backward
                if inb(p) { for k in 1..n { put(1, p, n - 1 - k, if st[k] == FR { BR } else { FR }); } }
                put(1, p, n - 1, B0);
            }
        }
        Kind::Region => for p in 0..NPOS {
            put(0, p, 0, F0);
            put(1, p, 0, F0);
            if inb(p) { put(1, p, 1, BR); put(1, p, 2, BR); }
        },
    }
    let (e1, e2) = if echo > 0 { (echo, 2 * echo) } else { (T, T) };
    assert!(e2 <= T);
    let blk = (0..NPOS).map(|p| (kind == Kind::Skip && inb(p)) as u8).collect();
    Arm { kind, p0, p1, e1, e2, prog, blk }
}
impl Arm {
    fn phase(&self, t: usize) -> usize { if t < self.e1 { 0 } else if t < self.e2 { 1 } else { 2 } }
    fn code(&self, ph: usize, p: usize, k: usize) -> u8 { if ph < 2 { self.prog[ph][p * MS + k] } else { 0 } }
    /// The furthest a tick of phase `ph` can carry weight, in cells: its number of steps, or two for a skip.
    fn reach(&self, ph: usize) -> usize {
        (0..NPOS).map(|p| (0..MS).map(|k| match self.code(ph, p, k) { 0 => 0, SK | SKB => 2, _ => 1 }).sum::<usize>()).max().unwrap_or(0)
    }
}

struct Run { rec: Vec<f64>, left: Vec<f64>, right: Vec<f64>, psi: Vec<f64> }
fn coin_f(my: &mut [f64], c: f64, s: f64) { for i in 0..my.len() / 2 { let (r, l) = (my[2 * i], my[2 * i + 1]); my[2 * i] = c * r - s * l; my[2 * i + 1] = s * r + c * l; } }
fn coin_b(my: &mut [f64], c: f64, s: f64) { for i in 0..my.len() / 2 { let (r, l) = (my[2 * i], my[2 * i + 1]); my[2 * i] = c * r + s * l; my[2 * i + 1] = c * l - s * r; } }

/// The twin: the kernel's operations in the kernel's order, position by position, with its publications.
fn twin(arm: &Arm, c: f64, s: f64, src: usize) -> Run {
    let mut psi = vec![0f64; NCELL * 2];
    psi[src * 2] = 1.0;
    let mut rec = vec![0f64; T * NCELL];
    let (mut left, mut right) = (vec![0f64; T], vec![0f64; T]);
    let (mut out_l, mut out_r) = (0f64, 0f64);
    for t in 0..T {
        let ph = arm.phase(t);
        for k in 0..MS {
            let codes: Vec<u8> = (0..NPOS).map(|p| arm.code(ph, p, k)).collect();
            if codes.iter().all(|&x| x == 0) { continue; }
            let mut pubs = vec![[0f64; 4]; NPOS];
            for p in 0..NPOS {
                let code = codes[p];
                if code == 0 { continue; }
                let my = &mut psi[p * C * 2..(p + 1) * C * 2];
                let inb = arm.blk[p] != 0;
                if code == F0 || code == FR || code == SK { coin_f(my, c, s); }
                pubs[p] = match code {
                    F0 | FR => [my[2 * (C - 1)], 0.0, my[1], 0.0],
                    B0 | BR => [my[2 * (C - 1) + 1], 0.0, my[0], 0.0],
                    SK => if inb { [my[2 * (C - 2)], my[2 * (C - 1)], my[1], my[3]] } else { [my[2 * (C - 1)], 0.0, my[1], 0.0] },
                    _ => if inb { [my[2 * (C - 2) + 1], my[2 * (C - 1) + 1], my[0], my[2]] } else { [my[2 * (C - 1) + 1], 0.0, my[0], 0.0] },
                };
                // what leaves the line at its ends, in a plain step or a skip
                if code != FR && code != BR {
                    if p == 0 { assert!(!inb); out_l += pubs[p][2] * pubs[p][2]; }
                    if p + 1 == NPOS { let v = if inb && code == SKB { pubs[p][1] } else { pubs[p][0] }; out_r += v * v; }
                }
            }
            for p in 0..NPOS {
                let code = codes[p];
                if code == 0 { continue; }
                let (has_l, has_r) = (p > 0, p + 1 < NPOS);
                let inb = arm.blk[p] != 0;
                let (inb_l, inb_r) = (has_l && arm.blk[p - 1] != 0, has_r && arm.blk[p + 1] != 0);
                let restricted = code == FR || code == BR;
                let need = [has_l && (!restricted || codes[p - 1] == code), has_r && (!restricted || codes[p + 1] == code)];
                let [to_r0, to_r1, to_l0, to_l1] = pubs[p];
                let (q_r0, q_r1) = if need[0] { (pubs[p - 1][0], pubs[p - 1][1]) } else { (0.0, 0.0) };
                let (r_l0, r_l1) = if need[1] { (pubs[p + 1][2], pubs[p + 1][3]) } else { (0.0, 0.0) };
                let my = &mut psi[p * C * 2..(p + 1) * C * 2];
                if code == F0 || code == FR || (code == SK && !inb) {
                    let in0 = if need[0] { q_r0 } else if restricted { to_l0 } else { 0.0 };
                    let in1 = if need[1] { if code == SK && inb_r { r_l1 } else { r_l0 } } else if restricted { to_r0 } else { 0.0 };
                    for i in (1..C).rev() { my[2 * i] = my[2 * (i - 1)]; }
                    my[0] = in0;
                    for i in 0..C - 1 { my[2 * i + 1] = my[2 * (i + 1) + 1]; }
                    my[2 * (C - 1) + 1] = in1;
                } else if code == B0 || code == BR || (code == SKB && !inb) {
                    let in0 = if need[0] { if code == SKB && inb_l { q_r1 } else { q_r0 } } else if restricted { to_l0 } else { 0.0 };
                    let in1 = if need[1] { r_l0 } else if restricted { to_r0 } else { 0.0 };
                    for i in 0..C - 1 { my[2 * i] = my[2 * (i + 1)]; }
                    my[2 * (C - 1)] = in1;
                    for i in (1..C).rev() { my[2 * i + 1] = my[2 * (i - 1) + 1]; }
                    my[1] = in0;
                } else if code == SK {
                    let (a0, a1) = if inb_l { (q_r0, q_r1) } else { (if has_l { q_r0 } else { 0.0 }, to_l0) };
                    let (b0, b1) = if inb_r { (r_l0, r_l1) } else { (to_r1, if has_r { r_l0 } else { 0.0 }) };
                    for i in (2..C).rev() { my[2 * i] = my[2 * (i - 2)]; }
                    my[0] = a0; my[2] = a1;
                    for i in 0..C - 2 { my[2 * i + 1] = my[2 * (i + 2) + 1]; }
                    my[2 * (C - 2) + 1] = b0; my[2 * (C - 1) + 1] = b1;
                } else {
                    let (a0, a1) = if inb_r { (r_l0, r_l1) } else { (if has_r { r_l0 } else { 0.0 }, to_r0) };
                    let (b0, b1) = if inb_l { (q_r0, q_r1) } else { (to_l1, if has_l { q_r0 } else { 0.0 }) };
                    for i in 0..C - 2 { my[2 * i] = my[2 * (i + 2)]; }
                    my[2 * (C - 2)] = a0; my[2 * (C - 1)] = a1;
                    for i in (2..C).rev() { my[2 * i + 1] = my[2 * (i - 2) + 1]; }
                    my[1] = b0; my[3] = b1;
                }
                if code == B0 || code == BR || code == SKB { coin_b(my, c, s); }
            }
        }
        for i in 0..NCELL { let (r, l) = (psi[2 * i], psi[2 * i + 1]); rec[t * NCELL + i] = r * r + l * l; }
        left[t] = out_l; right[t] = out_r;
    }
    Run { rec, left, right, psi }
}

// ---- the referee: one array of cells, the site maps of lean/CIRISHolon/Drive.lean, and the coin ----
type Site = (i64, bool);
fn shift_fn(z: i64, (y, s): Site) -> Site { if s { (y + z, true) } else { (y - z, false) } }
fn refl_fn(a: i64, b: i64, z: i64, (y, s): Site) -> Site {
    if s { if a <= y && y < b { if y + z < b { (y + z, true) } else { (2 * b - 1 - y - z, false) } } else { (y, true) } }
    else if a <= y && y < b { if a <= y - z { (y - z, false) } else { (2 * a - 1 - y + z, true) } } else { (y, false) }
}
fn refl_inv(a: i64, b: i64, z: i64, (y, s): Site) -> Site {
    if s { if a <= y && y < b { if a <= y - z { (y - z, true) } else { (2 * a - 1 + z - y, false) } } else { (y, true) } }
    else if a <= y && y < b { if y + z < b { (y + z, false) } else { (2 * b - 1 - z - y, true) } } else { (y, false) }
}
fn slab_fn(a: i64, b: i64, (y, s): Site) -> Site {
    if s { if a <= y && y < b { if y == b - 1 { (b - 2, false) } else { (y + 2, true) } } else { (y + 1, true) } }
    else if a <= y && y < b { if y == a { (a + 1, true) } else { (y - 2, false) } } else { (y - 1, false) }
}
fn slab_inv(a: i64, b: i64, (y, s): Site) -> Site {
    if s { if a + 2 <= y && y <= b { (y - 2, true) } else if y == a + 1 { (a, false) } else { (y - 1, true) } }
    else if a - 1 <= y && y <= b - 3 { (y + 2, false) } else if y == b - 2 { (b - 1, true) } else { (y + 1, false) }
}
#[derive(Clone, Copy)]
enum Op { CoinF(usize, usize), CoinB(usize, usize), Shift(i64), Refl(i64, i64), ReflInv(i64, i64), Slab(i64, i64), SlabInv(i64, i64) }
/// The forward tick of an arm, as the amendment's text has it.
fn tick_ops(kind: Kind, a: usize, b: usize) -> Vec<Op> {
    let (ai, bi) = (a as i64, b as i64);
    match kind {
        Kind::Plain | Kind::Region => vec![Op::CoinF(0, NCELL), Op::Shift(1)],
        Kind::Skip => vec![Op::CoinF(0, NCELL), Op::Slab(ai, bi)],
        Kind::Drive(m) => {
            let mut v = vec![Op::CoinF(0, NCELL), Op::Shift(1)];
            for _ in 0..(m - 1).max(0) { v.push(Op::CoinF(a, b)); v.push(Op::Refl(ai, bi)); }
            for _ in 0..(1 - m).max(0) { v.push(Op::ReflInv(ai, bi)); v.push(Op::CoinB(a, b)); }
            v
        }
    }
}
/// A tick run backward: its operations inverted, in the reverse order.
fn inverse(ops: &[Op]) -> Vec<Op> {
    ops.iter().rev().map(|&o| match o {
        Op::CoinF(a, b) => Op::CoinB(a, b), Op::CoinB(a, b) => Op::CoinF(a, b), Op::Shift(z) => Op::Shift(-z),
        Op::Refl(a, b) => Op::ReflInv(a, b), Op::ReflInv(a, b) => Op::Refl(a, b), Op::Slab(a, b) => Op::SlabInv(a, b), Op::SlabInv(a, b) => Op::Slab(a, b),
    }).collect()
}
fn referee(name: &str, c: f64, s: f64, src: usize) -> Run {
    let arm = arm_of(name);
    let (a, b) = (arm.p0 * C, arm.p1 * C);
    let fwd = tick_ops(arm.kind, a, b);
    let second: Vec<Op> = match arm.kind {
        Kind::Region => { let (ai, bi) = (a as i64, b as i64); vec![Op::CoinF(0, NCELL), Op::Shift(1), Op::ReflInv(ai, bi), Op::CoinB(a, b), Op::ReflInv(ai, bi), Op::CoinB(a, b)] }
        _ => inverse(&fwd),
    };
    let first: Vec<Op> = if arm.kind == Kind::Region { vec![Op::CoinF(0, NCELL), Op::Shift(1)] } else { fwd };
    let (mut r, mut l) = (vec![0f64; NCELL], vec![0f64; NCELL]);
    r[src] = 1.0;
    let mut rec = vec![0f64; T * NCELL];
    let (mut left, mut right) = (vec![0f64; T], vec![0f64; T]);
    let (mut gone_l, mut gone_r) = (0f64, 0f64);
    for t in 0..T {
        let ops: &[Op] = match arm.phase(t) { 0 => &first, 1 => &second, _ => &[] };
        for &op in ops {
            match op {
                Op::CoinF(x, y) => for i in x..y { let (p, q) = (r[i], l[i]); r[i] = c * p - s * q; l[i] = s * p + c * q; },
                Op::CoinB(x, y) => for i in x..y { let (p, q) = (r[i], l[i]); r[i] = c * p + s * q; l[i] = c * q - s * p; },
                _ => {
                    let f = |site: Site| -> Site { match op {
                        Op::Shift(z) => shift_fn(z, site), Op::Refl(x, y) => refl_fn(x, y, 1, site), Op::ReflInv(x, y) => refl_inv(x, y, 1, site),
                        Op::Slab(x, y) => slab_fn(x, y, site), Op::SlabInv(x, y) => slab_inv(x, y, site), _ => unreachable!() } };
                    let (mut nr, mut nl) = (vec![0f64; NCELL], vec![0f64; NCELL]);
                    for i in 0..NCELL { for right_mover in [true, false] {
                        let v = if right_mover { r[i] } else { l[i] };
                        let (y, s2) = f((i as i64, right_mover));
                        if y < 0 { gone_l += v * v; } else if y >= NCELL as i64 { gone_r += v * v; }
                        else if s2 { nr[y as usize] = v; } else { nl[y as usize] = v; }
                    } }
                    r = nr; l = nl;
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

/// Medium W2's twin in mode SYNC, copied from `array-walk2.rs` with the half-turn (never fired in SYNC) left out.
fn w2_twin(ticks: &[i32], echo: usize, c: f64, s: f64, src: usize) -> Run {
    let steps = |t: usize, p: usize| -> Vec<(usize, bool)> {
        if echo > 0 { if t >= 2 * echo { vec![] } else if t >= echo { vec![(1, true)] } else { vec![(0, false)] } }
        else { (0..ticks[p] as usize).map(|k| (k, false)).collect() }
    };
    let exchanges = |k: usize, p: usize, side: usize| -> bool {
        let q = if side == 0 { if p == 0 { return false; } p - 1 } else { if p + 1 == NPOS { return false; } p + 1 };
        if echo > 0 { return k <= 1; }
        k == 0 || (ticks[p] as usize > k && ticks[q] as usize > k)
    };
    let mut psi = vec![0f64; NCELL * 2];
    psi[src * 2] = 1.0;
    let mut rec = vec![0f64; T * NCELL];
    let (mut left, mut right) = (vec![0f64; T], vec![0f64; T]);
    let (mut out_l, mut out_r) = (0f64, 0f64);
    let mut pubs = vec![(0f64, 0f64); NPOS];
    for t in 0..T {
        let back = echo > 0 && t >= echo;
        for k in 0..MS {
            let on: Vec<bool> = (0..NPOS).map(|p| steps(t, p).iter().any(|&(kk, _)| kk == k)).collect();
            if !on.iter().any(|&x| x) { continue; }
            for p in 0..NPOS { if !on[p] { continue; }
                let my = &mut psi[p * C * 2..(p + 1) * C * 2];
                if !back { for i in 0..C { let (r, l) = (my[2 * i], my[2 * i + 1]); my[2 * i] = c * r - s * l; my[2 * i + 1] = s * r + c * l; } }
                pubs[p] = if back { (my[2 * (C - 1) + 1], my[0]) } else { (my[2 * (C - 1)], my[1]) };
                if k == 0 || back { if p == 0 { out_l += pubs[p].1 * pubs[p].1; } if p + 1 == NPOS { out_r += pubs[p].0 * pubs[p].0; } }
            }
            let mut ins = vec![(0f64, 0f64); NPOS];
            for p in 0..NPOS { if !on[p] { continue; }
                let in0 = if exchanges(k, p, 0) { pubs[p - 1].0 } else if k > 0 && !back { pubs[p].1 } else { 0.0 };
                let in1 = if exchanges(k, p, 1) { pubs[p + 1].1 } else if k > 0 && !back { pubs[p].0 } else { 0.0 };
                ins[p] = (in0, in1);
            }
            for p in 0..NPOS { if !on[p] { continue; }
                let my = &mut psi[p * C * 2..(p + 1) * C * 2];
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
                if back { for i in 0..C { let (r, l) = (my[2 * i], my[2 * i + 1]); my[2 * i] = c * r + s * l; my[2 * i + 1] = c * l - s * r; } }
            }
        }
        for i in 0..NCELL { let (r, l) = (psi[2 * i], psi[2 * i + 1]); rec[t * NCELL + i] = r * r + l * l; }
        left[t] = out_l; right[t] = out_r;
    }
    Run { rec, left, right, psi }
}

fn bits_differ(a: &[f64], b: &[f64]) -> usize { a.iter().zip(b).filter(|(x, y)| x.to_bits() != y.to_bits()).count() }
fn hard(r: &[f64]) -> Vec<usize> { (0..T).map(|t| (0..NCELL).rev().find(|&i| r[t * NCELL + i] != 0.0).unwrap_or(0)).collect() }
fn low(r: &[f64]) -> Vec<usize> { (0..T).map(|t| (0..NCELL).find(|&i| r[t * NCELL + i] != 0.0).unwrap_or(NCELL - 1)).collect() }
fn arrival(fr: &[usize]) -> Option<usize> { fr.iter().position(|&x| x >= NCELL - 2) }
fn cs() -> (f64, f64) { let th = THETA_DEG.to_radians(); (th.cos(), th.sin()) }
/// The source cell each arm is staked with: 304 for an echo, 32 for a front.
fn src_of(arm: &Arm) -> usize { if arm.e1 < T { 304 } else { 32 } }

/// G-D-SPEC and G-W3-W2, on the CPU.
fn spec() -> i32 {
    let (c, s) = cs();
    let mut bad = 0usize;
    let arms = ["m8", "c0", "k36m2", "k8m2", "k8m3", "k8m4", "k36m4", "k8m0", "k8m-1", "k8m-2", "z36", "z8", "e200", "k36m2e120", "k36m4e60", "z36e120", "z36e150", "r30e100"];
    println!("G-D-SPEC: the referee (one array, Drive.lean's site maps) against the twin, bits of every recorded weight and final amplitude");
    for name in arms {
        let arm = arm_of(name);
        let src = src_of(&arm);
        let (tw, rf) = (twin(&arm, c, s, src), referee(name, c, s, src));
        let (dw, da) = (bits_differ(&tw.rec, &rf.rec), bits_differ(&tw.psi, &rf.psi));
        let norm = (0..T).map(|t| (tw.rec[t * NCELL..(t + 1) * NCELL].iter().sum::<f64>() + tw.left[t] + tw.right[t] - 1.0).abs()).fold(0f64, f64::max);
        let ends = bits_differ(&tw.left, &rf.left) + bits_differ(&tw.right, &rf.right);
        let back = if arm.e1 < T { format!("; weight at cell {src} after tick {}: 1 - {:.3e}", arm.e2 - 1, 1.0 - tw.rec[(arm.e2 - 1) * NCELL + src]) } else { format!("; arrival tick {:?}, gone right {:.3e}", arrival(&hard(&tw.rec)), tw.right[T - 1]) };
        let ok = dw == 0 && da == 0 && ends == 0 && norm <= 1e-12;
        if !ok { bad += 1; }
        println!("  {name:<10} source {src:3}: {dw} weights, {da} amplitudes, {ends} end sums differ; norm within {norm:.2e}{back}  {}", if ok { "ok" } else { "RED" });
    }
    println!("G-W3-W2: medium W3's twin against medium W2's twin (SYNC)");
    for (name, ticks, echo, src) in [("c0", vec![1; NPOS], 0usize, 32usize), ("k36m2", (0..NPOS).map(|p| if p + 36 >= NPOS { 2 } else { 1 }).collect(), 0, 32),
        ("k8m4", (0..NPOS).map(|p| if p + 8 >= NPOS { 4 } else { 1 }).collect(), 0, 32), ("e200", vec![1; NPOS], 200, 304)] {
        let (a, b) = (twin(&arm_of(name), c, s, src), w2_twin(&ticks, echo, c, s, src));
        let (dw, da) = (bits_differ(&a.rec, &b.rec), bits_differ(&a.psi, &b.psi));
        if dw + da != 0 { bad += 1; }
        println!("  {name:<10} source {src:3}: {dw} weights, {da} amplitudes differ  {}", if dw + da == 0 { "ok" } else { "RED" });
    }
    println!("spec: {bad} red");
    bad as i32
}


// ---- amendment 14: the slowdown that crosses the chain ----
fn read_u64(path: &str) -> Vec<u64> { std::fs::read(path).unwrap_or_else(|e| panic!("{path}: {e}")).chunks_exact(8).map(|b| u64::from_le_bytes([b[0], b[1], b[2], b[3], b[4], b[5], b[6], b[7]])).collect() }
/// A position's tick lengths from a counter kept after each tick: `[tick - 1]`, for ticks 1 to T - 1.
fn tick_lengths(v: &[u64], p: usize) -> Vec<f64> { (1..T).map(|t| (v[t * NPOS + p] as f64) - (v[(t - 1) * NPOS + p] as f64)).collect() }
fn med(v: &mut Vec<f64>) -> f64 { v.sort_by(|a, b| a.partial_cmp(b).unwrap()); let n = v.len(); if n % 2 == 1 { v[n / 2] } else { 0.5 * (v[n / 2 - 1] + v[n / 2]) } }
/// The onset of one position (amendment 14, section 3): (first value, settled value, onset tick if any).
fn onset(d: &[f64]) -> (f64, f64, Option<usize>) {
    let first = d[0];
    let settled = med(&mut d[299..699].to_vec());
    if settled < 1.3 * first { return (first, settled, None); }
    let mid = 0.5 * (first + settled);
    let on = (0..d.len() - 2).find(|&i| d[i] > mid && d[i + 1] > mid && d[i + 2] > mid).map(|i| i + 1);
    (first, settled, on)
}
fn rank_corr(x: &[f64], y: &[f64]) -> f64 {
    let rk = |v: &[f64]| -> Vec<f64> { let mut o: Vec<usize> = (0..v.len()).collect(); o.sort_by(|&a, &b| v[a].partial_cmp(&v[b]).unwrap()); let mut r = vec![0f64; v.len()];
        let mut i = 0; while i < o.len() { let mut j = i; while j + 1 < o.len() && v[o[j + 1]] == v[o[i]] { j += 1; } let m = (i + j) as f64 / 2.0; for k in i..=j { r[o[k]] = m; } i = j + 1; } r };
    let (rx, ry) = (rk(x), rk(y));
    let n = x.len() as f64;
    let (mx, my) = (rx.iter().sum::<f64>() / n, ry.iter().sum::<f64>() / n);
    let num: f64 = rx.iter().zip(&ry).map(|(a, b)| (a - mx) * (b - my)).sum();
    let den = (rx.iter().map(|a| (a - mx).powi(2)).sum::<f64>() * ry.iter().map(|b| (b - my).powi(2)).sum::<f64>()).sqrt();
    if den == 0.0 { 0.0 } else { num / den }
}
fn sm64(x: &mut u64) -> u64 { *x = x.wrapping_add(0x9E3779B97F4A7C15); let mut z = *x; z = (z ^ (z >> 30)).wrapping_mul(0xBF58476D1CE4E5B9); z = (z ^ (z >> 27)).wrapping_mul(0x94D049BB133111EB); z ^ (z >> 31) }
/// One side of a block: (distance, onset) of the positions that have an onset, then the order, the pace and the null.
fn side(name: &str, clock: &str, pts: &[(f64, f64)], n_pos: usize, shuffle: bool) -> String {
    let mut y: Vec<f64> = pts.iter().map(|p| p.1).collect();
    let x: Vec<f64> = pts.iter().map(|p| p.0).collect();
    let mut st = 0x5EEDu64;
    if shuffle { for i in (1..y.len()).rev() { let j = (sm64(&mut st) % (i as u64 + 1)) as usize; y.swap(i, j); } }  // plant P16
    if pts.len() < 5 { return format!("  {name} on {clock}: {} of {n_pos} positions have an onset: no front to time", pts.len()); }
    let rc = rank_corr(&x, &y);
    let n = x.len() as f64;
    let (mx, my) = (x.iter().sum::<f64>() / n, y.iter().sum::<f64>() / n);
    let b = x.iter().zip(&y).map(|(a, c)| (a - mx) * (c - my)).sum::<f64>() / x.iter().map(|a| (a - mx).powi(2)).sum::<f64>();
    let a0 = my - b * mx;
    let worst = x.iter().zip(&y).map(|(a, c)| (c - (a0 + b * a)).abs()).fold(0f64, f64::max);
    let mut null: Vec<f64> = (0..2000).map(|_| { let mut yy = y.clone(); for i in (1..yy.len()).rev() { let j = (sm64(&mut st) % (i as u64 + 1)) as usize; yy.swap(i, j); } rank_corr(&x, &yy) }).collect();
    null.sort_by(|a, b| a.partial_cmp(b).unwrap());
    format!("  {name} on {clock}: {} of {n_pos} positions have an onset; rank correlation {rc:.4} (shuffles' 99th percentile {:.3}); pace {b:.4} ticks a site, intercept {a0:.2}, worst residual {worst:.2} ticks{}",
        pts.len(), null[(0.99 * null.len() as f64) as usize], if shuffle { "  [plant P16: the onsets shuffled]" } else { "" })
}
/// `front <arm> <stem> [shuffle]`: the arm names the block; the stem names a capture's records (so plant P17 reads a
/// capture of `c0` as if it were the arm).
fn front(a: &[String]) -> i32 {
    let arm = arm_of(&a[2]);
    let (p0, p1) = if arm.kind == Kind::Plain { (NPOS - 8, NPOS) } else { (arm.p0, arm.p1) };
    let shuffle = a.get(4).map(|s| s == "shuffle").unwrap_or(false);
    println!("front {} read with the block of {} at positions {p0} to {}:", a[3], a[2], p1 - 1);
    for (clock, ext) in [("the cycle counter", "clk"), ("the global timer", "gts")] {
        let v = read_u64(&format!("{}.{ext}", a[3]));
        let on: Vec<(f64, f64, Option<usize>)> = (0..NPOS).map(|p| onset(&tick_lengths(&v, p))).collect();
        let out: Vec<usize> = (0..NPOS).filter(|&p| p < p0 || p >= p1).collect();
        let mut fs: Vec<f64> = out.iter().map(|&p| on[p].0).collect();
        let mut ss: Vec<f64> = out.iter().map(|&p| on[p].1).collect();
        let mut bs: Vec<f64> = (p0..p1).map(|p| on[p].1).collect();
        println!("  on {clock}: a tick outside the block, first {:.0}, settled {:.0} ({:.3} of its first); inside the block, settled {:.0}", med(&mut fs), med(&mut ss), med(&mut ss.clone()) / med(&mut fs.clone()), med(&mut bs));
        let left: Vec<(f64, f64)> = (0..p0).filter_map(|p| on[p].2.map(|t| ((p0 - p) as f64, t as f64))).collect();
        let right: Vec<(f64, f64)> = (p1..NPOS).filter_map(|p| on[p].2.map(|t| ((p + 1 - p1) as f64, t as f64))).collect();
        if p0 > 0 { println!("{}", side("left of the block", clock, &left, p0, shuffle)); }
        if p1 < NPOS { println!("{}", side("right of the block", clock, &right, NPOS - p1, shuffle)); }
    }
    0
}
/// `early <arm> <c0 stems,> <arm stems,>`: line Q. The mean tick of positions 0 to 19 over ticks 2 to three before the
/// cone's earliest arrival at that position, the arm less `c0`.
fn early(a: &[String]) -> i32 {
    let arm = arm_of(&a[2]);
    let (c0s, arms): (Vec<&str>, Vec<&str>) = (a[3].split(',').collect(), a[4].split(',').collect());
    for (clock, ext, mark) in [("the cycle counter", "clk", 0.15), ("the global timer", "gts", 0.5)] {
        let mean_early = |stem: &str, p: usize| -> f64 {
            let d = tick_lengths(&read_u64(&format!("{stem}.{ext}")), p);
            let last = (arm.p0 as i64 - p as i64 - 3).max(2) as usize;   // ticks 2 ..= last
            d[1..last].iter().sum::<f64>() / (last - 1) as f64
        };
        let (mut diffs, mut flagged) = (Vec::new(), Vec::new());
        let mut base = 0.0;
        for p in 0..20usize.min(arm.p0.saturating_sub(6)) {
            let c: Vec<f64> = c0s.iter().map(|s| mean_early(s, p)).collect();
            let x: Vec<f64> = arms.iter().map(|s| mean_early(s, p)).collect();
            let (mc, mx) = (c.iter().sum::<f64>() / c.len() as f64, x.iter().sum::<f64>() / x.len() as f64);
            let var = |v: &Vec<f64>, m: f64| v.iter().map(|q| (q - m).powi(2)).sum::<f64>() / v.len() as f64;
            let se = ((var(&c, mc) + var(&x, mx)) / c.len() as f64).sqrt();
            diffs.push(100.0 * (mx - mc) / mc);
            base += mc;
            if se > 0.0 && ((mx - mc) / se).abs() > 3.0 { flagged.push(format!("{p} ({:+.3} %, {:+.1} spreads)", 100.0 * (mx - mc) / mc, (mx - mc) / se)); }
        }
        let m = diffs.iter().sum::<f64>() / diffs.len() as f64;
        // capture by capture, at position 10: each capture's mean tick over ticks 2 to 17, its median over the captures,
        // and how many captures stand more than 1 % above the lowest of all
        let cap = |stem: &str| -> f64 { let d = tick_lengths(&read_u64(&format!("{stem}.{ext}")), 10); d[1..17].iter().sum::<f64>() / 16.0 };
        let (vc, vx): (Vec<f64>, Vec<f64>) = (c0s.iter().map(|s| cap(s)).collect(), arms.iter().map(|s| cap(s)).collect());
        let lowest = vc.iter().chain(vx.iter()).cloned().fold(f64::INFINITY, f64::min);
        let slow = |v: &Vec<f64>| v.iter().filter(|&&q| q > 1.01 * lowest).count();
        println!("  capture by capture at position 10 on {clock}: c0 median {:.0}, {} of {} captures in the slow state; {} median {:.0}, {} of {} in the slow state; medians differ by {:+.3} %",
            med(&mut vc.clone()), slow(&vc), vc.len(), a[2], med(&mut vx.clone()), slow(&vx), vx.len(), 100.0 * (med(&mut vx.clone()) / med(&mut vc.clone()) - 1.0));
        println!("early {} against c0 on {clock}: over {} positions and {} captures each, the far positions' tick differs by {m:+.4} % of a tick of {:.0} (mark {mark} %): {}; positions beyond 3 of their own spread: {}",
            a[2], diffs.len(), arms.len(), base / diffs.len() as f64, if m.abs() > mark { "EARLY" } else { "nothing" }, if flagged.is_empty() { "none".to_string() } else { flagged.join(", ") });
    }
    0
}

fn main() {
    let a: Vec<String> = std::env::args().collect();
    if a.len() >= 2 && a[1] == "spec" { std::process::exit(spec()); }
    if a.len() >= 4 && a[1] == "front" { std::process::exit(front(&a)); }
    if a.len() >= 5 && a[1] == "early" { std::process::exit(early(&a)); }
    if a.len() < 6 || a[1] != "run" { eprintln!("usage: array-walk3 spec | run <arm> <source cell> <plant> <out_stem>"); std::process::exit(2); }
    let name = a[2].as_str();
    let arm = arm_of(name);
    let src: usize = a[3].parse().unwrap();
    let plant: i32 = a[4].parse().unwrap();
    let stem = &a[5];
    let (c, s) = cs();
    // plant P14: the card's backward ticks take the plain step backward before the block's steps
    let mut prog_card: Vec<u8> = arm.prog[0].iter().chain(arm.prog[1].iter()).cloned().collect();
    if plant == 14 { if let Kind::Drive(m) = arm.kind { let n = drive_steps(m).len(); for p in 0..NPOS {
        let row = &mut prog_card[(NPOS + p) * MS..(NPOS + p + 1) * MS];
        let blockp = p >= arm.p0 && p < arm.p1;
        let inv: Vec<u8> = (0..n - 1).map(|k| row[k]).collect();
        for k in 0..MS { row[k] = 0; }
        row[0] = B0;
        if blockp { for k in 0..n - 1 { row[1 + k] = inv[k]; } }
    } } }
    // plants P18 and P19 (amendment 13, correction 2): the card's backward ticks are the plain step backward only
    if plant == 18 || plant == 19 { for p in 0..NPOS { let row = &mut prog_card[(NPOS + p) * MS..(NPOS + p + 1) * MS]; for k in 0..MS { row[k] = 0; } row[0] = B0; } }
    let e = |x: cudarc::driver::DriverError| format!("{x:?}");
    let ctx = CudaContext::new(0).expect("context");
    let st = ctx.default_stream();
    let m = ctx.load_module(Ptx::from_src(PTX)).expect("module");
    let f = m.load_function("walk3_run").expect("walk3_run");
    let n_sm = 76usize;
    let pos_of_sm: Vec<i32> = (0..n_sm).map(|sm| if sm % 2 == 0 && sm / 2 < NPOS { (sm / 2) as i32 } else { -1 }).collect();
    let mut psi0 = vec![0f64; NCELL * 2];
    psi0[src * 2] = 1.0;
    let d = 16usize;
    let pos_d = st.memcpy_stod(&pos_of_sm).map_err(e).unwrap();
    let prog_d = st.memcpy_stod(&prog_card).map_err(e).unwrap();
    let blk_d = st.memcpy_stod(&arm.blk).map_err(e).unwrap();
    let mut claim = st.alloc_zeros::<i32>(n_sm).map_err(e).unwrap();
    let mut psi = st.memcpy_stod(&psi0).map_err(e).unwrap();
    let mut pubb = st.alloc_zeros::<f64>(NPOS * d * 4).map_err(e).unwrap();
    let mut key = st.alloc_zeros::<u32>(NPOS * d).map_err(e).unwrap();
    let mut rec = st.alloc_zeros::<f64>(T * NCELL).map_err(e).unwrap();
    let mut clk = st.alloc_zeros::<u64>(T * NPOS).map_err(e).unwrap();
    let mut gts = st.alloc_zeros::<u64>(T * NPOS).map_err(e).unwrap();
    let mut abortf = st.alloc_zeros::<i32>(1).map_err(e).unwrap();
    let mut placed = st.alloc_zeros::<u32>(n_sm).map_err(e).unwrap();
    let (np, cc, tt, e1, e2) = (NPOS as u32, C as u32, T as u32, arm.e1 as u32, arm.e2 as u32);
    let t0 = std::time::Instant::now();
    {
        let mut b = st.launch_builder(&f);
        b.arg(&pos_d).arg(&prog_d).arg(&blk_d).arg(&mut claim).arg(&mut psi).arg(&mut pubb).arg(&mut key).arg(&mut rec).arg(&mut clk).arg(&mut gts)
            .arg(&mut abortf).arg(&np).arg(&cc).arg(&tt).arg(&e1).arg(&e2).arg(&c).arg(&s).arg(&plant).arg(&mut placed);
        unsafe { b.launch(LaunchConfig { grid_dim: (n_sm as u32, 1, 1), block_dim: (1024, 1, 1), shared_mem_bytes: 0 }) }.map_err(e).unwrap();
    }
    let g = st.memcpy_dtov(&rec).map_err(e).unwrap();
    let secs = t0.elapsed().as_secs_f64();
    let gpsi = st.memcpy_dtov(&psi).map_err(e).unwrap();
    let clkv = st.memcpy_dtov(&clk).map_err(e).unwrap();
    let gtsv = st.memcpy_dtov(&gts).map_err(e).unwrap();
    let ab = st.memcpy_dtov(&abortf).map_err(e).unwrap()[0];
    let plc = st.memcpy_dtov(&placed).map_err(e).unwrap();
    let placed_n = (0..n_sm).filter(|&sm| pos_of_sm[sm] >= 0 && plc[sm] > 0).count();
    if ab != 0 { println!("arm {name}: ABORTED by position {} (a wait passed the cap): the capture is void", ab - 1); std::process::exit(3); }
    let tw = twin(&arm, c, s, src);
    let rf = referee(name, c, s, src);
    // gates
    let (dw, da) = (bits_differ(&g, &tw.rec), bits_differ(&gpsi, &tw.psi));
    let inside = |r: &[f64], t: usize| r[t * NCELL..(t + 1) * NCELL].iter().sum::<f64>();
    let norm_twin = (0..T).map(|t| (inside(&tw.rec, t) + tw.left[t] + tw.right[t] - 1.0).abs()).fold(0f64, f64::max);
    let norm_card = (0..T).map(|t| (inside(&g, t) + tw.left[t] + tw.right[t] - 1.0).abs()).fold(0f64, f64::max);
    let (hc, lc, hr) = (hard(&g), low(&g), hard(&rf.rec));
    let (mut up, mut dn, mut cone) = (src, src, 0usize);
    for t in 0..T { let r = arm.reach(arm.phase(t)); up = (up + r).min(NCELL - 1); dn = dn.saturating_sub(r); if hc[t] > up || lc[t] < dn { cone += 1; } }
    let dfront = (0..T).filter(|&t| hc[t] != hr[t]).count();
    let echo = arm.e1 < T;
    let back = g[(arm.e2 - 1) * NCELL + src];
    let arr = arrival(&hc);
    // the chip's own time: cycles a tick of the first position (never in a block) and of the last, and to the arrival
    let tick_of = |p: usize, t1: usize| -> f64 { let mut v: Vec<f64> = (1..t1.max(2)).map(|t| (clkv[t * NPOS + p] - clkv[(t - 1) * NPOS + p]) as f64).collect(); v.sort_by(|a, b| a.partial_cmp(b).unwrap()); v[v.len() / 2] };
    let t_end = arr.unwrap_or(T - 1);
    let (tick_first, tick_last) = (tick_of(0, t_end), tick_of(NPOS - 1, t_end));
    let cyc_arr = arr.map(|t| clkv[t * NPOS + NPOS - 1] - clkv[NPOS - 1]);
    // the plants' in-sector counts, on the twin: ticks at which the cells the plant acts on carry weight
    let wall = arm.p0 * C;
    let sector = match plant {
        12 | 13 => (0..T).filter(|&t| wall < NCELL && (tw.rec[t * NCELL + wall] != 0.0 || tw.rec[t * NCELL + wall + 1] != 0.0)).count(),
        14 | 18 | 19 => arm.e2 - arm.e1,
        15 => (arm.e1..arm.e2).filter(|&t| tw.rec[t * NCELL + wall] != 0.0 || tw.rec[t * NCELL + wall + 1] != 0.0).count(),
        _ => 0 };
    let g_bits = dw == 0 && da == 0;
    let g_norm = norm_twin <= 1e-12 && norm_card <= 1e-12;
    let g_placed = placed_n == NPOS;
    let g_cone = cone == 0;
    let g_front = dfront == 0;
    let g_return = !echo || (back - 1.0).abs() <= 1e-12;
    println!("arm {name} source {src} plant {plant}: placed {placed_n} of {NPOS}; card {secs:.3} s");
    println!("  G-D-BITS {} ({dw} weights, {da} amplitudes differ from the twin)", if g_bits { "ok" } else { "RED" });
    println!("  G-D-NORM {} (twin within {norm_twin:.2e} of 1; card's record with the twin's ends within {norm_card:.2e})", if g_norm { "ok" } else { "RED" });
    println!("  G-D-PLACED {}; G-D-CONE {} ({cone} ticks outside); G-D-FRONT {} ({dfront} ticks differ from the referee)", if g_placed { "ok" } else { "RED" }, if g_cone { "ok" } else { "RED" }, if g_front { "ok" } else { "RED" });
    if echo { println!("  G-E-RETURN {}: the weight at cell {src} after tick {} is 1 - {:.3e}", if g_return { "ok" } else { "RED" }, arm.e2 - 1, 1.0 - back); }
    println!("  reads: arrival tick {:?}; weight gone through the right end after the last tick {:.6e}; furthest cell ever reached {}", arr, tw.right[T - 1], hc.iter().max().unwrap());
    println!("  the chip's time: a tick of position 0 {tick_first:.0} cycles, of position {} {tick_last:.0} cycles; first tick to arrival {:?} cycles", NPOS - 1, cyc_arr);
    if plant != 0 { println!("  plant {plant}: in-sector count {sector}"); }
    let json = format!("{{\"arm\":\"{name}\",\"source\":{src},\"plant\":{plant},\"placed\":{placed_n},\"card_s\":{secs:.4},\"bits_weights\":{dw},\"bits_amplitudes\":{da},\"norm_twin\":{norm_twin:e},\"norm_card\":{norm_card:e},\"cone_ticks\":{cone},\"front_ticks\":{dfront},\"echo\":{echo},\"back\":{back:e},\"one_minus_back\":{:e},\"arrival\":{},\"gone_right\":{:e},\"furthest\":{},\"tick_first\":{tick_first},\"tick_last\":{tick_last},\"cycles_to_arrival\":{},\"sector\":{sector},\"gates\":{{\"bits\":{g_bits},\"norm\":{g_norm},\"placed\":{g_placed},\"cone\":{g_cone},\"front\":{g_front},\"return\":{g_return}}}}}\n",
        1.0 - back, arr.map(|x| x as i64).unwrap_or(-1), tw.right[T - 1], hc.iter().max().unwrap(), cyc_arr.map(|x| x as i64).unwrap_or(-1));
    std::fs::write(format!("{stem}.json"), json).unwrap();
    let mut fo = std::fs::File::create(format!("{stem}.clk")).unwrap();
    for v in &clkv { fo.write_all(&v.to_le_bytes()).unwrap(); }
    let mut fg = std::fs::File::create(format!("{stem}.gts")).unwrap();
    for v in &gtsv { fg.write_all(&v.to_le_bytes()).unwrap(); }
    let all = g_bits && g_norm && g_placed && g_cone && g_front && g_return;
    std::process::exit(if all { 0 } else { 1 });
}
