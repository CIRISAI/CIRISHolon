//! U1's command (`examples/u1run.rs`; `engine/kernel/briefs/REASON.md` part 6.2, line U1; plan row R29): one of the
//! row's four arms trained on U1's training text and scored on John, a script at a time.
//!
//! ```text
//! u1run train --code utf8|code3 --arm a|f --seed S --train u1_train.txt --held u1_held.txt --blocks u1_blocks.tsv
//!             [--steps M] --out DIR [--john yes|no] [--win DIR]
//! u1run score --code utf8|code3 --arm a|f --seed S --steps M --weights W --held u1_held.txt --blocks u1_blocks.tsv
//!             [--script NAME] [--win DIR]
//! u1run join  --code utf8|code3 --arm a|f --seed S --steps M --win DIR
//! ```
//!
//! `train` trains, writes the weights and scores John (the seven lines and the all-script line) unless `--john no`.
//! `score` scores saved weights on John, every script or the one named; `--win DIR` writes each script's windows
//! (`start chars bits`, one line a window, [`write_windows`]); `join` forms the seven lines and the all-script line
//! again from those files, so a scoring cut into one process a script prints the same lines.
//!
//! **The training** is the trainer's own: [`Net::new`] at the seed's stream (`seed`, "init"), the windows from the
//! stream (`seed`, "windows"), [`train::train`] with [`train::RECIPE`] (the first `M` steps of the 1,500-step recipe,
//! as `f2 train --steps M`), [`Adam`], the same log line. The arm is the trainer's, unchanged: (a) a symbol a beat,
//! (f) a symbol a frame ([`Net::window_len`]: 129 and 385 symbols). One thing differs between the codes, where a
//! window's symbols come from ([`Drawer`]):
//!
//! - `utf8`: the stream is the text's bytes and a window is [`train::draw_window`]'s with alignment 1, the window
//!   `f2 train --train u1_train.txt` draws: for (a) `draw_full`'s 129 bytes, for (f) 385 bytes from the same start.
//! - `code3`: the stream is the text in the three-unit code ([`code3::encode_str`], three units a character, each
//!   under 128) and a window is [`u1::draw_code`]'s, `n` units from a start `3 * below((len - 4 n) / 3)`: on a
//!   character, drawn evenly over the characters that leave room.
//!
//! The held text is never read by the training: [`Drawer`] holds the training stream alone, and the command refuses a
//! training text whose sha256 is not [`u1::TRAIN_SHA256`] and a held text whose sha256 is not [`u1::HELD_SHA256`].
//!
//! **The scoring on John** ([`score_block`]): each script's block of `u1_held.txt` (offsets in `u1_blocks.tsv`, rows
//! `held`), as symbols of the arm's code, cut by [`u1::layout`] with `lens` its characters' lengths in symbols, `w` the
//! arm's predictions a training window (128 for (a), 384 for (f)) and `avail` the block's own symbols, so no window
//! holds a symbol of another script's block. Every character of the block but its first is counted once. A window
//! shorter than `w + 1` symbols (at the block's end) is fed with zeros after its last symbol; no counted prediction
//! reads them, as each prediction reads only the symbols before the one it predicts. A prediction's nats are
//! `-ln p` with `p` the net's probability of the symbol that came, `ln` taken in f64 (as `logp::rows`).
//!
//! For each script one line, then one for the seven together ([`line`]):
//! `U1 <code> <arm> s<seed> step <steps> <script>: chars <C> windows <N> bits <B> se <S>`, with `b_i` window `i`'s
//! summed bits over its counted characters and `c_i` its counted characters, `B = Σ b_i / Σ c_i` and
//! `se = sqrt(n / (n - 1) · Σ (b_i - B c_i)²) / Σ c_i` ([`Tally`]).

use crate::beat::{Arm, Net, V};
use crate::code3;
use crate::data::{Source, Text};
use crate::rng::{stream_seed, SplitMix64};
use crate::sha256;
use crate::train::{self, Adam, RECIPE};
use crate::u1;
use std::path::{Path, PathBuf};

