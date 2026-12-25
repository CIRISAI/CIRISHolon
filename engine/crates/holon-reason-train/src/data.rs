//! The texts, by digest, and the sealed range.
//!
//! ORIGIN-1 trained on `TinyStories-valid.txt` (19,447,282 bytes, `PREREG_ORIGIN1.md`, "Training") and scored on
//! bytes 80,000,000 to 81,999,999 of `TinyStories-train.txt` (dataset `roneneldan/TinyStories`, revision
//! `f54c09fd…`). Bytes 84,000,000 to 89,999,999 of `TinyStories-train.txt` are sealed (REASON.md part 6.1): every
//! window this crate cuts from a text of [`Source::Train`] is checked against that range by [`Text::window`], and such
//! a text whose own range meets the sealed one is refused at load.
//!
//! Any other training text is named by its digest ([`Text::named`], `f2 train --train PATH --train-sha256 HEX`): read
//! whole, refused when its sha256 differs from the one given, when it is ORIGIN-1's scoring text (its digest
//! [`SCORE_SHA256`]: no arm trains on it), or when it is shorter than the window rule allows ([`MIN_TRAIN_LEN`]). Its
//! source is [`Source::Named`] and its offset 0. The sealed range is a range of `TinyStories-train.txt`, and a named
//! text's bytes do not say where in that file they stand, so no window of a named text is checked against it: what a
//! named text holds is stated by its digest on the run's record.

use crate::sha256;
use std::path::Path;

/// The sealed bytes of `TinyStories-train.txt`, `[start, end)`.
pub const SEALED: (u64, u64) = (84_000_000, 90_000_000);
/// `TinyStories-valid.txt`, ORIGIN-1's training text.
pub const VALID_SHA256: &str = "94e431816c4cce81ff71e4408ff8d3bda9a42e8d2663986697c3954288cb38b4";
pub const VALID_LEN: usize = 19_447_282;
/// Bytes 80,000,000 to 81,999,999 of `TinyStories-train.txt`, ORIGIN-1's scoring text (`ORIGIN1_RESULTS.md`).
pub const SCORE_SHA256: &str = "325732e6a1c58f4ddb8df8ce5e7243a6b49adb2cef6c8b35aa3caee1d10d7144";
pub const SCORE_OFFSET: u64 = 80_000_000;
pub const SCORE_LEN: usize = 2_000_000;
/// The shortest training text: `draw_full` draws a start in `[0, len - 4 * 129)`, so the text holds at least
/// `4 * 129 + 1` bytes.
pub const MIN_TRAIN_LEN: usize = 4 * 129 + 1;

/// Which file a text's bytes are from.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Source {
    Valid,
    Train,
    /// A training text named by its digest.
    Named,
}

/// A run of bytes of one file, from `offset`.
pub struct Text {
    pub bytes: Vec<u8>,
    pub source: Source,
    pub offset: u64,
}

/// Whether bytes `[a, a + n)` of a file meet the sealed range: only `TinyStories-train.txt` has one.
pub fn touches_sealed(source: Source, a: u64, n: u64) -> bool {
    source == Source::Train && a < SEALED.1 && a + n > SEALED.0
}

impl Text {
    /// Read a file whole and check its digest; refused if its range meets the sealed one.
    pub fn load(path: &Path, source: Source, offset: u64, sha: &str) -> Text {
        let bytes = std::fs::read(path).unwrap_or_else(|e| panic!("{}: {e}", path.display()));
        let got = sha256::hex(&bytes);
        assert_eq!(got, sha, "{}: sha256 {got}, expected {sha}", path.display());
        assert!(!touches_sealed(source, offset, bytes.len() as u64), "a text that holds sealed bytes is refused");
        Text { bytes, source, offset }
    }
    /// ORIGIN-1's training text.
    pub fn valid(path: &Path) -> Text {
        let t = Text::load(path, Source::Valid, 0, VALID_SHA256);
        assert_eq!(t.bytes.len(), VALID_LEN);
        t
    }
    /// A training text named by its digest: refused when its sha256 is not `sha`, when it is ORIGIN-1's scoring text,
    /// or when it is shorter than [`MIN_TRAIN_LEN`].
    pub fn named(path: &Path, sha: &str) -> Result<Text, String> {
        let bytes = std::fs::read(path).map_err(|e| format!("{}: {e}", path.display()))?;
        let got = sha256::hex(&bytes);
        if got != sha.to_ascii_lowercase() {
            return Err(format!("{}: sha256 {got}, expected {sha}", path.display()));
        }
        if got == SCORE_SHA256 {
            return Err(format!("{}: ORIGIN-1's scoring text, on which no arm trains", path.display()));
        }
        if bytes.len() < MIN_TRAIN_LEN {
            return Err(format!("{}: {} bytes, the least is {MIN_TRAIN_LEN}", path.display(), bytes.len()));
        }
        Ok(Text { bytes, source: Source::Named, offset: 0 })
    }
    /// ORIGIN-1's scoring text.
    pub fn score(path: &Path) -> Text {
        let t = Text::load(path, Source::Train, SCORE_OFFSET, SCORE_SHA256);
        assert_eq!(t.bytes.len(), SCORE_LEN);
        t
    }
    /// Bytes `[a, a + n)` of this text, asserted clear of the sealed range.
    pub fn window(&self, a: usize, n: usize) -> &[u8] {
        assert!(
            !touches_sealed(self.source, self.offset + a as u64, n as u64),
            "window at byte {} of {:?} touches the sealed range",
            self.offset + a as u64,
            self.source
        );
        &self.bytes[a..a + n]
    }
}
