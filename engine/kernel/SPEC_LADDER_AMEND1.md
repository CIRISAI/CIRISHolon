# SPEC_LADDER amendment 1: two sentences of the contract and how they are read

Ruled by the research lead's session on 2026-12-13. The contract (`SPEC_LADDER.md`, FROZEN) is unchanged; this
says what two of its sentences are read as. The referee at `f89fb106` already follows both readings. This file is
committed after the pins (`pins_ladder.sha256`, `ce13b5fc...`), the module and the gates were made, and all of
them follow the same readings; nothing was changed to meet it.

1. Section 6, MEET step 4, "the same three marks at `x(xP)` from `aP`, paint 6, `tag = 2`": the partner's sphere
   and its arrow take paint 6, and only its sphere carries `tag = 2`. Its rod for what it holds across the line
   keeps paint 4, as the thing's does.
2. Section 8, G-L1, "`ld_paint(pick(8), the next 32 bits)`": the high 32 bits of the next splitmix64 output, as
   `u` takes the high 53. And G-L6e, "the vectors of 8 MEET pins": each pin's own `(c2, s2)` is the read, with no
   own turn, `pump = 0.25` and `kept = 0`.
