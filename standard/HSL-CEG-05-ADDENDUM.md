# HSL and CEG -05: what the Holon Situation Language asks of the CEG draft

*A draft of 2026-12-04, addressed to the maintainers of the CIRIS Constitution. It stands
beside Section 9 of `standard/HOLON-DECL.md` ("Being governed") and replaces none of it.
"-05" is `draft-moore-scitt-ciris-ceg-05`. "CC" is the Constitution. HSL is
`standard/HSL-DRAFT.md`, spec string `ciris/hsl/0`: a design, not frozen, with no
compiler behind it yet. Nothing here is agreed, nothing is signed, and no row exists.
Sending this to anyone is the research lead's act.*

## What HSL changes

The unit of a claim was one consumer reading one view. It is now a READ: a set of readers,
in an order, under a named cut, with a closed word for what the set holds that no member
holds (`single`, `held`, `nothing`, `not_measured`). A claim belongs to its cut and does
not move to another without its own evidence. A claim frozen before its run is a stake,
and "staked, not yet scored" is a state a register can hold.

The shape of carriage does not change: the statement stays an unsigned blob named by the
digest of its stored bytes, each claim is one `scores` row of the family `holon:claim`, all
prose stays in the blob, and a row means only that a signer says the checks held over the
digests it cites.

## The asks

Each ask gives the section of -05 it touches, the exact change, and who owns it.

### 1. The `holon:claim` payload names a set of readers, their order, and the cut

**Touches:** -05 Section 4.3 (sets, sequences and tuples); CC 3.1.11 and the payload rule
`holon-claim`. No new row type.

**Change:** in the payload, `view` and `consumer` are replaced by these members.

| member | type | set or sequence | holds |
|---|---|---|---|
| `read` | text | | HSL's id of the read |
| `readers` | array of text | a SET: sorted bytewise, no repeat (-05 4.3) | the ids of every reader of the read |
| `among` | token | | `sequence`, `together`, `any` or `not_stated`. `not_stated` only where `joint` is `not_measured`. Absent on a read of one reader |
| `order` | array of text | a SEQUENCE: authored order | the reader ids in the order they read or are shown. Present exactly when `among` is `sequence` |
| `of` | token | | `reader` or `set`: whether the claim is for one reader or for the readers together |
| `reader` | text | | the reader the claim is for. Present exactly when `of` is `reader` |
| `joint` | token | | `single`, `held`, `nothing` or `not_measured`, read from the blob |
| `cut` | hash-digest | | the digest of the cut statement (ask 3) |

`readers` needs nothing from -05: an array of one element type with no definition is a set.
`order` needs one line in CC: -05 4.3 says the sequences are `evidence_refs`, the
redacted-key arrays, "and the others [CC] lists", so CC's list gains `order` of this
payload. What each reader is shown, the joint's words and its measure stay in the blob.

Rows fold per (signer, holon, read, `of`, reader, kind, cut), never across signers. The
cut is in the key because a claim under one cut says nothing under another.

A claim of `ciris/holon-decl/0` is the case of one reader: `read` is `<view>/<consumer>`,
`readers` holds the one consumer, `of` is `reader`, `joint` is `single`.

**Owner:** the payload rule and CC 3.1.11 are the Constitution maintainers'. The meaning of
the ids and tokens is this repository's. -05 itself needs no edit for this ask.

### 2. Exact values

**Touches:** -05 Section 4.5 (numbers) and the `ceg-value` rule of its Appendix A.

HSL lets a bound be exact: a closed field token and integer coefficients, for example
`(4 - sqrt 2)/32` in the field `q_sqrt2`, with a decimal enclosure `[lo, hi]` that a
checker can compare. -05 has no form for that: a non-integral number in a body is a tag-4
decimal fraction, and `ceg-value` admits no other tag.

**Change, proposed:** no change to -05. A RULING that an exact value stays in the blob and
the row carries its enclosure: the body gains `bound_lo` and `bound_hi`, each a number of
-05 4.5 as it stands, and a token `exact` naming the field. A row with an enclosure
carries no `bound`. The check a row reports is made on the enclosure's unfavourable end.

