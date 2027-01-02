# The Holon Situation Language, version 0 (draft, not frozen)

*A draft of 2026-12-04. It is the successor of `standard/HOLON-DECL.md`
(`ciris/holon-decl/0`) and keeps that document's shape, in the form of the CIRIS
Internet-Drafts. NOT FROZEN, signed nowhere and submitted nowhere. Freezing is the research
lead's act. This draft is a design: no schema, no vocabulary file, no compiler change
and no vector exists for it yet (Section 12 says exactly what is missing). It has had no
review. The Internet-Draft form will be `draft-moore-ciris-hsl-00`: the earlier
`draft-moore-ciris-holon-decl-00` was never submitted, and a first submission is -00. That
draft carries a section "Changes from the unsubmitted holon declaration draft", whose
source is the table "What changed" below. Nothing should pin to this draft.*

## Abstract

A holon is a thing that is a whole and a part: it has its own state, and it is read by
what stands on it. The Holon Situation Language (HSL) states a SITUATION of holons: which
things there are, in what cut they are taken, who reads them together and in what order,
what the readers hold as a set, what certifies that, and what was staked before the run.
A statement is data. A reference compiler checks it against closed vocabularies and a
fixed set of checks, and answers holds, pending, or fails with the set of reasons.

The primitive is the READ: a set of readers, in an order, under a named cut, with what the
set carries. One consumer reading one view, the primitive of `ciris/holon-decl/0`, is the
read with one reader, and says so with a closed word.

It defines no new mathematics. What a certificate MEANS is defined in this repository's
Lean library and doctrine (Section 9). This document says how a claim is written down, and
what may not be written.

## What changed from `ciris/holon-decl/0`

| | `ciris/holon-decl/0` | `ciris/hsl/0` | where |
|---|---|---|---|
| name | the Holon Declaration | the Holon Situation Language. A holon is still a holon | title |
| spec string | `ciris/holon-decl/0` | `ciris/hsl/0`. Both are accepted until the freeze | 4, 7.2 |
| kinds of statement | one: a declaration of a holon | five: thing, cut, read, certificate, stake | 4 |
| the primitive | a view and one consumer | a read: readers as a set, an order, a cut, and the joint | 4.3 |
| `views[].consumers` | a list under each view | removed. Readers stand in `reads` | 4.3 |
| the joint | "a joint consumer of two views" was listed as not expressible | REQUIRED on every read. One reader says `single` | 5.8 |
| the cut | no member | a statement of its own, named by digest. Every read has one. One default per register | 4.2 |
| order | no member | `order` on every read of two or more readers | 5.7 |
| certificate | one per holon, for a view and a consumer | a list, each for a read: for one reader of it, or for the set | 4.4 |
| numbers | finite decimals | finite decimals, or an exact value with a decimal enclosure | 5.10.1 |
| stake | a kill's date only | a statement of its own: frozen digest, branches, `not_scored` or the branch read | 4.5 |
| reach | not said. A relation was silent on locality | `reach` on a relation: `cone` with a size, `unbounded`, or `not_stated` | 5.4.1 |
| a reader that acts | not said | `acts` on a reader. A closure claim does not apply to a reader that alters what it is shown | 5.9 |
| digests | a member named `sha256` | `digest: { alg, value }`. `sha-256` is the one registered word | 5.13 |
| budget units | eleven | fifteen: `tokens`, `beats`, `half_cells`, `nats` added | 5.5 |
| status, standing, step, relation, the three answers | | unchanged | 5.1 to 5.4, 6 |
| reasons | 59 | 88: the 59, and 29 new | 6 |

## 1. Introduction

`ciris/holon-decl/0` ties a holon's several descriptions together (the Lean bundle `Tier`,
the rows of `TIERS.md`, the engine's values, the drawable rungs) and makes each claim owe
its backing. Its unit is one consumer reading one view. Its own list of what it cannot say
begins with "a joint consumer of two views".

The record of this repository now shows that the missing case is the common one. On the
walk, a charge third is held by three patterns together and by none of them alone. The
same walk taken at a different cut has a different price. A hop by a fraction of a cell
reaches every cell of its row. A read placed before the step and a read placed after it
are different walks. Section 3 gives each with its record.

A format whose unit is one reader can pass every check and leave the joint unasked. HSL
makes the read of a SET the unit, and makes "the joint was not measured" a thing a
declarer has to write.

The aim of `ciris/holon-decl/0` stands: everything a CIRIS engine shows or computes is a
declared holon, and a renderer is one more reader, with its budget in pixels.

### 1.1. Scope

This document specifies the five statements (Section 4), the closed vocabularies
(Section 5), the checks and the three answers (Section 6), the register and the migration
(Section 7) and the known answers to add (Section 8). It does not specify how any engine
computes a holon. It does not define how a set's holding is measured: a declarer states
the measure (Section 5.8). It does not specify a wire encoding:
`standard/HSL-CEG-05-ADDENDUM.md` says what is asked of the CEG draft.

### 1.2. Requirements language

MUST, MUST NOT, REQUIRED, SHOULD and MAY are used as in BCP 14 when, and only when, in
capitals.

### 1.3. Terms

- **Holon.** The thing declared. Unchanged.
- **Situation.** What a register states: its things, its cuts, the reads taken, what
  certifies them and what was staked.
- **Carrier, Step, View, Budget, Regime, Status, Standing.** As in `ciris/holon-decl/0`,
  Section 1.3.
- **Cut.** The context a claim is made in. On the walk, a grouping of the beat's steps into
  what is read together. In an agent, a policy version: which stage is shown which source.
  Elsewhere, a frame stated in words. A cut is named by digest.
- **Reader.** Whoever takes a view. A reader is a consumer of `ciris/holon-decl/0` (an id,
  a kind, a budget) with two additions: what it is shown and what is kept from it, and its
  position in a named cycle of the cut.
- **Read.** A set of readers, the order in which they read or are shown, the cut, and the
  joint.
- **Joint.** What the set of readers holds that no member holds. It is stated on every
  read by one of four closed words.
- **Certificate.** The claim that a need is met: for one reader of a read, or for the set,
  with a bound no looser than the budget, and evidence.
- **Stake.** A claim frozen before its run, with the branches it named and, once run, the
  branch read.
- **Reach.** How far influence from the holon below extends per step: inside a cone of
  stated size, or without bound.

## 2. The two rules

**The first rule** is that of `ciris/holon-decl/0`: a statement says only what the declarer
can back, and says which kind of backing it is. A status owes something, a certificate owes
something, a cut owes its definition, a stake owes its frozen bytes, and a claim with
nothing behind it is refused by name.

**The second rule** is new: nothing about a set is read from silence. A read states its
readers as a set and states the joint. A relation that says nothing of reach says
`not_stated`, and no check treats it as local. A stake that has not been run says
`not_scored`, and no check treats it as a result. In each case the word for "not done" is a
closed word that the declarer writes, so that "nobody asked" is not mistaken for "it was
checked and is fine".

Section 12 lists what the checks do NOT establish.

## 3. Why the joint is the primitive

Each point below rests on a record of this repository. The physics is this programme's
walk: cells, frames, one cell per frame, three frames to a beat. "On the walk" means in
that model and in the run cited. The five records cited are on the main branch.

**3.1. Some content is held only jointly.** On the walk the held patterns of the diagonal
read number 108. They fall into 36 groups of three that the walk cycles into one another.
No single pattern has a charge of exactly one third at a word (0 of 108). Every one of the
36 groups, read together, leaves exact thirds. The record's words: "The thirds of the words
are a property of the group, not of a member" (`conformance/omega/HELD_CHARGE1_RESULTS.md`).
The five-bit word of matter is the plainest case. "Five signs with even parity: 16 words"
(`conformance/omega/FRAME_SIXTEEN1_RESULTS.md`, S2, which holds as arithmetic. The same
record says the parity rule is read off the charges). Any four of the five signs are free.
The parity is a fact about all five and about no smaller set.

