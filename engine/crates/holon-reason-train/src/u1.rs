//! U1's text (`engine/kernel/briefs/REASON.md` part 6.2, line U1; plan row R25): one text in seven scripts, the
//! balanced training text and the held-out John, and the two pure functions its arms are read through: the sampler
//! that starts every window of the three-unit code on a character, and the layout that counts every character of a
//! held-out block once.
//!
//! **The source**, by digest (the record `reason.tier.basis.u1_source`): the Bible corpus,
//! github.com/christos-c/bible-corpus at commit 44e5fca1bfb369a5da2ee23ebc6f421c88489c5c (CC0 1.0 for the
//! compilation), the files `bibles/<Script>.xml` of [`SCRIPTS`]. No file names its translation: each header holds a title
//! of the form `Bible(ENG)`, the compiler's name, word and byte counts, a distributor (`Bible Database`, with its web
//! address) and `<availability>free</availability>`, and no translation. Hindi's translation is not established by
//! its file.
//!
//! **The rule** ([`build`]), the scout's recipe with no Unicode normalisation (std has none; the text is taken as the
//! files give it):
//! 1. a verse is the text of each `<seg id="b.BOOK.chapter.verse" ...>` element, entity references resolved
//!    ([`read_segs`]: a file with a markup declaration, a tag inside a seg, an unknown entity or an id of another
//!    form is refused; a self-closing seg is an empty verse);
//! 2. Chinese only: each `〔` is deleted up to the next `〕` or the end of the verse, then every U+0020 and U+3000;
//! 3. all: U+200E and U+200F deleted, every run of white space (`char::is_whitespace`) one space, both ends stripped;
//!    a verse empty after this is missing ([`clean`]);
//! 4. an id is kept when all seven have it and none of the seven holds U+FFFD;
//! 5. John (book `JOH`) is held out in all seven; the other kept ids, in English.xml's order, are the training list;
//! 6. the balance: [`BUDGET`] characters a script, a verse counted with its line feed, each script taking whole
//!    verses from the start of the training list while its total stays at or under the budget;
//! 7. each verse and a line feed, the scripts' blocks in the order of [`SCRIPTS`]; the held-out text the same way
//!    with John whole.
//!
//! **The files it writes** on the real source (`examples/u1text.rs`), pinned below: [`TRAIN_SHA256`],
//! [`HELD_SHA256`], [`BLOCKS_SHA256`]. 31,025 ids are kept, 877 of them John's, 30,148 in the training list. The
//! two texts are byte for byte the scout's prototype's, which took NFC: no kept verse changes under it. The highest
//! code point is U+FF0E.
//!
//! **What the files hold that the rule meets**, taken as the rule gives it: Hindi has 24 self-closing segs (missing
//! verses); Chinese has 11 verses that are a note alone (empty, so missing), one verse with U+FFFD (b.ISA.1.23,
//! dropped), and 340 verses whose `〔` is not closed in the verse (deleted to the verse's end). Two Chinese verses
//! of the training text keep a `〕`: b.PSA.120.1 holds a note inside a note (`〔上行〔或作登階下同〕之詩。〕`), so
//! `之詩。〕` stays; b.MAR.12.10 opens a quotation with `〔` that b.MAR.12.11 closes, so the quotation is deleted
//! from 12.10 and 12.11 keeps its `〕`. The held-out John holds no `〔` and no `〕`.

use crate::rng::SplitMix64;
use crate::sha256;
use std::collections::{HashMap, HashSet};
use std::ops::Range;
use std::path::Path;

/// One script of U1: its name, its file in the corpus and that file's sha256.
pub struct Script {
    pub name: &'static str,
    pub file: &'static str,
    pub sha256: &'static str,
}

/// The seven scripts, in the order of the blocks. English is first: its order is the training list's.
pub const SCRIPTS: [Script; 7] = [
    Script { name: "English", file: "English.xml", sha256: "1cb70f2b76a003796cc60bbfea31e7adde5970e6f56e0e624bfb667ba95d663b" },
    Script { name: "Greek", file: "Greek.xml", sha256: "facf2700ec785ead9f5f4aea9792da0f3b3b9c46e3cba36bdcf9e76813845dd3" },
    Script { name: "Russian", file: "Russian.xml", sha256: "233a57d22a32a344a6a61d0364d9b6621156ef9f42520aebc5325eb66bd5005f" },
    Script { name: "Hebrew", file: "Hebrew.xml", sha256: "5e05bbf316cf90feed81120afebbe526643bf795156f8bcb961463bc185757a5" },
    Script { name: "Arabic", file: "Arabic.xml", sha256: "18a8678bfc9a82b7c50ddd56562bcc0eb5cf7414d9a6e31daf3dbc6bb3810435" },
    Script { name: "Hindi", file: "Hindi.xml", sha256: "8a38980a1f5a638e4530c15284ef16e8baebd314ac49fb3d714dcd02570580e1" },
    Script { name: "Chinese", file: "Chinese.xml", sha256: "e6db6414d58c6a976f413f030c0a138c465a06d6dfded2901a64f15b3bda8ae1" },
];

