//! R22: the writers and readers of a trained arm. One thread. Every text is given with its sha256 and refused when
//! the digest differs; every output directory gets a `manifest.json`. The commands are [`holon_reason_train::f2rcmd`]
//! (its head lists them); a refusal is printed and the tool exits with status 2.

fn main() {
    let a: Vec<String> = std::env::args().collect();
    match holon_reason_train::f2rcmd::run(&a) {
        Ok(s) => print!("{s}"),
        Err(e) => {
            eprintln!("f2r: {e}");
            std::process::exit(2)
        }
    }
}
