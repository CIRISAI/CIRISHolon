# SPEC_COPIES amendment 1: G-C1's clause on MARKS past the list

Ruled by the research lead's session on 2026-12-13, reading (b). `SPEC_COPIES.md` stays frozen at `4b43562b`; this
amendment restates one clause of section 9 and changes no operation of the kernel.

**The fault.** G-C1 (section 9) says "MARKS reads zero past `mark_count x 52`". Section 7 never zeroes MARKS after
`cp_init`: `cp_marks` rewrites the list from record 0, and when a list is shorter than the one before it (a lower
budget, a `cp_back`) the earlier records stay past the new count. A kernel built to sections 7 and 8, and the referee
built to them, both fail the clause as written on any script where the list shrinks.

**The restated clause.** After the last call of each script, MARKS past `mark_count x 52` equals the referee's
image bit for bit: MARKS is compared whole, all 41,168 records, against the referee's (`pins_copies_tail.bin`). The
zero check stays on the gaps that section 2 lists. One plant is added for it: **P-C1c**, a byte of a stale record
past the count altered after the list is written. G-C1 must convict it at the whole-MARKS comparison.

**What had been seen when this was written.** The fault was found while building, before any gate was run, and was
put to the research lead's session as two readings. The session ruled (b) after the build had gone on under that
reading. By the time this amendment was written, the pins (`pin_copies` with the whole-MARKS side file) had been
written and the gates had been run under it. G-C1 was green: 506 calls, 0 differing, MARKS whole equal in 48 of 48
scripts (`COPIES_RESULTS.md` at `583bc817`). No bar, operation or other clause was changed by it.
