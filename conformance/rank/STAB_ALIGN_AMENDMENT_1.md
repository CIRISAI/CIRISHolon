# STAB-ALIGN Amendment 1 — the header items the frozen preregistration omitted

*Dated 2026-11-29. This amendment supplies header items (a witness statement, a misfit
citation, and the carrier and sector of each plant) that `STAB_ALIGN_PREREG.md` (frozen
2026-11-29, `f13e617`) omitted. It was written after the campaign's results (`fe179e0`, `45177ca`)
and alters nothing in them: no stake, bar, kill, plant, state, scope or outcome of the
preregistration is changed, and no number in any run is re-read. Where the record shows a
plant weaker than the frozen text implies, that is stated below as a finding and is not
changed here.*

- `witness: none (the claim is a finite exact-integer enumeration, and no theorem in lean/CIRISHolon/ instantiates stabilizer alignment of a Boolean phase state; the cross-check that exists is stab_align_verify_independent.py, a second implementation with zero shared code, which is evidence and not a Lean witness, and by its own text it covers n = 4 and n = 5 only, at r = 0 and r = 1 plus an independent exact stabilizer fidelity at n = 5, so the alignment inequality at r >= 2 and every n = 6 orbit rest on stab_align_exact.cpp alone)`
- `misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-DEVICE-CLASS`
  - `M-PLANT-OBS`: the freeze names plants SA-1 and SA-2 and a pre-computed n = 3 plant; each was re-derived for the n >= 4 kernel and fires on that instrument's own carrier (the exact subgroup count and the exact rational fidelity), but the plants named in the freeze are all stabilizer-aligned, so none of them can observe a violation (finding 1).
  - `M-PLANT-SECTOR`: stated in the section below, after the fact; the freeze did not state it.
  - `M-DEVICE-CLASS`: the freeze prices n = 7 on a GPU. The recorded campaign is the exact CPU integer kernel (n <= 6), whose arithmetic is integer and bit-exact, so no device-class question arises for the banked results; the n = 7 GPU rung of the frozen scope is not in the record, and if it is run its integer exactness must be shown across the device and the CPU before it is cited.

## Plants: carrier and sector, read from `stab_align_exact.cpp`

The carrier of every plant is the exact integer table of Pauli expectation values `e(P)` of the
state, run through the same enumeration of isotropic subgroups and signs (`run_rank_r`,
`check_state`) that the targets use.

- **SA-1, `|+>^n` (n = 4, 5, 6):** carrier is the all-plus state's expectation table. The
  sector it is nonzero in is the full-rank sector `r = n`, where it must return `F = 1` and
  the exact subgroup count; the count check is a kill in `check_state` for every state.
  It is not nonzero in the violation sector (an overlap above `2^(k/2) F`): it is a
  stabilizer state, aligned by construction.
- **SA-2, `|CCZ> x |+>^(n-3)` (n = 4) and `x0x1x2` (n = 5, 6):** carrier is a three-qubit
  cubic orbit times stabilizer qubits. It is nonzero in the sector the nonzero cubic
  expectations occupy, and is required to read `F = 9/16` with zero violations. It is aligned
  by theorem (BBCCGH), so its violation sector is also empty.
- **SA-NEG (the n = 3 mutation plant):** not in the frozen text; committed afterwards in
  `45177ca`. Carrier is `|CCZ>` at n = 3 with the `2^(k/2)` rank factor removed. It is
  nonzero in the violation sector (it must flag MISALIGNED, and the program exits 1 if it
  does not), and it is the only plant of the C++ instrument that is.
- **Independent verifier's mutation check:** in the Python verifier the same mutation is
  applied at n = 4 at `r = 1` for states with `F < 0.999`.

## Findings, recorded and not changed

1. **The violation detector is never fired at n >= 4 by a plant in the C++ instrument.** The
   campaign's claim is that no state in scope has an overlap above the bound. A plant for that
   claim must live in the violation sector. SA-1 and SA-2 cannot, being aligned states; SA-NEG
   does, but only at n = 3, and it was added after the freeze. The detector's behaviour at
   n = 4 to 6 is therefore evidenced only by the Python verifier's r = 1 mutation at n = 4 and
   by the shared code path. The n >= 4 "ALIGNED" verdicts are as strong as that evidence and no
   stronger; this is `M-PLANT-SECTOR`'s shape and a carrier that would close the gap (a
   known-misaligned or mutated state at n = 4 to 6, through the full r range) is owed.
2. **Scope as run versus scope as frozen.** The frozen scope is n = 4 to 7; `main` in
   `stab_align_exact.cpp` stops at n = 6, and no n = 7 run is in the record.
