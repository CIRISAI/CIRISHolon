# SPEC_HAND8_MASS amendment 1: P-M0 rides in the form word, so every refusal pin stays byte for byte

Committed alone, before the referee's code is committed. It changes section 1's plant bits and nothing else.

**Seen.** Building the referee to section 1 as written: `pins_h5e.json` regenerated at `f = 0` differs in its refusal
rows, because `h5e_set` with `plants = 256` (`0x100`) is refused by the certified kernel and section 1 makes it
accepted; G-M0 (iii) requires the pins byte for byte. `pins_hand5.json` at `f = 0` is byte for byte.

**The change.** The plant masks of both instruments stay as certified (`H5_IN.plants` bits 0 to 5; `h5e_set`
`(plants & ~0xff) == 0`). P-M0 is bit `0x100` of the form word itself: the accepted form words are `0`, `3`, `5`,
`3 | 0x100`, `5 | 0x100`; any other is refused. The form is `word & 0xff`; P-M0 is on when `word & 0x100` is set.
Light: the word at `H5_IN` offset `0x40`. Electron: `h5e_form(word)`, stored at `0x014`. Section 4's P-M0 is this bit.

**What it gives.** With the referee built to this (`holon_kernel_ref::hand5`, `h5e`, `mass8`), `pins_hand5.json` and
`pins_h5e.json` regenerated at `f = 0` are byte for byte the committed pins (no difference in either file).

misfits: M-PLANT-OBS (P-M0 keeps its failing number; only where its bit lives changes)

witness: `CIRISHolon.ReadLeak.hop_keep`
