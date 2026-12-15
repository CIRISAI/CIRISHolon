# PARTNER-READ-1 stake: does the read give the walk's partner a different mass from its word's?

Draft for freeze, 2026-12-14. Committed alone before any code. One adversarial review before freeze. Campaigns 88 and
136; the one run owed by `conformance/unify/PARTNER_SCALE_NOTE.md` for the fair table's row "gauge couplings" ("the partner scale from
the walk owed").

witness: `CompoundKeep.no_closing` (`lean/CIRISHolon/CompoundKeep.lean`, 4a9ceaf0): at every strength `0 < lambda <= 1`
the carrier's mass, the read's compounded leak `K_b = 1 - prod_s (1 - lambda p_s)`, lies in `[0, 1)` and no band of
the carrier closes off the origin.
witness: `CompoundKeep.Kb_zero_iff`: `K_b = 0` exactly at the origin. Hypothesis read: `lambda = 1`, the walk's own
strength, and `k != 0`, so `K_b > 0` at every point the run reads: the run looks only where the read takes something.

misfits: M-LOOP-BLIND, M-PLANT-OBS, M-PLANT-SECTOR, M-VOLUME-SCALE, M-FORMAT-FLOOR. M-LOOP-BLIND: no loop value is read (the word
"loop" appears only in "No loop"). M-PLANT-OBS and M-PLANT-SECTOR: each plant is nonzero in the sector its gate reads,
stated on its row (section 4). M-VOLUME-SCALE: the line is a pointwise ratio of two dispersions at the same `k`; no
lattice size enters it; the grid only lists the points read.

## 0. The spine and the record, read first

- The carrier's mass is what the read takes: `CompoundKeep.lean` (`no_closing`, `Kb_zero_iff`, `Kb_turn`), on HAND-7's
  four-band carrier `W(k) = E(k) diag(U(k), U(k)^dagger) E(k)`, `E = mix(K_b / 2) = cos(K_b/2) - i sin(K_b/2) tau_x`
  acting on the mirror index (word and mirror) and as the identity on spin (`conformance/unify/COMPOUND_KEEP_NOTE.md`, "The regime";
  referee `hand5e::once_w(kb_gamma(lambda, k).0, k)` on `hand1/h5-electron`). In each spin sector
  `cos Phi = cos omega cos K_b` (HAND-6 section 2).
- The walk's partner of a word is its spin-traced field (`conformance/unify/LORENTZ2_STAKE.md` section 1): frame equation
  `phi(n+1) + phi(n-1) = K phi(n)`, `K = (1/2)(T + T^dagger)`, `T = tr_spin` of the word's frame. On the free walk
  (`T = tr U = 2 cos omega`) the partner and the word have one dispersion mode by mode (S1).
- `conformance/unify/PARTNER_SCALE_NOTE.md`: nothing on the record gives a partner a mass apart from its word's. This run asks the walk.

## 1. The question

Apply LORENTZ2's construction of the partner to the word's frame with the read in it, `W(k)`, and read the partner's
dispersion against the word's at every point. Does the read split them?

## 2. Definitions, fixed before any run

- **Strength.** `lambda = 1`. `K_b(k) = 1 - prod_{s=1..15} (1 - p_s(k))`, `p_s = (1 - cos(2 alpha_s k_{a_s})) / 3` over
  the beat's fifteen hops (`hand5e::hop_leaks`, `kb_gamma`).
- **Word.** `W(k)` as in section 0. Its half-gap `Phi(k) = min_n min(|phi_n|, pi - |phi_n|)` over the four
  eigenphases `phi_n` of `W(k)` (`hand5e::half_gap4`). Equivalently, `cos Phi(k) = max_n |h_n|` over the four
  eigenvalues `h_n` of the Hermitian `H = (W + W^dagger) / 2`; the tier computes this form (section 3).
- **Partner.** `T(k) = tr_spin W(k)`, the 2 by 2 matrix on the mirror index with entries
  `T_{b b'} = sum_{i=0,1} W_{(b,i),(b',i)}`; `K_W(k) = (T + T^dagger) / 2`, Hermitian. Its eigenvalues `kappa_1, kappa_2`
  in closed form. The partner's frame equation `phi(n+1) + phi(n-1) = K_W phi(n)` gives each mode
  `2 cos theta_j = kappa_j`; its half-gap `Phi_phi(k) = min_j min(theta_j, pi - theta_j)`, so
  `cos Phi_phi(k) = max_j |kappa_j| / 2`. A point with `max_j |kappa_j| / 2 > 1 + 2^-40` is a refusal (a partner mode
  off the unit circle) and is counted.
- **Ratio.** `R(k) = (1 - cos Phi_phi(k)) / (1 - cos Phi(k))`.
- **Points.** The `40^3` grid over `[-pi, pi]^3` shifted half a step, `k_a = -pi + (i_a + 1/2) 2 pi / 40`, with
  `|k| < 0.15` left out (the 8 points nearest the origin): 63,992 points. Beside them the 35 nodes of
  `hand5::nodes()` off the origin, each printed.
