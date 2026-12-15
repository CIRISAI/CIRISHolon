# GPT-6.3 Astra — Updated `holon-draw-ladder` Story & Relational Encounter Scene

- Model: `openai/gpt-6.3-astra`
- Prompt tokens: `99643` | Completion tokens: `23978`
- Cost: `$1.9555` (cumulative: `$5.6493` of `$30.00` budget)

# CIRISHolon — Relational Closure Architecture ladder upgrade

The central change is to **make the encounter the primitive picture, and the read its reduced description**.

The viewer should first see two independently cycling constituents. They meet at six precisely specified interior positions during one beat. Keeping their relationship changes what can be predicted. The resulting closed view becomes the starting point for the rest of the ladder.

The external ring is no longer responsible for making matter. It survives only as a comparison with the old picture.

There are three important distinctions between the supplied prototype and the mathematical record:

- **A closed braid is a representation of the beat's cyclic structure, not a spatially closed trajectory.** `CubeWalk.beat_three_cells` gives displacement `(6,6,6)` in half-cells, and `CubeWalk.home_cancels` proves zero amplitude at the original site after a beat.
- **The closure witness is conditional.** Lean proves that \(PQ=0\) and \(PTQ\ne0\) imply failure of predictive closure of \(P\). It does not establish \(PTQ\ne0\) for the physical two-walker kernel.
- **The return-algebra gate remains staked.** The three copies are proved; nontrivial physical transfer among them is not. The animation must distinguish the two.

The implementation below preserves those distinctions.

---

# 1. Updated ladder structure

## 1.1 The scale anchor

Use the full expression internally, never the rounded display value.

\[
\begin{aligned}
a &= \frac{4\sqrt{\ln 2}}{3}\ell_P
   \approx 1.110073\ell_P,\\
b &= 3a=4\sqrt{\ln 2}\ell_P
   \approx 3.330218\ell_P,\\
d &= \sqrt 3\,b
   \approx 5.768108\ell_P.
\end{aligned}
\]

Here \(a\) is the cell edge, \(b\) is the beat's forward displacement **per axis**, and \(d\) is the Euclidean diagonal of that displacement.

| Quantity | Exact definition | Display |
|---|---|---|
| Cell edge | \(4\sqrt{\ln2}/3\) | `1.110 l_P` |
| Frame | Five palindromic hops | `5 hops` |
| Beat | Three frames | `15 hops` |
| Beat axis displacement | \(4\sqrt{\ln2}\) | `3.330 l_P` |
| Beat diagonal displacement | \(4\sqrt{3\ln2}\) | `5.77 l_P` |
| Interior contacts | Two per frame | `6 per beat` |
| Turn per contact | \(\pi/24\) | `7.5 degrees` |
| Kept turn per frame | \(\pi/12\) | `15 degrees` |
| Kept turn per beat | \(\pi/4\) | `45 degrees` |
| Block edge at tier \(j\) | \(3^ja\) | `three times wider` |
| Children per block | \(3^3\) | `27` |
| Proton reversal period | Supplied temporal anchor | `1.2e19 frames` |
| Electron reversal period | Supplied temporal anchor | `2.2e22 frames` |

The diagonal is a geometric property of the forward component of the walk. It is **not** an additional claim about the propagation speed of a physical signal.

Likewise, \(\pi/4\) is the reader's turn parameter. The two eigenvalue records are then orthogonal because their relative angle is \(2\theta=\pi/2\).

### Two independent scaling mechanisms

The ladder should explicitly separate spatial nesting from temporal recurrence:

```text
SPACE                                      TIME

one cell                                   one hop sequence
    │                                            │
    × three along each axis                      five hops
    │                                            │
one beat-sized block                       one frame
    │                                            │
    × twenty-seven children                      three frames
    │                                            │
larger closed blocks                       one beat
    │                                            │
    × twenty-seven                               many beats
    │                                            │
atoms and larger systems                   reversal or encounter period
    │                                            │
horizon                                    particle mass scale
```

Do not animate the proton or electron periods as a succession of spatial block tiers. They are different quantities.

Under the supplied period anchors, the electron's period is approximately \(1,833\) times the proton's. These are rounded inputs here, not a new computed mass-ratio result.

---

## 1.2 Revised rung order

Keep the existing scene IDs. Add scene **14**, told immediately after scene 1.

| Order | Scene | Rung | Viewer takeaway |
|---:|---:|---|---|
| 1 | 1 | One cell, one frame | A moving pattern has an ordered beat. |
| 2 | **14** | **When two patterns meet** | A read originates in a local relationship. |
| 3 | 13 | The first frame | Twenty-seven smaller blocks make one larger block. |
| 4 | 2 | The counted gap | Distance counts cells; time counts frames. |
| 5 | 3 | What one pattern keeps | A one-body read is the reduced view of an encounter. |
| 6 | 4 | What mass is | Reversal frequency introduces a separate time scale. |
| 7 | 5 | Matter and antimatter | The order of travel and read matters. |
| 8 | 6 | The three phase beat | The same encounter has sixteen allowed word labels. |
| 9 | 7 | Why forces exist | Neighbouring closed views require covariant transport. |
| 10 | 8 | What a whole thing is | Predictive closure defines the retained object. |
| 11 | 9 | Atoms and molecules | Closure becomes experimentally testable at larger scales. |
| 12 | 10 | The tiers between | Catalogue systems and live gravity take over. |
| 13 | 11 | The record | Horizon counting and the project's interpretation. |
| 14 | 12 | The smallest and biggest | Compare the microscopic construction with the horizon. |

Scenes 4, 5, 7 and 8 remain `built: false` until their renderers exist. Adding a story entry must not imply a renderer has been implemented.

### Zoom allocation

Insert scene 14 into the top of the existing grid span. This leaves `first.rs`, the counted gap, and all subsequent zoom boundaries unchanged.

```text
 -38.00                              -35.65      -35.45       -33.90
    │                                   │           │             │
    ├──────── Grid ──────────────────────┼─ Encounter ┼── First ────┤
    │                                   │           │             │
                 home -35.72               -35.55     existing home
```

Scene 14 is a diagram at the microscopic scale, rather than a literal drawing of the entire torus in physical coordinates. Its label states the physical displacement independently of the diagram magnification.

---

# 2. Visual language and proof discipline

## 2.1 The four animation phases

### Phase 1 — Separate

Two distinct, closed, three-lobed RGB braids.

- Fifteen indexed positions per constituent.
- Five hops per lobe.
- Three bone-coloured frame boundaries.
- Four full strand twists per beat, advancing the strand slots by one third of a revolution per frame.
- No inter-constituent contact glow.
- No external reader.

Caption:

> Each pattern has its own beat. Neither has met the other.

### Phase 2 — Encounter

The two braids approach before the first scheduled contact. They then weave above and below each other.

The common contact positions are exact zeros of a reflected vertical separation function.

```text
PAIR_A                                    PAIR_B

Frame       Contact hops                  Frame       Contact hops
  1             1, 4                        1             2, 3
  2             6, 9                        2             7, 8
  3            11, 14                       3            12, 13

Edge middles                              Face middles
```

The turn advances **only when a contact is reached**:

\[
\theta(n)=\frac{\pi}{24}
  \left|\{h\in\operatorname{schedule}:h\le n\}\right|.
\]

A glowing pearl appears at the local encounter. A short-lived small ring emphasizes that event. It is not an imposed read plane.

### Phase 3 — Closed object

The two constituent braids remain visible. They are not replaced by an unrelated sphere.

Add:

- Six persistent amber contact points.
- Sixteen orbiting even-parity words.
- Three sage copy nodes with explicit candidate return paths.
- One smaller neighbouring closed object.
- A local sage transport link \(L_{yx}\).
- The closure witness as a conditional statement.

The distinction on screen is:

```text
PROVED     Three copies
PROVED     If PTQ != 0, the one-body view fails
PROVED     The invariant correlation hull is minimal
STAKED     Physical transfer between copies
```

### Phase 4 — Twenty-seven to one

The closed object contracts into the central child of a \(3\times3\times3\) parent block.

- Twenty-seven equal child boxes.
- The central child contains the recognizable interlocked braid.
- The surrounding children are faint.
- The parent boundary is bone-coloured.
- The three directions retain RGB axes.
- The next tier is previewed by a larger, faint box.

Scene 13 then opens with the corresponding nested-block construction.

---

## 2.2 Palette

Reuse the existing constants without redefining them.

| Mark | Colour | Meaning |
|---|---|---|
| Direction \(x\) | `PHASE_RGB[0]` | First spatial direction |
| Direction \(y\) | `PHASE_RGB[1]` | Second spatial direction |
| Direction \(z\) | `PHASE_RGB[2]` | Third spatial direction |
| Frame boundary | `BONE` | Ordering marker |
| Scheduled contact | `AMBER` | Local encounter |
| Retained relation | `SAGE` | Correlation or projected transport |
| External comparison | `BONE`, low alpha, metal | Old imposed reader |
| Active hop | `BONE`, glow | Present position in the beat |

Do not use amber for the external reader. Amber now means **a local encounter has occurred**.

---

## 2.3 Evidence badges

The existing `holon_draw::ladder::Status` has no `Proved`, `Derived`, or `Staked` variants. Adding imaginary variants would break the build.

Use:

- `Status::Illustration` for the encounter scene's geometry.
- Existing `Chip::Drawing` and `Chip::OurClaim`.
- Explicit `PROVED`, `DERIVED`, and `STAKED` prefixes in technical captions and anchored overlay labels.

| Badge | Scope |
|---|---|
| `PROVED` | Exact schedule, reflection, integer geometry, kept-turn arithmetic, conditional closure theorem, polar covariance |
| `DERIVED` | Scale conversion under the project's cell identification |
| `STAKED` | Physical return algebra, nonzero physical witness, actual class transfer, common effective cone |
| `MEASURED` | Existing kernel runs with their own records, such as ASTRA-SCREEN-1 |
| `ILLUSTRATION` | Torus embedding, orbital layout, visible pulses and connecting filaments |

The 141-fold near-gap lift belongs in fine print as a recorded numerical result. It is not a theorem and is not a measurement performed by the animation.

---

# 3. `story.rs` changes

## 3.1 Register scene 14

```diff
-pub static SCENES: [StoryScene; 13] = [
+pub static SCENES: [StoryScene; 14] = [
```

Append the following entry immediately after scene 13, before the array's closing `];`.