/// Characters a script in the training text, a verse counted with its line feed.
pub const BUDGET: usize = 1_010_000;
/// The held-out book.
pub const JOHN: &str = "JOH";

/// `u1_train.txt` on the real source.
pub const TRAIN_SHA256: &str = "016f9d3901cad13bccfecf9efa057d7eae639e99bb4119f215405b222151f425";
pub const TRAIN_LEN: usize = 13_809_438;
/// `u1_held.txt` on the real source.
pub const HELD_SHA256: &str = "d567aad47f87f9aaa0dda8d7e71d86d4dc4cbe0daf194a42d8b9e8e4e19a7143";
pub const HELD_LEN: usize = 945_433;
/// `u1_blocks.tsv` on the real source.
pub const BLOCKS_SHA256: &str = "fac8dc8bc674639dcbc921b559a004824248904735111fa47f71bf7ac2ef1636";
pub const BLOCKS_LEN: usize = 743;
/// Ids kept in all seven, and of them John's.
pub const KEPT_IDS: usize = 31_025;
pub const HELD_IDS: usize = 877;

// ---------------------------------------------------------------- the files

/// The seven files of `dir`, each checked against its digest, in the order of [`SCRIPTS`].
pub fn read_sources(dir: &Path) -> Result<Vec<Vec<u8>>, String> {
    let mut out = Vec::new();
    for s in &SCRIPTS {
        let p = dir.join(s.file);
        let bytes = std::fs::read(&p).map_err(|e| format!("{}: {e}", p.display()))?;
        let got = sha256::hex(&bytes);
        let want = s.sha256;
        if got != want {
            return Err(format!("{}: sha256 {got}, expected {want}", p.display()));
        }
        out.push(bytes);
    }
    Ok(out)
}

/// One `<seg>` element: its id and its text with entities resolved, `None` for a self-closing seg.
#[derive(Clone, Debug, PartialEq, Eq)]
pub struct Seg {
    pub id: String,
    pub text: Option<String>,
}

/// Whether `id` has the form `b.BOOK.chapter.verse`, BOOK of letters and digits, chapter and verse of digits.
pub fn id_form(id: &str) -> bool {
    let p: Vec<&str> = id.split('.').collect();
    p.len() == 4
        && p[0] == "b"
        && !p[1].is_empty()
        && p[1].bytes().all(|b| b.is_ascii_uppercase() || b.is_ascii_digit())
        && !p[2].is_empty()
        && p[2].bytes().all(|b| b.is_ascii_digit())
        && !p[3].is_empty()
        && p[3].bytes().all(|b| b.is_ascii_digit())
}

/// The book of an id: `GEN` of `b.GEN.1.1`.
pub fn book_of(id: &str) -> &str {
    id.split('.').nth(1).unwrap_or("")
}

/// Text with the five named entities and numeric references resolved; any other `&` is refused.
pub fn resolve_entities(t: &str) -> Result<String, String> {
    let mut out = String::with_capacity(t.len());
    let mut rest = t;
    while let Some(i) = rest.find('&') {
        out.push_str(&rest[..i]);
        let tail = &rest[i..];
        let j = tail.find(';').filter(|&j| j <= 12).ok_or_else(|| format!("a bare '&' at {:?}", &tail[..tail.len().min(16)]))?;
        let name = &tail[1..j];
        let c = match name {
            "quot" => '"',
            "amp" => '&',
            "lt" => '<',
            "gt" => '>',
            "apos" => '\'',
            _ if name.starts_with("#x") || name.starts_with("#X") => u32::from_str_radix(&name[2..], 16)
                .ok()
                .and_then(char::from_u32)
                .ok_or_else(|| format!("a bad reference &{name};"))?,
            _ if name.starts_with('#') => {
                name[1..].parse::<u32>().ok().and_then(char::from_u32).ok_or_else(|| format!("a bad reference &{name};"))?
            }
            _ => return Err(format!("an unknown entity &{name};")),
        };
        out.push(c);
        rest = &tail[j + 1..];
    }
    out.push_str(rest);
    Ok(out)
}

