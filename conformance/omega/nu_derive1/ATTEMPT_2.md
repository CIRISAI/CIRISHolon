# NU-DERIVE-1, second attempt: a moving read from the record, and one Dirac mass or one heavy mass

Written 2026-12-06. It uses the same criteria (`conformance/omega/NU_DERIVE1_CRITERIA.md`) and the
same rules as the first attempt. `NU_DERIVE1_ATTEMPT.md` is unchanged. The new check is
`checks/check_e_attempt2.py`, and its output is `checks/check_e_attempt2.out`. Every gate passes and
every planted fault is caught.

## Outcome: N, unchanged

**In plain words.** No object in the record is a read with a speed along a line. All four candidates
named in the brief, and every other read in the record, act on each momentum mode separately. An
operator that acts on each momentum mode separately commutes with moving the whole lattice by one
cell. So it has no position, and a thing with no position cannot move or meet a pattern.

Under such a read, a moving packet loses the same share every beat, whatever its speed. There is no
meeting interval, so route (a) cannot be redone without an added object.

On the second question, the record gives no reason for the three generations to share one Dirac mass
or one heavy mass. Where it speaks, it points to neither:

- Its unifying group, SO(10) with one 10, ties the neutrino's Dirac coupling to the up-type quarks.
  Those couplings are steeply unequal.
- The one record row that tried a single heavy mass with those couplings missed the measured
  splittings by a factor of about `3e4`.

## Question 1: is any record object a read with a speed?

| candidate | what it is in the record | position? | speed along a line? |
|---|---|---|---|
| the read's place in the beat | a sub-step index `j`. It is fixed for a whole run (`absorb1.rs`: `j` in 0, 5, 10, 15; `held_reads.rs`: `Place`, `Comb` of fixed places). Paper 5's `t = b + m/3` is a read *time* in beats. | no: a time, not a site | no. Nothing in the record advances `j` from beat to beat. If something did, it would change the interval between reads, not give a speed along a line. |
| the read carried by a light-speed pattern | not in the record. Every read in the record (`absorb1.rs`, `nodes_read1.rs`, `held_reads.rs` `persists`) acts on every mode at once. No read is attached to a packet. | — | — |
| the held read along `(1,1,1)/3^(1/2)` (HELD-READS-1) | an axis in Bloch (spin) space. A mode is free when its Bloch axis is parallel to it (`free_along`, `sin_theta`). | no | no: the axis is a direction in spin, not in space |
| the drive of DRIFT-1 | `k_a -> (1 + lambda) k_a` on every mode: the walk run faster along one axis. It removes nothing and has no site. | no | no. It raises the speed limit along an axis, but nothing in it travels. |

**E1, checked.** A read that acts on each mode separately is built on a ring of 24 cells, with any
axis per mode. Its commutator with moving the lattice by one cell is `3.7e-14`. As a planted fault, a
read on one site gives `0.518`.

**E2, checked.** Under a read that acts on each mode separately, a packet moving at `v = 1/2` loses
the same share every frame (spread `4e-13`). A read on one site moving at speed 1 makes the loss come
in bursts every `64.0 = L/(1-v)` frames. This is the planted-fault test. The meeting interval exists
only for a read that breaks translation invariance, and the record has none.

**E3: the construction, stated as an added object.** Suppose a read is attached to a period-8 packet
moving along `+e1`. Its speed 1 is then proved (paper 2, Prop. speeds (a)), not chosen. Even so,
attaching a read to a packet is new, so criterion 1 still fails. The geometry then gives, from the
census at `L = 32`, the values of `g = 1 - v_1` below:

| class | values of `g` |
|---|---|
| period 8, 16, 32 | `{0, 1, 2}`: moving with the read, moving across it, moving against it |
| rest | `{1}` |
| period 3 or 6 | `{1 - 3^(-1/2), 1, 1 + 3^(-1/2)}` |
| moving period 4 | 73 values |

So the geometry selects nothing. Every state with `g = 1` (rest modes, light-speed patterns across
the line, 3/6 patterns with no component along it) gets the same mass, `2 m1` in the Zeno weak law
or `4 m1` under the rule. The fourth state is still there.

