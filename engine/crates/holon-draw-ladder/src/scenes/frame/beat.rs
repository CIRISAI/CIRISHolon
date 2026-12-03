//! Scene 6: the three-phase beat and the five-bit word, inherently 3D from the vacuum up.
//!
//! No flat grid: three luminous helical threads (120 degrees apart — Red, Green, Blue) emerge out
//! of quiet vacuum motes, twist upward into a tight braided thread of matter, pass through a
//! glowing 3D read ring, and tether to the 16 even-parity words (one full generation of matter)
//! orbiting in `1 · 3 · 3 · 1` symmetry around the braid.

use crate::scenes::micro::{faded, tile};
use crate::story::{self, Chip, Control};
use crate::Scene;
use holon_draw::ladder::Status;
use holon_draw::{Instance, Kind, Tile, PARAM_FLOOR};

/// Zoom span of the 3-phase braid rung: sits cleanly between the counted gap (`GAP_TOP = -19.5`)
/// and the quark sea (`-18.0`), right where matter coalesces from the vacuum.
pub const BEAT_LO: f64 = super::GAP_TOP; // -19.5
pub const BEAT_HI: f64 = -18.0;
/// `log10` of the scene's unit in metres (`1e-16 m`, so at `z = -18.75`, 1 unit ≈ 562 px).
pub const BEAT_UNIT: i32 = -16;

/// Material variant bits matching `holon-draw/web/draw.js`.
const VARIANT_METAL: u8 = 0x20;
const VARIANT_GLOW: u8 = 0x30;

/// Three spatial phase colours (Sienna-red, Verdigris-green, Lapis-blue) + warm Bone neutral.
const PHASE_RGB: [[u8; 3]; 3] = [
    [224, 122, 95],  // phase 1 (Red)
    [130, 179, 102], // phase 2 (Green)
    [106, 155, 204], // phase 3 (Blue)
];
const BONE: [u8; 3] = [237, 233, 223];
const AMBER: [u8; 3] = [212, 154, 54];

/// All 16 even-parity 5-bit words `[s1, s2, s3, w1, w2]` (matches `frame_sixteen.rs` bit-for-bit).
#[derive(Clone, Copy)]
struct Word16 {
    bits: [u8; 5],
    q6: i8,
    k: u8,
    beat: u8,
}

fn sixteen_words() -> [Word16; 16] {
    let mut out = [Word16 {
        bits: [0; 5],
        q6: 0,
        k: 0,
        beat: 0,
    }; 16];
    let mut n = 0usize;
    for m in 0..32u8 {
        let b = [m & 1, (m >> 1) & 1, (m >> 2) & 1, (m >> 3) & 1, (m >> 4) & 1];
        let ones: u8 = b.iter().sum();
        if ones % 2 != 0 {
            continue;
        }
        let sg = |v: u8| -> i8 { if v == 1 { -1 } else { 1 } };
        let q6 = 3 * sg(b[3]) + sg(b[0]) + sg(b[1]) + sg(b[2]);
        let k = b[0] + b[1] + b[2];
        out[n] = Word16 {
            bits: b,
            q6,
            k,
            beat: b[3],
        };
        n += 1;
    }
    // Sort by charge descending so the orbital ring reads smoothly from +1 down to -1.
    out.sort_by(|a, b| b.q6.cmp(&a.q6).then(a.k.cmp(&b.k)));
    out
}

/// The 3D vacuum-to-braid thread scene for story scene 6.
pub struct Beat {
    words: [Word16; 16],
    /// Selected word index (`0..=15`) when user moves the control, or auto-cycled on rails.
    selected: f64,
    manual: bool,
    elapsed: f64,
}

impl Beat {
    pub fn new() -> Self {
        Self {
            words: sixteen_words(),
            selected: 15.0, // start on the electron (all 3 phases braided)
            manual: false,
            elapsed: 0.0,
        }
    }

