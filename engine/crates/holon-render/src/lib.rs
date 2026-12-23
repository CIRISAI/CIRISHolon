//! Interactive atom renderer: push hydrogen atoms together and watch H2 form, or fail to.
//!
//! The browser owns input and pixels and nothing else. This crate owns the potential,
//! the integrator, the ledger, and the bond predicate. The ABI below is raw
//! `extern "C"` scalars over a shared static — the same shape `holon-ball-game` and
//! `holon-sandbox` use, and for the same reason: no wasm-bindgen, no glue generator,
//! no dependency the size profile has to pay for.
//!
//! # What the app is for
//!
//! Two hydrogen atoms approaching from far apart CANNOT bond, however hard they are
//! pushed. Their relative energy starts at or above the dissociation asymptote and the
//! dynamics conserve it, so they always climb the repulsive wall and come back out.
//! Making H2 requires taking energy away — a third atom to carry it off, a thermostat,
//! or the user's own spring used as a brake — and the ledger reports exactly how much
//! left and by which route. The conservation gates are what make that claim checkable
//! rather than decorative.
//!
//! # The curve
//!
//! Every force and energy comes from the potential table (see `table.rs` for the
//! contract), and there are two ways to fill it.
//!
//! The DEFAULT is `holon_table_generate`: `holon-chem` solves H2 in the STO-3G basis
//! exactly (full CI) from closed-form Gaussian integrals, differentiates it analytically
//! for forces and curvature, and finds its own equilibrium and dissociation asymptote —
//! in the browser, at load, in tens of milliseconds. The sandbox therefore does not
//! *play* a curve somebody computed; it *solves* the one it is showing, and the residual
//! against a pinned 50-digit referee is on the banner rather than in a footnote.
//!
//! The FALLBACK is `h2_potential.json` pushed through `holon_table_begin`/`knot`/
//! `finish`. It is still a supported mode: a host that cannot run the generator, or an
//! A/B against a different curve, wants it. Both routes end in the same interpolator and
//! the same validation, so nothing downstream can tell which one filled the table.

// The JSON reader is NATIVE ONLY. The browser has a JSON parser already and pushes
// knots through the ABI below; shipping a second one inside the wasm would be pure
// weight. This cfg is what makes the module header's claim true rather than aspirational.
pub mod acuity;
pub mod field;
pub mod seam;
pub mod ewald;
pub mod barostat;
pub mod cells;
pub mod channel;
pub mod checkpoint;
pub mod fluid_door;
/// The molecular tier's units as the shared closure type (`holon-closure`).
pub mod closure;
pub mod rigid_adapter;
pub mod bank;
pub mod clock;
pub mod hadron;
pub mod holon;
#[cfg(not(target_arch = "wasm32"))]
pub mod json;
pub mod lattice;
pub mod longrange;
pub mod nucleus;
pub mod sim;
pub mod table;
/// The thermostat rules: Berendsen, and the canonical stochastic rescaling beside it.
pub mod thermostat;
pub mod trimer_bank;
pub mod waterbox;
pub mod mw_water;
/// Rigid TIP3P water by leapfrog and SHAKE: a small slab a phone can step (the water rung's).
pub mod tip3p;
/// The molecular core now lives in `holon-matter` (`holon_matter::md`); this path is kept so
/// existing callers (`holon_render::species_md::...`) keep compiling. Nothing here is a copy.
pub use holon_matter::md as species_md;
pub mod km_world;
pub mod draw_pack;

use sim::{Boundary, Sim};

use std::sync::{Mutex, MutexGuard};

static SIM: std::sync::OnceLock<Mutex<Box<Sim>>> = std::sync::OnceLock::new();

pub(crate) fn sim() -> MutexGuard<'static, Box<Sim>> {
    SIM.get_or_init(|| Mutex::new(Box::new(Sim::empty())))
        .lock()
        .unwrap_or_else(|poisoned| poisoned.into_inner())
}

// ------------------------------------------------------------------ table loading
//
// The host parses the JSON and pushes knots one at a time. Three calls, in order:
// begin(n), knot(i, r, e, f) for each i, finish(r_e, d_e, e_asymptote).

#[no_mangle]
pub extern "C" fn holon_table_begin(count: u32) -> u32 {
    u32::from(sim().table_mut().begin(count as usize))
}

#[no_mangle]
pub extern "C" fn holon_table_knot(index: u32, r: f64, e: f64, f: f64) -> u32 {
    u32::from(sim().table_mut().knot(index as usize, r, e, f))
}

// ------------------------------------------------- the engine-computed curve
//
// The other way to fill the table, and the default one: rather than parsing somebody's
// file, compute the curve here. `holon-chem` solves H2 in the STO-3G basis exactly (full
// CI) from closed-form Gaussian integrals, differentiates it analytically for the forces
// and the curvature, and finds its own equilibrium and dissociation asymptote. The knots
// go straight into the same interpolator the file path fills, through the same
// validation, so nothing downstream can tell which route filled it — which is the point:
// the physics is one implementation, and the source of the numbers is a mode.

/// Compute the curve and load it, in one call. Returns the `LoadStatus` discriminant
/// (1 = Ok); 6 means the generator itself refused the request.
///
/// Allocation-free: `holon_chem::stream_table` hands over one knot at a time and each is
/// pushed as it arrives, so no copy of the curve exists anywhere but in the table. That
/// is what keeps this path out of the wasm's (absent) allocator.
#[no_mangle]
pub extern "C" fn holon_table_generate(r_min: f64, r_max: f64, count: u32) -> u32 {
    generate_table(&mut sim(), r_min, r_max, count as usize)
}

/// The Rust-side entry point behind [`holon_table_generate`], for a caller that owns its
/// own [`Sim`] rather than driving the static one through the ABI — the 3D shell in
/// `holon-render-3d` is that caller.
///
/// Defined once and called by the export above rather than the other way round, because
/// two copies of "generate, validate, adopt the clocks" is exactly how one of them ends
/// up forgetting to adopt the clocks. Returns the same status code the ABI returns.
pub fn generate_table(s: &mut Sim, r_min: f64, r_max: f64, count: usize) -> u32 {
    // H2 goes into the H-H slot BY NAME rather than into "the table", because in a bank
    // there is no such thing as the table. `Sim::empty` seeds hydrogen as species 0, so
    // for every scene this function has ever been called on, the slot it targets is the
    // one the single-table sandbox filled.
    // Register hydrogen rather than assuming it is already there. `Sim::empty` seeds it
    // and `PairBank::clear` restores it, but a caller that built its bank some other way
    // is entitled to call this and get H2 rather than a refusal it cannot act on.
    if s.bank.register(1).is_none() {
        return BANK_FULL;
    }
    let Some(slot) = s.bank.slot_of_z(1, 1) else {
        return GENERATOR_REFUSED;
    };
    if !s.bank.table_slot_mut(slot).begin(count) {
        return status_code(s.bank.table_slot(slot).status);
    }
    let meta = holon_chem::stream_table(r_min, r_max, count, |i, r, e, f, e2| {
        let t = s.bank.table_slot_mut(slot);
        t.knot(i, r, e, f) && t.knot_curvature(i, e2)
    });
    let Some(meta) = meta else {
        return GENERATOR_REFUSED;
    };
    let status = s
        .bank
        .table_slot_mut(slot)
        .finish(meta.r_e, meta.d_e, meta.e_asymptote);
    if status == table::LoadStatus::Ok {
        // H2 in the STO-3G minimal basis is FOUR determinants on the determinant route.
        // The provenance is stamped from those facts rather than assumed, so the H2 curve
        // is graded by the same gate every other curve is.
        //
        // TWO DOORS SERVE THIS SLOT, AND THEY DO NOT MEASURE THE SAME THINGS.
        // `holon_bank_generate_pair` reaches H-H through `generate_pair_table`, whose
        // `PairMeta` carries a measured `worst_residual`. This one goes through
        // `holon_chem::table::stream_table`, whose `Meta` carries no residual at all — so
        // the uncertainty below is a declared zero standing in for a number that was never
        // computed, not a measurement of a very good solve. `Source::Solved` permits a
        // zero (see `TableProvenance::uncertainty_ha`), which is why the gate does not
        // catch it; it is recorded here because an unmeasured quantity and an excellent
        // one look identical in this field, and that is the shape plant (iv) is about.
        // Fixing it properly means giving `Meta` a residual, which is a shared type and
        // another lane's to move. The well depth, by contrast, IS in scope on this path
        // and is now passed rather than zeroed.
        if let Err(r) = s.bank.commit(
            slot,
            bank::TableProvenance {
                well_depth_ha: meta.d_e,
                ..bank::TableProvenance::solved_exact(4, 2, 0.0)
            },
            &bank::D1_RECORD,
            bank::Host::Browser,
        ) {
            return refusal_code(r);
        }
        // Every clock is a function of the curve, so a new curve re-derives all of them
        // here rather than leaving the previous table's timestep in place.
        s.adopt_table_timescale();
    }
    status_code(status)
}

/// The `LoadStatus`-space code a provenance refusal reports through the scalar ABI.
///
/// Distinct from every `LoadStatus` discriminant and from [`GENERATOR_REFUSED`], so a host
/// can tell "the curve would not parse" from "the curve parsed and was not allowed in".
/// The two are different problems and a single failure code would merge them.
pub const PROVENANCE_REFUSED: u32 = 16;

/// The refusal's own code, offset above [`PROVENANCE_REFUSED`] so the REASON survives the
/// trip through a `u32`. `holon_bank_refusal_reason` reads it back.
pub fn refusal_code(r: bank::Refusal) -> u32 {
    PROVENANCE_REFUSED
        + match r {
            bank::Refusal::RouteUndeclared => 0,
            bank::Refusal::DmrgClaimedExact => 1,
            bank::Refusal::DmrgUnvalidated => 2,
            bank::Refusal::UncertaintyMissing => 3,
            bank::Refusal::DmrgUncertaintyMissing => 4,
            bank::Refusal::SplitViolated => 5,
            bank::Refusal::CurveNotLoaded => 6,
            bank::Refusal::UncertaintyExceedsResolution => 7,
            bank::Refusal::UncertaintyExceedsWell => 8,
        }
}

/// Load a pre-computed [`holon_chem::pair::PairTable`] into ITS OWN SLOT in the bank.
///
/// The species come from the table's own metadata rather than from a separate argument:
/// a curve knows which pair it is, and a caller passing the species alongside it is a
/// second statement of the same fact that can disagree with the first. Plant (i) is
/// exactly that disagreement — serving the (A,A) curve where (A,B) belongs — and the way
/// to make it a plant rather than an ordinary hazard is to leave only one place it can be
/// introduced.
///
/// `host` decides whether the browser's in-browser/shipped split is enforced; see
/// [`bank::Host`].
pub fn load_pair_table(s: &mut Sim, pt: &holon_chem::pair::PairTable, host: bank::Host) -> u32 {
    let (za, zb) = (pt.meta.z_a, pt.meta.z_b);
    if s.bank.register(za).is_none() || s.bank.register(zb).is_none() {
        return BANK_FULL;
    }
    let Some(slot) = s.bank.slot_of_z(za, zb) else {
        return BANK_FULL;
    };
    let n = pt.r.len();
    if !s.bank.table_slot_mut(slot).begin(n) {
        return status_code(s.bank.table_slot(slot).status);
    }
    for i in 0..n {
        let t = s.bank.table_slot_mut(slot);
        if !t.knot(i, pt.r[i], pt.e[i], pt.f[i]) {
            return status_code(s.bank.table_slot(slot).status);
        }
        if i < pt.e2.len() {
            t.knot_curvature(i, pt.e2[i]);
        }
    }
    let (r_e, d_e) = match pt.meta.well {
        Some(w) => (w.r_e, w.d_e),
        None => (0.0, 0.0),
    };
    let status = s
        .bank
        .table_slot_mut(slot)
        .finish(r_e, d_e, pt.meta.e_asymptote);
    if status == table::LoadStatus::Ok {
        // THE PROVENANCE COMES OFF THE CURVE, not off a constant. `PairMeta::route` is
        // what the solver actually did — including the size threshold in `fci::solve`
        // that switches to DMRG — so a DMRG curve arriving here is labelled DMRG and is
        // graded as one.
        let prov = bank::TableProvenance {
            route: match pt.meta.route {
                holon_chem::fci::SolverRoute::Determinant => bank::Route::Determinant,
                holon_chem::fci::SolverRoute::Dmrg => bank::Route::Dmrg,
            },
            source: bank::Source::Solved,
            n_det: pt.meta.n_det as u64,
            n_basis: pt.meta.n_basis as u64,
            uncertainty_ha: pt.meta.worst_residual,
            claimed_exact: pt.meta.route.is_exact_in_model(),
            well_depth_ha: d_e,
        };
        if let Err(r) = s.bank.commit(slot, prov, &bank::D1_RECORD, host) {
            return refusal_code(r);
        }
        s.adopt_table_timescale();
    }
    status_code(status)
}

/// The bank has no room for another species. Distinct from every other code for the same
/// reason [`PROVENANCE_REFUSED`] is: a full bank and a bad curve are different problems.
pub const BANK_FULL: u32 = 15;

/// THIS MACHINE's resource door admitted neither price for this pair's curve — not the
/// determinant working set, not the MPS overflow's MPO.
///
/// NOT "impossible" and not a property of the pair: another machine with the headroom
/// gets the curve, and the refusal carries both prices in bytes. See
/// [`holon_chem::pair::AutomaticRoute::NoneAvailable`] and `holon_chem::budget`.
///
/// Distinct from `GENERATOR_REFUSED` (the grid request was malformed) and from `BANK_FULL`:
/// this one is a fact about the engine's automatic routing, not about the caller's
/// arguments.
pub const CURVE_INFEASIBLE: u32 = 14;

/// Solve and load any pair potential table (e.g. LiH, HF, Li2, etc.) dynamically.
///
/// NATIVE host: this is the entry point the desktop shells use, and they have no page
/// load budget. The browser's own entry point is [`holon_bank_generate_pair`].
pub fn generate_pair_table(
    s: &mut Sim,
    a: holon_chem::elements::Species,
    b: holon_chem::elements::Species,
    count: usize,
) -> u32 {
    if !holon_chem::pair::automatic_route(a, b).exists() {
        return CURVE_INFEASIBLE;
    }
    let pt = holon_chem::pair::generate_pair_table(a, b, count);
    load_pair_table(s, &pt, bank::Host::Native)
}

// ------------------------------------------------- the three-body surface
//
// SATURATION-1's product. `holon-chem` solves H3 at every node of its own grid, subtracts
// the pair sum, and streams the residue in; the interpolator here differentiates it
// analytically for the forces. Same shape as the pair route above and for the same
// reasons: allocation-free, one implementation, and the source of the numbers is a mode
// rather than a fork in the physics.

/// Compute the three-body table and load it, in one call. Returns 1 on success, 0 if the
/// generator refused.
///
/// The table is a fixed array inside the `Sim`, so this fills storage that already exists
/// rather than allocating; and until it is called the three-body term contributes an
/// EXACT zero, so a host that never calls it gets the pairwise sandbox unchanged.
#[no_mangle]
pub extern "C" fn holon_trimer_generate() -> u32 {
    generate_trimer_table(&mut sim())
}

/// The Rust-side entry point behind [`holon_trimer_generate`], for a caller that owns its
/// own [`Sim`] — the 3D shell in `holon-render-3d` is that caller. Defined once and called
/// by the export, for the same reason [`generate_table`] is.
pub fn generate_trimer_table(s: &mut Sim) -> u32 {
    s.trimer.begin();
    let meta = holon_chem::trimer::stream_trimer_table(|i, _x, _y, _u, v| s.trimer.knot(i, v));
    let Some(meta) = meta else {
        return 0;
    };
    if !s.trimer.finish(meta) {
        return 0;
    }
    // The ledger's origin was frozen without the three-body term in it; adopting a surface
    // changes the potential, so the run has to be re-based or the drift would be measured
    // against the wrong zero and would read a JUMP that is not integration error. Doing it
    // here rather than asking every caller to remember is the same reasoning that puts
    // `adopt_table_timescale` inside `generate_table`.
    s.rebase();
    1
}

/// Is a three-body surface loaded?
#[no_mangle]
pub extern "C" fn holon_trimer_loaded() -> u32 {
    u32::from(sim().trimer.loaded)
}

/// Nodes in the three-body table.
#[no_mangle]
pub extern "C" fn holon_trimer_nodes() -> u32 {
    holon_chem::trimer::N_NODES as u32
}

