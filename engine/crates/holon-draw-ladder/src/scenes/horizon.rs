//! Scenes 10 and 11: the horizon, and the two ends.
//!
//! # Scene 10
//!
//! ONE SPHERE whose surface fills. The sphere is the final horizon's size, `N` cells
//! (`frame::final_horizon_cells`); its surface is cut into [`PATCHES`] patches of equal area, the
//! Record's capacity (`frame::record_capacity`); the LIT patches are the share written,
//! `(n / N)^2` (`frame::record_written_fraction`), which is also dark energy's share of the
//! density (`frame::dark_energy_fraction`). They fill from the north pole, so the lit part is a
//! cap that grows. Inside it a glow sphere is the horizon now, radius `n / N` of the final one,
//! its area the same share. The one control is time, from the start to far ahead, and the
//! curve under it is the flat matter-plus-constant solution `frame::horizon_fraction_at`
//! (radiation neglected). The horizon here is the Hubble radius (`1.37e26 m` now), not the
//! `4.4e26 m` edge of the observable universe the cosmic web rung draws.
//!
//! # Scene 11
//!
//! The two ends: the logarithm of the horizon at the end, and of the horizon at the origin of
//! matter, laid end to end beside the logarithm of their product (`frame::joining_product`).
//! Drawn lengths add, so the multiplication is shown as an addition; at `10^61` against `10^4.7`
//! the two ends cannot be drawn to one scale, and the caption says so.
//!
//! # The look
//!
//! A DIAGRAM: glow patches, flat bars. It cannot be photographed.
use crate::scenes::micro::{faded, tile};
use crate::story::{self, Chip, Control, Readout};
use crate::{CoordinationPhase, Scene};
use holon_closure::frame::{self, Universe, ELECTROWEAK_V_GEV, G_STAR_SM, PLANCK_LENGTH_M};
use holon_draw::ladder::Status;
use holon_draw::{Instance, Kind, Tile, MATERIAL_GLOW};

/// The registry's inputs (`conformance/omega/FRAME_SUMMARY.txt`).
pub const H0_KM_S_MPC: f64 = 67.4;
pub const OMEGA_LAMBDA: f64 = 0.685;
/// How many equal patches the final horizon's surface is cut into.
pub const PATCHES: usize = 1600;
/// A lit patch, a patch not yet written, the horizon now, and the three bars of scene 11.
pub const LIT_TAG: u32 = 0x5300_0001;
pub const DARK_TAG: u32 = 0x5300_0002;
pub const INNER_TAG: u32 = 0x5300_0003;
pub const BAR_END_TAG: u32 = 0x5300_0004;
pub const BAR_ORIGIN_TAG: u32 = 0x5300_0005;
pub const BAR_PRODUCT_TAG: u32 = 0x5300_0006;
/// log10 of the scene's unit in metres: `1e26 m`.
pub const HORIZON_UNIT: i32 = 26;
/// Where the cosmic web hands over to the horizon.
pub const HORIZON_BOTTOM: f64 = 23.3;
/// Above this zoom the scene tells the two ends (scene 11); below it, the horizon (scene 10).
pub const SPLIT_Z: f64 = 24.15;
/// Drawn length of a decade of the two ends' logarithms, in the scene's unit.
const DECADE: f64 = 0.22;

const AMBER: [u8; 4] = [212, 154, 54, 255];
const DARK: [u8; 4] = [38, 66, 58, 255];
const PAPER: [u8; 4] = [237, 233, 223, 255];
const GREEN: [u8; 4] = [112, 166, 142, 255];

/// Scenes 10 and 11.
pub struct Horizon {
    u: Universe,
    /// The final horizon, cells, as `frame::final_horizon_cells` makes it.
    n_final: f64,
    /// Now, and the far end of the slider, in frames.
    now: f64,
    far: f64,
    /// The time shown, frames.
    t: f64,
}

impl Default for Horizon {
    fn default() -> Self {
        Self::new()
    }
}

impl Horizon {
    pub fn new() -> Horizon {
        let u = Universe::new(H0_KM_S_MPC, OMEGA_LAMBDA).expect("the registry's inputs are in domain");
        let n = frame::horizon_cells(H0_KM_S_MPC).expect("in domain");
        let n_final = frame::final_horizon_cells(n, OMEGA_LAMBDA).expect("in domain");
        let now = frame::age_frames(u.n(), n_final).expect("now is before the end");
        let far = now + u.frames_until(0.999).expect("0.999 of N is ahead");
        Horizon { u, n_final, now, far, t: now }
    }

    /// The final horizon's radius in metres: `N` cells.
    pub fn final_radius_m(&self) -> f64 {
        self.n_final * PLANCK_LENGTH_M
    }

    /// The horizon now, cells, from the time shown.
    fn n_at(&self) -> f64 {
        self.n_final * frame::horizon_fraction_at(self.t, self.n_final).unwrap_or(0.0)
    }

