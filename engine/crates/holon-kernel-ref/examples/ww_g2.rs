//! Gate G2 of WATER-WALK-1 (`conformance/water_observatory/WATER_WALK1_PREREG.md`): the independent derivation of
//! the carrier WW-B from the stake's section 4 alone, printed as TSV on stdout by `water_walk_fourier`.
//!
//! - `ww_g2 places [--plant-g1]`: the places and their exact shares (`frame r x y z share` in half-cells, then
//!   `ind`, `coh`, `d3q19` in cells); `--plant-g1` makes frame 0's middle hop one half-cell.
//! - `ww_g2 values [--plant-g2]`: the derived values, `name value` a line, every real at 17 significant digits;
//!   `--plant-g2` gives every frame's face share `3/16` (corners raised to keep the sum 1) in IND and CARRY.
//!
//! usage: cargo run --release -p holon-kernel-ref --example ww_g2 -- <places|values> [--plant-g1|--plant-g2]

use holon_kernel_ref::water_walk_fourier as ww;

fn main() {
    let args: Vec<String> = std::env::args().skip(1).collect();
    let usage = "usage: ww_g2 places [--plant-g1] | ww_g2 values [--plant-g2]";
    let flag = |name: &str| match args.get(1).map(String::as_str) {
        None => false,
        Some(f) if f == name && args.len() == 2 => true,
        _ => {
            eprintln!("{usage}");
            std::process::exit(2);
        }
    };
    let out = match args.first().map(String::as_str) {
        Some("places") => ww::places_tsv(flag("--plant-g1")),
        Some("values") => ww::values_tsv(flag("--plant-g2")),
        _ => {
            eprintln!("{usage}");
            std::process::exit(2);
        }
    };
    print!("{out}");
}