/// Largest `|dE3|` anywhere on the table's grid, hartree — the compact corner's value.
#[no_mangle]
pub extern "C" fn holon_trimer_peak() -> f64 {
    sim().trimer.meta.peak
}

/// The table's measured second-derivative envelope, hartree/bohr^2. The drift bound's
/// three-body term is built from it.
#[no_mangle]
pub extern "C" fn holon_trimer_curvature_envelope() -> f64 {
    sim().trimer.curvature_envelope
}

/// The truncation radius on the two shortest sides, bohr.
#[no_mangle]
pub extern "C" fn holon_trimer_r_max() -> f64 {
    holon_chem::trimer::R_HI
}

// ---------------------------------------------------------- the (O, H, H) surface
//
// SATURATION-2's table does NOT generate in the browser the way `trimer` does, and the
// reason is arithmetic rather than taste: an H3 point is nine determinants on a bespoke
// s-only path and a water point is 441 through the general N-centre route, about a
// thousand times the cost. So the surface is generated natively by
// `holon-chem --example s2_build`, committed as a text artifact, and LOADED here. What
// keeps that from making the sandbox a player of someone's curve is `tests/water.rs`,
// which recomputes a staked subset of the committed nodes through the crate's own solver
// and requires bit-identity.

/// Load the committed (O, H, H) three-body table from its artifact text.
///
/// Returns 1 on success and 0 if the text is not a table this build can read — a grid rule
/// that is not this build's is REFUSED rather than interpolated on the wrong axes, which
/// is the difference between loading a table and loading numbers.
pub fn load_water_table(s: &mut Sim, text: &str) -> u32 {
    match holon_chem::water::from_text(text) {
        Some(t) => {
            s.water = t;
            1
        }
        None => 0,
    }
}

/// Whether the (O, H, H) surface is loaded.
#[no_mangle]
pub extern "C" fn holon_water_loaded() -> u32 {
    u32::from(sim().water.loaded)
}

/// Nodes the (O, H, H) table carries.
#[no_mangle]
pub extern "C" fn holon_water_nodes() -> u32 {
    holon_chem::water::N_NODES as u32
}

/// Largest `|dE3|` on any node of the loaded (O, H, H) table.
#[no_mangle]
pub extern "C" fn holon_water_peak() -> f64 {
    sim().water.meta.peak
}

/// The (O, H, H) truncation radius on the larger O-H side, bohr.
#[no_mangle]
pub extern "C" fn holon_water_r_max() -> f64 {
    holon_chem::water::R_HI
}

/// One node of the loaded (O, H, H) table, `dE3` in hartree at grid indices `(i, j, k)`
/// (the two O-H sides in either order, the angle index). Zero when nothing is loaded or
/// the indices are off the grid — a readout for pinning the door against the native
/// parser bit for bit, not a force path.
#[no_mangle]
pub extern "C" fn holon_water_node(i: u32, j: u32, k: u32) -> f64 {
    let s = sim();
    if !s.water.loaded
        || (i as usize) >= holon_chem::water::NR
        || (j as usize) >= holon_chem::water::NR
        || (k as usize) >= holon_chem::water::NU
    {
        return 0.0;
    }
    s.water.node(i as usize, j as usize, k as usize)
}

// ----------------------------------------------------- the water-table door (FSD-W3 WB-10.7)
//
// The (O, H, H) surface is 441 determinants a node over 105,105 nodes: computed on the
// mesh, SHIPPED as a text artifact, and until this door existed the page could only say
// so. The door is a byte buffer and one call: the host reserves `len` bytes, writes the
// artifact's UTF-8 into them, and asks the engine to READ them. Reading is
// `water::from_text` — the parser the native tests pin the committed table against — so a
// table pushed through this door is the native table to the bit, and a grid rule that is
// not this build's is refused rather than interpolated on the wrong axes.
//
// One buffer rather than a node-wise push: the water table's parser owns its symmetric
// fill and its metadata (the atom references, the peak, the solve count), and a node-wise
// door would restate that contract in JavaScript, which is where a provenance claim goes
// to rot. The buffer is released on every load, success or refusal — a 1.8 MB text has no
// business staying resident beside the table it produced.

static ARTIFACT_TEXT: std::sync::Mutex<Vec<u8>> = std::sync::Mutex::new(Vec::new());

/// Reserve `len` bytes for a shipped text artifact and return their address in linear
/// memory. The host writes the artifact's bytes there, then calls the loader that reads
/// them. A second call replaces the reservation.
#[no_mangle]
pub extern "C" fn holon_water_table_alloc(len: u32) -> *mut u8 {
    let mut buf = ARTIFACT_TEXT.lock().unwrap_or_else(|p| p.into_inner());
    *buf = vec![0u8; len as usize];
    buf.as_mut_ptr()
}

/// Read the reserved bytes as the (O, H, H) three-body table. 1 when it loaded; 0 when the
/// bytes are not this build's table (a foreign grid line, a short or long node count, a
/// byte that is not UTF-8, or nothing reserved) — and a refusal leaves whatever was loaded
/// before untouched.
#[no_mangle]
pub extern "C" fn holon_water_table_load() -> u32 {
    let bytes = std::mem::take(&mut *ARTIFACT_TEXT.lock().unwrap_or_else(|p| p.into_inner()));
    let Ok(text) = std::str::from_utf8(&bytes) else {
        return 0;
    };
    load_water_table(&mut sim(), text)
}

/// Triples the three-body sector refused for want of a table in the last force pass —
/// (O, O, H) and (O, O, O), which SATURATION-2 does not tabulate.
///
/// DISPLAYED and COUNTED rather than silently absorbed: the prereg requires the fence's
/// incidence in the quench runs to be reported, and a truncation nobody counts is a
/// truncation nobody can weigh.
#[no_mangle]
pub extern "C" fn holon_fence_untabulated() -> f64 {
    sim().fence_untabulated as f64
}

/// `LoadStatus::Ok`'s discriminant, so a caller of [`generate_table`] can name the
/// success code rather than repeating the number.
pub const TABLE_OK: u32 = 1;

/// Status code for "the generator would not produce a curve for this request" — a range
/// or a knot count that is not a grid. Distinct from the table's own refusals so the
/// viewer can say which half declined, and public so the tests and `app.js` name it
/// rather than repeating the number.
pub const GENERATOR_REFUSED: u32 = 6;

/// The worst disagreement, in hartree, between this engine's f64 curve and the pinned
/// 50-digit referee, measured over all 492 of the referee's separations and enforced by
/// `holon-chem`'s `tests/referee.rs` on every build. Baked in as a constant so the
/// viewer's banner states a measured number rather than an adjective.
#[no_mangle]
pub extern "C" fn holon_chem_referee_residual() -> f64 {
    holon_chem::REFEREE_MEASURED_E
}

/// FNV-1a digest of the pinned referee curve the residual above was measured against.
/// Displayed with the residual: a residual without the identity of what it is a residual
/// FROM is not a claim about anything.
#[no_mangle]
pub extern "C" fn holon_chem_referee_digest() -> u32 {
    holon_chem::REFEREE_DIGEST
}

/// Number of separations in that referee curve.
#[no_mangle]
pub extern "C" fn holon_chem_referee_points() -> u32 {
    holon_chem::REFEREE_GRID_POINTS as u32
}

/// The MODEL at `r`, bypassing the table and its interpolant: total energy in hartree.
///
/// The table is a sampled, interpolated view of this, and the two answer different
/// questions. Asking the table how well the browser reproduces the referee measures the
/// GRID (a few times 1e-10); asking this measures the ARITHMETIC (a few times 1e-15),
/// which is what the banner's residual is about. Without this export the browser-side
/// half of the referee gate could not be measured at all — only inferred from the native
/// build, whose libm is a different one.
#[no_mangle]
pub extern "C" fn holon_chem_energy(r: f64) -> f64 {
    holon_chem::h2_energy(r)
}

/// The model's force at `r`, `-dE/dR`, differentiated analytically rather than sampled.
#[no_mangle]
pub extern "C" fn holon_chem_force(r: f64) -> f64 {
    holon_chem::h2_point(r).f
}

/// Returns the `LoadStatus` discriminant: 1 = Ok, anything else is a refusal.
#[no_mangle]
pub extern "C" fn holon_table_finish(r_e: f64, d_e: f64, e_asymptote: f64) -> u32 {
    let mut s = sim();
    let status = s.table_mut().finish(r_e, d_e, e_asymptote);
    if status == table::LoadStatus::Ok {
        // Every clock is a function of the curve, so a new curve re-derives all of them
        // here rather than leaving the previous table's timestep in place.
        s.adopt_table_timescale();
    }
    status_code(status)
}

/// Push the optional `d2E_hartree_per_bohr2` column for a knot. Call between `knot` and
/// `finish`; entirely optional (see `table.rs` on why the envelope does not need it).
#[no_mangle]
pub extern "C" fn holon_table_knot_curvature(index: u32, d2: f64) -> u32 {
    u32::from(sim().table_mut().knot_curvature(index as usize, d2))
}

#[no_mangle]
pub extern "C" fn holon_table_has_curvature() -> u32 {
    u32::from(sim().table().has_supplied_curvature())
}

/// Worst relative disagreement between a supplied d2 column and the interpolant's own
/// curvature at the knots. Reported, never enforced: cubic Hermite is C1, so its
/// curvature is discontinuous at knots and a mismatch is expected structure.
#[no_mangle]
pub extern "C" fn holon_table_d2_mismatch() -> f64 {
    sim().table().d2_mismatch
}

fn status_code(status: table::LoadStatus) -> u32 {
    match status {
        table::LoadStatus::Empty => 0,
        table::LoadStatus::Ok => 1,
        table::LoadStatus::TooManyKnots => 2,
        table::LoadStatus::TooFewKnots => 3,
        table::LoadStatus::NotIncreasing => 4,
        table::LoadStatus::NotFinite => 5,
    }
}

#[no_mangle]
pub extern "C" fn holon_table_status() -> u32 {
    status_code(sim().table().status)
}

#[no_mangle]
pub extern "C" fn holon_table_knots() -> u32 {
    sim().table().knots() as u32
}

/// RMS mismatch between the file's derivatives and the secant slopes of its values,
/// under the assumed convention `dE/dR = -F`. Near zero for a consistent table.
#[no_mangle]
pub extern "C" fn holon_table_residual() -> f64 {
    sim().table().residual
}

/// The same statistic under `dE/dR = +F`. Should be LARGE; if it is the smaller of the
/// two, the file uses the opposite sign convention and the viewer says so.
#[no_mangle]
pub extern "C" fn holon_table_residual_alt() -> f64 {
    sim().table().residual_alt
}

#[no_mangle]
pub extern "C" fn holon_table_r_e() -> f64 {
    sim().table().r_e
}

#[no_mangle]
pub extern "C" fn holon_table_d_e() -> f64 {
    sim().table().d_e
}

#[no_mangle]
pub extern "C" fn holon_table_asymptote() -> f64 {
    sim().table().e_asymptote
}

#[no_mangle]
pub extern "C" fn holon_table_r_min() -> f64 {
    sim().table().r_min()
}

#[no_mangle]
pub extern "C" fn holon_table_r_max() -> f64 {
    sim().table().r_max()
}

/// Asymptote-zeroed pair energy at separation `r`. Exposed so the viewer can draw the
/// very curve the integrator is using, rather than a second copy of it in JS.
#[no_mangle]
pub extern "C" fn holon_curve_u(r: f64) -> f64 {
    sim().table().u(r)
}

#[no_mangle]
pub extern "C" fn holon_curve_force(r: f64) -> f64 {
    sim().table().force(r)
}

// ------------------------------------------------------------------ scene

/// Reset the scene, CLAMPED to what this device was measured to sustain. An atom count
/// the device cannot carry would be delivered as time dilation, which is a worse answer
/// than saying so.
#[no_mangle]
pub extern "C" fn holon_reset(n: u32) {
    let cap = holon_n_max() as usize;
    let mut s = sim();
    s.reset((n as usize).min(cap.max(2)));
}

#[no_mangle]
pub extern "C" fn holon_rebase() {
    sim().rebase();
}

// ------------------------------------------------------------------ the three clocks
//
// dt is DERIVED from the curve and is not settable. What the host may move is the
// sim-speed (clock 3) and, only behind the explicit toggle, the dt multiplier.

#[no_mangle]
pub extern "C" fn holon_dt() -> f64 {
    sim().dt()
}

#[no_mangle]
pub extern "C" fn holon_dt_reference() -> f64 {
    sim().timescale.dt_reference
}

/// Harmonic angular frequency at the well minimum, atomic units.
#[no_mangle]
pub extern "C" fn holon_omega_e() -> f64 {
    sim().timescale.omega_e
}

/// The envelope frequency the drift bound is actually derived from (fence 3).
#[no_mangle]
pub extern "C" fn holon_omega_env() -> f64 {
    sim().timescale.omega_env
}

#[no_mangle]
pub extern "C" fn holon_k_env() -> f64 {
    sim().timescale.k_env
}

/// Innermost separation reachable at the largest pair energy seen.
#[no_mangle]
pub extern "C" fn holon_r_inner() -> f64 {
    sim().timescale.r_inner
}

#[no_mangle]
pub extern "C" fn holon_period() -> f64 {
    sim().timescale.period
}

#[no_mangle]
pub extern "C" fn holon_period_fs() -> f64 {
    let s = sim();
    s.timescale.period * clock::AU_TO_FS
}

/// `omega_env * dt`: how much accuracy the current timestep buys, and how far it is from
/// the `omega*dt = 2` stability limit.
#[no_mangle]
pub extern "C" fn holon_omega_dt() -> f64 {
    sim().timescale.omega_dt()
}

/// `(omega_env * dt)^2 / 4` — recomputed live, never cached, so it cannot go stale when
/// dt moves.
#[no_mangle]
pub extern "C" fn holon_relative_drift_bound() -> f64 {
    sim().timescale.relative_drift_bound()
}

#[no_mangle]
pub extern "C" fn holon_sim_speed() -> f64 {
    sim().timescale.sim_speed_fs_per_wallsec
}

#[no_mangle]
pub extern "C" fn holon_set_sim_speed(fs_per_wall_second: f64) {
    if fs_per_wall_second.is_finite() && fs_per_wall_second > 0.0 {
        sim().timescale.sim_speed_fs_per_wallsec = fs_per_wall_second;
    }
}

/// The explicit user toggle for rung (ii). Off means accuracy is held and time dilates.
#[no_mangle]
pub extern "C" fn holon_set_allow_dt_growth(on: u32) {
    let mut s = sim();
    s.timescale.allow_dt_growth = on != 0;
    if on == 0 {
        // Returning to the exactness hold re-derives dt from the envelope immediately,
        // rather than leaving the enlarged step in place until something else moves.
        let e = s.timescale.e_rel_max;
        s.timescale.e_rel_max = f64::NEG_INFINITY;
        s.timescale.k_env = 0.0;
        // Over ALL active curves, not just the primary: the envelope that comes back has
        // to be the same one `Sim::refresh_envelope` would have produced, or returning to
        // the exactness hold would quietly narrow the bound in a mixed scene.
        s.reseed_envelope(e);
    }
}

#[no_mangle]
pub extern "C" fn holon_allow_dt_growth() -> u32 {
    u32::from(sim().timescale.allow_dt_growth)
}

/// Grow dt to this multiple of the derived reference. Ignored unless the toggle is on.
#[no_mangle]
pub extern "C" fn holon_set_dt_multiplier(multiplier: f64) {
    sim().timescale.set_dt_multiplier(multiplier);
}

/// 0 Exact, 1 TimeDilated, 2 AccuracyDeclared, 3 Refused.
#[no_mangle]
pub extern "C" fn holon_rung() -> u32 {
    match sim().timescale.rung {
        clock::Rung::Exact => 0,
        clock::Rung::TimeDilated => 1,
        clock::Rung::AccuracyDeclared => 2,
        clock::Rung::Refused => 3,
    }
}

/// Delivered sim-speed over requested. 1.0 when nothing gave.
#[no_mangle]
pub extern "C" fn holon_dilation() -> f64 {
    sim().timescale.dilation
}

/// Does the current policy construct lawfully? 1 yes, 0 refused by `Policy::new`.
///
/// Exposed because the refusal IS the mechanism: `Degrade::Accuracy` under
/// `Hold::Exactness` is `PolicyError::AccuracyUnderExactness`, so the ladder cannot be
/// misconfigured into degrading accuracy silently.
#[no_mangle]
pub extern "C" fn holon_policy_ok(frame_budget_ms: f64) -> u32 {
    u32::from(sim().timescale.policy(frame_budget_ms).is_ok())
}

