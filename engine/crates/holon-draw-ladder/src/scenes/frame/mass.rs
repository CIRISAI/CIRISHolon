//! Scene 4: what mass is — light travels straight without turning around; matter reverses at
//! contacts and pays upkeep every beat.
//!
//! Grounded in `StraightLine.lean` (`step8_speeds`), `Contact.lean`, and `WordCost.lean`:
//! - Top track: a light pulse glides straight through the cubic cells at one cell per frame,
//!   never reversing and never paying rent.
//! - Bottom track: a matter particle reverses between forward and backward hops inside the cubic
//!   lattice; at every reversal a partner contact meets it (showing what a read is relative to),
//!   slowing its net drift in proportion to its mass (neutrino -> electron -> proton).

use super::beat::{push_ring, AMBER, BONE, PHASE_RGB, SAGE, VARIANT_GLOW, VARIANT_METAL};
use crate::scenes::micro::{faded, tile};
use crate::story::{self, Chip, Control};
use crate::view::View;
use crate::{Label, Overlay, Scene};
use holon_draw::ladder::Status;
use holon_draw::{Instance, Kind, Tile, PARAM_FLOOR};

/// Zoom span of Scene 4: sits between `what a read does` (`-20.9 .. -20.2`) and
/// `why there is something and not nothing` (`-19.5 .. -18.8`).
pub const MASS_LO: f64 = super::read::READ_HI; // -20.2
pub const MASS_HI: f64 = -19.5;
/// `log10` of the scene's unit in metres (`1e-17 m`), matched to `MASS_LO..MASS_HI`.
pub const MASS_UNIT: i32 = -17;

/// Story scene 4: what mass is.
pub struct Mass {
    /// 0 = neutrino (rare turns), 1 = electron (steady turns), 2 = proton (rapid turns).
    which: f64,
    manual: bool,
    elapsed: f64,
}

impl Mass {
    pub fn new() -> Self {
        Self {
            which: 1.0,
            manual: false,
            elapsed: 0.0,
        }
    }

    fn species(&self) -> usize {
        if self.manual {
            (self.which.round() as isize).clamp(0, 2) as usize
        } else {
            ((self.elapsed / 4.5) as usize) % 3
        }
    }
}

impl Default for Mass {
    fn default() -> Self {
        Self::new()
    }
}

