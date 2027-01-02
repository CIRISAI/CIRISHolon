---
title: "The Holon Situation Language"
abbrev: "HSL"
category: info
submissiontype: independent
docname: draft-moore-ciris-hsl-latest
number:
date: 2027-01-02
v: 3
keyword:
 - holon
 - situation
 - certificate
 - joint
 - multi-scale simulation
 - provenance
 - formal verification
venue:
  github: "CIRISAI/CIRISHolon"
  latest: "https://github.com/CIRISAI/CIRISHolon/tree/main/ietf"

author:
 -
    fullname: Eric Moore
    organization: CIRIS L3C
    email: eric@ciris.ai

normative:
  RFC2119:
  RFC8174:
  RFC8259:
  RFC8610:
  RFC6234:
  RFC6920:

informative:
  RFC7942:
  I-D.moore-scitt-ciris-ceg:
    title: "Signed Attestation Rows of the CIRIS Epistemic Grammar and Their Relationship to SCITT"
    author:
      - name: Eric Moore
    date: 2026-11
    seriesinfo:
      Internet-Draft: draft-moore-scitt-ciris-ceg-05
  CCAP:
    title: "CIRIS Crypto Agility Plan"
    author:
      - name: Eric Moore
    date: 2026-12
    target: https://github.com/CIRISAI/CIRISStandards/blob/main/ccap/CCAP.md

--- abstract

A holon is a thing that is a whole and a part: it has its own state,
and it is read by what stands on it.  The Holon Situation Language
(HSL) states a situation of holons: which things there are, in what cut
they are taken, who reads them together and in what order, what the
readers hold as a set, what certifies that, and what was staked before
the run.  A statement is data.  A reference compiler checks it against
closed vocabularies and a fixed set of checks, and answers holds,
pending, or fails, with the set of reasons.

The primitive is the read: a set of readers, in an order, under a named
cut, with what the set carries.  One consumer reading one view, the
primitive of the unsubmitted holon declaration draft this document
replaces, is the read with one reader, and says so with a closed word.

The document defines no new mathematics.  What a certificate means is
defined elsewhere, in the declarer's formal library and doctrine; this
document says how a claim is written down and what may not be written.
It is version 0 of a draft and is not frozen.  Nothing is signed.

--- middle

# Introduction

A multi-scale model is a stack of levels, each a coarser reading of
the one below.  In the project this document comes from, such a level
is called a holon, and the same thing is described in several places
with nothing tying them together:

* formally, as a Lean bundle of a view, a step, a coarse update and the
  commuting square as a field;
* in prose, as a definition document and a table of rows;
* as a value in one simulation engine;
* as a drawable rung of a scale ladder in a rendering engine.

Each uses its own words for how a thing is known ({{status}}).  The
earlier form of this work, the holon declaration, tied the descriptions
together and made each claim owe its backing.  Its unit was one
consumer reading one view, and its own list of what it could not say
began with "a joint consumer of two views".

The record of the declaring repository shows that the missing case is
the common one ({{why}}).  On the walk, a charge third is held by three
patterns together and by none of them alone.  The same walk taken at a
different cut has a different price.  A hop by a fraction of a cell
reaches every cell of its row.  A read placed before the step and a
read placed after it are different walks.  A format whose unit is one
reader can pass every check and leave the joint unasked.  HSL makes the
read of a set the unit, and makes "the joint was not measured" a thing a
declarer has to write.

The aim of the earlier form stands: everything a CIRIS engine shows or
computes is a declared holon, and a renderer is one more reader, with
its budget in pixels.

## Purpose {#purpose}

The engine this format comes from controls representation: what is
explicit, what stays latent, which boundaries are refined, which
errors are tolerated, and which outcomes are called equivalent.  Its
charter (`engine/MISSION.md` in the repository) sets one line for all
of that: the identity, the approximations and the governing boundaries
of a holon remain auditable by everyone they affect.  This document
serves that line.  It exists so that:

* an approximation, a residual, a chosen grain and a failure are
  inspectable outputs and not implementation secrets;
* an engine that cannot certify that a chosen grain preserves the
  outcome being claimed refuses the claim, and the refusal is as
  visible as a success ({{checks}});
* no holon receives a bypass: a root obeys the same composition and
  certification rules as every child, and a picture that looks
  plausible does not stand in for a certificate;
* the certificate format travels with the program, so that those
  affected can inspect, reproduce, challenge and fork the rules that
  shaped their representation.

There is a second purpose, and it follows from the first.  A holon is
information: a declared, checkable model of some part of the world,
with the engine and the evidence that realise it named by digest.  Such
information can be hazardous.  A certified model can be damaging in its
creation, in being perceived, in being held, or in being used, and the
more exactly it is certified the more usable it is.  A statement gives
that hazard a handle.  Because a statement is one blob with one digest,
and each claim about it is one signed row that cites that digest
({{governed}}), a carrier handles a holon with the same objects it
handles everything else with: rows, digests, scopes and tombstones.
The aim is twofold: that a hazardous holon is moderated as any other
hazardous content is, and that anything at all can be named by its
digest and declared dangerous, with the metadata a reader needs,
without the thing itself being revealed.  This document defines none
of the rules for that; the carrier defines them, and {{hazard}} states
how far they reach today, which is not yet as far as they reach for
other content.

The charter also sets what this format is not.  It is not an authority
over what a signed row means, over whom a reader trusts, or over
transport; those belong to the documents that define them
({{related}}).  A numerical claim is not complete because a member for
it exists: it needs an executable realisation and a certificate.  The
charter's test for the whole is that certificates transfer to measured
reality.  A statement says how each claim is known ({{status}}); it
does not show that transfer, and the compiler does not check it.

## Scope {#scope}

This document specifies the five statements ({{statements}}), the
closed vocabularies ({{vocab}}), the checks and the three answers
({{checks}}), the register and the migration ({{register}}) and the
known answers to add ({{vectors}}).  It does not specify how any
engine computes a holon.  It does not define how a set's holding is
measured: a declarer states the measure ({{joint}}).  It does not
specify a wire encoding ({{governed}} records what is asked of the
carrier).  It defines no signature, receipt or transparency mechanism;
a claim is carried by the signed row of {{I-D.moore-scitt-ciris-ceg}}
({{related}}).

The format identifier is the string `ciris/hsl/0`.  Version 0 is NOT
frozen.  The member list will change.  Nothing is signed, and no signed
row exists.  Nothing should pin to this version.

## Conventions and Definitions {#terms}

{::boilerplate bcp14-tagged}

Keywords are used in this document only where a check named in
{{checks}} or a row of a table of this document states the requirement.

Holon:
: The thing declared.

Situation:
: What a register states: its things, its cuts, the reads taken, what
  certifies them and what was staked.

Carrier:
: A holon's state, in words, and its unit where it has a length.

Step:
: How a holon's state comes about: computed by an engine, generated by
  rule, or given.

View:
: A reading of a holon's state that something else takes.

Budget:
: What a reader needs of a view.  It is not a claim that the need is
  met.

Regime:
: Where the statement is meant to hold.  (The declarer's tier table
  uses "window" for something else, the range of budgets over which the
  carried set does not change.  That is `budget_window` here.)

Status:
: How the declarer knows what it declares.

Standing:
: What the holon is to the ladder.

Cut:
: The context a claim is made in.  On the walk, a grouping of the
  beat's steps into what is read together.  In an agent, a policy
  version: which stage is shown which source.  Elsewhere, a frame
  stated in words.  A cut is named by digest.

Reader:
: Whoever takes a view.  A reader is a consumer of the earlier form (an
  id, a kind, a budget) with two additions: what it is shown and what
  is kept from it, and its position in a named cycle of the cut.

Read:
: A set of readers, the order in which they read or are shown, the
  cut, and the joint.

Joint:
: What the set of readers holds that no member holds.  It is stated on
  every read by one of four closed words.

Certificate:
: The claim that a need is met: for one reader of a read, or for the
  set, with a bound no looser than the budget, and evidence.

Stake:
: A claim frozen before its run, with the branches it named and, once
  run, the branch read.

Reach:
: How far influence from the holon below extends per step: inside a
  cone of stated size, or without bound.

Register:
: The set of statements held by one repository, and the generated
  document that lists them ({{register}}).

The compiler:
: The reference compiler, `standard/tools/holonc.py` in
  CIRISAI/CIRISHolon ({{checks}}).

Where this document says the compiler "refuses" a statement, it means
the answer is `fails`, and nothing about a signed row.

# Changes from the Unsubmitted Holon Declaration Draft {#changes}

This document is a renamed and extended draft, not a revision.  The
earlier `draft-moore-ciris-holon-decl-00` (format `ciris/holon-decl/0`)
was never submitted, and a first submission is -00.  This document
supersedes it.  Each section of the earlier draft that still stands is
carried here, rewritten for five statement kinds.  What changed:

| | the holon declaration, `ciris/holon-decl/0` | here, `ciris/hsl/0` | where |
|---|---|---|---|
| name | the Holon Declaration | the Holon Situation Language.  A holon is still a holon | title |
| spec string | `ciris/holon-decl/0` | `ciris/hsl/0`.  Both are accepted until the freeze | {{statements}}, {{both}} |
| kinds of statement | one: a declaration of a holon | five: thing, cut, read, certificate, stake | {{statements}} |
| the primitive | a view and one consumer | a read: readers as a set, an order, a cut, and the joint | {{read}} |
| `views[].consumers` | a list under each view | removed.  Readers stand in `reads` | {{read}} |
| the joint | "a joint consumer of two views" was listed as not expressible | REQUIRED on every read.  One reader says `single` | {{joint}} |
| the cut | no member | a statement of its own, named by digest.  Every read has one.  One default per register | {{cut}} |
| order | no member | `order` on every read of two or more readers | {{order}} |
| certificate | one per holon, for a view and a consumer | a list, each for a read: for one reader of it, or for the set | {{certificate}} |
| numbers | finite decimals | finite decimals, or an exact value with a decimal enclosure | {{exact}} |
| stake | a kill's date only | a statement of its own: frozen digest, branches, `not_scored` or the branch read | {{stake}} |
| reach | not said.  A relation was silent on locality | `reach` on a relation: `cone` with a size, `unbounded`, or `not_stated` | {{reach}} |
| a reader that acts | not said | `acts` on a reader.  A closure claim does not apply to a reader that alters what it is shown | {{acts}} |
| digests | a member named `sha256` | `digest: { alg, value }`.  `sha-256` is the one registered word | {{digests}} |
| budget units | eleven | fifteen: `tokens`, `beats`, `half_cells`, `nats` added | {{readers}} |
| status, standing, step, relation, the three answers | | unchanged | {{status}} to {{relation}}, {{checks}} |
| reasons | 59 | 88: the 59, and 29 new | {{checks}} |

# The Two Rules {#rules}

The first rule is that of the earlier form: a statement says only what
the declarer can back, and says which kind of backing it is.  A status
owes something, a certificate owes something, a cut owes its
definition, a stake owes its frozen bytes, and a claim with nothing
behind it is refused by name.

The second rule is new: nothing about a set is read from silence.  A
read states its readers as a set and states the joint.  A relation that
says nothing of reach says `not_stated`, and no check treats it as
local.  A stake that has not been run says `not_scored`, and no check
treats it as a result.  In each case the word for "not done" is a
closed word that the declarer writes, so that "nobody asked" is not
mistaken for "it was checked and is fine".

{{notclaimed}} lists what the checks do not establish; it is long.

# Why the Joint Is the Primitive {#why}

Each point below rests on a record of the declaring repository.  The
physics is that programme's walk: cells, frames, one cell per frame,
three frames to a beat.  "On the walk" means in that model and in the
run cited.

## Some Content Is Held Only Jointly {#why-joint}

On the walk the held patterns of the diagonal read number 108.  They
fall into 36 groups of three that the walk cycles into one another.  No
single pattern has a charge of exactly one third at a word (0 of 108).
Every one of the 36 groups, read together, leaves exact thirds.  The
record's words: "The thirds of the words are a property of the group,
not of a member" (`conformance/omega/HELD_CHARGE1_RESULTS.md`).  The
five-bit word of matter is the plainest case.  Five signs with even
parity make 16 words (`conformance/omega/FRAME_SIXTEEN1_RESULTS.md`, S2,
which holds as arithmetic; the same record says the parity rule is
read off the charges).  Any four of the five signs are free.  The
parity is a fact about all five and about no smaller set.

The exact theorem is in CIRISOntology, cited here by name and not
copied.  In `Core/Third.lean`, `pairwise_blind_to_parity` and
`third_sees_parity`: for three fair bits with the third the
exclusive-or of the first two, every pair sees nothing, and the three
together see one whole bit.  `Core/ThirdCap.lean` proves that one bit
is the most three binary slots can hold in this way.

So a format with one reader per claim has no place for the content that
matters most on the walk.  That is why the read is a set.

## Locality Is a Setting {#why-locality}

