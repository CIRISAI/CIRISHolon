//! R22, the readers' common part: a text by its digest, saved weights into an arm's net, the three window rules, the
//! manifest every output directory carries, and f32 files.
//!
//! - **A text** is read whole and its sha256 checked against the one given; a text whose digest differs is refused.
//!   ORIGIN-1's scoring text (its digest, [`crate::data::SCORE_SHA256`]) is read as bytes 80,000,000 on of
//!   `TinyStories-train.txt`, so every window cut from it is checked against the sealed range; any other text is read
//!   as a file of its own from byte 0 (`Source::Valid`, which has no sealed range).
//! - **Weights** are an HRT1 file ([`crate::train::load`]). A net is built with [`Net::new`] from any stream, its
//!   tensors overwritten one by one, then [`Net::sync`]. A file whose count of tensors or whose lengths differ from
//!   the arm's is refused, with the arm and both lists of lengths; so is a file named `arm_<tag>.…` for another tag.
//! - **A window** is 129 bytes: 128 the net reads and the byte after the last. The rules:
//!   `score400` ORIGIN-1's 400 scoring starts ([`crate::train::score_starts`]);
//!   `stride:START:STRIDE:COUNT` window `j` at `START + STRIDE * j`;
//!   `train:SEED:FIRST:COUNT` the windows the training stream `(SEED, "windows")` draws through
//!   [`crate::train::draw_full`], indices `FIRST .. FIRST + COUNT` (a training run draws 16 a step, in order).

use crate::beat::{Arm, Net};
use crate::data::{Source, Text, SCORE_OFFSET, SCORE_SHA256};
use crate::rng::{stream_seed, SplitMix64};
use crate::sha256;
use crate::train::{self, T};
use std::io::Write;
use std::path::Path;

/// A window's bytes: the 128 the net reads and the byte after.
pub const W: usize = T + 1;

/// Reads a text and checks its digest; refused when the digest differs.
pub fn read_text(path: &Path, sha: &str) -> Result<Text, String> {
    let bytes = std::fs::read(path).map_err(|e| format!("{}: {e}", path.display()))?;
    let got = sha256::hex(&bytes);
    if got != sha.to_ascii_lowercase() {
        return Err(format!("{}: sha256 {got}, given {sha}: refused", path.display()));
    }
    let (source, offset) = source_of(&got);
    if crate::data::touches_sealed(source, offset, bytes.len() as u64) {
        return Err("a text that holds sealed bytes is refused".into());
    }
    Ok(Text { bytes, source, offset })
}

/// Where a text of digest `sha` sits: ORIGIN-1's scoring text at byte 80,000,000 of `TinyStories-train.txt`, so its
/// windows are checked against the sealed range; any other text a file of its own from byte 0.
pub fn source_of(sha: &str) -> (Source, u64) {
    if sha == SCORE_SHA256 {
        (Source::Train, SCORE_OFFSET)
    } else {
        (Source::Valid, 0)
    }
}

/// The lengths of a net's tensors.
pub fn lengths(net: &Net) -> Vec<usize> {
    net.w.iter().map(|w| w.len()).collect()
}

/// Writes `ws` into `net`, tensor by tensor; refused when the count or a length differs.
pub fn fit_weights(net: &mut Net, ws: &[Vec<f32>]) -> Result<(), String> {
    let want = lengths(net);
    let got: Vec<usize> = ws.iter().map(|w| w.len()).collect();
    if want != got {
        return Err(format!(
            "weights of {} tensors, lengths {:?}, do not fit arm {}: {} tensors, lengths {:?}",
            got.len(),
            got,
            net.arm.tag(),
            want.len(),
            want
        ));
    }
    for (d, s) in net.w.iter_mut().zip(ws) {
        for (x, y) in d.iter_mut().zip(s) {
            *x = *y;
        }
    }
    net.sync();
    Ok(())
}

/// The tag in a file name `arm_<tag>.…`, if the name has that form.
pub fn name_tag(path: &Path) -> Option<String> {
    let name = path.file_name()?.to_str()?;
    let rest = name.strip_prefix("arm_")?;
    Some(rest.split('.').next()?.to_string())
}

/// An arm's net from an HRT1 file, and the file's sha256.
pub fn load_net(arm: Arm, path: &Path) -> Result<(Net, String), String> {
    if let Some(tag) = name_tag(path) {
        if tag != arm.tag() {
            return Err(format!("{} names arm {tag}, given arm {}: refused", path.display(), arm.tag()));
        }
    }
    let bytes = std::fs::read(path).map_err(|e| format!("{}: {e}", path.display()))?;
    if bytes.len() < 8 || &bytes[..4] != b"HRT1" {
        return Err(format!("{}: not an HRT1 file", path.display()));
    }
    let sha = sha256::hex(&bytes);
    let ws = train::load(path);
    let mut net = Net::new(arm, &mut SplitMix64(0));
    fit_weights(&mut net, &ws)?;
    Ok((net, sha))
}

/// A window rule.
#[derive(Clone, Debug, PartialEq, Eq)]
pub enum Rule {
    Score400,
    Stride { start: usize, stride: usize, count: usize },
    Train { seed: u64, first: usize, count: usize },
}

impl Rule {
    pub fn parse(s: &str) -> Result<Rule, String> {
        let p: Vec<&str> = s.split(':').collect();
        let num = |x: &str| x.parse::<u64>().map_err(|_| format!("window rule {s}: {x} is not a whole number"));
        match p.as_slice() {
            ["score400"] => Ok(Rule::Score400),
            ["stride", a, b, c] => {
                Ok(Rule::Stride { start: num(a)? as usize, stride: num(b)? as usize, count: num(c)? as usize })
            }
            ["train", a, b, c] => Ok(Rule::Train { seed: num(a)?, first: num(b)? as usize, count: num(c)? as usize }),
            _ => Err(format!("window rule {s}: score400, stride:START:STRIDE:COUNT or train:SEED:FIRST:COUNT")),
        }
    }

