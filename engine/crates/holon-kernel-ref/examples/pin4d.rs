//! Writes `engine/kernel/pins4d.json`, the scripts of `kernel/briefs/ARMS.md` run on the referee. `PINS4D_SHAPE.md`
//! says what a call and a record hold.
//!
//! With `--say` it writes nothing: it runs the scripts and prints what each call returns.

use holon_kernel_ref::arms4::{pins_json, run, scripts, Arg, Arms};

fn main() {
    if std::env::args().any(|a| a == "--say") {
        for (name, list) in scripts() {
            let mut k = Arms::new();
            for c in &list {
                let before = k.h.refusals;
                let back = run(&mut k, c);
                let what: Vec<String> = c.1.iter().take(3).map(|a| format!("{a:?}")).collect();
                let code = if k.h.refusals > before { format!("refused, code {}", k.h.why) } else { String::new() };
                let back = match back {
                    Arg::I(v) => v.to_string(),
                    Arg::F(v) => format!("{v:.12}"),
                };
                println!("{name}: {} {} -> {back} {code}", c.0, what.join(" "));
            }
            let steps: Vec<f64> = (0..10).map(|n| k.step(n) * 219474.6313705).collect();
            println!("{name}: steps {steps:.1?} cm-1, widths {:.6} {:.6}", k.width(0), k.width(1));
        }
        return;
    }
    let pins = pins_json();
    let path = concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel/pins4d.json");
    std::fs::write(path, &pins).expect("write pins4d.json");
    println!("wrote {path}, {} bytes", pins.len());
}
