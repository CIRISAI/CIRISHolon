//! R52, the exporter's options RATCHET's plans name (BEATQ-1 section 9; BEATQ-3 section 9): one subcommand,
//! `f2r export`, beside the writers' `logp` and `set`, whose printed and written bytes do not change.
//!
//! ```text
//! f2r export --arm a|b|c|d|e --seed S (--weights W | --start PATH) --text PATH --sha256 HEX --windows RULE --out DIR
//!            --logp full|target|full,target [--logp64] [--stages a,b,.. [--stages-first K]] [--ctx]
//! ```
//!
//! - **Rules**: the writers' `score400`, `stride:START:STRIDE:COUNT`, `train:SEED:FIRST:COUNT`, and `list:PATH`, the
//!   starts read from `PATH`, u64 little-endian with no header. Every window of every rule is checked: a window that
//!   leaves the text, or that meets the sealed range at the text's place in its file, is refused.
//! - **Files** (all numbers little-endian, no header; `N` windows):
//!   `win.u8` `N x 129` bytes, the 128 the net reads and the byte after, always;
//!   `starts.u64` `N` u64, window `j`'s start, always;
//!   `logp.f32` `N x 128 x 256` f32 (`--logp full`), row `p` the natural logs of the distribution over byte `p + 1`,
//!   the writers' [`crate::logp::rows`];
//!   `logp_target.f32` `N x 128` f32 (`--logp target`), entry `p` of window `j` the entry of `logp.f32` at byte
//!   `win[j][p + 1]`, the same f32;
//!   `logp64.f32` `64 x 128 x 256` f32 (`--logp64`), the full rows of the first 64 windows (refused when `N < 64`);
//!   `stage_SS.f32` `K x 128 x 192` f32 (`--stages`), [`crate::beat::Net::stream`] at stage `SS` for the first `K`
//!   windows (`--stages-first K`, else `K = N`);
//!   `windows.win` `N x 128` and `windows.ctx` `N x 130` (`--ctx`), the sheet's two files: the window, and the byte
//!   before it, the window and the byte after (refused when a start is 0).
//! - **The start** (`--start PATH` in place of `--weights`): the arm's net drawn from the stream `(S, "init")`, as
//!   the trainer draws it, written as HRT1 to `PATH`, whose name must be `arm_<tag>.s<S>.0.bin` (the trainer's
//!   `--save-start` name). A file already at `PATH` is kept when it equals the drawn start byte for byte, else refused.
//! - **The manifest** `manifest.json`, one member a line: `tool`, `command` (every argument), `arm`, `seed`, `steps`
//!   (the weights name's field after the seed, a string, or null), `start`, `weights`, `weights_sha256`, `text`,
//!   `text_sha256`, `windows`, `list` and `list_sha256` (rule `list:` alone), `n`, `positions` (128), `commit` and
//!   `commit_clean` (the checkout the binary was built from, baked by `build.rs`; null when built outside one), `logp`, `logp64`, `stages` (each
//!   stage's file, how many places the groups stand turned, its windows), `ctx`, and `files`: every file the command
//!   wrote in the output directory, in the order above, with its bytes and sha256.
//!
//! Every refusal comes before the output directory or the start file is made; an output directory that exists and is
//! not empty is refused, and so is a start file inside the output directory (paths compared by their text).

use crate::armio::{self, read_text, Rule, W};
use crate::beat::{Arm, Net, D, V};
use crate::data::{touches_sealed, Text};
use crate::logp;
use crate::rng::{stream_seed, SplitMix64};
use crate::sha256::{self, Stream};
use crate::stageset;
use crate::train::{Model, T};
use std::io::Write;
use std::path::{Path, PathBuf};

/// The flags `f2r export` takes; the last two take no value.
const FLAGS: [&str; 13] = [
    "--arm",
    "--seed",
    "--weights",
    "--start",
    "--text",
    "--sha256",
    "--windows",
    "--out",
    "--logp",
    "--stages",
    "--stages-first",
    "--logp64",
    "--ctx",
];
const SWITCHES: [&str; 2] = ["--logp64", "--ctx"];

