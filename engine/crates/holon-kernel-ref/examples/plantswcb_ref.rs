//! SPEC_WC amendment 2's referee plants (section 7): WB-P4 (the host's `B` from `held_reads::read_matrix`) must turn WB2 red;
//! WB-P5 (the stationary `B` at width `h (1 + 1e-6)`) must turn WB3 (held, columns) red; WB-P2's referee half (`b = 0` states
//! reading `BM1` in the moving mode, referee plant 202) must turn WB3 (moving) red. The planted matrices are written by the
//! sibling `pinwc --stage a2 --plant N --bmats-out` to a scratch path and read by the sibling `gatewcb_ref`.
//! `plantswcb_ref <scratch dir>`
use std::process::Command;

fn main() {
    let me = std::env::current_exe().expect("exe");
    let dir = std::env::args().nth(1).expect("usage: plantswcb_ref <scratch dir>");
    std::fs::create_dir_all(&dir).expect("scratch dir");
    let pinwc = me.with_file_name("pinwc");
    let gate = me.with_file_name("gatewcb_ref");
    // (name, bmats plant, referee plant, --only, named gates)
    let plants: [(&str, u32, u32, &str, &[&str]); 3] = [
        ("WB-P4", 4, 0, "WB2", &["WB2a"]),
        ("WB-P5", 5, 0, "WB3", &["WB3held", "WB3columns"]),
        ("WB-P2", 0, 202, "WB3", &["WB3moving"]),
    ];
    let mut caught = 0;
    for (name, bp, rp, only, named) in plants {
        let bm = format!("{}/{}_bmats.json", dir, name);
        let pins = format!("{}/{}_pins.json", dir, name);
        let mut args = vec!["--bmats".to_string(), bm.clone()];
        if bp != 0 {
            let o = Command::new(&pinwc).args(["--stage", "a2", "--plant", &bp.to_string(), "--bmats-out", &bm, "--out", &pins]).output().expect("pinwc");
            assert!(o.status.success(), "pinwc a2 plant {} failed", bp);
        } else {
            args = vec![];
        }
        args.extend(["--plant".to_string(), rp.to_string(), "--only".to_string(), only.to_string()]);
        let out = Command::new(&gate).args(&args).output().expect("run gatewcb_ref");
        let s = String::from_utf8_lossy(&out.stdout);
        let last = s.lines().last().unwrap_or("");
        let red = named.iter().all(|g| last.contains(&format!("\"{}\":false", g)));
        if red {
            caught += 1;
        }
        println!("{}: named {}; {}; verdict {}", name, named.join(", "), if red { "RED (caught)" } else { "NOT CAUGHT" }, last);
        for l in s.lines().filter(|l| l.starts_with("WB")) {
            println!("    {}", l);
        }
    }
    println!("WC amendment 2 referee plants: {} of 3 caught", caught);
    std::process::exit(if caught == 3 { 0 } else { 1 });
}