    fn active_index(&self) -> usize {
        if self.manual {
            (self.selected.round() as isize).clamp(0, 15) as usize
        } else {
            // Start on index 15 (electron: all 3 phases braided) then cycle through all 16 words.
            (15 + (self.elapsed / 1.8) as usize) % 16
        }
    }

    fn active_word(&self) -> Word16 {
        self.words[self.active_index()]
    }
}

impl Default for Beat {
    fn default() -> Self {
        Self::new()
    }
}

impl Scene for Beat {
    fn name(&self) -> &'static str {
        "the three phase beat"
    }

    fn unit(&self) -> i32 {
        BEAT_UNIT
    }

    fn status(&self) -> Status {
        Status::Simulated
    }

    fn source(&self) -> &'static str {
        "Three spatial phase threads emerge from the vacuum, twist 120 degrees apart into a 3D braid, pass through a read ring, and tether to the sixteen even-parity five-bit words of one generation (FRAME-SIXTEEN-1, DIAL-2, COLOUR-1)."
    }

    fn span(&self) -> (f64, f64) {
        (BEAT_LO, BEAT_HI)
    }

    fn cut_below(&self) -> bool {
        true
    }

    fn cut_above(&self) -> bool {
        true
    }

    fn advance(&mut self, dt: f64) {
        self.elapsed += dt.clamp(0.0, 0.1);
    }

    fn begin(&mut self, _n: u8) {
        self.elapsed = 0.0;
        self.manual = false;
    }

    fn story(&self) -> &'static [u8] {
        &[6]
    }

    fn chips(&self, _z: f64) -> Vec<Chip> {
        story::scene(6).chips.to_vec()
    }

    fn control(&self) -> Option<Control> {
        Some(Control {
            label: "Which piece of the beat",
            lo: 0.0,
            hi: 15.0,
            value: self.active_index() as f64,
            log: false,
            stops: Vec::new(),
            button: false,
        })
    }

    fn set_control(&mut self, v: f64) {
        self.selected = v.clamp(0.0, 15.0);
        self.manual = true;
    }

    fn action_line(&self, _z: f64, _width_px: f64) -> Option<String> {
        let w = self.active_word();
        let line = match (w.k, w.q6) {
            (3, -6) => "All three waves before the read: an electron.",
            (3, 0) => "All three waves on the next beat: a neutrino.",
            (0, 6) => "No wave before the read: the mirror of an electron.",
            (0, 0) => "No wave on this beat: a quiet neutral piece.",
            (1, _) => "One wave before the read: a coloured piece of a proton.",
            (2, _) => "Two waves before the read: a mirror piece of a proton.",
            _ => "Three waves braided into one beat.",
        };
        Some(line.to_string())
    }

    fn tiles(&mut self, _z: f64, _clock: f64, alpha: f64) -> Vec<Tile> {
        let t = self.elapsed as f32;
        let active_idx = self.active_index();
        let active = self.words[active_idx];

        let mut solid: Vec<Instance> = Vec::with_capacity(512);
        let mut threads: Vec<Instance> = Vec::with_capacity(512);

        // 1. Quiet 3D vacuum motes below and around the thread origin (no grid!).
        let mut seed: u32 = 0xB7A1_D005;
        let mut next_f = || -> f32 {
            seed ^= seed << 13;
            seed ^= seed >> 17;
            seed ^= seed << 5;
            (seed as f32) / (u32::MAX as f32)
        };
        for i in 0..72 {
            let ang = next_f() * std::f32::consts::TAU + t * (0.04 + (i % 5) as f32 * 0.01);
            let rad = 0.12 + next_f() * 0.62;
            let z = -0.58 + next_f() * 1.16;
            // Vacuum motes are denser near the bottom where the thread emerges.
            let vac_a = (46.0 * (1.0 - (z + 0.58) / 1.4).clamp(0.15, 1.0)) as u8;
            let mut mote = Instance::new(
                Kind::Sphere,
                [rad * ang.cos(), rad * ang.sin(), z],
                [0.007 + next_f() * 0.008, 0.0, 0.0],
            )
            .colour([BONE[0], BONE[1], BONE[2], vac_a]);
            mote.variant = VARIANT_GLOW;
            threads.push(mote);
        }

        // 2. Three 3D helical phase threads emerging from the vacuum and braiding upward.
        const SEGS: usize = 60;
        const TURNS: f32 = 2.25;
        let z_bot: f32 = -0.34;
        let z_top: f32 = 0.44;

        // Read plane glides gently near the center of the braided thread.
        let read_u = 0.44 + 0.12 * (active.k as f32 / 3.0) + 0.03 * (t * 0.9).sin();
        let read_z = z_bot + (z_top - z_bot) * read_u;

        let strand_point = |p: usize, u: f32, time: f32| -> [f32; 3] {
            // Smoothly coalesce from wide gossamer vacuum into a lush 3-strand braided thread.
            let coalesce = smoothstep(u / 0.34);
            let r = 0.34 * (1.0 - coalesce)
                + 0.165 * coalesce
                + 0.022 * (u * std::f32::consts::TAU * 2.0).sin();
            let theta = u * TURNS * std::f32::consts::TAU
                + (p as f32) * (std::f32::consts::TAU / 3.0)
                - time * 0.65;
            let z = z_bot + (z_top - z_bot) * u;
            [r * theta.cos(), r * theta.sin(), z]
        };

        for p in 0..3 {
            let phase_on = active.bits[p] == 1;
            let rgb = PHASE_RGB[p];

            for s in 0..SEGS {
                let u0 = (s as f32) / (SEGS as f32);
                let u1 = ((s + 1) as f32) / (SEGS as f32);
                let p0 = strand_point(p, u0, t);
                let p1 = strand_point(p, u1, t);

                // Fade smoothly out of the vacuum at the bottom and taper at the top.
                let emerge = smoothstep(u0 / 0.24) * smoothstep((1.0 - u1) / 0.12);
                let before_read = u1 <= read_u;
                let a = if phase_on {
                    if before_read {
                        (250.0 * emerge).clamp(28.0, 255.0) as u8
                    } else {
                        (185.0 * emerge).clamp(24.0, 200.0) as u8
                    }
                } else {
                    (135.0 * emerge).clamp(20.0, 155.0) as u8
                };

                let rad =
                    (0.006 + 0.016 * smoothstep(u0 / 0.32)) * if phase_on { 1.2 } else { 0.85 };
                let mut rod = Instance::new(Kind::Rod, p0, [rad, 0.0, 0.0])
                    .colour([rgb[0], rgb[1], rgb[2], a]);
                rod.aux = p1;
                rod.variant = if phase_on && before_read {
                    VARIANT_GLOW
                } else {
                    VARIANT_METAL
                };
                solid.push(rod);
            }

            // Luminous intersection pearl where each strand pierces the read plane.
            let hit = strand_point(p, read_u, t);
            let pearl_r = if phase_on { 0.036 } else { 0.020 };
            let mut pearl = Instance::new(Kind::Sphere, hit, [pearl_r, 0.0, 0.0]).colour([
                rgb[0],
                rgb[1],
                rgb[2],
                if phase_on { 255 } else { 150 },
            ]);
            pearl.variant = VARIANT_GLOW;
            solid.push(pearl);
        }

        // 3. Delicate central neutral filament (brightens when all 3 phases balance).
        let balanced = active.k == 3 || active.k == 0;
        let mut core = Instance::new(
            Kind::Rod,
            [0.0, 0.0, z_bot + 0.08],
            [if balanced { 0.006 } else { 0.003 }, 0.0, 0.0],
        )
        .colour([BONE[0], BONE[1], BONE[2], if balanced { 145 } else { 55 }]);
        core.aux = [0.0, 0.0, z_top - 0.06];
        core.variant = VARIANT_GLOW;
        solid.push(core);

        // 4. Glowing 3D read-plane halo ring around the braid at `read_z`.
        push_ring(
            &mut threads,
            [0.0, 0.0, read_z],
            0.23,
            0.006,
            [BONE[0], BONE[1], BONE[2], 185],
            32,
        );
        push_ring(
            &mut threads,
            [0.0, 0.0, read_z],
            0.37,
            0.004,
            [AMBER[0], AMBER[1], AMBER[2], 75],
            32,
        );

        // 5. The 16 even-parity 5-bit words orbiting the braided thread in 3D.
        let mut active_pos = [0.0f32; 3];
        for (idx, w) in self.words.iter().enumerate() {
            let is_act = idx == active_idx;
            let ang = (idx as f32) * (std::f32::consts::TAU / 16.0) + t * 0.14;
            let ring_r = 0.37 + if w.beat == 1 { 0.03 } else { -0.02 };
            let ring_z = read_z + (w.q6 as f32) * 0.022;
            let pos = [ring_r * ang.cos(), ring_r * ang.sin(), ring_z];
            if is_act {
                active_pos = pos;
            }

            let col = word_colour(w);
            let r = if is_act { 0.034 } else { 0.018 };
            let mut jewel = Instance::new(Kind::Sphere, pos, [r, 0.0, 0.0]).colour([
                col[0],
                col[1],
                col[2],
                if is_act { 255 } else { 215 },
            ]);
            jewel.variant = VARIANT_GLOW;
            solid.push(jewel);

            if is_act {
                push_ring(
                    &mut threads,
                    pos,
                    0.056,
                    0.005,
                    [AMBER[0], AMBER[1], AMBER[2], 220],
                    16,
                );
            }
        }

        // 6. Gossamer 3D phase-tether arcs linking the active 5-bit word to its active braid strand(s).
        for p in 0..3 {
            if active.bits[p] == 1 {
                let hit = strand_point(p, read_u, t);
                let rgb = PHASE_RGB[p];
                let mut arc = Instance::new(Kind::Arc, active_pos, [0.009, 0.07, 0.0])
                    .colour([rgb[0], rgb[1], rgb[2], 195]);
                arc.aux = hit;
                threads.push(arc);
            }
        }

        let mut t1 = faded(tile(601, 0, solid), alpha);
        t1.params[PARAM_FLOOR] = 0.6;
        let mut t2 = faded(tile(602, 1, threads), alpha);
        t2.params[PARAM_FLOOR] = 0.6;
        vec![t1, t2]
    }
}

