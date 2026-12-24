//! D1's text: one walk of Webster's Unabridged Dictionary, every headword with its definitions once, one entry a line.
//!
//! **The source.** Project Gutenberg EBook 29765, "Webster's Unabridged Dictionary", is the file `dictionary.txt` of
//! github.com/adambom/dictionary at commit [`SOURCE_COMMIT`]: [`SOURCE_LEN`] bytes, sha256 [`SOURCE_SHA256`]. It is
//! UTF-8 with a byte-order mark and CR LF line ends; it has no Project Gutenberg trailer and ends inside the entry
//! ZYTHUM, with no final line feed. [`walk_source`] refuses any other bytes: a digest given that is not
//! [`SOURCE_SHA256`] (in lower-case hexadecimal), a length that is not [`SOURCE_LEN`], or bytes whose sha256 is not
//! the digest given. [`walk_checked`] checks the digest alone, for a text other than D1's source.
//!
//! **The rule**, applied in this order, each step to every line or entry alike:
//!
//! 1. *Byte-order mark.* The three bytes EF BB BF at the start of the file are removed. The rest must be UTF-8.
//! 2. *Lines.* The text is cut at every line feed; the last line is the one after the last line feed, so the file's
//!    missing final line feed loses nothing. A carriage return directly before a line feed belongs to that line end
//!    and is removed. Any other carriage return, and any control character other than the tab, is refused.
//! 3. *Blank line.* A line that is empty or holds only spaces and tabs.
//! 4. *Headword line.* A line that holds at least one upper-case letter and no lower-case letter (by Unicode's
//!    properties), holds no two spaces in a row, is followed by a line that is not blank, and either is the first
//!    line, or follows a blank line, or is followed by a line that begins with the headword line's first form. The
//!    first form is the text before the line's first `;`, without its outer spaces and tabs; the following line is
//!    compared after deleting every `"`, `*` and `` ` `` from it and putting it in upper case. Lines are tested from
//!    the top, and the line after a headword line is never itself a headword line.
//! 5. *Continued headword.* When the line after a headword line also holds an upper-case letter and no lower-case
//!    letter, and the line after it is not blank, it continues the headword: the two are joined with one space.
//! 6. *Header.* Every line before the first headword line is the Project Gutenberg header and is left out.
//! 7. *Entry.* An entry is its headword line (and its continuation), then every line up to the next headword line or
//!    the end of the file. The last entry runs to the end of the file and is walked like any other: the file stops
//!    after its definition, and nothing of it is missing from the text as it stands.
//! 8. *Blocks.* The lines of an entry after its headword are cut into blocks. A block begins at the first line after
//!    the headword, at every line that is not blank and follows a blank line, at every line that begins with
//!    `Defn:`, and at every line that begins with a sense mark or a run-on mark unless the block it would cut is a
//!    note or a synonym block. A sense mark is, after any spaces, one or two digits, an optional space and a full
//!    stop, or a lower-case letter in round brackets, followed by a space, a tab or the line's end. A run-on mark is,
//!    after any spaces, `--` and a space. Blank lines belong to no block.
//! 9. *Kinds.* The first block of an entry is its form block (the forms, the pronunciation, the part of speech and
//!    the etymology). Every later block is named by its first line: `Defn:` a definition; a sense mark a sense; a
//!    run-on mark a run-on (a derived word or phrase with its own gloss); `Note:` a note; `Syn.`, `Syn:` or `Syn,` a
//!    synonym block; anything else other (citations and tables standing in their own paragraph).
//! 10. *Definitions.* An entry's definitions are its definition blocks with the leading `Defn:` removed and its sense
//!     blocks whole, mark included, in the file's order. Form, run-on, note, synonym and other blocks are left out.
//!     What stands inside a kept block stays with it: a citation, an etymology or a `(#)` written on its lines.
//! 11. *Line of the walk.* The headword in lower case (Unicode's mapping), `: `, the definitions joined with one
//!     space, every run of spaces, tabs and line ends then made one space and the ends trimmed (in the headword too),
//!     and a line feed.
//! 12. *Webster's marks.* In that line, every run of `"`, `*` and `` ` `` that has a letter directly before it and a
//!     letter directly after it is deleted (the accent and syllable marks of a word such as `Ab"a*cus`).
//! 13. *No definition.* An entry whose definitions are empty after step 11 is left out of the walk and counted.
//!
//! The walk's order is the file's order. Homographs are separate entries and each is walked once, on its own line.
//! [`Counts`] holds what each rule removed or left out; `examples/d1walk.rs` prints it.
//!
//! **On the source** (2026-12-24): 973,898 lines, 973,897 carriage returns and the byte-order mark removed; 27
//! header lines (537 bytes) left out; 113,505 headword lines (2 with no blank line before: CANARY BIRD and
//! HINDOOISM; HINDUISM), 3 continued (BRAHMANIC, CONSOLATION GAME, VERY'S NIGHT SIGNALS); 102,760 definition and
//! 69,864 sense blocks kept; left out 113,505 form blocks (5,438,403 bytes), 16,230 run-on (1,574,639), 3,557 note
//! (1,353,499), 3,261 synonym (600,320), 526 other (65,726); 1,603 runs of Webster's marks (1,607 characters)
//! deleted; 4 entries with no definition left out (CYCLOSTOMATA and GROUNDSILL, whose `Defn:` is empty; PRESS WORK,
//! whose sense stands on its form line; -'S, whose gloss stands in an unmarked paragraph). The walk: 113,501
//! entries, [`WALK_LEN`] bytes, [`WALK_CHARS`] characters, sha256 [`WALK_SHA256`].

