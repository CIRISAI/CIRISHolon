//! Writes `engine/kernel/pins4g.json`, the scripts of `kernel/briefs/LAG.md` (B6) run on the referee,
//! `lim4/lag4.rs`. `engine/kernel/PINS4G_SHAPE.md` says what stands in it.
//!
//! With `--print` it runs the scripts, prints what stands after each solve, and writes nothing.

use holon_kernel_ref::lim4::lag4::{self, Call, Lag4};

const KJ: f64 = 2625.4996394799;

fn print() {
    for (name, calls) in lag4::scripts() {
        let mut g = Lag4::new();
        for c in calls {
            let (start, before) = (holon_kernel_ref::lim4::clock(), g.k.head.refusals);
            let ret = lag4::run(&mut g, c);
            let secs = holon_kernel_ref::lim4::clock() - start;
            if g.k.head.refusals > before {
                println!("{name} {c:?}: refused, code {}", g.k.head.why);
            } else if matches!(c, Call::Lag(..)) {
                println!("{name} {c:?}: {} solves, lag {:.6} kJ/mol, {secs:.1} s", g.solves, g.weigh() * KJ);
            } else if matches!(c, Call::Body(..)) {
                let b = g.body;
                println!("{name} {c:?}: {} solves, the axes sum to {:.9}, {secs:.1} s", g.solves, (b[0] + b[1]) + b[2]);
            } else if matches!(c, Call::Meet) {
                println!("{name} {c:?}: ret {ret}, det {:.12}", g.det);
            } else if matches!(c, Call::Lone) {
                println!("{name} {c:?}: kinetic {:.9} hartree", g.kinetic());
            }
        }
    }
}

fn main() {
    if std::env::args().any(|a| a == "--print") {
        return print();
    }
    let path = format!("{}/../../kernel/pins4g.json", env!("CARGO_MANIFEST_DIR"));
    let text = lag4::pins_json();
    std::fs::write(&path, &text).expect("pins4g.json");
    println!("wrote {path}: {} bytes, {} scripts", text.len(), lag4::scripts().len());
}
