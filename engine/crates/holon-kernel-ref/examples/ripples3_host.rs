//! RIPPLES-3's host gates (`conformance/omega/RIPPLES3_STAKE.md`, "Gates", as `RIPPLES3_AMEND1.md` items 1 to 5 bind them): G-H,
//! G-TIERS, G-FIG, G-FOURIER, G-TONE, G-SLOPE and G-A, each with its plants. Host arithmetic is Rust's `f64` (the stake's W-3);
//! every host sum is the bound tree. W-SHARP's values are lane C's (RIPPLES-1's task C-7: the profile `fn 11` on the `100 x 200`
//! rule, the `200 x 400` rule printed beside, and the Mellin `fn 12` on amendment 2's grid), executed on the joined kernel by
//! `engine/kernel/gate_s1x/ripples_run.mjs` and replayed bit for bit by `ripples_ref replay` before this host reads them.
//!
//! usage: `ripples3_host g-h [--plant]`, `ripples3_host g-tiers [--plant]`, `ripples3_host g-a [--plant]`,
//!        `ripples3_host g-fourier [--plant]`,
//!        `ripples3_host g-fig --pdf <p.pdf> --ppm <page37.ppm> --png <RIPPLES3_FIG28_CROP.png> --tsv <committed.tsv>
//!                       [--plant range|a99fill|origin]`,
//!        `ripples3_host prep tone-a <jobs.bin>`, `ripples3_host prep tone-b <jobs.bin> --prev <tone-a.log>`,
//!        `ripples3_host prep slope <jobs.bin>`,
//!        `ripples3_host g-tone --log-a <tone-a.log> --log-b <tone-b.log> [--c7a <RIPPLES-1 j-c7a.log>] [--plant]`,
//!        `ripples3_host g-slope --log <slope.log>`, `ripples3_host g-slope --plant` (the plant reads the Gamma windows only).
//! Every gate prints one line per check and a final `<GATE> GREEN|RED`; with `--plant` it prints whether the plant was caught.
//! The exit code is 0 when the gate is GREEN (or, under a plant, when the plant is caught), 1 otherwise.
#![allow(clippy::needless_range_loop)]
use holon_draw::digest::sha256;
use std::f64::consts::PI;
use std::fmt::Write as _;

// ------------------------------------------------------------------------------------------------ the record's constants
const H0_H: f64 = 25.1067; // FIRST_HEAT3_STAKE.md, as RIPPLES-2 line H carries it
const KSTAR_OVER_TG: f64 = 5.2855e-27;
const A_S: f64 = 2.099e-9;
const PDF_SHA: &str = "fa728dc0198ccfddd7132c0e0a29cca586a1431a045568a33d7a197a0427427d";
const CROP_SHA: &str = "e718b8f70888665fea2ee8c71c71fe95e99e9f304223e3d15ac0e7c693f97a5d";
const C7A_SHA: &str = "55d4a383e454b52f63e3867ec193d0fce75b6ce085ec73ec62915974c22d1e9d"; // conformance/omega/ripples1_runs/reads/c7_run.txt
/// The fit range of lines S2 and S3, as printed: `ln(k/k*)` from `-5.849` to `+1.282`, 400 points.
const FIT_LO: f64 = -5.849;
const FIT_HI: f64 = 1.282;
const FIT_N: usize = 400;
/// Amendment 2's range for C-7: `t = ln x` from `-10` to `10`.
const T_LO: f64 = -10.0;
const T_HI: f64 = 10.0;
const WN: [&str; 4] = ["W-SHARP", "W-GAUSS", "W-POISSON", "W-ROOT"];

// ------------------------------------------------------------------------------------------------ arithmetic
/// `x` to `n` significant figures, through the decimal formatter (RIPPLES-2's fault: never by multiply and divide).
fn sig(x: f64, n: i32) -> f64 {
    format!("{:.*e}", (n - 1) as usize, x).parse().unwrap()
}
/// `x` to `d` decimal places, through the decimal formatter.
fn decp(x: f64, d: usize) -> f64 {
    format!("{:.*}", d, x).parse().unwrap()
}
fn hex(b: &[u8]) -> String {
    b.iter().map(|x| format!("{x:02x}")).collect()
}
/// `ln |Gamma(x + i y)|` by Lanczos (g = 7, n = 9), `x > 0.5` (RIPPLES-1's and RIPPLES-2's hosts).
fn lngamma_abs(x: f64, y: f64) -> f64 {
    const G: f64 = 7.0;
    const C: [f64; 9] = [0.999_999_999_999_809_9, 676.520_368_121_885_1, -1_259.139_216_722_402_8, 771.323_428_777_653_1, -176.615_029_162_140_6, 12.507_343_278_686_905, -0.138_571_095_265_720_12, 9.984_369_578_019_572e-6, 1.505_632_735_149_311_6e-7];
    let (zr, zi) = (x - 1.0, y);
    let (mut ar, mut ai) = (C[0], 0.0);
    for k in 1..9 {
        let (dr, di) = (zr + k as f64, zi);
        let den = dr * dr + di * di;
        ar += C[k] * dr / den;
        ai -= C[k] * di / den;
    }
    let (tr, ti) = (zr + G + 0.5, zi);
    0.5 * (2.0 * PI).ln() + ((zr + 0.5) * (tr * tr + ti * ti).sqrt().ln() - zi * ti.atan2(tr)) - tr + 0.5 * (ar * ar + ai * ai).ln()
}
/// RIPPLES-1 line R's `A_W(omega) = 2 |M_W(omega)| / M_W(0)` for `|W|^2 = exp(-x^beta)`, `s = 0`:
/// `2 |Gamma((3 + i omega)/beta)| / Gamma(3/beta)`.
fn a_gamma(beta: f64, w: f64) -> f64 {
    2.0 * (lngamma_abs(3.0 / beta, w / beta) - lngamma_abs(3.0 / beta, 0.0)).exp()
}
fn beta_of(win: usize) -> f64 {
    [f64::NAN, 2.0, 1.0, 0.5][win]
}
/// One tier's contribution `G(x) = x^3 |W(x)|^2` at `t = ln x` for the Gamma windows.
fn g_gamma(win: usize, t: f64) -> f64 {
    (3.0 * t - (beta_of(win) * t).exp()).exp()
}
/// Every host sum is the bound tree (`holon_unify::ripples_c::tree`, the kernel's cascade order); the empty sum is 0.
fn psum(v: &[f64]) -> f64 {
    if v.is_empty() {
        return 0.0;
    }
    holon_unify::ripples_c::tree(v)
}
fn k1_cells(a: f64, plant: bool) -> f64 {
    let lp = (2.0 * H0_H * a).sqrt() / KSTAR_OVER_TG; // 1/k* at frame 1 in Planck lengths
    if plant { lp } else { lp / a }
}
fn omega(n: i64, m: i64) -> f64 {
    n as f64 * (2.0 * PI / 3f64.ln()) - m as f64 * (2.0 * PI / 2f64.ln())
}
/// The least-squares slope of `y` on `x`.
fn slope(x: &[f64], y: &[f64]) -> f64 {
    let n = x.len() as f64;
    let mx = psum(x) / n;
    let my = psum(y) / n;
    let sxy: Vec<f64> = x.iter().zip(y).map(|(a, b)| (a - mx) * (b - my)).collect();
    let sxx: Vec<f64> = x.iter().map(|a| (a - mx) * (a - mx)).collect();
    psum(&sxy) / psum(&sxx)
}
struct Chk<'a> {
    out: &'a mut String,
    gate: &'static str,
    ok: bool,
}
impl Chk<'_> {
    fn line(&mut self, good: bool, s: String) {
        self.ok &= good;
        let _ = writeln!(self.out, "  {} {s}  {}", self.gate, if good { "ok" } else { "RED" });
    }
    /// Against a printed figure, at the printed number of significant figures.
    fn fig(&mut self, name: &str, got: f64, want: f64, n: i32) {
        let g = sig(got, n);
        let good = g == sig(want, n);
        self.line(good, format!("{name}: {got:.10e} -> {g:e} against the printed {want:e} ({n} figures)"));
    }
    /// Against a printed figure, at the printed number of decimal places.
    fn dec(&mut self, name: &str, got: f64, want: f64, d: usize) {
        let g = decp(got, d);
        let good = g == decp(want, d);
        self.line(good, format!("{name}: {got:.10} -> {g:.d$} against the printed {want:.d$} ({d} places)"));
    }
}
fn verdict(out: &mut String, gate: &str, ok: bool, plant: Option<&str>) -> bool {
    let _ = writeln!(out, "{gate} {}", if ok { "GREEN" } else { "RED" });
    if let Some(p) = plant {
        let _ = writeln!(out, "{gate}-P {p}: {}", if ok { "MISSED (the gate stays GREEN; the plant FAILS)" } else { "caught (the gate is RED)" });
        return !ok;
    }
    ok
}