use crate::sha256;

/// The source, by digest.
pub const SOURCE_SHA256: &str = "bc9275cdebef71c5c26bbc65201ae93e005276a9b86ab1770c25e8200df390dd";
pub const SOURCE_LEN: usize = 28_937_177;
pub const SOURCE_COMMIT: &str = "0ae109fdbebaf550d406672913b4350ba97bfe15";
pub const SOURCE_URL: &str =
    "https://raw.githubusercontent.com/adambom/dictionary/0ae109fdbebaf550d406672913b4350ba97bfe15/dictionary.txt";

/// The walk of the source under the rule above, as `examples/d1walk.rs` wrote it on 2026-12-24.
pub const WALK_SHA256: &str = "5fbb5617ccebe7e2227649abbbacef6246cb8db124d2cfe3e383921d2431cb34";
pub const WALK_LEN: usize = 17_920_326;
pub const WALK_CHARS: usize = 17_914_368;
pub const WALK_ENTRIES: usize = 113_501;

/// ORIGIN-1's recipe: 1,500 steps of 16 windows of 128 predictions; a window reads 129 bytes.
pub const STEP_BYTES: usize = 16 * 128;
pub const BUDGET_BYTES: usize = 1_500 * STEP_BYTES;
pub const BUDGET_WINDOWS: u64 = 1_500 * 16;
pub const WINDOW: usize = 129;

/// What each rule removed or left out, and what was kept.
#[derive(Clone, Debug, Default, PartialEq, Eq)]
pub struct Counts {
    pub bom_removed: usize,
    pub crs_removed: usize,
    pub lines: usize,
    pub header_lines: usize,
    pub header_bytes: usize,
    pub headword_lines: usize,
    pub headwords_without_blank_before: usize,
    pub headword_continuations: usize,
    pub entries_no_definition: usize,
    pub entries_kept: usize,
    pub definition_blocks: usize,
    pub sense_blocks: usize,
    pub form_blocks: usize,
    pub runon_blocks: usize,
    pub note_blocks: usize,
    pub synonym_blocks: usize,
    pub other_blocks: usize,
    /// Bytes (UTF-8, after step 2) of the lines of each left-out kind, line ends not counted.
    pub form_bytes: usize,
    pub runon_bytes: usize,
    pub note_bytes: usize,
    pub synonym_bytes: usize,
    pub other_bytes: usize,
    pub marks_runs_deleted: usize,
    pub marks_chars_deleted: usize,
    pub out_bytes: usize,
    pub out_chars: usize,
}

#[derive(Clone, Copy, PartialEq, Eq, Debug)]
enum Kind {
    Form,
    Defn,
    Sense,
    RunOn,
    Note,
    Syn,
    Other,
}

fn is_blank(l: &str) -> bool {
    l.chars().all(|c| c == ' ' || c == '\t')
}

fn is_caps(l: &str) -> bool {
    l.chars().any(char::is_uppercase) && !l.chars().any(char::is_lowercase)
}

/// Step 8's sense mark.
fn is_sense(l: &str) -> bool {
    let s = l.trim_start_matches(' ');
    let b = s.as_bytes();
    let end_ok = |i: usize| i >= b.len() || b[i] == b' ' || b[i] == b'\t';
    if b.len() >= 3 && b[0] == b'(' && b[1].is_ascii_lowercase() && b[2] == b')' {
        return end_ok(3);
    }
    let mut i = 0;
    while i < b.len() && i < 3 && b[i].is_ascii_digit() {
        i += 1;
    }
    if i == 0 || i > 2 {
        return false;
    }
    if i < b.len() && b[i] == b' ' {
        i += 1;
    }
    i < b.len() && b[i] == b'.' && end_ok(i + 1)
}

