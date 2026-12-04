---
title: "The Holon Declaration: Declaring Certified Views Between Levels of a Multi-Scale Model"
abbrev: "Holon Declaration"
category: info
submissiontype: independent
docname: draft-moore-ciris-holon-decl-latest
number:
date: 2026-12-02
v: 3
keyword:
 - holon
 - declaration
 - certificate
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

informative:
  RFC7942:
  I-D.moore-scitt-ciris-ceg:
    title: "Signed Attestation Rows of the CIRIS Epistemic Grammar and Their Relationship to SCITT"
    author:
      - name: Eric Moore
    date: 2026-11
    seriesinfo:
      Internet-Draft: draft-moore-scitt-ciris-ceg-05

--- abstract

A holon is a thing that is a whole and a part: it has its own state,
and it is read by what stands on it.  This document specifies how one
is declared: what it is made of, how its state comes about, what each
reader takes from it and within what bound, in what regime, what
certifies that, and how the declarer knows.  A declaration is data.  A
reference compiler checks it against closed vocabularies and a fixed
set of checks, and answers holds, pending, or fails, with the set of
reasons.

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

A consumer, a digital twin of the Earth, has a fifth: a generated
ledger of every claim its page makes, with a class, a window, a
blocker and a correction per claim.

Each uses its own words for how a thing is known ({{status}}).  None of
them says, for a layer such as the air, what it would take to be more
than a picture.  The twin's ledger classes its atmosphere layer as a
model, "labelled decoration", and its blocker is empty.

The aim is that everything a CIRIS engine shows or computes is a
declared holon, the air included, and that a renderer is one more
reader of a holon's view, with its budget in pixels.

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
more exactly it is certified the more usable it is.  A declaration
gives that hazard a handle.  Because a holon is declared as one blob
with one digest, and each claim about it is one signed row that cites
that digest ({{governed}}), a carrier handles a holon with the same
objects it handles everything else with: rows, digests, scopes and
tombstones.  The aim is twofold: that a hazardous holon is moderated
as any other hazardous content is, and that anything at all can be
named by its digest and declared dangerous, with the metadata a reader
needs, without the thing itself being revealed.  This document defines none of the rules
for that; the carrier defines them, and {{hazard}} states how far they
reach today, which is not yet as far as they reach for other content.

The charter also sets what this format is not.  It is not an authority
over what a signed row means, over whom a reader trusts, or over
transport; those belong to the documents that define them
({{related}}).  A numerical claim is not complete because a member
for it exists: it needs an executable realisation and a certificate.
The charter's test for the whole is that certificates transfer to
measured reality.  A declaration states how each claim is known
({{status}}); it does not show that transfer, and the compiler does
not check it.

## Scope {#scope}

This document specifies the declaration ({{declaration}}), the closed
vocabularies ({{vocab}}), the checks and the three answers
({{checks}}), the generated register ({{register}}) and the known
answers ({{vectors}}).  It does not specify how any engine computes a
holon.  It does not specify a wire encoding ({{governed}} records a
working assumption about one).  It defines no signature, receipt or
transparency mechanism; a claim is carried by the signed row of
{{I-D.moore-scitt-ciris-ceg}} ({{related}}).

The format identifier is the string `ciris/holon-decl/0`.  Version 0
is NOT frozen.  The member list will change.  Nothing is signed, and no
signed row exists.  Nothing should pin to this version.

## Conventions and Definitions {#terms}

{::boilerplate bcp14-tagged}

Keywords are used in this document only where the reference compiler
enforces the requirement.

Holon:
: The thing declared.

Carrier:
: Its state, in words, and its unit where it has a length.

Step:
: How its state comes about: computed by an engine, generated by rule,
  or given.

View:
: A reading of its state that something else takes.

Consumer:
: Whoever takes a view.  A budget belongs to a (view, consumer) pair.

Budget:
: What a consumer needs of a view.  It is not a claim that the need is
  met.

Certificate:
: The claim that a need is met: for one named view and consumer, with a
  bound no looser than that consumer's budget, and evidence.

Regime:
: Where the declaration is meant to hold.  (The declarer's tier table
  uses "window" for something else, the range of budgets over which the
  carried set does not change.  That is `budget_window` here.)

Status:
: How the declarer knows what it declares.

Standing:
: What the holon is to the ladder.

Register:
: The set of declarations held by one repository, and the generated
  document that lists them ({{register}}).

The compiler:
: The reference compiler, `standard/tools/holonc.py` in
  CIRISAI/CIRISHolon ({{checks}}).

Where this document says the compiler "refuses" a declaration, it means
the answer is `fails`, and nothing about a signed row.

# The One Rule {#rule}

A declaration says only what the declarer can back, and says which kind
of backing it is.  Each check in {{checks}} is an instance: a status
owes something, a certificate owes something, and a claim with nothing
behind it is refused by name.  {{notclaimed}} lists what the checks do
not establish; it is long.

# The Declaration {#declaration}

A declaration is one JSON object {{RFC8259}}.  {{cddl}} gives its
schema in CDDL {{RFC8610}}.  The compiler's first phase is written to
the same shape by hand, and refuses an unknown member at any depth.  No
CDDL tool has been run against either; a second review found five inputs
on which the two disagreed, each now a known answer ({{vectors}}).

| member | required | what it holds |
|---|---|---|
| `spec` | yes | `ciris/holon-decl/0` |
| `id` | yes | lower-case words joined by full stops: `ladder.atoms`, `air` |
| `name`, `plain` | yes | its name, and one or two plain sentences saying what it is |
| `status` | yes | {{status}} |
| `standing` | yes | {{standing}} |
| `carrier` | yes | `state`, in words; `unit_log10_m` where it has a length |
| `step` | yes | `kind` ({{step}}); for `computed`, exactly one of `engine` (a file of the repository) and `engine_external` |
| `below` | yes | a list, possibly empty, of `{ id, relation, basis? }` ({{relation}}) |
| `depicts` | no | `{ id }`: this holon is a picture of that one |
| `parts` | no | `{ id, what, status, source? }`: a part known in another way than the whole |
| `source` | by status | `{ path, note?, quote? }` or `{ external, edition? }` |
| `views` | yes | a list of `{ id, reads, consumers }`; a consumer is `{ id, kind, budget?, holon?, stated? }` ({{consumers}}) |
| `regime` | by certificate | where it is meant to hold, in words |
| `budget_window` | tier (others may) | `[low, high]`: the budgets over which what is carried does not change; or the word `not_measured`.  A tier MUST say one or the other |
| `row` | recorded only (others may) | `{ path, quote }`: the row of the record this declares, quoted |
| `remainder` | no | what it owes upward, in words; never checked.  Meant for a tier, a sector or a recorded row; allowed anywhere |
| `price` | tier and sector (a recorded row may) | {{price}} |
| `certificate` | yes | {{certificates}} |
| `carried_by` | tier only | the id of the consumer that carries it: the consumer its price is for |
| `tested_against` | sector only | the ids of the consumers it was tested against and is not carried by |
| `drops` | no | `{ what, price, closed? }`: what was closed and dropped, at what cost, and how closed it was |
| `kill` | wager only | `{ text, stated_at }`: what would show it wrong, and the date that was said |
| `draw` | by status | `marks`, `label`, `join_below`, `join_above`, `fade_owed`; for a rung of the scale ladder, `rung` and `span_z` |
| `parameters` | no | a map from a name (an id) to `{ value, unit, source }`: the numbers the declaration states.  The source is a reference, and a quote it carries must occur in its file.  Added 2026-11-29 |
| `rules` | no | a list of lines in plain words: the rules the declared holon runs by.  Free text, never checked.  Added 2026-11-29 |
| `not_claimed`, `owed` | no | free text, never checked |

