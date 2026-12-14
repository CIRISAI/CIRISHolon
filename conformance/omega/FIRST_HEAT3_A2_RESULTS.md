# FIRST-HEAT-3 A2 results: the walk started at its own first frame gives the record's excess on the kernel; A-HOT-OWED at a = 1, A-OVERFULL at a = 3.53

Stake `FIRST_HEAT3_STAKE.md` (frozen `9889dcef`), amendment 1 (lane W binds G-A and A2), and `engine/kernel/SPEC_S1X_AMEND8_A2.md`
(`1ed8278e`, committed alone: FIRST-HEAT-2's A2 builder into frozen crate 4, its table modes, its XW2 (b) row). Instrument committed
before the gates: crate 4's `x_heat2.rs` (`first_heat2_a2.rs`'s spans verbatim at `d61f627e`), `wframes` modes `a2cell`, `a2grid`,
`a2zfirst`, host `engine/kernel/gate_w/fh3_a2.mjs`, at `48e8e67e`; kernel `2275b5d1...` (lane W's functions unchanged from the
certified `488faa8a...`, B3's XT0). Records: `conformance/omega/first_heat3_run/a2/`.

## The finding

**On lane W's kernel, the record's walk started at the walk's own first frame leaves the record's excess.** At `a = 1` the start
`z_s = 0.01089717` gives `A = +1.1526444e-3` against `+1.1526611e-3` from `Z0`, apart by `1.4488e-5` against the stake's bar
`e(A(z_s)) + e(A(Z0)) = 1.0434e-3`. At the measured width `a = 3.53` the start `z_s = 0.00701489`, below the record's grid on its
extension at the record's step, gives `+2.7845896e-3` against `+2.7844839e-3`, apart by `3.7960e-5` against `1.0128e-3`. **A2
holds at both widths**, 72 and 27 times inside the walk's own Richardson error, with the kernel's nets and `A` equal to the referee's
in kernel mode in every bit, and the Richardson rule met at both starts (orders `1.0010` to `1.0011`, `e` `5.0e-4` to `5.2e-4`).

| width | A2 | B (`FIRST_HEAT3_B3_RESULTS.md`) | branch |
|---|---|---|---|
| `a = 1` | holds, `1.4488e-5` against `1.0434e-3` | B-HOT-QUIET | **A-HOT-OWED** |
| `a = 3.53` | holds, `3.7960e-5` against `1.0128e-3` | B-OVERFULL | **A-OVERFULL** |

Both are the stake's predictions. In the stake's words: A-HOT-OWED, "the start is the first frame; the CMB scalars (`A_s`, `n_s`,
phase coherence, adiabaticity, isotropy) are owed by the initial state, campaign 58 ... Its gravitational waves are below the bound
by seventy orders"; A-OVERFULL, "the start's walk number is printed; the first frame as built overfills the record's capacity at this
width, so the start is owed with the history". A-NOT-READ, A-DIFFERS, A-ACCEL and A-LOUD fired at neither width. The kernel's
numbers equal FIRST-HEAT-2's A2 read of 2026-12-07 (the frozen instrument's platform arithmetic) in every printed figure: the walk's
first frame is the record's thermal start, now on the kernel.

The read was made twice in order (tables built, kernel, referee, into two scratch directories): `A2_READ1.txt` and `A2_READ2.txt`
are byte-identical (`d968959b...`).

## Gates (`A2_GATES.txt`), all green, every plant convicted

| gate | result |
|---|---|
| XW2 (0) | 17 `DIGESTS` rows, the five new `x_heat2.rs` spans among them, equal to `git show`; plant (one byte of `x_heat2.rs`) convicts |
| G-A on the builder, rows 1 to 4 | tables at `Z0` on the grid extended to `z_first(3.53)` (327 points prepended), byte-identical to `wframes cell`'s at `Z0`; kernel = referee in kernel mode; `A_th = +1.1526611e-3`, `+2.7844839e-3` with the frozen instrument's bits; `|A_kernel - A_platform| = 0`; orders `1.0011`, `1.0010` |
| G-A plants | `N_i = 0` at `Z0`: `-2.7193110e-3`, `-6.4239781e-3` (`5.8e4`, `1.4e5` of the bar); ladder built at 256: order `1.5011` |
| G-A2x | record points kept bit for bit, worst step deviation `9.7e-13`, the grid reaches below `z_first`; plant (twice the step): deviation `1.0` |
| XW2 (b) | the referee in platform mode reprints `RUN_a2.txt`'s eleven A2 figures per width, every one equal, the instrument's bits equal |

## Owed

The scalar sector the first frame owes (campaign 58); at the measured width, a first frame that fits the record's capacity (a new
stake: B-OVERFULL at `4.987`); what fills the heavy states at the first frame, frame by frame (campaign 119); the device step of
lane W's A2 cell (lane W's device tier is certified; this read is on the kernel).
