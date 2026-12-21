//! The story of the frame, told on the ladder: three layers of words, the words for numbers, and
//! the one screen tile that draws them.
//!
//! # Three layers
//!
//! 1. **The sentence** (always on screen): middle-school English, no digit, no symbol, no unit.
//!    Numbers in it are WORDS made by [`plain_number`]; the exact figure is in the fine print.
//! 2. **The chip** (always on screen, plain words): where the picture stands, one of the seven
//!    [`Chip`]s. A chip tells the visitor whose result or whose claim it is.
//! 3. **The fine print** (one tap on a chip): the exact number from the engine with the name of
//!    the engine function it came from, the scene's technical captions, and the rung's own
//!    `source()` paragraph, unchanged.
//!
//! Every sentence below is the lead's wording (`STORY_PLAN.md` Revision 2, 2026-11-29), with one
//! change: the `/` in a control label is written "or", because the reading-level gate
//! (`tests/story_reading.rs`) bans symbols and the lead's own rule says the same.
//!
//! Nothing here computes a physical number. Every count is a `holon_closure::frame` function,
//! called by the scene that owns it and named in the [`Readout`].
use holon_draw::ladder::Status;
use holon_draw::ui::{Text, Ui};
use holon_draw::{Instance, Kind, Tile, PARAMS_NEUTRAL};

/// The story's handles on a screen tile. A host maps a picked handle to [`crate::abi::hl_story_act`].
pub const STORY: u32 = 0x5100_0000;
/// A chip, or the fine-print label: a tap opens or closes the fine print.
pub const FINE: u32 = STORY + 1;
/// The control's slider track and thumb: a drag sets the control.
pub const SLIDER: u32 = STORY + 2;
/// The control, when it is a button.
pub const BUTTON: u32 = STORY + 3;
/// Encounter-only toggle: alternate reflected interior strata.
pub const ENCOUNTER_PAIR: u32 = STORY + 4;

/// What the page says on the fine-print tap, and after it was tapped.
pub const UI_LABELS: [&str; 2] = ["the fine print", "hide the fine print"];

/// The words the story teaches, and the scene that teaches each. A taught word is used
/// only from its scene on, and its scene is the first to use it (`tests/story_reading.rs`).
pub const TAUGHT: [(&str, u8); 13] = [("cell", 1), ("frame", 19), ("travel", 18), ("read", 3), ("matter", 4), ("antimatter", 5), ("handover", 7), ("holon", 2), ("atom", 8), ("molecule", 9), ("record", 11), ("horizon", 11), ("dark energy", 11)];

// ---------------------------------------------------------------------------------------
// chips
// ---------------------------------------------------------------------------------------

/// Where a picture stands, in plain words. The first six replace the technical standings
/// (`MEASURED IN THE ENGINE`, `CONVERGENT FINDING`, `THE PROJECT'S READING`, `DECLARED INPUT`,
/// `CATALOGUE VALUES`, `ILLUSTRATION`, `WAGER`); the exact term is in the fine print.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Chip {
    /// The engine computed this as you watch, or read it from a banked engine run.
    Measured,
    /// A result that belongs to another programme; always with the name.
    OthersFirst,
    /// An adopted interpretation of the project's.
    OurClaim,
    /// An input taken as given.
    Given,
    /// A value someone else measured and published.
    OtherMeasure,
    /// A picture: nothing computes it.
    Drawing,
    /// A position with a kill.
    Bet,
}

impl Chip {
    pub const ALL: [Chip; 7] = [Chip::Measured, Chip::OthersFirst, Chip::OurClaim, Chip::Given, Chip::OtherMeasure, Chip::Drawing, Chip::Bet];

    pub fn label(self) -> &'static str {
        match self {
            Chip::Measured => "the engine measured this",
            Chip::OthersFirst => "others found this first",
            Chip::OurClaim => "this is our claim",
            Chip::Given => "given, not worked out",
            Chip::OtherMeasure => "what other people measured",
            Chip::Drawing => "a drawing, not worked out",
            Chip::Bet => "a bet",
        }
    }

    /// The technical standing this chip stands for, shown in the fine print.
    pub fn standing(self) -> &'static str {
        match self {
            Chip::Measured => "MEASURED IN THE ENGINE",
            Chip::OthersFirst => "CONVERGENT FINDING",
            Chip::OurClaim => "THE PROJECT'S READING",
            Chip::Given => "DECLARED INPUT",
            Chip::OtherMeasure => "CATALOGUE VALUES",
            Chip::Drawing => "ILLUSTRATION",
            Chip::Bet => "WAGER",
        }
    }

    /// The chip a rung's [`Status`] says.
    pub fn from_status(s: Status) -> Chip {
        match s {
            Status::Simulated | Status::Measured => Chip::Measured,
            Status::Declared => Chip::Given,
            Status::Catalogue => Chip::OtherMeasure,
            Status::Wager => Chip::Bet,
            Status::Illustration => Chip::Drawing,
        }
    }

    fn colour(self) -> [u8; 4] {
        match self {
            Chip::Measured => [35, 105, 87, 255],
            Chip::OthersFirst => [60, 86, 120, 255],
            Chip::OurClaim => [140, 98, 40, 255],
            Chip::Given => [92, 82, 112, 255],
            Chip::OtherMeasure => [70, 92, 70, 255],
            Chip::Drawing => [74, 80, 78, 255],
            Chip::Bet => [128, 66, 46, 255],
        }
    }
}

/// The chip's words with the credit that goes after a colon.
pub fn chip_text(c: Chip, credit: &str) -> String {
    if c == Chip::OthersFirst && !credit.is_empty() {
        format!("{}: {}", c.label(), credit)
    } else {
        c.label().to_string()
    }
}

// ---------------------------------------------------------------------------------------
// the scenes' words
// ---------------------------------------------------------------------------------------

/// One scene of the story: what the visitor reads, and the fine print under it.
#[derive(Debug)]
pub struct StoryScene {
    pub n: u8,
    pub name: &'static str,
    /// Told on the ladder today. The others are written and gated now, and shown when their
    /// stage lands (`STORY_PLAN.md` Revision 2, section R5).
    pub built: bool,
    /// The visitor's sentences, in order. Each is a sentence of its own, at most fifteen words.
    pub sentences: &'static [&'static str],
    /// The chips this scene wears when it owns its picture (empty: the rung's own status).
    pub chips: &'static [Chip],
    /// Whose result, for an `OthersFirst` chip.
    pub credit: &'static str,
    /// The control's label, as the visitor reads it.
    pub control: Option<&'static str>,
    /// The scene's technical lines, one tap down, unchanged from `STORY_PLAN.md` section C.
    pub fine: &'static [&'static str],
    /// The zoom, yaw and pitch the scene is best seen at.
    pub home: (f64, f64, f64),
}

const FLAT: f64 = std::f64::consts::FRAC_PI_2;

