//! A world of water alone is S8a's world: every script of `kernel/scripts8a.txt`, played on S8a's referee and on this
//! one, leaves the same bytes after every line and every step (`engine/kernel/briefs/STUFF.md`, §5). The planted fault
//! is a stuff's weight laid under water's own name: one script at least then leaves other bytes.
//! `cargo test --release -p holon-stuff-ref --test water8a -- --nocapture`
use holon_splash_ref as a;
use holon_stuff_ref as b;

const SCRIPTS: &str = concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel/scripts8a.txt");

/// How many scripts and lines agree, and the first line that does not. `plant` lays a fault into this referee's world.
fn play(plant: impl Fn(&mut b::Splash)) -> (usize, usize, usize, Option<String>) {
    let text = std::fs::read_to_string(SCRIPTS).expect("scripts8a.txt");
    let (mut scripts, mut lines, mut steps, mut name) = (0, 0, 0, String::new());
    let (mut x, mut y): (Option<a::Splash>, Option<b::Splash>) = (None, None);
    for line in text.lines() {
        let line = line.trim();
        if line.is_empty() || line.starts_with('#') { continue; }
        if let Some(n) = line.strip_prefix("script ") { name = n.to_string(); scripts += 1; x = None; y = None; continue; }
        let (call, rest) = line.split_once(' ').unwrap_or((line, ""));
        if call == "say" { continue; }
        // `go n` is n steps of 1/60 s, and the bytes are held after every one of them
        if call == "go" {
            let n: usize = rest.parse().expect("go takes a whole number");
            for k in 0..n { let (u, v) = (x.as_mut().expect("a world"), y.as_mut().expect("a world")); u.step(1.0 / 60.0); v.step(1.0 / 60.0); steps += 1; if u.bytes() != v.bytes8a() { return (scripts, lines, steps, Some(format!("{name}: other bytes after step {k} of `{line}`"))); } }
            lines += 1; continue;
        }
        let (p, q) = (a::script::run(&mut x, line), b::script::run(&mut y, line));
        if p.is_none() || q.is_none() { return (scripts, lines, steps, Some(format!("{name}: no such call: `{line}`"))); }
        if call == "step" { steps += 1; }
        if line.starts_with("begin") { if let Some(w) = y.as_mut() { plant(w); } }
        if p != q { return (scripts, lines, steps, Some(format!("{name}: `{line}` gives {p:?} and {q:?}"))); }
        if let (Some(u), Some(v)) = (x.as_ref(), y.as_ref()) { if u.bytes() != v.bytes8a() { return (scripts, lines, steps, Some(format!("{name}: other bytes after `{line}`"))); } }
        lines += 1;
    }
    (scripts, lines, steps, None)
}

#[test]
fn water_alone_is_s8a() {
    let (scripts, lines, steps, bad) = play(|_| {});
    println!("water alone: {scripts} scripts, {lines} lines, {steps} steps, every one with S8a's bytes");
    assert!(bad.is_none(), "{}", bad.unwrap());
    assert!(scripts >= 46 && lines > 1000 && steps > 1000, "{scripts} scripts, {lines} lines and {steps} steps are too few");
    // the planted fault: water's own row made heavier after the law has been read
    let (_, _, _, bad) = play(|w| { w.law[b::law::ICEV] = 1.0; w.line(); });
    assert!(bad.is_some(), "a world whose ice is as dense as its water passed for S8a's");
}
