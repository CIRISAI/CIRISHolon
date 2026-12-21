# WATER-WALK-1: the read of mend 2

Read: `conformance/water_observatory/WATER_WALK1_PREREG.md` at `ed348ef7f` (mend 2), against the NOT YET of
`WATER_WALK1_MEND1_READ.md` (`ffc33ff19`). The stake was not edited. Scratch: Node `.mjs` in the reviewer's scratchpad,
not banked.

## The audit tools, last lines

```
python3 Audit/prereview_check.py conformance/water_observatory/WATER_WALK1_PREREG.md
PASSED   WATER_WALK1_PREREG.md  (its own arithmetic is consistent; this is not a review)
    note: branches: 4 outcomes enumerated over 2 readings; the outcome space is the draft's own declaration and was not checked against its prose
python3 Audit/prereg_audit.py conformance/water_observatory/WATER_WALK1_PREREG.md
ADMITTED WATER_WALK1_PREREG.md
```

## N1, RESOLVED

Line D2 is now staked on each arm's long-wave law, and the prose (section 5, "Line D2") quotes the block's edges.

- **The laws.** COH: a least-squares fit of `ratio - sqrt(67/40)` on `a k^4 + b k^6` over box sizes 192 to 768 gives
  `a = 0.0770075`, `b = 0.1050` (draft `0.0770070225`, `0.105616585`), and the law's value at `2 pi/64` is
  `1.2942251583` and at `2 pi/128` `1.2942183591` (draft `1.2942251588`, `1.2942183591`). IND: my solver loses
  accuracy above box size about 400 (rounding of `3e-8` against a `k^4` departure of `1e-8`); on box sizes 112 to 384
  with a `k^8` term the law at `2 pi/128` is `1.0000030787` (draft `1.0000030787`), and at 192 and 256 the draft's law
  gives `6.048e-7` and `1.9102e-7` against my measured `6.0485e-7` and `1.9103e-7`. The law's miss at box size 96:
  `2.7e-9` (mine) against `2.37e-9` (draft).
- **The staked wavevectors.** The measured ratios at `2 pi/64` (IND `1.0000507801`, COH `1.2942251545`) lie inside the
  block's cells (IND `[1.00005057195, 1.00005084500]`, COH `[1.29422515007, 1.29422516754]`); the IND miss from the
  law is `7.2e-8`, inside the truncation bound `1.365e-7`. The bound is the miss at box size 96 carried as `k^10`; the
  misses scale as `k^8.4`, so the bound is `1.9` times the actual miss.
- **The edges.** ALIKE and UNEVEN edges at both wavevectors equal cell edge minus or plus the margin (`2^-24`,
  `2^-23`), to the printed digits, with the margins above the rounding bounds `4.57e-8` and `9.07e-8` (the bound scales
  as `1/k`).
- **D2 can fail for each arm.** IND is ALIKE only inside a `3e-7`-wide cell around its law; a value of `1.0000000` (a
  perfectly isotropic read) or any other lands BETWEEN and D2-OTHER-I fires. COH reads UNEVEN only in its law's cell; a
  COH read near `1` is ALIKE and fires D2-NOCOST. Neither verdict holds by the edge's definition any more: the edge
  comes from fits on boxes the stake does not read.
- **One branch fires.** The block declares `first_match`, an ordered list the tool supports (`Audit/prereview_check.py`
  line 42); the five answers are ordered VOID, COST, NOCOST, OTHER-C, OTHER-I, the last a catch-all, and the prose gives
  the same order. The tool enumerates the outcomes and each enters one branch.
- **The plants** land in the regions their rows name: P-D2I1 and P-D2I2 in UNEVEN, P-D2C1 and P-D2C2 in ALIKE, each at
  least the margin from the nearest edge.

## N2, RESOLVED

Every entry with a DOI resolves on Crossref to the named work (26 DOIs, checked in the read of mend 1); Zhou's
`10.1007/978-3-662-08276-8` resolves to "Lattice Boltzmann Methods for Shallow Water Flows", Zhou, 2004, Springer. The
four without a DOI are cited by edition and page (Airy, Encyclopaedia Metropolitana, pp. 241-396, agrees with my
record; the pages of Chapman and Cowling, Lamb and Braginskii were not checked here).

## CARRY's grid, RESOLVED

Over the octant grid `(pi/12)(i, j, k)`, 2,196 points, origin excluded, CARRY's largest `|lambda|` is `0.8915199` at
`(0, 0, 1)` (draft `0.89152`); my solver converged at 2,187 of the 2,196 points and the largest value sits at the
smallest `k`. The sentence names the limit at `k -> 0`.

## New findings in mend 2

**M1 (MEND).** Line D2 reads at `k = 2 pi/128` on boxes up to `128^3`, and the gates that tie the three implementations
do not reach that size. G3 (section 6) checks the WebAssembly kernel, the Rust referee and the WGSL layout for
identical bytes "on `64^3`"; G6 ties each reduced box to the `128^3` run, which G3 never compares across the three. Section 8
sizes the GPU buffers at "8 MiB each", the `64^3` figure (`128^3` needs `64 MiB`). A size-dependent fault in the WGSL
indexing at `128^3` reads as a D2 value. Fix: G3 over `128^3` as well as `64^3` with its plant, and the buffer size in
section 8.

**N3 (NOTE).** The truncation bound carries the miss at box size 96 as `k^10`, an extrapolation, not a proved bound; the
measured exponent is `8.4`, so the bound exceeds the actual miss at `2 pi/64` by a factor `1.9`.
. The sentence in 3e calls it "bounds the law's truncation".

No bar set by hand, region edge off a cell edge, unconvicting plant, overlapping branch or hedge word was found.

## Verdict

N1 and N2 and CARRY's grid are resolved and every number rechecked reproduced. M1 is one sentence in G3 and one in
section 8.

NOT YET: extend G3 (and its plant) to the `128^3` runs of line D2, and correct section 8's buffer size.
