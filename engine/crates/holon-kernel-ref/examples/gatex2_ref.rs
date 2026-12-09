//! SPEC_B2X section 5: tier X2's referee legs and referee-side gates, written to `engine/kernel/x2ref.json` for
//! `gatex2.mjs`. XG2's leg (`frames_exact::frame`), XG4's exact leg (`b2_bridge_ref::u_read_e3_pi4_exact`), XG8 (the
//! two Trig modes, with its plant), LX1's `U_read` exact leg, LX1's QVM leg (through `examples/b2_bridge.rs`'s
//! functions, included unchanged), LX1's `holon::stabrank` classification of X2's states, and LX2's closed forms in
//! `Trig::Kernel`.
//! Usage (from `engine/`): `cargo run --release -p holon-kernel-ref --example gatex2_ref`

/// B2-BRIDGE's QVM legs, read from the unchanged `examples/b2_bridge.rs` (its `prep_2q`, `qasm_2q_gen` and
/// `basis_rot_2q` tables), and run on the QVM (`holon-qasm`) the way its GATE B4 and line L3 run them.
mod b2b {
    use holon::ledger::Cyc as LedgerCyc;
    use holon::stabrank::Stab;
    use holon_qasm::{parse, run, Mutation, Tier};

    const SRC: &str = include_str!("../../holon-closure/examples/b2_bridge.rs");

    /// The `"key" => "value",` arms of `fn <name>` in b2_bridge.rs.
    fn table(name: &str) -> Vec<(String, String)> {
        let start = SRC.find(&format!("fn {name}(")).expect("leg function in b2_bridge.rs");
        let body = &SRC[start..];
        let end = body.find("\n}\n").expect("function end");
        let mut out = Vec::new();
        for line in body[..end].lines() {
            let t = line.trim();
            if let Some((k, v)) = t.split_once(" => ") {
                let k = k.trim_matches('"');
                let v = v.trim_end_matches(',').trim_matches('"');
                if !k.contains(' ') && !v.contains("panic!") {
                    out.push((k.to_string(), v.to_string()));
                }
            }
        }
        out
    }

    fn look(name: &str, key: &str) -> String {
        table(name).into_iter().find(|(k, _)| k == key).unwrap_or_else(|| panic!("{name}: {key}")).1
    }

    /// The QVM distribution of `gen` on `probe` in `basis` (0 Z, 1 X, 2 Y), `[p00, p01, p10, p11]`, Statevector tier.
    pub fn qvm_dist(gen: &str, probe: &str, basis: u8) -> [f64; 4] {
        let src = format!(
            "OPENQASM 2.0;\nqreg q[2];\ncreg c[2];\n{}\n{}\n{}\nmeasure q[0] -> c[1];\nmeasure q[1] -> c[0];\n",
            look("prep_2q", probe),
            look("qasm_2q_gen", gen),
            look("basis_rot_2q", if basis < 2 { ["0", "1"][basis as usize] } else { "_" })
        );
        let circ = parse(&src).expect("parse");
        let d = run(&circ, Tier::Statevector, Mutation::None);
        let g = |k: &str| *d.get(k).unwrap_or(&0.0);
        [g("00"), g("01"), g("10"), g("11")]
    }

    pub fn is_stab(v: &[LedgerCyc]) -> bool {
        Stab::recognize_cyc(2, v).is_some()
    }

    pub fn ledger(c: [i128; 4], m: i32) -> LedgerCyc {
        LedgerCyc { c, m }
    }
}

use holon_closure::b2_bridge_ref::u_read_e3_pi4_exact;
use holon_closure::barrington2_ref::{ExactSchedules, Mx4};
use holon_closure::frames_exact::frame;
use holon_kernel_ref::x2::*;

const OFF: u64 = 0xcbf2_9ce4_8422_2325;
fn hx(v: u64) -> String {
    format!("\"{v:016x}\"")
}
fn fl(v: f64) -> String {
    format!("{v:e}")
}

