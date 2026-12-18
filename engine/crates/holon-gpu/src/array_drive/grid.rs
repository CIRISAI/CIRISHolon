//! The common grid (stake section 4, item 2): every read is taken on `%globaltimer` bins of
//! width `G = 100 us` from the capture start; each bin holds the mean duration of the samples
//! of each sensor that START in it. The drain thread bins as it drains, so no raw record is
//! kept; what is kept per trial is the binned mean (2 ns units, 0 = empty bin), the 10 ms clock
//! blocks, each SM's mean sample phase within its bin, and a histogram of sample durations.

pub const G_NS: u64 = 100_000;
/// The clock rule's block (stake section 4, item 6): 10 ms = 100 bins.
pub const CLOCK_BLOCK_BINS: usize = 100;
/// Duration histogram: 100 ns buckets to 400 us, then one overflow bucket.
pub const HIST_BUCKET_NS: u64 = 100;
pub const HIST_BUCKETS: usize = 4001;

/// Amendment 5's switch: read the chip's timing on the cycle counter (`ARRAY_DRIVE1_READ=clk`).
pub fn clk_read() -> bool {
    static R: std::sync::OnceLock<bool> = std::sync::OnceLock::new();
    *R.get_or_init(|| std::env::var("ARRAY_DRIVE1_READ").map(|v| v == "clk").unwrap_or(false))
}

#[derive(Clone)]
#[derive(Debug)]
pub struct GridAcc {
    pub n_sm: usize,
    pub n_bins: usize,
    pub t_rec: u64,
    pub sum_dur: Vec<u32>,
    /// Per bin: the summed cycle counts of the work unit (amendment 5; always kept).
    pub sum_clk: Vec<u32>,
    pub cnt: Vec<u16>,
    pub clk_sum: Vec<u64>,
    pub dur_sum: Vec<u64>,
    pub phase_sum: Vec<f64>,
    pub n_samp: Vec<u64>,
    /// Duration histogram per SM.
    pub hist: Vec<Vec<u32>>,
}

impl GridAcc {
    pub fn new(n_sm: usize, n_bins: usize, t_rec: u64) -> Self {
        let nb = n_bins.div_ceil(CLOCK_BLOCK_BINS);
        GridAcc {
            n_sm,
            n_bins,
            t_rec,
            sum_dur: vec![0; n_sm * n_bins],
            sum_clk: vec![0; n_sm * n_bins],
            cnt: vec![0; n_sm * n_bins],
            clk_sum: vec![0; n_sm * nb],
            dur_sum: vec![0; n_sm * nb],
            phase_sum: vec![0.0; n_sm],
            n_samp: vec![0; n_sm],
            hist: vec![vec![0; HIST_BUCKETS]; n_sm],
        }
    }

    #[inline]
    pub fn push(&mut self, sm: usize, t_a: u64, dur: u32, clk: u32) {
        if t_a < self.t_rec {
            return;
        }
        let off = t_a - self.t_rec;
        let b = (off / G_NS) as usize;
        if b >= self.n_bins {
            return;
        }
        let i = sm * self.n_bins + b;
        // Amendment 5: with ARRAY_DRIVE1_READ=clk the stored series is the work unit's time on the cycle counter,
        // in half cycles (so the stored mean, kept in units of two, steps by one cycle); otherwise the wall timer's ns.
        let v = if clk_read() { clk.saturating_mul(2) } else { dur };
        self.sum_dur[i] = self.sum_dur[i].saturating_add(v);
        self.sum_clk[i] = self.sum_clk[i].saturating_add(clk);
        self.cnt[i] = self.cnt[i].saturating_add(1);
        let nb = self.n_bins.div_ceil(CLOCK_BLOCK_BINS);
        let k = sm * nb + b / CLOCK_BLOCK_BINS;
        self.clk_sum[k] += clk as u64;
        self.dur_sum[k] += dur as u64;
        self.phase_sum[sm] += (off % G_NS) as f64 / G_NS as f64;
        self.n_samp[sm] += 1;
        let h = ((dur as u64) / HIST_BUCKET_NS).min(HIST_BUCKETS as u64 - 1) as usize;
        self.hist[sm][h] += 1;
    }
}

