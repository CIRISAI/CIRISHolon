# WAT_STYLE: how a kernel fragment is written and documented

The kernel is hand-written WebAssembly text (WAT), fragments in `engine/kernel/src/*.wat` concatenated by `build.sh`
inside one `(module ...)`. Rust is the bit-for-bit referee. This standard says how a fragment is laid out and
commented so that a reader can say what each line does, why it is there, and how it relates to the frame: the walk
(cells, frames, one cell per frame), the travel and the read, the beat of three frames.

Two fragments were rewritten to this standard first, comments only: `src/10_walk.wat` (the walk) and
`src/a0_read1r.wat` (the beat and the read). The kernel built from them is byte-identical to the kernel built from the
fragments as they were (`docproof/`). Copy their shape.

Each rule has an id. A reviewer checks a fragment rule by rule and writes the ids it fails.

## 1. The fragment header (rule H)

Every hand-written fragment opens with this block. Every field is filled; a field that does not apply says `none`.

```
;; =====================================================================================================
;; <file>.wat -- tier <id>, <what it is in five words>.
;; =====================================================================================================
;;
;; WHAT IT IS (the frame's words).
;;   Two to five sentences a reader with no physics can say back. Cells, frames, arrows, waves, the
;;   travel, the read, the beat. No symbols.
;;
;; WHY IT EXISTS.
;;   The question it answers; the campaign (number and stake file) or rung that needs it; the gates
;;   that read it.
;;
;; LADDER AND STRAIGHT LINE.
;;   Rung <n>, "<name>" (engine/crates/holon-draw-ladder/src/story.rs), the sentence it computes; and
;;   which fragment or crate draws that rung's live scene, if not this one. Straight line step(s) <n>.
;;
;; LEAN.
;;   <file>.lean, `<theorem>`: what it proves, in one line, and which function here computes it.
;;
;; SPEC.    <SPEC file> section(s) <n>.
;; REFEREE. <crate path>, `<Type::fn>` per exported function. Bit for bit.
;;
;; MEMORY IT OWNS (bases are globals of 00_memory.wat).
;;   $<GLOBAL> <base>, <count> x <bytes>: <layout>. One line per region; header fields by offset.
;;   Memory read but owned by another fragment, named with its owner.
;;
;; CALLS.     functions of other fragments, by name, and globals read.
;; CALLED BY. other fragments that call into this one.
;; EXPORTS.   export names.
;; CERTIFIED. the results file, pins and their digest file, the gate and plants scripts.
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK.
;;   The order of floating-point operations, the order of every sum, anything else the gates compare.
;;
;; CONSTANTS.  (rule C) every constant of the fragment that is not a named global.
;; =====================================================================================================
```

A generated fragment has rule G's one-line header instead.

## 2. The function comment (rule F)

Every `func` is preceded by a comment in this shape, the name first:

```
;; $name(p1, p2) -> type: what it computes, in the frame's words (SPEC <file> <section>, step <n>;
;; referee `<Type::fn>`).
;;   p1: meaning, unit, range.        (one line per parameter)
;; Result: meaning, unit.  Reads: regions and header fields.  Writes: regions and header fields.
;; Must not break: the one property the gates depend on (an operation order, a sum order, the old
;; values held in locals, the field stored last).
```

Inside a body, a comment goes above each numbered SPEC step (`;; 1. read ...`), above each loop (what one pass
does), and above every step whose reason is not on its face. Where the line is the frame's own act, the comment
says so in capitals: `THE TRAVEL.`, `THE READ.`, `THE TURN.` A trailing `;;` on a store names the header field it
writes.

## 3. Rules

**C. Constants.**
- C1. A floating-point constant that is not exactly a short decimal (`0.5`, `2.0`, `255.0`) is written by its exact
  bits, `(f64.reinterpret_i64 (i64.const 0x...))` or a hex float `0x1.6a09e667f3bcdp-1`, never by a long decimal.
- C2. Beside it, once (at the global, or in the header's CONSTANTS): the decimal, what it is, its unit, its source
  (`N0 = bits 0x3FEBB67AE8584CAA = 0.8660254037844386, nearest sqrt(3)/2 = sin 60 deg: the read axis`).
- C3. A constant used in more than one function is a named immutable global. An integer that is a size or a count
  (`2404`, `98304`, `9600`) carries its derivation at first use (`601 cells x 32 bytes / 8`).

**A. Addresses.**
- A1. A function body names memory only through a named global (`(global.get $CELLS)`) plus an `offset=`; no literal
  address (`(i32.const 0x1E90000)`, `(i32.load (i32.const 56))`).
- A2. Every region base is a global in `00_memory.wat`, the one page map. A fragment does not define its own address
  globals.
- A3. A header field is reached as `offset=<field> (global.get $HEAD<tier>)` with a trailing comment naming the field.
  S0's header at address 0 is named `$HEAD0` when the kernel is next re-pinned.

**N. Names.**
- N1. Every function, export included, has a `$name`. Every name of a tier carries the tier's prefix (`r1_`, `w3_`,
  `h1_`); exports carry the same prefix. S0's bare names (`init`, `frame`) are the one exception on the record.
