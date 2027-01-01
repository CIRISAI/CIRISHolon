# A9b-2 ENCOUNTER-2 results

2027-01-01 (UTC). Stake `conformance/unify/A9B_ENCOUNTER2_STAKE.md`, frozen at
`5d22fcacac061a99243611a17fa64018d0d5db25` (committed alone; `git diff 5d22fcac` on that file is empty). No amendment.
Read by the session that wrote the stake and the primary instrument, then by an independent reader, whose ten
corrections are in this text and whose sentence is the headline. Their read is `A9B_ENCOUNTER2_READ.md`. Every number
below is in a committed file named in the last section; the ends of runs 1 and 2 and the time of the read are the file
times of their logs on the run machine.

**The headline, the independent reader's.** "Three walkers on a 3x3x3 periodic box, each with its own one-bit reader,
run for one beat at meeting strength and read angle pi/60 and total momentum zero: two ways of extending the
two-walker meeting rule to three on one cell give every one of the three reader bits a different state, from each of
the 13 distinct starts computed. Which way is the walk's is owed as a run that reads both against a measured value."

**Shorter:** "On a 3x3x3 box, after one beat from 13 starts, two rules for what three walkers do on one cell leave
each walker's reader bit in different states."

## WHY THIS WORK, top down

Study's Meta-Goal (numbered one there), "Promote sustainable adaptive coherence enabling diverse sentient beings to
pursue flourishing". CIRISHolon's mission, "when two walkers meet and separate, how much of their shared history do we
need to predict what happens next?" Study's study holon-unify, "Does one rule of the walk give the particles' masses
and the strengths of the forces?" Milestone M2, whose paper IV must "derive the sectors, stationary state and
observables from one encounter rule and reproduce the interacting return" (`GANTT.md:15`). Task A9b on the critical
chain A9a, A9b, A10, A14. This read asks the mission's question at three: the rule for two at one place does not fix
what three at one place do, and the two ways to read it there are set side by side.

## The block

```
experiment: found.a9b.encounter
task: A9b
part: A9b-2 (second)
stake: conformance/unify/A9B_ENCOUNTER2_STAKE.md at 5d22fcacac061a99243611a17fa64018d0d5db25
amendments: none
commit_instrument: b4439381030cdec4ac1cc2a202d09ed2b358357a
commit_run: c70150b91db19c6927a217d8b4ee57595b4c0aff
commit_gates: a06c0362de78629c59580581c85849133e23f758 (the Lean decisions, before G1); c70150b91db19c6927a217d8b4ee57595b4c0aff (G1-G4, G6-G9, runs 1 and 2); 201ac876253cce2875f481104e469b35a4ab7304 (run 3 as delivered); bdc49b179eaecfcfd7578384bb80353e39289d08 (G5, G10)
commit_read: 5f4a5f72a1237c96a865f79d5f5042bdd69f335e
command: (from conformance/unify/a9b_encounter2/) node read_rules.mjs GATES_GREEN
command_runs: sh run_gates.sh all (lean, runs, compare); second/second inputs.txt rows.csv (the blind author's)
machine: a Linux container (x64, 4 cores, no GPU), Node v22.24.0, gcc 13.3.0, Lean 4.37.1 with the Mathlib its manifest pins
run1: ended 2027-01-01 01:33:40 UTC (187.5 s, 0.96 GB; logs/run1.txt; order staked)
run2: ended 2027-01-01 01:36:49 UTC (188.7 s, 0.97 GB; logs/run2.txt; inputs and maps reversed, sums right to left)
run3: 2027-01-01 01:26:10 to 01:28:09 UTC (119.1 s, 313 MB; second/time.log; the blind second instrument)
read: 2027-01-01 02:00:27 UTC (logs/reads.txt)
runs_planned: 3
runs_finished: 3
second_sector: not called for; no answer rests on a zero (section 9)
lean_leg: G1 local green; CI's Lean job not run (the branch is local)
gates: G1 G2 G3 G4 G5 G6 G7 G8 G9 G10 green, every plant convicted
rule.TRIPLE-DIFF: READINGS-DIFFER
rule.TRIPLE-SEEN: SEEN-BY-ONE
rule.READERS-THREE-PAIR: JOINED-ACROSS-EVERY-CUT
rule.READERS-THREE-SET: JOINED-ACROSS-EVERY-CUT
rule.RECORD-SEEN: RECORD-DIFFERS-IN-ONE
rule.SET-SIGN: SIGN-SEEN-BY-ONE
surprises_fired: none (section 9)
kept: conformance/unify/a9b_encounter2/logs/reads.txt e0c78ecd897c05f61d5f7b7cfe0927fa999fc922d01a8a8842beccf1fee0b940
kept: conformance/unify/a9b_encounter2/reads.csv 5520ac3e665702402cf2beb6f48f02b7d37b73b6ec70765a2f34a78c9560dc98
kept: conformance/unify/a9b_encounter2/read_rules.mjs 9a2adfef36c76c7c8687cbc2d5573ceeae146f03d0054c7b1fa0d26309c9ce42
kept: conformance/unify/a9b_encounter2/rules.mjs 3a862250c25e79d73ea84353eefcb8e26d69570a96077994bc4d722470920c13
kept: conformance/unify/a9b_encounter2/encounter2.mjs 2d63c367b2e0431da67a22b0a40bd8eb42fdcdc79f425d18d99ee68f022b9444
kept: conformance/unify/a9b_encounter2/compare.mjs 640bd2c6df01fc3880af5ec1b3e8ab5927eb7142de2c0c925c720ba4867112c8
kept: conformance/unify/a9b_encounter2/run_gates.sh 7f0a1d4fea7a7446d7d2017b1991b8c4ed7295d1b4d02fad078837022bb02e5f
kept: conformance/unify/a9b_encounter2/run1/cert.csv 1a1440caba220fcee86c33a59486a37b91ce26231ab205d5b229d9ddc35481d1
kept: conformance/unify/a9b_encounter2/run2/cert.csv 1dfd97db948ff6df5b3893978626f0cb11dd321dbbb199bf57a664024d56b688
```