/// One trial on the grid, as stored.
#[derive(Clone, Debug)]
pub struct TrialGrid {
    pub n_sm: usize,
    pub n_bins: usize,
    /// Mean duration per bin in 2 ns units, 0 = empty, `[sm * n_bins + b]`.
    pub mean2: Vec<u16>,
    /// Mean cycle count per bin, in cycles, 0 = empty (amendment 5); empty when read back from a stored grid.
    pub clk1: Vec<u16>,
    /// Per SM: mean sample phase within its bin (0..1).
    pub phase: Vec<f64>,
    /// Per SM: position in the trial's drain order.
    pub drain_pos: Vec<usize>,
    /// The source step's own stamps relative to the capture start, in bins (onset, off), if any.
    pub onset_bin: Option<usize>,
    pub off_bin: Option<usize>,
    pub onset_ns_rel: Option<u64>,
    pub off_ns_rel: Option<u64>,
}

impl TrialGrid {
    #[inline]
    pub fn get(&self, sm: usize, b: usize) -> Option<f64> {
        let v = self.mean2[sm * self.n_bins + b];
        if v == 0 { None } else { Some(v as f64 * 2.0) }
    }
}

/// Fold an accumulator into the stored form; bins in a source SM's exclusion window
/// (onset to 2 ms after the off stamp) are emptied.
pub fn finish(acc: &GridAcc, drain_pos: &[usize], stamps: Option<(u64, u64)>, source_sms: &[usize]) -> TrialGrid {
    let (n_sm, n_bins) = (acc.n_sm, acc.n_bins);
    let mut clk1 = vec![0u16; n_sm * n_bins];
    let mut mean2 = vec![0u16; n_sm * n_bins];
    for i in 0..n_sm * n_bins {
        let c = acc.cnt[i];
        if c > 0 {
            let m = acc.sum_dur[i] as f64 / c as f64;
            mean2[i] = ((m / 2.0).round() as u64).clamp(1, u16::MAX as u64) as u16;
            clk1[i] = ((acc.sum_clk[i] as f64 / c as f64).round() as u64).clamp(1, u16::MAX as u64) as u16;
        }
    }
    let (onset_bin, off_bin, on_rel, off_rel) = match stamps {
        Some((on, off)) if on >= acc.t_rec && off >= on => {
            let on_rel = on - acc.t_rec;
            let off_rel = off - acc.t_rec;
            (Some((on_rel / G_NS) as usize), Some((off_rel / G_NS) as usize), Some(on_rel), Some(off_rel))
        }
        _ => (None, None, None, None),
    };
    if let (Some(a), Some(z)) = (onset_bin, off_bin) {
        let z = (z + 20).min(n_bins); // 2 ms after the off stamp
        for &sm in source_sms {
            for b in a.saturating_sub(1)..z {
                mean2[sm * n_bins + b] = 0;
            }
        }
    }
    let phase = (0..n_sm)
        .map(|s| if acc.n_samp[s] > 0 { acc.phase_sum[s] / acc.n_samp[s] as f64 } else { f64::NAN })
        .collect();
    TrialGrid {
        n_sm,
        n_bins,
        mean2,
        clk1,
        phase,
        drain_pos: drain_pos.to_vec(),
        onset_bin,
        off_bin,
        onset_ns_rel: on_rel,
        off_ns_rel: off_rel,
    }
}

/// The clock rule (stake section 4, item 6, and F1): the SM clock from 10 ms blocks of summed
/// clock64 over summed %globaltimer; a trial is a clock void if any evaluated SM's block
/// estimate moves more than 1 % from that SM's median over the trial. Evaluated over the
/// non-source sensors, and over each source SM outside its exclusion window only.
pub struct ClockRead {
    pub void: bool,
    pub worst_dev: f64,
    pub worst_sm: Option<usize>,
    /// Per evaluated SM: median clock estimate in MHz.
    pub median_mhz: Vec<(usize, f64)>,
}

pub fn clock_rule(acc: &GridAcc, sensors: &[usize], source_sms: &[usize], window: Option<(usize, usize)>) -> ClockRead {
    let nb = acc.n_bins.div_ceil(CLOCK_BLOCK_BINS);
    let mut worst = 0.0f64;
    let mut worst_sm = None;
    let mut med = Vec::new();
    let excl = window.map(|(a, z)| (a / CLOCK_BLOCK_BINS, (z + 20) / CLOCK_BLOCK_BINS));
    for &sm in sensors.iter().chain(source_sms.iter()) {
        let is_src = source_sms.contains(&sm);
        let mut est = Vec::with_capacity(nb);
        for k in 0..nb {
            if is_src {
                if let Some((a, z)) = excl {
                    if k >= a && k <= z {
                        continue;
                    }
                }
            }
            let d = acc.dur_sum[sm * nb + k];
            // A block needs at least 5 ms of sampled time to give an estimate.
            if d >= 5_000_000 {
                est.push(acc.clk_sum[sm * nb + k] as f64 / d as f64 * 1000.0);
            }
        }
        if est.is_empty() {
            continue;
        }
        let mut s = est.clone();
        s.sort_by(|a, b| a.partial_cmp(b).unwrap());
        let m = s[s.len() / 2];
        med.push((sm, m));
        for &e in &est {
            let dev = (e - m).abs() / m;
            if dev > worst {
                worst = dev;
                worst_sm = Some(sm);
            }
        }
    }
    ClockRead { void: worst > 0.01, worst_dev: worst, worst_sm, median_mhz: med }
}