// ------------------------------------------------------------------------------------------------ G-H, the history
fn g_h(out: &mut String, plant: bool) -> bool {
    let mut c = Chk { out, gate: "G-H", ok: true };
    let k1 = [k1_cells(1.0, plant), k1_cells(3.53, plant)];
    c.fig("K1 (a = 1)", k1[0], 1.3407e27, 5);
    c.fig("K1 (a = 3.53)", k1[1], 7.136e26, 4);
    // the carrier's table: frame n, W_n = 2^(n-1), m_n = 2^(n-1) sqrt(n), reach 2^n - 1, each at its printed figures
    // (amendment 1, item 1.1: W_89 = 2^88 = 3.09e26 at three figures)
    let rows: [(i32, f64, i32, f64, i32, f64, i32); 7] = [
        (1, 1.0, 1, 1.0, 1, 1.0, 1),
        (2, 2.0, 1, 2.83, 3, 3.0, 1),
        (3, 4.0, 1, 6.93, 3, 7.0, 1),
        (10, 512.0, 3, 1619.0, 4, 1023.0, 4),
        (89, 3.09e26, 3, 2.92e27, 3, 6.19e26, 3),
        (90, 6.19e26, 3, 5.87e27, 3, 1.24e27, 3),
        (91, 1.24e27, 3, 1.18e28, 3, 2.48e27, 3),
    ];
    for (n, w, wf, m, mf, r, rf) in rows {
        let wn = 2f64.powi(n - 1);
        c.fig(&format!("frame {n}: W_n = 2^(n-1)"), wn, w, wf);
        c.fig(&format!("frame {n}: m_n = 2^(n-1) sqrt(n)"), wn * (n as f64).sqrt(), m, mf);
        c.fig(&format!("frame {n}: reach 2^n - 1"), 2f64.powi(n) - 1.0, r, rf);
    }
    // the frame count, in whole numbers: 2^(F-1) - 1 < K1 <= 2^F - 1 (the plant's sector: the a = 3.53 count)
    let mut count_ok = [true; 2];
    for (i, (&k, want)) in k1.iter().zip([91u32, 90]).enumerate() {
        let ki = k as u128; // K1 > 2^53 is a whole number in f64
        let f = (1..128u32).find(|&f| (1u128 << f) - 1 >= ki).unwrap();
        let lo = (1u128 << (f - 1)) - 1;
        let hi = (1u128 << f) - 1;
        let good = f == want && lo < ki && ki <= hi;
        count_ok[i] = good;
        c.line(good, format!("frames to cover the pivot (a = {}): 2^{} - 1 = {lo} < K1 = {ki} <= 2^{f} - 1 = {hi}: {f} frames against the staked {want}", ["1", "3.53"][i], f - 1));
    }
    // The wall clause, printed (amendment 1, item 1.2; not a pass condition): at every frame the doubling's front m_n, the turned
    // region's physical half-width W_n sqrt(n), m_tick_slab_bulk's wall distance m_n + 2 (z = 1) and the excess of the wall
    // distance over the half-width; beside it RIPPLES-2's wall-held history (front floor(W sqrt(n) - 2), at least 1).
    for (i, &k) in k1.iter().enumerate() {
        let held = wall_held(k);
        let fd = [91usize, 90][i];
        let nmax = fd.max(held.len());
        let _ = writeln!(c.out, "  G-H the wall clause, printed, a = {}:", ["1", "3.53"][i]);
        let _ = writeln!(c.out, "    {:>3} | {:>13} {:>13} {:>13} {:>8} | {:>13} {:>13} {:>13}", "n", "doubling m_n", "half-width", "m_n + 2", "excess", "held front", "held half-w.", "held reach");
        let mut nexcess = 0;
        for n in 1..=nmax {
            let d = if n <= fd {
                let m = 2f64.powi(n as i32 - 1) * (n as f64).sqrt();
                let half = 2f64.powi(n as i32 - 1) * (n as f64).sqrt();
                if n > 1 && m + 2.0 > half {
                    nexcess += 1;
                }
                format!("{m:>13.6e} {half:>13.6e} {:>13.6e} {:>8.3}", m + 2.0, m + 2.0 - half)
            } else {
                format!("{:>13} {:>13} {:>13} {:>8}", "", "", "", "")
            };
            let hh = held.get(n - 1).map(|&(f, h, r)| format!("{f:>13.6e} {h:>13.6e} {r:>13.6e}")).unwrap_or_default();
            let _ = writeln!(c.out, "    {n:>3} | {d} | {hh}");
        }
        let _ = writeln!(c.out, "  G-H printed: the doubling's wall distance exceeds its half-width at {nexcess} of the {} turned frames; RIPPLES-2's wall-held history covers the pivot at frame {} (RIPPLES-2's G-H1 records {}: {})", fd - 1, held.len(), [92, 91][i], held.len() == [92, 91][i]);
    }
    let ok = c.ok;
    let _ = writeln!(out, "G-H {}", if ok { "GREEN" } else { "RED" });
    if plant {
        let caught = !count_ok[1];
        let _ = writeln!(out, "G-H-P K1 with sqrt(a) in the numerator, read on its sector, the a = 3.53 frame count: {}", if caught { "caught (RED there)" } else { "MISSED (the plant FAILS)" });
        return caught;
    }
    ok
}
/// RIPPLES-2's wall-held history (`ripples2_host.rs`, `history`): per frame, the front `max(floor(W sqrt(n) - 2), 1)` physical
/// cells, the physical half-width and the comoving reach, until the reach covers `K1`.
fn wall_held(k1: f64) -> Vec<(f64, f64, f64)> {
    let (mut w, mut reach, mut n, mut v) = (1.0f64, 0.0f64, 1u64, Vec::new());
    loop {
        let wphys = w * (n as f64).sqrt();
        let m = (wphys - 2.0).floor().max(1.0);
        let step = m / (n as f64).sqrt();
        reach += step;
        v.push((m, wphys, reach));
        if reach >= k1 {
            return v;
        }
        w += step;
        n += 1;
    }
}

// ------------------------------------------------------------------------------------------------ G-TIERS, the closing frames
fn g_tiers(out: &mut String, plant: bool) -> bool {
    let mut c = Chk { out, gate: "G-TIERS", ok: true };
    let l23 = 3f64.log2();
    let (mut ineq_ok, mut phi_worst, mut s_ok) = (true, 0f64, true);
    let mut fj = vec![0u32; 61];
    for j in 1..=60u32 {
        // factor 2: f_j = j
        let (b2, f2) = (1u128 << j, j);
        let good2 = (1u128 << (f2 + 1)) >= b2 + 1 && b2 + 1 > (1u128 << f2);
        // factor 3: f_j = ceil(j log2 3) - 1 (the plant drops the - 1)
        let x = j as f64 * l23;
        let f3 = if plant { x.ceil() as u32 } else { x.ceil() as u32 - 1 };
        fj[j as usize] = f3;
        let b3 = 3u128.pow(j);
        let good3 = (1u128 << (f3 + 1)) >= b3 + 1 && b3 + 1 > (1u128 << f3);
        ineq_ok &= good2 && good3;
        if !good3 && (j <= 3 || j == 60) {
            let _ = writeln!(c.out, "  G-TIERS factor 3, j = {j}: f_j = {f3}: 2^(f_j + 1) = {} >= 3^j + 1 = {}: {}; 3^j + 1 > 2^f_j = {}: {}", 1u128 << (f3 + 1), b3 + 1, (1u128 << (f3 + 1)) >= b3 + 1, 1u128 << f3, b3 + 1 > (1u128 << f3));
        }
        // phi_j = frac(j log2 3), against j log2 3 - f_j from the whole numbers: s_j = 2^f_j / 3^j = 2^(-phi_j)
        let phi1 = x - x.floor();
        let s = (1u128 << f3) as f64 / b3 as f64;
        let phi2 = -s.log2();
        phi_worst = phi_worst.max((phi1 - phi2).abs());
        s_ok &= s > 0.5 && s < 1.0;
    }
    c.line(ineq_ok, "2^(f_j + 1) >= b^j + 1 > 2^(f_j) in whole numbers for j = 1 .. 60, b = 2 (f_j = j) and b = 3 (f_j = ceil(j log2 3) - 1), EXACT".to_string());
    c.line(phi_worst <= 1e-12, format!("phi_j = frac(j log2 3) against -log2(2^f_j / 3^j) for j = 1 .. 60: largest difference {phi_worst:.3e} (bar 1e-12)"));
    c.line(s_ok, "s_j = 2^f_j / 3^j lies in (1/2, 1) for j = 1 .. 60".to_string());
    // the table, at its printed figures
    let tab: [(u32, u32, f64, f64); 9] = [(1, 1, 0.585, 0.667), (2, 3, 0.170, 0.889), (3, 4, 0.755, 0.593), (4, 6, 0.340, 0.790), (5, 7, 0.925, 0.527), (6, 9, 0.510, 0.702), (7, 11, 0.095, 0.936), (56, 88, 0.758, 0.591), (57, 90, 0.343, 0.789)];
    for (j, f, phi, s) in tab {
        let x = j as f64 * l23;
        c.line(fj[j as usize] == f, format!("j = {j}: f_j = {} against the printed {f}", fj[j as usize]));
        c.dec(&format!("j = {j}: phi_j"), x - x.floor(), phi, 3);
        c.dec(&format!("j = {j}: s_j = 2^(-phi_j)"), 2f64.powf(-(x - x.floor())), s, 3);
    }
    // the pivot's tiers
    for (a, l3, l2, ph) in [(1.0, 56.86, 90.12, 0.115), (3.53, 56.28, 89.21, 0.205)] {
        let k = k1_cells(a, false);
        c.dec(&format!("log_3 K1 (a = {a})"), k.ln() / 3f64.ln(), l3, 2);
        c.dec(&format!("log2 K1 (a = {a})"), k.log2(), l2, 2);
        c.dec(&format!("frac(log2 K1) (a = {a})"), k.log2() - k.log2().floor(), ph, 3);
    }
    let ok = c.ok;
    verdict(out, "G-TIERS", ok, plant.then_some("f_j = ceil(j log2 3), off by one"))
}

// ------------------------------------------------------------------------------------------------ G-A, the arithmetic
fn g_a(out: &mut String, plant: bool) -> bool {
    let mut c = Chk { out, gate: "G-A", ok: true };
    let ln_f2 = if plant { 3f64.ln() } else { 2f64.ln() };
    c.fig("A_s ln 2, the factor-2 ladder's per-tier variance", A_S * ln_f2, 1.455e-9, 4);
    c.fig("A_s ln 3, the factor-3 ladder's", A_S * 3f64.ln(), 2.306e-9, 4);
    c.fig("the read frame log2(K1 / 2) (a = 1)", (k1_cells(1.0, false) / 2.0).log2(), 89.1, 3);
    c.fig("the read frame (a = 3.53)", (k1_cells(3.53, false) / 2.0).log2(), 88.2, 3);
    c.fig("the factor-2 pivot tier's closing frame log2 K1 (a = 1)", k1_cells(1.0, false).log2(), 90.1, 3);
    c.fig("log2 K1 (a = 3.53)", k1_cells(3.53, false).log2(), 89.2, 3);
    let ok = c.ok;
    verdict(out, "G-A", ok, plant.then_some("ln 3 used for the factor-2 ladder"))
}