The members of {{kernel-members}} are additional to this table.

# The Closed Vocabularies {#vocab}

`standard/vocabulary.json` (spec string `ciris/holon-vocabulary/0`) is
the one copy.  The tables here restate it; where they disagree, the file
holds.  A declaration that uses a word not listed there fails with
`vocabulary_unregistered`.  Words are added to the file with a dated
note in the source of this document, and nowhere else.  The file also
holds, for each token, the label the draw engine shows, the meaning of
each check token, and the class of each check ({{checks}}).

## Status: How the Declarer Knows {#status}

| status | meaning | owes |
|---|---|---|
| `simulated` | computed by a named engine: a file of the declaring repository, or one held elsewhere (then the answer is pending) | a computed step, with an engine |
| `measured` | a result of the declaring repository, read from its record | a source; a certificate whose file evidence carries a sha256 |
| `catalogue` | a value published elsewhere | a source |
| `declared` | an input taken as given | a source |
| `wager` | a chosen position that could be wrong | a dated kill |
| `illustration` | a picture | NO certificate; a draw view with a label |

These six are the draw layer's, adopted as they stand.  They do not
replace the other vocabularies in use, and version 0 does not claim to.
How the three line up:

| here | draw layer | the tier table | the twin's ledger |
|---|---|---|---|
| `simulated` | Simulated | (no word: a live computation is not a row) | MODEL, where it is "the output of the simulation" |
| `measured` | Measured | MEASURED (a record cited) | MEASURED |
| `catalogue` | Catalogue | (no word) | MODEL, "an external published estimate" |
| `declared` | Declared | DECLARED | MODEL, "a stated modelling choice"; DERIVED where it is read from source |
| `wager` | Wager | WAGER | FRONTIER comes nearest: "open", naming what is missing |
| `illustration` | Illustration | (no word) | MODEL, "labelled decoration" |
| a certificate's evidence `{ gate }` | (none) | IN THE ENGINE (a gate in CI) | (none) |
| the standing `sector` | (none) | NOT A TIER | (none) |
| quoted, not mapped (`row`) | | BANKED, BUILT, GATED, FENCED, CERTIFIED-STRICT, ABSENT, "referee", "MEASURED once", "MEASURED on 1+1D only" | PROJECTED ("Extrapolated from certified lower tiers", always with an interval) |

Two things follow.  IN THE ENGINE is not a status here: it says a CI
gate reproduces a number, which is a kind of evidence, and a row so
marked is `measured`.  And the last row is half a debt: this version
still has no vocabulary for a result that is banked, built or fenced.
What it has instead is `row`.  A declaration quotes its row's own
status words, and the compiler refuses the quotation if the table does
not contain it.  The words are carried and kept true to the file, and
they are not interpreted.  A projection with an interval has no member;
the twin's ledger says nothing on its page is PROJECTED, so nothing
declared needs one.

Four further statuses were added for things that are checked rather than
measured ({{kernel-members}}): `proved`, `model_checked`, `case_checked`
and `unchecked`.

## Standing: What It Is to the Ladder {#standing}

| standing | meaning | owes |
|---|---|---|
| `tier` | a closed view that a consumer carries | TWO things: a closure certificate, and a `price` that reads carried for the consumer named in `carried_by`.  Also `budget_window`, or the word that it was not measured |
| `sector` | a closed view that the consumers it was tested against do not carry | TWO things: a closure certificate, and a `price` that reads dropped for a consumer in `tested_against` |
| `rung` | a scale shown or used with no closure claim | nothing more |
| `input` | taken from outside the ladder | nothing more |
| `medium` | something others are seen through or conditioned on | at least one view |
| `recorded` | a row of the declaring repository's own ladder, declared as the record words it | `row`; when `measured`, a record cited with the words it rests on.  It is excused the certificate a measured holon otherwise owes: whatever certificate the row has is in the record, and none is checked here |

A seventh standing, `function`, is described in {{kernel-members}}.

`tier` and `sector` are the distinction the declarer's definition
document drew on 2026-09-25, as corrected on 2026-11-15: the consumer
selects what is carried, and that consumer may be a conservation law,
the tier above, or a renderer's frame.  So `carried_by` may name a
consumer of any kind.  A sector is "not carried relative to the
consumers tested", and says which.

A tier is closed and carried, and both are measured.  Until 2026-11-23
this format let a price alone make a tier; a review found that, and
found the vocabulary still saying a closure certificate was owed.  Now
both are owed, as two members, and they may be for different consumers:
what a view closes against, and who carries it.

`recorded` exists so that a row can be declared without being promoted.
The declarer's table calls six rows tiers and three rows closed
sectors.  One row has both halves on record in a form this format can
check and is declared a `tier` (the fluid element); one has both halves
of a sector (the hydrogen-bond network).  The others are `recorded`,
each saying in `not_claimed` exactly which half is missing.

Whatever the standing, a certificate that is given MUST name what it is
for ({{certificates}}).

## Step {#step}

| kind | meaning |
|---|---|
| `computed` | its state is computed by an engine.  It may or may not change in time (a ground state is computed and does not move) |
| `static` | it is given as it stands, and nothing computes it |
| `generated` | built by rule from a seed.  It has no dynamics: motion shown is animation |
| `measured` | its motion is read from a record |
| `declared` | its motion is given from outside |

## Relation to What Is Below {#relation}

| relation | meaning | owes | a cross-fade across it |
|---|---|---|---|
| `function` | this holon's reading is a function of the one below | a basis: a file that shows it | is honest |
| `shared_edge` | the two are built to show the same thing in the same place where they meet | a basis: a file that says so | is what the builder intended, and is NOT licensed by the rule below |
| `theory_change` | the one below is a different theory | | is REFUSED |
| `context` | nothing here is derived from the one below | | MUST say, in `fade_owed`, what would make it honest |

`function` and `theory_change` are the rule the scale ladder's code
states: a fade is honest only when the coarser picture is a function of
the finer one (the reading of the declarer's ontology session, as
relayed 2026-11-16).  `shared_edge` and `context` are this document's,
to describe what the engine does where that rule is not met.
`shared_edge` names the construction the ladder's code describes: at
each shared edge the two rungs draw the same thing in the same place.  A
fade across `context` holds only with its debt written beside it.
Neither is the ontology session's, and neither is checked beyond the
basis file existing.  `shared_edge` is a weaker claim than `function`:
by the quoted rule a fade across it is not shown honest, and version 0
lets it pass without a written debt.  That is a leniency of this
version, not a finding.

## Consumers and Budgets {#consumers}

A consumer's `kind` is one of:

* `renderer`;
* `tier_above`, which MUST name, in `holon`, a declared holon that
  stands on this one;
* `law`, which MUST cite, in `stated`, a file where the law is written;
* `target`, the stated quantity a gate, a stake or a search was read
  against, such as a block's own next state; it is not a law, and it
  MUST cite `stated` likewise;
* `person`;
* `verifier`; or
* `dependent` ({{kernel-members}}).

One consumer id MUST NOT have two kinds.

A budget is `{ quantity, bound, unit }`, the bound a finite number not
below zero.  The unit is one of `px`, `level`, `relative`,
`coefficient`, `cells`, `frames`, `absolute`, `bits`, `seconds`,
`metres` and `count`.  A renderer's budget MUST be in `px` (position) or
`level` (one step of an 8-bit display channel).  A consumer MAY state
no budget; the consumer a certificate is for MUST state one.

## Certificates {#certificates}

| kind | meaning |
|---|---|
| `closure` | the commuting square for the named consumer, exactly or within its bound |
| `scene` | for a generated holon: an exact section law, and a transport cost against a frozen reference sample |
| `bound` | a stated bound on the named consumer's error |
| `floor` | a stated lower bound on a measured quantity the named consumer needs at least that large; the bound must not be below the consumer's budget (added 2026-11-29, for the frame's order coefficient) |
| `none` | no certificate |

