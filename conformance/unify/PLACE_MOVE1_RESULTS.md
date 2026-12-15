# PLACE-MOVE-1 results: the hop off three moves the read's place one class, at `n = 1 / (2 eps)` frames

2026-12-14. Stake `PLACE_MOVE1_STAKE.md` (frozen at a2b2fa82, recorded at d2580a4d), amendments 1 to 5, each committed alone
before the run it governs. Instrument: lane R's certified kernel (`break_rank_one1_run/tools/kernel.wasm`, `6e83934a`) through
campaign 131's `B` request with the class's two sectors (`engine/kernel/SPEC_PLACE_MOVE1.md` with amendment 1, branch
`kernel/s1x-place-move1`, stage `br3ref cw`), the referee `br1ref answer kernel`. Logs in `place_move1_run/logs/`.

## The finding

**MOVE-AT-n at all three strengths.** On BREAK-RANK-ONE-3's carrier with the read on (`h = 2/512`, as frozen), a thing that
starts on the read's class moves to another class, on all 432 split modes at every strength:

| strength `eps` | branch | `n` (median over the 378 at `2 π eps`) | `c`, the old class's share there | classes moved to (1 / 2) |
|---|---|---|---|---|
| `X_0 / 2 = 0.010685` | **MOVE-AT-n** | `48` frames (all 378 at 48) | `1.153e-3` | 189 / 189 |
| `X_0 = 0.021370` | **MOVE-AT-n** | `24` frames (all 378 at 24) | `1.044e-3` | 189 / 189 |
| `2 X_0 = 0.042740` | **MOVE-AT-n** | `13.5` frames (126 at 12, 252 folded at 15 to 21) | `5.030e-2` | 189 / 189 |

Each move is off colour's class, `0 -> 1` or `0 -> 2` by the sign of the split, with real `c = 0` on the record's object at the
move itself (`PlaceMove.place_move_is_c_zero`, `real_class_axes`); `c` here is the old class's weight at the whole beat nearest
it. **The law:** `n eps = 0.5129` exactly at `X_0 / 2` and `X_0` (`ν = -1` there, as on paper); over the three strengths
`ν = -0.915` (residuals `0.020`, `-0.039`, `0.020`), the fold at `2 X_0` (amendment 2) moving 252 of the 378 off the line.

## Beside, deciding nothing

- **The 54 at `6 π eps`:** `15`, `12` (folded), `6` frames; `c = 2.23e-3`, `1.11e-1`, `1.12e-1`.
- **The unread forecast from the referee's phases:** `48`, `24`, `12` frames on the unfolded, `c = 9.39e-4`; at `2 X_0` the 252
  folded `16.5` frames, `c = 1.06e-1`. The read adds about `1e-4` to `c`.
- **The read's leak** on the 864 unsplit modes (amendment 3): at the move frame, median `9.6e-7`, `8.8e-7`, `2.5e-6`, largest
  `2.2e-5`, `4.4e-5`, `9.7e-5`; to `T`, largest `8.534e-5`, `3.451e-4`, `1.222e-3` (`eps^2`, a factor `4.04`, `3.54` a doubling);
  at `h = 0` the same modes keep the classes to `3.4e-15`. Against the ripples' bound `5.96e-3`.
- **The band-+ copies' total at the move frame** (amendment 5): `0.9932`, `0.9964`, `0.9983`; `c` divided by it `1.161e-3`,
  `1.048e-3`, `7.05e-2` (median of `w_0` at the beat `n / 3`).
- **Site and sector classes** (amendment 5, read off): the 378 cross `1/2` at the same beat for both on 378, 378 and 162; the
  largest beat-by-beat difference over the 432 is `3.5e-14`, `4.33e-1`, `4.44e-1`.
- **The other moves** (from `B_1` and `B_2`): the same `n` at each strength, `c` from `9.2e-4` to `9.4e-4` at the two smaller,
  `5.02e-2` at `2 X_0`; `1 -> 2` (Hermitian `c = 0` only) and `1 -> 0` on 189 modes each, `2 -> 0` and `2 -> 1` likewise.
