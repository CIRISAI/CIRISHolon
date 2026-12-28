//! `kernel/pins4s.json` (`engine/kernel/briefs/SHARED.md`, brief 41, B10): what the referee answers to the script of
//! the arms' shared answer, and `kernel/PINS4S_SHAPE.md`, which says what each field is.
//!
//! ```text
//! cargo run --release -p holon-kernel-ref --example pin4s              # writes both
//! cargo run --release -p holon-kernel-ref --example pin4s -- --print   # the pins, and nothing written
//! ```
//!
//! The records are `src_s4r/9n_pulls4.wat`'s and `s4m_runs/record4m.bin`; the six pulls of `states` are the last of
//! `s4m_runs/script4m.bin`. The rest is `s4s_runs/script4s.bin`'s, which `run4s.mjs script` writes: 8-byte floats,
//! the spread's `r2`, `r3` and `v`; how many places; a place's `S` of six, its three words, the mean growth `d` of
//! its neighbours' arms, how many pairs and triples of neighbours, and ten energies
//! for each; how many rows the level's list has, a number and three words each; how many pairs and triples of a
//! molecule, 18 words and 28, the last the far mark; how many rows of words, 27 coordinates and the solve each.
//!
//! `tests/kernel4s_ref.rs` takes this file as a module, and so does `pin4f.rs`, whose tier makes the same calls on
//! records and a script of its own.

use holon_kernel_ref::nucleus3::fnv_bytes;
use holon_kernel_ref::water5::form5::{Form, KJ, ROW};
use holon_kernel_ref::water5::own4::Field;
use holon_kernel_ref::water5::pull4;
use holon_kernel_ref::water5::shared4::{Shared, RECORD, SAID};
use holon_kernel_ref::water5::sum4::{self, Sum};
use holon_kernel_ref::water5x::parse_map_wat;

pub const KERNEL: &str = concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel");
/// The turning's slope, kJ/mol a bohr (`SHARED.md`, B6).
pub const TURN: f64 = 3.40;
/// Two numbers that a test lays in the place of the spread's, 1 / bohr, whatever the record holds.
pub const LAID: [f64; 2] = [0.35, 0.70];

pub fn bits(x: f64) -> String {
    format!("\"0x{:016x}\"", x.to_bits())
}
pub fn hex(x: u64) -> String {
    format!("\"0x{x:016x}\"")
}
pub fn digest(v: &[f64]) -> u64 {
    fnv_bytes(&v.iter().flat_map(|x| x.to_le_bytes()).collect::<Vec<u8>>())
}

pub struct Place {
    pub sum: [f64; 6],
    pub words: [f64; 3],
    pub grown: f64,
    /// The kind of a set, 0 a pair and 1 a triple, and its ten energies.
    pub units: Vec<(i32, [f64; 10])>,
}

/// What the script reads.
pub struct Laid {
    pub pulls: Vec<u8>,
    pub record: Vec<u8>,
    /// The record of the field's own answer, which S4f's module holds and this one does not.
    pub field: Option<Vec<u8>>,
    pub six: Vec<[f64; 6]>,
    pub spread: [f64; 3],
    pub places: Vec<Place>,
    pub level: Vec<[f64; 4]>,
    pub pairs: Vec<Vec<f64>>,
    pub triples: Vec<(Vec<f64>, i32)>,
    pub rows: Vec<(Vec<f64>, f64)>,
}

pub fn floats(file: &str) -> Vec<f64> {
    let b = std::fs::read(format!("{KERNEL}/{file}")).unwrap_or_else(|_| panic!("{file} is absent"));
    b.chunks_exact(8).map(|c| f64::from_le_bytes(c.try_into().unwrap())).collect()
}

