# kernel/pins4r.json: the shape (written by `crates/holon-kernel-ref/examples/pin4r.rs`)

One JSON object written by hand (no serde), in `PINS5S_SHAPE.md`'s form: every f64 is the string `"0x"` + 16 lowercase
hex digits of its IEEE bits, and a digest is the same form over its u64; `H` below means such a string. Other integers
are JSON numbers. The contract is `engine/kernel/briefs/PULLS.md`, B2 to B8. The order of the operations is in the
head of `water5/pull4.rs`, and that of the forming in the head of `water5/form5.rs`; the addresses are
`src_s4r/00_memory.wat`'s.

```
{
  "tier": "S4r", "brief": "engine/kernel/briefs/PULLS.md",
  "own": bool, "numbers": str,
  "pulls": [ [ H x 30 ] x 120 ],
  "scripts": { name: { "steps": [ STEP ], "refused": int, "hash": H, "left": { kind: [ H x 64 ] } } x 7 }
}
```

- `numbers` is a whole record `$RNUM4`, 78,984 bytes, two hex digits a byte, its digest at its end. `own` is `true`
  where it is the module's own, `src_s4r/9n_pulls4.wat`'s. It is `false` where that file is absent; then the referee
  forms every kind by one least square on the rows below. When that file changes, `pin4r` runs again.
- `pulls` are the 120 pairs of `s4d_runs/places4d.json`: the 18 coordinates, then `e` of water 0, six, and of water 1,
  six, by CCSD(T) from S4d's own solves, hartree.
- **S5s's records are `pins5s.json`'s.** The gate asks them of this module by that file, its `forming` with them.
  This file repeats none.

## A step

`[call, args, answer]`. Each script runs on an instance of its own that no call has touched, not `m_boot` either. An
i32 is a JSON number, and an f64 is `H`, in `args` and in `answer`. A name without `@` is an export. These two answer
by a digest:

- `r_columns`: the FNV-1a 64 of the 734 f64 at the address that it gives, and then of the 617 from word 736 on, as
  one run of 1,351. Where it is refused the answer is the JSON number 0.
- `r_hash`: its i64, as `H`.

A name with `@` is the gate's own act, and its answer is `null` but for `@read`:

| step | act |
|---|---|
| `["@numbers", []]` | lays `numbers` at `$RNUM4`. A module whose own record it is has it there already |
| `["@number", [i, x]]` | writes the f64 `x` at word `i` of `$RNUM4`; the digest stays as it was |
| `["@room", [kind, n]]` | clears the room's first `n` rows and lays the first `n` of a stream |
| `["@head", []]` | the first 648 words of `numbers` at the room's start |
| `["@put", [at, [x, ...]]]` | writes f64 one after another from the room's byte `at` on |
| `["@flag", [at, x]]` | writes the i32 `x` at the room's byte `at` |
| `["@read", [k, n], [H x n]]` | word `k` of the room's first `n` rows |

**The streams**, by `kind`:

- 3 and 22 are `pins5s.json`'s kinds 3 and 0, row for row: `$YMAP5`'s pairs and `$ZMAP5`'s triples, with their line
  in word 27 and their second word in word 28. The module has both maps as data.
- 4 is the pulls' rows. A pair makes two, ten units after one another: for `i = 20 b + r`, `r` 0 to 19, the pair is
  `10 b + (r mod 10)`. With `r` under 10 the row has its 18 coordinates and water 0's `e` in words 18 to 23. From 10
  on it has its waters exchanged and water 1's `e`. Everything else in the row is 0.

`refused` is what `s_refused()` gives after the last step. `hash`, where it stands, is `r_hash()` then, and `left`
has the words `64 kind + k` of `s_left`, `k` 0 to 63, of the kinds that are named.

## The scripts

| script | what it reads |
|---|---|
| `columns` | the columns of ten pairs' rows, of a pair past 14 bohr and of the six pulls of one triple |
| `answers` | thirty pulls as the solves have them, by `r_answer` with their mean places; ten of them again with `δ` at 0, under the number of its three words; one that is no number; `r_pull` on pairs and on a triple |
| `held` | the held water's dipole by `r_held`, and what the lone water answers in S4d's six fields |
| `words` | `r_words` of 60 pairs, five of them past 14 bohr, the nearest at 14.25, one at 13.75, and one of 30 kJ/mol and over, and of 40 triples; `r_third`; `r_own` of six triples with eighteen gains each |
| `share` | `r_share` both ways, and `r_moved` by the numbers that it leaves |
| `refuse` | the codes 3, 5, 6, 12 and 13, call by call, each with `s_reason()` after it |
| `formed` | `r_head`, and the kinds 4, 9, 11, 14, 16 to 21 and 22 formed on 240 rows of the stream 4 and 300 of the stream 22, four passes each; the kinds between have the columns of one of these and the target of another |
