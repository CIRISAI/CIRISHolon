# TF3-WALK-1 at spin-down, 2026-12-15

Gates run 3 is green and every plant convicts (`../GATES_run3.txt`, `2760c848`). The read is running unattended. This folder holds
copies of what it has written so far, with every scratch path replaced by `<SCRATCH>` and the worktree by `<WORKTREE>`:
- `chain.sh`, the driver: gates run 3, then read 1, then read 2, then the byte comparison;
- `chain.log`, the chain's markers;
- `gates3.log` and `read1.log`, the logs so far.

## What read 1 has printed so far

**The cell:** `a = 1.1100728`, `K = 2.8641866`, `M = 1.7078e16` GeV, `kappa = 0.039365`. `A_off = +1.2540163e-3`, which is
`+1.2540379e-3` per decay, and eta `6.1000e-10` at the record's `n'`.

| phi | R3 | tol | branch | eta at the record's `n'` |
|---|---|---|---|---|
| 0 | `-6.7723311e-2` | `1.1265e-3` | W-ERASED | `-4.13e-11` |
| pi/4 | `-2.5766483e-2` | `1.0960e-3` | W-ERASED | `-1.57e-11` |
| pi/2 | `-5.8946323e-4` | `1.1002e-3` | W-ZERO | `-3.6e-13` |

The three lines differ, so the branch for `phi` is **W-SPLIT**. The measured eta is `+6.1e-10`.

**The loop.**
- **phi = 0:** no root. `A_on < 0` at every walked point, from `n' = 256` up. The points below `n' = 256` have `c_N >= 1` and carry no
  root. The maximum of `a (d / eta) A / n'` over the scan is `-5.7e-11`.
- **phi = pi/4:** `A_on` is positive from `n' = 5.2e5` up. The largest `a (d / eta) A / n'` printed is `3.3e-4`, far below the `1` a
  root needs. The scan was running at `n' = 2^(62/2)` at spin-down.
- **phi = pi/2:** not reached.

## Where the chain writes, and how to tell it is done

- The reads land in `conformance/omega/tf3_walk1_runs/READ1.txt` and `READ2.txt`, each written when its pass ends.
- The chain is done when its log (`<SCRATCH>/tf3/chain.log`) has the line `CHAIN DONE`. Before that line it writes `READ1 EXIT <rc>`,
  `READ2 EXIT <rc>`, and then `READS BYTE-EQUAL` or `READS DIFFER`.
- A reboot clears the scratch folder and stops the chain. To make the read again: run gates run 3's job and then the `read` stage
  twice, as `chain.sh` does, through the scheduler. The binaries are in the lane's target `tgt-lane-w`: build the example `tf3` and
  `wframes`. The certified base kernel comes from `git show 95270a45:engine/kernel/kernel.wasm`.

## Owed when the chain is done

Commit `READ1.txt` and `READ2.txt` with the byte comparison. Then write `conformance/omega/TF3_WALK1_RESULTS.md`. It leads with the
excess against the measured one and the loop's branch per line (L-SPLIT where the lines differ). It records every branch and every
beside row, every gate and plant, and a "Prior art and convergent findings" section:
- the `PRIOR_ART.md` pass;
- Nardi, Nir, Racker and Roulet, hep-ph/0512052, Eq. 23 (opened: above `1e14 GeV (0.1 eV / m~1)^2`, off-shell exchange gives an
  exponentially suppressed excess);
- BDP hep-ph/0401240, Plümacher hep-ph/9604229, BCST hep-ph/9911315, and EGNN hep-ph/0612187.

Then give the campaign 121 line.
