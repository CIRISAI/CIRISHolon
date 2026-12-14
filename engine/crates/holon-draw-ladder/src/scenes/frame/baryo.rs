//! Scene 5: why there is something and not nothing — matter and antimatter as dual inverted
//! golden tetrahedra (`beat_list` vs `beat_rev_list`, `U_rev(k) = U(-k)^-1`).
//!
//! Grounded directly in `NODES.md` item 5, `Locks.lean` (`antiparticle_frame`), and
//! `StraightLine.lean` (`step5_no_change_no_matter`):
//! - Matter (`travel -> read`) carries the forward beat's 4-pointed golden tetrahedron
//!   (`eps * theta`, `prod eps = -1`).
//! - Antimatter (`read -> travel`, forced by CPT) carries the reversed beat's inverted dual
//!   tetrahedron (`-eps * theta`, `prod eps = +1`).
//! - Together inside the cubic zone they form an interlocked stella octangula mirror pair.
//! - When the read strength is steady, both opposite orders keep equal weight (excess = 0).
//! - When the read strength changes rapidly in the young universe, the two orders do not commute:
//!   the matter tetrahedron stays brighter than its inverted twin, leaving left-over matter.

use super::beat::{push_ring, AMBER, BONE, PHASE_RGB, SAGE, VARIANT_GLOW, VARIANT_METAL};
use crate::scenes::micro::{faded, tile};
use crate::story::{self, Chip, Control};
use crate::view::View;
use crate::{Label, Overlay, Scene};
use holon_draw::ladder::Status;
use holon_draw::{Instance, Kind, Tile, PARAM_FLOOR};

/// Zoom span of Scene 5: sits between `one read, shared` (`-20.2 .. -19.5`) and
/// `the three phase beat` (`-18.8 .. -18.0`).
pub const BARYO_LO: f64 = super::GAP_TOP; // -19.5
pub const BARYO_HI: f64 = super::beat::BEAT_LO; // -18.8
/// `log10` of the scene's unit in metres (`1e-16 m`).
pub const BARYO_UNIT: i32 = -16;

const CUBE_HALF: f32 = 0.27;

fn push_tetra(out: &mut Vec<Instance>, verts: &[[f32; 3]; 4], width: f32, rgba: [u8; 4]) {
    for i in 0..4 {
        for j in (i + 1)..4 {
            let mut l = Instance::new(Kind::Rod, verts[i], [width, 0.0, 0.0]).colour(rgba);
            l.aux = verts[j];
            l.variant = VARIANT_GLOW;
            out.push(l);
        }
    }
}

fn push_cube(out: &mut Vec<Instance>, h: f32, width: f32, rgba: [u8; 4]) {
    let s = [-h, h];
    for &y in &s {
        for &z in &s {
            let mut l = Instance::new(Kind::Line, [-h, y, z], [width, 0.0, 0.0]).colour(rgba);
            l.aux = [h, y, z];
            out.push(l);
        }
    }
    for &x in &s {
        for &z in &s {
            let mut l = Instance::new(Kind::Line, [x, -h, z], [width, 0.0, 0.0]).colour(rgba);
            l.aux = [x, h, z];
            out.push(l);
        }
    }
    for &x in &s {
        for &y in &s {
            let mut l = Instance::new(Kind::Line, [x, y, -h], [width, 0.0, 0.0]).colour(rgba);
            l.aux = [x, y, h];
            out.push(l);
        }
    }
}

/// Story scene 5: why there is something and not nothing.
pub struct Baryo {
    /// Rate of change of the read from frame to frame (`0.0` = steady, `1.0` = rapid young universe).
    change: f64,
    manual: bool,
    elapsed: f64,
}

impl Baryo {
    pub fn new() -> Self {
        Self {
            change: 0.0,
            manual: false,
            elapsed: 0.0,
        }
    }

    /// Current read-change strength in `[0.0, 1.0]`: auto-cycles between steady (`0`) and changing (`1`).
    fn drift(&self) -> f32 {
        if self.manual {
            self.change.clamp(0.0, 1.0) as f32
        } else {
            let p = ((self.elapsed / 12.0) % 1.0) as f32;
            if p < 0.35 {
                0.0
            } else if p < 0.55 {
                (p - 0.35) / 0.20
            } else if p < 0.88 {
                1.0
            } else {
                1.0 - (p - 0.88) / 0.12
            }
        }
    }
}

impl Default for Baryo {
    fn default() -> Self {
        Self::new()
    }
}