/// The symbols an arm is fed.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Code {
    /// A character's UTF-8 bytes, one to four symbols.
    Utf8,
    /// The three-unit code, three symbols a character.
    Code3,
}

impl Code {
    pub fn parse(s: &str) -> Result<Code, String> {
        match s {
            "utf8" => Ok(Code::Utf8),
            "code3" => Ok(Code::Code3),
            _ => Err(format!("unknown code {s}: utf8 or code3")),
        }
    }
    pub fn tag(self) -> &'static str {
        match self {
            Code::Utf8 => "utf8",
            Code::Code3 => "code3",
        }
    }
    /// A text's stream of symbols under this code.
    pub fn stream(self, text: &str) -> Vec<u8> {
        match self {
            Code::Utf8 => text.as_bytes().to_vec(),
            Code::Code3 => code3::encode_str(text),
        }
    }
    /// Each character's length in symbols under this code.
    pub fn lens(self, text: &str) -> Vec<usize> {
        match self {
            Code::Utf8 => u1::utf8_lens(text),
            Code::Code3 => u1::code_lens(text),
        }
    }
}

/// Where a training window's symbols come from: the training stream alone.
pub struct Drawer {
    code: Code,
    text: Text,
    wlen: usize,
}

impl Drawer {
    /// The drawer of windows of `wlen` symbols on the training text `train` under `code`.
    pub fn new(code: Code, train: &str, wlen: usize) -> Drawer {
        Drawer { code, text: Text { bytes: code.stream(train), source: Source::Named, offset: 0 }, wlen }
    }
    /// The training stream.
    pub fn stream(&self) -> &[u8] {
        &self.text.bytes
    }
    /// The next window from `rng`.
    pub fn draw(&self, rng: &mut SplitMix64) -> Vec<u8> {
        match self.code {
            Code::Utf8 => train::draw_window(&self.text, rng, self.wlen, 1).0,
            Code::Code3 => u1::draw_code(&self.text.bytes, self.wlen, rng),
        }
    }
}

/// One run as the command line states it.
#[derive(Clone, Debug)]
pub struct Spec {
    pub code: Code,
    pub arm: Arm,
    pub seed: u64,
    pub steps: usize,
    pub train: PathBuf,
    pub held: PathBuf,
    pub blocks: PathBuf,
    pub out: PathBuf,
    /// `--john yes|no` (default yes): John scored after the training.
    pub john: bool,
    /// `--win DIR`: each script's windows written there ([`write_windows`]).
    pub win: Option<PathBuf>,
}

const FLAGS: [&str; 10] = ["--code", "--arm", "--seed", "--train", "--held", "--blocks", "--steps", "--out", "--john", "--win"];

/// The flags `a` as (flag, value) pairs; every flag takes one value, an unknown or repeated flag is refused.
fn pairs<'a>(a: &'a [String], allowed: &[&str]) -> Result<Vec<(&'a str, &'a str)>, String> {
    let mut got: Vec<(&str, &str)> = Vec::new();
    let mut i = 0;
    while i < a.len() {
        let f = a[i].as_str();
        if !allowed.contains(&f) {
            return Err(format!("unknown flag {f}"));
        }
        if got.iter().any(|(g, _)| *g == f) {
            return Err(format!("{f} given twice"));
        }
        let v = a.get(i + 1).filter(|v| !allowed.contains(&v.as_str())).ok_or_else(|| format!("{f} takes a value"))?;
        got.push((f, v.as_str()));
        i += 2;
    }
    Ok(got)
}

fn parse_arm(s: &str) -> Result<Arm, String> {
    match s {
        "a" => Ok(Arm::Beat),
        "f" => Ok(Arm::Frame),
        s => Err(format!("unknown arm {s}: U1's arms are a and f")),
    }
}

