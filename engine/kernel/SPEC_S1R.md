# The kernel, S1R: the read. The contract every fragment is written against

Frozen 2026-12-02 after one adversarial review (a Sonnet reader, whose numerical checks were run off
this contract's point: `PHI` 1.5 and 3.0, 8 modes per axis; its thirteen findings are folded in).
Stake: campaign 101, on the record of `conformance/omega/KERNEL_READ2_RESULTS.md` and
`BEAT_CYCLE1_RESULTS.md`. Committed alone, before any fragment, referee or pin exists. Earlier SPECs
stay in force. Names, offsets and operation order here are binding: the gates compare bits. Every
operation on carried state is `f64` add, subtract, multiply or divide in the order written; the tier
calls no function of the host and uses no `sqrt`. All fields are little-endian.

## 1. What is carried

4,096 modes, index `i = m_1 + 16 (m_2 + 16 m_3)`, `m_a = 0..15`, momentum `k_a = 2 pi (m_a + 1/2) / 16` per cell.
Each carries a flavour vector `f = (f_0, f_1, f_2)`, three `f64` at FLAV1R `+ 24 i`, in that order. Start:
`f = n` in every mode, `n = (N0, 0.0, 0.5)`, `N0` the double with bits `0x3FEBB67AE8584CAA` (nearest
`sqrt(3)/2`).

## 2. The beat

One beat is three of the kernel's frames with the axes cycled (beat P): fifteen sub-steps
`(axis, size)`, numbered 0 to 14, in order
`(1,1) (2,1) (3,2) (2,1) (1,1)  (2,1) (3,1) (1,2) (3,1) (2,1)  (3,1) (1,1) (2,2) (1,1) (3,1)`.
Beat `t` of `T` (`t = 0..T-1`): `x = f64(t) / f64(T)`; `delta = (PHI / f64(T)) * (1.0 + x)`;
`h = (2.0 / f64(T)) * (1.5 - x)`; `PHI = 2.0`. With flag bit 0 set, `x = 0.0` in every beat.

**A sub-step** `(a, c)` turns `f` by the Cayley turn of `u = 0.5 * (delta * G[c-1][m_a])`:
`q = u * u`; `w = 1.0 + q`; `cc = (1.0 - q) / w`; `ss = (u + u) / w`; `f_0' = cc * f_0 - ss * f_1`;
`f_1' = ss * f_0 + cc * f_1` (both from the old `f_0`, `f_1`); `f_2` unchanged. `G[c-1][m]` is the
double at TABLE1R `+ 8 (16 (c - 1) + m)`.

**The read** of width `h`: `e = (1.0 - 0.5 * h) / (1.0 + 0.5 * h)`; `d = f_0 * N0 + f_2 * 0.5`;
`p_0 = N0 * d`; `p_2 = 0.5 * d`; `f_0' = p_0 + e * (f_0 - p_0)`; `f_1' = e * f_1`; `f_2' = p_2 + e * (f_2 - p_2)`.
With flag bit 1 set the read is skipped.

**The word.** `place1r` in `0..15`: the read is applied once per beat, before sub-step `place1r`, or
after sub-step 14 when `place1r = 15`. A particle's three step bits `(s_1, s_2, s_3)` give
`place1r = 5 (s_1 + s_2 + s_3)`: the read falls after that many frames of the beat.

A beat runs mode by mode in index order: for each mode, its fifteen sub-steps and its read.

**The reading.** `P = S / 4096.0`, `S` the sum over `i` in index order, from `0.0`, of
`(f_0 * N0 + f_2 * 0.5)`.

**TABLE1R** (generated, `src/a1_table1r.wat`, a data segment): `G[c-1][m] = 1.0 - cos(c k_m)`, formed in
the referee as `k = (2.0 * PI * (m as f64 + 0.5)) / 16.0`, `g = 1.0 - (c as f64 * k).cos()`. The committed
bytes are the table: the referee's gate compares what it generates with the committed fragment and
fails on any difference, and the digest of the fragment is in `pins1r.sha256`.

## 3. Memory

The memory line is the largest any joined SPEC asks for; S1R asks for `(memory 496 496)`. S1R takes
`0x1E90000` to `0x1EF5000`, directly above S5's last region. The unmerged Q0 draft names the same
base: whichever of the two is joined second rebases above the first.

| base | size | name |
|---|---|---|
| 0x1E90000 | 64 | HEAD1R: `t1r` i64 @0, `T1r` i32 @8, `place1r` i32 @12, `state1r` i32 @16 (0 fine, 1 coarse), `mark_count1r` i32 @20, `bank_t1r` i64 @24, `cpp1r` f64 @32, `p_coarse1r` f64 @40, `flags1r` i32 @48 |
| 0x1E90100 | 32 × 8 | TABLE1R (data) |
| 0x1E91000 | 4096 × 24 | FLAV1R |
| 0x1EA9000 | 4096 × 24 | BANK1R |
| 0x1EC1000 | 4097 × 52 | MARKS1R |

## 4. Functions (`src/a0_read1r.wat`)

`r1_init(T i32, place i32, flags i32) -> i32` (export). Returns 0 and changes nothing unless `T` is one
of 16, 32, 64, 128, 256, 512, 1024, 2048, 4096, `place` is in `0..15` and `flags` is in `0..3`. Else:
zero HEAD1R, FLAV1R, BANK1R and MARKS1R (not TABLE1R); set the start; `T1r`, `place1r`, `flags1r`;
`cpp1r <- 1.0`; `ledger_count <- 0` (S0's field: the ledger is shared and each tier's init clears it);
returns 1.

`r1_set_view(cpp f64)` (export) stores `cpp1r`. The tier is fine iff `cpp1r <= 1.0`. The allocator of
SCAFFOLD §5 is not wired to this tier: the view is its only entry, and its price is `cpp1r`.

`r1_frame(n i32) -> i32` (export), in this order:
1. If `state1r = 0` and `cpp1r > 1.0`: `p_coarse1r <- P`; copy FLAV1R to BANK1R; `bank_t1r <- t1r`;
   `state1r <- 1`; post `(dir 1, P)`. If `state1r = 1` and `cpp1r <= 1.0`: `target <- t1r`; copy BANK1R to
   FLAV1R; `t1r <- bank_t1r`; run beats until `t1r = target`; `state1r <- 0`; post `(dir 2, P)`.
2. `n <- min(n, T1r - i32.wrap_i64(t1r))`; if `n < 0`, `n <- 0`.
3. Fine: `n` beats, each followed by `t1r <- t1r + 1`. Coarse: `t1r <- t1r + n`.
4. Marks; return `mark_count1r`.

A posted row is SPEC §6's `(t = t1r, tier = 16, dir, quantity, price = cpp1r)`.

`r1_p() -> f64` (export; fine: §2's reading; coarse: `p_coarse1r`). `r1_t() -> i64`. `r1_digest() -> i64`:
FNV-1a 64 as SPEC §7 (`h = 0xcbf29ce484222325`, prime `0x100000001b3`) over FLAV1R's 98,304 bytes.
`r1_marks_digest() -> i64`: the same over MARKS1R `[0, mark_count1r * 52)`, marks only.
`r1_norm_max() -> f64` (export): the largest `(f_0 * f_0 + f_1 * f_1) + f_2 * f_2` over the modes, from `0.0`,
by `f64.max` in index order.

**Marks** (52-byte records, SPEC §7; `angle`, `detail`, `variant` are 0). Fine: for each mode in index
order, kind 5 (Box), `pos = (f32(m_1 - 8), f32(m_2 - 8), f32(m_3 - 8))`, `size = (1, 1, 1)`,
`aux = (f32(w), 0, 0)` with `w = f_0 * N0 + f_2 * 0.5`, `rgba = (255, 255, 255, a)`,
`a = i32.trunc_f64_u(f64.min(f64.max(w, 0.0), 1.0) * 255.0)`, `tag = 0`, `flags = 0`. Coarse: none.
The holon, always, last: kind 7 (Sphere), `pos = (0, 0, 0)`, `size = (8, 8, 8)`, `aux = (f32(r1_p), 0, 0)`,
`rgba = (255, 255, 255, 255)`, `tag = 1`, `flags = 1 | state1r << 1`. The referee packs the same records
with `holon_draw::Instance::pack_as`.

## 5. The referee

`engine/crates/holon-kernel-ref/src/read1r.rs`: `Read1R` mirroring §1 to §4 by bits, the table
generator and its comparison with the committed fragment, and `examples/pin1r.rs` writing
`src/a1_table1r.wat` (first run only) and `pins1r.json`.

## 6. Scripts (`gate1r.mjs` and `pin1r.rs` run the same)

- **word(T, place)** for `T = 128, 256, 512` and `place = 0, 5, 10, 15`, flags 0: `r1_init`; `r1_frame(T)`.
  Pinned: `r1_p` bits, `r1_digest`.
- **still(place)** for `place = 0, 15`: `r1_init(128, place, 1)`; `r1_frame(128)`. Pinned: `r1_p` bits.
- **unread(place)** for `place = 0, 5, 10, 15`: `r1_init(512, place, 2)`; `r1_frame(512)`. Pinned: `r1_p`
  bits, `r1_digest`, `r1_norm_max` bits.
- **zoom1r**: `r1_init(128, 5, 0)`; `r1_frame(40)`; `r1_set_view(4)`; `r1_frame(40)`; `r1_set_view(1)`;
  `r1_frame(48)`. Pinned after each call: `r1_p`, the marks digest, the count; the ledger bytes; at the
  end `r1_digest`.
- **refuse**: after word(128, 5): `r1_init(100, 5, 0)`, `r1_init(128, 16, 0)`, `r1_init(128, 5, 4)`. Each
  returns 0 and leaves `r1_t`, `r1_p` and `r1_digest` as they were.

## 7. The stake

| gate | HIT iff |
|---|---|
| R1 bits | the kernel equals the referee's pins in every script, and the referee's generated table equals the committed fragment |
| R2 thirds | with `D_T(place) = T (P(place) - P(0))` and `D = 2 D_512 - D_256`: `|D(15)| > 0.01`, and `D(5) / D(15)`, `D(10) / D(15)` are `1/3` and `2/3` within 0.2 % |
| R3 no change, no offset | in **still**, `|P(15) - P(0)| < 1e-12`; and in **word**, `|D(15)| > 0.01` (the same comparison with the history moving) |
| R4 the turn is a turn | in **unread**, the four digests are equal and `|r1_norm_max - 1.0| < 1e-10`; in word(512, 15), `r1_norm_max <= 1.0 + 1e-10` |
| R5 closure | **zoom1r**: exactly two ledger rows, `(t 40, tier 16, dir 1)` then `(t 80, tier 16, dir 2)`, the quantities pinned, and the final `r1_digest` equal to word(128, 5)'s; **refuse** as written |
| R6 regime | no imports; the memory line; the validator's flags; every earlier gate green on the joined kernel |
| R7 cost, reported | bytes added; microseconds per beat |

R2's 0.2 % is from the record: the same read on the same beat with exact turns reads `0.061 %` and
`0.022 %` off (`BEAT_CYCLE1_RESULTS.md`, `Phi = 2`), and the Cayley turn changes each angle by about one
part in `1e4`.

**Plants** (each turns its first-named gate red): the read placed before sub-step `place + 1` (R1);
sub-step 7's size read as 1 (R1); the third frame's order left as the first's (R1; R2); `e` written
`1 - h` (R1); the refine replaying from beat 0 (R5; R1); the bank not restored (R5; R1); flag bit 0
stuck on (R3, by its second clause; R2, whose `|D(15)|` falls below its floor; R1); a `Math` import (R6).

**Branches.** (a) R1 to R6 green: the kernel carries a read scheduled by a word, and its placements
are thirds. (b) R2 red with R1 green: the rational turn and read do not reproduce the thirds at these
`T`; the values are reported and the tier is not banked. (c) R1 red: the kernel and the referee
disagree; found and fixed before anything is read. (d) R1 and R2 green and any of R3 to R6 red: the
fault is fixed and the scripts rerun, recorded as a finding of the tier.

**What this tier is not.** It carries flavour on the walk's momentum modes; the spinor of S1 is not
coupled to it. The two beat bits and the parity rule are not in it (campaign 90).

**Amendment, before the gate's and the plants' first run (2026-12-02).** What had been seen: the
referee's own summary and a twelve-row comparison of the kernel with the referee on the word
scripts (all equal); no gate and no plant had run. The plant "the bank not restored" is inert as
worded: a coarse tier does not touch FLAV1R, so the state left in place equals the bank and the
replay gives the same digest. It is replaced by "the bank never filled (the coarsening does not
copy FLAV1R to BANK1R)", which makes the refine restore zeros: R5 red, R1 red. The table's digest
(`pins1r.sha256`) is written by `sha256sum` over `src/a1_table1r.wat` and `pins1r.json` at assembly.