/// The flags after `f2r export`: each once, a switch without a value, every other with one.
fn flags(a: &[String]) -> Result<Vec<(String, String)>, String> {
    let mut got: Vec<(String, String)> = Vec::new();
    let mut i = 0;
    while i < a.len() {
        let f = a[i].as_str();
        if !FLAGS.contains(&f) {
            return Err(format!("unknown flag {f}"));
        }
        if got.iter().any(|(g, _)| g == f) {
            return Err(format!("{f} given twice"));
        }
        if SWITCHES.contains(&f) {
            got.push((f.into(), String::new()));
            i += 1;
            continue;
        }
        let v = a.get(i + 1).filter(|v| !v.starts_with("--")).ok_or_else(|| format!("{f} takes a value"))?;
        got.push((f.into(), v.clone()));
        i += 2;
    }
    Ok(got)
}

/// The arms `f2r export` reads: those whose net holds 128 rows of 256 a window.
pub fn parse_arm(s: &str) -> Result<Arm, String> {
    match s {
        "a" | "b" | "c" | "d" | "e" => Ok(Arm::parse(s)),
        "f" => Err("arm f predicts on its read path, which holds no 128 x 256 rows a window: refused".into()),
        _ => Err(format!("unknown arm {s}: a, b, c, d or e")),
    }
}

/// The seed in a file name `arm_<tag>.s<seed>.…`, if the name has that field.
pub fn name_seed(path: &Path) -> Option<u64> {
    let name = path.file_name()?.to_str()?;
    let rest = name.strip_prefix("arm_")?;
    let f = rest.split('.').nth(1)?;
    f.strip_prefix('s')?.parse().ok()
}

/// The field after the seed in a file name `arm_<tag>.s<seed>.<steps>.bin`.
pub fn name_steps(path: &Path) -> Option<String> {
    let name = path.file_name()?.to_str()?;
    let p: Vec<&str> = name.strip_prefix("arm_")?.split('.').collect();
    match p.as_slice() {
        [_, s, steps, "bin"] if s.starts_with('s') => Some(steps.to_string()),
        _ => None,
    }
}

/// HRT1's bytes of a list of tensors, as [`crate::train::save`] writes them.
pub fn hrt1_bytes(params: &[Vec<f32>]) -> Vec<u8> {
    let mut b = Vec::with_capacity(8 + params.iter().map(|w| 4 + 4 * w.len()).sum::<usize>());
    b.extend_from_slice(b"HRT1");
    b.extend_from_slice(&(params.len() as u32).to_le_bytes());
    for w in params {
        b.extend_from_slice(&(w.len() as u32).to_le_bytes());
        for x in w {
            b.extend_from_slice(&x.to_le_bytes());
        }
    }
    b
}

/// The start of arm `arm` for seed `seed`: drawn from the stream `(seed, "init")`, as the trainer draws it.
pub fn start_net(arm: Arm, seed: u64) -> Net {
    Net::new(arm, &mut SplitMix64(stream_seed(seed, "init")))
}

/// The starts in a list file: u64 little-endian, no header, at least one.
pub fn read_list(path: &Path) -> Result<(Vec<usize>, String), String> {
    let b = std::fs::read(path).map_err(|e| format!("{}: {e}", path.display()))?;
    if b.is_empty() || b.len() % 8 != 0 {
        return Err(format!("{}: {} bytes is not a whole count of u64, at least one", path.display(), b.len()));
    }
    let v = b.chunks_exact(8).map(|c| u64::from_le_bytes(c.try_into().unwrap()) as usize).collect();
    Ok((v, sha256::hex(&b)))
}

/// The starts of a rule on `text`, each window checked: it lies in the text and clear of the sealed range at the
/// text's place in its file. Returns the starts and, for `list:`, the list's path and sha256.
pub fn rule_starts(rule: &str, text: &Text) -> Result<(Vec<usize>, Option<(String, String)>), String> {
    let len = text.bytes.len();
    let (starts, list) = match rule.strip_prefix("list:") {
        Some(p) => {
            let (v, sha) = read_list(&PathBuf::from(p))?;
            (v, Some((p.to_string(), sha)))
        }
        None => (Rule::parse(rule)?.starts(len)?, None),
    };
    for &s in &starts {
        if s.checked_add(W).map_or(true, |e| e > len) {
            return Err(format!("a window at byte {s} leaves the text of {len} bytes"));
        }
        if touches_sealed(text.source, text.offset + s as u64, W as u64) {
            return Err(format!("a window at byte {} of its file meets the sealed range: refused", text.offset + s as u64));
        }
    }
    Ok((starts, list))
}

/// `--ctx`: every window has a byte before it, in the text and clear of the sealed range.
pub fn ctx_check(text: &Text, starts: &[usize]) -> Result<(), String> {
    if starts.contains(&0) {
        return Err("--ctx: windows.ctx holds the byte before each window, and a window starts at byte 0: refused".into());
    }
    if let Some(&s) = starts.iter().find(|&&s| touches_sealed(text.source, text.offset + s as u64 - 1, 1)) {
        return Err(format!("--ctx: the byte before the window at {s} meets the sealed range: refused"));
    }
    Ok(())
}