fn parse_steps(m: Option<String>) -> Result<usize, String> {
    match m {
        None => Ok(RECIPE.steps),
        Some(m) => match m.parse::<usize>() {
            Ok(0) | Err(_) => Err(format!("--steps {m}: a whole number from 1")),
            Ok(n) if n > RECIPE.steps => Err(format!("--steps {n}: the recipe has {} steps", RECIPE.steps)),
            Ok(n) => Ok(n),
        },
    }
}

impl Spec {
    /// Reads the flags after `u1run train`; every flag takes one value, an unknown or repeated flag is refused.
    pub fn parse(a: &[String]) -> Result<Spec, String> {
        let got = pairs(a, &FLAGS)?;
        let get = |f: &str| got.iter().find(|(g, _)| *g == f).map(|(_, v)| v.to_string());
        let need = |f: &str| get(f).ok_or_else(|| format!("{f} is needed"));
        let john = match get("--john").as_deref() {
            None | Some("yes") => true,
            Some("no") => false,
            Some(v) => return Err(format!("--john {v}: yes or no")),
        };
        Ok(Spec {
            code: Code::parse(&need("--code")?)?,
            arm: parse_arm(&need("--arm")?)?,
            seed: need("--seed")?.parse().map_err(|_| "--seed: not a whole number".to_string())?,
            steps: parse_steps(get("--steps"))?,
            train: PathBuf::from(need("--train")?),
            held: PathBuf::from(need("--held")?),
            blocks: PathBuf::from(need("--blocks")?),
            out: PathBuf::from(need("--out")?),
            john,
            win: get("--win").map(PathBuf::from),
        })
    }
    /// The weights' file name: `arm_<tag>.u1-<code>.s<seed>.<steps>.bin` (the arm first, as `armio::name_tag` reads it).
    pub fn file_name(&self) -> String {
        format!("arm_{}.u1-{}.s{}.{}.bin", self.arm.tag(), self.code.tag(), self.seed, self.steps)
    }
}

/// Trains `arm` for the first `steps` steps of the recipe on windows of `drawer`, from the seed's streams, as
/// `run::run` does; every line goes to `say`. `seen` is shown every window drawn, in order.
pub fn train_on(arm: Arm, seed: u64, steps: usize, drawer: &Drawer, seen: &mut dyn FnMut(&[u8]), say: &mut dyn FnMut(String)) -> Net {
    let tag = arm.tag();
    let mut m = Net::new(arm, &mut SplitMix64(stream_seed(seed, "init")));
    assert_eq!(m.window_len(), drawer.wlen, "the drawer's windows are not the arm's");
    let mut wr = SplitMix64(stream_seed(seed, "windows"));
    say(format!("U1 {} {tag} s{seed}: {} numbers, {steps} steps of {}, stream {} symbols, windows of {} symbols", drawer.code.tag(), m.count(), RECIPE.steps, drawer.stream().len(), drawer.wlen));
    let mut adam = Adam::new(&mut m);
    let t0 = std::time::Instant::now();
    let draw = || {
        let w = drawer.draw(&mut wr);
        seen(&w);
        w
    };
    train::train(&mut m, &RECIPE, &mut adam, 0, steps, draw, |(s, bits, norm, _)| {
        say(format!("arm {tag} s{seed} step {s} {bits:.3} bits/symbol |g| {norm:.3} {:.0}s", t0.elapsed().as_secs_f64()));
    });
    let secs = t0.elapsed().as_secs_f64();
    say(format!("trained {steps} steps in {secs:.1} s: {:.3} s a step", secs / steps as f64));
    m
}

/// A model read for U1's scoring: the nats of each of a window's `w` predictions, prediction `j` of symbol `j + 1`.
pub trait Predictor {
    /// Predictions a window.
    fn w(&self) -> usize;
    /// The nats of predictions `0 .. w` on `win` of `w + 1` symbols.
    fn nats(&mut self, win: &[u8]) -> Vec<f64>;
}

