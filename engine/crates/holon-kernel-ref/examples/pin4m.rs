//! `kernel/pins4m.json` (`engine/kernel/briefs/SUMMED.md`, brief 33, B8): what the referee answers to the scripts of
//! the summed pull.
//!
//! ```text
//! cargo run --release -p holon-kernel-ref --example pin4m              # writes kernel/pins4m.json
//! cargo run --release -p holon-kernel-ref --example pin4m -- --print   # the pins, and nothing written
//! ```
//!
//! The record of the pulls is `src_s4r/9n_pulls4.wat`'s and that of the summed pull `s4m_runs/record4m.bin`. The
//! rows are `s4m_runs/script4m.bin`'s, which `run4m.mjs script` writes: 8-byte floats, how many molecules; a
//! molecule's count of pairs and of triples, its pairs of 18 words, its triples of 27 and the far mark; how many
//! pulls, six words each. Every f64 of the pins is the string `"0x"` and the 16 hex digits of its bits, and a digest
//! the same of its u64.
//!
//! The pins, one JSON object:
//!   `record`     the digest of the summed pull's record, `a_hash`
//!   `molecules`  for each: `pairs`, `triples`; `answers`, the FNV-1a 64 of the bits of what `a_pair` and then
//!                `a_triple` give, call by call; `level`, `a_level`; `said`, `a_said` 0 to 14 after it
//!   `columns`    the FNV-1a 64 of the 2,969 even and then the 1,195 odd columns of `a_columns` of the first four
//!                triples of each molecule
//!   `answers`    `a_answer` of each pull
//!   `numbers`    `a_number` of 0, 1, 4, 23, 24, 2423, 2424, 16689
//!   `refused`    a list of `[name, answer, count, code]`: the calls that are refused, on an instance of their own
//!
//! `tests/kernel4m_ref.rs` takes this file as a module.

use holon_kernel_ref::nucleus3::fnv_bytes;
use holon_kernel_ref::water5::form5::{Form, ROOM, ROW};
use holon_kernel_ref::water5::pull4;
use holon_kernel_ref::water5::sum4::{Sum, RECORD};
use holon_kernel_ref::water5x::parse_map_wat;

pub const KERNEL: &str = concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel");

pub fn bits(x: f64) -> String {
    format!("\"0x{:016x}\"", x.to_bits())
}
pub fn hex(x: u64) -> String {
    format!("\"0x{x:016x}\"")
}

/// One molecule's rows.
pub struct Molecule {
    pub pairs: Vec<Vec<f64>>,
    pub triples: Vec<(Vec<f64>, i32)>,
}

/// What the scripts read: the two records, the molecules and the pulls.
pub struct Laid {
    pub pulls: Vec<u8>,
    pub record: Vec<u8>,
    pub molecules: Vec<Molecule>,
    pub six: Vec<[f64; 6]>,
}

impl Laid {
    pub fn read() -> Laid {
        let pulls = parse_map_wat(&std::fs::read_to_string(format!("{KERNEL}/src_s4r/9n_pulls4.wat")).expect("9n_pulls4.wat"));
        assert_eq!(pulls.len(), pull4::RECORD, "the record of the pulls");
        let record = std::fs::read(format!("{KERNEL}/s4m_runs/record4m.bin")).expect("record4m.bin: run4m.mjs head");
        assert_eq!(record.len(), RECORD, "the record of the summed pull");
        let b = std::fs::read(format!("{KERNEL}/s4m_runs/script4m.bin")).expect("script4m.bin: run4m.mjs script");
        let w: Vec<f64> = b.chunks_exact(8).map(|c| f64::from_le_bytes(c.try_into().unwrap())).collect();
        let mut at = 1;
        let mut molecules = Vec::new();
        for _ in 0..w[0] as usize {
            let (np, nt) = (w[at] as usize, w[at + 1] as usize);
            at += 2;
            let pairs = (0..np).map(|i| w[at + (18 * i)..][..18].to_vec()).collect();
            at += 18 * np;
            let triples = (0..nt).map(|i| (w[at + (28 * i)..][..27].to_vec(), w[(at + (28 * i)) + 27] as i32)).collect();
            at += 28 * nt;
            molecules.push(Molecule { pairs, triples });
        }
        let six = (0..w[at] as usize).map(|i| std::array::from_fn(|k| w[(at + 1) + (6 * i) + k])).collect();
        Laid { pulls, record, molecules, six }
    }
    /// A form with the pulls' record, and the summed pull on a record.
    pub fn fresh(&self, record: &[u8]) -> (Form, Sum) {
        let mut f = Form::new([0.0; 6]);
        f.pulls = self.pulls.clone();
        (f, Sum::new(record))
    }
}

/// A row of the room from coordinates; the words past them are 0.0.
pub fn lay(f: &mut Form, i: usize, x: &[f64]) {
    f.room[ROW * i..ROW * (i + 1)].fill(0);
    for (k, v) in x.iter().enumerate() {
        f.room[(ROW * i) + (8 * k)..][..8].copy_from_slice(&v.to_le_bytes());
    }
}