## The answers, rule by rule (the stake's words, block line `precedence`)

Ten gates are green and every plant is convicted, so NOT-READ fires for no rule. The five controls hold at 269 of 269
values, so CONTROL-BROKEN fires for no rule. No member is undecided and no line of section 6's lists is broken, so
INSTRUMENT-COULD-NOT-ANSWER fires for no rule. The substantive answers follow. Runs 1 and 2 have identical residues on
940 of 940 rows, so every class below is the same in both, and the blind second instrument agrees with every value
within `2 eps_3` (G5).

**Regime of every number:** the box `Z_3^3`, periodic; one beat of fifteen hops; `kappa = theta = pi/60`; total box
momentum zero; one word, three labelled walkers, each with its own reader bit kept across the beat; the twenty staked
starts. `eps_3 = 2.6645e-11`. Every quantity is a sum of squares of a difference of states, so it has no unit, and `2`
is the largest value that `D` takes.

**All 580 values the six rules read are NONZERO**, each at both primes. Each answer holds at 20 of 20 inputs.

**The twenty inputs hold thirteen different starts.** Inputs 4 and 17 are input 1 with the walkers relabelled, 8 is 2,
12 is 3, 9 is 6, 13 is 7 and 14 is 11. Their values agree exactly at both primes, on 203 of 203 rows that the rules
read (`logs/same_starts.txt`). So "20 of 20 inputs" below is 13 of 13 different starts. The stake does not say this,
and it changes no answer.

### TRIPLE-DIFF: READINGS-DIFFER

| quantity | NONZERO | largest, with its interval | smallest |
|---|---|---|---|
| D(PAIR, SET) | 20 of 20 | `1.399922662e-3` in `[1.399922635e-3, 1.399922688e-3]`, input 9 | `4.804227532e-4`, input 19 |

The stake says what this is worth: two different unitaries on these starts differ by form. What carries information is
the size. Both states have norm one, so `|<PAIR|SET>|^2 = 1 - D/2`: after one beat the squared overlap of the two
readings' states is `0.999300` where they differ most and `0.999760` where they differ least.