impl Predictor for Net {
    fn w(&self) -> usize {
        self.window_len() - 1
    }
    fn nats(&mut self, win: &[u8]) -> Vec<f64> {
        let w = Predictor::w(self);
        assert_eq!(win.len(), w + 1);
        self.forward(win);
        if self.on_read_path() {
            (0..w).map(|j| -(self.pred_probs(j + 1)[win[j + 1] as usize] as f64).ln()).collect()
        } else {
            let p = self.probs();
            (0..w).map(|j| -(p[j * V + win[j + 1] as usize] as f64).ln()).collect()
        }
    }
}

/// The windows' tally of a line: each window's summed bits over its counted characters and their count.
#[derive(Clone, Debug, Default)]
pub struct Tally {
    pub b: Vec<f64>,
    pub c: Vec<usize>,
}

impl Tally {
    pub fn chars(&self) -> usize {
        self.c.iter().sum()
    }
    pub fn windows(&self) -> usize {
        self.b.len()
    }
    /// `B = Σ b_i / Σ c_i`.
    pub fn bits(&self) -> f64 {
        self.b.iter().sum::<f64>() / self.chars() as f64
    }
    /// `sqrt(n / (n - 1) · Σ (b_i - B c_i)²) / Σ c_i`.
    pub fn se(&self) -> f64 {
        let n = self.windows() as f64;
        let bb = self.bits();
        let ss: f64 = self.b.iter().zip(&self.c).map(|(&b, &c)| (b - bb * c as f64).powi(2)).sum();
        (n / (n - 1.0) * ss).sqrt() / self.chars() as f64
    }
    pub fn extend(&mut self, o: &Tally) {
        self.b.extend_from_slice(&o.b);
        self.c.extend_from_slice(&o.c);
    }
}

/// One script's block scored: the layout's windows and their tally. `bits` is also formed by [`u1::bits_per_char`].
pub struct Scored {
    pub windows: Vec<u1::Window>,
    pub tally: Tally,
    pub bits_per_char: f64,
}

/// The block `b` of the held text under `code`, cut by [`u1::layout`] for `model`'s `w` with `avail` the block's own
/// symbols, each window fed padded with zeros to `w + 1` symbols.
pub fn score_block(model: &mut dyn Predictor, code: Code, held: &str, b: &HeldBlock) -> Scored {
    let block = &held[b.offset..b.offset + b.bytes];
    let w = model.w();
    let stream = code.stream(block);
    let windows = u1::layout(&code.lens(block), w, stream.len());
    let mut tally = Tally::default();
    let mut all = Vec::with_capacity(windows.len());
    let mut feed = vec![0u8; w + 1];
    for win in &windows {
        feed.iter_mut().for_each(|x| *x = 0);
        feed[..win.len].copy_from_slice(&stream[win.start..win.start + win.len]);
        let nats = model.nats(&feed);
        let mut s = 0.0f64;
        for (_, r) in &win.chars {
            for j in r.clone() {
                s += nats[j];
            }
        }
        tally.b.push(s / std::f64::consts::LN_2);
        tally.c.push(win.chars.len());
        all.push(nats);
    }
    let bits_per_char = u1::bits_per_char(&windows, &all);
    Scored { windows, tally, bits_per_char }
}

/// One line: `U1 <code> <arm> s<seed> step <steps> <name>: chars <C> windows <N> bits <B> se <S>`.
pub fn line(code: Code, arm: Arm, seed: u64, steps: usize, name: &str, t: &Tally) -> String {
    format!(
        "U1 {} {} s{seed} step {steps} {name}: chars {} windows {} bits {:.6} se {:.6}",
        code.tag(),
        arm.tag(),
        t.chars(),
        t.windows(),
        t.bits(),
        t.se()
    )
}

/// A held block of `u1_blocks.tsv`: its script, byte offset, bytes and characters.
#[derive(Clone, Debug, PartialEq, Eq)]
pub struct HeldBlock {
    pub script: String,
    pub offset: usize,
    pub bytes: usize,
    pub chars: usize,
}

