//! Lane GW's pins from the referee, H-R (`engine/kernel/SPEC_GOLDWORM.md` section 9): `pinsgw.json`, the logit and state
//! files, and `gwdraws.bin` (every drawn input, the file every producer reads).
//!   pingw <data dir> <pins json path>
//!
//! `gwdraws.bin`, little-endian, records in this order, each opened by a u32 tag:
//! - tag 1, `gw-read`, one record per case: `n` (u32), `e` (f32), the axis kind (u32: 0 uniform, 1 drawn, 2 first coordinate,
//!   3 last coordinate, 4 twice the first coordinate), then `f` (n f32), then `a` (n f32);
//! - tag 2, `gw-leaf`: the count (u32), then every `x` (f32), in call order;
//! - tag 3, `gw-dot`, one record per case: `n` (u32), the operand kind (u32: 0 drawn, 1 subnormal, 2 product below 2^-126),
//!   then `pa` (n f32), then `pb` (n f32).
//! Drawn values come from `$sm64_at(GWPINS01, i)`, restarted per pin, in the order the records are written.

use holon_kernel_ref::goldworm::*;
use trace_engine::{self as te, D, VOC};

fn h32(x: f32) -> String {
    format!("\"{:08x}\"", x.to_bits())
}
fn hexes(v: &[f32]) -> String {
    format!("[{}]", v.iter().map(|&x| h32(x)).collect::<Vec<_>>().join(","))
}
fn le(v: &[f32], out: &mut Vec<u8>) {
    for x in v {
        out.extend_from_slice(&x.to_le_bytes());
    }
}
fn u32le(x: u32, out: &mut Vec<u8>) {
    out.extend_from_slice(&x.to_le_bytes());
}

/// A cursor over the restarted stream of one pin.
struct Draws(u64);
impl Draws {
    fn unit(&mut self) -> f32 {
        self.0 += 1;
        draw_unit(self.0 - 1)
    }
    fn wide(&mut self) -> f32 {
        self.0 += 1;
        draw_wide(self.0 - 1)
    }
    fn keep(&mut self) -> f32 {
        self.0 += 1;
        draw_keep(self.0 - 1)
    }
    fn sub(&mut self) -> f32 {
        self.0 += 1;
        draw_subnormal(self.0 - 1)
    }
}

