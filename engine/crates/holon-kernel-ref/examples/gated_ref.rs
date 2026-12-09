//! SPEC_S1X amendment 7, step 1: XD2. `KTAB` (rule 0) against the exact build under IEEE equality, every entry; `KBLD`
//! equal to `KTAB` in bits; the 18 slots, 14 nonzero and the four vanishing slots exactly 0 (ruling 1, item 1);
//! `sum_d A A^dagger = I` and `sum_d A^dagger A = I` exactly; the turn clause exactly; rule 1 the mover.
//! Prints `XD2 GREEN|RED`; exit 1 on red. Plant: `RIPPLES_PLANT=XD-P2`.
use holon_unify::ripples_c::{self as rc, cadd, cmul, cconj, m2mul, M2, M2_ZERO};
use holon_unify::ripples_d::{self as rd, global_of, index_of, local_of};

fn dag(m: &M2) -> M2 {
    let mut o = M2_ZERO;
    for i in 0..2 {
        for j in 0..2 {
            o[i][j] = cconj(m[j][i]);
        }
    }
    o
}
fn eqm(a: &M2, b: &M2) -> bool {
    (0..2).all(|i| (0..2).all(|j| a[i][j].0 == b[i][j].0 && a[i][j].1 == b[i][j].1))
}
fn bitm(a: &M2, b: &M2) -> bool {
    (0..2).all(|i| (0..2).all(|j| a[i][j].0.to_bits() == b[i][j].0.to_bits() && a[i][j].1.to_bits() == b[i][j].1.to_bits()))
}

fn main() {
    if let Some(p) = rc::PLANT {
        println!("PLANT {p}");
    }
    let mut ok = true;
    let kt = rd::kernel_table(0);
    let kb = rd::kernel_build(false);
    let ex = rd::kernel_exact();
    // exact build against KTAB, IEEE equality
    let mut bad = 0;
    for r in 0..3 {
        for idx in 0..18 {
            for i in 0..2 {
                for j in 0..2 {
                    let e = (ex[r][idx][i][j].0 as f64 / 8.0, ex[r][idx][i][j].1 as f64 / 8.0);
                    if kt[r][idx][i][j].0 != e.0 || kt[r][idx][i][j].1 != e.1 {
                        bad += 1;
                    }
                }
            }
        }
    }
    println!("XD2 KTAB (rule 0) against the exact build, 3 x 18 x 4 entries, IEEE equality: {bad} differ  {}", if bad == 0 { "GREEN" } else { "RED" });
    ok &= bad == 0;
    let kbits = (0..3).all(|r| (0..18).all(|idx| bitm(&kt[r][idx], &kb[r][idx])));
    println!("XD2 KBLD equal to KTAB in bits: {}", if kbits { "GREEN" } else { "RED" });
    ok &= kbits;
    for r in 0..3 {
        let nz: Vec<usize> = (0..18).filter(|&idx| !eqm(&kt[r][idx], &M2_ZERO)).collect();
        let zero: Vec<[i64; 3]> = (0..18).filter(|&idx| eqm(&kt[r][idx], &M2_ZERO)).map(local_of).collect();
        let want: Vec<[i64; 3]> = vec![[-1, 0, -1], [1, 0, -1], [-1, 0, 1], [1, 0, 1]];
        let mut zs = zero.clone();
        zs.sort();
        let mut ws = want.clone();
        ws.sort();
        let slots_ok = nz.len() == 14 && zs == ws;
        println!("XD2 frame {r}: 18 slots, {} nonzero, vanishing (d_a, d_b, d_c) = {:?}  {}", nz.len(), zero, if slots_ok { "GREEN" } else { "RED" });
        ok &= slots_ok;
        // unitarity
        let (mut s1, mut s2) = (M2_ZERO, M2_ZERO);
        for idx in 0..18 {
            let a = kt[r][idx];
            let x = m2mul(&a, &dag(&a));
            let y = m2mul(&dag(&a), &a);
            for i in 0..2 {
                for j in 0..2 {
                    s1[i][j] = cadd(s1[i][j], x[i][j]);
                    s2[i][j] = cadd(s2[i][j], y[i][j]);
                }
            }
        }
        let id = rc::diag(1.0, 1.0);
        let un = eqm(&s1, &id) && eqm(&s2, &id);
        println!("XD2 frame {r}: sum A A^dagger = I and sum A^dagger A = I exactly: {}", if un { "GREEN" } else { "RED" });
        ok &= un;
    }
    // the turn: A_(r+1)(turn d) = V A_r(d) V^dagger, V = mat_of_q((1/2, 1/2, 1/2, 1/2)), turn(d)_(a+1) = d_a
    let v = rc::mat_of_q([0.5, 0.5, 0.5, 0.5]);
    let mut tbad = 0;
    for r in 0..3 {
        let r1 = (r + 1) % 3;
        for idx in 0..18 {
            let d = global_of(r, local_of(idx));
            let td = [d[2], d[0], d[1]];
            // find the slot of td in frame r1
            let ax = rd::axes(r1);
            let dl = [td[ax[0]], td[ax[1]], td[ax[2]]];
            let lhs = kt[r1][index_of(dl)];
            let rhs = m2mul(&m2mul(&v, &kt[r][idx]), &dag(&v));
            if !eqm(&lhs, &rhs) {
                tbad += 1;
            }
        }
    }
    println!("XD2 the turn clause, 54 slots, exactly: {tbad} differ  {}", if tbad == 0 { "GREEN" } else { "RED" });
    ok &= tbad == 0;
    let mv = rd::kernel_table(1);
    let mover_ok = (0..3).all(|r| (0..18).all(|idx| {
        let want = if local_of(idx) == [1, 1, 1] { rc::diag(1.0, 1.0) } else { M2_ZERO };
        bitm(&mv[r][idx], &want)
    }));
    println!("XD2 rule 1 is the mover: {}", if mover_ok { "GREEN" } else { "RED" });
    ok &= mover_ok;
    let _ = cmul((0.0, 0.0), (0.0, 0.0));
    println!("XD2 {}", if ok { "GREEN" } else { "RED" });
    if !ok {
        std::process::exit(1);
    }
}