The exact theorem is in CIRISOntology, cited here by name and not copied. In
`Core/Third.lean`, `pairwise_blind_to_parity` and `third_sees_parity`: for three fair bits
with the third the exclusive-or of the first two, every pair sees nothing, and the three together
see one whole bit. `Core/ThirdCap.lean` proves that one bit is the most three binary slots
can hold in this way.

So a format with one reader per claim has no place for the content that matters most on
the walk. That is why the read is a set.

**3.2. Locality is a setting.** On the walk a hop by a whole number of cells lands on one
cell: the signal has a cone. A hop by any fraction of a cell reaches every cell of the row,
with an amplitude that falls as one over the distance (`conformance/omega/DRIFT1_STAKE.md`,
"What it is in real space": "every cell of the row has nonzero weight"). The same stake
says the one-cell-per-frame state machine holds for the undriven walk and does not hold for
the driven one. So "the layer below acts only nearby" is a claim about a setting. HSL makes
a relation state its reach, and a cone owes evidence.

**3.3. The same walk at a different cut is a different world, with a different price.**
The beat was cut into 5, 6, 7 and 9 sub-steps per frame. The walk is the same to
`1.58e-15` (gate G-U). The price an interacting particle pays is not: `0.0205132`,
`0.0186593`, `0.0184431`, `0.0182152`, with the three directions alike in every cut
(`conformance/unify/BEAT_SURVEY2_PART1_RESULTS.md`, level 3). A number measured under one
cut is not the number under another. So every read names its cut, and a claim does not
move to another cut without its own evidence.

**3.4. What a pattern holds depends on where in the cycle it is read.** A "place" in the
held-reads records is a position in the fifteen-step beat: a time in the cycle, not a
cell. Of the 108 held patterns, 36 are held at exactly one position of the cycle, 60 at
two and 12 at three (`conformance/omega/HELD_READS1B_RESULTS.md`). A pattern held at two
or three positions answers with the mean of the charges of its positions, and for none of
the 72 is that mean the charge of one position (`HELD_CHARGE1_RESULTS.md`, branch C-MEAN).
This is not an example of content spread over space. It is why a reader carries a
`position` in a named cycle, and why reads at several positions are one read with an order.

**3.5. Order is part of what is read.** On the walk a frame is a travel and then a read.
Run as a read and then a travel it is the mirror walk (`CLAUDE.md`, the straight line,
step 4). The two orders are two different walks built from the same parts. So a read
states the order of its readers and where it falls against the step.

**3.6. What follows for this language.** These are consequences for HSL. They are stated
as rules of a format and not as philosophy.

- *"A and B" needs one cut and an order.* Two claims certified separately are not thereby
  certified together. In HSL the conjunction of two reads is a third read, with both
  readers in its set, one cut, a stated order and its own joint.
- *Independence of witnesses is measured, not presumed.* A read of two readers whose joint
  is `not_measured` says nothing of whether they are independent. The CEG draft states the
  same fact for signed sources: "correlated sources are discounted, and fully correlated
  sources count as one", and sources that coordinate on one decisive act show no
  correlation before it (`draft-moore-scitt-ciris-ceg-05`, Section 9.6).
- *A set of records can hold what no record holds.* This is the mosaic: each reader is
  shown something harmless and the set holds something that is not. A certificate per
  reader therefore cannot be the last word. HSL lets a certificate be for the set, and
  refuses a tier on a read whose joint was not measured.
- *The order of examination is evidence.* What a reader was shown first bounds what it
  could have made of what came second. A read records its order, and a record of what a
  reader was shown is kept apart from a record of what it then changed.
- *A claim names its cut.* A claim with no cut resolves to the register's default, which
  is declared once and printed with every claim.

**3.7. Prior art, credited as convergent.** None of the works below was opened for this
document. Each is marked UNREAD, and a search is owed before the freeze.

- Situation semantics: truth relative to a situation, with partial information (Barwise and
  Perry, 1983). UNREAD.
- The situation calculus (McCarthy and Hayes, 1969). UNREAD.
- Quantum logic (Birkhoff and von Neumann, 1936), and contextuality (Kochen and Specker,
  1967; Bell, 1964), for the failure of free conjunction. UNREAD.
- SysML and UML: modelling languages that model without owing. UNREAD.

Where HSL arrives at a result of one of these, that is a convergent finding and the credit
is theirs. What HSL adds is two things. Every statement owes something: a source, a
certificate, a price, a kill or a stake. And the joint is checked: a read that leaves it
out is refused, and a read that did not measure it says so and cannot be a tier.

## 4. The statements

A statement is one JSON object. Three kinds stand in a file of their own and carry the
member `statement`: `thing`, `cut`, `stake`. Two kinds are members of a thing, because each
is about a holon: a read (in `reads`) and a certificate (in `certificates`). An object with
no `statement` member is a thing.

No schema exists for this draft (Section 12). The tables are the definition until one
does. The compiler's phase A refuses an unknown member at any depth, as now.

### 4.1. Thing

A thing is a holon, declared as in `ciris/holon-decl/0`, Section 3. Every member of that
table stands with its meaning, except as this table says.

| member | required | what changed |
|---|---|---|
| `spec` | yes | `ciris/hsl/0` |
| `statement` | no | `thing` when present |
| `views` | yes | a list of `{ id, reads, status?, evidence?, specification? }`. `consumers` is removed |
| `reads` | yes | a list, possibly empty, of reads (Section 4.3) |
| `below` | yes | each entry is `{ id, relation, basis?, reach? }` (Section 5.4.1) |
| `certificates` | yes | a list of one or more certificates (Section 4.4). `[ { "kind": "none" } ]` says there is none. Replaces `certificate` |
| `price` | tier and sector | `for` names a read and a reader. It MAY carry `stake`, and its `value` MAY be exact |
| `carried_by` | tier only | the id of a READER: the reader its price is for |
| `tested_against` | sector only | ids of readers |
| every `sha256` | | replaced by `digest: { alg, value }` (Section 5.13) |
| `parameters` | no | a `value` MAY be exact (Section 5.10.1) |

Unchanged: `id`, `name`, `plain`, `status`, `standing`, `carrier`, `step`, `depicts`,
`parts`, `source`, `regime`, `budget_window`, `row`, `remainder`, `drops`, `kill`, `draw`,
`rules`, `plants`, `evidence`, `not_claimed`, `owed`.

### 4.2. Cut

A cut is the context a claim is made in. It is a file of its own in the register.

| member | required | what it holds |
|---|---|---|
| `spec` | yes | `ciris/hsl/0` |
| `statement` | yes | `cut` |
| `id` | yes | lower-case words of letters, digits and underscores, joined by full stops, at most 128 bytes |
| `name`, `plain` | yes | its name, and one or two plain sentences saying what is read together |
| `kind` | yes | `grouping`, `policy` or `frame` (Section 5.6) |
| `default` | no | `true` on exactly one cut of a register |
| `cycles` | grouping (others may) | a list of `{ id, length, unit }`: a named cycle, its number of places, and the unit of one place |
| `groups` | grouping | `{ cycle, parts }`: `parts` is a list of lists of places, in order: each inner list is what is read together |
| `version` | policy | the policy's own version word |
| `definition` | grouping and policy | evidence: the file that defines the cut, with its digest |
| `source` | frame | references, as for a holon |
| `shares_with` | no | `{ cut, evidence }`: this cut and the named one are cuts of one process. The evidence is REQUIRED |
| `not_claimed`, `owed` | no | free text, never checked |

A place is a whole number from 1 to the cycle's `length`.

