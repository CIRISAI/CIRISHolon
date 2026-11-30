# VACUUM-GAP-1 results: the lattice chain's "massless" gap excess is its hidden mass, and the chain at μ = −¼ is massless: its gap converges on 1/√π

All four stakes MET, branch (a). **Convergent finding:** the mass shift (`m_lat = m − g²a/8`, arXiv 2206.05308) and the mass-perturbation formula belong to Dempsey, Klebanov, Pufu and Zan (the formula to Coleman, Jackiw and Susskind with Adam's second order); this is their result, blind-confirmed here at two new couplings (`x = 7`, `12.25`) on an open chain, with one new arm (`μ = −¼`). Instrument commit `e5c5177`, clean tree.
Engine line (`vacuum_gap1 verdict`, instrument commit `e5c5177`, clean tree; `vacuum_gap1/rust_runs/staked_verdict.log`):


```
vacuum_gap1 mode=verdict S1=Met S2a=Met S2b=Met SD=Met D=0.084130 rerun=[] branch=a
```

On this open chain the `μ = 0` chain's excess over the `μ = −¼` chain at `x = 7` is `D = 0.084130`, against the frozen
prediction `0.0845734` from the hidden mass `1/(8√7)` through the mass-perturbation formula (bar `0.082073 – 0.087073`; the miss is
`−0.00044`, `0.52 %` of `D`). The `μ = −¼` chain sits at `1/√π` to `0.19 %` at `x = 7` and `0.10 %` at `x = 12.25` (bar `1.5 %`).
Every reading was valid at its first run, so no re-run was demanded.

| stake | reading (`M_∞/g`) | frozen prediction | miss | bar | verdict |
|---|---|---|---|---|---|
| S1, `x = 7`, `μ = 0` | `0.647223` | `0.648763` | `−0.237 %` | `1.0 %` (`0.64227 – 0.65525`) | MET |
| S2a, `x = 7`, `μ = −¼` | `0.563094` | `0.564190` | `−0.194 %` | `1.5 %` (`0.55573 – 0.57265`) | MET |
| S2b, `x = 12.25`, `μ = −¼` | `0.563638` | `0.564190` | `−0.098 %` | `1.5 %` | MET |
| SD, `x = 7` | `D = 0.084130` | `0.0845734` | `−0.00044` (`−0.52 %`) | `±0.0025` | MET |

Validity (the engine's arm lines): leave-one-out `1.26 × 10⁻⁴`, `1.45 × 10⁻⁴`, `1.29 × 10⁻⁴` (bar `4 × 10⁻⁴`); `c/c_box = 0.904, 0.912, 0.929`
(window `[0.6, 1.2]`); `χ = 32` against `48` at the largest size `1.6 × 10⁻⁶`, `2.1 × 10⁻⁶`, `2.1 × 10⁻⁵` (bar `1 × 10⁻⁴`); every point converged,
`|overlap| ≤ 2 × 10⁻⁸`, `disc1 ≤ 4.4 × 10⁻⁸`, `last_dE1 ≤ 2 × 10⁻¹¹`.

The unstaked expectations typed in §6 also held: the unshifted chain `0.2 %` below the formula (expected `0.2 – 0.5 %`, `0.6455 – 0.6475`), the
massless chain `0.19 %` below `1/√π` (expected about `0.23 %` at `x = 7`, `0.13 %` at `12.25`). SD missed by `4.4 × 10⁻⁴`, against `1 × 10⁻⁴` at the `x = 49` plants and a bar of `2.5 × 10⁻³`.

Raw gap lines: `vacuum_gap1/rust_runs/staked_runs.log` (every line through the guard, `grace-sched` at normal priority, and cargo, one at a time; longest run
`121 s`, the `χ = 48`, `N = 126` check; no waits beyond a few minutes). The arms handed to `verdict` are the three points per stake with their
`conv`, `overlap`, `disc1`, `last_dE1` fields and the `χ` difference, taken from that log by shell.

## What the branch licenses (§8 (a), exactly)

On this open chain at `x = 7` and `12.25` the `μ = 0` chain's excess over the `μ = −¼` chain is, to `3 %` of the excess, the mass-perturbation
response to the hidden mass `1/(8√x)`, and the `μ = −¼` chain sits at `1/√π` to `1.5 %` (`10 %` of the excess). Not licensed: anything in three
dimensions, baryons or the real universe; chirality (vector-like model); screening (S3 was deferred and not run); a separate test of the
second-order term (`0.5 %` of `D`); a discovery (the shift is Dempsey, Klebanov, Pufu and Zan's, the formula is textbook; this is a reproduction on
this instrument with the `μ = −¼` arm and the pairing, credited in §1).

## Provenance

Frozen draft `e5c5177`; plants `P12 FIRE`, `P3 FIRE` in `vacuum_gap1/rust_runs/plants_verdict.log`; nothing in the frozen file was changed; no run outside §7's list
was made; no Python.