// ------------------------------------------------------------------------------------------------ G-FOURIER
/// Gauss-Legendre nodes and weights on `[-1, 1]`.
fn gauss_legendre(n: usize) -> (Vec<f64>, Vec<f64>) {
    let (mut xs, mut ws) = (vec![0.0; n], vec![0.0; n]);
    for i in 0..n {
        let mut x = (PI * (i as f64 + 0.75) / (n as f64 + 0.5)).cos();
        let mut dp = 0.0;
        for _ in 0..100 {
            let (mut p0, mut p1) = (1.0, x);
            for k in 2..=n {
                let p2 = ((2 * k - 1) as f64 * x * p1 - (k - 1) as f64 * p0) / k as f64;
                p0 = p1;
                p1 = p2;
            }
            dp = n as f64 * (x * p1 - p0) / (x * x - 1.0);
            let dx = p1 / dp;
            x -= dx;
            if dx.abs() < 1e-16 {
                break;
            }
        }
        xs[i] = x;
        ws[i] = 2.0 / ((1.0 - x * x) * dp * dp);
    }
    (xs, ws)
}
/// `c_m = integral_0^1 Q(phi) e^(-2 pi i m phi) dphi` by Gauss-Legendre with 64 nodes per period (the stake's readout rule): `m`
/// panels, each a whole period; on panel `p` the node `phi = (p + u)/m` has phase `e^(-2 pi i u)` exactly.
fn c_m(q: &dyn Fn(f64) -> f64, m: usize, gl: &(Vec<f64>, Vec<f64>)) -> (f64, f64) {
    let (xs, ws) = gl;
    let (mut re, mut im) = (Vec::with_capacity(64 * m), Vec::with_capacity(64 * m));
    for p in 0..m {
        for k in 0..xs.len() {
            let u = 0.5 * (1.0 + xs[k]);
            let w = 0.5 * ws[k] / m as f64;
            let v = w * q((p as f64 + u) / m as f64);
            let a = -2.0 * PI * u;
            re.push(v * a.cos());
            im.push(v * a.sin());
        }
    }
    (psum(&re), psum(&im))
}
fn g_fourier(out: &mut String, plant: bool) -> bool {
    let mut c = Chk { out, gate: "G-FOURIER", ok: true };
    let d = 0.7;
    let gl = gauss_legendre(64);
    let wsum: f64 = gl.1.iter().sum();
    c.line((wsum - 2.0).abs() < 1e-14, format!("Gauss-Legendre, 64 nodes: the weights sum to {wsum:.17} (2 within 1e-14)"));
    let q = move |phi: f64| if plant { 1.0 + d * (0.5 - (phi + 0.5 - (phi + 0.5).floor())) } else { 1.0 + d * (0.5 - phi) };
    let (mut worst, mut wm, mut nbad) = (0f64, 0, 0);
    for m in 1..=512usize {
        let (re, im) = c_m(&q, m, &gl);
        // c_m = D / (2 pi i m) = -i D / (2 pi m)
        let (er, ei) = (0.0, -d / (2.0 * PI * m as f64));
        let rel = ((re - er).powi(2) + (im - ei).powi(2)).sqrt() / ei.abs();
        if rel > worst {
            worst = rel;
            wm = m;
        }
        if rel > 1e-12 {
            nbad += 1;
        }
        if m <= 3 || m == 512 {
            let _ = writeln!(c.out, "  G-FOURIER m = {m}: c_m = {re:.6e} {im:+.6e} i against D/(2 pi i m) = {er:.6e} {ei:+.6e} i, relative {rel:.3e}");
        }
    }
    c.line(worst <= 1e-12, format!("the planted sawtooth Q = 1 + D (1/2 - phi), D = 0.7: c_m = D/(2 pi i m) for 1 <= m <= 512, largest relative difference {worst:.3e} at m = {wm}, {nbad} of 512 above the bar 1e-12"));
    let ok = c.ok;
    verdict(out, "G-FOURIER", ok, plant.then_some("the jump placed at phi = 1/2"))
}

