# NODE-GAP: near a node the levels stay apart by the gap less a Lipschitz term

witness: `NodeGap.node_sep_lower` (`lean/CIRISHolon/NodeGap.lean`: 20 theorems, zero errors, no `sorry`; three planted
false statements refused, one error each). Spine: `WilsonRead.pauli` and `WilsonRead.pauli_sq`, `MirrorCarrier.mix`
(the carrier at a node, `MirrorCarrier.node_carrier`), `ClosedGroupLead.qB` and `ClosedGroupLead.sum_half_angles` (the
bare beat's quaternion and its half-angles), `NoLogAtOne.μ`, `between_at_one`, `halfGap_attained` (the half-gap
`dist (m, pi Z)`). Campaign 44. No stake: nothing here is a read. It is the middle of the three carrier pieces that
`GAPPED_NO_LOG.md` names.

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-BARE-CHARGE. The sector the plant acts on is the Lean statement itself: each planted
statement is false, and the checker refuses each (the separation moving by once the change; the beat's quaternion
`1`-Lipschitz; the node block's separation `2 |cos m|`). M-BARE-CHARGE: "dressed" names the hops carried by the link
(`LinkRead.turnOp_dress`), and no charge is read.

## The finding

**Mathlib holds no eigenvalue perturbation bound for normal matrices, so the bound is proved in the smallest setting
that carries it, a 2 by 2 block of a unit quaternion. There the two levels are `q_0 +- i |q_vec|`, apart by
`2 |q_vec|`, and the separation moves by at most twice the change of the quaternion. The bare beat's quaternion is
`3`-Lipschitz in `|k|_1`, so near a mode its levels stay apart by the mode's separation less `6 |k - k_n|_1`. At a node
the carrier's block on one spin is the block of `cos m + sin m i`, apart by `2 sin mu`, and a block within `epsilon` of
it stays apart by `2 sin mu - 2 epsilon`, at least `(4/pi) mu - 2 epsilon`.**

## Proved

Smallest piece first.

1. **The block.** `block q = q_0 1 - i (q_vec . sigma)` (`imv`, `block`). `block - q_0` squares to `-|q_vec|^2`
   (`block_sub_re`, `block_shift_sq`, from `WilsonRead.pauli_sq`).
2. **Its levels.** Every eigenvalue has `(lambda - q_0)^2 = -|q_vec|^2` (`eigen_shift_sq`), so it is `q_0 + i |q_vec|`
   or `q_0 - i |q_vec|` (`eigen_roots`); the two are apart by `sep q = 2 |q_vec|` (`sep`, `sep_roots`). They meet
   exactly when `q_vec = 0`.
3. **The separation is Lipschitz.** `|q_vec|` is the norm of the imaginary part (`vecn`, `vecn_sq`, `vecn_nonneg`),
   no larger than the quaternion's (`norm_im_le`), so `sep q >= sep q' - 2 |q - q'|` (`sep_lipschitz`).
4. **The bare beat.** Each hop's quaternion moves by at most its half-angle's change (`norm_unit`, `norm_rot_sub`), and
   a product of unit quaternions by at most the sum of its factors' changes (`qB_lipschitz`), so the beat's quaternion
   is `3`-Lipschitz in `|k|_1`: `|Q(k) - Q(k')| <= 3 (|k_1 - k_1'| + |k_2 - k_2'| + |k_3 - k_3'|)` (`beat_lipschitz`).
   Near a mode `k_n` its levels stay apart by `sep (Q (k_n)) - 6 |k - k_n|_1` (`beat_sep_near`).
5. **The node.** The carrier at a node is the node's sign times `mix m`; on each spin its block on (thing, mirror) is
   `block (cos m + sin m i)` (`qn`, `mix_block`), with separation `2 |sin m|` (`sep_qn`). At each orbit off the origin
   `|sin m| = sin mu` with `mu = dist (m, pi Z) <= pi/2` (`sin_halfGap`, `halfGap_le`). A block within `epsilon` of the
   node's block keeps its levels apart by `2 sin mu - 2 epsilon`, and by `(4/pi) mu - 2 epsilon` (`node_sep_lower`,
   with Jordan's inequality `Real.mul_le_sin`).

## A ruling the research lead owns

What the 4 by 4 statement needs from Mathlib. The carrier `W (k) = E (k) diag (U (k), U (k)^dagger) E (k)` near a node
is a 4 by 4 unitary that is not block diagonal in general: `E (k)` mixes the thing and the mirror with an angle that
moves with `k`, and `U (k)` turns the spin. Its levels' bound needs two things Mathlib does not hold:
- a spectral decomposition of a normal (here unitary) matrix; Mathlib has it for Hermitian matrices only
  (`Matrix.IsHermitian.spectral_theorem`);
- the Bauer and Fike bound: each eigenvalue of `A + Delta`, with `A` normal, lies within the operator norm of `Delta`
  of an eigenvalue of `A`.

With both, the 4 by 4 bound follows from point 4 (for `U`) and from the same Lipschitz bound for `E`'s angle `m (k) / 2`.
Whether to write them into this repository's Lean or to wait for Mathlib is the research lead's.
Paid by NORMAL-GAP (`NormalGap.lean`, `node_gap_4x4`, #424).

The other two pieces of `GAPPED_NO_LOG.md`, one sentence each:
- **The light response as a zone sum** is a Lean definition of the record's, the response `HAND5_STAKE.md` section 2
  writes on `W`; its value at each `q` is the run's (HAND-5's read).
- **The bound on the vertices near a node** is a theorem of the record's, since the dressed hops are unitary and the
  mass's vertices `m_1`, `m_2` are polynomials in the hops (`HAND5_STAKE.md`, section 2); it needs no run.

## A run

HAND-5 (campaign 44) reads light's `L` at `lambda = 1` on the four-band carrier; its read is in progress. Its gate
G-W0 takes the gaps from the carrier's own eigenphases (`q* = 0.2832` at `lambda = 1`), which this file bounds from
below in the 2 by 2 setting. The theorems here take the hypothesis `|q - q_n| <= epsilon` as stated; the carrier's
read is what constructs a block that meets it.

## Planted false statements

Each was placed in a scratch copy of the file, after the true theorems, and checked with `lake env lean`. None is
committed.

| plant | statement | errors |
|---|---|---|
| NG1 | the separation moves by at most once the change of the quaternion | 1 (`linarith failed`) |
| NG2 | the beat's quaternion is `1`-Lipschitz in `abs(k)_1` | 1 (`linarith failed`) |
| NG3 | the node block's separation is `2 abs(cos m)` | 1 (`unsolved goals`) |

## Prior art

The eigenvalues of `q_0 - i q_vec . sigma` and the Lipschitz bound on a separation are standard; the Bauer and Fike
theorem is Bauer and Fike (1960); Weyl's inequality for Hermitian matrices is Weyl (1912). `PRIOR_ART.md` is searched
before any page calls the statement new.
