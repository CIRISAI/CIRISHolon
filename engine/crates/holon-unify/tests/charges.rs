//! CHARGES1: the charges of matter from the conserved count. Stakes, plants and the embeddings are
//! in `conformance/unify/CHARGES1_STAKE.md`; the numbers printed here are in `CHARGES1_RESULTS.md`.
//! Run with `-- --nocapture` to see the census tables.

use holon_unify::charges::*;
use std::sync::OnceLock;

const C: Colour = Colour::Triplet;
const A: Colour = Colour::AntiTriplet;
const S: Colour = Colour::Singlet;

fn f(colour: Colour, weak: i64, y6: i64) -> Field {
    Field { colour, weak, y6 }
}

fn sm() -> Vec<Field> {
    STANDARD_MODEL.to_vec()
}

fn cfg(max_y6: i64, max_states: i64, neutral: bool, enforce: Switches) -> Search {
    Search { max_y6, max_states, neutral_singlet: neutral, enforce }
}

// ---------------------------------------------------------------- the six conditions

#[test]
fn the_built_four_sums_and_the_new_conditions_agree_on_one_generation() {
    let c = conditions(&sm());
    assert_eq!(c.as_array(), [0, 0, 0, 0, 0, 4]);
    // The four sums of the built module are the first four conditions of this one.
    let built = anomaly_sums(&GENERATION);
    assert_eq!([c.u1_cubed, c.gravity, c.su2_su2_u1, c.su3_su3_u1], built);
    assert!(c.vanishes(Switches::ALL));
    assert!(is_chiral(&sm(), false));
}

#[test]
fn su3_cubed_sees_the_sign_the_built_type_does_not() {
    // u^c taken as a 3 instead of a 3bar: the built four sums (and the Witten count) do not move.
    let mut s = sm();
    s[1].colour = C;
    let c = conditions(&s);
    assert_eq!(c.su3_cubed, 2);
    assert_eq!([c.u1_cubed, c.gravity, c.su2_su2_u1, c.su3_su3_u1], [0; 4]);
    assert_eq!(c.doublets % 2, 0);
    assert!(!c.vanishes(Switches::ALL));
    assert!(c.vanishes(Switches { su3_cubed: false, witten: true }));
}

#[test]
fn the_witten_condition_counts_doublets_with_their_colour() {
    // Q is three doublets, L is one: four, even.
    assert_eq!(conditions(&sm()).doublets, 4);
    // A lone doublet with Y = 0 passes the other five and fails the sixth.
    let lone = vec![f(S, 2, 0)];
    let c = conditions(&lone);
    assert_eq!(c.doublets, 1);
    assert_eq!([c.u1_cubed, c.gravity, c.su2_su2_u1, c.su3_su3_u1, c.su3_cubed], [0; 5]);
    assert!(!c.vanishes(Switches::ALL));
    assert!(c.vanishes(Switches { su3_cubed: true, witten: false }));
    assert!(is_chiral(&lone, false));
    // Two of them are a vector-like pair: not chiral.
    assert!(!is_chiral(&[f(S, 2, 0), f(S, 2, 0)], false));
}

#[test]
fn moving_any_one_charge_breaks_the_count() {
    for i in 0..5 {
        for d in [-1i64, 1] {
            let mut s = sm();
            s[i].y6 += d;
            assert!(!conditions(&s).vanishes(Switches::ALL), "field {i} by {d}");
        }
    }
}

#[test]
fn chirality_rules() {
    assert_eq!(f(C, 2, 1).conjugate(), f(A, 2, -1));
    assert_eq!(f(S, 2, 3).conjugate(), f(S, 2, -3));
    // A field with its conjugate is vector-like.
    assert!(!is_chiral(&[f(C, 1, 2), f(A, 1, -2)], false));
    // A neutral singlet is excluded unless it is the allowed right-handed neutrino, once.
    assert!(!is_chiral(&[f(S, 1, 0)], false));
    assert!(is_chiral(&[f(S, 1, 0)], true));
    assert!(!is_chiral(&[f(S, 1, 0), f(S, 1, 0)], true));
    // The same field repeated is fine (three copies of a generation are chiral).
    assert!(is_chiral(&[f(S, 1, 6), f(S, 1, 6)], false));
}

#[test]
fn full_content_and_decomposability() {
    assert!(is_full_content(&sm()));
    assert!(is_indecomposable(&sm()));
    assert!(!is_full_content(&[f(S, 1, 1), f(S, 1, 2)]));
    // A generation plus a lone neutral-Y doublet pair is decomposable; use a generation plus
    // a second copy: each copy is an anomaly-free proper subset.
    let mut two = sm();
    two.extend(sm());
    assert!(!is_indecomposable(&two));
}