```rust
    StoryScene {
        n: 14,
        name: "when two patterns meet",
        built: true,
        sentences: &[
            "Each pattern has its own beat.",
            "Now bring two patterns together.",
            "They meet twice inside each frame.",
            "Each meeting adds a small turn.",
            "All six turns together leave one whole mark.",
            "What one pattern does next can depend on the other.",
            "Keep both patterns and what they share.",
            "That gives us a new whole.",
        ],
        chips: &[Chip::Drawing, Chip::OurClaim],
        credit: "",
        control: Some("Which part of the meeting"),
        fine: &[
            "PROVED. A frame has five hops. Three frames make one beat. \
             The forward component ends at (6,6,6) in half-cells. \
             CubeWalk.frame_in_cell; CubeWalk.beat_three_cells.",

            "DERIVED. The cell edge is 4 sqrt(ln 2) / 3 Planck lengths. \
             A beat spans 3.330 Planck lengths on each axis and \
             5.77 along the body diagonal. ClosedGroup.lean.",

            "PROVED. PAIR_A samples edge middles at hops \
             1,4,6,9,11,14. PAIR_B samples face middles at hops \
             2,3,7,8,12,13. Both schedules consist of reflected pairs. \
             RelationalEndToEnd.six_pulse_geometry; pair_reflection; \
             interior_strata; interior_exhaustive.",

            "PROVED. On one kept reader, six turns of pi/24 make pi/4. \
             The two records then have zero overlap. \
             RelationalEndToEnd.kept_six_twelfths; ReadStack.kept_stack.",

            "PROVED. If PQ = 0 and PTQ != 0, two states with the same \
             retained view have different retained successors. \
             The cyclic correlation hull is the smallest invariant \
             extension. In finite dimension an injective step is \
             reversible on that hull. \
             RelationalEndToEnd.relational_closure_witness; \
             cyclic_invariant; cyclic_minimal; cyclic_reversible.",

            "PROVED. For M_yx = X_y^H U X_x, a change of local bases \
             sends M_yx to g_y^H M_yx g_x. A supplied unitary polar \
             factor transforms by the same rule. \
             RelationalEndToEnd.link_transform; polar_link_covariant.",

            "MEASURED IN THE ENGINE. ASTRA-SCREEN-1 reports a near-gap \
             lift from 3.60e-5 to 5.08e-3 at (pi,pi,pi), with zero \
             additional zeros on the 48 cubed grid.",

            "STAKED. RELATIONAL_RETURN_ALGEBRA_01 tests accessibility, \
             transfer between distinct copies, the scalar commutant, \
             noncommuting reductions and nonzero CP determinant. \
             The physical return matrices and effective cone remain \
             separate obligations.",

            "ILLUSTRATION. The closed braid shows the repeating order \
             of the beat, not a return to the starting spatial site. \
             CubeWalk.home_cancels gives zero home amplitude. \
             The external ring is a comparison only.",
        ],
        home: (-35.55, -FLAT, 0.66),
    },
```

Replace the story order:

```diff
-pub const TOLD: [u8; 13] =
-    [1, 13, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
+pub const TOLD: [u8; 14] =
+    [1, 14, 13, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
```

No change is needed to `scene(n)`, because the new scene is appended rather than inserted into `SCENES`.

The scene's plain-English sentences avoid introducing `read`, `holon`, `matter`, and `handover` before their existing `TAUGHT` assignments.

---

## 3.2 Scene 1 — establish the corrected anchor

Replace scene 1's sentences:

```rust
sentences: &[
    "Space is made of tiny cells.",
    "Time moves in tiny steps called frames.",
    "A pattern crosses a cell in five hops.",
    "The three directions take turns.",
    "Three frames make one beat.",
    "After one beat each direction is back in its place.",
],
```

Replace its first and last fine-print paragraphs with:

```rust
"THE PROJECT'S READING. A cell has edge \
 4 sqrt(ln 2) / 3 Planck lengths. Three cell edges give \
 4 sqrt(ln 2) Planck lengths. The model identifies one \
 frame with the time light takes to cross a cell edge. \
 ClosedGroup.lean; CELL1_RESULTS.md.",

"PROVED. The forward component crosses one cell from corner \
 to corner in each frame. Its beat ends three cells further \
 along each axis. The five hops have lengths one, one, two, \
 one and one in half-cells. CubeWalk.frame_in_cell; \
 CubeWalk.beat_three_cells.",
```

Retain the existing paragraphs describing the engine cloud and the braid.

---

## 3.3 Scene 3 — explicitly identify the reduced one-body picture

Replace its story entry's `name` and `sentences`:

```rust
name: "what one pattern keeps",
sentences: &[
    "Each frame, things travel and are then read.",
    "A read is what one pattern keeps from a meeting.",
    "Now look at just one of the two patterns.",
    "One direction stays the same.",
    "What lies across it fades a little.",
    "Keeping that part costs something every beat.",
    "Let go, and it fades.",
],
```

Prepend this fine-print paragraph:

```rust
"REDUCED VIEW. The rod represents the retained axis in \
 flavour space. It is not an external physical reader. \
 The live Held engine runs the one-body damping and pump \
 instrument. It does not solve the two-walker encounter.",
```

Keep `Held`, `ReadParams`, `Read::mote_at`, and the existing numerical tests unchanged.

In `read.rs`, change the corresponding label:

```diff
- put(self.at(ln, -ROD_HALF), "the line the read looks along", 0, 12.0, BONE);
+ put(self.at(ln, -ROD_HALF), "the direction kept", 0, 12.0, BONE);
```

The rod is now a coordinate in a reduced state-space diagram, not a physical apparatus.

---

## 3.4 Scene 4 — introduce temporal scaling

Use this story copy:

```rust
sentences: &[
    "Left alone, light keeps going the same way.",
    "Matter can turn around.",
    "Some patterns turn around more often than others.",
    "The shorter the wait between turns, the heavier the pattern.",
    "This is a clock, not a larger block.",
],
chips: &[Chip::OthersFirst, Chip::OurClaim, Chip::Given],
credit: "Feynman",
control: Some("Which one: proton, electron, neutrino"),
fine: &[
    "DERIVED IN THE MODEL. Mass enters through a reversal \
     amplitude. The spatial ladder and the reversal clock \
     are distinct constructions.",

    "GIVEN TEMPORAL ANCHORS. Proton: 1.2e19 frames. \
     Electron: 2.2e22 frames. These rounded reference periods \
     are supplied to the visualization. The encounter scene \
     does not calculate the particle masses.",
],
```

These periods belong on the mass rung, not in the single-beat turn accumulator.

---

## 3.5 Scene 6 — the word structure of the encounter

Replace scene 6's sentences and fine print:

```rust
sentences: &[
    "Look again at the beat where two patterns meet.",
    "The three directions take turns.",
    "Charge depends on when the read takes place.",
    "That gives thirds.",
    "Three colours together hold the thirds exactly.",
    "Five small choices give sixteen allowed patterns.",
],
chips: &[Chip::Drawing, Chip::OurClaim],
credit: "",
control: Some("Which piece of the beat"),
fine: &[
    "PROVED. Five bits with even parity give sixteen words. \
     Their squared charges sum to 16/3 in proton-charge units. \
     Tower.sixteen; Whole.charge_sq.",

    "PROVED. The three-cell step supplies three copies. \
     ForcedThree.three_copies.",

    "ILLUSTRATION. The strand positions and word orbit show \
     the beat's ordering and allowed labels. The marked site \
     is a local encounter, not an external reading plane.",

    "STAKED. Nonzero physical transfer among the three copies \
     is tested by RELATIONAL_RETURN_ALGEBRA_01.",
],
```

The existing `sixteen_words()` calculation remains the word authority.

---

## 3.6 Scene 7 — transport between closed views

```rust
sentences: &[
    "Each whole thing has its own way to keep track.",
    "Two neighbours need a way to compare their settings.",
    "That link is called a handover.",
    "Change either setting and the handover changes with it.",
],
chips: &[Chip::OthersFirst, Chip::OurClaim],
credit: "Weyl; Yang and Mills",
fine: &[
    "PROVED. Projected transport is M_yx = X_y^H U X_x. \
     Under independent local changes of basis it becomes \
     g_y^H M_yx g_x. The unitary polar factor of a supplied \
     polar decomposition transforms by the same rule. \
     RelationalEndToEnd.link_transform; polar_link_covariant.",

    "STAKED. The physical link and its effective dynamics \
     require the joint walk and its closed subspaces.",
],
```

---

## 3.7 Scene 8 — define the object by predictive closure

```rust
sentences: &[
    "A holon is a whole thing.",
    "Keep enough of it to tell what it does next.",
    "Sometimes that means keeping what two smaller things share.",
    "An atom is a whole thing.",
    "So is a drop of water.",
],
chips: &[Chip::OurClaim],
credit: "",
fine: &[
    "PROVED. Predictive closure means that equal retained \
     states have equal retained successors. For complementary \
     P and Q with PQ = 0 this is equivalent to PTQ = 0. \
     RelationalEndToEnd.closure_iff.",

    "PROVED. The span of the forward orbit is the smallest \
     invariant subspace containing the supplied seed set. \
     RelationalEndToEnd.cyclic_minimal.",

    "THE PROJECT'S READING. Physical objects are identified \
     with closed retained descriptions. OBJECT.md.",
],
```

---

# 4. Complete `encounter.rs`

**Path**

```text
engine/crates/holon-draw-ladder/src/scenes/frame/encounter.rs
```

This implementation uses the demonstrated drawing API and existing dependencies only.

It separates:

1. Exact integer walk geometry and contact schedules.
2. Pure diagram generation from explicit state.
3. Clock, controls, viewport fitting, overlays and tile emission.

The encounter geometry uses **hop endpoints**, not the HTML prototype's hop centres. This aligns its contact coordinates directly with `CubeWalk.pos`.

The only dependency change to `beat.rs` is the visibility of its existing word helpers, shown immediately after the module.