**A cut is named by digest.** Its name is the digest of the stored bytes of its statement,
under the algorithm of Section 5.13. Inside a register a read names a cut by `id` and the
compiler resolves the id to the digest. The generated register and every prototype row
print the digest. A read MAY name a cut held elsewhere as `{ digest, name }`. The answer is
then pending.

**A claim belongs to its cut.** A certificate or a price is for a read, a read has one cut,
and so each claim has exactly one cut. A claim under one cut is not evidence under another.
An item of evidence MAY carry `cut`, the id of the cut it was taken under. Where it does,
that cut MUST be the read's (`cut_mismatch`).

**The default.** A register declares at most one cut with `default: true`. A read with no
`cut` member takes it. A read with no `cut` in a register with no default fails
(`cut_missing`).

### 4.3. Read

A read replaces `views[].consumers`. It is a member of a thing's `reads`.

| member | required | what it holds |
|---|---|---|
| `id` | yes | one line of text of at most 128 bytes, unique among the thing's reads |
| `cut` | no | the id of a cut of the register, or `{ digest, name }`. Absent: the register's default |
| `readers` | yes | a list of one or more readers. It is a SET: its order carries no meaning, and no id occurs twice |
| `order` | two or more readers | `{ among, sequence?, step?, evidence? }` (Section 5.7) |
| `joint` | yes | `{ is, holds?, measured_by?, value?, unit?, accounted_by?, evidence? }` (Section 5.8) |
| `budget` | no | the SET's need: `{ quantity, bound, unit }`. A certificate for the set requires it |

A reader:

| member | required | what it holds |
|---|---|---|
| `id`, `kind` | yes | as a consumer's (Section 5.5) |
| `budget`, `holon`, `stated`, `pin` | by kind | as a consumer's |
| `reads` | yes | a list of one or more views this reader is shown. A view of this thing is its id. A view of another declared thing is `{ holon, view }` |
| `drops` | no | a list of views KEPT FROM this reader, written the same way |
| `position` | no | `{ cycle, at }`: a cycle of the read's cut, and the place in it at which this reader reads |
| `acts` | no | `none`, `elsewhere` or `shown` (Section 5.9) |

The primitive of `ciris/holon-decl/0` is the read with one reader whose `reads` holds one
view and whose `joint` is `{ "is": "single" }`.

The word `reads` now stands at three depths, each with its own type. A view `reads` the
state (words). A reader `reads` views (ids). A thing's `reads` are its read statements.
A price's `reads` (`carried` or `dropped`) is unchanged. Section 12 lists this as weak.

### 4.4. Certificate

The kinds are those of `ciris/holon-decl/0`: `closure`, `scene`, `bound`, `floor`, `none`.
A certificate is attached to a read.

| member | required | what it holds |
|---|---|---|
| `kind` | yes | one of the five |
| `for` | not for `none` | `{ read, of, reader? }`. `of` is `reader` (then `reader` names a reader of that read) or `set` (then the certificate is for the readers together) |
| `bound` | not for `none` | `{ value, unit }`. `value` is a finite decimal or an exact value (Section 5.10.1) |
| `basis` | not for `none` | `price` or `realised`, as now |
| `evidence` | not for `none` | as now. An item MAY carry `cut` |
| `parts` | scene | `section_law`, `transport_cost` and its frozen `reference`, as now |
| `stake` | no | the id of a stake statement this certificate was staked by |

A certificate `of: reader` is compared with that reader's budget. A certificate `of: set`
is compared with the read's own `budget`, and it requires a read of two or more readers
whose joint is `held` or `nothing` (`certificate_joint_unmeasured`). No two certificates of
one thing have the same `kind` and the same `for` (`certificate_duplicate`).

The price is its own member, as now (`ciris/holon-decl/0`, Section 4.6.1). Its `for` is
`{ read, reader }`. A price is for one reader: it is that reader's held-out increment.

### 4.5. Stake

A stake is a claim frozen before its run. It is a file of its own in the register.

| member | required | what it holds |
|---|---|---|
| `spec` | yes | `ciris/hsl/0` |
| `statement` | yes | `stake` |
| `id` | yes | lower-case words of letters, digits and underscores, joined by full stops, at most 128 bytes |
| `name`, `plain` | yes | its name, and what was staked, in one or two plain sentences |
| `stake` | yes | `{ path, digest }`: the stake's file as frozen, and its digest |
| `frozen_at` | yes | the date frozen |
| `amendments` | no | a list of `{ path, digest, at }`: each amendment, committed before the run it changes |
| `branches` | yes | a list of one or more `{ id, line?, says }`: each named branch, the line of the stake it belongs to, and what it says |
| `for` | no | a list of `{ holon, read? }`: what the stake is about |
| `state` | yes | `not_scored` or `scored` (Section 5.12) |
| `read` | scored only | `{ branches, at, evidence }`: the ids of the branches read, the date, and the record |
| `not_claimed`, `owed` | no | free text, never checked |

`not_scored` is a legitimate state. A stake that is `not_scored` and well formed HOLDS: it
says a claim was frozen with these bytes on this date, and no more. This is the member for
"evidence stated, score withheld". A stake whose record is sealed is `not_scored` here
until its owner reads it.

A certificate or a price MAY name a stake. If the thing is `measured`, or the certificate's
basis is `realised`, the stake MUST be `scored` (`stake_unscored_as_measured`).

## 5. The closed vocabularies

`standard/vocabulary.json` is the one copy for `ciris/holon-decl/0`. No vocabulary file
exists for this draft. Until one does, the tables here are the definition of the new
words, and the file holds for the old ones.

### 5.1. Status

Unchanged: the ten words `simulated`, `measured`, `catalogue`, `declared`, `wager`,
`illustration`, `proved`, `model_checked`, `case_checked`, `unchecked`, each owing what it
owed. A view MAY carry its own status, as now.

### 5.2. Standing

The seven words are unchanged: `tier`, `sector`, `rung`, `input`, `medium`, `recorded`,
`function`. One debt is added to `tier`:

| standing | owes, in addition |
|---|---|
| `tier` | every read that its closure certificate or its price is for MUST have a joint that is not `not_measured` (`joint_not_measured_as_tier`). A one-reader read meets this by `single` |

### 5.3. Step

Unchanged: `computed`, `static`, `generated`, `measured`, `declared`.

### 5.4. Relation to what is below

Unchanged: `function`, `shared_edge`, `theory_change`, `context`, with what each owes and
what a cross-fade across each is.

#### 5.4.1. Reach

An entry of `below` MAY carry `reach`: how far influence from the holon below extends.

| reach | form | meaning | owes |
|---|---|---|---|
| `cone` | `{ kind: "cone", size, unit, per, basis }` | within one `per` of time, nothing below further than `size` (in `unit`) affects this holon's reading | a basis: a file of the repository that shows the bound (`reach_unbacked`) |
| `unbounded` | `{ kind: "unbounded", basis? }` | no such bound: any part of the holon below can affect the reading in one step | nothing. It claims no locality |
| `not_stated` | `{ kind: "not_stated" }` | the declarer has not said | nothing |

`unit` and `per` are budget units (Section 5.5). An entry with no `reach` reads as
`not_stated`. Locality is declared and owes evidence. It is never assumed: no check, and no
reader of a register, may take `not_stated` for a cone.

### 5.5. Readers, budgets and positions

A reader's `kind` is a consumer's: `renderer`, `tier_above`, `law`, `target`, `person`,
`verifier` or `dependent`, each owing what it owed (`holon`, `stated`, `pin`). One reader
id MUST NOT have two kinds in one thing (`consumer_conflict`). The reason tokens keep the
word "consumer": a reader is a consumer with a position.

A budget is `{ quantity, bound, unit }` or the exact-agreement form
`{ quantity, agrees_with, over }`, as now. The budget units are the eleven of
`ciris/holon-decl/0` and four more:

| unit | one of it is |
|---|---|
| `tokens` | one token of a model's context or output |
| `beats` | one beat of the walk: three frames |
| `half_cells` | half of one cell of the walk's grid |
| `nats` | one natural unit of information |

A `position` is `{ cycle, at }`. `cycle` MUST be a cycle of the read's cut and `at` a place
of it (`position_unresolved`). On the walk the beat is a cycle of 15 places, and a pattern
held at positions 2, 4 and 8 is one read of three readers at those positions. A position
is a time in the cycle. It is not a cell.

**Proposed, and not in the design as ruled:** a reader kind `stage`, for a stage of an
agent or a block of a pipeline, owing `stated`. None of the seven kinds fits a stage, so
the agent's use in Section 10 waits on this word. Adding it is the research lead's to rule.

### 5.6. Kinds of cut

| kind | meaning | owes |
|---|---|---|
| `grouping` | the places of a named cycle, grouped in order into what is read together | `cycles`, `groups` whose parts hold each place of the cycle exactly once and in rising order (`cut_groups_malformed`), and `definition` |
| `policy` | a version of a rule that says which reader is shown which source | `version`, and `definition` with a digest |
| `frame` | a context stated in words | a source |

A `frame` cut is the weakest. It names a context and fixes nothing a checker can compare.

The word `cut` is also a word of the `join` vocabulary, where it means a hard switch
between two rungs of a drawing. The two are in different vocabularies and do not meet.

### 5.7. Order

`order` is `{ among, sequence?, step?, evidence? }`.

| `among` | meaning | owes |
|---|---|---|
| `sequence` | the readers read, or are shown, one after another | `sequence`: a list holding each reader's id exactly once (`order_unresolved`) |
| `together` | the readers are shown at one step, and none sees what another made of it | nothing more |
| `any` | the order was varied and what is read does not depend on it | evidence (`order_unbacked`) |
| `not_stated` | nobody recorded the order | a joint that is `not_measured` (`order_unbacked` otherwise) |

| `step` | meaning |
|---|---|
| `after_step` | the read falls after the holon's step: a travel, then a read |
| `before_step` | the read falls before it: a read, then a travel |

A read of two or more readers MUST carry `order` (`order_missing`). A read of one reader
MAY carry `order` with `step` alone. `step` is OPTIONAL in this draft and is checked for
its word only.

### 5.8. The joint

`joint` is REQUIRED on every read. `joint.is` is one of four words.

| `is` | meaning | owes |
|---|---|---|
| `single` | the read has one reader, on purpose | exactly one reader (`joint_unstated` if there are more) |
| `held` | the set holds something no member holds | `holds`: what, in words. `measured_by`: how the set's holding was measured, in words. `evidence`. It MAY give `value` and `unit` (`joint_unbacked`) |
| `nothing` | it was measured, and the set holds nothing beyond its members | `measured_by` and `evidence` (`joint_unbacked`) |
| `not_measured` | nobody measured it | nothing. The read cannot stand as a tier, and no certificate may be for the set |

A read of two or more readers MUST NOT say `single`. A read of one reader MUST say
`single` (`joint_without_set` otherwise).

**A shared source.** A joint that is `held` MAY carry `accounted_by`, a list of ids of
declared things: the declarer says these, shared by the readers, account for what the set
holds (a common source, a shared training set, one upstream stage). Each MUST be a declared
thing (`joint_account_unresolved`). A joint that is `held` with no `accounted_by` says the
set holds it and no shared source is named. The member separates "they agree because they
were shown the same thing" from "they agree and nothing shown explains it". It is the
declarer's word, backed by the joint's evidence.

**Every reader of a thing is read together once.** If the reads of one thing under one cut
name two or more distinct readers, the thing MUST carry a read under that cut whose
`readers` holds every one of them (`readers_not_read_together`). That read's joint MAY be
`not_measured` and its order `not_stated`. So two readers declared in two one-reader reads
no longer pass in silence: the declarer writes, in a closed word, that nobody measured
them together.

The language does not define the joint measure. `measured_by` is the declarer's statement
of it: for example the whole-only share of CIRISOntology's `Core/Third.lean`, a held-out
increment, or an exact sum over a group. The compiler checks that the measure is stated
and that evidence is cited. It does not check that the measure is a good one.

### 5.9. Read against step: a reader that acts

What a reader was shown is one record. What it then changed is another. `acts` says which
case a reader is in.

| `acts` | meaning |
|---|---|
| `none` | the reader changes nothing |
| `elsewhere` | the reader changes something, and not what it is shown |
| `shown` | the reader can alter what it is shown |

A reader with `acts: shown` is not a read in the sense of this document: what it takes
depends on what it did. A `closure` certificate MUST NOT be for such a reader, nor for a
set that holds one (`reader_alters_shown`). Absent, `acts` is not stated, and this draft
lets a closure certificate stand (Section 12).

### 5.10. Certificates

The kinds, what a certificate other than `none` carries, `bound_negative`, the price and
its two readings, and the rule for quotations are those of `ciris/holon-decl/0`,
Sections 4.6 to 4.6.2, with `for` as in Section 4.4 here. A `scene` certificate is for a
`generated` holon and no other, as now. A scene certificate `of: set` certifies the readers
together: the joint of what they are shown, and not each alone.

#### 5.10.1. Exact values

A `value` is a finite decimal, as now, or an exact value:

`{ field, coefficients, denominator, enclosure: [lo, hi] }`

| `field` | `coefficients` | the value |
|---|---|---|
| `q` | `[a]` | `a / denominator` |
| `q_sqrt2` | `[a, b]` | `(a + b sqrt 2) / denominator` |

The coefficients are integers. The denominator is an integer above zero, and it shares no
common factor with all the coefficients (`type_wrong` otherwise). `lo` and `hi` are decimal
numerals written as TEXT, so that a checker reads them exactly, with `lo` not above `hi`.
The value MUST lie in `[lo, hi]` (`exact_enclosure_wrong`). A checker decides that in
integers: for `q_sqrt2` it clears the denominators and compares squares, with the signs
taken into account.

Example, from `conformance/omega/HELD_CHARGE1_RESULTS.md`, a one-place charge at place 2:

```json
{ "field": "q_sqrt2", "coefficients": [4, -1], "denominator": 32,
  "enclosure": ["0.080805", "0.080806"] }
```

Wherever a check compares a number, an exact value is compared by its enclosure, on the
side that is against the declarer: `hi` for an at-most bound, `lo` for a floor and for a
price that must read carried. A wide enclosure so costs the declarer and nobody else.

An exact value MAY stand as a certificate's `bound.value`, a price's `value`, a joint's
`value` and a parameter's `value`. A budget's bound stays a finite decimal.

### 5.11. Marks, labels and joins; members for a thing that is checked

Unchanged: `ciris/holon-decl/0`, Sections 4.7 and 4.8.

### 5.12. The states of a stake

| `state` | meaning | owes |
|---|---|---|
| `not_scored` | frozen, and no branch has been read here | no `read` member |
| `scored` | the run was made and its branches read | `read`: the branches, each one of the stake's own, at most one per `line`; the date, not before `frozen_at`; and evidence |

### 5.13. Digests

A digest is `{ alg, value }`. It replaces every member named `sha256` and every bare
digest string: in file evidence, in a scene's reference sample, in evidence by digest
alone, in a run's inputs, in a stake and in a cut's definition.

| `alg` | `value` |
|---|---|
| `sha-256` | 64 lower-case hexadecimal digits |

`sha-256` is the only registered word: the name of SHA-256 in the IANA Named Information Hash Algorithm Registry (RFC 6920), so that a later word is one that registry already names. Another word is refused in phase A
(`digest_alg_unregistered`), with a token of its own so that a party can tell "I do not
hold this algorithm" from "this word is misspelt".

