//! The scale ladder: one zoom from the vacuum to the universe (the lead's ruling, as the CEWP
//! twin's lead relayed it on 2026-11-15: "There should be a switch, on by default, that limits
//! the zoom to street to globe - when off, zoom is universe to vacuum - holon-draw will
//! handle").
//!
//! # The zoom is a logarithm of metres per PIXEL
//!
//! `z` is log10 of the metres one DEVICE PIXEL spans at the view's focus, an f64. The pixel is
//! the engine's measure of acuity (the lead, 2026-11-15: "Pixels are our acuity measure,
//! dynamic to the size of the window and resolution - that should let the engine scale
//! seamlessly"): which rung is drawn, what detail a rung draws and where one rung hands over
//! to the next are all decided by what a pixel resolves, so a phone and a large screen at the
//! same `z` show the same thing at the same sharpness, and a larger window shows more of it.
//! The view's height in metres is `10^z` times its height in device pixels. The range runs
//! from -38 (one Planck cell, `1.6e-35 m`, a little over half a cell across a view; see the
//! CORRECTION at [`Z_MIN`]) to about 24 (the observable universe, 8.8e26 m, across a
//! thousand pixels). Nothing on the ladder is ever positioned in
//! absolute metres. Each [`Rung`] has its own UNIT (10^`unit` metres) and its own origin;
//! a rung's marks are f32 in that unit about that origin, and the camera is placed in the
//! same unit in f64 and folded into the matrix on the CPU ([`crate::Camera::relative`]), so
//! precision is relative to the rung at every scale.
//!
//! # What a rung is, and what it is not
//!
//! A rung is a scene drawn over a band of `z`, with a STATUS that says where what it shows
//! comes from. The ladder never passes a drawing off as a computation: a rung that is an
//! illustration says so on screen. The statuses are this repository's (`TIERS.md`) plus two
//! for drawing: a CATALOGUE value (a measured number someone else published) and an
//! ILLUSTRATION (nothing computes it).
//!
//! # Hand-off with a host
//!
//! A host that draws its own band (the twin: street to globe) owns that band's edges and
//! says where they are with [`Band`]. [`host_weight`] is the one function both sides read for
//! the cross-fade, so the two engines cannot disagree about it.

/// Where what a rung shows comes from.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Status {
    /// Computed live by an engine of this repository as it is drawn.
    Simulated,
    /// A result of this repository, read from its record.
    Measured,
    /// An input this repository takes as given (`TIERS.md`: DECLARED).
    Declared,
    /// A value published elsewhere, drawn at its measured size.
    Catalogue,
    /// A chosen position with a kill (`TIERS.md`: WAGER).
    Wager,
    /// A picture: nothing here computes it.
    Illustration,
}

impl Status {
    pub fn label(self) -> &'static str {
        match self {
            Status::Simulated => "simulated live",
            Status::Measured => "measured",
            Status::Declared => "declared input",
            Status::Catalogue => "catalogue values",
            Status::Wager => "a wager",
            Status::Illustration => "illustration, not computed",
        }
    }
}

/// A rung: a name, the band of `z` it is drawn over (with a fade of [`FADE`] decades inside
/// each edge), its unit, and its status.
#[derive(Clone, Debug, PartialEq)]
pub struct Rung {
    pub name: &'static str,
    pub z_lo: f64,
    pub z_hi: f64,
    /// log10 of the rung's unit in metres.
    pub unit: i32,
    pub status: Status,
}

/// Decades over which one rung fades into the next.
pub const FADE: f64 = 0.5;

/// A rung's weight at `z`: 1 inside, falling linearly to 0 across `FADE` beyond each edge, 0
/// outside. Neighbouring rungs that share an edge cross-fade and their weights sum to 1.
pub fn weight(r: &Rung, z: f64) -> f64 {
    let h = 0.5 * FADE;
    let up = ((z - (r.z_lo - h)) / FADE).clamp(0.0, 1.0);
    let down = (((r.z_hi + h) - z) / FADE).clamp(0.0, 1.0);
    up.min(down)
}