impl Scene for Mass {
    fn name(&self) -> &'static str {
        "what mass is"
    }

    fn unit(&self) -> i32 {
        MASS_UNIT
    }

    fn status(&self) -> Status {
        Status::Simulated
    }

    fn source(&self) -> &'static str {
        "Mass as a reversal rate on the cubic walk: light sits on the unturned mode and moves straight at one cell per frame, while matter reverses at partner contacts and slows down (Feynman checkerboard; StraightLine.lean step 8; WordCost.lean)."
    }

    fn span(&self) -> (f64, f64) {
        (MASS_LO, MASS_HI)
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
        &[4]
    }

    fn chips(&self, _z: f64) -> Vec<Chip> {
        story::scene(4).chips.to_vec()
    }

    fn control(&self) -> Option<Control> {
        Some(Control {
            label: "Which thing",
            lo: 0.0,
            hi: 2.0,
            value: self.species() as f64,
            log: false,
            stops: Vec::new(),
            button: false,
        })
    }

    fn set_control(&mut self, v: f64) {
        self.which = v.clamp(0.0, 2.0);
        self.manual = true;
    }

    fn action_line(&self, _z: f64, _width_px: f64) -> Option<String> {
        let line = match self.species() {
            0 => "Neutrino: rare reversals, nearly as fast as light",
            1 => "Electron: steady reversals at partner contacts, slower drift",
            _ => "Proton: rapid reversals inside the cells, heavy and slow",
        };
        Some(line.to_string())
    }

    fn overlay(&self, _z: f64, view: &View) -> Overlay {
        let d = view.dpr as f32;
        let mut labels = Vec::new();
        let proj = |p: [f32; 3]| -> Option<[f32; 2]> {
            view.project([p[0] as f64, p[1] as f64, p[2] as f64])
                .map(|[x, y]| [x as f32, y as f32])
        };

        if let Some([lx, ly]) = proj([0.0, 0.0, 0.22]) {
            labels.push(Label {
                text: "light · never turns around".into(),
                x: lx,
                y: ly - 14.0 * d,
                align: 0,
                style: 1,
                colour: [BONE[0], BONE[1], BONE[2], 240],
            });
        }
        let matter_txt = match self.species() {
            0 => "neutrino · rare turns",
            1 => "electron · steady turns",
            _ => "proton · rapid turns",
        };
        let mcol = match self.species() {
            0 => SAGE,
            1 => PHASE_RGB[2],
            _ => PHASE_RGB[0],
        };
        if let Some([mx, my]) = proj([0.0, 0.0, -0.22]) {
            labels.push(Label {
                text: matter_txt.into(),
                x: mx,
                y: my + 16.0 * d,
                align: 0,
                style: 1,
                colour: [mcol[0], mcol[1], mcol[2], 245],
            });
        }
        if let Some([cx, cy]) = proj([0.28, 0.14, -0.06]) {
            labels.push(Label {
                text: "partner contact".into(),
                x: cx + 6.0 * d,
                y: cy,
                align: -1,
                style: 0,
                colour: [AMBER[0], AMBER[1], AMBER[2], 220],
            });
        }

        Overlay {
            marks: Vec::new(),
            labels,
        }
    }

    fn tiles(&mut self, _z: f64, _clock: f64, alpha: f64) -> Vec<Tile> {
        let t = self.elapsed as f32;
        let sp = self.species();
        let mut solid = Vec::with_capacity(500);
        let mut glow = Vec::with_capacity(700);

        // 1. Subtle 7x3x3 cubic cell corridor along x (space is cells).
        let step = 0.105_f32;
        for ix in -3i32..=3 {
            for iy in -1i32..=1 {
                for iz in -1i32..=1 {
                    let p = [(ix as f32) * step, (iy as f32) * step, (iz as f32) * step];
                    let mut n = Instance::new(Kind::Sphere, p, [0.0055; 3])
                        .colour([BONE[0], BONE[1], BONE[2], 28]);
                    n.variant = VARIANT_METAL;
                    solid.push(n);
                    if ix < 3 {
                        let mut l = Instance::new(Kind::Line, p, [0.0009, 0.0, 0.0])
                            .colour([138, 178, 214, 18]);
                        l.aux = [((ix + 1) as f32) * step, p[1], p[2]];
                        glow.push(l);
                    }
                    if iy < 1 {
                        let mut l = Instance::new(Kind::Line, p, [0.0009, 0.0, 0.0])
                            .colour([138, 178, 214, 16]);
                        l.aux = [p[0], ((iy + 1) as f32) * step, p[2]];
                        glow.push(l);
                    }
                    if iz < 1 {
                        let mut l = Instance::new(Kind::Line, p, [0.0009, 0.0, 0.0])
                            .colour([138, 178, 214, 16]);
                        l.aux = [p[0], p[1], ((iz + 1) as f32) * step];
                        glow.push(l);
                    }
                }
            }
        }

        // 2. Top track (z = +0.16): Light moving straight at speed 1, zero reversals.
        let z_light = 0.16_f32;
        let x_lo = -0.32_f32;
        let x_hi = 0.32_f32;
        let u_light = (t * 0.42).fract();
        let x_light = x_lo + (x_hi - x_lo) * u_light;
        // Straight glowing path rod.
        let mut beam = Instance::new(Kind::Rod, [x_lo, 0.0, z_light], [0.0022, 0.0, 0.0])
            .colour([BONE[0], BONE[1], BONE[2], 90]);
        beam.aux = [x_hi, 0.0, z_light];
        beam.variant = VARIANT_GLOW;
        glow.push(beam);
        // Light marble (layered glass).
        let p_light = [x_light, 0.0, z_light];
        let mut lc = Instance::new(Kind::Sphere, p_light, [0.015; 3]).colour([BONE[0], BONE[1], BONE[2], 245]);
        lc.variant = VARIANT_GLOW;
        glow.push(lc);
        let mut lh = Instance::new(Kind::Sphere, p_light, [0.026; 3]).colour([BONE[0], BONE[1], BONE[2], 65]);
        lh.variant = VARIANT_GLOW;
        glow.push(lh);

        // 3. Bottom track (z = -0.10): Matter reversing at partner contacts.
        //    Neutrino: 2 turns, fast drift; Electron: 5 turns, medium drift; Proton: 10 turns, slow heavy drift.
        let (turns, drift_speed, mrgb) = match sp {
            0 => (2usize, 0.34_f32, SAGE),
            1 => (5usize, 0.21_f32, PHASE_RGB[2]),
            _ => (10usize, 0.11_f32, PHASE_RGB[0]),
        };
        let z_mat = -0.10_f32;
        let n_seg = turns * 2 + 1;
        let mut pts = Vec::with_capacity(n_seg + 1);
        for i in 0..=n_seg {
            let frac = (i as f32) / (n_seg as f32);
            // Net forward progression with zig-zag reversals in x and y.
            let zig = if i == 0 || i == n_seg {
                0.0
            } else if i % 2 == 1 {
                0.085
            } else {
                -0.085
            };
            let back = if i > 0 && i < n_seg && i % 2 == 0 { -0.028 } else { 0.0 };
            let x = x_lo + (x_hi - x_lo) * frac + back;
            pts.push([x, zig, z_mat]);
        }

        // Draw zig-zag worldline segments and partner contacts at each reversal vertex.
        for i in 0..n_seg {
            let mut seg = Instance::new(Kind::Rod, pts[i], [0.0024, 0.0, 0.0])
                .colour([mrgb[0], mrgb[1], mrgb[2], 145]);
            seg.aux = pts[i + 1];
            seg.variant = VARIANT_GLOW;
            glow.push(seg);
        }

        let u_mat = (t * drift_speed).fract();
        let seg_f = u_mat * (n_seg as f32);
        let seg_i = (seg_f.floor() as usize).min(n_seg - 1);
        let seg_u = seg_f - (seg_i as f32);
        let a = pts[seg_i];
        let b = pts[seg_i + 1];
        let p_mat = [
            a[0] + (b[0] - a[0]) * seg_u,
            a[1] + (b[1] - a[1]) * seg_u,
            a[2] + (b[2] - a[2]) * seg_u,
        ];

        // Partner contact nodes at every reversal vertex (read relative to the partner!).
        for i in 1..n_seg {
            let v = pts[i];
            let near = ((seg_f - i as f32).abs()).min(1.0);
            let flash = (1.0 - near).powi(2);
            let sign_y = if v[1] >= 0.0 { 1.0_f32 } else { -1.0_f32 };
            let partner = [v[0], v[1] + sign_y * 0.068, v[2]];

            // Contact bridge rod between particle vertex and partner.
            let mut br = Instance::new(Kind::Rod, v, [0.0018 + 0.0022 * flash, 0.0, 0.0])
                .colour([AMBER[0], AMBER[1], AMBER[2], (70.0 + 180.0 * flash) as u8]);
            br.aux = partner;
            br.variant = VARIANT_GLOW;
            glow.push(br);

            // Partner marble.
            let mut pm = Instance::new(Kind::Sphere, partner, [0.0085 + 0.0045 * flash; 3])
                .colour([AMBER[0], AMBER[1], AMBER[2], (110.0 + 140.0 * flash) as u8]);
            pm.variant = VARIANT_METAL;
            solid.push(pm);

            if flash > 0.1 {
                push_ring(
                    &mut glow,
                    v,
                    0.018 + 0.024 * flash,
                    0.0020 * flash,
                    [AMBER[0], AMBER[1], AMBER[2], (185.0 * flash) as u8],
                    24,
                );
            }
        }

        // Matter marble (layered glass, sized larger for heavier species).
        let mr = match sp {
            0 => 0.014,
            1 => 0.018,
            _ => 0.023,
        };
        let mut mc = Instance::new(Kind::Sphere, p_mat, [mr * 0.68; 3])
            .colour([BONE[0], BONE[1], BONE[2], 235]);
        mc.variant = VARIANT_GLOW;
        glow.push(mc);
        let mut mb = Instance::new(Kind::Sphere, p_mat, [mr; 3])
            .colour([mrgb[0], mrgb[1], mrgb[2], 225]);
        mb.variant = VARIANT_METAL;
        solid.push(mb);
        let mut mh = Instance::new(Kind::Sphere, p_mat, [mr * 1.55; 3])
            .colour([mrgb[0], mrgb[1], mrgb[2], 78]);
        mh.variant = VARIANT_GLOW;
        glow.push(mh);

        // Subtle arc connecting light track and matter track as a speed comparison bracket.
        let mut arc = Instance::new(Kind::Arc, p_light, [0.0022, 0.0, 0.0])
            .colour([AMBER[0], AMBER[1], AMBER[2], 95]);
        arc.aux = p_mat;
        arc.variant = VARIANT_GLOW;
        glow.push(arc);

        let mut t1 = faded(tile(401, 0, solid), alpha);
        t1.params[PARAM_FLOOR] = 0.6;
        let mut t2 = faded(tile(402, 1, glow), alpha);
        t2.params[PARAM_FLOOR] = 0.6;
        vec![t1, t2]
    }
}
