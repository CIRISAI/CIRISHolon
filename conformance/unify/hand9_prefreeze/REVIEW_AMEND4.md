COMMIT AFTER FIXES

## Does it change any criterion?

Yes, one bar: G-Z7 at this read's steps goes from `1e-10` to `4e-10`, after it read red at `1.012e-10`; the text says so (L4, L51, L71)
and derives it, but the title does not say it. Two smaller changes are not said, and neither loosens a gate: amendment 2's rule that no
stencil may straddle the point's branch is set aside for this gate's doubled lines (finding 4), and P-Z7b gets a number it did not have
(finding 9). Section 4 touches no clause of the frozen texts.

`L` is a line of the draft unless a file is named. Paths without a leading `/` are in this repository.

## Findings

1. **Blocking. L1, L3-5: a bar changed after a look, and the title and the route do not say so.** `PROCESS.md` L76-78: if an amendment
   changes a bar, "its title says so and it goes to the research lead". L133-135 keeps "a bar changed after a look" outside the standing
   approval. The word quoted in `HAND9_AMEND3.md` L4-5 was for the new layout. The precedent is
   `conformance/water_observatory/WATER_WALK1_AMEND1.md` L5-6 and L94-104: it said so, was committed, read independently, then ruled on,
   with no staked read before the ruling.
   *Fix:* title "HAND-9 amendment 4, which changes a bar: G-Z7 at this read's step, `1e-10` to `4e-10`", and after L5: "This is a changed
   criterion, made after the gate read red. It goes to the research lead, and no line of the read is made before the lead's word."
2. **Fix. `known_new.mjs` L88-98: `z7` reads green on wrong pairs.** The forward line against itself reads `0.000e+0 ... green`, exit 0, at
   both steps. So do F0 at `0.95` and F5 against themselves, printed as "on the test layout" against `4e-10`. On the right pairs it judges
   what the clause says, and its numbers are the certified reader's. Swapped, mixed-step, `x 4` and `x 1/2` pairs are refused.
   `gate_new.sh` L107-110 names the right files, and the certified `gz7` (`hand6_read.rs` L83-89) checks nothing, so no reading so far is
   in doubt.
   *Fix,* two lines after L92. Tried on the label fields alone, they pass the four right pairs and refuse the six wrong ones:

       if (f.form !== '9' || f.lam !== '1' || f.layout !== '9b365b3e2743c985' || f.order !== '2' || f.nr !== '24' || f.nc !== '24' || f.np !== '48') throw new Error('not the test layout\'s forward line');
       if (r.mirror !== '1' || (r.plants !== '16' && r.plants !== '32')) throw new Error('not the reversed carrier or a plant of it');

3. **Fix. L14: "was tried whole" was written before the trial ended, and the trial needed a change the draft does not name.** Its last line
   was made at 08:50:30 (the draft is of 08:43:46), and the reader then stopped at its list check, because the driver prints no `form=` on
   form 0. One line of that check was changed in the scratch copy
   (a scratch copy of `gate_hand9_known.mjs` L67), and at 08:51:42 the reader ran to its end. It read
   `NOT READ`, with G-Z2 (iii), G-Z3 and G-Z5 RED without a plant, so it shows the script's path and says nothing of P-Z2b, P-Z3 and P-Z5c.
   The layouts are the repository's T, U, RF0, RF5 and RU by sha256, not "of its own". `known_new.mjs` L67 lacks the changed line.
   *Fix:* carry the line into `known_new.mjs` and write: "The read's script was run to its end on F0 at `lambda = 1`, a carrier the record
   holds, on the gates' coarse layouts, where it reads no outcome. Its list check had refused F0's lines, whose form the driver does
   not print; one line now allows them, and `f = 9` is checked as before."
4. **Fix. L55-57: "The stake's clause stands as it was written, at the step it was written for" overstates.** The bar and the cap are the
   stake's. The layout and the whole carrier are amendment 3's. The stake has every stencil point on the series side (`HAND6_STAKE.md`
   L118-120), and `HAND9_AMEND2.md` item 6 says "no stencil may straddle it" (L111) and caps `f = 9` at `2^-11` (L113). The doubled lines
   may cross it. The draft gives that fact but not that a rule is set aside. This makes the first clause harder to meet, not easier.
   *Fix:* "The stake's bar stands at the stake's cap. Item 6's rule that no stencil may straddle the branch holds for every line of the
   read and is set aside for this gate's doubled lines alone."
5. **Fix. L19-20: "the layout goes to itself when the sign of every place is changed" is false of the test layout.** Its first cells are
   moved by `pi/6`, and none of its 1,593 boxes goes to a box. It is true of HAND-6's grid and of the ball. The conclusion stands.
   *Fix:* "the reversed line is taken at every box's place with its sign changed, at the same weight and step, and the ball's rule goes
   to itself".
6. **Fix. Section 1 does not say that the new clause's outcome is known.** All four differences were read by 08:42:38, before the text. Both
   whole-carrier readings are green under the new bars; only the plants at doubled steps are unread.
   *Fix,* after L13: "The four differences of section 2 were read before this text, so both readings of the new clause are known to be
   green. Its plants at doubled steps are not read."