/// The rungs drawn at `z`, with their weights, in ladder order; at most two.
pub fn visible(rungs: &[Rung], z: f64) -> Vec<(usize, f64)> {
    rungs.iter().enumerate().map(|(i, r)| (i, weight(r, z))).filter(|x| x.1 > 0.0).collect()
}

/// A host's own band and its switch.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct Band {
    /// The finest `z` the host draws (its street) and the coarsest (its globe).
    pub z_lo: f64,
    pub z_hi: f64,
    /// ON: the zoom is clamped to the host's band and the ladder draws nothing.
    pub clamp: bool,
}

impl Band {
    /// The zoom a host may reach.
    pub fn clamp_z(&self, z: f64) -> f64 {
        if self.clamp {
            z.clamp(self.z_lo, self.z_hi)
        } else {
            z.clamp(Z_MIN, Z_MAX)
        }
    }
    /// The ladder's rungs are drawn over everything outside the host's band; this is the
    /// rung the host's band takes the place of.
    pub fn as_rung(&self) -> Rung {
        Rung { name: "host", z_lo: self.z_lo, z_hi: self.z_hi, unit: 0, status: Status::Measured }
    }
}

/// The ends of the ladder: one Planck cell, and the diameter of the observable universe
/// (about 8.8e26 m), each with a little room.
///
/// CORRECTION (2026-11-29, the lead lifted the ruling below). This was `-20.0`, the end of
/// what this repository computed, on the lead's ruling of 2026-11-15 (the hadron tier below
/// the atom is computed; an invented vacuum below it is not drawn). The grid is now on the
/// record as arithmetic the engine computes (`holon-closure/src/frame.rs`: a cell is the Planck
/// length, a frame the Planck time), so the ladder extends down to ONE CELL, `1.6e-35 m`: at
/// `-38` a view a thousand pixels across is a little over half a cell. The stretch between the
/// cell and the first computed rung has nothing computed in it; it is a COUNTED GAP and says
/// so (`holon-draw-ladder`, scene 3). The old value was a price in a regime: the regime was
/// "what the engine has a rung for", and the frame module is a rung.
pub const Z_MIN: f64 = -38.0;
pub const Z_MAX: f64 = 24.5;

/// The view's height in metres for `z` (log10 metres per device pixel) on a viewport
/// `height_px` device pixels high.
pub fn view_height(z: f64, height_px: f64) -> f64 {
    10f64.powf(z) * height_px
}

/// The host's weight at `z` (1 inside its band, fading across `FADE` beyond each edge). The
/// ladder draws at `1 - host_weight` beyond the band and not at all inside it; with the
/// switch ON the zoom never leaves the band, so the host's weight is always 1.
pub fn host_weight(b: &Band, z: f64) -> f64 {
    if b.clamp {
        return 1.0;
    }
    if b.z_hi <= b.z_lo {
        return 0.0; // no host: the ladder draws everything
    }
    weight(&b.as_rung(), z)
}

/// The window height, in device pixels, at which a rung camera's field of view is `fov_y`.
pub const REF_PX: f64 = 1000.0;

/// The camera for one rung at `z`: an orbit about the rung's origin (plus `pan`, in the rung's
/// unit) at which one device pixel spans 10^z metres at the focus.
///
/// The camera's DISTANCE is set by `z` alone (as a window [`REF_PX`] pixels high would have it
/// at `fov_y`), and the field of view widens or narrows with the window instead. So a pixel
/// spans the same metres at every depth, not only at the focus, on every window: the acuity
/// choices for every mark are the window's size's business only in WHICH marks are on
/// screen, never in how finely each is drawn.
#[allow(clippy::too_many_arguments)]
pub fn rung_camera(r: &Rung, z: f64, pan: [f64; 3], yaw: f64, pitch: f64, fov_y: f64, width: f64, height: f64) -> crate::Camera {
    let mpp = 10f64.powf(z - r.unit as f64); // the rung's units per device pixel at the focus
    let dist = 0.5 * mpp * REF_PX / (0.5 * fov_y).tan();
    let fov = 2.0 * (0.5 * mpp * height / dist).atan();
    crate::Camera::orbit(pan, yaw, pitch, dist, fov, width, height)
}