// ------------------------------------------------------------------------------------------------ G-FIG: the raster
/// A minimal inflate (RFC 1951), for the PNG of the staked crop.
struct Bits<'a> {
    d: &'a [u8],
    pos: usize,
    buf: u64,
    nb: u32,
}
impl Bits<'_> {
    fn get(&mut self, n: u32) -> Result<u32, String> {
        while self.nb < n {
            let b = *self.d.get(self.pos).ok_or("inflate: out of data")? as u64;
            self.pos += 1;
            self.buf |= b << self.nb;
            self.nb += 8;
        }
        let v = (self.buf & ((1u64 << n) - 1)) as u32;
        self.buf >>= n;
        self.nb -= n;
        Ok(v)
    }
}
struct Huff {
    count: [u16; 16],
    sym: Vec<u16>,
}
fn huff(len: &[u8]) -> Huff {
    let mut count = [0u16; 16];
    for &l in len {
        count[l as usize] += 1;
    }
    count[0] = 0;
    let mut offs = [0u16; 16];
    for i in 1..16 {
        offs[i] = offs[i - 1] + count[i - 1];
    }
    let mut sym = vec![0u16; len.len()];
    for (s, &l) in len.iter().enumerate() {
        if l != 0 {
            sym[offs[l as usize] as usize] = s as u16;
            offs[l as usize] += 1;
        }
    }
    Huff { count, sym }
}
fn decode(b: &mut Bits, h: &Huff) -> Result<u16, String> {
    let (mut code, mut first, mut index) = (0i32, 0i32, 0i32);
    for len in 1..16 {
        code |= b.get(1)? as i32;
        let cnt = h.count[len] as i32;
        if code - cnt < first {
            return Ok(h.sym[(index + (code - first)) as usize]);
        }
        index += cnt;
        first += cnt;
        first <<= 1;
        code <<= 1;
    }
    Err("inflate: bad code".into())
}
fn inflate_zlib(z: &[u8]) -> Result<Vec<u8>, String> {
    const LB: [u16; 29] = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258];
    const LE: [u8; 29] = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
    const DB: [u16; 30] = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577];
    const DE: [u8; 30] = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13];
    if z.len() < 6 || (z[0] as u16 * 256 + z[1] as u16) % 31 != 0 || z[0] & 15 != 8 {
        return Err("zlib: bad header".into());
    }
    let mut b = Bits { d: &z[2..], pos: 0, buf: 0, nb: 0 };
    let mut out: Vec<u8> = Vec::new();
    loop {
        let last = b.get(1)?;
        let typ = b.get(2)?;
        if typ == 0 {
            b.buf = 0;
            b.nb = 0;
            let p = b.pos;
            let len = u16::from_le_bytes([b.d[p], b.d[p + 1]]) as usize;
            out.extend_from_slice(&b.d[p + 4..p + 4 + len]);
            b.pos = p + 4 + len;
        } else {
            let (lit, dist) = if typ == 1 {
                let mut l = [0u8; 288];
                for (i, v) in l.iter_mut().enumerate() {
                    *v = if i < 144 { 8 } else if i < 256 { 9 } else if i < 280 { 7 } else { 8 };
                }
                (huff(&l), huff(&[5u8; 30]))
            } else if typ == 2 {
                let nlen = b.get(5)? as usize + 257;
                let ndist = b.get(5)? as usize + 1;
                let ncode = b.get(4)? as usize + 4;
                const ORD: [usize; 19] = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];
                let mut cl = [0u8; 19];
                for i in 0..ncode {
                    cl[ORD[i]] = b.get(3)? as u8;
                }
                let ch = huff(&cl);
                let mut lens = vec![0u8; nlen + ndist];
                let mut i = 0;
                while i < nlen + ndist {
                    let s = decode(&mut b, &ch)?;
                    if s < 16 {
                        lens[i] = s as u8;
                        i += 1;
                    } else {
                        let (v, r) = match s {
                            16 => (*lens.get(i.wrapping_sub(1)).ok_or("inflate: repeat with no length")?, 3 + b.get(2)? as usize),
                            17 => (0, 3 + b.get(3)? as usize),
                            _ => (0, 11 + b.get(7)? as usize),
                        };
                        for _ in 0..r {
                            *lens.get_mut(i).ok_or("inflate: too many lengths")? = v;
                            i += 1;
                        }
                    }
                }
                (huff(&lens[..nlen]), huff(&lens[nlen..]))
            } else {
                return Err("inflate: block type 3".into());
            };
            loop {
                let s = decode(&mut b, &lit)? as usize;
                if s < 256 {
                    out.push(s as u8);
                } else if s == 256 {
                    break;
                } else {
                    let s = s - 257;
                    let len = LB[s] as usize + b.get(LE[s] as u32)? as usize;
                    let ds = decode(&mut b, &dist)? as usize;
                    let d = DB[ds] as usize + b.get(DE[ds] as u32)? as usize;
                    if d > out.len() {
                        return Err("inflate: distance too far".into());
                    }
                    let st = out.len() - d;
                    for k in 0..len {
                        let v = out[st + k];
                        out.push(v);
                    }
                }
            }
        }
        if last == 1 {
            break;
        }
    }
    // Adler-32
    let p = 2 + b.pos;
    let want = u32::from_be_bytes([z[p], z[p + 1], z[p + 2], z[p + 3]]);
    let (mut s1, mut s2) = (1u32, 0u32);
    for &x in &out {
        s1 = (s1 + x as u32) % 65521;
        s2 = (s2 + s1) % 65521;
    }
    if (s2 << 16) | s1 != want {
        return Err("zlib: Adler-32 mismatch".into());
    }
    Ok(out)
}
/// The PNG's raw RGB rows (8-bit RGB, non-interlaced), unfiltered.
fn png_rgb(f: &[u8]) -> Result<(usize, usize, Vec<u8>), String> {
    if f.len() < 8 || f[..8] != [137, 80, 78, 71, 13, 10, 26, 10] {
        return Err("png: bad signature".into());
    }
    let (mut p, mut w, mut h, mut idat) = (8, 0usize, 0usize, Vec::new());
    while p + 8 <= f.len() {
        let n = u32::from_be_bytes([f[p], f[p + 1], f[p + 2], f[p + 3]]) as usize;
        let t = &f[p + 4..p + 8];
        let d = &f[p + 8..p + 8 + n];
        if t == b"IHDR" {
            w = u32::from_be_bytes([d[0], d[1], d[2], d[3]]) as usize;
            h = u32::from_be_bytes([d[4], d[5], d[6], d[7]]) as usize;
            if d[8] != 8 || d[9] != 2 || d[12] != 0 {
                return Err(format!("png: depth {} colour type {} interlace {}, not 8-bit RGB", d[8], d[9], d[12]));
            }
        } else if t == b"IDAT" {
            idat.extend_from_slice(d);
        }
        p += 12 + n;
    }
    let r = inflate_zlib(&idat)?;
    let st = 3 * w;
    if r.len() != h * (st + 1) {
        return Err("png: wrong data length".into());
    }
    let mut o = vec![0u8; w * h * 3];
    for y in 0..h {
        let ft = r[y * (st + 1)];
        for x in 0..st {
            let raw = r[y * (st + 1) + 1 + x] as i32;
            let a = if x >= 3 { o[y * st + x - 3] as i32 } else { 0 };
            let up = if y > 0 { o[(y - 1) * st + x] as i32 } else { 0 };
            let cc = if x >= 3 && y > 0 { o[(y - 1) * st + x - 3] as i32 } else { 0 };
            let v = match ft {
                0 => raw,
                1 => raw + a,
                2 => raw + up,
                3 => raw + ((a + up) >> 1),
                4 => {
                    let pp = a + up - cc;
                    let (pa, pb, pc) = ((pp - a).abs(), (pp - up).abs(), (pp - cc).abs());
                    raw + if pa <= pb && pa <= pc { a } else if pb <= pc { up } else { cc }
                }
                _ => return Err(format!("png: filter {ft}")),
            };
            o[y * st + x] = (v & 255) as u8;
        }
    }
    Ok((w, h, o))
}
/// The P6 page render: width, height and the offset of its pixels.
fn ppm(f: &[u8]) -> Result<(usize, usize, usize), String> {
    let mut p = 0;
    let mut tok = Vec::new();
    while tok.len() < 4 {
        while p < f.len() && f[p].is_ascii_whitespace() {
            p += 1;
        }
        if p < f.len() && f[p] == b'#' {
            while p < f.len() && f[p] != b'\n' {
                p += 1;
            }
            continue;
        }
        let s = p;
        while p < f.len() && !f[p].is_ascii_whitespace() {
            p += 1;
        }
        tok.push(String::from_utf8_lossy(&f[s..p]).to_string());
    }
    p += 1;
    if tok[0] != "P6" || tok[3] != "255" {
        return Err(format!("ppm: header {tok:?}"));
    }
    Ok((tok[1].parse().map_err(|_| "ppm: width")?, tok[2].parse().map_err(|_| "ppm: height")?, p))
}
const FIG_HEADER: [&str; 7] = [
    "# Planck 2018 X (arXiv:1807.06211v2), Fig. 28 left panel (TT,TE,EE): marginalized joint 68 %, 95 % and 99 % regions in (log10 omega_log, A_log).",
    "# Source PDF sha256 fa728dc0198ccfddd7132c0e0a29cca586a1431a045568a33d7a197a0427427d; page 37 rendered by pdftoppm 24.02.0 at -r 600;",
    "# crop box (x 336..1404, y 4887..5711) of the page render, 1069 x 825 px, sha256 e718b8f70888665fea2ee8c71c71fe95e99e9f304223e3d15ac0e7c693f97a5d.",
    "# Calibration: log10_omega = (x - 290.5)/352; A_log = (611.5 - (y - 0.5))/15750 (ticks at 0.008 every 126 px; one pixel 6.35e-5). Columns inside the frame, x = 293 .. 1026; rows y = 64 .. 608.",
    "# a95: the first run of 4 pixels, top down, of exactly the 95 % fill colour (153,197,248). a99: the first non-white pixel, the top of the 99 % outline stroke (an upper edge of the 99 % top).",
    "# The exact-colour rule excludes the outline stroke's anti-aliased blends, e.g. (144,192,247), which a colour range admits on near-vertical outline segments.",
    "x\tlog10_omega\ta95\ta99",
];
const FILL95: [u8; 3] = [153, 197, 248];
const FILL99: [u8; 3] = [214, 232, 252];
fn g_fig(out: &mut String, a: &[String], plant: Option<&str>) -> bool {
    let mut c = Chk { out, gate: "G-FIG", ok: true };
    let (pp, pn, pt) = (arg(a, "--ppm").expect("--ppm"), arg(a, "--png").expect("--png"), arg(a, "--tsv").expect("--tsv"));
    let pdf = arg(a, "--pdf").expect("--pdf");
    let pdf_sha = hex(&sha256(&std::fs::read(&pdf).expect("read the PDF")));
    c.line(pdf_sha == PDF_SHA, format!("the source PDF {pdf}: sha256 {pdf_sha} against the staked {PDF_SHA}"));
    // pdftoppm's version, printed (the render's equality to the committed PNG is tied to 24.02.0)
    let v = std::process::Command::new("/usr/bin/pdftoppm").arg("-v").output().map(|o| format!("{}{}", String::from_utf8_lossy(&o.stdout), String::from_utf8_lossy(&o.stderr))).unwrap_or_else(|e| format!("not run: {e}"));
    let first = v.lines().next().unwrap_or("").to_string();
    c.line(first.contains("24.02.0"), format!("pdftoppm -v: {first:?} (the stake's 24.02.0)"));
    // the page render and its crop, raw RGB rows
    let page = std::fs::read(&pp).expect("read the page render");
    let (pw, ph, off) = ppm(&page).expect("ppm");
    let _ = writeln!(c.out, "  G-FIG page 37 render: P6, {pw} x {ph} px, sha256 {}", hex(&sha256(&page)));
    let (x0, y0, w, h) = (336usize, 4887usize, 1069usize, 825usize);
    let mut crop = vec![0u8; w * h * 3];
    for y in 0..h {
        let s = off + ((y0 + y) * pw + x0) * 3;
        crop[y * w * 3..(y + 1) * w * 3].copy_from_slice(&page[s..s + w * 3]);
    }
    let raw_sha = hex(&sha256(&crop));
    let mut p6 = format!("P6\n{w} {h}\n255\n").into_bytes();
    p6.extend_from_slice(&crop);
    let _ = writeln!(c.out, "  G-FIG crop x 336..1404, y 4887..5711 ({w} x {h} px): raw RGB rows sha256 {raw_sha}; as a P6 file (\"P6\\n1069 825\\n255\\n\" + rows) sha256 {}", hex(&sha256(&p6)));
    // the staked digest is a PNG file's: its bytes carry e718b8f7..., and its pixels must be the render's crop
    let png = std::fs::read(&pn).expect("read the crop PNG");
    let png_sha = hex(&sha256(&png));
    c.line(png_sha == CROP_SHA, format!("the crop file {pn}: sha256 {png_sha} against the staked {CROP_SHA}"));
    match png_rgb(&png) {
        Ok((pw2, ph2, rgb)) => {
            let same = pw2 == w && ph2 == h && rgb == crop;
            c.line(same, format!("the crop file decodes to {pw2} x {ph2} 8-bit RGB, raw rows sha256 {}; equal byte for byte to the render's crop: {same}", hex(&sha256(&rgb))));
        }
        Err(e) => c.line(false, format!("the crop file does not decode: {e}")),
    }
    let px = |x: usize, y: usize| -> [u8; 3] {
        let i = (y * w + x) * 3;
        [crop[i], crop[i + 1], crop[i + 2]]
    };
    let origin = if plant == Some("origin") { 621.5 } else { 611.5 };
    let alog = |y: usize| (origin - (y as f64 - 0.5)) / 15750.0;
    let in_range = |p: [u8; 3]| (140..=165).contains(&p[0]) && (185..=210).contains(&p[1]) && p[2] >= 240;
    let is95 = |p: [u8; 3]| if plant == Some("range") { in_range(p) } else { p == FILL95 };
    let run4 = |x: usize, pred: &dyn Fn([u8; 3]) -> bool| (64..=605).find(|&y| (0..4).all(|i| pred(px(x, y + i))));
    let cols: Vec<usize> = (293..=1026).collect();
    let mut y95 = Vec::new();
    let mut y99 = Vec::new();
    for &x in &cols {
        y95.push(run4(x, &is95));
        y99.push(if plant == Some("a99fill") { run4(x, &|p| p == FILL99) } else { (64..=608).find(|&y| px(x, y) != [255, 255, 255]) });
    }
    // the TSV, regenerated
    let fmt = |y: Option<usize>| y.map(|y| format!("{:.5}", alog(y))).unwrap_or_else(|| "NA".into());
    let mut tsv = String::new();
    for l in FIG_HEADER {
        tsv.push_str(l);
        tsv.push('\n');
    }
    let mut rows = String::new();
    for (i, &x) in cols.iter().enumerate() {
        let _ = writeln!(rows, "{x}\t{:.5}\t{}\t{}", (x as f64 - 290.5) / 352.0, fmt(y95[i]), fmt(y99[i]));
    }
    tsv.push_str(&rows);
    let committed = std::fs::read_to_string(&pt).expect("read the committed TSV");
    let crow: String = committed.lines().filter(|l| !l.starts_with('#') && !l.starts_with("x\t")).map(|l| format!("{l}\n")).collect();
    let nrow_diff = rows.lines().zip(crow.lines()).filter(|(a, b)| a != b).count() + rows.lines().count().abs_diff(crow.lines().count());
    c.line(tsv == committed, format!("the committed TSV regenerated byte for byte: {} (regenerated sha256 {}, committed {}); the 734 data rows: {} rows differ", tsv == committed, hex(&sha256(tsv.as_bytes())), hex(&sha256(committed.as_bytes())), nrow_diff));
    let na = y95.iter().chain(&y99).filter(|y| y.is_none()).count();
    c.line(na == 0, format!("every column x = 293 .. 1026 has both a95 and a99: {} missing", na));
    // nesting: a95 <= a99 (in A_log), that is y95 >= y99
    let bad_nest: Vec<usize> = cols.iter().enumerate().filter(|(i, _)| matches!((y95[*i], y99[*i]), (Some(a), Some(b)) if a < b)).map(|(_, &x)| x).collect();
    c.line(bad_nest.is_empty(), format!("nesting a95 <= a99 in every column: {} columns violate it{}", bad_nest.len(), if bad_nest.is_empty() { String::new() } else { format!(" (first {:?}, last {:?})", bad_nest.first(), bad_nest.last()) }));
    // spikes: no column's a95 departs from both neighbours in the same direction by more than 14 pixels
    let mut spikes = Vec::new();
    let mut worst = (0i64, 0usize);
    for i in 1..cols.len() - 1 {
        if let (Some(a), Some(b), Some(cc)) = (y95[i - 1], y95[i], y95[i + 1]) {
            let (d1, d2) = (a as i64 - b as i64, cc as i64 - b as i64);
            if (d1 > 0 && d2 > 0) || (d1 < 0 && d2 < 0) {
                let dep = d1.abs().min(d2.abs());
                if dep > worst.0 {
                    worst = (dep, cols[i]);
                }
                if dep > 14 {
                    spikes.push((cols[i], dep));
                }
            }
        }
    }
    c.line(spikes.is_empty(), format!("spikes: the largest one-column departure of a95 from both neighbours is {} px at x = {} (bar 14 px); {} columns above the bar{}", worst.0, worst.1, spikes.len(), if spikes.is_empty() { String::new() } else { format!(": {spikes:?}") }));
    if plant == Some("range") {
        for x in [316usize, 319, 364, 365] {
            let _ = writeln!(c.out, "  G-FIG the colour-range reader at column {x}: a95 = {}", fmt(y95[x - 293]));
        }
    }
    // the frozen bars: the larger of the two 95 % tops in the columns bracketing x = 290.5 + 352 log10 omega
    let tab95: Vec<f64> = y95.iter().map(|y| y.map(alog).unwrap_or(f64::NAN)).collect();
    let bar = |lw: f64| -> (f64, usize, usize) {
        let xf = 290.5 + 352.0 * lw;
        let (xa, xb) = (xf.floor() as usize, xf.floor() as usize + 1);
        (tab95[xa - 293].max(tab95[xb - 293]), xa, xb)
    };
    let px1 = 1.0 / 15750.0;
    for (lw, want, two) in [(0.757, 0.00343, 0.0034), (0.456, 0.00368, 0.0037)] {
        let (b, xa, xb) = bar(lw);
        let good = (b - want).abs() <= px1 + 1e-15;
        c.line(good, format!("the frozen bar at log10 omega = {lw}: columns {xa}, {xb}, bar {b:.6} against {want} (RIPPLES-1's {two}) within one pixel {px1:.3e}: off by {:.3e}", (b - want).abs()));
    }
    for (f, want) in [(3f64, 0.00343), (9f64, 0.00368)] {
        let lw = (2.0 * PI / f.ln()).log10();
        let (b, xa, xb) = bar(lw);
        let _ = writeln!(c.out, "  G-FIG printed beside: at the exact log10(2 pi / ln {f}) = {lw:.5}, columns {xa}, {xb}, bar {b:.6} (against {want}: off by {:.3e})", (b - want).abs());
    }
    let ok = c.ok;
    let pname = plant.map(|p| match p {
        "range" => "the first draft's colour-range reader (r 140..165, g 185..210, b >= 240); it convicts on the spike check",
        "a99fill" => "a99 read as the first run of 4 pixels of the 99 % fill colour (214, 232, 252); it convicts on the nesting check",
        _ => "the A_log origin shifted by 10 pixels; it convicts on the frozen-bar check",
    });
    // each plant is judged on its own check, as the stake names it
    if let Some(p) = plant {
        let _ = writeln!(out, "G-FIG {}", if ok { "GREEN" } else { "RED" });
        let named = match p {
            "range" => !spikes.is_empty(),
            "a99fill" => !bad_nest.is_empty(),
            _ => out.lines().any(|l| l.contains("the frozen bar at log10") && l.ends_with("RED")),
        };
        let _ = writeln!(out, "G-FIG-P {}: {}", pname.unwrap(), if named { "caught (its named check is RED)" } else { "MISSED (its named check stays GREEN; the plant FAILS)" });
        return named;
    }
    verdict(out, "G-FIG", ok, None)
}

