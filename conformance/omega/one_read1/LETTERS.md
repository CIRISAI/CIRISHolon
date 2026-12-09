# ONE-READ-1: the letters' bindings (amendment 5, item 3)

Each tier's rows are read on that tier's own certified `kernel.wasm`, bound by its sha256 (`ONE_READ1_AMEND5.md`, item 3). Each
digest below is the sha256 of `engine/kernel/kernel.wasm` at the letter's own commit (`git show <commit>:engine/kernel/kernel.wasm
| sha256sum`). A host refuses every other digest before any call (plant A5-P1).

| tier | letter | commit | kernel sha256 | rows (amendment 5, item 3's table) | bound in |
|---|---|---|---|---|---|
| WC | SPEC_WC amendment 1, (a) | `f1265311` | `539bbb3a0b38d6cd1d6ef6aa1ef57037650cfafc0d37506a22ab0c4185bd480d` | the kind 0 pass | amendment 5, item 3; `oneread_wc.mjs` at `07481964` on `omega/one-read1-run` |
| WC | SPEC_WC amendment 2, (a) with the lane, read with amendment 3 | `1fb73fe3` | `6fe2bdea1fb6065e066af32f7a619c9dc76b053cf0f4b3bcd61c799878f368b8` | the operator pass (G1-op, G5-op, N2 at `129 u`, the operator form beside section 8's upkeep) | this file; `oneread_wc.mjs` at `07481964` |
| lane R | SPEC_S1X amendment 5, (a) | `a6237fef` | `7a6214de8c4accbfddfb90930a930ce4e3977d5f864faac030c981bd49f1cf6c` | G4, G4-op, G6 (d), section 7's floor 4, campaign 131 (i) and (iii) (read at `08204c7e`) | amendment 5, item 3; `oneread_r.mjs` |
| lane R | SPEC_S1X amendment 6, (a) with the device | `dc3ee788` | `c2e47b50e4a8f8f1c08c69c3264b9803445fe1c45b1aa3f4a334fd6d08bb1502` | campaign 131 (ii) (`sxr_axis`) | this file; `oneread_r.mjs` (`LANE_R_A6`) |
| TS | outcome (d) excluded by `TS_NOT_D.md` (amendment 7, section 2.2); the letter, (c) at `ee333f04` written on TP17, a plant that cannot convict, moves no row | `09a0f1d7` on `kernel/ts-build` (the bound record) | `06805289f41893112783271144a4a70871bec4987170d4c1d6a8219a36e95a24` | G2, G2-op, G3, G3-op, G7's `p` edges, G7-op, R1, section 8's excess and unit `X`, on the kernel | `TS_NOT_D.md`; `oneread_ts.mjs` (`TS_DIGEST`) |

**What was seen when this was written.** No row of WC, of TS or of campaign 131 (ii) has been read at a staked point. Lane R's
other rows are read and committed (`tier_R.txt`, `tier_R.json`, `08204c7e`). On `kernel/ts-build`, step 5 is certified (`ee61d1bd`),
and step 8's TSG0, TSG0e and the first pass of TSG7 read green on the device; TS's letter is not written. SPEC_S1X amendment 6's
build is at `216f35f6`, its letter at `dc3ee788`; the kernel did not change between the two (`c2e47b50…` at both).

**TS's binding, added after TS's letter (`ee333f04`).** What was seen when it was added: WC's two passes are read and committed
(`fadc5bf9`, `9c461d56`: 31 of 31 rows PASS, R2 fires neither (i) nor (ii)), and campaign 131 (ii) on `c2e47b50` (`90931bb1`: rank
one on three copies at all three turns). No TS row has been read at a staked point; TS's host has run only on the referee, dry.