On the walk a hop by a whole number of cells lands on one cell: the
signal has a cone.  A hop by any fraction of a cell reaches every cell
of the row, with an amplitude that falls as one over the distance
(`conformance/omega/DRIFT1_STAKE.md`, "What it is in real space":
"every cell of the row has nonzero weight").  The same stake says the
one-cell-per-frame state machine holds for the undriven walk and does
not hold for the driven one.  So "the layer below acts only nearby" is
a claim about a setting.  HSL makes a relation state its reach, and a
cone owes evidence ({{reach}}).

## The Same Walk at a Different Cut Is a Different World {#why-cut}

The beat was cut into 5, 6, 7 and 9 sub-steps per frame.  The walk is
the same to `1.58e-15` (gate G-U).  The price an interacting particle
pays is not: `0.0205132`, `0.0186593`, `0.0184431`, `0.0182152`, with
the three directions alike in every cut
(`conformance/unify/BEAT_SURVEY2_PART1_RESULTS.md`, level 3).  A number
measured under one cut is not the number under another.  So every read
names its cut, and a claim does not move to another cut without its own
evidence.

## What a Pattern Holds Depends on Where in the Cycle It Is Read {#why-cycle}

A "place" in the held-reads records is a position in the fifteen-step
beat: a time in the cycle, not a cell.  Of the 108 held patterns, 36 are
held at exactly one position of the cycle, 60 at two and 12 at three
(`conformance/omega/HELD_READS1B_RESULTS.md`).  A pattern held at two or
three positions answers with the mean of the charges of its positions,
and for none of the 72 is that mean the charge of one position
(`HELD_CHARGE1_RESULTS.md`, branch C-MEAN).  This is not an example of
content spread over space.  It is why a reader carries a `position` in a
named cycle, and why reads at several positions are one read with an
order.

## Order Is Part of What Is Read {#why-order}

On the walk a frame is a travel and then a read.  Run as a read and then
a travel it is the mirror walk (the declaring repository's statement of
the walk, the straight line, step 4).  The two orders are two different
walks built from the same parts.  So a read states the order of its
readers and where it falls against the step.

## What Follows for This Language {#why-follows}

These are consequences for HSL.  They are stated as rules of a format
and not as philosophy.

* "A and B" needs one cut and an order.  Two claims certified
  separately are not thereby certified together.  In HSL the
  conjunction of two reads is a third read, with both readers in its
  set, one cut, a stated order and its own joint.
* Independence of witnesses is measured, not presumed.  A read of two
  readers whose joint is `not_measured` says nothing of whether they
  are independent.  The signed-row draft states the same fact for
  signed sources: "correlated sources are discounted, and fully
  correlated sources count as one", and sources that coordinate on one
  decisive act show no correlation before it
  ({{I-D.moore-scitt-ciris-ceg}}, Section 9.6).
* A set of records can hold what no record holds.  This is the mosaic:
  each reader is shown something harmless and the set holds something
  that is not.  A certificate per reader therefore cannot be the last
  word.  HSL lets a certificate be for the set, and refuses a tier on a
  read whose joint was not measured.
* The order of examination is evidence.  What a reader was shown first
  bounds what it could have made of what came second.  A read records
  its order, and a record of what a reader was shown is kept apart from
  a record of what it then changed ({{acts}}).
* A claim names its cut.  A claim with no cut resolves to the
  register's default, which is declared once and printed with every
  claim.

## Prior Art, Credited as Convergent {#why-prior}

None of the works below was opened for this document.  Each is marked
UNREAD, and a search is owed before the freeze.

* Situation semantics: truth relative to a situation, with partial
  information (Barwise and Perry, 1983).  UNREAD.
* The situation calculus (McCarthy and Hayes, 1969).  UNREAD.
* Quantum logic (Birkhoff and von Neumann, 1936), and contextuality
  (Kochen and Specker, 1967; Bell, 1964), for the failure of free
  conjunction.  UNREAD.
* SysML and UML: modelling languages that model without owing.  UNREAD.

Where HSL arrives at a result of one of these, that is a convergent
finding and the credit is theirs.  What HSL adds is two things.  Every
statement owes something: a source, a certificate, a price, a kill or a
stake.  And the joint is checked: a read that leaves it out is refused,
and a read that did not measure it says so and cannot be a tier.

# The Statements {#statements}

A statement is one JSON object {{RFC8259}}.  Three kinds stand in a
file of their own and carry the member `statement`: `thing`, `cut` and
`stake`.  Two kinds are members of a thing, because each is about a
holon: a read (in `reads`) and a certificate (in `certificates`).  An
object with no `statement` member is a thing.

{{cddl}} gives the schema in CDDL {{RFC8610}}.  The compiler's phase A
refuses an unknown member at any depth.  The spec string of every
statement is `ciris/hsl/0`; until the freeze `ciris/holon-decl/0` is
also accepted ({{both}}).  Any other string fails `spec_unknown`.

## Thing {#thing}

A thing is a holon.  Its members are the following.  A member the table
does not name stands as it stood in the holon declaration.

| member | required | what it holds |
|---|---|---|
| `spec` | yes | `ciris/hsl/0` |
| `statement` | no | `thing` when present |
| `id` | yes | lower-case words of letters, digits and underscores, joined by full stops, at most 128 bytes: `ladder.atoms`, `air` |
| `name`, `plain` | yes | its name, and one or two plain sentences saying what it is |
| `status` | yes | {{status}} |
| `standing` | yes | {{standing}} |
| `carrier` | yes | `state`, in words; `unit_log10_m` where it has a length |
| `step` | yes | `kind` ({{step}}); for `computed`, exactly one of `engine` (a file of the repository) and `engine_external` |
| `below` | yes | a list, possibly empty, of `{ id, relation, basis?, reach? }` ({{relation}}, {{reach}}) |
| `depicts` | no | `{ id }`: this holon is a picture of that one |
| `parts` | no | `{ id, what, status, source? }`: a part known in another way than the whole |
| `source` | by status | `{ path, note?, quote? }` or `{ external, edition? }` |
| `views` | yes | a list of `{ id, reads, status?, evidence?, specification? }`.  `consumers` is removed |
| `reads` | yes | a list, possibly empty, of reads ({{read}}) |
| `regime` | by certificate | where it is meant to hold, in words |
| `budget_window` | tier (others may) | `[low, high]`: the budgets over which what is carried does not change; or the word `not_measured`.  A tier MUST say one or the other |
| `row` | recorded only (others may) | `{ path, quote }`: the row of the record this declares, quoted |
| `remainder` | no | what it owes upward, in words; never checked |
| `certificates` | yes | a list of one or more certificates ({{certificate}}).  `[ { "kind": "none" } ]` says there is none.  Replaces `certificate` |
| `price` | tier and sector (a recorded row may) | {{price}}.  `for` names a read and a reader.  It MAY carry `stake`, and its `value` MAY be exact |
| `carried_by` | tier only | the id of a reader: the reader its price is for |
| `tested_against` | sector only | the ids of readers it was tested against and is not carried by |
| `drops` | no | `{ what, price, closed? }`: what was closed and dropped, at what cost, and how closed it was |
| `kill` | wager only | `{ text, stated_at }`: what would show it wrong, and the date that was said |
| `draw` | by status | `marks`, `label`, `join_below`, `join_above`, `fade_owed`; for a rung of the scale ladder, `rung` and `span_z` |
| `parameters` | no | a map from a name (an id) to `{ value, unit, source }`.  A `value` MAY be exact ({{exact}}) |
| `rules` | no | a list of lines in plain words.  Free text, never checked |
| `evidence`, `plants` | no | {{kernel-members}} |
| `not_claimed`, `owed` | no | free text, never checked |

Every member named `sha256` is replaced by `digest: { alg, value }`
({{digests}}).

## Cut {#cut}

A cut is the context a claim is made in.  It is a file of its own in the
register.

| member | required | what it holds |
|---|---|---|
| `spec` | yes | `ciris/hsl/0` |
| `statement` | yes | `cut` |
| `id` | yes | lower-case words of letters, digits and underscores, joined by full stops, at most 128 bytes |
| `name`, `plain` | yes | its name, and one or two plain sentences saying what is read together |
| `kind` | yes | `grouping`, `policy` or `frame` ({{cutkinds}}) |
| `default` | no | `true` on exactly one cut of a register |
| `cycles` | grouping (others may) | a list of `{ id, length, unit }`: a named cycle, its number of places, and the unit of one place |
| `groups` | grouping | `{ cycle, parts }`: `parts` is a list of lists of places, in order: each inner list is what is read together |
| `version` | policy | the policy's own version word |
| `definition` | grouping and policy | evidence: the file that defines the cut, with its digest |
| `source` | frame | references, as for a thing |
| `shares_with` | no | `{ cut, evidence }`: this cut and the named one are cuts of one process.  The evidence is REQUIRED |
| `not_claimed`, `owed` | no | free text, never checked |

A place is a whole number from 1 to the cycle's `length`.

A cut is named by digest.  Its name is the digest of the stored bytes of
its statement, under the algorithm of {{digests}}.  Inside a register a
read names a cut by `id` and the compiler resolves the id to the
digest.  The generated register and every prototype row print the
digest.  A read MAY name a cut held elsewhere as `{ digest, name }`; the
answer is then pending.

A claim belongs to its cut.  A certificate or a price is for a read, a
read has one cut, and so each claim has exactly one cut.  A claim under
one cut is not evidence under another.  An item of evidence MAY carry
`cut`, the id of the cut it was taken under.  Where it does, that cut
MUST be the read's (`cut_mismatch`).

A register declares at most one cut with `default: true`
(`cut_default_conflict`).  A read with no `cut` member takes it.  A read
with no `cut` in a register with no default fails (`cut_missing`).  A
read, a `shares_with` or an item of evidence that names a cut id no cut
statement carries fails (`cut_unresolved`).

## Read {#read}

A read replaces `views[].consumers`.  It is a member of a thing's
`reads`.

| member | required | what it holds |
|---|---|---|
| `id` | yes | one line of text of at most 128 bytes, unique among the thing's reads |
| `cut` | no | the id of a cut of the register, or `{ digest, name }`.  Absent: the register's default |
| `readers` | yes | a list of one or more readers.  It is a set: its order carries no meaning, and no id occurs twice (`read_without_readers`) |
| `order` | two or more readers | `{ among, sequence?, step?, evidence? }` ({{order}}) |
| `joint` | yes | `{ is, holds?, measured_by?, value?, unit?, accounted_by?, evidence? }` ({{joint}}) |
| `budget` | no | the set's need: `{ quantity, bound, unit }`.  A certificate for the set requires it |

A reader:

| member | required | what it holds |
|---|---|---|
| `id`, `kind` | yes | as a consumer's ({{readers}}) |
| `budget`, `holon`, `stated`, `pin` | by kind | as a consumer's |
| `reads` | yes | a list of one or more views this reader is shown.  A view of this thing is its id.  A view of another declared thing is `{ holon, view }` |
| `drops` | no | a list of views kept from this reader, written the same way |
| `position` | no | `{ cycle, at }`: a cycle of the read's cut, and the place in it at which this reader reads |
| `acts` | no | `none`, `elsewhere` or `shown` ({{acts}}) |

A reader's `reads` and `drops` MUST name views that a declared thing
carries, and MUST NOT list one view as both (`read_view_unresolved`).

The primitive of the holon declaration is the read with one reader whose
`reads` holds one view and whose `joint` is `{ "is": "single" }`.

The word `reads` now stands at three depths, each with its own type.  A
view `reads` the state (words).  A reader `reads` views (ids).  A
thing's `reads` are its read statements.  A price's `reads` (`carried`
or `dropped`) is unchanged.  {{notclaimed}} lists this as weak.

## Certificate {#certificate}

The kinds are those of the holon declaration: `closure`, `scene`,
`bound`, `floor` and `none`.  A certificate is attached to a read.

| member | required | what it holds |
|---|---|---|
| `kind` | yes | one of the five |
| `for` | not for `none` | `{ read, of, reader? }`.  `of` is `reader` (then `reader` names a reader of that read) or `set` (then the certificate is for the readers together) |
| `bound` | not for `none` | `{ value, unit }`.  `value` is a finite decimal or an exact value ({{exact}}) |
| `basis` | not for `none` | `price` or `realised` |
| `evidence` | not for `none` | a file, a gate or an external item ({{certs}}).  An item MAY carry `cut` |
| `parts` | scene | `section_law`, `transport_cost` and its frozen `reference` |
| `stake` | no | the id of a stake statement this certificate was staked by |

A certificate `of: reader` is compared with that reader's budget.  A
certificate `of: set` is compared with the read's own `budget`, and it
requires a read of two or more readers whose joint is `held` or
`nothing` (`certificate_joint_unmeasured`).  No two certificates of one
thing have the same `kind` and the same `for` (`certificate_duplicate`).