fn word_colour(w: &Word16) -> [u8; 3] {
    match w.k {
        1 => {
            if w.bits[0] == 1 {
                PHASE_RGB[0]
            } else if w.bits[1] == 1 {
                PHASE_RGB[1]
            } else {
                PHASE_RGB[2]
            }
        }
        2 => {
            if w.bits[0] == 0 {
                PHASE_RGB[0]
            } else if w.bits[1] == 0 {
                PHASE_RGB[1]
            } else {
                PHASE_RGB[2]
            }
        }
        _ => BONE,
    }
}

fn push_ring(
    out: &mut Vec<Instance>,
    center: [f32; 3],
    radius: f32,
    width: f32,
    rgba: [u8; 4],
    segs: usize,
) {
    let step = std::f32::consts::TAU / (segs as f32);
    for i in 0..segs {
        let a0 = (i as f32) * step;
        let a1 = ((i + 1) as f32) * step;
        let mut l = Instance::new(
            Kind::Line,
            [
                center[0] + radius * a0.cos(),
                center[1] + radius * a0.sin(),
                center[2],
            ],
            [width, 0.0, 0.0],
        )
        .colour(rgba);
        l.aux = [
            center[0] + radius * a1.cos(),
            center[1] + radius * a1.sin(),
            center[2],
        ];
        out.push(l);
    }
}

#[inline]
fn smoothstep(t: f32) -> f32 {
    let t = t.clamp(0.0, 1.0);
    t * t * (3.0 - 2.0 * t)
}