### TRIPLE-SEEN: SEEN-BY-ONE

| quantity | NONZERO | largest, with its interval | smallest |
|---|---|---|---|
| S_i(PAIR, SET), one walker with its reader | 60 of 60 | `3.531250670e-6` in `[3.531224025e-6, 3.531277316e-6]`, input 5, walker 3 | `2.369926189e-8`, input 14, walker 2 |
| P_ij(PAIR, SET), a pair with their readers | 60 of 60 | `6.462736937e-5` in `[6.462734273e-5, 6.462739602e-5]`, input 6, walkers 2 and 3 | `7.522568211e-6`, input 15, walkers 1 and 2 |
| D(PAIR, SET), all three | 20 of 20 | `1.399922662e-3` in `[1.399922635e-3, 1.399922688e-3]`, input 9 | `4.804227532e-4`, input 19 |

The state of one walker with its reader differs between the readings, for every walker at every input. The squared
differences run from `2.4e-8` to `3.5e-6`. RECORD-SEEN below already gives this answer and TRIPLE-DIFF's: where a part
differs, every larger part that holds it differs. The three rules are one finding, read at four sizes.

### READERS-THREE-PAIR: JOINED-ACROSS-EVERY-CUT

| quantity | NONZERO | largest, with its interval | smallest |
|---|---|---|---|
| K(PAIR), the three bits against three apart | 20 of 20 | `1.060057219e-4` in `[1.060056953e-4, 1.060057486e-4]`, input 10 | `5.502356195e-8`, input 19 |
| B_k(PAIR), against one bit cut off | 60 of 60 | `7.018435082e-5` in `[7.018432418e-5, 7.018437747e-5]`, input 10, bit 2 cut off | `3.667102905e-8`, input 19, bit 1 cut off |

### READERS-THREE-SET: JOINED-ACROSS-EVERY-CUT

| quantity | NONZERO | largest, with its interval | smallest |
|---|---|---|---|
| K(SET) | 20 of 20 | `9.918000027e-5` in `[9.917997363e-5, 9.918002692e-5]`, input 10 | `5.122932625e-8`, input 19 |
| B_k(SET) | 60 of 60 | `6.568853121e-5` in `[6.568850457e-5, 6.568855786e-5]`, input 10, bit 1 cut off | `3.413835841e-8`, input 19, bit 1 cut off |

Under either reading, at every input, the state of the three reader bits is not a product across any of its three
cuts. This compares nothing at three. It reads no entanglement and no term of all three. With the meeting at three
taken out and the meetings of two kept, the same answer stands at 20 of 20 inputs (`a9b_encounter2/after/none3.txt`,
run after the read), so it comes from the meetings of two.

### RECORD-SEEN: RECORD-DIFFERS-IN-ONE

| quantity | NONZERO | largest, with its interval | smallest |
|---|---|---|---|
| R1_i(PAIR, SET), one reader bit | 60 of 60 | `2.171845441e-7` in `[2.171578987e-7, 2.172111894e-7]`, input 7, bit 2 | `3.171814178e-11`, input 19, bit 1 |
| R2_ij(PAIR, SET), two bits | 60 of 60 | `3.090163512e-7` in `[3.089897058e-7, 3.090429965e-7]`, input 9, bits 1 and 2 | `8.478095102e-11`, input 19, bits 1 and 2 |
| R3(PAIR, SET), three bits | 20 of 20 | `2.812704945e-7` in `[2.812438492e-7, 2.812971399e-7]`, input 9 | `1.608171664e-10`, input 19 |

One reader bit alone already differs. At input 19 the three values of `R1` lie below `3 eps_3 = 7.99e-11` and rest on
their residues alone (`R1,19,1`, `R1,19,2`, `R1,19,3`). The other 57 lie above it, so the answer does not rest on
those three.

### SET-SIGN: SIGN-SEEN-BY-ONE