    /// The starts of the rule's windows on a text of `len` bytes; refused when a window would leave the text.
    pub fn starts(&self, len: usize) -> Result<Vec<usize>, String> {
        let v: Vec<usize> = match *self {
            Rule::Score400 => {
                if len < 20_130 {
                    return Err(format!("score400 needs a text of at least 20,130 bytes, given {len}"));
                }
                train::score_starts(len, 400).into_iter().map(|x| x as usize).collect()
            }
            Rule::Stride { start, stride, count } => {
                // the first window that leaves the text, found in 128 bits before anything is allocated
                if count > 0 {
                    let (a, b, n, l, w) = (start as u128, stride as u128, count as u128, len as u128, W as u128);
                    let first_out = if a + w > l { Some(0) } else if b == 0 { None } else { Some((l - w - a) / b + 1) };
                    if let Some(j) = first_out.filter(|&j| j < n) {
                        return Err(format!("a window at byte {} leaves the text of {len} bytes", a + b * j));
                    }
                }
                let mut v = room(count)?;
                v.extend((0..count).map(|j| start + stride * j));
                v
            }
            Rule::Train { seed, first, count } => {
                if len <= 4 * W {
                    return Err(format!("a training text of {len} bytes is too short for the window rule"));
                }
                let mut rng = SplitMix64(stream_seed(seed, "windows"));
                let mut v = room(count)?;
                let end = first.checked_add(count).ok_or_else(|| format!("train: draws {first} and {count} after it pass 2^64: refused"))?;
                for i in 0..end {
                    let a = rng.below((len - 4 * W) as u64) as usize;
                    if i >= first {
                        v.push(a);
                    }
                }
                v
            }
        };
        if let Some(&bad) = v.iter().find(|&&a| a + W > len) {
            return Err(format!("a window at byte {bad} leaves the text of {len} bytes"));
        }
        Ok(v)
    }
}

/// An empty list with room for `count` starts, or a refusal when that room cannot be had (no abort in the allocator).
fn room(count: usize) -> Result<Vec<usize>, String> {
    let mut v = Vec::new();
    v.try_reserve_exact(count).map_err(|_| format!("{count} windows: their starts ({count} x 8 bytes) cannot be held in memory: refused"))?;
    Ok(v)
}

/// A string as JSON.
pub fn jstr(s: &str) -> String {
    let mut o = String::from("\"");
    for c in s.chars() {
        match c {
            '"' => o.push_str("\\\""),
            '\\' => o.push_str("\\\\"),
            '\n' => o.push_str("\\n"),
            c if (c as u32) < 0x20 => o.push_str(&format!("\\u{:04x}", c as u32)),
            c => o.push(c),
        }
    }
    o.push('"');
    o
}

/// What every output directory's `manifest.json` names.
pub struct Manifest {
    pub command: Vec<String>,
    pub arm: Option<String>,
    pub weights: Option<(String, String)>,
    pub texts: Vec<(String, String, String)>,
    pub windows: String,
    pub n: usize,
    /// further members, each `"name": value` with the value already JSON
    pub extra: Vec<(String, String)>,
}

impl Manifest {
    pub fn json(&self) -> String {
        let mut m: Vec<String> = Vec::new();
        m.push(format!("\"tool\": \"f2r\""));
        m.push(format!("\"command\": [{}]", self.command.iter().map(|s| jstr(s)).collect::<Vec<_>>().join(", ")));
        if let Some(a) = &self.arm {
            m.push(format!("\"arm\": {}", jstr(a)));
        }
        if let Some((p, s)) = &self.weights {
            m.push(format!("\"weights\": {}", jstr(p)));
            m.push(format!("\"weights_sha256\": {}", jstr(s)));
        }
        for (role, p, s) in &self.texts {
            m.push(format!("\"{role}\": {}", jstr(p)));
            m.push(format!("\"{role}_sha256\": {}", jstr(s)));
        }
        m.push(format!("\"windows\": {}", jstr(&self.windows)));
        m.push(format!("\"n\": {}", self.n));
        for (k, v) in &self.extra {
            m.push(format!("{}: {v}", jstr(k)));
        }
        format!("{{\n  {}\n}}\n", m.join(",\n  "))
    }
    pub fn write(&self, dir: &Path) -> std::io::Result<()> {
        std::fs::write(dir.join("manifest.json"), self.json())
    }
}

/// Appends `xs` as f32 little-endian.
pub fn put_f32(w: &mut impl Write, xs: &[f32]) -> std::io::Result<()> {
    let mut b = Vec::with_capacity(4 * xs.len());
    for x in xs {
        b.extend_from_slice(&x.to_le_bytes());
    }
    w.write_all(&b)
}

/// Reads a file of f32 little-endian.
pub fn read_f32(path: &Path) -> Result<Vec<f32>, String> {
    let b = std::fs::read(path).map_err(|e| format!("{}: {e}", path.display()))?;
    if b.len() % 4 != 0 {
        return Err(format!("{}: {} bytes is not a whole count of f32", path.display(), b.len()));
    }
    Ok(b.chunks_exact(4).map(|c| f32::from_le_bytes([c[0], c[1], c[2], c[3]])).collect())
}

/// A file's sha256.
pub fn file_sha(path: &Path) -> Result<String, String> {
    Ok(sha256::hex(&std::fs::read(path).map_err(|e| format!("{}: {e}", path.display()))?))
}