```rust
//! Scene 14: a single-beat local relational encounter.
//!
//! Layer 1: integer walk geometry and explicit-state diagram marks.
//! Layer 2: display clock, easing, controls, viewport fit and labels.
//!
//! The closed torus represents cyclic beat order. It is not the
//! spatial trajectory of CubeWalk.pos, whose endpoint is [6,6,6]
//! in half-cells.
//!
//! The return paths and neighbouring polar link are illustrations.
//! No physical return-algebra gate is evaluated by this renderer.

use super::beat::{
    push_ring, sixteen_words, word_colour, AMBER, BONE, PHASE_RGB,
    SAGE, VARIANT_GLOW, VARIANT_METAL,
};
use super::grid::braid_substeps;

use crate::scenes::micro::{faded, tile};
use crate::story::{self, Chip, Control, Readout};
use crate::view::View;
use crate::{Label, Overlay, Scene};

use holon_draw::ladder::Status;
use holon_draw::{Instance, Kind, Tile, PARAM_FLOOR};

use std::f64::consts::{LN_2, PI, TAU};

pub const ENCOUNTER_LO: f64 = super::GRID_TOP;
pub const ENCOUNTER_HI: f64 = super::ENCOUNTER_TOP;
pub const ENCOUNTER_UNIT: i32 = -35;

pub const PAIR_A: [usize; 6] = [1, 4, 6, 9, 11, 14];
pub const PAIR_B: [usize; 6] = [2, 3, 7, 8, 12, 13];

pub const HOPS: usize = 15;
pub const CONTACTS: usize = 6;
pub const CONTACT_TURN: f64 = PI / 24.0;

const PHASE_SECONDS: f64 = 6.0;
const SEGMENTS: usize = 150;

const SOLID_TILE: u64 = 0x5200_1400;
const THIN_TILE: u64 = 0x5200_1401;

type P = [f64; 3];
type Rgb = [u8; 3];

const ZERO: P = [0.0; 3];

/// The drawing is a magnified state-space diagram.
/// No physical scale is inferred from this magnification.
const DIAGRAM_MAG: f64 = 36.0;

// ---------------------------------------------------------------------
// 1. Exact walk and contact geometry.
// ---------------------------------------------------------------------

#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub enum Pair {
    #[default]
    A,
    B,
}

impl Pair {
    pub const fn schedule(self) -> &'static [usize; CONTACTS] {
        match self {
            Self::A => &PAIR_A,
            Self::B => &PAIR_B,
        }
    }

    pub const fn label(self) -> &'static str {
        match self {
            Self::A => "PAIR_A: Edge Middles (1,4)",
            Self::B => "PAIR_B: Face Middles (2,3)",
        }
    }

    pub const fn odd(self) -> usize {
        match self {
            Self::A => 1,
            Self::B => 2,
        }
    }

    pub fn contains(self, hop: usize) -> bool {
        self.schedule().contains(&hop)
    }

    pub fn pulses(self, completed: usize) -> usize {
        self.schedule()
            .iter()
            .filter(|&&h| h <= completed.min(HOPS))
            .count()
    }

    pub fn turn(self, completed: usize) -> f64 {
        self.pulses(completed) as f64 * CONTACT_TURN
    }
}

/// CubeWalk.pos: forward component, in integer half-cells.
///
/// A frame rotates the axes and executes a,b,c,b,a
/// with lengths 1,1,2,1,1.
pub fn cube_pos(hops: usize) -> [i32; 3] {
    let mut p = [0i32; 3];

    for j in 0..hops.min(HOPS) {
        let frame = (j / 5) as u64;
        let (axis, full) = braid_substeps(frame)[j % 5];
        p[axis] += if full { 2 } else { 1 };
    }

    p
}

/// 0 = corner, 1 = edge middle, 2 = face middle,
/// 3 = body centre.
pub fn odd_count(p: [i32; 3]) -> usize {
    p.iter().filter(|&&x| x.rem_euclid(2) == 1).count()
}

pub fn cell_planck() -> f64 {
    4.0 * LN_2.sqrt() / 3.0
}

pub fn step_planck() -> f64 {
    3.0 * cell_planck()
}

pub fn diagonal_planck() -> f64 {
    3.0_f64.sqrt() * step_planck()
}

pub fn record_overlap(pulses: usize) -> f64 {
    let n = pulses.min(CONTACTS);

    if n == CONTACTS {
        // Exact endpoint supplied by kept_six_twelfths.
        0.0
    } else {
        (2.0 * n as f64 * CONTACT_TURN).cos()
    }
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum EncounterPhase {
    Separate,
    Encounter,
    Closed,
    Scale,
}

impl EncounterPhase {
    pub const fn label(self) -> &'static str {
        match self {
            Self::Separate => "1: Separate",
            Self::Encounter => "2: Encounter",
            Self::Closed => "3: Closed Object",
            Self::Scale => "4: 27-to-1 Scale",
        }
    }
}

/// All inputs of the pure marks function.
/// Hop position is measured in hops, not seconds.
#[derive(Clone, Copy, Debug)]
pub struct EncounterState {
    pub phase: EncounterPhase,
    pub pair: Pair,
    pub hop: f64,
    pub join: f64,
    pub orbit: f64,
    pub nesting: f64,
    pub old_ring: bool,
}

impl Default for EncounterState {
    fn default() -> Self {
        Self {
            phase: EncounterPhase::Separate,
            pair: Pair::A,
            hop: 0.0,
            join: 0.0,
            orbit: 0.0,
            nesting: 0.0,
            old_ring: false,
        }
    }
}

impl EncounterState {
    pub fn completed(&self) -> usize {
        self.hop.clamp(0.0, HOPS as f64).floor() as usize
    }

    pub fn pulses(&self) -> usize {
        match self.phase {
            EncounterPhase::Separate => 0,
            EncounterPhase::Encounter => {
                self.pair.pulses(self.completed())
            }
            EncounterPhase::Closed | EncounterPhase::Scale => CONTACTS,
        }
    }

    pub fn turn(&self) -> f64 {
        self.pulses() as f64 * CONTACT_TURN
    }

    pub fn overlap(&self) -> f64 {
        record_overlap(self.pulses())
    }
}

// ---------------------------------------------------------------------
// 2. Diagram geometry. No wall clock or viewport.
// ---------------------------------------------------------------------

fn add(a: P, b: P) -> P {
    [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
}

fn mul(a: P, k: f64) -> P {
    [a[0] * k, a[1] * k, a[2] * k]
}

fn mix(a: P, b: P, u: f64) -> P {
    add(mul(a, 1.0 - u), mul(b, u))
}

fn p32(p: P) -> [f32; 3] {
    [p[0] as f32, p[1] as f32, p[2] as f32]
}

fn rgba(c: Rgb, a: u8) -> [u8; 4] {
    [c[0], c[1], c[2], a]
}

fn sphere(
    out: &mut Vec<Instance>,
    p: P,
    radius: f64,
    c: Rgb,
    alpha: u8,
) {
    let mut m = Instance::new(
        Kind::Sphere,
        p32(p),
        [radius as f32, 0.0, 0.0],
    )
    .colour(rgba(c, alpha));

    m.variant = VARIANT_GLOW;
    out.push(m);
}

fn rod(
    out: &mut Vec<Instance>,
    a: P,
    b: P,
    radius: f64,
    c: Rgb,
    alpha: u8,
    variant: u8,
) {
    if p32(a) == p32(b) {
        return;
    }

    let mut m = Instance::new(
        Kind::Rod,
        p32(a),
        [radius as f32, 0.0, 0.0],
    )
    .colour(rgba(c, alpha));

    m.aux = p32(b);
    m.variant = variant;
    out.push(m);
}

fn line(
    out: &mut Vec<Instance>,
    a: P,
    b: P,
    width: f64,
    c: Rgb,
    alpha: u8,
) {
    if p32(a) == p32(b) {
        return;
    }

    let mut m = Instance::new(
        Kind::Line,
        p32(a),
        [width as f32, 0.0, 0.0],
    )
    .colour(rgba(c, alpha));

    m.aux = p32(b);
    out.push(m);
}

fn cube(
    out: &mut Vec<Instance>,
    center: P,
    side: f64,
    c: Rgb,
    alpha: u8,
) {
    out.push(
        Instance::new(
            Kind::Box,
            p32(center),
            [side as f32; 3],
        )
        .colour(rgba(c, alpha)),
    );
}

/// Reflected separation profile.
///
/// Within a frame u is measured from 0 to 5 hops.
/// The zero sets are exactly {1,4} and {2,3}.
///
/// The explicit endpoint branch prevents floating-point
/// trigonometric residue from separating a contact.
fn separation(pair: Pair, h: f64) -> f64 {
    let u = h.rem_euclid(5.0);

    let a = match pair {
        Pair::A => 1.0,
        Pair::B => 2.0,
    };

    if u == a || u == 5.0 - a {
        return 0.0;
    }

    let threshold = (TAU * a / 5.0).cos();
    let v = (TAU * u / 5.0).cos() - threshold;

    if v >= 0.0 {
        v / (1.0 - threshold)
    } else {
        v / (1.0 + threshold)
    }
}

/// A three-lobed closed beat diagram.
///
/// `sign` distinguishes the two constituent backbones.
/// The join parameter controls centre separation only.
#[derive(Clone, Copy, Debug)]
struct Loop {
    center: P,
    radius: f64,
    height: f64,
    sign: f64,
    pair: Pair,
}

impl Loop {
    fn backbone(self, h: f64) -> P {
        let h = h.rem_euclid(HOPS as f64);
        let a = TAU * h / HOPS as f64;

        let r = self.radius * (1.0 - 0.145 * (3.0 * a).cos());

        add(
            self.center,
            [
                r * a.cos(),
                r * a.sin(),
                self.sign * self.height * separation(self.pair, h),
            ],
        )
    }

    fn strand(self, h: f64, phase: usize) -> P {
        let h = h.rem_euclid(HOPS as f64);
        let a = TAU * h / HOPS as f64;

        // Four full twists in a beat:
        // +1/3 turn modulo one at each frame boundary.
        let twist = 4.0 * a
            - 0.28 * (3.0 * a).sin()
            + phase as f64 * TAU / 3.0
            + if self.sign < 0.0 { PI } else { 0.0 };

        // Collapse the strand bundle at a scheduled encounter.
        // Both walkers then share the exact same contact point.
        let z = separation(self.pair, h);
        let neck = (z.abs() * 4.0).min(1.0);
        let tube = self.radius * 0.105 * neck;

        let radial = tube * twist.cos();
        let vertical = tube * twist.sin();

        add(
            self.backbone(h),
            [
                radial * a.cos(),
                radial * a.sin(),
                vertical,
            ],
        )
    }
}

fn loops(state: &EncounterState) -> [Loop; 2] {
    let joined = state.join.clamp(0.0, 1.0);

    let (center, radius, height, distance) = match state.phase {
        EncounterPhase::Separate => (ZERO, 0.54, 0.16, 0.84),

        EncounterPhase::Encounter => (
            ZERO,
            0.54 + 0.18 * joined,
            0.16 + 0.09 * joined,
            0.84 * (1.0 - joined),
        ),

        EncounterPhase::Closed => (
            [-0.42, 0.0, 0.08],
            0.52,
            0.15,
            0.0,
        ),

        EncounterPhase::Scale => {
            let u = state.nesting.clamp(0.0, 1.0);

            (
                [-0.42 * (1.0 - u), 0.0, 0.08 * (1.0 - u)],
                0.52 - 0.35 * u,
                0.15 - 0.095 * u,
                0.0,
            )
        }
    };

    [
        Loop {
            center: add(center, [-distance, 0.0, 0.0]),
            radius,
            height,
            sign: 1.0,
            pair: state.pair,
        },
        Loop {
            center: add(center, [distance, 0.0, 0.0]),
            radius,
            height,
            sign: -1.0,
            pair: state.pair,
        },
    ]
}

#[derive(Default)]
pub struct EncounterMarks {
    pub solid: Vec<Instance>,
    pub thin: Vec<Instance>,
}

fn draw_loop(
    out: &mut EncounterMarks,
    lp: Loop,
    state: &EncounterState,
    segments: usize,
    details: bool,
) {
    let radius = 0.027 * lp.radius;

    for (phase, &c) in PHASE_RGB.iter().enumerate() {
        for j in 0..segments {
            let h0 = HOPS as f64 * j as f64 / segments as f64;
            let h1 = HOPS as f64 * (j + 1) as f64 / segments as f64;

            rod(
                &mut out.solid,
                lp.strand(h0, phase),
                lp.strand(h1, phase),
                radius,
                c,
                if lp.sign > 0.0 { 240 } else { 200 },
                if lp.sign > 0.0 {
                    VARIANT_GLOW
                } else {
                    VARIANT_METAL
                },
            );
        }
    }

    if !details {
        return;
    }

    for h in 1..=HOPS {
        let frame = (h - 1) / 5;
        let index = (h - 1) % 5;
        let (axis, _) = braid_substeps(frame as u64)[index];

        let boundary = h % 5 == 0;
        let hit = state.pair.contains(h);
        let joined = state.join >= 1.0;

        // One mark per shared contact is added by draw_contacts.
        if hit && joined && state.phase != EncounterPhase::Separate {
            continue;
        }

        sphere(
            &mut out.solid,
            lp.backbone(h as f64),
            lp.radius * if boundary { 0.067 } else { 0.039 },
            if boundary { BONE } else { PHASE_RGB[axis] },
            if boundary { 235 } else { 175 },
        );
    }

    sphere(
        &mut out.solid,
        lp.backbone(state.hop),
        lp.radius * 0.079,
        BONE,
        255,
    );
}

fn draw_contacts(
    out: &mut EncounterMarks,
    state: &EncounterState,
    lp: Loop,
) {
    if state.phase == EncounterPhase::Separate || state.join < 1.0 {
        return;
    }

    let n = state.pulses();

    for (i, &h) in state.pair.schedule().iter().enumerate() {
        let p = lp.backbone(h as f64);
        let visited = i < n;

        let hot = state.phase == EncounterPhase::Encounter
            && visited
            && state.hop - h as f64 < 0.65;

        sphere(
            &mut out.solid,
            p,
            lp.radius * if hot { 0.108 } else { 0.068 },
            if hot {
                BONE
            } else if visited {
                AMBER
            } else {
                SAGE
            },
            if visited { 250 } else { 100 },
        );

        // A local event halo, never an imposed external plane.
        if hot {
            push_ring(
                &mut out.thin,
                p32(p),
                (lp.radius * 0.19) as f32,
                (lp.radius * 0.012) as f32,
                rgba(AMBER, 235),
                24,
            );
        }
    }
}

/// The actual integer forward path, placed beside the torus
/// during the encounter. The three cubes are consecutive cells.
fn walk_point(h: usize) -> P {
    let p = cube_pos(h);

    [
        -1.34 + 0.075 * p[0] as f64,
        -0.22 + 0.075 * p[1] as f64,
        -0.22 + 0.075 * p[2] as f64,
    ]
}

fn draw_walk_inset(
    out: &mut EncounterMarks,
    state: &EncounterState,
) {
    for frame in 0..3 {
        let p = walk_point(frame * 5);

        cube(
            &mut out.thin,
            add(p, [0.075; 3]),
            0.15,
            BONE,
            62,
        );
    }

    for h in 1..=HOPS {
        let p = walk_point(h);
        let (axis, _) = braid_substeps(((h - 1) / 5) as u64)
            [(h - 1) % 5];

        line(
            &mut out.thin,
            walk_point(h - 1),
            p,
            0.006,
            PHASE_RGB[axis],
            225,
        );

        if state.pair.contains(h) {
            let visited = h <= state.completed();

            sphere(
                &mut out.solid,
                p,
                0.019,
                if visited { AMBER } else { SAGE },
                if visited { 255 } else { 125 },
            );
        }
    }
}

fn word_position(center: P, index: usize, q6: i8, orbit: f64) -> P {
    let a = TAU * index as f64 / 16.0 + orbit;
    let r = 0.91;

    add(
        center,
        [
            r * a.cos(),
            r * a.sin(),
            0.035 * q6 as f64,
        ],
    )
}

fn draw_words(
    out: &mut EncounterMarks,
    center: P,
    orbit: f64,
) {
    let words = sixteen_words();

    for (i, w) in words.iter().enumerate() {
        let p = word_position(center, i, w.q6, orbit);
        let active = i == 15;
        let c = word_colour(w);

        sphere(
            &mut out.solid,
            p,
            if active { 0.048 } else { 0.028 },
            if active { BONE } else { c },
            if active { 255 } else { 215 },
        );

        if active {
            let a = TAU * i as f64 / 16.0 + orbit;

            let rim = add(
                center,
                [0.60 * a.cos(), 0.60 * a.sin(), 0.0],
            );

            line(&mut out.thin, rim, p, 0.004, AMBER, 175);
        }
    }
}

fn copy_nodes(center: P) -> [P; 3] {
    [
        add(center, [-0.35, 0.0, -0.48]),
        add(center, [0.0, 0.0, -0.48]),
        add(center, [0.35, 0.0, -0.48]),
    ]
}

/// Three copies are established.
/// The dashed transfer paths are the staked gate.
fn draw_returns(
    out: &mut EncounterMarks,
    center: P,
    orbit: f64,
) {
    let nodes = copy_nodes(center);

    for &p in &nodes {
        sphere(&mut out.solid, p, 0.043, SAGE, 240);
    }

    for m in 0..2 {
        let a = nodes[m];
        let b = nodes[m + 1];

        for direction in [-1.0, 1.0] {
            let point = |u: f64| {
                let mut p = mix(a, b, u);
                p[2] += direction * 0.068 * (PI * u).sin();
                p
            };

            for j in (0..16).step_by(2) {
                line(
                    &mut out.thin,
                    point(j as f64 / 16.0),
                    point((j + 1) as f64 / 16.0),
                    0.004,
                    SAGE,
                    155,
                );
            }

            // A moving guide identifies the candidate path.
            // It is not a measured transfer probability.
            let u = (orbit / TAU + m as f64 * 0.5)
                .rem_euclid(1.0);

            let u = if direction > 0.0 { u } else { 1.0 - u };

            sphere(
                &mut out.solid,
                point(u),
                0.016,
                SAGE,
                170,
            );
        }
    }
}

const NEIGHBOUR: P = [1.10, 0.0, 0.08];

fn draw_neighbour(
    out: &mut EncounterMarks,
    state: &EncounterState,
    center: P,
) {
    for sign in [-1.0, 1.0] {
        let lp = Loop {
            center: NEIGHBOUR,
            radius: 0.245,
            height: 0.073,
            sign,
            pair: state.pair,
        };

        draw_loop(out, lp, state, 60, false);
    }

    let a = add(center, [0.58, 0.0, 0.0]);
    let b = add(NEIGHBOUR, [-0.28, 0.0, 0.0]);

    let point = |u: f64| -> P {
        let a0 = TAU * 2.0 * u;
        let radius = 0.047 * (PI * u).sin();

        add(
            mix(a, b, u),
            [
                0.0,
                radius * a0.cos(),
                radius * a0.sin(),
            ],
        )
    };

    for j in 0..32 {
        line(
            &mut out.thin,
            point(j as f64 / 32.0),
            point((j + 1) as f64 / 32.0),
            0.007,
            SAGE,
            220,
        );
    }

    let u = (state.orbit / TAU).rem_euclid(1.0);

    sphere(&mut out.solid, point(u), 0.023, BONE, 230);
}

fn draw_blocks(out: &mut EncounterMarks, nesting: f64) {
    let u = nesting.clamp(0.0, 1.0);
    let side = 0.47;
    let alpha = (115.0 * u) as u8;

    if alpha == 0 {
        return;
    }

    for z in -1..=1 {
        for y in -1..=1 {
            for x in -1..=1 {
                let p = [
                    x as f64 * side,
                    y as f64 * side,
                    z as f64 * side,
                ];

                let core = x == 0 && y == 0 && z == 0;

                cube(
                    &mut out.thin,
                    p,
                    side,
                    if core { AMBER } else { SAGE },
                    if core {
                        (225.0 * u) as u8
                    } else {
                        alpha
                    },
                );
            }
        }
    }

    // Exact 3:1 parent/child side ratio.
    cube(
        &mut out.thin,
        ZERO,
        3.0 * side,
        BONE,
        (220.0 * u) as u8,
    );

    // Next tier, deliberately faint.
    cube(
        &mut out.thin,
        ZERO,
        9.0 * side,
        SAGE,
        (28.0 * u) as u8,
    );

    for axis in 0..3 {
        let mut p = [-1.5 * side; 3];
        let a = p;

        p[axis] += 3.0 * side;

        line(
            &mut out.thin,
            a,
            p,
            0.007,
            PHASE_RGB[axis],
            (230.0 * u) as u8,
        );
    }
}

/// Explicitly non-fundamental comparison geometry.
fn draw_old_ring(out: &mut EncounterMarks, center: P) {
    let center = add(center, [0.0, 0.0, 0.33]);

    push_ring(
        &mut out.thin,
        p32(center),
        0.63,
        0.006,
        rgba(BONE, 145),
        48,
    );

    rod(
        &mut out.solid,
        add(center, [-0.63, 0.0, 0.0]),
        add(center, [-1.04, 0.0, 0.0]),
        0.015,
        BONE,
        155,
        VARIANT_METAL,
    );
}

/// Pure marks: the explicit state determines every emitted mark.
///
/// The integer schedule is separate from the illustrative embedding.
pub fn encounter_marks(state: &EncounterState) -> EncounterMarks {
    let mut out = EncounterMarks {
        solid: Vec::with_capacity(1400),
        thin: Vec::with_capacity(220),
    };

    let pair = loops(state);

    for lp in pair {
        draw_loop(&mut out, lp, state, SEGMENTS, true);
    }

    draw_contacts(&mut out, state, pair[0]);

    match state.phase {
        EncounterPhase::Separate => {}

        EncounterPhase::Encounter => {
            draw_walk_inset(&mut out, state);
        }

        EncounterPhase::Closed => {
            draw_words(&mut out, pair[0].center, state.orbit);
            draw_returns(&mut out, pair[0].center, state.orbit);
            draw_neighbour(&mut out, state, pair[0].center);
        }

        EncounterPhase::Scale => {
            draw_blocks(&mut out, state.nesting);
        }
    }

    if state.old_ring {
        draw_old_ring(&mut out, pair[0].center);
    }

    out
}

// ---------------------------------------------------------------------
// 3. Display/animation layer.
// ---------------------------------------------------------------------

fn ease(u: f64) -> f64 {
    let u = u.clamp(0.0, 1.0);
    u * u * (3.0 - 2.0 * u)
}

/// Control slot values for the primary phase selection.
const PHASE_STOPS: [(&str, f64); 5] = [
    ("Auto", 0.0),
    ("Apart", 1.0),
    ("Meet", 2.0),
    ("Whole", 3.0),
    ("Scale", 4.0),
];

/// Dedicated commands sent by the two supplemental story buttons.
/// They lie outside the phase slider's numerical domain.
pub const TOGGLE_PAIR: f64 = 10.0;
pub const TOGGLE_RING: f64 = 11.0;

#[derive(Default)]
pub struct Encounter {
    elapsed: f64,
    selection: u8,
    pair: Pair,
    old_ring: bool,
}

impl Encounter {
    pub fn new() -> Self {
        Self::default()
    }

    pub fn selected_pair(&self) -> Pair {
        self.pair
    }

    pub fn comparing_old_ring(&self) -> bool {
        self.old_ring
    }

    pub fn toggle_pair(&mut self) {
        self.pair = match self.pair {
            Pair::A => Pair::B,
            Pair::B => Pair::A,
        };
    }

    pub fn toggle_ring(&mut self) {
        self.old_ring = !self.old_ring;
    }

    pub fn state(&self) -> EncounterState {
        let cycle = self.elapsed / PHASE_SECONDS;
        let auto = self.selection == 0;

        let index = if auto {
            (cycle.floor() as usize) % 4
        } else {
            self.selection.saturating_sub(1) as usize
        };

        let phase = match index {
            0 => EncounterPhase::Separate,
            1 => EncounterPhase::Encounter,
            2 => EncounterPhase::Closed,
            _ => EncounterPhase::Scale,
        };

        let u = cycle.fract();

        // In the encounter phase the approach happens before
        // the beat starts. No scheduled contact is counted
        // while the two centres are still apart.
        let join = match phase {
            EncounterPhase::Separate => 0.0,
            EncounterPhase::Encounter => ease(u / 0.12),
            _ => 1.0,
        };

        let beat_u = match phase {
            EncounterPhase::Encounter => {
                ((u - 0.12) / 0.80).clamp(0.0, 1.0)
            }
            _ => u,
        };

        let nesting = if phase == EncounterPhase::Scale {
            ease(u / 0.55)
        } else {
            0.0
        };

        EncounterState {
            phase,
            pair: self.pair,
            hop: HOPS as f64 * beat_u,
            join,
            orbit: TAU * u,
            nesting,
            old_ring: self.old_ring,
        }
    }

    /// The available story API has one slider.
    /// Supplemental tagged buttons dispatch two additional
    /// commands through set_control.
    pub fn controls(&self) -> [Control; 3] {
        [
            Control {
                label: "Which part of the meeting",
                lo: 0.0,
                hi: 4.0,
                value: self.selection as f64,
                log: false,
                stops: PHASE_STOPS.to_vec(),
                button: false,
            },
            Control {
                label: match self.pair {
                    Pair::A => "Edge middles",
                    Pair::B => "Face middles",
                },
                lo: 0.0,
                hi: 1.0,
                value: if self.pair == Pair::B { 1.0 } else { 0.0 },
                log: false,
                stops: vec![
                    ("PAIR_A: Edge Middles (1,4)", 0.0),
                    ("PAIR_B: Face Middles (2,3)", 1.0),
                ],
                button: true,
            },
            Control {
                label: if self.old_ring {
                    "Old external ring"
                } else {
                    "Relational encounter"
                },
                lo: 0.0,
                hi: 1.0,
                value: if self.old_ring { 1.0 } else { 0.0 },
                log: false,
                stops: vec![
                    ("Relational Encounter", 0.0),
                    ("Old External Ring", 1.0),
                ],
                button: true,
            },
        ]
    }

    /// Scale the dimensionless diagram to the available viewport.
    ///
    /// The physical numbers are independent of this fit.
    fn fit(&self, view: &View) -> f64 {
        let Some(origin) = view.project(ZERO) else {
            return DIAGRAM_MAG;
        };

        let mut dx = 0.0_f64;
        let mut dy = 0.0_f64;

        for axis in 0..3 {
            let mut p = ZERO;
            p[axis] = 1.0;

            if let Some(q) = view.project(p) {
                dx += (q[0] - origin[0]).abs();
                dy += (q[1] - origin[1]).abs();
            }
        }

        let width = (view.width - view.inset_right).max(1.0);
        let height = (view.height - view.inset_bottom).max(1.0);

        let extent = 1.55;
        let xfit = 0.45 * width / (extent * dx.max(1e-12));
        let yfit = 0.39 * height / (extent * dy.max(1e-12));

        xfit.min(yfit).clamp(0.05, DIAGRAM_MAG)
    }

    pub fn marks(&self) -> EncounterMarks {
        encounter_marks(&self.state())
    }

    pub fn marks_at(&self, k: f64) -> EncounterMarks {
        let mut marks = self.marks();
        let scale = k as f32;

        for m in marks.solid.iter_mut().chain(marks.thin.iter_mut()) {
            for axis in 0..3 {
                m.pos[axis] *= scale;
                m.aux[axis] *= scale;
            }

            if m.kind == Kind::Box {
                for size in &mut m.size {
                    *size *= scale;
                }
            } else {
                m.size[0] *= scale;
            }
        }

        marks
    }

    fn output(&self, alpha: f64, k: f64) -> Vec<Tile> {
        let marks = self.marks_at(k);

        let mut a = faded(tile(SOLID_TILE, 0, marks.solid), alpha);
        let mut b = faded(tile(THIN_TILE, 1, marks.thin), alpha);

        a.params[PARAM_FLOOR] = 0.6;
        b.params[PARAM_FLOOR] = 0.6;

        vec![a, b]
    }

    pub fn line_text(&self) -> String {
        let s = self.state();
        let n = s.pulses();

        let turn = match n {
            0 => "0".to_string(),
            6 => "pi/4".to_string(),
            n => format!("{n} pi/24"),
        };

        format!(
            "{} · {} · hop {}/15 · {}/6 contacts · {}",
            s.phase.label(),
            s.pair.label(),
            s.completed(),
            n,
            turn,
        )
    }
}

impl Scene for Encounter {
    fn name(&self) -> &'static str {
        "when two patterns meet"
    }

    fn unit(&self) -> i32 {
        ENCOUNTER_UNIT
    }

    fn status(&self) -> Status {
        Status::Illustration
    }

    fn source(&self) -> &'static str {
        "PROVED: CubeWalk.frame_in_cell, beat_three_cells; \
         RelationalEndToEnd.six_pulse_geometry, interior_strata, \
         kept_six_twelfths, relational_closure_witness, \
         cyclic_minimal, polar_link_covariant. \
         DERIVED: cell and beat scale from ClosedGroup.lean. \
         STAKED: physical two-walker return algebra and effective cone. \
         The torus and transfer paths are diagrams."
    }

    fn span(&self) -> (f64, f64) {
        (ENCOUNTER_LO, ENCOUNTER_HI)
    }

    fn cut_below(&self) -> bool {
        true
    }

    fn cut_above(&self) -> bool {
        true
    }

    fn story(&self) -> &'static [u8] {
        &[14]
    }

    fn chips(&self, _z: f64) -> Vec<Chip> {
        story::scene(14).chips.to_vec()
    }

    fn begin(&mut self, _n: u8) {
        *self = Self::new();
    }

    fn advance(&mut self, dt: f64) {
        if dt.is_finite() && dt > 0.0 {
            self.elapsed =
                (self.elapsed + dt.min(0.1))
                    .rem_euclid(4.0 * PHASE_SECONDS);
        }
    }

    fn control(&self) -> Option<Control> {
        let [phase, _, _] = self.controls();
        Some(phase)
    }

    fn set_control(&mut self, v: f64) {
        if !v.is_finite() {
            return;
        }

        if v == TOGGLE_PAIR {
            self.toggle_pair();
            return;
        }

        if v == TOGGLE_RING {
            self.toggle_ring();
            return;
        }

        let selected = v.round().clamp(0.0, 4.0) as u8;

        if selected != self.selection {
            self.selection = selected;
            self.elapsed = 0.0;
        }
    }

    fn action_line(&self, _z: f64, _width_px: f64) -> Option<String> {
        Some(self.line_text())
    }

    fn readouts(&self, z: f64, width_px: f64) -> Vec<Readout> {
        let s = self.state();
        let mut r = story::view_readouts(z, width_px);

        r.extend([
            Readout {
                label: "cell edge",
                value: cell_planck(),
                unit: "l_P",
                engine_fn: "encounter::cell_planck",
            },
            Readout {
                label: "beat along one axis",
                value: step_planck(),
                unit: "l_P",
                engine_fn: "encounter::step_planck",
            },
            Readout {
                label: "beat body diagonal",
                value: diagonal_planck(),
                unit: "l_P",
                engine_fn: "encounter::diagonal_planck",
            },
            Readout {
                label: "completed hops",
                value: s.completed() as f64,
                unit: "of 15",
                engine_fn: "EncounterState::completed",
            },
            Readout {
                label: "contacts on the kept reader",
                value: s.pulses() as f64,
                unit: "of 6",
                engine_fn: "EncounterState::pulses",
            },
            Readout {
                label: "turn accumulated",
                value: s.turn(),
                unit: "rad",
                engine_fn: "EncounterState::turn",
            },
            Readout {
                label: "overlap of the two records",
                value: s.overlap(),
                unit: "",
                engine_fn: "encounter::record_overlap",
            },
        ]);

        r
    }

    fn overlay(&self, _z: f64, view: &View) -> Overlay {
        let state = self.state();
        let pair = loops(&state);
        let k = self.fit(view);

        let d = view.dpr as f32;
        let w = (view.width - view.inset_right).max(1.0) as f32;
        let h = (view.height - view.inset_bottom).max(1.0) as f32;

        let mut labels = Vec::new();
        let mut occupied: Vec<[f32; 4]> = Vec::new();

        // Every label uses the same model-space transform as tiles_in.
        let mut put = |p: P, text: &str, dy: f32, c: Rgb, style: u8| {
            let Some([sx, sy]) = view.project(mul(p, k)) else {
                return;
            };

            let tw =
                text.chars().count() as f32
                    * if style == 1 { 7.5 } else { 6.7 }
                    * d;

            let lh = 15.0 * d;
            let pad = 6.0 * d;

            if tw + 2.0 * pad > w || lh + 2.0 * pad > h {
                return;
            }

            let left = (sx as f32 - 0.5 * tw)
                .clamp(pad, (w - tw - pad).max(pad));

            let top = (sy as f32 + dy * d)
                .clamp(pad, (h - lh - pad).max(pad));

            for offset in [
                0.0_f32, 1.0, -1.0, 2.0, -2.0, 3.0, -3.0,
                4.0, -4.0,
            ] {
                let y = (top + offset * (lh + 3.0 * d))
                    .clamp(pad, (h - lh - pad).max(pad));

                let rect = [left, y, left + tw, y + lh];

                let overlaps = occupied.iter().any(|r| {
                    rect[0] < r[2]
                        && r[0] < rect[2]
                        && rect[1] < r[3]
                        && r[1] < rect[3]
                });

                if overlaps {
                    continue;
                }

                occupied.push(rect);

                labels.push(Label {
                    text: text.to_owned(),
                    x: left,
                    y,
                    align: -1,
                    style,
                    colour: rgba(c, 235),
                });

                break;
            }
        };

        match state.phase {
            EncounterPhase::Separate => {
                put(
                    pair[0].center,
                    "first pattern",
                    -76.0,
                    BONE,
                    1,
                );

                put(
                    pair[1].center,
                    "second pattern",
                    -76.0,
                    BONE,
                    1,
                );

                put(
                    [0.0, 0.0, -0.58],
                    "3 frames · 15 hops · no contacts",
                    18.0,
                    SAGE,
                    0,
                );

                put(
                    [0.0, 0.0, -0.58],
                    "3.330 l_P per axis · 5.77 l_P diagonal",
                    37.0,
                    BONE,
                    0,
                );
            }

            EncounterPhase::Encounter => {
                let n = state.pulses();

                put(
                    [0.0, 0.0, 0.72],
                    state.pair.label(),
                    -24.0,
                    SAGE,
                    1,
                );

                let turn = if n == CONTACTS {
                    "6 x pi/24 = pi/4".to_owned()
                } else {
                    format!("{n} x pi/24")
                };

                put(
                    [0.0, 0.0, -0.67],
                    &turn,
                    20.0,
                    AMBER,
                    1,
                );

                if n > 0 {
                    let hit = state.pair.schedule()[n - 1];

                    put(
                        pair[0].backbone(hit as f64),
                        &format!("local contact {n} of 6"),
                        -25.0,
                        AMBER,
                        1,
                    );
                }

                put(
                    walk_point(8),
                    "forward path",
                    24.0,
                    BONE,
                    0,
                );

                put(
                    [0.0, 0.0, -0.67],
                    "PROVED: if PTQ != 0, P alone fails",
                    40.0,
                    BONE,
                    0,
                );
            }

            EncounterPhase::Closed => {
                let center = pair[0].center;
                let nodes = copy_nodes(center);

                put(
                    add(center, [0.0, 0.0, 0.60]),
                    "closed relational view",
                    -28.0,
                    BONE,
                    1,
                );

                let word = sixteen_words()[15];

                put(
                    word_position(center, 15, word.q6, state.orbit),
                    "16 even-parity words",
                    -24.0,
                    AMBER,
                    0,
                );

                put(
                    nodes[1],
                    "STAKED: 0 <-> 1 <-> 2",
                    22.0,
                    SAGE,
                    1,
                );

                put(
                    [0.50, 0.0, 0.08],
                    "L_yx · polar link",
                    -24.0,
                    SAGE,
                    1,
                );

                put(
                    NEIGHBOUR,
                    "neighbour",
                    40.0,
                    BONE,
                    0,
                );
            }

            EncounterPhase::Scale => {
                put(
                    [0.0, 0.0, 0.85],
                    "27 smaller blocks · one parent",
                    -25.0,
                    BONE,
                    1,
                );

                put(
                    ZERO,
                    "the retained whole",
                    24.0,
                    AMBER,
                    0,
                );

                put(
                    [0.0, 0.0, -0.85],
                    "tier j · side 3^j cells",
                    20.0,
                    SAGE,
                    1,
                );
            }
        }

        if state.old_ring {
            put(
                add(pair[0].center, [-0.83, 0.0, 0.33]),
                "old external ring · comparison",
                -25.0,
                BONE,
                0,
            );
        }

        Overlay {
            marks: Vec::new(),
            labels,
        }
    }

    fn tiles_in(
        &mut self,
        _z: f64,
        _clock: f64,
        alpha: f64,
        view: &View,
    ) -> Vec<Tile> {
        self.output(alpha, self.fit(view))
    }

    fn tiles(
        &mut self,
        z: f64,
        _clock: f64,
        alpha: f64,
    ) -> Vec<Tile> {
        let home = story::scene(14).home;
        let view = View::posed(z, ENCOUNTER_UNIT, home.1, home.2);

        self.output(alpha, self.fit(&view))
    }
}

// ---------------------------------------------------------------------
// 4. Tests.
// ---------------------------------------------------------------------

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn exact_forward_walk() {
        assert_eq!(cube_pos(0), [0, 0, 0]);
        assert_eq!(cube_pos(5), [2, 2, 2]);
        assert_eq!(cube_pos(10), [4, 4, 4]);
        assert_eq!(cube_pos(15), [6, 6, 6]);

        for frame in 0..3 {
            let start = cube_pos(5 * frame);
            let end = cube_pos(5 * frame + 5);

            let odd: Vec<_> = (0..=5)
                .map(|i| odd_count(cube_pos(5 * frame + i)))
                .collect();

            assert_eq!(odd, vec![0, 1, 2, 2, 1, 0]);

            for i in 0..=5 {
                let p = cube_pos(5 * frame + i);
                let q = cube_pos(5 * frame + 5 - i);

                for axis in 0..3 {
                    assert_eq!(
                        p[axis] + q[axis],
                        start[axis] + end[axis]
                    );
                }
            }
        }
    }

    #[test]
    fn exact_pair_coordinates() {
        let expected_a = [
            [1, 0, 0],
            [1, 2, 2],
            [2, 3, 2],
            [4, 3, 4],
            [4, 4, 5],
            [6, 6, 5],
        ];

        let expected_b = [
            [1, 1, 0],
            [1, 1, 2],
            [2, 3, 3],
            [4, 3, 3],
            [5, 4, 5],
            [5, 6, 5],
        ];

        assert_eq!(PAIR_A.map(cube_pos), expected_a);
        assert_eq!(PAIR_B.map(cube_pos), expected_b);

        for pair in [Pair::A, Pair::B] {
            let actual: Vec<_> = (1..=HOPS)
                .filter(|&h| odd_count(cube_pos(h)) == pair.odd())
                .collect();

            assert_eq!(actual.as_slice(), pair.schedule());
        }
    }

    #[test]
    fn exact_turn_budget() {
        for pair in [Pair::A, Pair::B] {
            assert_eq!(pair.pulses(0), 0);
            assert_eq!(pair.pulses(5), 2);
            assert_eq!(pair.pulses(10), 4);
            assert_eq!(pair.pulses(15), 6);

            assert!((pair.turn(5) - PI / 12.0).abs() < 1e-14);
            assert!((pair.turn(15) - PI / 4.0).abs() < 1e-14);

            assert_eq!(record_overlap(0), 1.0);
            assert_eq!(record_overlap(6), 0.0);
        }
    }

    #[test]
    fn closed_diagram_and_exact_contacts() {
        for pair in [Pair::A, Pair::B] {
            let state = EncounterState {
                phase: EncounterPhase::Encounter,
                pair,
                join: 1.0,
                ..EncounterState::default()
            };

            let [a, b] = loops(&state);

            for lp in [a, b] {
                assert_eq!(lp.backbone(0.0), lp.backbone(15.0));

                for phase in 0..3 {
                    assert_eq!(
                        lp.strand(0.0, phase),
                        lp.strand(15.0, phase)
                    );
                }
            }

            for h in 1..=HOPS {
                let x = a.backbone(h as f64);
                let y = b.backbone(h as f64);

                assert_eq!(x == y, pair.contains(h));

                if pair.contains(h) {
                    for phase in 0..3 {
                        assert_eq!(a.strand(h as f64, phase), x);
                        assert_eq!(b.strand(h as f64, phase), x);
                    }
                }
            }
        }
    }

    #[test]
    fn every_phase_has_finite_marks() {
        for phase in [
            EncounterPhase::Separate,
            EncounterPhase::Encounter,
            EncounterPhase::Closed,
            EncounterPhase::Scale,
        ] {
            for pair in [Pair::A, Pair::B] {
                for old_ring in [false, true] {
                    for hop in [0.0, 1.0, 2.5, 7.0, 14.0, 15.0] {
                        let state = EncounterState {
                            phase,
                            pair,
                            old_ring,
                            hop,
                            join: if phase == EncounterPhase::Separate {
                                0.0
                            } else {
                                1.0
                            },
                            orbit: 1.25,
                            nesting: 1.0,
                        };

                        let marks = encounter_marks(&state);

                        assert!(!marks.solid.is_empty());

                        for m in marks.solid.iter().chain(&marks.thin) {
                            assert!(m.pos.iter().all(|x| x.is_finite()));
                            assert!(m.aux.iter().all(|x| x.is_finite()));
                            assert!(m.size.iter().all(|x| x.is_finite()));
                            assert!(m.size[0] > 0.0);
                        }
                    }
                }
            }
        }
    }

    #[test]
    fn spatial_nesting_is_twenty_seven_to_one() {
        let state = EncounterState {
            phase: EncounterPhase::Scale,
            join: 1.0,
            nesting: 1.0,
            ..EncounterState::default()
        };

        let marks = encounter_marks(&state);

        let children = marks.thin.iter()
            .filter(|m| {
                m.kind == Kind::Box
                    && (m.size[0] - 0.47).abs() < 1e-6
            })
            .count();

        assert_eq!(children, 27);
    }

    #[test]
    fn phase_and_comparison_controls_are_independent() {
        let mut scene = Encounter::new();

        scene.set_control(2.0);
        assert_eq!(scene.state().phase, EncounterPhase::Encounter);

        scene.set_control(TOGGLE_PAIR);
        assert_eq!(scene.selected_pair(), Pair::B);

        scene.set_control(TOGGLE_RING);
        assert!(scene.comparing_old_ring());

        scene.set_control(3.0);
        assert_eq!(scene.state().phase, EncounterPhase::Closed);
        assert_eq!(scene.selected_pair(), Pair::B);
        assert!(scene.comparing_old_ring());
    }
}
```

