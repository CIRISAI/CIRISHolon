//! SPEC_TS section 6: the table writer. Every table of the scripts (section 7) is the frozen instrument's
//! `Ticks::new(&source(K), &edges)` (then `frame_derive`'s flat or reversed form), written as `m` (u64), `decays`, `OM`, `SV`, `H`.
//! usage: tsframes <dir>        prints `name m fnv64` per table
use holon_kernel_ref::two_sector_scripts::{fnv, tables, Edges, Table, TableSpec, Variant};
use ts_baryo::two_sector::{edges_tau, Ticks};
use ts_baryo::walk::{edges_geo, source, Z0, Z1};

pub fn build(t: &TableSpec) -> Table {
    let s = source(t.k);
    let e = match t.edges {
        Edges::Geo(n) => edges_geo(n, 0.0),
        Edges::Tau(n) => edges_tau(n, Z0, Z1),
    };
    let tk = Ticks::new(&s, &e);
    let h = match t.variant {
        Variant::Plain => tk.h.clone(),
        Variant::Flat => {
            let mean = tk.h.iter().sum::<f64>() / tk.h.len() as f64;
            vec![mean; tk.h.len()]
        }
        Variant::Reversed => {
            let mut hr = tk.h.clone();
            hr.reverse();
            hr
        }
    };
    Table { decays: tk.decays, om: tk.om, sv: tk.sv, h }
}

fn main() {
    let dir = std::env::args().nth(1).expect("usage: tsframes <dir>");
    std::fs::create_dir_all(&dir).unwrap();
    for t in tables() {
        let tb = build(&t);
        let bytes = tb.to_bytes();
        std::fs::write(format!("{}/{}.bin", dir, t.name), &bytes).unwrap();
        let d = fnv(bytes.chunks(8).map(|c| u64::from_le_bytes(c.try_into().unwrap())));
        println!("{} K={} m={} fnv={:016x}", t.name, t.k, tb.h.len(), d);
    }
}