**The alternative, not proposed:** an exact form in 4.5. It would need a normal form (lowest
terms, a positive denominator, a fixed order of coefficients) so that one value has one
encoding, and a registry of fields. That is a second number system in the row for a value
no fold reads.

**Owner:** the ruling is the Constitution maintainers'. The fields are this repository's.

### 3. The cut's digest among the evidence references

**Touches:** -05 Section 2.5 (`evidence_refs`, a sequence of blobs by content hash) and
Section 4.7 (larger content travels outside the row); CC 3.1.11.

**Change:** the payload member `cut` carries the digest of the cut statement, and the same
digest stands in `evidence_refs`, as `declaration` does now. `evidence_refs` is a sequence,
so its order is authored: proposed, the declaration first, the cut second, then the
evidence in the blob's order. A reader that cannot fetch the cut's blob has no evidence of
the cut, which is no refusal of the row. The signer cites the cut only if it holds and can
serve that blob for the row's scope.

**Owner:** the Constitution maintainers', in the payload rule. The cut statement's format is
this repository's.

### 4. Staked, not yet scored

**Touches:** -05 Section 3 (`scores`: "a claim about the subject on the named dimension"),
Section 2.5 and 4.5 (`score`, an integer at a fixed scale), Section 5.3 (`refs.also`, the
role `cites`), Section 2.2 (a dimension resolves to the header's family id).

The question: may a `scores` row exist before its score, or is the stake a row of another
dimension that the later score cites?

**Change, proposed: the second. No row without a score.**

- The stake is its own `scores` row on a second dimension (suggested leaf
  `holon:stake:v1`). It says: "this signer says the checks of `ciris/hsl/0` held for this
  stake statement over these digests", with `score` +1 or -1. Its `evidence_refs` are the
  stake statement, the frozen stake file and each amendment.
- The later claim row, on `holon:claim:v1`, names the stake row in `refs.also.cites`.

Why the second:

1. `holon:claim` scores +1 or -1. There is no value for "not yet", and any value written
   would fold as a claim.
2. A stake before its run does make a claim that can be true or false today: these bytes
   were frozen. That claim deserves its own score.
3. The freeze gets its own row id and its own instant, and can be registered and receipted
   before the run. That the stake came first is then evidence held by others, not a date in
   a file.
4. -05 5.3 says a row waits for the rows it names. The claim row waits for its stake row.
   That is the behaviour wanted: a score is not admitted ahead of its stake.
5. It asks nothing new of -05: Section 3 already says a new kind of record is a new family
   or dimension on one of the five types.

**Open, for CC to say:** whether the leaf `holon:stake:v1` resolves to the family
`holon:claim` under CC's prefix rule, or needs a family of its own. If it needs one,
admitting it is the research lead's (see the last section).

**Owner:** the dimension and its payload rule are the Constitution maintainers'. The stake
statement's format is this repository's.

### 5. Digest agility for the blob's name

**Touches:** -05 Section 5.1 (a digest is written `[-16, digest]`), Section 6.3.1 (the
digest suites a reader holds), Section 6.3.6 (digest forms), Appendix A (`hash-digest`,
`evidence_refs`).

HSL replaces the member name `sha256` by `{ alg, value }`, with `sha-256` the one registered
word. It proposes no mechanism.

**Change:** none to -05. Two confirmations and one question.

- Confirm that `declaration`, `cut` and each element of `evidence_refs` in this payload are
  `hash-digest` values, bytes and never hex. The blob's name then falls under the digest
  suites in force like any other name. (The prototype rows of this repository print hex
  because they are not encoded.)
- Confirm the mapping: HSL's `sha-256` is -05's `-16`. HSL registers a second word only
  after a digest suite is added by a later genesis bundle (-05 6.3.2) and `hash-digest`
  admits its identifier. Until then a second word is refused here
  (`digest_alg_unregistered`).
- Answered by CCAP section 2: a claim named only under a retired form is refused unless
  the row holding it is in the lineage past of the acknowledged retirement. A blob named
  in `evidence_refs` is reached through the row that names it, so it is carried or lost
  with that row, and compaction keeps the digest path down to it. HSL Section 5.13 now
  says the same, with who names the forms in force, the causal reading of "staked before
  scored", and the collision bound.

**Owner:** the Constitution maintainers'.

### 6. A note. No change asked

**-05 Section 9.6** says: on aggregation, correlated sources are discounted, fully
correlated sources count as one, and sources that coordinate only on one decisive act show
no correlation until that act (CC 6.1.2.3). The record of this repository shows the same
fact on the walk: three patterns that each hold no third hold exact thirds together
(`conformance/omega/HELD_CHARGE1_RESULTS.md`), and in CIRISOntology's `Core/Third.lean`
every pair of the parity state sees nothing while the three see one whole bit. HSL's
answer is the joint word on every read. A fold over `holon:claim` rows can read `joint`
and can tell a set that was measured from a set nobody asked about.

**-05 Section 4.8** says erasure drops a disclosure and alters no signed byte, and that no
fold, verdict or admission reads a member that can be blinded. Two consequences for this
family, both already satisfied if CC blinds no member of it: the members the fold reads
(`holon`, `read`, `of`, `reader`, `kind`, `cut`, `score`, `joint`) cannot be blind; and a
claim whose evidence blob is later erased or withheld stands as a row with no evidence,
which HOLON-DECL Section 9 already states. One thing erasure does not do: erasing what one
reader was shown does not erase what the set held.

### 7. The rename

**Touches:** CC 3.1.11 and the payload rule `holon-claim`. Nothing in -05.

What stays: the family `holon:claim`, the wire leaf `holon:claim:v1`, the rule's name, the
provisional status (CC 3.1.7 R2(a)), `cohort_scope` and its rules, `score` as +1 or -1.

What CC 3.1.11 would need changed:

1. `spec` names `ciris/hsl/0`. Until the freeze this repository's compiler accepts
   `ciris/holon-decl/0` blobs and converts them in memory, so a row MAY cite a blob of
   either string. The row's members are those of ask 1 in both cases.
2. The member list: `view` and `consumer` out; `read`, `readers`, `among`, `order`, `of`,
   `reader`, `joint`, `cut` in; the body gains `bound_lo`, `bound_hi` and `exact` (ask 2).
3. The fold key (ask 1).
4. The sentence that names the format: the Holon Situation Language, version 0, not
   frozen. Its Internet-Draft form will be `draft-moore-ciris-hsl-00`, a renamed draft and
   not a revision of `draft-moore-ciris-holon-decl-00`, which was never submitted.
5. The pin, when there is a commit to pin.

Proposed: the leaf stays `v1`, because the registration is provisional and no row of the
family was ever signed. If CC's rules make a changed member list a new version, that is
CC's to say. The row vectors of this repository (`standard/vectors/rows/`) are regenerated
here once the members are settled.

**Owner:** the text is the Constitution maintainers'. The spec string is this repository's.

## Where -05 already constrains an ask

- 4.3 defaults an unnamed array to a set. `order` is wrong unless CC lists it as a sequence.
- 4.5 and `ceg-value` admit one non-integral form. Ask 2 is shaped to fit it.
- `hash-digest` fixes `alg` to `-16` in Appendix A. Any second digest word waits on -05.
- 4.8 keeps blinded members out of every fold. The fold key of ask 1 must stay unblinded.
- 5.3 makes a row wait for the rows it names. Ask 4 relies on that.
- 2.5 keeps free text inside `body.note`. The new members are ids and tokens, as `holon`,
  `view` and `consumer` are today.

## What is NOT asked

- No sixth row type. Every ask is a member of an existing payload, a second dimension, or
  a ruling.
- No change to signatures, keys, suites, the row id or the statement id.
- No roster of signers. Anyone asserts under their own key and a reader's trust set decides.
- No canonical form for the blob. It is named by the digest of its stored bytes.
- No definition of the joint measure. HSL makes a declarer state it; CEG is not asked to
  judge it.
- No view on what any statement is about. A row says a signer ran these checks over these
  digests.
- Nothing of the kernel.

## What is the research lead's alone

- Admitting a family, including a family for the stake if ask 4 needs one.
- Freezing either format: `ciris/hsl/0` or the registration of `holon:claim`.
- Sending this addendum, or any part of it, outside this repository.
- Submitting the Internet-Draft. It goes in as `draft-moore-ciris-hsl-00`: the earlier
  `draft-moore-ciris-holon-decl-00` was never submitted, and a first submission is -00.
