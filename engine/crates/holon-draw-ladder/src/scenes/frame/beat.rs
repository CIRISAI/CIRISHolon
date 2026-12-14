//! Scene 6: the three-phase beat — the exact 36 Dirac wells in nested T_d polyhedral shells inside
//! the cubic zone `[-pi, pi]^3`.
//!
//! Grounded directly in `conformance/unify/lorentz3c_runs/geometry/NODES.md`,
//! `conformance/unify/HAND1_AMEND1.md`, `conformance/unify/HAND2_NOTE.md`, and `Contact.lean`:
//! - The 3-frame beat carves 36 exact wells inside the cube `[-pi, pi]^3` with exact tetrahedral
//!   symmetry `T_d` (order 24), arranged in nested polyhedra from center outward:
//!     1. Center origin (1, U=+1): full speed of light, zero turn, costs nothing to hold.
//!     2. Inner octahedron (6, U=-1): `(+-pi/3) e_a`, slowest axis cones.
//!     3. Inner golden tetrahedron (4, U=-1): `eps * theta`, `theta = arcsin((sqrt(5)-1)/2)`, `prod eps = -1`.
//!     4. Outer octahedron (6, U=+1): `(+-2pi/3) e_a`.
//!     5. Mid cube / stella octangula (8): `(+-pi/2)^3`, two interlocked tetrahedra (4 U=+1, 4 U=-1).
//!     6. Outer golden tetrahedron (4, U=-1): `eps * (pi - theta)`, `prod eps = -1`.
//!     7. Outer zone boundary `{0, pi}^3` (7 distinct torus points: 3 faces, 3 edges, 1 corner).
//! - Under the read (`HAND2_NOTE.md`), all 35 outer wells decay as `exp(-1.25 h T)`, leaving only
//!   the 1 center origin well unturned and holding at 100%.

use crate::scenes::micro::{faded, tile};
use crate::story::{self, Chip, Control};
use crate::view::View;
use crate::{Label, Overlay, Scene};
use holon_draw::ladder::Status;
use holon_draw::{Instance, Kind, Tile, PARAM_FLOOR};

/// Zoom span of the 3-phase beat rung: sits between scene 5 (`-19.5 .. -18.8`)
/// and the quark sea (`-18.0`), right where matter coalesces from the vacuum.
pub const BEAT_LO: f64 = -18.8;
pub const BEAT_HI: f64 = -18.0;
/// `log10` of the scene's unit in metres (`1e-16 m`).
pub const BEAT_UNIT: i32 = -16;

/// Material variant bits matching `holon-draw/web/draw.js`.
pub(super) const VARIANT_METAL: u8 = 0x20;
pub(super) const VARIANT_GLOW: u8 = 0x30;

/// Three spatial axis / phase colours (Sienna-red X, Verdigris-green Y, Lapis-blue Z) + Bone, Sage, Amber.
pub(super) const PHASE_RGB: [[u8; 3]; 3] = [
    [224, 122, 95],  // axis 0 (X, Red)
    [130, 179, 102], // axis 1 (Y, Green)
    [106, 155, 204], // axis 2 (Z, Blue)
];
pub(super) const BONE: [u8; 3] = [237, 233, 223];
pub(super) const SAGE: [u8; 3] = [143, 195, 171];
pub(super) const AMBER: [u8; 3] = [212, 154, 54];

/// Half-width of the outer Brillouin cube `[-pi, pi]^3` in world units.
const CUBE_HALF: f32 = 0.285;
/// Cycle duration in seconds during auto-play (15 units across read-off -> standing read -> deep read).
const CYCLE_SECS: f64 = 14.0;
/// Fixed read axis `n_hat`, tilted 60 degrees off +z (`Contact.lean`).
const READ_AXIS: [f32; 3] = [0.75, 0.433_012_7, 0.5];

/// Convert momentum coordinate in `[-pi, pi]^3` to scene world position.
#[inline]
fn k_to_world(k: [f32; 3]) -> [f32; 3] {
    let s = CUBE_HALF / std::f32::consts::PI;
    [k[0] * s, k[1] * s, k[2] * s]
}

/// Push a wireframe tetrahedron connecting all 6 pairs of its 4 vertices.
fn push_tetra(out: &mut Vec<Instance>, verts: &[[f32; 3]; 4], width: f32, rgba: [u8; 4]) {
    if rgba[3] < 4 {
        return;
    }
    for i in 0..4 {
        for j in (i + 1)..4 {
            let mut l = Instance::new(Kind::Line, verts[i], [width, 0.0, 0.0]).colour(rgba);
            l.aux = verts[j];
            out.push(l);
        }
    }
}

