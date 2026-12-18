//! Writes the CELL tier's pins (`kernel/SPEC_CELL.md` section 11): the twin's bits at fixed points, seed 1.
//! usage: pin_cell > engine/kernel/pins_cell.json
use holon_kernel_ref::cell::{self, Sub};

struct Rng(u64);
impl Rng {
    fn next(&mut self) -> u64 {
        self.0 = self.0.wrapping_add(0x9e37_79b9_7f4a_7c15);
        let mut z = self.0;
        z = (z ^ (z >> 30)).wrapping_mul(0xbf58_476d_1ce4_e5b9);
        z = (z ^ (z >> 27)).wrapping_mul(0x94d0_49bb_1331_11eb);
        z ^ (z >> 31)
    }
    /// uniform in [0, 1)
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

fn prog(kind: u64, t: u64) -> Vec<Sub> {
    if kind == 0 {
        let mut p = cell::frame(0, 1, 2);
        p.rotate_left((t % 5) as usize);
        p
    } else {
        cell::beat(t as usize)
    }
}

fn main() {
    let mut r = Rng(1);
    let mut out: Vec<String> = Vec::new();
    for _ in 0..512 {
        let x = (r.unit() - 0.5) * 100.0;
        let (s, c) = cell::sincos(x);
        out.push(format!("[\"sincos\",{},{},{}]", b(x), b(s), b(c)));
    }
    for i in 0..512 {
        let x = if i % 2 == 0 { r.unit().max(1e-17) } else { (r.unit() * 600.0 - 300.0).exp2() };
        out.push(format!("[\"ln\",{},{}]", b(x), b(cell::ln(x))));
    }
    for _ in 0..512 {
        let (kind, t) = (r.below(2), r.below(15));
        let q = [r.unit() * cell::TWO_PI, r.unit() * cell::TWO_PI, r.unit() * cell::TWO_PI];
        let p = prog(kind, t);
        let (u, v) = cell::walk(&p, q);
        let (n, sz) = cell::nhat(&p, q);
        out.push(format!(
            "[\"size\",{},{},{},{},{},{},{},{},{},{},{},{},{}]",
            kind, t, b(q[0]), b(q[1]), b(q[2]), b(u), b(v[0]), b(v[1]), b(v[2]), b(n[0]), b(n[1]), b(n[2]), b(sz)
        ));
    }
    for _ in 0..256 {
        let (kind, t, axis) = (r.below(2), r.below(15), r.below(3));
        let (qb, qc) = (r.unit() * cell::TWO_PI, r.unit() * cell::TWO_PI);
        let g = cell::gap(&prog(kind, t), axis as usize, qb, qc);
        out.push(format!("[\"gap\",{},{},{},{},{},{}]", kind, t, axis, b(qb), b(qc), b(g)));
    }
    for i in 0..256 {
        let g = if i % 8 == 0 { 0.0 } else { (r.unit() * 40.0 - 30.0).exp2() };
        let lfac = [8.0, 16.0, 32.0][r.below(3) as usize];
        let lcap = [12u64, 24, 48, 96, 192][r.below(5) as usize];
        out.push(format!("[\"len\",{},{},{},{}]", b(g), b(lfac), lcap, cell::len(g, lfac, lcap as usize)));
    }
    for i in 0..2560 {
        let (kind, t, axis) = (r.below(2), r.below(15), r.below(3));
        let (qb, qc) = (r.unit() * cell::TWO_PI, r.unit() * cell::TWO_PI);
        let lfac = [8.0, 16.0, 32.0][r.below(3) as usize];
        let lcap = if i % 160 == 0 { 192u64 } else { [12u64, 24, 48, 96][r.below(4) as usize] };
        let s = cell::scut(&prog(kind, t), axis as usize, qb, qc, lfac, lcap as usize);
        out.push(format!("[\"scut\",{},{},{},{},{},{},{},{}]", kind, t, axis, b(qb), b(qc), b(lfac), lcap, b(s)));
    }
    for _ in 0..8 {
        let (kind, t, axis) = (r.below(2), r.below(15), r.below(3));
        let i0 = r.below(5);
        let s = cell::rows(&prog(kind, t), axis as usize, 6, 16.0, 48, i0 as usize, i0 as usize + 1);
        out.push(format!("[\"rows\",{},{},{},6,{},48,{},{},{}]", kind, t, axis, b(16.0), i0, i0 + 1, b(s)));
    }
    // chains at the cap: transverse points beside a node's projection, so the length is the cap itself
    for i in 0..12u64 {
        let (kind, t, axis) = (r.below(2), r.below(15), r.below(3));
        let (qb, qc) = (r.unit() * 0.01, r.unit() * 0.01);
        let lfac = if i % 4 == 3 { 32.0 } else { 16.0 };
        let lcap = [192u64, 144, 192, 128][(i % 4) as usize];
        let s = cell::scut(&prog(kind, t), axis as usize, qb, qc, lfac, lcap as usize);
        out.push(format!("[\"scut\",{},{},{},{},{},{},{},{}]", kind, t, axis, b(qb), b(qc), b(lfac), lcap, b(s)));
    }
    println!("{{\"spec\":\"SPEC_CELL\",\"seed\":1,\"count\":{},\"pins\":[", out.len());
    println!("{}", out.join(",\n"));
    println!("]}}");
}
