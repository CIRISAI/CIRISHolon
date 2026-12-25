//! Writes S5q's pins (`engine/kernel/briefs/PRICE.md`, B11): `engine/kernel/pins5q.json`, the scripts of B10
//! and `arms5` run on the referee's price (`holon_kernel_ref::water5::price`, `water5q`); and, with `--worth`,
//! `engine/kernel/pins5q_w.json`, `worth5`'s records. The shape of the pins is `kernel/PINS5Q_SHAPE.md`.
//!
//! ```text
//! cargo run --release -p holon-kernel-ref --example pin5q            # pins5q.json, and the readings printed
//! cargo run --release -p holon-kernel-ref --example pin5q -- --print # the readings printed, nothing written
//! cargo run --release -p holon-kernel-ref --example pin5q -- --worth # pins5q_w.json: worth5, the brief's read
//! ```
//!
//! CONST5, SCENE0 and SCENE1 are read back from `src_s5/9a_table5.wat`, which `pin5` writes. Like `pin5`, it
//! refuses to run without `--release`.

use holon_kernel_ref::water5::{parse_table_wat, Table5};
use holon_kernel_ref::water5q::*;

fn table() -> Table5 {
    let path = concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel/src_s5/9a_table5.wat");
    let text = std::fs::read_to_string(path).expect("src_s5/9a_table5.wat (pin5 writes it)");
    parse_table_wat(&text).expect("9a_table5.wat parses")
}

fn main() {
    if cfg!(debug_assertions) {
        eprintln!("pin5q: the table is the release build's; run with --release");
        std::process::exit(2);
    }
    let arg = std::env::args().nth(1);
    let t = table();
    let clock = std::time::Instant::now();
    match arg.as_deref() {
        Some("--worth") => {
            let w = worth5(&t, &mut |i| eprintln!("pin5q: worth5 start {i} done"));
            println!("pin5q: worth5 on Mirror, {:.1} s", clock.elapsed().as_secs_f64());
            print!("{}", worth_text(&w));
            let json = worth_json(&t, &w);
            let path = concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel/pins5q_w.json");
            std::fs::write(path, &json).expect("write pins5q_w.json");
            println!("pin5q: wrote kernel/pins5q_w.json, {} bytes", json.len());
            return;
        }
        None | Some("--print") => {}
        Some(other) => {
            eprintln!("pin5q: unknown argument {other:?} (none, `--print` or `--worth`)");
            std::process::exit(2);
        }
    }
    let runs = run_all(&t);
    println!("pin5q: the scripts on Mirror, {:.1} s", clock.elapsed().as_secs_f64());
    for r in &runs {
        let last = r.calls.last().expect("a script has calls");
        let allocs = r.ops.iter().filter(|o| matches!(o, Op::QAlloc(..))).count();
        println!(
            "  {}: {} calls, {} of q_alloc; last: return {}, spent {}, held {}, over {}; refusals {}, why {}",
            r.name,
            r.calls.len(),
            allocs,
            last.ret,
            last.spent,
            last.held,
            last.over,
            last.refusals,
            last.why
        );
    }
    let arms = arms5(&t);
    println!("pin5q: arms5 on Mirror, {:.1} s in all", clock.elapsed().as_secs_f64());
    print!("{}", worth_text(&arms));
    for wr in &arms.rules {
        for i in 0..arms.starts {
            let (o, p) = (&wr.cells[0][i], &wr.cells[1][i]);
            println!(
                "  rule {}, start {}: d_P / d_O at frames {}: {}",
                wr.rule,
                arms.w0 + arms.stride * i as i32,
                arms.reads.iter().map(|x| x.to_string()).collect::<Vec<_>>().join(", "),
                (0..arms.reads.len()).map(|k| format!("{:.3}", p.reads[k].d / o.reads[k].d)).collect::<Vec<_>>().join(" ")
            );
        }
    }
    let json = pins_json(&t, &runs, &arms);
    if arg.is_none() {
        let path = concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel/pins5q.json");
        std::fs::write(path, &json).expect("write pins5q.json");
        println!("pin5q: wrote kernel/pins5q.json, {} bytes", json.len());
    } else {
        println!("pin5q: --print, nothing written ({} bytes)", json.len());
    }
}