/// `M p` for an exact `Mx4<32>` and an exact probe, as X2's normalised register digest.
fn apply_mx4(m: &Mx4<32>, e: i32, p: &[C32; 4]) -> u64 {
    let mut out = [c_zero(); 4];
    for r in 0..4 {
        let mut s = c_zero();
        for c in 0..4 {
            s = c_add(&s, &c_mul(&m.m[4 * r + c].c, &p[c]));
        }
        out[r] = s;
    }
    let mut ne = m.e as i32 + e;
    reduce(&mut ne, &mut out);
    exact_digest_of(ne, &out)
}

fn main() {
    let mut out = String::from("{\n");

    // XG2's leg: frames32's exact digests had X2's symbol been frames_exact::frame
    let mut h0 = OFF;
    let mut h1 = OFF;
    let mut hs1 = Vec::with_capacity(32768);
    for mi in 0..32768 {
        let mc = mode_comps(mi);
        let f = frame::<32>(32, [mc[0] as usize, mc[1] as usize, mc[2] as usize]);
        let u = [f.m[0].c, f.m[1].c, f.m[2].c, f.m[3].c];
        let z = c_zero();
        for col in [0, 1] {
            let mut a = [u[col], z, u[2 + col], z];
            let mut e = f.e as i32;
            reduce(&mut e, &mut a);
            h0 = fnv_feed(h0, &exact_digest_of(e, &a).to_le_bytes());
        }
        for col in [0, 1] {
            let mut a = [u[col], u[2 + col], z, z];
            let mut e = f.e as i32;
            reduce(&mut e, &mut a);
            hs1.push(exact_digest_of(e, &a));
        }
    }
    for d in &hs1 {
        h1 = fnv_feed(h1, &d.to_le_bytes());
    }
    out += &format!("  \"xg2_frames_exact\": [{}, {}],\n", hx(h0), hx(h1));

    // XG4's exact leg and LX1's U_read leg: (I x y) K(pi/4) (I x y^-1) on the six probes / four basis probes
    let sched = ExactSchedules::build();
    let ur = u_read_e3_pi4_exact(&sched);
    let mut xg4 = Vec::new();
    for kind in 0..6 {
        let (e, p) = X2::probe_exact(kind);
        xg4.push(hx(apply_mx4(&ur, e, &p)));
    }
    out += &format!("  \"xg4_uread_exact\": [{}],\n", xg4.join(", "));

    // XG8: TRIG2X in Kernel against Platform, entry for entry, within 4e-16; plant: one COS32 entry in [0.5, 1) moved 8 ulp
    let xk = loaded(Trig::Kernel);
    let xp = loaded(Trig::Platform);
    let tk: Vec<f64> = xk.cos32.iter().chain(xk.sin32.iter()).copied().collect();
    let tp: Vec<f64> = xp.cos32.iter().chain(xp.sin32.iter()).copied().collect();
    let worst = |a: &[f64]| a.iter().zip(&tp).map(|(k, p)| (k - p).abs()).fold(0.0f64, f64::max);
    let w0 = worst(&tk);
    let mut tplant = tk.clone();
    let j = (0..32).find(|&j| tplant[j] >= 0.5 && tplant[j] < 1.0).unwrap();
    tplant[j] = f64::from_bits(tplant[j].to_bits() + 8);
    let w1 = worst(&tplant);
    let differ = tk.iter().zip(&tp).filter(|(k, p)| k.to_bits() != p.to_bits()).count();
    out += &format!(
        "  \"xg8\": {{\"count\": 64, \"worst\": {}, \"differ_bits\": {}, \"green\": {}, \"plant_entry\": {}, \"plant_worst\": {}, \"plant_convicted\": {}}},\n",
        fl(w0), differ, w0 <= 4e-16, j, fl(w1), w1 > 4e-16
    );

    // LX1's QVM leg: six Clifford+T generators, six probes, bases Z, X, Y
    let qgen = ["K_pi4", "U_read", "W_c", "W_ci", "W_a", "W_y"];
    let qprobe = ["00", "01", "10", "11", "++", "+0"];
    let mut q = Vec::new();
    for g in qgen {
        for p in qprobe {
            for b in 0..3u8 {
                let d = b2b::qvm_dist(g, p, b);
                q.push(format!("[{}]", d.iter().map(|v| fl(*v)).collect::<Vec<_>>().join(", ")));
            }
        }
    }
    out += &format!("  \"lx1_qvm\": [{}],\n", q.join(", "));

    // LX1's stabrank: X2's (referee, kernel mode, bit for bit with the kernel by XG1) exact Arm E outputs on the seven
    // (generator, probe) pairs B2-BRIDGE classified (B2_BRIDGE_STAKE.md line 128, B2_BRIDGE_RESULTS.md line 20: stabrank
    // 7/7), narrowed to Z[e^{i pi/4}] (the narrow::<8> path): K|++>, U_read|++>, U_read|+0>, W_a|++>, W_c|++>, W_ci|++>
    // stabilizer, W_y|+0> non-stabilizer. W_x, which B2-BRIDGE did not classify, is reported on all six probes, apart.
    let mut x = loaded(Trig::Kernel);
    let classify = |x: &X2| -> (bool, bool) {
        let mut narrowed = true;
        let mut v = Vec::new();
        for a in &x.exa {
            let mut c = [0i128; 4];
            for (jj, &co) in a.iter().enumerate() {
                if jj % 8 == 0 {
                    c[jj / 8] = co as i128;
                } else if co != 0 {
                    narrowed = false;
                }
            }
            v.push(b2b::ledger(c, 2 * x.e2x));
        }
        (narrowed, narrowed && b2b::is_stab(&v))
    };
    let pairs: [(usize, i32); 7] = [(0, 4), (1, 4), (1, 5), (4, 4), (2, 4), (3, 4), (5, 5)];
    let mut st = Vec::new();
    for &(g, probe) in &pairs {
        assert!(x.run(&expand(&program(g), probe, 2.0, 1)));
        let (narrowed, stab) = classify(&x);
        st.push(format!("{{\"gen\": \"{}\", \"probe\": {}, \"narrowed\": {}, \"stabilizer\": {}}}", GEN_NAMES[g], probe, narrowed, stab));
    }
    out += &format!("  \"lx1_stab\": [{}],\n", st.join(", "));
    let mut wx = Vec::new();
    for probe in 0..6 {
        assert!(x.run(&expand(&program(6), probe, 2.0, 1)));
        let (narrowed, stab) = classify(&x);
        wx.push(format!("{{\"gen\": \"W_x\", \"probe\": {}, \"narrowed\": {}, \"stabilizer\": {}}}", probe, narrowed, stab));
    }
    out += &format!("  \"wx_stab_report\": [{}],\n", wx.join(", "));

    // LX2's closed forms in Trig::Kernel: delta = m g - pi/4; a, c: 2|sin(delta/2)|; y: 2|sin delta| sin(pi/8);
    // x: 2|sin delta| sin(pi/16). Order f in {a, x, y, c}.
    let pi = f64::from_bits(PI_BITS);
    let s8 = holon_kernel_ref::loop1::sincos(pi / 8.0).0;
    let s16 = holon_kernel_ref::loop1::sincos(pi / 16.0).0;
    let mut cf = Vec::new();
    for &h in &H {
        let g = X2::g(h);
        let m = m_of(g);
        let delta = (m as f64) * g - pi / 4.0;
        let sh = holon_kernel_ref::loop1::sincos(0.5 * delta).0.abs();
        let sd = holon_kernel_ref::loop1::sincos(delta).0.abs();
        let row = [2.0 * sh, (2.0 * sd) * s16, (2.0 * sd) * s8, 2.0 * sh];
        cf.push(format!(
            "{{\"h\": {}, \"g\": {}, \"m\": {}, \"closed\": [{}]}}",
            fl(h), fl(g), m, row.iter().map(|v| fl(*v)).collect::<Vec<_>>().join(", ")
        ));
    }
    out += &format!("  \"lx2_closed\": [{}]\n", cf.join(", "));
    out += "}\n";

    let path = concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel/x2ref.json");
    std::fs::write(path, &out).expect("write x2ref.json");
    println!("x2ref.json written; XG8 worst {w0:e} ({differ} of 64 differ in bits), plant {w1:e}");
    println!("{}", st.join("\n"));
    println!("{}", wx.join("\n"));
}
