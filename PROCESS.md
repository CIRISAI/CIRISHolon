# The research process

Thirteen kinds of statement, six actions and eleven steps, with a person in the loop. The *person* is whoever asked the
question and answers for the work; here, the research lead. The *model* is the AI doing the work. The *machine* is any
check or run that needs no judgement.

## Rules and lessons

- **A rule** is decided in advance. It is either kept or broken.
- **A lesson** comes from something that went wrong. It has to be answered: either it applies and here is what we did,
  or it does not and here is why. Courts treat precedent the same way.

Our lessons are the misfits in [`MISFITS.md`](conformance/gravity/MISFITS.md). Nearly every step below guards against
something that has already happened to us.

## The thirteen statements: what we write down

| Statement | What it says | What gets checked |
|---|---|---|
| **Chosen by people** | | |
| Value | what matters, and what would change our mind | does each goal and rule name one? |
| Goal | what we want to know, who asked, what would settle it | is there a named person? |
| Rule | what must or must not happen | was it kept? |
| **Learned by working** | | |
| Lesson (misfit) | what went wrong, how to spot it, when it applies, what to do | was it answered? |
| Step | who acts, what they are shown, what they hand on, what stops them | was it done, in order? |
| **Written before looking** | | |
| Thing | what is being studied, what it is called, where its edge is | is what we measured the thing we named? |
| Stake | every possible outcome, the bar for each, what would prove us wrong | was it frozen before the run? |
| Instrument | what we measure with | does it match its second version? |
| Check | a test of the instrument, with a planted fault | did it catch the fault? |
| **Seen and said** | | |
| Fact | what was measured, in which setting | did the second run match? |
| Proof | what mathematics settles, and its assumptions | does Lean accept it? |
| Conclusion | what we may say, how strongly, what it rests on, what is owed | does everything under it still stand? |
| Credit | who got there first | was the search recorded? |

## The six actions: what we do with a statement

| Action | What it does | What gets checked |
|---|---|---|
| State | writes a statement down | is it signed and dated? |
| Rule on | a person decides, and says what they were shown | was it theirs to decide? |
| Amend | changes something already frozen, and says what had been seen by then | was it written before the rerun? |
| Diagnose | guesses which change was really behind what went wrong | did its own test come true? |
| Withdraw | takes a statement back, without saying it was wrong | does it say why? |
| Recant | says a statement was wrong | does it say what was wrong? |

These are the six verbs of the CIRIS grammar of change in plain words: attest, authorize, replace, carries, withdraw and
recant.

A ruling can allow something, name something or move work on. It cannot make a fact true or a claim stronger.

Taking something back adds a statement. The old one stays on the record, and whatever rested on it is looked at again.

## The eleven steps

| Step | Who | Writes | What happened without it |
|---|---|---|---|
| 1. Ask | person | value, goal, rules | no case yet; nothing records this today |
| 2. Read | model | lessons that apply, proofs, credit | a stake tested what Lean had already settled (`M-SPINE-UNREAD`) |
| 3. Stake | model | thing, stake, checks | a bar was set from the reading it then graded (`M-BAR-FROM-THE-READ`) |
| 4. Attack, then freeze | fresh reviewer, once | the faults found | a review ran after the result was merged (`M-REVIEW-AFTER-THE-MERGE`) |
| 5. Build | model | instrument | an instrument measured something other than what was named (`M-INSTRUMENT-NOT-THE-STATEMENT`) |
| 6. Check | machine, then model if it fails | passed or failed; an amendment if it failed | a control was used that could not fail (`M-CONTROL-CANNOT-FAIL`) |
| 7. Run | machine | fact | a table due to take 195 core-hours appeared in 18 minutes; nothing had been computed (`M-CHEAPER-THAN-ITS-PRICE`) |
| 8. Score | machine | which outcome came true | a headline counted only the stakes that passed (`M-VERDICT-DROPS-A-STAKE`) |
| 9. Conclude | model | conclusion | a number was read without its setting (`M-REGIME`) |
| 10. Rule | person | ruling | a ruling settled what only the code could (`M-NORMALISATION-OPEN`) |
| 11. Learn | model, then person | diagnosis, lesson, new goals, changes to the steps, anything withdrawn or recanted | a status page sat stale for two months and hid two dead runs (`M-STALE-STANDING-VIEW`) |

The name in brackets is the case's entry in the register.

The work also comes back to the person early for a run over an hour, a failed check with no clear cause, a result that no
outcome covers, or anything that would become public.

When something goes wrong it gets a diagnosis, and the diagnosis has to predict something. Only if that comes true does
it become a lesson, which is how RATCHET's kindscope language already works. A lesson can then change a step, so the
process itself improves.

## What exists already

- **Statements.** Ten of the thirteen exist in some form: thing, stake, check, fact and conclusion in HSL; rule and step
  in HRL; goal and lesson in the kindscope language; proof in Lean. Value, instrument and credit exist only in prose.
- **Actions.** The CIRIS Constitution has a signed row for five of the six: a claim, a delegation, a replacement, a
  withdrawal and a recantation. Diagnosis is in the kindscope language. HSL can amend a stake, and has no way to record
  a ruling, a withdrawal or a recantation.
- **Lessons.** 32 of the 86 can stop a stake, and the rest depend on someone remembering. None of the 86 names the kind
  of change it catches; 27 of RATCHET's 57 do.