#[cfg(test)]
mod tests {
    use super::*;

    fn ladder() -> Vec<Rung> {
        vec![
            Rung { name: "atoms", z_lo: -10.5, z_hi: -8.0, unit: -10, status: Status::Simulated },
            Rung { name: "drop", z_lo: -8.0, z_hi: -2.0, unit: -6, status: Status::Illustration },
            Rung { name: "solar system", z_lo: 7.5, z_hi: 13.5, unit: 11, status: Status::Catalogue },
        ]
    }

    #[test]
    fn neighbours_cross_fade_and_their_weights_sum_to_one() {
        let l = ladder();
        for k in 0..=100 {
            let z = -8.5 + k as f64 * 0.01;
            let v = visible(&l, z);
            let sum: f64 = v.iter().map(|x| x.1).sum();
            assert!((sum - 1.0).abs() < 1e-12, "{z}: {v:?}");
            assert!(v.len() <= 2);
        }
        assert_eq!(visible(&l, -9.0), vec![(0, 1.0)]);
        assert_eq!(visible(&l, -8.0), vec![(0, 0.5), (1, 0.5)]);
        assert!(visible(&l, 5.0).is_empty(), "a gap draws nothing");
    }

    #[test]
    fn the_switch_clamps_the_zoom_and_the_host_fades_only_when_it_is_off() {
        let b = Band { z_lo: -1.0, z_hi: 4.2, clamp: true };
        assert_eq!(b.clamp_z(-20.0), -1.0);
        assert_eq!(b.clamp_z(30.0), 4.2);
        assert_eq!(host_weight(&b, 4.2), 1.0);
        let off = Band { clamp: false, ..b };
        assert_eq!(off.clamp_z(-40.0), Z_MIN);
        assert_eq!(host_weight(&off, 1.0), 1.0);
        assert_eq!(host_weight(&off, 4.2), 0.5);
        assert_eq!(host_weight(&off, 4.45), 0.0);
        // a ladder rung that meets the host's edge carries the other half
        let space = Rung { name: "earth and moon", z_lo: 4.2, z_hi: 6.0, unit: 7, status: Status::Catalogue };
        for k in 0..=50 {
            let z = 3.95 + k as f64 * 0.01;
            assert!((host_weight(&off, z) + weight(&space, z) - 1.0).abs() < 1e-12);
        }
    }

    #[test]
    fn a_rung_camera_shows_its_view_height_at_every_scale() {
        // one rung unit spans 10^(unit - z) pixels at the focus, at every scale and for every
        // window: the camera's scale is pixels per unit
        for (z, unit) in [(-12.5f64, -10i32), (23.0, 24), (-19.5, -18)] {
            let r = Rung { name: "", z_lo: z - 1.0, z_hi: z + 1.0, unit, status: Status::Illustration };
            for (w, h) in [(1000.0, 800.0), (390.0 * 3.0, 844.0 * 3.0)] {
                let c = rung_camera(&r, z, [0.0; 3], 0.4, 0.3, 0.8, w, h);
                let want = 10f64.powf(unit as f64 - z);
                assert!((c.scale / want - 1.0).abs() < 1e-9, "{z}: {} against {want}", c.scale);
            }
            let c = rung_camera(&r, z, [0.0; 3], 0.4, 0.3, 0.8, 1000.0, 800.0);
            // a point off the focus spans the same pixels on a phone and a large window
            let big = rung_camera(&r, z, [0.0; 3], 0.4, 0.3, 0.8, 2560.0, 1440.0);
            let off = [3.0, -2.0, 1.0].map(|v: f64| v * 10f64.powf(z - unit as f64) * 100.0);
            assert!((c.pixels(off, 1.0) / big.pixels(off, 1.0) - 1.0).abs() < 1e-9);
            let p = c.project([0.0, 0.0, 0.0]).unwrap();
            assert!((p[0] - 500.0).abs() < 1e-6 && (p[1] - 400.0).abs() < 1e-6);
        }
    }
}