---

# 5. Required `beat.rs` changes

## 5.1 Share the sixteen-word calculation

There must be one definition of the sixteen words. Do not duplicate the enumeration inside `encounter.rs`.

```diff
 #[derive(Clone, Copy)]
-struct Word16 {
+pub(super) struct Word16 {
     bits: [u8; 5],
-    q6: i8,
+    pub(super) q6: i8,
     k: u8,
     beat: u8,
 }

-fn sixteen_words() -> [Word16; 16] {
+pub(super) fn sixteen_words() -> [Word16; 16] {
```

```diff
-fn word_colour(w: &Word16) -> [u8; 3] {
+pub(super) fn word_colour(w: &Word16) -> [u8; 3] {
```

The existing palette, `push_ring`, `VARIANT_GLOW`, and `VARIANT_METAL` already have the required visibility.

---

## 5.2 Retire the external ring from scene 6

The supplied `Beat::tiles` has a central neutral filament and a permanent read-plane halo. Remove the neutral filament and the inner halo ring.

Specifically remove these sections:

```rust
// 3. Delicate central neutral filament ...
```

and the first `push_ring` in:

```rust
// 4. Crisp 3D read-plane halo ring + subtle outer orbit guide.
```

Retain the outer word-orbit guide:

```rust
push_ring(
    &mut threads,
    [0.0, 0.0, read_z],
    0.35,
    0.0032,
    [AMBER[0], AMBER[1], AMBER[2], 70],
    36,
);
```

