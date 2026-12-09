# FormalGen on paper 3 (the beat's thirds)

FormalGen read paper 3 and rebuilt the beat's thirds on its own. Its Lean certificate compiles, and its review against the paper found no discrepancy.
The rebuilt mechanism: each sub-step scores g = 1 - cos(n k), and each frame adds up its sub-steps' scores. Across the three cyclic copies each frame column sums to the whole-beat turn Phi.
So the share read after one frame is Phi / 3 Phi = 1/3, and after two frames 2 Phi / 3 Phi = 2/3, on the zone t in [-1/2, 1/2]^3 without the origin, where the certificate proves Phi > 0.

## The run

| item | value |
|---|---|
| tool | FormalGen (Lee Marom and Markus J. Buehler, arXiv 2611.41809), commit 84c9d2a5, Apache-2.0 |
| stage | `composition.run` only: reference, review, mathematical reference, composition, Lean check, proof repair, source review |
| source | `papers/3/beat_thirds.pdf` at origin/main ff2bc490 (blob 6d495b65, the same at d103a347), sha256 5c51e167...af9e |
| goal | State the mechanism by which the walk's three-frame beat carries exact thirds of the read, its inputs, and the response to derive: the share read after one and two frames of the beat. |
| model | `openai/gpt-6-astra` through OpenRouter, reasoning effort max, with a small adapter in place of FormalGen's OpenAI client |
| Lean | Lean 4.12.0 with mathlib v4.12.0 (FormalGen's own project, in `lean/`) |
| cost | 13.694 USD over 7 model calls (329,801 prompt tokens, 191,422 completion tokens); OpenRouter's reported cost |
| date | 2026-12-08 |

## Outcome

- Accepted on the first attempt: `result.json` reads `accepted: true`, `mathematics: passed`, `source_review: true`.
- Lean: 117 theorems and 176 declarations compile with zero errors, using only `propext`, `Classical.choice` and `Quot.sound`. The first generated proofs left 21 theorems unproved; FormalGen's repair agent closed them in two rounds, with every definition and theorem statement byte-for-byte unchanged.
- Main theorem: `candidate_equals_reference`. The eight-map composition (encode shifts, local turns, cycled frames, first frame, second frame, beat, read phase, orbit shares) equals the frozen reference on the certified domain.
- Corollary: `study/attempt_01/shares_are_thirds.lean` is the certificate with one theorem added, `shares_are_thirds`: on the certified domain the composed shares after one and two frames are exactly 1/3 and 2/3. Its proof is four lines from `defined_reference` and `candidate_equals_reference` (`field_simp`, `ring`), and it uses only the same three axioms.
- Both source reviews found zero issues: 10 of 10 relations, 14 of 14 pieces of evidence, 4 of 4 scales and 10 of 10 conditions supported.

## Files

| file | what |
|---|---|
| `study/attempt_01/certificate.lean` | the accepted Lean certificate (the second repair) |
| `study/attempt_01/shares_are_thirds.lean` | the certificate with the corollary `shares_are_thirds` added (the shares are 1/3 and 2/3) |
| `study/attempt_01/verification.json` | FormalGen's verification record: compiler output, axiom audit, repair record |
| `study/attempt_01/audit.json` | the review of the composition against the paper |
| `study/reference_audit.json` | the review of the physical reference against the paper |
| `study/attempt_01/reference.json` | the physical reference: relations, scales, conditions, quoted evidence |
| `study/attempt_01/mathematical_reference.json` | the typed mathematical reference, frozen before the composition |
| `study/attempt_01/candidate.json` | the composition: objects, maps, path, coverage |
| `study/attempt_01/composition_laws.pdf` | FormalGen's page of the composition's laws |
| `study/result.json`, `study/input.json` | the result and the run's inputs (goal, model, PDF hash) |
| `lean/` | FormalGen's Lean project files (`Static.lean`, `Dyn.lean`, `Prelude.lean`, lakefile, toolchain, manifest) and its licence |

The extracted PDF text (`sources.json`), the model call records (which carry the PDF) and the adapter's store are not kept here.

## Checking the certificate

Copy `lean/` to an empty directory, put `study/attempt_01/certificate.lean` beside it, and run from that directory:

```
lake exe cache get
lake build
lake env lean -s 65536 certificate.lean
```

The file ends with `#print axioms` for every declaration; each line lists only `propext`, `Classical.choice` and `Quot.sound`.
