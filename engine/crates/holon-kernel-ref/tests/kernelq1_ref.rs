//! Tier Q1's referee (`src/charge.rs`), checked another way (`kernel/briefs/CHARGE.md` Q7).
//!
//! The referee says what the kernel's bits are, so each test here forms its answer by a second route:
//! the flux through a block's faces, a path sum over the step's own 2 by 2 entries, the inverse sub-step,
//! and S1's whole-number walk in `exact3.rs`.

use holon_kernel_ref::charge::{beat_lay, rot, run, scripts, subs, Call, Charge, Script, FRAMES};
use holon_kernel_ref::exact3::Exact3;

fn script(name: &str) -> Script {
    scripts().into_iter().find(|s| s.name == name).unwrap_or_else(|| panic!("no script {name}"))
}

/// The charge in a block, `sum_y sum_s n3[s] |X[s](y)|^2`, and the ledger through each of its six faces,
/// outward: `[axis][0]` the lower face, `[axis][1]` the upper.
fn block(q: &Charge, lo: [usize; 3]) -> (i128, [[i128; 2]; 3]) {
    let inside = |x: usize| (0..3).all(|a| (lo[a]..lo[a] + 3).contains(&q.co(x, a)));
    let mut charge = 0i128;
    for s in q.fields() {
        for (x, r) in q.rho(s).iter().enumerate() {
            if inside(x) {
                charge += q.n3[s] as i128 * *r as i128;
            }
        }
    }
    let mut faces = [[0i128; 2]; 3];
    for x in (0..q.n).filter(|x| inside(*x)) {
        for a in 0..3 {
            if q.co(x, a) == lo[a] {
                faces[a][0] -= q.e[a][q.shift(x, a, -1)] as i128;
            }
            if q.co(x, a) == lo[a] + 2 {
                faces[a][1] += q.e[a][x] as i128;
            }
        }
    }
    (charge, faces)
}

#[test]
fn a_blocks_charge_is_the_ledger_through_its_faces() {
    for name in ["beat", "plus", "minus"] {
        let (q, recs) = run(&script(name).calls);
        assert!(recs.iter().all(|r| r.ret == 0), "{name}: a call was refused");
        for lo in [[0, 0, 0], [3, 0, 0]] {
            let (charge, faces) = block(&q, lo);
            let through: i128 = faces.iter().flatten().sum();
            assert_ne!(charge, 0, "{name} block {lo:?}: its charge is 0, so the test says nothing");
            assert_eq!(charge, through, "{name} block {lo:?}: charge against the ledger through its faces");
            let open: Vec<i128> = faces.iter().flatten().copied().filter(|f| *f != 0).collect();
            assert!(!open.is_empty(), "{name} block {lo:?}: no face carries any field");
            for f in open {
                assert_ne!(charge, through - f, "{name} block {lo:?}: a face left out and the sum still equal");
            }
        }
    }
}

#[test]
fn the_residual_is_zero_after_a_transformation() {
    let sc = script("gauge");
    let lays = beat_lay().len() + 1; // the laying calls, `q_gauge` the last
    let mut q = Charge::new();
    for (i, c) in sc.calls.iter().enumerate() {
        assert_eq!(c.apply(&mut q), 0, "gauge call {i}");
        if i + 1 >= lays {
            assert!(q.residual().iter().all(|g| *g == 0), "gauge: a residual after call {i}");
            assert_eq!(q.gauss(), 0);
        }
    }
    assert!(q.links_with_field() > 0, "gauge: the ledger is empty, so the test says nothing");
}

#[test]
fn with_every_link_zero_it_is_s1s_walk() {
    let sc = script("free");
    let mut q = Charge::new();
    let mut e = Exact3::new();
    for c in &sc.calls {
        assert_eq!(c.apply(&mut q), 0);
        if let Call::Frame(_) = c {
            e.step();
            for s in [0usize, 1] {
                for (x, v) in q.x[s].iter().enumerate() {
                    assert_eq!(v.map(|c| c as i32), e.cells[x], "field {s} site {x} frame {}", e.t);
                }
                assert_eq!(q.dig_x(s as i32), e.digest());
            }
            assert_eq!(q.norm(0), e.norm());
        }
    }
    assert_eq!(e.t, 7);
    assert_eq!(q.links_with_field(), 0);
}

// ---- one frame against the step's own entries ------------------------------------------------------

