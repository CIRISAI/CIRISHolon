# CIRISHolon

**A decentralized physics and graphics unified engine, designed for
scalability and performance — from WASM in a browser up through large
clusters — in which every level of detail is a certified view of the level
below.**

One recursive object — the holon — carries every tier: bit-exact classical
and quantum simulation at the bottom (measured against the field's own
tools; see `conformance/BENCHMARKS.md`), matter and graphics tiers above,
one merge law and one transport square binding them, and the same
deterministic, auditable results at every scale from a browser tab to a
thousand-shard mesh. The tier ladder, its referees, and its benchmark
targets live in `TIERS.md`.

## What that means, concretely

The engine's unit is the **holon**: a component that is simultaneously a
whole (it runs its own dynamics) and a part (it is a coarse reading of finer
holons). A **tier** — grain, sandbox, landscape, up the ladder — is not a
separately-authored physics module. It is a *view* `v` of the tier below,
and it is admitted into the engine only when its square commutes: some
update `h` on the coarse readings reproduces what the fine dynamics `T`
does, `v ∘ T = h ∘ v`, within a stated budget. That property is called
**Closed**, it is defined in `lean/CIRISHolon/Object.lean`, and it is the
acceptance criterion for every tier boundary, level-of-detail scheme, and
chart in this engine.

The payoff is engineering, not philosophy:

- **Scaling is correct by construction.** A tier that passes its closure
  gate may be run *in place of* the tier below it. *(CORRECTION 2026-11-15:
  closure alone does not license this. A closed view the level above does not carry
  is a sector, not a tier: `OBJECT.md`, corrections of 2026-09-25 and 2026-11-15. A
  generated scene, which has no motion to close over, is certified differently:
  `OBJECT.md` "The scene certificate".)* The budget for the
  approximation (`K ≤ 1` non-expansiveness) is tested, not assumed.
- **Failures are certificates, not mysteries.** When a coarse view is wrong,
  it is wrong in exactly one way: two fine states the view cannot tell apart
  that evolve to readings it can. The conformance harness hunts those
  witness pairs directly (`nonfactoring_iff_not_closed`).
- **Charts carry their condition numbers.** A near-cancelling aggregate
  (e.g. net momentum of a settled region) amplifies noise by the inverse of
  its coherence — exactly, provably. Such quantities are never exposed as
  engine state without their conditioning declared.
- **Maintenance is priced, never tuned.** Refresh/decay budgets follow a
  closed-form law (`Ginf`, `Wstar`): choose a retention target, the dose is
  computed.
- **The quantum boundary is honest.** The classical engine is the diagonal
  retract of a quantum carrier; classical circuits run at mesh cost,
  stabilizer circuits in a closed tableau view, and past the point where
  coherence makes closure impossible (a theorem, not a policy) the engine
  spends known-exponential resources, delegates to hardware, or **refuses
  by name**. The QASM conformance target exercises exactly this boundary.

## One predicate, three phases of coordination

In `lean/CIRISHolon/Object.lean`, both **closure** (`Closed v T ≔ Factors v (v ∘ T)`)
and **consumer selection** (`Carried w s q ≔ ¬ Factors w q ∧ Factors (w × s) q`)
collapse into a single primitive, `Factors v q ≔ ∃ h, q = h ∘ v`, whose failure is a
witness pair (`nonfactoring_iff_not_factors`). Applying that one predicate recursively
yields a **machine-checked three-phase map of coordination** (zero `sorry`):

1. **Phase I — Equilibrium / conservation-closed (`phase_I_not_carried_of_factors`):**
   When baseline `w` already factors the consumer target `q`, no additional sector `s`
   is carried — even if `s` is self-closed (e.g., equilibrium water's H-bond network,
   `Δ = 0`; homogeneous Gray–Scott control `R0'`, `0/6`).
2. **Phase II — Within-system autonomous core (`phase_II_within_system_core`):**
   When a family of internal consumers `q j` all factor through a shared system
   bottleneck `c` and `(w, s*)` factors `c`, `s*` is simultaneously carried by every
   internal consumer that `w` fails to close (e.g., driven 2D Gray–Scott `ACD-1`, `4/4`
   MET on fresh seed: `86.9%` conserved-balance defect cut, `6/6` consumer core, blind
   zero-consumer `s*` predicting `5/6` unseen consumers).
3. **Phase III — Cross-system symmetry wall (`phase_III_symmetry_transfers_carried`,
   `phase_III_consumer_blind_impossibility`):**
   Across a symmetry-preserving interface (`σ` preserving `w` and swapping `s₁ ↔ s₂`),
   consumer-blind selection is provably impossible: which channel is carried depends on
   the downstream consumer's symmetry (e.g., NASA OMNI-2 Solar Wind → Earth `ACD-2`
   2023 + blind 2024: non-conserved reconnection beats conservation `+23–25%` with
   `0.000%` on negative control `F10.7`, all `4/4` Earth magnetometer networks
   automatically discover half-wave reconnection `['Bz_gsm', 'E_y', 'abs(Bz_gsm)']`,
   while upstream blind ranking cannot infer Earth's dipole gate without the consumer).

In engineering, the same recursive contract unifies QVM multi-view dispatch
(`Tableau`, `PauliProp`, `MPS`, `Sum`, `Dense` with price-gated probing, constructive
witness reuse, 3-way cross-view certification above `n > 20`, and explicit shared-seam
gates), `holon-render`, `CEWP`, `CEWPOS`, and `CIRISKernel`.

