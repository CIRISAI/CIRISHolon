//! F0 of `kernel/briefs/FUSE.md`: the referee of the books of a fusion, against things it does not compute the same way.

use holon_kernel_ref::closed3::{Word, ELECTRON};
use holon_kernel_ref::fuse3::*;
use holon_kernel_ref::nucleus3::{rows, U_MEV};

fn at(i: i32) -> Word {
    Word::at(i).unwrap()
}
fn of(words: &[i32]) -> Books {
    Side { free: words.iter().map(|&i| at(i)).collect(), ..Side::default() }.books()
}
fn four(b: &Books) -> [i32; 4] {
    [b.sets, b.words, b.beats, b.places]
}

#[test]
fn f0_the_sixteen_words() {
    for i in 0..16 {
        let (isospin4, hyper12) = GENERATION[i as usize];
        // the generation's pair gives the charge that closed3 forms from the bits, and the bits themselves
        assert_eq!(3 * isospin4 + hyper12, 2 * at(i).charge6());
        assert_eq!((beat_of(&at(i)), places_of(&at(i))), (i >> 3, (i & 7).count_ones() as i32));
        let b = of(&[i]);
        assert_eq!(b.charge6, 6 * b.beats + 2 * b.places - 6 * b.words);
        // a word and its complement: 2 words, 1 beat bit, 3 places and no charge
        assert_eq!(of(&[i, 15 - i]), Books { sets: 0, words: 2, beats: 1, places: 3, charge6: 0 });
    }
    // `Forced.lean`, `smGen`, with multiplicity
    let mut got = GENERATION.to_vec();
    let mut want = vec![(2, 2), (2, 2), (2, 2), (-2, 2), (-2, 2), (-2, 2), (0, -8), (0, -8), (0, -8), (0, 4), (0, 4), (0, 4), (2, -6), (-2, -6), (0, 12), (0, 0)];
    got.sort();
    want.sort();
    assert_eq!(got, want);
}

#[test]
fn f0_the_weak_step_keeps_the_four() {
    // an up and an electron become the down of the same colour and a neutrino
    for up in [14, 13, 11] {
        let (before, after) = (of(&[up, 0]), of(&[up - 8, 8]));
        assert_eq!(before, after);
        assert_eq!(before, Books { sets: 0, words: 2, beats: 1, places: 2, charge6: -2 });
        assert_eq!((GENERATION[up as usize], GENERATION[0]), ((2, 2), (-2, -6)));
        assert_eq!((GENERATION[up as usize - 8], GENERATION[8]), ((-2, 2), (2, -6)));
    }
}

#[test]
fn f0_every_atom_to_64() {
    for a in 1..=64 {
        for z in 0..=a {
            let mut k = Fuse3::default();
            assert_eq!(k.atom(1, z, a, 1), 1);
            let b = k.side[1].books();
            assert_eq!(four(&b), [a, 3 * a + z, a + z, 6 * a]);
            assert_eq!(b.charge6, 6 * b.beats + 2 * b.places - 6 * b.words);
            assert_eq!(b.charge6, k.side[1].words().map(Word::charge6).sum::<i32>());
            assert_eq!((b.charge6, k.side[1].bound.len() as i32), (0, z));
            assert!(k.side[1].bound.iter().all(|w| *w == ELECTRON));
            // the bare nucleus: the electrons loose, the charge is z
            k.side[1].bound.clear();
            let n = k.side[1].books();
            assert_eq!((n.charge6, n.charge6), (6 * z, 6 * n.beats + 2 * n.places - 6 * n.words));
        }
    }
}

#[test]
fn f0_the_reactions_close_and_the_refused_do_not() {
    let play = |i: &Written, o: &Written| {
        let mut k = Fuse3::default();
        let ret = reaction([i, o]).into_iter().filter_map(|c| run(&mut k, c)).last().unwrap();
        (ret, k)
    };
    let mass = |z: i32, a: i32| rows().iter().find(|r| (r.z, r.a) == (z, a)).unwrap().mass_u;
    for (name, i, o) in &reactions() {
        let (ret, k) = play(i, o);
        assert_eq!((ret, k.closed, k.refusals), (1, true, 0), "{name}");
        // the count is the same on both sides, so the whole masses leave the same energy, to their rounding
        let sum = |w: &Written| w.0.iter().map(|&(z, a, n)| n as f64 * mass(z, a)).sum::<f64>();
        let whole = sum(i) - sum(o);
        assert!((whole - k.energy_u).abs() <= 16.0 * f64::EPSILON * sum(i), "{name}: {whole} against {}", k.energy_u);
        assert_eq!(k.energy_mev.to_bits(), (k.energy_u * U_MEV).to_bits());
    }
    let codes: Vec<i32> = refused().iter().map(|(_, i, o)| play(i, o)).map(|(ret, k)| (assert_eq!(ret, 0), k.why).1).collect();
    assert_eq!(codes, [52, 52, 53, 54, 51, 51, 53]);
    let codes: Vec<i32> = rowless().iter().map(|(_, i, o)| play(i, o)).map(|(ret, k)| (assert_eq!((ret, k.view().apart), (0, 0)), k.why).1).collect();
    assert_eq!(codes, [8, 8, 8]);
}

#[test]
fn f0_a_side_holds_two_to_the_24_words_at_the_most() {
    let mut k = Fuse3::default();
    assert_eq!((k.atom(0, 512, 512, 4096), k.atom(0, 512, 512, 4095)), (1, 1));
    // 2,048 words are left: one too many is refused, and then the last ones are taken
    assert_eq!((k.lepton(0, 15, 2049), k.why), (0, 4));
    assert_eq!((k.lepton(0, 15, 2048), k.side[0].books().words), (1, 1 << 24));
    assert_eq!((k.lepton(0, 0, 1), k.atom(0, 0, 1, 1), k.why, k.refusals), (0, 0, 4, 3));
    assert_eq!(k.lepton(1, 0, 1), 1);
}

#[test]
fn f0_a_refused_call_moves_nothing_else() {
    let mut k = Fuse3::default();
    assert_eq!(k.atom(0, 1, 1, 4), 1);
    let books = k.view().books;
    let mut n = 0;
    for (code, c) in [
        (1, Call::Atom(2, 9, 8, 0)), (2, Call::Atom(0, 9, 8, 0)), (4, Call::Atom(0, 1, 1, 4097)),
        (1, Call::Lepton(-1, 14, 0)), (3, Call::Lepton(0, 14, 0)), (4, Call::Lepton(0, 7, 4097)), (7, Call::Close),
    ] {
        assert_eq!(run(&mut k, c), Some(0));
        n += 1;
        assert_eq!((k.refusals, k.why, k.view().books, k.set3.refusals), (n, code, books, 0), "{c:?}");
    }
    k.begin();
    assert_eq!((k.refusals, k.why, four(&k.view().books[0])), (n, 7, [0; 4]));
    k.init();
    assert_eq!((k.refusals, k.why), (0, 0));
}