// ------------------------------------------------------------------ frame advance

/// Advance one frame of `wall_dt` MEASURED wall-seconds and close the grain.
///
/// The host passes the interval it actually observed between frames. Nothing here
/// assumes 60 Hz, or any Hz. Returns the substeps taken.
#[no_mangle]
pub extern "C" fn holon_advance_frame(wall_dt_seconds: f64) -> u32 {
    let mut s = sim();
    let budget = s.timescale.substep_budget(wall_dt_seconds);
    let plan = s.timescale.plan_frame(wall_dt_seconds, budget);
    s.step_frame(plan.substeps);
    plan.substeps
}

/// Advance a fixed number of substeps and close the grain. For tests and for the
/// calibration burst; the interactive path uses `holon_advance_frame`.
#[no_mangle]
pub extern "C" fn holon_step_frame(substeps: u32) {
    sim().step_frame(substeps);
}

// ------------------------------------------------------------------ device calibration

/// Run `substeps` of PURE PHYSICS at the calibration scene (N = 16, walls off, no grain
/// closure, no rendering), then restore the caller's scene.
///
/// The host times this with its own clock and calls `holon_set_calibration` with the
/// result, which is why no timer lives in here: `std::time` is not available on
/// wasm32-unknown-unknown, and a second timing path for native would be a second thing to
/// keep true.
#[no_mangle]
pub extern "C" fn holon_calibration_burst(substeps: u32) -> u32 {
    let mut s = sim();
    let restore_n = s.n;
    let restore_boundary = s.boundary;
    s.boundary = sim::Boundary::Open;
    s.reset(sim::DEFAULT_SCENE_ATOMS);
    for _ in 0..substeps {
        s.step();
    }
    s.boundary = restore_boundary;
    s.reset(restore_n);
    sim::DEFAULT_SCENE_ATOMS as u32
}

/// Record the measured throughput. `substeps_per_second` is what the host observed
/// during the burst at N = `holon_calibration_atoms()`.
#[no_mangle]
pub extern "C" fn holon_set_calibration(substeps_per_second: f64) {
    if !(substeps_per_second.is_finite() && substeps_per_second > 0.0) {
        return;
    }
    let mut s = sim();
    s.timescale.substeps_per_second = substeps_per_second;
    s.timescale.calibrated = true;
}

#[no_mangle]
pub extern "C" fn holon_calibration_atoms() -> u32 {
    sim::DEFAULT_SCENE_ATOMS as u32
}

#[no_mangle]
pub extern "C" fn holon_calibrated() -> u32 {
    u32::from(sim().timescale.calibrated)
}

#[no_mangle]
pub extern "C" fn holon_substeps_per_second() -> f64 {
    sim().timescale.substeps_per_second
}

/// Pair evaluations per second on this device: the calibration rate times the pair count
/// of the calibration scene. This is the quantity the O(N^2) force loop actually spends.
#[no_mangle]
pub extern "C" fn holon_pairs_per_second() -> f64 {
    let s = sim();
    let pairs = sim::complete_pairs(sim::DEFAULT_SCENE_ATOMS) as f64;
    s.timescale.substeps_per_second * pairs
}

#[no_mangle]
pub extern "C" fn holon_required_substeps_per_second() -> f64 {
    sim().timescale.required_substeps_per_second()
}

/// Largest atom count this device sustains at the current sim-speed and accuracy.
#[no_mangle]
pub extern "C" fn holon_n_max() -> f64 {
    let s = sim();
    if !s.timescale.calibrated {
        return sim::DEFAULT_SCENE_ATOMS as f64;
    }
    let pairs = sim::complete_pairs(sim::DEFAULT_SCENE_ATOMS) as f64;
    clock::n_max(
        s.timescale.substeps_per_second * pairs,
        s.timescale.required_substeps_per_second(),
    )
}

/// 0 = soft walls, 1 = open (no walls; exact translation invariance), 2 = periodic.
///
/// Returns 0 on success and [`boundary_refusal_code`] on a REFUSED switch. It used to
/// return nothing and assign unconditionally, which let mode 2 walk a scene into a box whose
/// minimum image is not the only image — the state the cryo campaign found admitted at
/// half-edges of 8.000, 4.500 and 1.900 bohr against a table reaching 10.240.
///
/// The signature widened from `()` to `u32`. A caller that ignores the result is unaffected
/// in both C and wasm, so the two in-tree viewers keep working unchanged — but a caller that
/// WANTS to know now can, which is the point of a door that speaks.
#[no_mangle]
pub extern "C" fn holon_set_boundary(mode: u32) -> u32 {
    let mut s = sim();
    let b = match mode {
        0 => Boundary::Walls,
        2 => Boundary::Periodic,
        _ => Boundary::Open,
    };
    // EWALD-1: wrapping with the field on is served by the lattice sum; FIELD-1's refusal
    // here is retired with `field::FieldRefusal`.
    match s.set_boundary(b) {
        Ok(()) => 0,
        Err(r) => boundary_refusal_code(r),
    }
}

/// How far the force law reaches on the current scene, bohr — the radius the boundary door
/// compares against half the shortest edge before it admits a wrap. Exposed so a host can
/// show a refusal's own two numbers and compute the widening that would lift it.
#[no_mangle]
pub extern "C" fn holon_legality_radius() -> f64 {
    sim().legality_radius()
}

/// Half the box's shortest edge, bohr: the other side of the boundary door's inequality.
#[no_mangle]
pub extern "C" fn holon_half_min_edge() -> f64 {
    0.5 * sim().geom().min_edge()
}

/// Base code for a boundary-switch refusal, placed above the scale door's block so a host
/// can tell which door spoke.
pub const BOUNDARY_REFUSED: u32 = 100;

/// FIELD-1's refusals sit above [`BOUNDARY_REFUSED`]'s block.
/// FIELD-1's refusal code, kept for the page's switch table: since EWALD-1 the field has no
/// refusal (`field::FieldRefusal` is uninhabited) and this door always returns 0.
pub const FIELD_REFUSED: u32 = 200;

/// Enable (`on != 0`) or disable the embedding field (FIELD-1; the wrapping box served by
/// EWALD-1). Returns 0.
#[no_mangle]
pub extern "C" fn holon_set_field(on: u32) -> u32 {
    let mut s = sim();
    match s.set_field(on != 0, None) {
        Ok(()) => 0,
        Err(never) => match never {},
    }
}

/// The reciprocal-space wave-vectors the last force pass summed (0 in an open box).
#[no_mangle]
pub extern "C" fn holon_field_k_vectors() -> u64 {
    sim().field_work.k_vectors
}

#[no_mangle]
pub extern "C" fn holon_field_enabled() -> u32 {
    u32::from(sim().field.is_some())
}

#[no_mangle]
pub extern "C" fn holon_field_energy() -> f64 {
    sim().e_field
}

#[no_mangle]
pub extern "C" fn holon_field_charge(i: u32) -> f64 {
    let s = sim();
    if (i as usize) < s.n { s.charge[i as usize] } else { 0.0 }
}

#[no_mangle]
pub extern "C" fn holon_work_field() -> f64 {
    sim().work.field
}

#[no_mangle]
pub extern "C" fn holon_field_transitions() -> u64 {
    sim().field_work.transitions
}

/// Enable (`on != 0`, with the wall `a·exp(−b·r)`) or disable the seam (FIELD-3). The
/// switch is posted as a transition at the current positions.
pub const SEAM_REFUSED: u32 = 210;

/// Enable the seam with the wall `a·exp(−b·r)`, the penetration term `−p·exp(−c·r)` and the
/// dispersion `−c6/r⁶` (FIELD-3, FIELD-4), or disable it. Returns 0, or `SEAM_REFUSED + k`
/// for the named refusals.
#[no_mangle]
pub extern "C" fn holon_set_seam(on: u32, a: f64, b: f64, p: f64, c: f64, c6: f64, a_oh: f64, b_oh: f64, a_hh: f64, b_hh: f64, p_hh: f64, c_hh: f64, p_ct: f64, c_ct: f64, m_ct: u32, k_ct: u32, lambda_ct: f64, r_cut: f64) -> u32 {
    let ct_table_on = sim().seam.map_or(false, |m| m.ct_table_on);
    match sim().set_seam(if on != 0 { Some(seam::SeamModel { a, b, p, c, c6, a_oh, b_oh, a_hh, b_hh, p_hh, c_hh, p_ct, c_ct, m_ct: m_ct as u8, k_ct: k_ct as u8, lambda_ct, r_cut, ct_table_on }) } else { None }) {
        Ok(()) => 0,
        Err(seam::SeamRefusal::AcuityFrameSet) => SEAM_REFUSED + 1,
        Err(seam::SeamRefusal::FarSectorDeclared) => SEAM_REFUSED + 2,
        Err(seam::SeamRefusal::ManyBodySectorOn) => SEAM_REFUSED + 3,
    }
}

#[no_mangle]
pub extern "C" fn holon_seam_enabled() -> u32 {
    u32::from(sim().seam.is_some())
}

#[no_mangle]
pub extern "C" fn holon_seam_energy() -> f64 {
    sim().e_seam
}

#[no_mangle]
pub extern "C" fn holon_work_seam() -> f64 {
    sim().work.seam
}

#[no_mangle]
pub extern "C" fn holon_seam_pairs_dropped() -> u64 {
    sim().seam_work.pairs_dropped
}

#[no_mangle]
pub extern "C" fn holon_seam_triples_dropped() -> u64 {
    sim().seam_work.triples_dropped
}

#[no_mangle]
pub extern "C" fn holon_seam_units() -> u64 {
    sim().seam_work.units
}

// ---------------------------------------------------- the channel ledger's door (WB-9.1)
//
// `channel.rs` is a RECORD — the six things two closed wholes do to each other, each with
// its kind, its derived rate and the rows that carry it — and `Sim::channel_standing`
// reads that record against the running scene. Neither was reachable from a host, so the
// page could name the channels only by retyping them, which is how a page's copy of a
// record starts disagreeing with the record.
//
// FIVE DOORS, and the shape of each is forced by what an honest answer is:
//
//   `holon_channel_count`  how many rows the ledger has, so a host walks the record rather
//                          than a number somebody typed beside it.
//   `holon_channel_plain`  a POINTER to the channel's plain name as a NUL-terminated C
//   `holon_channel_kind`   string in this module's static memory, and likewise its kind.
//                          Strings do not cross the wasm ABI as values; a code plus a
//                          lookup table on the page would put the words in two places, and
//                          the words are exactly what the page must not be free to invent.
//   `holon_channel_reach`  how far the channel reaches in THIS scene, bohr — `+inf` for the
//                          whole scene, `NaN` where the engine has no row for it.
//   `holon_channel_value`  the channel's OWN number, and only where the ledger has one.
//
// THE VALUE DOOR IS THE ONE WITH A RULE IN IT. `Row::carries` says, per row, which
// channels are inside that row's number and whether the row IS the channel (`Whole`) or
// merely contains it (`Folded`). A folded row's number is a bound on the channel and never
// its value, and a row carrying several channels wholly — the seam row carries exchange,
// dispersion and charge transfer that way — is not any one of their numbers either. So a
// channel is SERVED here only by a row that carries it, wholly, ALONE; every other channel
// returns NaN and the host is expected to say "not served" rather than draw a number that
// is really some other channel's energy. Today that serves presence (`e_field`) and
// attunement (`e_far`) and nothing else, and that is a fact about the engine's sectors, not
// a limitation of this door.
//
// `tests/channel_door.rs` gates all five, including the two static name tables against
// `CHANNELS` itself, so a name changed in the record and not here fails natively.

/// The plain names, NUL-terminated for the pointer door, in `CHANNELS` order. Held beside
/// the record rather than derived from it because `&'static str` is not NUL-terminated and
/// a wasm host reading past the end of one name would read the next; gated field-for-field
/// against `CHANNELS[i].plain` in `tests/channel_door.rs`.
static CHANNEL_PLAIN_C: [&str; channel::CHANNELS.len()] = [
    "presence\0",
    "accommodation\0",
    "attunement\0",
    "concert\0",
    "refusal\0",
    "sharing\0",
];

/// The kind each channel changes about the thing it acts on, NUL-terminated, in `CHANNELS`
/// order. Identity appears twice because it is the only kind with an edge and the edge has
/// two sides (`channel.rs`; CIRISOntology `PHILOLOGY_BACKPASS.md` Backpass V §1).
static CHANNEL_KIND_C: [&str; channel::CHANNELS.len()] = [
    "Circumstances\0",
    "Structure\0",
    "Process\0",
    "Rules\0",
    "Identity\0",
    "Identity\0",
];

/// How many channels the ledger carries.
#[no_mangle]
pub extern "C" fn holon_channel_count() -> u32 {
    channel::CHANNELS.len() as u32
}

/// A pointer to the channel's plain name, NUL-terminated; null for an index off the end.
#[no_mangle]
pub extern "C" fn holon_channel_plain(i: u32) -> *const u8 {
    match CHANNEL_PLAIN_C.get(i as usize) {
        Some(s) => s.as_ptr(),
        None => core::ptr::null(),
    }
}

/// A pointer to the channel's kind, NUL-terminated; null for an index off the end.
#[no_mangle]
pub extern "C" fn holon_channel_kind(i: u32) -> *const u8 {
    match CHANNEL_KIND_C.get(i as usize) {
        Some(s) => s.as_ptr(),
        None => core::ptr::null(),
    }
}

/// How far this channel reaches in the CURRENT scene, bohr: a radius where a sector set
/// one, `f64::INFINITY` where the sum runs over the whole scene, and `NaN` where this
/// engine has no row for the channel at all (`channel::Reach::Absent` — induction's state
/// today, FIELD-2 being named and not built). NaN for an index off the end.
#[no_mangle]
pub extern "C" fn holon_channel_reach(i: u32) -> f64 {
    let s = sim();
    match s.channel_standing().get(i as usize).map(|st| st.reach) {
        Some(channel::Reach::Radius { r, .. }) => r,
        Some(channel::Reach::Scene) => f64::INFINITY,
        Some(channel::Reach::Absent) | None => f64::NAN,
    }
}

/// The channel's OWN energy in the current scene, hartree — the sum of the ledger rows
/// that carry THIS channel wholly and carry nothing else. `NaN` where no row does, which
/// is the honest reading for a channel the engine holds only folded into a row with
/// others: a folded number is a bound, never the channel's value, and the seam row is
/// three channels' numbers added together rather than any one of them. A host renders the
/// NaN as "not served"; it must not render it as zero.
#[no_mangle]
pub extern "C" fn holon_channel_value(i: u32) -> f64 {
    use channel::{Carriage, Row};
    let s = sim();
    let standing = s.channel_standing();
    let Some(st) = standing.get(i as usize) else { return f64::NAN };
    let id = st.channel.id;
    let mut served = false;
    let mut total = 0.0;
    for r in Row::ALL.iter() {
        let carried = r.carries();
        if carried.len() == 1 && carried[0].0 == id && carried[0].1 == Carriage::Whole {
            served = true;
            total += s.row(*r);
        }
    }
    if served {
        total
    } else {
        f64::NAN
    }
}

/// The unit an atom belongs to (its oxygen's index), or `u32::MAX` for a free atom.
#[no_mangle]
pub extern "C" fn holon_unit_of(i: u32) -> u32 {
    let s = sim();
    if (i as usize) < s.n { s.unit_of[i as usize] } else { u32::MAX }
}

/// The refusal's own code, offset above [`BOUNDARY_REFUSED`].
pub fn boundary_refusal_code(r: sim::BoundaryRefusal) -> u32 {
    BOUNDARY_REFUSED
        + match r {
            sim::BoundaryRefusal::BreaksPeriodicImages { .. } => 1,
        }
}

#[no_mangle]
pub extern "C" fn holon_width() -> f64 {
    sim().width
}

#[no_mangle]
pub extern "C" fn holon_height() -> f64 {
    sim().height
}

#[no_mangle]
pub extern "C" fn holon_depth() -> f64 {
    sim().depth
}

#[no_mangle]
pub extern "C" fn holon_wall_inset() -> f64 {
    sim().wall_inset
}

#[no_mangle]
pub extern "C" fn holon_atom_count() -> u32 {
    sim().n as u32
}

