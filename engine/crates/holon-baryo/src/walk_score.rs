//! OVERSHOOT-1 scorer in Rust: the rules of `conformance/baryo/OVERSHOOT1_PREREG.md` (S1 to S7, the gate G with (a) to (e),
//! the first-match branches), a port of `conformance/baryo/overshoot1/score.py` (the frozen Python form that scored run 1).
//! The walk's numbers come from [`crate::walk`]; the bands are the frozen ones, read from `tables.json` (and recomputable
//! from the banked curves with [`bands_from_banked`]); the instrument's numbers come from the JSON lines `overshoot1_run` writes.
use crate::json::{parse, Json};
use crate::walk::*;

pub const TH: f64 = 0.01;
pub const GATE_PTS: [(f64, f64); 2] = [(10.0, 0.5), (30.0, 0.3)];
pub const GATE_RATIO: f64 = 0.01;
pub const GATE_KAPPA: f64 = 1.25;
pub const GATE_TR0: f64 = 1e-8;

/// The frozen bands (twice the worst retrodiction residual, and so on; see the prereg).
#[derive(Clone, Copy, Debug)]
pub struct Bands {
    pub ratio: f64,
    pub kappa_factor: f64,
    pub shift: f64,
    pub spread_pts: f64,
}

/// Read the bands from `tables.json`.
pub fn bands_from_tables(j: &Json) -> Bands {
    Bands { ratio: j.n("band_ratio"), kappa_factor: j.n("band_kappa_factor"), shift: j.n("band_shift"), spread_pts: j.n("band_spread_pts") }
}

/// Recompute the bands from T5's banked curves and the walk (the rule, as `bands_and_tables.py`): `frames_washout`, `retrodiction`, the
/// six banked curves with `K <= 30`.
pub fn bands_from_banked(frames: &Json, retro: &Json) -> Bands {
    let fr = frames.arr().unwrap();
    let rt = retro.arr().unwrap();
    let (mut worst, mut lnk, mut shift): (f64, f64, f64) = (0.0, 0.0, 0.0);
    let mut spreads: Vec<(f64, f64)> = Vec::new();
    for kk in [10.0, 30.0] {
        let (mut w, mut b): (Vec<f64>, Vec<f64>) = (Vec::new(), Vec::new());
        let s = source(kk);
        let ec = edges_clock(&s, 0.0);
        for ps in [0.5, 0.3, 0.15] {
            let row = fr.iter().find(|r| r.n("K") == kk && r.n("p") == ps).unwrap();
            let rr = rt.iter().find(|r| r.n("K") == kk && r.n("p") == ps).unwrap();
            let banked = row.n("banked");
            let a = pk(&s, ps, &ec);
            let h = pk(&s, ps, &edges_clock(&s, 0.5));
            worst = worst.max((a.peak_over_tr0 / banked - 1.0).abs());
            shift = shift.max((h.peak_over_tr0 / a.peak_over_tr0 - 1.0).abs());
            if rr.n("banked_peak_ratio_refined") - 1.0 >= TH {
                lnk = lnk.max((a.kappa_peak / rr.n("banked_kappa_refined")).ln().abs());
            }
            w.push(a.peak_over_tr0);
            b.push(banked);
        }
        spreads.push((spread_pct(&w), spread_pct(&b)));
    }
    let sd = spreads.iter().map(|(a, b)| (a - b).abs()).fold(0.0, f64::max);
    Bands { ratio: 2.0 * worst, kappa_factor: (2.0 * lnk).exp(), shift: 2.0 * shift, spread_pts: 2.0 * sd }
}

/// `100 (max - min) / mean`.
pub fn spread_pct(v: &[f64]) -> f64 {
    let mx = v.iter().cloned().fold(f64::MIN, f64::max);
    let mn = v.iter().cloned().fold(f64::MAX, f64::min);
    let mean = v.iter().sum::<f64>() / (v.len() as f64);
    100.0 * (mx - mn) / mean
}

/// MET at or below `lo_met`, KILL at or above `hi_kill`, else BETWEEN.
pub fn cls(n: usize, lo_met: usize, hi_kill: usize) -> &'static str {
    if n <= lo_met {
        "MET"
    } else if n >= hi_kill {
        "KILL"
    } else {
        "BETWEEN"
    }
}