This guide is a word catalogue, not a physical reader.

Replace scene 6's overlay labels:

```diff
- text: "the read".into(),
+ text: "the meeting".into(),
```

```diff
- text: "empty space · unread".into(),
+ text: "before the meeting".into(),
```

Replace `source()`:

```rust
fn source(&self) -> &'static str {
    "The three spatial phases and the sixteen even-parity \
     five-bit words are shown as a word diagram. The marked \
     position represents the local encounter introduced in \
     scene 14. The diagram is not an external physical reader. \
     Tower.sixteen; Whole.charge_sq; ForcedThree.three_copies."
}
```

And correct the renderer standing:

```diff
 fn status(&self) -> Status {
-    Status::Simulated
+    Status::Illustration
 }
```

The supplied `Beat` renderer calculates word labels, but its animated helix and moving read height are illustrative geometry. They are not a numerical two-walker simulation.

---

# 6. `scenes/frame/mod.rs` wiring

The existing grid owns everything below `GRID_TOP`. The new boundary gives the encounter an independent, contiguous span.

```diff
 mod beat;
+mod encounter;
 pub mod first;
 mod grid;
 mod read;

+pub use encounter::{
+    Encounter,
+    EncounterPhase,
+    EncounterState,
+    EncounterMarks,
+    Pair,
+    PAIR_A,
+    PAIR_B,
+    ENCOUNTER_LO,
+    ENCOUNTER_HI,
+    ENCOUNTER_UNIT,
+    TOGGLE_PAIR,
+    TOGGLE_RING,
+    encounter_marks,
+    cube_pos,
+    odd_count,
+    cell_planck,
+    step_planck,
+    diagonal_planck,
+    record_overlap,
+};
```