/// The beats of `FRAME.md`, in its order and its words (cut where a caption must be shorter, never
/// rephrased into a new claim), then the rungs that keep their places on the zoom. Beat 7 of
/// `FRAME.md` (the record) and 8 (the smallest and the biggest) are scenes 11 and 12; the rungs
/// between them (atoms and molecules, the tiers) are scenes 9 and 10; the counted gap, which
/// `FRAME.md` has no section for, is scene 2. Scene 13, the first frame (the object's ladder of
/// blocks, from the frozen RIPPLES-1 and RIPPLES-2), has no section in `FRAME.md` either; it is
/// numbered last and told second, between one cell and the counted gap ([`TOLD`]). Scenes 14 and 15
/// are `FRAME.md`'s "Three copies" and "One read, shared", told after scene 4 ([`TOLD`]). Scene 17,
/// why light keeps one speed, is told between scene 4 and scene 14. Scene 20, a read takes two (the
/// research lead's, 2026-12-20), is told between scene 18 and scene 4.
pub static SCENES: [StoryScene; 20] = [
    StoryScene {
        n: 1,
        name: "space and time come in pieces",
        built: true,
        sentences: &[
            "Look inside the whole. Start with one cell.",
            "Five steps make a frame.",
            "Watch the pattern spread from that cell in three directions.",
            "Three frames make one beat, and the directions trade places like a braid.",
            "Watch the front of the light move out one cell each frame.",
        ],
        chips: &[Chip::OurClaim, Chip::Measured],
        credit: "",
        control: None,
        fine: &[
            "THE CELL AND THE FRAME. One cell is 4 sqrt(ln 2) / 3 = 1.110 Planck lengths: the step holds one word counted whole, four bits, so it is 4 sqrt(ln 2) Planck lengths wide, and the cell is a third of the step (lean/CIRISHolon/ClosedGroup.lean, cell_of_sixteen; conformance/unify/CLOSED_GROUP.md). One frame is the time light takes to cross one cell. Walks on such a grid: Feynman; Jacobson and Schulman; D'Ariano and Perinotti.",
            "COMPUTED AS YOU WATCH, ON THE KERNEL. The points come from the kernel's tier COPIES (engine/kernel/SPEC_COPIES.md, kernel_copies.wasm), the base kernel's 3D walk on the cycled beat (tier S1P) in every bit: a thing starts in one cell, and each frame is five sub-steps, half, half, full, half, half, one direction each, the directions turned one place each frame. Each point marks a site with nonzero weight. Its brightness follows the kernel. The braid shows the order of the turns; the six tips show the signed axes, not a boundary in space. The front never passes one cell a frame along each direction (StraightLine.step1_one_cell_per_frame); the line reads the kernel's reach (cp_out(32)). Nine frames, three beats, the tier's own cap.",
        ],
        home: (crate::scenes::frame::mesh::ONE_HOME, crate::scenes::frame::mesh::POSE.0, crate::scenes::frame::mesh::POSE.1),
    },
    StoryScene {
        n: 2,
        name: "how small wholes make larger ones",
        built: true,
        sentences: &[
            "Can we tell what comes next without following every part?",
            "If so, we call the whole a holon.",
            "Step back. That whole becomes one point.",
            "Many such parts can make a larger holon.",
            "The same test works at each size.",
        ],
        chips: &[Chip::Drawing, Chip::Measured],
        credit: "",
        control: None,
        fine: &["The nested braids illustrate how a whole can be a part at the next scale. At each scale the same test applies: states that look alike must still look alike after a step. The live count uses the width of the view in cells. The picture shows a few levels to explain the rule, not a simulation of the matter between a cell and a hadron."],
        home: (-27.0, 0.72, 0.5),
    },
    StoryScene {
        n: 3,
        name: "one side of a meeting",
        built: true,
        sentences: &[
            "Now follow just one of the two patterns.",
            "When they meet, part of this pattern turns back.",
            "The part that turns shows in white.",
            "We call this one side of the meeting a read.",
        ],
        chips: &[Chip::Measured, Chip::OthersFirst],
        credit: "Kraus, Stinespring and Zurek",
        control: None,
        fine: &[
            "COMPUTED AS YOU WATCH, ON THE KERNEL. The walk on the mesh read once every frame (tier LINE, kernel_line.wasm, engine/kernel/SPEC_LINE.md and amendment 4): a frame is a travel and then a read. The read E_a = cos(theta) - i sin(theta) (sigma_a x tau_x) about z mixes the thing with its mirror; each sweep across the pattern is one read. At the scene's strength u = 1/8 (cos theta = 63/65, sin theta = 16/65) the first read, on an empty mirror, keeps what lies along z whole and multiplies what lies across by 3713/4225 = 0.879, Read.lean's read_mixture; it turns 256/4225 = 0.061 of the thing into its mirror, drawn in white. Every later read keeps the count and the part along z (count_kept, dot_read); the numbers after each are the kernel's, bit for bit with its referee (G-LN10): after the tenth check 0.564 of the thing is in white.",
            "WHOSE RESULTS THESE ARE. A damping that keeps one axis and shrinks the plane across it is the phase-damping channel; its two-operator form is Kraus's; that it is one reversible step with a partner that is then let go is Stinespring's theorem; that the axis kept is chosen by how a thing meets its surroundings is Zurek's pointer basis, after Joos and Zeh. The paper is archive/2026-12-15f/papers/0/the_read.tex.",
        ],
        home: (crate::scenes::frame::mesh::READ_HOME, crate::scenes::frame::mesh::POSE.0, crate::scenes::frame::mesh::POSE.1),
    },
    StoryScene {
        n: 4,
        name: "what mass is",
        built: true,
        sentences: &[
            "Compare two patterns of light with one of matter.",
            "Here only the matter turns back at each meeting.",
            "Its front still moves one cell a frame, but most of it falls behind.",
            "The more often a thing turns around, the heavier it is.",
            "This is how we picture mass in the walk.",
        ],
        chips: &[Chip::Measured, Chip::OthersFirst],
        credit: "Feynman",
        control: None,
        fine: &["COMPUTED AS YOU WATCH, ON THE KERNEL. Three copies of the walk on the mesh (tier COPIES), side by side, the read on copy one only (lean/CIRISHolon/OneClass.lean, one_class_read): the two the read does not touch run on exactly as they were and spread at light's pace; the read one keeps its front at one cell a frame (cp_out(32)) while its spread, thing and mirror together, falls behind. At frame nine, the read at the scene's strength: 4.336 half-cells against light's 8.781 (cp_out(14..31)). Mass as a reversal amplitude in one space dimension is Feynman's."],
        home: (crate::scenes::frame::mesh::MASS_HOME, crate::scenes::frame::mesh::POSE.0, crate::scenes::frame::mesh::POSE.1),
    },
    StoryScene {
        n: 5,
        name: "why there is something and not nothing",
        built: true,
        sentences: &[
            "In our walk, matter travels first and meets the other pattern next.",
            "Antimatter does the same two halves in the other order.",
            "The order matters only when the reads are changing from one frame to the next.",
            "We ask what this does in a young universe.",
            "In this walk a little more matter stays behind.",
        ],
        chips: &[Chip::Measured, Chip::OurClaim],
        credit: "",
        control: Some("How fast the read changes"),
        fine: &[
            "The engine ran the frame's own walk in a two-sector leptogenesis model (conformance/baryo/overshoot1/CONST_TAU_WALK.md). The two step orders are the setup. The matter left over is the engine's measured result: where the read's strength does not change, the two orders agree exactly.",
            "That matter and antimatter take opposite orders is the project's reading.",
        ],
        home: (-18.85, 0.72, 0.36),
    },
    StoryScene {
        n: 6,
        name: "the three phase beat",
        built: true,
        sentences: &[
            "Three frames make one beat.",
            "Watch the three ways take turns.",
            "Count them together and each frame gets one third of the turn.",
            "We ask if this is why electric charge comes in thirds.",
            "We can also follow three of nature's forces back in time.",
            "Here they meet in one group.",
            "The charges in one family keep the count steady.",
        ],
        chips: &[Chip::Measured, Chip::OurClaim],
        credit: "",
        control: Some("Which piece of the beat"),
        fine: &[
            "Three spatial phases twist 120 degrees apart out of the vacuum into a 3D braided thread; where the read ring cuts the braid gives fractional charge (0, 1/3, 2/3, 1 to 0.02%, FRAME-SIXTEEN-1 and DIAL-2) and three-colour balance (COLOUR-1). Five bits with even parity give the sixteen pieces of one generation, where the three couplings meet (RUNNING1_RESULTS.md).",
        ],
        home: (-18.68, 0.72, 0.36),
    },
    StoryScene {
        n: 7,
        name: "why forces exist",
        built: false,
        sentences: &[
            "Between meetings, a closed thing has a hidden clock that nobody sees.",
            "Each cell can set that clock its own way.",
            "For neighbouring cells to agree, something must carry the setting between them.",
            "That something is called a handover.",
            "The handover is light.",
            "This is where electricity and magnetism come from.",
            "It is also why electric charge comes in whole steps.",
        ],
        chips: &[Chip::OthersFirst],
        credit: "Weyl; Yang and Mills",
        control: None,
        fine: &["The hidden clock is a local phase; the handover is the gauge field that keeps neighbouring phases in step. The step in electric charge follows."],
        home: (-17.5, -FLAT, 1.2),
    },
    StoryScene {
        n: 8,
        name: "what a thing is",
        built: false,
        sentences: &[
            "What lasts through travel and read is a thing.",
            "A holon is a whole thing: a view of the world that traveling never splits.",
            "An atom is one.",
            "A drop of water is one.",
            "You are one.",
            "The universe, taken all at once, is one too.",
        ],
        chips: &[Chip::OurClaim],
        credit: "",
        control: None,
        fine: &["A holon is a view that the dynamics never splits, with its ledger, its edge and its price (OBJECT.md; standard/HOLON-DECL.md). The universe's own record is the horizon, scene 11."],
        home: (-14.0, 0.8, 0.42),
    },
    StoryScene {
        n: 9,
        name: "atoms and molecules",
        built: true,
        sentences: &[
            "Here is a way to see that same idea in water.",
            "Each ball stands for an atom.",
            "Atoms join to make a molecule.",
            "Many water molecules together make a drop.",
            "We can follow the drop without following every atom.",
        ],
        chips: &[],
        credit: "",
        control: None,
        fine: &["The chip is each rung's own status: the live hydrogen pair and the liquid water are simulated, the water as 144 rigid TIP3P molecules by molecular dynamics, at 0.1 ps for every second watched. A molecular sample is a sample of the cell above, not this cell's own molecules."],
        home: (-11.6, 0.8, 0.95),
    },
    StoryScene {
        n: 10,
        name: "the tiers between",
        built: true,
        sentences: &["From here to the edge, our engine runs gravity.", "Every distance is a number of cells."],
        chips: &[],
        credit: "",
        control: None,
        fine: &["As the rungs say: each starts from what other people measured (catalogue values), and the motion on screen is stepped live by the engine's Newtonian gravity: the planets and the Moon, the Milky Way's stars, the Local Group and the growth of the cosmic web. The count of cells and frames is computed too."],
        home: (10.0, 0.8, 0.42),
    },
    StoryScene {
        n: 11,
        name: "the record",
        built: true,
        sentences: &[
            "How much of the past can the whole keep?",
            "The growing circle shows what we call the horizon.",
            "We ask if this record can explain what scientists call dark energy.",
            "The outer circle marks its final size in this picture.",
            "Can the same count give us gravity too?",
        ],
        chips: &[Chip::OthersFirst, Chip::OurClaim],
        credit: "Friedmann; Bekenstein, Gibbons and Hawking",
        control: Some("Time: the start, now, or far ahead"),
        fine: &[
            "The horizon is the Hubble radius. The curve is the flat matter-plus-constant solution. Reading the filled share as the Record written is the project's.",
            "The solid circle is the edge we can see, the horizon, seen from above; the dashed circle is its final size, N cells in radius. Each is named on the picture. The cosmic web of the rung below is kept inside the circles: faint inside the dashed one, bright inside the edge. The share of the dashed circle's area inside the edge is the share of the Record written, (n over N) squared: the horizon's entropy is pi N squared nats, a quarter of its area in cell areas (Bekenstein and Hawking). The bar under the circles is time from the start to far ahead, even in years, with now marked on it; the clock rests at now, leaves an outline of the edge as it stood then, runs on and stops at the far end (0.999 of the final size). The engine steps the horizon forward each frame from the flat matter-plus-constant equation, and it agrees with `holon_closure::frame::horizon_fraction_at`; radiation is neglected.",
        ],
        home: (23.7, -FLAT, 1.5),
    },
    StoryScene {
        n: 12,
        name: "the smallest and the biggest are tied together",
        built: true,
        sentences: &[
            "The small share of matter left over has a part in this count.",
            "One line shows how far our horizon grows in the walk.",
            "Compare it with the size we find from the sky.",
        ],
        chips: &[Chip::Measured, Chip::OurClaim],
        credit: "",
        control: Some("Go back to one cell"),
        fine: &[
            "Measured in the frame's own closed loop (STEELMAN.md; conformance/unify/TABLE_ROWS2_RESULTS.md): with the measured horizon taken out of the inputs, the loop of the walk, the joining relation and the lightest neutrino closes on the measured horizon at tan beta 51.9 (0.985 at tan beta 52.0, n* = 2.975e4 frames (3.302e4 Planck times), giving 9.100e60 cells against the measured 9.243e60 (1.010e61 against 1.026e61 Planck lengths)), and spans 0.64 to 1.89 across tan beta 48.9 to 55.",
            "Two dashed circles, seen from above and named on the picture: the final horizon measured in the sky (N), and the final horizon the closed loop gives, landing right on top of it. The solid circle is the horizon growing on the engine's clock toward the measured one. The seesaw coincidence of dark energy's scale with the neutrino mass scale is Fardon, Nelson and Weiner's.",
            "At the top quark's own tan beta (49.26, THIRD-JOIN-1) the loop gives 1.733 times the measured horizon with a cell of one Planck length, and lands on it with a cell of 1.269, or with the bath's read of flavour 1.340 times the Standard Model's coefficient (amendments 1 and 2). One tan beta for the loop and the top quark is campaign 136.",
        ],
        home: (24.0, -FLAT, 1.5),
    },
    StoryScene {
        n: 13,
        name: "the first frame",
        built: true,
        sentences: &[
            "At the first frame, cells group into blocks, each three times wider.",
            "Once light crosses a block, it gets a small push, up or down.",
            "The pushes add up to clouds, the same at every size.",
            "Each new size adds the same share, for sharp or soft blocks.",
            "Could these clouds make the ripples we see in space?",
        ],
        chips: &[Chip::OurClaim, Chip::OthersFirst],
        credit: "Harrison and Zel'dovich",
        control: Some("Sharp or soft blocks"),
        fine: &[
            "THE OBJECT, AS STAKED (conformance/omega/RIPPLES1_STAKE.md, candidate C6 and line R; RIPPLES2_STAKE.md, line L; both frozen). The first frame's state is a ladder of nested blocks: tier j is a cube 3^j cells on a side, each the union of 27 blocks of the tier below. Under the tripling turn (RIPPLES-2's premise P-TRIPLE) light's reach after frame n is (3^n - 1)/2 cells, the half side of a tier-n block, so tier j closes at frame j. When a block's own cone has closed over it, it is read once and carries one push, up or down, the same size at every tier (P-READ, P-SIZE). The sky's ripple field is the sum of every tier's pushes.",
            "COMPUTED AS YOU WATCH. One realisation, seeded (SplitMix64; holon-draw-ladder scenes/frame/first.rs): the pushes are pure functions of the seed, the tier and the block. The slab is one slice through the cubes; each square is the exact mean of the field over its cells, a tier finer than a square entering as the mean of its pushes over it. Frames 5 to 7 are told while the view pulls back three times wider a frame, so the newest tier stands the same size on the screen. Relative units: one push is one unit.",
            "FORCED. Every tier adds the same amount: the closure price runs to a fixed point, eps_j -> eps_infinity + O(3^-j), forced by the light cone (RIPPLES-1, 'What the spine forces'). So the strength per factor of three in size is flat: the spectrum of Harrison and of Zel'dovich, a convergent finding, written in real space; the equal-weight-per-octave mechanism of 1/f noise (Dutta and Horn), and Kadanoff's blocks with a fixed point in Wilson's sense. DERIVED: the factor 3 from the beat's three directions (RIPPLES1_AMEND1.md).",
            "DERIVED, PROVED IN LEAN (lean/CIRISHolon/Ripples.lean, pauli_cap_every_k, delta_sq_cap). A smooth (quasi-free) state of the walk is capped by Pauli exclusion at white noise at every scale: at the CMB pivot at most 2.5e-77 of curvature power against the measured 2.1e-9. Only the spread between blocks escapes the cap (mixture_split). The right half draws white noise with the same shake per cell as the ladder's seven tiers; its strength falls as size cubed.",
            "DERIVED (RIPPLES-1 line R). A ladder with one factor leaves a wiggle in ln k at omega = 2 pi / ln 3 = 5.719; its first harmonic is 0.281 for sharp cubes, 0.184 for W-GAUSS, 0.0265 for W-POISSON and 5.3e-4 for W-ROOT, against the top of Planck's 95 % region, 0.0034 (Planck 2018 X, Fig. 28). PREDICTED: only W-ROOT is allowed. The soft blocks drawn are W-ROOT's: in space a cusped centre with a power-law tail (a Laplace mixture of Poisson kernels), not a blurred cube; its share of each tier peaks 36 times below the block's size. The strip's curves are the engine's sums of these windows (holon-draw-ladder first::Spectrum): they give the closed forms' 0.184, 0.0265 and 5.3e-4, and 0.27 and 0.11 for the cube's first two harmonics, its directions averaged by Gauss-Legendre on the octant.",
            "OWED (campaign 122). The ripples' true size (2.1e-9 measured; one coefficient for every tier), whether the blocks are independent (P-GRID), and their shape (the per-block read). No staked read of RIPPLES-1 or RIPPLES-2 has been taken.",
        ],
        home: (crate::scenes::frame::first::Z_HOME, 0.72, 0.62),
    },
    StoryScene {
        n: 14,
        name: "three copies",
        built: true,
        sentences: &[
            "Follow one line of cells.",
            "A step of three always lands on the same set of cells.",
            "Start one cell over, and then one more, to see three copies.",
            "This read can reach only one of the three copies.",
            "The other two get none.",
            "Could this give us three families of matter, with one heavy?",
        ],
        chips: &[Chip::Measured, Chip::OthersFirst],
        credit: "Harari, Haut and Weyers",
        control: None,
        fine: &["ForcedThree.lean: a frame's hops total three cells, a step of three cells is a lattice three times finer, and each class of cells carries an exact copy of the walk (checked bit for bit on the kernel, gate G-L4). KEYSTONE-1: one read gives one of three a mass on 1,296 of 1,296 modes. The democratic mass matrix is Harari, Haut and Weyers's."],
        home: (crate::scenes::frame::COPIES_HOME, crate::scenes::frame::copies3::POSE_3D.0, crate::scenes::frame::copies3::POSE_3D.1),
    },
    StoryScene {
        n: 15,
        name: "one read, shared",
        built: true,
        sentences: &[
            "Spread the pattern evenly. The read catches one third.",
            "On one copy the read catches it all.",
            "Three thirds make the whole, with nothing left over.",
            "Give the heavy family's charged pieces that third.",
            "Then one measured mass gives the mass of the heaviest piece of matter.",
            "Its answer is close to the one we measure.",
        ],
        chips: &[Chip::Measured, Chip::OurClaim],
        credit: "",
        control: None,
        fine: &["ThirdShare.lean: one read on three copies gives each spread form a third, and the three make the whole (gate G-L5 on the kernel). THIRD-JOIN-1: with the charged heavy family's coupling at 1/sqrt 3 the tau's mass fixes tan beta at 49.26, and the top comes out at 173.27 GeV against the measured 172.57 +- 0.29. The top's mass leans gently on the coupling (the fixed point of Pendleton, Ross and Hill): couplings from 0.49 to 0.66 land within 3 %. OWED (campaign 130): why the charged pieces take a third."],
        home: (crate::scenes::frame::SHARED_HOME, -FLAT, 1.05),
    },
    StoryScene {
        n: 16,
        name: "the first frame's shake",
        built: true,
        sentences: &[
            "The first frame shakes space itself, as well as filling it.",
            "That shake moves like light, one cell each frame.",
            "As space grows, the shake thins out.",
            "Today it is a faint hum, far too weak to find.",
            "A strong one in the sky would mean this start is wrong.",
        ],
        chips: &[Chip::Measured, Chip::OurClaim],
        credit: "",
        control: None,
        fine: &[
            "FIRST-HEAT-3, arm B3 (conformance/omega/FIRST_HEAT3_B3_RESULTS.md): what the first frame leaves today is a thermal hum of gravitons at 0.70202 K (Delta N_eff = 0.01938). Its strain power at the pivot 0.05 per Mpc is 7.1009e-82, 1.327e-71 of the bound a telescope can reach, 5.3502e-11; as the number telescopes look for, r = 4.78e-73. The stake's branch at a cell of one is B-HOT-QUIET.",
            "The quiet sky follows from the hot start. What the kernel adds is the tensor mode itself: the walk carries each of its two helicities as general relativity's radiation-era mode, to 2.6e-13 over a million frames (engine/kernel/src/f0_tensorx.wat, 13 of 13 plants caught).",
            "What stands against it in the sky: a detection of primordial B-modes by LiteBIRD or CMB-S4 counts against the frame's start as written (STEELMAN.md, 'Where the frame and a smooth universe disagree').",
            "The picture: the two helicities as two massless pulses, each on its own instance of the kernel's tier LADDER at a hop of one with a = 1, one cell a frame, bit for bit, as light is drawn in what mass is; the two marks of the last beats are the banked run's numbers.",
        ],
        home: (crate::scenes::frame::shake::Z_NEAR, -FLAT, 0.75),
    },
    StoryScene {
        n: 17,
        name: "how light and the electron slow down",
        built: true,
        sentences: &[
            "Each point shows the slowest way in a row.",
            "Dark pits and valleys are the slow ways.",
            "Turn up the read, and they fill in.",
            "Some pits go dark for a moment on the way.",
            "At the full read, only light's fast way stays dark.",
            "Here light slows more than the electron when we read once a beat.",
        ],
        chips: &[Chip::Measured, Chip::OurClaim],
        credit: "",
        control: None,
        fine: &[
            "FORCED BY THE GEOMETRY. The landscape, its closings at j pi / M (NoLogAtOne.closings: (pi, pi, pi) at pi/8 and pi/4, both corner orbits at pi/6, (pi, pi, 0) at 3 pi/16, the orbit at pi - theta at 0.397241 and 0.794481), and light alone left massless at the full strength (NoLogAtOne.massless_at_one), for the carrier HAND-5 stakes, W = E diag(U, U^dagger) E with the read's mass m = lambda G / 3 (MirrorCarrier.carrier).",
            "RUN ON THE KERNEL. Each cell of one face of the zone (60 by 60) is the smallest gap g = min(Phi, pi - Phi) on the line of 60 points behind it, by the closed form cos Phi = s cos m, sin Phi = sqrt(s^2 sin^2 m + |v|^2), on the kernel's tier LANDSCAPE (engine/kernel/SPEC_LANDSCAPE.md, kernel_landscape.wasm), bit for bit with its referee; at the full strength the floor is 0.111 at four basins near the corners (pi/2)^3.",
            "OWED (HAND-5 section 7, R-ONE): reading a rate read once a beat as that mass.",
            "READ, ONCE A BEAT (HAND-6, conformance/unify/HAND6_RESULTS.md, outcome LIGHT-SLOWER). At the walk's own strength light's deficit at zero momentum is 0.034147230 and the electron's 0.0213699295377, 639 times the bar apart: with the read once a beat they do not meet. Beat 6's needles are that banked read (SPEC_LANDSCAPE amendment 4), on one scale from 0 to 0.05. OWED: the read on every frame. The electron's 0.0205 with no mass is conformance/unify/LORENTZ3C_ROUTE_R.md's; it is not drawn as the full read's.",
        ],
        home: (crate::scenes::frame::onespeed::ONESPEED_HOME, crate::scenes::frame::onespeed::POSE.0, crate::scenes::frame::onespeed::POSE.1),
    },
    StoryScene {
        n: 18,
        name: "a read looks along one line",
        built: true,
        sentences: &[
            "In each frame the patterns travel and meet.",
            "Watch what the read keeps along one line.",
            "What lies along that line is kept whole.",
            "What lies across it fades a little.",
            "The part that turns shows in white.",
        ],
        chips: &[Chip::Measured, Chip::OthersFirst],
        credit: "Kraus, Stinespring and Zurek",
        control: None,
        fine: &[
            "COMPUTED AS YOU WATCH, ON THE KERNEL. The walk on the mesh read about one line (tier LINE, kernel_line.wasm, engine/kernel/SPEC_LINE.md): E_a = cos(theta) - i sin(theta) (sigma_a x tau_x) mixes the thing with its mirror through the half-turn about the axis a, here z. The thing starts with a flavour vector across every axis, B = (0.75, 0.375, 0.25), its mirror empty; at the scene's strength u = 1/8 (cos theta = 63/65, sin theta = 16/65) the read keeps what lies along z whole (0.286 to 0.286 of the count) and multiplies what lies across by 3713/4225 = 0.879 (0.958 to 0.842), Read.lean's read_mixture on an empty mirror; the share turned into the mirror, drawn in white, is 256/4225 = 0.061 (cp_out(3) over the count). The step under the read runs backward (ln_now with -u returns every value within 1.1e-16); the read, its partner let go, does not.",
            "A READ KEEPS WHAT LIES ALONG ITS LINE. On a thing's flavour vector v a read about the unit axis n of strength e is e v + (1 - e)(n . v) n: it keeps the part along n whole and fades what lies across it (lean/CIRISHolon/Read.lean, read_axis and read_fixes_iff; ReadLine; lean/CIRISHolon/Meeting.lean, a read as a meeting of two things, each keeping what lies along the line). Reads about one axis compose and never undo (read_read), the count is never changed (count_kept), and underneath a read is a reversible step whose other half is not kept (read_mixture).",
            "TO STAY OFF THE LINE, A PATTERN PAYS. In the record's own regime (RENT-CUT-1, 4,096 patterns) holding a pattern off the read's line costs 7.873 % a beat, and let go, half is left after 41 beats (lean/CIRISHolon/Meeting.lean: each side of a meeting keeps what lies along the line exactly and loses across it by what the other holds along it).",
            "ONE READ ON EVERY FLOOR. Charge is where in the beat a thing is read (StraightLine.lean steps 6 and 9); three colours read together hold exact thirds (step 3); antimatter is the same read taken before the travel (Locks.lean, antiparticle_frame); one read gives exactly one of three copies a mass (conformance/unify/KEYSTONE1_READ.md, 1,296 of 1,296 modes).",
            "WHOSE RESULTS THESE ARE. A damping that keeps one axis and shrinks the plane across it is the phase-damping channel; its two-operator form is Kraus's; that it is one reversible step with a partner that is then let go is Stinespring's theorem; that the axis kept is chosen by how a thing meets its surroundings is Zurek's pointer basis, after Joos and Zeh. The paper is archive/2026-12-15f/papers/0/the_read.tex.",
        ],
        home: (crate::scenes::frame::mesh::LINE_HOME, crate::scenes::frame::mesh::POSE.0, crate::scenes::frame::mesh::POSE.1),
    },
    StoryScene {
        n: 19,
        name: "when two patterns meet",
        built: true,
        sentences: &[
            "Watch two patterns move side by side, one frame at a time.",
            "Here they meet twice each frame. Each meeting adds a small turn.",
            "To tell what comes next, keep both patterns and what they share.",
            "Step back. A whole can be part of a larger whole.",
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
            "RETURN TEST. On the side-six grid, the edge schedule gives noncommuting \
             returns. The imaginary determinant is below the CP threshold. \
             These are tests of the return matrices, not a measurement of particle mixing.",
            "ILLUSTRATION. The closed braid shows the repeating order \
             of the beat, not a return to the starting spatial site. \
             CubeWalk.home_cancels gives zero home amplitude. The final group \
             shows 27 smaller blocks, three along each direction.",
        ],
        home: (crate::scenes::frame::ENCOUNTER_HOME, -FLAT, 0.66),
    },
    StoryScene {
        n: 20,
        name: "a read takes two",
        built: true,
        sentences: &[
            "A read takes two: a thing and its reader.",
            "Steps turn the thing; only reads turn the needles.",
            "After three frames they point opposite ways: one whole bit.",
            "A new reader each frame never gets there.",
            "The bit is in neither the thing nor the reader.",
            "It is in how they line up, like depth for two eyes.",
        ],
        chips: &[Chip::Measured, Chip::OthersFirst],
        credit: "von Neumann and Rau",
        control: None,
        fine: &[
            "PROVED (lean/CIRISHolon/ReadWidth.lean; papers/one_walk/one_walk.tex, Definition 1.8 and Proposition 1.9). The thing meets a reader bit in |0> through a turn theta about A x sigma_x, A^2 = 1. On the value a = +1 or -1 of A the reader is left at (cos theta, -i a sin theta); the two records overlap by cos 2 theta (record_overlap), and one bit is written whole exactly when that overlap is 0 (one_bit_iff), at a quarter turn (quarter_turn). Each needle is the reader's spin on one value, (0, -a sin 2 theta, cos 2 theta), straight up before any read and drawn as thick as its value's weight: a half each here, the thing's spin along +x and the read along z.",
            "PROVED (lean/CIRISHolon/ReadStack.lean; one_walk.tex, Definition 1.10 and Theorem 2.6). One reader kept across the beat is turned further by each frame's read (turn_step): after frames 1, 2 and 3 theta is pi/12, pi/6 and pi/4, each needle 30, 60 and 90 degrees from blank, the two in opposite senses, and the overlap 0.866, 0.5 and 0 (kept_stack, kept_three_thirds): one whole bit at the beat's end, the needles opposite. A new reader each frame opens to 30 degrees and stops; the joint overlap is the product (fresh_two), 0.866, 0.75 and 3 sqrt 3 / 8 = 0.6495 after three frames, never 0 (fresh_three_thirds).",
            "THE THING. A word at a corner of the zone with two pi's, k = (pi, pi, 0) per cell. There every frame is +1 (conformance/unify/lorentz3c_runs/geometry/NODES.md; WordCost.two_frames_return), so the thing is given back at each frame's end and the reads made there stack on one kept reader. A hop of n half-cells along axis a turns its spin by exp(-i n q_a sigma_a), q = k/2: the stick turns during the hops and comes back, and the needles move only at the reads. The stick is the thing's own spin with its readers let go, Tr(rho sigma), and its length is the overlap: on the kept pair it is gone at the beat's end, and the reader alone holds an even mix of its two needles. The bit is in how the two line up.",
            "COMPUTED AS YOU WATCH. The scene steps the thing's spinor hop by hop and turns each value's reader by each frame's read (ReadStack.turnBy), and draws those states (holon-draw-ladder, scenes/frame/takes_two.rs); its tests hold every needle and overlap at each frame's end to the closed forms above. The read is made once a frame, as ReadStack has it; the engine's own reader is turned after every hop by pi/60, fifteen turns making the same quarter turn (Definition 1.11; HandNineReader.kept_fifteen).",
            "WHOSE RESULTS THESE ARE. Two records, one for each value a read can find, written by one reversible coupling of a thing and its reader, are von Neumann's measurement (Mathematische Grundlagen der Quantenmechanik, 1932, chapter VI), the step later called premeasurement; the reader is Stinespring's dilation, and the read with the reader let go is Kraus's form; a new reader each frame is the collision model of Rau (1963) and of Scarani, Ziman, Stelmachovic, Gisin and Buzek (2002). The walk's own: three frames' reads stack to one whole bit on one kept reader, and a fresh reader each frame never makes it whole (Theorem 2.6).",
        ],
        home: (crate::scenes::frame::mesh::TWO_HOME, crate::scenes::frame::takes_two::POSE.0, crate::scenes::frame::takes_two::POSE.1),
    },
];

