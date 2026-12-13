//! Writes the read-on fragment's pins (`kernel/SPEC_CELL_ON.md` section 8): the twin's bits at fixed points, seed 2.
//! usage: pin_cell_on > engine/kernel/pins_cell_on.json
use holon_kernel_ref::cell::{self, Sub};
use holon_kernel_ref::cell_on::{self, Par};

struct Rng(u64);
impl Rng {
    fn next(&mut self) -> u64 {
        self.0 = self.0.wrapping_add(0x9e37_79b9_7f4a_7c15);
        let mut z = self.0;
        z = (z ^ (z >> 30)).wrapping_mul(0xbf58_476d_1ce4_e5b9);
        z = (z ^ (z >> 27)).wrapping_mul(0x94d0_49bb_1331_11eb);
        z ^ (z >> 31)
    }
    fn unit(&mut self) -> f64 {
        (self.next() >> 11) as f64 / 9007199254740992.0
    }
    fn below(&mut self, n: u64) -> u64 {
        self.next() % n
    }
}

fn b(x: f64) -> String {
    format!("\"{:016x}\"", x.to_bits())
}

/// The fold of a table: the xor of every word's bits, each turned left by `(3 j + c) mod 64`.
fn fold(nt: &[[f64; 3]]) -> u64 {
    let mut h = 0u64;
    for (j, v) in nt.iter().enumerate() {
        for (c, x) in v.iter().enumerate() {
            h ^= x.to_bits().rotate_left(((3 * j + c) % 64) as u32);
        }
    }
    h
}

fn par_json(p: &Par) -> String {
    format!(
        "[{},{},{},{},{},{},{},{},{},{},{}]",
        b(p.delta), b(p.keep), b(p.a), b(p.wc), b(p.pw[0]), b(p.pw[1]), b(p.pw[2]), p.beats, p.kind, p.order, p.band
    )
}