/// The checkout the binary was built from: its commit and whether its tracked files were as committed
/// ([`crate::gitstate::built`], baked by `build.rs`), or `None` when it was built outside a checkout. The checkout
/// as it stands when the export runs is not read.
pub fn commit() -> Option<(String, bool)> {
    crate::gitstate::built()
}

/// A path made absolute against the working directory, its `.` and `..` taken by their text (no link is followed).
pub fn lexical(p: &Path) -> PathBuf {
    let abs = if p.is_absolute() { p.to_path_buf() } else { std::env::current_dir().unwrap_or_default().join(p) };
    let mut out = PathBuf::new();
    for c in abs.components() {
        match c {
            std::path::Component::ParentDir => {
                out.pop();
            }
            std::path::Component::CurDir => {}
            c => out.push(c.as_os_str()),
        }
    }
    out
}

/// One output file: written through a buffer, its bytes counted and digested as they go.
struct Out {
    name: String,
    w: std::io::BufWriter<std::fs::File>,
    h: Stream,
    bytes: u64,
}

impl Out {
    fn new(dir: &Path, name: &str) -> std::io::Result<Out> {
        Ok(Out {
            name: name.into(),
            w: std::io::BufWriter::new(std::fs::File::create(dir.join(name))?),
            h: Stream::new(),
            bytes: 0,
        })
    }
    fn put(&mut self, b: &[u8]) -> std::io::Result<()> {
        self.h.update(b);
        self.bytes += b.len() as u64;
        self.w.write_all(b)
    }
    fn put_f32(&mut self, xs: &[f32]) -> std::io::Result<()> {
        let mut b = Vec::with_capacity(4 * xs.len());
        for x in xs {
            b.extend_from_slice(&x.to_le_bytes());
        }
        self.put(&b)
    }
    fn finish(mut self) -> std::io::Result<String> {
        self.w.flush()?;
        Ok(format!("{{\"name\": {}, \"bytes\": {}, \"sha256\": \"{}\"}}", armio::jstr(&self.name), self.bytes, self.h.finish()))
    }
}

fn io<T>(r: std::io::Result<T>) -> Result<T, String> {
    r.map_err(|e| e.to_string())
}

fn jopt(s: &Option<String>) -> String {
    s.as_ref().map_or("null".into(), |x| armio::jstr(x))
}

/// What an export asks for, checked.
pub struct Plan {
    pub arm: Arm,
    pub seed: u64,
    pub full: bool,
    pub target: bool,
    pub logp64: bool,
    pub stages: Vec<usize>,
    pub stages_first: usize,
    pub ctx: bool,
}

