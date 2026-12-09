//! ARRAY-DRIVE-1's capture and analysis binary (stake `conformance/omega/ARRAY_DRIVE1_STAKE.md`).
//!
//!   array-drive1 support                 the checks the stake makes before P0: NVML support
//!                                        (energy counter, per-process utilisation), the
//!                                        globaltimer step, the dispatch launch, placement, and
//!                                        the work-unit sizing of N5
//!   array-drive1 p0-block <n> <attempt>  one P0 block: 6 C0 trials with the pulse, every SM a
//!                                        sensor; exit 3 = block void (G-GPU-IDLE), 4 = fault
//!   array-drive1 p0-commit               the P0 commit: void rates and projection, the
//!                                        clustering decision and layout, G-WAVE, method, floors
//!   array-drive1 null-block <n> <attempt> one NULL trial (60 s, no drive, no pulse)
//!
//! Data go to $ARRAY_DRIVE1_DATA (default ~/.local/share/holon/array_drive1).

use holon_gpu::array_drive::analysis::{self, Aligned, Method};
use holon_gpu::array_drive::grid::{self, GridAcc, TrialGrid};
use holon_gpu::array_drive::instrument::{self, Instrument, TrialPlan, ROLE_NONE, ROLE_SENSOR, ROLE_SOURCE};
use holon_gpu::array_drive::layout::{self, Layout, SEED};
use holon_gpu::array_drive::nvml::Nvml;
use holon_gpu::array_drive::stats::{self, Rng};
use serde_json::{json, Value};
use std::path::{Path, PathBuf};
use std::process::Command;

const PRESETTLE_NS: u64 = 10_000_000_000;
const DISCARD_NS: u64 = 2_000_000_000; // the first 2 s of the pre-settle (nothing is recorded in it)
const P0_CAPTURE_NS: u64 = 4_200_000_000;
const PULSE_AT_NS: u64 = 2_000_000_000;
const PULSE_LEN_NS: u64 = 100_000_000;
const DRIVE_PERIOD_NS: u64 = 20_000_000; // the frozen square wave: 10 ms on, 10 ms off
const NULL_CAPTURE_NS: u64 = 60_000_000_000;
const RING_CAP: u32 = 1 << 16;
const P0_BLOCKS: usize = 10;
const P0_PER_BLOCK: usize = 6;

fn data_dir() -> PathBuf {
    if let Ok(d) = std::env::var("ARRAY_DRIVE1_DATA") {
        return PathBuf::from(d);
    }
    let home = std::env::var("HOME").unwrap_or_else(|_| ".".into());
    PathBuf::from(home).join(".local/share/holon/array_drive1")
}

fn sh(cmd: &str, args: &[&str]) -> String {
    match Command::new(cmd).args(args).output() {
        Ok(o) => String::from_utf8_lossy(&o.stdout).to_string() + &String::from_utf8_lossy(&o.stderr),
        Err(e) => format!("<{cmd} failed: {e}>"),
    }
}

/// The processes holding the device, from `nvidia-smi -q -d PIDS` (compute and graphics).
fn device_processes() -> (Vec<(u32, String, String)>, String) {
    let raw = sh("nvidia-smi", &["-q", "-d", "PIDS"]);
    let mut out = Vec::new();
    let mut pid: Option<u32> = None;
    let mut ty = String::new();
    for line in raw.lines() {
        let t = line.trim();
        if let Some(v) = t.strip_prefix("Process ID") {
            pid = v.trim_start_matches([' ', ':']).trim().parse().ok();
        } else if let Some(v) = t.strip_prefix("Type") {
            ty = v.trim_start_matches([' ', ':']).trim().to_string();
        } else if let Some(v) = t.strip_prefix("Name") {
            if let Some(p) = pid.take() {
                out.push((p, ty.clone(), v.trim_start_matches([' ', ':']).trim().to_string()));
            }
        }
    }
    (out, raw)
}

/// The record of one before-or-after idle check (G-GPU-IDLE).
fn idle_record() -> (Value, Vec<(u32, String, String)>) {
    let me = std::process::id();
    let (procs, raw) = device_processes();
    let compute = sh("nvidia-smi", &["--query-compute-apps=pid,process_name,used_memory", "--format=csv"]);
    let grace = sh(&format!("{}/.local/bin/grace-sched", std::env::var("HOME").unwrap_or_default()), &["status"]);
    // Amendment 3: the display server (type G, name ending /Xorg) may be listed; it is recorded as excepted and
    // voids only through a utilisation sample inside the trial.
    let is_xorg = |t: &str, n: &str| t == "G" && n.ends_with("/Xorg");
    let excepted: Vec<(u32, String, String)> = procs.iter().filter(|(p, t, n)| *p != me && is_xorg(t, n)).cloned().collect();
    let others: Vec<(u32, String, String)> = procs.iter().filter(|(p, t, n)| *p != me && !is_xorg(t, n)).cloned().collect();
    (
        json!({
            "own_pid": me,
            "excepted": excepted.iter().map(|(p, t, n)| json!({"pid": p, "type": t, "name": n})).collect::<Vec<_>>(),
            "processes": procs.iter().map(|(p, t, n)| json!({"pid": p, "type": t, "name": n})).collect::<Vec<_>>(),
            "others": others.iter().map(|(p, t, n)| json!({"pid": p, "type": t, "name": n})).collect::<Vec<_>>(),
            "compute_apps_csv": compute,
            "grace_status": grace,
            "nvidia_smi_pids_raw": raw,
        }),
        others,
    )
}

fn write_json(path: &Path, v: &Value) {
    if let Some(d) = path.parent() {
        std::fs::create_dir_all(d).expect("data dir");
    }
    std::fs::write(path, serde_json::to_string_pretty(v).unwrap()).expect("write json");
}

fn read_json(path: &Path) -> Value {
    serde_json::from_str(&std::fs::read_to_string(path).unwrap_or_else(|e| panic!("{}: {e}", path.display()))).unwrap()
}

fn work_iters() -> u32 {
    let p = data_dir().join("support/support.json");
    if p.exists() {
        read_json(&p)["work_iters"].as_u64().map(|v| v as u32).unwrap_or(0)
    } else {
        0
    }
}

const BURN_ITERS: u32 = 200;

/// Roles for P0 and the support placement run: every SM senses, the source SMs carry the step.
/// The sensors' sleep after each sample, in ns: 0 as frozen; set by ARRAY_DRIVE1_SLEEP_NS for the low-duty sensor.
fn sensor_sleep_ns() -> u32 {
    std::env::var("ARRAY_DRIVE1_SLEEP_NS").ok().and_then(|s| s.parse().ok()).unwrap_or(0)
}

/// The duty test: every SM senses, no pulse, at a ladder of sleeps; prints what the card does at each.
fn duty() -> i32 {
    let nv = Nvml::open(0).expect("nvml");
    let ins = Instrument::new(0).expect("instrument");
    let iters = work_iters();
    let source: Vec<usize> = (0..4).collect();
    let roles = roles_all_sense(ins.n_smid, &source);
    let sensors: Vec<usize> = (4..ins.n_sm).collect();
    println!("sleep ns | median ns | p99.9 ns | coverage | clock dev | pstate pre>after | SM MHz pre>after | watts | temp C");
    for &sl in &[0u32, 12_000, 40_000, 90_000, 400_000] {
        let plan = TrialPlan {
            roles: roles.clone(),
            occ: vec![0.0; ins.n_smid],
            presettle_ns: 6_000_000_000,
            capture_ns: 2_000_000_000,
            drive_period_ns: 0,
            pulse: None,
            work_iters: iters,
            burn_iters: BURN_ITERS,
            sensor_sleep_ns: sl,
            drain_order: (0..ins.n_smid).collect(),
            ring_cap: RING_CAP,
        };
        let out = run_one(&ins, &nv, &plan, &sensors, &[]);
        let r = &out.record;
        let watts = r["energy_mj"].as_f64().map(|e| e / 1000.0 / 8.05);
        println!(
            "{sl} | {} | {} | {:.5} | {:.4} | {}>{} | {}>{} | {:.0} | {}",
            r["duration_median_ns"], r["duration_p999_ns"], r["coverage"].as_f64().unwrap_or(0.0), r["clock_worst_dev"].as_f64().unwrap_or(0.0),
            r["pstate_presettle_end"], r["pstate_after"], r["snapshot_presettle_end"]["sm_mhz"], r["snapshot_after"]["sm_mhz"],
            watts.unwrap_or(0.0), r["snapshot_after"]["temp_c"]
        );
        std::thread::sleep(std::time::Duration::from_secs(3));
    }
    0
}

fn roles_all_sense(n: usize, source: &[usize]) -> Vec<i32> {
    (0..n).map(|s| if source.contains(&s) { ROLE_SOURCE } else { ROLE_SENSOR }).collect()
}

// ------------------------------------------------------------------------------------ support

