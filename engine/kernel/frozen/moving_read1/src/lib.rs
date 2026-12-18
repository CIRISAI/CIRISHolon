//! SPEC_S1X amendment 2 (lane R) section 1: the frozen crate of MOVING-READ-1's instrument (commit 0c74eddc). Only the modules the
//! instrument's sources import; every module file is verbatim (see DIGESTS). `held_reads` here is the version with `beat_from_n`
//! (4e24b016...), not lane M's: review B5, its own crate root.
pub mod held_reads;
pub mod moving_read;