#[no_mangle]
pub extern "C" fn holon_atom_x(i: u32) -> f64 {
    let s = sim();
    let i = i as usize;
    if i < s.n {
        s.atoms[i].x
    } else {
        0.0
    }
}

#[no_mangle]
pub extern "C" fn holon_atom_y(i: u32) -> f64 {
    let s = sim();
    let i = i as usize;
    if i < s.n {
        s.atoms[i].y
    } else {
        0.0
    }
}

/// The third component. Every 2D host can ignore it: in a [`sim::Dims::Two`] scene it
/// reads `depth / 2` for every atom, forever, because nothing can move an atom off the
/// mid-plane (see `sim.rs`'s header).
#[no_mangle]
pub extern "C" fn holon_atom_z(i: u32) -> f64 {
    let s = sim();
    let i = i as usize;
    if i < s.n {
        s.atoms[i].z
    } else {
        0.0
    }
}

#[no_mangle]
pub extern "C" fn holon_atom_speed(i: u32) -> f64 {
    let s = sim();
    let i = i as usize;
    if i < s.n {
        let a = &s.atoms[i];
        (a.vx * a.vx + a.vy * a.vy + a.vz * a.vz).sqrt()
    } else {
        0.0
    }
}

/// The atomic number (nuclear charge Z) of atom `i`.
#[no_mangle]
pub extern "C" fn holon_atom_species_z(i: u32) -> u32 {
    let s = sim();
    let i = i as usize;
    if i < s.n {
        s.atoms[i].species.z
    } else {
        1
    }
}

/// Set the species of atom `i` by nuclear charge Z.
#[no_mangle]
pub extern "C" fn holon_set_atom_species(i: u32, z: u32) -> u32 {
    let Some(sp) = holon_chem::elements::by_z(z) else {
        return 0;
    };
    u32::from(sim().set_species(i as usize, sp))
}

#[no_mangle]
pub extern "C" fn holon_set_velocity(i: u32, vx: f64, vy: f64) {
    sim().set_velocity(i as usize, vx, vy);
}

#[no_mangle]
pub extern "C" fn holon_set_velocity_3d(i: u32, vx: f64, vy: f64, vz: f64) {
    sim().set_velocity_3d(i as usize, vx, vy, vz);
}

#[no_mangle]
pub extern "C" fn holon_set_position(i: u32, x: f64, y: f64) {
    sim().set_position(i as usize, x, y);
}

#[no_mangle]
pub extern "C" fn holon_set_position_3d(i: u32, x: f64, y: f64, z: f64) {
    sim().set_position_3d(i as usize, x, y, z);
}

// ------------------------------------------------------------------ dimensionality
//
// A MODE, not a second physics. The integrator carries three components either way;
// this says how many the scene moves in, and it is read by exactly two things (the
// equipartition denominator and the opening scene). See `sim.rs`'s header.

/// 0 = the mid-plane (2D, the default and what the canvas shell draws), 1 = the full
/// box. Takes effect at the next `holon_reset`, which is what places the atoms.
#[no_mangle]
pub extern "C" fn holon_set_dims(three: u32) {
    let mut s = sim();
    s.dims = if three == 0 {
        sim::Dims::Two
    } else {
        sim::Dims::Three
    };
}

#[no_mangle]
pub extern "C" fn holon_dims() -> u32 {
    match sim().dims {
        sim::Dims::Two => 2,
        sim::Dims::Three => 3,
    }
}

// ------------------------------------------------------------------ pairs and bonds

#[no_mangle]
pub extern "C" fn holon_pair_count() -> u32 {
    sim().pair_count as u32
}

#[no_mangle]
pub extern "C" fn holon_pair_i(k: u32) -> u32 {
    let s = sim();
    let k = k as usize;
    if k < s.pair_count {
        s.pairs[k].i as u32
    } else {
        0
    }
}

#[no_mangle]
pub extern "C" fn holon_pair_j(k: u32) -> u32 {
    let s = sim();
    let k = k as usize;
    if k < s.pair_count {
        s.pairs[k].j as u32
    } else {
        0
    }
}

#[no_mangle]
pub extern "C" fn holon_pair_r(k: u32) -> f64 {
    let s = sim();
    let k = k as usize;
    if k < s.pair_count {
        s.pairs[k].r
    } else {
        0.0
    }
}

#[no_mangle]
pub extern "C" fn holon_pair_e_rel(k: u32) -> f64 {
    let s = sim();
    let k = k as usize;
    if k < s.pair_count {
        s.pairs[k].e_rel
    } else {
        0.0
    }
}

#[no_mangle]
pub extern "C" fn holon_pair_r_outer(k: u32) -> f64 {
    let s = sim();
    let k = k as usize;
    if k < s.pair_count {
        s.pairs[k].r_outer
    } else {
        0.0
    }
}

#[no_mangle]
pub extern "C" fn holon_pair_bonded(k: u32) -> u32 {
    let s = sim();
    let k = k as usize;
    if k < s.pair_count {
        u32::from(s.pairs[k].bonded)
    } else {
        0
    }
}

#[no_mangle]
pub extern "C" fn holon_bonded_count() -> u32 {
    sim().bonded_count() as u32
}

/// Number of CLUSTERS: connected components (size >= 2) of the bonded-pair graph.
/// The headline object — `holon_bonded_count` counts edges of this graph, and on a
/// collapsed droplet the edge count is C(n,2) while the cluster count is 1. See
/// [`Sim::cluster_count`] for why both are true and only one belongs in a headline.
#[no_mangle]
pub extern "C" fn holon_cluster_count() -> u32 {
    sim().cluster_count().0 as u32
}

/// Number of atoms that belong to some cluster (the rest are free atoms).
#[no_mangle]
pub extern "C" fn holon_cluster_atoms() -> u32 {
    sim().cluster_count().1 as u32
}

// ------------------------------------------------------------------ THE LEDGER
//
// One reader per term. The viewer prints them separately because a single combined
// number cannot say which conservation law moved.

#[no_mangle]
pub extern "C" fn holon_e_kin() -> f64 {
    sim().e_kin
}

#[no_mangle]
pub extern "C" fn holon_e_pair() -> f64 {
    sim().e_pair
}

/// The many-body sector. Its own reader, never folded into `E_pair`: a combined number
/// could not say which sector moved.
#[no_mangle]
pub extern "C" fn holon_e_three() -> f64 {
    sim().e_three
}

// ------------------------------------------------------------------ gravity (WB-2.4)
//
// One field, silent at the bottom and sovereign at the top. It enters through the same
// external-acceleration array the walls and the hand write to, so its impulse is already
// in the momentum ledger and its energy is a potential term rather than a work receipt.

/// One G in atomic units, so a host can name the field rather than carry its own
/// conversion. `9.80665 * t_au^2 / a_0`, about 1.08e-22 bohr/au^2.
#[no_mangle]
pub extern "C" fn holon_g_earth() -> f64 {
    sim::G_EARTH_AU
}

/// Set the uniform downward field, atomic units. Returns 1 on success, or
/// `GRAVITY_REFUSED + n` naming the reason.
///
/// The caller passes ATOMIC UNITS, not multiples of g, because a scalar named "1.0" that
/// means one Earth gravity in one call and one bohr/au^2 in another is the ambiguity that
/// makes unit bugs invisible. Multiply `holon_g_earth()` by the number of G you want.
#[no_mangle]
pub extern "C" fn holon_set_gravity(g_au: f64) -> u32 {
    match sim().set_gravity(g_au) {
        Ok(()) => TABLE_OK,
        Err(r) => gravity_refusal_code(r),
    }
}

/// WB-2.4c — set the field as a WORLD-FRAME VECTOR, atomic units. Straight down at one G
/// is `(0, -holon_g_earth(), 0)`.
///
/// The door the tilted bucket needs: the shell holds this vector pointing world-down and
/// rotates the BOX around it, so the field's direction in box coordinates changes and the
/// water sloshes. Same ledger discipline as the scalar door and not a second
/// implementation of it -- that one delegates here.
///
/// Returns 1, or `GRAVITY_REFUSED + n`. A wrapping box refuses any nonzero field.
#[no_mangle]
pub extern "C" fn holon_set_gravity_vec(gx: f64, gy: f64, gz: f64) -> u32 {
    match sim().set_gravity_vec(gx, gy, gz) {
        Ok(()) => TABLE_OK,
        Err(r) => gravity_refusal_code(r),
    }
}

/// The field vector's x component, atomic units.
#[no_mangle]
pub extern "C" fn holon_gravity_x() -> f64 {
    sim().gravity_vec().0
}

/// The field vector's y component, atomic units. Negative is down.
#[no_mangle]
pub extern "C" fn holon_gravity_y() -> f64 {
    sim().gravity_vec().1
}

/// The field vector's z component, atomic units.
#[no_mangle]
pub extern "C" fn holon_gravity_z() -> f64 {
    sim().gravity_vec().2
}

/// WB-2.2's door, as the FSD actually specifies it: THE CONTROL IS THE BOX.
/// The page compresses or expands the world by a factor; pressure is the READOUT,
/// not a setpoint — no controller chases a target for you, and the work the hand
/// does on the box is posted to the ledger's hand column like any other push.
/// Atom positions scale affinely with the box (the standard volume move), so
/// nothing ends up outside the walls and relative geometry is preserved; the
/// energy change the move causes is measured directly (before/after) and
/// ledgered, so the energy gate stays a gate. Returns [`TABLE_OK`], or a refusal
/// above [`SCALE_REFUSED`]: a factor that is not a positive finite number, or one
/// that would collapse the box below the wall inset, is refused by name.
#[no_mangle]
pub extern "C" fn holon_box_scale(factor: f64) -> u32 {
    match sim().scale_box(factor) {
        Ok(()) => TABLE_OK,
        Err(r) => scale_refusal_code(r),
    }
}

/// The internal-virial pressure readout for the panel: `(2 E_kin − W_virial) / (d·V)`
/// as `Sim::pressure` defines it. Read `holon_pressure_defined` first — under walls
/// the container carries flux the virial does not see, and the number is not a
/// pressure there.
#[no_mangle]
pub extern "C" fn holon_pressure() -> f64 {
    sim().pressure()
}

/// Whether [`holon_pressure`] is a pressure (periodic box) rather than a walled
/// box's incomplete reading.
#[no_mangle]
pub extern "C" fn holon_pressure_defined() -> u32 {
    u32::from(sim().pressure_defined())
}

/// Base code for a box-scale refusal.
pub const SCALE_REFUSED: u32 = 90;

/// The refusal's own code, offset above [`SCALE_REFUSED`].
pub fn scale_refusal_code(r: crate::barostat::ScaleRefusal) -> u32 {
    use crate::barostat::ScaleRefusal as R;
    SCALE_REFUSED
        + match r {
            R::BadFactor => 1,
            R::CollapsesBox => 2,
            R::BreaksPeriodicImages => 3,
        }
}

/// Base code for a gravity refusal, placed above the trimer door's block so a host can
/// tell which door spoke.
pub const GRAVITY_REFUSED: u32 = 80;

/// The refusal's own code, offset above [`GRAVITY_REFUSED`].
pub fn gravity_refusal_code(r: sim::GravityRefusal) -> u32 {
    GRAVITY_REFUSED
        + match r {
            sim::GravityRefusal::PeriodicBox => 0,
        }
}

/// The field's MAGNITUDE, atomic units. Zero when there is none.
///
/// A magnitude since WB-2.4c, not the old signed scalar: with a vector field there is no
/// privileged axis, and a host that wants the direction reads `holon_gravity_x/y/z`.
#[no_mangle]
pub extern "C" fn holon_gravity() -> f64 {
    sim().gravity()
}

/// The field's potential energy, hartree. A term in `holon_energy`, never in `holon_w_ext`
/// -- a uniform field is conservative and does no external work.
#[no_mangle]
pub extern "C" fn holon_e_grav() -> f64 {
    sim().e_grav
}

/// Would this scene accept a field at all? 1 yes, 0 refused (a periodic box has no bottom).
///
/// Lets a caller render the fence BEFORE offering the control, rather than offering it and
/// reporting a refusal after the click.
///
/// REACHABILITY — and this paragraph said the OPPOSITE until WB-2.2 landed, which is why
/// it now carries its own history. When gravity shipped, `holon_set_boundary` exposed only
/// `Walls` (0) and `Open` (anything else), `Boundary::Periodic` had no ABI value at all,
/// and this doc correctly told browser shells NOT to advertise the refusal as a live fence
/// because from there it was a constant. Boundary mode 2 now reaches `Periodic`, so the
/// zero branch IS browser-reachable and a shell SHOULD render it live.
///
/// An absence-justified caveat that outlives its absence is a lie no compiler can catch,
/// and this one survived two commits past its expiry. That is the argument for keeping the
/// history in the doc rather than silently rewriting it.
#[no_mangle]
pub extern "C" fn holon_gravity_available() -> u32 {
    u32::from(!sim().boundary.wraps())
}

#[no_mangle]
pub extern "C" fn holon_e_wall() -> f64 {
    sim().e_wall
}

#[no_mangle]
pub extern "C" fn holon_e_spring() -> f64 {
    sim().e_spring
}

#[no_mangle]
pub extern "C" fn holon_w_ext() -> f64 {
    sim().w_ext
}

#[no_mangle]
pub extern "C" fn holon_energy() -> f64 {
    sim().energy()
}

/// `E - W_ext`: the quantity that must not move.
#[no_mangle]
pub extern "C" fn holon_ledger() -> f64 {
    sim().ledger()
}

#[no_mangle]
pub extern "C" fn holon_ledger_origin() -> f64 {
    sim().l0
}

#[no_mangle]
pub extern "C" fn holon_drift() -> f64 {
    sim().drift()
}

#[no_mangle]
pub extern "C" fn holon_drift_peak() -> f64 {
    sim().drift_peak
}

#[no_mangle]
pub extern "C" fn holon_drift_bound() -> f64 {
    sim().drift_bound()
}

#[no_mangle]
pub extern "C" fn holon_energy_gate() -> u32 {
    u32::from(sim().energy_gate())
}

// --- momentum, gated separately: one gate per conservation law, never combined ---

#[no_mangle]
pub extern "C" fn holon_momentum_x() -> f64 {
    sim().momentum().0
}

#[no_mangle]
pub extern "C" fn holon_momentum_y() -> f64 {
    sim().momentum().1
}

#[no_mangle]
pub extern "C" fn holon_momentum_z() -> f64 {
    sim().momentum().2
}

#[no_mangle]
pub extern "C" fn holon_momentum_residual() -> f64 {
    sim().momentum_residual()
}

#[no_mangle]
pub extern "C" fn holon_momentum_residual_peak() -> f64 {
    sim().momentum_residual_peak
}

#[no_mangle]
pub extern "C" fn holon_momentum_bound() -> f64 {
    sim().momentum_bound()
}

#[no_mangle]
pub extern "C" fn holon_momentum_gate() -> u32 {
    u32::from(sim().momentum_gate())
}

#[no_mangle]
pub extern "C" fn holon_time() -> f64 {
    sim().time
}

#[no_mangle]
pub extern "C" fn holon_steps() -> f64 {
    sim().steps as f64
}

#[no_mangle]
pub extern "C" fn holon_temperature() -> f64 {
    sim().temperature()
}

// ------------------------------------------------------------------ the hand

/// Index of the atom nearest to `(x, y)` within `radius`, or -1.
#[no_mangle]
pub extern "C" fn holon_nearest_atom(x: f64, y: f64, radius: f64) -> i32 {
    let s = sim();
    let mut best = -1i32;
    let mut best_d2 = radius * radius;
    for i in 0..s.n {
        let dx = s.atoms[i].x - x;
        let dy = s.atoms[i].y - y;
        let d2 = dx * dx + dy * dy;
        if d2 <= best_d2 {
            best_d2 = d2;
            best = i as i32;
        }
    }
    best
}

#[no_mangle]
pub extern "C" fn holon_grab(i: u32) {
    sim().grab(i as usize);
}

#[no_mangle]
pub extern "C" fn holon_move_anchor(x: f64, y: f64) {
    sim().move_anchor(x, y);
}

#[no_mangle]
pub extern "C" fn holon_move_anchor_3d(x: f64, y: f64, z: f64) {
    sim().move_anchor_3d(x, y, z);
}

#[no_mangle]
pub extern "C" fn holon_release() {
    sim().release();
}

#[no_mangle]
pub extern "C" fn holon_grabbed() -> i32 {
    match sim().grabbed {
        Some(i) => i as i32,
        None => -1,
    }
}

#[no_mangle]
pub extern "C" fn holon_anchor_x() -> f64 {
    sim().anchor.0
}

