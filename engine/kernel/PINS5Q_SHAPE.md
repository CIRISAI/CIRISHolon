# kernel/pins5q.json and kernel/pins5q_w.json: the shape (written by `crates/holon-kernel-ref/examples/pin5q.rs`)

Two JSON objects written by hand (no serde), in `PINS5_SHAPE.md`'s forms: every f64 is the string `"0x"` + 16
lowercase hex digits of its IEEE bits, and a digest is the same form over its u64; `H` below means such a string.
Integers are JSON numbers; none is above 2^53. Arrays keep the order given. `pin5q` runs under `--release` only
and every script on a new mirror of the walk's size (`holon_kernel_ref::water5::Mirror::new_walk`, the price in
`water5::price`, the scripts in `water5q`). `pin5q` writes `pins5q.json`; `pin5q --print` writes nothing;
`pin5q --worth` writes `pins5q_w.json`. The contract is `engine/kernel/briefs/PRICE.md`, B10 and B11.

```
pins5q.json   = { "tier": "S5q", "brief": "engine/kernel/briefs/PRICE.md", "shape": this file,
                  "fnv1": H, "scripts": [ S x 11 ], "arms5": W }
pins5q_w.json = { "tier": "S5q", "brief": ..., "shape": ..., "fnv1": H, "worth5": W }
```

`fnv1` is CONST5's hash of scene 1, the second argument of `m_init(1, fnv1)` and of `m_init_b(5, fnv1)`.

## A script

```
S = { "name": str, "ops_fnv": H, "ncalls": int, "calls": [ C x ncalls ] }
C = [ ret, why, refusals, qdig, state, afine, spent, held, over ]              after any other call
    [ ..., cand, order ]                                                         after an m_alloc
    [ ..., dir, quantity, count ]                                                after an m_frame
```

The scripts, in order: `price5`, `rows5`, `book5`, `ends5a1`, `ends5a3`, `ends5u`, `ends5b1`, `ends5b3`, `cap5n`,
`cap5b`, `refuse`. `ends5a<r>` is `ends5(r)`'s framed run, `ends5u` the unframed run beside both (START(28)),
`ends5b<r>` its second instance; `cap5n` writes the NaN and `cap5b` 1.0e160.

A script is a list of calls, and a record is written after every call, not only after the calls B11 names:

- `ret`: the call's return, 0 where the kernel's call returns nothing; after the write of `cap5`, the index j
  of the candidate written on.
- `why`, `refusals`: `q_why` and `q_refusals`.
- `qdig`: `q_digest`. `state`: `m_state_digest`.
- `afine`: FNV-1a 64 of the `n5` bytes at MOL5 `+ 32 m + 24`, m ascending (the low byte of each `afine`).
- `spent`, `held`, `over`: `q_spent`, `q_heldmarks`, `q_over`.
- after an `m_alloc`: `cand`, the FNV-1a 64 of CAND5's bytes `[0, 48 nc)`, and `order`, that of ORDER5's
  `[0, 4 nc)`, `nc` the composites at the call (H both).
- after an `m_frame`: the first ledger row whose `dir` is 1, 2 or 4, read before `m_drain`: `dir` (int), the
  bits of its quantity (H) and the bits of its price word (H), which holds the molecules that changed hands;
  `0, "0x0000000000000000", "0x0000000000000000"` when the frame posts no such row.

`ops_fnv` is the FNV-1a 64 of the script's text: its calls joined by `;`, a call its name and then its
arguments, integers in decimal and doubles as `0x` and their 16 hex digits:

| call | text |
|---|---|
| `m_boot()` | `boot` |
| `m_init(1, fnv1)` | `init` |
| `m_init_b(5, fnv1)` | `initb` |
| `m_set_bath(on, t0, tau)` | `bath on t0 tau` |
| `m_frame(1)` | `frame` |
| `m_drain()` | `drain` |
| FOCUS | `focus` |
| `m_set_rule(r)` | `rule r` |
| `m_set_guard(g)` | `guard g` |
| `q_alloc(sel, budget)` | `q sel budget` |
| `m_alloc(kind, budget)` | `m kind budget` |
| `m_use_alloc()` | `use` |
| `m_set_frame(0.5 side5, 0.5 side5, cz, half)`, `cz` the last FOCUS's | `setframe half` |
| the write of `cap5`, the bits written | `poke 0x<16 hex digits>` |

## A set of arms

```
W = { "w0": int, "stride": int, "starts": int, "frames": int, "reads": [ int ],
      "u_start": [ H x starts ], "u_read": [ [ H x reads ] x starts ],
      "rules": [ { "rule": int, "arms": [ str ], "cells": [ [ A x starts ] x arms ] } ] }
A = { "allocs": int, "spent": int, "s": int, "above": int, "overs": int, "caps": int,
      "reads": [ [ h, chain, d, spent, held, over, trans, work, refusals ] x reads ] }
```

- Start i is the unframed run U after `w0 + stride i` frames; an arm runs `frames` frames from it and is read
  after the frames of `reads`. `u_start[i]` is U's `m_state_digest` at start i and `u_read[i][k]` after frame
  `reads[k]` from it.
- An arm's name is `O` or `P` and its budget (`"O288"`). `cells[a][i]` is arm a from start i.
- `allocs`: the allocations made, one before the first frame and one after every frame but the last. `spent`:
  `q_spent` summed over them (for `P` after its call of selector 1). `s`: for `P`, the marks its call of
  selector 0 spent, summed; 0 for `O`. `above`: for `P`, the allocations whose `q_spent` is above its `s`.
  `overs`: the allocations whose `q_over` is above 0. `caps`: those with `qcap` above 0.
- A read: `h` the frame; `chain` (H) the FNV-1a 64 continued from the offset basis over 8 little-endian bytes
  of each `q_alloc` return (as i64), each `q_digest`, each `m_frame` return (as i64) and each `m_state_digest`
  of the arm so far, in call order; `d` (H) the bits of `d(h)`; `spent`, `held`, `over` of the last call;
  `trans` `m_transitions`; `work` (H) `m_work`'s bits; `refusals` `m_refusals`.

`arms5` is the arms' calls from two starts the brief's scratch runs read (`w0` 10, `stride` 40, 2 starts, 8
frames, read after frames 1, 2, 4, 8): rule 1 with `O288` and `P288`, rule 3 with `O216` and `P216`. It tests
the arms' calls bit for bit without a read of `worth5`'s starts. `worth5` is B10's: `w0` 810, `stride` 40, 20
starts, 32 frames, read after frames 1, 2, 4, 8, 16, 32; rule 1 with `O288`, `O360`, `O432`, `P288`, `P360`;
rule 3 with `O144`, `O216`, `O288`, `O360`, `P144`, `P216`, `P288`.
