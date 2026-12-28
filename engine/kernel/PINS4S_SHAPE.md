# kernel/pins4s.json: the shape (written by `crates/holon-kernel-ref/examples/pin4s.rs`)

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