#[no_mangle]
pub extern "C" fn holon_anchor_y() -> f64 {
    sim().anchor.1
}

#[no_mangle]
pub extern "C" fn holon_anchor_z() -> f64 {
    sim().anchor.2
}

// ------------------------------------------------------------------ thermostat

/// Weak Berendsen thermostat. OFF by default; the default scene is pure NVE, and the
/// energy it moves is posted to `w_ext` so the ledger closes with it on too.
#[no_mangle]
pub extern "C" fn holon_set_thermostat(on: u32, target_kelvin: f64) {
    let mut s = sim();
    s.thermostat_on = on != 0;
    if target_kelvin.is_finite() && target_kelvin >= 0.0 {
        s.target_temperature = target_kelvin;
    }
}

#[no_mangle]
pub extern "C" fn holon_thermostat_on() -> u32 {
    u32::from(sim().thermostat_on)
}

// ------------------------------------------------------------------ the holon census
//
// The recursive architecture, priced. Micro holons (atoms) cost the entire O(N^2) force
// loop; composite holons (molecules) cost a pass over pairs at grain boundaries only;
// candidate closures ride the force loop on numbers already in hand.

#[no_mangle]
pub extern "C" fn holon_census_atoms() -> u32 {
    sim().holons.census.atoms as u32
}

#[no_mangle]
pub extern "C" fn holon_census_molecules() -> u32 {
    sim().holons.census.molecules as u32
}

#[no_mangle]
pub extern "C" fn holon_census_candidates() -> u32 {
    sim().holons.census.candidate_evaluations as u32
}

#[no_mangle]
pub extern "C" fn holon_census_global_views() -> u32 {
    sim().holons.census.global_views as u32
}

#[no_mangle]
pub extern "C" fn holon_census_formations() -> f64 {
    sim().holons.census.formations as f64
}

#[no_mangle]
pub extern "C" fn holon_census_dissolutions() -> f64 {
    sim().holons.census.dissolutions as f64
}

/// Candidates that were BOUND by energy but refused a row because their measured closure
/// defect was too large. The number that says how often boundness and closure disagree.
#[no_mangle]
pub extern "C" fn holon_census_closure_rejections() -> f64 {
    sim().holons.census.closure_rejections as f64
}

/// Turn the composite layer off, so its frame cost can be MEASURED by difference rather
/// than asserted.
#[no_mangle]
pub extern "C" fn holon_set_census_enabled(on: u32) {
    sim().holons.enabled = on != 0;
}

#[no_mangle]
pub extern "C" fn holon_census_enabled() -> u32 {
    u32::from(sim().holons.enabled)
}

/// Total bond-sector energy across live rows. A VIEW of energy the global ledger already
/// holds — adding it to the global total would be double counting.
#[no_mangle]
pub extern "C" fn holon_bond_sector_energy() -> f64 {
    sim().holons.bond_sector_energy()
}

// --- individual composite rows: {members, ledger, formed_at, kind} ---

/// Number of LIVE rows. Row indices below are dense over live rows only.
#[no_mangle]
pub extern "C" fn holon_row_count() -> u32 {
    sim().holons.molecule_count() as u32
}

fn nth_live(s: &sim::Sim, k: usize) -> Option<holon::HolonRow> {
    s.holons.rows.iter().filter(|r| r.alive).nth(k).copied()
}

#[no_mangle]
pub extern "C" fn holon_row_member(k: u32, which: u32) -> u32 {
    let s = sim();
    match nth_live(&s, k as usize) {
        Some(r) if (which as usize) < r.member_count as usize => r.members[which as usize] as u32,
        _ => 0,
    }
}

#[no_mangle]
pub extern "C" fn holon_row_member_count(k: u32) -> u32 {
    let s = sim();
    nth_live(&s, k as usize).map_or(0, |r| r.member_count as u32)
}

/// 0 = Molecule. Extensible for SELECTOR-1 subsystem rows — see `holon.rs` on why an
/// extensible kind is schema compatibility and NOT lawful extension.
#[no_mangle]
pub extern "C" fn holon_row_kind(k: u32) -> u32 {
    let s = sim();
    match nth_live(&s, k as usize).map(|r| r.kind) {
        Some(holon::HolonKind::Molecule) => 0,
        None => u32::MAX,
    }
}

#[no_mangle]
pub extern "C" fn holon_row_e_bond(k: u32) -> f64 {
    let s = sim();
    nth_live(&s, k as usize).map_or(0.0, |r| r.e_bond)
}

#[no_mangle]
pub extern "C" fn holon_row_formed_at_time(k: u32) -> f64 {
    let s = sim();
    nth_live(&s, k as usize).map_or(0.0, |r| r.formed_at_time)
}

#[no_mangle]
pub extern "C" fn holon_row_formed_at_frame(k: u32) -> f64 {
    let s = sim();
    nth_live(&s, k as usize).map_or(0.0, |r| r.formed_at_frame as f64)
}

/// The row's measured one-step closure defect, as a fraction of the well depth.
#[no_mangle]
pub extern "C" fn holon_row_closure_defect(k: u32) -> f64 {
    let s = sim();
    nth_live(&s, k as usize).map_or(0.0, |r| r.closure_defect)
}

#[no_mangle]
pub extern "C" fn holon_row_closure_defect_at_formation(k: u32) -> f64 {
    let s = sim();
    nth_live(&s, k as usize).map_or(0.0, |r| r.closure_defect_at_formation)
}

#[no_mangle]
pub extern "C" fn holon_frame() -> f64 {
    sim().frame as f64
}

// ================================================================== the pair-table bank
//
// MIXTURES-1's engine product, exposed. Everything above that reads "the table" is the
// SINGLE-CURVE view — correct for a pure scene and a display convenience in a mixed one.
// These read the bank itself: which species the scene holds, which curve serves which
// pair, and what each curve says about where it came from.
//
// The host displays the strings (producer, grid rule); the engine holds the parts a gate
// acts on. See `bank.rs` for why the split falls there.

/// How many distinct species the bank can hold before it REFUSES a new one.
#[no_mangle]
pub extern "C" fn holon_bank_max_species() -> u32 {
    bank::MAX_SPECIES as u32
}

/// How many slots the bank has, which is the unordered pairs over `max_species`.
#[no_mangle]
pub extern "C" fn holon_bank_slot_count() -> u32 {
    bank::MAX_TABLES as u32
}

/// The page's declared load budget, seconds. A horizon the host can raise, never a cap.
#[no_mangle]
pub extern "C" fn holon_bank_browser_budget_seconds() -> f64 {
    bank::browser_budget_seconds()
}

/// The knot count the split is priced at and the page solves at (`bank::BROWSER_KNOTS`).
#[no_mangle]
pub extern "C" fn holon_bank_browser_knots() -> u32 {
    bank::BROWSER_KNOTS as u32
}

/// Declare the page's load budget, seconds of main thread a curve may cost at load.
/// The split (`holon_bank_pair_is_heavy`) is enforced against THIS number, so it is the
/// host's declaration and not a constant the engine keeps; `s <= 0` restores the default.
#[no_mangle]
pub extern "C" fn holon_bank_set_browser_budget_seconds(s: f64) {
    bank::set_browser_budget_seconds(if s > 0.0 { Some(s) } else { None })
}

/// Predicted seconds to solve a pair's curve at load, from the measured cost model
/// (`bank::BROWSER_COST_PROVENANCE`). The page compares this against its budget.
#[no_mangle]
pub extern "C" fn holon_bank_pair_predicted_seconds(za: u32, zb: u32) -> f64 {
    let (Some(a), Some(b)) = (
        holon_chem::elements::by_z(za),
        holon_chem::elements::by_z(zb),
    ) else {
        return f64::NAN;
    };
    let f = holon_chem::pair::automatic_route(a, b);
    bank::predicted_load_seconds(f.n_orb() as u64, f.n_det() as u64)
}

/// The basis-function count a pair's solve would carry.
#[no_mangle]
pub extern "C" fn holon_bank_pair_n_basis(za: u32, zb: u32) -> u32 {
    let (Some(a), Some(b)) = (
        holon_chem::elements::by_z(za),
        holon_chem::elements::by_z(zb),
    ) else {
        return 0;
    };
    (a.n_basis() + b.n_basis()) as u32
}

/// Whether a pair's predicted load cost exceeds the page's budget. `1` = must be shipped.
#[no_mangle]
pub extern "C" fn holon_bank_pair_is_heavy(za: u32, zb: u32) -> u32 {
    let (Some(a), Some(b)) = (
        holon_chem::elements::by_z(za),
        holon_chem::elements::by_z(zb),
    ) else {
        return 0;
    };
    let f = holon_chem::pair::automatic_route(a, b);
    let prov = bank::TableProvenance {
        n_det: f.n_det() as u64,
        n_basis: f.n_orb() as u64,
        ..bank::TableProvenance::UNKNOWN
    };
    u32::from(prov.is_heavy())
}

#[no_mangle]
pub extern "C" fn holon_bank_species_count() -> u32 {
    sim().bank.species_count() as u32
}

#[no_mangle]
pub extern "C" fn holon_bank_species_z(i: u32) -> u32 {
    sim().bank.species_z(i as usize)
}

/// Register a species with the bank. `1` on success, `0` if the bank is full or `z` is not
/// an element this engine knows.
#[no_mangle]
pub extern "C" fn holon_bank_register(z: u32) -> u32 {
    if holon_chem::elements::by_z(z).is_none() {
        return 0;
    }
    u32::from(sim().bank.register(z).is_some())
}

/// Forget every curve and return every atom to hydrogen.
///
/// Both halves, because the bank half alone leaves atoms carrying species the bank has
/// just forgotten and the scene stops dead — correctly, but for a reason a host would have
/// to go looking for. See `Sim::clear_bank`.
#[no_mangle]
pub extern "C" fn holon_bank_clear() {
    sim().clear_bank();
}

/// The slot serving the pair `(za, zb)`, or `-1` if either species is unregistered.
#[no_mangle]
pub extern "C" fn holon_bank_slot(za: u32, zb: u32) -> i32 {
    sim()
        .bank
        .slot_of_z(za, zb)
        .map_or(-1, |s| s as i32)
}

#[no_mangle]
pub extern "C" fn holon_bank_filled(slot: u32) -> u32 {
    let s = sim();
    let slot = slot as usize;
    u32::from(slot < bank::MAX_TABLES && s.bank.is_filled(slot))
}

#[no_mangle]
pub extern "C" fn holon_bank_filled_count() -> u32 {
    sim().bank.filled_count() as u32
}

/// Whether every pair the scene contains has a curve to be evaluated on. The bank's
/// version of `holon_table_status() == 1`, and what `holon_step_frame` now gates on.
#[no_mangle]
pub extern "C" fn holon_pairs_ready() -> u32 {
    u32::from(sim().pairs_ready())
}

/// Solve a pair's curve IN THE BROWSER and bank it.
///
/// Refuses a pair whose predicted load cost exceeds the page's declared budget
/// (`holon_bank_pair_is_heavy`) — that is the split, and it is enforced here rather than
/// left to the host to remember; a heavy curve's route is to be SHIPPED with provenance
/// through `holon_table_begin/knot/finish`, never solved on a main thread at load. Returns `LoadStatus` (1 = Ok),
/// `BANK_FULL`, `GENERATOR_REFUSED`, or a `PROVENANCE_REFUSED` code.
#[no_mangle]
pub extern "C" fn holon_bank_generate_pair(za: u32, zb: u32, knots: u32) -> u32 {
    let (Some(a), Some(b)) = (
        holon_chem::elements::by_z(za),
        holon_chem::elements::by_z(zb),
    ) else {
        return GENERATOR_REFUSED;
    };
    // Ask before spending. `generate_pair_table` refuses an infeasible pair by panicking,
    // which in a browser is a trap with no message a user can act on; the host gets a code
    // instead, and the ABI never reaches the assert.
    if !holon_chem::pair::automatic_route(a, b).exists() {
        return CURVE_INFEASIBLE;
    }
    // The split, checked BEFORE the solve rather than after it. `load_pair_table` would
    // refuse a heavy curve too, but only once it had been computed — which for Cl2 is a
    // minute and a half of a browser's main thread spent on a curve that is then thrown
    // away.
    if holon_bank_pair_is_heavy(za, zb) == 1 {
        return refusal_code(bank::Refusal::SplitViolated);
    }
    let pt = holon_chem::pair::generate_pair_table(a, b, knots as usize);
    load_pair_table(&mut sim(), &pt, bank::Host::Browser)
}

/// Which route a pair's curve would take, without computing it: `0` infeasible,
/// `1` determinant/FCI, `2` MPS/DMRG.
///
/// Lets a viewer grey out a species pair it cannot have rather than offering it and
/// hanging. The determinant count behind the answer is `holon_bank_pair_n_det`.
#[no_mangle]
pub extern "C" fn holon_bank_pair_route(za: u32, zb: u32) -> u32 {
    let (Some(a), Some(b)) = (
        holon_chem::elements::by_z(za),
        holon_chem::elements::by_z(zb),
    ) else {
        return 0;
    };
    match holon_chem::pair::automatic_route(a, b) {
        holon_chem::pair::AutomaticRoute::NoneAvailable { .. } => 0,
        holon_chem::pair::AutomaticRoute::Determinant { .. } => 1,
        holon_chem::pair::AutomaticRoute::Mps { .. } => 2,
    }
}

/// The determinant count a pair's solve would face. `f64` because it can exceed `u32` —
/// Na2 is 1.0e9.
#[no_mangle]
pub extern "C" fn holon_bank_pair_n_det(za: u32, zb: u32) -> f64 {
    let (Some(a), Some(b)) = (
        holon_chem::elements::by_z(za),
        holon_chem::elements::by_z(zb),
    ) else {
        return 0.0;
    };
    holon_chem::pair::automatic_route(a, b).n_det() as f64
}

// ---- pushing a SHIPPED table into a slot -------------------------------------------
//
// Same three-call shape as the legacy `holon_table_begin/knot/finish`, with the slot named
// and the provenance mandatory. There is no way to push a shipped curve without saying
// what produced it: `finish` takes the route, the determinant count and the uncertainty,
// and refuses the lot if they do not add up.

#[no_mangle]
pub extern "C" fn holon_bank_table_begin(slot: u32, count: u32) -> u32 {
    let mut s = sim();
    let slot = slot as usize;
    if slot >= bank::MAX_TABLES {
        return 0;
    }
    u32::from(s.bank.table_slot_mut(slot).begin(count as usize))
}

#[no_mangle]
pub extern "C" fn holon_bank_table_knot(slot: u32, index: u32, r: f64, e: f64, f: f64) -> u32 {
    let mut s = sim();
    let slot = slot as usize;
    if slot >= bank::MAX_TABLES {
        return 0;
    }
    u32::from(s.bank.table_slot_mut(slot).knot(index as usize, r, e, f))
}

#[no_mangle]
pub extern "C" fn holon_bank_table_knot_curvature(slot: u32, index: u32, d2: f64) -> u32 {
    let mut s = sim();
    let slot = slot as usize;
    if slot >= bank::MAX_TABLES {
        return 0;
    }
    u32::from(
        s.bank
            .table_slot_mut(slot)
            .knot_curvature(index as usize, d2),
    )
}

/// Finish a shipped table AND declare its provenance, in one call.
///
/// `route`: 1 = determinant/FCI, 2 = DMRG. Anything else is `Route::Undeclared` and is
/// refused — which is the point: a host that does not know what it is loading cannot load
/// it.
///
/// `claimed_exact` is what the FILE says about itself, kept apart from what `route`
/// implies. A DMRG table arriving with `claimed_exact = 1` is the plant (iii) defect, and
/// the refusal it earns is `PROVENANCE_REFUSED + 1`.
#[no_mangle]
#[allow(clippy::too_many_arguments)]
pub extern "C" fn holon_bank_table_finish(
    slot: u32,
    r_e: f64,
    d_e: f64,
    e_asymptote: f64,
    route: u32,
    n_det: f64,
    n_basis: u32,
    uncertainty_ha: f64,
    claimed_exact: u32,
) -> u32 {
    let mut s = sim();
    let slot = slot as usize;
    if slot >= bank::MAX_TABLES {
        return 0;
    }
    let status = s
        .bank
        .table_slot_mut(slot)
        .finish(r_e, d_e, e_asymptote);
    if status != table::LoadStatus::Ok {
        return status_code(status);
    }
    let prov = bank::TableProvenance {
        route: match route {
            1 => bank::Route::Determinant,
            2 => bank::Route::Dmrg,
            _ => bank::Route::Undeclared,
        },
        source: bank::Source::Shipped,
        n_det: if n_det.is_finite() && n_det >= 0.0 {
            n_det as u64
        } else {
            0
        },
        n_basis: n_basis as u64,
        uncertainty_ha,
        claimed_exact: claimed_exact != 0,
        well_depth_ha: d_e,
    };
    if let Err(r) = s.bank.commit(slot, prov, &bank::D1_RECORD, bank::Host::Browser) {
        return refusal_code(r);
    }
    s.adopt_table_timescale();
    status_code(status)
}