impl Scene for Baryo {
    fn name(&self) -> &'static str {
        "matter and antimatter"
    }

    fn unit(&self) -> i32 {
        BARYO_UNIT
    }

    fn status(&self) -> Status {
        Status::Simulated
    }

    fn source(&self) -> &'static str {
        "Matter (travel then read) and antimatter (read then travel, forced by CPT in Locks.lean) carry dual inverted tetrahedra (NODES.md): equal when the read is steady, asymmetric when the read changes in the young universe (CONST_TAU_WALK.md)."
    }

    fn span(&self) -> (f64, f64) {
        (BARYO_LO, BARYO_HI)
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
        &[5]
    }

    fn chips(&self, _z: f64) -> Vec<Chip> {
        story::scene(5).chips.to_vec()
    }

    fn control(&self) -> Option<Control> {
        Some(Control {
            label: "How fast the read changes",
            lo: 0.0,
            hi: 1.0,
            value: self.drift() as f64,
            log: false,
            stops: Vec::new(),
            button: false,
        })
    }

    fn set_control(&mut self, v: f64) {
        self.change = v.clamp(0.0, 1.0);
        self.manual = true;
    }

    fn action_line(&self, _z: f64, _width_px: f64) -> Option<String> {
        let d = self.drift();
        let line = if d < 0.08 {
            "Steady read: both mirror orders match, zero matter left over"
        } else {
            "Changing read: travel then read beats read then travel, leaving matter"
        };
        Some(line.to_string())
    }

    fn overlay(&self, _z: f64, view: &View) -> Overlay {
        let drift = self.drift();
        let d = view.dpr as f32;
        let mut labels = Vec::new();
        let proj = |p: [f32; 3]| -> Option<[f32; 2]> {
            view.project([p[0] as f64, p[1] as f64, p[2] as f64])
                .map(|[x, y]| [x as f32, y as f32])
        };

        if let Some([mx, my]) = proj([0.21, 0.21, -0.21]) {
            labels.push(Label { at: Some([mx, my]),
                text: "matter · travel then read".into(),
                x: mx + 8.0 * d,
                y: my,
                align: -1,
                style: 1,
                colour: [PHASE_RGB[0][0], PHASE_RGB[0][1], PHASE_RGB[0][2], 245],
            });
        }
        if let Some([ax, ay]) = proj([-0.21, -0.21, 0.21]) {
            labels.push(Label { at: Some([ax, ay]),
                text: "antimatter · read then travel".into(),
                x: ax - 8.0 * d,
                y: ay,
                align: 1,
                style: 1,
                colour: [PHASE_RGB[2][0], PHASE_RGB[2][1], PHASE_RGB[2][2], (235.0 - 95.0 * drift) as u8],
            });
        }
        if let Some([cx, cy]) = proj([0.0, 0.0, -CUBE_HALF - 0.05]) {
            let txt = if drift < 0.08 {
                "steady read · mirror twins cancel"
            } else {
                "changing read · left-over matter survives"
            };
            labels.push(Label { at: Some([cx, cy]),
                text: txt.into(),
                x: cx,
                y: cy + 12.0 * d,
                align: 0,
                style: 0,
                colour: [AMBER[0], AMBER[1], AMBER[2], 235],
            });
        }

        Overlay {
            marks: Vec::new(),
            labels,
        }
    }

    fn tiles(&mut self, _z: f64, _clock: f64, alpha: f64) -> Vec<Tile> {
        let t = self.elapsed as f32;
        let drift = self.drift();
        let mut solid = Vec::with_capacity(320);
        let mut glow = Vec::with_capacity(500);

        // 1. Fixed outer cubic zone frame.
        push_cube(&mut glow, CUBE_HALF, 0.0014, [138, 178, 214, 64]);

        // 2. Interlocked dual golden tetrahedra (stella octangula):
        //    Matter: prod eps = -1 (`beat_list`), Antimatter: prod eps = +1 (`beat_rev_list`, k -> -k).
        let r_tet = CUBE_HALF * 0.78;
        let matter_v: [[f32; 3]; 4] = [
            [-r_tet, -r_tet, -r_tet],
            [-r_tet, r_tet, r_tet],
            [r_tet, -r_tet, r_tet],
            [r_tet, r_tet, -r_tet],
        ];
        let anti_v: [[f32; 3]; 4] = [
            [r_tet, r_tet, r_tet],
            [r_tet, -r_tet, -r_tet],
            [-r_tet, r_tet, -r_tet],
            [-r_tet, -r_tet, r_tet],
        ];

        // When drift = 0 (steady read): matter_w == anti_w == 0.80 (exact cancellation).
        // When drift = 1 (changing read): matter_w rises to 1.00, anti_w drops to 0.32 (excess survives).
        let pulse_m = 0.5 + 0.5 * (t * 2.2).sin();
        let pulse_a = 0.5 + 0.5 * (t * 2.2 + std::f32::consts::PI).sin(); // opposite step order!
        let matter_w = (0.78 + 0.22 * drift).clamp(0.0, 1.0);
        let anti_w = (0.78 - 0.46 * drift).clamp(0.15, 1.0);

        push_tetra(
            &mut glow,
            &matter_v,
            0.0022 + 0.0014 * matter_w,
            [PHASE_RGB[0][0], PHASE_RGB[0][1], PHASE_RGB[0][2], (160.0 * matter_w + 55.0 * pulse_m) as u8],
        );
        push_tetra(
            &mut glow,
            &anti_v,
            0.0018 + 0.0012 * anti_w,
            [PHASE_RGB[2][0], PHASE_RGB[2][1], PHASE_RGB[2][2], (155.0 * anti_w + 45.0 * pulse_a) as u8],
        );

        // Layered glass marbles at the 4 matter vertices and 4 inverted antimatter vertices.
        for &p in &matter_v {
            let r = 0.015 + 0.010 * matter_w;
            let mut c = Instance::new(Kind::Sphere, p, [r * 0.65; 3])
                .colour([BONE[0], BONE[1], BONE[2], (200.0 * matter_w) as u8]);
            c.variant = VARIANT_GLOW;
            glow.push(c);
            let mut b = Instance::new(Kind::Sphere, p, [r; 3])
                .colour([PHASE_RGB[0][0], PHASE_RGB[0][1], PHASE_RGB[0][2], (215.0 * matter_w) as u8]);
            b.variant = VARIANT_METAL;
            solid.push(b);
            let mut h = Instance::new(Kind::Sphere, p, [r * 1.55; 3])
                .colour([PHASE_RGB[0][0], PHASE_RGB[0][1], PHASE_RGB[0][2], (72.0 * matter_w) as u8]);
            h.variant = VARIANT_GLOW;
            glow.push(h);
        }
        for &p in &anti_v {
            let r = 0.014 + 0.009 * anti_w;
            let mut c = Instance::new(Kind::Sphere, p, [r * 0.65; 3])
                .colour([BONE[0], BONE[1], BONE[2], (180.0 * anti_w) as u8]);
            c.variant = VARIANT_GLOW;
            glow.push(c);
            let mut b = Instance::new(Kind::Sphere, p, [r; 3])
                .colour([PHASE_RGB[2][0], PHASE_RGB[2][1], PHASE_RGB[2][2], (205.0 * anti_w) as u8]);
            b.variant = VARIANT_METAL;
            solid.push(b);
            let mut h = Instance::new(Kind::Sphere, p, [r * 1.55; 3])
                .colour([PHASE_RGB[2][0], PHASE_RGB[2][1], PHASE_RGB[2][2], (62.0 * anti_w) as u8]);
            h.variant = VARIANT_GLOW;
            glow.push(h);
        }

        // 3. Center residual core: invisible when steady (exact cancellation), warm glowing excess when changing!
        let excess = drift;
        if excess > 0.05 {
            let re = 0.014 + 0.022 * excess;
            let mut ec = Instance::new(Kind::Sphere, [0.0, 0.0, 0.0], [re * 0.72; 3])
                .colour([BONE[0], BONE[1], BONE[2], (240.0 * excess) as u8]);
            ec.variant = VARIANT_GLOW;
            glow.push(ec);
            let mut eb = Instance::new(Kind::Sphere, [0.0, 0.0, 0.0], [re; 3])
                .colour([AMBER[0], AMBER[1], AMBER[2], (225.0 * excess) as u8]);
            eb.variant = VARIANT_METAL;
            solid.push(eb);
            let mut eh = Instance::new(Kind::Sphere, [0.0, 0.0, 0.0], [re * 1.8; 3])
                .colour([AMBER[0], AMBER[1], AMBER[2], (85.0 * excess) as u8]);
            eh.variant = VARIANT_GLOW;
            glow.push(eh);
        }

        // 4. Sweeping read wave ring + phase arcs showing the changing read across frames.
        let wave_z = if drift > 0.05 {
            -CUBE_HALF + ((t * 0.45).fract()) * (2.0 * CUBE_HALF)
        } else {
            0.0
        };
        push_ring(
            &mut glow,
            [0.0, 0.0, wave_z],
            CUBE_HALF * 1.18,
            0.0022 + 0.0018 * drift,
            [AMBER[0], AMBER[1], AMBER[2], (95.0 + 135.0 * drift) as u8],
            48,
        );
        // Two counter-directed arcs showing opposite step order (travel->read vs read->travel).
        let mut arc_m = Instance::new(Kind::Arc, [0.34, 0.0, 0.08], [0.0038, 0.0, 0.0])
            .colour([PHASE_RGB[0][0], PHASE_RGB[0][1], PHASE_RGB[0][2], 195]);
        arc_m.aux = [-0.34, 0.0, 0.08];
        arc_m.variant = VARIANT_GLOW;
        glow.push(arc_m);

        let mut arc_a = Instance::new(Kind::Arc, [-0.34, 0.0, -0.08], [0.0032, 0.0, 0.0])
            .colour([SAGE[0], SAGE[1], SAGE[2], (175.0 * anti_w) as u8]);
        arc_a.aux = [0.34, 0.0, -0.08];
        arc_a.variant = VARIANT_GLOW;
        glow.push(arc_a);

        let mut t1 = faded(tile(501, 0, solid), alpha);
        t1.params[PARAM_FLOOR] = 0.6;
        let mut t2 = faded(tile(502, 1, glow), alpha);
        t2.params[PARAM_FLOOR] = 0.6;
        vec![t1, t2]
    }
}