The weak-turn Zeno ratios are `1 : 2.0005 : 4.7404`, fourth `1.268`. These are the same as in
attempt 1, because the meeting interval is the same. Note that this construction does make
`v = 3^(-1/2)` the one non-trivial value for the 3/6 class: the rule's speed is an axis component,
and the reader rides an axis.

**The choices left, counted** (the brief's three, plus those the construction still needs):

1. The read attached to a light-speed packet. This is an added object and fails criterion 1.
2. A periodic box, so that the read and a pattern meet more than once. On an open lattice they meet
   once. The census box `L = 32` is a counting device in the record, not the universe's box.
3. The weak regime, `Omega L` at or below `1e-4`. At `1e-3` the ratios are already `2.05` and `5.91`.
4. One turning rate `Omega` for all patterns. The record's turn `delta G(k)` varies by a factor of
   157 inside the light-speed class alone.
5. The read rate taken as a Dirac mass.
6. One heavy mass (see question 2).
7. Which line component each pattern takes.
8. The choice of three patterns.

The brief's three are items 3, 4 and 5. The construction needs 1, 2, 7 and 8 as well, and item 6
comes from question 2.

## Question 2: one Dirac mass, or one heavy mass?

**What the record says, with sources:**

- **FRAME-JOIN-1 and JOIN-INPUTS-1.** One Dirac mass for one state: `m_D = y v` with `y` from `0.991`
  to `1.401` (`1.17859` lands the horizon exactly). That state is paired with the lightest light
  mass, `m1`, and the heavy mass is `M* = T*`. Nothing is said about the other two states.
- **MASSES1 (`conformance/unify/MASSES1_RESULTS.md`, lines 17 and 36).**
  - With SO(10)'s Dirac neutrino Yukawa equal to the up-type one, the unified `y_U = 0.601` gives
    `0.667` meV at `M* = 1.35e16`, a MISS against `2.2404`. The join's unit Yukawa and SO(10)'s
    differ by a factor of `1.8`.
  - Its secondary row: "with a single heavy mass and the up-type hierarchy, `m_2/m_3 = 5.7e-6`
    against the measured `0.178` ... the splittings need two lighter heavy neutrinos the engine has
    not measured."
  - Line 28: the one-10 relations "stop" at the second family (Georgi-Jarlskog fails on the strange
    quark).
- **GENERATIONS1.** The walk's exact symmetry group is a 2-group of order 64. It has no element of
  order 3 and no family of three. So no symmetry of the walk relates three generations, and none
  forces their couplings, Dirac or heavy, to be equal.
- **Paper 5 and FRAME-SIXTEEN-1.** The three of the beat is read as colour (the start phase) in the
  groups of 1, 3, 3, 1, not as generations. "Sixteen is one generation." Why there are three
  generations is open (campaign 36).
- **CELL1.** Entropy per boundary cell along the three axis cuts: `0.194, 0.389, 0.720`, ratios
  `1 : 2.005 : 3.715`. It describes one filled band of one walk. It has no generation index and
  carries no coupling. Its `2.005` sits near the Zeno `2.0005`, but its third ratio is `3.715`, not
  `4.73`, and nothing links the two.
- **Candidate E** (the campaign-117 draft, `open2/FIRST_HEAT2_STAKE_DRAFT.md`, not on main). It
  takes one Dirac mass for all three and says so: "a choice this stake makes ... nothing on the
  record requires it."
- **Candidate F** in the same draft: the F0 identity, reported and not staked.

**What the record does not say.** Nothing in it gives equal Dirac couplings. Nothing gives equal heavy
masses. Nothing gives the Zeno pattern of Dirac couplings, `1 : 2 : 4.73`. Where the record's own
content speaks (SO(10) with one 10), it gives up-type, hierarchical Dirac couplings, and it trusts that
relation only for the third family.

**Checked:**

- **E4, the F0 identity.** Take one Dirac mass with a random unitary flavour structure. Over 1000
  draws the largest interference term, flavoured or unflavoured, is `4.4e-16`. As a planted fault,
  singular values `1, 0.5, 0.1` give `8e-2`.
- **E5, one heavy mass.** The CP asymmetry is from Pilaftsis and Underwood, hep-ph/0309342, eq. (3.35),
  with the width from their eq. (2.11). Its mass-dependent factor is
  `(m_i^2 - m_j^2) m_i Gamma_j / ((m_i^2 - m_j^2)^2 + m_i^2 Gamma_j^2)`.
  - It is exactly 0 at exact degeneracy. The paper does not state this value; it is my reading of the
    formula.
  - Its maximum is `1/2`, where `m_i^2 - m_j^2 = m Gamma`, i.e. a mass gap of about `Gamma/2`, the
    paper's eq. (2.10).
  - So **both options give zero textbook CP asymmetry in their exact form.** One Dirac mass makes the
    coupling factor vanish. One heavy mass makes the mass factor vanish.
  - Any splitting of the heavy masses switches the resonance on. Radiative running with unequal Dirac
    couplings would make such a splitting; I have not computed it.
- **E6, the two spectra on the record's numbers** (`m1 = 2.2404` meV, the rule's ratios, `v = 174`,
  `y = 1.17859`):
  - **(A) one Dirac mass (`205.1` GeV).** The heavy masses are `1.877e16`, `4.693e15` and `8.383e14`
    GeV. This reproduces candidate E. The heaviest sits in the frame's epoch, so the join is kept.
  - **(B) one heavy mass, with the join's coupling on `m1`.** `M = 1.877e16` and the couplings are
    `1.18, 2.36, 5.58`. The third is above the perturbative limit `(4 pi)^(1/2) = 3.54`.
  - **(B) one heavy mass, with the join's coupling on `m3`.** The couplings are `0.25, 0.50, 1.18`,
    but `M = 8.38e14` GeV. That is outside the epoch band `1.25e16` to `1.85e16` where the join puts
    the heavy state, and its washout would be `K = 64.2`, the row FRAME-JOIN-1 left unrun.
  - So (B) is in tension with the record either way: a non-perturbative coupling, or a heavy mass
    moved off the frame's epoch. (A) keeps the join, but the record's SO(10) content contradicts its
    equal Dirac masses.