fn support() -> i32 {
    let dir = data_dir().join("support");
    std::fs::create_dir_all(&dir).unwrap();
    let mut rep = serde_json::Map::new();
    let (idle_before, others) = idle_record();
    rep.insert("idle_before".into(), idle_before);
    println!("other processes on the device: {:?}", others);

    // NVML support (G-GPU-IDLE's pre-freeze check, with the energy counter, M9).
    let nv = match Nvml::open(0) {
        Ok(n) => n,
        Err(e) => {
            println!("NVML: {e}");
            rep.insert("nvml_open".into(), json!(e));
            write_json(&dir.join("support.json"), &Value::Object(rep));
            return 4;
        }
    };
    let energy = nv.energy_mj();
    let putil = nv.process_utilization(instrument::cpu_us_now().saturating_sub(10_000_000));
    let snap = nv.snapshot();
    println!("energy counter: {:?}", energy);
    println!("per-process utilisation: {:?}", putil.as_ref().map(|v| v.len()));
    println!("snapshot: {:?}", snap);
    rep.insert("energy_counter".into(), json!(format!("{:?}", energy)));
    rep.insert("energy_counter_supported".into(), json!(energy.is_ok()));
    rep.insert("process_utilization".into(), json!(format!("{:?}", putil)));
    rep.insert("process_utilization_supported".into(), json!(putil.is_ok()));
    rep.insert("snapshot".into(), snap.to_json());

    let ins = match Instrument::new(0) {
        Ok(i) => i,
        Err(e) => {
            println!("instrument: {e}");
            rep.insert("instrument".into(), json!(e));
            write_json(&dir.join("support.json"), &Value::Object(rep));
            return 4;
        }
    };
    println!("device: {} SMs (attribute), %nsmid {}", ins.n_sm, ins.n_smid);
    rep.insert("n_sm".into(), json!(ins.n_sm));
    rep.insert("n_smid".into(), json!(ins.n_smid));
    let step = ins.gtimer_step(200_000).unwrap_or(0);
    println!("globaltimer step: {step} ns (G/10 = {} ns)", grid::G_NS / 10);
    rep.insert("gtimer_step_ns".into(), json!(step));

    // Section 5 (i): the dispatch launch, printed only.
    let (map, _) = ins.probe_dispatch().expect("probe");
    let strides: Vec<i64> = map.windows(2).map(|w| w[1] as i64 - w[0] as i64).collect();
    println!("dispatch: %smid by blockIdx {:?}", map);
    println!("dispatch: consecutive differences {:?}", strides);
    rep.insert("dispatch_smid_by_block".into(), json!(map));
    rep.insert("dispatch_differences".into(), json!(strides));

    // Work-unit sizing (N5) and the placement check (G-PLACE): every SM senses for 1 s.
    let source: Vec<usize> = (0..4).collect();
    let roles = roles_all_sense(ins.n_smid, &source);
    let mut sizing = Vec::new();
    let mut chosen = 0u32;
    for &iters in &[250u32, 500, 1000, 2000, 4000] {
        let plan = TrialPlan {
            roles: roles.clone(),
            occ: vec![0.0; ins.n_smid],
            presettle_ns: 2_000_000_000,
            capture_ns: 1_000_000_000,
            drive_period_ns: 0,
            pulse: None,
            work_iters: iters,
            burn_iters: BURN_ITERS,
            sensor_sleep_ns: sensor_sleep_ns(),
            drain_order: (0..ins.n_smid).collect(),
            ring_cap: RING_CAP,
        };
        let raw = ins.run_trial(&plan).expect("trial");
        let sensors: Vec<usize> = (4..ins.n_sm).collect();
        let (med, p999) = grid::duration_percentiles(&raw.acc, &sensors);
        let g = grid::finish(&raw.acc, &raw.drain_pos, None, &source);
        let cov = grid::coverage(&g, &sensors, &source);
        let unplaced: Vec<usize> = (0..ins.n_sm).filter(|&s| raw.placed[s] == 0).collect();
        let lost: u64 = raw.lost.iter().sum();
        let clk = grid::clock_rule(&raw.acc, &sensors, &source, None);
        println!(
            "iters {iters}: median {med} ns, 99.9th {p999} ns, coverage {cov:.5}, unplaced {:?}, lost {lost}, clock worst {:.4}",
            unplaced, clk.worst_dev
        );
        sizing.push(json!({"iters": iters, "median_ns": med, "p999_ns": p999, "coverage": cov,
            "unplaced": unplaced, "lost": lost, "clock_worst_dev": clk.worst_dev,
            "clock_median_mhz": clk.median_mhz.iter().map(|(s, m)| json!([s, m])).collect::<Vec<_>>()}));
        // N5: median <= G/4 and 99.9th < G. Take the largest work unit that meets it with
        // coverage of at least 99 % (G-SIM), so each sample is as long as the grid allows.
        if med <= (grid::G_NS / 4) as f64 && p999 < grid::G_NS as f64 && cov >= 0.99 && unplaced.is_empty() && lost == 0 {
            chosen = iters;
        }
    }
    rep.insert("sizing".into(), json!(sizing));
    rep.insert("work_iters".into(), json!(chosen));
    println!("work unit chosen: {chosen} iterations");
    let (idle_after, others2) = idle_record();
    rep.insert("idle_after".into(), idle_after);
    rep.insert("snapshot_after".into(), nv.snapshot().to_json());
    println!("other processes after: {:?}", others2);
    write_json(&dir.join("support.json"), &Value::Object(rep));
    if chosen == 0 { 4 } else { 0 }
}


// ------------------------------------------------------------------------------------ the drive sweep (discovery)
// Amendment 2's D2 read as amendment 5 fixes it: the injectors switched on and off at a stepped frequency, every sensor
// read on the wall timer (ns a work unit), on the cycle counter (cycles a work unit) and on their ratio (the SM's clock
// against the global timer). Discovery: every read here counts as zero until restaked alone.

fn fft(re: &mut [f64], im: &mut [f64]) {
    let n = re.len();
    let mut j = 0usize;
    for i in 1..n {
        let mut bit = n >> 1;
        while j & bit != 0 {
            j ^= bit;
            bit >>= 1;
        }
        j ^= bit;
        if i < j {
            re.swap(i, j);
            im.swap(i, j);
        }
    }
    let mut len = 2;
    while len <= n {
        let ang = -2.0 * std::f64::consts::PI / len as f64;
        let (wr, wi) = (ang.cos(), ang.sin());
        for start in (0..n).step_by(len) {
            let (mut cr, mut ci) = (1.0f64, 0.0f64);
            for k in 0..len / 2 {
                let (a, b) = (start + k, start + k + len / 2);
                let (xr, xi) = (re[b] * cr - im[b] * ci, re[b] * ci + im[b] * cr);
                re[b] = re[a] - xr;
                im[b] = im[a] - xi;
                re[a] += xr;
                im[a] += xi;
                let t = cr * wr - ci * wi;
                ci = cr * wi + ci * wr;
                cr = t;
            }
        }
        len <<= 1;
    }
}

/// The Hann-windowed amplitude and phase of `x` (bins of `G_NS`) at exactly `f` Hz, over `x[lo..hi]`; a sine of
/// amplitude `a` reads `a`. The phase is that of `a cos(2 pi f t - phase)` with `t` counted from `t0_s` before `x[0]`.
fn line(x: &[f64], lo: usize, hi: usize, f: f64, t0_s: f64) -> (f64, f64) {
    let n = hi - lo;
    let dt = grid::G_NS as f64 * 1e-9;
    let (mut sr, mut si, mut sw) = (0.0, 0.0, 0.0);
    for b in 0..n {
        let w = 0.5 - 0.5 * (2.0 * std::f64::consts::PI * (b as f64 + 0.5) / n as f64).cos();
        let ph = 2.0 * std::f64::consts::PI * f * (t0_s + (lo + b) as f64 * dt + 0.5 * dt);
        sr += w * x[lo + b] * ph.cos();
        si += w * x[lo + b] * ph.sin();
        sw += w;
    }
    (2.0 * (sr * sr + si * si).sqrt() / sw, si.atan2(sr))
}

fn median(v: &mut Vec<f64>) -> f64 {
    v.retain(|x| x.is_finite());
    if v.is_empty() {
        return f64::NAN;
    }
    v.sort_by(|a, b| a.partial_cmp(b).unwrap());
    v[v.len() / 2]
}

