## Reading (by hand; appended from `conformance/m1/CHAIN_LEDGER_READING.md`)

- **The code's counts equal the hand audit's at every entry point**: `contact_end_to_end` 16, `end_to_end_forced` 0,
  `end_to_end_ruled` 7, `end_to_end` 33 (`Ruled` 7, `Measured` 10, `EngineRead` 12, `Owed` 4), `link_gauge_group` 0,
  `short_chain` 11 (`Rows` 4, `Ruled` 7), `rca_end_to_end` 10; 77 binder-hypotheses over the seven entry points, 58 distinct.
- **"104 with 3 owed" against "104 with 7 owed".** The two numbers count different things, and the code settles the one
  that is a count. The page's "3 by `Owed m e`" counts its rows carried by the structure `Owed` (rows 47, 59, 93); the
  code gives `Owed` **4** `Prop` fields: `weak_light`, `m1_link`, `last_write_whole` and `share_range`, the fourth on no
  row of the page (`EndToEnd.lean:478`). The audit's "7 owed" is its verdict on rows 14, 15, 47, 55, 59, 63, 93 (a
  derivation owed); a verdict is not a binder, and no count of binders decides it. The page's 104 are hypotheses of the
  theorems the chain uses, not binders of the entry points, so the code does not recount them; it matches the carried
  fields one to one.
- **Two `end_to_end` hypotheses are on no row of the page**: `Measured.rhoQ_pos` and `Owed.share_range`, the audit's two.
  `short_chain`'s four `Rows` values and all 26 hypotheses of `rca_end_to_end` and `contact_end_to_end` (8 shared) are on
  no row, and those three entry points are no `witness:` line of the page, as the audit found.
- **Three names on the page are not in the code**: `Owed.electron_kept`, `Owed.nu_rule` and `Measured.m1`. Each stands in
  a history paragraph of the page (rebound 2026-12-14, `END_TO_END.md:247-251`; the hardening of 2026-12-15, `:465`)
  that says the field was removed or split; `END_TO_END.md:251` still reads "the rule times `Measured.m1`" in the
  present tense, where the code's field is `Owed.m1` with `Owed.m1_link`.
- **The page's carried counts are row counts, the code's are field counts**: `Ruled` 10 rows on 7 fields; `Measured`
  7 rows on 9 of its 10 `Prop` fields (`rhoQ_pos` on none); `EngineRead` 12 rows (R1 to R12) on 12 fields.