**Digests where statements are governed.** Five rules hold wherever these statements are
carried as signed rows (Section 11). They follow the CIRIS Crypto Agility Plan (CCAP,
sections 1 and 2) and CC 2.6.1.13. The compiler of this draft checks files in one
repository, holds no bundle, and applies none of them.

1. *Who says a form is in force.* The table above is the list of words a statement can
   be parsed with. It does not say which forms count. A reader's digest forms are those
   the bundle in force names, and a reader refuses what is under a form not in force.
2. *A retired form.* A claim whose evidence, cut or stake is named only under a retired
   form is refused. It is not pending. The one exception is the carry: the row holding
   the claim is in the lineage past of the acknowledged retirement, so a row under a kept
   form names it by a digest path.
3. *Staked before scored.* Where rows are governed, "frozen before the read" means that
   the row carrying the freeze is in the causal past of the row carrying the read. The
   dates remain content and rank nothing.
4. *The bound relied on.* A digest here often names bytes whose author is not trusted by
   the reader: a stake's frozen file, a cut held elsewhere, evidence by digest alone. The
   author of a stake gains from two files with one digest. So the strength relied on is
   the collision bound of the algorithm, and the second-preimage bound only where the
   author of the named bytes is trusted.
5. *One algorithm, two spellings.* `sha-256` here is the pair `[-16, digest]` in a row,
   -16 being the COSE identifier of SHA-256.

## 6. The checks, and the three answers

The three answers are unchanged: **holds**, **pending**, **fails** with the sorted SET of
every failing check's token. Each statement of a register gets one answer, a cut and a
stake as much as a thing. An answer is a function of the set of statements and files held
when it was computed. The two phases are unchanged: a statement that fails phase A is
refused with phase A's tokens alone.

A thing that names a cut or a stake which fails, fails (`cut_unresolved`,
`stake_unresolved`). One that names a cut or a stake which is pending, or a cut by digest
alone, is pending.

**Phase A, shape.** The six tokens of `ciris/holon-decl/0`, and one more:

| reason | meaning |
|---|---|
| `spec_unknown` | A. `spec` is neither `ciris/hsl/0` nor, until the freeze, `ciris/holon-decl/0` |
| `digest_alg_unregistered` | A. A digest's `alg` is not a registered word |

A `statement`, a cut's `kind`, an `among`, a `step`, a `joint.is`, an `acts`, a `for.of`, a
reach's `kind`, a `field` or a stake's `state` that is not in its vocabulary is
`vocabulary_unregistered`, as any closed word is.

**Phase B, meaning.** Every token of `ciris/holon-decl/0` stands. Seven change their
wording and not their sense:

| reason | now reads |
|---|---|
| `view_without_consumer` | B. A view that no reader of any read of the register reads or is kept from |
| `consumer_conflict` | B. One reader id has two kinds in two reads of one thing |
| `consumer_without_budget` | B. The reader a certificate is for states no budget, or a certificate is for a set whose read states none |
| `certificate_unbound` | B. A certificate does not name a read of this holon, whether it is for a reader or the set, the reader where it is for one, its bound, and its basis. Or `kind` is `none` and it carries those members |
| `tier_uncarried` | B. A tier's `carried_by` is not a reader of its reads, or is not the reader its price is for |
| `evidence_digest` | B. Evidence carries a digest that is not the file's |
| `evidence_undigested` | B. A measured holon cites a file as evidence with no digest |

The new phase B checks, by what they protect:

| what | reasons |
|---|---|
| the cut | `cut_missing`, `cut_unresolved`, `cut_default_conflict`, `cut_groups_malformed`, `cut_mismatch` |
| readers | `read_without_readers`, `read_view_unresolved`, `position_unresolved`, `reader_alters_shown` |
| order | `order_missing`, `order_unresolved`, `order_unbacked` |
| the joint | `joint_unstated`, `joint_without_set`, `joint_unbacked`, `joint_not_measured_as_tier`, `joint_account_unresolved`, `readers_not_read_together` |
| the certificate | `certificate_joint_unmeasured`, `certificate_duplicate`, `exact_enclosure_wrong` |
| reach | `reach_unbacked` |
| the stake | `stake_unresolved`, `stake_file_unmatched`, `stake_branch_unresolved`, `stake_state_contradicts`, `stake_read_before_freeze`, `stake_unscored_as_measured` |

Each one:

| reason | meaning |
|---|---|
| `cut_missing` | B. A read names no cut and the register declares no default |
| `cut_unresolved` | B. A read, a `shares_with` or an item of evidence names a cut id that no cut statement carries, or one that fails |
| `cut_default_conflict` | B. Two cuts of one register say `default: true` |
| `cut_groups_malformed` | B. A grouping cut's `groups` names a cycle the cut does not declare, or its parts do not hold each place exactly once in rising order |
| `cut_mismatch` | B. An item of evidence states a cut other than the cut of the read its certificate or price is for |
| `read_without_readers` | B. A read's `readers` is empty, or one id occurs twice in it |
| `read_view_unresolved` | B. A reader's `reads` or `drops` names a view no declared thing carries, or lists one view as both read and kept from it |
| `position_unresolved` | B. A reader's position names a cycle the read's cut does not declare, or a place outside it |
| `reader_alters_shown` | B. A closure certificate is for a reader with `acts: shown`, or for a set that holds one |
| `order_missing` | B. A read of two or more readers states no order |
| `order_unresolved` | B. A `sequence` names an id that is not a reader of the read, leaves one out, or names one twice. Or `among` is not `sequence` and a sequence is given |
| `order_unbacked` | B. `among` is `any` and no evidence is cited. Or `among` is `not_stated` and the joint is not `not_measured` |
| `joint_unstated` | B. A read of two or more readers says `single` |
| `joint_without_set` | B. A read of one reader says `held`, `nothing` or `not_measured` |
| `joint_unbacked` | B. A joint is `held` with no `holds`, or `held` or `nothing` with no `measured_by` or no evidence. Or it is `single` or `not_measured` and carries those members |
| `joint_not_measured_as_tier` | B. A tier's closure certificate or its price is for a read whose joint is `not_measured` |
| `joint_account_unresolved` | B. A joint's `accounted_by` names an id no declared thing carries, or the joint is not `held` |
| `readers_not_read_together` | B. The reads of one thing under one cut name two or more distinct readers, and no read of the thing under that cut holds them all |
| `certificate_joint_unmeasured` | B. A certificate is for the set of a read whose joint is `single` or `not_measured` |
| `certificate_duplicate` | B. Two certificates of one thing have one `kind` and one `for` |
| `exact_enclosure_wrong` | B. An exact value does not lie in its enclosure, or `lo` is above `hi` |
| `reach_unbacked` | B. A `cone` reach cites no file of the repository as its basis |
| `stake_unresolved` | B. A certificate or a price names a stake id that no stake statement carries, or one that fails. Or a stake's `for` names a holon or a read that no declaration carries |
| `stake_file_unmatched` | B. A stake's or an amendment's path is not a file of the repository, or its digest is not the file's |
| `stake_branch_unresolved` | B. A scored stake reads a branch it did not name, or two branches of one line |
| `stake_state_contradicts` | B. A stake is `scored` with no `read`, or `not_scored` with one |
| `stake_read_before_freeze` | B. A stake's read, or an amendment, is dated before `frozen_at` |
| `stake_unscored_as_measured` | B. A certificate or a price of a `measured` thing, or one whose basis is `realised`, names a stake that is `not_scored` |

`stake_read_before_freeze` compares two dates of one register, which is one signer's.
Nothing is ranked across signers by a date, as now.

By what a party must hold to run the check (`reason_needs`):