fn sweep(args: &[String]) -> i32 {
    if args.len() < 7 {
        eprintln!("usage: array-drive1 sweep <tag> <arm c0|s|f8|all> <occupancy> <seconds a step> <f1,f2,... Hz; 0 = no drive>");
        return 2;
    }
    let (tag, arm) = (args[2].as_str(), args[3].as_str());
    let occ: f32 = args[4].parse().expect("occupancy");
    let secs: f64 = args[5].parse().expect("seconds");
    // The steps, each a drive frequency and a strength (the injectors' occupancy). `band:<lo>:<hi>`: 8 steps an
    // octave, one step in ten with no drive; `tongue`, `locks`, `gain`: the lists of amendments 10 and 11. Each of
    // those in an order drawn from the committed seed and the tag. Otherwise a list `f` or `f@strength`, as given.
    let shuffled = |mut v: Vec<(f64, f32)>| -> Vec<(f64, f32)> {
        Rng::derive(SEED, &format!("sweep/{}", args[2])).shuffle(&mut v);
        v
    };
    let plan_steps: Vec<(f64, f32)> = if let Some(r) = args[6].strip_prefix("band:") {
        let v: Vec<f64> = r.split(':').map(|x| x.parse().expect("band edge")).collect();
        let mut f: Vec<(f64, f32)> =
            (0..).map(|j| v[0] * 2f64.powf(j as f64 / 8.0)).take_while(|&x| x <= v[1] * 1.0001).map(|x| (x, occ)).collect();
        let zeros = f.len().div_ceil(10);
        f.extend(std::iter::repeat((0.0, occ)).take(zeros));
        shuffled(f)
    } else if args[6] == "tongue" {
        let mut f: Vec<(f64, f32)> = (0..=20).map(|j| (18.0 + 0.2 * j as f64, occ)).collect();
        f.extend(std::iter::repeat((0.0, occ)).take(3));
        shuffled(f)
    } else if args[6] == "locks" {
        let mut f = Vec::new();
        for x in [12.5, 50.0 / 3.0, 25.0, 100.0 / 3.0, 40.0, 50.0, 200.0 / 3.0, 75.0, 100.0] {
            f.push((x, occ));
            f.push((1.03 * x, occ));
        }
        f.extend(std::iter::repeat((0.0, occ)).take(2));
        shuffled(f)
    } else if args[6] == "gain" {
        let mut f = Vec::new();
        for x in [1.09, 3.0, 20.0, 50.0] {
            for o in [1.0 / 32.0, 1.0 / 16.0, 0.125, 0.25, 0.5, 0.75, 1.0f32] {
                f.push((x, o));
            }
        }
        f.extend(std::iter::repeat((0.0, occ)).take(4));
        shuffled(f)
    } else {
        args[6]
            .split(',')
            .map(|x| match x.split_once('@') {
                Some((a, b)) => (a.parse().expect("frequency"), b.parse().expect("strength")),
                None => (x.parse().expect("frequency"), occ),
            })
            .collect()
    };
    let freqs: Vec<f64> = plan_steps.iter().map(|p| p.0).collect();
    let iters = work_iters();
    if iters == 0 {
        eprintln!("no work unit sized: run `array-drive1 support` first");
        return 4;
    }
    let dir = data_dir().join(format!("sweep/{tag}"));
    std::fs::create_dir_all(&dir).unwrap();
    let nv = Nvml::open(0).expect("nvml");
    let ins = Instrument::new(0).expect("instrument");
    let l1 = Layout::l1(ins.n_sm).expect("L1");
    let source = l1.source.clone();
    let inj: Vec<usize> = match arm {
        "c0" => Vec::new(),
        "s" => l1.walls().into_iter().chain(l1.interior.iter().copied()).collect(),
        "f8" => l1.far8.clone(),
        // the partner SM of every sensor pair: the pilot found SM 2k and 2k + 1 in lockstep
        "all" => (4..ins.n_sm).filter(|s| s % 2 == 1).collect(),
        _ => {
            eprintln!("arm?");
            return 2;
        }
    };
    let sensors: Vec<usize> = (0..ins.n_sm).filter(|s| !source.contains(s) && !inj.contains(s)).collect();
    let presettle_ns: u64 = 2_000_000_000;
    let t0_s = presettle_ns as f64 * 1e-9;
    let capture_ns = (secs * 1e9) as u64;
    let n_bins = (capture_ns / grid::G_NS) as usize;
    let n_fft = n_bins.next_power_of_two();
    let df = 1e9 / grid::G_NS as f64 / n_fft as f64;
    let n_keep = (n_fft / 2).min(32768);
    let names = ["dur", "clk", "rate"];
    use std::io::Write;
    let mut tsv = std::io::BufWriter::new(std::fs::File::create(dir.join("lines.tsv")).unwrap());
    write!(tsv, "step\tf_hz\tsm\tmean_ns\tmean_cycles").unwrap();
    for nm in names {
        write!(tsv, "\t{nm}_half\t{nm}_f\t{nm}_2f\t{nm}_3f\t{nm}_ph_f\t{nm}_ph_half\t{nm}_floor_f\t{nm}_floor_half").unwrap();
    }
    writeln!(tsv).unwrap();
    let mut spec = std::io::BufWriter::new(std::fs::File::create(dir.join("spectra.f32")).unwrap());
    let mut steps = Vec::new();
    // The price grid's thermal logs: a sustained 55 W load takes the card from 70 C to 73 C in 10 s and to 75 C in 60 s.
    let mut start_mark: u32 = 72;
    for (k, &(f, occ)) in plan_steps.iter().enumerate() {
        // the thermal mark: a step starts at or below 72 C; the mark drops by 3 C (to no lower than 55 C) each time a
        // step ends at 83 C or above. Nothing polls the card inside a step.
        let mut waited = 0u32;
        while nv.temperature().unwrap_or(0) > start_mark {
            std::thread::sleep(std::time::Duration::from_secs(5));
            waited += 5;
        }
        let temp_b = nv.temperature().unwrap_or(0);
        let mut roles = roles_all_sense(ins.n_smid, &source);
        let mut occv = vec![0.0f32; ins.n_smid];
        for &s in &inj {
            roles[s] = instrument::ROLE_INJECTOR;
            occv[s] = occ;
        }
        let period = if f > 0.0 && !inj.is_empty() { (1e9 / f).round() as u64 } else { 0 };
        let fd = if period > 0 { 1e9 / period as f64 } else { f };
        let plan = TrialPlan {
            roles,
            occ: occv,
            presettle_ns,
            capture_ns,
            drive_period_ns: period,
            pulse: None,
            work_iters: iters,
            burn_iters: BURN_ITERS,
            sensor_sleep_ns: sensor_sleep_ns(),
            drain_order: (0..ins.n_smid).collect(),
            ring_cap: RING_CAP,
        };
        let out = run_one(&ins, &nv, &plan, &sensors, &source);
        let g = out.grid.as_ref().expect("grid");
        let temp_a = nv.temperature().unwrap_or(0);
        let nb = g.n_bins.min(n_bins);
        // the three series of every sensor, each as its relative deviation from its own mean
        let mut mean_abs = vec![vec![0f64; n_fft / 2]; 3];
        let mut common = vec![vec![0f64; nb]; 3];
        let mut ratios: Vec<Vec<f64>> = vec![Vec::new(); 12]; // per series: half, f, 2f, 3f against their floors
        let win: Vec<f64> = (0..nb).map(|b| 0.5 - 0.5 * (2.0 * std::f64::consts::PI * (b as f64 + 0.5) / nb as f64).cos()).collect();
        let sw: f64 = win.iter().sum();
        let near = |b: usize| -> bool {
            // a bin within four of a line of the drive
            if fd <= 0.0 {
                return false;
            }
            let h = b as f64 * df / (fd / 2.0);
            (h - h.round()).abs() * (fd / 2.0) < 4.0 * df && h.round() >= 1.0
        };
        let mut thin: Vec<usize> = Vec::new();
        let mut rate_sum = 0.0f64;
        for &s in &sensors {
            let raw: Vec<(f64, f64)> = (0..nb)
                .map(|b| (g.mean2[s * g.n_bins + b] as f64 * 2.0, g.clk1[s * g.n_bins + b] as f64))
                .collect();
            let ok: Vec<bool> = raw.iter().map(|&(d, c)| d > 0.0 && c > 0.0).collect();
            // a sensor with fewer than half its bins filled is not read (its SM was not claimed, or it stalled)
            if 2 * ok.iter().filter(|&&o| o).count() < nb {
                thin.push(s);
                continue;
            }
            let cnt = ok.iter().filter(|&&o| o).count().max(1) as f64;
            let md = raw.iter().zip(&ok).filter(|(_, &o)| o).map(|(v, _)| v.0).sum::<f64>() / cnt;
            let mc = raw.iter().zip(&ok).filter(|(_, &o)| o).map(|(v, _)| v.1).sum::<f64>() / cnt;
            let mr = raw.iter().zip(&ok).filter(|(_, &o)| o).map(|(v, _)| v.1 / v.0).sum::<f64>() / cnt;
            rate_sum += mr;
            write!(tsv, "{k}\t{fd:.6}\t{s}\t{md:.3}\t{mc:.3}").unwrap();
            for q in 0..3 {
                let x: Vec<f64> = (0..nb)
                    .map(|b| {
                        if !ok[b] {
                            0.0
                        } else {
                            match q {
                                0 => raw[b].0 / md - 1.0,
                                1 => raw[b].1 / mc - 1.0,
                                _ => raw[b].1 / raw[b].0 / mr - 1.0,
                            }
                        }
                    })
                    .collect();
                for b in 0..nb {
                    common[q][b] += x[b] / sensors.len() as f64;
                }
                let mut re = vec![0f64; n_fft];
                let mut im = vec![0f64; n_fft];
                for b in 0..nb {
                    re[b] = x[b] * win[b];
                }
                fft(&mut re, &mut im);
                let amp: Vec<f64> = (0..n_fft / 2).map(|i| 2.0 * (re[i] * re[i] + im[i] * im[i]).sqrt() / sw).collect();
                for i in 0..n_fft / 2 {
                    mean_abs[q][i] += amp[i] / sensors.len() as f64;
                }
                let floor = |fc: f64| -> f64 {
                    let (lo, hi) = (((0.8 * fc) / df) as usize, (((1.25 * fc) / df) as usize).min(n_fft / 2 - 1));
                    let mut v: Vec<f64> = (lo.max(2)..=hi).filter(|&b| !near(b)).map(|b| amp[b]).collect();
                    median(&mut v)
                };
                if fd > 0.0 {
                    let (ah, ph) = line(&x, 0, nb, fd / 2.0, t0_s);
                    let (a1, p1) = line(&x, 0, nb, fd, t0_s);
                    let (a2, _) = line(&x, 0, nb, 2.0 * fd, t0_s);
                    let (a3, _) = line(&x, 0, nb, 3.0 * fd, t0_s);
                    let (f1, fh) = (floor(fd), floor(fd / 2.0));
                    write!(tsv, "\t{ah:.4e}\t{a1:.4e}\t{a2:.4e}\t{a3:.4e}\t{p1:.4}\t{ph:.4}\t{f1:.4e}\t{fh:.4e}").unwrap();
                    ratios[4 * q].push(ah / fh);
                    ratios[4 * q + 1].push(a1 / f1);
                    ratios[4 * q + 2].push(a2 / floor(2.0 * fd));
                    ratios[4 * q + 3].push(a3 / floor(3.0 * fd));
                } else {
                    write!(tsv, "\t\t\t\t\t\t\t\t").unwrap();
                }
            }
            writeln!(tsv).unwrap();
        }
        // the spectra: per series, the sensors' mean amplitude and the amplitude of the sensors' mean series
        let mut growth = Vec::new();
        for q in 0..3 {
            let mut re = vec![0f64; n_fft];
            let mut im = vec![0f64; n_fft];
            for b in 0..nb {
                re[b] = common[q][b] * win[b];
            }
            fft(&mut re, &mut im);
            for i in 0..n_keep {
                spec.write_all(&(mean_abs[q][i] as f32).to_le_bytes()).unwrap();
            }
            for i in 0..n_keep {
                spec.write_all(&((2.0 * (re[i] * re[i] + im[i] * im[i]).sqrt() / sw) as f32).to_le_bytes()).unwrap();
            }
            if fd > 0.0 {
                // the common series' lines in the three thirds of the capture: growth, and the phase held or not
                let t = nb / 3;
                let th: Vec<Value> = (0..3)
                    .map(|j| {
                        let (ah, ph) = line(&common[q], j * t, (j + 1) * t, fd / 2.0, t0_s);
                        let (a1, p1) = line(&common[q], j * t, (j + 1) * t, fd, t0_s);
                        json!({"half": ah, "ph_half": ph, "f": a1, "ph_f": p1})
                    })
                    .collect();
                let (ah, ph) = line(&common[q], 0, nb, fd / 2.0, t0_s);
                let (a1, p1) = line(&common[q], 0, nb, fd, t0_s);
                // the stake's R-BUILD: the half line in consecutive windows of 8 drive cycles
                let wl = (8.0 * 1e9 / fd / grid::G_NS as f64).round() as usize;
                let wins: Vec<Value> = (0..nb / wl.max(1))
                    .map(|j| {
                        let (a, p) = line(&common[q], j * wl, (j + 1) * wl, fd / 2.0, t0_s);
                        json!([a, p])
                    })
                    .collect();
                // the series folded on two drive periods, 100 bins (the drive is on in bins 0..25 and 50..75)
                let dt_s = grid::G_NS as f64 * 1e-9;
                let mut acc = vec![(0.0f64, 0u32); 100];
                for b in 0..nb {
                    let ph = ((t0_s + (b as f64 + 0.5) * dt_s) * fd / 2.0).fract();
                    let i = ((ph * 100.0) as usize).min(99);
                    acc[i].0 += common[q][b];
                    acc[i].1 += 1;
                }
                let fold: Vec<Value> = acc.iter().map(|&(a, c)| if c > 0 { json!(a / c as f64) } else { Value::Null }).collect();
                growth.push(json!({"series": names[q], "half": ah, "ph_half": ph, "f": a1, "ph_f": p1, "thirds": th, "half_windows_of_8_cycles": wins, "folded_two_periods": fold}));
            }
        }
        spec.flush().unwrap();
        tsv.flush().unwrap();
        // the clock (the sensors' mean ratio, cycles a ns) over 10 ms blocks: its mean in MHz, its lowest and highest
        let read_n = (sensors.len() - thin.len()).max(1) as f64;
        let scale = sensors.len() as f64 / read_n;
        let clock_mhz = rate_sum / read_n * 1000.0;
        let blocks: Vec<f64> = common[2].chunks(grid::CLOCK_BLOCK_BINS).filter(|c| c.len() == grid::CLOCK_BLOCK_BINS).map(|c| scale * c.iter().sum::<f64>() / c.len() as f64).collect();
        let lo = blocks.iter().cloned().fold(f64::INFINITY, f64::min);
        let hi = blocks.iter().cloned().fold(f64::NEG_INFINITY, f64::max);
        let r = &out.record;
        let wall_s = (r["cpu_us_end"].as_u64().unwrap_or(0).saturating_sub(r["cpu_us_start"].as_u64().unwrap_or(0))) as f64 * 1e-6;
        let power_w = r["energy_mj"].as_u64().map(|e| e as f64 * 1e-3 / wall_s.max(1e-9));
        let med: Vec<f64> = ratios.iter_mut().map(median).collect();
        let max: Vec<f64> = ratios.iter().map(|v| v.iter().cloned().fold(f64::NAN, f64::max)).collect();
        println!(
            "step {k:3} f {fd:9.3} Hz  {temp_b}->{temp_a} C  {:6.1} W  clock dev {:.4}  median line/floor: dur f {:8.1} half {:6.1} | clk f {:8.1} half {:6.1} | rate f {:8.1} half {:6.1}{}",
            power_w.unwrap_or(f64::NAN), r["clock_worst_dev"].as_f64().unwrap_or(f64::NAN),
            med[1], med[0], med[5], med[4], med[9], med[8],
            if out.void_idle { "  (another process on the card)" } else { "" }
        );
        steps.push(json!({
            "step": k, "f_hz": fd, "occupancy": occ, "period_ns": period,
            "clock_mean_mhz": clock_mhz, "clock_lo_mhz": clock_mhz * (1.0 + lo), "clock_hi_mhz": clock_mhz * (1.0 + hi), "temp_before": temp_b, "temp_after": temp_a, "cool_wait_s": waited,
            "power_w": power_w, "void_clock": out.void_clock, "void_idle": out.void_idle,
            "clock_worst_dev": r["clock_worst_dev"], "clock_worst_sm": r["clock_worst_sm"], "pstate_changed": r["pstate_changed"], "start_mark_c": start_mark,
            "throttle_before": r["throttle_before"], "throttle_after": r["throttle_after"],
            "snapshot_before": r["snapshot_before"], "snapshot_after": r["snapshot_after"],
            "coverage": r["coverage"], "lost": r["lost"], "unplaced": r["unplaced"], "duration_median_ns": r["duration_median_ns"],
            "inj_cycles_total": r["inj_cycles"].as_array().map(|a| a.iter().map(|v| v.as_u64().unwrap_or(0)).sum::<u64>()),
            "median_line_over_floor": {"order": "per series dur, clk, rate: half, f, 2f, 3f", "values": med},
            "max_line_over_floor": max, "common": growth, "sensors_not_read": thin,
        }));
        write_json(&dir.join("sweep.json"), &json!({
            "tag": tag, "arm": arm, "occupancy": occ, "seconds": secs, "work_iters": iters, "burn_iters": BURN_ITERS,
            "injectors": inj, "sensors": sensors, "n_bins": n_bins, "n_fft": n_fft, "df_hz": df,
            "n_keep": n_keep, "frequencies": freqs,
            "spectra": "per step, per series (dur, clk, rate): n_keep f32 of the sensors' mean amplitude, then n_keep f32 of the amplitude of the sensors' mean series; bin i is i * df_hz",
            "steps": steps,
        }));
        if temp_a >= 85 {
            eprintln!("card at {temp_a} C: stopping");
            return 5;
        }
        if temp_a >= 83 && start_mark > 55 {
            start_mark = start_mark.saturating_sub(3).max(55);
            println!("  step ended at {temp_a} C: the start mark is now {start_mark} C");
        }
    }
    0
}