impl Laid {
    pub fn read() -> Laid {
        let text = std::fs::read_to_string(format!("{KERNEL}/src_s4r/9n_pulls4.wat")).expect("9n_pulls4.wat");
        let pulls = parse_map_wat(&text);
        assert_eq!(pulls.len(), pull4::RECORD, "the record of the pulls");
        let record = std::fs::read(format!("{KERNEL}/s4m_runs/record4m.bin")).expect("record4m.bin");
        Laid::of(pulls, record, None, "s4s_runs/script4s.bin")
    }
    pub fn of(pulls: Vec<u8>, record: Vec<u8>, field: Option<Vec<u8>>, script: &str) -> Laid {
        assert_eq!(record.len(), sum4::RECORD, "the record of the summed pull");
        let old = floats("s4m_runs/script4m.bin");
        let six = old[old.len() - 36..].chunks(6).map(|c| c.try_into().unwrap()).collect();
        let w = floats(script);
        let mut at = 0;
        let mut take = |n: usize| {
            at += n;
            w[at - n..at].to_vec()
        };
        let spread: [f64; 3] = take(3).try_into().unwrap();
        let many = take(1)[0] as usize;
        let places = (0..many)
            .map(|_| {
                let sum = take(6).try_into().unwrap();
                let words = take(3).try_into().unwrap();
                let grown = take(1)[0];
                let n = take(2);
                let mut units = Vec::new();
                for kind in 0..2 {
                    for _ in 0..n[kind as usize] as usize {
                        units.push((kind, take(10).try_into().unwrap()));
                    }
                }
                Place { sum, words, grown, units }
            })
            .collect();
        let many = take(1)[0] as usize;
        let level = (0..many).map(|_| take(4).try_into().unwrap()).collect();
        let n = take(2);
        let pairs = (0..n[0] as usize).map(|_| take(18)).collect();
        let triples = (0..n[1] as usize)
            .map(|_| {
                let v = take(28);
                (v[..27].to_vec(), v[27] as i32)
            })
            .collect();
        let many = take(1)[0] as usize;
        let rows = (0..many)
            .map(|_| {
                let v = take(28);
                (v[..27].to_vec(), v[27])
            })
            .collect();
        assert_eq!(at, w.len(), "{script} has a tail");
        Laid { pulls, record, field, six, spread, places, level, pairs, triples, rows }
    }
    /// A form with the pulls' record, the summed pull, and the shared answer on a record.
    pub fn fresh(&self, record: &[u8]) -> (Form, Sum, Shared) {
        let mut f = Form::new([0.0; 6]);
        f.pulls = self.pulls.clone();
        let mut s = Sum::new(&self.record);
        s.field = self.field.as_ref().map(|b| Field::new(b));
        (f, s, Shared::new(record))
    }
}

/// A row of the room from coordinates and the solve; the words past them are 0.0.
pub fn lay(f: &mut Form, i: usize, x: &[f64], solve: f64) {
    f.room[ROW * i..ROW * (i + 1)].fill(0);
    for (k, v) in x.iter().enumerate() {
        f.room[(ROW * i) + (8 * k)..][..8].copy_from_slice(&v.to_le_bytes());
    }
    f.room[(ROW * i) + 216..][..8].copy_from_slice(&solve.to_le_bytes());
}

/// A place's calls: the shared answer, the said words after it, the turning, and the said words after that.
pub fn answered(
    f: &mut Form,
    s: &mut Sum,
    h: &mut Shared,
    p: &Place,
    r: [f64; 3],
) -> (f64, [f64; SAID], f64, [f64; SAID]) {
    h.t_open(s);
    (0..6).for_each(|k| assert_eq!(h.t_lay(f, k, p.sum[k as usize]), 0));
    for (kind, e) in &p.units {
        h.energies = *e;
        assert_eq!(h.t_unit(f, *kind), 0);
    }
    assert_eq!(h.t_spread(f, r[0], r[1], r[2], p.grown), 0);
    let gain = h.t_gain(f, s);
    let one = h.said;
    let turn = h.t_turn(f, s, TURN / KJ);
    (gain, one, turn, h.said)
}

/// The four lists of the script's places and rows, and their line.
pub fn lined(f: &mut Form, s: &mut Sum, h: &mut Shared, at: &Laid) {
    h.t_begin();
    for p in &at.places {
        let (gain, one, turn, _) = answered(f, s, h, p, at.spread);
        h.t_row(f, 1, gain, p.words);
        h.t_row(f, 2, turn, p.words);
        h.t_row(f, 3, one[48], p.words);
    }
    for r in &at.level {
        h.t_row(f, 0, r[0], [r[1], r[2], r[3]]);
    }
    assert_eq!(h.t_line(f, TURN / KJ, at.spread), 0, "a list has no line");
}

/// The words of the script's rows: the word and its two parts, a row.
pub fn words(f: &mut Form, s: &Sum, h: &mut Shared, at: &Laid, form: i32) -> Vec<f64> {
    at.rows.iter().enumerate().for_each(|(i, (x, e))| lay(f, i, x, *e));
    assert_eq!(h.t_words(f, s, at.rows.len() as i32, form), 0);
    let word = |i: usize, k: usize| f64::from_le_bytes(f.room[(ROW * i) + (8 * k)..][..8].try_into().unwrap());
    (0..at.rows.len()).flat_map(|i| [word(i, 28), word(i, 29), word(i, 30)]).collect()
}

