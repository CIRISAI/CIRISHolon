//! The reads of stake section 8 on aligned trials, G-WAVE (section 11), the pilot floors
//! (section 9) and the P0 clustering (section 5 (ii)).
//!
//! An aligned trial holds, per SM, the 1.0 s before the onset (`PRE` bins) and the window
//! `[-LEAD, POST)` bins around it, each minus the trial's own pre-onset mean (the baseline of
//! section 8). An empty bin is set to the baseline (0 after subtraction); G-SIM bounds how many
//! there can be.

use super::grid::TrialGrid;
use super::layout::Layout;
use super::stats::{self, Rng};

pub const PRE: usize = 10_000; // 1.0 s
pub const LEAD: usize = 300; // 30 ms before the onset, for R-REFL's mirrored window
pub const POST: usize = 2_000; // 200 ms after it
pub const WIN: usize = LEAD + POST;
pub const BIN_MS: f64 = 0.1;
pub const HOLD: usize = 3;

#[derive(Clone, Debug)]
pub struct Aligned {
    pub n_sm: usize,
    /// `[sm * PRE + b]`, b = 0 is 1.0 s before the onset.
    pub pre: Vec<f32>,
    /// `[sm * WIN + b]`, b = LEAD is the onset bin.
    pub win: Vec<f32>,
    pub phase: Vec<f64>,
    pub drain_pos: Vec<f64>,
    /// The pulse's length in bins (from its own stamps; 1000 for a plant's nominal step).
    pub pulse_bins: usize,
}

/// Align a stored trial on its onset stamp. None if the trial has no onset or too little room.
pub fn align(g: &TrialGrid, sms: &[usize]) -> Option<Aligned> {
    let on = g.onset_bin?;
    let off = g.off_bin?;
    if on < PRE || on + POST > g.n_bins {
        return None;
    }
    let n = g.n_sm;
    let mut pre = vec![0f32; n * PRE];
    let mut win = vec![0f32; n * WIN];
    for &s in sms {
        let mut sum = 0.0;
        let mut c = 0usize;
        for b in on - PRE..on {
            if let Some(v) = g.get(s, b) {
                sum += v;
                c += 1;
            }
        }
        if c == 0 {
            continue;
        }
        let base = sum / c as f64;
        for (k, b) in (on - PRE..on).enumerate() {
            pre[s * PRE + k] = g.get(s, b).map(|v| (v - base) as f32).unwrap_or(0.0);
        }
        for k in 0..WIN {
            let b = on + k - LEAD;
            win[s * WIN + k] = g.get(s, b).map(|v| (v - base) as f32).unwrap_or(0.0);
        }
    }
    Some(Aligned {
        n_sm: n,
        pre,
        win,
        phase: g.phase.clone(),
        drain_pos: g.drain_pos.iter().map(|&p| p as f64).collect(),
        pulse_bins: (off - on).max(1),
    })
}

#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Method {
    ConstantFraction,
    Fallback,
}

#[derive(Clone, Debug, Default)]
pub struct SensorRead {
    pub a: f64,
    pub sigma: f64,
    pub resolved: bool,
    /// Front time (ms): constant fraction at 50 %, or the fallback crossing.
    pub t: Option<f64>,
    pub t10: Option<f64>,
    pub t90: Option<f64>,
    /// Extrapolated onset t10 - (t90 - t10)/8 (F4); the fallback t under the fallback.
    pub t0: Option<f64>,
    pub rise: Option<f64>,
    pub phase: f64,
    pub drain: f64,
}

#[derive(Clone, Debug)]
pub struct ArmRead {
    pub sensors: Vec<(usize, SensorRead)>,
    pub n_trials: usize,
    pub p_out: Option<f64>,
    pub p_in: Option<f64>,
    pub d: Option<f64>,
    pub defined_left: usize,
    pub defined_inside: usize,
}