/// The held blocks of `u1_blocks.tsv` checked against the held text: the seven scripts of [`u1::SCRIPTS`] in order,
/// each block where the one before ends, together the whole text, each of the characters it states.
pub fn held_blocks(tsv: &str, held: &str) -> Result<Vec<HeldBlock>, String> {
    let mut out = Vec::new();
    let mut lines = tsv.lines();
    if lines.next() != Some("file\tscript\toffset\tbytes\tchars\tverses\tlast") {
        return Err("u1_blocks.tsv: not the header of u1::blocks_tsv".into());
    }
    for l in lines {
        let f: Vec<&str> = l.split('\t').collect();
        if f.len() != 7 {
            return Err(format!("u1_blocks.tsv: a row of {} fields", f.len()));
        }
        if f[0] != "held" {
            continue;
        }
        let num = |x: &str| x.parse::<usize>().map_err(|_| format!("u1_blocks.tsv: {x} is not a whole number"));
        out.push(HeldBlock { script: f[1].to_string(), offset: num(f[2])?, bytes: num(f[3])?, chars: num(f[4])? });
    }
    let names: Vec<&str> = out.iter().map(|b| b.script.as_str()).collect();
    let want: Vec<&str> = u1::SCRIPTS.iter().map(|s| s.name).collect();
    if names != want {
        return Err(format!("u1_blocks.tsv: held scripts {names:?}, expected {want:?}"));
    }
    let mut at = 0;
    for b in &out {
        if b.offset != at {
            return Err(format!("{}: block at byte {}, the one before ends at {at}", b.script, b.offset));
        }
        let end = b.offset + b.bytes;
        let text = held.get(b.offset..end).ok_or_else(|| format!("{}: bytes {}..{end} are not characters of the held text", b.script, b.offset))?;
        if text.chars().count() != b.chars {
            return Err(format!("{}: {} characters, the row states {}", b.script, text.chars().count(), b.chars));
        }
        at = end;
    }
    if at != held.len() {
        return Err(format!("the held blocks end at byte {at}, the held text at {}", held.len()));
    }
    Ok(out)
}

/// Reads a file whole and checks its sha256.
pub fn read_checked(path: &Path, sha: &str) -> Result<Vec<u8>, String> {
    let b = std::fs::read(path).map_err(|e| format!("{}: {e}", path.display()))?;
    let got = sha256::hex(&b);
    if got != sha {
        return Err(format!("{}: sha256 {got}, expected {sha}", path.display()));
    }
    Ok(b)
}

/// What the command reads, checked: the training stream's drawer, the held text and its seven blocks.
pub struct Prepared {
    pub drawer: Drawer,
    pub held: String,
    pub blocks: Vec<HeldBlock>,
}

/// The three files checked by their pinned digests ([`u1::TRAIN_SHA256`], [`u1::HELD_SHA256`],
/// [`u1::BLOCKS_SHA256`]), the blocks checked against the held text, and the drawer of the arm's windows on the
/// training text alone.
pub fn prepare(spec: &Spec) -> Result<Prepared, String> {
    let utf = |b: Vec<u8>, p: &Path| String::from_utf8(b).map_err(|e| format!("{}: not UTF-8: {e}", p.display()));
    let train = utf(read_checked(&spec.train, u1::TRAIN_SHA256)?, &spec.train)?;
    let held = utf(read_checked(&spec.held, u1::HELD_SHA256)?, &spec.held)?;
    let tsv = utf(read_checked(&spec.blocks, u1::BLOCKS_SHA256)?, &spec.blocks)?;
    let blocks = held_blocks(&tsv, &held)?;
    let wlen = Net::new(spec.arm, &mut SplitMix64(0)).window_len();
    let drawer = Drawer::new(spec.code, &train, wlen);
    Ok(Prepared { drawer, held, blocks })
}