/// The byte where the value of the attribute `id="..."` of a seg tag starts: the attribute named exactly `id`, after
/// white space, so `xid="..."` is not it.
fn seg_id_at(tag: &str) -> Option<usize> {
    let mut from = 0;
    while let Some(i) = tag[from..].find("id=\"") {
        let k = from + i;
        if tag[..k].chars().next_back().is_some_and(char::is_whitespace) {
            return Some(k + 4);
        }
        from = k + 4;
    }
    None
}

/// The `<seg>` elements of one file, in document order. Refused: a file that is not UTF-8; a markup declaration
/// (`<!`: DOCTYPE, ENTITY, a comment, CDATA); a seg tag in another case (`<SEG`); a seg without an attribute named
/// exactly `id` (a bare `<seg>`, a tag with only `xid="..."`); an id not of the form `b.BOOK.chapter.verse`; a tag
/// inside a seg; an unknown entity; an id twice.
pub fn read_segs(bytes: &[u8]) -> Result<Vec<Seg>, String> {
    let s = std::str::from_utf8(bytes).map_err(|e| format!("not UTF-8: {e}"))?;
    if let Some(i) = s.find("<!") {
        return Err(format!("a markup declaration at byte {i}: {:?}", &s[i..(i + 12).min(s.len())]));
    }
    // ASCII lowering keeps every byte offset, so a seg tag in another case is found where it stands.
    let lower = s.to_ascii_lowercase();
    let mut segs = Vec::new();
    let mut seen = HashSet::new();
    let mut pos = 0;
    while let Some(i) = lower[pos..].find("<seg") {
        let p = pos + i;
        let after = s[p + 4..].chars().next().unwrap_or('>');
        if !after.is_whitespace() && after != '>' && after != '/' {
            // `<segmentation>` and the like
            pos = p + 4;
            continue;
        }
        if !s[p..].starts_with("<seg") {
            return Err(format!("a seg tag in another case at byte {p}: {:?}", &s[p..p + 4]));
        }
        let q = p + s[p..].find('>').ok_or("an unclosed <seg tag")?;
        let tag = &s[p..=q];
        let a = seg_id_at(tag).ok_or_else(|| format!("a seg without an id: {tag}"))?;
        let b = a + tag[a..].find('"').ok_or("an unclosed id")?;
        let id = &tag[a..b];
        if !id_form(id) {
            return Err(format!("a seg id of another form: {id:?}"));
        }
        if !seen.insert(id.to_string()) {
            return Err(format!("the id {id} twice"));
        }
        if tag.ends_with("/>") {
            segs.push(Seg { id: id.to_string(), text: None });
            pos = q + 1;
            continue;
        }
        let r = q + 1 + s[q + 1..].find('<').ok_or("an unclosed seg")?;
        if !s[r..].starts_with("</seg>") {
            return Err(format!("a tag inside the seg {id}: {:?}", &s[r..(r + 16).min(s.len())]));
        }
        segs.push(Seg { id: id.to_string(), text: Some(resolve_entities(&s[q + 1..r])?) });
        pos = r + 6;
    }
    Ok(segs)
}

/// Steps 2 and 3 of the rule on one verse.
pub fn clean(raw: &str, chinese: bool) -> String {
    let mut t = String::with_capacity(raw.len());
    if chinese {
        let mut note = false;
        for c in raw.chars() {
            if note {
                if c == '〕' {
                    note = false;
                }
                continue;
            }
            if c == '〔' {
                note = true;
                continue;
            }
            if c == ' ' || c == '\u{3000}' {
                continue;
            }
            t.push(c);
        }
    } else {
        t.push_str(raw);
    }
    let mut out = String::with_capacity(t.len());
    let mut gap = false;
    for c in t.chars() {
        if c == '\u{200E}' || c == '\u{200F}' {
            continue;
        }
        if c.is_whitespace() {
            gap = true;
            continue;
        }
        if gap && !out.is_empty() {
            out.push(' ');
        }
        gap = false;
        out.push(c);
    }
    out
}

// ---------------------------------------------------------------- the build

/// One script's block in one of the two texts.
#[derive(Clone, Debug, PartialEq, Eq)]
pub struct Block {
    pub file: &'static str,
    pub script: String,
    pub offset: usize,
    pub bytes: usize,
    pub chars: usize,
    pub verses: usize,
    pub last: String,
}