7. **Fix. L9: "Every gate of amendment 3 with its plants" is too wide.** G-Z3, G-Z5's link clause, G-Z2 (iii), outcome 2's test, G-Z6,
   G-W5's electron clause and the list check, with P-Z3, P-Z5c, P-Z2b, P-Z9, P-Z6, P-E and P-L, wait for the read's lines.
   *Fix:* "Every gate of amendment 3 that comes before the read, with its plants". (G-KA's last line ended at 08:44:14, green.)
8. **Fix. L30: the `15` is not the ratio of `sum w^2 / h^4`** but of its root; the sum grows `16 x 223` times. *Fix:* "(the root of
   `sum w^2 / h^4`)".
9. **Note. L53: `1e-3` is P-Z7's bar in the stake (`HAND6_STAKE.md` L239); amendment 3 gave P-Z7b no number.** It tightens what counts as
   caught. *Fix:* add "P-Z7b takes the same number; amendment 3 gave it none."
10. **Note. L42-43 leave out the branch.** *Fix:* add "No stencil reaches the point's branch at `x 1` and `x 1/2`, where the lines differ most."
11. **Note. L64-66: the 16-file comparison has no stored output.** `amend3/k0_pins.txt` still holds the old check's RED, and
    `hand9_runs/amend3/` is in no commit. *Fix:* keep the output of `gate_new.sh`'s `k0_pins`, and commit the records before the amendment.
12. **Note. L75-76: "on the mode's own line" names nothing `z7` reads.** *Fix:* "on `delta_gamma`".

## What holds

- **The identity, at every step.** The stencil is even in `q` (`engine/kernel/hand6_drive.mjs` L55-60). `--mirror` changes the sign of each
  box's places (L104; twin L187), and the step and weight are even in `k`. The reversed mass is `m(-k)` (`kept9.rs` L23-25).
- **`1/h^2`.** The weights' sizes sum to `16 + 16 + 1 + 1 + 30 = 64` over `6 h^2`. My own decode of the test layout gives `scale.mjs`'s sum.
  Doubled, its sum is `2.601e8`, the stake's grid's own, so `1e-10` means the same there for errors one way and is stricter for random ones.
- **The size (my estimate).** With the stencils' and pairs' weights, `1.1e-15` a point at random over the places gives `1.012e-10`. The
  record's largest misses of this identity at a point are `1.2e-14` (`HAND9_AMEND3.md` L207) and `8.67e-14` (`amend3/w.txt` L11).
- **Not the branch of `phi1`.** At `x 1` and `x 1/2`, where the lines differ most, no stencil reaches `1e-3` (`5.327e-4`, `HAND9_AMEND2.md`
  L115). At `x 2` and `x 4` the direct side's larger rounding (`SPEC_HAND8_MASS_AMEND2.md` L10-12) can only add.
- **Not a real difference.** One that grows as `1/h^2` needs the two points to part between `q = 0` and `q != 0`, and both carriers run one
  code path with no case for `q = 0` (`hand5.rs` L361). A constant one would show at `x 4`, which reads `1.220e-11`.
- **The bar is derived.** `4e-10` is the stake's bar times the square of the two caps' ratio, both fixed before the gate was read, and the
  smaller of the two scalings (at random, `5.971e-9`). The stake gives its `1e-10` no derivation; the draft carries it and claims no more.
- **The gate still convicts.** The new bar lets through only a difference above `1e-10` at the read's steps that falls to `1e-10` or less when
  they are doubled, at most `2e-5` of `b`. Both plants stand `1e9` times above it. A fault both lines share was never this gate's to see.
- **Section 4.** I searched the stake, amendments 1 to 3, their reviews, the HAND-5, 6 and 8 texts and the specifications. None asks that the
  pins equal the record's. G-K0 (`HAND9_STAKE.md` L145-148) is kernel against referee: `k0.txt` PASS, `k0_spheres.txt` GREEN.

## Numbers checked

- `1.012e-10`, `4.851e-1`, `5.486e-1`: `amend3/z7.txt`, `z7_pz7.txt`, `z7_pz7b.txt`, and again through `z7`.
- The table: `z7/out.txt`; `x 1` and `x 2` again through `z7`; the carried bars by hand. `51` is `51.5`; times `h^2` the spread is `1.93`.
- `1.07e-11`: `HAND6_RESULTS.md` L67. `3.0e-13`, `2.7e-12`: `HAND8_RESULTS.md` L74.
- `1e-10`, the cap `2^-10`, `1e-3`: `HAND6_STAKE.md` L192, L129, L239. `2^-11`, `1.065e-3`: `HAND9_AMEND2.md` L112-113.
- `2.601e8`, `1.041e9`, `4.000`, `15` (`14.93`): `scale.mjs`. A twentieth: `12,744` of `262,144` places.
- `1.2` per cent, `1/50,000`, `64/(6 h^2)`: by hand. One of 17, and 16 + 1 files: `k0_pins.txt`, `gate_hand9_k0.sh` L23-32.
- The electron's sha256 `4e659422`: `k0.txt` L19 and `gk0_wasm.txt` L28. `cos`, `sin`, `cbrt`: `hand9_pins.rs` L38, L61.
- The five commits: `git log`. Every verdict file in `amend3/` but `z7.txt` and `k0_pins.txt` reads as wanted.
- "No line of the read is made": no file carries a computed line on A, B, E or E'.

Not checked: the 16 light files byte for byte (not rerun), and that the bits shown on the screen were not turned into numbers (L13).
Read: the draft (sha256 `dfe4948a`), `known_new.mjs` (`404145e5`), `gate_new.sh` of 08:44:26. I decoded no `_bits` field by itself.
