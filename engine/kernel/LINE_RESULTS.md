# LINE results: the read about one line, on the mesh

**Contract.** `SPEC_LINE.md`, FROZEN at `e1e8e8d8`. Its review and the answer item by item are in
`line_prefreeze/`. Two amendments, each committed alone before the run it changes:
- `SPEC_LINE_AMEND1.md` (`f31f3bdc`): `ln_now` keeps its `cc` and `ss` in the LINE block at `0xC8`, and the
  consolidator copies them to OUT 53 and 54.
- `SPEC_LINE_AMEND2.md` (`406d3f92`): P-LN2 is convicted by G-LN1. Its G-LN3 clause is struck.

**Kernel.** `src_line/*.wat`, forked from tier COPIES' certified `src_copies/` and assembled by `build_line.sh` into
`kernel_line.wasm`: 12,827 bytes, sha256 `94d95fb58aba157b039dad502602e329db82ddb3955d62a89226c5dfdee14d39`.

**Referee.** `engine/crates/holon-kernel-ref/src/line.rs`, `Line`, scalar and lane by lane. It uses `std` and
`holon_draw` only.

**Pins.** The example `pin_line` writes four files. They are git-ignored, and their digests are in `pins_line.sha256`:

| file | bytes |
|---|---|
| `pins_line.json` | 1,202,860 |
| `pins_line_marks.bin` | 76,156,340 |
| `pins_line_cells.bin` | 674,267,136 |
| `pins_line_tail.bin` | 102,755,328 |

COPIES' pins were written again by `pin_copies` for G-LN2. All four match the digests committed in
`pins_copies.sha256`.

**Gates and plants.** Gates: `node gate_line.mjs`. Plants: `node plants_line.mjs`. Referee tests: `cargo test -p
holon-kernel-ref --test line_ref`, 3 of 3 passing, and `--lib line::`, 2 of 2 passing.

## The result

The kernel carries `Read.lean`'s law on an empty mirror: along the line kept, across it multiplied by the read's
keep, and the count kept. The worst error over 360 reads is `2.2e-15`. The step under the read runs backward within
`1.1e-16`. Two reads are one read of the summed angle within `4.2e-17`. A read on one copy leaves the other two in
every bit.

At the scene's strength `u = 1/8` about `z`, the kernel's own numbers are:
- along the line: `0.285714` before the read and `0.285714` after;
- across: `0.958315` before and `0.842183` after;
- the keep is `0.878817 = 3713 / 4225`;
- the turned share is `0.061 = 256 / 4225`.

The hand-written module equals the referee in every bit on every call of the 48 pinned scripts. All ten gates are
GREEN. Every plant turns every gate it names RED.

