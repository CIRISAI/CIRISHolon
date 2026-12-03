# S1R results: the read, in the kernel

Contract and stake `SPEC_S1R.md` (d9068737, frozen after one adversarial review and committed
alone; one amendment before the gate's and plants' first run). Fragment `src/a0_read1r.wat`
(hand-written), table `src/a1_table1r.wat` (generated), referee
`engine/crates/holon-kernel-ref/src/read1r.rs`, pins `pins1r.json`. Run 2026-12-02.

**Branch (a): 6 of 6 gates green, 8 of 8 plants turned their named gate red. The kernel carries a
read scheduled by a word, bit for bit with the referee, and its placements are thirds:
`0.333120` and `0.666510`.**

```
R1 bits: PASS 
R2 thirds: PASS D(15)=-8.818103e-2 D(5)/D(15)=0.333120 (1/3, off 0.0639%) D(10)/D(15)=0.666510 (2/3, off 0.0235%)
R3 no change, no offset: PASS still |P(15)-P(0)|=0.000e+0; word |D(15)|=8.818e-2
R4 the turn is a turn: PASS unread digests equal; max|norm-1|=4.530e-14; word(512,15) norm_max-1=-3.219e-1
R5 closure: PASS ledger rows 2; refuse returns 0,0,0
R6 regime: PASS imports=0, pages=496; earlier tiers' gates (gate.mjs, gate3.mjs, ...) are run separately
R7 cost (reported): wasm 108397 bytes; 162.3 us per beat (word(512,0))
S1R: 6 of 6 gates green
```

```
read_before_place_plus_1: named R1; RED; red gates: R1,R2,R3
substep7_size_1: named R1; RED; red gates: R1,R2
third_frame_order_as_first: named R1; RED; red gates: R1,R2
e_is_1_minus_h: named R1; RED; red gates: R1
refine_replays_from_beat0: named R5; RED; red gates: R1,R5
bank_not_restored: named R5; RED; red gates: R1,R5
flag0_stuck_on: named R3; RED; red gates: R1,R2,R3
math_import: named R6; RED; red gates: R6
plants1r: 8 of 8 turned their named gate red
```

Three plants turned gates red beyond the ones the stake listed for them: the read placed one
sub-step late also reddens R2 and R3 (at place 15 it never fires), and the size and frame-order
plants also redden R2 at its 0.2 % bar.

The earlier tiers' gates are green on the joined kernel (S0 9, S1 9, S2 8, S3 7, S4 8). Their
memory-line constant moved from 486 to 496 pages with this tier, as it has with each tier, and the
digest files that name `kernel.wasm` carry the new binary's hash. `ci-gates.sh` runs `pin1r`,
`pins1r.sha256` and `gate1r.mjs` with the others.

What the tier is not, as staked: the flavour it carries is on the walk's momentum modes and is not
coupled to S1's spinor; the two beat bits and the parity rule are not in it (campaign 90).