A certificate other than `none` MUST carry:

* `for`: a view and a consumer of this holon;
* `bound`: `{ value, unit }`, in that consumer's budget's unit and no
  looser than it (for a `floor`, no lower than it);
* `basis`: `price` (an a-priori bound) or `realised` (a cost measured
  on the run cited);
* evidence: `{ path, sha256? }`, a file of the repository; `{ gate }`,
  the whole message of an `ok "..."` line of `engine/ci-gates.sh`; or
  `{ external }`, which makes the answer pending.  A `measured`
  holon's file evidence MUST carry its sha256;
* for `scene`: `parts.section_law` and `parts.transport_cost`, and under
  the latter `reference`, the frozen sample
  `{ path, sha256, frozen_at }`.

A certificate's bound is never below zero (`bound_negative`).

A `scene` certificate is for a `generated` holon and no other, and a
generated holon holds no other kind: it has no fine motion to close
over, so `Closed` does not describe it (`scene_not_generated`).

### The Price {#price}

A price is not a certificate; it is its own member:

~~~
price: { for: { view, consumer }, value, se?, null?, unit,
         reads, evidence }
~~~

It is a held-out increment: the prediction the named consumer's target
loses when this block leaves the dictionary, as the declarer's
removability gate reads it, or as an earlier search of the record read
the same increment (the evidence says which).  It is a price, with
nothing removed from the running system.  `value` may be below zero.
`se` is its standard error and `null` its null reads, where the record
gives them.

`reads` is `carried` or `dropped`, and MUST be what the numbers give:

carried:
: `value - 2*se` is above the consumer's budget, and no null is above
  it.

dropped:
: anything else.  A price exactly at the budget is dropped, and so is
  one within two standard errors above it.  That is a convention of this
  format, chosen so that "carried" is never read from noise; the
  record's own gate compares the value alone.

A tier's price MUST read carried and a sector's dropped
(`price_contradicts_standing`).  The consumer MUST have a bounded budget
in the price's unit (`price_unbound`), and when a `budget_window` is
given as two numbers that budget MUST lie strictly inside it
(`budget_outside_window`).  A price needs a `regime`.  Only a tier, a
sector or a recorded row may carry one.

### Quotations {#quotations}

Any `{ path }` reference (a source, a basis, a law's `stated`, a row,
file evidence) MAY carry `quote`.  The words MUST then occur in that
file, runs of white space counting as one space (`quote_not_found`).  A
quotation MUST be at least 30 characters and MUST NOT start or end
inside a word (`quote_fragment`): a status word or a single number is
not a quotation.  A number cited from a record can so be tied to the
record's own text.  Matching is exact: case, markdown marks and Unicode
code points all count.

A `measured` row under `recorded` MUST cite, with words, a record other
than the file its row is quoted from (`source_not_record`): a row is not
its own record.  And no declaration of the register may cite the
register itself or the fixtures of {{vectors}} (`self_cited`).

## Marks, Labels and Joins {#marks}

`draw.marks` are the draw engine's kinds: `quad`, `line`, `arc`,
`disc`, `box`, `prism`, `sphere`, `rod`, `patch`, `glyph`, `run` and
`image`.  `draw.label` is the words a viewer is shown.  A join, below or
above, is `fade`, `cut` or `none`.  An illustration MUST have a draw
view.  For a rung of the scale ladder the label MUST be the engine's own
label for that status (the `label` table of the vocabulary), checked
against the engine.  For anything else the label is the declarer's and
is not checked.

## Members for a Thing That Is Checked, Not Measured {#kernel-members}