**What could tell them apart:**

1. **The light spectrum cannot.** Both are built to give the same light masses. The double-beta rate
   `m_bb` depends only on the light masses and the mixing matrix.
2. **The matter excess (in the model, not the sky).**
   - Under (A), the textbook CP-phase excess is zero for any flavour structure. Only the step order
     makes matter, and the lightest heavy state, at `8.4e14`, sits in a bath from the reheating
     ceiling.
   - Under (B), it is zero only at exact degeneracy. Any splitting near `Gamma/2` gives a resonant
     asymmetry up to `1/2`. With couplings of order 1 the width is `Gamma/M = y^2/(8 pi)`, from `0.0025`
     to `1.2` for the (B) couplings. Splittings from running are of a similar size, so (B) is likely
     resonant unless something protects the degeneracy.
   - The step-order mechanism needs only one heavy state, so it does not separate them.
3. **Lepton-flavour violation in the supersymmetric seesaw** (`mu -> e gamma`, `tau -> mu gamma`). The
   off-diagonal entries of `Y^dag log(M_X/M) Y` differ:
   - (A) gives `m_D^2 W^dag diag(log) W`, set by the log gaps `ln 4` and `ln 22.4`.
   - (B) gives `log(M_X/M) Y^dag Y`, set by the unequal couplings.

   The record has a superpartner spectrum (SPECTRUM1), so this is computable. It is not computed
   here. It is the only separator I found that the sky could read, and it needs the mixing angles
   that the heavy-state side does not fix.

## What to try next

1. **Stake "what a read is" with a site (campaign 75) before any moving-read route.** E1 shows that a
   site is the missing ingredient, not a better choice among the existing objects.
2. **Stake the coupling structure from the record's own group content** before choosing between (A)
   and (B). With one 10, the Dirac couplings are up-type, which neither (A) nor (B) is. A 126, the
   remedy MASSES1 names, is not in the engine.
3. **If (A) or (B) is staked, compute `mu -> e gamma` on SPECTRUM1's survivors** under each. It is the
   one measurable difference found here.

## Sources read for this attempt

- Pilaftsis and Underwood, *Resonant Leptogenesis*, hep-ph/0309342: eqs. (2.10), (2.11) and (3.35),
  read on ar5iv through a fetch agent; the equations were quoted verbatim.
- The record files cited above, in `wt-bank`, and `open2/FIRST_HEAT2_STAKE_DRAFT.md`.
