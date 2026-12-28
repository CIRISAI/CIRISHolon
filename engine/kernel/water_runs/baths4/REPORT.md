# Line bath four (machine 32): the baths' draw stands in the middle of the move (S5g, fourth edition)

The task is `engine/kernel/water_runs/notes/BATHS2.md`. A line is a result as it stands. The machine is x86-64 Linux
with 4 cores, Node 22, wasm-tools 1.264.0.

## The module

| edition | `kernel_s5g.wasm`, sha256 | bytes |
|---|---|---|
| 3b, the start | `a29303dca3890320859f57f627a683eb2bb73e21ec525fe2d05829174346f68e` | 1,819,023 |
| fourth (B8'') | `315221ec2f2fcb800d3206a2c657de9526f83b40f086327a21bd24ed559ecc2b` | 1,819,241 |

- The referee is `Mirror::drift` in `water5.rs`, and `Mirror::g_mid` and `g_bath` in `water5/spread5g.rs`. The module
  is `$m_drift` in `src_s5g/99_water5.wat`, and `$g_mid` and `$g_bath` in `9z_spread5.wat`.
- A host changes nothing: `g_noise`, `--bath` and `g_read` are as they were. `g_read(5..12)` holds the mean of a
  kind's heats before the draw and after it.
- The referee's test passes 6 of 6 on the pins of this edition.

## The tests

| test | bar | reading | |
|---|---|---|---|
| N0 | by bits, every record | the second edition's 288 records of six scripts by bits | met |
| N1 | by bits | 85 records of the script `noise` by bits at the module's first run; 2,160 baths' draws are their keys' | met |
| N2 heats | each within 1.5 K of 300 K | 300.54, 303.03, 300.18, 301.37 K | **missed** |
| N2 fourth moments | 3 within 3 errors | 2.990 ± 0.012, 3.007 ± 0.022, 3.002 ± 0.017, 3.031 ± 0.018 | met |
| N3 | `BATHS2.md` | the walks are under way | |
| N4, the gate's own walk | each heat within 1 K of 300 K | 300.18, 299.96, 299.85, 299.95 K | met |
| N5 | at most 1.10 | not read yet | |
| N6 | 1 within 1e-9 | 1 within 2.3e-15 at the nine points; the draw at the step's end reads the note's table | met |

## Choices made in the build, each for the leading session to overrule

1. A draw's key holds the number of the step under way, `steps5 + 1` in the middle of the move. It is the number that
   the third edition's draw had, so no key moves.
2. The travel's mean is taken off by the bench's hold after the step, as in every edition, where the drift is held.
3. A kind whose rate is zero beside one whose rate is not has its factor in the middle too.
4. The potential plus the mean kinetic energy, and the host's "places at" that reads it, take the velocities before
   and after the draw. The places' own heat is the bath's by `Bath.lean`, and "places at" is no reading of it here.