- **The line's number.** `R_med`, the median of `R` over the 63,992 grid points; printed with `min R`, `max R` and
  `max |R - 1|` over grid and nodes.

## 3. Instrument and kernel tier (a red gate means no staked read is taken)

- **Kernel tier.** No certified tier exports `W(k)`'s eigenvalues or its spin trace. The read is made on a new tier,
  `kernel_pread`, forked from the latest certified lanes fork holding the walk, the keep and the sandwich
  (`kernel_h8e2.wasm`, 2e0149ed on `hand1/h5-electron`: `$e_walk`, `$e_keep`, `$e_pprod`, `$e_sand`), onto pages of its
  own, with one new fragment: `W(k)`, `H`, the 4 by 4 Hermitian eigenvalues by the referee's Jacobi (`hand5::herm_eig`,
  op for op), `T`, `K_W`, the closed-form 2 by 2 eigenvalues, `cos Phi`, `cos Phi_phi`, `R`. Its contract is
  `engine/kernel/SPEC_PARTNER_READ1.md`, committed alone after this freeze. Processor only.
- The referee: a Rust twin of the fragment, op for op, in `engine/crates/holon-unify`; Rust is the referee, the tier is
  the instrument.
- **The rounding bound, derived.** Every number above is formed from entries of `W` with `|W_ij| <= 1` through a chain
  of at most `2^10` rounded operations (counted in the contract), so each cosine carries at most
  `gamma = 2^10 u / (1 - 2^10 u) = 1.137e-13`, `u = 2^-53`. At every point read, `1 - cos Phi >= 1 - cos K_b` (since
  `|cos omega cos K_b| <= cos K_b`) and `K_b >= 1 - exp(-G/3)`, `G >= 4 sum_a (1 - cos k_a) >= (8 / pi^2) |k|^2`; the
  points read have `|k| >= (pi/40) sqrt 11 = 0.2605`, so `G/3 >= 0.01834`, `K_b >= 0.01817`, `1 - cos Phi >= 1.651e-4`.
  Hence `|delta R| <= 2 gamma / 1.651e-4 = 1.38e-9` at every point. The bar `1e-8` sits above it.

Gates:

- **G-BIT.** EXACT: kernel and referee bit-equal (`u64` bits) on `cos Phi`, `kappa_1`, `kappa_2`, `cos Phi_phi` and `R`
  at all 63,992 grid points and 35 nodes; 0 differing.
- **G-REC.** The tier's word is the record's: at the 35 nodes and the first 2,000 grid points in the order of section 2,
  `|cos Phi - cos(half_gap4(once_w(kb_gamma(1, k).0, k)))| <= 2.3e-13` (`2 gamma`, two independent chains).
- **G-WORD.** The word's half-gap at the node `(pi/3) e_0`, `lambda = 1`, is `0.7589` within `1e-4`
  (`conformance/unify/hand7_prefreeze/COMPOUND_KEEP_CHECK.txt`, 949526d2, "nodes off the origin min 7.589e-1"). M-FORMAT-FLOOR: that record prints four figures, resolution `1e-4`, and the gate is staked at that resolution, not below it.
- **G-FREE.** At `lambda = 0` (`K_b = 0`, the free walk) `|R(k) - 1| <= 1e-8` at every grid point off the free walk's
  own nodes (`1 - cos omega >= 1.651e-4`; points under it are counted, not read): LORENTZ2's identity S1 on the tier.
- **G-REF.** Refusals at `lambda = 1`: 0 of 64,027.

## 4. Plants (each must be convicted by its gate; nonzero in the sector stated)

plants:

- **P-BIT** (G-BIT): one ULP flipped in the referee's `K_b` at one grid point. Nonzero in the referee's printed numbers
  at that point. Convicted when G-BIT reports at least 1 differing.
- **P-WORD** (G-WORD): `lambda = 0.8` in place of `1`. Nonzero in the word's half-gap (the read's strength): the record
  gives `0.6615` at `(pi/3) e_0`, off by `0.097`. Convicted when G-WORD fails.
- **P-FREE** (G-FREE): the half trace, `T_{b b'} = W_{(b,0),(b',0)}` (one spin component). Nonzero in the partner's
  free dispersion: at `lambda = 0` it gives `kappa = cos omega` in place of `2 cos omega`. Convicted when G-FREE fails
  at more than half the grid points.
- **P-UNREAD** (the line, through G-ARMS below): the partner's `T` taken from `W` at `lambda = 0` while the word's
  `W` is at `lambda = 1`. Nonzero in the read's sector of the partner: it removes the read from the partner alone.
  Convicted when the line's classifier reports a branch other than DEGENERATE on it.