/// The encounter (19) opens the story. Return to the mesh and the land in the cell's own
/// band (space and time 1, a check once every frame 3, a read along one line 18, a read takes two 20,
/// what mass is 4, why light keeps one speed 17, three copies 14, one read shared 15); the counted gap
/// (2); the rest by number; and last the first frame (13) and its shake (16), the story's one jump
/// back down the zoom, to the cell, under "the smallest and the biggest are tied together".
pub const TOLD: [u8; 20] = [19, 1, 3, 18, 20, 4, 17, 14, 15, 2, 5, 6, 7, 8, 9, 10, 11, 12, 13, 16];

/// Where scene `n` stands in [`TOLD`].
pub fn told_rank(n: u8) -> usize {
    TOLD.iter().position(|&x| x == n).unwrap_or(TOLD.len())
}

/// How long the story on rails holds scene `n` to be read: three seconds to look, then a quarter
/// of a second a word (about 240 words a minute), and never under six.
pub fn reading_hold(n: u8) -> f64 {
    let words: usize = scene(n).sentences.iter().map(|s| s.split_whitespace().count()).sum();
    let reading = (3.0 + 0.25 * words as f64).max(6.0);
    if n == crate::scenes::frame::encounter::SCENE {
        reading.max(crate::scenes::frame::ENCOUNTER_RUN_S)
    } else {
        reading
    }
}

