# kernel/pins5l.json: the shape (written by `crates/holon-kernel-ref/examples/pin5l.rs`)

One JSON object written by hand (no serde), in `PINS5_SHAPE.md`'s forms: every f64 is the string `"0x"` + 16
lowercase hex digits of its IEEE bits, and a digest is the same form over its u64; `H` below means such a string.
Other integers are JSON numbers. Arrays keep the order given. `pin5l` runs under `--release` only and every script on
a new mirror of the law's module (`holon_kernel_ref::water5::Mirror::new_law`, the law in `water5::law`, the scripts
in `water5l`). `pin5l --print` writes nothing. The contract is `engine/kernel/briefs/LAW.md`, B11 and B12.

`pin5l` writes a second file, `src_s5l/9l_table5l.wat`, 32 bytes to a line: the bank of laws of B3 as one data
segment at `$LBANK5`, 672 bytes, and the record's 65 dimers of B8 as one at `$LNODE5`, 9,424 bytes.

```
{
  "tier": "S5l", "brief": "engine/kernel/briefs/LAW.md",
  "hashes": { "fnv": H, "fnv1": H, "lf0": H, "lf1": H, "lfn": H },
  "N": int,
  "print_fields": [ str x 7 ],
  "prints": [ [ str x 7 ] x 65 ],
  "fields": [ str x 27 ],
  "scripts": { name: [ RECORD ] x 6 }
}
```

- `hashes` is what the scripts hand the calls, each an FNV-1a 64: `fnv` of the ice table's 4,096 bytes
  (`k_column`), `fnv1` of S5's 17,312 bytes at `$SCENE1` (S5's inits), `lf0` and `lf1` of the bank's two records of
  320 bytes (`l_law`), `lfn` of the dimers' 9,424 bytes (`l_dimer`).
- `N` is the count of steps in the second half of `frame1` at whose refresh `m_transitions` changed.
- `prints` is the 65 rows of `conformance/water_observatory/compare0/served.json` in the order of the dimers: a row's
  node and its six prints of energy, in hartree, as the record's own text. `print_fields` names them: `node`,
  `served_field`, `wall_oo`, `wall_oh`, `wall_hh`, `contact_ho`, `contact_hh`. Row 64 is the held-out one,
  `twistbent_R2.7_tw20_t85_d0`.

## A record

A record is an array, read after a call, in the order of `fields`. Every record holds the first nineteen. A record of
a frame, and the record of the call just before each half's first frame in `frame1`, holds all twenty-seven.

| place | field | form |
|---|---|---|
| 0 | the call's return, 0 where a call returns nothing | int |
| 1, 2, 3 | `l_digest`, `m_state_digest`, `k_digest` | H |
| 4, 5 | `m_e_pot`, `m_e_kin`, kJ/mol | H |
| 6, 7 | `l_now`, `l_off`: the record laid last and the columns it left out | int |
| 8, 9 | `l_refusals`, `l_why` | int |
| 10 | `m_init_refusals` | int |
| 11, 12 | `k_refusals`, `k_why` | int |
| 13, 14 | `m_n`; the header's `scene5` | int |
| 15, 16, 17 | the header's `side5`, `floor5`, `ceil5`, ångströms | H |
| 18 | `F5`: the FNV-1a 64 of the first `72·n5` bytes of `$F5` | H |
| 19, 20, 21 | `m_energy`, `m_work`, `m_wander`, kJ/mol | H |
| 22, 23 | `m_transitions`; the ledger's count of rows, `ledger_count` | int |
| 24 | the header's `l0_5`, kJ/mol | H |
| 25 | `q`: the ledger's `q` words, one a row, joined by a space; empty for no row | `H H ...` |
| 26 | `m_marks_digest` | H |

The gate's own record (`scripts5l.mjs`, `record`) has the same order. Its return and its `m_transitions` are decimal
text, and the gate compares a field with a pin by their texts. A call that traps in the module leaves a record of one
text, `a trap: ` and the host's message, and ends its script. The pins hold no trap.

## The scripts

| script | records | what it reads |
|---|---|---|
| `law0` | 11 | law 1 laid and law 0 laid back, then the bench's `col2` |
| `nodes` | 471 | the 65 dimers under seven masks, 455 of them |
| `sweep` | 606 | one dimer drawn apart through the switch, 603 placements |
| `col1` | 10 | a held column of law 1's molecules |
| `frame1` | 48 | that column with the bath off: sixteen steps with no window, sixteen with one |
| `refuse` | 59 | 57 calls after the opening two, 47 of them refused |

1,205 records in all. A word that a script writes into the module's memory leaves no record.

## kernel/pins5l.sha256

A line a file, `sha256  path`, the path from `engine/kernel/`: the pins, the module, the eight older modules
(`kernel_s5.wasm`, the mesh's `kernel_s5m.wasm`, the walk's `kernel_s5w.wasm`, the clock's `kernel_s5t.wasm`, the
phases' `kernel_s5p.wasm`, the flow's `kernel_s5f.wasm`, the price's `kernel_s5q.wasm` and the bench's
`kernel_s5k.wasm`) and every fragment that the build takes.
