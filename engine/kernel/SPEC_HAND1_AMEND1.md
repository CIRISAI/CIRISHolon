# SPEC_HAND1, amendment 1: HAND-1 moves above the lanes, from page 499 to page 1785

2026-12-13. Committed alone, before any fragment or script moves. Tower item B6, under the lead's ruling of
2026-12-13 (route (c) of `LANDING_INVENTORY.md`, section 2).

**Why.** Section 2 gave HAND-1 page 499 (`$HEADH1 = 0x1F30000`), the page above L2's 497 and 498. On their branches,
S1X lane M (`$HEADX = 0x1F30000`, `SPEC_S1X.md` section 3) and WC (`$HEADWC = 0x1F30000`, `SPEC_WC.md` section 4) take
the same page. Joined into one module, two tiers would claim the same bytes (WAT_STYLE rule A2). The S1X family
stacks to page 1783 (lane W on 1206 to 1783), and B2X takes page 1784. HAND-1 is one self-contained page whose
certificate on main is host-side only. Moving it keeps every S1X, TS and lane-W fragment byte-identical.

**The new place.**
- HAND-1 takes page 1785: `$HEADH1 = 0x6F90000`, bytes `0x6F90000` to `0x6F9FFFF`.
- Every address of section 2 and of `SPEC_HAND1_READ.md` section 2 moves up by `0x5060000` (1,286 pages). The
  offsets from `$HEADH1` are unchanged: `H1_IN` at `0x6F90000`, `H1_OUT` at `0x6F90100`, `H1_STATUS` at `0x6F90180`,
  and the rest as listed.
- The memory declaration in `src/00_memory.wat` becomes `(memory (export "memory") 1786 1786)`. The page-count
  lines of the earlier tiers' gates and plants move with it, as at every join.

**What changes, and nothing else.**
- Each absolute address in `src/d0_hand1.wat` (82 occurrences of `0x1F3....`) becomes `0x6F9....`, with the same
  low four hex digits.
- One check in `gate_hand1.mjs`, line 42, becomes `IN === 0x6F90000 && OUT === 0x6F90100`.
- No operation, order of operations or constant other than an address changes. HAND-1's referee
  (`holon-kernel-ref` `hand1.rs`) holds no address and does not change.

**The gate.** After the move, `gate_hand1.mjs` is read on the joined `kernel.wasm` at its 65,536 points, bit for bit
against the unchanged `pins_hand1.json`. Its plants (`plants_hand1.sh`) are caught, and `gate_hand1_read.mjs` is
green. The records go in `conformance/unify/hand1_runs/KERNEL_MOVE_LOG.md`.

**The forks.** `kernel_h5.wasm` (`3cb5be4c`), `kernel_h5e.wasm` (`fce15ab3`) and `kernel_read.wasm` (`519ce282`) are
certified modules built from `src/` at their fork. They keep their bytes. Their build scripts take the fragments
from the fork's own frozen base, so each rebuilds byte for byte after this move. The certified kernels the records
cite are kept by digest in `engine/kernel/certified/`.
