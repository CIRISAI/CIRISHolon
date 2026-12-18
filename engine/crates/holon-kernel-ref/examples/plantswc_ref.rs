//! WC referee plants (SPEC_WC section 10): the referee carries the plant (`Words::plant`) and `gatewc_ref` must
//! read the named gate red. WP1 and WP8 name WCG2; WP10 names WCG2m. Runs the sibling `gatewc_ref` binary.
use std::process::Command;

fn main() {
    let me = std::env::current_exe().expect("exe");
    let gate = me.with_file_name("gatewc_ref");
    let plants: [(&str, u32, &str); 3] = [("WP1", 1, "WCG2"), ("WP8", 8, "WCG2"), ("WP10", 10, "WCG2m")];
    let mut caught = 0;
    for (name, n, g) in plants {
        let out = Command::new(&gate).args(["--plant", &n.to_string()]).output().expect("run gatewc_ref");
        let s = String::from_utf8_lossy(&out.stdout);
        let last = s.lines().last().unwrap_or("");
        let red = last.contains(&format!("\"{}\":false", g));
        let reds: Vec<&str> = ["WCG2", "WCG2m"].into_iter().filter(|x| last.contains(&format!("\"{}\":false", x))).collect();
        if red {
            caught += 1;
        }
        println!("{}: named {}; {}; red gates: {}", name, g, if red { "RED (caught)" } else { "NOT CAUGHT" }, if reds.is_empty() { "none".into() } else { reds.join(",") });
        for l in s.lines().filter(|l| l.starts_with("WCG")) {
            println!("    {}", l);
        }
    }
    println!("WC referee plants: {} of 3 caught", caught);
    std::process::exit(if caught == 3 { 0 } else { 1 });
}
