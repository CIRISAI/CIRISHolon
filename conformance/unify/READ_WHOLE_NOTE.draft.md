# READ-WHOLE, draft: the reader and the meeting's strength follow from two lines already on record

2027-01-02. A draft for the research lead's word. On no branch: it stands only in this session's checkout of
`claude/state-2027-01-02` (`c4399dc96`). A derivation with exact checks (`read_whole/check.py`, `read_whole/RUN.txt`,
five planted faults seen). No stake, no kernel run, and nothing here is in Lean. It changes no root document.

It answers items 2 and 3 of the state note's "What waits on the research lead's word" as consequences, and says which
one sentence is still a premise.

## The finding

Take two lines the record already has.

- **L1, the frozen meeting rule.** "Each is read by the other, the other's colour spin in the reader's place"
  (`A9B_ENCOUNTER1_STAKE.md`, MEET-READ), taken as the walk's own by the ruling of 2027-01-01 ("a meeting is a read").
- **L2, the eleventh of the twelve steps.** The sixteen together are balanced in every charge, so nothing reads them.
  `CrewCharge.lean` takes it as `Silent`: nothing reads a set whose charges add up to nothing.

`CrewCharge.lean` applies L2 to the meetings. **Apply it to the reader as well: a reader is a thing that reads.** Then:

1. **A word's read angle is its charge times one number.** In a reader's mark `m` the walkers it reads turn it by
   `m Σ ϑ(w_j) s_j`. That is zero on every balanced set exactly when `ϑ` is linear in the charges. Every other table
   reads some balanced set (plants P1, P2).
2. **There is one reader, for every word.** Of the 65,536 sets of words a reader could have as its own, 4 let it read
   anything: the ones that hold all 14 charged words. The two neutral words are read by nothing. A reader for each
   word, and one for quarks beside one for leptons, both read a balanced set (plants P3, P4).
3. **A reader for each word fails on the record's own sentence, with no widening of it.** The complete sixteen alone,
   all on one site, turn 14 of the 16 readers. They turn the one shared reader by nothing.
4. **The meeting's strength is the read's own turn times the two charges, and it is no second number.** By L1 the
   other walker stands in the reader's place; what the reader's mark is to the read, the other's charged sign
   `q_k s_k` is to the meeting. So `g(w, w') = θ q(w) q(w')`, with `θ = π/60` a hop where the electron's read is
   `π/60`. It is the form `CrewCharge.one_charge` proves, with its one free number set.
5. **The site is read whole.** Walkers and reader together, the reads and the pairs' meetings add up to half the
   square of the site's whole, `Σ q_j s_j + m`, less each one's own square. A balanced part adds nothing to the whole,
   so it is neither read nor met. The reader stands in the sum as one unit of charge.
6. **How many charges a meeting reads is how many readers there are.** A meeting form of rank `r` is `r` reads, each
   of one combination of the charges. One reader bit a site is rank one: one charge. The record's reader is one bit
   (`LocalState.lean`, `CrewReader.lean`), and the charge its turn counts is the electric one (step 3 of the straight
   line). With all five signs in the form, no reader's set is a single word either (sizes 8, 10, 12, 16), and at most
   two readers read anything.

So items 2 and 3 are one statement, *the site is read whole by one reader*, and it follows from L1 and L2.

## What is still a premise

One sentence, and it is L2's reach, not a new rule:

- **That silence covers the reader's read.** Finding 3 needs only this, with the record's sentence as it stands.
- **That silence holds of every balanced set**, and not of the complete sixteen alone. `CrewCharge.lean` already names
  this as its hypothesis. Findings 1, 2 and 4 need it. With the sixteen alone, a reader for each word is still out
  (finding 3), and two readers whose words balance inside each are not.

Finding 6 reads "one reader bit" off the record. If the walk had a second reader bit, a second charge would be read,
and that is a run's question, not a ruling's: see the run below.

## What it predicts, so a run can refuse it

In units of the read's own turn, `π/60` a hop:

| pair | strength | | word | read angle |
|---|---|---|---|---|
| electron, electron | `1` | | electron | `-1` |
| electron, positron | `-1` | | up | `2/3` |
| up, up | `4/9` | | down | `-1/3` |
| down, down | `1/9` | | neutrino | `0` |
| up, down | `-2/9` | | | |
| electron, up | `-2/3` | | | |

Every strength on record is one word's, at `κ = θ`, so the record neither confirms nor refuses the table yet.

**The run that would.** READ-WHOLE-1, on brief 52's host, to be staked before any number: three walkers of words
whose charges add up to nothing on one site, and a fourth apart. The rule predicts the fourth walker's record and the
shared reader's bit are bit-for-bit what they are with the three absent. A reader for each word, equal strengths, or
the strength as the sum of the two charges each leave a difference at first order in `θ`. The same run with the set
balanced in the charge and not in the five signs (an electron and a positron, against an electron and an up with two
downs) tells one read charge from five.

## What is owed

- The statements in Lean, beside `CrewCharge.lean`: silence of the read if and only if one reader and `ϑ = λ q`; the
  rank of the form as the count of readers; the site's whole with the reader in it. Not attempted here.
- `CrewContact.no_one_strength`: the record's contact has two strengths for one word, one where the exchange keeps
  the state and one where it turns the sign. This note's table has one number a pair of words. How the two sit
  together was not read.
- The stake of READ-WHOLE-1.

## On the correspondence

The research lead asked that this be found by the correspondence between the discrete side and the wave side and not
ruled. What the derivation uses is that correspondence at its first rung: the balanced sets are a lattice, and a read
that is blind to the lattice is a character of what is left when the lattice is divided out, which is the charge.
That is duality on one charge, the abelian case. Nothing of the correspondence above that rung is used, and the
library's Galois files (`GaloisDrive.lean`, `DriveGalois.lean`) are about the free walk's modes and do not enter.

## Checks

`python3 conformance/unify/read_whole/check.py` prints `RUN.txt`, in rationals throughout: the sixteen's charges
against `Locks.sixteen`; findings 1 to 6; 302 reader sets solved from the balanced sets themselves. Planted faults
seen: one angle for every word, the angle as the charge squared, a reader for each word, a reader for quarks and one
for leptons, the strength as the sum of the two charges.

## Credit

Silence as a form in the charges: `CrewCharge.lean`. MEET-READ: ENCOUNTER-1. One bath between several parts: Palma,
Suominen and Ekert (1996); Zanardi and Rasetti (1997), as `CrewReader.lean` credits them; a shared bath that is blind
to a balanced part is their decoherence-free subspace. A coupling that is the square of one sum: D. C. Mattis (1976).
No search for prior art was made for this draft.