fn main() {
    let keep_h = f64::from_bits(0x3fef_e00f_faab_ffbc); // exp(-2/512)
    let keep_p = f64::from_bits(0x3fef_5dc9_9bad_ec5b); // exp(-0.02)
    let h = Par { delta: 3.0 / 512.0, keep: keep_h, a: 0.0, wc: 0.0, pw: [1.0; 3], beats: 512, kind: 0, order: 0, band: 0 };
    let p = Par { delta: 0.02, keep: keep_p, a: 0.01, wc: 0.0, pw: [1.0; 3], beats: 1, kind: 1, order: 1, band: 0 };
    // 0 arm H; 1 arm P; 2 a fixed length; 3, 4 the arms on the fixed band vector; 5, 6 the arms with the order swapped;
    // 7 arm H with axis 1's part of Phi doubled; 8 a short history
    let pars: Vec<Par> = vec![
        h,
        p,
        Par { kind: 2, wc: 0.75, ..h },
        Par { band: 1, ..h },
        Par { band: 1, ..p },
        Par { order: 1, ..h },
        Par { order: 0, ..p },
        Par { pw: [1.0, 2.0, 1.0], ..h },
        Par { beats: 7, ..h },
    ];
    let mut r = Rng(2);
    let mut out: Vec<String> = Vec::new();
    let beat = |t: u64| -> Vec<Sub> { cell::beat(t as usize) };
    if std::env::args().any(|a| a == "--arm-e") {
        // CELL-BEAT-3 (conformance/unify/CELL_BEAT3_STAKE.md, gate G1E): arm E's own points on the fork, seed 4;
        // 64 pins at each of the three strengths, chains from 12 to 192 sites. Arm E: the pump equal to the turn,
        // h = 2 delta / 3, keep = exp(-2 delta / 3) (the host's Math.exp bits), the read and then the turn.
        cell_on::fork192();
        let arm = |delta: f64, keep_bits: u64| Par {
            delta,
            keep: f64::from_bits(keep_bits),
            a: delta,
            wc: 0.0,
            pw: [1.0; 3],
            beats: 1,
            kind: 1,
            order: 1,
            band: 0,
        };
        let pars: Vec<Par> = vec![
            arm(3.0 / 2048.0, 0x3fef_f800_ffea_ac00), // E1, delta_1
            arm(3.0 / 1024.0, 0x3fef_f003_ff55_6aa9), // E2, delta_2
            arm(3.0 / 512.0, 0x3fef_e00f_faab_ffbc),  // E3, delta_3
        ];
        let mut r = Rng(4);
        for pi in 0..3usize {
            // 8 kept lengths at drawn momenta
            for _ in 0..8 {
                let q = [r.unit() * cell::TWO_PI, r.unit() * cell::TWO_PI, r.unit() * cell::TWO_PI];
                let (w, f) = cell_on::w(&pars[pi], q);
                out.push(format!("[\"w\",{},{},{},{},{},{},{},{}]", pi, b(q[0]), b(q[1]), b(q[2]), b(w), b(f[0]), b(f[1]), b(f[2])));
            }
            // 8 chains at the cap of 192: transverse points beside a node's projection
            for i in 0..8u64 {
                let (t, axis) = (r.below(15), r.below(3));
                let (qb, qc) = (r.unit() * 0.01, r.unit() * 0.01);
                let lfac = [16.0, 32.0][(i % 2) as usize];
                let s = cell_on::scut(&pars[pi], &beat(t), axis as usize, qb, qc, lfac, 192);
                out.push(format!("[\"scut\",{},{},{},{},{},{},{},{}]", pi, t, axis, b(qb), b(qc), b(lfac), 192, b(s)));
            }
            // 40 drawn cuts, the cap in 12, 24, 48, 96, 192
            for _ in 0..40 {
                let (t, axis) = (r.below(15), r.below(3));
                let (qb, qc) = (r.unit() * cell::TWO_PI, r.unit() * cell::TWO_PI);
                let lfac = [16.0, 32.0][r.below(2) as usize];
                let lcap = [12u64, 24, 48, 96, 192][r.below(5) as usize];
                let s = cell_on::scut(&pars[pi], &beat(t), axis as usize, qb, qc, lfac, lcap as usize);
                out.push(format!("[\"scut\",{},{},{},{},{},{},{},{}]", pi, t, axis, b(qb), b(qc), b(lfac), lcap, b(s)));
            }
            // 8 rows, the cap in 12, 24, 48, 96, 192
            for _ in 0..8 {
                let (t, axis) = (r.below(15), r.below(3));
                let i0 = r.below(5);
                let lfac = [16.0, 32.0][r.below(2) as usize];
                let lcap = [12u64, 24, 48, 96, 192][r.below(5) as usize];
                let s = cell_on::rows(&pars[pi], &beat(t), axis as usize, 6, lfac, lcap as usize, i0 as usize, i0 as usize + 1, 1, 4);
                out.push(format!("[\"rows\",{},{},{},6,{},{},{},{},1,4,{}]", pi, t, axis, b(lfac), lcap, i0, i0 + 1, b(s)));
            }
        }
        let pj: Vec<String> = pars.iter().map(par_json).collect();
        println!("{{\"spec\":\"CELL_BEAT3_ARM_E\",\"seed\":4,\"count\":{},\"pars\":[{}],\"pins\":[", out.len(), pj.join(","));
        println!("{}", out.join(",\n"));
        println!("]}}");
        return;
    }
    if std::env::args().any(|a| a == "--fork192") {
        // SPEC_CELL_ON_AMEND1.md section 3: the fork's own pins, seed 3; chains to 192 sites, segments to 384
        cell_on::fork192();
        let mut r = Rng(3);
        // chains at the cap of 192: transverse points beside a node's projection
        for i in 0..16u64 {
            let pi = (i % 2) as usize;
            let (t, axis) = (r.below(15), r.below(3));
            let (qb, qc) = (r.unit() * 0.01, r.unit() * 0.01);
            let lfac = [16.0, 32.0][((i / 2) % 2) as usize];
            let s = cell_on::scut(&pars[pi], &beat(t), axis as usize, qb, qc, lfac, 192);
            out.push(format!("[\"scut\",{},{},{},{},{},{},{},{}]", pi, t, axis, b(qb), b(qc), b(lfac), 192, b(s)));
        }
        // drawn points, the cap in 48, 96, 144, 192
        for _ in 0..200 {
            let pi = r.below(5) as usize;
            let (t, axis) = (r.below(15), r.below(3));
            let (qb, qc) = (r.unit() * cell::TWO_PI, r.unit() * cell::TWO_PI);
            let lfac = [16.0, 32.0][r.below(2) as usize];
            let lcap = [48u64, 96, 144, 192][r.below(4) as usize];
            let s = cell_on::scut(&pars[pi], &beat(t), axis as usize, qb, qc, lfac, lcap as usize);
            out.push(format!("[\"scut\",{},{},{},{},{},{},{},{}]", pi, t, axis, b(qb), b(qc), b(lfac), lcap, b(s)));
        }
        // on_share on drawn tables at L from 97 to 192
        for _ in 0..24 {
            let pi = r.below(5) as usize;
            let (t, axis) = (r.below(15), r.below(3));
            let (qb, qc) = (r.unit() * cell::TWO_PI, r.unit() * cell::TWO_PI);
            let l = 97 + r.below(96) as usize;
            let m = 8192usize;
            let nt = cell_on::fill(&pars[pi], &beat(t), axis as usize, qb, qc, m);
            out.push(format!("[\"share\",{},{},{},{},{},{},{},{}]", pi, t, axis, b(qb), b(qc), m, l, b(cell_on::share(&nt, l))));
        }
        // rows with the cap at 192
        for _ in 0..16 {
            let pi = r.below(2) as usize;
            let (t, axis) = (r.below(15), r.below(3));
            let i0 = r.below(5);
            let lfac = [16.0, 32.0][r.below(2) as usize];
            let s = cell_on::rows(&pars[pi], &beat(t), axis as usize, 6, lfac, 192, i0 as usize, i0 as usize + 1, 1, 4);
            out.push(format!("[\"rows\",{},{},{},6,{},192,{},{},1,4,{}]", pi, t, axis, b(lfac), i0, i0 + 1, b(s)));
        }
        let pj: Vec<String> = pars.iter().map(par_json).collect();
        println!("{{\"spec\":\"SPEC_CELL_ON_AMEND1\",\"seed\":3,\"count\":{},\"pars\":[{}],\"pins\":[", out.len(), pj.join(","));
        println!("{}", out.join(",\n"));
        println!("]}}");
        return;
    }
    for i in 0..256 {
        let pi = [0usize, 1, 7][r.below(3) as usize];
        let q = if i == 0 { [0.0; 3] } else { [(r.unit() - 0.5) * 12.0, (r.unit() - 0.5) * 12.0, (r.unit() - 0.5) * 12.0] };
        out.push(format!("[\"phi\",{},{},{},{},{}]", pi, b(q[0]), b(q[1]), b(q[2]), b(cell_on::phi(&pars[pi], q))));
    }
    for i in 0..768 {
        let pi = if i < 9 { i } else { r.below(9) as usize };
        let q = if i < 9 { [0.0; 3] } else { [r.unit() * cell::TWO_PI, r.unit() * cell::TWO_PI, r.unit() * cell::TWO_PI] };
        let (w, f) = cell_on::w(&pars[pi], q);
        out.push(format!("[\"w\",{},{},{},{},{},{},{},{}]", pi, b(q[0]), b(q[1]), b(q[2]), b(w), b(f[0]), b(f[1]), b(f[2])));
    }
    for _ in 0..64 {
        let pi = r.below(9) as usize;
        let (t, axis) = (r.below(15), r.below(3));
        let (qb, qc) = (r.unit() * cell::TWO_PI, r.unit() * cell::TWO_PI);
        let m = [128usize, 256][r.below(2) as usize];
        let nt = cell_on::fill(&pars[pi], &beat(t), axis as usize, qb, qc, m);
        out.push(format!("[\"fill\",{},{},{},{},{},{},\"{:016x}\"]", pi, t, axis, b(qb), b(qc), m, fold(&nt)));
    }
    for _ in 0..24 {
        let pi = r.below(5) as usize;
        let (t, axis) = (r.below(15), r.below(3));
        let (qb, qc) = (r.unit() * cell::TWO_PI, r.unit() * cell::TWO_PI);
        let l = [3usize, 5, 8, 12][r.below(4) as usize];
        let m = 512usize;
        let nt = cell_on::fill(&pars[pi], &beat(t), axis as usize, qb, qc, m);
        out.push(format!("[\"share\",{},{},{},{},{},{},{},{}]", pi, t, axis, b(qb), b(qc), m, l, b(cell_on::share(&nt, l))));
    }
    for _ in 0..288 {
        let pi = r.below(5) as usize;
        let (t, axis) = (r.below(15), r.below(3));
        let (qb, qc) = (r.unit() * cell::TWO_PI, r.unit() * cell::TWO_PI);
        let lfac = [8.0, 16.0, 32.0][r.below(3) as usize];
        let lcap = [12u64, 24, 48, 96][r.below(4) as usize];
        let s = cell_on::scut(&pars[pi], &beat(t), axis as usize, qb, qc, lfac, lcap as usize);
        out.push(format!("[\"scut\",{},{},{},{},{},{},{},{}]", pi, t, axis, b(qb), b(qc), b(lfac), lcap, b(s)));
    }
    // chains at the cap: transverse points beside a node's projection, so the length is the cap and the segments reach 192
    for i in 0..8u64 {
        let pi = (i % 2) as usize;
        let (t, axis) = (r.below(15), r.below(3));
        let (qb, qc) = (r.unit() * 0.01, r.unit() * 0.01);
        let lcap = [96u64, 96, 72, 64][(i % 4) as usize];
        let s = cell_on::scut(&pars[pi], &beat(t), axis as usize, qb, qc, 16.0, lcap as usize);
        out.push(format!("[\"scut\",{},{},{},{},{},{},{},{}]", pi, t, axis, b(qb), b(qc), b(16.0), lcap, b(s)));
    }
    for _ in 0..4 {
        let pi = r.below(2) as usize;
        let (t, axis) = (r.below(15), r.below(3));
        let i0 = r.below(5);
        let s = cell_on::rows(&pars[pi], &beat(t), axis as usize, 6, 16.0, 24, i0 as usize, i0 as usize + 1, 1, 4);
        out.push(format!("[\"rows\",{},{},{},6,{},24,{},{},1,4,{}]", pi, t, axis, b(16.0), i0, i0 + 1, b(s)));
    }
    for _ in 0..4 {
        let pi = r.below(2) as usize;
        let i0 = r.below(5);
        out.push(format!("[\"wsum\",{},6,{},{},{}]", pi, i0, i0 + 1, b(cell_on::wsum(&pars[pi], 6, i0 as usize, i0 as usize + 1))));
    }
    let pj: Vec<String> = pars.iter().map(par_json).collect();
    println!("{{\"spec\":\"SPEC_CELL_ON\",\"seed\":2,\"count\":{},\"pars\":[{}],\"pins\":[", out.len(), pj.join(","));
    println!("{}", out.join(",\n"));
    println!("]}}");
}