- **G-ARMS.** The classifier of section 6, fed P-UNREAD's `R_med`, must not return DEGENERATE: the line can fail.

## 5. Forecast (it counts zero: no row moves on it)

**DEGENERATE**, by the algebra: `E` acts on the mirror index and is the identity on spin, so
`tr_spin(E X E) = e tr_spin(X) e`; `U` is in SU(2), so `tr U = tr U^dagger = 2 cos omega`. Hence
`T = 2 cos omega (cos K_b - i sin K_b tau_x)`, `K_W = 2 cos omega cos K_b 1 = 2 cos Phi 1`, and `R(k) = 1` at every
`k`. The read is the run of this on the tier.

## 6. The line (exactly one branch fires)

| branch | `R_med` | what it states |
|---|---|---|
| DEGENERATE | `abs(R_med - 1) <= 1e-8` | the read gives the partner its word's mass; the partner scale is not the read's |
| MASSLESS | `R_med <= 1e-8` | the read takes nothing from the traced field; the partner stays massless under the read |
| SPLIT | otherwise | the read splits the partner from its word by `R_med`, printed with its spread |

## 7. What the read then gives the partner scale

Under SPLIT, the stop scale would be `sqrt(R_med) m_t(m_t) = sqrt(R_med) 162.57` GeV (the engine's running top on
HALF-1's boundary, HIGGS-1), set beside HALF-1's `796.62` GeV and the band where HALF-1's three lines hold with no
coupling measured (`833` to `1017` GeV on its grid). That relation is a ruling of the research lead, asked before the
read: *a partner's mass is its word's mass times the square root of the read's ratio.* The read reports `R_med` alone.

## 8. The arithmetic, for the pre-review check

```prereview
[{"kind": "stake", "id": "LINE", "quantity": "R_med",
  "margin": 2e-9, "margin_reason": "the derived rounding bound on R at every point read, 1.38e-9 (section 3)",
  "regions": [{"name": "DEGENERATE", "lo": 0.99999999, "hi": 1.00000001}, {"name": "MASSLESS", "hi": 1e-8}],
  "separates": [["degenerate", "massless"], ["degenerate", "split"], ["massless", "split"]],
  "table": [{"hypothesis": "degenerate", "label": "K_W = 2 cos Phi 1 (section 5)", "reads": 1.0, "expect": "DEGENERATE"},
            {"hypothesis": "massless", "label": "the read takes nothing from the trace", "reads": 0.0, "expect": "MASSLESS"},
            {"hypothesis": "split", "label": "the read lifts the partner above its word", "reads": [26.2, 39.1], "expect": "BETWEEN"},
            {"hypothesis": "split", "label": "the read lifts the partner less than its word", "reads": [0.5, 0.9], "expect": "BETWEEN"}]},
 {"kind": "plant", "id": "P-UNREAD", "stake": "LINE", "lands": 0.7, "must": {"lo": 2e-8, "hi": 0.99999998}},
 {"kind": "branches",
  "outcomes": {"gates": ["pass", "fail"], "LINE": ["DEGENERATE", "MASSLESS", "BETWEEN"]},
  "branches": [{"id": "no-read", "when": {"gates": ["fail"]}},
               {"id": "DEGENERATE", "when": {"gates": ["pass"], "LINE": ["DEGENERATE"]}},
               {"id": "MASSLESS", "when": {"gates": ["pass"], "LINE": ["MASSLESS"]}},
               {"id": "SPLIT", "when": {"gates": ["pass"], "LINE": ["BETWEEN"]}}]},
 {"kind": "numbers", "cited": [
   {"value": "7.589e-1", "source": "conformance/unify/hand7_prefreeze/COMPOUND_KEEP_CHECK.txt"},
   {"value": "6.615e-1", "source": "conformance/unify/hand7_prefreeze/COMPOUND_KEEP_CHECK.txt"},
   {"value": "162.57", "source": "conformance/unify/PARTNER_SCALE_NOTE.md"},
   {"value": "796.62", "source": "conformance/unify/PARTNER_SCALE_NOTE.md"},
   {"value": "1017", "source": "conformance/unify/PARTNER_SCALE_NOTE.md"}]},
 {"kind": "new_files", "paths": ["engine/kernel/SPEC_PARTNER_READ1.md", "conformance/unify/PARTNER_READ1_RESULTS.md"]}]
```

P-UNREAD on paper: with the read removed from the partner alone, `1 - cos Phi_phi = 1 - |cos omega|` against the
word's `1 - |cos omega| cos K_b`, so `R(k) < 1` at every point with `K_b > 0` and `|cos omega| > 0`, and `R(k) > 0`
wherever `|cos omega| < 1`; its median sits near `0.7` (bulk `cos K_b` near `0.6`, `|cos omega|` spread over `[0, 1]`).

## Not claimed

No loop, no running, no Higgs. The read stands on its branch alone.