/// A molecule's calls in their order: what each `a_pair` and `a_triple` gives, and `a_level`.
pub fn molecule(f: &mut Form, s: &mut Sum, m: &Molecule) -> (Vec<f64>, f64) {
    let mut said = Vec::new();
    assert_eq!(s.a_open(), 0);
    for some in m.pairs.chunks(ROOM) {
        some.iter().enumerate().for_each(|(i, x)| lay(f, i, x));
        for i in 0..some.len() {
            said.push(s.a_pair(f, i as i32));
        }
    }
    for some in m.triples.chunks(ROOM) {
        some.iter().enumerate().for_each(|(i, (x, _))| lay(f, i, x));
        for (i, (_, far)) in some.iter().enumerate() {
            said.push(s.a_triple(f, i as i32, *far));
        }
    }
    let level = s.a_level(f);
    (said, level)
}

pub fn digest(v: &[f64]) -> u64 {
    fnv_bytes(&v.iter().flat_map(|x| x.to_le_bytes()).collect::<Vec<u8>>())
}

fn refusals(at: &Laid) -> String {
    let mut out = Vec::new();
    let pair = &at.molecules[0].pairs[0];
    let triple = &at.molecules[0].triples[0].0;
    let mut tell = |name: &str, record: &[u8], call: &dyn Fn(&mut Form, &mut Sum) -> f64| {
        let (mut f, mut s) = at.fresh(record);
        lay(&mut f, 0, pair);
        lay(&mut f, 1, triple);
        let a = call(&mut f, &mut s);
        out.push(format!("[\"{name}\", {}, {}, {}]", bits(a), f.refused, f.why));
    };
    let none = vec![0u8; RECORD];
    let mut head = at.record.clone();
    head[0] = 1;
    tell("no record: a_level", &none, &|f, s| s.a_level(f));
    tell("no record: a_answer", &none, &|f, s| s.a_answer(f, [0.0; 6]));
    tell("no record: a_pair", &none, &|f, s| s.a_pair(f, 0));
    tell("no record: a_triple", &none, &|f, s| s.a_triple(f, 1, 0));
    tell("the head alone: a_pair", &head, &|f, s| s.a_pair(f, 0));
    tell("the head alone: a_triple", &head, &|f, s| s.a_triple(f, 1, 0));
    tell("a row past the room: a_pair", &at.record, &|f, s| s.a_pair(f, 2048));
    tell("a row past the room: a_triple", &at.record, &|f, s| s.a_triple(f, 2048, 0));
    tell("a triple's row: a_pair", &at.record, &|f, s| s.a_pair(f, 1));
    tell("a pair's row: a_triple", &at.record, &|f, s| s.a_triple(f, 0, 0));
    tell("a pair's row: a_columns", &at.record, &|f, s| if s.a_columns(f, 0).is_some() { 1.0 } else { 0.0 });
    tell("past the list: a_said", &at.record, &|f, s| s.a_said(f, 15));
    tell("past the record: a_number", &at.record, &|f, s| s.a_number(f, 16_690));
    format!("[\n    {}\n  ]", out.join(",\n    "))
}

/// `pins4m.json`'s text.
pub fn pins_json(at: &Laid) -> String {
    let (mut f, mut s) = at.fresh(&at.record);
    let mut molecules = Vec::new();
    let mut columns = Vec::new();
    for m in &at.molecules {
        let (said, level) = molecule(&mut f, &mut s, m);
        let all: Vec<String> = (0..15).map(|k| bits(s.a_said(&mut f, k))).collect();
        molecules.push(format!(
            "{{ \"pairs\": {}, \"triples\": {}, \"answers\": {}, \"level\": {},\n      \"said\": [{}] }}",
            m.pairs.len(),
            m.triples.len(),
            hex(digest(&said)),
            bits(level),
            all.join(", ")
        ));
        for (i, (x, _)) in m.triples.iter().take(4).enumerate() {
            lay(&mut f, i, x);
            let z = s.a_columns(&mut f, i as i32).expect("columns");
            columns.push(hex(digest(&z.concat())));
        }
    }
    let answers: Vec<String> = at.six.iter().map(|v| bits(s.a_answer(&mut f, *v))).collect();
    let numbers: Vec<String> =
        [0, 1, 4, 23, 24, 2423, 2424, 16_689].iter().map(|&i| bits(s.a_number(&mut f, i))).collect();
    assert_eq!(f.refused, 0, "a script is refused, code {}", f.why);
    format!(
        "{{\n  \"tier\": \"S4m\", \"brief\": \"engine/kernel/briefs/SUMMED.md\",\n  \"record\": {},\n  \"molecules\": [\n    {}\n  ],\n  \"columns\": [{}],\n  \"answers\": [{}],\n  \"numbers\": [{}],\n  \"refused\": {}\n}}\n",
        hex(s.a_hash()),
        molecules.join(",\n    "),
        columns.join(", "),
        answers.join(", "),
        numbers.join(", "),
        refusals(at)
    )
}

#[allow(dead_code)]
fn main() {
    assert!(!cfg!(debug_assertions), "pin4m runs with --release");
    let text = pins_json(&Laid::read());
    if std::env::args().any(|a| a == "--print") {
        print!("{text}");
    } else {
        std::fs::write(format!("{KERNEL}/pins4m.json"), text).expect("write pins4m.json");
        println!("pins4m.json is written");
    }
}
