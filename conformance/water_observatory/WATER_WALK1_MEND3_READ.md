# WATER-WALK-1: the read of mend 3

Read: `conformance/water_observatory/WATER_WALK1_PREREG.md` at `057f51de1`, against the NOT YET of
`WATER_WALK1_MEND2_READ.md` (`2de635917`). The stake was not edited. The diff from `ed348ef7f` touches the stake's
text (sections 3e, 5, 6, 8, 15, 18, the title and status lines) and no block except the status; the `prereview` blocks
carry no changed number.

## The audit tools, last lines

```
python3 Audit/prereview_check.py conformance/water_observatory/WATER_WALK1_PREREG.md
PASSED   WATER_WALK1_PREREG.md  (its own arithmetic is consistent; this is not a review)
python3 Audit/prereg_audit.py conformance/water_observatory/WATER_WALK1_PREREG.md
ADMITTED WATER_WALK1_PREREG.md
```

## M1, RESOLVED

- **G3 reaches every box D2 reads.** Section 6's G3 compares the WebAssembly kernel, the Rust referee and the WGSL
  layout on `64^3` on every arm and on `128^3` on IND and COH; section 5 adds that G6 ties each reduced box to
  `128^3` and G3 ties `128^3` to the three implementations. Line D2 reads only IND and COH, so the arms D2 uses are
  covered.
- **Plant (c) can convict G3.** It takes the WGSL site index modulo 64 along one axis on `128^3`. The staked starts
  include plane waves along that axis, whose value at a site past 64 differs from the unwrapped run (a wave of period
  128 aliases onto period 64), so the bytes differ and G3 reads red; the plant is nonzero in the sites past 64 on that
  axis, as its column says. Plants (a) and (b) run on both grids.
- **Section 8's sizes recompute.** A site holds four binary64 numbers: 32 bytes; `64^3` is 8 MiB a buffer, `128^3`
  (2,097,152 sites) 64 MiB, the pair 128 MiB; CARRY's ten numbers, 80 bytes, make 20 MiB on `64^3`. The pair is 2,048
  pages of 65,536 bytes, with the header 2,049, under 5,788 (`engine/kernel/SPEC_S1X_AMEND9.md` line 147,
  `(memory 5788 5788)`; its section "Sizes" gives `127^3 = 2,048,383` sites a buffer). `engine/kernel/src/00_memory.wat`
  and `engine/kernel/wgsl/host.mjs` exist, and the host requests the adapter's own `maxStorageBufferBindingSize`.
  WebGPU's defaults (128 MiB a storage binding, 256 MiB a buffer) hold a 64 MiB buffer. `128^3 / 64 = 32,768`
  workgroups, under 65,535.

## N3, RESOLVED

3e now names the `k^10` and `k^8` carries the conservative choice and prints the measured exponents (`8.4` IND, `8.2`
COH between box sizes 96 and 64) and the bound's excess, `1.9` (IND) and `2.0` (COH) times the miss at `2 pi/64`. I
recomputed both ratios: IND's miss at `2 pi/64` is `7.2e-8` against the bound `1.365e-7` (`1.9`); COH's is `4.3e-9`
against `8.73e-9` (`2.0`).

## New faults

None found. No hedge word, hand-set bar, region edge off a cell edge, unconvicting plant or second branch was added; both
audits pass and every `prereview` number is as read in mend 2.

## Verdict

M1 and N3 are resolved, and nothing in the mend breaks a gate, a bar or a branch.

FREEZE