/// S5 from the smaller miss count of the two plants: MET at 3 or more, KILL at 1 or fewer.
pub fn s5_class(n: usize) -> &'static str {
    if n >= 3 {
        "MET"
    } else if n <= 1 {
        "KILL"
    } else {
        "BETWEEN"
    }
}

/// S6: MET up to the band, KILL above twice the band.
pub fn s6_class(d6: f64, bd: f64) -> &'static str {
    if d6 <= bd {
        "MET"
    } else if d6 > 2.0 * bd {
        "KILL"
    } else {
        "BETWEEN"
    }
}

/// The ordered first-match branch, `s` = verdicts of S1..S7.
pub fn branch(gate_pass: bool, s: &[&str; 7]) -> &'static str {
    if !gate_pass {
        "void"
    } else if s[0] == "KILL" {
        "walk_killed_S1"
    } else if s[1] == "KILL" {
        "walk_killed_S2"
    } else if s[2] == "KILL" {
        "walk_killed_S3"
    } else if s[4] == "KILL" {
        "count_not_clock"
    } else if s[3] == "KILL" {
        "clock_not_nearest"
    } else if s[5] == "KILL" {
        "spread_killed"
    } else if s[6] == "KILL" {
        "phase_fragile"
    } else if s.iter().all(|&v| v == "MET") {
        "pass"
    } else {
        "partial"
    }
}

/// One instrument curve read the study's way.
#[derive(Clone, Debug)]
pub struct InstReading {
    pub peak: f64,
    pub kappa: f64,
    pub os: f64,
    pub est: f64,
    pub tr0: f64,
}

/// The instrument's file: curves and no-washout plants keyed by `(K, p)`.
pub struct InstFile {
    pub curves: Vec<((f64, f64), Json)>,
    pub nowash: Vec<((f64, f64), Json)>,
}

pub fn load_instrument(text: &str) -> InstFile {
    let mut f = InstFile { curves: Vec::new(), nowash: Vec::new() };
    for ln in text.lines() {
        if ln.trim().is_empty() {
            continue;
        }
        let d = parse(ln).unwrap();
        let key = (d.n("K"), d.n("p"));
        if d.get("type").unwrap().str().unwrap() == "curve" {
            f.curves.push((key, d));
        } else {
            f.nowash.push((key, d));
        }
    }
    f
}

fn pair(x: &Json) -> (f64, f64) {
    let a = x.arr().unwrap();
    (a[0].num().unwrap(), a[1].num().unwrap())
}

/// Peak, kappa, overshoot (refined peak over the `kappa = 1e4` value, minus 1), the worst own estimate, and `Tr(0)`.
pub fn reading(d: &Json) -> InstReading {
    let kg = kgrid();
    let kap: Vec<f64> = d.get("kappa").unwrap().arr().unwrap().iter().map(|x| x.num().unwrap()).collect();
    assert_eq!(kap.len(), kg.len(), "kappa grid length");
    for i in 0..kg.len() {
        assert!((kap[i] / kg[i] - 1.0).abs() <= 1e-9, "kappa grid is not the committed 121-point grid");
    }
    let (t0, e0) = pair(d.get("tr0").unwrap());
    let trs: Vec<(f64, f64)> = d.get("tr").unwrap().arr().unwrap().iter().map(pair).collect();
    let r: Vec<f64> = trs.iter().map(|x| x.0 / t0).collect();
    let lk: Vec<f64> = kg.iter().map(|x| x.ln()).collect();
    let (kp, rp, _) = peak(&lk, &r);
    let mut est = e0 / t0.abs();
    for x in &trs {
        est = est.max(x.1 / x.0.abs());
    }
    InstReading { peak: rp, kappa: kp, os: rp / r[r.len() - 1] - 1.0, est, tr0: t0 }
}