- **The whole-hop finding** (amendment 5): at `eps = 1` the walk carries half the weight off the six copies (`0.500000000000`);
  site and sector weights move alike in ninths on 972 modes (2/9 on 612, 1/9 on 360); 108 modes stay still.

## What the ripples ask, arithmetic on the read

With `n eps = 0.5129` (`ν = -1`), the ripples' `n_ask = 4.280e4` frames asks `eps = 1.198e-5`, `X_0 / 1783`; with the
radiation era's age, `n_ask = 2.14e4` asks `eps = 2.397e-5`, `X_0 / 892`. By the fitted `ν = -0.915` the two ask
`6.24e-6` and `1.33e-5`. The hand's size `X_0 = 0.0214` moves the place at `24` frames. No bar.

## Gates and plants

| gate | result | plant | result |
|---|---|---|---|
| G-ZERO | the record's `1.194707e-1` within `5e-8` on 1,296 modes | P1, the diluted read | convicted |
| G-LINE (amendment 2) | departure `2.6e-14`, `2.0e-14`, `2.6e-14` against `6.4e-14`; 378 and 54 at each | P-LINE | convicted |
| G-BITS | 96 of 96 series bit for bit at each strength | P-BITS | convicted at each strength |
| G-STILL (i) | kernel against referee at `eps = 0`, largest `0` | P-HAND | convicted (`9.99e-1`) |
| G-STILL (ii) (amendment 3, `h = 0`) | largest `3.4e-15` on the 864 unsplit modes | — | — |
| G-COPIES (amendment 5, `h = 0`) | largest `3.6e-14` off `1` on 1,296 modes | the `eps = 1` carrier | convicted (`5.0e-1`) |

P-THREE's conviction stands as recorded (amendments 1 to 4; its clause struck by amendment 5).

## Departures

1. **The data directory.** The first drive wrote under `target-h8/pm1data`; it was stopped during G-ZERO's first lane, before any
   staked request, its files moved to `/home/emoore/CIRISHolon/.claude/data-pm1`, and the drive restarted from the top there
   (the directory is the drive's argument; the script did not change for it).
2. **G-LINE's form** (amendment 2): the band-+ phases fold at `0`; the gate tests the folded line at the same bar.
3. **The still place** (amendments 1, 3, 4, 5): (ii) reads the other classes' weight at `h = 0`; (iii)'s whole-hop control
   was struck as a finding, G-COPIES in its place. At `eps = 1` and `1 + 1e-3` the kernel refuses to build the carrier
   (`mr1_run: 0 of 3240` and `0 of 3888 records answered`, `sxr_block refused`); those tables were answered by the referee in
   kernel mode, which G-BITS shows bit for bit with the kernel where both answer. A first `W1.tab` and `WP.tab` were never
   written, and the check that read them failed on a missing file.
4. **Reruns.** Each rerun kept the green stages before it (`PM1_KEEP_ZERO`, `PM1_FROM=still`); the logs of the stopped runs
   are kept as they came (`logs/run1_gline_red`, `logs/run2_gstill_red`).
5. **The fold count** beside G-LINE was corrected in the host after the run-2 gate lines were logged (96278fb8); the verdicts did
   not change.

## What the outcome states

The hop off three half-cells at the hand's size moves the read's place one class in `24` frames, `n = 1 / (2 eps)` frames on
the 378 modes at `2 π eps`, with the old class's share `1.0e-3` at the whole beat nearest the move. The ripples' size asks
the same move at `4.28e4` frames, which the law gives at `eps = 1.2e-5`. Owed, as runs of their own: the hop's size from the walk
(44, 133); the move's epoch against the first frame (117); the light families' masses from the same move (131). No row of the
fair table moves by this read.

misfits: M-REGIME (every number's regime stated: V-C at `L = 12`, the read at `h = 2/512` once a beat, 64 beats, the three
strengths), M-VERDICT-DROPS-A-STAKE (every branch and the struck control recorded with its numbers)

witness: `CIRISHolon.PlaceMove.place_move_is_c_zero`, `CIRISHolon.PlaceMove.real_class_axes`, `CIRISHolon.SixCopies.class_is_two_sectors`
