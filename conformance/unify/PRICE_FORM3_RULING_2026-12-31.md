# PRICE-FORM-3: ruling of 2026-12-31 on the hypothesis of 2026-12-07

Ruled by the research lead, 2026-12-31: **the hypothesis of 2026-12-07 is not met on the frame's own cut.** The
question put to the lead, with the read's numbers and the proposed text in front of them, was whether they rule it so.
The answer was "Yes".

**The hypothesis**, ruled a hypothesis on 2026-12-07 after paper 4's blind review: the price's closed form is
`(16 ln 3 - 3) / (72 pi^2) = 0.0205144`, the coefficient of `ln 3` at `32/9`.

**The read** (`PRICE_FORM3_RESULTS.md`, stake frozen at `7e8293c9`): branch NOT-32/9. On the frame's own cut, on
light's first band, with the stencil's step and the node count taken to their limits on the certified kernel, the
coefficient is `3.555535723278` with error `2.33774e-8`: `1.98323e-5` under `32/9`, `848.353` times the error.

## What this changes

- **The number.** The coefficient moves from `32/9 = 3.5555556` to `3.5555357`, and the price at it from `0.0205144`
  to `0.0205143`, lower by `1.38e-7`. The price in the root documents moves from `0.0205139`, the sixth resolution of
  PRICE-FORM-1, to `0.0205143`.
- **The form.** The price is a computed number. Its closed form is a derivation owed under campaign 128, and no
  candidate is on record: the search of 2026-12-30 over 39 constants found none.
- **Three statements that stood on the form leave the root documents.** Step 12's "Ours is the only one with a short,
  exact formula for its number". The steelman's reading of `2^5 / 3^2` as "the count of the frame on which a word is
  read". The clause "and close on `-6.135808`" in the steelman's "What would end the frame", replaced by the read,
  `-6.1357743`, inside the window `-6.1360` to `-6.1356` that the same sentence sets.
- **The paper.** Conjecture 2.33 and Identification 3.5 of `papers/one_walk/one_walk.tex` name PRICE-FORM-2 as the
  registered computation and state the failure: the coefficient read lies more than twice its error from `32/9`.
  PRICE-FORM-3 reads the same integral on the same certified kernel, and its read is taken as that test's read. A
  third version of the paper is drafted for the research lead's review.

## What it does not change

- **The record.** PRICE-FORM-1 reads NOT-PINNED. PRICE-FORM-2 is frozen, its cells and its read owed. PRICE-FORM-3's
  stake, records and results stand as committed. The prediction in PRICE-FORM-3's stake, the research lead's, was
  IS-32/9.
- **The theorems.** The seven corners weigh `-32/9` (`KeptLeak.kept_W_one`), and the coefficient `2 / (9 pi^2)` and
  the form's arithmetic are proved (`EndToEndShort.coefficient`, `EndToEndShort.price_form`,
  `Locks.price_coefficient`). What is not met is naming that weight as the price's coefficient
  (`ShortChain2.Identifications.cornersArePriceCoefficient`).
- **The price as a number.** It is computed, alike on the three axes (`4.1e-11` apart in ratio on this read), with
  nothing in it that grows with the grid. The new value lies `4.0e-7` from the sixth resolution's, inside that
  resolution's own error of `5.9e-7`.
- **The fair table and the owed edges.** The score is 15 of 18, and row 1 reads "partly" before and after. The price's
  closed form stays one of the four owed edges.

## Owed, each a run

- The closed form of the coefficient `3.5555357`.
- The control cuts d6, d7 and d9 on this rule, a stake of their own.
- Where the kernel's sum at 32 nodes sits `7.4e-9` above the scratch exact-derivative sum at the same nodes. It is
  under the stake's floor `nu = 2e-8`.