| class | new reasons |
|---|---|
| `blob` | `digest_alg_unregistered`, `read_without_readers`, `reader_alters_shown`, `order_missing`, `order_unresolved`, `order_unbacked`, `joint_unstated`, `joint_without_set`, `joint_unbacked`, `joint_not_measured_as_tier`, `certificate_joint_unmeasured`, `certificate_duplicate`, `exact_enclosure_wrong`, `readers_not_read_together`, `cut_groups_malformed`, `stake_branch_unresolved`, `stake_state_contradicts`, `stake_read_before_freeze` |
| `set` | `joint_account_unresolved`, `cut_missing`, `cut_unresolved`, `cut_default_conflict`, `cut_mismatch`, `read_view_unresolved`, `position_unresolved`, `stake_unresolved`, `stake_unscored_as_measured` |
| `repository` | `reach_unbacked`, `stake_file_unmatched` |

`ladder_disagrees` is unchanged.

## 7. The register

`standard/registry/` holds one file per statement. `standard/HOLONS.md` is generated from
it and never edited, as now. For each read the generated file prints the read's cut by
digest, its readers, its order and its joint word, so that a `not_measured` joint shows in
the register and not only in a file.

The register holds 67 declarations of `ciris/holon-decl/0`: 53 hold and 14 are pending, by
the compiler's run of 2026-12-04. All have since been converted, and the register holds `ciris/hsl/0`. What follows is the rule.

### 7.1. The migration rule

A declaration `D` of `ciris/holon-decl/0` converts to one thing of `ciris/hsl/0` by these
steps and no others. Every member not named is copied byte for byte.

1. `spec` becomes `ciris/hsl/0`. `statement` is not added: an object without it is a thing.
2. Each view keeps `id`, `reads`, `status`, `evidence` and `specification`. Its `consumers`
   member is removed.
3. `reads` is added. For each view `V` in the order written, and each consumer `C` of `V`
   in the order written, it gains one read:
   `{ "id": "<V.id>/<C.id>", "readers": [ C' ], "joint": { "is": "single" } }`,
   where `C'` is `C` with one member added, `"reads": [ "<V.id>" ]`. No `cut` is written,
   so the read takes the register's default. No `order`, `position`, `acts` or `drops` is
   written.
3a. Where the consumers of `D` have two or more distinct ids, `reads` gains one more read,
   last: `{ "id": "all", "readers": [ ... ], "order": { "among": "not_stated" },
   "joint": { "is": "not_measured" } }`. Its readers are the distinct consumers in the
   order first written, each with `reads` holding every view it was a consumer of.
4. `certificate` becomes `certificates`, a list of that one certificate. Where it has
   `for: { view, consumer }`, that becomes
   `for: { "read": "<view>/<consumer>", "of": "reader", "reader": "<consumer>" }`.
5. `price.for: { view, consumer }` becomes
   `{ "read": "<view>/<consumer>", "reader": "<consumer>" }`.
6. Every `"sha256": h` becomes `"digest": { "alg": "sha-256", "value": h }`. Every
   `"digest": h` that is a bare string, in evidence by digest alone and in a run's inputs,
   becomes the same object.
7. `below` is copied. No `reach` is written, so each relation reads `not_stated`.
8. `carried_by` and `tested_against` are copied: a reader keeps its consumer's id.

The register gains ONE cut, written once by hand:

```json
{
  "spec": "ciris/hsl/0",
  "statement": "cut",
  "id": "ours",
  "name": "ours",
  "plain": "The context every declaration of this register was written in before cuts were named. It fixes nothing a checker can compare.",
  "kind": "frame",
  "default": true,
  "source": [ { "path": "standard/HSL-DRAFT.md" } ]
}
```

The rule has one condition: the read ids `<V.id>/<C.id>` of one declaration MUST be
distinct, and none may be `all`. Where they are not, the conversion stops and names the declaration. That the
67 meet the condition has not been run (Section 12).

A converted declaration says nothing new. Every one-reader read is `single`, every set of
readers is `not_measured`, every relation's reach
is `not_stated`, and every claim sits under `ours`. That is the honest content of a
register written before the joint was asked for.

### 7.2. Both forms until the freeze

Until the freeze the compiler accepts both spec strings. A statement of
`ciris/holon-decl/0` is converted in memory by the rule above and then checked as
`ciris/hsl/0`. Its digest in the generated register is the digest of its stored bytes, so
no file changes by being read. A register MAY hold both forms. At the freeze,
`ciris/holon-decl/0` is refused `spec_unknown`.

### 7.3. One declaration, before and after

`standard/registry/tiers.fluid_element.json`, with its prose members cut short by `...`.
Before:

```json
{
  "spec": "ciris/holon-decl/0",
  "id": "tiers.fluid_element",
  "status": "measured",
  "standing": "tier",
  "below": [ { "id": "tiers.molecule", "relation": "function", "basis": { "path": "...", "quote": "..." } } ],
  "views": [
    { "id": "staggered_chart", "reads": "density in cells and momentum on the cell faces ...",
      "consumers": [
        { "id": "continuity", "kind": "law", "stated": { "path": "...", "quote": "..." },
          "budget": { "quantity": "...", "bound": 0.2, "unit": "relative" } } ] },
    { "id": "hydrodynamic_block", "reads": "`H` = `(ρ, j_L)` ...",
      "consumers": [
        { "id": "own_next_state", "kind": "target", "stated": { "path": "...", "quote": "..." },
          "budget": { "quantity": "...", "bound": 0.02, "unit": "relative" } } ] }
  ],
  "certificate": {
    "kind": "closure",
    "for": { "view": "staggered_chart", "consumer": "continuity" },
    "bound": { "value": 0.18, "unit": "relative" },
    "basis": "realised",
    "evidence": [ { "path": "conformance/water_observatory/RESPONSE1_RESULTS.md",
                    "sha256": "f2feaecd...dae0", "quote": "..." } ]
  },
  "carried_by": "own_next_state",
  "price": {
    "for": { "view": "hydrodynamic_block", "consumer": "own_next_state" },
    "value": 0.039, "se": 0.0073, "null": [-0.0066, -0.0048],
    "unit": "relative", "reads": "carried",
    "evidence": [ { "path": "conformance/replace1/REPLACE1_RESULTS.md",
                    "sha256": "1beacfab...f9b6", "quote": "..." } ]
  }
}
```

After:

```json
{
  "spec": "ciris/hsl/0",
  "id": "tiers.fluid_element",
  "status": "measured",
  "standing": "tier",
  "below": [ { "id": "tiers.molecule", "relation": "function", "basis": { "path": "...", "quote": "..." } } ],
  "views": [
    { "id": "staggered_chart", "reads": "density in cells and momentum on the cell faces ..." },
    { "id": "hydrodynamic_block", "reads": "`H` = `(ρ, j_L)` ..." }
  ],
  "reads": [
    { "id": "staggered_chart/continuity",
      "readers": [
        { "id": "continuity", "kind": "law", "stated": { "path": "...", "quote": "..." },
          "budget": { "quantity": "...", "bound": 0.2, "unit": "relative" },
          "reads": [ "staggered_chart" ] } ],
      "joint": { "is": "single" } },
    { "id": "hydrodynamic_block/own_next_state",
      "readers": [
        { "id": "own_next_state", "kind": "target", "stated": { "path": "...", "quote": "..." },
          "budget": { "quantity": "...", "bound": 0.02, "unit": "relative" },
          "reads": [ "hydrodynamic_block" ] } ],
      "joint": { "is": "single" } }
  ],
  "certificates": [ {
    "kind": "closure",
    "for": { "read": "staggered_chart/continuity", "of": "reader", "reader": "continuity" },
    "bound": { "value": 0.18, "unit": "relative" },
    "basis": "realised",
    "evidence": [ { "path": "conformance/water_observatory/RESPONSE1_RESULTS.md",
                    "digest": { "alg": "sha-256", "value": "f2feaecd...dae0" }, "quote": "..." } ]
  } ],
  "carried_by": "own_next_state",
  "price": {
    "for": { "read": "hydrodynamic_block/own_next_state", "reader": "own_next_state" },
    "value": 0.039, "se": 0.0073, "null": [-0.0066, -0.0048],
    "unit": "relative", "reads": "carried",
    "evidence": [ { "path": "conformance/replace1/REPLACE1_RESULTS.md",
                    "digest": { "alg": "sha-256", "value": "1beacfab...f9b6" }, "quote": "..." } ]
  }
}
```

