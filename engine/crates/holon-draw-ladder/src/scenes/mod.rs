//! The rungs' scenes. `cosmos` holds the rungs coarser than a host's globe; `micro` the
//! rungs finer than a host's street; `frame` the two below the record (one cell, and the counted
//! gap to the first computed rung) and `horizon` the one above the cosmic web. Each returns its
//! scenes in any order; the ladder sorts.
pub mod cosmos;
pub mod frame;
pub mod horizon;
pub mod micro;