/// The command: [`prepare`], the training, the weights written, John scored a script at a time and whole.
pub fn command(spec: &Spec, say: &mut dyn FnMut(String)) -> Result<Net, String> {
    let p = prepare(spec)?;
    say(format!("train {}: sha256 {} checked; held {}: sha256 {} checked; blocks {}: sha256 {} checked", spec.train.display(), u1::TRAIN_SHA256, spec.held.display(), u1::HELD_SHA256, spec.blocks.display(), u1::BLOCKS_SHA256));
    let mut net = train_on(spec.arm, spec.seed, spec.steps, &p.drawer, &mut |_| {}, say);
    let Prepared { drawer, held, blocks } = p;
    drop(drawer);
    std::fs::create_dir_all(&spec.out).map_err(|e| format!("{}: {e}", spec.out.display()))?;
    let f = spec.out.join(spec.file_name());
    train::save(&f, net.w.as_slice());
    let wsha = sha256::hex(&std::fs::read(&f).map_err(|e| e.to_string())?);
    say(format!("weights: {}", f.display()));
    say(format!("weights sha256: {wsha}"));
    if spec.john {
        score_john(&mut net, &Label { code: spec.code, arm: spec.arm, seed: spec.seed, steps: spec.steps }, &held, &blocks, None, spec.win.as_deref(), say)?;
    }
    Ok(net)
}

/// What a line names: the code, the arm, the seed and the steps.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct Label {
    pub code: Code,
    pub arm: Arm,
    pub seed: u64,
    pub steps: usize,
}

impl Label {
    /// The file of one script's windows: `<code>_<arm>_s<seed>_<steps>_<script>.txt`.
    pub fn win_name(&self, script: &str) -> String {
        format!("{}_{}_s{}_{}_{}.txt", self.code.tag(), self.arm.tag(), self.seed, self.steps, script)
    }
}

/// Writes one script's windows: a line a window, `start chars bits` (the start in symbols from the block's start,
/// the counted characters, the summed bits in Rust's shortest form that reads back to the same f64).
pub fn write_windows(path: &Path, s: &Scored) -> Result<(), String> {
    let mut t = String::new();
    for (w, (b, c)) in s.windows.iter().zip(s.tally.b.iter().zip(&s.tally.c)) {
        t.push_str(&format!("{} {} {}\n", w.start, c, b));
    }
    std::fs::write(path, t).map_err(|e| format!("{}: {e}", path.display()))
}

/// Reads what [`write_windows`] wrote, as a tally.
pub fn read_windows(path: &Path) -> Result<Tally, String> {
    let t = std::fs::read_to_string(path).map_err(|e| format!("{}: {e}", path.display()))?;
    let mut out = Tally::default();
    for l in t.lines() {
        let f: Vec<&str> = l.split(' ').collect();
        let bad = || format!("{}: a line not of the form start chars bits: {l:?}", path.display());
        if f.len() != 3 {
            return Err(bad());
        }
        out.c.push(f[1].parse().map_err(|_| bad())?);
        out.b.push(f[2].parse().map_err(|_| bad())?);
    }
    Ok(out)
}

/// John scored: each script (or the one named) a line, then the all-script line when every script was scored.
pub fn score_john(
    net: &mut dyn Predictor,
    lab: &Label,
    held: &str,
    blocks: &[HeldBlock],
    only: Option<&str>,
    win: Option<&Path>,
    say: &mut dyn FnMut(String),
) -> Result<(), String> {
    if let Some(n) = only {
        if !blocks.iter().any(|b| b.script == n) {
            return Err(format!("--script {n}: not one of the held blocks"));
        }
    }
    if let Some(d) = win {
        std::fs::create_dir_all(d).map_err(|e| format!("{}: {e}", d.display()))?;
    }
    let t0 = std::time::Instant::now();
    let mut all = Tally::default();
    for b in blocks.iter().filter(|b| only.map_or(true, |n| n == b.script)) {
        let ts = std::time::Instant::now();
        let s = score_block(net, lab.code, held, b);
        say(line(lab.code, lab.arm, lab.seed, lab.steps, &b.script, &s.tally));
        say(format!("  {} scored in {:.1} s (u1::bits_per_char {:.6})", b.script, ts.elapsed().as_secs_f64(), s.bits_per_char));
        if let Some(d) = win {
            write_windows(&d.join(lab.win_name(&b.script)), &s)?;
        }
        all.extend(&s.tally);
    }
    if only.is_none() {
        say(line(lab.code, lab.arm, lab.seed, lab.steps, "all", &all));
        say(format!("scored John in seven scripts in {:.1} s", t0.elapsed().as_secs_f64()));
    }
    Ok(())
}

