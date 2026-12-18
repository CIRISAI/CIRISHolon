//! Writes the clear-surface demo scene to stdout: `cargo run -p holon-draw --example surface_demo > crates/holon-draw/web/surface_demo.json`.
fn main() {
    print!("{}", holon_draw::shade::demo_json());
}