The price is its own member ({{price}}).  Its `for` is `{ read, reader }`.
A price is for one reader: it is that reader's held-out increment.

## Stake {#stake}

A stake is a claim frozen before its run.  It is a file of its own in
the register.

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
| `state` | yes | `not_scored` or `scored` ({{stakestates}}) |
| `read` | scored only | `{ branches, at, evidence }`: the ids of the branches read, the date, and the record |
| `not_claimed`, `owed` | no | free text, never checked |

`not_scored` is a legitimate state.  A stake that is `not_scored` and
well formed holds: it says a claim was frozen with these bytes on this
date, and no more.  This is the member for "evidence stated, score
withheld".  A stake whose record is sealed is `not_scored` here until
its owner reads it.

A certificate or a price MAY name a stake.  If the thing is `measured`,
or the certificate's basis is `realised`, the stake MUST be `scored`
(`stake_unscored_as_measured`).

# The Closed Vocabularies {#vocab}

`standard/vocabulary.json` is the one copy for the words of the holon
declaration, and it will hold the words of this document.  The tables
here restate them; where they disagree, the file holds.  A statement
that uses a word not listed fails with `vocabulary_unregistered`.
Words are added to the file with a dated note in the source of this
document, and nowhere else.  The file also holds, for each token, the
label the draw engine shows, the meaning of each check token, and the
class of each check ({{checks}}).

## Status: How the Declarer Knows {#status}

| status | meaning | owes |
|---|---|---|
| `simulated` | computed by a named engine: a file of the declaring repository, or one held elsewhere (then the answer is pending) | a computed step, with an engine |
| `measured` | a result of the declaring repository, read from its record | a source; a certificate whose file evidence carries a digest |
| `catalogue` | a value published elsewhere | a source |
| `declared` | an input taken as given | a source |
| `wager` | a chosen position that could be wrong | a dated kill |
| `illustration` | a picture | NO certificate; a draw view with a label |
| `proved`, `model_checked`, `case_checked` | the thing is checked, not measured ({{kernel-members}}) | evidence that includes a check run |
| `unchecked` | nobody has checked it | nothing |

A view MAY carry its own status, which overrides the holon's for that
view.  The first six words are the draw layer's, adopted as they stand.
They do not replace the other vocabularies in use, and version 0 does
not claim to.  A thing's `row` carries the status words of the
declarer's own record: the compiler refuses the quotation if the record
does not contain it, and the words are carried and not interpreted.
"IN THE ENGINE" is not a status: it says a CI gate reproduces a number,
which is a kind of evidence, and a thing so marked is `measured`.

## Standing: What It Is to the Ladder {#standing}

| standing | meaning | owes |
|---|---|---|
| `tier` | a closed view that a reader carries | a closure certificate, and a `price` that reads carried for the reader named in `carried_by`; `budget_window`, or the word that it was not measured; and every read that its closure certificate or its price is for MUST have a joint that is not `not_measured` (`joint_not_measured_as_tier`).  A one-reader read meets this by `single` |
| `sector` | a closed view that the readers it was tested against do not carry | a closure certificate, and a `price` that reads dropped for a reader in `tested_against` |
| `rung` | a scale shown or used with no closure claim | nothing more |
| `input` | taken from outside the ladder | nothing more |
| `medium` | something others are seen through or conditioned on | at least one view |
| `recorded` | a row of the declaring repository's own ladder, declared as the record words it | `row`; when `measured`, a record cited with the words it rests on.  It is excused the certificate a measured holon otherwise owes |
| `function` | a pure function of what it is given, with no state of its own | a computed step (`function_not_computed`); it implies no closure claim |

`tier` and `sector` are the distinction the declarer's definition
document drew: the reader selects what is carried, and that reader may
be a conservation law, the tier above, or a renderer's frame.  So
`carried_by` may name a reader of any kind.  A tier is closed and
carried, and both are measured; they may be for different readers: what
a view closes against, and who carries it.  `recorded` exists so that a
row can be declared without being promoted.  Whatever the standing, a
certificate that is given MUST name what it is for ({{certificate}}).

## Step {#step}

| kind | meaning |
|---|---|
| `computed` | its state is computed by an engine.  It may or may not change in time |
| `static` | it is given as it stands, and nothing computes it |
| `generated` | built by rule from a seed.  It has no dynamics: motion shown is animation |
| `measured` | its motion is read from a record |
| `declared` | its motion is given from outside |

## Relation to What Is Below {#relation}

| relation | meaning | owes | a cross-fade across it |
|---|---|---|---|
| `function` | this holon's reading is a function of the one below | a basis: a file that shows it | is honest |
| `shared_edge` | the two are built to show the same thing in the same place where they meet | a basis: a file that says so | is what the builder intended, and is not licensed by the rule for `function` |
| `theory_change` | the one below is a different theory | | is refused |
| `context` | nothing here is derived from the one below | | MUST say, in `fade_owed`, what would make it honest |

`function` and `theory_change` are the rule the scale ladder's code
states: a fade is honest only when the coarser picture is a function of
the finer one.  `shared_edge` and `context` are this document's, to
describe what the engine does where that rule is not met.  Neither is
checked beyond the basis file existing.  `shared_edge` is a weaker claim
than `function`, and version 0 lets it pass without a written debt.
That is a leniency of this version, not a finding.

### Reach {#reach}

An entry of `below` MAY carry `reach`: how far influence from the holon
below extends.

| reach | form | meaning | owes |
|---|---|---|---|
| `cone` | `{ kind: "cone", size, unit, per, basis }` | within one `per` of time, nothing below further than `size` (in `unit`) affects this holon's reading | a basis: a file of the repository that shows the bound (`reach_unbacked`) |
| `unbounded` | `{ kind: "unbounded", basis? }` | no such bound: any part of the holon below can affect the reading in one step | nothing.  It claims no locality |
| `not_stated` | `{ kind: "not_stated" }` | the declarer has not said | nothing |

`unit` and `per` are budget units ({{readers}}).  An entry with no
`reach` reads as `not_stated`.  Locality is declared and owes evidence.
It is never assumed: no check, and no reader of a register, may take
`not_stated` for a cone.

## Readers, Budgets and Positions {#readers}

A reader's `kind` is a consumer's of the holon declaration:

* `renderer`;
* `tier_above`, which MUST name, in `holon`, a declared holon that
  stands on this one;
* `law`, which MUST cite, in `stated`, a file where the law is written;
* `target`, the stated quantity a gate, a stake or a search was read
  against; it is not a law, and it MUST cite `stated` likewise;
* `person`;
* `verifier`; or
* `dependent`, with `pin`: a component built on this one at a version.

One reader id MUST NOT have two kinds in one thing (`consumer_conflict`).
The reason tokens keep the word "consumer": a reader is a consumer with
a position.

A budget is `{ quantity, bound, unit }`, the bound a finite number not
below zero, or the exact-agreement form `{ quantity, agrees_with, over }`
(the need is agreement with a stated reference over stated cases; only a
bound of zero meets it).  A renderer's budget MUST be in `px` (position)
or `level` (one step of an 8-bit display channel) (`budget_unit_mismatch`).
A reader MAY state no budget; the reader a certificate is for MUST state
one (`consumer_without_budget`).  The budget units are the eleven of the
holon declaration (`px`, `level`, `relative`, `coefficient`, `cells`,
`frames`, `absolute`, `bits`, `seconds`, `metres` and `count`) and four
more:

| unit | one of it is |
|---|---|
| `tokens` | one token of a model's context or output |
| `beats` | one beat of the walk: three frames |
| `half_cells` | half of one cell of the walk's grid |
| `nats` | one natural unit of information |

A `position` is `{ cycle, at }`.  `cycle` MUST be a cycle of the read's
cut and `at` a place of it (`position_unresolved`).  On the walk the
beat is a cycle of 15 places, and a pattern held at positions 2, 4 and 8
is one read of three readers at those positions.  A position is a time
in the cycle.  It is not a cell.

A reader kind `stage`, for a stage of an agent or a block of a pipeline,
is proposed and is not in this document: none of the kinds above fits a
stage, so the agent's use in {{uses}} waits on that word.

## Kinds of Cut {#cutkinds}

| kind | meaning | owes |
|---|---|---|
| `grouping` | the places of a named cycle, grouped in order into what is read together | `cycles`, `groups` whose parts hold each place of the cycle exactly once and in rising order (`cut_groups_malformed`), and `definition` |
| `policy` | a version of a rule that says which reader is shown which source | `version`, and `definition` with a digest |
| `frame` | a context stated in words | a source |

A `frame` cut is the weakest.  It names a context and fixes nothing a
checker can compare.  The word `cut` is also a word of the `join`
vocabulary ({{marks}}), where it means a hard switch between two rungs
of a drawing.  The two are in different vocabularies and do not meet.

## Order {#order}

`order` is `{ among, sequence?, step?, evidence? }`.

| `among` | meaning | owes |
|---|---|---|
| `sequence` | the readers read, or are shown, one after another | `sequence`: a list holding each reader's id exactly once (`order_unresolved`) |
| `together` | the readers are shown at one step, and none sees what another made of it | nothing more |
| `any` | the order was varied and what is read does not depend on it | evidence (`order_unbacked`) |
| `not_stated` | nobody recorded the order | a joint that is `not_measured` (`order_unbacked` otherwise) |

A `sequence` is given only when `among` is `sequence` (`order_unresolved`).

| `step` | meaning |
|---|---|
| `after_step` | the read falls after the holon's step: a travel, then a read |
| `before_step` | the read falls before it: a read, then a travel |

A read of two or more readers MUST carry `order` (`order_missing`).  A
read of one reader MAY carry `order` with `step` alone.  `step` is
optional in this draft and is checked for its word only.

## The Joint {#joint}

`joint` is REQUIRED on every read.  `joint.is` is one of four words.

| `is` | meaning | owes |
|---|---|---|
| `single` | the read has one reader, on purpose | exactly one reader (`joint_unstated` if there are more) |
| `held` | the set holds something no member holds | `holds`: what, in words.  `measured_by`: how the set's holding was measured, in words.  `evidence`.  It MAY give `value` and `unit` (`joint_unbacked`) |
| `nothing` | it was measured, and the set holds nothing beyond its members | `measured_by` and `evidence` (`joint_unbacked`) |
| `not_measured` | nobody measured it | nothing.  The read cannot stand as a tier, and no certificate may be for the set |

A read of two or more readers MUST NOT say `single`
(`joint_unstated`).  A read of one reader MUST say `single`
(`joint_without_set`).  A joint that is `single` or `not_measured` MUST
NOT carry `holds`, `measured_by` or evidence (`joint_unbacked`).

A shared source.  A joint that is `held` MAY carry `accounted_by`, a list
of ids of declared things: the declarer says these, shared by the
readers, account for what the set holds (a common source, a shared
training set, one upstream stage).  Each MUST be a declared thing, and
the joint MUST be `held` (`joint_account_unresolved`).  A joint that is
`held` with no `accounted_by` says the set holds it and no shared source
is named.  The member separates "they agree because they were shown the
same thing" from "they agree and nothing shown explains it".  It is the
declarer's word, backed by the joint's evidence.

Every reader of a thing is read together once.  If the reads of one
thing under one cut name two or more distinct readers, the thing MUST
carry a read under that cut whose `readers` holds every one of them
(`readers_not_read_together`).  That read's joint MAY be `not_measured`
and its order `not_stated`.  So two readers declared in two one-reader
reads do not pass in silence: the declarer writes, in a closed word,
that nobody measured them together.

The language does not define the joint measure.  `measured_by` is the
declarer's statement of it: for example the whole-only share of
CIRISOntology's `Core/Third.lean`, a held-out increment, or an exact sum
over a group.  The compiler checks that the measure is stated and that
evidence is cited.  It does not check that the measure is a good one.

## Read Against Step: A Reader That Acts {#acts}

What a reader was shown is one record.  What it then changed is another.
`acts` says which case a reader is in.

| `acts` | meaning |
|---|---|
| `none` | the reader changes nothing |
| `elsewhere` | the reader changes something, and not what it is shown |
| `shown` | the reader can alter what it is shown |

A reader with `acts: shown` is not a read in the sense of this document:
what it takes depends on what it did.  A `closure` certificate MUST NOT
be for such a reader, nor for a set that holds one
(`reader_alters_shown`).  Absent, `acts` is not stated, and this draft
lets a closure certificate stand ({{notclaimed}}).

## Certificates {#certs}

A certificate other than `none` MUST carry (`certificate_unbound`):

* `for`: a read of this holon, whether it is for a reader or for the
  set, and the reader where it is for one;
* `bound`: `{ value, unit }`, in the budget's unit and no looser than
  it (for a `floor`, no lower than it) (`certificate_exceeds_budget`);
* `basis`: `price` (an a-priori bound) or `realised` (a cost measured on
  the run cited);
