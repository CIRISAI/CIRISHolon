# NU-DOSE-1 amendment 2 (2026-12-14): G-MODE's return bar, derived

Committed alone, before the rerun.

**What was seen.** The run under amendment 1 (`nu_dose1_run` at 8394dfd9): G-FORK, G-REPLAY, G-REF and G-CPT green, each
plant convicted. G-MODE red on one member: `first_against` (`m = 31`, `k1 = 31 pi / 8 = -pi/8 + 4 pi`) did not return at 16
within the stake's `64 eps = 1.421e-14`; its deviation `max |U^16 - 1|` is `1.527e-14`. The other four members returned
(`7.8e-16`, `4.4e-16`, `3.8e-15`, `8.9e-16`), none earlier than its period, every `v1` as tabled; the plant convicted. No line
was read.

**The fault.** `64 eps` was chosen, not derived, and leaves out the rounding of the member's momentum. `k1 + q_m` is a double
within half an ulp of the exact grid point; at `|k1 + q_m|` in `[8, 16)` that is `ulp = 2^-49 = 1.776e-15`. The frame's phase
`omega` moves by at most `|d omega / d k1| = |v1| <= 1` times that, so after `P` frames the return is off by up to
`P ulp(k1 + q_m)`; each frame's matrix carries at most `40 eps` of its own rounding (G-CPT's count: five turns within one ulp,
four quaternion products within `7 eps`), so `P` frames carry at most `40 P eps` more.

**The change.** G-MODE's bar for a member is `P (ulp(k1 + q_m) + 40 eps)`: `first_with` `1.43e-13`, `first_against`
`1.705e-13`, `third_with` `5.40e-14`, `third_against` `6.40e-14`, `rest` `3.57e-14`. The test "not at any smaller divisor"
uses the same bar at that divisor. The host prints each deviation beside its bar. Nothing else changes.
