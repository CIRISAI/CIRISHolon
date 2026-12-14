# SPEC_LINE amendment 2: P-LN2 is convicted by G-LN1, and G-LN3 cannot read it

Committed alone, before the plants are run again.

**What was already seen.** Tier LINE is built (`src_line/`, `kernel_line.wasm`), and its referee is
`holon-kernel-ref/src/line.rs`. G-LN0 to G-LN7 and G-LN9 are GREEN on it. G-LN8 has not been run, because the scene
does not exist yet. The plants were run once, except P-LN8. Ten of them turned every named gate RED.

P-LN2 turned G-LN1 RED: 970 calls of 554 differ, and the first is script 0, call 5 (`ln_clear`). G-LN3 stayed GREEN:
along worst `1.17e-15`, across worst `1.03e-15`, and 0 of the 360 reads failing.

**The fault is in the plant's second clause, not in the gate.** P-LN2 writes the consolidator's `by` with its sign
flipped, so OUT reports `(Bx, -By, Bz)`. The law G-LN3 reads is diagonal in the axis basis:
- along `a` is kept;
- each across component is multiplied by the same `e`.

A component whose sign is flipped in both the before and the after reading satisfies that law exactly as the true
one does. So no read of G-LN3 can tell `-By` from `By`. The sign of one component is outside what the law states.
G-LN8 reads `sqrt(Bx^2 + By^2)` and is blind to it for the same reason.

**The ruling this amendment makes.** P-LN2's named gate is G-LN1, which compares OUT 44 to 52 with the referee bit for
bit. Its "and G-LN3" clause is struck. No gate, bar or staked number changes.