/// Runs `f2r export`; `a[0]` is the program's name and `a[1]` is `export`.
pub fn run(a: &[String]) -> Result<String, String> {
    let got = flags(&a[2..])?;
    let get = |f: &str| got.iter().find(|(g, _)| g == f).map(|(_, v)| v.clone());
    let need = |f: &str| get(f).ok_or_else(|| format!("{f} is needed"));
    let arm = parse_arm(&need("--arm")?)?;
    let seed: u64 = need("--seed")?.parse().map_err(|_| "--seed: not a whole number".to_string())?;
    // the weights, or the start drawn again
    let (mut net, wpath, wsha, start_bytes) = match (get("--weights"), get("--start")) {
        (Some(w), None) => {
            let p = PathBuf::from(w);
            if let Some(s) = name_seed(&p) {
                if s != seed {
                    return Err(format!("{} names seed {s}, given seed {seed}: refused", p.display()));
                }
            }
            let (net, sha) = armio::load_net(arm, &p)?;
            (net, p, sha, None)
        }
        (None, Some(sp)) => {
            let p = PathBuf::from(sp);
            let want = format!("arm_{}.s{seed}.0.bin", arm.tag());
            if p.file_name().and_then(|n| n.to_str()) != Some(want.as_str()) {
                return Err(format!("--start {}: the start's file is named {want}", p.display()));
            }
            let mut net = start_net(arm, seed);
            let bytes = hrt1_bytes(net.params());
            if p.exists() {
                let have = io(std::fs::read(&p))?;
                if have != bytes {
                    return Err(format!("{} holds other bytes than the start drawn for arm {} seed {seed}: refused", p.display(), arm.tag()));
                }
            }
            let sha = sha256::hex(&bytes);
            (net, p, sha, Some(bytes))
        }
        (Some(_), Some(_)) => return Err("--weights and --start together are refused".into()),
        (None, None) => return Err("--weights or --start is needed".into()),
    };
    let tpath = need("--text")?;
    let tsha = need("--sha256")?;
    let text = read_text(&PathBuf::from(&tpath), &tsha)?;
    let rule_s = need("--windows")?;
    let (starts, list) = rule_starts(&rule_s, &text)?;
    let n = starts.len();
    if n == 0 {
        return Err("a rule of no window is refused".into());
    }
    let (mut full, mut target) = (false, false);
    for x in need("--logp")?.split(',') {
        match x {
            "full" if !full => full = true,
            "target" if !target => target = true,
            _ => return Err(format!("--logp {x}: full, target or full,target")),
        }
    }
    let logp64 = get("--logp64").is_some();
    if logp64 && n < 64 {
        return Err(format!("--logp64 writes the first 64 windows; the rule has {n}"));
    }
    let nw = net.shape.n_writes();
    let stages: Vec<usize> = match get("--stages") {
        Some(s) => s.split(',').map(|x| x.parse().map_err(|_| format!("stage {x}"))).collect::<Result<_, _>>()?,
        None => Vec::new(),
    };
    if let Some(&s) = stages.iter().find(|&&s| s > nw) {
        return Err(format!("stage {s}: arm {} has stages 0 to {nw}", arm.tag()));
    }
    if stages.windows(2).any(|p| p[0] >= p[1]) {
        return Err("--stages: each stage once, rising".into());
    }
    let stages_first = match get("--stages-first") {
        None => n,
        Some(k) => {
            if stages.is_empty() {
                return Err("--stages-first needs --stages".into());
            }
            let k: usize = k.parse().map_err(|_| format!("--stages-first {k}: not a whole number"))?;
            if k == 0 || k > n {
                return Err(format!("--stages-first {k}: 1 to the rule's {n} windows"));
            }
            k
        }
    };
    let ctx = get("--ctx").is_some();
    if ctx {
        ctx_check(&text, &starts)?;
    }
    let out = PathBuf::from(need("--out")?);
    if out.exists() && io(std::fs::read_dir(&out))?.next().is_some() {
        return Err(format!("{} exists and is not empty: refused", out.display()));
    }
    if start_bytes.is_some() && lexical(&wpath).starts_with(lexical(&out)) {
        return Err(format!("--start {} lies in --out {}, which holds the listed files alone: refused", wpath.display(), out.display()));
    }
    let plan = Plan { arm, seed, full, target, logp64, stages, stages_first, ctx };
    let cm = commit();
    // every check is done: the start's file, then the directory
    if let Some(b) = &start_bytes {
        if !wpath.exists() {
            if let Some(d) = wpath.parent().filter(|d| !d.as_os_str().is_empty()) {
                io(std::fs::create_dir_all(d))?;
            }
            io(std::fs::write(&wpath, b))?;
        }
    }
    io(std::fs::create_dir_all(&out))?;
    let (files, bits_logp, bits_forward) = io(write(&mut net, &text, &starts, &plan, &out))?;
    // the manifest
    let mut m: Vec<String> = Vec::new();
    m.push("\"tool\": \"f2r\"".into());
    m.push(format!("\"command\": [{}]", a.iter().map(|s| armio::jstr(s)).collect::<Vec<_>>().join(", ")));
    m.push(format!("\"arm\": {}", armio::jstr(arm.tag())));
    m.push(format!("\"seed\": {seed}"));
    m.push(format!("\"steps\": {}", jopt(&name_steps(&wpath))));
    m.push(format!("\"start\": {}", start_bytes.is_some()));
    m.push(format!("\"weights\": {}", armio::jstr(&wpath.display().to_string())));
    m.push(format!("\"weights_sha256\": {}", armio::jstr(&wsha)));
    m.push(format!("\"text\": {}", armio::jstr(&tpath)));
    m.push(format!("\"text_sha256\": {}", armio::jstr(&tsha.to_ascii_lowercase())));
    m.push(format!("\"windows\": {}", armio::jstr(&rule_s)));
    if let Some((p, s)) = &list {
        m.push(format!("\"list\": {}", armio::jstr(p)));
        m.push(format!("\"list_sha256\": {}", armio::jstr(s)));
    }
    m.push(format!("\"n\": {n}"));
    m.push(format!("\"positions\": {T}"));
    m.push(format!("\"commit\": {}", jopt(&cm.as_ref().map(|c| c.0.clone()))));
    m.push(format!("\"commit_clean\": {}", cm.as_ref().map_or("null".to_string(), |c| c.1.to_string())));
    let mut lp: Vec<&str> = Vec::new();
    if full {
        lp.push("\"full\"");
    }
    if target {
        lp.push("\"target\"");
    }
    m.push(format!("\"logp\": [{}]", lp.join(", ")));
    m.push(format!("\"logp64\": {logp64}"));
    let st: Vec<String> = plan
        .stages
        .iter()
        .map(|&s| {
            format!(
                "{{\"stage\": {s}, \"file\": \"{}\", \"turned\": {}, \"windows\": {}}}",
                stageset::stage_name(s),
                stageset::turned(&net.shape, s),
                plan.stages_first
            )
        })
        .collect();
    m.push(format!("\"stages\": [{}]", st.join(", ")));
    m.push(format!("\"ctx\": {ctx}"));
    m.push(format!("\"files\": [{}]", files.join(", ")));
    io(std::fs::write(out.join("manifest.json"), format!("{{\n  {}\n}}\n", m.join(",\n  "))))?;
    Ok(format!(
        "export arm {} s{seed} windows {rule_s} N {n}: {:.4} bits a character ({:.9}) from logp; {:.4} bits a character ({:.9}) from forward's nats; {} files\n",
        arm.tag(),
        bits_logp,
        bits_logp,
        bits_forward,
        bits_forward,
        files.len()
    ))
}

