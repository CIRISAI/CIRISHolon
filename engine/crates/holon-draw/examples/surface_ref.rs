//! Writes the clear-surface referee's fixture to stdout: `cargo run -p holon-draw --example surface_ref > crates/holon-draw/web/surface_ref.json`.
fn main() {
    print!("{}", holon_draw::shade::referee_json());
}