The converted tier holds: both of its reads are `single`. The declaration already says,
first among what it does not claim, that its closure and its price are read on different
carriers and of different views. HSL gives that sentence a member. A third read with both
readers in its set, and a joint of `not_measured`, would state it as data. The tier would
then still hold, because neither its certificate nor its price is for that third read, and
the register would show the unmeasured joint beside it.

## 8. Known answers to add

The vectors of `ciris/holon-decl/0` stand: 111 files, each of the 59 reasons expected by at
least one, 12 with more than one fault. The rule that every reason in the vocabulary is
expected by a vector stands, so each of the 29 new reasons needs one. To add:

| vector | the fault it carries, or what it shows |
|---|---|
| `admit-read_single` | none: one reader, `single`, under the default cut |
| `admit-read_three_joint_held` | none: three readers at positions 2, 4 and 8 of a 15-place cycle, joint `held` with a measure and evidence, a certificate for the set |
| `admit-joint_nothing` | none: two readers, joint `nothing` with a measure and evidence |
| `admit-joint_not_measured_on_a_rung` | none: `not_measured` on a thing that is not a tier |
| `admit-exact_q_sqrt2` | none: `(4 - sqrt 2)/32` in `["0.080805", "0.080806"]` |
| `admit-stake_not_scored` | none: a frozen stake with no read holds |
| `admit-stake_scored` | none: one branch per line read, dated after the freeze |
| `admit-reach_cone` | none: a cone of 1 cell per frame with a basis |
| `admit-reach_unbounded` | none: `unbounded` with no basis |
| `admit-migrated_equals_native` | none: a declaration of `ciris/holon-decl/0` and its conversion give the same answer |
| `pending-cut_by_digest` | none: a read names a cut by digest alone |
| `refuse-cut_missing` | a read with no cut, in a register with no default |
| `refuse-cut_unresolved` | a read names a cut id no statement carries |
| `refuse-cut_default_conflict` | two cuts say `default: true` |
| `refuse-cut_groups_malformed` | a place of the cycle is in two parts |
| `refuse-cut_groups_malformed-place-missing` | a place of the cycle is in no part |
| `refuse-cut_mismatch` | evidence taken under one cut, cited for a read under another |
| `refuse-read_without_readers` | `readers` is empty |
| `refuse-read_without_readers-twice` | one reader id twice in a read |
| `refuse-read_view_unresolved` | a reader reads a view no thing carries |
| `refuse-read_view_unresolved-both` | one view both read and kept from one reader |
| `refuse-position_unresolved` | place 16 of a 15-place cycle |
| `refuse-reader_alters_shown` | a closure certificate for a reader with `acts: shown` |
| `refuse-reader_alters_shown-in-a-set` | a closure certificate for a set that holds one |
| `refuse-order_missing` | two readers, no order |
| `refuse-order_unresolved` | a sequence that leaves a reader out |
| `refuse-order_unbacked` | `any` with no evidence |
| `refuse-joint_unstated` | two readers, `single` |
| `refuse-joint_without_set` | one reader, `not_measured` |
| `refuse-joint_unbacked` | `held` with no `measured_by` |
| `refuse-joint_unbacked-nothing-with-no-evidence` | `nothing` with no evidence |
| `refuse-joint_not_measured_as_tier` | a tier whose closure is for a read with joint `not_measured` |
| `admit-readers_together_not_measured` | none: two one-reader reads and a third read of both, order `not_stated`, joint `not_measured` |
| `admit-joint_accounted_by` | none: joint `held`, accounted for by a declared thing both readers are shown |
| `refuse-readers_not_read_together` | two readers in two one-reader reads of one thing, and no read of both |
| `refuse-joint_account_unresolved` | `accounted_by` names an id no thing carries |
| `refuse-order_unbacked-not-stated-on-held` | order `not_stated` on a joint that is `held` |
| `refuse-certificate_joint_unmeasured` | a certificate `of: set` on a `single` read |
| `refuse-certificate_duplicate` | two closure certificates for one reader of one read |
| `refuse-exact_enclosure_wrong` | `(4 - sqrt 2)/32` with the enclosure of `(4 + sqrt 2)/32` |
| `refuse-exact_enclosure_wrong-inverted` | `lo` above `hi` |
| `refuse-exact_not_in_lowest_terms` | `type_wrong`: coefficients and denominator share a factor |
| `refuse-reach_unbacked` | a cone with no basis |
| `refuse-stake_unresolved` | a certificate names a stake no statement carries |
| `refuse-stake_file_unmatched` | a stake's digest is not its file's |
| `refuse-stake_branch_unresolved` | a branch read that the stake did not name |
| `refuse-stake_branch_unresolved-two-of-one-line` | two branches of one line read |
| `refuse-stake_state_contradicts` | `not_scored` with a `read` member |
| `refuse-stake_read_before_freeze` | a read dated the day before `frozen_at` |
| `refuse-stake_unscored_as_measured` | a `measured` thing's certificate names a `not_scored` stake |
| `refuse-digest_alg_unregistered` | `alg` is `sha512` |
| `refuse-digest_value_length` | `type_wrong`: a `sha-256` value of 63 digits |
| `refuse-consumers_under_hsl` | `member_unexpected`: `views[].consumers` under `ciris/hsl/0` |
| `refuse-multi-read-three-faults` | `order_missing`, `joint_unstated` and `position_unresolved` in one read |
| `refuse-multi-tier-on-unmeasured-joint` | `joint_not_measured_as_tier` and `certificate_joint_unmeasured` together |
| `refuse-multi-stake` | `stake_file_unmatched`, `stake_state_contradicts` and `stake_branch_unresolved` in one stake |

## 9. What the claims mean

The formal content is in the Lean library, as now: `Closed` and the commuting square
(`lean/CIRISHolon/Object.lean`), `Tier` (`lean/CIRISHolon/Tier.lean`), the scene
certificate's two objects (`lean/CIRISHolon/SceneCert.lean`). They are stated for one view
and one reader. No Lean definition in this repository states the commuting square for a
set of readers. A closure certificate `of: set` therefore has no formal meaning here yet
beyond the declarer's `measured_by`. The parity theorems of Section 3.1 are CIRISOntology's
and are cited, not imported.

Nothing in this document is proved. The compiler will check that a statement is well
formed, that a certificate names what it is for, that a joint is stated, and that what is
cited exists and hashes as stated. It will not check that the evidence supports the claim.

## 10. Who uses it

**The physical holons of this repository.** Each must name its cut. The four cuts of the
beat survey (5, 6, 7 and 9 sub-steps per frame) are four `grouping` cuts, each with
`shares_with` and the gate that shows one walk, and a price read under one is declared
under that one. A held pattern is read at its positions in the cycle, which are times: its readers carry positions in the
beat's 15-place cycle, and a pattern held at two or three positions of the cycle is one read with a
stated order and joint. A group
of three patterns is a thing whose three members are its views, with a read `of: set` whose
joint is `held` and whose value is an exact third. A relation states its reach: a
whole-cell hop is a `cone` of one cell per frame with its basis, and a fractional hop is
`unbounded`. A read says whether it falls before or after the step.

