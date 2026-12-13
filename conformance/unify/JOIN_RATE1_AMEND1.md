# JOIN-RATE-1 amendment 1: the tau's mass as PDG 2024 prints it

Committed alone, before any instrument code is run and before any gate or read. Nothing of the read has been seen.

**What moves.** The frozen stake (`JOIN_RATE1_STAKE.md`, section 2, the printed secondary of line H) takes
`h_o = h_tau (m_mu / m_tau)` with "PDG 2024's `105.6583755` MeV and `1776.86` MeV, opened at the PDG lepton listings
before the read". Opened: the PDG 2024 summary table of the leptons (S. Navas et al., Phys. Rev. D 110, 030001 (2024),
`rpp2024-sum-leptons.pdf`) prints

- the muon: "Mass m = 105.6583755 ± 0.0000023 MeV" (as staked);
- the tau: "Mass m = 1776.93 ± 0.09 MeV".

`1776.86` is the PDG 2023 average. The secondary uses `1776.93`.

**What this touches.** Only line H's printed secondary: `(h_tau^2 + h_o^2) / h_tau^2` and the feedback coefficient
`2 m_mu / m_tau`. Both decide nothing. No gate, tolerance, branch or primary number changes, and no gate's control changes.

misfits: M-BAR-FROM-THE-READ

- M-BAR-FROM-THE-READ: the figure is the source's, opened before any read, and enters no bar.

witness: `CIRISHolon.StraightLine.step5_no_change_no_matter`
