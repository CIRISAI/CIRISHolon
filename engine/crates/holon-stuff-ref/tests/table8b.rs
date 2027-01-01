//! The stuffs the scripts lay are the table's (`engine/kernel/briefs/STUFF.md`, §4): the first script of
//! `kernel/scripts8b.txt` sets the page's law and every row, and each number is the one `table.rs` holds, bit for bit.
//! The planted fault is one number of the table moved by its last bit: the test then names it.
//! `cargo test --release -p holon-stuff-ref --test table8b`
use holon_stuff_ref::state::law;
use holon_stuff_ref::table::STUFFS;

const SCRIPTS: &str = concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel/scripts8b.txt");

/// The numbers of the first script that are not the table's, as words.
fn wrong(table: &[(&str, [f32; 16])]) -> Vec<String> {
    let text = std::fs::read_to_string(SCRIPTS).expect("scripts8b.txt"); let mut out = vec![]; let (mut rows, mut laws) = (0, 0);
    for line in text.lines().skip(1).take_while(|l| !l.starts_with("script")) {
        let w: Vec<&str> = line.split_whitespace().collect();
        if w.first() == Some(&"stuff") { let (s, k, v): (usize, usize, f32) = (w[1].parse().unwrap(), w[2].parse().unwrap(), w[3].parse().unwrap()); rows += 1; if table[s - 1].1[k].to_bits() != v.to_bits() { out.push(format!("{} number {k}: the script lays {v}, the table holds {}", table[s - 1].0, table[s - 1].1[k])); } }
        if w.first() == Some(&"law") { let (k, v): (usize, f32) = (w[1].parse().unwrap(), w[2].parse().unwrap()); laws += 1; let page = [(law::HEATU, 16.), (law::HOT, 6000.), (law::FLARE, 8e-9), (law::BOTH, 1.), (law::CEIL, 1.)]; if !page.iter().any(|&(a, b)| a == k && b == v) { out.push(format!("law {k} is laid as {v}")); } }
    }
    if rows != 16 * table.len() { out.push(format!("{rows} numbers of stuffs are laid, the table holds {}", 16 * table.len())); } if laws != 5 { out.push(format!("{laws} laws are laid, the page's world sets 5")); } out
}

#[test]
fn the_scripts_lay_the_table() {
    let none = wrong(&STUFFS); assert!(none.is_empty(), "{none:?}");
    let mut moved = STUFFS; moved[3].1[4] = f32::from_bits(moved[3].1[4].to_bits() + 1); let some = wrong(&moved);
    assert!(some.len() == 1 && some[0].starts_with("granite number 4"), "the planted fault is not named: {some:?}");
}
