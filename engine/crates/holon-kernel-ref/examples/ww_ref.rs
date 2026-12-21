//! WATER-WALK-1's real-space referee as a program (`holon_kernel_ref::water_walk`; stake section 8). Subcommands:
//!
//! - `places [--plant-g1]`: the exact places and shares (gate G1), TSV rows `frame r x y z share` (half-cells) and
//!   `ind|coh|d3q19 x y z share` (cells; half-cells under the plant), shares as reduced fractions;
//! - `tables`: every arm's binary64 table as hex bits (the kernel's and the WGSL layout's input), TSV;
//! - `run --arm A --box nx,ny,nz --beats B [--walls] [--force-exp e] [--threads t] [--plant-fma] [--plant-rev s]`: reads
//!   the start state from stdin (binary64, little-endian, site order x fastest, each site's numbers in order), runs, and
//!   writes the state to stdout the same way; the least `f_c / W_c` formed goes to stderr as `gmin <hex bits>`;
//! - `depth --arm A [--walls] [--force-exp e]`: the longest rounding chain of a site's beat (gate G4).
use holon_kernel_ref::water_walk as ww;
use std::io::{Read, Write};

fn arg<'a>(a: &'a [String], k: &str) -> Option<&'a str> {
    a.iter().position(|x| x == k).and_then(|i| a.get(i + 1)).map(|s| s.as_str())
}
fn flag(a: &[String], k: &str) -> bool {
    a.iter().any(|x| x == k)
}
fn hex(x: f64) -> String {
    format!("{:016x}", x.to_bits())
}

fn grid_of(a: &[String]) -> ww::Grid {
    let b: Vec<usize> = arg(a, "--box").unwrap_or("1,1,1").split(',').map(|v| v.parse().expect("box")).collect();
    let force = match arg(a, "--force-exp") {
        Some(e) => f64::powi(2.0, e.parse::<i32>().expect("force exponent")),
        None => 0.0,
    };
    ww::Grid { nx: b[0], ny: b[1], nz: b[2], walls: flag(a, "--walls"), force }
}

fn main() {
    let a: Vec<String> = std::env::args().skip(1).collect();
    let out = std::io::stdout();
    let mut o = std::io::BufWriter::new(out.lock());
    match a.first().map(|s| s.as_str()) {
        Some("places") => {
            let mid0 = if flag(&a, "--plant-g1") { 1 } else { 2 };
            let f = ww::frames(mid0);
            for (r, fr) in f.iter().enumerate() {
                for (p, q) in ww::frame_shares(fr) {
                    writeln!(o, "frame\t{}\t{}\t{}\t{}\t{}", r, p[0], p[1], p[2], q.text()).unwrap();
                }
            }
            let whole = mid0 == 2;
            let pr = |o: &mut dyn Write, kind: &str, v: Vec<([i64; 3], ww::Q)>| {
                for (p, q) in v {
                    let c = if whole { [p[0] / 2, p[1] / 2, p[2] / 2] } else { p };
                    writeln!(o, "{}\t{}\t{}\t{}\t{}", kind, c[0], c[1], c[2], q.text()).unwrap();
                }
            };
            pr(&mut o, "ind", ww::ind_shares_half(&f));
            pr(&mut o, "coh", ww::coh_shares_half(&f));
            if !whole {
                writeln!(o, "note\thalf-cell places").unwrap();
            }
            for (c, q) in ww::d3q19_shares(false) {
                writeln!(o, "d3q19\t{}\t{}\t{}\t{}", c[0], c[1], c[2], q.text()).unwrap();
            }
        }
        Some("tables") => {
            for name in ["IND", "COH", "CARRY", "D3Q19", "D3Q19_P5"] {
                let arm = ww::arm_by_name(name);
                let s: Vec<String> = arm.s_pairs.iter().map(|x| hex(*x)).collect();
                let se: Vec<String> = arm.s_exact.iter().map(|q| q.text()).collect();
                writeln!(o, "arm\t{}\t{}\t{}\t{}\t{}\t{}", name, arm.places.len(), arm.carry as u8, hex(arm.e), s.join(","), se.join(","))
                    .unwrap();
                for (i, p) in arm.places.iter().enumerate() {
                    let k: Vec<String> = p.k.iter().map(|x| hex(*x)).collect();
                    let v: Vec<String> = p.v.iter().map(|x| hex(*x)).collect();
                    writeln!(
                        o,
                        "place\t{}\t{}\t{}\t{}\t{}\t{}\t{}\t{}\t{}",
                        name,
                        i,
                        p.c[0],
                        p.c[1],
                        p.c[2],
                        hex(p.w),
                        k.join(","),
                        v.join(","),
                        arm.shares[i].1.text()
                    )
                    .unwrap();
                }
            }
        }
        Some("run") => {
            let arm = ww::arm_by_name(arg(&a, "--arm").expect("--arm"));
            let grid = grid_of(&a);
            let beats: usize = arg(&a, "--beats").expect("--beats").parse().unwrap();
            let threads: usize = arg(&a, "--threads").unwrap_or("1").parse().unwrap();
            let plant = ww::Plant {
                fma: flag(&a, "--plant-fma"),
                reverse_site: arg(&a, "--plant-rev").map(|s| s.parse().unwrap()),
            };
            let n = grid.sites() * arm.nv();
            let mut bytes = Vec::with_capacity(n * 8);
            std::io::stdin().lock().read_to_end(&mut bytes).unwrap();
            assert_eq!(bytes.len(), n * 8, "start state: {} bytes, expected {}", bytes.len(), n * 8);
            let mut state: Vec<f64> = bytes.chunks_exact(8).map(|b| f64::from_le_bytes(b.try_into().unwrap())).collect();
            let gmin = ww::run(&arm, &grid, &mut state, beats, &plant, threads);
            let mut ob = Vec::with_capacity(n * 8);
            for x in &state {
                ob.extend_from_slice(&x.to_le_bytes());
            }
            o.write_all(&ob).unwrap();
            eprintln!("gmin {}", hex(gmin));
        }
        Some("depth") => {
            let arm = ww::arm_by_name(arg(&a, "--arm").expect("--arm"));
            let grid = grid_of(&a);
            writeln!(o, "depth\t{}\t{}", arm.name, ww::depth(&arm, &grid)).unwrap();
        }
        _ => {
            eprintln!("usage: ww_ref places [--plant-g1] | tables | run ... | depth ...");
            std::process::exit(2);
        }
    }
}