// ---------------------------------------------------------------- the exhaustive search

fn arm_a() -> &'static Census {
    static CELL: OnceLock<Census> = OnceLock::new();
    CELL.get_or_init(|| census(&cfg(6, 16, false, Switches::ALL)))
}

fn sorted(mut v: Vec<Field>) -> Vec<Field> {
    v.sort();
    v
}



#[test]
fn s1_size_is_a_miss_fourteen_states_and_uniqueness_at_fifteen_is_a_hit() {
    let c = arm_a();
    println!("ARM A bound 6, <=16 states: states | R1 | R2 | R3 | R4");
    for s in 1..=16usize {
        println!("{s:>2} | {:>9} | {:>5} | {:>5} | {:>5}", c.r1[s], c.r2[s], c.r3[s], c.r4[s]);
    }
    let smallest = (1..=16usize).find(|&s| c.r2[s] > 0).expect("no R2 solution");
    println!("smallest R2 solution has {smallest} states");
    // S1 as staked said 15. The run shows 14: twelve sets, the family of the CORRECTION.
    assert_eq!(smallest, 14);
    assert_eq!(c.r2[14], 12);
    assert_eq!(c.r3[14], 12);
    for s in c.r2_sets.iter().filter(|s| states(s) == 14) {
        // (1,2,0) + coloured doublet at Y=0 + a pair of coloured singlets at +y and -y
        assert!(s.contains(&f(S, 2, 0)));
        assert!(s.iter().filter(|x| x.weak == 2 && x.colour != S).all(|x| x.y6 == 0));
        let singles: Vec<i64> = s.iter().filter(|x| x.weak == 1 && x.colour != S).map(|x| x.y6).collect();
        assert_eq!(singles.len(), 2);
        assert_eq!(singles[0] + singles[1], 0);
        assert!(!has_all_three(s));
    }
    // Uniqueness at 15: exactly the four-set orbit of the generation (P0 included).
    assert_eq!(c.r2[15], 4);
    let mut want = orbit(&sm());
    want.sort();
    let mut got: Vec<Vec<Field>> = c.r2_sets.iter().filter(|s| states(s) == 15).cloned().map(sorted).collect();
    got.sort();
    assert_eq!(got, want);
    assert_eq!(want.len(), 4);
    assert!(c.r2_sets.iter().any(|s| sorted(s.clone()) == sorted(sm())));
}

#[test]
fn r4_the_smallest_solution_charged_under_all_three_factors_is_one_generation() {
    let c = arm_a();
    let first = (1..=16usize).find(|&s| c.r4[s] > 0).unwrap();
    println!("smallest R4 solution has {first} states; at 15: {}", c.r4[15]);
    assert_eq!(first, 15);
    assert_eq!(c.r4[15], 4);
    let mut want = orbit(&sm());
    want.sort();
    let mut got: Vec<Vec<Field>> = c.r4_sets.iter().filter(|s| states(s) == 15).cloned().map(sorted).collect();
    got.sort();
    assert_eq!(got, want);
}

thread_local! { static SW: std::cell::Cell<Switches> = const { std::cell::Cell::new(Switches::ALL) }; }

#[test]
fn the_split_search_equals_a_naive_enumeration_on_a_small_alphabet() {
    for sw in [Switches::ALL, Switches { su3_cubed: false, witten: true }, Switches { su3_cubed: true, witten: false }, Switches { su3_cubed: false, witten: false }] {
    let c = cfg(2, 8, false, sw);
    let mut fast: Vec<Vec<Field>> = Vec::new();
    for_each_solution(&c, &mut |s| {
        let mut v = s.to_vec();
        v.sort();
        fast.push(v);
    });
    fast.sort();
    // naive: every chiral multiset of at most 8 states, tested directly
    let mut alpha = Vec::new();
    for colour in [S, C, A] {
        for weak in [1i64, 2] {
            for y6 in -2..=2 {
                if !(colour == S && weak == 1 && y6 == 0) {
                    alpha.push(f(colour, weak, y6));
                }
            }
        }
    }
    let mut naive: Vec<Vec<Field>> = Vec::new();
    fn rec(alpha: &[Field], start: usize, left: i64, cur: &mut Vec<Field>, out: &mut Vec<Vec<Field>>) {
        if !cur.is_empty() && is_chiral(cur, false) && conditions(cur).vanishes(SW.with(|s| s.get())) {
            let mut v = cur.clone();
            v.sort();
            out.push(v);
        }
        for i in start..alpha.len() {
            if alpha[i].states() <= left {
                cur.push(alpha[i]);
                rec(alpha, i, left - alpha[i].states(), cur, out);
                cur.pop();
            }
        }
    }
    SW.with(|s| s.set(sw));
    rec(&alpha, 0, 8, &mut Vec::new(), &mut naive);
    naive.sort();
    println!("small alphabet: {} solutions both ways", fast.len());
    assert_eq!(fast, naive, "{sw:?}");
    if !sw.su3_cubed && !sw.witten {
        assert!(!fast.is_empty());
    }
    }
}