// ------------------------------------------------------------------------------------------------ jobs and logs (lane C; ripples_run.mjs and ripples_ref.rs)
enum Job {
    Batch { f: u64, recs: Vec<[f64; 16]> },
    OnOut { id: u64, k: u64, n: u64, args: Vec<f64> },
}
fn r16(v: &[f64]) -> [f64; 16] {
    let mut r = [0.0; 16];
    r[..v.len()].copy_from_slice(v);
    r
}
fn write_jobs(path: &str, jobs: &[Job]) {
    let mut w: Vec<u64> = Vec::new();
    for j in jobs {
        match j {
            Job::Batch { f, recs } => {
                w.extend([1, 0, *f, recs.len() as u64]);
                for r in recs {
                    w.extend(r.iter().map(|x| x.to_bits()));
                }
            }
            Job::OnOut { id, k, n, args } => {
                w.extend([3, *id, *k, *n, args.len() as u64]);
                w.extend(args.iter().map(|x| x.to_bits()));
            }
        }
    }
    let b: Vec<u8> = w.iter().flat_map(|x| x.to_le_bytes()).collect();
    std::fs::write(path, b).expect("write jobs");
}
struct Log {
    recs: Vec<[u64; 48]>,
    exps: Vec<(u64, Vec<u64>)>,
    refused: u64,
    ri: usize,
    ei: usize,
}
fn read_log(path: &str) -> Log {
    let bytes = std::fs::read(path).expect("read log");
    let w: Vec<u64> = bytes.chunks_exact(8).map(|c| u64::from_le_bytes(c.try_into().unwrap())).collect();
    let (mut recs, mut exps, mut refused) = (Vec::new(), Vec::new(), 0u64);
    let mut p = 0;
    while p < w.len() {
        let tag = w[p];
        p += 1;
        if tag == 1 {
            let n = w[p + 2] as usize;
            refused += n as u64 - w[p + 3];
            p += 4;
            let o0 = p + 16 * n;
            for k in 0..n {
                let mut o = [0u64; 48];
                o.copy_from_slice(&w[o0 + 48 * k..o0 + 48 * k + 48]);
                recs.push(o);
            }
            p = o0 + 48 * n;
        } else {
            let id = w[p];
            let na = w[p + 1] as usize;
            p += 2 + na;
            let nr = w[p] as usize;
            let rets = w[p + 1..p + 1 + nr].to_vec();
            p += 1 + nr;
            let nm = w[p] as usize;
            p += 1 + nm;
            exps.push((id, rets));
        }
    }
    Log { recs, exps, refused, ri: 0, ei: 0 }
}
impl Log {
    fn batch(&mut self, n: usize) -> Vec<[f64; 48]> {
        let v = self.recs[self.ri..self.ri + n].iter().map(|o| o.map(f64::from_bits)).collect();
        self.ri += n;
        v
    }
    fn retf(&mut self) -> f64 {
        let e = &self.exps[self.ei];
        self.ei += 1;
        f64::from_bits(e.1[0])
    }
}
/// The profile rule that decides (RIPPLES-1 amendment 3, section 5): `100 x 200` directions, one block of `2^15`.
const NMU: f64 = 100.0;
const NPHI: f64 = 200.0;
const NDIR: f64 = 20000.0;
fn prof_jobs(jobs: &mut Vec<Job>, ts: &[f64]) {
    for ch in ts.chunks(4096) {
        jobs.push(Job::Batch { f: 11, recs: ch.iter().map(|&t| r16(&[t, NMU, NPHI, 0.0, 15.0])).collect() });
    }
}
fn prof_read(log: &mut Log, n: usize) -> Vec<f64> {
    log.batch(n).iter().map(|o| o[0] / NDIR).collect()
}

/// The second rule, printed beside (RIPPLES-1 amendment 3, section 5): `200 x 400` directions, one block of `2^17`.
const NDIR8: f64 = 80000.0;
/// C-7's grid on amendment 2's range: `t_i = (i - 1000) / 100`, `i = 0 .. 2000`.
fn c7_grid_jobs(jobs: &mut Vec<Job>) {
    for (nmu, nphi, b) in [(NMU, NPHI, 15.0), (200.0, 400.0, 17.0)] {
        jobs.push(Job::Batch { f: 11, recs: (0..2001).map(|i| r16(&[(i as f64 - 1000.0) / 100.0, nmu, nphi, 0.0, b])).collect() });
    }
}