fn is_runon(l: &str) -> bool {
    l.trim_start_matches(' ').starts_with("-- ")
}

fn kind_of(first: &str) -> Kind {
    if first.starts_with("Defn:") {
        Kind::Defn
    } else if is_sense(first) {
        Kind::Sense
    } else if is_runon(first) {
        Kind::RunOn
    } else if first.starts_with("Note:") {
        Kind::Note
    } else if first.starts_with("Syn.") || first.starts_with("Syn:") || first.starts_with("Syn,") {
        Kind::Syn
    } else {
        Kind::Other
    }
}

fn upper_unmarked(l: &str) -> String {
    l.chars().filter(|c| !matches!(c, '"' | '*' | '`')).collect::<String>().to_uppercase()
}

/// Step 4: whether line `i` is a headword line.
fn is_headword(lines: &[&str], i: usize) -> bool {
    let l = lines[i];
    if !is_caps(l) || l.contains("  ") || i + 1 >= lines.len() || is_blank(lines[i + 1]) {
        return false;
    }
    let first = l.split(';').next().unwrap().trim_matches(|c| c == ' ' || c == '\t');
    i == 0 || is_blank(lines[i - 1]) || upper_unmarked(lines[i + 1]).starts_with(first)
}

/// Step 11's white space: runs of spaces, tabs and line feeds made one space, ends trimmed.
fn squeeze(s: &str) -> String {
    let mut out = String::with_capacity(s.len());
    for w in s.split(|c| c == ' ' || c == '\t' || c == '\n').filter(|w| !w.is_empty()) {
        if !out.is_empty() {
            out.push(' ');
        }
        out.push_str(w);
    }
    out
}

/// Step 12: delete every run of `"`, `*`, `` ` `` between two letters.
fn unmark(s: &str, c: &mut Counts) -> String {
    let ch: Vec<char> = s.chars().collect();
    let mut out = String::with_capacity(s.len());
    let mut i = 0;
    while i < ch.len() {
        if matches!(ch[i], '"' | '*' | '`') {
            let mut j = i;
            while j < ch.len() && matches!(ch[j], '"' | '*' | '`') {
                j += 1;
            }
            if i > 0 && ch[i - 1].is_alphabetic() && j < ch.len() && ch[j].is_alphabetic() {
                c.marks_runs_deleted += 1;
                c.marks_chars_deleted += j - i;
            } else {
                out.extend(&ch[i..j]);
            }
            i = j;
        } else {
            out.push(ch[i]);
            i += 1;
        }
    }
    out
}