- N2. A name says what the thing is in the frame's words: `$step_fine` (one frame), `$reach_fine` (the front),
  `$r1_beat` (one beat). Locals name the quantity (`$rre`, `$delta`, `$e`), as the SPEC writes it.
- N3. A rename changes `kernel.wasm`: `wasm-tools parse` writes function, local and label names into the `name`
  custom section (12,070 bytes in today's build). A rename is a code change and is re-pinned like one.

**K. Control flow.**
- K1. Folded form throughout: `(f64.add (f64.mul a b) (f64.mul c d))`. The kernel uses it in every fragment. Why:
  a folded expression unfolds to its operands in text order and then its operator, so the nesting on the page is the
  order of evaluation, and an f64 expression reads as the SPEC's formula. One SPEC operation is one nesting level.
- K2. Every `block` and `loop` has a label, and every branch names its label (`br_if $done`), never a depth.
- K3. One loop shape per fragment: test at the top (`(block $done (loop $again (br_if $done ...) ... (br $again)))`)
  or at the bottom (`(loop $l ... (br_if $l ...))`). A bottom-tested loop says above it why it runs at least once.

**M. Numerics.**
- M1. Core f64, f32, i32, i64 only. No fused multiply-add, no SIMD or relaxed SIMD, no bulk memory, no threads, no
  reference types, no imports. `build.sh` enforces it (`wasm-tools validate --features=-simd,-relaxed-simd,
  -bulk-memory,-threads,-reference-types`, `imports=0`).
- M2. Every sum states its order where it is written: the index range, the direction, the start value
  (`from +0.0`), and the term's own grouping. Every product of more than two factors states its grouping.
- M3. Where carried state is computed from its own old value, the old values are held in locals and the comment
  says so.
- M4. Reliance on the specification's defaults is written down: locals start at zero; `f64.ne` treats `-0.0` as
  zero; `f64.min`/`f64.max` propagate NaN (Rust's `f64::min`/`max` do not, so a NaN on carried state is a gate
  failure, never a tie).

**G. Generated fragments.**
- G1. Line 1 is `;; generated by <crate> <examples/file.rs> (<example>): <what the table is>, <its formula>`.
- G2. Never edited by hand. The referee's gate regenerates it and fails on any difference; its digest is in the
  tier's `pins*.sha256`.

**D. Documentation changes.**
- D1. A change of comments and blank lines only is proved by building before and after with the same `build.sh` and
  showing equal `sha256` of the built kernel, and by diffing the fragments with comments stripped
  (`docproof/strip.mjs`).
- D2. A comment never contains code text, and no comment or blank line is put inside a span a plant matches. The
  plant scripts (`plants*.sh`, `plants*.mjs`) find exact strings of code and replace them; a comment that repeats an
  instruction is found first or counted twice, and the plant no longer plants. Describe code in words or name the
  function. Proved by `docproof/plantcheck.mjs` (every plant's old string occurs as often as before, and first in
  code) and by the tier's own plant script turning every named gate red on the documented tree.

## 4. Where the kernel stands, fragment by rule

The table is the kernel as it stood on main at `a0a76a5f`, before the documentation pass of 2026-12-13, from reading
`10_walk`, `60_walk3`, `a0_read1r`, `b0_loop1`, `d0_hand1` whole and the first 40 lines of the rest. After that pass
(`docproof/PROOF.txt`) every hand-written fragment meets H and F in its comments, 15 of 15 and 14 of 14; the rules that
are code (A1, A2, N, C1, C3) stand as the table has them until a fragment is next re-pinned. Y meets, n
fails, p meets in part, - does not apply. H counts the full header; the SPEC is named in every hand-written header.

| fragment | H | F (documented / funcs) | C | A1 (literal addresses) | A2 | N | K | M1 | M2 | G |
|---|---|---|---|---|---|---|---|---|---|---|
| 00_memory | p | - | p | - | Y | Y | - | Y | - | - |
| 10_walk | n | Y 8/8 | n | n 15 | Y | n | Y | Y | p | - |
| 20_acuity | n | Y 11/11 | n | n 29 | Y | n | Y | Y | n | - |
| 30_coarse | n | Y 3/3 | p | n 4 | Y | n | Y | Y | n | - |
| 40_marks | n | n 3/7 | n | n 10 | Y | n | Y | Y | n | - |
| 50_exact | n | n 0/4 | n | n 4 | Y | Y | Y | Y | n | - |
| 60_walk3 | n | n 16/18 | n | n 17 | Y | Y | Y | Y | p | - |
| 70_acuity3 | n | n 5/14 | n | n 37 | Y | Y | Y | Y | n | - |
| 80_exact3 | n | n 3/6 | n | n 4 | Y | Y | Y | Y | n | - |
| 90_links2 | n | n 6/23 | n | n 46 | Y | n | Y | Y | n | - |
| 95_nucleus3 | n | n 3/17 | n | n 43 | Y | n | Y | Y | n | - |
| 97_atom4 | n | n 15/58 | n | n 160 | Y | n | Y | Y | p | - |
| a0_read1r | n | n 8/16 | p | n 3 | Y | Y | Y | Y | Y | - |
| b0_loop1 | n | n 17/37 | Y | Y 0 | n | n | Y | Y | p | - |
| d0_hand1 | n | n 22/59 | n | Y 0 | n | n | Y | Y | p | - |
| 61, 62, 91, 96, 98, a1, b1 (generated) | - | - | Y | - | - | - | - | - | - | Y |

Counts of the 15 hand-written fragments (14 with functions): **H 0 of 15; F 3 of 14; C 1 of 15 (b0_loop1, by its
generated table) and 3 in part; A1 2 of 14; A2 13 of 15; N 6 of 15; K 14 of 14; M1 15 of 15; M2 1 of 14 and 6 in
part; G 7 of 7.** After the exemplars: `10_walk` and `a0_read1r` meet H, F, C2 and M2 in their comments; their A1
and N faults are code and stay until a re-pin.

What each failure is, in short:
- **H** No fragment names its Lean theorem, its ladder rung or its WHY. Referees are named in 10, 30 and 60 only.
- **C** Long decimals for exact constants (`d0_hand1` `$H1_PI` and the Gauss-Legendre nodes; `30_coarse` 10 of 23
  bit patterns with no comment; `97_atom4` 3 of 3); `N0`'s bits repeated inline five times in `a0_read1r`; counts with
  no derivation (`2404`, `9600`, `98304`, `213044`).
- **A1** S0's header is reached as `offset=N (i32.const 0)` from every early tier; `40_marks` and `50_exact` load
  `(i32.const 56)` and `(i32.const 72)` bare.
- **A2** `b0_loop1` (`$LS_OUT`, `$LM_*`) and `d0_hand1` (`$H1_*`, page 499) keep their page maps in the fragment;
  `d0_hand1`'s page 499 is claimed three ways across the forks (`conformance/kernel_spike/SPIKE_FINAL_KERNEL.md`
  section 2, on branch `kernel/final-spike`).