Replace the zoom boundary declaration:

```diff
-/// The top of scene 1's span, where the first frame's rung begins.
-pub const GRID_TOP: f64 = -35.45;
+/// Grid ends where the two-body encounter begins.
+pub const GRID_TOP: f64 = -35.65;
+
+/// The encounter ends at the original first-frame boundary.
+pub const ENCOUNTER_TOP: f64 = -35.45;
```

Keep:

```rust
pub const FIRST_TOP: f64 = -33.9;
pub const GAP_TOP: f64 = -19.5;
```

Replace the factory with:

```rust
/// Frame-level scenes in increasing zoom order.
///
/// Story IDs: 1, 14, 13, 2, 3, 6.
pub fn story() -> Vec<Box<dyn Scene>> {
    let grid = Grid::new();
    let encounter = Encounter::new();
    let first = First::new();
    let gap = Gap::above(&grid);
    let read = Read::new();
    let beat = Beat::new();

    vec![
        Box::new(grid),
        Box::new(encounter),
        Box::new(first),
        Box::new(gap),
        Box::new(read),
        Box::new(beat),
    ]
}
```

The shared `Grid`/`Gap` walk is preserved.

## Necessary adjacent change in `first.rs`

Because the implementation of `first.rs` was not included, inspect its lower boundary. Wherever it takes the old `GRID_TOP` as its lower span, replace that reference with `ENCOUNTER_TOP`.