/// G-SIM's coverage: the fraction of bins of the trial in which every evaluated SM has a
/// sample (F1: non-source sensors, and source SMs outside their exclusion window).
pub fn coverage(g: &TrialGrid, sensors: &[usize], source_sms: &[usize]) -> f64 {
    let excl = match (g.onset_bin, g.off_bin) {
        (Some(a), Some(z)) => Some((a.saturating_sub(1), (z + 20).min(g.n_bins))),
        _ => None,
    };
    let mut full = 0usize;
    let mut total = 0usize;
    for b in 0..g.n_bins {
        total += 1;
        let mut ok = sensors.iter().all(|&s| g.mean2[s * g.n_bins + b] != 0);
        if ok {
            let in_ex = excl.map(|(a, z)| b >= a && b < z).unwrap_or(false);
            if !in_ex {
                ok = source_sms.iter().all(|&s| g.mean2[s * g.n_bins + b] != 0);
            }
        }
        if ok {
            full += 1;
        }
    }
    full as f64 / total.max(1) as f64
}

/// Sample-duration percentiles over the given SMs (N5: median at most G/4, 99.9th under G).
pub fn duration_percentiles(acc: &GridAcc, sms: &[usize]) -> (f64, f64) {
    let mut h = vec![0u64; HIST_BUCKETS];
    for &s in sms {
        for (i, &c) in acc.hist[s].iter().enumerate() {
            h[i] += c as u64;
        }
    }
    let tot: u64 = h.iter().sum();
    let q = |p: f64| {
        let want = (p * tot as f64).ceil() as u64;
        let mut c = 0;
        for (i, &v) in h.iter().enumerate() {
            c += v;
            if c >= want {
                return (i as f64 + 1.0) * HIST_BUCKET_NS as f64;
            }
        }
        f64::INFINITY
    };
    (q(0.5), q(0.999))
}

// ---- storage: a trial's grid as a flat little-endian file plus a JSON sidecar ----

pub fn write_grid(path: &std::path::Path, g: &TrialGrid, sms: &[usize]) -> std::io::Result<()> {
    use std::io::Write;
    let mut f = std::io::BufWriter::new(std::fs::File::create(path)?);
    f.write_all(b"ADG1")?;
    f.write_all(&(g.n_bins as u64).to_le_bytes())?;
    f.write_all(&(sms.len() as u64).to_le_bytes())?;
    for &s in sms {
        f.write_all(&(s as u64).to_le_bytes())?;
    }
    for &s in sms {
        let row = &g.mean2[s * g.n_bins..(s + 1) * g.n_bins];
        let mut buf = Vec::with_capacity(row.len() * 2);
        for v in row {
            buf.extend_from_slice(&v.to_le_bytes());
        }
        f.write_all(&buf)?;
    }
    f.flush()
}

/// Read a stored grid back; SMs not stored are left empty.
pub fn read_grid(path: &std::path::Path, n_sm: usize) -> std::io::Result<(usize, Vec<usize>, Vec<u16>)> {
    let bytes = std::fs::read(path)?;
    if &bytes[0..4] != b"ADG1" {
        return Err(std::io::Error::other("not an ADG1 grid file"));
    }
    let rd = |o: usize| u64::from_le_bytes(bytes[o..o + 8].try_into().unwrap()) as usize;
    let n_bins = rd(4);
    let k = rd(12);
    let sms: Vec<usize> = (0..k).map(|i| rd(20 + 8 * i)).collect();
    let mut mean2 = vec![0u16; n_sm * n_bins];
    let mut o = 20 + 8 * k;
    for &s in &sms {
        for b in 0..n_bins {
            mean2[s * n_bins + b] = u16::from_le_bytes([bytes[o], bytes[o + 1]]);
            o += 2;
        }
    }
    Ok((n_bins, sms, mean2))
}
