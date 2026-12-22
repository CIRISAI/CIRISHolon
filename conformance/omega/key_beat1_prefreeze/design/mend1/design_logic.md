# KEY-BEAT-1, mend 1: design "logic"

Designer "logic". Scope: D1, D2, D3, D4, D11 in full (keys, positions, counts, the refused key, early positions, every
rule's line, the stake block's answers and expected lines, section 1's table, section 2's relational rows, conjunct
table and misfit line, section 11, section 14's rows, section 16, the prereview branches blocks); RE H8's bullets on
the third relational row, `beat_axes_alike` and the misfits (G17's text, with designer "numerics"' tolerance).

Checked against: draft 1 `conformance/omega/KEY_BEAT1_STAKE.md` (c139480d9, 598 lines), the four reviews and the
session note (fb9f89937), `engine/kernel/SPEC_GOLDWORM.md`, `PROCESS.md`, `conformance/gravity/MISFITS.md`,
`Audit/prereview_check.py`, `Audit/prereg_audit.py`, RATCHET `PREREG_VOCAB1.md` (read only).

Scripts in `/tmp/claude-0/s/198441886345/scratchpad/keybeat/mend1/logic/`: `checks.py` (output `checks.out`),
`branches.json` (the branches blocks below), `branches_test.md`, `stake_scratch.md` (a scratch copy of draft 1 with
these blocks in place of draft 1's and S-NULL0 and P11 struck), `branches_check.out`. Every check is on synthetic
matrices or synthetic symbol streams, seeds and sizes stated; run under `nice -n 19`, 2 threads. No model, no real text.

---

## Part 1. The holes

### HO H1, BA H1, FE H1 (one hole, three lenses): write 0's keys are rank-deficient and refused

**The hole.** Write 0 is `wte[b] + wpe[t]`; centred per position it spans at most (distinct bytes at `t`) - 1 < 192
dimensions, so section 7 refuses every write-0 key, and G11, G12's write-0 carriers, G15 at write 0, D_0, ORDER's
write-0 key and the write-0 confound have nothing to read.

**Checked.** `SPEC_GOLDWORM.md:273` (`x[i] = wte[b * 192 + i] + wpe[p * 192 + i]`, `STATES[0] = x`); stake `:260`
("Write 0 is `wte[b] + wpe[t]`"), `:224` (centring per position), `:335` (refusal at `lambda_min / lambda_max <
2^-40`), `:388-390` (G11), `:401-404` (carriers on write 0), `:418` (G15 at writes 0, 6, 12), `:272-276`, `:286`;
RATCHET `PREREG_VOCAB1.md:19-21` (same outer_val, pure-ASCII stories kept, char = byte). Synthetic check
(`checks.py` part 1): `wte`, `wpe` Gaussian 256 x 192 (seed 1), 1,024 windows of a 60-symbol Zipf source (seed 2),
positions 5 and 6: distinct bytes 60 and 59, `rank(X) = 59`, `rank(M) = 57`, `lambda_min / lambda_max = -1.6e-16`
against `2^-40 = 9.1e-13`: refused. The three reviews agree; the claim holds.

**Fix.** D1 as decided, written below (section 6, "Write 0 enters no key"; the counts; G15 at writes 1, 6, 12; G11
and S-NULL0/P11 struck). The early-position rule (D2's question to me) is in FE H3's block. The carriers move to every
read write (D6, designer "schedule").

*Joins section 6, after "Definitions" (new paragraph):*

> **Write 0 enters no key.** Write 0 is `wte[b_t] + wpe[t]` (`engine/kernel/SPEC_GOLDWORM.md`, section 4, item 1).
> Centred per position over a fit's windows it is `wte[b] - mean wte[b]`: at one position it takes one value per
> distinct byte, so it spans at most the number of distinct bytes there less one dimensions. The text holds at most
> 128 byte values (pure-ASCII stories, one character a byte), below `D + 1 = 193`, and section 7 refuses such a key.
> Keys exist at writes 1 to 12 only. A depth key is `D_w: x_(w,t) -> x_(w+1,t)`, `w = 1..11` (11 keys). Run 0 reads
> write 0's two parts directly: `wpe` as POSITION, the bytes as TEXT.

*Replaces section 6, "Bars from counts", the ORDER and RETURN sentences:*

> ORDER: 23 keys (12 lag-1 byte keys at writes 1 to 12, 11 depth keys) x 31 values of `p` = 713 comparisons, family
> at most `713 x 8.0e-6 = 5.7e-3`. RETURN: 12 writes x 31 lags = 372, family at most `372 x 8.0e-6 = 3.0e-3`.

and strike "write 0's stationarity `z_0 = 3.9473` (253);" from the same paragraph.

*Section 8:* strike G11 and its plant P11 whole; G15's first words read "On V6D's keys at writes 1, 6 and 12 and
G12's sets". *Section 19:* strike the S-NULL0 stake and the P11 plant; strike the cited number `3.9473` from the
numbers block. *Section 10, order step 3:* strike "G11;".

| lens | the hole, in a few words | checked how | action |
|---|---|---|---|
| HO, BA, FE | write 0's keys rank-deficient and refused | SPEC_GOLDWORM.md:273; stake :224, :260, :335; VOCAB1:19-21; synthetic rank 59 of 192, ratio -1.6e-16 (seeds 1, 2) | fixed: section 6 "Write 0 enters no key"; counts 713 and 372; G11, S-NULL0, P11 struck; G15 at writes 1, 6, 12 |

### FE H3 and D2: a refused key has no answer word; which early positions are left out

**The hole.** The solver throws on a refused key and no rule says what the write answers; and the positions left out
of the per-quarter keys are fixed only at position 0, while position 1's state is a function of two bytes.

**Checked.** Stake `:333-335` (an exit is "an error, never a result"; refusal at `2^-40`), `:54-60` (no answer
word for it), `:233` ("exactly one answer per line"), `:291` (position 0 out, "its state is a function of one
byte"). At writes 1 to 12 the state at position `t` is a function of the window's bytes `b_0..b_t` (causal attention,
`gw_reset` per window, SPEC_GOLDWORM.md section 4); centred per position, the 1,024 states of a quarter span at most
`n_t^q - 1` dimensions, `n_t^q` the distinct prefixes. Synthetic check (`checks.py` part 2): a synthetic order-1 symbol
stream over 60 symbols (Dirichlet 0.3 transitions, seed 3), windows at `410 j`, states a seeded Gaussian function of
the prefix: `n_0 = 60` in every quarter, key `0 -> 1` rank 59, ratio `-2.4e-16` (refused); `n_1 = 640` to `660`, key
`1 -> 2` rank 192, ratio `2.5e-6` (read). Part 3: `n = 193` distinct vectors with Zipf multiplicities over 1,024 rows
(seed 6) give rank 192 with `sigma_min / sigma_max = 1.1e-4`; `n = 150` rank 149, `4.8e-17`. So the bound
`n_t^q >= 193` is the line between refusal and a full-rank key; above it the key's conditioning is D9's route's matter,
not a refusal. `n_t^q` does not decrease with `t`: each prefix of length `t + 2` extends one of length `t + 1`.

**Fix.** The early positions are fixed by a rule on the text, counted at run 0 before any state exists; the refused
key reads UNRESOLVED with its cause.

*Replaces section 6, rule SCHEDULE's first sentence after its heading, and joins section 6 after "Write 0 enters no
key" (new paragraph):*

> **Positions, fixed by rule before any state is read.** At writes 1 to 12 the state at position `t` is a function of
> the window's bytes `0..t`, so a per-quarter key at `t` has rank at most `n_t^q - 1`, `n_t^q` the number of distinct
> prefixes `b_0..b_t` among quarter `q`'s 1,024 windows. Run 0 counts `n_t^q` on the text after G2, before any forward
> pass, and prints them. `t_0` is the least `t >= 1` with `n_t^q >= 193 = D + 1` in all four quarters; `n_t^q` does not
> decrease with `t`, so every `t >= t_0` meets it. Per-quarter keys (SCHEDULE's `R_t^q`, CHAIN's `C_t^q` and `K_t^q`,
> their twins, the carriers of record) are read at `t = t_0..254`, CHAIN at `t = t_0..240`. Pooled keys sum over
> positions and are read from position 1: ORDER's byte keys at `t = 1..254`, RETURN's lag keys at `t = 1..255 - k`,
> the depth keys at `t = 1..255`. Position 0 enters no key. Every count and bar that depends on the number of
> positions is printed at run 0 beside `t_0`, before any state is computed. The synthetic sets of G12 and G13 read the
> same positions. A rule left with no position to read reads UNRESOLVED.

*Joins section 6, after "Positions" (new paragraph):*

> **A refused key.** Section 7 refuses a key only at numerical rank deficiency. A refused key prints its set, write,
> kind (position, lag, depth, composed, direct lag-15, twin, carrier), position or lag, quarter or fit, and the
> ratio that refused it; the refused keys are counted per write and set. At a write of V6D or DS a refused key makes
> that write's answer UNRESOLVED on every rule that reads the key (ORDER: the key; RETURN, SCHEDULE, CHAIN: the write;
> DEPTH: the line), its cause named. A refused twin key is printed and changes no word. A refused key in a gate's
> synthetic set, or in a carrier of record at the gate's rung, turns that gate red. A carrier key refused at a lower
> rung means that rung does not read its word (section 8, G12's floor). On S32 and V6Q32Z a refused key is printed.

*Section 7, the refusal sentence:* replaced by designer "numerics" (D9's bar); it ends "refused: section 6, a
refused key".

*Section 17 (positions taken), the early-positions item:*

> **Early positions** are fixed by rule (section 6, Positions): per-quarter keys from `t_0`, the least position at
> which every quarter holds 193 distinct prefixes, counted on the text at run 0; pooled keys from position 1. Taken
> so that no position is dropped after a look; the research lead can overrule before the freeze.

| lens | the hole, in a few words | checked how | action |
|---|---|---|---|
| FE | a refused key has no answer word | stake :233, :333-335, :54-60 | fixed: section 6 "A refused key"; UNRESOLVED on every rule that reads it, cause named; gate red in a synthetic set |
| (D2) | early positions left out by rule, before any read | rank bound `n_t^q - 1`; synthetic prefixes (seeds 3, 6): 60 distinct, ratio -2.4e-16; 652 distinct, rank 192; n = 193, rank 192 | fixed: section 6 "Positions", `t_0` counted on the text at run 0; section 17 item |

### FE H13: RETURN's pooled positions

**The hole.** RETURN says "pooled over positions" with no range.

**Checked.** Stake `:280-281`; ORDER states "positions 1 to 254" at `:272`. FE H13 cites `:298-299` for the reason
position 0 is left out; the sentence is at `:291` (a line slip in the review; the claim holds).

**Fix.** D12n: `t = 1..255 - k`, in the Positions paragraph above and in RETURN's rule below.

| lens | the hole, in a few words | checked how | action |
|---|---|---|---|
| FE | RETURN's positions not stated | stake :272, :280-281, :291 | fixed: section 6 Positions and rule RETURN, `t = 1..255 - k` |

### HO H4, RE H6 (and HO H21): the architecture control is DS, compared by periods

**The hole.** S32 is lane GW's traced architecture; V6D runs the dense slot. ARCHITECTURE-15 compares V6D with a
drawn model of another architecture, and "reads the same" / "shared" do not say which word.

**Checked.** Stake `:201` (S32 on `gw.wasm`, "the lane's pin, all drawn"), `:155-156` (the dense slot has no slot in
the traced layout), `:199-200` (DS on `gwd.wasm`, read only by G4), `:277`, `:305-306`, `:316`, `:100`;
`SPEC_GOLDWORM.md:280-289` (the traced MLP terms `ut`, `s`, `Az`, `Ay`, `s2`, `v`), `S32 = traced_32` (section 8 of
the spec). The claims hold.

**Fix.** D3 as decided. DS read through every rule; ARCHITECTURE-15 compares periods (HO H21's two readings
resolved: the word does not matter, the period does); shared, unshared and unpaired defined; S32 and V6Q32Z printed.

*Replaces section 4's rows for DS, S32 and V6Q32Z ("why" column):*

> DS: "V6D's layout and reader with every weight drawn: the architecture control, read through every rule beside V6D
> (ARCHITECTURE-15)". S32: "lane GW's architecture, all drawn (printed only)". V6Q32Z: "lane GW's architecture with
> v6's trained skeleton (printed only)".

*Joins section 6, after "Confounds" (new paragraph):*

> **ARCHITECTURE-15.** DS holds V6D's layout and reader with every weight drawn (section 4) and is read through every
> rule beside V6D, against its own lists. A fifteen of V6D (a key or write reading PERIOD-15, MIRROR-15 or RETURN-15)
> is *shared* when DS states the same period at the same place: for SCHEDULE, DS's same write has `P_w = 15`,
> whatever its word; for ORDER, DS's same key has `p* = 15` on all 17 fits; for RETURN, the 17 fits of DS's same write
> have least member 15. It is *unshared* when DS states another period or none: for SCHEDULE, DS's `P_w` is not 15 and
> DS's word there is PERIOD-OTHER, CONFOUNDED(p) or NO-PERIOD (a floor at or below 1); for ORDER and RETURN, DS's 17
> fits agree on a value other than 15 or on none. It is *unpaired* when DS's same place reads UNRESOLVED without a
> stated period, or BLIND. A line reads ARCHITECTURE-15 when V6D reads a fifteen and every V6D fifteen is shared. When
> one is unshared the line reads the unshared word, the unshared writes or keys named and the shared ones listed. When
> none is unshared and one is unpaired the line reads UNRESOLVED, the unpaired ones named. S32 and V6Q32Z are read by
> every rule on a reduced program (designer A5) and printed beside V6D's answers, labelled "lane GW's architecture";
> they enter no line.

| lens | the hole, in a few words | checked how | action |
|---|---|---|---|
| HO, RE | S32 is the traced architecture, not V6D's dense one | stake :155-156, :199-201; SPEC_GOLDWORM.md:280-289 and traced_32 | fixed: section 4; section 6 ARCHITECTURE-15 on DS, by periods; S32 and V6Q32Z printed |
| HO | "the same" and "shared" name no word | stake :277, :305-306, :316 | fixed: section 6 ARCHITECTURE-15 compares periods, shared/unshared/unpaired defined |

### RE H7: which `wpe`, which write 0, which list

**The hole.** POSITION is read on one `wpe`; every set is tested against v6's list and "write 0's own `P`".

**Checked.** Stake `:259-261`, `:263-266`, `:302-303`, `:305-306`. The claim holds. Write 0's own `P` no longer exists
(D1).

**Fix.** D4: each set's own POSITION list; TEXT's one list; synthetic sets without the CONFOUNDED and ARCHITECTURE
steps (HO H10's block). One refinement of D4, with its reason (Part 3, conflict 1): TEXT's list enters ORDER's byte
keys and RETURN, not SCHEDULE.

*Replaces section 6, "Confounds":*

> **Confounds.** Each set is read against its own lists: POSITION's list on its own `wpe` (V6D and V6Q32Z on v6's
> table, DS and S32 on their drawn tables) and TEXT's one list. ORDER's byte keys and RETURN read CONFOUNDED(p) when
> `p` is in the set's POSITION list or in TEXT's list. SCHEDULE reads CONFOUNDED(`P_w`) when `P_w` is in the set's
> POSITION list. TEXT's list does not enter SCHEDULE: `A(k)` is a lag statistic averaged over positions and reads the
> same lag at every `t`, and the window starts are set by rule (`410 j`), not by the text, so a text lag puts no
> dependence on `t` into the per-position keys; a position table does. Depth keys and CHAIN read no confound.

*Replaces section 6, rule POSITION, first sentence:*

> **Rule POSITION (run 0).** On each set's own `wpe` (V6D's and V6Q32Z's are v6's; DS's and S32's are drawn), rows
> centred: ...

and add after its item 3: "The rule's answer is V6D's list; DS's, S32's and V6Q32Z's lists are printed and serve
their own sets' confounds."

| lens | the hole, in a few words | checked how | action |
|---|---|---|---|
| RE | one `wpe` and v6's list applied to every set | stake :259-266, :302-306 | fixed: section 6 Confounds and rule POSITION, each set's own list; TEXT's list on ORDER and RETURN |

### HO H10: G12's synthetic sets pass through the confound and S32 steps

**The hole.** A listed 15 in POSITION turns BEAT CONFOUNDED(15), G12 red, every rule GATE-RED, so HP is never read.

**Checked.** Stake `:302-303`, `:305-306`, `:316`, `:391-407`, `:438-440`. The claim holds.

**Fix.** *Joins section 8, G12 and G13 (one sentence after G13's last case):*

> G12 and G13 read their synthetic sets and the carriers of record with each rule's per-key and per-write words only:
> no CONFOUNDED step, no ARCHITECTURE step, no floor and no line. A synthetic set's JOINT word at a write is BEAT-HELD
> when SCHEDULE reads MIRROR-15 and CHAIN holds there, BEAT-SPLIT when SCHEDULE reads MIRROR-15 and CHAIN breaks
> there, NO-BEAT otherwise.

| lens | the hole, in a few words | checked how | action |
|---|---|---|---|
| HO | synthetic sets read through the confound and control steps | stake :302-306, :316, :391-407, :438-440 | fixed: section 8, synthetic sets read with per-key and per-write words only |

### HO H7: ARCHITECTURE-15 by first match hides an unshared V6D 15; HA's JOINT column

**The hole.** One shared 15 makes the line ARCHITECTURE-15 ahead of an unshared one; the HA row's JOINT column
disagrees with JOINT's rule.

**Checked.** Stake `:276-278`, `:305-307`, `:316-318`, `:97`, `:100`; the made-up outcome (write 3 shared PERIOD-15,
write 9 unshared MIRROR-15) reads SCHEDULE ARCHITECTURE-15 and JOINT BEAT-HELD under draft 1, in no row. The claim
holds.

**Fix.** ARCHITECTURE-15 only when every V6D fifteen is shared (section 6 ARCHITECTURE-15 above); the lines below;
section 1's table below. Under the lines below, the made-up outcome reads SCHEDULE MIRROR-15 (write 9 named, write 3
listed shared), CHAIN over `W = {3, 9}`, JOINT BEAT-HELD at write 9: HM's row.

| lens | the hole, in a few words | checked how | action |
|---|---|---|---|
| HO | one shared 15 hides an unshared one; HA row disagrees with JOINT | stake :97, :100, :276-278, :305-307, :316-318; the made-up outcome traced through both drafts | fixed: section 6 ARCHITECTURE-15 (every 15 shared), the ORDER, RETURN, SCHEDULE, JOINT lines; section 1 HA row |

### HO H8: RETURN's "the fits disagree" has no object

**Checked.** Stake `:280-284`: `K` is one set over 17 fits. The claim holds.

**Fix.** *Replaces section 6, rule RETURN:*

> **Rule RETURN (the state comes back).** At each write `w = 1..12`, the direct lag keys `R_k`, `k = 1..33`, pooled
> over positions `t = 1..255 - k`, on the full fit and on each of the 16 group fits. On each fit `f`: `r_f(k) = tr
> R_k / D`, `h_f(k) = r_f(k) - max(r_f(k - 1), r_f(k + 1))`, and `K_f` holds the `k` in 2..32 with `h_f(k) > 0` and
> `def(k) <= def(1) / 4` in both forms (with that fit's `R_1`). Per write: 1. UNRESOLVED when a key it reads is
> refused, or when the least members of the 17 `K_f` differ (an empty `K_f` gives none, and none differs from any
> member). Otherwise `k_w` is their common least member, or none. 2. CONFOUNDED(`k_w`) when `k_w` is in the set's
> POSITION list or TEXT's list. 3. RETURN-15 when `k_w = 15`. 4. RETURN-OTHER(`k_w`). 5. NO-RETURN when `k_w` is none.
> **The line**, over V6D's writes 1 to 12: 1. GATE-RED. 2. ARCHITECTURE-15: a write reads RETURN-15 and every such
> write is shared with DS. 3. RETURN-15: a write reading RETURN-15 is unshared (named; shared ones listed). 4.
> CONFOUNDED(15): a write reads CONFOUNDED(15). 5. UNRESOLVED: a write reads UNRESOLVED, or a RETURN-15 write is
> unpaired (named). 6. RETURN-OTHER(k) (the least; all listed). 7. CONFOUNDED(k). 8. NO-RETURN: every write reads
> NO-RETURN.

| lens | the hole, in a few words | checked how | action |
|---|---|---|---|
| HO | RETURN's K over 17 fits leaves "the fits disagree" with no object | stake :280-284 | fixed: section 6 rule RETURN, `K_f` per fit, the least members compared |

### HO H9: POSITION and TEXT get two answers

**The hole.** Run 0's answers and K1 to K3 can both apply; TEXT's list omits G0.

**Checked.** Stake `:265`, `:270`, `:346`, `:437-438`, `:457-459`; `PROCESS.md:70` ("A red gate means no rule is
read"). The claim holds.

**Fix.** *Joins section 8's preamble (replaces "A red gate means no rule it serves is read."):*

> A red gate means no rule it serves is read. G0 serves every rule. G1 serves POSITION and the six rules that read
> states (ORDER, RETURN, DEPTH, SCHEDULE, CHAIN, JOINT); G2 serves TEXT and the six; G13 serves POSITION, TEXT and the
> six. G4 to G10, G12, G14, G15 and G17 serve the six. G16 is a print and decides nothing. G3 serves the printed
> controls S32 and V6Q32Z only: when it is red they are not printed and no answer changes. POSITION and TEXT are read
> at run 0 on that run's G0, G1, G2 and G13; a gate red after run 0 leaves their answers as run 0 read them.

*Replaces rule POSITION's item 1:* "1. GATE-RED: G0, G1 or G13 red." *Rule TEXT's item 1:* "1. GATE-RED: G0, G2 or
G13 red."

*G1 joins DS:* "the V6D core 11,030,016 bytes with its committed sha256 and the DS core with its committed sha256;
EXACT." (DS's POSITION list reads DS's drawn `wpe` from its core.)

*Section 11, replaces K1 to K3 and K5:*

> - **K1.** G4 red after one amendment: the dense slot is not built; ORDER, RETURN, DEPTH, SCHEDULE, CHAIN and JOINT
>   read GATE-RED. POSITION and TEXT stand as run 0 read them.
> - **K2.** G6 or G7 red: the kernel's dense v6 is not the model; the six rules that read states read GATE-RED.
> - **K3.** G12, G13 or G17 red: the analysis does not read the spine's beat on states built from it, or its answer
>   turns with the basis; the six rules that read states read GATE-RED (G13 red at run 0 also turns POSITION and TEXT
>   GATE-RED).
> - **K5.** The gates green, SCHEDULE NO-PERIOD with each read write's floor `a_w` named (by its line no write reads
>   BLIND or UNRESOLVED), ORDER NO-PERIOD, RETURN NO-RETURN and JOINT NO-BEAT: the fifteen-step key is killed for
>   GoldWorm v6 on this protocol, at writes 1 to 12, positions `t_0` to 254, down to the floors named. KEY-BEAT-2 and
>   KEY-BEAT-3 read their own models. The surprise is SCHEDULE MIRROR-15 at a write of V6D that DS does not share,
>   with JOINT BEAT-HELD; KEY-BEAT-3's new-seed GoldWorms are its replication, staked on their own.

| lens | the hole, in a few words | checked how | action |
|---|---|---|---|
| HO | POSITION and TEXT get two answers; TEXT omits G0 | stake :265, :270, :346, :437-438, :457-459; PROCESS.md:70 | fixed: section 8 preamble (gates and the rules they serve); POSITION and TEXT item 1; K1 to K3 name the six state rules |

### HO H5: K5 kills on SCHEDULE PERIOD-15 and on BLIND

**Checked.** Stake `:461-463`, `:98`, `:103`, `:302-307`, `:316-318`; both made-up outcomes trace as the review says
under draft 1. The claim holds.

**Fix.** D11's K5 (above): SCHEDULE NO-PERIOD with floors named is a condition; NO-PERIOD is SCHEDULE's last item, so
no write reads BLIND, UNRESOLVED or a fifteen. HO H5's added condition "CHAIN CHAIN-BREAKS" is not taken: with no
fifteen schedule CHAIN reads the composition of 15 position keys against the direct key, and CHAIN-HOLDS there says
the keys compose (RE H3), not that a beat is held; a kill on a run whose keys compose with no fifteen in them is right.
Under the new lines outcome 1 reads SCHEDULE PERIOD-15 and outcome 2 SCHEDULE BLIND, and K5 fires on neither.

| lens | the hole, in a few words | checked how | action |
|---|---|---|---|
| HO | K5 fires on SCHEDULE PERIOD-15 and on BLIND | stake :98, :103, :302-307, :316-318, :461-463; both outcomes traced | fixed: section 11 K5 needs SCHEDULE NO-PERIOD with floors named; CHAIN not added (CHAIN-HOLDS without a 15 schedule reads composable keys) |

### HO H21

Fixed by the ARCHITECTURE-15 paragraph (HO H4's block): DS's period, not its word, decides "shared".

---

## The rules' lines (section 6, paste-ready; per-write SCHEDULE and CHAIN words are designers "schedule"'s and
"chain"'s, written here as I assume them, Part 3)

*Replaces section 6, rule ORDER:*

> **Rule ORDER (one key's own period).** Keys: the 12 pooled byte keys at lag 1 at writes 1 to 12 (positions 1 to
> 254) and the 11 depth keys `D_w` (positions 1 to 255), on V6D and DS, both forms; 23 keys. `p*` is the least `p`
> in 2..32 at which a key returns, 0 for none. Per key: 1. UNRESOLVED when the key is refused on a fit or the 17 fits
> give different `p*`. 2. CONFOUNDED(`p*`) for a byte key with `p*` in the set's POSITION list or TEXT's list. 3.
> PERIOD-15 when `p* = 15`. 4. PERIOD-OTHER(`p*`). 5. NO-PERIOD when `p* = 0`. `tr R^3`, `tr R^5`, `tr R^15` printed
> side by side. **The line**, over V6D's 23 keys: 1. GATE-RED. 2. ARCHITECTURE-15: a key reads PERIOD-15 and every
> such key is shared with DS. 3. PERIOD-15: a key reading PERIOD-15 is unshared (named; shared ones listed). 4.
> CONFOUNDED(15): a key reads CONFOUNDED(15). 5. UNRESOLVED: a key reads UNRESOLVED, or a PERIOD-15 key is unpaired
> (named). 6. PERIOD-OTHER(p) (the least; all listed). 7. CONFOUNDED(p). 8. NO-PERIOD: every key reads NO-PERIOD.

*Replaces section 6, rule DEPTH's items (its keys, shares and bar are designer "chain"'s):*

> 1. GATE-RED. 2. UNRESOLVED: a depth key is refused in a quarter (named). 3. DEPTH-2 when `P_D = 2`. 4.
> DEPTH-NOT-2(`P_D`). V6D's answer is the rule's; DS's is printed beside it.

*Replaces section 6, rule SCHEDULE, the bullets "Per write" and "The line":*

> - **Per write** (V6D and DS, writes 1 to 12): 1. UNRESOLVED when a key it reads is refused, its cause named. 2.
>   CONFOUNDED(`P_w`) when `P_w >= 2` is in the set's POSITION list. 3. UNRESOLVED when `P_w = 15` and PERM reads
>   `P = 15` at the write (cause PERM). 4. MIRROR-15 when `P_w = 15`, `V_w(5) = 0` and `V^g_w(5) = 0`. 5. PERIOD-15
>   when `P_w = 15`. 6. PERIOD-OTHER(`P_w`) when `P_w >= 2`. 7. BLIND when `P_w` is 0 or 1 and the write's floor
>   `a_w` is above 1 or none (no rung reads all four carriers' words). 8. NO-PERIOD when `P_w` is 0 or 1, `a_w` named.
> - **The line**, over V6D's writes 1 to 12: 1. GATE-RED. 2. ARCHITECTURE-15: a write reads MIRROR-15 or PERIOD-15
>   and every such write is shared with DS. 3. MIRROR-15: a write reading MIRROR-15 is unshared (the unshared writes
>   named, the shared ones listed). 4. PERIOD-15: a write reading PERIOD-15 is unshared (named; shared listed). 5.
>   CONFOUNDED(15): a write reads CONFOUNDED(15). 6. UNRESOLVED: a write reads UNRESOLVED, or a fifteen is unpaired
>   (named). 7. PERIOD-OTHER(p) (the least; every write's period listed). 8. CONFOUNDED(p). 9. BLIND: a write reads
>   BLIND (named; the other writes' floors named). 10. NO-PERIOD: every write reads NO-PERIOD, each floor `a_w` named.

*Replaces section 6, rule CHAIN, its last two sentences ("`W` is the set ..." to "3. CHAIN-BREAKS."):*

> Per write: HOLDS, BREAKS, VOID or UNRESOLVED (a key it reads refused), as defined above (designer "chain"). `W` is
> the set of V6D's writes reading MIRROR-15 or PERIOD-15 on SCHEDULE, shared or not; when there is none, writes 1 to
> 12. **The line:** 1. GATE-RED. 2. CHAIN-HOLDS: a write of `W` holds (named). 3. UNRESOLVED: a write of `W` reads
> UNRESOLVED (named). 4. VOID: a write of `W` is VOID (named). 5. CHAIN-BREAKS: every write of `W` breaks. DS's CHAIN
> words are printed beside V6D's.

*Replaces section 6, rule JOINT:*

> **Rule JOINT (the beat as a set).** JOINT reads no key: it reads SCHEDULE's and CHAIN's words per write of V6D. A
> *mirror write* reads MIRROR-15 on SCHEDULE; it is shared, unshared or unpaired with DS as ARCHITECTURE-15 states.
> 1. GATE-RED. 2. ARCHITECTURE-15: a mirror write exists and every mirror write is shared. 3. BEAT-HELD: CHAIN holds
> at an unshared mirror write (named). 4. VOID: CHAIN reads VOID or UNRESOLVED at an unshared mirror write (named).
> 5. BEAT-SPLIT: unshared mirror writes exist and CHAIN breaks at each. 6. CONFOUNDED: a write reads CONFOUNDED(15) on
> SCHEDULE. 7. UNRESOLVED: a write reads UNRESOLVED on SCHEDULE, or a mirror write is unpaired (named). 8. BLIND: a
> write reads BLIND on SCHEDULE. 9. NO-BEAT.

*Replaces section 6's last paragraph ("The controls' answers ..."):*

> DS is read through every rule and enters the lines as the architecture control. S32's and V6Q32Z's answers, on their
> reduced program, are printed beside V6D's, labelled "lane GW's architecture", and enter no line. An answer of
> NO-PERIOD, NO-RETURN or NO-BEAT is an absence read on this protocol (M-ABSENCE-CLAIMED-OF-A-STRUCTURE): it lists the
> window rule, the centring, the positions (`t_0` and the pooled ranges), the lags 1 to 32, the forms, the writes and
> each write's floor `a_w`.

*Section 6, "Noise and replication":* strike "Every 15-answer needs its twin to read none, else UNRESOLVED
(M-NULL-MISSTAKE). The twin keeps every position, lag and write; only the window changes (M-BASELINE-STARVED)." The
twin and PERM sentences are designer "schedule"'s (D10).

---

## The stake block's answers and expected lines (replace lines 53 to 61)

```
rule.POSITION.answers: GATE-RED | WPE-PERIOD(list) | WPE-NO-PERIOD
rule.TEXT.answers: GATE-RED | TEXT-PERIOD(list) | TEXT-NO-PERIOD
rule.ORDER.answers: GATE-RED | ARCHITECTURE-15 | PERIOD-15 | CONFOUNDED(15) | UNRESOLVED | PERIOD-OTHER(p) | CONFOUNDED(p) | NO-PERIOD
rule.RETURN.answers: GATE-RED | ARCHITECTURE-15 | RETURN-15 | CONFOUNDED(15) | UNRESOLVED | RETURN-OTHER(k) | CONFOUNDED(k) | NO-RETURN
rule.DEPTH.answers: GATE-RED | UNRESOLVED | DEPTH-2 | DEPTH-NOT-2(p)
rule.SCHEDULE.answers: GATE-RED | ARCHITECTURE-15 | MIRROR-15 | PERIOD-15 | CONFOUNDED(15) | UNRESOLVED | PERIOD-OTHER(p) | CONFOUNDED(p) | BLIND | NO-PERIOD
rule.CHAIN.answers: GATE-RED | CHAIN-HOLDS | UNRESOLVED | VOID | CHAIN-BREAKS
rule.JOINT.answers: GATE-RED | ARCHITECTURE-15 | BEAT-HELD | VOID | BEAT-SPLIT | CONFOUNDED | UNRESOLVED | BLIND | NO-BEAT
expected: POSITION WPE-NO-PERIOD; TEXT TEXT-PERIOD(list); ORDER NO-PERIOD; RETURN NO-RETURN; DEPTH DEPTH-2; SCHEDULE NO-PERIOD (each write's floor named); CHAIN CHAIN-BREAKS; JOINT NO-BEAT
```

Every list is its line in order. Also in the block: `weights:` "dense v6 ...; the control DS drawn on the dense layout;
S32 and V6Q32Z on lane GW, printed (section 4)"; `states:` "13 writes x 256 positions x 192 f32 per window ...; one set
on disk at a time; V6D and DS read through every rule".

---

## Section 1 (paste-ready)

*Replaces the "thing studied" sentence "Depth has 12 steps in v6, so depth enters only ORDER and DEPTH, the real-data
positive control of SCHEDULE.":*

> Write 0 enters no key (section 6), so 11 write steps, writes 1 to 12, enter ORDER and DEPTH.

*Edges, replaces "for three sets of weights":* "for four sets of weights (V6D and the control DS read through every
rule; S32 and V6Q32Z printed)".

*Replaces the hypothesis table:*

> **What each answer would mean.** Each row is one hypothesis by itself; a run holding two reads by each line's first
> match, with the writes and keys of each named. GATE-RED says nothing of v6.
>
> | hypothesis | ORDER | RETURN | SCHEDULE | CHAIN | JOINT |
> |---|---|---|---|---|---|
> | H0: no beat in v6 (expected) | NO-PERIOD | NO-RETURN | NO-PERIOD, floors named | any (CHAIN-BREAKS expected) | NO-BEAT |
> | HM: v6's keys hold the beat | any | any | MIRROR-15 | CHAIN-HOLDS | BEAT-HELD |
> | HN: a mirror schedule whose steps do not compose as keys | any | any | MIRROR-15 | CHAIN-BREAKS | BEAT-SPLIT |
> | HV: a mirror schedule whose chain is not read | any | any | MIRROR-15 | VOID or UNRESOLVED | VOID |
> | HS: a 15 schedule, frames not turned copies | any | any | PERIOD-15 | any | NO-BEAT |
> | HK: one byte or depth key of order 15 | PERIOD-15 | any | any | any | any |
> | HR: the state comes back at 15 | any | RETURN-15 | any | any | any |
> | HA: V6D's dense architecture with drawn weights carries it (DS) | ARCHITECTURE-15 where the rule reads a fifteen | ARCHITECTURE-15 where the rule reads a fifteen | ARCHITECTURE-15 | any | ARCHITECTURE-15 when the fifteens are MIRROR-15, else NO-BEAT |
> | HP: the position table or the text carries it | CONFOUNDED(15) | CONFOUNDED(15) | CONFOUNDED(15) | any | CONFOUNDED |
> | HO: another period | PERIOD-OTHER(p) | RETURN-OTHER(k) | PERIOD-OTHER(p) | any | NO-BEAT |
> | HB: the schedule read is blind on real data | any | any | BLIND | any | BLIND |
> | HU: a key refused, fits that disagree, PERM reading 15, or a fifteen DS cannot pair | UNRESOLVED | UNRESOLVED | UNRESOLVED | UNRESOLVED | UNRESOLVED |
>
> HP's position table acts on every rule through the set's POSITION list; the text acts on ORDER and RETURN through
> TEXT's list (section 6, Confounds).

Each cell checked against its line: HS (SCHEDULE PERIOD-15, no mirror write, no CONFOUNDED(15), no UNRESOLVED, no
BLIND) reads JOINT item 9 NO-BEAT; HA with shared PERIOD-15 only reads JOINT NO-BEAT, with shared MIRROR-15 reads
JOINT item 2; HB reads JOINT item 8; HV reads JOINT item 4; HU reads every line's UNRESOLVED item (JOINT item 7 from
a SCHEDULE UNRESOLVED write); HN's pure cell has `W` = the mirror writes, so CHAIN item 5. The expected line is H0.

---

## Section 2 (paste-ready)

*Replaces the conjunct table:*

> | conjunct | Lean | the read on a schedule of keys | where |
> |---|---|---|---|
> | beat_length | `beat.length = 15` | least repeat period `P_w = 15` | SCHEDULE |
> | frame_length | every frame has length 5 | the spectra of `R_t` and `R_(t+5)` equal: `V_w(5) = 0` | SCHEDULE |
> | frame_turn | the turn carries frame `r` to frame `r + 1` | the keys' pairwise distances repeat under the shift by 5, as one common turn gives: `V^g_w(5) = 0`, with the matrices unequal at lag 5 (`P_w = 15`) | SCHEDULE |
> | beat_turn | the turn carries the beat to itself, first frame moved to the end | `V_w(10)` printed | printed |
> | frame_not_turned | `(frame 0).map turn != frame 0` | lag 5 is no repeat (implied by `P_w = 15`); `U_w(5)` printed | SCHEDULE |
> | frame_axes_differ | on one frame the axes get hops `[1,1]`, `[1,1]`, `[2]` | a key carries no axis label: not read | none |
> | beat_axes_alike | on the beat each axis gets four unit hops and one double hop | a key carries no axis label: not read; the composed key `C_t` over 15 bytes is printed per `t` as `1 - tr(C_t) / D` with its eigenphases, deciding nothing | printed |

*Misfit line, joins after M-RESERVE-BREACHED:* "M-EMPTY-SECTOR, M-PRESENTATION-VERDICT, M-CAUSE-WITHOUT-ITS-CONTROL."

*Contacts by wording, joins:* "**M-PRESENTATION-VERDICT**: every answer is the same on states turned by one rotation
(G17). **M-CAUSE-WITHOUT-ITS-CONTROL**: a fifteen is read as v6's only beside DS, the run with the trained weights
removed (section 6, ARCHITECTURE-15). **M-EMPTY-SECTOR**: an absence is read only at or above its floor (BLIND, VOID,
`a_w`)."

*Replaces "The three relational rows":*

> **The three relational rows.** *One thing or the set:* the set. SCHEDULE reads a write's position keys together and
> their frames as turned copies (`V_w(5)`, `V^g_w(5)`); CHAIN holds 15 composed keys against one key over the same 15
> bytes; JOINT reads SCHEDULE's and CHAIN's words at one write. ORDER and RETURN read one key per kind and are named
> so. *Which reader, kept or fresh:* the model's reader is its attention with the key/value cache, kept across a
> window's 256 bytes, fresh at each window (`gw_reset`); DS holds the same reader with drawn weights. The key's reader
> is the Procrustes fit, fresh per (write, position, quarter), reading 1,024 windows at once; the chain composes 15
> fresh fits against the fit kept across the same 15 bytes. A fresh fit drops the pairing of windows: the twin pairs
> each window with another of the same fit and prints its median cross-quarter `m`, a noise reference that decides
> nothing; PERM keeps every key and permutes their order in `t`. *The joint measured or not:* measured for the beat:
> SCHEDULE with CHAIN at one write (JOINT), and a schedule's frames read together by `V^g_w(5)`. Not measured for ORDER
> and RETURN (M-JOINT-NOT-MEASURED): each reads one key per kind; its 17 fits replicate one read and are no joint of
> two; a pooled key of a fifteen-step schedule is a sum of its keys, not one of them. The 13 writes and four sets of
> weights are a table, one quantity to nobody (section 16).

### RE H8, the three bullets assigned to me

**Third relational row.** Checked stake `:150-151`: "the full fit with its 16 group fits (ORDER, RETURN)" is offered as
the joint; MISFITS.md:98 (M-JOINT-NOT-MEASURED) asks the joint of two or more reads or "say so". The claim holds;
fixed in the paragraph above.

**`beat_axes_alike`.** Checked stake `:119`, `:122-123`, `:301`. The row printed "the composed beat key's spectrum" as
a read of alike axes; a key carries no axis label. Fixed in the conjunct table above.

**G17 (M-PRESENTATION-VERDICT, MISFITS.md:33).** Checked: `m`, `d`, `def`, `def_w`, `det`, `tr R^p`, the
singular values, the eigenphases and CHAIN's attenuation-corrected `r_t` are invariant when every state is replaced by
`Q x` with one orthogonal `Q`, because per-position mean centring commutes with `Q`, the fitted key becomes `Q R Q^T`,
`Sigma_a` becomes `Q Sigma_a Q^T`, and every quantity is a trace of products of these. Synthetic check (`checks.py`
part 4; `d = 24`, 600 windows, 6 positions, Student-t(3) increments cumulated then mixed by an anisotropic matrix,
seed 7; `Q` Haar by QR with Mezzadri's sign fix): largest change of `tr R^p`, `tr(R^p Sigma_a) / tr Sigma_a` (`p =
1..8`), `det`, singular values and eigenphases `8.9e-12`; `max |Q R Q^T - R'| = 1.0e-12`; largest change of `m` over
all pairs `9.2e-15`. The plant P17, centring each coordinate by its median, is not invariant: `max m(Q R Q^T, R') =
8.5e-2`, largest quantity change `4.4`. RE H8's sentence "It also convicts P15's `tr(AB)` plant without the second
author" is wrong: `tr(Q A Q^T Q B Q^T) = tr(AB)` for every orthogonal `Q` (part 5: `23.895449614377` before and after),
so G17 cannot see P15; P15 stays G15's.

*Joins section 8, after G15 (new gate):*

> - **G17 one rotation of the states.** A copy of V6D's states at writes 1, 6 and 12, and of G12's BEAT, SYN-MOVED and
>   SYN-TWIST, is read with every state replaced by `Q x` in f64 as it is read (nothing written), `Q` one Haar draw of
>   order 192 from G8's sampler (seed `0x4B42524F54415431`), `max |Q^T Q - I|` printed. The carriers of record on the
>   copy add `a r_w Q v_t` (`r_w` is unchanged by `Q`). Every printed quantity of the copy equals the original's within
>   G15's tolerances for the route (section 7, designer "numerics"), the keys compared as `Q R Q^T` against `R'`, and
>   every answer word is EXACT. Plant P17: a copy of the reader that centres each coordinate by its median over the
>   fit's windows in place of the mean, a step that does not commute with `Q`; G17 fails if no key of the copy differs
>   from `Q R Q^T` beyond the tolerance. Nonzero in: every key (the count of keys moved is printed before G17 runs).

(The seed is a new hex constant in the stake's form; the integrator can take another. G17's scope is set by cost:
three writes and three synthetic sets; designer A5 can widen it.)

| lens | the hole, in a few words | checked how | action |
|---|---|---|---|
| RE | the third relational row names a replication as the joint | stake :150-151; MISFITS.md:98 | fixed: section 2 relational rows, ORDER and RETURN named not measured |
| RE | `beat_axes_alike` row prints a spectrum as alike axes | stake :119, :122-123, :301 | fixed: section 2 conjunct table, not read, `C_t` printed per `t` |
| RE | no gate shows an answer is basis-free | MISFITS.md:33; invariance by algebra; synthetic check (seed 7): 8.9e-12 invariant, P17 moves keys by 8.5e-2 | fixed: section 8 G17 with plant P17; RE H8's claim that G17 convicts P15 is wrong (tr(AB) invariant), P15 stays G15's |

---

## Section 14 rows (paste-ready)

*Join the table:*

> | M-EMPTY-SECTOR | a read under its own floor is a verdict on the assignment, never a value a rule consumes | reading NO-PERIOD at a write where no beat at the model's own state rms is read, and killing on it | the floor `a_w` on the carrier of record; BLIND before NO-PERIOD; CHAIN's VOID; K5 names the floors and holds no write BLIND or UNRESOLVED |
> | M-PRESENTATION-VERDICT | an answer is the same on a re-presented instance | a reader step that turns with the residual basis | G17: one rotation of every state, every printed quantity within G15's tolerances, every word EXACT; plant P17 |
> | M-CAUSE-WITHOUT-ITS-CONTROL | a cause names the control that removed it | a fifteen read as trained when the dense reader with drawn weights carries it, or read against another architecture (S32) | DS read through every rule; ARCHITECTURE-15 by periods, unshared, shared and unpaired named |

*Replace these rows' last two columns:*

> | M-LONE-READ-FOR-A-JOINT, M-JOINT-NOT-MEASURED | ... | answering from ORDER; SCHEDULE and CHAIN apart; a replication named a joint | the mirror is SCHEDULE's; JOINT reads it with CHAIN at one write; ORDER and RETURN named not measured (section 2) |
> | M-PLANT-OBS, M-PLANT-SECTOR, M-CONTROL-CANNOT-FAIL | ... | plants only on synthetic states | G12's carriers of record on every read write of V6D and DS, at a ladder of amplitudes; counts first; each case names its word |
> | M-NULL-MISSTAKE, M-BASELINE-STARVED | ... | a null that cannot read a fifteen | PERM: every key of a write, every position, re-ordered in `t` by one seeded permutation; the twin printed as a noise reference |
> | M-INSTRUMENT-NOT-THE-STATEMENT | ... | v6's question answered on traced cores | the statement is V6D's; DS the control; S32 and V6Q32Z printed |
> | M-VERDICT-DROPS-A-STAKE, M-FIRST-VIOLATION-ONLY, M-VACUOUS-SUCCESS | ... | a quiet line | eight answers, every gate row, every count, every refused key |

*In the row M-PLANT-OBS ..., the draft's "G11 and" is gone (G11 struck).*

---

## Section 16 (paste-ready, replaces it)

> Any key between two models; any model but v6; quality beyond the score gate; TinyStories-train; a certificate for
> the dense slot beyond G4's equality; write 0 and positions below `t_0` in a per-quarter key (section 6); an absence
> below a write's floor `a_w`; DS's answers as v6's (DS is the control, one draw); ARCHITECTURE-15 as a cause beyond
> V6D's dense architecture with weights drawn by one seed; S32's and V6Q32Z's answers in any line; the 13 writes and
> four sets of weights as one quantity (a table); that a period read on outer_val windows of 256 bytes holds on other
> text or longer context; what a fifteen does not separate (section 6, SCHEDULE, designer "schedule"'s SYN-SIGMA
> sentence). Nothing is written in RATCHET.

---

## Section 19 (pre-review): the branches blocks (replace draft 1's seven)

Verified: `python3 -B Audit/prereview_check.py --root <worktree> stake_scratch.md` reads PASSED on a scratch copy of
draft 1 with these seven blocks in place and S-NULL0 and P11 struck; every combination of the declared outcomes enters
exactly one branch (first match) and every branch is entered (`branches_check.out`: 4, 4, 96, 8, 240, 16, 96 outcomes).
Readings: `gates` green or red; for the lines, `K15`/`S15`/`MW` say whether V6D reads a fifteen and how it pairs with
DS (none, all shared, some unshared, none unshared and one unpaired); `C15` a CONFOUNDED(15); `UNR` an UNRESOLVED
key or write; `REST` the remaining answer (another period, a confounded other period, none); `FLOOR` whether a write
reads BLIND.

```prereview
{"kind": "branches", "first_match": true, "outcomes": {"gates": ["green", "red"], "POS": ["PEAK", "FLAT"]}, "branches": [{"id": "GATE-RED", "when": {"gates": ["red"]}}, {"id": "WPE-PERIOD", "when": {"POS": ["PEAK"]}}, {"id": "WPE-NO-PERIOD", "when": {"POS": ["FLAT"]}}]},
{"kind": "branches", "first_match": true, "outcomes": {"gates": ["green", "red"], "TXT": ["PEAK", "FLAT"]}, "branches": [{"id": "GATE-RED", "when": {"gates": ["red"]}}, {"id": "TEXT-PERIOD", "when": {"TXT": ["PEAK"]}}, {"id": "TEXT-NO-PERIOD", "when": {"TXT": ["FLAT"]}}]},
{"kind": "branches", "first_match": true, "outcomes": {"gates": ["green", "red"], "K15": ["none", "all-shared", "some-unshared", "unpaired"], "C15": ["yes", "no"], "UNR": ["yes", "no"], "REST": ["other", "conf", "none"]}, "branches": [{"id": "GATE-RED", "when": {"gates": ["red"]}}, {"id": "ARCHITECTURE-15", "when": {"K15": ["all-shared"]}}, {"id": "PERIOD-15 or RETURN-15", "when": {"K15": ["some-unshared"]}}, {"id": "CONFOUNDED(15)", "when": {"C15": ["yes"]}}, {"id": "UNRESOLVED (a 15 unpaired)", "when": {"K15": ["unpaired"]}}, {"id": "UNRESOLVED (a key or write)", "when": {"UNR": ["yes"]}}, {"id": "PERIOD-OTHER or RETURN-OTHER", "when": {"REST": ["other"]}}, {"id": "CONFOUNDED(p)", "when": {"REST": ["conf"]}}, {"id": "NO-PERIOD or NO-RETURN", "when": {"REST": ["none"]}}]},
{"kind": "branches", "first_match": true, "outcomes": {"gates": ["green", "red"], "KEYS": ["refused", "read"], "PD": ["2", "other"]}, "branches": [{"id": "GATE-RED", "when": {"gates": ["red"]}}, {"id": "UNRESOLVED", "when": {"KEYS": ["refused"]}}, {"id": "DEPTH-2", "when": {"PD": ["2"]}}, {"id": "DEPTH-NOT-2", "when": {"PD": ["other"]}}]},
{"kind": "branches", "first_match": true, "outcomes": {"gates": ["green", "red"], "S15": ["none", "all-shared", "mirror-unshared", "period-unshared", "unpaired"], "C15": ["yes", "no"], "UNR": ["yes", "no"], "REST": ["other", "conf", "none"], "FLOOR": ["blind", "seen"]}, "branches": [{"id": "GATE-RED", "when": {"gates": ["red"]}}, {"id": "ARCHITECTURE-15", "when": {"S15": ["all-shared"]}}, {"id": "MIRROR-15", "when": {"S15": ["mirror-unshared"]}}, {"id": "PERIOD-15", "when": {"S15": ["period-unshared"]}}, {"id": "CONFOUNDED(15)", "when": {"C15": ["yes"]}}, {"id": "UNRESOLVED (a 15 unpaired)", "when": {"S15": ["unpaired"]}}, {"id": "UNRESOLVED (a write)", "when": {"UNR": ["yes"]}}, {"id": "PERIOD-OTHER", "when": {"REST": ["other"]}}, {"id": "CONFOUNDED(p)", "when": {"REST": ["conf"]}}, {"id": "BLIND", "when": {"FLOOR": ["blind"]}}, {"id": "NO-PERIOD", "when": {"FLOOR": ["seen"]}}]},
{"kind": "branches", "first_match": true, "outcomes": {"gates": ["green", "red"], "HOLD": ["some", "none"], "UNR": ["yes", "no"], "VOIDW": ["yes", "no"]}, "branches": [{"id": "GATE-RED", "when": {"gates": ["red"]}}, {"id": "CHAIN-HOLDS", "when": {"HOLD": ["some"]}}, {"id": "UNRESOLVED", "when": {"UNR": ["yes"]}}, {"id": "VOID", "when": {"VOIDW": ["yes"]}}, {"id": "CHAIN-BREAKS", "when": {"VOIDW": ["no"]}}]},
{"kind": "branches", "first_match": true, "outcomes": {"gates": ["green", "red"], "MW": ["none", "all-shared", "held", "unread", "split", "unpaired"], "C15": ["yes", "no"], "UNR": ["yes", "no"], "FLOOR": ["blind", "seen"]}, "branches": [{"id": "GATE-RED", "when": {"gates": ["red"]}}, {"id": "ARCHITECTURE-15", "when": {"MW": ["all-shared"]}}, {"id": "BEAT-HELD", "when": {"MW": ["held"]}}, {"id": "VOID", "when": {"MW": ["unread"]}}, {"id": "BEAT-SPLIT", "when": {"MW": ["split"]}}, {"id": "CONFOUNDED", "when": {"C15": ["yes"]}}, {"id": "UNRESOLVED (a mirror write unpaired)", "when": {"MW": ["unpaired"]}}, {"id": "UNRESOLVED (a write)", "when": {"UNR": ["yes"]}}, {"id": "BLIND", "when": {"FLOOR": ["blind"]}}, {"id": "NO-BEAT", "when": {"FLOOR": ["seen"]}}]}
```

(Each line of the block is one JSON object in the stake's existing list; the integrator keeps the list brackets.)
Struck from the block: the S-NULL0 stake, the P11 plant, the cited number `3.9473`.

---

## Part 2. Every number, with its derivation

| number | value | how |
|---|---|---|
| ORDER comparisons | 713 | 23 keys (12 byte, 11 depth) x 31 values of `p` (2..32) |
| RETURN comparisons | 372 | 12 writes x 31 lags (2..32) |
| Haar bound per comparison | 8.0e-6 | `3 x 32^2 / 140^4 = 3,072 / 384,160,000 = 7.997e-6` (draft 1's derivation) |
| ORDER family bound | 5.7e-3 | `713 x 7.997e-6 = 5.70e-3` |
| RETURN family bound | 3.0e-3 | `372 x 7.997e-6 = 2.97e-3` |
| depth keys | 11 | `D_w`, `w = 1..11` (writes 1 to 12) |
| full-rank prefix count | 193 | `D + 1`: a centred set of `n` points spans at most `n - 1` dimensions |
| byte values in the text | at most 128 | pure-ASCII stories, char = byte (VOCAB1:19-21); below 193 |
| window start step mod 15 | 5 | `410 = 27 x 15 + 5` |
| write-0 synthetic rank | 59 of 192; `M` rank 57; ratio -1.6e-16 | `checks.py` part 1; Gaussian `wte`, `wpe` 256 x 192 (seed 1); 1,024 windows, 60-symbol Zipf (seed 2) |
| prefix counts, synthetic | 60 at `t = 0`; 640-660 at `t = 1`; 984-1,002 at `t = 2` | `checks.py` part 2; order-1 synthetic stream over 60 symbols, Dirichlet 0.3 (seed 3), windows at `410 j`, 4,096 windows |
| key ranks, synthetic | `t = 0`: 59, ratio -2.4e-16; `t = 1`: 192, ratio 2.5e-6 | `checks.py` part 2; states a seeded Gaussian function of the prefix (seeds 4, 5) |
| conditioning above 193 | `n = 193`: rank 192, `sigma` ratio 1.1e-4; `n = 150`: rank 149, 4.8e-17 | `checks.py` part 3; Zipf multiplicities over 1,024 rows (seed 6) |
| G17 invariance | 8.9e-12 (quantities), 1.0e-12 (keys), 9.2e-15 (`m`) | `checks.py` part 4; `d = 24`, 600 windows, 6 positions, seed 7 |
| P17 effect | `m(Q R Q^T, R')` up to 8.5e-2; quantities up to 4.4 | `checks.py` part 4, median centring |
| `tr(AB)` under conjugation | 23.895449614377 both | `checks.py` part 5 |
| branches outcomes | 4, 4, 96, 8, 240, 16, 96 | `prereview_check.py` notes (`branches_check.out`) |

The synthetic prefix counts say nothing of the real text's `t_0`; run 0 counts it.

---

## Part 3. Assumptions from the other designers, and what I found wrong

### Assumed from designer "schedule" (D5, D6, D7, D10)

- SCHEDULE's per-write quantities `P_w`, `V_w(5)`, `V^g_w(5)`, `U_w(5)`, `V_w(10)`, the floor `a_w` (least rung of the
  ladder at which BEAT, SYN-MOVED, SYN-13, SYN-TWIST read their words there and at every larger rung; "none" when no
  rung does) and PERM's `P` per write. My per-write order (UNRESOLVED by a refused key; CONFOUNDED; UNRESOLVED by
  PERM at `P_w = 15`; MIRROR-15; PERIOD-15; PERIOD-OTHER; BLIND; NO-PERIOD) is written from D6, D7 and D10; if
  "schedule" words PERM's effect otherwise, the line keeps its order and only item 3 of the per-write list changes.
- G12's carriers of record read on V6D and DS at every read write, and their keys read at positions `t_0..254`.
- G16 is a print (D6) and serves no rule.
- Synthetic sets read without the floor (a floor is a property of a real write) and their PERM as "schedule" states.

### Assumed from designer "chain" (D8)

- CHAIN's per-write words HOLDS, BREAKS, VOID (the chain or the lag-15 key not reproducible beyond its floor) and
  UNRESOLVED (a key refused); CHAIN read at `t = t_0..240`; DEPTH's keys, shares, bar and `P_D` (BA H1 proposes shares
  over `w = 1..7` and `z_D = 3.4938` at 42 tests; "chain" owns them). My lines need only the four per-write words.

### Assumed from designer "numerics" (D9)

- The refusal bar (numerical rank deficiency) and G15's tolerances, which G17 reuses; I assume they cover the error
  of forming `Q x` in f64 (of order `D u` per entry, below the route's `kappa u`).

### Assumed from designer A5 (D12h)

- S32 and V6Q32Z on a reduced program; G17's scope (writes 1, 6, 12 and three synthetic sets) fits the cap.

### Found wrong, or departed from, with evidence

1. **D4, TEXT's list in SCHEDULE.** D4 says CONFOUNDED(p) at a write uses the set's POSITION list and TEXT's list. For
   SCHEDULE I take POSITION's list only. TEXT's `A(k)` (stake section 6, rule TEXT) is a lag statistic averaged over
   positions, the same at every `t`; window starts are fixed at `17,764,697 + 410 j`, not by the text; so a text lag
   gives the per-position keys `R_t` no dependence on `t`, and no period along `t`. Section 12 item 5 discloses a
   small peak at lag 15 in the text's byte agreement: with TEXT's list in SCHEDULE, a listed 15 would turn every
   SCHEDULE fifteen into CONFOUNDED(15) by a cause that cannot make one. TEXT's list stays in ORDER's byte keys and
   RETURN, where a lag acts.
2. **D2's "the write UNRESOLVED on every rule that reads the key"** applied to JOINT: JOINT reads no key, only
   SCHEDULE's and CHAIN's words; a chain UNRESOLVED at an unshared mirror write reads JOINT VOID (the beat's joint
   unread there), an UNRESOLVED SCHEDULE write reads JOINT UNRESOLVED. Recorded so the integrator sees the choice.
3. **D2 and D12n, the pooled keys.** I keep D12n's literal ranges for pooled keys (ORDER `t = 1..254`, RETURN
   `t = 1..255 - k`, depth `t = 1..255`): a pooled key sums every position's centred pairs and is full rank whatever
   the early positions hold. `t_0` applies to per-quarter keys only.
4. **HO H5's fix** (add CHAIN CHAIN-BREAKS to K5) is not taken, as D11 already decides: CHAIN-HOLDS with no fifteen
   schedule reads composable keys (RE H3), not a beat.
5. **RE H8**: "G17 also convicts P15's `tr(AB)` plant without the second author" is wrong. `tr(AB)` is invariant under
   one conjugation of both arguments (`checks.py` part 5); D12u's G17 stands, and P15 stays G15's plant.
6. **FE H13** cites `:298-299` for "its state is a function of one byte"; the sentence is at `:291`. The hole holds.
7. **HO H1** counts printable ASCII with newline as 96 values; BA H1 counts 97 with tab. The stake text
   above says "at most 128" (ASCII), the bound VOCAB1 gives, which is below 193 either way.