/// The trial average of the selected trials, per SM, over `pre` and `win`.
pub fn average(trials: &[&Aligned], sms: &[usize]) -> (Vec<Vec<f64>>, Vec<Vec<f64>>, Vec<f64>, Vec<f64>, usize) {
    let n = trials.len() as f64;
    let n_sm = trials[0].n_sm;
    let mut pre = vec![Vec::new(); n_sm];
    let mut win = vec![Vec::new(); n_sm];
    let mut ph = vec![0.0; n_sm];
    let mut dr = vec![0.0; n_sm];
    for &s in sms {
        let mut p = vec![0f64; PRE];
        let mut w = vec![0f64; WIN];
        for t in trials {
            for b in 0..PRE {
                p[b] += t.pre[s * PRE + b] as f64;
            }
            for b in 0..WIN {
                w[b] += t.win[s * WIN + b] as f64;
            }
            ph[s] += t.phase[s];
            dr[s] += t.drain_pos[s];
        }
        p.iter_mut().for_each(|x| *x /= n);
        w.iter_mut().for_each(|x| *x /= n);
        ph[s] /= n;
        dr[s] /= n;
        pre[s] = p;
        win[s] = w;
    }
    let pulse = trials.iter().map(|t| t.pulse_bins).sum::<usize>() / trials.len();
    (pre, win, ph, dr, pulse)
}

/// First bin b in [0, limit) after the onset at which `sgn * x` stays at or above `level` for
/// HOLD bins; in ms.
fn crossing(win: &[f64], sgn: f64, level: f64, limit: usize) -> Option<f64> {
    for b in 0..limit {
        let ok = (0..HOLD).all(|h| {
            let i = LEAD + b + h;
            i < win.len() && sgn * win[i] >= level
        });
        if ok {
            return Some(b as f64 * BIN_MS);
        }
    }
    None
}

/// The fallback level (section 8): the 99th percentile, over every 1000-bin window of the
/// sensor's pre-pulse 1.0 s, of the window's maximum of the HOLD-bin running minimum of |x|.
pub fn fallback_level(pre: &[f64]) -> f64 {
    let m: Vec<f64> = (0..pre.len() - HOLD + 1)
        .map(|k| (0..HOLD).map(|h| pre[k + h].abs()).fold(f64::INFINITY, f64::min))
        .collect();
    let w = 1000.min(m.len());
    // sliding maximum
    let mut dq: std::collections::VecDeque<usize> = std::collections::VecDeque::new();
    let mut maxes = Vec::with_capacity(m.len() - w + 1);
    for i in 0..m.len() {
        while let Some(&j) = dq.back() {
            if m[j] <= m[i] { dq.pop_back(); } else { break; }
        }
        dq.push_back(i);
        if dq[0] + w <= i {
            dq.pop_front();
        }
        if i + 1 >= w {
            maxes.push(m[dq[0]]);
        }
    }
    stats::quantile(&maxes, 0.99)
}

pub fn sensor_read(pre: &[f64], win: &[f64], pulse_bins: usize, method: Method) -> SensorRead {
    let mean_pre = pre.iter().sum::<f64>() / pre.len() as f64;
    let sigma = (pre.iter().map(|x| (x - mean_pre).powi(2)).sum::<f64>() / pre.len() as f64).sqrt();
    let len = pulse_bins.min(POST);
    let lo = len.saturating_sub(500);
    let a = (lo..len).map(|b| win[LEAD + b]).sum::<f64>() / (len - lo).max(1) as f64;
    let resolved = a.abs() > 5.0 * sigma;
    let sgn = if a >= 0.0 { 1.0 } else { -1.0 };
    let limit = 1000.min(len);
    let mut r = SensorRead { a, sigma, resolved, ..Default::default() };
    if resolved {
        r.t10 = crossing(win, sgn, 0.1 * a.abs(), limit);
        r.t90 = crossing(win, sgn, 0.9 * a.abs(), limit);
        if let (Some(a10), Some(a90)) = (r.t10, r.t90) {
            r.rise = Some(a90 - a10);
        }
    }
    match method {
        Method::ConstantFraction => {
            if resolved {
                r.t = crossing(win, sgn, 0.5 * a.abs(), limit);
                if let (Some(a10), Some(a90)) = (r.t10, r.t90) {
                    r.t0 = Some(a10 - (a90 - a10) / 8.0);
                }
            }
        }
        Method::Fallback => {
            let l = fallback_level(pre);
            // |x| held for HOLD bins
            let abs: Vec<f64> = win.iter().map(|x| x.abs()).collect();
            r.t = crossing(&abs, 1.0, l, limit);
            r.t0 = r.t;
        }
    }
    r
}