**RATCHET's block language, and the agent's context policy version 7** (as relayed. No
record of either is held in this repository). A system is a thing. A stage is a reader. A
policy version is a `policy` cut, named by the digest of the policy's bytes, so a claim made
under version 7 is not a claim under version 8. A policy row is one reader's `reads` and
`drops`: what that stage is shown and what is kept from it. The context manifest is the
evidence. What each must do: declare each stage with `acts`, since a stage that can rewrite
its own context is not a read; seal the ORDER in which stages are shown, as a `sequence`;
measure closure for SETS of stages and not only per stage, and write `not_measured` where
that was not done; and seal the whole task's manifest as one object with one digest, so
that the joint of what all stages were shown can be asked of one thing.

**Scene certificates.** A scene is a `generated` holon, and its certificate is a section
law and a transport cost against a frozen reference sample. Under HSL the certificate is
for a read. A scene shown to one renderer is `single`. A scene whose attributes are shown
together (a building and its energy use, to one or several readers) must state the joint,
and a certificate `of: set` certifies the attributes together and not each alone. A
declarer of a scene must freeze the reference sample by digest, name the cut the sample was
taken under, and say `not_measured` where only the marginals were compared.

**A registry of frozen safety claims** (the public registry at ai-safety-claims.com, read
2026-12-04: eighteen contracts, each resolved YES, NO or OTHER by a qualifying attempt). An
attempt there is a method frozen before a hidden suite is run, and a certificate naming one
system, version and setup. In HSL the freeze is a stake, with the suite named by digest and
`not_scored` until the run. The setup is a cut, so a certificate for version n is not one
for n+1. The named system is a thing. Its certificate is for a read. Three of its
requirements are reads of a set. A bundle of certificates issued apart (control,
correction, access, proxy tracking) is a thing whose views are the four, with one read of
them together and a certificate `of: set`: the bundle's verdict. An auditor and the system
it audits are two readers of one read, and "independent" is that read's joint, measured
and `nothing`, not assumed. Coordination that no observed message explains is a joint that
is `held` with no `accounted_by`, on readers whose relation states its reach. What HSL
gives such a registry is the form and its checks. It gives no red team, no independent
operator, no second architecture and no method that finds a hidden route.

**A program that says what it will not run** (a phone game on this repository's kernel S8b,
2027-01-02; the first case here that has been run). The game is a `simulated` thing, and its
engine is the kernel's module, held by digest. Its `frame` cut is the game as it is played:
one player, one screen, the listed worlds. Its one read has one reader, a person, and its
joint is `single`. Its certificate is `none`, because nobody has measured what the picture
shows a person. Its `rules` name the kernel by digest, the worlds it runs, and the one use,
play. They then list the uses that need a module of their own, with a review and a license
(`requires_separate_module`), and the uses refused to everybody (`never_allowed`). A small
gate in the program carries the same lists. It refuses by reason before the kernel starts
and before a world is laid. A test fails when the statement and the gate differ, and six
planted faults in them are caught.

What the case showed. The reference compiler refused the first version, which named no cut
(`cut_missing`); the second holds. The compiler does not read the lists of uses, since
`rules` is free text: here the program's own test holds them, and not the language. A gate
in open code is a first line and no wall, because whoever has the code can take it out, and
the statement says so under `not_claimed`.

## 11. Being governed

Section 9 of `ciris/holon-decl/0` stands as the working assumption: the statement stays an
unsigned blob named by the digest of its stored bytes, each claim is one `scores` row of
the family `holon:claim`, and nothing is signed. The family keeps its name. What HSL asks
of the CEG draft, section by section of its revision -05, is in
`standard/HSL-CEG-05-ADDENDUM.md`. How a claim is carried is CEG's to rule. Admitting a
family and freezing either format are the research lead's alone.

A row would mean, and no more: "this signer says the checks of `ciris/hsl/0` held for this
claim, for this reader or this set, under this cut, over these digests".

## 12. What is not claimed, and what is weak

Everything listed in Section 10 of `ciris/holon-decl/0` still holds, except its line that a
joint consumer of two views is not expressible. In addition:

- **No CDDL is written.** `standard/holon_decl.cddl` is the schema of `ciris/holon-decl/0`.
  The tables of Section 4 are prose.
- **No compiler change is made.** `standard/tools/holonc.py` accepts `ciris/holon-decl/0`
  only. Every check of Section 6 that is new is a design and has never run.
- **No vocabulary file and no vector exists** for the new words and reasons. Section 8 is a
  list of names.
- **The migration has not been run.** The rule of Section 7.1 is stated. Whether the read
  ids of each of the 67 declarations are distinct is unchecked.
- **The joint measure is not defined by the language.** A declarer states, in
  `measured_by`, how the set's holding was measured. Two declarers can write `nothing`
  under two measures of different strength, and both hold.
- **`nothing` is as strong as its measure.** A measure that sees only pairs reads nothing
  on the parity state of Section 3.1, where the three together hold one whole bit.
- **Exact values need a checker.** The enclosure test is integer arithmetic that nobody has
  written. Two fields are registered. An exact value in another field cannot be written.
- **The governed carriage is CEG's to rule.** Nothing here binds the row format.
- **A converted register says nothing about the joint.** Every migrated read is `single`
  or `not_measured` and every claim sits under `ours`, a `frame` cut that fixes nothing.
- **Readers of two things are not forced together.** `readers_not_read_together` looks
  inside one thing. Readers of two things that should have been read as one set are joined
  only when a declarer writes a thing whose views are the two (Section 10, bundles).
- **`accounted_by` is the declarer's word.** Nothing checks that the named source explains
  the joint. Telling a shared source from a coupling takes an intervention, and the
  evidence of the joint is where that run is cited.
- **`acts` is OPTIONAL.** A closure certificate stands for a reader whose `acts` is not
  stated. That is a leniency of this draft, kept so that the migration is mechanical.
- **`order.step` is a word.** Nothing checks that the cited run read before or after its
  step.
- **Evidence states its cut only if the declarer writes it.** `cut_mismatch` fires on
  evidence that names another cut. Evidence that names none is taken under the read's cut
  on the declarer's word.
- **`shares_with` is an assertion.** Its evidence must exist. Nothing checks that it shows
  one process.
- **A `frame` cut owes only a source.**
- **Reach is declared on a relation, not derived.** A cone's basis is a file. Nothing
  checks that the file bounds anything.
- **A stake's date is the register's word.** `frozen_at` is compared with the read's date.
  Neither is checked against a commit.
- **A sealed stake is `not_scored` here** whatever its owner knows.
- **`reads` has three meanings by depth**, and `drops` two (a thing's dropped blocks, a
  reader's withheld views). A rename is the research lead's to rule.
- **A permitted or a refused use has no member.** The worked case of a program that says
  what it will not run puts its uses in `rules`, which nothing checks. Owed: a member
  `uses`, a list of `{ use, answer, reason, evidence }` whose `answer` is a closed word
  (runs, requires a separate module, never allowed) and whose evidence is the gate that
  carries it out, by digest. Even then a compiler would show that a gate is named, and not
  that it holds.
- **No Lean definition of closure for a set** (Section 9).
- **The prior art of Section 3.7 is unread.**

## 13. Prior work, and what was taken from it

Section 11 of `ciris/holon-decl/0` stands. Added:

- **`ciris/holon-decl/0`**: everything not changed above, and the list of what it could not
  say, which is where the read of a set comes from.
- **The CEG draft, revision -05**: sets and sequences as distinct encodings (its
  Section 4.3), which is the distinction between `readers` and `order.sequence`. Its
  Section 9.6 on correlated sources.
- **CIRISOntology**: the parity theorems and the cap, by name (Section 3.1).
- **The CIRIS trace context manifest draft**: a per-call record of what a stage was shown
  and what was withheld, checked against a versioned policy. It is the nearest thing in use
  to a `policy` cut with `reads` and `drops`.
- **The works of Section 3.7**, unread, credited as convergent where HSL meets them.