| quantity | NONZERO | largest, with its interval | smallest |
|---|---|---|---|
| S_i(SET, SETM), one walker with its reader | 60 of 60 | `1.182269846e-6` in `[1.182243201e-6, 1.182296491e-6]`, input 5, walker 3 | `2.747631870e-8`, input 16, walker 1 |
| P_ij(SET, SETM), a pair | 60 of 60 | `3.160836231e-5` in `[3.160833567e-5, 3.160838896e-5]`, input 0, walkers 1 and 3 | `4.478761399e-6`, input 19, walkers 1 and 2 |
| D(SET, SETM), all three | 20 of 20 | `1.011164294e-3` in `[1.011164268e-3, 1.011164321e-3]`, input 0 | `4.288644284e-4`, input 16 |

Under the set's reading, the state of one walker with its reader differs when the angle of the meeting at three alone is
reversed. The meetings of two keep their angle in both maps.

**Seen before the freeze.** Nothing of three walkers on the box. The six expectations were the session's forecasts from
the operators' form (stake, section 10), and all six are met. None was the research lead's.

## The gates

| gate | verdict | count |
|---|---|---|
| G1 LEAN-BUILD | GREEN | 19,018 jobs, 0 errors, 0 sorry warnings; 13,007 declarations admitted |
| G2 AXIOM | GREEN | 58 theorems on the three standard axioms |
| G3 LEAN-PLANTS | GREEN | 16 of 16 planted false forms refused |
| G4 RELABEL | GREEN, runs 1 and 2 | 8 of 8 |
| G5 SECOND INSTRUMENT | GREEN | 940 of 940 rows, largest difference `3.109e-15` against `5.329e-11` |
| G6 CONTROLS | GREEN, runs 1 and 2 | 269 of 269 |
| G7 THE MEETING STEP | GREEN, runs 1 and 2 | 93,376 of 93,376 |
| G8 WORK and LEGS | GREEN, runs 1 and 2 | 42 of 42 operators; 5,396,352 entries, 0 differing |
| G9 THE RULES' OWN CODE | GREEN, runs 1 and 2 | 3 identities, 43 answers |
| G10 RUN AGAINST RUN | GREEN | 940 of 940 |

The plants and the evidence are in `a9b_encounter2/GATES.md`. The blind author's twenty choices are judged in
`a9b_encounter2/SECOND_READINGS.md`: none differs from what the stake means.

## What this does not show

From the stake's section 15, for these answers:

- Which reading is the walk's rule at three. Both were computed as written, and no answer here chooses.
- That MEET-READ is the walk's encounter at two. QB stands.
- Any size off this box, this strength, this total momentum or these starts. At two different words, with the record's
  exchange term, at a density, or with four walkers, nothing was read.
- A term of all three bits beyond the pairs in one reading's record. JOINED-ACROSS-EVERY-CUT says that no bit comes
  off as a factor. Whether the three bits hold more than their pairs fix is read by no rule here and stays owed under
  A9b.
- An exact zero. A control's zero is zero at two primes and below its bar.
- A kernel tier's number. The box model is not the engine.

The three relational misfits (`conformance/gravity/MISFITS.md`), answered for this read:

- **M-LONE-READ-FOR-A-JOINT.** The thing read is three walkers and their three readers together, as one pure state. The
  one walker's values are marginals of it, and each is reported beside the pair's and the three's.
- **M-READER-LEFT-OUT.** One reader bit for each walker, kept across the fifteen hops. Nothing is traced before the
  beat's end, and each reduced state is formed from the whole state.
- **M-JOINT-NOT-MEASURED.** The three bits' record is read whole, across each of its three cuts, and the two readings'
  records are compared at one bit, two bits and three.

## What reads QC after this

QC asks which reading holds at three. The stake's section 12 names three things that read it, and none decides it.

1. **TRIPLE-SEEN, now read.** On this box the state of one walker with its reader differs between the two readings, and
   by RECORD-SEEN so does the state of one reader bit alone. Neither says which is the rule, and neither is carried to
   the kernel.
2. **The row named there, a closed set's mass beyond first order.** Its instrument has been looked at since. In
   WORD-COST-4 "the modes stay uncoupled, as everywhere in the record" (`WORD_COST4_STAKE.md`, section 1), so no two
   things meet in it, and no three. As it stands it does not read the two readings, and a run that does is owed.