/// The walk of `src` under the module's rule, with its counts. Refused: bytes that are not UTF-8, a carriage return
/// not before a line feed, a control character other than the tab.
pub fn walk(src: &[u8]) -> Result<(Vec<u8>, Counts), String> {
    let mut c = Counts::default();
    let body = if src.starts_with(&[0xEF, 0xBB, 0xBF]) {
        c.bom_removed = 1;
        &src[3..]
    } else {
        src
    };
    let text = std::str::from_utf8(body).map_err(|e| format!("not UTF-8: {e}"))?;
    let mut lines: Vec<&str> = Vec::new();
    for (n, raw) in text.split('\n').enumerate() {
        let l = match raw.strip_suffix('\r') {
            Some(l) => {
                c.crs_removed += 1;
                l
            }
            None => raw,
        };
        if let Some(bad) = l.chars().find(|&ch| ch.is_control() && ch != '\t') {
            return Err(format!("line {}: control character U+{:04X} refused", n + 1, bad as u32));
        }
        lines.push(l);
    }
    c.lines = lines.len();

    // Steps 4 and 5: the headword lines, from the top.
    let mut heads: Vec<(usize, bool)> = Vec::new();
    let mut i = 0;
    while i < lines.len() {
        if is_headword(&lines, i) {
            let cont = i + 2 < lines.len() && is_caps(lines[i + 1]) && !is_blank(lines[i + 2]);
            if i > 0 && !is_blank(lines[i - 1]) {
                c.headwords_without_blank_before += 1;
            }
            heads.push((i, cont));
            i += if cont { 2 } else { 1 };
        } else {
            i += 1;
        }
    }
    c.headword_lines = heads.len();
    c.headword_continuations = heads.iter().filter(|h| h.1).count();
    let first = heads.first().map_or(lines.len(), |h| h.0);
    c.header_lines = first;
    c.header_bytes = lines[..first].iter().map(|l| l.len()).sum();

    let mut out: Vec<u8> = Vec::new();
    for k in 0..heads.len() {
        let (h, cont) = heads[k];
        let end = if k + 1 < heads.len() { heads[k + 1].0 } else { lines.len() };
        let start = h + 1 + cont as usize;
        let headword = if cont { format!("{} {}", lines[h], lines[h + 1]) } else { lines[h].to_string() };

        // Steps 8 and 9: the blocks.
        let mut blocks: Vec<(Kind, Vec<&str>)> = Vec::new();
        let mut open = false;
        for &l in &lines[start..end] {
            if is_blank(l) {
                open = false;
                continue;
            }
            let cur = blocks.last().map(|b| b.0);
            let shielded = matches!(cur, Some(Kind::Note) | Some(Kind::Syn));
            let cut = !open || l.starts_with("Defn:") || (!shielded && (is_sense(l) || is_runon(l)));
            if cut {
                let kind = if blocks.is_empty() { Kind::Form } else { kind_of(l) };
                blocks.push((kind, vec![l]));
                open = true;
            } else {
                blocks.last_mut().unwrap().1.push(l);
            }
        }

        // Step 10: the definitions.
        let mut defs = String::new();
        for (kind, ls) in &blocks {
            let bytes: usize = ls.iter().map(|l| l.len()).sum();
            match kind {
                Kind::Defn | Kind::Sense => {
                    if *kind == Kind::Defn {
                        c.definition_blocks += 1;
                    } else {
                        c.sense_blocks += 1;
                    }
                    for (j, l) in ls.iter().enumerate() {
                        let l = if j == 0 && *kind == Kind::Defn { &l["Defn:".len()..] } else { l };
                        defs.push(' ');
                        defs.push_str(l);
                    }
                }
                Kind::Form => {
                    c.form_blocks += 1;
                    c.form_bytes += bytes;
                }
                Kind::RunOn => {
                    c.runon_blocks += 1;
                    c.runon_bytes += bytes;
                }
                Kind::Note => {
                    c.note_blocks += 1;
                    c.note_bytes += bytes;
                }
                Kind::Syn => {
                    c.synonym_blocks += 1;
                    c.synonym_bytes += bytes;
                }
                Kind::Other => {
                    c.other_blocks += 1;
                    c.other_bytes += bytes;
                }
            }
        }

        // Steps 11 to 13: the line.
        let defs = squeeze(&defs);
        if defs.is_empty() {
            c.entries_no_definition += 1;
            continue;
        }
        let line = unmark(&format!("{}: {}", squeeze(&headword.to_lowercase()), defs), &mut c);
        out.extend_from_slice(line.as_bytes());
        out.push(b'\n');
        c.entries_kept += 1;
    }
    c.out_bytes = out.len();
    c.out_chars = std::str::from_utf8(&out).expect("the walk is UTF-8").chars().count();
    Ok((out, c))
}

/// [`walk`] after checking the source's sha256 against `sha_hex`; a source with any other digest is refused.
pub fn walk_checked(src: &[u8], sha_hex: &str) -> Result<(Vec<u8>, Counts), String> {
    let got = sha256::hex(src);
    if got != sha_hex {
        return Err(format!("source sha256 {got}, expected {sha_hex}"));
    }
    walk(src)
}

/// [`walk`] of D1's source alone: refused unless `sha_hex` is [`SOURCE_SHA256`], `src` is [`SOURCE_LEN`] bytes long
/// and the sha256 of `src` is `sha_hex`. `examples/d1walk.rs` walks through this.
pub fn walk_source(src: &[u8], sha_hex: &str) -> Result<(Vec<u8>, Counts), String> {
    if sha_hex != SOURCE_SHA256 {
        return Err(format!("sha256 {sha_hex} given is not D1's source, {SOURCE_SHA256}"));
    }
    if src.len() != SOURCE_LEN {
        return Err(format!("source {} bytes, D1's source is {SOURCE_LEN} bytes", src.len()));
    }
    walk_checked(src, sha_hex)
}

/// Under ORIGIN-1's sampler on a text of `len` bytes (each window `n` bytes from a start drawn evenly from
/// `[0, len - 4n)`, with replacement), the expected number of bytes that `windows` windows read at least once:
/// the sum over bytes `p` of `1 - (1 - c_p / M)^windows`, `M = len - 4n`, `c_p` the number of starts whose window
/// holds `p`. Computed term by term, not sampled.
pub fn expected_cover(len: usize, n: usize, windows: u64) -> f64 {
    assert!(len > 4 * n);
    let m = (len - 4 * n) as f64;
    let mut sum = 0.0f64;
    for p in 0..len {
        let lo = p.saturating_sub(n - 1);
        let hi = p.min(len - 4 * n - 1);
        if hi < lo {
            continue;
        }
        let cp = (hi - lo + 1) as f64;
        sum += -f64::exp_m1(windows as f64 * f64::ln_1p(-cp / m));
    }
    sum
}