/// The largest line of a kept spectrum within `half_width` Hz of `centre`: (frequency, amplitude).
fn largest_near(a: &[f32], df: f64, centre: f64, half_width: f64) -> (f64, f64) {
    let lo = (((centre - half_width) / df).ceil().max(1.0)) as usize;
    let hi = (((centre + half_width) / df).floor() as usize).min(a.len().saturating_sub(1));
    let mut best = (f64::NAN, 0.0f64);
    for i in lo..=hi {
        if a[i] as f64 > best.1 {
            best = (i as f64 * df, a[i] as f64);
        }
    }
    best
}

/// The floor of a kept spectrum at `fc`: its median from 0.8 to 1.25 of `fc`, leaving out four bins each side of
/// every multiple of `sub` (the drive's lines and their fractions).
fn floor_at(a: &[f32], df: f64, fc: f64, sub: f64) -> f64 {
    let (lo, hi) = ((0.8 * fc / df) as usize, ((1.25 * fc / df) as usize).min(a.len().saturating_sub(1)));
    let mut v: Vec<f64> = (lo.max(2)..=hi)
        .filter(|&b| {
            if sub <= 0.0 {
                return true;
            }
            let h = b as f64 * df / sub;
            !((h - h.round()).abs() * sub < 4.0 * df && h.round() >= 1.0)
        })
        .map(|b| a[b] as f64)
        .collect();
    median(&mut v)
}

/// The reads of amendments 9, 10 and 11 on a stored sweep: `array-drive1 sweep-read <tag>`.
fn sweep_read(tag: &str) -> i32 {
    let dir = data_dir().join(format!("sweep/{tag}"));
    let j = read_json(&dir.join("sweep.json"));
    let (n_keep, df) = (j["n_keep"].as_u64().unwrap() as usize, j["df_hz"].as_f64().unwrap());
    let raw = std::fs::read(dir.join("spectra.f32")).unwrap();
    // the clock's mean series: series 2 (rate), the second array (the amplitude of the sensors' mean series)
    let spec = |step: usize| -> Vec<f32> {
        let o = (step * 6 + 5) * n_keep * 4;
        raw[o..o + n_keep * 4].chunks(4).map(|c| f32::from_le_bytes([c[0], c[1], c[2], c[3]])).collect()
    };
    let steps = j["steps"].as_array().unwrap();
    let f_of = |s: &Value| s["f_hz"].as_f64().unwrap_or(0.0);
    let o_of = |s: &Value| s["occupancy"].as_f64().unwrap_or(1.0);
    let mut idx: Vec<usize> = (0..steps.len()).collect();
    idx.sort_by(|&a, &b| (f_of(&steps[a]), o_of(&steps[a])).partial_cmp(&(f_of(&steps[b]), o_of(&steps[b]))).unwrap());
    let mut still: Vec<f64> = steps.iter().filter(|s| f_of(s) == 0.0).filter_map(|s| s["clock_mean_mhz"].as_f64()).collect();
    let still_mhz = median(&mut still);
    println!("sweep {tag}: {} steps, arm {}, {} s a step; the clock with no drive {still_mhz:.1} MHz (median of {} steps)", steps.len(), j["arm"], j["seconds"], still.len());
    // the clock's own largest line with no drive, 0.3 to 30 Hz
    let mut own: Vec<(f64, f64)> = steps.iter().enumerate().filter(|(_, s)| f_of(s) == 0.0).map(|(k, _)| {
        let a = spec(k);
        largest_near(&a, df, 15.15, 14.85)
    }).collect();
    own.sort_by(|a, b| a.0.partial_cmp(&b.0).unwrap());
    println!("the clock's largest line with no drive, 0.3 to 30 Hz, a step: {}", own.iter().map(|(f, a)| format!("{f:.2} Hz {:.2} %", 100.0 * a)).collect::<Vec<_>>().join("; "));
    println!("\n   drive  strength  power    clock lowest..highest (share of no drive)   line at f (x floor)   line at f/2 (x floor)   largest within 1 Hz of f/2      f/2 phase in thirds");
    let mut rows = Vec::new();
    for &k in &idx {
        let s = &steps[k];
        let (f, o) = (f_of(s), o_of(s));
        if s["void_idle"].as_bool().unwrap_or(false) {
            println!("{f:8.3}  step {k} not read: another process on the card");
            continue;
        }
        let (lo, hi) = (s["clock_lo_mhz"].as_f64().unwrap_or(f64::NAN) / still_mhz, s["clock_hi_mhz"].as_f64().unwrap_or(f64::NAN) / still_mhz);
        let pw = s["power_w"].as_f64().unwrap_or(f64::NAN);
        if f == 0.0 {
            println!("no drive  {:8}  {pw:5.1} W  {lo:.3} .. {hi:.3}", "");
            continue;
        }
        let a = spec(k);
        let c = s["common"].as_array().unwrap().iter().find(|c| c["series"] == "rate").unwrap();
        let (af, ah) = (c["f"].as_f64().unwrap(), c["half"].as_f64().unwrap());
        let (ff, fh) = (floor_at(&a, df, f, f / 2.0), floor_at(&a, df, f / 2.0, f / 2.0));
        let (nf, na) = largest_near(&a, df, f / 2.0, 1.0f64.min(f / 4.0));
        let ph: Vec<String> = c["thirds"].as_array().unwrap().iter().map(|t| format!("{:+.2}", t["ph_half"].as_f64().unwrap())).collect();
        println!(
            "{f:8.3}  {o:8.4}  {pw:5.1} W  {lo:.3} .. {hi:.3}   {:7.3} % ({:6.0})   {:7.3} % ({:6.1})   {nf:7.3} Hz {:7.3} % ({:6.1})   {}",
            100.0 * af, af / ff, 100.0 * ah, ah / fh, 100.0 * na, na / fh, ph.join(" ")
        );
        rows.push((f, o, af, af / ff, ah, ah / fh, nf, na / fh, lo, hi));
    }
    // amendment 9's candidates: the half line over its floor, against the driven steps' median by 5 MADs
    let mut x: Vec<f64> = rows.iter().map(|r| r.5).collect();
    let med = median(&mut x);
    let mut dev: Vec<f64> = rows.iter().map(|r| (r.5 - med).abs()).collect();
    let mad = median(&mut dev);
    println!("\nthe half line over its floor: median {med:.2}, median absolute deviation {mad:.2}; candidates (above {:.2}):", med + 5.0 * mad);
    for r in rows.iter().filter(|r| r.5 > med + 5.0 * mad) {
        println!("  drive {:.3} Hz at strength {:.4}: {:.3} % at f/2, {:.1} times its floor", r.0, r.1, 100.0 * r.4, r.5);
    }
    // amendment 10's tongue: adjacent steps whose largest line near f/2 sits within 0.1 Hz of f/2 at 5 floors or more
    let inside: Vec<bool> = rows.iter().map(|r| (r.6 - r.0 / 2.0).abs() <= 0.1 && r.7 >= 5.0).collect();
    let mut k = 0;
    println!("\nruns of adjacent steps locked at f/2 (within 0.1 Hz, 5 floors or more):");
    while k < rows.len() {
        if inside[k] {
            let mut e = k;
            while e + 1 < rows.len() && inside[e + 1] {
                e += 1;
            }
            println!("  {:.3} to {:.3} Hz ({} steps)", rows[k].0, rows[e].0, e - k + 1);
            k = e + 1;
        } else {
            k += 1;
        }
    }
    // amendment 11's gain: per frequency, the line at f against the strength
    let mut fs: Vec<f64> = rows.iter().map(|r| r.0).collect();
    fs.dedup_by(|a, b| (*a - *b).abs() < 1e-9);
    if rows.iter().any(|r| r.1 < 0.999) {
        println!("\nthe gain, a frequency:");
        for f in fs {
            let v: Vec<&(f64, f64, f64, f64, f64, f64, f64, f64, f64, f64)> = rows.iter().filter(|r| (r.0 - f).abs() < 1e-9).collect();
            let least = v.iter().find(|r| r.3 >= 5.0).map(|r| r.1);
            println!("  {f:.3} Hz: smallest strength at 5 floors or more: {:?}; largest swing {:.3} .. {:.3}", least, v.iter().map(|r| r.8).fold(f64::INFINITY, f64::min), v.iter().map(|r| r.9).fold(f64::NEG_INFINITY, f64::max));
            for (i, r) in v.iter().enumerate() {
                let half = v.iter().find(|q| (q.1 * 2.0 - r.1).abs() < 1e-6);
                println!("    strength {:.4}: line {:.4} %, gain {:.3} (share of the clock a unit of strength){}", r.1, 100.0 * r.2, r.2 / r.1,
                    match half { Some(q) => format!(", {} the line at half the strength", growth_ratio(q.2, r.2)), None => String::new() });
                let _ = i;
            }
        }
    }
    0
}

/// The ratio of a line to the line at half the drive's strength, against 2 (proportion).
fn growth_ratio(at_half: f64, at_full: f64) -> String {
    let r = at_full / at_half;
    format!("{r:.2} times{}", if r > 2.2 { " (faster than proportion)" } else if r < 1.8 { " (slower than proportion)" } else { " (in proportion)" })
}


/// The median with the two middle values averaged.
fn median2(v: &mut Vec<f64>) -> f64 {
    v.retain(|x| x.is_finite());
    if v.is_empty() {
        return f64::NAN;
    }
    v.sort_by(|a, b| a.partial_cmp(b).unwrap());
    let n = v.len();
    if n % 2 == 1 { v[n / 2] } else { 0.5 * (v[n / 2 - 1] + v[n / 2]) }
}