/// Which sentence of scene `n` is on the card `t` seconds into a hold of `hold` seconds: each is
/// held for its share of the hold, by its words plus four (a short sentence is still looked at).
/// [`crate::Ladder::story_beat`] is this; a scene whose picture keeps time with its sentences
/// reads it too, so the picture and the card turn together.
pub fn beat_at(n: u8, t: f64, hold: f64) -> usize {
    beat_and_part(n, t, hold).0
}

/// [`beat_at`], and how far through that sentence's own share of the hold `t` is (0 to 1).
pub fn beat_and_part(n: u8, t: f64, hold: f64) -> (usize, f64) {
    let s = scene(n).sentences;
    // The opening has one caption per equal-duration phase, independent of word count.
    if n == crate::scenes::frame::encounter::SCENE {
        let p = (t / hold).clamp(0.0, 1.0) * s.len() as f64;
        let i = (p as usize).min(s.len() - 1);
        return (i, p - i as f64);
    }
    let weight = |x: &str| x.split_whitespace().count() as f64 + 4.0;
    let total: f64 = s.iter().map(|x| weight(x)).sum();
    let mut at = t.max(0.0) / hold.max(1e-9) * total;
    for (k, x) in s.iter().enumerate() {
        let w = weight(x);
        if at < w {
            return (k, (at / w).clamp(0.0, 1.0));
        }
        at -= w;
    }
    (s.len().saturating_sub(1), 1.0)
}