pub fn arm_read(trials: &[&Aligned], layout: &Layout, method: Method) -> ArmRead {
    let mut sms = layout.sensors();
    sms.sort();
    let (pre, win, ph, dr, pulse) = average(trials, &sms);
    let mut sensors = Vec::new();
    for &s in &sms {
        let mut r = sensor_read(&pre[s], &win[s], pulse, method);
        r.phase = ph[s];
        r.drain = dr[s];
        sensors.push((s, r));
    }
    let fit = |set: &[usize]| -> (Option<f64>, usize) {
        let (mut x, mut y) = (Vec::new(), Vec::new());
        for (s, r) in &sensors {
            if set.contains(s) {
                if let Some(t) = r.t {
                    x.push(layout.dist[*s]);
                    y.push(t);
                }
            }
        }
        (stats::slope(&x, &y).map(|(b, _)| b), x.len())
    };
    let (p_out, dl) = fit(&layout.outside_left);
    let (p_in, di) = fit(&layout.inside);
    ArmRead {
        sensors,
        n_trials: trials.len(),
        p_out,
        p_in,
        d: match (p_in, p_out) {
            (Some(a), Some(b)) => Some(a - b),
            _ => None,
        },
        defined_left: dl,
        defined_inside: di,
    }
}

/// The method, chosen once on P0 (section 8).
pub fn choose_method(trials: &[&Aligned], layout: &Layout) -> (Method, usize, usize) {
    let r = arm_read(trials, layout, Method::ConstantFraction);
    let (_, _, _, mo, mi) = layout.minimums();
    let left = r.sensors.iter().filter(|(s, x)| layout.outside_left.contains(s) && x.resolved).count();
    let ins = r.sensors.iter().filter(|(s, x)| layout.inside.contains(s) && x.resolved).count();
    let m = if left >= mo && ins >= mi { Method::ConstantFraction } else { Method::Fallback };
    (m, left, ins)
}

#[derive(Clone, Debug)]
pub struct GWave {
    pub green: bool,
    pub n_defined: usize,
    pub left_defined: usize,
    pub left_min: usize,
    pub spearman: f64,
    pub perm_q99: f64,
    pub dist_coef: Option<f64>,
    pub dist_p: Option<f64>,
    pub reason: String,
}

/// G-WAVE (section 11, with F4): distance ordering of the extrapolated onsets `t0`.
pub fn g_wave(read: &ArmRead, layout: &Layout, seed: u64) -> GWave {
    let (gmin, _, _, _, _) = layout.minimums();
    let mut d = Vec::new();
    let mut t = Vec::new();
    let mut a = Vec::new();
    let mut ph = Vec::new();
    let mut dr = Vec::new();
    let mut left_def = 0;
    for (s, r) in &read.sensors {
        if let Some(t0) = r.t0 {
            d.push(layout.dist[*s]);
            t.push(t0);
            a.push(r.a);
            ph.push(r.phase);
            dr.push(r.drain);
            if layout.outside_left.contains(s) {
                left_def += 1;
            }
        }
    }
    let mut out = GWave {
        green: false,
        n_defined: d.len(),
        left_defined: left_def,
        left_min: gmin,
        spearman: f64::NAN,
        perm_q99: f64::NAN,
        dist_coef: None,
        dist_p: None,
        reason: String::new(),
    };
    if d.len() < 3 {
        out.reason = format!("{} sensors with a defined t0", d.len());
        return out;
    }
    out.spearman = stats::spearman(&t, &d);
    let mut rng = Rng::derive(seed, "g-wave-perm");
    let mut perm = d.clone();
    let mut null = Vec::with_capacity(1000);
    for _ in 0..1000 {
        rng.shuffle(&mut perm);
        null.push(stats::spearman(&t, &perm));
    }
    out.perm_q99 = stats::quantile(&null, 0.99);
    if let Some((b, p)) = stats::ols(&t, &[d.clone(), a, ph, dr]) {
        out.dist_coef = Some(b[1]);
        out.dist_p = Some(p[1]);
    }
    let c1 = out.spearman.is_finite() && out.spearman > out.perm_q99;
    let c2 = out.dist_p.map(|p| p < 0.01).unwrap_or(false);
    let c3 = left_def >= gmin;
    out.green = c1 && c2 && c3;
    out.reason = format!(
        "spearman {:.4} vs perm q99 {:.4} ({}); distance p {:?} ({}); outside-left defined {} of min {} ({})",
        out.spearman,
        out.perm_q99,
        if c1 { "pass" } else { "fail" },
        out.dist_p,
        if c2 { "pass" } else { "fail" },
        left_def,
        gmin,
        if c3 { "pass" } else { "fail" }
    );
    out
}