/// The local peaks of a kept spectrum between `lo` and `hi` Hz that stand at `thr` floors or more: (frequency,
/// amplitude, floors). A peak's floor is the median of the spectrum from 0.85 to 1.18 of its frequency.
fn peaks(a: &[f32], df: f64, lo: f64, hi: f64, thr: f64) -> Vec<(f64, f64, f64)> {
    let n = a.len();
    let mut out = Vec::new();
    for i in ((lo / df) as usize).max(3)..((hi / df) as usize).min(n - 2) {
        if a[i] > a[i - 1] && a[i] >= a[i + 1] {
            let (w0, w1) = (((i as f64 * 0.85) as usize).max(2), ((i as f64 * 1.18) as usize + 1).min(n - 1));
            let mut w: Vec<f64> = a[w0..w1].iter().map(|&x| x as f64).collect();
            let fl = median2(&mut w);
            if a[i] as f64 > thr * fl {
                out.push((i as f64 * df, a[i] as f64, a[i] as f64 / fl));
            }
        }
    }
    out
}

/// The census of a stored sweep's lines (the clock's mean series): `array-drive1 sweep-census <tag> <cadence Hz> <floors>`.
/// A line belongs to a family when it lies within 1.5 bins of a member. Families, each taken from what the ones
/// before it left: whole multiples of the drive (1 to 16); a multiple of the drive (0 to 16) plus or minus one to
/// three times the cadence; then, among the rest, the drive (or nothing) plus or minus a multiple of a fraction of the
/// cadence. The chance of each is the share of 40,000 seeded random (drive, frequency) pairs that the same test takes.
fn sweep_census(tag: &str, cadence: f64, thr: f64) -> i32 {
    let dir = data_dir().join(format!("sweep/{tag}"));
    let j = read_json(&dir.join("sweep.json"));
    let (n_keep, df) = (j["n_keep"].as_u64().unwrap() as usize, j["df_hz"].as_f64().unwrap());
    let raw = std::fs::read(dir.join("spectra.f32")).unwrap();
    let spec = |step: usize| -> Vec<f32> {
        let o = (step * 6 + 5) * n_keep * 4;
        raw[o..o + n_keep * 4].chunks(4).map(|c| f32::from_le_bytes([c[0], c[1], c[2], c[3]])).collect()
    };
    let steps = j["steps"].as_array().unwrap();
    let tol = 1.5 * df;
    let mut lines: Vec<(f64, f64)> = Vec::new(); // (drive, line)
    let mut drives = Vec::new();
    for (k, s) in steps.iter().enumerate() {
        let f = s["f_hz"].as_f64().unwrap_or(0.0);
        if f == 0.0 {
            continue;
        }
        drives.push(f);
        for (pf, _, _) in peaks(&spec(k), df, 0.6, 160.0, thr) {
            lines.push((f, pf));
        }
    }
    let harmonic = |f: f64, pf: f64| (1..=16).any(|m| (m as f64 * f - pf).abs() <= tol);
    let tick = |c0: f64, f: f64, pf: f64| (0..=16).any(|m| (-3i32..=3).any(|c| c != 0 && ((m as f64 * f + c as f64 * c0).abs() - pf).abs() <= tol));
    // the cadence, from the lines of the tick family that are not the drive's own multiples: two passes
    let mut c0 = cadence;
    let (mut fit_n, mut fit_mad) = (0usize, f64::NAN);
    for _ in 0..2 {
        let mut est = Vec::new();
        for &(f, pf) in &lines {
            if harmonic(f, pf) {
                continue;
            }
            'found: for m in 0..=16 {
                for c in -3i32..=3 {
                    if c == 0 || ((m as f64 * f + c as f64 * c0).abs() - pf).abs() > tol {
                        continue;
                    }
                    for sg in [1.0, -1.0] {
                        let v = (sg * pf - m as f64 * f) / c as f64;
                        if (v - c0).abs() < 1.0 {
                            est.push(v);
                            break 'found;
                        }
                    }
                }
            }
        }
        fit_n = est.len();
        let med = median2(&mut est.clone());
        fit_mad = median2(&mut est.iter().map(|x| (x - med).abs()).collect());
        c0 = med;
    }
    let base = |f: f64, pf: f64| harmonic(f, pf) || tick(c0, f, pf);
    let n_h = lines.iter().filter(|&&(f, pf)| harmonic(f, pf)).count();
    let n_t = lines.iter().filter(|&&(f, pf)| !harmonic(f, pf) && tick(c0, f, pf)).count();
    let rest: Vec<(f64, f64)> = lines.iter().cloned().filter(|&(f, pf)| !base(f, pf)).collect();
    let mut rng = Rng::derive(SEED, "sweep/census");
    let draws: Vec<(f64, f64)> = (0..40_000).map(|_| (drives[((rng.uniform() * drives.len() as f64) as usize).min(drives.len() - 1)], 0.6 + rng.uniform() * 159.4)).collect();
    let ch_h = draws.iter().filter(|&&(f, pf)| harmonic(f, pf)).count() as f64 / draws.len() as f64;
    let ch_t = draws.iter().filter(|&&(f, pf)| !harmonic(f, pf) && tick(c0, f, pf)).count() as f64 / draws.len() as f64;
    let drest: Vec<(f64, f64)> = draws.iter().cloned().filter(|&(f, pf)| !base(f, pf)).collect();
    println!("census of sweep {tag}: {} driven steps, lines of the clock's mean series at {thr} floors or more between 0.6 and 160 Hz: {}", drives.len(), lines.len());
    println!("  the cadence, from {fit_n} lines that carry it one to three times: {c0:.3} Hz, median absolute deviation {fit_mad:.3} Hz");
    println!("  whole multiples of the drive (1 to 16): {n_h} (a random frequency: {:.1} %)", 100.0 * ch_h);
    println!("  a multiple of the drive (0 to 16) plus or minus 1 to 3 times the cadence, not counted above: {n_t} (chance {:.1} %)", 100.0 * ch_t);
    println!("  left: {} (of the random pairs {:.1} % are left)", rest.len(), 100.0 * drest.len() as f64 / draws.len() as f64);
    let frac = |name: &str, d: i32, kmax: i32, keep: &dyn Fn(i32) -> bool| {
        let sub = c0 / d as f64;
        let hit = |f: f64, pf: f64| (-kmax..=kmax).any(|c| c != 0 && keep(c) && (((f + c as f64 * sub).abs() - pf).abs() <= tol || ((c as f64 * sub).abs() - pf).abs() <= tol));
        let got = rest.iter().filter(|&&(f, pf)| hit(f, pf)).count();
        let ch = drest.iter().filter(|&&(f, pf)| hit(f, pf)).count() as f64 / drest.len().max(1) as f64;
        println!("  of those left, the drive (or nothing) plus or minus {name} of the cadence: {got} of {} (chance {:.1} %, expected {:.1})", rest.len(), 100.0 * ch, ch * rest.len() as f64);
    };
    frac("fifths", 5, 16, &|c| c % 5 != 0);
    frac("odd tenths", 10, 32, &|c| c % 2 != 0);
    frac("halves (odd)", 2, 6, &|c| c % 2 != 0);
    frac("thirds", 3, 10, &|c| c % 3 != 0);
    frac("quarters (odd)", 4, 12, &|c| c % 2 != 0);
    frac("sevenths", 7, 22, &|c| c % 7 != 0);
    frac("eighths (odd)", 8, 25, &|c| c % 2 != 0);
    frac("fifteenths (not fifths or thirds)", 15, 48, &|c| c % 3 != 0 && c % 5 != 0);
    0
}

/// How alike the sensors are, and the injectors' work, on a stored sweep: `array-drive1 sweep-sensors <tag>`.
/// Size: the standard deviation of the 36 sensors' lines at the drive over their median. Phase: the circular standard
/// deviation of their phases, also as a time (over 2 pi f). Work: the injectors' on-half slices over a step.
fn sweep_sensors(tag: &str) -> i32 {
    let dir = data_dir().join(format!("sweep/{tag}"));
    let j = read_json(&dir.join("sweep.json"));
    let steps = j["steps"].as_array().unwrap();
    let text = std::fs::read_to_string(dir.join("lines.tsv")).unwrap();
    let mut rows = text.lines();
    let hdr: Vec<&str> = rows.next().unwrap().split('\t').collect();
    let col = |name: &str| hdr.iter().position(|h| *h == name).unwrap();
    let (c_step, c_amp, c_ph, c_cyc) = (col("step"), col("rate_f"), col("rate_ph_f"), col("mean_cycles"));
    let mut per: Vec<Vec<(f64, f64, f64)>> = vec![Vec::new(); steps.len()];
    for r in rows {
        let p: Vec<&str> = r.split('\t').collect();
        let k: usize = p[c_step].parse().unwrap();
        per[k].push((p[c_amp].parse().unwrap_or(f64::NAN), p[c_ph].parse().unwrap_or(f64::NAN), p[c_cyc].parse().unwrap_or(f64::NAN)));
    }
    let mut cyc: Vec<i64> = per.iter().flatten().map(|r| r.2.round() as i64).collect();
    cyc.sort();
    cyc.dedup();
    println!("sensors of sweep {tag}: cycles a work unit over every sensor and step: {:?}", cyc);
    let mut idx: Vec<usize> = (0..steps.len()).filter(|&k| steps[k]["f_hz"].as_f64().unwrap_or(0.0) > 0.0).collect();
    idx.sort_by(|&a, &b| steps[a]["f_hz"].as_f64().partial_cmp(&steps[b]["f_hz"].as_f64()).unwrap());
    println!("   drive      line (median)   size sd/median   phase sd (rad)   as a time");
    let (mut big_sz, mut big_ph, mut big_t) = (Vec::new(), Vec::new(), Vec::new());
    for &k in &idx {
        let f = steps[k]["f_hz"].as_f64().unwrap();
        let mut amp: Vec<f64> = per[k].iter().map(|r| r.0).collect();
        let n = amp.len() as f64;
        let mean = amp.iter().sum::<f64>() / n;
        let sd = (amp.iter().map(|a| (a - mean).powi(2)).sum::<f64>() / n).sqrt();
        let med = median2(&mut amp);
        let (c, s) = (per[k].iter().map(|r| r.1.cos()).sum::<f64>() / n, per[k].iter().map(|r| r.1.sin()).sum::<f64>() / n);
        let rb = (c * c + s * s).sqrt();
        let csd = (-2.0 * rb.ln()).max(0.0).sqrt();
        let us = csd / (2.0 * std::f64::consts::PI * f) * 1e6;
        println!("{f:8.3}   {:9.4} %   {:9.3} %   {csd:12.5}   {us:8.1} us", 100.0 * med, 100.0 * sd / med);
        if med >= 0.01 {
            big_sz.push(100.0 * sd / med);
            big_ph.push(csd);
            big_t.push(us);
        }
    }
    let rng_of = |v: &Vec<f64>| (v.iter().cloned().fold(f64::INFINITY, f64::min), v.iter().cloned().fold(f64::NEG_INFINITY, f64::max));
    println!("over the {} drives whose line is 1 % of the clock or more: size {:.3} to {:.3} %, phase {:.5} to {:.5} rad, as a time {:.1} to {:.1} us",
        big_sz.len(), rng_of(&big_sz).0, rng_of(&big_sz).1, rng_of(&big_ph).0, rng_of(&big_ph).1, rng_of(&big_t).0, rng_of(&big_t).1);
    // the injectors' work, a band of drives
    let secs = j["seconds"].as_f64().unwrap() + 2.0;
    println!("\nthe injectors' work over a step of {secs} s (the pre-settle and the capture), a band of drives:");
    println!("   band (Hz)     steps   slices (million)   mean power (W)   slices a joule (sd as a share of the mean)");
    let bands = [(1.0, 2.5), (2.5, 5.0), (5.0, 7.0), (7.0, 16.0), (16.0, 30.0), (30.0, 65.0)];
    let work = |lo: f64, hi: f64| -> Vec<(f64, f64, f64)> {
        idx.iter().filter_map(|&k| {
            let s = &steps[k];
            let f = s["f_hz"].as_f64().unwrap();
            if f < lo || f >= hi { return None; }
            let (inj, pw) = (s["inj_cycles_total"].as_f64()?, s["power_w"].as_f64()?);
            Some((inj, pw, inj / (pw * secs)))
        }).collect()
    };
    let mean = |v: &Vec<f64>| v.iter().sum::<f64>() / v.len().max(1) as f64;
    for (lo, hi) in bands {
        let w = work(lo, hi);
        if w.is_empty() { continue; }
        let (a, b, c): (Vec<f64>, Vec<f64>, Vec<f64>) = (w.iter().map(|x| x.0).collect(), w.iter().map(|x| x.1).collect(), w.iter().map(|x| x.2).collect());
        let m = mean(&c);
        let sd = (c.iter().map(|x| (x - m).powi(2)).sum::<f64>() / c.len() as f64).sqrt();
        println!("   {lo:4.1} to {hi:4.1}   {:5}   {:16.2}   {:14.1}   {:9.0} ({:.1} %)", w.len(), mean(&a) / 1e6, mean(&b), m, 100.0 * sd / m);
    }
    // 7 to 16 Hz against 1 to 2.5 Hz: the differences, and a permutation test over the steps of the two bands
    let (lo, hi) = (work(1.0, 2.5), work(7.0, 16.0));
    if !lo.is_empty() && !hi.is_empty() {
        let d = |sel: usize| -> f64 {
            let g = |w: &Vec<(f64, f64, f64)>| mean(&w.iter().map(|x| [x.0, x.1, x.2][sel]).collect());
            g(&hi) / g(&lo) - 1.0
        };
        let all: Vec<(f64, f64, f64)> = lo.iter().chain(hi.iter()).cloned().collect();
        let mut rng = Rng::derive(SEED, "sweep/sensors/perm");
        let trials = 20_000;
        let mut worse = [0usize; 2];
        for _ in 0..trials {
            let mut o: Vec<usize> = (0..all.len()).collect();
            rng.shuffle(&mut o);
            for (q, sel) in [0usize, 2].iter().enumerate() {
                let a = mean(&o[..lo.len()].iter().map(|&i| [all[i].0, all[i].1, all[i].2][*sel]).collect());
                let b = mean(&o[lo.len()..].iter().map(|&i| [all[i].0, all[i].1, all[i].2][*sel]).collect());
                if (b / a - 1.0).abs() >= d(*sel).abs() { worse[q] += 1; }
            }
        }
        println!("7 to 16 Hz against 1 to 2.5 Hz: work {:+.1} %, mean power {:+.1} %, work a joule {:+.1} %; a shuffle of the two bands' steps does as well in {:.4} (work) and {:.4} (work a joule) of {trials} draws",
            100.0 * d(0), 100.0 * d(1), 100.0 * d(2), worse[0] as f64 / trials as f64, worse[1] as f64 / trials as f64);
    }
    0
}