    /// How many patches are lit: the share written, `(n / N)^2`, of [`PATCHES`], rounded.
    fn lit_count(&self) -> usize {
        let share = frame::record_written_fraction(self.n_at(), self.n_final).unwrap_or(0.0);
        ((share * PATCHES as f64).round() as usize).min(PATCHES)
    }

    /// The lengths scene 11 draws, in decades: the horizon at the end, the horizon at the origin
    /// of matter, and the product of the two, `frame::joining_product`. The first two add to the third.
    pub fn two_ends_bars() -> (f64, f64, f64) {
        let h = Horizon::new();
        let product = frame::joining_product(ELECTROWEAK_V_GEV, G_STAR_SM).expect("in domain");
        let n_star = frame::n_star_for(h.n_final, ELECTROWEAK_V_GEV, G_STAR_SM).expect("in domain");
        (h.n_final.log10(), n_star.log10(), product.log10())
    }
}

impl Scene for Horizon {
    fn name(&self) -> &'static str {
        "the horizon"
    }
    fn unit(&self) -> i32 {
        HORIZON_UNIT
    }
    fn status(&self) -> Status {
        Status::Wager
    }
    fn phase(&self) -> CoordinationPhase {
        CoordinationPhase::Wager
    }
    fn source(&self) -> &'static str {
        "The edge of what can ever be seen, drawn from the frame's own arithmetic (holon-closure, frame.rs): the Hubble horizon is n cells across now and approaches N = 1.026e61 cells, from H0 = 67.4 km/s/Mpc and a dark-energy share of 0.685 taken as the registry's inputs (conformance/omega/FRAME_SUMMARY.txt). The sphere is the final horizon's size; its surface, cut into equal patches, is the Record's capacity, and the lit patches are the share written, (n over N) squared, which is also dark energy's share of the density. The curve is the flat matter-plus-constant solution with radiation neglected: Friedmann's, with the horizon-entropy reading of Gibbons and Hawking. Reading the lit share as the Record written is the project's. This repository does not test the cosmology; its cosmological rung is a wager (TIERS.md section 4)."
    }
    fn span(&self) -> (f64, f64) {
        (HORIZON_BOTTOM, holon_draw::ladder::Z_MAX)
    }
    fn story(&self) -> &'static [u8] {
        &[10, 11]
    }
    fn story_at(&self, z: f64) -> Option<u8> {
        Some(if z >= SPLIT_Z { 11 } else { 10 })
    }
    fn chips(&self, z: f64) -> Vec<Chip> {
        story::scene(if z >= SPLIT_Z { 11 } else { 10 }).chips.to_vec()
    }
    fn control(&self) -> Option<Control> {
        Some(Control {
            label: story::scene(10).control.unwrap_or(""),
            lo: 0.0,
            hi: self.far,
            value: self.t,
            log: false,
            stops: vec![("the start", 0.0), ("now", self.now), ("far ahead", self.far)],
            button: false,
        })
    }
    fn set_control(&mut self, v: f64) {
        if v.is_finite() {
            self.t = v.clamp(0.0, self.far);
        }
    }
    fn readouts(&self, z: f64, width_px: f64) -> Vec<Readout> {
        let mut r = story::view_readouts(z, width_px);
        let (n, nf) = (self.n_at(), self.n_final);
        let ok = |x: Result<f64, frame::FrameRefusal>| x.unwrap_or(f64::NAN);
        if z >= SPLIT_Z {
            r.push(Readout { label: "the horizon at the end, N", value: nf, unit: "cells", engine_fn: "frame::final_horizon_cells" });
            r.push(Readout { label: "the horizon at the origin of matter, n*", value: ok(frame::n_star_for(nf, ELECTROWEAK_V_GEV, G_STAR_SM)), unit: "frames per Hubble time", engine_fn: "frame::n_star_for" });
            r.push(Readout { label: "N times n*", value: ok(frame::joining_product(ELECTROWEAK_V_GEV, G_STAR_SM)), unit: "", engine_fn: "frame::joining_product" });
            let t_star = ok(frame::n_star_for(nf, ELECTROWEAK_V_GEV, G_STAR_SM).and_then(|ns| frame::epoch_temperature_gev(ns, G_STAR_SM)));
            r.push(Readout { label: "the temperature then", value: t_star, unit: "GeV", engine_fn: "frame::epoch_temperature_gev" });
            let m = ok(frame::n_star_for(nf, ELECTROWEAK_V_GEV, G_STAR_SM).and_then(|ns| frame::seesaw_mass_ev(ns, ELECTROWEAK_V_GEV, G_STAR_SM)));
            r.push(Readout { label: "the seesaw mass at that epoch", value: m, unit: "eV", engine_fn: "frame::seesaw_mass_ev" });
        } else {
            r.push(Readout { label: "the horizon's final size, N", value: nf, unit: "cells", engine_fn: "frame::final_horizon_cells" });
            r.push(Readout { label: "how far the horizon has grown, n over N", value: ok(frame::horizon_fraction_at(self.t, nf)), unit: "", engine_fn: "frame::horizon_fraction_at" });
            r.push(Readout { label: "dark energy's share of the density", value: ok(frame::dark_energy_fraction(n, nf)), unit: "", engine_fn: "frame::dark_energy_fraction" });
            r.push(Readout { label: "the share of the Record written", value: ok(frame::record_written_fraction(n, nf)), unit: "", engine_fn: "frame::record_written_fraction" });
            r.push(Readout { label: "the Record's capacity", value: ok(frame::record_capacity(nf)), unit: "cells", engine_fn: "frame::record_capacity" });
            let age = ok(frame::age_frames(n, nf));
            r.push(Readout { label: "the age at this horizon", value: age, unit: "frames", engine_fn: "frame::age_frames" });
            r.push(Readout { label: "the same age in billions of years", value: Universe::frames_to_gyr(age), unit: "Gyr", engine_fn: "Universe::frames_to_gyr" });
        }
        r
    }
    fn tiles(&mut self, z: f64, _clock: f64, alpha: f64) -> Vec<Tile> {
        let _ = alpha;
        let r = (self.final_radius_m() / 10f64.powi(HORIZON_UNIT)) as f32;
        let (n, nf) = (self.n_at(), self.n_final);
        let lit = self.lit_count();
        // equal patches on a Fibonacci spiral from the north pole: the first `lit` are the cap
        let rp = 1.8 * r / (PATCHES as f32).sqrt();
        let golden = std::f64::consts::PI * (3.0 - 5f64.sqrt());
        let mut patches: Vec<Instance> = Vec::with_capacity(PATCHES);
        for i in 0..PATCHES {
            let zc = 1.0 - 2.0 * (i as f64 + 0.5) / PATCHES as f64;
            let s = (1.0 - zc * zc).max(0.0).sqrt();
            let phi = golden * i as f64;
            let p = [r * (s * phi.cos()) as f32, r * (s * phi.sin()) as f32, r * zc as f32];
            let mut m = Instance::new(Kind::Sphere, p, [rp, 0.0, 0.0]);
            m.variant = MATERIAL_GLOW;
            if i < lit {
                m = m.colour(AMBER).tagged(LIT_TAG);
            } else {
                m = m.colour(DARK).tagged(DARK_TAG);
            }
            patches.push(m);
        }
        let mut out = vec![{
            let mut t = tile(0x5300_0100, 10, patches);
            t.version = 1 + lit as u64;
            t
        }];
        // the horizon now, inside the final one
        let mut inner = Instance::new(Kind::Sphere, [0.0; 3], [r * (n / nf) as f32, 0.0, 0.0]).colour([AMBER[0], AMBER[1], AMBER[2], 80]).tagged(INNER_TAG);
        inner.variant = MATERIAL_GLOW;
        let mut marks = vec![inner];
        // scene 11: the two ends, as logarithms laid end to end
        let k = ((z - (SPLIT_Z - 0.3)) / 0.3).clamp(0.0, 1.0);
        if k > 0.0 {
            let (a, b, p) = Horizon::two_ends_bars();
            let (d, h) = (DECADE as f32, 0.5f32);
            let x0 = -0.5 * p as f32 * d;
            let fade = |c: [u8; 4]| [c[0], c[1], c[2], (c[3] as f64 * k) as u8];
            let y = -(r + 3.0);
            marks.push(Instance::new(Kind::Quad, [x0 + 0.5 * p as f32 * d, y, 0.0], [p as f32 * d, h, 0.0]).colour(fade([GREEN[0], GREEN[1], GREEN[2], 200])).tagged(BAR_PRODUCT_TAG));
            marks.push(Instance::new(Kind::Quad, [x0 + 0.5 * a as f32 * d, y - 1.0, 0.0], [a as f32 * d, h, 0.0]).colour(fade(AMBER)).tagged(BAR_END_TAG));
            marks.push(Instance::new(Kind::Quad, [x0 + a as f32 * d + 0.5 * b as f32 * d, y - 1.0, 0.0], [b as f32 * d, h, 0.0]).colour(fade(PAPER)).tagged(BAR_ORIGIN_TAG));
        }
        let mut t = faded(tile(0x5300_0200, 11, marks), 1.0);
        t.version = 1 + (self.t / self.far * 1.0e6) as u64 + (k * 1.0e3) as u64 * 2_000_000;
        out.push(t);
        out
    }
}

/// Scenes 10 and 11.
pub fn story() -> Vec<Box<dyn Scene>> {
    vec![Box::new(Horizon::new())]
}
