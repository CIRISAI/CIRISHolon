//! ARRAY-DRIVE-1 (`conformance/omega/ARRAY_DRIVE1_STAKE.md`, frozen at 28f36192): the walk's
//! slab as a bench on the GPU as a medium, read by placed, free-running timing sensors.
//!
//! * `instrument` — the device: placement by `%smid`, sensors, injectors, the source step.
//! * `grid`       — the common 100 us grid, the clock rule, G-SIM's coverage, storage.
//! * `nvml`       — the between-trial reads (clocks, P-state, energy, processes).
//! * `layout`     — L1 and the coupling layout's rules.
//! * `analysis`   — the reads of section 8, G-WAVE, the P0 clustering.
//! * `stats`      — RNG, quantiles, Spearman, OLS, linkage, ARI, the exact void test.
pub mod analysis;
pub mod grid;
pub mod instrument;
pub mod layout;
pub mod nvml;
pub mod stats;