/// The sweep reader's plants, on synthetic series (no card): a line planted at half the drive frequency must come
/// back in amplitude and phase; the same series without it must read at its floor; a line planted on one sensor only
/// must not appear on the others.
fn sweep_plants() -> i32 {
    let nb = 60_000usize;
    let dt = grid::G_NS as f64 * 1e-9;
    let (t0, fd) = (2.0f64, 37.0f64);
    let mut rng = Rng::derive(SEED, "sweep/plants");
    let noise: Vec<f64> = (0..nb).map(|_| (rng.uniform() - 0.5) * 2e-4).collect();
    let with = |a: f64, th: f64| -> Vec<f64> {
        (0..nb).map(|b| noise[b] + a * (2.0 * std::f64::consts::PI * (fd / 2.0) * (t0 + (b as f64 + 0.5) * dt) - th).cos()).collect()
    };
    let mut bad = 0;
    // P-S1: amplitude 1e-5 (a twentieth of the noise a bin) and phase 1.0 rad come back
    let x = with(1e-5, 1.0);
    let (a, th) = line(&x, 0, nb, fd / 2.0, t0);
    let ok = (a / 1e-5 - 1.0).abs() < 0.05 && (th - 1.0).abs() < 0.05;
    println!("P-S1 planted half line: amplitude {a:.4e} (planted 1e-5), phase {th:.4} (planted 1.0): {}", if ok { "caught" } else { "MISSED" });
    bad += !ok as i32;
    // P-S2: nothing planted reads below a fifth of P-S1's line
    let (a0, _) = line(&with(0.0, 0.0), 0, nb, fd / 2.0, t0);
    let ok = a0 < 2e-6;
    println!("P-S2 nothing planted: amplitude {a0:.4e}: {}", if ok { "reads its floor" } else { "MISSED" });
    bad += !ok as i32;
    // P-S3: growth is read: a line that doubles from the first third to the last reads a ratio near 2 in the thirds
    let g: Vec<f64> = (0..nb)
        .map(|b| noise[b] + 1e-5 * (1.0 + (b / (nb / 3)).min(2) as f64 * 0.5) * (2.0 * std::f64::consts::PI * (fd / 2.0) * (t0 + (b as f64 + 0.5) * dt)).cos())
        .collect();
    let t = nb / 3;
    let (a1, _) = line(&g, 0, t, fd / 2.0, t0);
    let (a3, _) = line(&g, 2 * t, 3 * t, fd / 2.0, t0);
    let ok = (a3 / a1 - 2.0).abs() < 0.2;
    println!("P-S3 planted growth: last third over first {:.3} (planted 2): {}", a3 / a1, if ok { "caught" } else { "MISSED" });
    bad += !ok as i32;
    // P-S4: the spectrum's scale: the FFT's peak near the planted line reads its amplitude within the window's scallop
    let n_fft = nb.next_power_of_two();
    let x = with(1e-4, 0.3);
    let win: Vec<f64> = (0..nb).map(|b| 0.5 - 0.5 * (2.0 * std::f64::consts::PI * (b as f64 + 0.5) / nb as f64).cos()).collect();
    let sw: f64 = win.iter().sum();
    let mut re = vec![0f64; n_fft];
    let mut im = vec![0f64; n_fft];
    for b in 0..nb {
        re[b] = x[b] * win[b];
    }
    fft(&mut re, &mut im);
    let df = 1.0 / dt / n_fft as f64;
    let kb = (fd / 2.0 / df).round() as usize;
    let pk = (kb - 2..=kb + 2).map(|i| 2.0 * (re[i] * re[i] + im[i] * im[i]).sqrt() / sw).fold(0.0, f64::max);
    let ok = (pk / 1e-4 - 1.0).abs() < 0.1;
    println!("P-S4 spectrum scale: peak {pk:.4e} (planted 1e-4): {}", if ok { "caught" } else { "MISSED" });
    bad += !ok as i32;
    // P-S5: a line at 50 - 2 f and none at f / 2 (f = 20.4 Hz, 20 s): the reader's largest line near f / 2 sits at 9.2 Hz
    {
        let nb = 200_000usize;
        let n_fft = nb.next_power_of_two();
        let df = 1.0 / dt / n_fft as f64;
        let f = 20.4f64;
        let mut r2 = Rng::derive(SEED, "sweep/plants/5");
        let win: Vec<f64> = (0..nb).map(|b| 0.5 - 0.5 * (2.0 * std::f64::consts::PI * (b as f64 + 0.5) / nb as f64).cos()).collect();
        let sw: f64 = win.iter().sum();
        let mut re = vec![0f64; n_fft];
        let mut im = vec![0f64; n_fft];
        for b in 0..nb {
            let x = (r2.uniform() - 0.5) * 2e-4 + 1e-4 * (2.0 * std::f64::consts::PI * (50.0 - 2.0 * f) * (b as f64 + 0.5) * dt).cos();
            re[b] = x * win[b];
        }
        fft(&mut re, &mut im);
        let a: Vec<f32> = (0..n_fft / 2).map(|i| (2.0 * (re[i] * re[i] + im[i] * im[i]).sqrt() / sw) as f32).collect();
        let (nf, na) = largest_near(&a, df, f / 2.0, 1.0);
        let ok = (nf - 9.2).abs() <= 0.1 && (nf - 10.2).abs() > 0.1;
        println!("P-S5 a line at 50 - 2 f, none at f/2: the largest line near f/2 = 10.2 Hz sits at {nf:.3} Hz ({na:.3e}): {}", if ok { "caught" } else { "MISSED" });
        bad += !ok as i32;
    }
    // P-S6: the growth read: 0.01 at a quarter and 0.04 at a half is faster than proportion; 0.02 at a half is in proportion
    let (g4, g2) = (growth_ratio(0.01, 0.04), growth_ratio(0.01, 0.02));
    let ok = g4.starts_with("4.00") && g4.contains("faster") && g2.starts_with("2.00") && g2.contains("in proportion");
    println!("P-S6 growth against strength: {g4}; {g2}: {}", if ok { "caught" } else { "MISSED" });
    bad += !ok as i32;
    println!("sweep plants missed: {bad}");
    bad
}

// ------------------------------------------------------------------------------------ P0

struct TrialOut {
    void_clock: bool,
    void_idle: bool,
    record: Value,
    grid: Option<TrialGrid>,
}