3. **The record's lines in section 4's table.** One more was proved after the freeze and before this read, apart from
   the stake, and no rule here used it (`lean/CIRISHolon/CrewCPT.lean`, commit 108f1fa4). The walk's CPT map, which
   keeps the travel and every read, keeps the pairs' meeting at every number of walkers (`rule_kept`). At three on a
   site it keeps an alike rule of phases exactly when that rule is the pairs' meeting at one strength, times one phase
   of the count (`three_forced`). The set's meeting of an odd number on one site is kept only where the sine of its
   angle is zero (`set_kept_iff`). The rule that answers it is the set's with its angle reversed (`set_answer_odd`):
   so it is kept with an angle that changes sign when the charges are reversed, and nothing is proved for or against
   such an angle. SETM has the reversed angle at three. SET-SIGN compares SET with SETM on the same starts, and is no
   run of matter against antimatter.

## Surprises (section 9), and what is next

No surprise fired: no control failed, no line that cannot happen was found, no member is undecided, and no forecast was
missed. No answer rests on a zero, so the second sector was not run.

Of A9b-1's plan these stay owed under A9b, as the stake's section 12 says: one reading's three-bit record against its
own pair marginals; the charge dependence of the meeting, with mixed charges at A10; the record's full pair contact
with its exchange term. QA, QB and QC stay with the research lead.

## Kept files (each committed; sha256)