fn refusals(at: &Laid, line: &[u8]) -> String {
    let mut out = Vec::new();
    let mut tell = |name: &str, sum: &[u8], record: &[u8], call: &dyn Fn(&mut Form, &mut Sum, &mut Shared) -> f64| {
        let (mut f, _, mut h) = at.fresh(record);
        let mut s = Sum::new(sum);
        lay(&mut f, 0, &at.pairs[0], 0.0);
        lay(&mut f, 1, &at.triples[0].0, 0.0);
        let a = call(&mut f, &mut s, &mut h);
        out.push(format!("[\"{name}\", {}, {}, {}]", bits(a), f.refused, f.why));
    };
    let (none, whole, blank) = (vec![0u8; sum4::RECORD], &at.record, vec![0u8; RECORD]);
    let mut head = at.record.clone();
    head[0] = 1;
    tell("no record: t_state", &none, line, &|f, s, h| h.t_state(f, s, [0.0; 6]));
    tell("no record: t_gain", &none, line, &|f, s, h| h.t_gain(f, s));
    tell("no record: t_turn", &none, line, &|f, s, h| h.t_turn(f, s, 0.001));
    tell("no record: t_pair", &none, line, &|f, s, h| h.t_pair(f, s, 0));
    tell("the head alone: t_triple", &head, line, &|f, s, h| h.t_triple(f, s, 1, 0));
    tell("the head alone: t_words", &head, line, &|f, s, h| h.t_words(f, s, 2, 0) as f64);
    tell("no line: t_words", whole, &blank, &|f, s, h| h.t_words(f, s, 2, 0) as f64);
    tell("no line: t_by", whole, &blank, &|f, _, h| h.t_by(f, [0.0; 3]));
    tell("a triple's row: t_pair", whole, line, &|f, s, h| h.t_pair(f, s, 1));
    tell("a pair's row: t_triple", whole, line, &|f, s, h| h.t_triple(f, s, 0, 0));
    tell("past the room: t_triple", whole, line, &|f, s, h| h.t_triple(f, s, 2048, 0));
    tell("past the room: t_words", whole, line, &|f, s, h| h.t_words(f, s, 2049, 0) as f64);
    tell("another form: t_words", whole, line, &|f, s, h| h.t_words(f, s, 2, 2) as f64);
    tell("another kind: t_unit", whole, line, &|f, _, h| h.t_unit(f, 2) as f64);
    tell("another list: t_row", whole, line, &|f, _, h| h.t_row(f, 4, 0.0, [0.0; 3]) as f64);
    tell("no rows: t_line", whole, line, &|f, _, h| h.t_line(f, 0.0, [0.0; 3]) as f64);
    tell("past the pull: t_lay", whole, line, &|f, _, h| h.t_lay(f, 12, 0.0) as f64);
    tell("past the words: t_said", whole, line, &|f, _, h| h.t_said(f, 50));
    tell("no growth: t_spread", whole, line, &|f, _, h| h.t_spread(f, 0.1, 0.1, 0.1, 0.0) as f64);
    tell("past the record: t_number", whole, line, &|f, _, h| h.t_number(f, 25));
    tell("a half of e: t_once", whole, line, &|f, _, h| h.t_once(f, -1.0, -2.0, -0.5, 1.0, 1.5));
    tell("past a half of e: t_once", whole, line, &|f, _, h| h.t_once(f, -1.0, -2.0, -0.5, 1.0, 1.625));
    tell("no growth: t_once", whole, line, &|f, _, h| h.t_once(f, 0.0, 0.0, 0.0, 0.0, 0.0));
    format!("[\n    {}\n  ]", out.join(",\n    "))
}