// ---- per-slot readouts ---------------------------------------------------------------

macro_rules! slot_scalar {
    ($name:ident, $field:ident) => {
        #[no_mangle]
        pub extern "C" fn $name(slot: u32) -> f64 {
            let s = sim();
            let slot = slot as usize;
            if slot >= bank::MAX_TABLES {
                return 0.0;
            }
            s.bank.table_slot(slot).$field
        }
    };
}

slot_scalar!(holon_bank_r_e, r_e);
slot_scalar!(holon_bank_d_e, d_e);
slot_scalar!(holon_bank_asymptote, e_asymptote);
slot_scalar!(holon_bank_residual, residual);
slot_scalar!(holon_bank_residual_alt, residual_alt);

#[no_mangle]
pub extern "C" fn holon_bank_knots(slot: u32) -> u32 {
    let s = sim();
    let slot = slot as usize;
    if slot >= bank::MAX_TABLES {
        return 0;
    }
    s.bank.table_slot(slot).knots() as u32
}

#[no_mangle]
pub extern "C" fn holon_bank_r_min(slot: u32) -> f64 {
    let s = sim();
    let slot = slot as usize;
    if slot >= bank::MAX_TABLES {
        return 0.0;
    }
    s.bank.table_slot(slot).r_min()
}

#[no_mangle]
pub extern "C" fn holon_bank_r_max(slot: u32) -> f64 {
    let s = sim();
    let slot = slot as usize;
    if slot >= bank::MAX_TABLES {
        return 0.0;
    }
    s.bank.table_slot(slot).r_max()
}

/// The slot's curve at `r`, asymptote-zeroed. What the viewer plots per pair.
#[no_mangle]
pub extern "C" fn holon_bank_u(slot: u32, r: f64) -> f64 {
    let s = sim();
    let slot = slot as usize;
    if slot >= bank::MAX_TABLES {
        return 0.0;
    }
    s.bank.table_slot(slot).u(r)
}

#[no_mangle]
pub extern "C" fn holon_bank_force(slot: u32, r: f64) -> f64 {
    let s = sim();
    let slot = slot as usize;
    if slot >= bank::MAX_TABLES {
        return 0.0;
    }
    s.bank.table_slot(slot).force(r)
}

// ---- per-slot provenance -------------------------------------------------------------

/// `0` undeclared, `1` determinant/FCI, `2` DMRG.
#[no_mangle]
pub extern "C" fn holon_bank_route(slot: u32) -> u32 {
    let s = sim();
    let slot = slot as usize;
    if slot >= bank::MAX_TABLES {
        return 0;
    }
    match s.bank.provenance_slot(slot).route {
        bank::Route::Undeclared => 0,
        bank::Route::Determinant => 1,
        bank::Route::Dmrg => 2,
    }
}

/// `0` solved by this process, `1` loaded from a shipped table.
#[no_mangle]
pub extern "C" fn holon_bank_source(slot: u32) -> u32 {
    let s = sim();
    let slot = slot as usize;
    if slot >= bank::MAX_TABLES {
        return 0;
    }
    match s.bank.provenance_slot(slot).source {
        bank::Source::Solved => 0,
        bank::Source::Shipped => 1,
    }
}

#[no_mangle]
pub extern "C" fn holon_bank_n_det(slot: u32) -> f64 {
    let s = sim();
    let slot = slot as usize;
    if slot >= bank::MAX_TABLES {
        return 0.0;
    }
    s.bank.provenance_slot(slot).n_det as f64
}

#[no_mangle]
pub extern "C" fn holon_bank_uncertainty(slot: u32) -> f64 {
    let s = sim();
    let slot = slot as usize;
    if slot >= bank::MAX_TABLES {
        return 0.0;
    }
    s.bank.provenance_slot(slot).uncertainty_ha
}

#[no_mangle]
pub extern "C" fn holon_bank_claimed_exact(slot: u32) -> u32 {
    let s = sim();
    let slot = slot as usize;
    if slot >= bank::MAX_TABLES {
        return 0;
    }
    u32::from(s.bank.provenance_slot(slot).claimed_exact)
}

/// Whether every loaded curve's provenance was admitted by the gate.
#[no_mangle]
pub extern "C" fn holon_bank_provenance_ok() -> u32 {
    u32::from(sim().provenance_ok(bank::Host::Browser))
}

/// The first refused slot, or `-1`.
#[no_mangle]
pub extern "C" fn holon_bank_refusal_slot() -> i32 {
    sim()
        .provenance_refusal(bank::Host::Browser)
        .map_or(-1, |(s, _)| s as i32)
}

/// The first refusal's reason as a `PROVENANCE_REFUSED` code, or `0` if there is none.
#[no_mangle]
pub extern "C" fn holon_bank_refusal_reason() -> u32 {
    sim()
        .provenance_refusal(bank::Host::Browser)
        .map_or(0, |(_, r)| refusal_code(r))
}

// ---- gate D1's record ----------------------------------------------------------------
//
// Read by both viewers so the DMRG bridge's admission is on the page rather than in a
// results file. While `validated` is 0, every DMRG curve is refused and the viewer says so.

#[no_mangle]
pub extern "C" fn holon_d1_validated() -> u32 {
    u32::from(bank::D1_RECORD.admits())
}

#[no_mangle]
pub extern "C" fn holon_d1_worst_overlap() -> f64 {
    bank::D1_RECORD.worst_overlap_ha
}

#[no_mangle]
pub extern "C" fn holon_d1_stake() -> f64 {
    bank::D1_RECORD.stake_ha
}

#[no_mangle]
pub extern "C" fn holon_d1_overlap_species() -> u32 {
    bank::D1_RECORD.overlap_species as u32
}

// ---- the three-body fence, DECLARED by the engine ------------------------------------

/// `1` while the tabulated three-body term covers H3 ONLY; `0` once a heteronuclear
/// surface has been admitted.
///
/// THIS IS THE FENCE, and it is now a reading rather than a constant. Both viewers print
/// their disclaimer from this export precisely so that no sentence has to be hand-edited
/// the day a heteronuclear surface lands — the design intent written into `app.js`'s own
/// comment. A viewer asserting the fence independently of the engine is a caption, not a
/// fence; an engine hardcoding `1` after the successor arrives is a stale caption with
/// extra steps.
///
/// It reads the BANK rather than a flag somebody sets, so the only way to lift it is to
/// get a surface past [`trimer_bank::TrimerProvenance::admit`]. A refused artifact leaves
/// the fence up, which is the property that makes the fence worth anything.
#[no_mangle]
pub extern "C" fn holon_trimer_h_only() -> u32 {
    u32::from(!sim().trimers.any_heteronuclear())
}

// ---- shipped heteronuclear surfaces: the door -----------------------------------------
//
// Same three-call shape as the pair bank's shipped path, and mandatory provenance for the
// same reason: there is no way to push a surface without saying what produced it, what it
// is spaced on, what it cites, what it accepts near its seams, and how big its error bar
// is next to the feature that error bar describes.

/// Base code for a trimer-door refusal, offset so the REASON survives the trip through a
/// `u32`. Placed above the pair door's block (which runs to `PROVENANCE_REFUSED + 8`) so
/// the two never collide and a host can tell which door spoke.
pub const TRIMER_REFUSED: u32 = 64;

/// The refusal's own code. `holon_trimer_refusal()` reads the last one back.
pub fn trimer_refusal_code(r: trimer_bank::TrimerRefusal) -> u32 {
    use trimer_bank::TrimerRefusal as T;
    TRIMER_REFUSED
        + match r {
            T::RouteUndeclared => 0,
            T::GridRuleUnsupported => 1,
            T::RegionShapeMissing => 2,
            T::DomainUncited => 3,
            T::UncertaintyMissing => 4,
            T::UncertaintyExceedsResolution => 5,
            T::UncertaintyExceedsFeature => 6,
            T::ConvergedFieldPresent => 7,
            T::VoidsCountedNotNamed => 8,
            T::SeamRecordMissing => 9,
            T::DigestMissing => 10,
            T::SurfaceNotLoaded => 11,
            T::CoordinatesMissing => 12,
            T::CoordinateCountMismatch => 13,
            T::CoordinatesNotMonotone => 14,
            T::AxisRuleContradictsCoordinates => 15,
            T::EnergyCountMismatch => 16,
            T::AngleCosineOutOfRange => 17,
            T::SideLengthNotPositive => 18,
        }
}

/// Open a shipped surface of the declared shape.
///
/// The shape is the ARTIFACT's, not this build's. `s3_tables` takes `--grid` on the
/// command line and the first real artifact is 4 x 4 x 2, so a loader that assumed the
/// in-browser surface's fixed 33 x 33 x 13 could not have held it. An earlier draft of
/// this door did assume exactly that, from reading matching node COUNTS in a schema
/// example as a matching grid RULE.
#[no_mangle]
pub extern "C" fn holon_trimer_table_begin(nx: u32, ny: u32, nu: u32) {
    sim()
        .trimers
        .begin(nx as usize, ny as usize, nu as usize);
}

/// Push one node COORDINATE. `axis` is 0 = x, 1 = y, 2 = u.
///
/// The coordinates are what the artifact calls authoritative, and they are the reason
/// this door can interpolate an artifact whose spacing is not this build's: it reads the
/// node positions rather than reconstructing them from a rule name.
#[no_mangle]
pub extern "C" fn holon_trimer_table_axis(axis: u32, index: u32, value: f64) -> u32 {
    u32::from(
        sim()
            .trimers
            .axis_node(axis as usize, index as usize, value),
    )
}

/// Push one energy value at the artifact's canonical node index.
#[no_mangle]
pub extern "C" fn holon_trimer_table_energy(index: u32, value: f64) -> u32 {
    u32::from(sim().trimers.energy_node(index as usize, value))
}

/// Push one 32-bit word of the artifact's SHA-256 merge digest, `word` in `0..8`.
#[no_mangle]
pub extern "C" fn holon_trimer_table_digest(word: u32, value: u32) -> u32 {
    u32::from(sim().trimers.digest_word(word as usize, value))
}

/// Close a shipped surface AND declare its provenance, in one call.
///
/// Every argument is a DECLARATION the artifact makes. None is defaulted to something
/// permissive: `route = 0`, `axis_rule = 0`, `seam = 0`, a zero region, zero cited curves
/// and a zero uncertainty are each their own refusal, so a host that omits a field gets a
/// refusal rather than an admission. That is the one property this door has that the pair
/// door had to be given later.
///
/// `route`: 1 = determinant/FCI, 2 = DMRG, anything else undeclared.
/// `axis_rule`: 1 = uniform-linear (what `s3_tables` emits), 2 = this build's H3
/// tau-stretch. The declared rule is CROSS-CHECKED against the shipped coordinates and a
/// disagreement is refused, because one of the artifact's two statements is then false.
/// `seam`: 1 = a seam locus is carried, 2 = an accepted-floor note, 0 = neither.
///
/// Returns `TABLE_OK` on admission, or `TRIMER_REFUSED + n` naming the reason.
#[no_mangle]
#[allow(clippy::too_many_arguments)]
pub extern "C" fn holon_trimer_table_finish(
    z0: u32,
    z1: u32,
    z2: u32,
    route: u32,
    n_det: f64,
    uncertainty_ha: f64,
    peak_ha: f64,
    axis_rule: u32,
    region_x: u32,
    region_y: u32,
    region_u: u32,
    cited_curves: u32,
    declares_converged: u32,
    void_count: u32,
    void_named: u32,
    seam: u32,
) -> u32 {
    let mut s = sim();
    let prov = trimer_bank::TrimerProvenance {
        route: match route {
            1 => bank::Route::Determinant,
            2 => bank::Route::Dmrg,
            _ => bank::Route::Undeclared,
        },
        z: [z0 as u8, z1 as u8, z2 as u8],
        n_det: if n_det.is_finite() && n_det >= 0.0 {
            n_det as u64
        } else {
            0
        },
        uncertainty_ha,
        peak_ha,
        axis_rule: match axis_rule {
            1 => trimer_bank::AxisRule::UniformLinear,
            2 => trimer_bank::AxisRule::TauStretchH3,
            _ => trimer_bank::AxisRule::Undeclared,
        },
        region: [region_x as u16, region_y as u16, region_u as u16],
        cited_curves,
        declares_converged: declares_converged != 0,
        void_count,
        void_named,
        seam: match seam {
            1 => trimer_bank::SeamRecord::Locus,
            2 => trimer_bank::SeamRecord::AcceptedFloor,
            _ => trimer_bank::SeamRecord::Absent,
        },
        digest: s.trimers.staging_digest,
    };
    match s.trimers.finish(prov) {
        Ok(_) => {
            // A new potential term changes the ledger's origin, so the run is re-based for
            // the reason `generate_trimer_table` re-bases: otherwise the drift would be
            // measured against the wrong zero and would read a JUMP that is not
            // integration error.
            s.rebase();
            TABLE_OK
        }
        Err(r) => trimer_refusal_code(r),
    }
}

/// How many shipped surfaces are admitted.
#[no_mangle]
pub extern "C" fn holon_trimer_surfaces() -> u32 {
    sim().trimers.len() as u32
}

/// The last refusal this door issued, or 0 if the last artifact was admitted.
#[no_mangle]
pub extern "C" fn holon_trimer_refusal() -> u32 {
    sim()
        .trimers
        .last_refusal
        .map_or(0, trimer_refusal_code)
}

/// Which bank slot pair reading `k` was evaluated on, or `-1`.
///
/// Lets the viewer name the curve behind each pair row — the reason a mixed scene's two
/// rows can honestly report different `bonded` verdicts at the same separation.
#[no_mangle]
pub extern "C" fn holon_pair_slot(k: u32) -> i32 {
    let s = sim();
    let k = k as usize;
    if k >= s.pair_count {
        return -1;
    }
    let p = s.pairs[k];
    let slots = s.species_slots();
    s.bank.slot(slots[p.i], slots[p.j]) as i32
}

// ------------------------------------------------------------------ the sub-atom band's clock
//
// `Instant::now()` traps on wasm32-unknown-unknown (it panicked once already, in the stage
// timers), so the band's seconds are host-only and read zero in the page rather than killing
// the module. The page shows the determinant count and the exit, which are what matter.
#[cfg(target_arch = "wasm32")]
pub(crate) fn hadron_clock() {}
#[cfg(target_arch = "wasm32")]
pub(crate) fn hadron_elapsed(_t: ()) -> f64 { 0.0 }
#[cfg(not(target_arch = "wasm32"))]
pub(crate) fn hadron_clock() -> std::time::Instant { std::time::Instant::now() }
#[cfg(not(target_arch = "wasm32"))]
pub(crate) fn hadron_elapsed(t: std::time::Instant) -> f64 { t.elapsed().as_secs_f64() }

// ------------------------------------------------------------------ CT-3: the transfer table
//
// The same three-call shape the pair tables use (`holon_table_begin` / `knot` / `finish`), so
// the loader is the only thing that reads a file and `CtTable::finish` is the only thing that
// builds an interpolant. Each knot is one node of CT-2's map: its four coordinates by
// `seam::ct_coords` and its value the node's own `E_CT` in hartree.

/// Begin a transfer table of `count` knots, dividing out `c0` per bohr before interpolating.
/// Returns 1 when the table will accept knots.
#[no_mangle]
pub extern "C" fn holon_ct_table_begin(count: u32, c0: f64) -> u32 {
    u32::from(sim().ct_table.begin(count as usize, c0))
}

/// One knot: `(r, cos θ_d, u·b̂, q)` and the node's `E_CT` in hartree.
#[no_mangle]
pub extern "C" fn holon_ct_table_knot(index: u32, r: f64, cos_td: f64, ub: f64, q: f64, e_ct: f64) -> u32 {
    u32::from(sim().ct_table.knot(index as usize, [r, cos_td, ub, q], e_ct))
}

