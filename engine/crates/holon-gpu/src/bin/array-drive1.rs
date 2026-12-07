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
            let meta = json!({"onset_bin": g.onset_bin, "off_bin": g.off_bin, "n_bins": g.n_bins,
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
        _ => {
            eprintln!("usage: array-drive1 support | p0-block <n> <attempt> | p0-commit | null-block <n> <attempt>");
            2
        }
    };
    std::process::exit(code);
}