/// R-REFL (section 8) for one arm, with the lags fixed by C0's outside pace and C0's rise times.
pub fn refl_read(trials: &[&Aligned], layout: &Layout, method: Method, c0: &ArmRead) -> (Option<f64>, usize) {
    let sms: Vec<usize> = layout.outside_left.clone();
    let (pre, win, _, _, pulse) = average(trials, &sms);
    let p = match c0.p_out {
        Some(p) => p,
        None => return (None, 0),
    };
    let mut es = Vec::new();
    for &s in &sms {
        let r = sensor_read(&pre[s], &win[s], pulse, method);
        let c0r = c0.sensors.iter().find(|(x, _)| *x == s).map(|(_, r)| r.clone());
        let (t, rise, a) = match (r.t, c0r.as_ref().and_then(|c| c.rise)) {
            (Some(t), Some(rise)) => (t, rise, r.a),
            _ => continue,
        };
        let l = 2.0 * (layout.block_near_edge - layout.dist[s]) * p;
        let w = 0.1 * l;
        if !(l - w > rise + w) {
            continue;
        }
        let off = pulse as f64 * BIN_MS;
        let touches = |lo: f64, hi: f64| hi >= off - rise && lo <= off + rise;
        if touches(t + l - w, t + l + w) || touches(t - l - w, t - l + w) {
            continue;
        }
        let at = |ms: f64| -> Option<f64> {
            let i = LEAD as f64 + ms / BIN_MS;
            if i < 0.0 || i >= WIN as f64 {
                None
            } else {
                Some(win[s][i.round() as usize])
            }
        };
        let (Some(x1), Some(x0), Some(m1), Some(m0)) = (at(t + l + w), at(t + l - w), at(t - l + w), at(t - l - w)) else {
            continue;
        };
        if a.abs() > 0.0 {
            es.push(((x1 - x0) - (m1 - m0)) / a);
        }
    }
    if es.is_empty() {
        (None, 0)
    } else {
        (Some(es.iter().sum::<f64>() / es.len() as f64), es.len())
    }
}

/// The SM-by-SM correlation of the pre-onset windows of the given trials (concatenated), its
/// surrogate mean from `n_surr` per-SM circular shifts, and the per-surrogate matrices' cluster
/// statistics are computed by the caller from `surr`.
pub struct CorrOut {
    pub rho: Vec<Vec<f64>>,
    pub surr_mean: Vec<Vec<f64>>,
    pub surr: Vec<Vec<Vec<f32>>>,
}

pub fn correlation(trials: &[&Aligned], sms: &[usize], n_surr: usize, seed: u64) -> CorrOut {
    let n = trials[0].n_sm;
    let len = trials.len() * PRE;
    let mut z: Vec<Vec<f32>> = vec![Vec::new(); n];
    for &s in sms {
        let mut v = Vec::with_capacity(len);
        for t in trials {
            v.extend_from_slice(&t.pre[s * PRE..(s + 1) * PRE]);
        }
        let m = v.iter().map(|&x| x as f64).sum::<f64>() / len as f64;
        let sd = (v.iter().map(|&x| (x as f64 - m).powi(2)).sum::<f64>() / len as f64).sqrt();
        let sd = if sd > 0.0 { sd } else { 1.0 };
        z[s] = v.iter().map(|&x| ((x as f64 - m) / sd) as f32).collect();
    }
    let dot = |a: &[f32], b: &[f32], shift: usize| -> f64 {
        // sum_k a[k] * b[(k + shift) % len]
        let mut acc = 0f64;
        let (b1, b0) = b.split_at(shift);
        let n0 = b0.len();
        let mut s = 0f32;
        for (x, y) in a[..n0].iter().zip(b0) {
            s += x * y;
        }
        acc += s as f64;
        let mut s = 0f32;
        for (x, y) in a[n0..].iter().zip(b1) {
            s += x * y;
        }
        acc + s as f64
    };
    let mut rho = vec![vec![0.0; n]; n];
    for (ii, &i) in sms.iter().enumerate() {
        rho[i][i] = 1.0;
        for &j in &sms[ii + 1..] {
            let r = dot(&z[i], &z[j], 0) / len as f64;
            rho[i][j] = r;
            rho[j][i] = r;
        }
    }
    let mut rng = Rng::derive(seed, "p0-surrogates");
    let mut surr = Vec::with_capacity(n_surr);
    let mut surr_mean = vec![vec![0.0; n]; n];
    for _ in 0..n_surr {
        let shifts: Vec<usize> = (0..n).map(|_| rng.below(len)).collect();
        let mut m = vec![vec![0f32; n]; n];
        for (ii, &i) in sms.iter().enumerate() {
            m[i][i] = 1.0;
            for &j in &sms[ii + 1..] {
                // a shifted by si, b by sj: sum_k a[k+si] b[k+sj] = sum_k a[k] b[k + sj - si]
                let sh = (shifts[j] + len - shifts[i]) % len;
                let r = (dot(&z[i], &z[j], sh) / len as f64) as f32;
                m[i][j] = r;
                m[j][i] = r;
            }
        }
        for &i in sms {
            for &j in sms {
                surr_mean[i][j] += m[i][j] as f64 / n_surr as f64;
            }
        }
        surr.push(m);
    }
    CorrOut { rho, surr_mean, surr }
}

