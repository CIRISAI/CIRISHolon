//! SIXTEEN-FORCED-1 (campaign 137): the second weak bit and the parity of the sixteen, from the walk.
//! Bits x in {0,1} stand for signs 2x-1 (bit 1 = sign +1; NOT frame_sixteen.rs's encoding). Words (s1,s2,s3,w1,w2);
//! 6Q = 3 w1 + (s1+s2+s3), 6T3 = 3 (w1 - w2)/2, 6Y = 6Q - 6T3, in signs. Exact integers throughout.
use holon_unify::generations::*;
type W = [i64; 5];
fn sg(b: bool) -> i64 { if b { 1 } else { -1 } }
fn qty(w: &W) -> (i64, i64, i64) { let q6 = 3 * w[3] + w[0] + w[1] + w[2]; let t6 = 3 * (w[3] - w[4]) / 2; (q6, t6, q6 - t6) }
fn multiset(ws: &[W]) -> Vec<(i64, i64)> { let mut v: Vec<(i64, i64)> = ws.iter().map(|w| { let (_, t, y) = qty(w); (t, y) }).collect(); v.sort(); v }
fn anomalies_zero(ws: &[W]) -> bool {
    let ys: Vec<i64> = ws.iter().map(|w| qty(w).2).collect();
    let s1: i64 = ys.iter().sum(); let s3: i64 = ys.iter().map(|y| y * y * y).sum();
    let dbl: i64 = ws.iter().filter(|w| qty(w).1 != 0).map(|w| qty(w).2).sum();
    let col: i64 = ws.iter().filter(|w| !(w[0] == w[1] && w[1] == w[2])).map(|w| qty(w).2).sum();
    s1 == 0 && s3 == 0 && dbl == 0 && col == 0
}
fn main() {
    // the generation: five signs, even parity (product +1)
    let mut gen = Vec::new();
    for m in 0..32u32 { let w: W = std::array::from_fn(|i| if m >> i & 1 == 1 { 1 } else { -1 }); if w.iter().product::<i64>() == 1 { gen.push(w); } }
    let want = multiset(&gen);
    println!("generation (6 T3, 6 Y): {:?}; anomaly sums zero: {}", want, anomalies_zero(&gen));
    // the walk's nodes
    for (name, step) in [("split walk of the record, order (1,2,3)", Step::Split([0, 1, 2])), ("symmetric Cayley step", Step::Cayley)] {
        let nd = nodes(step);
        let par_ok = nd.iter().all(|x| x.eps_pi == (x.corner.iter().filter(|&&c| c).count() % 2 == 1));
        println!("\n== {name}: {} nodes; quasi-energy pi exactly at odd corner parity: {par_ok}", nd.len());
        for x in &nd { println!("  corner {:?} eps_pi {} chi {}", x.corner.map(|c| c as u8), x.eps_pi, x.chi); }
        // states (node k, beat b); s = corner, w1 = b; w2 any function of the 16 states
        let st: Vec<(usize, bool)> = (0..nd.len()).flat_map(|k| [(k, false), (k, true)]).collect();
        let mut pass = Vec::new();
        for f in 0..(1u32 << st.len()) {
            let ws: Vec<W> = st.iter().enumerate().map(|(i, &(k, b))| { let c = nd[k].corner; [sg(c[0]), sg(c[1]), sg(c[2]), sg(b), sg(f >> i & 1 == 1)] }).collect();
            if multiset(&ws) == want { pass.push((f, anomalies_zero(&ws))); }
        }
        println!("  of all 2^16 = 65,536 functions w2 of the state, passing P2 (one generation's (T3, Y)): {}", pass.len());
        let hyp: u32 = st.iter().enumerate().map(|(i, &(k, b))| ((!(b ^ nd[k].eps_pi)) as u32) << i).sum();
        let anti: u32 = st.iter().enumerate().map(|(i, &(k, b))| ((b ^ nd[k].eps_pi) as u32) << i).sum();
        let k3: u32 = st.iter().enumerate().map(|(i, &(k, b))| ((!(b ^ (nd[k].chi > 0))) as u32) << i).sum();
        let k1: u32 = st.iter().enumerate().map(|(i, &(_, b))| (b as u32) << i).sum();
        for (f, an) in &pass { println!("  passing w2: {:#06x}; anomalies zero {an}; is NOT(b XOR quasi-energy): {}", f, *f == hyp); }
        for (lab, f) in [("K1 w2 = b", k1), ("K2 w2 = b XOR quasi-energy (odd parity)", anti), ("K3 w2 = NOT(b XOR chirality)", k3)] {
            println!("  plant {lab}: passes P2 {}", pass.iter().any(|p| p.0 == f));
        }
    }
    // T-ID: colour bits a signed permutation of the corner bits, w1 = b or NOT b; does the walk's charge (P4) select?
    let nd = nodes(Step::Split([0, 1, 2]));
    let perms = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
    let (mut any_w2, mut with_p4) = (0, 0);
    for p in perms { for flips in 0..8u32 { for nb in [false, true] {
        let st: Vec<(usize, bool)> = (0..8).flat_map(|k| [(k, false), (k, true)]).collect();
        let s_of = |k: usize| -> [bool; 3] { let c = nd[k].corner; std::array::from_fn(|i| c[p[i]] ^ (flips >> i & 1 == 1)) };
        // P4: Q of each state equals the walk's read-moment charge b + |n|/3 - 1 (6Q = 6b + 2|n| - 6)
        let p4 = st.iter().all(|&(k, b)| { let s = s_of(k); let w1 = b ^ nb; let q6 = 3 * sg(w1) + s.iter().map(|&x| sg(x)).sum::<i64>(); q6 == 6 * (b as i64) + 2 * nd[k].corner.iter().filter(|&&c| c).count() as i64 - 6 });
        let mut ok = false;
        for f in 0..(1u32 << 16) { let ws: Vec<W> = st.iter().enumerate().map(|(i, &(k, b))| { let s = s_of(k); [sg(s[0]), sg(s[1]), sg(s[2]), sg(b ^ nb), sg(f >> i & 1 == 1)] }).collect(); if multiset(&ws) == want { ok = true; break; } }
        if ok { any_w2 += 1; if p4 { with_p4 += 1; } }
    } } }
    println!("\n== T-ID: 6 x 8 x 2 = 96 identifications; with some w2 passing P2: {any_w2}; of those also meeting the walk's charges (P4): {with_p4}");
}
