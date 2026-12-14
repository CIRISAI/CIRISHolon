# SPEC_S1X amendment 8, amendment 1: XW2 (0)'s reprint of FRAME_JOIN1_RUN.txt, the J2 (b) line

Committed alone, 2026-12-09, before XW2 (0) is run as a gate, after the first reprint was seen. Amendment 8 (`cc49ef9e`) stands
in every line this file does not replace.

misfits: M-PROVENANCE-OVERREACH, M-STALE-INSTRUMENT.
- **M-PROVENANCE-OVERREACH, M-STALE-INSTRUMENT.** The record and the frozen code are named at their commits; the one line that
  differs is traced to the commit that changed the code that prints it.

witness: none (a correction of a byte-comparison's scope; no Lean claim)

## What was seen

The frozen crate 4 was built (`grace-sched` job `084803-c0a9ce`) and its `frame_join` run once (`084815-0eeeee`, 38 s). Filtered as
amendment 8 section 1 says (empty lines and lines beginning `===` removed), it printed 46 lines against the record's 46
(`git show d37bc2cd:conformance/omega/FRAME_JOIN1_RUN.txt`, the lines from `N_meas` to `primary:`). **45 lines are equal byte for
byte**, every root line, every upper-bound line and every band line of the seven rows among them. Line 42 differs in one number:

```
record:  (b) masses NO [...] meV; S_NO = 61.360 meV < 64.2 : true; S_IO = 102.765 meV > 64.2 : true
reprint: (b) masses NO [...] meV; S_NO = 61.360 meV < 64.2 : true; S_IO = 101.264 meV > 64.2 : true
```

`S_IO` is `holon_closure::frame::neutrino_sum_mev(.., Ordering::Inverted)`. Commit `e9d95e79` (2026-11-30, after the record's
`d37bc2cd`) moved the inverted ordering to the PDG convention (`m2^2 = m3^2 + |Dm^2_32|`, `m1^2 = m2^2 - Dm^2_21`: 101.26 meV, was
102.77), and its message records that "the run log keeps its printed value, explained at the end" of `FRAME_JOIN1_RESULTS.md`. The
frozen crate 1 holds `frame.rs` at `8f96b5c4`, after that commit. No function lane W carries, and no number of either stake, is in
that line.

## The change

XW2 (0) compares the filtered reprint with the record byte for byte on every line except the J2 (b) line, which is compared with
the text `S_IO = <number> meV` masked on both sides; the masked lines must be equal, and the two `S_IO` values are printed
(`102.765` in the record, the frozen code's value in the reprint). Nothing else in XW2 (0), and nothing in any other gate, changes.