#[test]
fn s1_reading_r1_has_smaller_colourless_solutions() {
    // Stated in the stake as an expectation; the count is what the search shows.
    let c = arm_a();
    let first = (1..=16usize).find(|&s| c.r1[s] > 0).unwrap();
    println!("smallest R1 solution has {first} states");
    assert!(first < 15);
}

#[test]
fn s2_with_a_right_handed_neutrino_the_sixteen_content_solutions_lie_in_one_plane() {
    let c = census(&cfg(6, 16, true, Switches::ALL));
    let mut n16 = 0;
    let mut outside = Vec::new();
    let mut family = Vec::new();
    for s in c.r2_sets.iter().filter(|s| states(s) == 16) {
        if let Some(y) = sixteen_content(s) {
            n16 += 1;
            if !in_so10_plane(y) {
                outside.push(s.clone());
            }
            family.push(sorted(s.clone()));
        }
    }
    println!("ARM B 16-content solutions: {n16}; outside the plane: {}", outside.len());
    for s in &family {
        println!("{s:?}");
    }
    assert!(outside.is_empty(), "S2: outside the plane {outside:?}");
    assert!(n16 > 0);
    // every member of the integer line Y + t (B - L) that fits the bound and is chiral is found
    for t in -4..=4 {
        let fam = so10_family(t);
        let fits = fam.iter().all(|x| x.y6.abs() <= 6);
        let chiral = is_chiral(&fam, true);
        let found = family.contains(&sorted(fam.to_vec()));
        assert!(conditions(&fam).vanishes(Switches::ALL), "t={t} not anomaly free");
        assert_eq!(found, fits && chiral, "t={t}");
    }
}

#[test]
fn p1_dropping_the_witten_condition_admits_the_lone_doublet() {
    let no_witten = Switches { su3_cubed: true, witten: false };
    let c = census(&cfg(6, 6, false, no_witten));
    assert!(c.r1_sets_small.iter().any(|s| s == &vec![f(S, 2, 0)]), "lone doublet");
    // The condition does work: with it, the lone doublet is not a solution.
    let with = census(&cfg(6, 6, false, Switches::ALL));
    assert!(!with.r1_sets_small.iter().any(|s| s == &vec![f(S, 2, 0)]));
    // R2 at 17 states: the generation plus the lone doublet.
    let mut want = sm();
    want.push(f(S, 2, 0));
    let c17 = census(&cfg(6, 17, false, no_witten));
    assert!(c17.r2_sets.iter().any(|s| sorted(s.clone()) == sorted(want.clone())));
    let w17 = census(&cfg(6, 17, false, Switches::ALL));
    assert!(!w17.r2_sets.iter().any(|s| sorted(s.clone()) == sorted(want.clone())));
}

#[test]
fn p2_dropping_su3_cubed_admits_a_generation_with_the_wrong_colour() {
    let no_cubed = Switches { su3_cubed: false, witten: true };
    let c = census(&cfg(6, 15, false, no_cubed));
    let mut want = sm();
    want[1].colour = C;
    println!("without SU(3)^3: R2 at 15 states = {}", c.r2[15]);
    assert!(c.r2_sets.iter().any(|s| sorted(s.clone()) == sorted(want.clone())));
    assert!(c.r2[15] > 4);
}

#[test]
fn p3_a_bound_that_excludes_six_finds_nothing_at_fifteen() {
    let c = census(&cfg(5, 16, false, Switches::ALL));
    // As staked (on R2) this plant fails: the 14-state family needs no hypercharge above 5.
    println!("bound 5: R2 at 14 states = {}, at 15 = {}, at 16 = {}", c.r2[14], c.r2[15], c.r2[16]);
    assert_eq!(c.r2[14], 10);
    assert_eq!(c.r2[15], 0);
    // Read on R4 (post-run reading): nothing at 15 or fewer. The staked "and none at 16" also fails: at
    // 16 states the R4 solutions at bound 5 are the 16-content sets of S2, all in the plane.
    for s in 1..=15usize {
        assert_eq!(c.r4[s], 0, "bound 5, {s} states");
    }
    assert_eq!(c.r4[16], 12);
    for s in c.r4_sets.iter().filter(|s| states(s) == 16) {
        let y = sixteen_content(s).expect("16 content");
        assert!(in_so10_plane(y));
    }
}

// ---------------------------------------------------------------- the embeddings