- **N** S0 bare names; `$walk_sum4` and `$fine_*` beside `$step_fine` in one fragment; anonymous exported functions in
  90 (9), 95 (14), 97 (23), b0 (8), d0 (9).
- **K** met everywhere: folded form, named labels, no numeric branch. Loop shapes are mixed within `10_walk` (top
  and bottom tests).
- **M2** Sums with no stated order: `10_walk` `$m2_fine` (before), `60_walk3` `$w3_m2_fine`, the totals of 20, 70,
  90 and 97.

## 5. What best practice for hand-written WAT is, and where it is written

Nothing here was fetched from the network. Every source below is from memory, to be opened at its source.

| practice | source |
|---|---|
| Folded instructions are sugar: `(op e1 ... en)` unfolds to `e1 ... en op`, so the text order is the evaluation order | WebAssembly Core Specification, chapter "Text Format", section "Folded Instructions" (from memory) |
| Symbolic identifiers `$name` for functions, locals, globals, labels; branches by label name | Core Specification, "Text Format", "Identifiers" and "Labels" / "Control Instructions" (from memory) |
| Comments: `;;` to end of line, `(; ... ;)` block comments, which nest; comments are whitespace to the parser | Core Specification, "Text Format", "Lexical Format", "Comments" (from memory) |
| Exact float literals: hex floats (`0x1.8p3`), `inf`, `nan:0x...`; decimal literals round to nearest | Core Specification, "Text Format", "Values", "Floating-Point" (from memory) |
| Float semantics are IEEE 754 round-to-nearest-even and deterministic, except NaN bit patterns | Core Specification, "Execution", "Numerics", "Floating-Point Operations" and its NaN propagation rule (from memory) |
| Core WebAssembly has no fused multiply-add; relaxed SIMD's `relaxed_madd` is allowed to fuse and is nondeterministic | Core Specification instruction index; the relaxed-SIMD proposal (from memory) |
| Locals are zero-initialised | Core Specification, "Execution", "Instructions", function invocation (from memory) |
| Validate with explicit feature flags; `parse`, `validate`, `print`, `objdump`, `strip` | `wasm-tools` documentation (`wasm-tools help validate`, `--features`) (from memory; the flags are those `build.sh` runs) |
| The `name` custom section carries function, local and label names; it is emitted by default and changes the binary on a rename | Core Specification, "Custom Sections", "Name Section"; `wasm-tools parse` and `wabt` `wat2wasm --debug-names` documentation (from memory; the 12,070-byte section is measured, `wasm-tools objdump`) |
| Round-trip checks: `wat2wasm` then `wasm2wat`, or `wasm-tools print`, give a canonical text for review of a change | `wabt` README and tool docs; `wasm-tools print` (from memory) |
| Natural alignment by default on loads and stores; `align=` only lowers the hint | Core Specification, "Text Format", "Memory Instructions" (from memory) |

The kernel's own practices, which the standard adds: bits for every exact constant (C1), the SPEC's operation order
as the contract (M2, M3), one page map (A2), a generated fragment never edited (G2), a comment change proved by digest
(D).
