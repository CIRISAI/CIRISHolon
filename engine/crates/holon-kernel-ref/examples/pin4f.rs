//! `kernel/pins4f.json` (`engine/kernel/briefs/OWN.md`, brief 42, B11): what the referee answers to the script of the
//! triples' own pull, and `kernel/PINS4F_SHAPE.md`, which says what each field is.
//!
//! ```text
//! cargo run --release -p holon-kernel-ref --example pin4f              # writes both
//! cargo run --release -p holon-kernel-ref --example pin4f -- --print   # the pins, and nothing written
//! ```
//!
//! The records are the four texts of `src_s4f/`. The triples are `s4f_runs/triples4f.bin`'s, 27 floats of 8 bytes
//! each; the rest of the script is `s4f_runs/script4f.bin`'s, in the form of `script4s.bin` (`pin4s.rs`). Both are
//! written by `run4f.mjs script`.
//!
//! `tests/kernel4f_ref.rs` takes this file as a module.

#[path = "pin4s.rs"]
#[allow(dead_code)]
pub mod shared;

use holon_kernel_ref::water5::form5::Form;
use holon_kernel_ref::water5::own4::{self, Field};
use holon_kernel_ref::water5::sum4::Sum;
use holon_kernel_ref::water5x::parse_map_wat;
use shared::{bits, digest, floats, hex, lay, Laid, KERNEL};

/// The bytes of one of the four texts.
pub fn text(name: &str) -> Vec<u8> {
    let t = std::fs::read_to_string(format!("{KERNEL}/src_s4f/{name}")).unwrap_or_else(|_| panic!("{name}"));
    parse_map_wat(&t)
}
/// The script on the records of this tier.
pub fn laid() -> Laid {
    let own = text("9m_own4.wat");
    assert_eq!(own.len(), own4::RECORD, "the record of the field");
    Laid::of(text("9n_pulls4.wat"), text("9m_summed4.wat"), Some(own), "s4f_runs/script4f.bin")
}
pub fn triples() -> Vec<Vec<f64>> {
    floats("s4f_runs/triples4f.bin").chunks(27).map(|c| c.to_vec()).collect()
}
/// The three on their records: the form, the summed pull with the field, and the field by itself.
pub fn fresh(at: &Laid) -> (Form, Sum, Field) {
    let (f, s, _) = at.fresh(&text("9m_shared4.wat"));
    let field = Field::new(at.field.as_ref().unwrap());
    (f, s, field)
}

fn refusals(at: &Laid) -> String {
    let mut out = Vec::new();
    let mut tell = |name: &str, own: Vec<u8>, sum: Vec<u8>, call: &dyn Fn(&mut Form, &Sum, &Field) -> f64| {
        let (mut f, _, _) = fresh(at);
        let mut s = Sum::new(&sum);
        s.field = Some(Field::new(&own));
        lay(&mut f, 0, &at.pairs[0], 0.0);
        lay(&mut f, 1, &at.triples[0].0, 0.0);
        let a = call(&mut f, &s, &Field::new(&own));
        out.push(format!("[\"{name}\", {}, {}, {}]", bits(a), f.refused, f.why));
    };
    let (own, sum) = (|| at.field.clone().unwrap(), || at.record.clone());
    // the module answers the address of a list, and 0 where it refuses
    let no = |x: bool| if x { 1.0 } else { 0.0 };
    tell("a pair's row: n_parts", own(), sum(), &|f, _, n| no(n.n_parts(f, 0).is_some()));
    tell("past the room: n_parts", own(), sum(), &|f, _, n| no(n.n_parts(f, 2048).is_some()));
    tell("no constants: n_parts", vec![0; own4::RECORD], sum(), &|f, _, n| no(n.n_parts(f, 1).is_some()));
    tell("a pair's row: n_pull", own(), sum(), &|f, s, n| no(n.n_pull(f, s, 0).is_some()));
    tell("no own pull: n_pull", own(), vec![0; sum().len()], &|f, s, n| no(n.n_pull(f, s, 1).is_some()));
    tell("past the record: n_number", own(), sum(), &|f, _, n| n.n_number(f, 240));
    format!("[\n    {}\n  ]", out.join(",\n    "))
}

/// `pins4f.json`'s text.
pub fn pins_json(at: &Laid) -> String {
    let (mut f, mut s, field) = fresh(at);
    let list = |v: &[f64]| v.iter().map(|x| bits(*x)).collect::<Vec<_>>().join(", ");
    let rows: Vec<String> = triples()
        .iter()
        .map(|x| {
            lay(&mut f, 0, x, 0.0);
            let p = field.n_parts(&mut f, 0).expect("the parts");
            let whole = field.n_pull(&mut f, &s, 0).expect("the pull");
            // the mark at 1, the constants alone: S4m's own pull
            let kept = s.field.take();
            let bare = field.n_pull(&mut f, &s, 0).expect("the pull");
            s.field = kept;
            format!("[[{}], [{}], {}]", list(p.as_flattened()), list(&whole), hex(digest(&bare)))
        })
        .collect();
    assert_eq!(f.refused, 0, "a script is refused, code {}", f.why);
    let records = [&at.pulls, &at.record, &text("9m_shared4.wat"), at.field.as_ref().unwrap()].map(|b| {
        let n = b.len() - 8;
        let seal = u64::from_le_bytes(b[n..].try_into().unwrap());
        assert_eq!(seal, holon_kernel_ref::nucleus3::fnv_bytes(&b[..n]), "a record is not sealed");
        hex(seal)
    });
    format!(
        "{{\n\"tier\": \"S4f\", \"brief\": \"engine/kernel/briefs/OWN.md\",\n\"records\": [{}],\n\"hash\": {},\n\
         \"triples\": [\n    {}\n  ],\n\"refused\": {},\n\"shared\": {}}}\n",
        records.join(", "),
        hex(field.n_hash()),
        rows.join(",\n    "),
        refusals(at),
        shared::pins_json(at)
    )
}

const SHAPE: &str = r#"# kernel/pins4f.json: the shape (written by `crates/holon-kernel-ref/examples/pin4f.rs`)

One JSON object. Every f64 is the string `"0x"` and the 16 hex digits of its bits, and a digest is the same of its
u64: the FNV-1a 64 of the numbers' bytes, little ends first. The contract is `engine/kernel/briefs/OWN.md`, B2 to B8.
The order of the operations is in the head of `water5/own4.rs`. The records are the four texts of `src_s4f/`. The
triples are `s4f_runs/triples4f.bin`'s, which `run4f.mjs script` writes beside `script4f.bin`.

| field | holds |
|---|---|
| `records` | the seals of S4r's record, S4m's, S4s's and the field's |
| `hash` | `n_hash` |
| `triples` | of the 40 triples: the 24 words of `n_parts`; the six of `n_pull`; the digest of the six where the field's numbers do not stand |
| `refused` | `[name, answer, count, code]`, a pair in row 0 and a triple in row 1; an address that is refused is 0 |
| `shared` | what `PINS4S_SHAPE.md` lists, by the same calls on these records and on `s4f_runs/script4f.bin` |
"#;

#[allow(dead_code)]
fn main() {
    assert!(!cfg!(debug_assertions), "pin4f runs with --release");
    let out = pins_json(&laid());
    if std::env::args().any(|a| a == "--print") {
        print!("{out}");
    } else {
        std::fs::write(format!("{KERNEL}/pins4f.json"), out).expect("write pins4f.json");
        std::fs::write(format!("{KERNEL}/PINS4F_SHAPE.md"), SHAPE).expect("write PINS4F_SHAPE.md");
        println!("pins4f.json is written");
    }
}