// ------------------------------------------------------------------------------------------------ G-TONE
/// The frozen grid (amendment 1, item 4): `u_i = (I_0 + i) h`, `h = ln 3 / 64`, `I_0 = -round(212 / h)`, `i = 0 .. N`,
/// `N = round(200 / h)`. The tier `j` of the point `i` sits at `t = (I_0 + i + 64 j) h`, so W-SHARP's profile is needed only on
/// the grid `t = m h`.
fn tone_grid() -> (f64, i64, i64) {
    let h = 3f64.ln() / 64.0;
    (h, -(212.0 / h).round() as i64, (200.0 / h).round() as i64)
}
/// The profile points `m = m_lo .. m_hi` with `t = m h` on amendment 2's range.
fn tone_prof_ms() -> (i64, i64) {
    let (h, _, _) = tone_grid();
    ((T_LO / h).ceil() as i64, (T_HI / h).floor() as i64)
}
/// C-7's `mel` (fn 12) at `w` on one profile, `n = 0` and `1`, each sum by `sxc_pairsum` over the 2,001 points.
fn mel_jobs(jobs: &mut Vec<Job>, prof: &[f64], w: f64) {
    let xth = (6.0 * PI * PI).cbrt();
    for n in 0..2 {
        let recs: Vec<[f64; 16]> = (0..2001).map(|i| r16(&[0.0, w, n as f64, 0.0, -1000.0, 100.0, i as f64, 2001.0, prof[i], xth])).collect();
        jobs.push(Job::Batch { f: 12, recs });
        jobs.push(Job::OnOut { id: 1, k: 0, n: 2001, args: vec![2001.0] });
        jobs.push(Job::OnOut { id: 1, k: 1, n: 2001, args: vec![2001.0] });
    }
}
/// The two pass-1 profiles of C-7 on amendment 2's grid (`100 x 200`, `200 x 400`), then the tone grid's profile.
fn tone_a_read(log: &mut Log) -> ([Vec<f64>; 2], Vec<f64>) {
    let p2 = prof_read(log, 2001);
    let p8: Vec<f64> = log.batch(2001).iter().map(|o| o[0] / NDIR8).collect();
    let (mlo, mhi) = tone_prof_ms();
    let pt = prof_read(log, (mhi - mlo + 1) as usize);
    ([p2, p8], pt)
}
fn omega3() -> f64 {
    2.0 * PI / 3f64.ln()
}
/// `2 |sum_i w_i D_i e^(-i W u_i)| / sum_i w_i D_i`, each sum the tree.
fn project(d: &[f64], u: &[f64], w: &[f64], om: f64) -> f64 {
    let s0: Vec<f64> = (0..d.len()).map(|i| w[i] * d[i]).collect();
    let sr: Vec<f64> = (0..d.len()).map(|i| w[i] * d[i] * (om * u[i]).cos()).collect();
    let si: Vec<f64> = (0..d.len()).map(|i| -w[i] * d[i] * (om * u[i]).sin()).collect();
    2.0 * (psum(&sr).powi(2) + psum(&si).powi(2)).sqrt() / psum(&s0)
}
fn g_tone(out: &mut String, la: &mut Log, lb: &mut Log, prev: Option<&mut Log>, plant: bool) -> bool {
    let mut c = Chk { out, gate: "G-TONE", ok: true };
    let om = omega(2, 1);
    let _ = writeln!(c.out, "  G-TONE Omega_(2,1) = 2 (2 pi / ln 3) - 2 pi / ln 2 = {om:.10}");
    c.line(la.refused == 0 && lb.refused == 0, format!("the kernel logs: {} and {} records refused", la.refused, lb.refused));
    let (_, pt) = tone_a_read(la);
    if let Some(p) = prev {
        // RIPPLES-1's C-7 profile log of record (the certified kernel), against this pass on the joined kernel, in bits
        let q2 = p.batch(2001);
        let q8 = p.batch(2001);
        la.ri = 0;
        let r2 = la.batch(2001);
        let r8 = la.batch(2001);
        let eq = q2.iter().zip(&r2).chain(q8.iter().zip(&r8)).filter(|(x, y)| x[0].to_bits() == y[0].to_bits()).count();
        let _ = writeln!(c.out, "  G-TONE printed beside: C-7's profile on the joined kernel against RIPPLES-1's j-c7a log of record, in bits: {eq} of 4002 equal");
        la.ri = 0;
        let _ = tone_a_read(la);
    }
    // C-7's mel: at Omega_(2,1) and at factor 3's omega, each on both rules
    let mut mw = [[[(0.0, 0.0); 2]; 2]; 2]; // [frequency][rule][n]
    for f in 0..2 {
        for rule in 0..2 {
            for n in 0..2 {
                lb.batch(2001);
                mw[f][rule][n] = (lb.retf(), lb.retf());
            }
        }
    }
    let a1 = |z: [(f64, f64); 2]| 2.0 * (z[1].0 * z[1].0 + z[1].1 * z[1].1).sqrt() / z[0].0;
    for rule in 0..2 {
        let _ = writeln!(c.out, "  G-TONE C-7 W-SHARP rule {}: M(0) = {:.10e} (the trapezoid's sum; M_W(0) = sum x 0.01 = {:.10e}), A_W(Omega_(2,1)) = {:.10e}, A_1 at factor 3 = {:.10e}", ["100 x 200", "200 x 400"][rule], mw[0][rule][0].0, mw[0][rule][0].0 / 100.0, a1(mw[0][rule]), a1(mw[1][rule]));
    }
    // (a) M(0) against 2 pi^2, within the Porod tail plus the two rules' difference
    let (m0, m0b) = (mw[0][0][0].0 / 100.0, mw[0][1][0].0 / 100.0);
    let tail = 12.0 * PI * (-10f64).exp();
    let bar_a = tail + (m0 - m0b).abs();
    c.line((m0 - 2.0 * PI * PI).abs() <= bar_a, format!("(a) C-7's W-SHARP M_W(0) on the 100 x 200 rule {m0:.10e} against 2 pi^2 = {:.10e}: off by {:.6e}; bar 12 pi e^-10 = {tail:.6e} plus the rules' difference {:.6e} = {bar_a:.6e}", 2.0 * PI * PI, (m0 - 2.0 * PI * PI).abs(), (m0 - m0b).abs()));
    // (b) A_1 at factor 3 against RIPPLES-2's G-WIN record, seven figures
    c.fig("(b) C-7's W-SHARP A_1 at factor 3, 100 x 200 rule, on the joined kernel, against RIPPLES-2's G-WIN 2.858971e-1", a1(mw[1][0]), 2.858971e-1, 7);
    let (h, i0, n) = tone_grid();
    let (mlo, mhi) = tone_prof_ms();
    let gs = |m: i64| (3.0 * m as f64 * h).exp() * pt[(m - mlo) as usize];
    // (b') the factor-3, constant-Q W-SHARP tier sum (G-SLOPE's formula, t in [-10, 10]) over one period, 64 points
    {
        let m0p = mlo - 128; // every tier in range present for every point: m0 + 63 + 64 < m_lo
        let d: Vec<f64> = (0..64i64).map(|i| psum(&(1..).map(|j| m0p + i + 64 * j).take_while(|&m| m <= mhi).filter(|&m| m >= mlo).map(gs).collect::<Vec<_>>())).collect();
        let u: Vec<f64> = (0..64).map(|i| (m0p + i) as f64 * h).collect();
        let a = project(&d, &u, &[1.0; 64], omega3());
        c.line((a - 2.858971e-1).abs() <= 1e-4, format!("(b) the factor-3, constant-Q W-SHARP tier sum over one period (64 points, spacing ln 3 / 64): A_1 = {a:.10e} against 2.858971e-1: off by {:.3e} (bar 1e-4, G-WIN's)", (a - 2.858971e-1).abs()));
    }
    let aw = [a1(mw[0][0]), a_gamma(2.0, om), a_gamma(1.0, om), a_gamma(0.5, om)];
    let printed = [0.0350, 0.0564, 0.0371, 0.0158];
    for w in 1..4 {
        c.fig(&format!("{}: 0.05 A_W(Omega_(2,1)), the closed form", WN[w]), 0.05 * aw[w], printed[w], 3);
    }
    let _ = writeln!(c.out, "  G-TONE printed beside, not gated: W-SHARP 0.05 A_W(Omega_(2,1)) through C-7 = {:.6e} (200 x 400 rule {:.6e}) against the stake's scratch 0.0350", 0.05 * aw[0], 0.05 * a1(mw[0][1]));
    // the planted ladder Q_j = 1 + 0.1 cos(2 pi phi_j), phi_j = frac(j log2 3) (the plant: frac(j log3 2))
    let l = if plant { 2f64.ln() / 3f64.ln() } else { 3f64.log2() };
    // the top tier from the grid's FIRST point, so that every point carries every tier up to t = 60
    let jmax = ((60.0 / h - i0 as f64) / 64.0).ceil() as i64 + 1;
    let q: Vec<f64> = (0..=jmax)
        .map(|j| {
            let x = j as f64 * l;
            1.0 + 0.1 * (2.0 * PI * (x - x.floor())).cos()
        })
        .collect();
    let first_t = (i0 + n + 64) as f64 * h; // the j = 1 tier at the last point, the highest j = 1 tier
    let last_t = (i0 + 64 * jmax) as f64 * h; // the top tier at the first point, the lowest top tier
    c.line(first_t < T_LO && last_t > 60.0, format!("every tier present: u from {:.6} to {:.6} ({} points, N h = {:.6} e-folds); tiers j = 1 .. {jmax}: the j = 1 tier sits at t <= {first_t:.6} (below -10) and the top tier at t >= {last_t:.6} (above 10 and 60) at every point", i0 as f64 * h, (i0 + n) as f64 * h, n + 1, n as f64 * h));
    let u: Vec<f64> = (0..=n).map(|i| (i0 + i) as f64 * h).collect();
    let hann: Vec<f64> = (0..=n).map(|i| 0.5 * (1.0 - (2.0 * PI * i as f64 / n as f64).cos())).collect();
    let trap: Vec<f64> = (0..=n).map(|i| if i == 0 || i == n { 0.5 } else { 1.0 }).collect();
    let mut nproj_red = 0;
    for w in 0..4 {
        let d: Vec<f64> = (0..=n)
            .map(|i| {
                let terms: Vec<f64> = (1..=jmax)
                    .filter_map(|j| {
                        let m = i0 + i + 64 * j;
                        let t = m as f64 * h;
                        let g = if w == 0 {
                            if m < mlo || m > mhi {
                                return None;
                            }
                            gs(m)
                        } else {
                            if t > 60.0 {
                                return None;
                            }
                            g_gamma(w, t)
                        };
                        Some(q[j as usize] * g)
                    })
                    .collect();
                psum(&terms)
            })
            .collect();
        let r = project(&d, &u, &hann, om);
        let rp = project(&d, &u, &trap, om);
        let want = 0.05 * aw[w];
        let rel = (r - want).abs() / want;
        nproj_red += (rel > 1e-2) as i32;
        c.line(rel <= 1e-2, format!("{}: the Hann projection of the tier sum onto Omega_(2,1) A = {r:.6e} against 0.05 A_W = {want:.6e}{}: relative {rel:.3e} (bar 1e-2)", WN[w], if w == 0 { " (C-7's)" } else { "" }));
        let _ = writeln!(c.out, "  G-TONE printed beside: {} the plain trapezoid over the same points {rp:.6e}, relative {:.3e}", WN[w], (rp - want).abs() / want);
    }
    let ok = c.ok;
    let _ = writeln!(out, "G-TONE {}", if ok { "GREEN" } else { "RED" });
    if plant {
        let caught = nproj_red == 4;
        let _ = writeln!(out, "G-TONE-P phi_j = frac(j log3 2), read on the (2,1) tone's projection: {nproj_red} of 4 windows RED: {}", if caught { "caught" } else { "MISSED (the plant FAILS)" });
        return caught;
    }
    ok
}

