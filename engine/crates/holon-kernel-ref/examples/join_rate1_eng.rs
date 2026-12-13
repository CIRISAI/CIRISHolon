//! JOIN-RATE-1's G-ENG-T and G-ENG-K, the referee's side (`conformance/unify/JOIN_RATE1_STAKE.md`, frozen at `c41d2a36`):
//! lane W's referee `walkw::W` in kernel mode on wframes' three tables, one `sxw_net(0, p, kappa)` with table 0's `Ts.reads`
//! logged. Every logged kind-0 read is replayed by `holon_unify::join_rate1::read0` (and by plant P-ENG-T's `read0_plant`) and
//! compared bit for bit; the walk's two `OUT` records are printed in bits for the host to compare with the kernel's.
//! usage: join_rate1_eng <tables_dir> <prefix> <p> <kappa>
use holon_kernel_ref::two_sector::Mode;
use holon_kernel_ref::two_sector_scripts::Table;
use holon_kernel_ref::walkw::W;
use holon_unify::join_rate1::{read0, read0_plant};

fn main() {
    let a: Vec<String> = std::env::args().collect();
    let (dir, prefix) = (&a[1], &a[2]);
    let p: f64 = a[3].parse().unwrap();
    let kappa: f64 = a[4].parse().unwrap();
    let mut w = W::new(Mode::Kernel);
    w.sxw_init();
    for (t, n) in [32.0, 64.0, 128.0].iter().enumerate() {
        let tb = Table::load(dir, &format!("{}_t{}", prefix, n));
        w.write_table(t, &tb.om, &tb.sv, &tb.h);
        assert_eq!(w.sxw_frames(t as i32, tb.h.len() as i32, tb.decays, *n), 1, "sxw_frames refused");
    }
    w.ts[0].reads = Some(Vec::new());
    let net = w.sxw_net(0, p, kappa);
    let reads = w.ts[0].reads.take().unwrap();
    let (s2, c2) = (w.ts[0].s2, w.ts[0].c2);
    let (mut diff, mut plant_first) = (0usize, -1i64);
    let mut asym = 0usize;
    for (i, (before, e, after)) in reads.iter().enumerate() {
        let mut y = *before;
        read0(&mut y, s2, c2, *e);
        if (0..3).any(|j| y[j].to_bits() != after[j].to_bits()) {
            diff += 1;
        }
        if before[0] != -before[1] {
            asym += 1;
            if plant_first < 0 {
                let mut z = *before;
                read0_plant(&mut z, s2, c2, *e);
                if (0..3).any(|j| z[j].to_bits() != after[j].to_bits()) {
                    plant_first = i as i64;
                }
            }
        }
    }
    let hx = |x: f64| format!("\"{:016x}\"", x.to_bits());
    let out0: Vec<String> = w.out0.iter().map(|x| hx(*x)).collect();
    let out1: Vec<String> = w.out1.iter().map(|x| hx(*x)).collect();
    println!(
        "{{\"net\":{},\"s2\":{},\"c2\":{},\"reads\":{},\"differ\":{},\"asym\":{},\"plant_first\":{},\"refusals\":{},\"out0\":[{}],\"out1\":[{}]}}",
        hx(net), hx(s2), hx(c2), reads.len(), diff, asym, plant_first, w.refusals, out0.join(","), out1.join(",")
    );
}