/// The two texts, their blocks, the counts and what the files hold that the rule meets.
pub struct Built {
    pub train: String,
    pub held: String,
    /// Seven training blocks, then seven held-out blocks.
    pub blocks: Vec<Block>,
    pub kept: usize,
    pub held_ids: usize,
    pub train_list: usize,
    pub notes: Vec<String>,
}

/// The rule on the seven files' segs, `(name, segs)` in the order of the blocks, English first, with a budget of
/// `budget` characters a script. A script named `Chinese` takes step 2.
pub fn build(scripts: &[(&str, Vec<Seg>)], budget: usize) -> Built {
    let mut notes = Vec::new();
    let mut maps: Vec<HashMap<&str, String>> = Vec::new();
    for (name, segs) in scripts {
        let chinese = *name == "Chinese";
        let mut m = HashMap::new();
        let (mut closed, mut emptied, mut fffd, mut open_note) = (0, 0, 0, 0);
        for g in segs {
            let v = match &g.text {
                None => {
                    closed += 1;
                    String::new()
                }
                Some(raw) => {
                    if chinese {
                        let o = raw.matches('〔').count();
                        let c = raw.matches('〕').count();
                        if o > c {
                            open_note += 1;
                        }
                    }
                    let v = clean(raw, chinese);
                    if v.is_empty() {
                        emptied += 1;
                    }
                    v
                }
            };
            if v.contains('\u{FFFD}') {
                fffd += 1;
            }
            m.insert(g.id.as_str(), v);
        }
        notes.push(format!(
            "{name}: {} segs, {closed} self-closing, {emptied} empty after cleaning, {fffd} holding U+FFFD{}",
            segs.len(),
            if chinese { format!(", {open_note} with a 〔 never closed (deleted to the verse's end)") } else { String::new() }
        ));
        maps.push(m);
    }
    let english: Vec<&str> = scripts[0].1.iter().map(|g| g.id.as_str()).collect();
    let in_english: HashSet<&str> = english.iter().copied().collect();
    for (k, (name, segs)) in scripts.iter().enumerate().skip(1) {
        let extra = segs.iter().filter(|g| !in_english.contains(g.id.as_str())).count();
        let lacks = english.iter().filter(|id| !maps[k].contains_key(*id)).count();
        notes.push(format!("{name}: {extra} ids English.xml lacks, {lacks} of English.xml's ids absent"));
    }
    let mut train_ids = Vec::new();
    let mut held_ids = Vec::new();
    for &id in &english {
        let all_have = maps.iter().all(|m| matches!(m.get(id), Some(v) if !v.is_empty()));
        let damaged = maps.iter().any(|m| m.get(id).map_or(false, |v| v.contains('\u{FFFD}')));
        if !all_have || damaged {
            continue;
        }
        let in_john = book_of(id) == JOHN;
        if !in_john {
            train_ids.push(id);
        }
        if in_john {
            held_ids.push(id);
        }
    }
    let mut train = String::new();
    let mut held = String::new();
    let mut blocks = Vec::new();
    for (k, (name, _)) in scripts.iter().enumerate() {
        let offset = train.len();
        let (mut total, mut verses, mut last) = (0usize, 0usize, String::new());
        for &id in &train_ids {
            let v = &maps[k][id];
            let n = v.chars().count() + 1;
            if total + n > budget {
                break;
            }
            total += n;
            verses += 1;
            train.push_str(v);
            train.push('\n');
            last = id.to_string();
        }
        blocks.push(Block { file: "train", script: name.to_string(), offset, bytes: train.len() - offset, chars: total, verses, last });
    }
    for (k, (name, _)) in scripts.iter().enumerate() {
        let offset = held.len();
        let mut total = 0;
        for &id in &held_ids {
            let v = &maps[k][id];
            total += v.chars().count() + 1;
            held.push_str(v);
            held.push('\n');
        }
        let last = held_ids.last().map(|s| s.to_string()).unwrap_or_default();
        blocks.push(Block { file: "held", script: name.to_string(), offset, bytes: held.len() - offset, chars: total, verses: held_ids.len(), last });
    }
    Built { train, held, blocks, kept: train_ids.len() + held_ids.len(), held_ids: held_ids.len(), train_list: train_ids.len(), notes }
}

/// The rule on the real source in `dir`: the digests checked, the files read, [`build`] at [`BUDGET`].
pub fn build_from_dir(dir: &Path) -> Result<Built, String> {
    let files = read_sources(dir)?;
    let mut scripts = Vec::new();
    for (s, bytes) in SCRIPTS.iter().zip(&files) {
        scripts.push((s.name, read_segs(bytes).map_err(|e| format!("{}: {e}", s.file))?));
    }
    Ok(build(&scripts, BUDGET))
}