/// The scored run: every count, verdict, gate row and the branch.
pub struct Scored {
    pub gate_rows: Vec<(String, bool)>,
    pub gate: bool,
    pub counts: String,
    pub verdicts: [&'static str; 7],
    pub branch: &'static str,
    pub kills: Vec<&'static str>,
    pub lines: Vec<String>,
}

/// Banked inputs of gate (d): `(K, p) -> (banked Tr_peak/Tr0, banked kappa, banked Tr0)`.
pub fn banked_gate(frames: &Json, retro: &Json, arms: &Json) -> Vec<((f64, f64), (f64, f64, f64))> {
    GATE_PTS
        .iter()
        .map(|&(k, p)| {
            let f = frames.arr().unwrap().iter().find(|r| r.n("K") == k && r.n("p") == p).unwrap();
            let r = retro.arr().unwrap().iter().find(|r| r.n("K") == k && r.n("p") == p).unwrap();
            let a = arms.get("curves").unwrap().arr().unwrap().iter().find(|r| r.n("K") == k && r.n("p") == p).unwrap();
            ((k, p), (f.n("banked"), r.n("banked_kappa_refined"), a.n("Tr0")))
        })
        .collect()
}

/// Score an instrument file against the Rust walk's predictions.
pub fn score(file: &InstFile, preds: &[(&'static str, Prediction)], bands: Bands, gate_banked: &[((f64, f64), (f64, f64, f64))]) -> Scored {
    let find = |k: (f64, f64)| file.curves.iter().find(|(kk, _)| *kk == k).map(|(_, d)| d);
    let mut lines: Vec<String> = Vec::new();
    // (e) every point present
    let mut missing: Vec<(f64, f64)> = Vec::new();
    for (_, pr) in preds {
        if find((pr.k, pr.p)).is_none() {
            missing.push((pr.k, pr.p));
        }
    }
    for (k, _) in gate_banked {
        if find(*k).is_none() {
            missing.push(*k);
        }
    }
    if !missing.is_empty() {
        lines.push(format!("gate: fail (curves missing from the instrument file: {:?})", missing));
        lines.push("BRANCH: void".to_string());
        return Scored { gate_rows: vec![("every point present".to_string(), false)], gate: false, counts: String::new(), verdicts: ["", "", "", "", "", "", ""], branch: "void", kills: vec![], lines };
    }
    let reads: Vec<((f64, f64), InstReading)> = file.curves.iter().map(|(k, d)| (*k, reading(d))).collect();
    let rd = |k: (f64, f64)| reads.iter().find(|(kk, _)| *kk == k).map(|(_, r)| r.clone()).unwrap();
    let set_of = |name: &str| -> Vec<&Prediction> { preds.iter().filter(|(s, _)| *s == name).map(|(_, p)| p).collect() };
    let (pp, sp, ck) = (set_of("primary"), set_of("spread"), set_of("check"));
    let check_keys: Vec<(f64, f64)> = ck.iter().map(|p| (p.k, p.p)).collect();
    let o: Vec<&&Prediction> = pp.iter().filter(|p| p.clock.overshoot >= TH).collect();

    // gate
    let mut g: Vec<(String, bool)> = Vec::new();
    let worst_est = reads.iter().filter(|(k, _)| !check_keys.contains(k)).map(|(_, r)| r.est).fold(0.0, f64::max);
    g.push(("self-estimate <= 1e-9 on every trace except the check points".to_string(), worst_est <= 1e-9));
    let tr0_ok = pp.iter().chain(sp.iter()).all(|p| (rd((p.k, p.p)).tr0 / p.clock.tr0 - 1.0).abs() <= 3e-3);
    g.push(("instrument Tr(0) within 3e-3 of the walk quadrature (primary and spread)".to_string(), tr0_ok));
    let mut nwok: Vec<bool> = Vec::new();
    for (_, d) in &file.nowash {
        let t0 = pair(d.get("tr0").unwrap()).0;
        let m = d.get("tr").unwrap().arr().unwrap().iter().map(|x| (pair(x).0 / t0 - 1.0).abs()).fold(0.0, f64::max);
        nwok.push(m <= 1e-8);
    }
    g.push(("washout-off plant: kappa-independent to 1e-8 at both points (and both present)".to_string(), file.nowash.len() == 2 && nwok.iter().all(|&b| b)));
    let mut gd: Vec<String> = Vec::new();
    for (k, (bk, bkap, bt0)) in gate_banked {
        let r = rd(*k);
        let ok = (r.peak / bk - 1.0).abs() <= GATE_RATIO && (1.0 / GATE_KAPPA <= r.kappa / bkap && r.kappa / bkap <= GATE_KAPPA) && (r.tr0 / bt0 - 1.0).abs() <= GATE_TR0;
        gd.push(format!("({:?}: ratio {:.6} banked {:.6} kappa {:.4} banked {:.4} Tr0 rel {:.1e})", k, r.peak, bk, r.kappa, bkap, r.tr0 / bt0 - 1.0));
        g.push((format!("runner reproduces the banked peak at (K, p) = {:?}: ratio 1 %, kappa x1.25, Tr(0) 1e-8", k), ok));
    }
    let gate = g.iter().all(|x| x.1);
    lines.push(format!("gate (d) readings: {}", gd.join(" ")));
    lines.push(format!("gate: {} {:?}", if gate { "pass" } else { "fail" }, g));

    // stakes
    let n1 = o.iter().filter(|p| (p.clock.peak_over_tr0 / rd((p.k, p.p)).peak - 1.0).abs() > bands.ratio).count();
    let n2 = o.iter().filter(|p| {
        let i = rd((p.k, p.p));
        let q = p.clock.kappa_peak / i.kappa;
        i.os < TH || !(1.0 / bands.kappa_factor <= q && q <= bands.kappa_factor)
    }).count();
    let n3 = pp.iter().filter(|p| (p.clock.overshoot >= TH) != (rd((p.k, p.p)).os >= TH)).count();
    let (mut n4, mut pairs) = (0usize, 0usize);
    for p in &pp {
        let t = rd((p.k, p.p)).peak;
        for alt in [&p.hubble, &p.uniform] {
            if (alt.peak_over_tr0 / p.clock.peak_over_tr0 - 1.0).abs() < 0.04 {
                continue;
            }
            pairs += 1;
            if !((p.clock.peak_over_tr0 / t - 1.0).abs() + 0.02 <= (alt.peak_over_tr0 / t - 1.0).abs()) {
                n4 += 1;
            }
        }
    }
    let n5w = pp.iter().filter(|p| (p.wrong.peak_over_tr0 / rd((p.k, p.p)).peak - 1.0).abs() > bands.ratio).count();
    let n5g = pp.iter().filter(|p| (p.gclock.peak_over_tr0 / rd((p.k, p.p)).peak - 1.0).abs() > bands.ratio).count();
    let n5 = n5w.min(n5g);
    let vi: Vec<f64> = sp.iter().map(|p| rd((p.k, p.p)).peak).collect();
    let vw: Vec<f64> = sp.iter().map(|p| p.clock.peak_over_tr0).collect();
    let (sp_i, sp_w) = (spread_pct(&vi), spread_pct(&vw));
    let d6 = (sp_i - sp_w).abs();
    let n7 = pp.iter().filter(|p| p.shift_effect.abs() > bands.shift).count();
    let verdicts: [&'static str; 7] = [cls(n1, 0, 2), cls(n2, 0, 2), cls(n3, 0, 2), cls(n4, 0, 3), s5_class(n5), s6_class(d6, bands.spread_pts), cls(n7, 0, 2)];
    let counts = format!(
        "S1 ratio misses on O ({} points): {} | S2 kappa misses: {} | S3 wrong calls ({}): {} | S4 not-won {} of {} pairs | S5 misses ({} points) ln-z plant {}, g-clock plant {}, min {} | S6 spread inst {:.2}% walk {:.2}% d6 {:.2} | S7 shift points over band: {}",
        o.len(), n1, n2, pp.len(), n3, n4, pairs, pp.len(), n5w, n5g, n5, sp_i, sp_w, d6, n7
    );
    lines.push(counts.clone());
    lines.push(format!("S1={} S2={} S3={} S4={} S5={} S6={} S7={}", verdicts[0], verdicts[1], verdicts[2], verdicts[3], verdicts[4], verdicts[5], verdicts[6]));
    let b = branch(gate, &verdicts);
    let names = ["S1", "S2", "S3", "S5", "S4", "S6", "S7"];
    let idx = [0usize, 1, 2, 4, 3, 5, 6];
    let kills: Vec<&'static str> = (0..7).filter(|&i| verdicts[idx[i]] == "KILL").map(|i| names[i]).collect();
    lines.push(format!("BRANCH: {} | every KILL present: {:?}", b, kills));
    for p in &pp {
        let i = rd((p.k, p.p));
        lines.push(format!(
            "point K={} p={:.2} instrument peak {:.4} kappa_peak {:.4} overshoot {:.4} | clock {:.4} kappa {:.4} os {:.4} | hubble {:.4} unit-z {:.4} ln-z {:.4} g-clock {:.4}",
            p.k, p.p, i.peak, i.kappa, i.os, p.clock.peak_over_tr0, p.clock.kappa_peak, p.clock.overshoot, p.hubble.peak_over_tr0, p.uniform.peak_over_tr0, p.wrong.peak_over_tr0, p.gclock.peak_over_tr0
        ));
    }
    for p in &ck {
        let i = rd((p.k, p.p));
        lines.push(format!("check (reported only, no verdict) K={} p={:.2} walk {:.3} instrument {:.3} own estimate {:.1e}", p.k, p.p, p.clock.peak_over_tr0, i.peak, i.est));
    }
    Scored { gate_rows: g, gate, counts, verdicts, branch: b, kills, lines }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn classes_have_exactly_the_frozen_edges() {
        assert_eq!(cls(0, 0, 2), "MET");
        assert_eq!(cls(1, 0, 2), "BETWEEN");
        assert_eq!(cls(2, 0, 2), "KILL");
        assert_eq!(cls(2, 0, 3), "BETWEEN");
        assert_eq!(cls(3, 0, 3), "KILL");
        assert_eq!(s5_class(3), "MET");
        assert_eq!(s5_class(2), "BETWEEN");
        assert_eq!(s5_class(1), "KILL");
        assert_eq!(s6_class(7.875, 7.875), "MET");
        assert_eq!(s6_class(10.0, 7.875), "BETWEEN");
        assert_eq!(s6_class(15.75, 7.875), "BETWEEN");
        assert_eq!(s6_class(15.76, 7.875), "KILL");
    }

    #[test]
    fn branch_order_names_every_kill_and_never_lets_partial_swallow_one() {
        let all = ["MET"; 7];
        assert_eq!(branch(true, &all), "pass");
        assert_eq!(branch(false, &all), "void");
        let mut s = all;
        s[3] = "KILL";
        assert_eq!(branch(true, &s), "clock_not_nearest");
        let mut s = all;
        s[5] = "KILL";
        assert_eq!(branch(true, &s), "spread_killed");
        let mut s = all;
        s[6] = "KILL";
        assert_eq!(branch(true, &s), "phase_fragile");
        let mut s = all;
        s[4] = "KILL";
        s[0] = "KILL";
        assert_eq!(branch(true, &s), "walk_killed_S1", "a walk kill is not hidden by count-not-clock");
        let mut s = all;
        s[4] = "KILL";
        assert_eq!(branch(true, &s), "count_not_clock");
        let mut s = all;
        s[3] = "BETWEEN";
        assert_eq!(branch(true, &s), "partial");
        // every one of the 3^7 outcomes with a KILL enters a branch other than pass or partial
        for code in 0..3usize.pow(7) {
            let mut c = code;
            let mut s = ["MET"; 7];
            for i in 0..7 {
                s[i] = ["MET", "BETWEEN", "KILL"][c % 3];
                c /= 3;
            }
            let b = branch(true, &s);
            if s.iter().any(|&v| v == "KILL") {
                assert!(b != "pass" && b != "partial", "{:?} -> {}", s, b);
            }
        }
    }

    #[test]
    fn spread_is_max_minus_min_over_mean() {
        assert!((spread_pct(&[1.0, 2.0, 3.0]) - 100.0).abs() < 1e-12);
    }

    #[test]
    fn a_walk_file_scores_pass_and_the_hubble_walk_is_killed() {
        // the instrument file written from the clock walk itself: every stake MET, branch pass (gate (d) fed the walk's own numbers)
        let kg = kgrid();
        let mk = |key: (f64, f64), set: &str, edges_of: &dyn Fn(&Source) -> Vec<f64>, rescale_to: Option<(f64, f64)>| -> String {
            let s = source(key.0);
            let e = edges_of(&s);
            let (t0, _) = limits(&s, key.1);
            let tr = walk(&s, key.1, &kg, &e, Order::Sym, true, true);
            let (mut t0v, mut trv) = (t0, tr.clone());
            if let Some((bk, bt0)) = rescale_to {
                let r: Vec<f64> = tr.iter().map(|x| x / t0).collect();
                let rm = r.iter().cloned().fold(f64::MIN, f64::max);
                trv = r.iter().map(|x| (1.0 + (x - 1.0) * (bk - 1.0) / (rm - 1.0)) * bt0).collect();
                t0v = bt0;
            }
            format!(
                "{{\"type\":\"curve\",\"set\":\"{}\",\"K\":{:?},\"p\":{:?},\"tr0\":[{:e},0.0],\"kappa\":[{}],\"tr\":[{}]}}",
                set, key.0, key.1, t0v,
                kg.iter().map(|x| format!("{:e}", x)).collect::<Vec<_>>().join(","),
                trv.iter().map(|x| format!("[{:e},0.0]", x)).collect::<Vec<_>>().join(",")
            )
        };
        let nowash = |key: (f64, f64)| -> String {
            let s = source(key.0);
            let (t0, _) = limits(&s, key.1);
            format!(
                "{{\"type\":\"nowashout\",\"set\":\"plant\",\"K\":{:?},\"p\":{:?},\"tr0\":[{:e},0.0],\"kappa\":[{}],\"tr\":[{}]}}",
                key.0, key.1, t0,
                kg.iter().map(|x| format!("{:e}", x)).collect::<Vec<_>>().join(","),
                kg.iter().map(|_| format!("[{:e},0.0]", t0)).collect::<Vec<_>>().join(",")
            )
        };
        let preds: Vec<(&'static str, Prediction)> = PRIMARY.iter().map(|&(k, p)| ("primary", predict_point(k, p)))
            .chain(SPREAD.iter().map(|&(k, p)| ("spread", predict_point(k, p))))
            .collect();
        // checks omitted here (no check points in this unit test): the scorer scores whatever set it is given
        let bands = Bands { ratio: 0.06407415026685115, kappa_factor: 2.152228310493806, shift: 0.029350728373073398, spread_pts: 7.875005473897894 };
        let gate_banked = [((10.0, 0.5), (2.733608284872103, 1.40698, 0.03161204245934293)), ((30.0, 0.3), (2.8476842863555403, 0.83516, 0.008221391709272032))];
        let clock = |s: &Source| edges_clock(s, 0.0);
        let hub = |_s: &Source| edges_geo(1.0, 0.0);
        for (name, edges_of, expect_branch) in [("clock", &clock as &dyn Fn(&Source) -> Vec<f64>, "pass"), ("hubble", &hub as &dyn Fn(&Source) -> Vec<f64>, "void")] {
            let mut text = String::new();
            for (k, bt0) in [((10.0, 0.5), (2.733608284872103, 0.03161204245934293)), ((30.0, 0.3), (2.8476842863555403, 0.008221391709272032))] {
                text += &mk(k, "gate", &clock, Some(bt0));
                text.push('\n');
            }
            for (_, p) in &preds {
                text += &mk((p.k, p.p), "x", edges_of, None);
                text.push('\n');
            }
            for k in [(6.4, 0.34), (38.0, 0.19)] {
                text += &nowash(k);
                text.push('\n');
            }
            let f = load_instrument(&text);
            let sc = score(&f, &preds, bands, &gate_banked);
            if name == "clock" {
                assert!(sc.gate, "{:?}", sc.gate_rows);
                assert_eq!(sc.verdicts, ["MET"; 7], "{}", sc.counts);
                assert_eq!(sc.branch, expect_branch);
            } else {
                // the gate fails here only because the Hubble walk's gate curves were written from the clock walk's rescale: not the point;
                // what matters is that S1, S2, S3, S4 and S6 are KILL against a Hubble-tick instrument
                assert_eq!(sc.verdicts[0], "KILL");
                assert_eq!(sc.verdicts[1], "KILL");
                assert_eq!(sc.verdicts[2], "KILL");
                assert_eq!(sc.verdicts[3], "KILL");
                assert_eq!(sc.verdicts[5], "KILL");
            }
        }
    }
}
