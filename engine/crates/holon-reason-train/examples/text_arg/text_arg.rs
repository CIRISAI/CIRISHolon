//! R48, KU: the counted text by its digest, for `examples/kr.rs` and `examples/kq.rs` (included by `#[path]`; the same
//! file is included by `tests/ku.rs`). A directory with no `main.rs` is not an example of its own.
//!
//! - neither `--train` nor `--train-sha256`: TinyStories-valid at its default path, its digest asserted
//!   ([`Text::valid`]), as before;
//! - `--train PATH` alone: that path read as TinyStories-valid, its digest asserted ([`Text::valid`]), as before;
//! - `--train PATH --train-sha256 HEX`: the file read whole and refused when its sha256 is not `HEX` ([`Text::named`]),
//!   before anything is counted;
//! - `--train-sha256` without `--train`: refused.
//!
//! The name returned is `None` for TinyStories-valid (every earlier line prints as it printed) and the file's own name
//! for a named text.

use holon_reason_train::data::Text;
use std::path::Path;

/// The counted text and, for a named one, its file name.
pub fn train_text(path: Option<String>, sha: Option<String>, default: &str) -> Result<(Text, Option<String>), String> {
    match (path, sha) {
        (None, None) => Ok((Text::valid(Path::new(default)), None)),
        (Some(p), None) => Ok((Text::valid(Path::new(&p)), None)),
        (Some(p), Some(h)) => {
            let t = Text::named(Path::new(&p), &h)?;
            let name = Path::new(&p).file_name().map(|s| s.to_string_lossy().into_owned()).unwrap_or(p.clone());
            Ok((t, Some(name)))
        }
        (None, Some(_)) => Err("--train-sha256 HEX names the digest of --train PATH: give both".into()),
    }
}

/// A file name made safe for a per-window file's tag: a trailing ".txt" dropped, then letters, digits and "_" kept and every other character dropped.
pub fn tag_of(name: &str) -> String {
    name.trim_end_matches(".txt").chars().filter(|c| c.is_ascii_alphanumeric() || *c == '_').collect()
}