* evidence: `{ path, digest? }`, a file of the repository; `{ gate }`,
  the whole message of an `ok "..."` line of `engine/ci-gates.sh`; or
  `{ external }`, which makes the answer pending.  A `measured` holon's
  file evidence MUST carry its digest (`evidence_undigested`), and the
  digest MUST be the file's (`evidence_digest`);
* for `scene`: `parts.section_law` and `parts.transport_cost`, and under
  the latter `reference`, the frozen sample `{ path, digest, frozen_at
  }` (`scene_certificate_incomplete`).

A certificate of kind `none` carries none of those members.  A
certificate's bound is never below zero (`bound_negative`).  A `scene`
certificate is for a `generated` holon and no other, and a generated
holon holds no other kind: it has no fine motion to close over, so
`Closed` does not describe it (`scene_not_generated`).  A scene
certificate `of: set` certifies the readers together: the joint of what
they are shown, and not each alone.

### The Price {#price}

A price is not a certificate; it is its own member:

~~~
price: { for: { read, reader }, value, se?, null?, unit,
         reads, evidence, stake? }
~~~

It is a held-out increment: the prediction the named reader's target
loses when this block leaves the dictionary, as the declarer's
removability gate reads it, or as an earlier search of the record read
the same increment (the evidence says which).  It is a price, with
nothing removed from the running system.  `value` may be below zero.
`se` is its standard error and `null` its null reads, where the record
gives them.

`reads` is `carried` or `dropped`, and MUST be what the numbers give
(`price_contradicts_standing`):

carried:
: `value - 2*se` is above the reader's budget, and no null is above it.

dropped:
: anything else.  A price exactly at the budget is dropped, and so is one
  within two standard errors above it.  That is a convention of this
  format, chosen so that "carried" is never read from noise.

A tier's price MUST read carried and a sector's dropped.  The reader
MUST have a bounded budget in the price's unit (`price_unbound`), and
when a `budget_window` is given as two numbers that budget MUST lie
strictly inside it (`budget_outside_window`).  A price needs a `regime`
(`regime_missing`).  Only a tier, a sector or a recorded row may carry
one.

### Exact Values {#exact}

A `value` is a finite decimal, or an exact value:

`{ field, coefficients, denominator, enclosure: [lo, hi] }`

| `field` | `coefficients` | the value |
|---|---|---|
| `q` | `[a]` | `a / denominator` |
| `q_sqrt2` | `[a, b]` | `(a + b sqrt 2) / denominator` |

The coefficients are integers.  The denominator is an integer above
zero, and it shares no common factor with all the coefficients
(`type_wrong` otherwise).  `lo` and `hi` are decimal numerals written as
text, so that a checker reads them exactly, with `lo` not above `hi`.
The value MUST lie in `[lo, hi]` (`exact_enclosure_wrong`).  A checker
decides that in integers: for `q_sqrt2` it clears the denominators and
compares squares, with the signs taken into account.

An example, a one-place charge at place 2 of the declaring repository's
held-charge record (`conformance/omega/HELD_CHARGE1_RESULTS.md`):

~~~ json
{ "field": "q_sqrt2", "coefficients": [4, -1], "denominator": 32,
  "enclosure": ["0.080805", "0.080806"] }
~~~

Wherever a check compares a number, an exact value is compared by its
enclosure, on the side that is against the declarer: `hi` for an
at-most bound, `lo` for a floor and for a price that must read carried.
A wide enclosure so costs the declarer and nobody else.  An exact value
MAY stand as a certificate's `bound.value`, a price's `value`, a joint's
`value` and a parameter's `value`.  A budget's bound stays a finite
decimal.

### Quotations {#quotations}

Any `{ path }` reference (a source, a basis, a law's `stated`, a row,
file evidence) MAY carry `quote`.  The words MUST then occur in that
file, runs of white space counting as one space (`quote_not_found`).  A
quotation MUST be at least 30 characters and MUST NOT start or end
inside a word (`quote_fragment`): a status word or a single number is
not a quotation.  Matching is exact: case, markdown marks and Unicode
code points all count.

A `measured` row under `recorded` MUST cite, with words, a record other
than the file its row is quoted from (`source_not_record`): a row is not
its own record.  And no statement of the register may cite the register
itself or the fixtures of {{vectors}} (`self_cited`).

## Marks, Labels and Joins {#marks}

`draw.marks` are the draw engine's kinds: `quad`, `line`, `arc`,
`disc`, `box`, `prism`, `sphere`, `rod`, `patch`, `glyph`, `run` and
`image`.  `draw.label` is the words a viewer is shown.  A join, below or
above, is `fade`, `cut` or `none`.  An illustration MUST have a draw
view (`illustration_undrawn`).  For a rung of the scale ladder the label
MUST be the engine's own label for that status, checked against the
engine (`join_disagrees`).  For anything else the label is the
declarer's and is not checked.

## Members for a Thing That Is Checked, Not Measured {#kernel-members}

These members were added to the holon declaration for a causal kernel
that is checked, not measured.  They stand as they were.

* Statuses `proved`, `model_checked`, `case_checked` and `unchecked`.
  One of the first three owes evidence that includes a check run
  (`check_unbacked`).
* Evidence as a run: `{ run, inputs: [{ digest, name }], printed,
  repository?, commit? }`: the command, its inputs by digest, and the
  line it printed.
* Evidence by digest alone: `{ digest, name, repository?, commit? }`: a
  file held elsewhere.  Both forms make the answer pending: the
  compiler repeats no run and fetches nothing, so both are the
  declarer's attestation.  A bare digest string of the earlier form is
  now `{ alg, value }` ({{digests}}).
* `evidence` on a view and on the holon, apart from a certificate's.
* `plants`: `{ what, planted, caught, evidence? }`: faults put in on
  purpose and how many were caught (`plants_miscounted` if more caught
  than planted).
* `specification` on a view: `{ status, states, evidence }`: the
  definition the view is checked against, where that definition is
  itself `proved` or `model_checked` (`specification_unbacked`
  otherwise).  The view's own status says what is true of the code.
* A run's input may be a whole tree: `{ tree, repository }`, a git
  commit id.  It is not a digest and nothing checks it.

## The States of a Stake {#stakestates}

| `state` | meaning | owes |
|---|---|---|
| `not_scored` | frozen, and no branch has been read here | no `read` member (`stake_state_contradicts`) |
| `scored` | the run was made and its branches read | `read`: the branches, each one of the stake's own, at most one per `line` (`stake_branch_unresolved`); the date, not before `frozen_at` (`stake_read_before_freeze`); and evidence (`stake_state_contradicts`) |

A stake's path, and each amendment's, MUST be a file of the repository
whose digest is the stated one (`stake_file_unmatched`).  An amendment
is dated no earlier than `frozen_at` (`stake_read_before_freeze`).

## Digests {#digests}

A digest is `{ alg, value }`.  It replaces every member named `sha256`
and every bare digest string: in file evidence, in a scene's reference
sample, in evidence by digest alone, in a run's inputs, in a stake and in
a cut's definition.

| `alg` | `value` |
|---|---|
| `sha-256` | 64 lower-case hexadecimal digits {{RFC6234}} (`type_wrong` otherwise) |

`sha-256` is the only registered word: the name of SHA-256 in the IANA Named Information Hash Algorithm Registry {{RFC6920}}.  Another word is refused in phase
A (`digest_alg_unregistered`), with a token of its own so that a party
can tell "I do not hold this algorithm" from "this word is misspelt".

