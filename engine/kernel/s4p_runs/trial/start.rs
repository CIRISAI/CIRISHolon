// dumps, for one pair of molecules, what the pair's solve starts from: the two states, the integrals over the
// orthonormal set (the first molecule's orbitals stand), the triangle
use holon_chem::dual::D2;
use holon_chem::elements::by_z;
use holon_chem::embed::{build_basis_embedded, solve_embedded};
use holon_chem::fci::transform;
use holon_chem::md::ao_integrals;
use std::io::Write;
fn main() {
    let a: Vec<String> = std::env::args().collect();
    // args: out, then z x y z per atom of A, "/", then of B
    let split = a.iter().position(|s| s == "/").unwrap();
    let mol = |v: &[String]| -> (Vec<_>, Vec<[f64; 3]>) {
        let mut sp = vec![]; let mut c = vec![];
        for q in v.chunks(4) { sp.push(by_z(q[0].parse().unwrap()).unwrap()); c.push([q[1].parse().unwrap(), q[2].parse().unwrap(), q[3].parse().unwrap()]); }
        (sp, c)
    };
    let (sa, ca) = mol(&a[2..split]);
    let (sb, cb) = mol(&a[split + 1..]);
    let t = std::time::Instant::now();
    let ea = solve_embedded(&sa, &ca, &[]);
    let eb = solve_embedded(&sb, &cb, &[]);
    let (na, nb) = (ea.basis.n, eb.basis.n);
    let n = na + nb;
    let mut s = sa.clone(); s.extend_from_slice(&sb);
    let mut c = ca.clone(); c.extend_from_slice(&cb);
    let b = build_basis_embedded(&s, &c, &[]);
    assert_eq!(b.n, n);
    let ao = ao_integrals(&b);
    let mut cp = vec![0.0f64; n * n];
    for i in 0..na { for p in 0..na { cp[i * n + p] = ea.gp.orbitals[i * na + p]; } }
    for i in 0..nb { for p in 0..nb { cp[(na + i) * n + na + p] = eb.gp.orbitals[i * nb + p]; } }
    let sao: Vec<f64> = ao.s.iter().map(|d| d.v).collect();
    let mut m = vec![0.0f64; n * n];
    for p in 0..n { for q in 0..n { let mut x = 0.0; for i in 0..n { for j in 0..n { x += cp[i * n + p] * sao[i * n + j] * cp[j * n + q]; } } m[p * n + q] = x; } }
    let mut l = vec![0.0f64; n * n];
    for i in 0..n { for j in 0..=i { let mut x = m[i * n + j]; for k in 0..j { x -= l[i * n + k] * l[j * n + k]; } l[i * n + j] = if i == j { x.sqrt() } else { x / l[j * n + j] }; } }
    // C' = C L^-T : solve C' L^T = C, column by column
    let mut co = vec![0.0f64; n * n];
    for i in 0..n { for p in 0..n { let mut x = cp[i * n + p]; for k in 0..p { x -= co[i * n + k] * l[p * n + k]; } co[i * n + p] = x / l[p * n + p]; } }
    let cd: Vec<D2> = co.iter().map(|&x| D2::c(x)).collect();
    let mo = transform(&ao, &cd, n);
    let mut out: Vec<f64> = vec![na as f64, nb as f64, ea.gp.space.alpha().n_elec as f64, eb.gp.space.alpha().n_elec as f64, ea.e_total, eb.e_total, b.nuclear_repulsion().v, 0.0];
    for i in 0..n { for j in 0..n { out.push(l[j * n + i]); } } // T = L^T
    out.extend(mo.h.iter().map(|d| d.v));
    out.extend(mo.g.iter().map(|d| d.v));
    for e in [&ea, &eb] { out.extend(e.gp.space.alpha().masks.iter().map(|&x| x as f64)); out.extend(e.sol.vector.iter().cloned()); }
    let mut f = std::fs::File::create(&a[1]).unwrap();
    for x in &out { f.write_all(&x.to_le_bytes()).unwrap(); }
    println!("na {na} nb {nb} E_A {:.12} E_B {:.12} words {} in {:.0} ms", ea.e_total, eb.e_total, out.len(), t.elapsed().as_secs_f64() * 1e3);
}
