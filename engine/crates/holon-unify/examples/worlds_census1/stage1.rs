//! Stage 1: the band integral. `bands_L<lev>.txt` holds one line per world (`B name=... lev=... pv=... x=... pv_in=... pv_out=...`), appended as each
//! world finishes; a world already in the file is skipped, so the stage resumes where it stopped. Levels 1, 2 and 3 of the evaluator's `level(k)`.

use crate::faults::Faults;
use crate::formula;
use crate::util::*;
use holon_unify::lorentz3::*;
use std::collections::HashMap;

#[derive(Clone, Debug)]
pub struct Band {
    pub name: String,
    pub lev: usize,
    pub pv: [f64; 3],
    pub x: [f64; 3],
    pub pv_in: [f64; 3],
    pub pv_out: [f64; 3],
    pub npts: usize,
    pub secs: f64,
}

impl Band {
    pub fn spread(&self) -> f64 {
        spread3(self.x)
    }
    pub fn xm(&self) -> f64 {
        mean3(self.x)
    }
    pub fn pvm(&self) -> f64 {
        mean3(self.pv)
    }
    /// plant 11 `axis_bias`: `X_1` (the second axis) raised by `2e-7` in the printed value.
    pub fn biased(mut self, f: &Faults) -> Band {
        if f.axis_bias {
            self.x[1] += 2e-7;
        }
        self
    }
}

pub fn bands_path(lev: usize) -> std::path::PathBuf {
    out_dir().join(format!("bands_L{lev}.txt"))
}

fn arr3(v: Vec<f64>) -> [f64; 3] {
    [v[0], v[1], v[2]]
}

pub fn load_bands(lev: usize) -> HashMap<String, Band> {
    let mut m = HashMap::new();
    for r in read_recs(&bands_path(lev)) {
        if r.tag != "B" {
            continue;
        }
        let b = Band { name: r.s("name").to_string(), lev, pv: arr3(r.vf("pv")), x: arr3(r.vf("x")), pv_in: arr3(r.vf("pv_in")), pv_out: arr3(r.vf("pv_out")), npts: r.u("npts"), secs: r.f("secs") };
        m.insert(b.name.clone(), b);
    }
    m
}

/// One band integral (cached). `key` is the world name, or `rev` / `rev+mirror` for the reversed beat of G-REV.
pub fn band(key: &str, lev: usize) -> Band {
    let have = load_bands(lev);
    if let Some(b) = have.get(key) {
        return b.clone();
    }
    let (name, mirror) = match key.strip_suffix("+mirror") {
        Some(n) => (n, true),
        None => (key, false),
    };
    let ctx = formula::make_ctx(name, None, mirror, None);
    let r = formula::run_core(&ctx, lev);
    let b = Band { name: key.to_string(), lev, pv: r.pv, x: r.x, pv_in: r.pv_in, pv_out: r.pv_out, npts: r.npts, secs: r.secs };
    append_line(&bands_path(lev), &format!("B name={} lev={} pv={} x={} pv_in={} pv_out={} npts={} secs={:.1}", b.name, lev, fv(&b.pv), fv(&b.x), fv(&b.pv_in), fv(&b.pv_out), b.npts, b.secs));
    b
}

/// The four cuts of the test set: P, d6, d7, d9.
pub const TEST_CUTS: [u8; 4] = [0x00, 0x08, 0x14, 0x55];

pub fn test_worlds(kind: Kind) -> Vec<World> {
    let mut v = Vec::new();
    for &c in &TEST_CUTS {
        let cut = Cut(c);
        for o in 0..cut.m() {
            if kind == Kind::R && o == 0 {
                continue;
            }
            v.push(World { kind, cut, o });
        }
    }
    v
}

/// The seven different-per-frame lists: one cut point in frame 0 only.
pub fn nu_names() -> Vec<String> {
    (0..7).map(|i| format!("NUc{:02x}", 1u8 << i)).collect()
}