/// A Gaussian integer.
type G = (i64, i64);
fn gmul(a: G, b: G) -> G {
    (a.0 * b.0 - a.1 * b.1, a.0 * b.1 + a.1 * b.0)
}
fn gadd(a: G, b: G) -> G {
    (a.0 + b.0, a.1 + b.1)
}
type M = [[G; 2]; 2];
fn mmul(a: &M, b: &M) -> M {
    let mut o = [[(0, 0); 2]; 2];
    for i in 0..2 {
        for j in 0..2 {
            o[i][j] = gadd(gmul(a[i][0], b[0][j]), gmul(a[i][1], b[1][j]));
        }
    }
    o
}

/// The entries of the sub-step along axis `a`: `2 P+` and `2 P-` of `(1 +- sigma_a) / 2` on axes 0 and 1,
/// `P+` and `P-` on axis 2 (`LinkKernel.pauli`). The `+` part moves up the axis.
fn entries(a: usize, up: bool) -> M {
    const O: G = (0, 0);
    const I: G = (1, 0);
    const N: G = (-1, 0);
    const J: G = (0, 1);
    const NJ: G = (0, -1);
    match (a, up) {
        (0, true) => [[I, I], [I, I]],
        (0, false) => [[I, N], [N, I]],
        (1, true) => [[I, NJ], [J, I]],
        (1, false) => [[I, J], [NJ, I]],
        (_, true) => [[I, O], [O, O]],
        (_, false) => [[O, O], [O, I]],
    }
}

#[test]
fn one_frame_is_the_sum_over_its_paths() {
    for r in 0..3usize {
        for (n3, start, comp) in [(3, 0usize, 0usize), (1, 77, 2), (-2, 215, 3)] {
            let mut q = Charge::new();
            assert_eq!(q.reset(6), 0);
            assert_eq!(q.lay(0, n3, start as i32, comp as i32), 0);
            assert_eq!(q.rand(41), 0);
            // the referee's frame, with no ledger asked of it: a bare charge is refused, so step by hand
            let mut walked = q.x[0].clone();
            {
                let mut w = Charge::new();
                w.reset(6);
                w.lay(0, n3, start as i32, comp as i32);
                w.lay(1, -n3, start as i32, comp as i32);
                w.rand(41);
                assert_eq!(w.frame(r as i32), 0, "the neutral pair's frame");
                walked.clone_from(&w.x[0]);
            }
            // the path sum
            let mut sum = vec![[(0i64, 0i64); 2]; q.n];
            for path in 0..32u32 {
                let (mut site, mut m, mut turns): (usize, M, i64) = (start, [[(1, 0), (0, 0)], [(0, 0), (1, 0)]], 0);
                for (i, (a, n)) in FRAMES[r].iter().enumerate() {
                    let (a, n) = (*a as usize, *n as i64);
                    let up = path >> i & 1 == 1;
                    let from = site;
                    site = q.shift(site, a, if up { n } else { -n });
                    // the links crossed: those leaving the lower of the two sites, `n` of them
                    let low = if up { from } else { site };
                    let k: i64 = (0..n).map(|j| q.k[a][q.shift(low, a, j)] as i64).sum();
                    turns += if up { n3 as i64 * k } else { -(n3 as i64) * k };
                    m = mmul(&entries(a, up), &m);
                }
                let ph = rot(turns, 1, 0);
                let col = comp / 2;
                let unit: G = if comp % 2 == 0 { (1, 0) } else { (0, 1) };
                for row in 0..2 {
                    sum[site][row] = gadd(sum[site][row], gmul(ph, gmul(m[row][col], unit)));
                }
            }
            for x in 0..q.n {
                let v = walked[x];
                assert_eq!([sum[x][0].0, sum[x][0].1, sum[x][1].0, sum[x][1].1], v, "frame {r} charge {n3} site {x}");
            }
        }
    }
}

// ---- the beat run back -----------------------------------------------------------------------------

