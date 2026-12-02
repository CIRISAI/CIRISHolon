# S3 results: the nucleus, on a DECLARED table

Stake: `engine/SCAFFOLD.md` §13 and `SPEC_S3.md`, committed before any S3 code (`64f88d67`), after an adversarial review. The fragment and gate runner were written by one author and the referee by another, against the contract, without assembling or compiling; the first assembly passed every gate.

## The finding

The kernel carries the first rung it cannot yet derive, and says so in every record. The nucleus is ten rows of measured values (`holon-chem`'s `NUCLEI`, hydrogen-1 to neon-20): the kernel assembles one by `(Z, A)`, posts its binding energy to the ledger, draws it as one holon whose flags carry the DECLARED bit, and refuses in two ways: a nucleus that is not in the table is not made, and a frame that asks for the inside of a nucleus (its radius spanning four pixels) is counted as a refusal and stays coarse, because the rung has no fine law. The binding energies come out of the table's own masses: helium-4 `28.2957` MeV, carbon-12 `92.1617` MeV, oxygen-16 `127.6193` MeV; per nucleon from `5.606` (lithium-7) to `8.032` (neon-20), hydrogen exactly zero.

## Gates

| gate | result |
|---|---|
| N1 bits (ten rows: Z, A, spin, mass, radius, binding, per nucleon, marks) | PASS |
| N2 the declared table (384 bytes equal the referee's; every row equals `holon-chem`'s values by bits; every row flagged DECLARED) | PASS |
| N3 the sum rule (hydrogen `+0.0` by bits; carbon-12 within `1e-3` of `92.1617` MeV; helium, carbon and oxygen per nucleon in their bands; every row in `[0, 8.1]` MeV) | PASS |
| N4 the fence (two nuclei not in the table refused, seven frames asking for the inside refused, hydrogen at 0.5 fm per pixel not refused: 10 refusals) | PASS |
| N5 the ledger (ten tier-3 rows, each the referee's binding by bits) | PASS |
| N6 declared, and one holon (one mark, tag 1, flags 7; none with no nucleus) | PASS |
| N7 regime (no imports, memory `483 483`; S0's gates 9 of 9, S1's 9 of 9, S2's 8 of 8 on the joined kernel) | PASS |
| N8 cost | the kernel is 74 243 bytes; S3 adds 1 704 |

Plants: 8 of 8 caught (`node plants3n.mjs`).

**Branch (a).** The DECLARED rung stands. The swap that replaces it is the nucleus path (mesons, the GF2 carrier, NUC, NUCSHELL-1), each a table swap certified against these ten rows.

## Amendments, after the run

- `gate.mjs`, `gate3.mjs` and `gate2.mjs` check the memory at 483 pages (was 482): S3 adds one page.
- `pins3.sha256` and `pins2.sha256` list `kernel.wasm`, whose bytes changed when S3 was joined; the sums are rewritten.
