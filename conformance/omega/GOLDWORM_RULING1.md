# GoldWorm lane, ruling 1: GW0's symbol clause reads "at most once"

COMMITTED 2026-12-09, alone, by the lead session, after lane GW's step 1 ran (`fe0e288c`) and before any rerun of GW0. It is
reported to the research lead, who may overrule it. **No pin, digest row, bar or outcome of `SPEC_GOLDWORM.md` moves.**

witness: none (a ruling on one clause of a provenance gate; it states no Lean claim and moves no read).

misfits: M-CONTROL-CANNOT-FAIL, M-PLANT-OBS, M-PLANT-SECTOR.

## What was already seen

Step 1's gates (`engine/kernel/gate_gw/STEP1_RECORD.md`): GW-SM, GW2 and GW-RD EXACT (0 of 36,864 keys, 0 of 991,232 logits,
0 of 6,656 norm inputs and 0 of 4,096 width-3 axes differing). GW0: every digest row and the six-line diff equal, and RED on
one clause only: the four `#[no_mangle]` functions of RATCHET's crate (`core_buf`, `init`, `reset`, `step`) are defined 0
times in `gategw_ref`, `gwcore` and `pingw`, because no referee code references them and the linker drops them.

## The clause and the fault

`SPEC_GOLDWORM.md`, section 7: "Its four `#[no_mangle]` symbols (`core_buf`, `init`, `reset`, `step`) enter every binary
that links the referee; GW0 checks each is present once in each referee example (`nm`)." The first half is a statement
about the linker that is false for these binaries. What the check guards is a second definition of a C symbol, which would
let a binary run code other than the bound crate's. Zero definitions cannot do that: the referee calls the crate's Rust
functions, which GW0's digest rows bind.

## The ruling

1. GW0's symbol clause reads: each of the four symbols is defined **at most once** in each referee example, and the count
   found (0 or 1) is printed per symbol and per binary.
2. Its plant: a referee example linked with a second definition of one of the four symbols (`step`). Nonzero in: that symbol's
   definitions in that binary, two where at most one is allowed. GW0 must turn RED on the clause and name the symbol and the
   binary. The plant's build is made before GW0's rerun; if the linker refuses the duplicate outright, that refusal is the
   conviction and its message is recorded.
3. GW0 is run again under this reading and must be green on every row before step 2 counts as certified on it.
