# RCA-COLLECTIVE-1 — engineering gates

Witnesses: ContactDensity.collective_contact, contact_phase and
ClusterResponse.thinning. Aligned labelled PAIR_B carrier, theta=π/24,
Q=−1/3, homogeneous tagged source. Keep the tag, symmetric spectator
occupations, total momentum zero. Project the contact generator before
exponentiation, retaining up to r nonuniform spectators. Free travel
preserves r. Test the standalone SIMD WAT against the pinned labelled tier.

* Complete sectors: compare all nine spin and source components at N=1..6,
  including a moving pair and three-body case, all axes, and repeated
  encounters. Absolute 1e-9 arithmetic gate (allow 1e-12 accumulated state
  error times derivative scale 576 for two beats). Check norm to 1e-11.
  Plant missing exchange or scattering; require a response discrepancy
  above the comparison gate.
* Check projected evolution against held-out exact answers and bound the
  discarded evolution in norm, not by the observed mean depletion.
  Include both derivatives. Convict a zero leakage claim where sectors mix.
* Only after controls: L=6,12,18,24 at N/L³=1/72, one beat, causal thinning,
  separate population and excitation tails. Release a response only if
  every component's truncation bound is ≤1e-6; otherwise NOT-READ.
  Timing is a profile. These gates do not identify a stationary physical
  carrier or a dynamical gauge pole.