/// `gates.txt` has no FAIL line; for kind R also `G-WRAP PASS`.
pub fn gates_green(kind_r: bool) -> Result<(), String> {
    let txt = std::fs::read_to_string(out_dir().join("gates.txt")).map_err(|_| "gates.txt is missing: run `worlds_census1 gates` first (a red or unrun gate is B0)".to_string())?;
    if let Some(l) = txt.lines().find(|l| l.contains(" FAIL ")) {
        return Err(format!("a gate is red, nothing is read: {l}"));
    }
    if kind_r && !txt.lines().any(|l| l.starts_with("GATE G-WRAP PASS")) {
        return Err("G-WRAP is not green: kind R integrals are not run (R-PRICE-UNREAD)".to_string());
    }
    Ok(())
}

pub fn run(args: &[String]) {
    let lev_arg = args.first().cloned().unwrap_or_default();
    let mut kinds = vec![Kind::C, Kind::R];
    let mut max_m = 9usize;
    let mut limit = usize::MAX;
    let mut i = 1;
    while i < args.len() {
        match args[i].as_str() {
            "--kind" => {
                kinds = match args[i + 1].as_str() {
                    "C" => vec![Kind::C],
                    "R" => vec![Kind::R],
                    _ => vec![Kind::C, Kind::R],
                };
                i += 2;
            }
            "--max-m" => {
                max_m = args[i + 1].parse().unwrap();
                i += 2;
            }
            "--limit" => {
                limit = args[i + 1].parse().unwrap();
                i += 2;
            }
            _ => i += 1,
        }
    }
    if let Err(e) = gates_green(kinds.contains(&Kind::R) && lev_arg != "nu") {
        // a red R gate does not stop kind C
        if e.starts_with("G-WRAP") && kinds.len() == 2 {
            println!("{e}");
            kinds = vec![Kind::C];
        } else {
            eprintln!("{e}");
            std::process::exit(3);
        }
    }
    let (lev, names): (usize, Vec<String>) = if lev_arg == "nu" {
        (1, nu_names())
    } else {
        let lev: usize = lev_arg.parse().expect("stage1 <1|2|3|nu>");
        let mut names: Vec<String> = Vec::new();
        for &kind in &kinds {
            let mut ws: Vec<World> = match lev {
                3 => test_worlds(kind),
                _ => {
                    let mut v = enumerate_worlds(max_m, kind);
                    if lev == 1 && kind == Kind::C {
                        // the full mask, level 1 only (Family 5)
                        v.extend((0..Cut(0x7f).m()).map(|o| World { kind, cut: Cut(0x7f), o }));
                    }
                    v
                }
            };
            ws.sort_by_key(|w| (w.cut.m(), w.cut.0, w.o));
            if lev == 2 {
                let l1 = load_bands(1);
                let before = ws.len();
                ws.retain(|w| l1.get(&w.name()).map_or(false, |b| b.spread() <= 1e-6));
                println!("level 2 {:?}: {} of {} worlds survive the level-1 screen (spread <= 1e-6)", kind, ws.len(), before);
            }
            if kind == Kind::R {
                // after the cheap reads: a kind R world is integrated when it passes W1a, W2, W4a (stage 0)
                let st = crate::stage0::load_stage0();
                let okb: std::collections::HashSet<String> = st.iter().filter(|r| r.tag == "W" && r.b("b")).map(|r| r.s("name").to_string()).collect();
                if !st.is_empty() {
                    ws.retain(|w| okb.contains(&w.name()));
                }
            }
            names.extend(ws.iter().map(|w| w.name()));
        }
        (lev, names)
    };
    if lev == 1 && lev_arg != "nu" {
        let p = band("Cc00o0", 1);
        println!("G-L1: P's level-1 spread {:.3e} (bar 3e-7)", p.spread());
        if p.spread() >= 3e-7 {
            eprintln!("G-L1 is red: the level-1 stage is skipped");
            std::process::exit(3);
        }
    }
    let have = load_bands(lev);
    let todo: Vec<&String> = names.iter().filter(|n| !have.contains_key(*n)).take(limit).collect();
    println!("stage 1, level {lev}: {} worlds listed, {} done, {} to run", names.len(), names.len() - names.iter().filter(|n| have.contains_key(*n)).count(), todo.len());
    for (i, n) in todo.iter().enumerate() {
        let b = band(n, lev);
        println!("[{}/{}] {} level {}: X = {:.10} {:.10} {:.10}  spread {:.2e}  {} points, {:.0} s", i + 1, todo.len(), n, lev, b.x[0], b.x[1], b.x[2], b.spread(), b.npts, b.secs);
    }
}