/// Build the interpolant. Returns the `CtLoad` discriminant: 1 is `Ok`, anything else names why
/// the table did not load and leaves the table serving nothing.
#[no_mangle]
pub extern "C" fn holon_ct_table_finish() -> u32 {
    sim().ct_table.finish() as u32
}

/// The knots the table holds, and the worst arithmetic miss `finish` measured at them.
#[no_mangle]
pub extern "C" fn holon_ct_table_knots() -> u32 {
    sim().ct_table.knots() as u32
}

#[no_mangle]
pub extern "C" fn holon_ct_table_worst_knot_miss() -> f64 {
    sim().ct_table.worst_knot_miss
}

/// SELECT THE TRANSFER TERM'S SHAPE (CT-3). `on != 0` serves the table and silences the pair and
/// angular exponentials; `0` restores whichever of those the model's own exponents name. Refused
/// (returns 0) when the seam is off, or when the table is asked for and none is loaded — a mode
/// that serves nothing is a lie about the law, not a quiet zero.
#[no_mangle]
pub extern "C" fn holon_set_seam_ct_table(on: u32) -> u32 {
    let want = on != 0;
    if want && !sim().ct_table.is_loaded() {
        return 0;
    }
    let Some(m) = sim().seam else { return 0 };
    match sim().set_seam(Some(seam::SeamModel { ct_table_on: want, ..m })) {
        Ok(()) => 1,
        Err(_) => 0,
    }
}

// ------------------------------------------- WB-5.5 / WB-1.2: Blind phase, order & refinement

/// Extract tetrahedral centers (all oxygen atoms if any exist, otherwise all atoms).
fn tetrahedral_centers(s: &sim::Sim) -> Vec<[f64; 3]> {
    let oxy: Vec<[f64; 3]> = s
        .atoms
        .iter()
        .take(s.n)
        .filter(|a| a.species == holon_chem::elements::OXYGEN)
        .map(|a| [a.x, a.y, a.z])
        .collect();
    if oxy.len() >= 2 {
        oxy
    } else {
        s.atoms.iter().take(s.n).map(|a| [a.x, a.y, a.z]).collect()
    }
}

#[inline]
fn min_img_axis(mut d: f64, l: f64, wraps: bool) -> f64 {
    if wraps && l > 0.0 {
        if d > 0.5 * l {
            d -= l;
        } else if d < -0.5 * l {
            d += l;
        }
    }
    d
}

/// Compute `(q_tet_mean, f_ice, hbond_mean)` directly from `sim()`'s live coordinates.
/// Returns `NaN` for `q_tet`/`f_ice` when `< 5` centers exist (honest refusal).
fn live_order_params(s: &sim::Sim) -> (f64, f64, f64) {
    let pts = tetrahedral_centers(s);
    let m = pts.len();
    if m < 2 {
        return (f64::NAN, f64::NAN, f64::NAN);
    }
    let wraps = s.boundary.wraps();
    // 3.5 A in bohr = 3.5 / 0.529177210903 = 6.61404 bohr
    const R_HB_BOHR2: f64 = 6.61404 * 6.61404;
    let mut hb_sum = 0.0f64;
    let mut q_sum = 0.0f64;
    let mut ice_cnt = 0usize;

    for i in 0..m {
        let mut d2 = [f64::INFINITY; 4];
        let mut nv = [[0.0f64; 3]; 4];
        let mut hb = 0usize;
        for j in 0..m {
            if i == j {
                continue;
            }
            let dx = min_img_axis(pts[j][0] - pts[i][0], s.width, wraps);
            let dy = min_img_axis(pts[j][1] - pts[i][1], s.height, wraps);
            let dz = min_img_axis(pts[j][2] - pts[i][2], s.depth, wraps);
            let r2 = dx * dx + dy * dy + dz * dz;
            if r2 < R_HB_BOHR2 {
                hb += 1;
            }
            if m >= 5 && r2 < d2[3] && r2 > 1e-24 {
                let mut pos = 3;
                while pos > 0 && r2 < d2[pos - 1] {
                    d2[pos] = d2[pos - 1];
                    nv[pos] = nv[pos - 1];
                    pos -= 1;
                }
                let inv_r = 1.0 / r2.sqrt();
                d2[pos] = r2;
                nv[pos] = [dx * inv_r, dy * inv_r, dz * inv_r];
            }
        }
        hb_sum += hb as f64;
        if m >= 5 {
            let mut sum_c = 0.0f64;
            for a in 0..4 {
                for b in (a + 1)..4 {
                    let cos_t = nv[a][0] * nv[b][0] + nv[a][1] * nv[b][1] + nv[a][2] * nv[b][2];
                    let diff = cos_t + 1.0 / 3.0;
                    sum_c += diff * diff;
                }
            }
            let qi = 1.0 - 0.375 * sum_c;
            q_sum += qi;
            if qi > 0.75 {
                ice_cnt += 1;
            }
        }
    }
    let n_hb = hb_sum / m as f64;
    if m < 5 {
        (f64::NAN, f64::NAN, n_hb)
    } else {
        (q_sum / m as f64, ice_cnt as f64 / m as f64, n_hb)
    }
}

/// Shared phase classifier (WB-5.5): `0` = unresolved, `1` = gas, `2` = liquid,
/// `3` = supercooled/nucleating, `4` = crystal/ice.
#[inline]
fn classify_phase(f_ice: f64, n_hb: f64) -> u32 {
    if !f_ice.is_finite() || !n_hb.is_finite() {
        0
    } else if n_hb < 1.2 {
        1
    } else if f_ice < 0.50 {
        2
    } else if f_ice < 0.75 {
        3
    } else {
        4
    }
}

static MW_SIM: std::sync::Mutex<Option<mw_water::MwSim>> = std::sync::Mutex::new(None);

/// Mean Errington–Debenedetti tetrahedral order parameter `q_tet` of the live scene
/// (`NaN` when fewer than 5 centers exist). Reads from the active mW holon box when enabled.
#[no_mangle]
pub extern "C" fn holon_q_tet() -> f64 {
    if let Ok(guard) = MW_SIM.lock() {
        if let Some(mw) = guard.as_ref() {
            return mw.q_tet;
        }
    }
    live_order_params(&sim()).0
}

/// Fraction of tetrahedral centers with `q_i > 0.75` (`NaN` when `< 5` centers).
#[no_mangle]
pub extern "C" fn holon_f_ice() -> f64 {
    if let Ok(guard) = MW_SIM.lock() {
        if let Some(mw) = guard.as_ref() {
            return mw.f_ice;
        }
    }
    live_order_params(&sim()).1
}

/// Mean first-shell H-bond coordination count (`r < 3.5 A`, `NaN` when `< 2` centers).
#[no_mangle]
pub extern "C" fn holon_hbond_mean() -> f64 {
    if let Ok(guard) = MW_SIM.lock() {
        if let Some(mw) = guard.as_ref() {
            return mw.hbond_mean;
        }
    }
    live_order_params(&sim()).2
}

/// Blind phase classifier (WB-5.5), reading ONLY the live geometry — never the preset:
/// `0` = unresolved (`< 5` centers), `1` = vapor/gas (Phase I), `2` = equilibrium liquid
/// (Phase I), `3` = supercooled/nucleating (Phase I -> II), `4` = crystal/ice (Phase II).
#[no_mangle]
pub extern "C" fn holon_phase_call() -> u32 {
    if let Ok(guard) = MW_SIM.lock() {
        if let Some(mw) = guard.as_ref() {
            return classify_phase(mw.f_ice, mw.hbond_mean);
        }
    }
    let (_q_tet, f_ice, n_hb) = live_order_params(&sim());
    classify_phase(f_ice, n_hb)
}

/// Local refinement patch status (WB-1.2 / WB-4.4): `1` when an acuity frame or per-atom
/// refinement mask is active on `sim()`, else `0`.
#[no_mangle]
pub extern "C" fn holon_refinement_active() -> u32 {
    let s = sim();
    u32::from(s.acuity.is_some() || s.acuity_mask.is_some())
}

/// Enable the ledgered local refinement patch centered at `(cx, cy, cz)` with half-width `half`
/// (bohr). Returns `1` on activation, `0` if `half <= 0`.
#[no_mangle]
pub extern "C" fn holon_set_refinement_patch(cx: f64, cy: f64, cz: f64, half: f64) -> u32 {
    if !half.is_finite() || half <= 0.0 {
        return 0;
    }
    sim().acuity = Some(acuity::AcuityFrame {
        center: [cx, cy, cz],
        half,
    });
    1
}

/// Clear the local refinement patch (returns every atom to fine resolution).
#[no_mangle]
pub extern "C" fn holon_clear_refinement_patch() -> u32 {
    sim().acuity = None;
    sim().acuity_mask = None;
    1
}

/// Fraction of examined pairs skipped by the active refinement patch (`0.0` when off).
#[no_mangle]
pub extern "C" fn holon_refinement_pair_saving() -> f64 {
    sim().acuity_work.pair_saving()
}

// ------------------------------------------- T3 / FREEZE-1: O(N) CellList & mW water holons

/// Enable the opt-in O(N) cutoff-local pair cell list on the atomistic `Sim`
/// (reusing `Sim::set_pair_cutoff` / `CellList`). Returns `1` on acceptance, `0` on refusal.
#[no_mangle]
pub extern "C" fn holon_set_pair_cutoff(floor: f64) -> u32 {
    u32::from(sim().set_pair_cutoff(floor))
}

/// Clear the opt-in pair cutoff (returns atomistic `Sim` to complete N(N-1)/2 pairs).
#[no_mangle]
pub extern "C" fn holon_clear_pair_cutoff() {
    sim().clear_pair_cutoff();
}

/// `1` when the atomistic `Sim` is using the O(N) `CellList` pair route, `0` for complete.
#[no_mangle]
pub extern "C" fn holon_route_is_cells() -> u32 {
    u32::from(sim().route() == cells::Route::Cells)
}

/// Initialize the DRY O(N) 1-site tetrahedral mW water holon engine with `n` holons
/// (clamped to `8..=4096`) at target temperature `temp_k` (K). Returns actual `n`.
#[no_mangle]
pub extern "C" fn holon_mw_enable(n: u32, temp_k: f64) -> u32 {
    let mw = mw_water::MwSim::new(n as usize, temp_k);
    let actual = mw.n as u32;
    if let Ok(mut guard) = MW_SIM.lock() {
        *guard = Some(mw);
    }
    actual
}

/// Start the mW water holon engine from a cell's state: `n` holons (clamped to `8..=4096`) at the temperature
/// `temp_k` (K), the share `ice_frac` of the box seeded as the tetrahedral crystal, at the mass density
/// `rho_g_cm3` (g/cm³; a value that is not a positive number leaves the seed's own density). Returns the actual
/// `n`. See [`mw_water::MwSim::new_cell`]. The water cube page (`docs/water-cube/`) calls this with the
/// temperature and the density of the cell of its engine that the zoom goes into.
#[no_mangle]
pub extern "C" fn holon_mw_enable_cell(n: u32, temp_k: f64, ice_frac: f64, rho_g_cm3: f64) -> u32 {
    let mw = mw_water::MwSim::new_cell(n as usize, temp_k, ice_frac, rho_g_cm3);
    let actual = mw.n as u32;
    if let Ok(mut guard) = MW_SIM.lock() {
        *guard = Some(mw);
    }
    actual
}

/// Disable the mW water holon engine and return `holon_q_tet`/`holon_phase_call` to `Sim`.
#[no_mangle]
pub extern "C" fn holon_mw_disable() {
    if let Ok(mut guard) = MW_SIM.lock() {
        *guard = None;
    }
}

/// `1` if the mW 1-site water holon engine is active, else `0`.
#[no_mangle]
pub extern "C" fn holon_mw_active() -> u32 {
    MW_SIM
        .lock()
        .map(|g| u32::from(g.is_some()))
        .unwrap_or(0)
}

/// Set the thermostat target temperature (K) on the active mW water holon box (e.g. 300 -> 205 K).
#[no_mangle]
pub extern "C" fn holon_mw_set_temp(temp_k: f64) {
    if let Ok(mut guard) = MW_SIM.lock() {
        if let Some(mw) = guard.as_mut() {
            mw.target_temp_k = temp_k.clamp(50.0, 1000.0);
        }
    }
}

/// Scale the active mW box edge relative to liquid equilibrium (`1.0` = liquid/ice, `1.8` = boil/vapor).
#[no_mangle]
pub extern "C" fn holon_mw_set_box_scale(scale: f64) {
    if let Ok(mut guard) = MW_SIM.lock() {
        if let Some(mw) = guard.as_mut() {
            mw.set_box_scale(scale);
        }
    }
}

/// Advance the active O(N) mW water holon engine by `substeps` Velocity-Verlet steps (5 fs each).
/// Returns total steps executed (`0` if inactive).
#[no_mangle]
pub extern "C" fn holon_mw_step(substeps: u32) -> u32 {
    if let Ok(mut guard) = MW_SIM.lock() {
        if let Some(mw) = guard.as_mut() {
            mw.step(substeps);
            return mw.steps as u32;
        }
    }
    0
}

/// Active mW water holon count (`0` when inactive).
#[no_mangle]
pub extern "C" fn holon_mw_count() -> u32 {
    MW_SIM
        .lock()
        .ok()
        .and_then(|g| g.as_ref().map(|m| m.n as u32))
        .unwrap_or(0)
}

/// Active mW instantaneous temperature in Kelvin (`NaN` when inactive).
#[no_mangle]
pub extern "C" fn holon_mw_temp() -> f64 {
    MW_SIM
        .lock()
        .ok()
        .and_then(|g| g.as_ref().map(|m| m.temp_k))
        .unwrap_or(f64::NAN)
}

/// Active mW cubic box edge in Bohr (`0.0` when inactive).
#[no_mangle]
pub extern "C" fn holon_mw_box_bohr() -> f64 {
    MW_SIM
        .lock()
        .ok()
        .and_then(|g| g.as_ref().map(|m| m.box_ang * mw_water::ANG_TO_BOHR))
        .unwrap_or(0.0)
}

/// Active mW holon `i` coordinate in Bohr (`0.0` if out of range or inactive).
#[no_mangle]
pub extern "C" fn holon_mw_x(i: u32) -> f64 {
    MW_SIM
        .lock()
        .ok()
        .and_then(|g| g.as_ref().and_then(|m| m.x.get(i as usize).copied()))
        .map(|v| v * mw_water::ANG_TO_BOHR)
        .unwrap_or(0.0)
}

#[no_mangle]
pub extern "C" fn holon_mw_y(i: u32) -> f64 {
    MW_SIM
        .lock()
        .ok()
        .and_then(|g| g.as_ref().and_then(|m| m.y.get(i as usize).copied()))
        .map(|v| v * mw_water::ANG_TO_BOHR)
        .unwrap_or(0.0)
}

#[no_mangle]
pub extern "C" fn holon_mw_z(i: u32) -> f64 {
    MW_SIM
        .lock()
        .ok()
        .and_then(|g| g.as_ref().and_then(|m| m.z.get(i as usize).copied()))
        .map(|v| v * mw_water::ANG_TO_BOHR)
        .unwrap_or(0.0)
}

// ------------------------------------------- Tier 1+2: 1 km x 1 km x 1 km Half-Water / Half-Air Cube

static KM_WORLD: std::sync::Mutex<Option<km_world::KmWorld>> = std::sync::Mutex::new(None);

#[no_mangle]
pub extern "C" fn holon_km_enable(temp_k: f64) -> u32 {
    if let Ok(mut g) = KM_WORLD.lock() {
        *g = Some(km_world::KmWorld::new(temp_k));
        return km_world::GRID_N as u32;
    }
    0
}

#[no_mangle]
pub extern "C" fn holon_km_disable() {
    if let Ok(mut g) = KM_WORLD.lock() {
        *g = None;
    }
}

#[no_mangle]
pub extern "C" fn holon_km_active() -> u32 {
    KM_WORLD.lock().map(|g| u32::from(g.is_some())).unwrap_or(0)
}

#[no_mangle]
pub extern "C" fn holon_km_step(wall_dt_s: f64) {
    if let Ok(mut g) = KM_WORLD.lock() {
        if let Some(w) = g.as_mut() {
            w.step(wall_dt_s);
        }
    }
}

#[no_mangle]
pub extern "C" fn holon_km_set_temp(temp_k: f64) {
    if let Ok(mut g) = KM_WORLD.lock() {
        if let Some(w) = g.as_mut() {
            w.target_temp_k = temp_k.clamp(20.0, 3500.0);
        }
    }
}