Drafting a declaration of a causal kernel (CIRISAI/CIRISKernel#27)
showed eight places where this format could not say what is true of it.
The kernel's maintainers agreed with all eight.  These members, added
2026-11-23, answer them.  They have known answers and have not been
reviewed.

* Statuses `proved`, `model_checked`, `case_checked` and `unchecked`,
  and a `status` per view, which overrides the holon's for that view.
  One of the first three owes evidence that includes a check run
  (`check_unbacked`).
* Evidence as a run: `{ run, inputs: [{ digest, name }], printed,
  repository?, commit? }`: the command, its inputs by digest, and the
  line it printed.
* Evidence by digest alone: `{ digest, name, repository?, commit? }`: a
  file held elsewhere.  Both forms make the answer `pending`: the
  compiler repeats no run and fetches nothing, so both are the
  declarer's attestation.
* `evidence` on a view and on the holon, apart from a certificate's.
* Consumer kind `dependent`, with `pin`: a component built on this one
  at a version.
* An exact budget: `{ quantity, agrees_with, over }`: the need is
  agreement with a stated reference over stated cases.  Only a bound of
  zero meets it.
* `plants`: `{ what, planted, caught, evidence? }`: faults put in on
  purpose and how many were caught (`plants_miscounted` if more caught
  than planted).
* `specification` on a view: `{ status, states, evidence }`: the
  definition the view is checked against, where that definition is
  itself `proved` or `model_checked` (`specification_unbacked`
  otherwise).  The view's own status says what is true of the code.
  `proved` on a view means the code is proved, not only its definition.
  So a view whose definition is proved in Lean and whose code agrees
  with it on stated cases is `case_checked` with a `proved`
  specification.
* A run's input may be a whole tree: `{ tree, repository }`, a git
  commit id.  It is not a sha256 and nothing checks it.
* Standing `function`: a pure function of what it is given, with no
  state of its own.  It owes a computed step (`function_not_computed`)
  and implies no closure claim.

# The Checks and the Three Answers {#checks}

The reference compiler is `standard/tools/holonc.py`.  It executes
nothing a declaration names and reads no path outside the repository.
For each declaration it gives one answer:

holds:
: every check held and everything cited is held here.

pending:
: every check held, but it cites evidence or an engine not held here, or
  it stands on a declaration that is pending.  Pending is never counted
  as holds.

fails:
: with the set of every failing check's token, sorted.

These three words were `admitted`, `waiting` and `refused` until
2026-11-23.  They were renamed because the CIRIS Constitution and
kernel use those words for other things: Valid, Invalid and Waiting are
the answers of verifying a statement, and admitted and refused are what
a substrate does to a row.  This is a third thing, a check of a
declaration against the files of one repository.

An answer is a function of the set of declarations and files held when
it was computed.  It is not final: a declaration that holds today fails
when one it stands on is corrected.  Nothing is ranked across signers by
a date.  `stated_at` and `frozen_at` are content; "current" will have to
be decided by which row supersedes which ({{governed}}), never by the
later date.  (An earlier form of this paragraph said nothing is
concluded from a date.  That was too strong, and the kernel's
maintainers corrected their own words: an instant may be an argument
where an answer reads one, as within one key's own records.)

The answer is a set so that it does not depend on the order in which an
implementation runs its checks.  There are two phases, and the phase is
the only ordering:

Phase A, shape:
: `spec_unknown`, `member_missing`, `member_unexpected`, `type_wrong`,
  `id_malformed`, `vocabulary_unregistered`.  A declaration that fails
  phase A fails with phase A's tokens alone, because nothing more can
  be read from it safely.

Phase B, meaning:
: every remaining check runs on every well-shaped declaration, and all
  failures are reported together.

The phase B checks, by what they protect:

| what | reasons |
|---|---|
| what it stands on | `below_unresolved`, `below_cycle`, `below_fails`, `relation_unbacked`, `depicts_unresolved`, `id_duplicate` |
| what the status owes | `source_missing`, `source_not_found`, `quote_not_found`, `quote_fragment`, `source_not_record`, `self_cited`, `row_missing`, `kill_missing`, `simulated_not_computed`, `engine_missing`, `certificate_owed`, `illustration_certified`, `illustration_undrawn` |
| views and consumers | `medium_without_view`, `view_without_consumer`, `consumer_conflict`, `consumer_unresolved`, `budget_unit_mismatch` |
| the certificate and what it is for | `certificate_unbound`, `consumer_without_budget`, `certificate_exceeds_budget`, `bound_negative`, `price_contradicts_standing`, `price_unbound`, `budget_outside_window`, `regime_missing`, `scene_not_generated`, `scene_certificate_incomplete` |
| evidence | `evidence_missing`, `evidence_not_found`, `evidence_digest`, `evidence_undigested`, `gate_not_found` |
| what the standing owes | `tier_uncertified`, `price_missing`, `tier_uncarried`, `tier_window_unstated`, `carried_not_tier`, `sector_untested` |
| how it is drawn | `fade_across_theories`, `fade_unbacked`, `join_disagrees` |
| the engine against the registry | `ladder_disagrees` |

The checks added for {{kernel-members}} are `check_unbacked`,
`function_not_computed`, `plants_miscounted` and
`specification_unbacked`.

A declaration that stands on a failing one fails (`below_fails`), and
one that stands on a pending one is pending.  Two cases give
`below_unresolved` instead, because there is no one declaration to stand
on: the one below failed phase A, or its id is carried by more than one
declaration (each copy is `id_duplicate`, and the id then names nothing,
whichever copy came first).  The meaning of each token is in the
vocabulary file.

Each reason is also classed, in the vocabulary's `reason_needs`, by what
a party must hold to run its check (the kernel maintainers' split):

blob:
: the declaration alone: `spec_unknown`, `member_missing`,
  `member_unexpected`, `type_wrong`, `id_malformed`,
  `vocabulary_unregistered`, `source_missing`, `kill_missing`,
  `simulated_not_computed`, `medium_without_view`,
  `view_without_consumer`, `consumer_conflict`,
  `consumer_without_budget`, `budget_unit_mismatch`,
  `certificate_owed`, `certificate_unbound`,
  `certificate_exceeds_budget`, `illustration_certified`,
  `illustration_undrawn`, `scene_not_generated`,
  `scene_certificate_incomplete`, `evidence_missing`,
  `evidence_undigested`, `regime_missing`, `tier_uncertified`,
  `tier_uncarried`, `carried_not_tier`, `sector_untested`,
  `fade_across_theories`, `fade_unbacked`,
  `price_contradicts_standing`, `check_unbacked`,
  `function_not_computed`, `plants_miscounted`, `price_missing`,
  `price_unbound`, `budget_outside_window`, `tier_window_unstated`,
  `bound_negative`, `self_cited`, `source_not_record`,
  `specification_unbacked`.

set:
: the declarations it names: `id_duplicate`, `below_unresolved`,
  `below_cycle`, `below_fails`, `depicts_unresolved`,
  `consumer_unresolved`, `join_disagrees`.

repository:
: the declarer's files: `relation_unbacked`, `source_not_found`,
  `engine_missing`, `evidence_not_found`, `evidence_digest`,
  `gate_not_found`, `ladder_disagrees`, `quote_not_found`,
  `row_missing`, `quote_fragment`.

A `repository` check, seen from outside, is the declarer's attestation
and not a verified fact.  A `{ gate }` evidence is the clearest case.
It becomes checkable by a third party only when the file travels by
digest; a third party that re-runs it says so in its own name.

`ladder_disagrees` runs the other way from the rest: it checks the
engine against the registry.  The engine prints each rung's name, unit,
status label, band, cuts and the kinds of mark it emits.  A declaration
that names a rung MUST agree in all of them; two declarations MUST NOT
claim one rung; and a rung the engine draws that no declaration carries
is itself a refusal.

# The Register {#register}

`standard/registry/` holds one file per holon.  `standard/HOLONS.md` is
generated from it (`holonc.py --write`) and never edited:
`holonc.py --check` fails if it differs, and it is not written while any
declaration fails.  It lists each declaration's sha256, so an edit to a
declaration shows in the generated file.  This document does not
reproduce it.

As of 2026-12-02 the register declares 66 holons: 52 hold, 14 are
pending, and none fails.  Each already exists somewhere in the record:

* the 16 rungs of the scale ladder.  Name, unit, status label, band,
  cuts and marks are taken from the engine's own dump.  The carrier, the
  step, the relation to the rung below, the sources and the parts were
  written by hand from the code, with the file each relation rests on
  cited as its basis.  Two say what they picture (`depicts`), because
  the engine's own source line names the row: the water rung the
  molecule tier, the nucleus rung the nucleus;
* every row of the declarer's tier table (19): the six physical tiers,
  the three sectors, the seven rows of the computational dictionary, the
  two reasoning rows and the cosmological wager;
* the eight tiers of the sandbox engine, as the code has them: seven
  computed, one (the crystal, `catalogue`) whose evaluator the code
  refuses;
* the digital twin's 19 layers, one per layer claim of its ledger at a
  stated commit: the ocean and atmosphere (an illustration), four cards
  that draw a table (`catalogue`; each table is the declaring
  repository's own, and its record or its file is cited by path), and
  fourteen that draw the twin's simulation (`simulated`, and pending,
  because the engine is the twin's and not held here);
* `air`: the air as a holon, status `catalogue`, with what it owes
  before more is claimed;
* the three declarations of the frame ({{after}}).

The tier rows came to this.  A tier owes a closure and a price.  Of the
six rows the table calls physical tiers, one has both on record in a
form this format can check:

* The fluid element is a `tier`.  Closed: the staggered chart's
  continuity defect on the driven arms, `D = 0.180` against the stake's
  `0.2`, which the record itself says was met by "a third of one SE".
  Carried: the hydrodynamic block's removal price, `+0.0390 +/- 0.0073`
  on the weakest seed, against `beta = 0.02`, the one budget the
  record's run was read at; less two standard errors that is `0.0244`.
  Its window is `(0.0033, 0.039)`.  The two readings are on different
  carriers and of different views, and the declaration says so first
  among what it does not claim.
* The nucleus is an `input`, as its row says.
* The other four are `recorded`: their rows state no budget and bound
  this format can compare (the molecule's strict certificate is a
  horizon that must be at least its requirement; certificates here are
  at-most).

Of the three rows the table calls closed sectors, one is declared a
`sector`:

* The hydrogen-bond network.  Closed on the record's S2 alone (the bond
  and velocity cross-block, at most `0.007` against `< 0.2`); its other
  closure stake, S1, read "between".  Dropped: a price of `0.0000`
  against `0.02`.
* The order parameter is `recorded`, with a price that reads dropped.
  Its closure stake O1 reads "between": one seed's `0.293` misses the
  `>= 0.3` bar.  The record's headline calls it closed; an at-least
  stake that a seed misses is not a certificate here.
* The slow shell coordinate is `recorded`, with a price that reads
  dropped under SLOW-2's own bar.  SLOW-2 staked no closure for it.

The seven computational rows, the two reasoning rows and the wager are
`recorded`.  This is a register of what the record says, checked for
quotation.  It is not a re-certification of any row, and a `recorded`
row is not a weaker tier: it is a row this format cannot yet check.

Of the ladder's 15 boundaries, as declared: none is a `function`, 11 are
`shared_edge`, 3 are `context` and 1 is a `theory_change`, each with
what is owed written beside it.  One comes near a function: the Local
Group's Milky Way is the first 1300 points of the generator the Milky
Way rung draws 3800 of, but the rest of that rung is its own, so the
rung as a whole is not.  No rung carries a certificate.  The relations
other than the engine's own dump are a reading of the code by one
author; they are a claim to be checked, not a finding.  The same holds
for the five `function` relations among the tier rows (the molecule on
chemistry; the fluid element, the hydrogen-bond network, the order
parameter and the slow coordinate on the molecule).  Each basis quotes
the formula or the sentence that says what the view is read from (a sum
over molecules, a count per molecule, a molecule's centre of mass).
That is all it shows: nothing checks the function.

# Known Answers {#vectors}

`standard/vectors/*.json` each hold
`{ expect, declarations, ladder?, register? }`.  With `register: true`
the declarations are checked as the register's are, where the fixtures
below may not be cited.  `expect` is `holds`, `pending`, or the exact
set of reason tokens the declarations give between them.
`holonc.py --vectors` runs them and fails if any reason in the
vocabulary is expected by no vector, or if fewer than three vectors
carry more than one fault.  There are 111 vectors.  A second
implementation is conformant to version 0 when it gives the same
answers on these vectors.

The fixtures under `standard/vectors/fixture/` stand in for evidence, a
law and an engine.  They are evidence of nothing.

# What the Claims Mean {#meaning}

The formal content is in the declarer's Lean library, not here:

* `Closed`, the commuting square, and the failure as a witness pair
  (`nonfactoring_iff_not_closed`): `lean/CIRISHolon/Object.lean`;
* `Tier`, the bundle that cannot be built without the square:
  `lean/CIRISHolon/Tier.lean`.  It is the exact kernel.  A closure
  "within a budget" has no single Lean definition yet: `Tier.lean` says
  the budgeted form "adds `Budget` fields when the API meets engine
  code", `Budget.lean` is approximate locality, and `StatClosure.lean`
  is the statistical form;
* the scene certificate's two objects: `lean/CIRISHolon/SceneCert.lean`.

Nothing in this document is proved.  The compiler checks that a
declaration is well formed, that a certificate names what it is for, and
that what is cited exists and hashes as stated.  It does not check that
the evidence supports the claim.

# Being Governed: Carriage as Signed Rows {#governed}

This section is a working assumption.  Nothing in it is agreed.

The point of a declaration is to be governed: its claims should be
statements the CIRIS ecosystem can hold someone to, not files in one
repository.  On 2026-11-23 the question was put to the maintainers of
the CIRIS epistemic grammar (CIRISAI/CIRISConstitution#215) and of the
kernel (CIRISAI/CIRISKernel#27).  What follows is their first reading as
relayed, taken here as the working assumption.  It is not a ruling: a
new family of signed row is the author's to admit, and nothing is
registered before the Constitution's rc22 cut.

**The shape.**  The declaration stays a blob: unsigned, and named by the
SHA-256 {{RFC6234}} of its stored bytes (no canonical form, because
nothing re-serialises it).  Each claim is one `scores` row that cites
the blob and each piece of evidence by digest in `evidence_refs`.  All
prose (the regime, the carrier, what is not claimed) stays in the blob.
The row carries only this document's ids for the holon, the view and
the consumer.

| in the declarer's repository | as a row | caution |
|---|---|---|
| "the checks held for this claim over these digests" | a `scores` row; `score` is met or not met, never the bound; the bound and the budget are finite decimals in the payload, the unit a closed token | no float; a row is not signed for a claim whose evidence is `{ external }` |
| a dated correction (the earlier text was wrong, and stays legible) | `recants` on the old row, and a new `scores` row | never `supersedes`, which replaces without saying it was false.  Both are same-signer acts, so the house must be one identity that survives a key rotation |
| a revision that is not a correction (a tighter bound from a longer run) | `supersedes` | |
| a tier killed by its own stake | `recants` | a kill found by someone else is that party's own negative `scores` row, which the family must declare it admits |
| a tier no longer maintained | `withdraws` | |
| who answers for a repository's holons | an owner-binding of the signing key | there is no roster of admissible signers: anyone asserts under their own key, and a reader's trust set decides |

What a row would mean, and no more: "this signer says the checks of
`ciris/holon-decl/0` held for this claim over these digests".  The
compiler does not judge whether the evidence supports the claim
({{meaning}}), and a row inherits that limit.  A second party that
re-runs the checks signs its own row; that pair is the witness.

**Names.**  A holon's governed name is the pair (signer, id).
`id_duplicate` is a rule within one register, which is one signer's.
Across signers a second declaration with the same id is a different
holon; it cannot void this one.  An id is never reused.

**Registered, provisionally.**  On 2026-11-23 the Constitution's
maintainers registered one family, `holon:claim` (wire leaf
`holon:claim:v1`), as CC 3.1.11 on the rc22 branch, with the payload
rule `holon-claim`.  A later change added where a row is placed: at
`federation` scope, the signer citing only digests whose blobs it holds
for that scope; a reader that cannot fetch a cited blob has no
evidence, which is no refusal of the row.  The registration is
provisional and its text says this format is version 0 and not frozen.
The members are `spec`, `holon`, `view`, `consumer`, `kind` (a token of
this vocabulary, read from the blob: the Constitution closes no set),
`declaration` (the blob's digest, also among `evidence_refs`),
`evidence_refs`, `score` (+1 or -1), and an optional body of `bound`,
`unit`, `basis`, and `realised` where the basis is realised.  Rows fold
per (signer, holon, view, consumer, kind) and never across signers.

As of 2026-11-29 the Constitution has tagged rc22 as `v1.0-rc22`; that
tag, not the two earlier commits, is the pin, and CC 3.1.11 and the
payload table are unchanged at it.  A claim's `kind` and `unit` are
tokens of this document's vocabulary, which the Constitution does not
close.  `floor` (a certificate kind) and `coefficient` (a unit) were
added on 2026-11-29 for the frame's order coefficient, the one claim of
`cosmos.frame`.  That declaration's grid, age, remaining life and rules
are stated values and statements held in its blob, and no row is made
of them.

**The prototype.**  `standard/rows/claims.json` is generated by the
compiler in that shape: one payload per certificate and per price of a
declaration that holds, with the digest of the declaration, of each
evidence file, of the engine where there is one, and of the compiler and
vocabulary that ran.  Numbers are decimal fractions as
[exponent, mantissa].  They are not rows: nothing is encoded or signed,
and there is no signer.  Today there are nine: six from the first
writing, and three from the frame: the order coefficient's floor
(`cosmos.frame`), the walk's coefficient bound (`cosmos.frame_walk`) and
the joining ratio's bound (`cosmos.frame_join`).

**What the kernel does and does not do.**  The kernel crate never sees
bytes, hashes, files or a clock, and will not run this compiler.  The
`set` checks of {{checks}} are the part shaped like its work (what a set
of rows concludes); nothing is planned there.

**Owed before any row is signed:**

* every `{ path }` source and basis by digest, not only certificate
  evidence;
* a registered family with its polarity, emitter rule, payload rule and
  a sample with breaks;
* one stable signing identity; and
* the `set` rule stated in a model.

**The reading after the announcement (2026-12-02),** as relayed and not
a ruling.  The Constitution's mesh roll tag `v1.0-rc23-pre12` carries
`holon:claim` as it stands: one family, registration provisional
(CC 3.1.7 R2(a)), `spec` naming `ciris/holon-decl/0`, the declaration
an unsigned blob named by its SHA-256.  A frozen format is not required
while the registration is provisional.  It becomes required to make the
registration full, and then three things are owed: the frozen `spec`
string, the vocabulary at that version, and conformance rows that pass
under it.  No signer is needed from the declaring repository for
anything the Constitution does: a claim is signed by whoever asserts
it, under their own key.  The Constitution states nothing about what a
declaration is about and makes no claim for or against any result
declared here; a claim row says that a signer ran these checks over
these digests, and no more.  RATCHET, a sibling project, holds no
declaration and consumes none; it pins the declaring repository by
commit and will not cite version 0 as a standard while it is unfrozen.

# What Is Not Claimed, and What Is Weak {#notclaimed}

* **This is version 0 of a draft.**  The member list will change.
* **The compiler does not judge evidence.**  A file that exists and
  hashes as stated satisfies it.  Nothing checks that the file is about
  the holon.
* **A gate is a sentence.**  Gate evidence is satisfied by the message
  of any `ok` line of the CI script.  Nothing ties that gate to the
  holon, and no CI run is cited.
* **Evidence may be any file of the repository**, tracked by git or
  not, the fixtures of {{vectors}} included.
* **A `measured` part owes nothing.**  Only a measured whole owes a
  certificate.
* **A tier is not refused when the holon that carries it is.**  Refusal
  follows `below` and `depicts` only.
* **A join is checked only where both sides are drawn**, and a kill's
  date is checked for shape only: not that it is a real date, nor that
  it precedes the evidence.
* **Known answers are per file.**  A vector expects the set of tokens
  its declarations give between them, not which declaration gave which.
* **`function` and `shared_edge` are assertions.**  A basis file must
  exist; nothing checks that it shows what is said.
* **A budget's bound is not checked for sense.**  A budget of a million
  pixels holds.  A certificate must meet the budget, so a loose budget
  buys a loose certificate, visibly.
* **The renderer's budget on the ladder's rungs is a tolerance, not a
  fidelity.**  It is the draw allocator's 1 px, which holds by
  construction, and it bounds a coarse drawing against a fine one.  It
  says nothing of how far the picture is from the holon: the solar
  system's bodies are drawn many pixels larger than true.
* **Status is per holon, with `parts` and `depicts` as patches.**  A
  rung that mixes catalogue stars with an illustrated cloud says so in
  `parts`; a picture of a measured tier says so with `depicts`.  A
  status per view may be the better design.
* **Only the unhosted ladder is checked.**  Under a host (the twin) the
  Earth rung's sun is the host's, and its source line changes.  That
  case is not declared.
* **The tier rows were reviewed once**, and changed in answer to that
  review; the changes were not reviewed again.  The quotations are
  checked by the compiler; the choice of what to quote, the numbers
  typed into budgets and prices, and every `plain` and `not_claimed`
  sentence are a reading of the records.
* **A quotation can be lifted from a negation.**  "carried" out of "not
  carried" is too short to quote, but a full clause can still follow a
  "not" that the quotation leaves out.  No check for that exists: one
  that looks for "not" nearby refuses true quotations as often as false
  ones.
* **The fluid element's two halves are not shown to be one object.**
  Its closure is of a chart on driven arms; its price is of a block on
  equilibrium walks.  The format asks for both and cannot ask that they
  be the same thing.
* **A closure certificate compares the value alone.**  The fluid
  element's `0.180` has a standard error of `0.058` and a bar of `0.2`.
  Only a price is read with its error.
* **A quotation proves the words are in the file, and nothing more.**
  Not that they mean what the declaration takes them to mean, nor that
  they are the file's last word: a record may correct itself further
  down.
* **A price is checked as typed numbers.**  The value, its standard
  error, its nulls and the budget are compared; that they are the
  record's is shown only by the quotations beside them.  Where a record
  gives no standard error none is declared and the value is compared
  alone.  A tier may say its window was `not_measured`; that is checked
  only for being said.
* **`remainder`, `drops` and `closed` are free text.**  The remainder a
  tier owes upward and "more closed than the object" have a place to be
  written; nothing checks them.
* **A recorded row may still carry a `bound` certificate** whose
  evidence is any digested file of the repository.  Nothing ties that
  file to the row.
* **`recorded` is a standing that excuses.**  A measured row under it
  owes no certificate.  That is the point of it, and it is also a way to
  declare anything measured by quoting one clause of a record.  The
  clause must be 30 characters, whole words, and from a file other than
  the row's; nothing checks that the file is a result and not a stake.
* **Only at-most bounds.**  A certificate that must be at least its
  requirement (a horizon) cannot be written; the molecule's is quoted
  instead.
* **A twin layer is declared a `rung`** for want of a word; a layer is
  not a scale.
* **Much of the doctrine has no member here.**  Not expressible in
  version 0: a joint consumer of two views, a projection with an
  interval, the scene certificate's verdict order and the sample's own
  error as a budget term, the declarer's design-rule battery
  (construction premise, growth ratio, witness-pair hunt), the held-out
  score and the nulls, the rule that a refusal names the gate whose
  passing lifts it (`owed` is free text), and preregistration beyond a
  kill's date.
* **Sources are citations.**  An `external` source is taken on trust;
  nothing pins its edition's bytes.
* **Labels are checked only on the ladder.**  Elsewhere a label is the
  declarer's word.
* **There is no member for "a necessary test this holon currently
  fails".**  A declaration has a regime and a list of what is not
  claimed, and nothing else that says so.  That is a gap in the format.

# Relationship to Other Work {#related}

## Signed Rows {#ceg-relation}

The signed row is defined by {{I-D.moore-scitt-ciris-ceg}}; this
document cites it, and it does not cite this document.  A claim travels
as one `holon:claim` row, whose registration is provisional
({{governed}}).  The declaration itself is an unsigned blob named by its
SHA-256 {{RFC6234}}.  This document says nothing about that
specification beyond what {{governed}} records.

## Prior Work {#prior}

The following were consulted, and each is credited for what was taken.

* The CIRIS drafts: three answers, closed vocabularies with a refusing
  compiler, named refusals, known-answer vectors, "what is not
  claimed", and the five row types.
* CSD/5's registry (`manifests/ui_primitives.json`): a hand-written data
  file that is the standard's one copy, vendored and checked by script.
* The digital twin's claims ledger (`cewp-page-claims/v1`): a generated
  register of what a page claims, with a class, a window, a blocker and
  a correction per claim.  The nearest thing to this document already
  in use, and where `owed` and `regime` come from in spirit.
* 3D Tiles: a tile states its geometric error in metres and the viewer
  turns it into pixels for its own screen.  This is the producer's
  defect against the consumer's budget.  Version 0 takes half of it
  (the budget in the consumer's unit); a stated conversion from the
  carrier's unit is owed.
* UOR Foundation's LexLean and PrismPM, and `afflom/verdant-engine`
  (surveyed 2026-11-23 by reading, not running; MIT or Apache-2.0; ideas
  only): a register that the conformance document is generated from; a
  gate that fails an "always-pass negative oracle"; honesty levels that
  each owe their own evidence; and a caution.  Verdant's level-of-detail
  theorem is a decision procedure over a table of constants its authors
  wrote, and `afflom/prism-ciris` passes "the square commutes" in as
  `true`.  A certificate whose only inputs are the declaration's own
  fields certifies nothing: hence `for`, `bound` and evidence that must
  be a file or a gate.
* OPM (ISO 19450): in-zooming, refining a thing into its parts while it
  stays one thing.  The nearest existing modelling notion to
  whole-and-part.  Referenced only.

# After the Public Announcement (2026-12-02) {#after}

On 2026-12-02 the project published its frame, a physics contribution,
as public pages (`docs/frame/index.html` and `README.md` of the
declaring repository).  Three declarations in the register are the
frame's: `cosmos.frame`, `cosmos.frame_walk` and `cosmos.frame_join`.
What their answers mean has not changed with publication.  It is stated
here because a reader now arrives from the public pages.

* `holds` means the compiler's checks passed for that declaration: the
  vocabularies are closed, the cited files exist with the cited content,
  the stated bound is the one in the evidence.  It does not mean the
  evidence supports the claim ({{meaning}}), and it does not mean the
  claim is true of the world.
* The frame's three claim payloads carry a floor and two bounds from
  staked runs.  The joining ratio's bound is a factor of two, and the
  run's input uncertainty is wider than that band; the declaration
  records the band, not its strength.
* The open questions the public pages list (the speed of light on a
  fixed grid, the temperature at the origin of matter, the horizon run's
  dependence on the measured horizon, and the rest, recorded in the
  declaring repository's `CAMPAIGNS.md`, campaigns 44 and 55 to 69) are
  not expressed in version 0.  A declaration has a regime and a list of
  what is not claimed; it has no member for "a necessary test this
  holon currently fails".  That is a gap in the format, named here and
  not filled.
* Nothing is signed.  No row exists.  Freezing the format, making the
  registration full and submitting this document anywhere are decisions
  for the author.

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
  implements the two phases and the checks of {{checks}}, generates
  `standard/HOLONS.md` and `standard/rows/claims.json`, and runs the
  known answers of {{vectors}}: 111 test vectors under
  `standard/vectors/`.  As of 2026-12-02 the register it checks
  declares 66 holons: 52 hold, 14 are pending and none fails.  The
  CIRIS Constitution has vendored the schema, the vocabulary, the
  register, the vectors and the compiler (at its commit `93dea913`), and
  they are byte-identical to the declaring repository's as of this
  date; this document differs.

The author knows of no second implementation.  The schema in {{cddl}}
and the compiler's phase A have never been checked against each other by
a CDDL tool.

# Security Considerations

**What `holds` means.**  It means the checks passed over the files read.
It does not mean the evidence supports the claim, and it does not mean
the claim is true of the world ({{meaning}}, {{after}}).  A file that
exists and hashes as stated satisfies the evidence check, whatever it
contains ({{notclaimed}}).

**Evidence is cited by digest, and a reader that cannot fetch a blob has
no evidence.**  A claim cites its declaration and each piece of
evidence by digest ({{governed}}).  A reader that cannot fetch a cited
blob has nothing to check the claim against, which is not a refusal of
the claim.  Evidence given as `{ external }`, or by digest alone or as
a run ({{kernel-members}}), makes the answer pending: the compiler
repeats no run and fetches nothing, so such evidence is the declarer's
attestation.  The same holds for every `repository` check seen from
outside ({{checks}}).

**A declaration is unsigned.**  It is a blob named by its SHA-256.  Any
authenticity comes from a signer's row, and no row exists.  Even then, a
row says only that a signer ran these checks over these digests.  There
is no roster of admissible signers; a reader's trust set decides.

**Quotation and gate evidence are weak ties.**  A quotation proves the
words are in the file; it can be lifted from a negation, and a record may
correct itself further down.  A gate is satisfied by the message of any
`ok` line of a CI script, and nothing ties it to the holon
({{notclaimed}}).

**Checks are as old as the files.**  An answer is a function of the set
of declarations and files held when it was computed, and a declaration
that holds today fails when one it stands on is corrected
({{checks}}).

## Holons as Information Hazards {#hazard}

A declaration that holds is a more useful artefact than a description:
it names an executable realisation, the regime it is stated for, and
the bound claimed for each view.  Where the thing
modelled is dangerous, that is a hazard, and the hazard is not confined
to one phase.  Writing the declaration, reading it, holding the blobs
it cites and running the engine it names are distinct acts with
distinct risks.

This document adds no mechanism for hazardous holons, by design.  The
design choices below are what let a carrier's own mechanisms address
them:

* **One item, one digest.**  A declaration is a single blob named by
  its SHA-256.  A report, a review or a decision about a holon names
  that digest, and so names exactly the declaration concerned.
* **Evidence and engine by digest.**  The blobs that make a holon
  usable are cited, not embedded.  A blob is held or not, served or
  not, and can be tombstoned by digest.  A holder that declines to
  keep or serve a cited blob removes the means without removing the
  record that the claim was made; a reader that cannot fetch a blob
  has no evidence ({{governed}}).
* **No silent change.**  A blob is never recanted, superseded or
  withdrawn; rows are.  A changed declaration is a new blob with a new
  digest, and a changed claim is a new row that recants, supersedes or
  withdraws the old one, attributable to its signer.
* **Refusal is an answer.**  A declarer that should not bring a holon
  into existence does not declare it; an engine that cannot certify a
  claim refuses it ({{purpose}}).
* **No roster.**  Whether a signer's claims about a hazardous holon are
  believed is decided by each reader's trust set, as for any claim.

**Declaring a hazard without revealing it.**  The format already lets
a declaration cite an engine, a piece of evidence or any other artefact
by digest alone ({{kernel-members}}).  A digest names a thing exactly
and discloses nothing of it.  This is the property a hazard needs.  A
party that holds something dangerous (a model, a design, a data set, a
recipe, or a declared model of some thing in the world) can:

1. compute the digest of the bytes, and keep the bytes;
2. write a declaration whose members carry what a reader needs to act
   and no more: what kind of thing it is, in what regime it applies,
   who would read it, what is not claimed, and the digest;
3. have a signed row cite that declaration, so that the statement
   "this digest is hazardous, and here is what it is a hazard of" is
   attributable to its signer and can be contradicted by another.

A reader of that row can decide what it must decide (whether to keep,
serve, forward or act on a blob with that digest) and cannot learn
what it must not (the content).  A holder checks what it holds against
the digest and learns only whether it matches.  A carrier that matches
digests where content is published or shared can refuse the match
without ever having held a description of the content.  The
declaration is the metadata; the hazard stays where it was.

The limits are those of any digest:

* A digest matches identical bytes only.  A changed copy has a
  different digest, so a hazard declaration is a statement about one
  artefact, not about every form of the thing it describes.
* A digest of something short or guessable can be confirmed by
  guessing.  A hazard declaration tells those who already hold the
  bytes that they hold them, and tells a determined guesser when a
  guess is right.
* The metadata is itself information.  A declaration that says
  enough to be useful can say enough to direct attention; what to put
  in the free-text members is the declarer's judgement, and this
  format does not check it.
* Evidence by digest alone makes the answer pending ({{checks}}): the
  compiler fetches nothing, so the hazard is the declarer's
  attestation, believed or not according to each reader's trust set.
* Version 0 has no token that says "this declaration is a hazard
  notice".  The statement is carried today by the row that cites the
  declaration and by the declaration's free text.  A member or a kind
  for it is not defined here.

**How far this reaches today.**  Under the carrier cited in
{{related}}, at the revision cited, a `holon:claim` row is placed at
federation scope only, and its signer cites only blobs it holds, and
is able to serve, for that scope ({{governed}}).  At that scope a claim and its blobs are
answerable by: the signer's own recantation, supersession or
withdrawal; another signer's contrary claim, which never voids the
first, each reader's trust set deciding between them; a takedown by
the subject of the content; and a cosigned purge, which is a tombstone
by digest and the one act that reaches the bytes of something the
purger did not author.  No rule of the carrier reads a declaration's
content, so nothing in the carrier classes a declaration as hazardous
or not.

A community's own moderation (a report, its members' review, a consent
gate in front of reported material, and the holders of its moderation
duty) applies to content placed at that community's scope.  A claim at
federation scope is no community's content.  Those rules therefore
reach a declaration only where someone places it, or a row citing it,
in a community, and then they reach that community's copy and nothing
else.  A claim cannot today be confined to a narrower scope.  The path
for a holon is thus narrower than the path for other content, not the
same.  Closing that difference is a change to the carrier's placement
rule for this family; it is not made by this document and is not made
at the revision cited.

Implementers should treat declarations, and the blobs they cite, as
content subject to whatever moderation applies to the other content
they carry, and should not build a path by which a model reaches a
reader without passing it.

The limit is the one stated throughout: the compiler does not judge
what a holon is of.  `holds` says nothing about whether a holon is safe
to publish, and a hazardous holon can hold.

# Privacy Considerations {#privacy}

A declaration describes a model: its state, its steps, its views, its
consumers and its evidence.  It is not a record of any person.  The
declaration format has no member for personal data, and a consumer of
kind `person` names a reader of a screen, not an individual.  The source
of this document says nothing further on the matter, and this document
makes no claim beyond it.  Free-text members (`plain`, `remainder`,
`rules`, `not_claimed`, `owed`) are never checked, so a declarer is
responsible for what it writes there.

# IANA Considerations

This document has no IANA actions.

--- back

# The Schema in CDDL {#cddl}

The following is the schema of version 0 as written in the register
files of the declaring repository (`standard/holon_decl.cddl`),
re-wrapped to a line length that fits this document.  It is not a wire
form.  The compiler's first phase is written to this shape by hand, and
no CDDL tool has been run against either.  The closed vocabularies are
restated for a reader; `standard/vocabulary.json` is the one copy.  The
members added later ({{kernel-members}} and {{price}}) appear as
comments, because the compiler's first phase holds their exact shape.

~~~ cddl
holon-decl = {
  spec: "ciris/holon-decl/0",
  id: holon-id,
  name: text1,
  plain: text1,
  status: status,
  standing: standing,
  carrier: { state: text1, ? unit_log10_m: int },
  step: step,
  below: [* { id: holon-id, relation: relation,
              ? basis: reference }],
  ? depicts: { id: holon-id },
  ? parts: [+ { id: text1, what: text1, status: status,
                ? source: [+ reference] }],
  ? source: [+ reference],
  views: [* view],
  ? regime: text1,
  ; low, high
  ? budget_window: [2*2 bound-number] / "not_measured",
  ; a recorded row's: the words must occur in the file
  ? row: { path: text1, quote: text1 },
  ? remainder: text1,
  certificate: certificate,
  ; a tier's: the id of a consumer of one of its views
  ? carried_by: text1,
  ; a sector's: ids of consumers of its views
  ? tested_against: [+ text1],
  ? drops: [+ { what: text1, price: text1, ? closed: text1 }],
  ? kill: { text: text1, stated_at: date },
  ? draw: draw,
  ; added 2026-11-29: the numbers it states
  ? parameters: { + holon-id => { value: number, unit: text1,
                                  source: reference } },
  ; added 2026-11-29: its rules, one line each, in plain words
  ? rules: [+ text1],
  ? not_claimed: [+ text1],
  ? owed: [+ text1],
}

; one line, not only white space
text1 = tstr .regexp "[^\\n\\r]*[^ \\t\\r\\n][^\\n\\r]*"
holon-id = tstr .regexp
  "[a-z][a-z0-9]*(_[a-z0-9]+)*(\\.[a-z][a-z0-9]*(_[a-z0-9]+)*)*"
date = tstr .regexp "[0-9]{4}-[0-9]{2}-[0-9]{2}"
sha256 = tstr .regexp "[0-9a-f]{64}"
; finite
bound-number = (uint / float) .ge 0

status   = "simulated" / "measured" / "catalogue" / "declared"
         / "wager" / "illustration"
standing = "tier" / "sector" / "rung" / "input" / "medium"
         / "recorded"
relation = "function" / "shared_edge" / "theory_change"
         / "context"
unit     = "px" / "level" / "relative" / "coefficient" / "cells"
         / "frames" / "absolute" / "bits" / "seconds" / "metres"
         / "count"

; phase B: a computed step names exactly one of the two engine
; members, and no other kind names either
step = { kind: "computed" / "static" / "generated" / "measured"
                / "declared",
         ? engine: text1, ? engine_external: text1 }

reference = { path: text1, ? note: text1, ? quote: text1 }
          / { external: text1, ? edition: text1 }
evidence  = { path: text1, ? sha256: sha256, ? quote: text1 }
          / { external: text1 } / { gate: text1 }

view = { id: text1, reads: text1, consumers: [* consumer] }
consumer = {
  id: text1,
  kind: "renderer" / "tier_above" / "law" / "person" / "verifier",
  ? budget: { quantity: text1, bound: bound-number, unit: unit },
  ; a tier_above's: the declared holon that stands on this one
  ? holon: holon-id,
  ; a law's: where it is written
  ? stated: reference,
}

certificate = {
  kind: "closure" / "scene" / "bound" / "floor" / "none",
  ? for: { view: text1, consumer: text1 },
  ; phase B: not below zero (bound_negative)
  ? bound: { value: number, unit: unit },
  ? basis: "price" / "realised",
  ? evidence: [* evidence],
  ? parts: {
    ? section_law: { evidence: [* evidence] },
    ? transport_cost: { evidence: [* evidence],
                        ? reference: { path: text1,
                                       sha256: sha256,
                                       frozen_at: date } },
  },
}

draw = {
  marks: [* mark],
  label: text1,
  ? join_below: join,
  ? join_above: join,
  ? fade_owed: text1,
  ; the name of a rung of the scale ladder
  ? rung: text1,
  ; log10 metres per device pixel, finest then coarsest
  ? span_z: [2*2 number],
}
mark = "quad" / "line" / "arc" / "disc" / "box" / "prism"
     / "sphere" / "rod" / "patch" / "glyph" / "run" / "image"
join = "fade" / "cut" / "none"

; Added 2026-11-23 (the members of the kernel section); phase A of
; the compiler holds the exact shape.
; status   //= "proved" / "model_checked" / "case_checked"
;            / "unchecked"
; standing //= "function"
; view     //= ( ? status: status, ? evidence: [+ evidence] )
; consumer //= ( kind: "dependent", pin: text1 )
; budget   //= { quantity: text1, agrees_with: text1, over: text1 }
; evidence //= { digest: sha256, name: text1,
;                ? repository: text1, ? commit: text1 }
;           / { run: text1,
;               inputs: [+ { digest: sha256, name: text1 }],
;               printed: text1,
;               ? repository: text1, ? commit: text1 }
; holon-decl //= ( ? evidence: [+ evidence],
;                  ? plants: [+ { what: text1, planted: int,
;                                 caught: int,
;                                 ? evidence: [+ evidence] }] )

; Changed 2026-11-23, after the third review: certificate.kind has
; no "price"; a price is a member of its own.
; holon-decl //= ( ? price: { for: { view: text1,
;                                    consumer: text1 },
;                            value: number, ? se: bound-number,
;                            ? null: [+ number], unit: unit,
;                            reads: "carried" / "dropped",
;                            evidence: [+ evidence] } )
; consumer   //= ( kind: "target", stated: reference )
; a quote is at least 30 characters (phase B: quote_fragment)
; view     //= ( ? specification: { status: "proved"
;                                   / "model_checked",
;                                   states: text1,
;                                   evidence: [+ evidence] } )
; a run's inputs may also hold { tree: text1, repository: text1 },
; a git commit id
~~~

# Change Notes {#changes}

This is the first Internet-Draft form of the document.  Its source
specification, `standard/HOLON-DECL.md`, was drafted on 2026-11-23,
reviewed three times adversarially on that day, and updated on
2026-11-29 and 2026-12-02.  The review records are in
`standard/REVIEW-2026-11-23.md` of the declaring repository.  Not
reviewed: the governance changes ({{governed}}, the names of the
answers, `reason_needs`), the members of {{kernel-members}}, and the
changes made in answer to the third review itself, and the changes of
2026-12-02 ({{after}}).

# Acknowledgments
{:numbered="false"}

The governance reading of {{governed}} is a first reading by those who
maintain the CIRIS Constitution and the CIRIS kernel, as relayed.  It
is not an endorsement of this document or of anything declared with
it.  The three
adversarial reviews of 2026-11-23 shaped the tier and price rules.
