# The research process

Fifteen kinds of statement and eleven steps, with a person in the loop. The *person* is whoever asked the question and
answers for the work; here, the research lead. The *model* is the AI doing the work. The *machine* is any check or run
that needs no judgement.

## Rules and lessons

- **A rule** is decided in advance. It is either kept or broken.
- **A lesson** comes from something that went wrong. It has to be answered: either it applies and here is what we did,
  or it does not and here is why. Courts treat precedent the same way.

Our lessons are the misfits in [`MISFITS.md`](conformance/gravity/MISFITS.md). Nearly every step below guards against
something that has already happened to us.

## The fifteen kinds of statement

| Kind | What it says | What gets checked |
|---|---|---|
| **Chosen by people** | | |
| Value | what matters, and what would change our mind | does each goal and rule name one? |
| Goal | what we want to know, who asked, what would settle it | is there a named person? |
| Rule | what must or must not happen | was it kept? |
| Ruling | a person's decision, and what they were shown | was it theirs to make? |
| **Learned by working** | | |
| Lesson (misfit) | what went wrong, how to spot it, when it applies, what to do | was it answered? |
| Diagnosis | a guess at why something went wrong | did its own test come true? |
| Step | who acts, what they are shown, what they hand on, what stops them | was it done, in order? |
| **Written before looking** | | |
| Stake | every possible outcome, the bar for each, what would prove us wrong | was it frozen before the run? |
| Amendment | a change to a frozen stake, and what had been seen by then | was it written before the rerun? |
| Instrument | what we measure with | does it match its second version? |
| Check | a test of the instrument, with a planted fault | did it catch the fault? |
| **Seen and said** | | |
| Fact | what was measured, in which setting | did the second run match? |
| Proof | what mathematics settles, and its assumptions | does Lean accept it? |
| Conclusion | what we may say, how strongly, what it rests on, what is owed | does everything under it still stand? |
| Credit | who got there first | was the search recorded? |

## The eleven steps

| Step | Who | Writes | What happened without it |
|---|---|---|---|
| 1. Ask | person | value, goal | no case yet; nothing records this today |
| 2. Read | model | lessons that apply, proofs, credit | a stake tested what Lean had already settled (`M-SPINE-UNREAD`) |
| 3. Stake | model | stake, checks | a bar was set from the reading it then graded (`M-BAR-FROM-THE-READ`) |
| 4. Attack, then freeze | fresh reviewer, once | the faults found | a review ran after the result was merged (`M-REVIEW-AFTER-THE-MERGE`) |
| 5. Build | model | instrument | an instrument measured something other than what was named (`M-INSTRUMENT-NOT-THE-STATEMENT`) |
| 6. Check | machine | passed or failed | a control was used that could not fail (`M-CONTROL-CANNOT-FAIL`) |
| 7. Run | machine | fact | a table due to take 195 core-hours appeared in 18 minutes; nothing had been computed (`M-CHEAPER-THAN-ITS-PRICE`) |
| 8. Score | machine | which outcome came true | a headline counted only the stakes that passed (`M-VERDICT-DROPS-A-STAKE`) |
| 9. Conclude | model | conclusion | a number was read without its setting (`M-REGIME`) |
| 10. Rule | person | ruling | a ruling settled what only the code could (`M-NORMALISATION-OPEN`) |
| 11. Learn | model, then person | diagnosis, lesson, new goals | a status page sat stale for two months and hid two dead runs (`M-STALE-STANDING-VIEW`) |

The name in brackets is the case's entry in the register.

The work also comes back to the person early for a run over an hour, a failed check with no clear cause, a result that no
outcome covers, or anything that would become public.

When something goes wrong it gets a diagnosis, and the diagnosis has to predict something. Only if that comes true does
it become a lesson, which is how RATCHET's kindscope language already works. A lesson can then change a step, so the
process itself improves.

## What exists already

Ten of the fifteen exist in some form in HSL, HRL, Lean or the kindscope language. Value, ruling, instrument, check and
credit exist only in prose. Our lessons are only partly wired in: 32 of the 86 can stop a stake, and the rest depend on
someone remembering.
