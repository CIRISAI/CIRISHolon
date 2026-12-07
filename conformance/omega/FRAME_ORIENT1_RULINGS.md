# FRAME-ORIENT-1 — rulings draft (what the frozen stake left open, decided before the run)

Stake: `conformance/omega/FRAME_ORIENT1_STAKE.md` (frozen, 20536d4f). Instrument:
`engine/crates/holon-closure/src/frame_orient.rs` (CPU, series, referee, harmonics, plants) and
`engine/crates/holon-gpu/{kernels/frame_orient.cu, src/frame_orient.rs, src/bin/frame-orient1.rs}`.
Each ruling below was written before the first run of the binary. None changes a bar or a branch.

- **R1. Sources and inputs for the reads (declared).** The orientation reads use the four sources
  of the stake's table whose bounds are per source and subluminal: GRB 221009A (RA 288.2645°,
  Dec +19.7735°, 5.8e-8 E_Pl, the adopted bound), GRB 090510 (333.5529°, −26.5827°, 1.3e11 GeV),
  Mrk 501 (253.4676°, +39.7602°, 8.5e10 GeV), GRB 190114C (54.5100°, −26.9386°, 6.3e10 GeV); J2000.
  E_Pl = 1.220890e19 GeV, ℓ_P = 1.616255e-35 m (CODATA 2018). Kislat–Krawczynski is not used:
  its Table 4 and convention are owed (stake section 8.4).
- **R2. P2 directions.** `b2/(n1 n2 n3)` is read only where `|n1 n2 n3| ≥ 0.01` (the ratio is
  undefined where the planted term vanishes); the d = 0 bar `|b2| ≤ 1e-11` is read at every direction.
- **R3. Sidereal synthesis.** Declinations δ_b ∈ {0, 0.3, 0.7, 1.2} rad, 4096 samples per day,
  harmonics 0..8. The orientation R and the plant axis ẑ' are drawn from seed 20261206 (ẑ' first).
  The "predicted amplitudes" are from the celestial Y_lm coefficients projected on the
  Gauss–Legendre (64) × uniform (128) grid, an independent route from the sampled DFT. The 3ω/4ω
  comparison is relative and is skipped where the predicted line is below 1e-12 (3ω vanishes at
  δ_b = 0 by the stake's own formula `3ω ∝ u c³`).
- **R4. P3 bar made concrete.** Lattice k of length r = 1e-5 (so the dispersion's own r² corrections,
  1e-10, sit far below β² ≥ 1.6e-8), 16 directions, β ∈ {1e-3, 5e-4, 2.5e-4, 1.25e-4} along one seeded
  direction. "Residual/β² bounded as β halves" is read as: `|ρ/β²| ≤ 100` and, per direction, the four
  values of `ρ/β²` agree within 25 % of max(|ρ/β²|, 1), with `ρ = exact/formula − 1`.
- **R5. G1 referee.** Every 256th Fibonacci direction (4096 directions), all four radii.
- **R6. Orientation sample.** 2^20 Haar rotations (Shoemake quaternions, SplitMix64 seeded
  20261206 XOR 0xA5A55A5A); F(ℓ_cell) on ℓ_cell/ℓ_P = 10^(k/10), k = 0..100. Single-source F is the
  fraction of the 2^20 Fibonacci directions with S > s*, which equals the Haar fraction.
- **R7. Line (c) input.** The CMB dipole (Planck 2018: 369.82 km/s toward galactic (264.021°, 48.253°))
  in J2000 equatorial coordinates, (RA, Dec) = (167.942°, −6.944°). The propagation direction of a
  source's photons is n̂ = −m (m toward the source); the factor is the stake's `(1 + 4β·n̂)` and
  aberration `n_L = n̂ + β − (β·n̂)n̂`.
- **R8. L3, L4, L7** are fixed by the stake's text (NOT READ) and are not computed. L1 reads MATCH
  exactly when G1 passes; the binary reads no line if any gate fails.

## The session lead's rulings (2026-12-07, committed alone before any gate runs)

R1 to R8 are ruled as written above. None changes a frozen bar, branch, plant or line; each fixes an input or a number the stake left open. The readings were fixed before any gate ran.