#[test]
fn s3_the_generation_is_five_bar_plus_ten_of_su5() {
    let g = sm();
    let (fivebar, ten) = su5_split(&g).expect("splits");
    assert_eq!(states(&fivebar), 5);
    assert_eq!(states(&ten), 10);
    // each is traceless in Y, and their cubic sums are equal and opposite
    let tr = |v: &[Field]| v.iter().map(|x| x.colour.dim() * x.weak * x.y6).sum::<i64>();
    let cu = |v: &[Field]| v.iter().map(|x| x.colour.dim() * x.weak * x.y6.pow(3)).sum::<i64>();
    assert_eq!(tr(&fivebar), 0);
    assert_eq!(tr(&ten), 0);
    assert_eq!(cu(&fivebar), -30);
    assert_eq!(cu(&ten), 30);
    // every member of the orbit embeds
    for s in orbit(&g) {
        assert!(su5_split(&s).is_some(), "{s:?}");
    }
    // a charge moved off the generation does not
    let mut bad = sm();
    bad[4].y6 = 5;
    assert!(su5_split(&bad).is_none());
}

#[test]
fn s3_sixteen_is_the_generation_plus_a_neutral_singlet_and_charges_are_thirds() {
    let mut s16 = sm();
    s16.push(f(S, 1, 0));
    assert_eq!(states(&s16), 16);
    assert!(conditions(&s16).vanishes(Switches::ALL));
    assert!(is_chiral(&s16, true));
    assert_eq!(so10_sixteen_split(&s16), Some(()));
    assert!(so10_sixteen_split(&sm()).is_none());
    // electric charge in sixths: Q_em = T3 + Y; every one a multiple of 1/3 (even sixths)
    for q6 in electric_sixths(&sm()) {
        assert_eq!(q6.rem_euclid(2), 0, "charge {q6}/6");
    }
    let mut all: Vec<i64> = electric_sixths(&sm());
    all.sort();
    all.dedup();
    assert_eq!(all, vec![-6, -4, -2, 0, 2, 4, 6]);
    // proton: u u d (from the upper and lower components of Q) cancels the electron (e^c has +6/6)
    let q = electric_sixths(&STANDARD_MODEL[..1]);
    let ec = electric_sixths(&STANDARD_MODEL[4..]);
    assert_eq!(2 * q[0] + q[1], ec[0]);
}

#[test]
fn the_b_minus_l_family_is_anomaly_free_for_every_integer_step() {
    for t in -30..=30 {
        let fam = so10_family(t);
        assert!(conditions(&fam).vanishes(Switches::ALL), "t = {t}");
    }
    assert_eq!(so10_family(0)[..5], STANDARD_MODEL[..]);
    assert_eq!(so10_family(0)[5], f(S, 1, 0));
}



#[test]
fn the_sixteen_state_solutions_of_arm_a_by_kind() {
    let c = arm_a();
    let (mut plane, mut other14, mut rest) = (0, 0, Vec::new());
    for s in c.r2_sets.iter().filter(|s| states(s) == 16) {
        match sixteen_content(s) {
            Some(y) if in_so10_plane(y) => plane += 1,
            _ => rest.push(s.clone()),
        }
    }
    println!("arm A, 16 states: {plane} in the SO(10) plane; others: {}", rest.len());
    for s in &rest {
        println!("other {:?}", s.iter().map(|f| (f.colour.sign(), f.weak, f.y6)).collect::<Vec<_>>());
        other14 += 1;
    }
    assert_eq!(plane + other14, c.r2[16] as usize);
}

#[test]
fn tables_for_the_results_file() {
    let a = arm_a();
    println!("ARM A work: {} colourless nodes", a.nodes);
    for s in &a.r1_sets_small {
        println!("R1<=8 {} states {:?}", states(s), s.iter().map(|f| (f.colour.sign(), f.weak, f.y6)).collect::<Vec<_>>());
    }
    let b = census(&cfg(6, 16, true, Switches::ALL));
    println!("ARM B work: {} colourless nodes; R1 {:?}; R2 {:?}", b.nodes, b.r1, b.r2);
    let mut rows = Vec::new();
    for s in b.r2_sets.iter().filter(|s| states(s) == 16) {
        if let Some(y) = sixteen_content(s) {
            rows.push(y);
        }
    }
    rows.sort();
    for y in &rows {
        println!("ARM B 16-content y6 (Q,u,d,L,e,N sorted pairs) {y:?}");
    }
    for t in -3..=2i64 {
        let fam = so10_family(t);
        let el = electric_sixths(&fam[..5]);
        println!("t={t} y6 {:?} fits={} electric sixths {:?}", fam.iter().map(|f| f.y6).collect::<Vec<_>>(), fam.iter().all(|f| f.y6.abs() <= 6), el);
    }
}
