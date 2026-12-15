# NU-DOSE-1 results under amendment 8: the frame's read at a third of the bit takes the third pattern with the read

Amendment `NU_DOSE1_AMEND8.md` (alone b70c9333; frozen 2b5cc8f0 after one review, `nu_dose1_amend8_review.txt`); host
stage `amend8` and driver `run8.sh` (c76f7106); logs `nu_dose1_run/logs_a8/`.

**WITH.** Seven gates green, each plant convicted; the replay at `h = 2/512` and `h/2` equal; the replay at `h_W` equal to
amendment 7's `-5.579014276e-6`; the stage read twice, the two logs equal byte for byte.

| point | `lambda` | `h` | `Delta_3` (hex) | bar `2 z_G` | class | `Delta_1` |
|---|---|---|---|---|---|---|
| T, a third of the turn | `1 - sqrt 3 / 2 = 0.1339746` | `0.0693365` | `-1.553700760e-6` (`beba11180d57c800`) | `8.9978e-14` | WITH | `+7.881885e-4` |
| W, a third of the overlap | `1/3` | `0.1823216` | `-5.579014276e-6` (`bed7666bc4514380`) | `9.6389e-14` | WITH | `+4.879304e-4` |
| beside, `3/16` | `0.1875` | `0.0984401` | `-3.119764315e-6` | `9.3885e-14` | WITH | `+7.523806e-4` |
| beside, `1/2` | `0.5` | `0.2876821` | `-3.447455443e-6` | `9.6557e-14` | WITH | `+2.538968e-4` |

The frame's read writes a third of the bit (the read acts once a frame; `RipplesWrite.thirds_make_beat`). In either
measure of a third, the walk takes more from the third orbit's member moving with the read: `s = 1`, the rule's
assignment, `12 + 6 sqrt 3` at the third, gap ratio `33.361` (`lean/CIRISHolon/NuThirdRead.lean`,
`third_read_table`). C1 holds at every point.