/// Writes the export's files into `dir`; returns each file's manifest entry and the two means of [`crate::logp`].
pub fn write(net: &mut Net, text: &Text, starts: &[usize], p: &Plan, dir: &Path) -> std::io::Result<(Vec<String>, f64, f64)> {
    let mut fwin = Out::new(dir, "win.u8")?;
    let mut fst = Out::new(dir, "starts.u64")?;
    for &s in starts {
        fst.put(&(s as u64).to_le_bytes())?;
    }
    let mut ffull = if p.full { Some(Out::new(dir, "logp.f32")?) } else { None };
    let mut ftgt = if p.target { Some(Out::new(dir, "logp_target.f32")?) } else { None };
    let mut f64w = if p.logp64 { Some(Out::new(dir, "logp64.f32")?) } else { None };
    let mut fstage: Vec<Out> = p.stages.iter().map(|&s| Out::new(dir, &stageset::stage_name(s))).collect::<Result<_, _>>()?;
    let (mut fww, mut fctx) =
        if p.ctx { (Some(Out::new(dir, "windows.win")?), Some(Out::new(dir, "windows.ctx")?)) } else { (None, None) };
    let mut lp = vec![0f32; T * V];
    let mut tg = vec![0f32; T];
    let (mut nl, mut nf) = (0.0f64, 0.0f64);
    for (j, &s) in starts.iter().enumerate() {
        let win = text.window(s, W);
        nf += net.forward(win);
        logp::rows(net, &mut lp);
        nl += logp::window_nats(win, &lp);
        fwin.put(win)?;
        if let Some(f) = ffull.as_mut() {
            f.put_f32(&lp)?;
        }
        if let Some(f) = ftgt.as_mut() {
            for t in 0..T {
                tg[t] = lp[t * V + logp::target(win, t)];
            }
            f.put_f32(&tg)?;
        }
        if j < 64 {
            if let Some(f) = f64w.as_mut() {
                f.put_f32(&lp)?;
            }
        }
        if j < p.stages_first {
            for (f, &st) in fstage.iter_mut().zip(&p.stages) {
                let x = net.stream(st);
                debug_assert_eq!(x.len(), T * D);
                f.put_f32(x)?;
            }
        }
        if let (Some(fw), Some(fc)) = (fww.as_mut(), fctx.as_mut()) {
            fw.put(&win[..T])?;
            fc.put(text.window(s - 1, 1))?;
            fc.put(win)?;
        }
    }
    let mut files = vec![fwin.finish()?, fst.finish()?];
    for f in [ffull, ftgt, f64w].into_iter().flatten() {
        files.push(f.finish()?);
    }
    for f in fstage {
        files.push(f.finish()?);
    }
    for f in [fww, fctx].into_iter().flatten() {
        files.push(f.finish()?);
    }
    let n = starts.len() as f64;
    let ln2 = std::f64::consts::LN_2;
    Ok((files, nl / n / ln2, nf / n / ln2))
}