For example:

```diff
-pub const FIRST_LO: f64 = super::GRID_TOP;
+pub const FIRST_LO: f64 = super::ENCOUNTER_TOP;
```

The intended invariant is:

```rust
assert_eq!(ENCOUNTER_LO, GRID_TOP);
assert_eq!(ENCOUNTER_HI, FIRST_LO);
assert_eq!(FIRST_HI, FIRST_TOP);
```

This avoids overlap between scenes 14 and 13.

---

# 7. Three interactive controls without breaking the existing `Scene` trait

There is one architectural constraint in the supplied API:

```rust
fn control(&self) -> Option<Control>
```

and:

```rust
pub control: Option<&'a Control>,
```

The current story tile supports exactly **one** control. Returning three controls from `Scene::control()` would not compile.

The smallest compatible implementation is:

- Keep the regular phase slider.
- Add two supplemental tagged story buttons.
- Send the two button commands through the existing `Scene::set_control(f64)` method.
- Leave every other scene unchanged.

The `Encounter::controls()` method already defines the three controls independently.

## 7.1 Add two handles to `story.rs`

Immediately after `BUTTON`:

```rust
/// Encounter-only toggle: alternate reflected interior strata.
pub const ENCOUNTER_PAIR: u32 = STORY + 4;

/// Encounter-only toggle: show or hide the old imposed reader.
pub const ENCOUNTER_RING: u32 = STORY + 5;
```

## 7.2 Add the supplemental buttons to the story tile

Insert this immediately before:

```rust
// 4. the fine print
```

in `story::tile()`.

```rust
    // Scene 14 retains the normal phase slider and adds
    // two independent, picked button controls.
    if v.story.is_some_and(|s| s.n == 14) {
        let buttons = [
            ("Switch edges or faces", ENCOUNTER_PAIR),
            ("Show or hide old ring", ENCOUNTER_RING),
        ];

        let button_h = ui.line(4) + ui.px(10.0);
        let gap = ui.px(5.0);

        let first_w = ui.measure(buttons[0].0, 4) + ui.px(18.0);
        let second_w = ui.measure(buttons[1].0, 4) + ui.px(18.0);

        let stacked = first_w + second_w + gap > inner;

        let mut bx = x + pad;

        for (i, (label, tag)) in buttons.into_iter().enumerate() {
            if stacked && i > 0 {
                bx = x + pad;
                cy += button_h + gap;
            }

            let bw = (ui.measure(label, 4) + ui.px(18.0))
                .min(inner);

            ui.quad(
                bx,
                cy,
                bw,
                button_h,
                ui.px(6.0),
                [44, 72, 64, 255],
                tag,
            );

            ui.run(
                label,
                4,
                PAPER,
                bx + ui.px(9.0),
                cy + ui.px(5.0),
            );

            bx += bw + gap;
        }

        cy += button_h + ui.px(8.0);
    }
```

The short labels preserve the story's reading-level conventions. The technical selection is visible in the anchored overlay and the action line:

```text
PAIR_A: Edge Middles (1,4)
PAIR_B: Face Middles (2,3)
```

The comparison button reveals the explicitly labelled metal ring.

## 7.3 Minimal `lib.rs` dispatch helper

The actual `lib.rs` and `abi.rs` were not included, so the identity of the host's active scene field and its action dispatcher cannot be verified from the supplied source.

The following helper requires only the demonstrated `Scene` trait:

```rust
/// Dispatch the two encounter-only picked handles.
///
/// Return true when the handle has been consumed.
pub fn encounter_story_action(
    scene: &mut dyn Scene,
    handle: u32,
) -> bool {
    if !scene.story().contains(&14) {
        return false;
    }

    match handle {
        story::ENCOUNTER_PAIR => {
            scene.set_control(
                crate::scenes::frame::TOGGLE_PAIR,
            );
            true
        }

        story::ENCOUNTER_RING => {
            scene.set_control(
                crate::scenes::frame::TOGGLE_RING,
            );
            true
        }

        _ => false,
    }
}
```

At the existing story-action dispatch point, before handling the ordinary slider/button cases:

```rust
if crate::encounter_story_action(active_scene, handle) {
    return;
}
```

Here `active_scene` is the dispatcher's existing `&mut dyn Scene`. Preserve the actual dispatcher's return type.

The host mapping behind `hl_story_act` must forward `STORY + 4` and `STORY + 5` as discrete button presses. They must not be treated as slider drags or clamped to the slider's `[0,4]` range.

No new renderer ABI records, shader variants, or `Scene` trait methods are needed.

### On-rails playback

The four-phase automatic animation repeats over four `PHASE_SECONDS` intervals. Ensure scene 14's rail hold covers one full presentation cycle.

Add a shared constant in `encounter.rs`:

```rust
pub const ENCOUNTER_RUN_S: f64 = 4.0 * PHASE_SECONDS;
```

Re-export it from `frame/mod.rs` and update `reading_hold`:

```rust
pub fn reading_hold(n: u8) -> f64 {
    let words: usize = scene(n)
        .sentences
        .iter()
        .map(|s| s.split_whitespace().count())
        .sum();

    let reading = (3.0 + 0.25 * words as f64).max(6.0);

    if n == 14 {
        reading.max(crate::scenes::frame::ENCOUNTER_RUN_S)
    } else {
        reading
    }
}
```

Otherwise, the story rail advances before the scale preview completes.

---

# 8. Correcting the physical scale across the ladder

This is a separate change from the encounter renderer, and it is essential.

Currently `grid.rs` says:

```rust
pub fn cell_units() -> f64 {
    PLANCK_LENGTH_M / 10f64.powi(GRID_UNIT)
}
```

That explicitly sets the cell to exactly one Planck length.

Meanwhile `story::view_readouts()` calls:

```rust
holon_closure::frame::cells(metres)
```

The same physical conversion is inherited throughout the ladder.

**Changing only the encounter caption would give the viewer contradictory cell counts.**

## 8.1 Introduce a shared conversion module

For the drawing layer, add:

```text
engine/crates/holon-draw-ladder/src/rca_scale.rs
```

```rust
//! RCA model scale, separated from CODATA Planck constants.
//!
//! PLANCK_LENGTH_M remains the physical Planck length.
//! The model cell is a derived multiple of that length.

use holon_closure::frame::{C_M_S, PLANCK_LENGTH_M};

pub fn cell_in_planck_lengths() -> f64 {
    4.0 * std::f64::consts::LN_2.sqrt() / 3.0
}

pub fn cell_m() -> f64 {
    cell_in_planck_lengths() * PLANCK_LENGTH_M
}

pub fn frame_s() -> f64 {
    cell_m() / C_M_S
}

pub fn cells(metres: f64) -> Option<f64> {
    if metres.is_finite() && metres >= 0.0 {
        Some(metres / cell_m())
    } else {
        None
    }
}

pub fn frames(seconds: f64) -> Option<f64> {
    if seconds.is_finite() && seconds >= 0.0 {
        Some(seconds / frame_s())
    } else {
        None
    }
}

pub fn beat_axis_m() -> f64 {
    3.0 * cell_m()
}

pub fn beat_diagonal_m() -> f64 {
    3.0_f64.sqrt() * beat_axis_m()
}

pub fn block_width_m(j: i32) -> f64 {
    3.0_f64.powi(j) * cell_m()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn cell_and_frame_are_consistent() {
        assert!((cell_in_planck_lengths() - 1.110073).abs() < 1e-6);

        assert!(
            (beat_axis_m() / PLANCK_LENGTH_M - 3.330218).abs()
                < 1e-6
        );

        assert!(
            (beat_diagonal_m() / PLANCK_LENGTH_M - 5.77).abs()
                < 0.005
        );

        assert!((frames(frame_s()).unwrap() - 1.0).abs() < 1e-12);
        assert!((cells(cell_m()).unwrap() - 1.0).abs() < 1e-12);

        for j in 0..10 {
            let ratio = block_width_m(j + 1) / block_width_m(j);
            assert!((ratio - 3.0).abs() < 1e-12);
        }
    }
}
```

Register in `lib.rs`:

```rust
pub mod rca_scale;
```

This makes explicit the additional model identification \(c\,t_{\mathrm{frame}}=a\). It does not redefine the CODATA Planck length or Planck time.

Once the conversion is shared, replace the encounter's local `cell_planck()` body:

```rust
pub fn cell_planck() -> f64 {
    crate::rca_scale::cell_in_planck_lengths()
}
```

Then remove `LN_2` from its import list.

## 8.2 Update `grid.rs`

Replace:

```rust
use holon_closure::frame::PLANCK_LENGTH_M;
```

with:

```rust
use crate::rca_scale::cell_m;
```

Replace all runtime occurrences of:

```rust
PLANCK_LENGTH_M
```

in `grid.rs` with:

```rust
cell_m()
```

This affects:

- `cell_units()`
- `decade_levels()`
- `ring_levels()`
- `faded_levels()`
- `Gap::tiles_in()`
- `Gap::overlay()`

For example:

```rust
pub fn cell_units() -> f64 {
    cell_m() / 10f64.powi(GRID_UNIT)
}
```

```rust
let ppc = cell_m() / 10f64.powf(z);
```

```rust
let cell = cell_m() / 10f64.powi(GAP_UNIT);
```

Update `Grid::source()` to remove the old statement that the cell and frame are exactly one Planck length and time.

## 8.3 Update the global view readouts

Replace `story::view_readouts()` with:

```rust
pub fn view_readouts(z: f64, width_px: f64) -> Vec<Readout> {
    let metres = 10f64.powf(z) * width_px;

    let cells = crate::rca_scale::cells(metres)
        .unwrap_or(f64::NAN);

    let frames = crate::rca_scale::frames(
        metres / holon_closure::frame::C_M_S,
    )
    .unwrap_or(f64::NAN);

    vec![
        Readout {
            label: "cells across the view",
            value: cells,
            unit: "cells",
            engine_fn: "rca_scale::cells",
        },
        Readout {
            label: "frames for light to cross the view",
            value: frames,
            unit: "frames",
            engine_fn: "rca_scale::frames",
        },
    ]
}
```

And update:

```rust
pub fn cells_line(z: f64, width_px: f64) -> String {
    let cells = crate::rca_scale::cells(
        10f64.powf(z) * width_px,
    )
    .unwrap_or(f64::NAN);

    format!("Cells across this view: {}", plain_number(cells))
}
```

### Certification boundary

The current `grid.rs` geometry is a bit-referee source. Changing its physical conversion changes the emitted records.

The renderer's reference fixtures must therefore be regenerated and compared with the matching kernel before calling the new physical-scale marks certified.

The clean long-term location for these conversion functions is a versioned model-scale module in `holon-closure`, with the ladder importing it. The separate drawing module above avoids silently changing the digested `frame.rs` registry.