fn main() {
    sha256_self_test();
    let a: Vec<String> = std::env::args().collect();
    let (dir, json_path) = (a[1].clone(), a[2].clone());
    std::fs::create_dir_all(&dir).unwrap();
    let mut j: Vec<String> = vec![];
    let mut draws_bin: Vec<u8> = vec![];
    j.push(format!("\"spec\":\"engine/kernel/SPEC_GOLDWORM.md\",\"producer\":\"H-R\",\"plant\":\"{}\"", PLANT.unwrap_or("none")));

    // ---------------------------------------------------------------- the cores
    let cores: Vec<(&str, usize, usize, Vec<f32>)> = CORES.iter().map(|&(n, q, at)| (n, q, at, synthetic_core(q, at))).collect();
    let mut cj = vec![];
    for (n, q, at, c) in &cores {
        cj.push(format!("{{\"core\":\"{n}\",\"q\":{q},\"atoms\":{at},\"floats\":{},\"sha256\":\"{}\"}}", c.len(), sha256(&core_bytes(c))));
    }
    j.push(format!("\"cores\":[{}]", cj.join(",")));

    // ---------------------------------------------------------------- gw-logits and gw-state
    let mut lj = vec![];
    let mut sj = vec![];
    let mut t1_first100: std::collections::HashMap<&str, Vec<u32>> = Default::default();
    for (cn, q, at, c) in &cores {
        for (sn, ops) in sequences() {
            let mut gw = Gw::new();
            assert_eq!(gw.core(*q as i32, *at as i32, c.clone()), 1);
            let mut file: Vec<u8> = vec![];
            let mut states_file: Vec<u8> = vec![];
            let mut picks: Vec<(usize, Vec<f32>)> = vec![];
            let mut state_picks: Vec<(usize, Vec<Vec<f32>>)> = vec![];
            let nsteps = ops.iter().filter(|o| matches!(o, Op::Step(_))).count();
            let mut s = 0usize;
            let mut bits: Vec<u32> = vec![];
            for op in &ops {
                match op {
                    Op::Reset => gw.reset(),
                    Op::Step(b) => {
                        let lg = gw.step(*b as i32).expect("a finite run").to_vec();
                        le(&lg, &mut file);
                        bits.extend(lg.iter().map(|x| x.to_bits()));
                        if s == 0 || s == 127 || s == nsteps - 1 {
                            picks.push((s, lg.clone()));
                        }
                        let want_states = (*cn == "S32" || *cn == "S64") && sn == "T2";
                        if want_states {
                            let st: Vec<Vec<f32>> = (0..13).map(|w| gw.state(w).unwrap()).collect();
                            for v in &st {
                                le(v, &mut states_file);
                            }
                            if s == 0 || s == 127 || s == nsteps - 1 {
                                state_picks.push((s, st));
                            }
                        }
                        s += 1;
                    }
                }
            }
            if sn == "T1" {
                t1_first100.insert(cn, bits[..100 * VOC].to_vec());
            }
            if sn == "T4" {
                let t1 = &t1_first100[cn];
                let same = bits[100 * VOC..] == t1[..];
                println!("check {cn}/T4: steps 100 to 199 equal T1's steps 0 to 99: {same}");
            }
            let fname = format!("gw-logits_{cn}_{sn}.f32");
            std::fs::write(format!("{dir}/{fname}"), &file).unwrap();
            let h = sha256(&file);
            println!("gw-logits {cn}/{sn}: {nsteps} steps, sha256 {h}");
            lj.push(format!(
                "{{\"core\":\"{cn}\",\"seq\":\"{sn}\",\"steps\":{nsteps},\"file\":\"{fname}\",\"sha256\":\"{h}\",\"at\":[{}]}}",
                picks.iter().map(|(s, v)| format!("{{\"step\":{s},\"logits\":{}}}", hexes(v))).collect::<Vec<_>>().join(",")
            ));
            if !states_file.is_empty() {
                let sname = format!("gw-state_{cn}_{sn}.f32");
                std::fs::write(format!("{dir}/{sname}"), &states_file).unwrap();
                let hs = sha256(&states_file);
                println!("gw-state {cn}/{sn}: sha256 {hs}");
                sj.push(format!(
                    "{{\"core\":\"{cn}\",\"seq\":\"{sn}\",\"file\":\"{sname}\",\"sha256\":\"{hs}\",\"at\":[{}]}}",
                    state_picks
                        .iter()
                        .map(|(s, st)| format!("{{\"step\":{s},\"states\":[{}]}}", st.iter().map(|v| hexes(v)).collect::<Vec<_>>().join(",")))
                        .collect::<Vec<_>>()
                        .join(",")
                ));
            }
        }
    }
    j.push(format!("\"gw-logits\":[{}]", lj.join(",")));
    j.push("\"gw-fit\":\"pending, digest to come: GEN-1's staked fit writes FIT32\"".to_string());
    j.push(format!("\"gw-state\":[{}]", sj.join(",")));

    // ---------------------------------------------------------------- gw-codes
    let mut codej = vec![];
    for (cn, q, at, c) in cores.iter().filter(|(n, ..)| *n == "S32" || *n == "S32P") {
        let mut gw = Gw::new();
        gw.core(*q as i32, *at as i32, c.clone());
        let mut file = vec![];
        for l in 0..6 {
            for side in 0..2 {
                for n in 0..768 {
                    le(&gw.code(l, side, n).unwrap(), &mut file);
                }
            }
        }
        let picks = [(0, 0, 0), (0, 1, 0), (5, 1, 767)].map(|(l, s, n)| format!("{{\"l\":{l},\"side\":{s},\"n\":{n},\"code\":{}}}", hexes(&gw.code(l, s, n).unwrap())));
        let h = sha256(&file);
        println!("gw-codes {cn}: 9216 codes, sha256 {h}");
        codej.push(format!("{{\"core\":\"{cn}\",\"codes\":9216,\"sha256\":\"{h}\",\"at\":[{}]}}", picks.join(",")));
    }
    j.push(format!("\"gw-codes\":[{}]", codej.join(",")));

    // ---------------------------------------------------------------- gw-hash
    {
        let mut gw = Gw::new();
        gw.core(32, 192, cores[0].3.clone());
        let mut file = vec![];
        for l in 0..6 {
            for side in 0..2 {
                for n in 0..768 {
                    for jj in 0..4 {
                        file.extend_from_slice(&gw.hash(l, side, n, jj).unwrap().to_le_bytes());
                    }
                }
            }
        }
        let mut twelve = vec![];
        for (l, s, n) in [(0, 0, 0), (0, 1, 0), (5, 1, 767)] {
            for jj in 0..4 {
                twelve.push(format!("\"{:016x}\"", gw.hash(l, s, n, jj).unwrap()));
            }
        }
        let h = sha256(&file);
        println!("gw-hash: 36864 values, sha256 {h}");
        j.push(format!("\"gw-hash\":{{\"values\":36864,\"sha256\":\"{h}\",\"twelve\":[{}]}}", twelve.join(",")));
    }

    // ---------------------------------------------------------------- gw-read
    {
        let mut gw = Gw::new();
        let mut dr = Draws(0);
        let mut file = vec![];
        let mut cases = 0usize;
        let mut refused = 0usize;
        let mut picks = vec![];
        for &n in &[1usize, 3, 48, 192, 768] {
            let drawn_axis: Vec<f32> = (0..n).map(|_| dr.unit()).collect();
            let mut es = vec![0.0f32, 0.25, 0.5, 1.0];
            for _ in 0..64 {
                es.push(dr.keep());
            }
            for kind in 0u32..5 {
                let axis: Vec<f32> = match kind {
                    0 => vec![1.0; n],
                    1 => drawn_axis.clone(),
                    2 => (0..n).map(|i| if i == 0 { 1.0 } else { 0.0 }).collect(),
                    3 => (0..n).map(|i| if i == n - 1 { 1.0 } else { 0.0 }).collect(),
                    _ => (0..n).map(|i| if i == 0 { 2.0 } else { 0.0 }).collect(),
                };
                for &e in &es {
                    let f: Vec<f32> = (0..n).map(|_| dr.unit()).collect();
                    u32le(1, &mut draws_bin);
                    u32le(n as u32, &mut draws_bin);
                    le(&[e], &mut draws_bin);
                    u32le(kind, &mut draws_bin);
                    le(&f, &mut draws_bin);
                    le(&axis, &mut draws_bin);
                    cases += 1;
                    match gw.read(n as i32, e, &f, &axis) {
                        Ok((out, across)) => {
                            le(&out, &mut file);
                            le(&across, &mut file);
                            if n == 3 && (e == 0.25 || e == 1.0) {
                                picks.push(format!("{{\"n\":3,\"axis\":{kind},\"e\":{},\"out\":{},\"across\":{}}}", h32(e), hexes(&out), hexes(&across)));
                            }
                        }
                        Err(w) => {
                            refused += 1;
                            u32le(w as u32, &mut file);
                        }
                    }
                }
            }
        }
        let h = sha256(&file);
        println!("gw-read: {cases} cases, {refused} refused, sha256 {h}");
        j.push(format!("\"gw-read\":{{\"cases\":{cases},\"refused\":{refused},\"sha256\":\"{h}\",\"at\":[{}]}}", picks.join(",")));
    }

    // ---------------------------------------------------------------- gw-leaf
    {
        let mut gw = Gw::new();
        let mut dr = Draws(0);
        let mut xs: Vec<f32> = (0..4096).map(|_| dr.wide()).collect();
        let nb = |b: u32| [f32::from_bits(b - 1), f32::from_bits(b), f32::from_bits(b + 1)];
        xs.extend(nb(0xC2AE_999A)); // XLO
        xs.extend(nb(0x42B1_6666)); // XHI
        xs.extend(nb(0x42B0_C0A6)); // the smallest f32 with k = 128
        xs.extend([0.0f32, -0.0, f32::INFINITY, f32::from_bits(0x0DA2_4260), f32::from_bits(0x8DA2_4260)]);
        u32le(2, &mut draws_bin);
        u32le(xs.len() as u32, &mut draws_bin);
        le(&xs, &mut draws_bin);
        let mut file = vec![];
        let mut named = vec![];
        let mut put = |gw: &mut Gw, name: &str, x: f32, file: &mut Vec<u8>, named: &mut Vec<String>| {
            let before = gw.refusals();
            let r = match name {
                "exp" => gw.exp(x),
                "tanh" => gw.tanh(x),
                _ => gw.gelu(x),
            };
            let refused = gw.refusals() != before;
            le(&[r], file);
            u32le(refused as u32, file);
            if !x.is_finite() || x.to_bits() & 0x7FFF_FFFF >= 0x42B0_0000 || x == 0.0 || x.abs() < 1e-29 {
                named.push(format!("{{\"leaf\":\"{name}\",\"x\":{},\"r\":{},\"refused\":{refused}}}", h32(x), h32(r)));
            }
        };
        for name in ["exp", "tanh", "gelu"] {
            for &x in &xs {
                put(&mut gw, name, x, &mut file, &mut named);
            }
            if name != "gelu" {
                put(&mut gw, name, f32::NEG_INFINITY, &mut file, &mut named);
            }
        }
        let h = sha256(&file);
        println!("gw-leaf: {} inputs per leaf, sha256 {h}", xs.len());
        j.push(format!("\"gw-leaf\":{{\"inputs\":{},\"sha256\":\"{h}\",\"named\":[{}]}}", xs.len(), named.join(",")));
    }

    // ---------------------------------------------------------------- gw-dot
    {
        let mut gw = Gw::new();
        let mut dr = Draws(0);
        let mut rows = vec![];
        let tiny = f32::from_bits(0x1F80_0000); // 2^-64
        for &n in &[1usize, 48, 192, 767, 768] {
            for kind in 0u32..3 {
                let (pa, pb): (Vec<f32>, Vec<f32>) = match kind {
                    0 => ((0..n).map(|_| dr.unit()).collect(), (0..n).map(|_| dr.unit()).collect()),
                    1 => ((0..n).map(|_| dr.sub()).collect(), (0..n).map(|_| dr.unit()).collect()),
                    _ => ((0..n).map(|_| dr.unit() * tiny).collect(), (0..n).map(|_| dr.unit() * tiny).collect()),
                };
                u32le(3, &mut draws_bin);
                u32le(n as u32, &mut draws_bin);
                u32le(kind, &mut draws_bin);
                le(&pa, &mut draws_bin);
                le(&pb, &mut draws_bin);
                let r = gw.dot(n as i32, &pa, &pb);
                rows.push(format!("{{\"n\":{n},\"kind\":{kind},\"r\":{}}}", h32(r)));
            }
        }
        println!("gw-dot: {} cases", rows.len());
        j.push(format!("\"gw-dot\":[{}]", rows.join(",")));
    }

    // ---------------------------------------------------------------- gw-refuse
    {
        let mut rows: Vec<String> = vec![];
        let mut gw = Gw::new();
        let mut rec = |gw: &Gw, call: &str, ret: String| rows.push(format!("{{\"call\":\"{call}\",\"ret\":{ret},\"refusals\":{},\"why\":{}}}", gw.refusals(), gw.why()));
        let r = gw.step(65).map(|_| 1).unwrap_or(0);
        rec(&gw, "gw_step(65) before gw_core", r.to_string());
        for (q, at) in [(0, 192), (65, 192), (32, 0), (32, 193)] {
            let r = gw.core(q, at, vec![]);
            rec(&gw, &format!("gw_core({q}, {at})"), r.to_string());
        }
        let s32 = cores[0].3.clone();
        let mut nan = s32.clone();
        nan[12345] = f32::NAN;
        let r = gw.core(32, 192, nan);
        rec(&gw, "gw_core(32, 192), one NaN", r.to_string());
        let mut inf = s32.clone();
        inf[54321] = f32::INFINITY;
        let r = gw.core(32, 192, inf);
        rec(&gw, "gw_core(32, 192), one +inf", r.to_string());
        let r = gw.core(32, 192, s32.clone());
        rec(&gw, "gw_core(32, 192), S32", r.to_string());
        let r = gw.state(0).map(|_| 1).unwrap_or(0);
        rec(&gw, "gw_state(0) before a step", r.to_string());
        for b in [256, -1] {
            let r = gw.step(b).map(|_| 1).unwrap_or(0);
            rec(&gw, &format!("gw_step({b})"), r.to_string());
        }
        let r = gw.step(65).map(|_| 1).unwrap_or(0);
        rec(&gw, "gw_step(65)", r.to_string());
        let r = gw.state(13).map(|_| 1).unwrap_or(0);
        rec(&gw, "gw_state(13)", r.to_string());
        for (l, s, n) in [(6, 0, 0), (0, 2, 0), (0, 0, 768)] {
            let r = gw.code(l, s, n).map(|_| 1).unwrap_or(0);
            rec(&gw, &format!("gw_code({l}, {s}, {n})"), r.to_string());
        }
        let r = gw.hash(0, 0, 0, 4).map(|h| h as i64).unwrap_or(0);
        rec(&gw, "gw_hash(0, 0, 0, 4)", r.to_string());
        let one = [1.0f32; 2];
        let big = [3e38f32, 3e38];
        let reads: [(&str, i32, f32, [f32; 2], [f32; 2]); 7] = [
            ("gw_read(0, 0.5)", 0, 0.5, one, one),
            ("gw_read(769, 0.5)", 769, 0.5, one, one),
            ("gw_read(2, 1.5)", 2, 1.5, one, one),
            ("gw_read(2, NaN)", 2, f32::NAN, one, one),
            ("gw_read(2, 0.5), an operand +inf", 2, 0.5, [f32::INFINITY, 1.0], one),
            ("gw_read(2, 0.5), PB . PB = 0", 2, 0.5, one, [0.0, 0.0]),
            ("gw_read(2, 0.5), a NaN result", 2, 0.5, big, big),
        ];
        for (name, n, e, pa, pb) in reads {
            let mut a = vec![0f32; 768];
            let mut b = vec![0f32; 768];
            a[..2].copy_from_slice(&pa);
            b[..2].copy_from_slice(&pb);
            let r = gw.read(n, e, &a, &b).map(|_| 1).unwrap_or(0);
            rec(&gw, name, r.to_string());
        }
        let r = gw.exp(f32::NAN);
        rec(&gw, "gw_exp(NaN)", h32(r));
        let r = gw.gelu(f32::NEG_INFINITY);
        rec(&gw, "gw_gelu(-inf)", h32(r));
        let r = gw.dot(0, &[0.0; 768], &[0.0; 768]);
        rec(&gw, "gw_dot(0)", h32(r));
        let mut a = vec![0f32; 768];
        let mut b = vec![0f32; 768];
        a[..2].copy_from_slice(&big);
        b[..2].copy_from_slice(&[2.0, -2.0]);
        let r = gw.dot(2, &a, &b);
        rec(&gw, "gw_dot(2), products overflowing to inf - inf", h32(r));
        a[0] = f32::INFINITY;
        let r = gw.dot(2, &a, &b);
        rec(&gw, "gw_dot(2), an operand +inf", h32(r));
        // the 257th step
        gw.reset();
        for b in 0..256 {
            gw.step(b).unwrap();
        }
        let r = gw.step(0).map(|_| 1).unwrap_or(0);
        rec(&gw, "gw_step(0) at pos 256", r.to_string());
        // the overflow core on T1: steps 0 to 64 finite, step 65 refused
        let mut g2 = Gw::new();
        g2.core(32, 192, overflow_core());
        let mut refused_at = None;
        for b in 0..256 {
            if g2.step(b).is_err() {
                refused_at = Some(b);
                break;
            }
        }
        rec(&g2, &format!("the overflow core on T1: refused at step {}", refused_at.map(|s| s.to_string()).unwrap_or("none".into())), refused_at.map(|s| s.to_string()).unwrap_or("-1".into()));
        println!("gw-refuse: the overflow core refuses at step {refused_at:?} (section 9: 65)");
        let r = g2.step(66).map(|_| 1).unwrap_or(0);
        rec(&g2, "gw_step(66) after the refusal", r.to_string());
        let r = g2.pos();
        rec(&g2, "gw_pos() after the refusal", r.to_string());
        g2.reset();
        let r = g2.step(0).map(|_| 1).unwrap_or(0);
        rec(&g2, "gw_step(0) after gw_reset", r.to_string());
        println!("gw-refuse: {} rows", rows.len());
        j.push(format!("\"gw-refuse\":[{}]", rows.join(",")));
    }

    let hd = sha256(&draws_bin);
    std::fs::write(format!("{dir}/gwdraws.bin"), &draws_bin).unwrap();
    println!("gwdraws.bin: {} bytes, sha256 {hd}", draws_bin.len());
    j.insert(1, format!("\"gwdraws\":{{\"file\":\"gwdraws.bin\",\"bytes\":{},\"sha256\":\"{hd}\"}}", draws_bin.len()));
    let _ = (D, te::exp_ as fn(f32) -> f32);
    let json = format!("{{{}}}\n", j.join(",\n"));
    std::fs::write(&json_path, &json).unwrap();
    println!("{json_path}: sha256 {}", sha256(json.as_bytes()));
}