| gate | number | verdict |
|---|---|---|
| G-LN0 the build | the validator accepts with relaxed SIMD, bulk memory, threads and reference types off; 0 imports; 464 pages, fixed; the 20 exports of section 2 exactly; 67 distinct instructions, none outside G-C0's census; 19 shuffles, each the keep or the swap | GREEN |
| G-LN1 the referee in every bit | 554 calls of 48 scripts (`cp_init` 48, `cp_frame` 147, `cp_back` 39, `cp_set_read` 48, `ln_set_line` 36, `ln_now` 52, `ln_clear` 107, and the style, paint, budget and marks calls), 0 differing. The comparison takes in the result, header, BLOCKS, LOG, the LINE block, OUT, STYLE, PAINT, the mark records, `cp_digest`, the eight cell digests, and `cp_out` at `k = -1` to `64`. After each script's last call: CELLS whole, 48 of 48 equal; MARKS whole, 48 of 48; the gaps zero in 48 of 48 | GREEN |
| G-LN2 the fork is COPIES with no line read | COPIES' 48 pinned scripts, 506 calls, 0 differing in every pinned byte, CELLS and MARKS whole included | GREEN |
| G-LN3 the read's law on an empty mirror | 360 reads: `t` 0 to 9, 3 copies, 3 axes, `u` in 0.125, 0.37, 1.0 and 1.7, each after `ln_clear`. Along: worst `1.17e-15`. Across: worst `1.03e-15` from `e` times before. Count: worst `2.22e-15`. The bar is `2e-12` for all three | GREEN |
| G-LN4 the step runs backward | 360 reads undone by `ln_now(c, -u, a)`: the copy's two lanes worst `1.11e-16` from before (bar `2.5e-15`); the count through the back step worst `2.22e-15` (bar `2e-12`) | GREEN |
| G-LN5 one copy only | on the 360 reads, the other two copies equal their values before in every bit. On the beat-end stream, 54 copy comparisons equal the unread run in every bit, and each copy is lit | GREEN |
| G-LN6 the summed angle | 36 cases (4 pairs, 3 axes, 3 copies) from start 4 at frame 3, after `ln_clear`: worst `4.16e-17` (bar `5e-15`) | GREEN |
| G-LN7 the clear | 6 clears, on start 4 and on three lit mirrors at frame 2: lane 1 is `+0.0` in bits; lane 0 and the other copies are their values before, in every bit | GREEN |
| G-LN8 the scene's stream | `LINE_U = 0.125` and `LINE_AXIS = 2`, read from `mesh.rs`. Before: along `0.285714`, across `0.958315`. After: along `0.285714`, across `0.842183`. Worst `2.22e-16` (bar `2e-12`). Keep `0.878817` | GREEN |
| G-LN9 back from the log | 3 axes, a line read on copy 0 for three beats, then nine frames back: every real of both lanes of every copy worst `2.22e-16` from its start (bar `1e-13`) | GREEN |

Plants. The unplanted control is GREEN on G-LN0 to G-LN9.

| plant | gate | number |
|---|---|---|
| P-LN0, a 21st export | G-LN0 RED | 21 exports, `ln_extra` extra |
| P-LN1, one byte of a pinned mark record flipped | G-LN1 RED | 4 calls differing |
| P-LN1b, the `y` row's `R_d'` with `-` for `+` | G-LN1 and G-LN3 RED | 769 calls differing; 240 reads failing |
| P-LN2, `by` with its sign flipped | G-LN1 RED | 970 calls differing (amendment 2) |
| P-LN2b, `cp_set_read` stores `lax <- 3` | G-LN2 RED | 2,191 calls differing |
| P-LN3, the plain row in `ln_now` | G-LN3 RED | 720 reads failing; across off by up to 1.50 |
| P-LN4, the mirror's rows with `s` sign-flipped | G-LN4 RED | 630 failing; back off by up to 1.50 |
| P-LN5, the read on copy `(c + 1) mod 3` | G-LN5 RED | 360 failing |
| P-LN6, `ss <- 1.5 ss` | G-LN6 and G-LN3 RED | 36 failing, worst `0.188`; 770 failing |
| P-LN7, `ln_clear` also zeroes lane 0's `d_im` | G-LN7 RED | 6 failing |
| P-LN8, the scene sends `u = 0.25` | G-LN8 RED | across after `0.533871` against `0.842183`, keep `0.557093` |
| P-LN9, `cp_back` reads the plain row | G-LN9 RED | worst `0.543` from the start |

**One check beyond the stake.** G-LN5's beat-end clause also requires the read copy itself to differ from the unread
run from frame 3. This keeps the clause from passing on a read that was never made. It is GREEN.

## The scene

Scene 3, "what a read does", runs on slot 7 in this order:
- `cp_init(4)`;
- at beat 1, `ln_clear(0)`;
- 0.3 s later, `ln_now(0, 0.125, 2)`;
- then nine frames of travel.

On the page every one of its 720 frames is drawn from the kernel's bytes, with the digest equal to the referee's.
The live line reads "along kept 1.000 · across kept 0.879 · turned 0.061".

The white part is visible on a phone at the scene's strength at every beat after the read. So it is drawn on the
tiles' common brightness and needs no scale of its own.