/// The sentence the story ends on, above the end panel's buttons (`FRAME.md`, the last section's
/// last sentence, word for word). It is the one sentence longer than fifteen words, which the
/// reading-level gate allows by name and checks for digits, symbols and words like any other.
pub const END_SENTENCE: &str = "So the smallest thing, one frame, and the biggest thing, the edge of the universe, are parts of one story.";
/// The end panel's three controls, in words: two links to pages and one to start again.
pub const END_LABELS: [&str; 3] = ["Predictions", "For scientists", "Start again"];

/// The scene numbered `n` (1 to 20).
pub fn scene(n: u8) -> &'static StoryScene {
    &SCENES[(n as usize).clamp(1, SCENES.len()) - 1]
}

// ---------------------------------------------------------------------------------------
// readouts and controls
// ---------------------------------------------------------------------------------------

/// A number on the story: what it is, its value, its unit, and the engine function it came from.
#[derive(Clone, Debug, PartialEq)]
pub struct Readout {
    pub label: &'static str,
    pub value: f64,
    pub unit: &'static str,
    pub engine_fn: &'static str,
}

/// The two counts every rung carries: how many cells across the view, and how many frames light
/// takes to cross it, for a view `width_px` device pixels wide at zoom `z` (log10 metres per
/// pixel). Both from `holon_closure::frame`, in cells and frames at the cell's own length,
/// `4 sqrt(ln 2) / 3` Planck lengths (`holon_closure::cell_length`, `ClosedGroup.lean`).
pub fn view_readouts(z: f64, width_px: f64) -> Vec<Readout> {
    use holon_closure::cell_length::{in_cells, in_frames};
    let metres = 10f64.powf(z) * width_px;
    let cells = in_cells(holon_closure::frame::cells(metres).unwrap_or(f64::NAN));
    let frames = in_frames(holon_closure::frame::frames(metres / holon_closure::frame::C_M_S).unwrap_or(f64::NAN));
    vec![
        Readout { label: "cells across the view", value: cells, unit: "cells", engine_fn: "cell_length::in_cells(frame::cells)" },
        Readout { label: "frames for light to cross the view", value: frames, unit: "frames", engine_fn: "cell_length::in_frames(frame::frames)" },
    ]
}