/// `pins4s.json`'s text.
pub fn pins_json(at: &Laid) -> String {
    let (mut f, mut s, mut h) = at.fresh(&[0u8; RECORD]);
    let list = |v: &[f64]| v.iter().map(|x| bits(*x)).collect::<Vec<_>>().join(", ");
    let states: Vec<String> = at
        .six
        .iter()
        .map(|v| {
            h.t_state(&mut f, &s, *v);
            format!("[{}]", list(&h.said[..7]))
        })
        .collect();
    let [places, laid] = [at.spread, [LAID[0], LAID[1], at.spread[2]]].map(|r| {
        let rows = at.places.iter().map(|p| {
            let (gain, one, turn, two) = answered(&mut f, &mut s, &mut h, p, r);
            format!("[{}, {}, {}, {}]", bits(gain), hex(digest(&one)), bits(turn), hex(digest(&two)))
        });
        rows.collect::<Vec<String>>()
    });
    lined(&mut f, &mut s, &mut h, at);
    h.t_open(&mut s);
    let mut said = Vec::new();
    at.pairs.iter().enumerate().for_each(|(i, x)| lay(&mut f, i, x, 0.0));
    (0..at.pairs.len()).for_each(|i| said.push(h.t_pair(&mut f, &mut s, i as i32)));
    at.triples.iter().enumerate().for_each(|(i, (x, _))| lay(&mut f, i, x, 0.0));
    for (i, (_, far)) in at.triples.iter().enumerate() {
        said.push(h.t_triple(&mut f, &mut s, i as i32, *far));
    }
    h.t_take(&mut f, &mut s);
    let sums = h.said;
    let by = h.t_by(&mut f, [sums[36], sums[37], sums[38]]);
    let rows: Vec<String> = [0, 1].iter().map(|&k| list(&words(&mut f, &s, &mut h, at, k))).collect();
    assert_eq!(f.refused, 0, "a script is refused, code {}", f.why);
    let numbers: Vec<f64> = (0..25).map(|i| h.t_number(&mut f, i)).collect();
    format!(
        "{{\n  \"tier\": \"S4s\", \"brief\": \"engine/kernel/briefs/SHARED.md\",\n  \"states\": [\n    {}\n  ],\n  \
         \"places\": [\n    {}\n  ],\n  \"laid\": [\n    {}\n  ],\n  \"numbers\": [{}],\n  \
         \"record\": {},\n  \"molecule\": {{ \"answers\": {}, \
         \"said\": [{}], \"by\": {} }},\n  \"words\": [\n    [{}],\n    [{}]\n  ],\n  \"refused\": {}\n}}\n",
        states.join(",\n    "),
        places.join(",\n    "),
        laid.join(",\n    "),
        list(&numbers),
        hex(h.t_hash()),
        hex(digest(&said)),
        list(&sums[16..40]),
        bits(by),
        rows[0],
        rows[1],
        refusals(at, &h.rec)
    )
}

const SHAPE: &str = r#"# kernel/pins4s.json: the shape (written by `crates/holon-kernel-ref/examples/pin4s.rs`)

One JSON object. Every f64 is the string `"0x"` and the 16 hex digits of its bits, and a digest is the same of its
u64: the FNV-1a 64 of the numbers' bytes, little ends first. The contract is `engine/kernel/briefs/SHARED.md`, B3 to
B8. The order of the operations is in the head of `water5/shared4.rs`. The rows are `s4s_runs/script4s.bin`'s, which
`run4s.mjs script` writes. A place's calls are `t_open`, six of `t_lay`, a `t_unit` a set of neighbours, pairs first,
`t_spread`, `t_gain` and `t_turn` of 3.40 kJ/mol a bohr. The lists take the places in turn, the shared answer's row,
the turning's and the spread's, and then the level's rows. A refused call is made on an instance of its own, a pair in
row 0 and a triple in row 1.

| field | holds |
|---|---|
| `states` | of the six pulls of `s4m_runs/script4m.bin`: `t_said` 0 to 6 after `t_state` |
| `places` | of the 48 places: `t_gain`; the digest of `t_said` 0 to 49; `t_turn`; the digest of `t_said` after it |
| `laid` | the same with the spread's two numbers 0.35 and 0.70 a bohr |
| `numbers` | `t_number` 0 to 24 after `t_line` |
| `record` | `t_hash` of it, which `src_s4s/9m_shared4.wat` holds |
| `molecule` | the digest of what `t_pair` and then `t_triple` give; `t_said` 16 to 39; `t_by` of the three words |
| `words` | of the 22 rows: words 28, 29 and 30 of each after `t_words`, by the waters' own pulls and by S4r's word |
| `refused` | `[name, answer, count, code]`; an i32 is told as an f64 |
"#;

#[allow(dead_code)]
fn main() {
    assert!(!cfg!(debug_assertions), "pin4s runs with --release");
    let text = pins_json(&Laid::read());
    if std::env::args().any(|a| a == "--print") {
        print!("{text}");
    } else {
        std::fs::write(format!("{KERNEL}/pins4s.json"), text).expect("write pins4s.json");
        std::fs::write(format!("{KERNEL}/PINS4S_SHAPE.md"), SHAPE).expect("write PINS4S_SHAPE.md");
        println!("pins4s.json is written");
    }
}
