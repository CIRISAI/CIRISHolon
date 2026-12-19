//! SPEC_B2X section 7: the pins of tier X2 in kernel mode, written to `engine/kernel/pinsx2.json` (XG1).
//! Usage (from `engine/`): `cargo run --release -p holon-kernel-ref --example pinx2`

use holon_kernel_ref::x2::*;

const OFF: u64 = 0xcbf2_9ce4_8422_2325;
fn hx(v: u64) -> String {
    format!("\"{v:016x}\"")
}

fn main() {
    let mut x = loaded(Trig::Kernel);
    let mut out = String::from("{\n");

    // frames32
    let mut h0 = OFF;
    for m in 0..32768 {
        for kind in [0, 2] {
            assert_eq!(x.init(m, 0, kind), 1);
            assert_eq!(x.frame(0), 1);
            h0 = fnv_feed(h0, &x.exact_digest().to_le_bytes());
        }
    }
    let mut h1 = OFF;
    for m in 0..32768 {
        for kind in [0, 1] {
            assert_eq!(x.init(0, m, kind), 1);
            assert_eq!(x.frame(1), 1);
            h1 = fnv_feed(h1, &x.exact_digest().to_le_bytes());
        }
    }
    out += &format!("  \"frames32\": [{}, {}],\n", hx(h0), hx(h1));

    // generators, Arm E (h = 2, one contact), six probes
    let mut gens = Vec::new();
    for g in 0..7 {
        for kind in 0..6 {
            let calls = expand(&program(g), kind, 2.0, 1);
            assert!(x.run(&calls));
            gens.push(format!("[{}, {}, {}]", hx(x.digest()), hx(x.exact_digest()), hx(calls_digest(&calls))));
        }
    }
    out += &format!("  \"generators\": [{}],\n", gens.join(", "));

    // carry: Arm S, f in {a, x, y, c} = generators W_a, W_x, W_y, W_c
    let fgen = [4usize, 6, 5, 2];
    let mut carry = Vec::new();
    for &h in &H {
        let g = X2::g(h);
        let m = m_of(g);
        for &gi in &fgen {
            for kind in 0..4 {
                let calls = expand(&program(gi), kind, h, m);
                assert!(x.run(&calls));
                carry.push(hx(x.digest()));
            }
        }
    }
    out += &format!("  \"carry\": [{}],\n", carry.join(", "));

    // keep: per h, per probe 0..5: x2_contact(h, 1); then x2_align(1), x2_contact(h, 0), x2_align(0)
    let mut keep = Vec::new();
    let mut keep_exact = Vec::new();
    for &h in &H {
        for kind in 0..6 {
            assert!(x.run(&[Call::Init(0, 0, kind), Call::Contact(h, 1)]));
            keep.push(hx(x.digest()));
            if h == 2.0 {
                keep_exact.push(hx(x.exact_digest()));
            }
            assert!(x.run(&[Call::Init(0, 0, kind), Call::Align(1), Call::Contact(h, 0), Call::Align(0)]));
            keep.push(hx(x.digest()));
        }
    }
    out += &format!("  \"keep\": [{}],\n", keep.join(", "));
    out += &format!("  \"keep_exact\": [{}],\n", keep_exact.join(", "));

    // tomography: T in {16, 128, 512, 4096}, h = 3/T, probes kinds 0, 2, 5, 6, x2_contact(h, 0); AMP2X's words
    let mut tomo = Vec::new();
    for t in [16.0f64, 128.0, 512.0, 4096.0] {
        let h = 3.0 / t;
        for kind in [0, 2, 5, 6] {
            assert!(x.run(&[Call::Init(0, 0, kind), Call::Contact(h, 0)]));
            let w: Vec<String> = x.amp.iter().map(|v| hx(v.to_bits())).collect();
            tomo.push(format!("[{}]", w.join(", ")));
        }
    }
    out += &format!("  \"tomography\": [{}],\n", tomo.join(", "));

    // TRIG2X (kernel mode), for XG9's host conversion
    let t: Vec<String> = x.cos32.iter().chain(x.sin32.iter()).map(|v| hx(v.to_bits())).collect();
    out += &format!("  \"trig2x\": [{}]\n", t.join(", "));
    out += "}\n";

    let path = concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel/pinsx2.json");
    std::fs::write(path, &out).expect("write pinsx2.json");
    println!("pinsx2.json written: frames32 {h0:016x} {h1:016x}, {} generator runs, {} carry, {} keep, {} tomography", gens.len(), carry.len(), keep.len(), tomo.len());
}