/// One pulsed trial with every SM sensing (P0) or one NULL trial; the checks before and after.
fn run_one(ins: &Instrument, nv: &Nvml, plan: &TrialPlan, sensors: &[usize], source: &[usize]) -> TrialOut {
    let (idle_b, others_b) = idle_record();
    let snap_b = nv.snapshot();
    // Amendment 3: the power state that enters the clock rule is read in the last 300 ms of the pre-settle.
    let pre_ns = plan.presettle_ns;
    let pre_reader = std::thread::spawn(move || {
        std::thread::sleep(std::time::Duration::from_nanos(pre_ns.saturating_sub(250_000_000)));
        Nvml::open(0).ok().map(|n| n.snapshot())
    });
    let raw = ins.run_trial(plan).expect("trial");
    let snap_a = nv.snapshot();
    let snap_p = pre_reader.join().ok().flatten();
    let (idle_a, others_a) = idle_record();
    let putil = nv.process_utilization(raw.cpu_us_start);
    let me = std::process::id();
    let (putil_others, putil_ok): (Vec<u32>, bool) = match &putil {
        Ok(v) => (v.iter().filter(|s| s.pid != me).map(|s| s.pid).collect(), true),
        Err(_) => (Vec::new(), false),
    };
    let stamps = {
        let on = source.iter().map(|&s| raw.stamps[s].0).filter(|&x| x > 0).min();
        let off = source.iter().map(|&s| raw.stamps[s].1).filter(|&x| x > 0).max();
        match (on, off) {
            (Some(a), Some(b)) => Some((a, b)),
            _ => None,
        }
    };
    let g = grid::finish(&raw.acc, &raw.drain_pos, stamps, source);
    let win = match (g.onset_bin, g.off_bin) {
        (Some(a), Some(b)) => Some((a, b)),
        _ => None,
    };
    let clk = grid::clock_rule(&raw.acc, sensors, source, win);
    let pstate_changed = match &snap_p {
        Some(p) => p.pstate != snap_a.pstate,
        None => true, // no reading at the end of the pre-settle: the trial is a clock void
    };
    let void_clock = clk.void || pstate_changed;
    let void_idle = !others_b.is_empty() || !others_a.is_empty() || !putil_others.is_empty();
    let all: Vec<usize> = sensors.iter().chain(source.iter()).copied().collect();
    let (med, p999) = grid::duration_percentiles(&raw.acc, sensors);
    let cov = grid::coverage(&g, sensors, source);
    let unplaced: Vec<usize> = all.iter().copied().filter(|&s| raw.placed[s] == 0).collect();
    let energy = match (snap_b.energy_mj, snap_a.energy_mj) {
        (Some(a), Some(b)) => Some(b.saturating_sub(a)),
        _ => None,
    };
    let record = json!({
        "t_rec": raw.t_rec, "t_end": raw.t_end,
        "cpu_us_start": raw.cpu_us_start, "cpu_us_end": raw.cpu_us_end,
        "pulse_planned": raw.pulse_on_planned,
        "onset_ns_rel": g.onset_ns_rel, "off_ns_rel": g.off_ns_rel,
        "clock_void": clk.void, "clock_worst_dev": clk.worst_dev, "clock_worst_sm": clk.worst_sm,
        "clock_median_mhz": clk.median_mhz.iter().map(|(s, m)| json!([s, m])).collect::<Vec<_>>(),
        "pstate_before": snap_b.pstate, "pstate_presettle_end": snap_p.as_ref().and_then(|p| p.pstate), "pstate_after": snap_a.pstate, "pstate_changed": pstate_changed,
        "snapshot_presettle_end": snap_p.as_ref().map(|p| p.to_json()),
        "throttle_before": snap_b.throttle_bits, "throttle_after": snap_a.throttle_bits,
        "snapshot_before": snap_b.to_json(), "snapshot_after": snap_a.to_json(),
        "energy_mj": energy,
        "idle_before": idle_b, "idle_after": idle_a,
        "process_util_supported": putil_ok, "process_util_other_pids": putil_others,
        "void_clock": void_clock, "void_idle": void_idle,
        "duration_median_ns": med, "duration_p999_ns": p999, "coverage": cov,
        "unplaced": unplaced, "lost": raw.lost.iter().sum::<u64>(),
        "inj_cycles": raw.inj_cycles, "drain_pos": raw.drain_pos.iter().map(|&p| if p == usize::MAX { -1i64 } else { p as i64 }).collect::<Vec<_>>(),
        "phase": g.phase,
    });
    TrialOut { void_clock, void_idle, record, grid: Some(g) }
}

fn p0_block(block: usize, attempt: usize) -> i32 {
    let iters = work_iters();
    if iters == 0 {
        eprintln!("no work unit sized: run `array-drive1 support` first");
        return 4;
    }
    let dir = data_dir().join(format!("p0/block{block:02}_a{attempt}"));
    std::fs::create_dir_all(&dir).unwrap();
    let nv = Nvml::open(0).expect("nvml");
    let ins = Instrument::new(0).expect("instrument");
    let l1 = Layout::l1(ins.n_sm).expect("L1");
    let source = l1.source.clone();
    let sensors: Vec<usize> = (0..ins.n_sm).filter(|s| !source.contains(s)).collect();
    let mut rng = Rng::derive(SEED, &format!("p0/block{block}/attempt{attempt}"));
    // The block's trials: P0 is all C0, so the seeded order is the slot order; each trial has
    // its own drain order and its own pulse phase.
    let mut queue: Vec<(usize, usize)> = (0..P0_PER_BLOCK).map(|s| (s, 0)).collect();
    let mut records = Vec::new();
    let mut summary = Vec::new();
    while let Some((slot, try_no)) = queue.first().copied() {
        queue.remove(0);
        let mut order: Vec<usize> = (0..ins.n_smid).collect();
        rng.shuffle(&mut order);
        let phase_off = (rng.uniform() * DRIVE_PERIOD_NS as f64) as u64;
        let plan = TrialPlan {
            roles: roles_all_sense(ins.n_smid, &source),
            occ: vec![0.0; ins.n_smid],
            presettle_ns: PRESETTLE_NS,
            capture_ns: P0_CAPTURE_NS,
            drive_period_ns: 0,
            pulse: Some((PULSE_AT_NS + phase_off, PULSE_LEN_NS)),
            work_iters: iters,
            burn_iters: BURN_ITERS,
            sensor_sleep_ns: sensor_sleep_ns(),
            drain_order: order,
            ring_cap: RING_CAP,
        };
        let out = run_one(&ins, &nv, &plan, &sensors, &source);
        let tag = format!("slot{slot}_try{try_no}");
        if let Some(g) = &out.grid {
            let all: Vec<usize> = (0..ins.n_sm).collect();
            grid::write_grid(&dir.join(format!("{tag}.adg")), g, &all).unwrap();
            let meta = json!({"read": if holon_gpu::array_drive::grid::clk_read() { "clk, half cycles" } else { "wall timer, ns" }, "onset_bin": g.onset_bin, "off_bin": g.off_bin, "n_bins": g.n_bins,
                "phase": g.phase, "drain_pos": g.drain_pos.iter().map(|&p| if p == usize::MAX { -1i64 } else { p as i64 }).collect::<Vec<_>>()});
            write_json(&dir.join(format!("{tag}.grid.json")), &meta);
        }
        let mut rec = out.record;
        rec["slot"] = json!(slot);
        rec["try"] = json!(try_no);
        rec["phase_offset_ns"] = json!(phase_off);
        write_json(&dir.join(format!("{tag}.json")), &rec);
        println!(
            "P0 block {block} attempt {attempt} slot {slot} try {try_no}: clock void {} (worst {:.4}), idle void {}, coverage {:.5}, median {} ns",
            out.void_clock, rec["clock_worst_dev"], out.void_idle, rec["coverage"], rec["duration_median_ns"]
        );
        summary.push(json!({"slot": slot, "try": try_no, "void_clock": out.void_clock, "void_idle": out.void_idle}));
        records.push(rec);
        if out.void_idle {
            write_json(&dir.join("block.json"), &json!({"block": block, "attempt": attempt, "void": "G-GPU-IDLE", "trials": summary}));
            return 3;
        }
        if out.void_clock && try_no < 2 {
            queue.push((slot, try_no + 1));
        }
    }
    write_json(&dir.join("block.json"), &json!({"block": block, "attempt": attempt, "void": Value::Null, "trials": summary}));
    0
}

// ------------------------------------------------------------------------------------ P0 commit

struct P0Trial {
    block: usize,
    slot: usize,
    aligned: Aligned,
}

fn load_p0() -> (Vec<P0Trial>, Value) {
    let root = data_dir().join("p0");
    let mut kept = Vec::new();
    let mut tally = json!({"trials_attempted": 0, "clock_voids": 0, "blocks_attempted": 0, "blocks_void": 0, "first_attempts": 0, "first_attempt_clock_voids": 0, "missing_kept": 0});
    let n_sm = 76;
    for block in 1..=P0_BLOCKS {
        // the block's attempts; the last non-void attempt is the block's record
        let mut valid: Option<PathBuf> = None;
        for attempt in 1..=50 {
            let d = root.join(format!("block{block:02}_a{attempt}"));
            if !d.exists() {
                break;
            }
            tally["blocks_attempted"] = json!(tally["blocks_attempted"].as_u64().unwrap() + 1);
            let b = read_json(&d.join("block.json"));
            for t in b["trials"].as_array().unwrap() {
                tally["trials_attempted"] = json!(tally["trials_attempted"].as_u64().unwrap() + 1);
                if t["void_clock"].as_bool().unwrap_or(false) {
                    tally["clock_voids"] = json!(tally["clock_voids"].as_u64().unwrap() + 1);
                }
            }
            if b["void"].is_null() {
                valid = Some(d);
            } else {
                tally["blocks_void"] = json!(tally["blocks_void"].as_u64().unwrap() + 1);
            }
        }
        let Some(d) = valid else { continue };
        let b = read_json(&d.join("block.json"));
        for slot in 0..P0_PER_BLOCK {
            // as treated = the first attempt; as kept = the first unvoided attempt
            let tries: Vec<&Value> = b["trials"].as_array().unwrap().iter().filter(|t| t["slot"] == json!(slot)).collect();
            tally["first_attempts"] = json!(tally["first_attempts"].as_u64().unwrap() + 1);
            if tries.first().map(|t| t["void_clock"].as_bool().unwrap()).unwrap_or(false) {
                tally["first_attempt_clock_voids"] = json!(tally["first_attempt_clock_voids"].as_u64().unwrap() + 1);
            }
            let keep = tries.iter().find(|t| !t["void_clock"].as_bool().unwrap());
            let Some(t) = keep else {
                tally["missing_kept"] = json!(tally["missing_kept"].as_u64().unwrap() + 1);
                continue;
            };
            let tag = format!("slot{}_try{}", slot, t["try"]);
            let (n_bins, _, mean2) = grid::read_grid(&d.join(format!("{tag}.adg")), n_sm).unwrap();
            let meta = read_json(&d.join(format!("{tag}.grid.json")));
            let g = TrialGrid {
                n_sm,
                n_bins,
                mean2,
                clk1: Vec::new(),
                phase: meta["phase"].as_array().unwrap().iter().map(|v| v.as_f64().unwrap_or(f64::NAN)).collect(),
                drain_pos: meta["drain_pos"].as_array().unwrap().iter().map(|v| v.as_i64().unwrap().max(0) as usize).collect(),
                onset_bin: meta["onset_bin"].as_u64().map(|v| v as usize),
                off_bin: meta["off_bin"].as_u64().map(|v| v as usize),
                onset_ns_rel: None,
                off_ns_rel: None,
            };
            let all: Vec<usize> = (0..n_sm).collect();
            if let Some(a) = analysis::align(&g, &all) {
                kept.push(P0Trial { block, slot, aligned: a });
            }
        }
    }
    (kept, tally)
}

