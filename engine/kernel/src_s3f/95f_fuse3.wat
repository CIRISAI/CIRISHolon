;; =====================================================================================================
;; 95f_fuse3.wat -- tier S3, the books of a fusion.
;; =====================================================================================================
;;
;; WHAT IT IS (the frame's words).
;;   A reaction has two sides, what goes in and what comes out. Each side is atoms, built from closed sets of words,
;;   and words that stand free. Four things are counted on each side: the closed sets, the words, the beat bits and
;;   the colour places. When the four are equal on both sides the reaction closes, and what the declared masses leave
;;   between the sides is its energy.
;;
;; WHY IT EXISTS.
;;   A star needs to know which reactions close, what each gives and how many neutrinos leave (briefs/FUSE.md;
;;   briefs/STAR.md, tier S8c). Tests F1 to F8, gate3f.mjs.
;;
;; LADDER AND STRAIGHT LINE.
;;   Rung 9, "atoms and molecules" (engine/crates/holon-draw-ladder/src/story.rs): "From far away, you only need a
;;   few facts about each one." Straight line steps 3 (thirds are never seen alone), 6 (the sixteen words) and 11 (a
;;   closed set's mass is its count of words). Nothing here is drawn.
;;
;; LEAN.
;;   Forced.lean, `forced_charge`: six times a word's charge is 6 b + 2 |n| - 6. Summed over a nucleus it gives the
;;   beat bits from the charge, in $f_atom, and summed over a side the charge from three books, in $f_charge6.
;;   Forced.lean, `forced_is_generation`: the sixteen are one generation; word 8 is the neutrino and word 0 the
;;   electron, the lepton pair, in $f_lepton. ProtonWall.lean, `proton_tree_level`: the sets are the book that a
;;   proton's wall keeps, in $f_books.
;;
;; SPEC.    engine/kernel/briefs/FUSE.md, F1 and F2.
;; REFEREE. engine/crates/holon-kernel-ref/src/fuse3.rs, `Fuse3`: `init`, `begin`, `atom`, `lepton`, `close`, and
;;          `view` for the readings. Bit for bit.
;;
;; MEMORY IT OWNS (bases are globals of 00_memory.wat).
;;   $FUSE3 0x1E21100, 128 bytes, all 0 at the boot. Two sides of 32 bytes, what goes in and what comes out, each of
;;   eight i32: sets @0, words @4, beats @8, places @12, nuclei @16, electrons @20 (those the atoms hold), nus @24
;;   (free words 8), norow @28 (atoms with no row of S3). Then over f64 @64 and @72, one a side (what the declared
;;   masses leave over the count, u); energy_u f64 @80; energy_mev f64 @88; closed i32 @96; refusals i32 @100; why
;;   i32 @104; the rest 0.
;;   Read but owned by S3c: $SET3 (q6 i32 @0, words i32 @4, leptons i32 @8, row1 i32 @12, over f64 @32). Read but
;;   owned by S3: $NUC3 (u_mev f64 @16).
;;
;; CALLS.     $c_sum and $c_nucleus (95c_closed3). Reads globals $FUSE3, $SET3 and $NUC3 (00_memory).
;; CALLED BY. nothing outside this fragment.
;; EXPORTS.   f_init, f_begin, f_atom, f_lepton, f_close, f_sets, f_words, f_beats, f_places, f_charge6, f_nuclei,
;;            f_electrons, f_books, f_closed, f_energy_u, f_energy_mev, f_neutrinos, f_refusals, f_why, f_digest.
;; CERTIFIED. engine/kernel/S3F_RESULTS.md; pins3f.json, pins3f.sha256; gate3f.mjs, plants3f.mjs.
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK.
;;   The order of the checks in each call. over adds f64(n) * o, one product a call, in the calls' order from +0.0;
;;   energy_u = over of side 0 less over of side 1; energy_mev = energy_u * u_mev. A refused call changes refusals
;;   and why and nothing else, and S3c's nucleus is not called for it.
;;
;; CONSTANTS.
;;   6, 2         the closed form's whole numbers, in sixths of a charge; 2 is also the places of a quark.
;;   3            the words of a closed set, and the places of a word.
;;   4096         the most atoms or free words a call lays.
;;   16777216     2^24, the most words a call leaves on a side: twice 4096 atoms of 512 protons, 2,048 words each. The
;;                beat bits are no more than the words and the places no more than three times them, so the charge and
;;                each part of its sum are under 2^28 in size, and no i32 wraps.
;;   8            the neutrino's word: the beat bit and no place.
;;   100, 128     the bytes f_begin clears, up to refusals, and the whole region.
;;   50           a close refused at book k has code 50 + k.
;;   0xcbf29ce484222325, 0x100000001b3   the FNV-1a 64 offset basis and prime.
;; =====================================================================================================

;; $f_refuse(code) -> i32: count a refusal and keep its code (FUSE.md F2; referee `Fuse3::refuse`).
;;   code: 1 a side that is not 0 or 1, 2 a nucleus out of range, 3 a word that does not stand free, 4 a count out of
;;   range or a side past its most words, 6 a call after the close, 7 an empty side, 8 an atom with no row, 51 to 54 the first book that differs.
;; Result: 0. Reads and writes refusals @100; writes why @104.
(func $f_refuse (param $code i32) (result i32)
  (i32.store offset=100 (global.get $FUSE3) (i32.add (i32.load offset=100 (global.get $FUSE3)) (i32.const 1)))  ;; refusals
  (i32.store offset=104 (global.get $FUSE3) (local.get $code))  ;; why
  (i32.const 0))

;; $f_clear(from, to): bytes of $FUSE3 to 0, four at a time (FUSE.md F2).
;;   from, to: offsets, multiples of 4. Writes from @from up to and not at @to.
(func $f_clear (param $from i32) (param $to i32)
  ;; one pass clears one i32
  (block $done (loop $next
    (br_if $done (i32.ge_u (local.get $from) (local.get $to)))
    (i32.store (i32.add (global.get $FUSE3) (local.get $from)) (i32.const 0))
    (local.set $from (i32.add (local.get $from) (i32.const 4)))
    (br $next))))

;; $f_side(s) -> i32: the address of a side's eight counts (FUSE.md F1).
;;   s: 0 what goes in, 1 what comes out; the caller has checked it. Reads and writes nothing.
(func $f_side (param $s i32) (result i32)
  (i32.add (global.get $FUSE3) (i32.shl (local.get $s) (i32.const 5))))

;; $f_many(n) -> i32: 1 when a call lays 1 to 4,096 of a thing (FUSE.md F2). Reads and writes nothing.
(func $f_many (param $n i32) (result i32)
  (i32.and (i32.ge_s (local.get $n) (i32.const 1)) (i32.le_s (local.get $n) (i32.const 4096))))

;; $f_full(p, d) -> i32: 1 when d more words on a side pass the most it holds, 2^24 (FUSE.md F2; referee `WORDS_MAX`).
;;   p: the side's address. d: the words of a call, 1 to 2^23. Reads the side's words. Writes nothing.
(func $f_full (param $p i32) (param $d i32) (result i32)
  (i32.gt_u (i32.add (i32.load offset=4 (local.get $p)) (local.get $d)) (i32.const 16777216)))

;; $f_more(p, d): add d to the i32 at p. Reads and writes one count of a side.
(func $f_more (param $p i32) (param $d i32)
  (i32.store (local.get $p) (i32.add (i32.load (local.get $p)) (local.get $d))))

;; $f_init() (export "f_init"): nothing stands and nothing was refused (FUSE.md F2; referee `Fuse3::init`).
;; Writes $FUSE3's 128 bytes, 0.
(func $f_init (export "f_init") (call $f_clear (i32.const 0) (i32.const 128)))

;; $f_begin() (export "f_begin"): a new reaction: both sides empty, no energy, open (FUSE.md F2; referee
;; `Fuse3::begin`). Writes bytes 0 to 99, 0. refusals and why stay.
(func $f_begin (export "f_begin") (call $f_clear (i32.const 0) (i32.const 100)))

;; $f_atom(s, z, a, n) -> i32 (export "f_atom"): lay n atoms on a side, each a nucleus of closed sets by S3c's own call
;; and the electrons that close its charge (FUSE.md F2; referee `Fuse3::atom`).
;;   s: the side. z: protons. a: nucleons, 1 to 512. n: how many, 1 to 4,096.
;; Result: 1; 0 and a refusal of code 6, 1, 2 or 4, checked in that order; 4 is n out of range, and then a side that
;; the words would take past 2^24.
;; Reads $SET3 after S3c has written it. Writes the side's sets, words, beats, places, nuclei, electrons, norow or over.
;; Must not break: nothing is written before the last check; over adds one product, f64(n) * o.
(func $f_atom (export "f_atom") (param $s i32) (param $z i32) (param $a i32) (param $n i32) (result i32)
  (local $p i32) (local $q i32) (local $w i32) (local $e i32) (local $o i32)
  ;; 1. the checks
  (if (call $f_closed) (then (return (call $f_refuse (i32.const 6)))))
  (if (i32.gt_u (local.get $s) (i32.const 1)) (then (return (call $f_refuse (i32.const 1)))))
  (if (i32.lt_s (call $c_sum (local.get $z) (local.get $a)) (i32.const 0)) (then (return (call $f_refuse (i32.const 2)))))
  (if (i32.eqz (call $f_many (local.get $n))) (then (return (call $f_refuse (i32.const 4)))))
  (local.set $p (call $f_side (local.get $s)))
  (if (call $f_full (local.get $p)
        (i32.mul (local.get $n) (i32.add (i32.mul (i32.const 3) (local.get $a)) (local.get $z))))
    (then (return (call $f_refuse (i32.const 4)))))
  ;; 2. one atom, by S3c: its charge in sixths, its words and its electrons
  (drop (call $c_nucleus (local.get $z) (local.get $a)))
  (local.set $q (i32.load offset=0 (global.get $SET3)))
  (local.set $w (i32.load offset=4 (global.get $SET3)))
  (local.set $e (i32.load offset=8 (global.get $SET3)))
  ;; 3. the books, n times one atom's. The electrons hold no beat and no place. A quark holds two places, so the closed
  ;; form summed over the nucleus's words is q = 6 beats + 2 (2 w) - 6 w, and the beat bits are (q + 2 w) / 6
  (call $f_more (i32.add (local.get $p) (i32.const 0)) (i32.mul (local.get $n) (i32.div_u (local.get $w) (i32.const 3))))  ;; sets
  (call $f_more (i32.add (local.get $p) (i32.const 4)) (i32.mul (local.get $n) (i32.add (local.get $w) (local.get $e))))  ;; words
  (call $f_more (i32.add (local.get $p) (i32.const 8))  ;; beats
    (i32.mul (local.get $n) (i32.div_u (i32.add (local.get $q) (i32.mul (i32.const 2) (local.get $w))) (i32.const 6))))
  (call $f_more (i32.add (local.get $p) (i32.const 12)) (i32.mul (local.get $n) (i32.mul (i32.const 2) (local.get $w))))  ;; places
  (call $f_more (i32.add (local.get $p) (i32.const 16)) (local.get $n))  ;; nuclei
  (call $f_more (i32.add (local.get $p) (i32.const 20)) (i32.mul (local.get $n) (local.get $e)))  ;; electrons
  ;; 4. what the declared mass leaves over the count, or one more atom without a declared mass
  (if (i32.eqz (i32.load offset=12 (global.get $SET3)))
    (then (call $f_more (i32.add (local.get $p) (i32.const 28)) (local.get $n)))  ;; norow
    (else
      (local.set $o (i32.add (global.get $FUSE3) (i32.shl (local.get $s) (i32.const 3))))
      (f64.store offset=64 (local.get $o)  ;; over
        (f64.add
          (f64.load offset=64 (local.get $o))
          (f64.mul (f64.convert_i32_s (local.get $n)) (f64.load offset=32 (global.get $SET3)))))))
  (i32.const 1))

;; $f_lepton(s, w, n) -> i32 (export "f_lepton"): lay n free words on a side (FUSE.md F2; referee `Fuse3::lepton`).
;;   s: the side. w: the word, one with no place filled or all three: 0 the electron, 8 the neutrino, 15 the positron, 7
;;   the antineutrino. n: how many, 1 to 4,096.
;; Result: 1; 0 and a refusal of code 6, 1, 3 or 4, checked in that order; 4 is n out of range, and then a side that
;; the words would take past 2^24.
;; Writes the side's words, beats, places and nus. A free word is no closed set, so sets stays.
(func $f_lepton (export "f_lepton") (param $s i32) (param $w i32) (param $n i32) (result i32)
  (local $p i32) (local $t i32)
  ;; 1. the checks; t is the word's count of places
  (if (call $f_closed) (then (return (call $f_refuse (i32.const 6)))))
  (if (i32.gt_u (local.get $s) (i32.const 1)) (then (return (call $f_refuse (i32.const 1)))))
  (if (i32.gt_u (local.get $w) (i32.const 15)) (then (return (call $f_refuse (i32.const 3)))))
  (local.set $t (i32.popcnt (i32.and (local.get $w) (i32.const 7))))
  (if (i32.rem_u (local.get $t) (i32.const 3)) (then (return (call $f_refuse (i32.const 3)))))
  (if (i32.eqz (call $f_many (local.get $n))) (then (return (call $f_refuse (i32.const 4)))))
  (local.set $p (call $f_side (local.get $s)))
  (if (call $f_full (local.get $p) (local.get $n)) (then (return (call $f_refuse (i32.const 4)))))
  ;; 2. the books, n times one word's
  (call $f_more (i32.add (local.get $p) (i32.const 4)) (local.get $n))  ;; words
  (call $f_more (i32.add (local.get $p) (i32.const 8)) (i32.mul (local.get $n) (i32.shr_u (local.get $w) (i32.const 3))))  ;; beats
  (call $f_more (i32.add (local.get $p) (i32.const 12)) (i32.mul (local.get $n) (local.get $t)))  ;; places
  (if (i32.eq (local.get $w) (i32.const 8))
    (then (call $f_more (i32.add (local.get $p) (i32.const 24)) (local.get $n))))  ;; nus
  (i32.const 1))

;; $f_books() -> i32 (export "f_books"): THE CLOSING OF A REACTION. The first book that differs between the sides: 1
;; the sets, 2 the words, 3 the beat bits, 4 the places; 0 when the four are equal (FUSE.md F2; referee
;; `Books::first_apart`). Reads the first four counts of both sides. Writes nothing.
(func $f_books (export "f_books") (result i32)
  (if (i32.ne (call $f_sets (i32.const 0)) (call $f_sets (i32.const 1))) (then (return (i32.const 1))))
  (if (i32.ne (call $f_words (i32.const 0)) (call $f_words (i32.const 1))) (then (return (i32.const 2))))
  (if (i32.ne (call $f_beats (i32.const 0)) (call $f_beats (i32.const 1))) (then (return (i32.const 3))))
  (if (i32.ne (call $f_places (i32.const 0)) (call $f_places (i32.const 1))) (then (return (i32.const 4))))
  (i32.const 0))

;; $f_close() -> i32 (export "f_close"): close the reaction and read its energy (FUSE.md F2; referee `Fuse3::close`).
;; Result: 1; 0 and a refusal of code 6, 7, 51 to 54 or 8, checked in that order.
;; Reads both sides and u_mev. Writes energy_u, energy_mev and closed.
;; Must not break: what goes in less what comes out, and the product with u_mev after it.
(func $f_close (export "f_close") (result i32)
  (local $k i32) (local $u f64)
  ;; 1. the checks
  (if (call $f_closed) (then (return (call $f_refuse (i32.const 6)))))
  (if (i32.or (i32.eqz (call $f_words (i32.const 0))) (i32.eqz (call $f_words (i32.const 1))))
    (then (return (call $f_refuse (i32.const 7)))))
  (local.set $k (call $f_books))
  (if (local.get $k) (then (return (call $f_refuse (i32.add (i32.const 50) (local.get $k))))))
  (if (i32.or (i32.load offset=28 (global.get $FUSE3)) (i32.load offset=60 (global.get $FUSE3)))  ;; norow of both
    (then (return (call $f_refuse (i32.const 8)))))
  ;; 2. the energy
  (local.set $u (f64.sub (f64.load offset=64 (global.get $FUSE3)) (f64.load offset=72 (global.get $FUSE3))))
  (f64.store offset=80 (global.get $FUSE3) (local.get $u))  ;; energy_u
  (f64.store offset=88 (global.get $FUSE3) (f64.mul (local.get $u) (f64.load offset=16 (global.get $NUC3))))  ;; energy_mev
  (i32.store offset=96 (global.get $FUSE3) (i32.const 1))  ;; closed
  (i32.const 1))

;; $f_read(s, o) -> i32: one count of a side, or -1 for another side (FUSE.md F2).
;;   s: any i32. o: the count's offset, 0 to 28. Writes nothing.
(func $f_read (param $s i32) (param $o i32) (result i32)
  (if (i32.gt_u (local.get $s) (i32.const 1)) (then (return (i32.const -1))))
  (i32.load (i32.add (call $f_side (local.get $s)) (local.get $o))))

;; The readings (FUSE.md F2; referee `Fuse3::view`): each changes nothing.
;; Of a side s: its closed sets, its words, its beat bits, its places, its atoms, the electrons its atoms hold.
(func $f_sets (export "f_sets") (param $s i32) (result i32) (call $f_read (local.get $s) (i32.const 0)))
(func $f_words (export "f_words") (param $s i32) (result i32) (call $f_read (local.get $s) (i32.const 4)))
(func $f_beats (export "f_beats") (param $s i32) (result i32) (call $f_read (local.get $s) (i32.const 8)))
(func $f_places (export "f_places") (param $s i32) (result i32) (call $f_read (local.get $s) (i32.const 12)))
(func $f_nuclei (export "f_nuclei") (param $s i32) (result i32) (call $f_read (local.get $s) (i32.const 16)))
(func $f_electrons (export "f_electrons") (param $s i32) (result i32) (call $f_read (local.get $s) (i32.const 20)))
;; $f_charge6(s) -> i32: the side's charge in sixths, the closed form summed over its words: 6 beats + 2 places - 6
;; words; -1 for another side.
(func $f_charge6 (export "f_charge6") (param $s i32) (result i32)
  (if (i32.gt_u (local.get $s) (i32.const 1)) (then (return (i32.const -1))))
  (i32.sub
    (i32.add
      (i32.mul (i32.const 6) (call $f_beats (local.get $s)))
      (i32.mul (i32.const 2) (call $f_places (local.get $s))))
    (i32.mul (i32.const 6) (call $f_words (local.get $s)))))
;; Of the reaction: whether it is closed, its energy in u and in MeV, the refusals and the last one's code.
(func $f_closed (export "f_closed") (result i32) (i32.load offset=96 (global.get $FUSE3)))
(func $f_energy_u (export "f_energy_u") (result f64) (f64.load offset=80 (global.get $FUSE3)))
(func $f_energy_mev (export "f_energy_mev") (result f64) (f64.load offset=88 (global.get $FUSE3)))
(func $f_refusals (export "f_refusals") (result i32) (i32.load offset=100 (global.get $FUSE3)))
(func $f_why (export "f_why") (result i32) (i32.load offset=104 (global.get $FUSE3)))
;; $f_neutrinos() -> i32: the free words 8 that come out less those that go in.
(func $f_neutrinos (export "f_neutrinos") (result i32)
  (i32.sub (i32.load offset=56 (global.get $FUSE3)) (i32.load offset=24 (global.get $FUSE3))))

;; $f_digest() -> i64 (export "f_digest"): FNV-1a 64 of $FUSE3's 128 bytes, low address first (referee `Fuse3::view`).
(func $f_digest (export "f_digest") (result i64)
  (local $h i64) (local $o i32)
  (local.set $h (i64.const 0xcbf29ce484222325))
  ;; one pass takes one byte
  (block $done (loop $next
    (br_if $done (i32.ge_u (local.get $o) (i32.const 128)))
    (local.set $h
      (i64.mul
        (i64.xor (local.get $h) (i64.load8_u (i32.add (global.get $FUSE3) (local.get $o))))
        (i64.const 0x100000001b3)))
    (local.set $o (i32.add (local.get $o) (i32.const 1)))
    (br $next)))
  (local.get $h))
