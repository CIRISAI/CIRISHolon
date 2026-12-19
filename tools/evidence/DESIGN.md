# Evidence chains: design

A tool that shows, from the working tree it runs in, which claims of this repository stand on
the strongest evidence chains, read from the CEG claim rows. This page is the design; the
tool is `tools/evidence/chains.mjs` (Node, no dependencies).

## What a chain is here

A claim row is one entry of `standard/rows/claims.json`, written by `holonc.py --write`: one
per certificate and per price of a declaration that holds (`HOLON-DECL.md` Section 9). The row
says only "the checks of the declaration's spec held for this claim over these digests"; it
does not say the evidence supports the claim (Section 8). A chain is that row followed to the
end:

1. **the row**: holon, read, reader, kind, score, and a body of bound, unit, basis and realised;
2. **the declaration**: the registry file whose sha256 is the row's `declaration`; it holds the
   prose the row leaves out (the reader's budget and what it measures, the price's standard
   error and reading, the kill, what is not claimed, what is owed);
3. **each `evidence_ref`**: a sha256, mapped to a path by the file's own `names` table, then
   hashed again here;
4. **the kind of each file**, from its path: results record, frozen stake or prereg, amendment,
   run log, gate log, CI gate script (`engine/ci-gates.sh`, present when a `{ gate }` is cited),
   instrument source, test, run host (example), Lean proof, kernel binary, the cut, the checker
   and the vocabulary that ran;
5. **where the record places it**: a closed campaign of `CAMPAIGNS.md` whose record file is
   among the evidence; a line of an open campaign that names one of the files; a GANTT task
   whose row names a file, the holon or the campaign; a paper, `CLAIMS.tsv`, `STEELMAN.md`,
   `END_TO_END.md` or `END_TO_END_SHORT.md` that names a record file or the holon.

At `fd430a56` there are **9 rows on 7 holons**, with 65 evidence references (32 distinct
files). All 32 resolve to a file in the tree and all hash as cited. 53 declarations hold and
carry no certificate or price, so they have no row; one declaration with a certificate
(`cosmos.first_frame_shake`) is pending and has no row.

## What makes a chain stronger, in the record's own terms

Only distinctions the standard or `CLAUDE.md` make, each a yes or no the tool can check:

- **Holds now.** The declaration's answer from `holonc.py --check` is `holds`, `claims.json` is
  not stale, and every evidence reference resolves and hashes as cited. Pending is never counted
  as holds (Section 5). A row that fails any of these is shown with the failure, never as holding.
- **Staked before the run.** A frozen stake or prereg is among the evidence (HSL Section 4.5;
  `CLAUDE.md`, "Stake first").
- **Reproduced by a gate in CI.** A `{ gate }` is cited, so `engine/ci-gates.sh` is among the
  evidence: `TIERS.md`'s IN THE ENGINE, "a CI gate reproduces a number" (HOLON-DECL 4.1).
- **Cited by the case.** A paper, the claims ledger, the scorecard or the end-to-end ledger
  names one of its record files or its holon.
- **Number of distinct record files** among the evidence (results, stakes, amendments, run and
  gate logs, record notes, tests, Lean proofs), not counting the declaration, the cut, the
  checker, the vocabulary and engine source.

Distinctions the standard makes that the rows cannot yet separate, shown and not ordered on:
a **witness** (a second party's row; no row is signed, so no claim has one), `recants`,
`supersedes` and `withdraws` (none exist), a **checked proof** (no row cites a Lean file),
**planted faults** (the row does not carry a plant count). Kind (floor, bound, closure, price),
basis, status and standing are shown with a legend, not ranked: the standard does not rank them.

## The ordering rule

Lexicographic, each key "yes before no" or "more before fewer": holds now; staked before the
run; reproduced by a CI gate; cited by the case; number of record files; then holon id and read
as written. No weights and no combined score. Every block prints its keys, and the output
states the rule.

## Latest state

The tool reads the tree it is run in: it prints the commit, whether the tree has uncommitted
changes, the sha256 of `claims.json`, and the line `holonc.py --check` prints. It hashes every
resolved file again and lists any reference whose file is missing or changed.

## What is outside the rows

Closed campaigns in `CAMPAIGNS.md` ("Closed, with their records") give a record per campaign;
the tool counts those whose record is among no row's evidence, under its own heading, as
**not CEG-backed**. Open campaigns' reads (today's speed-lane reads among them) have no record
column, so they are not counted, and the output says so. The Lean end-to-end chain and its
audit (`END_TO_END_AUDIT_M4.md`, on `docs/f10-audit`, not in this tree) are not claim rows and
are not read.

## Output

Terminal: header, ordering rule, the top 12 chains (`--all`, `--holon <id>`, `--task <GANTT
id>`), then what is not covered. `--json`: everything. `--html <out>`: one self-contained page,
summary table, each chain expandable, a filter box, light and dark. `tools/evidence/test.mjs`
runs on a fixture: a resolved chain, a missing file, a changed file, a pending claim, the order.
