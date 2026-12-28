# kernel/pins4f.json: the shape (written by `crates/holon-kernel-ref/examples/pin4f.rs`)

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