/// The seven scripts' lines and the all-script line formed again from the windows' files in `dir` ([`write_windows`]).
pub fn join(lab: &Label, dir: &Path, say: &mut dyn FnMut(String)) -> Result<(), String> {
    let mut all = Tally::default();
    for s in &u1::SCRIPTS {
        let t = read_windows(&dir.join(lab.win_name(s.name)))?;
        say(line(lab.code, lab.arm, lab.seed, lab.steps, s.name, &t));
        all.extend(&t);
    }
    say(line(lab.code, lab.arm, lab.seed, lab.steps, "all", &all));
    Ok(())
}

const SCORE_FLAGS: [&str; 9] = ["--code", "--arm", "--seed", "--steps", "--weights", "--held", "--blocks", "--script", "--win"];
const JOIN_FLAGS: [&str; 5] = ["--code", "--arm", "--seed", "--steps", "--win"];

fn label_of(got: &[(&str, &str)]) -> Result<Label, String> {
    let get = |f: &str| got.iter().find(|(g, _)| *g == f).map(|(_, v)| v.to_string());
    let need = |f: &str| get(f).ok_or_else(|| format!("{f} is needed"));
    Ok(Label {
        code: Code::parse(&need("--code")?)?,
        arm: parse_arm(&need("--arm")?)?,
        seed: need("--seed")?.parse().map_err(|_| "--seed: not a whole number".to_string())?,
        steps: parse_steps(Some(need("--steps")?))?,
    })
}

/// `u1run score --code C --arm A --seed S --steps M --weights W --held H --blocks B [--script NAME] [--win DIR]`:
/// John scored on saved weights (`armio::load_net`), the held text and blocks checked by their pinned digests.
pub fn score_command(a: &[String], say: &mut dyn FnMut(String)) -> Result<(), String> {
    let got = pairs(a, &SCORE_FLAGS)?;
    let lab = label_of(&got)?;
    let get = |f: &str| got.iter().find(|(g, _)| *g == f).map(|(_, v)| v.to_string());
    let need = |f: &str| get(f).ok_or_else(|| format!("{f} is needed"));
    let (hp, bp) = (PathBuf::from(need("--held")?), PathBuf::from(need("--blocks")?));
    let utf = |b: Vec<u8>, p: &Path| String::from_utf8(b).map_err(|e| format!("{}: not UTF-8: {e}", p.display()));
    let held = utf(read_checked(&hp, u1::HELD_SHA256)?, &hp)?;
    let tsv = utf(read_checked(&bp, u1::BLOCKS_SHA256)?, &bp)?;
    let blocks = held_blocks(&tsv, &held)?;
    let (mut net, wsha) = crate::armio::load_net(lab.arm, Path::new(&need("--weights")?))?;
    say(format!("weights sha256: {wsha}"));
    let win = get("--win").map(PathBuf::from);
    score_john(&mut net, &lab, &held, &blocks, get("--script").as_deref(), win.as_deref(), say)
}

/// `u1run join --code C --arm A --seed S --steps M --win DIR`: [`join`].
pub fn join_command(a: &[String], say: &mut dyn FnMut(String)) -> Result<(), String> {
    let got = pairs(a, &JOIN_FLAGS)?;
    let lab = label_of(&got)?;
    let dir = got.iter().find(|(g, _)| *g == "--win").map(|(_, v)| PathBuf::from(v)).ok_or("--win is needed")?;
    join(&lab, &dir, say)
}
