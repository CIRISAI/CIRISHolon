//! Census of the rank-6 decompositions of |H>^{⊗6} on record: invariants of each and the
//! partition into equivalence classes under the target's symmetry group (order 92 160).
//!
//! `cargo run --release -p holon --example stabequiv_census` (paths relative to the repo root).

use holon::stabequiv::*;
use holon::stabrank::Stab;

fn main() {
    let root = std::path::PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("../../..");
    let rd = |r: &str| std::fs::read_to_string(root.join(r)).unwrap_or_else(|e| panic!("{r}: {e}"));
    let mut ds: Vec<Decomp> = Vec::new();
    for (l, f) in [
        ("upstream board witness (bounds/qubit_H-m6-upper-6.json)", "upstream_board_qubit_H-m6-upper-6.json"),
        ("holon PR file a (g2/vsplit)", "holon_pr_vsplit-a.json"),
        ("holon PR file b", "holon_pr_vsplit-b.json"),
    ] {
        ds.push(parse_json_witness(l, &rd(&format!("conformance/rank/equiv/{f}"))).unwrap());
    }
    ds.extend(parse_classes("classes6.txt", &rd("conformance/rank/shot/classes6.txt")));
    ds.extend(parse_classes("g2/vsplit/dec.txt", &rd("conformance/rank/g2/vsplit/qubit_H-m6-rank6-vsplit.dec.txt")));
    println!("symmetry group order for n = 6: {}", group_order(6));
    println!("single-qubit Clifford stabiliser of |H> (Bloch matrices): {:?}\n", clifford_stabiliser_of_h());
    for (i, d) in ds.iter().enumerate() {
        let inv = invariants(d);
        let sums = match check_sums_to_h6(d) {
            Ok(_) => "sums to |H>^6 exactly".to_string(),
            Err(e) => format!("DOES NOT SUM: {e}"),
        };
        let fc = match &d.file_coeffs {
            Some(_) => match check_file_coeffs(d) {
                Ok(c) => format!("file coefficients reproduce |H>^6 ({c})"),
                Err(e) => format!("file coefficients FAIL: {e}"),
            },
            None => "no file coefficients".to_string(),
        };
        println!("[{i}] {}\n    dims {:?}\n    {sums}; {fc}", d.label, inv.dims);
        println!("    |c| (normalised terms) {:.6?}", coeff_moduli(d));
        println!("    gram multiset (num, 2^-sh) {:?}", inv.gram);
        println!("    |c|^2 invariant {:?}", inv.coeffs);
    }
    println!();
    let classes = partition(&ds);
    println!("{} classes among {} decompositions on record", classes.len(), ds.len());
    for (ci, c) in classes.iter().enumerate() {
        println!("class {ci}:");
        for &i in c {
            let g = find_equivalence(&ds[c[0]].terms, &ds[i].terms).unwrap();
            println!("    [{i}] {}   (g from the class head: perm {:?} hmask {:06b} conj {})", ds[i].label, g.perm, g.hmask, g.conj);
        }
    }
    let _: Option<Stab> = None;
}