/// Push a wireframe octahedron connecting the 12 edges of its 6 axis vertices `[+x,-x,+y,-y,+z,-z]`.
fn push_octa(out: &mut Vec<Instance>, verts: &[[f32; 3]; 6], width: f32, rgba: [u8; 4]) {
    if rgba[3] < 4 {
        return;
    }
    for a in 0..2 {
        for b in 2..4 {
            let mut l = Instance::new(Kind::Line, verts[a], [width, 0.0, 0.0]).colour(rgba);
            l.aux = verts[b];
            out.push(l);
        }
        for c in 4..6 {
            let mut l = Instance::new(Kind::Line, verts[a], [width, 0.0, 0.0]).colour(rgba);
            l.aux = verts[c];
            out.push(l);
        }
    }
    for b in 2..4 {
        for c in 4..6 {
            let mut l = Instance::new(Kind::Line, verts[b], [width, 0.0, 0.0]).colour(rgba);
            l.aux = verts[c];
            out.push(l);
        }
    }
}

/// Push a wireframe cube of half-width `h` centered at the origin.
fn push_cube(out: &mut Vec<Instance>, h: f32, width: f32, rgba: [u8; 4]) {
    if rgba[3] < 4 {
        return;
    }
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

/// Push a CIRISGame-style layered glass marble for one well.
fn push_well(
    solid: &mut Vec<Instance>,
    glow: &mut Vec<Instance>,
    pos: [f32; 3],
    radius: f32,
    rgb: [u8; 3],
    weight: f32,
) {
    let w = weight.clamp(0.0, 1.0);
    if w < 0.015 {
        // Faint ghost trace so the empty outer well stays legible as a quiet scar.
        let mut g = Instance::new(Kind::Sphere, pos, [radius * 0.45; 3])
            .colour([rgb[0], rgb[1], rgb[2], 22]);
        g.variant = VARIANT_METAL;
        solid.push(g);
        return;
    }
    let r = radius * (0.52 + 0.48 * w.sqrt());
    // Emissive inner nucleus.
    let mut core = Instance::new(Kind::Sphere, pos, [r * 0.65; 3])
        .colour([BONE[0], BONE[1], BONE[2], (190.0 * w) as u8]);
    core.variant = VARIANT_GLOW;
    glow.push(core);
    // Tinted metallic body.
    let mut body = Instance::new(Kind::Sphere, pos, [r; 3])
        .colour([rgb[0], rgb[1], rgb[2], (45.0 + 200.0 * w) as u8]);
    body.variant = VARIANT_METAL;
    solid.push(body);
    // Translucent glass halo.
    let mut halo = Instance::new(Kind::Sphere, pos, [r * 1.55; 3])
        .colour([rgb[0], rgb[1], rgb[2], (72.0 * w) as u8]);
    halo.variant = VARIANT_GLOW;
    glow.push(halo);
}

/// The nested 36-well T_d polyhedral crystal scene for story scene 6.
pub struct Beat {
    selected: f64,
    manual: bool,
    elapsed: f64,
}

impl Beat {
    pub fn new() -> Self {
        Self {
            selected: 0.0,
            manual: false,
            elapsed: 0.0,
        }
    }

    /// Position in `[0.0, 15.0]`: `0..5` shows all 36 wells (read off), `5..15` ramps `h T` from 0 to 12.
    fn dial(&self) -> f64 {
        if self.manual {
            self.selected.clamp(0.0, 15.0)
        } else {
            // Smooth cycle: hold read-off -> sweep read on -> linger on the single origin well -> reset.
            let phase = (self.elapsed / CYCLE_SECS) % 1.0;
            if phase < 0.30 {
                (phase / 0.30) * 5.0
            } else if phase < 0.80 {
                5.0 + ((phase - 0.30) / 0.50) * 10.0
            } else {
                15.0
            }
        }
    }

    /// Read strength `h T` (`0` for `dial <= 5`, ramping to `12` at `dial = 15`).
    fn read_ht(&self) -> f32 {
        let d = self.dial() as f32;
        if d <= 5.0 {
            0.0
        } else {
            ((d - 5.0) / 10.0) * 12.0
        }
    }

    /// Surviving share of each of the 35 slow outer wells (`HAND2_NOTE.md`: `exp(-1.25 h T)`).
    fn outer_share(&self) -> f32 {
        (-1.25 * self.read_ht()).exp()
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
            value: self.dial(),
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
        let ht = self.read_ht();
        let line = if ht < 0.05 {
            "Read off: thirty six nested wells inside the cube"
        } else if ht < 3.5 {
            "Read on: the thirty five outer wells pay rent and dim"
        } else {
            "Only the centre well lasts: one speed of light in every direction"
        };
        Some(line.to_string())
    }

    /// The spotlight on what each sentence names: the read line's tip where a charge is where in
    /// the beat it is read, else the centre well the three phases meet at.
    fn spotlight(&self, _z: f64, view: &View, beat: usize) -> Option<[f32; 3]> {
        let d = view.dpr as f32;
        let p = if beat == 1 { [READ_AXIS[0] * 0.36, READ_AXIS[1] * 0.36, READ_AXIS[2] * 0.36] } else { [0.0; 3] };
        let [x, y] = view.project([p[0] as f64, p[1] as f64, p[2] as f64])?;
        Some([x as f32, y as f32, 24.0 * d])
    }
    fn overlay(&self, _z: f64, view: &View) -> Overlay {
        let ht = self.read_ht();
        let share = self.outer_share();
        let d = view.dpr as f32;
        let mut labels = Vec::new();
        let proj = |p: [f32; 3]| -> Option<[f32; 2]> {
            view.project([p[0] as f64, p[1] as f64, p[2] as f64])
                .map(|[x, y]| [x as f32, y as f32])
        };

        // 1. Center origin well label.
        if let Some([cx, cy]) = proj([0.0, 0.0, 0.0]) {
            labels.push(Label { at: Some([cx, cy]),
                text: "centre well · costs nothing".into(),
                x: cx,
                y: cy - 22.0 * d,
                align: 0,
                style: 1,
                colour: [BONE[0], BONE[1], BONE[2], 245],
            });
        }

        // 2. Outer nested shells label.
        if let Some([ox, oy]) = proj([0.0, 0.0, CUBE_HALF + 0.04]) {
            let text = if ht < 0.05 {
                "thirty five slow wells in nested shells"
            } else if share > 0.04 {
                "thirty five slow wells fading under the read"
            } else {
                "outer shells drained · one cone left"
            };
            let col = if ht < 0.05 { PHASE_RGB[0] } else { AMBER };
            labels.push(Label { at: Some([ox, oy]),
                text: text.into(),
                x: ox,
                y: (oy - 8.0 * d).max(16.0 * d),
                align: 0,
                style: 0,
                colour: [col[0], col[1], col[2], 230],
            });
        }

        // 3. Read axis label.
        let tip = [
            READ_AXIS[0] * 0.36,
            READ_AXIS[1] * 0.36,
            READ_AXIS[2] * 0.36,
        ];
        if let Some([rx, ry]) = proj(tip) {
            labels.push(Label { at: Some([rx, ry]),
                text: "the read line".into(),
                x: rx + 8.0 * d,
                y: ry,
                align: -1,
                style: 0,
                colour: [AMBER[0], AMBER[1], AMBER[2], if ht > 0.05 { 245 } else { 155 }],
            });
        }

        Overlay {
            marks: Vec::new(),
            labels,
        }
    }

    fn tiles(&mut self, _z: f64, _clock: f64, alpha: f64) -> Vec<Tile> {
        let t = self.elapsed as f32;
        let ht = self.read_ht();
        let share = self.outer_share();
        let pi = std::f32::consts::PI;
        // Exact golden-ratio angle from NODES.md: theta = arcsin((sqrt(5) - 1) / 2) = 0.212071 * pi.
        let theta = ((5.0_f32.sqrt() - 1.0) * 0.5).asin();
        let pi_m_theta = pi - theta;

        let mut solid = Vec::with_capacity(600);
        let mut glow = Vec::with_capacity(900);

        // 1. Outer cubic zone [-pi, pi]^3 frame (always visible as the fixed cubic cell).
        push_cube(&mut glow, CUBE_HALF, 0.0014, [138, 178, 214, 72]);

        // 2. Shell 7: Outer zone boundary wells {0, pi}^3 (7 distinct torus points: 3 faces, 3 edges, 1 corner).
        let outer_w = share;
        // 3 face centers: pi e_a (U = -1)
        for &k in &[[pi, 0.0, 0.0], [0.0, pi, 0.0], [0.0, 0.0, pi]] {
            push_well(&mut solid, &mut glow, k_to_world(k), 0.013, PHASE_RGB[0], outer_w);
        }
        // 3 edge midpoints: (pi, pi, 0) perms (U = +1)
        for &k in &[[pi, pi, 0.0], [pi, 0.0, pi], [0.0, pi, pi]] {
            push_well(&mut solid, &mut glow, k_to_world(k), 0.013, PHASE_RGB[2], outer_w);
        }
        // 1 corner: (pi, pi, pi) (U = -1)
        push_well(&mut solid, &mut glow, k_to_world([pi, pi, pi]), 0.013, PHASE_RGB[0], outer_w);

        // 3. Shell 6: Outer golden tetrahedron — eps * (pi - theta), prod eps = -1 (4 wells, U = -1).
        let eps_neg: [[f32; 3]; 4] = [
            [-1.0, -1.0, -1.0],
            [-1.0, 1.0, 1.0],
            [1.0, -1.0, 1.0],
            [1.0, 1.0, -1.0],
        ];
        let eps_pos: [[f32; 3]; 4] = [
            [1.0, 1.0, 1.0],
            [1.0, -1.0, -1.0],
            [-1.0, 1.0, -1.0],
            [-1.0, -1.0, 1.0],
        ];
        let mut outer_gold = [[0.0_f32; 3]; 4];
        for (i, &e) in eps_neg.iter().enumerate() {
            let p = k_to_world([e[0] * pi_m_theta, e[1] * pi_m_theta, e[2] * pi_m_theta]);
            outer_gold[i] = p;
            push_well(&mut solid, &mut glow, p, 0.015, AMBER, outer_w);
        }
        push_tetra(
            &mut glow,
            &outer_gold,
            0.0014,
            [AMBER[0], AMBER[1], AMBER[2], (14.0 + 96.0 * outer_w) as u8],
        );

        // 4. Shell 5: Mid cube / stella octangula — (+-pi/2)^3 (8 wells: 4 U=+1, 4 U=-1).
        let hp = pi * 0.5;
        let mut mid_pos = [[0.0_f32; 3]; 4];
        let mut mid_neg = [[0.0_f32; 3]; 4];
        for i in 0..4 {
            let ep = eps_pos[i];
            let pp = k_to_world([ep[0] * hp, ep[1] * hp, ep[2] * hp]);
            mid_pos[i] = pp;
            push_well(&mut solid, &mut glow, pp, 0.015, SAGE, outer_w);

            let en = eps_neg[i];
            let pn = k_to_world([en[0] * hp, en[1] * hp, en[2] * hp]);
            mid_neg[i] = pn;
            push_well(&mut solid, &mut glow, pn, 0.015, PHASE_RGB[0], outer_w);
        }
        push_tetra(
            &mut glow,
            &mid_pos,
            0.0014,
            [SAGE[0], SAGE[1], SAGE[2], (14.0 + 100.0 * outer_w) as u8],
        );
        push_tetra(
            &mut glow,
            &mid_neg,
            0.0014,
            [PHASE_RGB[0][0], PHASE_RGB[0][1], PHASE_RGB[0][2], (14.0 + 90.0 * outer_w) as u8],
        );

        // 5. Shell 4: Outer octahedron — (+-2pi/3) e_a (6 wells, U = +1).
        let r_o2 = 2.0 * pi / 3.0;
        let oct2: [[f32; 3]; 6] = [
            k_to_world([r_o2, 0.0, 0.0]),
            k_to_world([-r_o2, 0.0, 0.0]),
            k_to_world([0.0, r_o2, 0.0]),
            k_to_world([0.0, -r_o2, 0.0]),
            k_to_world([0.0, 0.0, r_o2]),
            k_to_world([0.0, 0.0, -r_o2]),
        ];
        for &p in &oct2 {
            push_well(&mut solid, &mut glow, p, 0.016, PHASE_RGB[2], outer_w);
        }
        push_octa(
            &mut glow,
            &oct2,
            0.0015,
            [PHASE_RGB[2][0], PHASE_RGB[2][1], PHASE_RGB[2][2], (16.0 + 115.0 * outer_w) as u8],
        );

        // 6. Shell 3: Inner golden tetrahedron — eps * theta, prod eps = -1 (4 wells, U = -1, slowest off-axis cones).
        let mut inner_gold = [[0.0_f32; 3]; 4];
        for (i, &e) in eps_neg.iter().enumerate() {
            let p = k_to_world([e[0] * theta, e[1] * theta, e[2] * theta]);
            inner_gold[i] = p;
            push_well(&mut solid, &mut glow, p, 0.018, AMBER, outer_w);
        }
        push_tetra(
            &mut glow,
            &inner_gold,
            0.0020,
            [AMBER[0], AMBER[1], AMBER[2], (20.0 + 155.0 * outer_w) as u8],
        );

        // 7. Shell 2: Inner octahedron — (+-pi/3) e_a (6 wells, U = -1, slowest axis cones).
        let r_o1 = pi / 3.0;
        let oct1: [[f32; 3]; 6] = [
            k_to_world([r_o1, 0.0, 0.0]),
            k_to_world([-r_o1, 0.0, 0.0]),
            k_to_world([0.0, r_o1, 0.0]),
            k_to_world([0.0, -r_o1, 0.0]),
            k_to_world([0.0, 0.0, r_o1]),
            k_to_world([0.0, 0.0, -r_o1]),
        ];
        for &p in &oct1 {
            push_well(&mut solid, &mut glow, p, 0.019, PHASE_RGB[0], outer_w);
        }
        push_octa(
            &mut glow,
            &oct1,
            0.0021,
            [PHASE_RGB[0][0], PHASE_RGB[0][1], PHASE_RGB[0][2], (22.0 + 165.0 * outer_w) as u8],
        );

        // 8. Shell 1: Center Origin Well (1 of 36) — ALWAYS at 100% weight! Never pays rent.
        let pulse = 1.0 + 0.06 * (t * 2.4).sin();
        push_well(&mut solid, &mut glow, [0.0, 0.0, 0.0], 0.028 * pulse, BONE, 1.0);

        // 9. Fixed Read Axis `n_hat` passing through the origin well (`Kind::Rod`), brightening as read turns on.
        let read_on = (ht / 2.0).clamp(0.0, 1.0);
        let rl = 0.36;
        let n0 = [-READ_AXIS[0] * rl, -READ_AXIS[1] * rl, -READ_AXIS[2] * rl];
        let n1 = [READ_AXIS[0] * rl, READ_AXIS[1] * rl, READ_AXIS[2] * rl];
        let mut r_rod = Instance::new(
            Kind::Rod,
            n0,
            [0.0022 + 0.0020 * read_on, 0.0, 0.0],
        )
        .colour([AMBER[0], AMBER[1], AMBER[2], (85.0 + 155.0 * read_on) as u8]);
        r_rod.aux = n1;
        r_rod.variant = VARIANT_GLOW;
        glow.push(r_rod);

        // 10. Three-phase orbital frame arcs (`Kind::Arc`) around the cube (the 3-frame beat schedule).
        let active_frame = ((t * 0.9) as usize) % 3;
        for f in 0..3usize {
            let a0 = (f as f32) * (std::f32::consts::TAU / 3.0) + 0.12 + t * 0.08;
            let a1 = ((f + 1) as f32) * (std::f32::consts::TAU / 3.0) - 0.12 + t * 0.08;
            let r_arc = 0.42;
            let p0 = [r_arc * a0.cos(), r_arc * a0.sin(), -0.30];
            let p1 = [r_arc * a1.cos(), r_arc * a1.sin(), -0.30];
            let col = PHASE_RGB[f];
            let is_cur = f == active_frame;
            let mut arc = Instance::new(
                Kind::Arc,
                p0,
                [if is_cur { 0.0052 } else { 0.0024 }, 0.0, 0.0],
            )
            .colour([col[0], col[1], col[2], if is_cur { 215 } else { 68 }]);
            arc.aux = p1;
            arc.variant = VARIANT_GLOW;
            glow.push(arc);
        }

        // 11. Subtle read pulse ring around the origin well when the read is active.
        if read_on > 0.05 {
            let rp = 0.5 + 0.5 * (t * 2.2).sin();
            push_ring(
                &mut glow,
                [0.0, 0.0, 0.0],
                0.065 + 0.025 * rp,
                0.0022 * read_on,
                [AMBER[0], AMBER[1], AMBER[2], (145.0 * read_on) as u8],
                48,
            );
        }

        let mut t1 = faded(tile(601, 0, solid), alpha);
        t1.params[PARAM_FLOOR] = 0.6;
        let mut t2 = faded(tile(602, 1, glow), alpha);
        t2.params[PARAM_FLOOR] = 0.6;
        vec![t1, t2]
    }
}

pub(super) fn push_ring(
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
pub(super) fn smoothstep(t: f32) -> f32 {
    let t = t.clamp(0.0, 1.0);
    t * t * (3.0 - 2.0 * t)
}