#[derive(Clone, Debug)]
pub struct ClusterCut {
    pub k: usize,
    pub labels: Vec<usize>,
    pub sizes: Vec<usize>,
    pub within: f64,
    pub between: f64,
    pub z: Vec<f64>,
    pub ari: f64,
    pub pass: bool,
    pub why: String,
}

/// The staked clustering criterion (section 5 (ii)) at cut `k`.
pub fn cluster_cut(odd: &CorrOut, even_rho_floored: &[Vec<f64>], sms: &[usize], k: usize) -> ClusterCut {
    let m = sms.len();
    let fl = |c: &CorrOut, i: usize, j: usize| c.rho[i][j] - c.surr_mean[i][j];
    let dist: Vec<Vec<f64>> = (0..m).map(|a| (0..m).map(|b| if a == b { 0.0 } else { 1.0 - fl(odd, sms[a], sms[b]) }).collect()).collect();
    let lab_local = stats::average_linkage(&dist, k);
    let dist_e: Vec<Vec<f64>> = (0..m)
        .map(|a| (0..m).map(|b| if a == b { 0.0 } else { 1.0 - even_rho_floored[sms[a]][sms[b]] }).collect())
        .collect();
    let lab_even = stats::average_linkage(&dist_e, k);
    let ari = stats::adjusted_rand(&lab_local, &lab_even);
    let mut sizes = vec![0; k];
    for &l in &lab_local {
        sizes[l] += 1;
    }
    let (mut ws, mut wn, mut bs, mut bn) = (0.0, 0usize, 0.0, 0usize);
    for a in 0..m {
        for b in a + 1..m {
            let v = fl(odd, sms[a], sms[b]);
            if lab_local[a] == lab_local[b] {
                ws += v;
                wn += 1;
            } else {
                bs += v;
                bn += 1;
            }
        }
    }
    let within = ws / wn.max(1) as f64;
    let between = bs / bn.max(1) as f64;
    // z of each cluster's mean within-cluster raw rho against the surrogates' same statistic
    let mut zs = Vec::new();
    for c in 0..k {
        let mem: Vec<usize> = (0..m).filter(|&a| lab_local[a] == c).map(|a| sms[a]).collect();
        let cl_mean = |f: &dyn Fn(usize, usize) -> f64| -> f64 {
            let mut s = 0.0;
            let mut n = 0;
            for x in 0..mem.len() {
                for y in x + 1..mem.len() {
                    s += f(mem[x], mem[y]);
                    n += 1;
                }
            }
            if n == 0 { f64::NAN } else { s / n as f64 }
        };
        let obs = cl_mean(&|i, j| odd.rho[i][j]);
        let sv: Vec<f64> = odd.surr.iter().map(|s| cl_mean(&|i, j| s[i][j] as f64)).collect();
        let mu = stats::mean(&sv);
        let sd = (sv.iter().map(|x| (x - mu).powi(2)).sum::<f64>() / (sv.len() as f64 - 1.0)).sqrt();
        zs.push(if sd > 0.0 { (obs - mu) / sd } else { f64::NAN });
    }
    let c_size = sizes.iter().all(|&s| s >= 4);
    let c_ratio = within > 2.0 * between && within > 0.0;
    let c_z = zs.iter().all(|z| z.is_finite() && *z > 5.0);
    let c_ari = ari >= 0.8;
    let mut labels = vec![usize::MAX; odd.rho.len()];
    for (a, &s) in sms.iter().enumerate() {
        labels[s] = lab_local[a];
    }
    ClusterCut {
        k,
        labels,
        sizes,
        within,
        between,
        z: zs,
        ari,
        pass: c_size && c_ratio && c_z && c_ari,
        why: format!(
            "sizes>=4 {c_size}; within {within:.5} > 2 x between {between:.5}: {c_ratio}; all z>5 {c_z}; ARI {ari:.3}>=0.8 {c_ari}"
        ),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn synth(n_sm: usize, rng: &mut Rng, delay_ms: &dyn Fn(usize) -> f64, amp: &dyn Fn(usize) -> f64, rise_ms: &dyn Fn(usize) -> f64) -> Aligned {
        let mut pre = vec![0f32; n_sm * PRE];
        let mut win = vec![0f32; n_sm * WIN];
        for s in 0..n_sm {
            for b in 0..PRE {
                pre[s * PRE + b] = rng.normal() as f32;
            }
            for b in 0..WIN {
                let tms = (b as f64 - LEAD as f64) * BIN_MS - delay_ms(s);
                let r = rise_ms(s);
                // linear ramp 0..1 over `r / 0.8` ms so its 10-90 time is r
                let full = r / 0.8;
                let step = if tms <= 0.0 { 0.0 } else if tms >= full { 1.0 } else { tms / full };
                let step = if b >= LEAD + 1000 { 0.0 } else { step };
                win[s * WIN + b] = (rng.normal() + amp(s) * step) as f32;
            }
        }
        Aligned { n_sm, pre, win, phase: vec![0.5; n_sm], drain_pos: (0..n_sm).map(|s| ((s * 37) % n_sm) as f64).collect(), pulse_bins: 1000 }
    }

    #[test]
    fn constant_fraction_times_a_planted_front() {
        let l = Layout::l1(76).unwrap();
        let mut rng = Rng::new(1);
        // pace 0.2 ms per SM, amplitude 10 sigma of a 30-trial average: 10 * 1/sqrt(30) per trial... use a large step
        let ts: Vec<Aligned> = (0..30).map(|_| synth(76, &mut rng, &|s| 0.2 * (s as f64 - 3.0).max(0.0), &|_| 3.0, &|_| 1.0)).collect();
        let refs: Vec<&Aligned> = ts.iter().collect();
        let r = arm_read(&refs, &l, Method::ConstantFraction);
        let p = r.p_out.unwrap();
        assert!((p - 0.2).abs() < 0.02, "p_out {p}");
        assert!(r.d.unwrap().abs() < 0.04, "D {:?}", r.d);
        let g = g_wave(&r, &l, 7);
        assert!(g.green, "{}", g.reason);
    }

    #[test]
    fn rise_gradient_without_delay_is_not_a_front() {
        // P-RISE in miniature: common onset, rise time falling with distance.
        let l = Layout::l1(76).unwrap();
        let mut rng = Rng::new(2);
        let ts: Vec<Aligned> =
            (0..30).map(|_| synth(76, &mut rng, &|_| 0.0, &|_| 3.0, &|s| 3.0 - 2.7 * (s as f64 / 75.0))).collect();
        let refs: Vec<&Aligned> = ts.iter().collect();
        let r = arm_read(&refs, &l, Method::ConstantFraction);
        let g = g_wave(&r, &l, 7);
        assert!(!g.green, "{}", g.reason);
    }

    #[test]
    fn diffusing_front_still_reads_as_a_front() {
        // P-DIFFUSE in miniature: delay p_base x d plus rise time growing with d.
        let l = Layout::l1(76).unwrap();
        let mut rng = Rng::new(3);
        let ts: Vec<Aligned> = (0..30)
            .map(|_| synth(76, &mut rng, &|s| 0.2 * (s as f64 - 3.0).max(0.0), &|_| 3.0, &|s| 0.3 + 2.7 * (s as f64 / 75.0)))
            .collect();
        let refs: Vec<&Aligned> = ts.iter().collect();
        let r = arm_read(&refs, &l, Method::ConstantFraction);
        let g = g_wave(&r, &l, 7);
        assert!(g.green, "{}", g.reason);
    }

    #[test]
    fn pure_noise_reads_no_front() {
        let l = Layout::l1(76).unwrap();
        let mut rng = Rng::new(4);
        let ts: Vec<Aligned> = (0..30).map(|_| synth(76, &mut rng, &|_| 0.0, &|_| 0.0, &|_| 1.0)).collect();
        let refs: Vec<&Aligned> = ts.iter().collect();
        let r = arm_read(&refs, &l, Method::ConstantFraction);
        let g = g_wave(&r, &l, 7);
        assert!(!g.green, "{}", g.reason);
    }
}