---

# 9. Exact mathematical correspondence

## 9.1 The encounter coordinates

The following are the actual integer positions produced by the module.

All coordinates are in half-cells.

| Hop | Position | Location | Schedule |
|---:|---|---|---|
| 0 | `(0,0,0)` | Corner | — |
| 1 | `(1,0,0)` | Edge middle | A |
| 2 | `(1,1,0)` | Face middle | B |
| 3 | `(1,1,2)` | Face middle | B |
| 4 | `(1,2,2)` | Edge middle | A |
| 5 | `(2,2,2)` | Corner | — |
| 6 | `(2,3,2)` | Edge middle | A |
| 7 | `(2,3,3)` | Face middle | B |
| 8 | `(4,3,3)` | Face middle | B |
| 9 | `(4,3,4)` | Edge middle | A |
| 10 | `(4,4,4)` | Corner | — |
| 11 | `(4,4,5)` | Edge middle | A |
| 12 | `(5,4,5)` | Face middle | B |
| 13 | `(5,6,5)` | Face middle | B |
| 14 | `(6,6,5)` | Edge middle | A |
| 15 | `(6,6,6)` | Corner | — |

For each frame \(r\),

\[
p_{5r+i}+p_{5r+5-i}=p_{5r}+p_{5r+5}.
\]

The corresponding endpoint pairs are therefore exact reflections through the cell centre.

The body centre lies halfway through the full central hop. It is not an additional sixth hop, and it is not a contact in either selected schedule.

The small cube-path inset exists precisely to show this geometry alongside the closed beat diagram.

---

## 9.2 Why the torus intersection is exact

Let \(u\) be the hop coordinate modulo five.

Define

\[
f_a(u)=
\cos\left(\frac{2\pi u}{5}\right)
-\cos\left(\frac{2\pi a}{5}\right)
\]

with:

\[
a=
\begin{cases}
1 & \mathrm{PAIR_A},\\
2 & \mathrm{PAIR_B}.
\end{cases}
\]

The two constituent backbone heights are proportional to

\[
z_A(u)=+f_a(u),\qquad z_B(u)=-f_a(u).
\]

Their common height occurs exactly when

\[
f_a(u)=0
\quad\Longleftrightarrow\quad
u=a\ \text{or}\ u=5-a.
\]

Thus the joined diagram has two contact positions per frame, six per beat.

The module normalizes the positive and negative lobes independently to keep both schedules legible. That changes the height of the displayed lobes, not the zero set.

At the six selected endpoints, the implementation explicitly returns zero and pinches the strand radius to zero. Consequently the two backbones and their corresponding displayed strand positions coincide exactly in floating-point representation.

This is a stronger geometric guarantee than visually placing rings near two independent curves.

---

## 9.3 Kept-reader telemetry

The instantaneous display should read from the discrete schedule, not the fraction of animation time.

| Contacts | Turn | Record overlap |
|---:|---|---:|
| 0 | \(0\) | \(1\) |
| 1 | \(\pi/24\) | \(0.965926\) |
| 2 | \(\pi/12\) | \(0.866025\) |
| 3 | \(\pi/8\) | \(0.707107\) |
| 4 | \(\pi/6\) | \(0.500000\) |
| 5 | \(5\pi/24\) | \(0.258819\) |
| 6 | \(\pi/4\) | \(0\) |

The formula is:

\[
\langle r_+|r_-\rangle=\cos(2\theta).
\]

This is the appropriate visual distinction between `ReadStack.kept_stack` and the discarded-reader construction.

Do not replace it with a multiplication of six independent keep factors.

Do not silently interpolate between the six-contact schedule and the distinct fifteen-contact HOP-READ-1 instrument. Both have their own numerical and mathematical records.

---

## 9.4 Closure witness

The most important technical caption in the entire scene is:

> **If PTQ is nonzero, one pattern alone does not tell us what happens next.**

The theorem gives a particularly simple visual construction.

Choose \(z\) such that:

\[
PTQz\ne0.
\]

Set:

\[
x=Qz,\qquad y=0.
\]

Then:

\[
Px=Py=0,
\]

but:

\[
PTx\ne PTy.
\]

This means that two states indistinguishable to the retained observer have different retained successors.

The new whole is represented by the invariant correlation hull:

\[
\mathcal K(T,S)=
\operatorname{span}
\left\{T^ns:s\in S,\;n\ge0\right\}.
\]

Its relevant properties are exactly those proved in the supplied file:

\[
T\mathcal K\subseteq\mathcal K,
\]

\[
S\subseteq M,\quad TM\subseteq M
\quad\Longrightarrow\quad
\mathcal K\subseteq M.
\]

With finite-dimensional state space and injective \(T\),

\[
T\mathcal K=\mathcal K.
\]

The torus contact animation does not calculate the physical \(P\), \(Q\), or \(T\). Consequently its amber event count must never be presented as a computed norm of \(PTQ\).

---

## 9.5 Return algebra and gauge link

The three nodes in the closed phase refer to the proved copy structure.

The connecting paths identify the physical question:

\[
K_m=B^\dagger U_0^{-m}P_{\rm enc}U_0^mB.
\]

The supplied Lean structure requires actual physical data satisfying:

| Gate | Required condition |
|---|---|
| Accessibility | \(\det O\ne0\) |
| Class transfer | Some distinct \(j,k\) satisfy \(T_{jk}\ne0\) |
| Scalar commutant | Every common commuting matrix is scalar |
| Noncommuting reductions | \([H_u,H_d]\ne0\) |
| CP determinant | \(\operatorname{Im}\det[H_u,H_d]\ne0\) |

The separate steelman campaign also names the nondegeneracy checks \(D_uD_d\ne0\).

The visualization shows `0 <-> 1 <-> 2` as a candidate connectivity diagram. It is not a declaration that every displayed edge has been measured.

For the neighbouring object, the transport is:

\[
M_{yx}=X_y^\dagger U X_x.
\]

Changing local bases gives:

\[
M_{yx}'=g_y^\dagger M_{yx}g_x.
\]

For a supplied factorization

\[
M_{yx}=L_{yx}Y^\dagger Y,
\]

the corresponding unitary polar factor transforms as:

\[
L_{yx}'=g_y^\dagger L_{yx}g_x.
\]

The sage link conveys this transformation law. It is not a claim that the physical gauge field, its spectrum, or its coupling has been calculated by `encounter.rs`.

---

# 10. Horizon and large-scale consistency

The existing scene 11 and scene 12 text contains historical horizon counts calculated under earlier scale conventions.

They must not be silently combined with the updated cell edge.

In particular, distinguish:

\[
N_P=\frac{R}{\ell_P}
\]

from:

\[
N_{\mathrm{cell}}
=\frac{R}{a}
=\frac{3N_P}{4\sqrt{\ln2}}.
\]

At a fixed physical horizon radius, these are different counts.

The dimensionless area fraction remains unchanged under a common conversion:

\[
\left(\frac{n_{\mathrm{cell}}}{N_{\mathrm{cell}}}\right)^2
=
\left(\frac{n_P}{N_P}\right)^2.
\]

The Bekenstein–Hawking entropy in nats, however, is:

\[
S=\pi\left(\frac{R}{\ell_P}\right)^2
=\pi N_{\mathrm{cell}}^2
\left(\frac{a}{\ell_P}\right)^2.
\]

Therefore the old fine-print statement `pi N squared nats` needs a unit qualification if `N` now counts RCA cells.

### Updated scene 11 copy

```rust
sentences: &[
    "A read leaves a mark.",
    "Our picture puts those marks at the horizon.",
    "The horizon is the edge in this picture.",
    "Its record grows as the horizon grows.",
    "We connect that record with dark energy.",
],
```

Keep the existing measured cosmological expansion separate from the project's record interpretation.

### Updated scene 12 copy

```rust
sentences: &[
    "Start with the size of one cell.",
    "Count the cells across the largest distances.",
    "Now compare the answer with the sky.",
    "The smallest and biggest belong to one story.",
],
```

The historical `1.979e61` versus `1.026e61` comparison should remain explicitly attributed to `FRAME_JOIN1_RESULTS.md` until the updated join's own reference calculation is wired into the horizon renderer.

The new steelman and that historical comparison are different records. They must not share an unqualified `Measured` badge.

---

# 11. Integration and validation

Run the module tests from the engine workspace:

```bash
cargo fmt -p holon-draw-ladder
```

```bash
cargo check -p holon-draw-ladder
```

```bash
cargo test -p holon-draw-ladder encounter
```

```bash
cargo test -p holon-draw-ladder rca_scale
```

```bash
cargo test -p holon-draw-ladder --test story_reading
```

```bash
cargo test -p holon-draw-ladder --test story_read
```

```bash
cargo test -p holon-draw-ladder
```

Also inspect fixed scene-count assumptions:

```bash
rg 'SCENES|TOLD|GRID_TOP|FIRST_LO|1\.\.=13|\[.*; 13\]' \
  crates/holon-draw-ladder
```

And physical-scale dependencies:

```bash
rg 'PLANCK_LENGTH_M|PLANCK_TIME_S|frame::cells|frame::frames' \
  crates/holon-draw-ladder
```

## Acceptance criteria

| Check | Required outcome |
|---|---|
| Scene registration | Scene 14 occurs between scenes 1 and 13 |
| Zoom spans | No gap or overlap |
| Automatic presentation | All four phases are reached |
| Manual phase selection | Remains in the selected phase |
| Stratum toggle | Changes contact positions without changing turn budget |
| Ring toggle | Never changes the contact state |
| Forward walk | Ends at `[6,6,6]` |
| Torus representation | Hop 15 coincides with hop 0 |
| `PAIR_A` | Exactly six edge-middle contacts |
| `PAIR_B` | Exactly six face-middle contacts |
| Turn | Exactly six increments of \(\pi/24\) |
| Final overlap | Zero |
| Word orbit | Sixteen even-parity words using the existing enumerator |
| Spatial preview | Exactly twenty-seven child cubes |
| Renderer | All `pos`, `aux`, and `size` components finite |
| Closure witness | Conditional, not a fabricated measurement |
| Return algebra | Explicitly `STAKED` |
| External plane | Absent by default |
| Reduced one-body scene | Existing `Held` numerical behavior preserved |
| Scale conversion | No remaining mixed cell conventions in live counts |
| Kernel certification | Updated physical-scale fixtures independently refereed |

**Build verification:** The module uses the concrete `Instance`, `Tile`, `Scene`, `Overlay`, `Label`, `View`, `Control`, `Readout`, palette, and helper interfaces demonstrated in the supplied files. I have not compiled it against the repository. The missing `lib.rs`, `abi.rs`, `first.rs`, reading-level test implementation, and kernel fixtures prevent verification of the final host dispatch and repository-wide integration here.

---

# Final narrative

The complete animation should communicate one continuous idea:

> Space comes in cells.  
> A pattern moves in a beat.  
> Two patterns meet inside that beat.  
> Each meeting leaves part of a mark.  
> Six meetings make the mark whole.  
> What happens next depends on what the patterns share.  
> Keep that relationship, and there is a new whole.  
> Wholes fit inside larger wholes.  
> The same question follows us from one cell to the horizon.

The fundamental visual transition is no longer **a glowing ring cutting a braid**.

It is **two braids meeting locally, and a relationship becoming part of what must be kept**.