/// The inverse of the sub-step `(a, n)` on every field: `2 P+ X'` from `n` ahead and `2 P- X'` from `n`
/// behind, the links undone, over 4 on axes 0 and 1 (`LinkField.linkHopPerm`). False if a division is not exact.
fn back(q: &mut Charge, a: usize, n: usize) -> bool {
    let mut exact = true;
    for s in q.fields() {
        let charge = q.n3[s] as i64;
        let pr = |v: [i64; 4], g: i64| -> [i64; 4] {
            let [u, w, d, e] = v;
            match a {
                0 => [u + g * d, w + g * e, d + g * u, e + g * w],
                1 => [u + g * e, w - g * d, d - g * w, e + g * u],
                _ => {
                    if g > 0 {
                        [u, w, 0, 0]
                    } else {
                        [0, 0, d, e]
                    }
                }
            }
        };
        let mut out = vec![[0i64; 4]; q.n];
        for (x, o) in out.iter_mut().enumerate() {
            let (m, r) = (q.shift(x, a, -(n as i64)), q.shift(x, a, n as i64));
            let kf: i64 = (0..n as i64).map(|j| q.k[a][q.shift(x, a, j)] as i64).sum();
            let kb: i64 = (0..n as i64).map(|j| q.k[a][q.shift(m, a, j)] as i64).sum();
            let (av, bv) = (pr(q.x[s][r], 1), pr(q.x[s][m], -1));
            let (ea, eb) = (-charge * kf, charge * kb);
            let (a0, a1) = rot(ea, av[0], av[1]);
            let (a2, a3) = rot(ea, av[2], av[3]);
            let (b0, b1) = rot(eb, bv[0], bv[1]);
            let (b2, b3) = rot(eb, bv[2], bv[3]);
            let v = [a0 + b0, a1 + b1, a2 + b2, a3 + b3];
            for i in 0..4 {
                if a < 2 {
                    exact &= v[i] % 4 == 0;
                    o[i] = v[i] / 4;
                } else {
                    o[i] = v[i];
                }
            }
        }
        q.x[s] = out;
    }
    exact
}

#[test]
fn the_beat_runs_back_to_its_start() {
    let mut q = Charge::new();
    for c in beat_lay() {
        assert_eq!(c.apply(&mut q), 0);
    }
    let start: Vec<Vec<[i64; 4]>> = q.x.clone();
    let steps = subs(&[0, 1, 2, 0, 1]);
    for c in &steps {
        assert_eq!(c.apply(&mut q), 0);
    }
    assert_ne!(q.x, start, "the walk did not move");
    for c in steps.iter().rev() {
        if let Call::Sub(a, n) = c {
            assert!(back(&mut q, *a as usize, *n as usize), "a division by 4 was not exact");
        }
    }
    assert_eq!(q.x, start, "the start did not come back");
}

// ---- the scripts as the brief states them ----------------------------------------------------------

#[test]
fn refuse_returns_the_codes_written_for_it() {
    let sc = script("refuse");
    assert_eq!(sc.calls.len(), 176);
    let (_, recs) = run(&sc.calls);
    let codes = sc.codes.unwrap();
    for (i, (r, k)) in recs.iter().zip(&codes).enumerate() {
        assert_eq!(r.ret, *k, "refuse call {} ({:?})", i + 1, sc.calls[i]);
    }
}

#[test]
fn a_refused_call_moves_nothing_but_its_two_words() {
    let sc = script("refuse");
    let mut q = Charge::new();
    for (i, c) in sc.calls.iter().enumerate() {
        let before = (q.x.clone(), q.k.clone(), q.e.clone(), q.l, q.w, q.res, q.c, q.subs, q.emax, q.n3, q.on, q.refs);
        let ret = c.apply(&mut q);
        if ret != 0 {
            let after = (q.x.clone(), q.k.clone(), q.e.clone(), q.l, q.w, q.res, q.c, q.subs, q.emax, q.n3, q.on, q.refs - 1);
            assert_eq!(before, after, "refuse call {}", i + 1);
            assert_eq!(q.last, ret);
        } else {
            assert_eq!(q.last, 0);
        }
        q.gauss();
    }
}

#[test]
fn every_script_keeps_the_law() {
    for sc in scripts() {
        if sc.name == "refuse" {
            continue;
        }
        let last_lay = sc.calls.iter().rposition(|c| !c.steps()).unwrap();
        let mut q = Charge::new();
        for (i, c) in sc.calls.iter().enumerate() {
            assert_eq!(c.apply(&mut q), 0, "{} call {i}", sc.name);
            if i >= last_lay {
                assert!(q.residual().iter().all(|g| *g == 0), "{}: a residual after call {i}", sc.name);
            }
            for s in q.fields() {
                assert_eq!(q.norm(s as i32), 1i64 << (2 * q.w), "{}: field {s} norm after call {i}", sc.name);
            }
        }
    }
}

#[test]
fn the_round_returns_eight_times_the_start_with_its_sign() {
    for k in 0..4 {
        let sc = script(&format!("round.{k}"));
        let mut q = Charge::new();
        for c in &sc.calls[..4] {
            assert_eq!(c.apply(&mut q), 0);
        }
        let start = q.x.clone();
        for c in &sc.calls[4..] {
            assert_eq!(c.apply(&mut q), 0);
        }
        let m: i64 = if k % 2 == 0 { 8 } else { -8 };
        for s in q.fields() {
            for (x, v) in q.x[s].iter().enumerate() {
                assert_eq!(*v, start[s][x].map(|c| m * c), "round {k} field {s} site {x}");
            }
        }
    }
}