| file (under `conformance/unify/`) | sha256 |
|---|---|
| `a9b_encounter2/logs/reads.txt` | `e0c78ecd897c05f61d5f7b7cfe0927fa999fc922d01a8a8842beccf1fee0b940` |
| `a9b_encounter2/reads.csv` | `5520ac3e665702402cf2beb6f48f02b7d37b73b6ec70765a2f34a78c9560dc98` |
| `a9b_encounter2/read_rules.mjs` | `9a2adfef36c76c7c8687cbc2d5573ceeae146f03d0054c7b1fa0d26309c9ce42` |
| `a9b_encounter2/rules.mjs` | `3a862250c25e79d73ea84353eefcb8e26d69570a96077994bc4d722470920c13` |
| `a9b_encounter2/encounter2.mjs` | `2d63c367b2e0431da67a22b0a40bd8eb42fdcdc79f425d18d99ee68f022b9444` |
| `a9b_encounter2/compare.mjs` | `640bd2c6df01fc3880af5ec1b3e8ab5927eb7142de2c0c925c720ba4867112c8` |
| `a9b_encounter2/run_gates.sh` | `7f0a1d4fea7a7446d7d2017b1991b8c4ed7295d1b4d02fad078837022bb02e5f` |
| `a9b_encounter2/run1/cert.csv` | `1a1440caba220fcee86c33a59486a37b91ce26231ab205d5b229d9ddc35481d1` |
| `a9b_encounter2/run2/cert.csv` | `1dfd97db948ff6df5b3893978626f0cb11dd321dbbb199bf57a664024d56b688` |
| `a9b_encounter2/run1/rows.csv` | `039066bd3c4721699dd5528ab0271d6e0d1da29628d69499a59caad9486e19c2` |
| `a9b_encounter2/run2/rows.csv` | `2d791e3b160f4aacbed44d17d8017b0ca1bfaca5e2955252bb25abe633635c9b` |
| `a9b_encounter2/run1/controls.csv` | `2465f00d92d8a6d44df5dc913e8a62643e89e11c1a00074205f70a4024d68f8c` |
| `a9b_encounter2/run2/controls.csv` | `879bd1b4575be26ea21e510ae35e0849212ed8fb86887d7fecb5b349bd884b0f` |
| `a9b_encounter2/run1/plants.csv` | `a9b0c2425920a5f10afbcb21ccf583ceb5df23c0a8bbb2ab937fa67e9362def1` |
| `a9b_encounter2/run2/plants.csv` | `7ce0f9e6880660f8dad1353bdd7b3e40cf16b9f38d2e5c4d8dc88e36793ff1ec` |
| `a9b_encounter2/run1/inputs.txt` | `f5cc03871867534362cfbcd84def9e320c3d8b5d7077f1fbc3c684a6f73a032a` |
| `a9b_encounter2/run1/run.log` | `cd2b056453082153e18cd77e452c8431b930576a1d50641a8341e939d29d683b` |
| `a9b_encounter2/run2/run.log` | `bc7406f6147e00e78233fc8de483d58f3139e7a6f926810d8bcffbfa90b37498` |
| `a9b_encounter2/logs/compare.txt` | `de14bb8654c3bd327e66a26e1bacb19561ed536abf511aa58f5595f5bdadfc8d` |
| `a9b_encounter2/logs/g1.txt` | `b56763a97c464141f93b00f95b03d983b0648a0e0391611db901e6245d890a8a` |
| `a9b_encounter2/logs/g2.txt` | `eb53fb8b069654277df0c557c69a04996d77a2dd8dc499f5d40162972333dfef` |
| `a9b_encounter2/logs/g3.txt` | `1161828aec292fb923acb6e75bb7383b2bf1f674414dff7311439a2f2111b162` |
| `a9b_encounter2/SECOND_SPEC.md` | `232ac22c3440830fe148fbe1db0523581f2078151dfa956ce09c392bd75b1828` |
| `a9b_encounter2/second/second.c` | `a8ff196c0c05b48bada4dcebb8f7796d3dd5c61b598ae0da930faa3761a47d65` |
| `a9b_encounter2/second/inputs.txt` | `f5cc03871867534362cfbcd84def9e320c3d8b5d7077f1fbc3c684a6f73a032a` |
| `a9b_encounter2/second/rows.csv` | `34aa1db852adca947926457c5c55b4f7ca5de0e489977ed6e54d9d45735f4b30` |
| `a9b_encounter2/second/README.md` | `7740eb8001e10e2a06c8a04f9977ba48b31b9e474175c126ab9e1e6733153e52` |
| `a9b_encounter2/second/OPENED.log` | `da89935633c188d429cee1562ffe2b1fe7aee7fa456e81b4da9f03a4475e9b26` |
| `a9b_encounter2/second/time.log` | `b0fdc1148600ddfd4eb8fee4c3cf9bfc5e63b047023ec9bff4005f778565e111` |
| `a9b_encounter2/DECIDED.md` | `3d88d5f93f7c1c31e20668ac0b8e5f5758c8aa52560505e05b6c45ccd5c4372f` |
| `a9b_encounter2/GATES.md` | `8889759418cb98b222ad3e62a8e9c4807ede69942885c8a4cfb577ad08a62a2d` |
| `a9b_encounter2/SECOND_READINGS.md` | `c4a83db288d2f9e02c45fd2f8f6f04951e998da089d6e75658beb729efd63bef` |
| `a9b_encounter2/same_starts.mjs` | `21407a615a89ac999af8a028bc1ef863bbf1590c179006933f057342ef21b3fe` |
| `a9b_encounter2/logs/same_starts.txt` | `c605ef45c794675b1a8b4b072f2d42c17d53bf61cc9968fa088e2afe82e01484` |
| `a9b_encounter2/after/none3.mjs` | `7eac9070db2cbf0c33da4d259c2922472939e612df2b85d439ea480da2d42ee9` |
| `a9b_encounter2/after/none3.txt` | `0d6ed22ba1396d204ddd5383cd9c274be48c7130c5ebe7febc5800eab6481a90` |
| `a9b_encounter2/after/cuts.mjs` | `61cf2e9f5f203e80b9500a7aad6f4b452a85d1b582f5635a13c426b72c805b9e` |
| `a9b_encounter2/after/cuts.txt` | `7524ecc65936b9953b0fce34f1a47322f0e4f4cb8e9b0b3316daca268188039a` |
| `a9b_encounter2/independent/third_simulation.txt` | `cc59993b15120ac71f5fd54556dd6f0299789fc463343204a4014bd6189e40a2` |

Taken as generated, not re-checked: the blind author's own statement of what it opened, its self-test and its second
construction (`a9b_encounter2/second/`); A9b-1's committed rows, which C-TWO ties to.
