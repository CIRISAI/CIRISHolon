# How a known-answer vector of `ciris/hsl/0` is written

*A note for the writer of `standard/vectors/*.json`. Nothing here is frozen.*

The format of the 111 existing vectors is kept. A vector is one JSON file:

```json
{ "expect": "holds" | "pending" | [ "token", ... ],
  "declarations": [ statement, ... ],
  "register": true,          // optional, as now: the self-citation check applies
  "ladder": "..." }          // optional, as now
```

## What already works with no change

- `declarations` MAY hold statements of all five kinds' files: things (`ciris/hsl/0`, with or
  without `"statement": "thing"`), cuts (`"statement": "cut"`) and stakes (`"statement": "stake"`).
  Reads and certificates are members of a thing and have no file of their own.
  Old statements (`ciris/holon-decl/0`) and new ones MAY stand in one file.
- A cut or a stake gets an answer of its own. A thing that names it takes its answer
  (cut or stake fails: the thing fails with `cut_unresolved` or `stake_unresolved`; it is pending:
  the thing is pending).
- `expect` as a list is the SORTED SET UNION of the tokens of every statement in the file, as now.
  So a vector for `cut_default_conflict` holds two cuts, and the set is the one token as long as
  nothing else fails. Every statement in a file must therefore be well formed apart from the fault
  the vector shows. A thing that names a cut that fails adds `cut_unresolved`: to show
  `cut_default_conflict` alone, let the reads of the thing take the default (write no `cut` on the
  read) and see below, or write the cuts and no thing.
- `expect` as a string (`"holds"`, `"pending"`) requires EVERY statement of the file to have that
  answer.

## What the old format cannot say, and the two members added to carry it

1. A file whose statements have different answers (a cut that holds, a thing that is pending, or
   a thing that fails by `cut_unresolved` beside a cut that holds). Add an optional member
   `"answers": [ "holds" | "pending" | "fails", ... ]`, one per declaration, in order. It is
   checked IN ADDITION to `expect`. With `answers` present, `expect` may be a list (the token
   union) or the string that fits every statement.
2. `admit-migrated_equals_native`: two statements that must give the same answer (a statement of
   `ciris/holon-decl/0` and its conversion by `standard/HSL-DRAFT.md` Section 7.1). Add an
   optional member `"same_answer": [i, j]`: the answers and tokens of declarations `i` and `j`
   (counting from 0) must be equal. Write `"expect": "holds"` as well. Two statements of one
   file cannot carry one id, so give them different ids (`v.native` and `v.migrated`). Where the
   conversion renames ids nothing is compared but the answer.

## What a vector of each new shape looks like

- **A cut.** `{ "spec": "ciris/hsl/0", "statement": "cut", "id": ..., "name": ..., "plain": ...,
  "kind": "grouping", "cycles": [ { "id": "beat", "length": 15, "unit": "step" } ],
  "groups": { "cycle": "beat", "parts": [ [1,2,3], [4,5], ... ] },
  "definition": [ evidence ] }`. The `definition` of a grouping or a policy cut is a list of
  evidence items; a file item MUST carry its `digest` (without it: `evidence_undigested`).
  Use a file of `standard/vectors/fixture/` with the digest of its bytes.
  A `frame` cut carries `source: [ reference ]` and no `definition`.
- **A stake.** `stake.path` and every `amendments[].path` MUST be a file of the repository with the
  digest of its bytes, as `{ "alg": "sha-256", "value": "..." }`; use a file of
  `standard/vectors/fixture/` for a stake that should match, and a wrong digest of 64 hex digits
  for `stake_file_unmatched`. The digest is checked against the bytes on disk, so the writer
  computes it. Dates are `YYYY-MM-DD` and compared as text.
- **A multi-statement register.** Put every statement in `declarations`. A thing names a cut by
  `id` and a stake by `id`. Ids are unique within a kind: a thing, a cut and a stake MAY carry one
  id (the three are separate namespaces here).
- **The default cut.** One cut with `"default": true` in the file serves every read that writes no
  `cut`. No such cut in the file: those reads fail `cut_missing`.
- **A cut by digest.** `"cut": { "digest": { "alg": "sha-256", "value": "..." }, "name": "..." }` on
  a read, with no cut statement of that digest in the file, makes the thing pending. When a cut
  statement of the file has that digest, the read resolves to it. The digest of a cut statement
  held in a vector is the sha256 of its canonical JSON text (keys sorted, separators `,` and `:`,
  no white space, UTF-8, non-ASCII kept). In a registry file it is the sha256 of the file's bytes.
- **Digests.** Every digest member of a statement of `ciris/hsl/0` is `{ "alg": "sha-256",
  "value": 64 lower-case hex digits }`. `"sha256"` as a member name is refused
  (`member_unexpected`). `alg` another word: `digest_alg_unregistered`. A `value` that is not 64
  hex digits: `type_wrong`.
- **Exact values.** `{ "field": "q_sqrt2", "coefficients": [4, -1], "denominator": 32,
  "enclosure": ["0.080805", "0.080806"] }`. The enclosure is TEXT. Coefficients not in lowest
  terms with the denominator, a wrong number of coefficients for the field, or a denominator
  not above zero: `type_wrong`. A value outside its enclosure, or `lo` above `hi`:
  `exact_enclosure_wrong`.
- **Registers that name one thing from another.** `joint.accounted_by` and a reader's
  `{ "holon": id, "view": id }` resolve among the things of the file. Put the other thing in the
  file.

## Cautions for the vector set

- `refuse-multi-*` vectors need every fault in one statement or one file; the answer is the set
  union of tokens.
- A tier needs a `budget_window`, a `regime`, a price whose reading agrees with its numbers, and
  a closure certificate, as in the old tier vectors, plus `carried_by` naming a reader.
- A read of two or more readers needs `order`, a `joint`, and a read of every reader together
  under the same cut (`readers_not_read_together`). A thing with two one-reader reads and no read
  of both fails that check, so write the third read in any vector that is not about it.
- Until the 29 new vectors exist, `--vectors` prints `no vector expects the refusal ...` for the
  new reasons. That is the vector writer's list to close.