// ------------------------------------------------------------------------------------------------ G-SLOPE
/// A diagnostic only, never a gate: the fit with the unrounded ends ln(2 / (13,873 x 0.05)) and ln(2,500 / (13,873 x 0.05)).
static DIAG_ENDS: std::sync::atomic::AtomicBool = std::sync::atomic::AtomicBool::new(false);
fn fit_x() -> Vec<f64> {
    let (lo, hi) = if DIAG_ENDS.load(std::sync::atomic::Ordering::Relaxed) { ((2.0f64 / (13873.0 * 0.05)).ln(), (2500.0f64 / (13873.0 * 0.05)).ln()) } else { (FIT_LO, FIT_HI) };
    (0..FIT_N).map(|i| lo + (hi - lo) * i as f64 / (FIT_N - 1) as f64).collect()
}
const WIDTHS: [f64; 2] = [1.0, 3.53];
/// RIPPLES-2 line H's `K1` (amendment 1, item 2).
const K1_PRINTED: [f64; 2] = [1.3407e27, 7.136e26];
fn lnk1(ai: usize, plant: bool) -> f64 {
    (K1_PRINTED[ai] * if plant { 2.0 * PI } else { 1.0 }).ln()
}
/// W-SHARP's profile points for the fit, in the order the jobs carry them: factor, width, fit point, tier, for every tier
/// `j >= 1` with `t = ln(k b^j)` on amendment 2's range.
fn slope_ts() -> Vec<f64> {
    let mut v = Vec::new();
    for b in [2f64, 3.0] {
        for ai in 0..2 {
            for &x in &fit_x() {
                let base = x - lnk1(ai, false);
                for j in 1.. {
                    let t = base + j as f64 * b.ln();
                    if t > T_HI {
                        break;
                    }
                    if t >= T_LO {
                        v.push(t);
                    }
                }
            }
        }
    }
    v
}
fn g_slope(out: &mut String, log: Option<&mut Log>, plant: bool) -> bool {
    let mut c = Chk { out, gate: "G-SLOPE", ok: true };
    // printed: [ladder][window][width], with each cell's printed significant figures
    let printed: [[[f64; 2]; 4]; 3] = [
        [[1.035e-3, 1.968e-3], [-2.18e-5, -1.716e-4], [5.6e-6, 5.3e-6], [-1.6e-9, -2.2e-9]],
        [[-1.257e-3, -2.659e-3], [2.785e-4, -5.772e-4], [6.03e-5, -4.01e-5], [-1.53e-6, 1.25e-6]],
        [[-0.0062, -0.0213], [-0.0301, -0.0164], [-0.0103, -0.0224], [-0.0033, -0.0037]],
    ];
    let figs: [[[i32; 2]; 4]; 3] = [[[4, 4], [3, 4], [2, 2], [2, 2]], [[4, 4], [4, 4], [3, 3], [3, 3]], [[2, 3], [3, 3], [3, 3], [2, 2]]];
    let names = ["factor 2, constant Q", "factor 3, constant Q", "factor 3, sawtooth D = 0.7"];
    let xs = fit_x();
    let l23 = 3f64.log2();
    let saw = |j: i64| {
        let x = j as f64 * l23;
        1.0 + 0.7 * (0.5 - (x - x.floor()))
    };
    // W-SHARP from lane C, in the order of slope_ts: [factor*2 + width][point] -> (j, t, G)
    let mut sharp: Vec<Vec<Vec<(i64, f64, f64)>>> = Vec::new();
    if let Some(log) = log {
        c.line(log.refused == 0, format!("the kernel log: {} records refused", log.refused));
        let ts = slope_ts();
        let prof = prof_read(log, ts.len());
        let _ = writeln!(c.out, "  G-SLOPE W-SHARP: {} profile points from lane C (C-7's profile, the 100 x 200 rule, on amendment 2's range t in [-10, 10]; no tier outside it)", ts.len());
        let mut pi = 0usize;
        for b in [2f64, 3.0] {
            for ai in 0..2 {
                let mut per = Vec::new();
                for &x in &xs {
                    let base = x - lnk1(ai, false);
                    let mut tj = Vec::new();
                    for j in 1i64.. {
                        let t = base + j as f64 * b.ln();
                        if t > T_HI {
                            break;
                        }
                        if t >= T_LO {
                            assert_eq!(t.to_bits(), ts[pi].to_bits());
                            tj.push((j, t, (3.0 * t).exp() * prof[pi]));
                            pi += 1;
                        }
                    }
                    per.push(tj);
                }
                sharp.push(per);
            }
        }
    } else {
        let _ = writeln!(c.out, "  G-SLOPE W-SHARP not computed under the plant or the diagnostic (its cells are printed, not gated; the plant is read on the Gamma windows' cells with teeth)");
    }
    let mx = psum(&xs) / FIT_N as f64;
    let sxx = psum(&xs.iter().map(|x| (x - mx) * (x - mx)).collect::<Vec<_>>());
    let (mut nred_teeth, mut ngated) = (0, 0);
    for lad in 0..3 {
        let b: f64 = if lad == 0 { 2.0 } else { 3.0 };
        let q = |j: i64| if lad == 2 { saw(j) } else { 1.0 };
        for w in 0..4 {
            if w == 0 && sharp.is_empty() {
                continue;
            }
            for ai in 0..2 {
                let lk = lnk1(ai, plant);
                let mut porod = Vec::new();
                let ys: Vec<f64> = xs
                    .iter()
                    .enumerate()
                    .map(|(i, &x)| {
                        let d = if w == 0 {
                            let pts = &sharp[(if lad == 0 { 0 } else { 2 }) + ai][i];
                            let d = psum(&pts.iter().map(|&(j, _, g)| q(j) * g).collect::<Vec<_>>());
                            // the Porod tail dropped past t = 10 (x^3 |W|^2 -> 12 pi / x) and the x^3 below t = -10
                            let base = x - lk;
                            let tl: Vec<f64> = (1i64..).map(|j| (j, base + j as f64 * b.ln())).take_while(|&(_, t)| t <= 60.0).filter(|&(_, t)| t > T_HI || t < T_LO).map(|(j, t)| q(j) * if t > T_HI { 12.0 * PI * (-t).exp() } else { (3.0 * t).exp() }).collect();
                            porod.push(if tl.is_empty() { 0.0 } else { psum(&tl) } / d);
                            d
                        } else {
                            let base = x - lk;
                            psum(&(1i64..).map(|j| (j, base + j as f64 * b.ln())).take_while(|&(_, t)| t <= 60.0).map(|(j, t)| q(j) * g_gamma(w, t)).collect::<Vec<_>>())
                        };
                        d.ln()
                    })
                    .collect();
                let got = slope(&xs, &ys);
                let want = printed[lad][w][ai];
                let nf = figs[lad][w][ai];
                let place = 10f64.powi(want.abs().log10().floor() as i32 - (nf - 1));
                let fine = place <= 1e-6 * (1.0 + 1e-9);
                let atfig = sig(got, nf) == sig(want, nf);
                let d = (got - want).abs();
                let good = if fine { d <= 1e-6 } else { atfig };
                let teeth = !((lad == 0 && (w == 3 || w == 2)) || (lad == 1 && w == 3));
                let cell = format!("{}, {}, a = {}: s_* = {got:.6e} against the printed {want:e} ({nf} figures, last place {place:.0e}): ", names[lad], WN[w], WIDTHS[ai]);
                if w == 0 {
                    let bound = psum(&xs.iter().zip(&porod).map(|(x, p)| (x - mx).abs() * p).collect::<Vec<_>>()) / sxx;
                    let _ = writeln!(c.out, "  G-SLOPE printed beside, not gated: {cell}C-7's route against the stake's scratch figure, off by {d:.3e}; the bound on s_* from the tiers dropped outside t in [-10, 10] (Porod's 12 pi / x past 10, x^3 below -10) {bound:.3e}");
                    continue;
                }
                ngated += 1;
                if teeth && !good {
                    nred_teeth += 1;
                }
                let bar = if fine { format!("held to 1e-6 absolute: off by {d:.3e}") } else { format!("held to its printed figures: {} -> {:e}", if atfig { "equal" } else { "differ" }, sig(got, nf)) };
                c.line(good, format!("{cell}{bar}{}", if teeth { "" } else { " (below the bar's own scale: printed, not claimed in G-SLOPE-P's sector)" }));
            }
        }
    }
    let ok = c.ok;
    let _ = writeln!(out, "G-SLOPE {} ({ngated} gated cells)", if ok { "GREEN" } else { "RED" });
    if plant {
        let caught = nred_teeth > 0;
        let _ = writeln!(out, "G-SLOPE-P the fit centred on 2 pi / k* in place of 1 / k*, read on the cells with teeth (the W-GAUSS cells and the sawtooth row): {nred_teeth} RED: {}", if caught { "caught" } else { "MISSED (the plant FAILS)" });
        return caught;
    }
    ok
}