fn p0_commit() -> i32 {
    let (trials, tally) = load_p0();
    let out_dir = data_dir().join("p0_commit");
    std::fs::create_dir_all(&out_dir).unwrap();
    let mut rep = serde_json::Map::new();
    rep.insert("tally".into(), tally.clone());
    println!("P0: {} kept trials; tally {}", trials.len(), tally);

    // Void rates and the projection (section 6, N2).
    let attempted = tally["trials_attempted"].as_f64().unwrap();
    let q = tally["clock_voids"].as_f64().unwrap() / attempted.max(1.0);
    let blocks_att = tally["blocks_attempted"].as_f64().unwrap();
    // b per trial attempted: block voids per trial attempted
    let b = tally["blocks_void"].as_f64().unwrap() / attempted.max(1.0);
    let proj_blocks = 30.0 * (1.0 / (1.0 - b).powi(7) - 1.0);
    let proj_missing = 210.0 * q.powi(3);
    let back_to_lead = q > 0.10 || proj_blocks > 10.0;
    println!("q = {q:.4}, b = {b:.4} (per trial; {blocks_att} blocks attempted), projected MAIN voided blocks {proj_blocks:.2}, projected missing kept {proj_missing:.3}; returns to the research lead: {back_to_lead}");
    rep.insert("q_clock_void_rate".into(), json!(q));
    rep.insert("b_block_void_rate_per_trial".into(), json!(b));
    rep.insert("projected_main_voided_blocks".into(), json!(proj_blocks));
    rep.insert("projected_main_missing_kept".into(), json!(proj_missing));
    rep.insert("returns_to_research_lead".into(), json!(back_to_lead));

    if trials.len() < 4 {
        println!("too few kept trials to read");
        write_json(&out_dir.join("p0_commit.json"), &Value::Object(rep));
        return 4;
    }
    let n_sm = 76;
    let all: Vec<usize> = (0..n_sm).collect();
    // Section 5 (ii): the clustering on the odd blocks; ARI against the even blocks.
    let odd: Vec<&Aligned> = trials.iter().filter(|t| t.block % 2 == 1).map(|t| &t.aligned).collect();
    let even: Vec<&Aligned> = trials.iter().filter(|t| t.block % 2 == 0).map(|t| &t.aligned).collect();
    println!("clustering: {} odd-block trials, {} even-block trials", odd.len(), even.len());
    let c_odd = analysis::correlation(&odd, &all, 100, SEED);
    let c_even = analysis::correlation(&even, &all, 0, SEED);
    let even_fl: Vec<Vec<f64>> = (0..n_sm).map(|i| (0..n_sm).map(|j| c_even.rho[i][j]).collect()).collect();
    // the even matrix has no surrogates of its own: floor it with the odd blocks' surrogate mean
    let even_fl: Vec<Vec<f64>> = (0..n_sm).map(|i| (0..n_sm).map(|j| even_fl[i][j] - c_odd.surr_mean[i][j]).collect()).collect();
    let mut cuts = Vec::new();
    for k in [6usize, 7] {
        let c = analysis::cluster_cut(&c_odd, &even_fl, &all, k);
        println!("cut k={k}: pass {} ({}); sizes {:?}; z {:?}", c.pass, c.why, c.sizes, c.z.iter().map(|z| (z * 100.0).round() / 100.0).collect::<Vec<_>>());
        cuts.push(c);
    }
    rep.insert(
        "cuts".into(),
        json!(cuts.iter().map(|c| json!({"k": c.k, "pass": c.pass, "why": c.why, "sizes": c.sizes, "within": c.within, "between": c.between, "z": c.z, "ari": c.ari, "labels": c.labels})).collect::<Vec<_>>()),
    );
    write_json(
        &out_dir.join("p0_correlation.json"),
        &json!({"rho_odd": c_odd.rho, "surrogate_mean_odd": c_odd.surr_mean, "rho_even": c_even.rho}),
    );
    let chosen = cuts.iter().find(|c| c.pass).cloned();
    let l1 = Layout::l1(n_sm).unwrap();
    let source = l1.source.clone();
    let (lay, why) = match chosen {
        Some(c) => {
            let floored: Vec<Vec<f64>> = (0..n_sm).map(|i| (0..n_sm).map(|j| c_odd.rho[i][j] - c_odd.surr_mean[i][j]).collect()).collect();
            match layout::coupling_layout(&c.labels, c.k, &floored, &source) {
                Ok(l) => (l, format!("criterion passed at k={}; coupling layout", c.k)),
                Err(e) => (l1.clone(), format!("criterion passed at k={} but {e}", c.k)),
            }
        }
        None => (l1.clone(), "criterion failed at k=6 and k=7: L1 stands, A-ORDER and A-FAR named".into()),
    };
    println!("layout decision: {why}");
    rep.insert("layout_decision".into(), json!(why));
    rep.insert("layout".into(), lay.to_json());

    // G-WAVE and the method under the chosen layout: all P0 trials under L1; the even blocks
    // under the coupling layout (d from the odd blocks).
    let read_set: Vec<&Aligned> = match lay.kind {
        layout::Kind::L1 => trials.iter().map(|t| &t.aligned).collect(),
        layout::Kind::Coupling { .. } => even.clone(),
    };
    let (method, nl, ni) = analysis::choose_method(&read_set, &lay);
    println!("method: {:?} ({nl} outside-left and {ni} inside resolved steps)", method);
    rep.insert("method".into(), json!(format!("{:?}", method)));
    rep.insert("method_resolved".into(), json!({"outside_left": nl, "inside": ni}));
    let r = analysis::arm_read(&read_set, &lay, method);
    let gw = analysis::g_wave(&r, &lay, SEED);
    println!("G-WAVE: {} — {}", if gw.green { "GREEN" } else { "RED" }, gw.reason);
    rep.insert(
        "g_wave".into(),
        json!({"green": gw.green, "reason": gw.reason, "spearman": gw.spearman, "perm_q99": gw.perm_q99,
            "dist_coef": gw.dist_coef, "dist_p": gw.dist_p, "n_defined": gw.n_defined, "left_defined": gw.left_defined, "left_min": gw.left_min}),
    );
    rep.insert(
        "p0_read".into(),
        json!({
            "p_out": r.p_out, "p_in": r.p_in, "d": r.d, "defined_left": r.defined_left, "defined_inside": r.defined_inside,
            "sensors": r.sensors.iter().map(|(s, x)| json!({"sm": s, "dist": lay.dist[*s], "a_ns": x.a, "sigma_ns": x.sigma, "resolved": x.resolved,
                "t_ms": x.t, "t10_ms": x.t10, "t90_ms": x.t90, "t0_ms": x.t0, "rise_ms": x.rise, "phase": x.phase, "drain": x.drain})).collect::<Vec<_>>(),
        }),
    );
    if gw.green {
        println!("G-WAVE green: the SPEED and REFLECT floors are owed (not computed by this build step)");
        rep.insert("floors".into(), json!("OWED: G-WAVE green; floors to be computed before any driven arm"));
    } else {
        println!("G-WAVE red: lines SPEED and REFLECT fire NOWAVE; no SPEED or REFLECT floor is computed; MAIN is not run");
        rep.insert("floors".into(), json!("not computed: G-WAVE red on P0 (SPEED-NOWAVE, REFLECT-NOWAVE)"));
    }
    write_json(&out_dir.join("p0_commit.json"), &Value::Object(rep));
    if back_to_lead { 5 } else { 0 }
}

// ------------------------------------------------------------------------------------ NULL

fn null_block(block: usize, attempt: usize) -> i32 {
    let iters = work_iters();
    let commit = read_json(&data_dir().join("p0_commit/p0_commit.json"));
    let lay = &commit["layout"];
    let ids = |k: &str| -> Vec<usize> { lay[k].as_array().unwrap().iter().map(|v| v.as_u64().unwrap() as usize).collect() };
    let source = ids("source");
    let left = ids("outside_left");
    let inside = ids("inside");
    let right = ids("outside_right");
    let mut sensors: Vec<usize> = left.iter().chain(inside.iter()).chain(right.iter()).copied().collect();
    sensors.sort();
    let dir = data_dir().join(format!("null/block{block:03}_a{attempt}"));
    std::fs::create_dir_all(&dir).unwrap();
    let nv = Nvml::open(0).expect("nvml");
    let ins = Instrument::new(0).expect("instrument");
    let mut rng = Rng::derive(SEED, &format!("null/block{block}/attempt{attempt}"));
    // NULL mirrors C0 without the pulse: the layout's sensor SMs sense, the source SMs sense
    // (no burst), injector SMs are idle.
    let mut roles = vec![ROLE_NONE; ins.n_smid];
    for &s in sensors.iter().chain(source.iter()) {
        roles[s] = ROLE_SENSOR;
    }
    let mut try_no = 0usize;
    let mut summary = Vec::new();
    loop {
        let mut order: Vec<usize> = (0..ins.n_smid).collect();
        rng.shuffle(&mut order);
        let plan = TrialPlan {
            roles: roles.clone(),
            occ: vec![0.0; ins.n_smid],
            presettle_ns: PRESETTLE_NS,
            capture_ns: NULL_CAPTURE_NS,
            drive_period_ns: 0,
            pulse: None,
            work_iters: iters,
            burn_iters: BURN_ITERS,
            sensor_sleep_ns: sensor_sleep_ns(),
            drain_order: order,
            ring_cap: RING_CAP,
        };
        let all_sense: Vec<usize> = sensors.iter().chain(source.iter()).copied().collect();
        let out = run_one(&ins, &nv, &plan, &all_sense, &[]);
        let tag = format!("try{try_no}");
        let mut rec = out.record;
        rec["try"] = json!(try_no);
        write_json(&dir.join(format!("{tag}.json")), &rec);
        println!("NULL block {block} attempt {attempt} try {try_no}: clock void {}, idle void {}, coverage {}", out.void_clock, out.void_idle, rec["coverage"]);
        summary.push(json!({"try": try_no, "void_clock": out.void_clock, "void_idle": out.void_idle}));
        if out.void_idle {
            write_json(&dir.join("block.json"), &json!({"block": block, "attempt": attempt, "void": "G-GPU-IDLE", "trials": summary}));
            return 3;
        }
        if let Some(g) = &out.grid {
            if block <= 150 {
                // BUILD-shaped trials: the means of the inside, outside-left and outside-right sensors
                let mean_of = |set: &[usize]| -> Vec<f32> {
                    (0..g.n_bins)
                        .map(|b| {
                            let v: Vec<f64> = set.iter().filter_map(|&s| g.get(s, b)).collect();
                            if v.is_empty() { f32::NAN } else { (v.iter().sum::<f64>() / v.len() as f64) as f32 }
                        })
                        .collect()
                };
                let mut buf = Vec::new();
                for set in [&inside, &left, &right] {
                    for x in mean_of(set) {
                        buf.extend_from_slice(&x.to_le_bytes());
                    }
                }
                std::fs::write(dir.join(format!("{tag}.means.f32")), buf).unwrap();
            } else {
                let keep: Vec<usize> = sensors.iter().chain(source.iter()).copied().collect();
                grid::write_grid(&dir.join(format!("{tag}.adg")), g, &keep).unwrap();
            }
            write_json(&dir.join(format!("{tag}.grid.json")), &json!({"n_bins": g.n_bins, "phase": g.phase,
                "drain_pos": g.drain_pos.iter().map(|&p| if p == usize::MAX { -1i64 } else { p as i64 }).collect::<Vec<_>>()}));
        }
        if out.void_clock && try_no < 2 {
            try_no += 1;
            continue;
        }
        break;
    }
    write_json(&dir.join("block.json"), &json!({"block": block, "attempt": attempt, "void": Value::Null, "trials": summary}));
    let _ = DISCARD_NS;
    let _ = GridAcc::new;
    let _ = stats::mean;
    let _ = Method::Fallback;
    0
}

fn main() {
    let args: Vec<String> = std::env::args().collect();
    let num = |i: usize| -> usize { args.get(i).and_then(|s| s.parse().ok()).expect("argument") };
    let code = match args.get(1).map(|s| s.as_str()) {
        Some("support") => support(),
        Some("duty") => duty(),
        Some("p0-block") => p0_block(num(2), num(3)),
        Some("p0-commit") => p0_commit(),
        Some("null-block") => null_block(num(2), num(3)),
        Some("sweep") => sweep(&args),
        Some("sweep-plants") => sweep_plants(),
        Some("sweep-read") => sweep_read(&args[2]),
        Some("sweep-census") => sweep_census(&args[2], args[3].parse().expect("cadence"), args.get(4).and_then(|x| x.parse().ok()).unwrap_or(8.0)),
        Some("sweep-sensors") => sweep_sensors(&args[2]),
        _ => {
            eprintln!("usage: array-drive1 support | p0-block <n> <attempt> | p0-commit | null-block <n> <attempt>");
            2
        }
    };
    std::process::exit(code);
}