## Repository layout

- `lean/` — the object: the engine's contract as machine-checked theorems,
  verified under Lean 4 / Mathlib (toolchain and revision pinned).
  `Object.lean` (the question, conditioning, rent, the diagonal and its
  wall), `Tiers.lean` (stacking algebra), `Tier.lean` (the certified
  boundary as a bundle), `Transport.lean` (re-rooting and the certificate
  fence), `Mixing.lean` (why stochastic tiers self-heal and deterministic
  ones never do), `Budget.lean` (error composition; the K ≤ 1 linear
  budget), `Stabilizer.lean` (the Clifford stratum's closure kernel and the
  magic wall).
- `OBJECT.md` — the contract in prose: definitions, design rules, and the
  conformance obligations every tier owes.
- `LESSONS.md` — binding design rules distilled from the predecessor
  sandbox's measured failures. Read before writing any tier.
- `conformance/` — the acceptance battery, transplanted with its bands.
- `engine/` — the predecessor crates, grandfathered (see `engine/ENGINE.md`):
  working and gated by their own CI script, not yet certified tier by tier;
  any crate touched enters the battery at that touch.

## License and ethical use

CIRISHolon is licensed under the **GNU AGPL-3.0** (see `LICENSE`). This
project is intended for **ethical use cases only**, as understood by the
[CIRIS Covenant](https://ciris.ai). We state precisely how that intention
binds, because pretending a copyright license can carry it would be false:

- **The code license is pure AGPL-3.0, with no added restrictions.** The AGPL
  grants its freedoms without discrimination by field of use, and its terms
  (§7, §10) do not permit bolting an ethics clause onto it; a license modified
  to do so would no longer be the AGPL and would be incompatible with the
  ecosystem this project belongs to. We do not pretend otherwise. The AGPL's
  network copyleft is itself the structural safeguard we rely on most: anyone
  operating a modified CIRISHolon as a service must offer its source to that
  service's users.
- **The name is where the ethics gate is enforceable.** "CIRISHolon" and the
  CIRIS marks may be used only by deployments consistent with the CIRIS
  Covenant. Forks are welcome under the AGPL; calling an unethical deployment
  by this project's name is not.
- **The community is governed by the Covenant.** Contribution, maintainer
  support, partnership, and any commercial licensing beyond the AGPL are
  extended only to Covenant-aligned uses, at the maintainers' discretion.

If your use case needs a grant the AGPL does not give, the ethical-use
review IS the licensing conversation: contact the maintainers.

## Relationship to CIRISOntology

The theorems in `lean/` are transplanted verbatim from
[CIRISAI/CIRISOntology](https://github.com/CIRISAI/CIRISOntology), where
they were developed, machine-checked, and pressed against measurement
campaigns (a quantum device, a thermodynamic memory dataset, and the
predecessor engine). That repository is the research programme; this one is
the engine. They are deliberately decoupled: the only dependency is the
pinned conformance contract, and misfits found here are reported back there.

## Convergent work

An independent 2026 programme, **"Six Birds"** (Ioannis Tsiokos — arXiv
[2602.00134](https://arxiv.org/abs/2602.00134),
[2604.03239](https://arxiv.org/abs/2604.03239), code at
[ioannist/six-birds-agent](https://github.com/ioannist/six-birds-agent)),
arrived at much of the same object from its own direction: objects as
induced closures under a coarse-graining lens, a computable idempotence
defect where we compute a closure defect, ledger-gated maintenance where we
charge rent, and a measured "enabling repair collapses the defect" where we
prove that maintenance creates what it maintains. No citation links the two
programmes in either direction; we treat the convergence as corroboration
that the underlying object is real, not as a priority contest. The verified
two-way concept map and the cross-validation protocol live in
`conformance/omega/PRIOR_ART_CONVERGENCE.md`.

## Latest Live Demos & Frontier Record (2026-11-29)

- **1 km³ 64³ GPU Physics Cube (`docs/water-cube/`, unified `holon-draw` WebGL2, zero Bevy):** Live `262,144`-voxel 3D Navier–Stokes + strictly mass-conserving Olsson–Kreiss VOF + Snell refraction + 0 G CSF surface-tension sphere + supercritical vanishing meniscus + 6-substance Periodic Table (`H₂O, Si, Ar, CO₂, Fe, Au`) driven by live `mW`/SW NPT EOS and `NUC-0` nuclear binding in `951 KB` SIMD128 WASM.
- **Frontier Campaigns (`GANTT4.md`–`GANTT7.md`, peer-audited):** Toy finite-volume 3+1D $\mathbb{Z}_2$ (`GAUGE-3D-Z2`, 9 plaquettes) and non-Abelian $SU(2)$ (`GAUGE-SU2`, 2-plaquette Wigner-$6j$) exact-diagonalization cells, `L=4` APBC domain-wall baryogenesis (`BARYO-3`, `9.0σ`), `NUC-0` (`TIERS.md:51` `MEASURED`), exact `4+4` real Boolean stabilizer-fidelity sweep (`STABFID-MULT`) + `3+3` complex theorem-check oracle (`11.34B` states in `1.07 s`, confirming BBCCGH 2019), `1,471` exact `RM(2,9)` evaluations (`nl_2 = 196`), and a known-answer Lorenz-96 ODE plant (`PLANT-L96`). All physical checks re-find known physics; genuine blind real-data tests remain open.