/// `u1_blocks.tsv`: a header, then one row a block: file, script, byte offset, bytes, characters, verses, last id.
pub fn blocks_tsv(blocks: &[Block]) -> String {
    let mut t = String::from("file\tscript\toffset\tbytes\tchars\tverses\tlast\n");
    for b in blocks {
        t.push_str(&format!("{}\t{}\t{}\t{}\t{}\t{}\t{}\n", b.file, b.script, b.offset, b.bytes, b.chars, b.verses, b.last));
    }
    t
}

// ---------------------------------------------------------------- the windows and the count

/// The start of a window of `n` symbols of the three-unit code's stream of `len` symbols, on a character:
/// `3 * below((len - 4 n) / 3)`, one draw, as `train::draw_full` draws its start below `len - 4 n`.
/// A stream shorter than `4 n` symbols is refused (a panic), never wrapped; from `4 n` to `4 n + 2` the one start is 0
/// (`below(0)` is 0).
pub fn code_start(len: usize, n: usize, rng: &mut SplitMix64) -> usize {
    assert!(len >= 4 * n, "a stream of {len} symbols is too short for a window of {n}: it needs {}", 4 * n);
    3 * rng.below(((len - 4 * n) / 3) as u64) as usize
}

/// A window of the code's stream from a character, `n` symbols.
pub fn draw_code(stream: &[u8], n: usize, rng: &mut SplitMix64) -> Vec<u8> {
    let a = code_start(stream.len(), n, rng);
    stream[a..a + n].to_vec()
}

/// Each character's length in symbols under UTF-8: its bytes.
pub fn utf8_lens(s: &str) -> Vec<usize> {
    s.chars().map(|c| c.len_utf8()).collect()
}

/// Each character's length in symbols under the three-unit code: three.
pub fn code_lens(s: &str) -> Vec<usize> {
    vec![3; s.chars().count()]
}

/// One scoring window over a block: its start in symbols from the block's start, its length in symbols, and for
/// each counted character (its index in the block) the indices of the predictions of its symbols. Prediction `j`
/// of a window predicts symbol `start + j + 1`.
#[derive(Clone, Debug, PartialEq, Eq)]
pub struct Window {
    pub start: usize,
    pub len: usize,
    pub chars: Vec<(usize, Range<usize>)>,
}

/// The layout "every character counted once" over a block whose characters take `lens` symbols, for windows of
/// `w + 1` symbols (`w` predictions), with `avail` symbols of the stream from the block's start (the block's own
/// and what follows it; a window is cut at `avail`).
///
/// A window starts on a character, which is given and not counted there. Every following character whose symbols
/// are all inside the window is counted in it; a character cut by the window's end is not. The next window starts
/// at the last character counted in this one. So every character of the block but its first is counted exactly
/// once, and every one of its symbols is predicted in the window that counts it.
pub fn layout(lens: &[usize], w: usize, avail: usize) -> Vec<Window> {
    let n = lens.len();
    let mut offs = Vec::with_capacity(n + 1);
    let mut o = 0;
    for &l in lens {
        assert!((1..=4).contains(&l), "a character of {l} symbols");
        offs.push(o);
        o += l;
    }
    assert!(avail >= o, "the stream ends inside the block");
    let mut out = Vec::new();
    if n < 2 {
        return out;
    }
    let mut k = 0;
    loop {
        let s = offs[k];
        let len = (w + 1).min(avail - s);
        let end = s + len;
        let first = k + 1;
        let mut i = first;
        let mut chars = Vec::new();
        while i < n && offs[i] + lens[i] <= end {
            chars.push((i, offs[i] - s - 1..offs[i] + lens[i] - s - 1));
            i += 1;
        }
        assert!(i > first, "a window of {} symbols counts no character", w + 1);
        let last_whole = i - 1;
        out.push(Window { start: s, len, chars });
        if i >= n {
            break;
        }
        k = last_whole;
    }
    out
}

/// Bits a character: the sum of nats over every counted character's symbols, over ln 2 and the count of counted
/// characters. `nats[i][j]` is window `i`'s nats at prediction `j`.
pub fn bits_per_char(windows: &[Window], nats: &[Vec<f64>]) -> f64 {
    assert_eq!(windows.len(), nats.len());
    let mut sum = 0.0f64;
    let mut count = 0usize;
    for (win, row) in windows.iter().zip(nats) {
        for (_, r) in &win.chars {
            for j in r.clone() {
                sum += row[j];
            }
            count += 1;
        }
    }
    sum / std::f64::consts::LN_2 / count as f64
}
