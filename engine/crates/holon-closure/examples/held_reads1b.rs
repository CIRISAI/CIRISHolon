//! HELD-READS-1B: the set of places at which each free mode of the diagonal read is held.
//! Stake: conformance/omega/HELD_READS1B_STAKE.md. No new arithmetic: `survey_free` only.
use holon_closure::held_reads::{beat_period, mode_k, mode_m, read_axes, survey_free, group_velocity_beat};
use std::collections::BTreeMap;

/// Three-point F at places 0..14, from HELD_READS1_RUN.txt.
const F: [f64; 15] = [0.0, 0.066104, 0.132209, 0.201126, 0.267230, 0.333334, 0.399437, 0.465541, 0.534458, 0.600562, 0.666666, 0.732770, 0.798875, 0.867791, 0.933896];

fn main() {
    let l = 32usize;
    let n = read_axes()[3].1;
    let places: Vec<f64> = (0..15).map(|p| p as f64).collect();
    let t = survey_free(l, &[n], &places, 4);
    let counts: Vec<usize> = t.free[0].iter().map(|v| v.len()).collect();
    let mut sets: BTreeMap<u32, Vec<usize>> = BTreeMap::new();
    for (p, v) in t.free[0].iter().enumerate() {
        for &m in v {
            sets.entry(m).or_default().push(p);
        }
    }
    let single: Vec<usize> = (0..15).map(|p| sets.values().filter(|s| s.len() == 1 && s[0] == p).count()).collect();
    let gate = counts == [0, 12, 20, 20, 12, 0, 12, 20, 20, 12, 0, 12, 20, 20, 12] && sets.len() == 108 && single == [0, 0, 8, 2, 2, 0, 0, 8, 2, 2, 0, 0, 8, 2, 2];
    println!("G-1B counts {:?}; distinct {}; one-place {:?}: {}", counts, sets.len(), single, if gate { "green" } else { "RED" });
    if !gate {
        println!("BRANCH: instrument fault, nothing is read");
        return;
    }
    let mut by_set: BTreeMap<Vec<usize>, Vec<u32>> = BTreeMap::new();
    for (m, s) in &sets {
        by_set.entry(s.clone()).or_default().push(*m);
    }
    println!("place set            | modes | beat periods      | speeds |v|          | F at the places");
    let (mut q1, mut q3) = (true, true);
    let mut sizes: BTreeMap<usize, usize> = BTreeMap::new();
    for (s, ms) in &by_set {
        let frames: std::collections::BTreeSet<usize> = s.iter().map(|p| p / 5).collect();
        if frames.len() > 1 {
            q1 = false;
        }
        if s.windows(2).any(|w| w[1] != w[0] + 1) {
            q3 = false;
        }
        *sizes.entry(s.len()).or_insert(0) += ms.len();
        let mut per: BTreeMap<usize, usize> = BTreeMap::new();
        let (mut vlo, mut vhi) = (f64::INFINITY, 0f64);
        for &m in ms {
            *per.entry(beat_period(mode_m(m as usize, l))).or_insert(0) += 1;
            let v = group_velocity_beat(mode_k(m as usize, l));
            let a = (v[0] * v[0] + v[1] * v[1] + v[2] * v[2]).sqrt();
            vlo = vlo.min(a);
            vhi = vhi.max(a);
        }
        let fs: Vec<String> = s.iter().map(|&p| format!("{:.6}", F[p])).collect();
        println!("{:20} | {:5} | {:17} | {:.6}..{:.6} | {}", format!("{:?}", s), ms.len(), format!("{:?}", per), vlo, vhi, fs.join(", "));
    }
    println!("modes by number of places: {:?}", sizes);
    println!("Q1 every set inside one frame: {}", if q1 { "MET" } else { "NOT MET" });
    let q2 = sizes.get(&2) == Some(&60) && sizes.get(&3) == Some(&12) && sizes.keys().all(|k| *k <= 3);
    println!("Q2 60 at two places and 12 at three: {}", if q2 { "MET" } else { "NOT MET" });
    println!("Q3 every set a run of adjacent places: {}", if q3 { "MET" } else { "NOT MET" });
    println!("BRANCH: {}", if q1 { "One-place only matter (Q1 holds)" } else { "Across frames" });
}