// ------------------------------------------------------------------------------------------------ main
fn arg(a: &[String], n: &str) -> Option<String> {
    a.iter().position(|x| x == n).map(|i| a[i + 1].clone())
}

// ------------------------------------------------------------------------------------------------ lane D-W's gates on the kernel
// (amendment 1 item 6, step 5 (i)): G-MOVER, G-TRIPLE, G-CONE and their plants, read from ripples3_run.mjs's logs after
// ripples3_ref prints EQUAL. Each log line: the job, ' = ', the return and the six trees (U, T1, T2, T3, TL, TB) as bits, '-'
// outside the job's mask.
struct MomRow {
    f: u32,
    trees: [Option<f64>; 6],
}
fn mom_rows(path: &str) -> Vec<MomRow> {
    let text = std::fs::read_to_string(path).expect("D-W log");
    let mut v = Vec::new();
    for line in text.lines() {
        if !line.starts_with("mom ") {
            continue;
        }
        let (job, res) = line.split_once(" = ").expect("a log line");
        let w: Vec<&str> = job.split_whitespace().collect();
        let r: Vec<&str> = res.split_whitespace().collect();
        assert_eq!(r[0], "1", "a refused mom call in {path}");
        let mut trees = [None; 6];
        for k in 0..6 {
            if r[1 + k] != "-" {
                trees[k] = Some(f64::from_bits(u64::from_str_radix(r[1 + k], 16).unwrap()));
            }
        }
        v.push(MomRow { f: w[1].parse().unwrap(), trees });
    }
    v
}
/// G-MOVER: under the mover rule `Y_i = 1 - 2^(-f)` on every axis, so `E_1 = 3(1 - 2^-f)`, `E_2 = 3(1 - 2^-f)^2`,
/// `E_3 = (1 - 2^-f)^3`, each to `1e-12`. The plant (`m_3 = 5`, `F = 5`) must turn it red at `f >= 3`.
fn g_mover(out: &mut String, log: &str, plant: bool) -> bool {
    let mut c = Chk { out, gate: "G-MOVER", ok: true };
    for r in mom_rows(log) {
        let y = 1.0 - 0.5f64.powi(r.f as i32);
        let want = [3.0 * y, 3.0 * y * y, y * y * y];
        let got = [r.trees[1].unwrap(), r.trees[2].unwrap(), r.trees[3].unwrap()];
        let d = (0..3).map(|k| (got[k] - want[k]).abs()).fold(0.0, f64::max);
        c.line(d <= 1e-12, format!("f = {}: E_1 {:.15e}, E_2 {:.15e}, E_3 {:.15e} against {:.15e}, {:.15e}, {:.15e}: largest |difference| {d:.3e} (bar 1e-12); sum U {:.15e}", r.f, got[0], got[1], got[2], want[0], want[1], want[2], r.trees[0].unwrap()));
    }
    let ok = c.ok;
    verdict(out, "G-MOVER", ok, plant.then_some("m_3 = 5 in the mover's multipliers"))
}
/// G-TRIPLE: the coherent recursion with multipliers `3^(n-1)` against lane D's decoherent `p_j`, `j = 1 .. 4`, to `1e-12`:
/// `p = 1 - sum TL` at `f = j`, `l = 3^j`. Lane D's `p_j` are re-taken on the joined kernel and first checked equal in bits to
/// `raw_p.tsv` (`5768bf2f`). The plant (`m_2 = 2`) must turn it red at `j = 2 .. 4`.
fn g_triple(out: &mut String, log: &str, raw_now: &str, raw_committed: &str, plant: bool) -> bool {
    let mut c = Chk { out, gate: "G-TRIPLE", ok: true };
    let rows = |p: &str| -> Vec<String> { std::fs::read_to_string(p).expect("raw_p").lines().filter(|l| l.starts_with("p\t")).map(|l| l.to_string()).collect() };
    let (now, com) = (rows(raw_now), rows(raw_committed));
    c.line(now == com, format!("lane D's p_1 .. p_5 re-taken on the joined kernel equal raw_p.tsv in bits: {}", now == com));
    let pd: Vec<f64> = com.iter().map(|l| f64::from_bits(u64::from_str_radix(l.split('\t').nth(2).unwrap().trim_start_matches("0x"), 16).unwrap())).collect();
    for r in mom_rows(log) {
        let p = 1.0 - r.trees[4].unwrap();
        let d = (p - pd[r.f as usize - 1]).abs();
        c.line(d <= 1e-12, format!("j = {}: the coherent recursion's p = 1 - sum TL {:.15e} against lane D's p_j {:.15e}: |difference| {d:.3e} (bar 1e-12)", r.f, p, pd[r.f as usize - 1]));
    }
    let ok = c.ok;
    verdict(out, "G-TRIPLE", ok, plant.then_some("m_2 = 2 in the tripling list"))
}
/// G-CONE: `A_f(D) = 0` exactly for `max_i |D_i| > 2^f - 1`: with the pad `p = 1`, the weight beyond the reach, `sum TB`, is
/// `0.0` exactly at `f = 1 .. 5`. The plant (`m_3 = 8`) must turn it red at `f >= 3`.
fn g_cone(out: &mut String, log: &str, plant: bool) -> bool {
    let mut c = Chk { out, gate: "G-CONE", ok: true };
    for r in mom_rows(log) {
        let tb = r.trees[5].unwrap();
        c.line(tb == 0.0, format!("f = {}: the weight beyond the reach 2^f - 1 = {}, on the cube padded by one: sum TB = {tb:e} (EXACT 0)", r.f, (1u64 << r.f) - 1));
    }
    let ok = c.ok;
    verdict(out, "G-CONE", ok, plant.then_some("m_3 = 8, past the doubling"))
}

fn main() {
    let a: Vec<String> = std::env::args().collect();
    if a.len() < 2 {
        eprintln!("usage: ripples3_host g-h|g-tiers|g-a|g-fourier|g-fig|g-tone|g-slope|prep ... (see the file's header)");
        std::process::exit(2);
    }
    let plant = a.iter().any(|x| x == "--plant");
    let mut out = String::new();
    let pass = match a[1].as_str() {
        "g-h" => g_h(&mut out, plant),
        "g-tiers" => g_tiers(&mut out, plant),
        "g-a" => g_a(&mut out, plant),
        "g-fourier" => g_fourier(&mut out, plant),
        // lane D-W on the kernel (amendment 1 item 6): the logs of ripples3_run.mjs after ripples3_ref prints EQUAL
        "g-mover" => g_mover(&mut out, &a[2], plant),
        "g-triple" => g_triple(&mut out, &a[2], &a[3], &a[4], plant),
        "g-cone" => g_cone(&mut out, &a[2], plant),
        "g-fig" => {
            let p = arg(&a, "--plant");
            g_fig(&mut out, &a, p.as_deref())
        }
        "prep" => {
            let (what, path) = (a[2].as_str(), a[3].as_str());
            let mut jobs = Vec::new();
            match what {
                "tone-a" => {
                    c7_grid_jobs(&mut jobs);
                    let (h, _, _) = tone_grid();
                    let (mlo, mhi) = tone_prof_ms();
                    let ts: Vec<f64> = (mlo..=mhi).map(|m| m as f64 * h).collect();
                    prof_jobs(&mut jobs, &ts);
                    println!("prep tone-a: C-7's profile on amendment 2's grid, 2,001 points on the 100 x 200 and the 200 x 400 rules; {} profile points t = m ln3/64, m = {mlo} .. {mhi}, on the 100 x 200 rule", ts.len());
                }
                "tone-b" => {
                    let mut la = read_log(&arg(&a, "--prev").expect("--prev <tone-a.log>"));
                    let (profs, _) = tone_a_read(&mut la);
                    for w in [omega(2, 1), omega3()] {
                        for p in &profs {
                            mel_jobs(&mut jobs, p, w);
                        }
                    }
                    println!("prep tone-b: C-7's mel at Omega_(2,1) = {:.10} and at factor 3's omega = {:.10}, n = 0 and 1, on both rules' profiles from tone-a", omega(2, 1), omega3());
                }
                "slope" => {
                    let ts = slope_ts();
                    prof_jobs(&mut jobs, &ts);
                    println!("prep slope: {} profile points", ts.len());
                }
                _ => {
                    eprintln!("prep: tone-a|tone-b|slope");
                    std::process::exit(2);
                }
            }
            write_jobs(path, &jobs);
            return;
        }
        "g-tone" => {
            let mut la = read_log(&arg(&a, "--log-a").expect("--log-a"));
            let mut lb = read_log(&arg(&a, "--log-b").expect("--log-b"));
            let mut prev = arg(&a, "--c7a").map(|p| {
                let d = hex(&sha256(&std::fs::read(&p).expect("read the j-c7a log")));
                let _ = writeln!(out, "  G-TONE RIPPLES-1's j-c7a log {p}: sha256 {d}, the record's {C7A_SHA}: {}", d == C7A_SHA);
                read_log(&p)
            });
            g_tone(&mut out, &mut la, &mut lb, prev.as_mut(), plant)
        }
        "g-slope" => {
            if a.iter().any(|x| x == "--diag-ends-exact") {
                DIAG_ENDS.store(true, std::sync::atomic::Ordering::Relaxed);
                println!("DIAGNOSTIC, not a gate and not the bound fit: the Gamma windows' cells with the unrounded fit ends");
            }
            let mut log = if plant || DIAG_ENDS.load(std::sync::atomic::Ordering::Relaxed) { None } else { Some(read_log(&arg(&a, "--log").expect("--log"))) };
            g_slope(&mut out, log.as_mut(), plant)
        }
        x => {
            eprintln!("ripples3_host: unknown command {x}");
            std::process::exit(2);
        }
    };
    print!("{out}");
    std::process::exit(if pass { 0 } else { 1 });
}