/// Switch the live periodic-table species (`0=H2O, 1=Si, 2=Ar, 3=CO2`) on the 1 km³ cube!
#[no_mangle]
pub extern "C" fn holon_km_set_substance(id: u32) {
    if let Ok(mut g) = KM_WORLD.lock() {
        if let Some(w) = g.as_mut() {
            w.set_substance(id);
        }
    }
}

#[no_mangle]
pub extern "C" fn holon_km_substance_nuc_z() -> u32 {
    KM_WORLD
        .lock()
        .ok()
        .and_then(|g| g.as_ref().map(|w| w.micro_probe.species.nuc_z))
        .unwrap_or(8)
}

#[no_mangle]
pub extern "C" fn holon_km_substance_nuc_n() -> u32 {
    KM_WORLD
        .lock()
        .ok()
        .and_then(|g| g.as_ref().map(|w| w.micro_probe.species.nuc_n))
        .unwrap_or(8)
}

#[no_mangle]
pub extern "C" fn holon_km_set_speed(speed: f64) {
    if let Ok(mut g) = KM_WORLD.lock() {
        if let Some(w) = g.as_mut() {
            w.sim_speed = speed.clamp(0.05, 20.0);
        }
    }
}

#[no_mangle]
pub extern "C" fn holon_km_set_pressure(p_atm: f64) {
    if let Ok(mut g) = KM_WORLD.lock() {
        if let Some(w) = g.as_mut() {
            w.pressure_atm = p_atm.clamp(0.0005, 100_000.0);
            w.live_pressure_atm = w.pressure_atm;
        }
    }
}

#[no_mangle]
pub extern "C" fn holon_km_rho_rel() -> f64 {
    KM_WORLD
        .lock()
        .ok()
        .and_then(|g| g.as_ref().map(|w| w.eos.rho_rel_fluid))
        .unwrap_or(1.0)
}

#[no_mangle]
pub extern "C" fn holon_km_rho_std() -> f64 {
    KM_WORLD
        .lock()
        .ok()
        .and_then(|g| g.as_ref().map(|w| w.eos_rho_std))
        .unwrap_or(0.0)
}

#[no_mangle]
pub extern "C" fn holon_km_solid_order() -> f64 {
    KM_WORLD
        .lock()
        .ok()
        .and_then(|g| g.as_ref().map(|w| w.eos.solid_order))
        .unwrap_or(0.5)
}

#[no_mangle]
pub extern "C" fn holon_km_t_melt() -> f64 {
    KM_WORLD
        .lock()
        .ok()
        .and_then(|g| g.as_ref().map(|w| w.t_melt_k()))
        .unwrap_or(273.16)
}

#[no_mangle]
pub extern "C" fn holon_km_mean_holon_b() -> f64 {
    KM_WORLD
        .lock()
        .ok()
        .and_then(|g| g.as_ref().map(|w| w.mean_holon_b))
        .unwrap_or(32.0)
}

#[no_mangle]
pub extern "C" fn holon_km_active_holons() -> u32 {
    KM_WORLD
        .lock()
        .ok()
        .and_then(|g| g.as_ref().map(|w| w.active_holon_count as u32))
        .unwrap_or(64)
}

#[no_mangle]
pub extern "C" fn holon_km_edge_fraction() -> f64 {
    KM_WORLD
        .lock()
        .ok()
        .and_then(|g| g.as_ref().map(|w| w.edge_fraction))
        .unwrap_or(0.0)
}

#[no_mangle]
pub extern "C" fn holon_km_ice_holons() -> u32 {
    KM_WORLD
        .lock()
        .ok()
        .and_then(|g| g.as_ref().map(|w| w.ice_holon_count as u32))
        .unwrap_or(0)
}

#[no_mangle]
pub extern "C" fn holon_km_cloud_holons() -> u32 {
    KM_WORLD
        .lock()
        .ok()
        .and_then(|g| g.as_ref().map(|w| w.cloud_holon_count as u32))
        .unwrap_or(0)
}

#[no_mangle]
pub extern "C" fn holon_km_mesh_ledger_err_mt() -> f64 {
    KM_WORLD
        .lock()
        .ok()
        .and_then(|g| g.as_ref().map(|w| w.mesh_ledger_err_mt))
        .unwrap_or(0.0)
}

#[no_mangle]
pub extern "C" fn holon_km_t_boil() -> f64 {
    KM_WORLD
        .lock()
        .ok()
        .and_then(|g| g.as_ref().map(|w| w.t_boil_k()))
        .unwrap_or(373.15)
}

#[no_mangle]
pub extern "C" fn holon_km_set_gravity(g_earth: f64) {
    if let Ok(mut g) = KM_WORLD.lock() {
        if let Some(w) = g.as_mut() {
            w.gravity_g = g_earth.clamp(0.0, 3.0);
        }
    }
}

#[no_mangle]
pub extern "C" fn holon_km_set_tilt(tilt_x_rad: f64, tilt_z_rad: f64) {
    if let Ok(mut g) = KM_WORLD.lock() {
        if let Some(w) = g.as_mut() {
            w.tilt_x = tilt_x_rad.clamp(-0.7, 0.7);
            w.tilt_z = tilt_z_rad.clamp(-0.7, 0.7);
        }
    }
}

#[no_mangle]
pub extern "C" fn holon_km_slosh(ax: f64, az: f64) {
    if let Ok(mut g) = KM_WORLD.lock() {
        if let Some(w) = g.as_mut() {
            w.slosh(ax, az);
        }
    }
}

/// Plant an ice crystal nucleation seed at grid cell `(cx, cz)` so ice propagates outward!
#[no_mangle]
pub extern "C" fn holon_km_seed_ice(cx: u32, cz: u32) {
    if let Ok(mut g) = KM_WORLD.lock() {
        if let Some(w) = g.as_mut() {
            w.seed_ice(cx as usize, cz as usize);
        }
    }
}

#[no_mangle]
pub extern "C" fn holon_km_grid_n() -> u32 {
    km_world::GRID_N as u32
}

#[no_mangle]
pub extern "C" fn holon_km_height(cell: u32) -> f64 {
    KM_WORLD
        .lock()
        .ok()
        .and_then(|g| g.as_ref().and_then(|w| w.h.get(cell as usize).map(|&v| v as f64)))
        .unwrap_or(km_world::EQ_DEPTH_M as f64)
}

#[no_mangle]
pub extern "C" fn holon_km_ice(cell: u32) -> f64 {
    KM_WORLD
        .lock()
        .ok()
        .and_then(|g| g.as_ref().and_then(|w| w.ice.get(cell as usize).map(|&v| v as f64)))
        .unwrap_or(0.0)
}

#[no_mangle]
pub extern "C" fn holon_km_vapor(cell: u32) -> f64 {
    KM_WORLD
        .lock()
        .ok()
        .and_then(|g| g.as_ref().and_then(|w| w.vapor.get(cell as usize).map(|&v| v as f64)))
        .unwrap_or(0.0)
}

#[no_mangle]
pub extern "C" fn holon_km_mean_temp() -> f64 {
    KM_WORLD
        .lock()
        .ok()
        .and_then(|g| g.as_ref().map(|w| w.mean_temp_k))
        .unwrap_or(f64::NAN)
}

#[no_mangle]
pub extern "C" fn holon_km_mean_ice() -> f64 {
    KM_WORLD
        .lock()
        .ok()
        .and_then(|g| g.as_ref().map(|w| w.mean_ice))
        .unwrap_or(0.0)
}

#[no_mangle]
pub extern "C" fn holon_km_mean_vapor() -> f64 {
    KM_WORLD
        .lock()
        .ok()
        .and_then(|g| g.as_ref().map(|w| w.mean_vapor))
        .unwrap_or(0.0)
}

#[no_mangle]
pub extern "C" fn holon_km_wave_energy_mj() -> f64 {
    KM_WORLD
        .lock()
        .ok()
        .and_then(|g| g.as_ref().map(|w| w.wave_energy_mj))
        .unwrap_or(0.0)
}

#[no_mangle]
pub extern "C" fn holon_km_water_mass_mt() -> f64 {
    KM_WORLD
        .lock()
        .ok()
        .and_then(|g| g.as_ref().map(|w| w.total_water_mass_mt))
        .unwrap_or(0.0)
}

#[no_mangle]
pub extern "C" fn holon_km_live_pressure_atm() -> f64 {
    KM_WORLD
        .lock()
        .ok()
        .and_then(|g| g.as_ref().map(|w| w.live_pressure_atm))
        .unwrap_or(1.0)
}

/// Fraction of all water that is liquid with a drawable surface (film and ice excluded).
#[no_mangle]
pub extern "C" fn holon_km_liquid_fraction() -> f64 {
    KM_WORLD
        .lock()
        .ok()
        .and_then(|g| g.as_ref().map(|w| w.liquid_fraction()))
        .unwrap_or(1.0)
}

/// Mean liquid depth as a fraction of the initial fill (1 = the world as constructed, 0 = dry):
/// the level the page draws the surface at.
#[no_mangle]
pub extern "C" fn holon_km_liquid_level() -> f64 {
    KM_WORLD
        .lock()
        .ok()
        .and_then(|g| g.as_ref().map(|w| w.liquid_level()))
        .unwrap_or(1.0)
}

/// Phase the world reports: 0 liquid with a surface, 1 single fluid (no surface, at or above
/// the critical temperature), 2 vapour only (liquid boiled away, no surface).
#[no_mangle]
pub extern "C" fn holon_km_phase() -> u32 {
    KM_WORLD
        .lock()
        .ok()
        .and_then(|g| g.as_ref().map(|w| w.phase_code()))
        .unwrap_or(0)
}

/// 1 when the world is a dense supercritical fluid (at or above water's critical temperature AND
/// critical pressure), where the page draws the opalescent single fluid; else 0.
#[no_mangle]
pub extern "C" fn holon_km_dense_fluid() -> u32 {
    KM_WORLD
        .lock()
        .ok()
        .and_then(|g| g.as_ref().map(|w| u32::from(w.is_dense_supercritical())))
        .unwrap_or(0)
}

/// Gas density in the air space as a fraction of liquid density (steam haze strength).
#[no_mangle]
pub extern "C" fn holon_km_steam_density() -> f64 {
    KM_WORLD
        .lock()
        .ok()
        .and_then(|g| g.as_ref().map(|w| w.steam_density()))
        .unwrap_or(0.0)
}

#[no_mangle]
pub extern "C" fn holon_km_mean_ice_thick_m() -> f64 {
    KM_WORLD
        .lock()
        .ok()
        .and_then(|g| g.as_ref().map(|w| w.mean_ice_thick_m))
        .unwrap_or(0.0)
}

#[no_mangle]
pub extern "C" fn holon_km_mean_cloud_m() -> f64 {
    KM_WORLD
        .lock()
        .ok()
        .and_then(|g| g.as_ref().map(|w| w.mean_cloud_m))
        .unwrap_or(0.0)
}

#[no_mangle]
pub extern "C" fn holon_km_mean_damage() -> f64 {
    KM_WORLD
        .lock()
        .ok()
        .and_then(|g| g.as_ref().map(|w| w.mean_damage))
        .unwrap_or(0.0)
}

#[no_mangle]
pub extern "C" fn holon_km_gauss_flux_err_mt() -> f64 {
    KM_WORLD
        .lock()
        .ok()
        .and_then(|g| g.as_ref().map(|w| w.gauss_flux_err_mt))
        .unwrap_or(0.0)
}

#[no_mangle]
pub extern "C" fn holon_km_max_closure_defect_m() -> f64 {
    KM_WORLD
        .lock()
        .ok()
        .and_then(|g| g.as_ref().map(|w| w.max_closure_defect_m))
        .unwrap_or(0.0)
}

#[no_mangle]
pub extern "C" fn holon_km_certified_coarse_shards() -> u32 {
    KM_WORLD
        .lock()
        .ok()
        .and_then(|g| g.as_ref().map(|w| w.certified_coarse_shards as u32))
        .unwrap_or(0)
}

#[no_mangle]
pub extern "C" fn holon_km_eos_disagreement() -> f64 {
    KM_WORLD
        .lock()
        .ok()
        .and_then(|g| g.as_ref().map(|w| w.eos_probe_disagreement))
        .unwrap_or(0.0)
}

#[no_mangle]
pub extern "C" fn holon_km_eos_refused() -> u32 {
    KM_WORLD
        .lock()
        .ok()
        .and_then(|g| g.as_ref().map(|w| u32::from(w.eos_refused)))
        .unwrap_or(0)
}

#[no_mangle]
pub extern "C" fn holon_km_foam_energy_mj() -> f64 {
    KM_WORLD
        .lock()
        .ok()
        .and_then(|g| g.as_ref().map(|w| w.foam_energy_mj))
        .unwrap_or(0.0)
}

#[no_mangle]
pub extern "C" fn holon_km_heat_from_foam_mj() -> f64 {
    KM_WORLD
        .lock()
        .ok()
        .and_then(|g| g.as_ref().map(|w| w.heat_from_foam_mj))
        .unwrap_or(0.0)
}

/// Seamless multi-scale zoom from the 1 km³ cube into the `mw_water` molecular patch:
/// seeds `n_holons` mW H₂O molecules with the live temperature, ice fraction (real
/// diamond-cubic tetrahedral ice crystal / coexistence interface!), and boiling expansion!
#[no_mangle]
pub extern "C" fn holon_km_zoom_to_mw(n_holons: u32) -> u32 {
    let (temp_k, ice_frac, scale) = KM_WORLD
        .lock()
        .ok()
        .and_then(|g| {
            g.as_ref().map(|w| {
                let s = if w.mean_temp_k > w.t_boil_k() || w.mean_vapor > 15.0 {
                    1.85
                } else {
                    1.0
                };
                (w.mean_temp_k, w.mean_ice, s)
            })
        })
        .unwrap_or((300.0, 0.0, 1.0));
    let mw = mw_water::MwSim::new_with_ice(n_holons as usize, temp_k, ice_frac);
    let actual = mw.n as u32;
    if let Ok(mut guard) = MW_SIM.lock() {
        *guard = Some(mw);
    }
    if scale > 1.01 {
        holon_mw_set_box_scale(scale);
    }
    actual
}

// ------------------------------------------- Zero-copy holon-draw GPU batch doors

static DRAW_PACKER: std::sync::Mutex<Option<draw_pack::DrawPacker>> = std::sync::Mutex::new(None);

fn with_packer<R>(f: impl FnOnce(&mut draw_pack::DrawPacker) -> R) -> R {
    let mut g = DRAW_PACKER.lock().unwrap();
    let p = g.get_or_insert_with(draw_pack::DrawPacker::new);
    f(p)
}

/// Pack the active 1 km³ cube into zero-copy `holon_draw::Instance` batches in WASM memory.
/// Returns the number of batches (0..=4).
#[no_mangle]
pub extern "C" fn holon_draw_pack_km() -> u32 {
    let km_guard = match KM_WORLD.lock() {
        Ok(g) => g,
        Err(_) => return 0,
    };
    let Some(w) = km_guard.as_ref() else { return 0 };
    with_packer(|p| {
        p.reclaim();
        p.pack_km(w)
    })
}

/// Pack the active mW H₂O molecular box (up to 4,096 O + 8,192 H = 12,288 lit spheres)
/// into zero-copy `holon_draw::Instance` batches in WASM memory.
#[no_mangle]
pub extern "C" fn holon_draw_pack_mw() -> u32 {
    let mw_guard = match MW_SIM.lock() {
        Ok(g) => g,
        Err(_) => return 0,
    };
    let Some(mw) = mw_guard.as_ref() else { return 0 };
    let pc = classify_phase(mw.f_ice, mw.hbond_mean);
    with_packer(|p| {
        p.reclaim();
        p.pack_mw(mw, pc)
    })
}

#[no_mangle]
pub extern "C" fn holon_draw_batch_kind(idx: u32) -> u32 {
    with_packer(|p| p.batches.get(idx as usize).map(|b| b.kind as u32).unwrap_or(0))
}

#[no_mangle]
pub extern "C" fn holon_draw_batch_len(idx: u32) -> u32 {
    with_packer(|p| p.batches.get(idx as usize).map(|b| b.count).unwrap_or(0))
}

#[no_mangle]
pub extern "C" fn holon_draw_batch_ptr(idx: u32) -> *const u8 {
    with_packer(|p| {
        p.batches
            .get(idx as usize)
            .map(|b| b.bytes.as_ptr())
            .unwrap_or(std::ptr::null())
    })
}