/// The one control a scene may have: a slider (with named stops) or a button.
#[derive(Clone, Debug, PartialEq)]
pub struct Control {
    pub label: &'static str,
    pub lo: f64,
    pub hi: f64,
    pub value: f64,
    /// The slider runs on a logarithm.
    pub log: bool,
    /// Named positions on the slider: label and value.
    pub stops: Vec<(&'static str, f64)>,
    /// A button, not a slider.
    pub button: bool,
}

impl Control {
    pub fn button(label: &'static str) -> Control {
        Control { label, lo: 0.0, hi: 0.0, value: 0.0, log: false, stops: Vec::new(), button: true }
    }
    /// Where `v` sits on the track, 0 to 1.
    pub fn fraction(&self, v: f64) -> f64 {
        let (lo, hi, v) = if self.log { (self.lo.ln(), self.hi.ln(), v.max(self.lo).ln()) } else { (self.lo, self.hi, v) };
        if hi > lo { ((v - lo) / (hi - lo)).clamp(0.0, 1.0) } else { 0.0 }
    }
    /// The value at a place on the track, 0 to 1.
    pub fn value_at(&self, f: f64) -> f64 {
        let f = f.clamp(0.0, 1.0);
        if self.log { (self.lo.ln() + f * (self.hi.ln() - self.lo.ln())).exp() } else { self.lo + f * (self.hi - self.lo) }
    }
}

// ---------------------------------------------------------------------------------------
// the words for numbers
// ---------------------------------------------------------------------------------------

const ONES: [&str; 20] = [
    "zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen",
];
const TENS: [&str; 10] = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
const GROUPS: [&str; 5] = ["", "thousand", "million", "billion", "trillion"];

/// A whole number below a quadrillion in English words: `fifty thousand`, `one hundred twenty-two`.
fn number_words(n: u64) -> String {
    if n < 20 {
        return ONES[n as usize].to_string();
    }
    if n < 100 {
        let (t, o) = (n / 10, n % 10);
        return if o == 0 { TENS[t as usize].to_string() } else { format!("{}-{}", TENS[t as usize], ONES[o as usize]) };
    }
    if n < 1000 {
        let (h, r) = (n / 100, n % 100);
        return if r == 0 { format!("{} hundred", ONES[h as usize]) } else { format!("{} hundred {}", ONES[h as usize], number_words(r)) };
    }
    let mut groups: Vec<(u64, usize)> = Vec::new();
    let (mut rest, mut k) = (n, 0usize);
    while rest > 0 {
        groups.push((rest % 1000, k));
        rest /= 1000;
        k += 1;
    }
    groups.iter().rev().filter(|g| g.0 > 0).map(|g| format!("{} {}", number_words(g.0), GROUPS[g.1.min(4)]).trim_end().to_string()).collect::<Vec<_>>().join(" ")
}

/// A count in plain English words, with no digit in it. Small numbers are exact (`fourteen`),
/// larger ones are rounded to one figure with `about` (`about fifty thousand`), a share under one
/// is in tenths (`about seven tenths`), and past a trillion the count is a figure and its zeros
/// (`about a one followed by sixty-one zeros`): the frame's own numbers are that large. Returns
/// the empty string for a negative or non-finite number, which it cannot say.
pub fn plain_number(x: f64) -> String {
    if !x.is_finite() || x < 0.0 {
        return String::new();
    }
    if x == 0.0 {
        return "zero".to_string();
    }
    if x < 0.05 {
        return "almost none".to_string();
    }
    if x < 1.0 {
        let t = (x * 10.0).round() as u64;
        let exact = (x * 10.0 - t as f64).abs() < 1e-9;
        let body = if t >= 10 { "one".to_string() } else { format!("{} tenth{}", ONES[t as usize], if t == 1 { "" } else { "s" }) };
        return if exact { body } else { format!("about {body}") };
    }
    if x < 99.5 {
        let n = x.round() as u64;
        let exact = (x - n as f64).abs() < 1e-9 * x.max(1.0);
        return if exact { number_words(n) } else { format!("about {}", number_words(n)) };
    }
    let mut e = x.log10().floor() as i32;
    let mut r = (x / 10f64.powi(e)).round() as u64;
    if r >= 10 {
        r = 1;
        e += 1;
    }
    let v = r as f64 * 10f64.powi(e);
    let exact = (x - v).abs() <= 1e-9 * x;
    let body = if e <= 14 {
        number_words(r * 10u64.pow(e as u32))
    } else {
        let lead = if r == 1 { "a one".to_string() } else { number_words(r) };
        format!("{lead} followed by {} zeros", number_words(e as u64))
    };
    if exact { body } else { format!("about {body}") }
}

/// A number to four figures for the fine print: fixed from a thousandth to ten thousand,
/// scientific beyond (`1.026e61`). Exactly what the engine's value is, to those figures.
pub fn exact(x: f64) -> String {
    if x == 0.0 {
        return "0".to_string();
    }
    if !x.is_finite() {
        return "not a number".to_string();
    }
    let a = x.abs();
    if (1.0e-3..1.0e4).contains(&a) {
        let digits = 3 - a.log10().floor() as i32;
        format!("{:.*}", digits.max(0) as usize, x)
    } else {
        format!("{:.3e}", x)
    }
}

/// The two sentences the engine makes from a view's counts, in words.
pub fn count_sentences(cells: f64, frames: f64) -> [String; 2] {
    [format!("Cells across this view: {}.", plain_number(cells)), format!("Frames for light to cross: {}.", plain_number(frames))]
}

/// What the visitor reads for a scene's view: the scene's sentences (if the view is in one),
/// then the two count sentences made from the first two readouts (cells, frames).
pub fn view_sentences(sc: Option<&StoryScene>, readouts: &[Readout]) -> Vec<String> {
    let mut v: Vec<String> = sc.map(|s| s.sentences.iter().map(|x| x.to_string()).collect()).unwrap_or_default();
    // the record scene says how full the record is, in words made from the engine's own share
    if sc.map_or(false, |s| s.n == 11) {
        if let Some(r) = readouts.iter().find(|r| r.engine_fn == "frame::record_written_fraction") {
            v.insert(4, format!("The share written so far is {}.", plain_number(r.value)));
        }
    }
    if let (Some(c), Some(f)) = (readouts.first(), readouts.get(1)) {
        v.extend(count_sentences(c.value, f.value));
    }
    v
}

// ---------------------------------------------------------------------------------------
// the tile
// ---------------------------------------------------------------------------------------

/// Everything the tile shows at one view.
pub struct View<'a> {
    pub name: &'a str,
    pub status: &'a str,
    pub phase: &'a str,
    pub source: &'a str,
    pub z: f64,
    pub story: Option<&'static StoryScene>,
    pub chips: &'a [Chip],
    pub readouts: &'a [Readout],
    pub control: Option<&'a Control>,
    pub fine_open: bool,
    pub scale: (&'a str, f64),
    pub switch_line: Option<&'a str>,
}

/// Where the control's slider track is, in device pixels: left, right, and its y.
#[derive(Clone, Copy, Debug, Default, PartialEq)]
pub struct Geometry {
    pub slider: Option<[f32; 3]>,
}

const PANEL: [u8; 4] = [23, 32, 29, 224];
const PAPER: [u8; 4] = [237, 233, 223, 255];
const MUTED: [u8; 4] = [150, 160, 154, 255];
const FAINT: [u8; 4] = [105, 115, 110, 255];
const GREEN: [u8; 4] = [112, 166, 142, 255];
const AMBER: [u8; 4] = [212, 154, 54, 255];

/// The story as one screen tile at the bottom left of a `width` by `height` viewport.
pub fn tile(text: &mut dyn Text, v: &View, width: f32, height: f32, dpr: f32) -> (Tile, Geometry) {
    let mut ui = Ui::new(text, dpr);
    let pad = ui.px(12.0);
    // the caption stops short of the navigation control, which owns the right-hand edge
    let room = width - ui.px(16.0) - crate::nav::reserved_width(dpr);
    let w = (ui.px(if v.fine_open { 500.0 } else { 380.0 })).min(room).max(ui.px(120.0));
    let x = ui.px(16.0);
    let inner = w - 2.0 * pad;
    let mut geo = Geometry::default();
    // the background goes in first (a placeholder, sized at the end), so it draws under all
    ui.quad(0.0, 0.0, 1.0, 1.0, ui.px(8.0), PANEL, 0);
    let mut cy = pad;

    // 1. the chips; a tap on any opens the fine print
    let chip_h = ui.line(4) + ui.px(6.0);
    let mut cx = 0.0f32;
    let credit = v.story.map_or("", |s| s.credit);
    let mut chips: Vec<String> = v.chips.iter().map(|c| chip_text(*c, credit)).collect();
    chips.push((if v.fine_open { UI_LABELS[1] } else { UI_LABELS[0] }).to_string());
    let n_chips = v.chips.len();
    for (k, label) in chips.iter().enumerate() {
        let tw = ui.measure(label, 4);
        let bw = tw + ui.px(14.0);
        if cx > 0.0 && cx + bw > inner {
            cx = 0.0;
            cy += chip_h + ui.px(4.0);
        }
        let colour = if k < n_chips { v.chips[k].colour() } else { [44, 58, 52, 255] };
        if bw > inner {
            // a label wider than the caption wraps inside its chip, on a row of its own
            let at = ui.marks.len();
            ui.quad(x + pad, cy, inner, chip_h, ui.px(10.0), colour, FINE);
            let lh = ui.flow(label, 4, PAPER, x + pad + ui.px(7.0), cy + ui.px(3.0), inner - ui.px(14.0), false);
            let h = lh + ui.px(6.0);
            ui.marks[at].size[1] = h;
            ui.marks[at].pos[1] = cy + 0.5 * h;
            cy += h - chip_h;
            cx = inner;
            continue;
        }
        ui.quad(x + pad + cx, cy, bw, chip_h, chip_h * 0.5, colour, FINE);
        ui.run(label, 4, PAPER, x + pad + cx + ui.px(7.0), cy + ui.px(3.0));
        cx += bw + ui.px(6.0);
    }
    cy += chip_h + ui.px(8.0);

    // 2. the sentences, then the counts in words
    let sentences = view_sentences(v.story, v.readouts);
    let scene_n = v.story.map_or(0, |s| s.sentences.len());
    if scene_n > 0 {
        cy += ui.flow(&sentences[..scene_n].join(" "), 3, PAPER, x + pad, cy, inner, false) + ui.px(6.0);
    }
    if sentences.len() > scene_n {
        cy += ui.flow(&sentences[scene_n..].join(" "), 3, GREEN, x + pad, cy, inner, false) + ui.px(8.0);
    }

    // 3. the control
    if let Some(c) = v.control {
        if c.button {
            let tw = ui.measure(c.label, 3);
            let (bw, bh) = (tw + ui.px(22.0), ui.line(3) + ui.px(10.0));
            ui.quad(x + pad, cy, bw, bh, ui.px(6.0), [35, 105, 87, 255], BUTTON);
            ui.run(c.label, 3, PAPER, x + pad + ui.px(11.0), cy + ui.px(5.0));
            cy += bh + ui.px(8.0);
        } else {
            ui.run(c.label, 4, MUTED, x + pad, cy);
            cy += ui.line(4) + ui.px(6.0);
            let (x0, x1) = (x + pad + ui.px(8.0), x + pad + inner - ui.px(8.0));
            let ty = cy + ui.px(8.0);
            ui.quad(x0, ty - ui.px(2.0), x1 - x0, ui.px(4.0), ui.px(2.0), [58, 72, 66, 255], SLIDER);
            let tx = x0 + c.fraction(c.value) as f32 * (x1 - x0);
            ui.quad(x0, ty - ui.px(2.0), tx - x0, ui.px(4.0), ui.px(2.0), AMBER, SLIDER);
            ui.marks.push(Instance::new(Kind::Disc, [tx, ty, 0.0], [ui.px(8.0), 0.0, 0.0]).colour(PAPER).tagged(SLIDER));
            cy += ui.px(20.0);
            if !c.stops.is_empty() {
                for (label, val) in &c.stops {
                    let sx = x0 + c.fraction(*val) as f32 * (x1 - x0);
                    let lw = ui.measure(label, 4);
                    let lx = (sx - 0.5 * lw).clamp(x + pad, x + pad + inner - lw);
                    ui.run(label, 4, FAINT, lx, cy);
                }
                cy += ui.line(4) + ui.px(6.0);
            }
            geo.slider = Some([x0, x1, ty]);
        }
    }

    // The phase slider and contact schedule are independent.
    if v.story.is_some_and(|s| s.n == crate::scenes::frame::encounter::SCENE) {
        let label = "Switch edges or faces";
        let button_h = ui.line(4) + ui.px(10.0);
        let bw = (ui.measure(label, 4) + ui.px(18.0)).min(inner);
        ui.quad(x + pad, cy, bw, button_h, ui.px(6.0), [44, 72, 64, 255], ENCOUNTER_PAIR);
        ui.run(label, 4, PAPER, x + pad + ui.px(9.0), cy + ui.px(5.0));
        cy += button_h + ui.px(8.0);
    }

    // 4. the fine print
    if v.fine_open {
        cy += ui.px(4.0);
        ui.run("THE FINE PRINT", 1, MUTED, x + pad, cy);
        cy += ui.line(1) + ui.px(4.0);
        if let Some(s) = v.story {
            for line in s.fine {
                cy += ui.flow(line, 4, PAPER, x + pad, cy, inner, false) + ui.px(4.0);
            }
        }
        for c in v.chips {
            cy += ui.flow(&format!("{} = {}", c.label(), c.standing()), 4, MUTED, x + pad, cy, inner, false);
        }
        cy += ui.px(4.0);
        for r in v.readouts {
            let given = if r.unit == "cells" || r.unit == "frames" { format!("  · {}", Chip::Given.label()) } else { String::new() };
            cy += ui.flow(&format!("{}: {} {}  [{}]{}", r.label, exact(r.value), r.unit, r.engine_fn, given), 4, PAPER, x + pad, cy, inner, false);
        }
        cy += ui.px(6.0);
        ui.run(v.name, 1, GREEN, x + pad, cy);
        cy += ui.line(1);
        let status = if v.phase.is_empty() { v.status.to_string() } else { format!("{}  ·  {}", v.status, v.phase) };
        ui.run(&status, 0, PAPER, x + pad, cy);
        cy += ui.line(0) + ui.px(2.0);
        cy += ui.flow(v.source, 4, FAINT, x + pad, cy, inner, false) + ui.px(6.0);
        cy += ui.flow(&format!("1 pixel = 10^{:.1} m", v.z), 4, PAPER, x + pad, cy, inner, false);
        if let Some(l) = v.switch_line {
            cy += ui.flow(l, 4, [237, 233, 223, 200], x + pad, cy, inner, false);
        }
        // the scale bar: a line of the stated length and its name
        let by = cy + ui.px(10.0);
        let len = (v.scale.1 as f32).round().min(inner - ui.px(90.0)).max(1.0);
        let mut bar = Instance::new(Kind::Line, [x + pad, by, 0.0], [ui.px(2.0), 0.0, 0.0]).colour([237, 233, 223, 230]);
        bar.aux = [x + pad + len, by, 0.0];
        ui.marks.push(bar);
        ui.run(v.scale.0, 4, PAPER, x + pad + len + ui.px(8.0), by - 0.5 * ui.line(4));
        cy = by + ui.line(4);
    }
    let h = cy + pad;
    let top = (height - h - ui.px(16.0)).max(ui.px(8.0));
    // size the background, then move everything to its place on the screen
    ui.marks[0].size = [w, h, 0.0];
    for m in ui.marks.iter_mut() {
        if m.kind == Kind::Line {
            m.aux[1] += top;
        }
        m.pos[1] += top;
    }
    ui.marks[0].pos = [x + 0.5 * w, top + 0.5 * h, 0.0];
    if let Some(s) = geo.slider.as_mut() {
        s[2] += top;
    }
    (Tile { id: 9999, origin: [0.0; 3], version: 1, layer: 250, screen: true, params: PARAMS_NEUTRAL, marks: std::mem::take(&mut ui.marks) }, geo)
}

/// The registry's twenty-one rows in the order of `conformance/omega/FRAME_SUMMARY.txt`: name,
/// value, unit, read from the frame module's `Summary`. Kept here, not in `frame.rs`, because the
/// registry digests that file.
pub fn summary_rows(s: &holon_closure::frame::Summary) -> [(&'static str, f64, &'static str); 21] {
    [
        ("h0", s.h0_km_s_mpc, "km/s/Mpc"),
        ("omega_lambda", s.omega_lambda, ""),
        ("cell", s.cell_m, "m"),
        ("frame", s.frame_s, "s"),
        ("n", s.n, "cells"),
        ("n_final", s.n_final, "cells"),
        ("n_over_n_final", s.n_over_n_final, ""),
        ("age", s.age_frames, "frames"),
        ("age_gyr", s.age_gyr, "Gyr"),
        ("to_090", s.to_090_frames, "frames"),
        ("to_090_gyr", s.to_090_gyr, "Gyr"),
        ("to_099", s.to_099_frames, "frames"),
        ("to_099_gyr", s.to_099_gyr, "Gyr"),
        ("to_0999", s.to_0999_frames, "frames"),
        ("to_0999_gyr", s.to_0999_gyr, "Gyr"),
        ("n_frames_gyr", s.n_frames_gyr, "Gyr"),
        ("record_capacity", s.capacity_nats, "nats"),
        ("record_written_fraction", s.written_fraction, ""),
        ("lambda_cell_units", s.lambda_cell_units, "cell^-2"),
        ("lambda_per_m2", s.lambda_per_m2, "m^-2"),
        ("dark_energy_density_planck", s.dark_energy_density_planck, "Planck units"),
    ]
}

/// The live line a rung with nothing of its own to say shows: the count of cells across a view
/// `width_px` device pixels wide at zoom `z`, in words, from `holon_closure::frame::cells` in cells
/// at the cell's own length (`holon_closure::cell_length::in_cells`).
pub fn cells_line(z: f64, width_px: f64) -> String {
    let cells = holon_closure::cell_length::in_cells(holon_closure::frame::cells(10f64.powf(z) * width_px).unwrap_or(f64::NAN));
    format!("Cells across this view: {}", plain_number(cells))
}