**Digests where statements are governed.** Five rules hold wherever these statements are
carried as signed rows ({{governed}}). They follow the CIRIS Crypto Agility Plan ({{CCAP}},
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

# The Checks and the Three Answers {#checks}

The reference compiler is `standard/tools/holonc.py`.  It executes
nothing a statement names and reads no path outside the repository.  For
each statement of a register, a cut and a stake as much as a thing, it
gives one answer:

holds:
: every check held and everything cited is held here.

pending:
: every check held, but it cites evidence or an engine not held here, or
  it stands on a statement that is pending.  Pending is never counted as
  holds.

fails:
: with the set of every failing check's token, sorted.

These three words were `admitted`, `waiting` and `refused` in an early
form.  They were renamed because the CIRIS Constitution and kernel use
those words for other things: Valid, Invalid and Waiting are the answers
of verifying a statement, and admitted and refused are what a substrate
does to a row.  This is a third thing, a check of a statement against
the files of one repository.

An answer is a function of the set of statements and files held when it
was computed.  It is not final: a statement that holds today fails when
one it stands on is corrected.  Nothing is ranked across signers by a
date.  `stated_at` and `frozen_at` are content; "current" will have to
be decided by which row supersedes which ({{governed}}), never by the
later date.  `stake_read_before_freeze` compares two dates of one
register, which is one signer's.

The answer is a set so that it does not depend on the order in which an
implementation runs its checks.  There are two phases, and the phase is
the only ordering.  A statement that fails phase A is refused with phase
A's tokens alone, because nothing more can be read from it safely.  In
phase B every remaining check runs on every well-shaped statement and
all failures are reported together.

A thing that names a cut or a stake which fails, fails (`cut_unresolved`,
`stake_unresolved`).  One that names a cut or a stake which is pending,
or a cut by digest alone, is pending.  A thing that stands on a failing
one fails (`below_fails`), and one that stands on a pending one is
pending.  Two cases give `below_unresolved` instead, because there is no
one statement to stand on: the one below failed phase A, or its id is
carried by more than one statement (each copy is `id_duplicate`).

## Phase A, Shape {#phase-a}

`spec_unknown`, `member_missing`, `member_unexpected`, `type_wrong`,
`id_malformed`, `vocabulary_unregistered`, and one more:

| reason | meaning |
|---|---|
| `spec_unknown` | A. `spec` is neither `ciris/hsl/0` nor, until the freeze, `ciris/holon-decl/0` |
| `digest_alg_unregistered` | A. A digest's `alg` is not a registered word |

A `statement`, a cut's `kind`, an `among`, a `step`, a `joint.is`, an
`acts`, a `for.of`, a reach's `kind`, a `field` or a stake's `state` that
is not in its vocabulary is `vocabulary_unregistered`, as any closed
word is.

## Phase B, Meaning {#phase-b}

Every check of the holon declaration stands.  By what they protect:

| what | reasons |
|---|---|
| what it stands on | `below_unresolved`, `below_cycle`, `below_fails`, `relation_unbacked`, `depicts_unresolved`, `id_duplicate` |
| what the status owes | `source_missing`, `source_not_found`, `quote_not_found`, `quote_fragment`, `source_not_record`, `self_cited`, `row_missing`, `kill_missing`, `simulated_not_computed`, `engine_missing`, `certificate_owed`, `illustration_certified`, `illustration_undrawn`, `check_unbacked`, `plants_miscounted`, `specification_unbacked` |
| readers and budgets | `medium_without_view`, `view_without_consumer`, `consumer_conflict`, `consumer_unresolved`, `budget_unit_mismatch` |
| the certificate and what it is for | `certificate_unbound`, `consumer_without_budget`, `certificate_exceeds_budget`, `bound_negative`, `price_contradicts_standing`, `price_unbound`, `budget_outside_window`, `regime_missing`, `scene_not_generated`, `scene_certificate_incomplete` |
| evidence | `evidence_missing`, `evidence_not_found`, `evidence_digest`, `evidence_undigested`, `gate_not_found` |
| what the standing owes | `tier_uncertified`, `price_missing`, `tier_uncarried`, `tier_window_unstated`, `carried_not_tier`, `sector_untested`, `function_not_computed` |
| how it is drawn | `fade_across_theories`, `fade_unbacked`, `join_disagrees` |
| the engine against the registry | `ladder_disagrees` |

Seven keep their token and change their wording and not their sense:

| reason | now reads |
|---|---|
| `view_without_consumer` | B. A view that no reader of any read of the register reads or is kept from |
| `consumer_conflict` | B. One reader id has two kinds in two reads of one thing |
| `consumer_without_budget` | B. The reader a certificate is for states no budget, or a certificate is for a set whose read states none |
| `certificate_unbound` | B. A certificate does not name a read of this holon, whether it is for a reader or the set, the reader where it is for one, its bound, and its basis.  Or `kind` is `none` and it carries those members |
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
| `order_unresolved` | B. A `sequence` names an id that is not a reader of the read, leaves one out, or names one twice.  Or `among` is not `sequence` and a sequence is given |
| `order_unbacked` | B. `among` is `any` and no evidence is cited.  Or `among` is `not_stated` and the joint is not `not_measured` |
| `joint_unstated` | B. A read of two or more readers says `single` |
| `joint_without_set` | B. A read of one reader says `held`, `nothing` or `not_measured` |
| `joint_unbacked` | B. A joint is `held` with no `holds`, or `held` or `nothing` with no `measured_by` or no evidence.  Or it is `single` or `not_measured` and carries those members |
| `joint_not_measured_as_tier` | B. A tier's closure certificate or its price is for a read whose joint is `not_measured` |
| `joint_account_unresolved` | B. A joint's `accounted_by` names an id no declared thing carries, or the joint is not `held` |
| `readers_not_read_together` | B. The reads of one thing under one cut name two or more distinct readers, and no read of the thing under that cut holds them all |
| `certificate_joint_unmeasured` | B. A certificate is for the set of a read whose joint is `single` or `not_measured` |
| `certificate_duplicate` | B. Two certificates of one thing have one `kind` and one `for` |
| `exact_enclosure_wrong` | B. An exact value does not lie in its enclosure, or `lo` is above `hi` |
| `reach_unbacked` | B. A `cone` reach cites no file of the repository as its basis |
| `stake_unresolved` | B. A certificate or a price names a stake id that no stake statement carries, or one that fails.  Or a stake's `for` names a holon or a read that no statement carries |
| `stake_file_unmatched` | B. A stake's or an amendment's path is not a file of the repository, or its digest is not the file's |
| `stake_branch_unresolved` | B. A scored stake reads a branch it did not name, or two branches of one line |
| `stake_state_contradicts` | B. A stake is `scored` with no `read`, or `not_scored` with one |
| `stake_read_before_freeze` | B. A stake's read, or an amendment, is dated before `frozen_at` |
| `stake_unscored_as_measured` | B. A certificate or a price of a `measured` thing, or one whose basis is `realised`, names a stake that is `not_scored` |

There are 88 reasons: the 59 of the holon declaration and these 29.
Each reason is also classed, in the vocabulary's `reason_needs`, by what
a party must hold to run its check.  The classes of the 59 are
unchanged.  The new ones:

blob:
: the statement alone: `digest_alg_unregistered`,
  `read_without_readers`, `reader_alters_shown`, `order_missing`,
  `order_unresolved`, `order_unbacked`, `joint_unstated`,
  `joint_without_set`, `joint_unbacked`, `joint_not_measured_as_tier`,
  `certificate_joint_unmeasured`, `certificate_duplicate`,
  `exact_enclosure_wrong`, `readers_not_read_together`,
  `cut_groups_malformed`, `stake_branch_unresolved`,
  `stake_state_contradicts`, `stake_read_before_freeze`.

set:
: the statements it names: `joint_account_unresolved`, `cut_missing`,
  `cut_unresolved`, `cut_default_conflict`, `cut_mismatch`,
  `read_view_unresolved`, `position_unresolved`, `stake_unresolved`,
  `stake_unscored_as_measured`.

repository:
: the declarer's files: `reach_unbacked`, `stake_file_unmatched`.

A `repository` check, seen from outside, is the declarer's attestation
and not a verified fact.  A `{ gate }` evidence is the clearest case.  It
becomes checkable by a third party only when the file travels by digest;
a third party that re-runs it says so in its own name.

`ladder_disagrees` runs the other way from the rest: it checks the
engine against the registry.  The engine prints each rung's name, unit,
status label, band, cuts and the kinds of mark it emits.  A statement
that names a rung MUST agree in all of them; two statements MUST NOT
claim one rung; and a rung the engine draws that no statement carries is
itself a refusal.

# The Register {#register}

`standard/registry/` holds one file per statement.  `standard/HOLONS.md`
is generated from it (`holonc.py --write`) and never edited:
`holonc.py --check` fails if it differs, and it is not written while any
statement fails.  It lists each statement's digest, so an edit to a
statement shows in the generated file.  For each read the generated file
prints the read's cut by digest, its readers, its order and its joint
word, so that a `not_measured` joint shows in the register and not only
in a file.  This document does not reproduce it.

As of 2026-12-04 the register holds 67 declarations of
`ciris/holon-decl/0`: 53 hold and 14 are pending, by the compiler's run
of that day.  All have since been converted, and the register holds `ciris/hsl/0`.  Each already exists somewhere in
the record: the rungs of the scale ladder, the rows of the declarer's
tier table, the tiers of its sandbox engine, the layers of a digital
twin, `air`, and the declarer's frame.  A register written before the
joint was asked for says nothing of it, as {{migration}} shows.

## The Migration Rule {#migration}

A declaration `D` of `ciris/holon-decl/0` converts to one thing of
`ciris/hsl/0` by these steps and no others.  Every member not named is
copied byte for byte.

1. `spec` becomes `ciris/hsl/0`.  `statement` is not added: an object
   without it is a thing.
2. Each view keeps `id`, `reads`, `status`, `evidence` and
   `specification`.  Its `consumers` member is removed.
3. `reads` is added.  For each view `V` in the order written, and each
   consumer `C` of `V` in the order written, it gains one read:
   `{ "id": "<V.id>/<C.id>", "readers": [ C' ], "joint": { "is":
   "single" } }`, where `C'` is `C` with one member added, `"reads": [
   "<V.id>" ]`.  No `cut` is written, so the read takes the register's
   default.  No `order`, `position`, `acts` or `drops` is written.
   3a. Where the consumers of `D` have two or more distinct ids,
   `reads` gains one more read, last: `{ "id": "all", "readers": [ ...
   ], "order": { "among": "not_stated" }, "joint": { "is":
   "not_measured" } }`.  Its readers are the distinct consumers in the
   order first written, each with `reads` holding every view it was a
   consumer of.
4. `certificate` becomes `certificates`, a list of that one
   certificate.  Where it has `for: { view, consumer }`, that becomes
   `for: { "read": "<view>/<consumer>", "of": "reader", "reader":
   "<consumer>" }`.
5. `price.for: { view, consumer }` becomes `{ "read":
   "<view>/<consumer>", "reader": "<consumer>" }`.
6. Every `"sha256": h` becomes `"digest": { "alg": "sha-256", "value":
   h }`.  Every `"digest": h` that is a bare string, in evidence by
   digest alone and in a run's inputs, becomes the same object.
7. `below` is copied.  No `reach` is written, so each relation reads
   `not_stated`.
8. `carried_by` and `tested_against` are copied: a reader keeps its
   consumer's id.

The register gains one cut, written once by hand:

~~~ json
{
  "spec": "ciris/hsl/0",
  "statement": "cut",
  "id": "ours",
  "name": "ours",
  "plain": "The context every declaration of this register was
    written in before cuts were named.  It fixes nothing a checker
    can compare.",
  "kind": "frame",
  "default": true,
  "source": [ { "path": "standard/HSL-DRAFT.md" } ]
}
~~~

(The line break inside `plain` is for this document only.)  The rule has
one condition: the read ids `<V.id>/<C.id>` of one declaration MUST be
distinct, and none may be `all`.  Where they are not, the conversion
stops and names the declaration.  That the 67 meet the condition has not
been run ({{notclaimed}}).

A converted declaration says nothing new.  Every one-reader read is
`single`, every set of readers is `not_measured`, every relation's reach
is `not_stated`, and every claim sits under `ours`.  That is the honest
content of a register written before the joint was asked for.

## Both Forms Until the Freeze {#both}

Until the freeze the compiler accepts both spec strings.  A statement of
`ciris/holon-decl/0` is converted in memory by the rule above and then
checked as `ciris/hsl/0`.  Its digest in the generated register is the
digest of its stored bytes, so no file changes by being read.  A
register MAY hold both forms.  At the freeze, `ciris/holon-decl/0` is
refused `spec_unknown`.

## One Read, Before and After {#example}

A fragment of a declaration of the fluid element, with prose members cut
short by `...`.  Before:

~~~ json
{ "spec": "ciris/holon-decl/0", "id": "tiers.fluid_element",
  "views": [ { "id": "staggered_chart", "reads": "...",
    "consumers": [ { "id": "continuity", "kind": "law",
      "stated": { "path": "...", "quote": "..." },
      "budget": { "quantity": "...", "bound": 0.2,
                  "unit": "relative" } } ] } ],
  "certificate": { "kind": "closure",
    "for": { "view": "staggered_chart", "consumer": "continuity" },
    "bound": { "value": 0.18, "unit": "relative" },
    "basis": "realised",
    "evidence": [ { "path": "...",
                    "sha256": "f2feaecd...dae0" } ] } }
~~~

After:

~~~ json
{ "spec": "ciris/hsl/0", "id": "tiers.fluid_element",
  "views": [ { "id": "staggered_chart", "reads": "..." } ],
  "reads": [ { "id": "staggered_chart/continuity",
    "readers": [ { "id": "continuity", "kind": "law",
      "stated": { "path": "...", "quote": "..." },
      "budget": { "quantity": "...", "bound": 0.2,
                  "unit": "relative" },
      "reads": [ "staggered_chart" ] } ],
    "joint": { "is": "single" } } ],
  "certificates": [ { "kind": "closure",
    "for": { "read": "staggered_chart/continuity",
             "of": "reader", "reader": "continuity" },
    "bound": { "value": 0.18, "unit": "relative" },
    "basis": "realised",
    "evidence": [ { "path": "...", "digest": { "alg": "sha-256",
                    "value": "f2feaecd...dae0" } } ] } ] }
~~~

The full declaration also has a price for a second reader of a second
view, so its closure and its price are read on different carriers and of
different views, as it already says among what it does not claim.  HSL
gives that sentence a member.  A third read with both readers in its set
and a joint of `not_measured` would state it as data.  The tier would
still hold, because neither its certificate nor its price is for that
third read, and the register would show the unmeasured joint beside it.

# Known Answers to Add {#vectors}

The vectors of the holon declaration stand: 111 files under
`standard/vectors/*.json`, each holding `{ expect, declarations,
ladder?, register? }`, each of the 59 reasons expected by at least one,
12 with more than one fault.  With `register: true` the statements are
checked as the register's are, where the fixtures may not be cited.
`expect` is `holds`, `pending`, or the exact set of reason tokens the
statements give between them.  `holonc.py --vectors` runs them and fails
if any reason in the vocabulary is expected by no vector, or if fewer
than three vectors carry more than one fault.  A second implementation
is conformant when it gives the same answers on these vectors.  The
fixtures under `standard/vectors/fixture/` stand in for evidence, a law
and an engine.  They are evidence of nothing.

The rule that every reason in the vocabulary is expected by a vector
stands, so each of the 29 new reasons needs one.  None of the vectors
below exists yet; the table is the list of names to add.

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
| `admit-readers_together_not_measured` | none: two one-reader reads and a third read of both, order `not_stated`, joint `not_measured` |
| `admit-joint_accounted_by` | none: joint `held`, accounted for by a declared thing both readers are shown |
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
| `refuse-order_unbacked-not-stated-on-held` | order `not_stated` on a joint that is `held` |
| `refuse-joint_unstated` | two readers, `single` |
| `refuse-joint_without_set` | one reader, `not_measured` |
| `refuse-joint_unbacked` | `held` with no `measured_by` |
| `refuse-joint_unbacked-nothing-with-no-evidence` | `nothing` with no evidence |
| `refuse-joint_not_measured_as_tier` | a tier whose closure is for a read with joint `not_measured` |
| `refuse-joint_account_unresolved` | `accounted_by` names an id no thing carries |
| `refuse-readers_not_read_together` | two readers in two one-reader reads of one thing, and no read of both |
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

# What the Claims Mean {#meaning}

The formal content is in the declarer's Lean library, not here:

* `Closed`, the commuting square, and the failure as a witness pair
  (`nonfactoring_iff_not_closed`): `lean/CIRISHolon/Object.lean`;
* `Tier`, the bundle that cannot be built without the square:
  `lean/CIRISHolon/Tier.lean`;
* the scene certificate's two objects: `lean/CIRISHolon/SceneCert.lean`.

They are stated for one view and one reader.  No Lean definition in the
declaring repository states the commuting square for a set of readers.
A closure certificate `of: set` therefore has no formal meaning here
yet beyond the declarer's `measured_by`.  The parity theorems of
{{why-joint}} are CIRISOntology's and are cited, not imported.

Nothing in this document is proved.  The compiler checks that a
statement is well formed, that a certificate names what it is for, that
a joint is stated, and that what is cited exists and hashes as stated.
It does not check that the evidence supports the claim.

# Being Governed: Carriage as Signed Rows {#governed}

This section is a working assumption.  Nothing in it is agreed.

The point of a statement is to be governed: its claims should be
statements the CIRIS ecosystem can hold someone to, not files in one
repository.  The question was put to the maintainers of the CIRIS
epistemic grammar (CIRISAI/CIRISConstitution#215) and of the kernel
(CIRISAI/CIRISKernel#27).  What follows is their first reading as
relayed, taken here as the working assumption.  It is not a ruling: a
new family of signed row is the author's to admit.

The shape.  The statement stays a blob: unsigned, and named by the
SHA-256 {{RFC6234}} of its stored bytes (no canonical form, because
nothing re-serialises it).  Each claim is one `scores` row of the family
`holon:claim` that cites the blob and each piece of evidence by digest
in `evidence_refs`.  All prose stays in the blob.  The family keeps its
name.  A row would mean, and no more: "this signer says the checks of
`ciris/hsl/0` held for this claim, for this reader or this set, under
this cut, over these digests".  The compiler does not judge whether the
evidence supports the claim ({{meaning}}), and a row inherits that
limit.  A second party that re-runs the checks signs its own row; that
pair is the witness.

| in the declarer's repository | as a row | caution |
|---|---|---|
| "the checks held for this claim over these digests" | a `scores` row; `score` is met or not met, never the bound | no float; a row is not signed for a claim whose evidence is `{ external }` |
| a dated correction (the earlier text was wrong, and stays legible) | `recants` on the old row, and a new `scores` row | never `supersedes`, which replaces without saying it was false |
| a revision that is not a correction | `supersedes` | |
| a tier killed by its own stake | `recants` | a kill found by someone else is that party's own negative `scores` row |
| a tier no longer maintained | `withdraws` | |
| who answers for a repository's holons | an owner-binding of the signing key | there is no roster of admissible signers: anyone asserts under their own key, and a reader's trust set decides |

Names.  A holon's governed name is the pair (signer, id).  `id_duplicate`
is a rule within one register, which is one signer's.  Across signers a
second statement with the same id is a different holon; it cannot void
this one.  An id is never reused.

What HSL asks of the carrier, section by section of
{{I-D.moore-scitt-ciris-ceg}}, is below.  Each is a proposal.  How a
claim is carried is the carrier's to rule.

1. The payload of the `holon:claim` row names a set of readers, their
   order and the cut: `read`, `readers` (a set), `among`, `order` (a
   sequence), `of`, `reader`, `joint` and `cut` replace `view` and
   `consumer`.  Rows fold per (signer, holon, read, `of`, reader, kind,
   cut), never across signers: the cut is in the key because a claim
   under one cut says nothing under another.  A claim of the holon
   declaration is the case of one reader.
2. An exact value stays in the blob and the row carries its enclosure,
   as `bound_lo` and `bound_hi` and a token naming the field.  The
   check a row reports is made on the enclosure's unfavourable end.
3. The digest of the cut statement stands in the payload and among the
   evidence references.  A reader that cannot fetch the cut's blob has
   no evidence of the cut, which is no refusal of the row.
4. A stake is its own row, on a second dimension, scoring that the
   checks held for the stake statement; the later claim row cites it.
   No row exists without a score, and "staked, not yet scored" is a
   state the register holds, not a row.
5. `sha-256` is the one digest word.  A second word waits on a digest
   suite added to the carrier.
6. The spec string, the member list and the fold key change in the
   family's registration, which is provisional.  The family keeps its
   name `holon:claim`.

The prototype.  `standard/rows/claims.json` is generated by the compiler
in the earlier shape: one payload per certificate and per price of a
declaration that holds, with the digest of the declaration, of each
evidence file, of the engine where there is one, and of the compiler and
vocabulary that ran.  They are not rows: nothing is encoded or signed,
and there is no signer.

What the kernel does and does not do.  The kernel crate never sees
bytes, hashes, files or a clock, and will not run this compiler.  The
`set` checks of {{checks}} are the part shaped like its work; nothing is
planned there.

Owed before any row is signed: every `{ path }` source and basis by
digest, not only certificate evidence; a registered family with its
polarity, emitter rule, payload rule and a sample with breaks; one
stable signing identity; and the `set` rule stated in a model.

A frozen format is not required while the registration is provisional.
It becomes required to make the registration full, and then three things
are owed: the frozen `spec` string, the vocabulary at that version, and
conformance rows that pass under it.  Admitting a family and freezing
either format are the author's alone.

# What Is Not Claimed, and What Is Weak {#notclaimed}

* **This is version 0 of a draft.**  The member list will change.  It
  has had no review.
* **No CDDL is checked.**  The schema of {{cddl}} is written and no CDDL
  tool has been run against it and the compiler's phase A.
* **The compiler change is a design.**  `standard/tools/holonc.py`
  accepts `ciris/holon-decl/0` only, at the text this document was
  drawn from.  Every new check of {{checks}} has never run.
* **No vector exists** for the new words and reasons.  {{vectors}} is a
  list of names.
* **The migration has not been run.**  The rule of {{migration}} is
  stated.  Whether the read ids of each of the 67 declarations are
  distinct is unchecked.
* **The compiler does not judge evidence.**  A file that exists and
  hashes as stated satisfies it.  Nothing checks that the file is about
  the holon.
* **A gate is a sentence.**  Gate evidence is satisfied by the message
  of any `ok` line of the CI script.  Nothing ties that gate to the
  holon, and no CI run is cited.
* **Evidence may be any file of the repository**, tracked by git or not,
  the fixtures of {{vectors}} included.
* **The joint measure is not defined by the language.**  A declarer
  states, in `measured_by`, how the set's holding was measured.  Two
  declarers can write `nothing` under two measures of different
  strength, and both hold.
* **`nothing` is as strong as its measure.**  A measure that sees only
  pairs reads nothing on the parity state of {{why-joint}}, where the
  three together hold one whole bit.
* **Exact values need a checker.**  The enclosure test is integer
  arithmetic that nobody has written.  Two fields are registered.  An
  exact value in another field cannot be written.
* **The governed carriage is the carrier's to rule.**  Nothing here
  binds the row format.
* **A converted register says nothing about the joint.**  Every migrated
  read is `single` or `not_measured` and every claim sits under `ours`,
  a `frame` cut that fixes nothing.
* **Readers of two things are not forced together.**
  `readers_not_read_together` looks inside one thing.  Readers of two
  things that should have been read as one set are joined only when a
  declarer writes a thing whose views are the two ({{uses}}).
* **`accounted_by` is the declarer's word.**  Nothing checks that the
  named source explains the joint.  Telling a shared source from a
  coupling takes an intervention, and the evidence of the joint is where
  that run is cited.
* **`acts` is optional.**  A closure certificate stands for a reader
  whose `acts` is not stated.  That is a leniency of this draft, kept so
  that the migration is mechanical.
* **`order.step` is a word.**  Nothing checks that the cited run read
  before or after its step.
* **Evidence states its cut only if the declarer writes it.**
  `cut_mismatch` fires on evidence that names another cut.  Evidence
  that names none is taken under the read's cut on the declarer's word.
* **`shares_with` is an assertion.**  Its evidence must exist.  Nothing
  checks that it shows one process.
* **A `frame` cut owes only a source.**
* **Reach is declared on a relation, not derived.**  A cone's basis is a
  file.  Nothing checks that the file bounds anything.
* **A stake's date is the register's word.**  `frozen_at` is compared
  with the read's date.  Neither is checked against a commit.
* **A sealed stake is `not_scored` here** whatever its owner knows.
* **`reads` has three meanings by depth**, and `drops` two (a thing's
  dropped blocks, a reader's withheld views).  A rename is the author's
  to rule.
* **There is no reader kind for a stage** of an agent ({{readers}}).
* **No Lean definition of closure for a set** ({{meaning}}).
* **The prior art of {{why-prior}} is unread.**
* **A `measured` part owes nothing.**  Only a measured whole owes a
  certificate.
* **A tier is not refused when the holon that carries it is.**  Refusal
  follows `below` and `depicts` only.
* **A join is checked only where both sides are drawn**, and a kill's
  date is checked for shape only: not that it is a real date, nor that
  it precedes the evidence.
* **Known answers are per file.**  A vector expects the set of tokens
  its statements give between them, not which statement gave which.
* **`function` and `shared_edge` are assertions.**  A basis file must
  exist; nothing checks that it shows what is said.
* **A budget's bound is not checked for sense.**  A budget of a million
  pixels holds.  A certificate must meet the budget, so a loose budget
  buys a loose certificate, visibly.
* **The renderer's budget on the ladder's rungs is a tolerance, not a
  fidelity.**  It bounds a coarse drawing against a fine one.  It says
  nothing of how far the picture is from the holon.
* **Status is per holon, with `parts` and `depicts` as patches**, and a
  status per view.
* **Only the unhosted ladder is checked.**  Under a host the Earth
  rung's sun is the host's.  That case is not declared.
* **A quotation proves the words are in the file, and nothing more.**
  It can be lifted from a negation, and a record may correct itself
  further down.  No check for that exists.
* **A closure certificate compares the value alone.**  Only a price is
  read with its error.
* **A price is checked as typed numbers.**  That they are the record's
  is shown only by the quotations beside them.
* **`remainder`, `drops` and `closed` are free text.**  Nothing checks
  them.
* **`recorded` is a standing that excuses.**  A measured row under it
  owes no certificate.  The clause quoted must be 30 characters, whole
  words, and from a file other than the row's; nothing checks that the
  file is a result and not a stake.
* **Only at-most bounds,** and floors.  A certificate that must be at
  least its requirement in another form cannot be written.
* **Much of the doctrine has no member here.**  Not expressible: a
  projection with an interval, the scene certificate's verdict order and
  the sample's own error as a budget term, the declarer's design-rule
  battery, the held-out score and the nulls, the rule that a refusal
  names the gate whose passing lifts it (`owed` is free text), and
  preregistration beyond a stake's branches.
* **Sources are citations.**  An `external` source is taken on trust;
  nothing pins its edition's bytes.
* **Labels are checked only on the ladder.**  Elsewhere a label is the
  declarer's word.
* **A permitted or a refused use has no member.** The last case of
  {{uses}}, a program that says what it will not run, puts its uses in
  `rules`, which nothing checks.  Owed: a member `uses`, a list of
  `{ use, answer, reason, evidence }` whose `answer` is a closed word
  (runs, requires a separate module, never allowed) and whose evidence
  is the gate that carries it out, by digest.  Even then a compiler
  would show that a gate is named, and not that it holds.
* **There is no member for "a necessary test this holon currently
  fails".**  A statement has a regime and a list of what is not
  claimed, and nothing else that says so.  That is a gap in the format.

# Relationship to Other Work {#related}

## Signed Rows {#ceg-relation}

The signed row is defined by {{I-D.moore-scitt-ciris-ceg}}; this
document cites it, and it does not cite this document.  A claim travels
as one `holon:claim` row, whose registration is provisional
({{governed}}).  The statement itself is an unsigned blob named by its
SHA-256 {{RFC6234}}.  This document says nothing about that
specification beyond what {{governed}} records.  From that draft, HSL
takes the distinction between sets and sequences as encodings (the
distinction between `readers` and `order.sequence`) and its treatment of
correlated sources ({{why-follows}}).

## Prior Work {#prior}

The following were consulted, and each is credited for what was taken.

* The holon declaration, `ciris/holon-decl/0`: everything not changed
  above, and its list of what it could not say, which is where the read
  of a set comes from.
* The CIRIS drafts: three answers, closed vocabularies with a refusing
  compiler, named refusals, known-answer vectors, "what is not
  claimed", and the five row types.
* CIRISOntology: the parity theorems and the cap, by name
  ({{why-joint}}).
* The CIRIS trace context manifest draft: a per-call record of what a
  stage was shown and what was withheld, checked against a versioned
  policy.  It is the nearest thing in use to a `policy` cut with `reads`
  and `drops`.
* CSD/5's registry (`manifests/ui_primitives.json`): a hand-written data
  file that is the standard's one copy, vendored and checked by script.
* The digital twin's claims ledger (`cewp-page-claims/v1`): a generated
  register of what a page claims, with a class, a window, a blocker and
  a correction per claim.  It is where `owed` and `regime` come from in
  spirit.
* 3D Tiles: a tile states its geometric error in metres and the viewer
  turns it into pixels for its own screen.  This is the producer's
  defect against the reader's budget.  Version 0 takes half of it; a
  stated conversion from the carrier's unit is owed.
* UOR Foundation's LexLean and PrismPM, and `afflom/verdant-engine`
  (surveyed by reading, not running; ideas only): a register that the
  conformance document is generated from; a gate that fails an
  "always-pass negative oracle"; honesty levels that each owe their own
  evidence; and a caution.  A certificate whose only inputs are the
  statement's own fields certifies nothing: hence `for`, `bound` and
  evidence that must be a file or a gate.
* OPM (ISO 19450): in-zooming, refining a thing into its parts while it
  stays one thing.  Referenced only.
* The works of {{why-prior}}, unread, credited as convergent where HSL
  meets them.

# Implementation Status {#impl}

Note to the RFC Editor: please remove this section before publication,
together with the reference to {{RFC7942}}.

This section records the status of known implementations at the time of
writing, as described in {{RFC7942}}.  Listing an implementation here
does not imply endorsement.

Version 0 is not frozen.  Nothing is signed, and no signed row exists.
Nothing should pin to it.

CIRISHolon reference compiler:
: `standard/tools/holonc.py` in CIRISAI/CIRISHolon, CIRIS L3C.  It
  implements the two phases and the 88 checks of this document (the 59
  of the holon declaration and the 29 added here), for both spec
  strings, generates `standard/HOLONS.md` and `standard/rows/claims.json`,
  and runs 167 known answers with no failure.  As of 2026-12-04 the
  register it checks holds 68 statements (67 things and one cut): 54
  hold, 14 are pending and none fails.  The 67 things were converted
  from the holon declaration by the rule of {{register}} and each
  answers as it did before.  The CIRIS Constitution has vendored the
  schema, the vocabulary, the register, the vectors and the compiler
  of the holon declaration, and not yet those of this document.

The author knows of no second implementation.

# Security Considerations

**What `holds` means.**  It means the checks passed over the files read.
It does not mean the evidence supports the claim, and it does not mean
the claim is true of the world ({{meaning}}).  A file that exists and
hashes as stated satisfies the evidence check, whatever it contains
({{notclaimed}}).

**A joint not measured is not independence.**  A read whose joint is
`not_measured` says nothing of whether its readers are independent, and
no reader of a register may take it to.  A read that says `nothing`
is as strong as its `measured_by` ({{joint}}): two witnesses that each
pass may be shown the same thing, and a measure that sees only pairs
sees nothing of what three hold.  A set of records can hold what no
record holds, so a certificate per reader is never the last word on a
set.  A joint that is `held` with no `accounted_by` says the set holds
something and that no shared source is named, which is not the same as
none existing.

**`accounted_by` and `shares_with` are the declarer's word.**  Neither
is checked beyond the ids and the evidence existing.  A declarer can
name a shared source that explains nothing, omit one that explains
everything, or assert that two cuts are cuts of one process.  Telling a
shared source from a coupling takes an intervention, and a reader that
needs that decides by the evidence cited, not by the member.

**A claim under one cut is not evidence under another.**  A price, a
certificate or a joint measured under one cut is a different number
under another ({{why-cut}}).  A reader does not carry a claim to a
cut it was not made under without evidence of its own.  Evidence that
names no cut is taken under the read's cut on the declarer's word, and a
`frame` cut fixes nothing a checker can compare.

**A stake's date is one signer's word.**  `frozen_at`, an amendment's
date and a read's date are content of one register, compared with each
other and with nothing else.  A date is not ranked across signers, and
no commit or receipt is checked.  A stake that holds says these bytes
were frozen on that date by that register's signer, and not that the
freeze came first by anyone else's clock.  A stake is `not_scored` where
its record is sealed, whatever its owner knows.

**A cut, a stake and a reach can be written to look checked.**  A cut
names a context and a stake names a freeze; neither makes a claim
true.  A `not_stated` reach, a `not_measured` joint and a `not_scored`
stake are the words for "nobody asked", and a reader that treats them as
a result has misread the register.

**Evidence is cited by digest, and a reader that cannot fetch a blob has
no evidence.**  A claim cites its statement and each piece of evidence
by digest ({{governed}}).  A reader that cannot fetch a cited blob has
nothing to check the claim against, which is not a refusal of the claim.
Evidence given as `{ external }`, or by digest alone or as a run
({{kernel-members}}), makes the answer pending: the compiler repeats no
run and fetches nothing, so such evidence is the declarer's attestation.
The same holds for every `repository` check seen from outside
({{checks}}).  Only `sha-256` is registered ({{digests}}); a party that
does not hold a digest algorithm cannot check what is named under it.

**A statement is unsigned.**  It is a blob named by its SHA-256.  Any
authenticity comes from a signer's row, and no row exists.  Even then, a
row says only that a signer ran these checks over these digests.  There
is no roster of admissible signers; a reader's trust set decides.

**Quotation and gate evidence are weak ties.**  A quotation proves the
words are in the file; it can be lifted from a negation, and a record may
correct itself further down.  A gate is satisfied by the message of any
`ok` line of a CI script, and nothing ties it to the holon
({{notclaimed}}).

**Exact values are compared by their enclosure.**  The enclosure is
text, and a checker that reads it as a float defeats the check.  A wide
enclosure costs the declarer, since the comparison is on the side
against it ({{exact}}).

**Checks are as old as the files.**  An answer is a function of the set
of statements and files held when it was computed, and a statement that
holds today fails when one it stands on is corrected ({{checks}}).

## Holons as Information Hazards {#hazard}

A statement that holds is a more useful artefact than a description: it
names an executable realisation, the regime it is stated for, and the
bound claimed for each read.  Where the thing modelled is dangerous,
that is a hazard, and the hazard is not confined to one phase.  Writing
the statement, reading it, holding the blobs it cites and running the
engine it names are distinct acts with distinct risks.

This document adds no mechanism for hazardous holons, by design.  The
design choices below are what let a carrier's own mechanisms address
them:

* **One item, one digest.**  A statement is a single blob named by its
  SHA-256.  A report, a review or a decision about a holon names that
  digest, and so names exactly the statement concerned.  A cut and a
  stake are blobs likewise.
* **Evidence and engine by digest.**  The blobs that make a holon usable
  are cited, not embedded.  A blob is held or not, served or not, and
  can be tombstoned by digest.  A holder that declines to keep or serve
  a cited blob removes the means without removing the record that the
  claim was made; a reader that cannot fetch a blob has no evidence
  ({{governed}}).
* **No silent change.**  A blob is never recanted, superseded or
  withdrawn; rows are.  A changed statement is a new blob with a new
  digest, and a changed claim is a new row that recants, supersedes or
  withdraws the old one, attributable to its signer.
* **Refusal is an answer.**  A declarer that should not bring a holon
  into existence does not declare it; an engine that cannot certify a
  claim refuses it ({{purpose}}).
* **No roster.**  Whether a signer's claims about a hazardous holon are
  believed is decided by each reader's trust set, as for any claim.

**Declaring a hazard without revealing it.**  The format lets a
statement cite an engine, a piece of evidence or any other artefact by
digest alone ({{kernel-members}}).  A digest names a thing exactly and
discloses nothing of it.  This is the property a hazard needs.  A party
that holds something dangerous (a model, a design, a data set, a recipe,
or a declared model of some thing in the world) can:

1. compute the digest of the bytes, and keep the bytes;
2. write a statement whose members carry what a reader needs to act and
   no more: what kind of thing it is, in what regime it applies, who
   would read it, what is not claimed, and the digest;
3. have a signed row cite that statement, so that the claim "this digest
   is hazardous, and here is what it is a hazard of" is attributable to
   its signer and can be contradicted by another.

A reader of that row can decide what it must decide (whether to keep,
serve, forward or act on a blob with that digest) and cannot learn what
it must not (the content).  A holder checks what it holds against the
digest and learns only whether it matches.  A carrier that matches
digests where content is published or shared can refuse the match
without ever having held a description of the content.  The statement is
the metadata; the hazard stays where it was.

The limits are those of any digest:

* A digest matches identical bytes only.  A changed copy has a different
  digest, so a hazard statement is about one artefact, not about every
  form of the thing it describes.
* A digest of something short or guessable can be confirmed by guessing.
  A hazard statement tells those who already hold the bytes that they
  hold them, and tells a determined guesser when a guess is right.
* The metadata is itself information.  A statement that says enough to
  be useful can say enough to direct attention; what to put in the
  free-text members is the declarer's judgement, and this format does
  not check it.
* Evidence by digest alone makes the answer pending ({{checks}}): the
  compiler fetches nothing, so the hazard is the declarer's attestation,
  believed or not according to each reader's trust set.
* Version 0 has no token that says "this statement is a hazard notice".
  The claim is carried today by the row that cites the statement and by
  its free text.  A member or a kind for it is not defined here.

**How far this reaches today.**  Under the carrier cited in {{related}},
at the revision cited, a `holon:claim` row is placed at federation scope
only, and its signer cites only blobs it holds, and is able to serve,
for that scope ({{governed}}).  At that scope a claim and its blobs are
answerable by: the signer's own recantation, supersession or
withdrawal; another signer's contrary claim, which never voids the
first, each reader's trust set deciding between them; a takedown by the
subject of the content; and a cosigned purge, which is a tombstone by
digest and the one act that reaches the bytes of something the purger
did not author.  No rule of the carrier reads a statement's content, so
nothing in the carrier classes a statement as hazardous or not.

A community's own moderation (a report, its members' review, a consent
gate in front of reported material, and the holders of its moderation
duty) applies to content placed at that community's scope.  A claim at
federation scope is no community's content.  Those rules therefore reach
a statement only where someone places it, or a row citing it, in a
community, and then they reach that community's copy and nothing else.
A claim cannot today be confined to a narrower scope.  The path for a
holon is thus narrower than the path for other content, not the same.
Closing that difference is a change to the carrier's placement rule for
this family; it is not made by this document and is not made at the
revision cited.

Implementers should treat statements, and the blobs they cite, as
content subject to whatever moderation applies to the other content they
carry, and should not build a path by which a model reaches a reader
without passing it.

The limit is the one stated throughout: the compiler does not judge what
a holon is of.  `holds` says nothing about whether a holon is safe to
publish, and a hazardous holon can hold.

# Privacy Considerations {#privacy}

A statement describes a model: its state, its steps, its views, its
readers, its cuts and its evidence.  It is not a record of any person.
The format has no member for personal data, and a reader of kind
`person` names a reader of a screen, not an individual.  Free-text
members (`plain`, `remainder`, `rules`, `not_claimed`, `owed`, `holds`,
`measured_by`, `says`) are never checked, so a declarer is responsible
for what it writes there.  A reader that is shown a record of what a
person did, and a set that holds what no single record holds, can hold
more about a person than any record does ({{joint}}); the format states
the joint and does not judge it.

# IANA Considerations

This document has no IANA actions.  The names it defines (the spec
string `ciris/hsl/0`, the closed vocabularies of {{vocab}}, the reason
tokens of {{checks}}, and the family `holon:claim` of {{governed}}) are
registered in no IANA registry.  The vocabularies are kept in
`standard/vocabulary.json` of the declaring repository.  The family is
registered, provisionally, by the CIRIS Constitution.

--- back

# Uses {#uses}

This appendix is informative.  It says how HSL is meant to be used by
five kinds of user.  None of it is a requirement, and only the last has
been run.

**The physical holons of the declaring repository.**  Each must name its
cut.  The four cuts of the beat survey (5, 6, 7 and 9 sub-steps per
frame) are four `grouping` cuts, each with `shares_with` and the gate
that shows one walk, and a price read under one is declared under that
one.  A held pattern is read at its positions in the cycle, which are
times: its readers carry positions in the beat's 15-place cycle, and a
pattern held at two or three positions of the cycle is one read with a
stated order and joint.  A group of three patterns is a thing whose
three members are its views, with a read `of: set` whose joint is `held`
and whose value is an exact third.  A relation states its reach: a
whole-cell hop is a `cone` of one cell per frame with its basis, and a
fractional hop is `unbounded`.  A read says whether it falls before or
after the step.

**A block language and an agent's context policy** (as relayed; no
record of either is held in the declaring repository).  A system is a
thing.  A stage is a reader.  A policy version is a `policy` cut, named
by the digest of the policy's bytes, so a claim made under version 7 is
not a claim under version 8.  A policy row is one reader's `reads` and
`drops`: what that stage is shown and what is kept from it.  The context
manifest is the evidence.  What each must do: declare each stage with
`acts`, since a stage that can rewrite its own context is not a read;
seal the order in which stages are shown, as a `sequence`; measure
closure for sets of stages and not only per stage, and write
`not_measured` where that was not done; and seal the whole task's
manifest as one object with one digest, so that the joint of what all
stages were shown can be asked of one thing.  The use waits on a reader
kind for a stage ({{readers}}).

**Scene certificates.**  A scene is a `generated` holon, and its
certificate is a section law and a transport cost against a frozen
reference sample.  Under HSL the certificate is for a read.  A scene
shown to one renderer is `single`.  A scene whose attributes are shown
together (a building and its energy use, to one or several readers) must
state the joint, and a certificate `of: set` certifies the attributes
together and not each alone.  A declarer of a scene must freeze the
reference sample by digest, name the cut the sample was taken under, and
say `not_measured` where only the marginals were compared.

**A registry of frozen safety claims** (the public registry at
ai-safety-claims.com, read 2026-12-04: eighteen contracts, each resolved
YES, NO or OTHER by a qualifying attempt).  An attempt there is a method
frozen before a hidden suite is run, and a certificate naming one
system, version and setup.  In HSL the freeze is a stake, with the suite
named by digest and `not_scored` until the run.  The setup is a cut, so a
certificate for version n is not one for n+1.  The named system is a
thing.  Its certificate is for a read.  Three of its requirements are
reads of a set.  A bundle of certificates issued apart (control,
correction, access, proxy tracking) is a thing whose views are the four,
with one read of them together and a certificate `of: set`: the bundle's
verdict.  An auditor and the system it audits are two readers of one
read, and "independent" is that read's joint, measured and `nothing`,
not assumed.  Coordination that no observed message explains is a joint
that is `held` with no `accounted_by`, on readers whose relation states
its reach.  What HSL gives such a registry is the form and its checks.
It gives no red team, no independent operator, no second architecture
and no method that finds a hidden route.

**A program that says what it will not run** (a phone game on the
declaring repository's kernel S8b, 2027-01-02; the first case here that
has been run).  The game is a `simulated` thing, and its engine is the
kernel's module, held by digest.  Its `frame` cut is the game as it is
played: one player, one screen, the listed worlds.  Its one read has one
reader, a person, and its joint is `single`.  Its certificate is `none`,
because nobody has measured what the picture shows a person.  Its
`rules` name the kernel by digest, the worlds it runs, and the one use,
play.  They then list the uses that need a module of their own, with a
review and a license (`requires_separate_module`), and the uses refused
to everybody (`never_allowed`).  A small gate in the program carries the
same lists.  It refuses by reason before the kernel starts and before a
world is laid.  A test fails when the statement and the gate differ, and
six planted faults in them are caught.

What the case showed.  The reference compiler refused the first version,
which named no cut (`cut_missing`); the second holds.  The compiler does
not read the lists of uses, since `rules` is free text: here the
program's own test holds them, and not the language.  A gate in open
code is a first line and no wall, because whoever has the code can take
it out, and the statement says so under `not_claimed`.

# The Schema in CDDL {#cddl}

The following is the schema of version 0 as written in the register
files of the declaring repository (`standard/hsl.cddl`), re-wrapped to a
line length that fits this document.  It is not a wire form.  The
compiler's first phase is written to this shape.  The closed
vocabularies are restated for a reader; `standard/vocabulary.json` is the
one copy.

~~~ cddl
; The Holon Situation Language, version 0
; (standard/HSL-DRAFT.md, Sections 4 and 5), as written in
; standard/registry/*.json. Not a wire form. Not frozen.
; Phase A of the compiler (standard/tools/holonc.py) is written
; to this shape by hand; no CDDL tool has been run.
; Three kinds of statement are files of their own: thing, cut
; and stake. A read and a certificate are members of a thing.
; The closed vocabularies are restated for a reader;
; standard/vocabulary.json is the one copy.
; standard/holon_decl.cddl is the schema of ciris/holon-decl/0
; and is not changed.

hsl-statement = hsl-thing / hsl-cut / hsl-stake

; ---------------------------------------------- thing (4.1)
hsl-thing = {
  spec: "ciris/hsl/0",
  ? statement: "thing",
  id: holon-id,
  name: text1,
  plain: text1,
  status: status,
  standing: standing,
  carrier: { state: text1, ? unit_log10_m: int },
  step: step,
  below: [* {
    id: holon-id,
    relation: relation,
    ? basis: reference,
    ? reach: reach
  }],
  ? depicts: { id: holon-id },
  ? parts: [+ {
    id: text1,
    what: text1,
    status: status,
    ? source: [+ reference]
  }],
  ? source: [+ reference],
  views: [* view],
  reads: [* read],
  ? regime: text1,
  ? budget_window: [2*2 bound-number] / "not_measured",
  ? row: { path: text1, quote: text1 },
  ? remainder: text1,
  ; [ { kind: "none" } ] says there is none
  certificates: [+ certificate],
  ; a tier's: the id of a reader of its reads,
  ; the one its price is for
  ? carried_by: text1,
  ; a sector's: ids of readers
  ? tested_against: [+ text1],
  ? drops: [+ { what: text1, price: text1, ? closed: text1 }],
  ? kill: { text: text1, stated_at: date },
  ? draw: draw,
  ? price: price,
  ? evidence: [+ evidence],
  ? plants: [+ {
    what: text1,
    planted: int,
    caught: int,
    ? evidence: [+ evidence]
  }],
  ? parameters: { + holon-id => {
    value: value,
    unit: text1,
    source: reference
  } },
  ? rules: [+ text1],
  ? not_claimed: [+ text1],
  ? owed: [+ text1],
}

view = {
  id: text1,
  ; in words: what the view reads of the state
  reads: text1,
  ? status: status,
  ? evidence: [+ evidence],
  ? specification: {
    status: "proved" / "model_checked",
    states: text1,
    evidence: [+ evidence]
  },
}

; ---------------------------------------------- read (4.3)
read = {
  ; unique among the thing's reads
  id: text1,
  ; absent: the register's default cut
  ? cut: holon-id / { digest: digest, name: text1 },
  ; a SET: no id twice
  readers: [+ reader],
  ; required with two or more readers
  ? order: order,
  ; required on every read
  joint: joint,
  ; the set's need
  ? budget: { quantity: text1, bound: bound-number, unit: unit },
}

reader = {
  id: text1,
  kind: "renderer" / "tier_above" / "law" / "person"
    / "verifier" / "dependent" / "target",
  ? budget: { quantity: text1, bound: bound-number, unit: unit }
    / { quantity: text1, agrees_with: text1, over: text1 },
  ; a tier_above's
  ? holon: holon-id,
  ; a law's or a target's
  ? stated: reference,
  ; a dependent's
  ? pin: text1,
  ; the views this reader is shown
  reads: [+ view-ref],
  ; the views kept from it
  ? drops: [+ view-ref],
  ; a cycle of the read's cut, and a place of it (1 to its
  ; length)
  ? position: { cycle: text1, at: int },
  ? acts: "none" / "elsewhere" / "shown",
}
; text1: a view of this thing
view-ref = text1 / { holon: holon-id, view: text1 }

order = {
  ? among: "sequence" / "together" / "any" / "not_stated",
  ; each reader's id exactly once; only with among "sequence"
  ? sequence: [+ text1],
  ? step: "after_step" / "before_step",
  ? evidence: [+ evidence],
}

joint = {
  is: "single" / "held" / "nothing" / "not_measured",
  ? holds: text1,
  ? measured_by: text1,
  ? value: value,
  ? unit: unit,
  ; declared things; only on a joint that is "held"
  ? accounted_by: [+ holon-id],
  ? evidence: [+ evidence],
}

; ------------------------------ certificate, price (4.4, 5.10)
certificate = {
  kind: "closure" / "scene" / "bound" / "floor" / "none",
  ? for: { read: text1, of: "reader" / "set", ? reader: text1 },
  ; phase B: not below zero (bound_negative)
  ? bound: { value: value, unit: unit },
  ? basis: "price" / "realised",
  ? evidence: [* evidence],
  ? parts: {
    ? section_law: { evidence: [* evidence] },
    ? transport_cost: {
      evidence: [* evidence],
      ? reference: {
        path: text1,
        digest: digest,
        frozen_at: date
      }
    },
  },
  ; the id of a stake statement
  ? stake: holon-id,
}

price = {
  for: { read: text1, reader: text1 },
  value: value,
  ? se: bound-number,
  ? null: [+ number],
  unit: unit,
  reads: "carried" / "dropped",
  evidence: [+ evidence],
  ? stake: holon-id,
}

; ---------------------------------------------- reach (5.4.1)
reach = cone / unbounded / not-stated
; phase B: basis is a file (reach_unbacked)
cone = {
  kind: "cone",
  size: bound-number,
  unit: unit,
  per: unit,
  ? basis: reference
}
unbounded = { kind: "unbounded", ? basis: reference }
not-stated = { kind: "not_stated" }

; ---------------------------------------------- cut (4.2)
; grouping owes cycles, groups and definition; policy owes
; version and definition; frame owes source (phase A).
hsl-cut = {
  spec: "ciris/hsl/0",
  statement: "cut",
  id: holon-id,
  name: text1,
  plain: text1,
  kind: "grouping" / "policy" / "frame",
  ; phase B: true on at most one cut of a register
  ? default: bool,
  ? cycles: [+ { id: text1, length: int, unit: text1 }],
  ; phase B: each place of the cycle once, in rising order
  ? groups: { cycle: text1, parts: [+ [+ int]] },
  ? version: text1,
  ; a file item carries its digest
  ? definition: [+ evidence],
  ? source: [+ reference],
  ? shares_with: { cut: holon-id, evidence: [+ evidence] },
  ? not_claimed: [+ text1],
  ? owed: [+ text1],
}

; ---------------------------------------------- stake (4.5)
hsl-stake = {
  spec: "ciris/hsl/0",
  statement: "stake",
  id: holon-id,
  name: text1,
  plain: text1,
  stake: { path: text1, digest: digest },
  frozen_at: date,
  ? amendments: [+ { path: text1, digest: digest, at: date }],
  branches: [+ { id: text1, ? line: text1, says: text1 }],
  ? for: [+ { holon: holon-id, ? read: text1 }],
  state: "not_scored" / "scored",
  ; only with "scored", and required then
  ? read: {
    branches: [+ text1],
    at: date,
    evidence: [+ evidence]
  },
  ? not_claimed: [+ text1],
  ? owed: [+ text1],
}

; ---------------------------------------------- shared forms
; A value is a finite number or an exact value (5.10.1). The
; coefficients are integers: one for q, two for q_sqrt2. The
; denominator is above zero and shares no common factor with
; all the coefficients. lo and hi are decimal numerals written
; as TEXT, lo not above hi; phase B: the value lies in
; [lo, hi] (exact_enclosure_wrong).
value = number / exact
exact = {
  field: "q" / "q_sqrt2",
  coefficients: [+ int],
  denominator: uint,
  enclosure: [2*2 decimal-text]
}
decimal-text = tstr .regexp "-?[0-9]+(\\.[0-9]+)?"

; A digest replaces every sha256 member of
; ciris/holon-decl/0. sha-256 is the one registered algorithm
; (phase A: digest_alg_unregistered for another word;
; type_wrong for a value that is not 64 hex digits).
digest = { alg: "sha-256", value: sha256 }

evidence = {
  path: text1,
  ? digest: digest,
  ? quote: text1,
  ? cut: holon-id
} / {
  external: text1,
  ? cut: holon-id
} / {
  gate: text1,
  ? cut: holon-id
} / {
  digest: digest,
  name: text1,
  ? repository: text1,
  ? commit: text1,
  ? cut: holon-id
} / {
  run: text1,
  inputs: [+ { digest: digest, name: text1 }
    / { tree: text1, repository: text1 }],
  printed: text1,
  ? repository: text1,
  ? commit: text1,
  ? cut: holon-id
}
reference = {
  path: text1,
  ? note: text1,
  ? quote: text1
} / {
  external: text1,
  ? edition: text1
}

text1 = tstr .regexp "[^\\n\\r]*[^ \\t\\r\\n][^\\n\\r]*"
holon-id = tstr .regexp
  "[a-z][a-z0-9]*(_[a-z0-9]+)*(\\.[a-z][a-z0-9]*(_[a-z0-9]+)*)*"
date = tstr .regexp "[0-9]{4}-[0-9]{2}-[0-9]{2}"
sha256 = tstr .regexp "[0-9a-f]{64}"
bound-number = (uint / float) .ge 0

status = "simulated" / "measured" / "catalogue" / "declared"
  / "wager" / "illustration" / "proved" / "model_checked"
  / "case_checked" / "unchecked"
standing = "tier" / "sector" / "rung" / "input" / "medium"
  / "recorded" / "function"
relation = "function" / "shared_edge" / "theory_change"
  / "context"
unit = "px" / "level" / "relative" / "coefficient" / "cells"
  / "frames" / "absolute" / "bits" / "seconds" / "metres"
  / "count" / "tokens" / "beats" / "half_cells" / "nats"
step = {
  kind: "computed" / "static" / "generated" / "measured"
    / "declared",
  ? engine: text1,
  ? engine_external: text1
}

; unchanged from standard/holon_decl.cddl and its additions:
; carrier, budget_window, row, parameters, plants and the
; rest of the thing's members keep the forms written there.
draw = {
  marks: [* mark],
  label: text1,
  ? join_below: join,
  ? join_above: join,
  ? fade_owed: text1,
  ? rung: text1,
  ? span_z: [2*2 number],
}
mark = "quad" / "line" / "arc" / "disc" / "box" / "prism"
  / "sphere" / "rod" / "patch" / "glyph" / "run" / "image"
join = "fade" / "cut" / "none"
~~~

# Change Notes {#changenotes}

This is the first Internet-Draft form of the document.  The holon
declaration it extends, `standard/HOLON-DECL.md`, was drafted on
2026-11-23, reviewed three times adversarially on that day, and updated
afterwards; its review records are in `standard/REVIEW-2026-11-23.md` of
the declaring repository.  The HSL design of 2026-12-04
(`standard/HSL-DRAFT.md`) has had no review.  Not reviewed: the five
statements, the joint, the cut, the stake, the exact values, the
migration rule, and every new check ({{checks}}).

On 2027-01-02 a worked case was added to {{uses}}, and what it showed to
{{notclaimed}}.

# Acknowledgments
{:numbered="false"}

The governance reading of {{governed}} is a first reading by those who
maintain the CIRIS Constitution and the CIRIS kernel, as relayed.  It is
not an endorsement of this document or of anything declared with it.
The three adversarial reviews of 2026-11-23 shaped the tier and price
rules.
