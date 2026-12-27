;; =====================================================================================================
;; 9l_law7.wat -- tier S5s, the fine law laid from one record of numbers: THE HEAVY FORK, src_s5s_heavy/.
;;   It is src_s5s/9l_law7.wat with four stores more in $s_record, which give record 7 two deuterons for its two
;;   hydrogens (briefs/HEAVY.md, B3). Every other line is that file's. The numbers beside it, 9n_numbers5.wat, are
;;   formed with the arms' words at deuterium's mass.
;; =====================================================================================================
;;
;; WHAT IT IS (the frame's words).
;;   The walk's rule for water stands in one list of numbers, and the list has a seal: a digest of its own bytes. This
;;   fragment reads the seal, and where it holds it lays the list out in the tables that the walk's three beats read.
;;   Nothing is formed here: a module opens with its law ready. A call that names another list, or that comes while
;;   waters walk, is refused and moves nothing.
;;
;; WHY IT EXISTS.
;;   Law 6 forms its numbers again each time a module opens. Law 7 has 3,000 of them and forms them once
;;   (briefs/FINE.md, brief 31). Tests S0 and S8, gate5s.mjs.
;;
;; LADDER AND STRAIGHT LINE.
;;   Rung 9, "atoms and molecules" (engine/crates/holon-draw-ladder/src/story.rs): "Many water molecules together make
;;   a drop." Nothing here is drawn. Straight line step: none.
;;
;; LEAN.    none.
;;
;; SPEC.    engine/kernel/briefs/FINE.md, B2, B3 and B11.
;; REFEREE. engine/crates/holon-kernel-ref/src/water5/fine5.rs, `s_law` and what it calls. Bit for bit.
;;
;; MEMORY IT OWNS (bases are globals of 00_memory.wat).
;;   $SNUM5   25,376 bytes: the record, bohr and hartree. The head: i32 the rows it is formed of @0, 0 for no numbers,
;;            and their source @4; f64 q @8, the bending along x, y and z @16, the arm @40, its half angle's sine @48
;;            and cosine @56, the seat @64, C6 @72, the contacts' cut @80, the small cloud's radius r_s @88, the far
;;            third's damping b @96, C9 @104. C @128 and D @11600: four whole squares each, row by row, 28 x 28, 20 x
;;            20, 15 x 15 and 5 x 5. The contacts' numbers @23072, 34 (k - 1) + i, k from 1 to 6. The turnings'
;;            @24704, 19 (k - 1) + i, k from 1 to 4. The sources' k1 to k4 @25312. The finer pull's a6, a8 and a10
;;            @25344. The digest @25368, FNV-1a 64 of the 25,368 bytes before it.
;;   $SW5     1,024 bytes: i32 the refusals @0, why @4 and off @16. $s_answer writes its two counts @20 and @24 and
;;            $u_answer its energy, f64, @32. The forming has the words from @512.
;;   $STAB5   the contacts' table: i32 204 @0, the rate @8, power 2 b + 1 + l's number i @64 + 544 b + 16 i + 8 l.
;;   $STURN5  9o_turn5.wat lists it. $SQ5   22,944 bytes: C @0 and C - D @11472.
;;   Written but owned by others: record 7 of $LBANK5 @2272, $LW5, $XW5 @12, $TERM5's row 7, $ZROW5, $JROW5, $WU5.
;;
;; CALLS.     $l_law (9k_law5.wat), $u_law, $j_row, $j_table, $j_weight, $u_table, $z_row, $m_fnv, $m_copy, $m_zero.
;; CALLED BY. The host; the forming (9e_form5.wat): $s_seal, $s_refuse.
;; EXPORTS.   s_law, s_number, s_hash, s_refused, s_reason, s_energy.
;; CERTIFIED. S5S_RESULTS.md; pins5s.json and its digest file; gate5s.mjs, plants5s.
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK.
;;   Every refusal of s_law's own is judged before the first store. Laws 0 to 6 go to u_law untouched.
;;
;; CONSTANTS.
;;   0x1.3333333333333p-1 = 0.6   the rate of the contacts and of the turnings, one over bohr. 14.0, 2.0   the line's
;;           cut and the band of its switch. 12.0, 14.0   the pull's. 18.0, 14.0, 0x1.70a3d70a3d70ap-2 = 0.36   the
;;           charges' reach, the pairs' and the last wave.
;;   100.0, 300.0   the sources' (10 x 10 and 10 x 10 x 3) x k: the walk's lengths are bohr, a source's arm 0.1.
;;   62,975   s_law's mask: law 6's 13,823, 16,384 the pairs' own squares and 32,768 the sources and the finer pull.
;;   65,436   record 7's columns: the walls and every bit from 128 up; no field, no Lennard-Jones, no contacts.
;;   127, 128, 256, 1,024, 16,384, 32,768   l_law's seven bits; the contacts and the turnings; the near third; the
;;           pull; the pairs' own squares; the sources and the finer pull.
;; =====================================================================================================

;; ---------------------------------------------------------------------------------------------
;; the refusals

;; $s_refuse(code) -> i32: count a refused call and keep its code (FINE.md B3; referee `s_refuse`).
;;   code: 1 a live scene, 3 too few rows, 4 no ridge has a factor, 5 no numbers stand or a call out of its order, 6
;;   an index out of its range, 7 a mask past the law's bits, 12 a room past its rows, 13 a digest that is not the
;;   numbers', 14 a second reading of other rows.
;; Result: -1. Reads and writes refusals; writes why.
(func $s_refuse (param $code i32) (result i32)
  (i32.store offset=0 (global.get $SW5) (i32.add (i32.load offset=0 (global.get $SW5)) (i32.const 1)))  ;; refusals
  (i32.store offset=4 (global.get $SW5) (local.get $code))  ;; why
  (i32.const -1))

;; ---------------------------------------------------------------------------------------------
;; the seal

;; $s_hash() -> i64 (export "s_hash"): THE SEAL FORMED AGAIN: the FNV-1a 64 of the record's 25,368 bytes before its
;; digest (FINE.md B11; referee `s_hash`). Reads SNUM5.
(func $s_hash (export "s_hash") (result i64)
  (call $m_fnv (global.get $SNUM5) (i32.const 25368)))

;; $s_seal(): SEAL THE RECORD: the digest is laid as the numbers' own (referee `s_seal`). The forming calls it last.
;; No result. Reads SNUM5. Writes its last word.
(func $s_seal
  (i64.store offset=25368 (global.get $SNUM5) (call $s_hash)))

;; ---------------------------------------------------------------------------------------------
;; the law (FINE.md B3)

;; $s_record(): RECORD 7 OF THE BANK, from record 1's bytes and the head (FINE.md B3; referee `record7`). It has no
;; column of the field, for the whole field stands past the pairs, and the walls are record 1's own.
;; No result. Reads record 1 of LBANK5, SNUM5's head. Writes 320 bytes @2272 of LBANK5.
;; Must not break: C6' = C6 - (((2 abar) mu) mu), abar = ((x + y) + z) / 3, mu = (2 q) ((arm cosine) - seat).
(func $s_record
  (local $rec i32) (local $h i32) (local $mu f64)
  (local.set $h (global.get $SNUM5))
  (local.set $rec (i32.add (global.get $LBANK5) (i32.const 2272)))
  (call $m_copy (local.get $rec) (i32.add (global.get $LBANK5) (i32.const 352)) (i32.const 320))
  (i32.store offset=0 (local.get $rec) (i32.const 7))  ;; id
  (i32.store offset=4 (local.get $rec) (i32.const 65436))  ;; cols
  ;; THE HEAVY FORK (briefs/HEAVY.md, B3): sites 1 and 2 name no nucleus of S3's table, and each weighs its declared
  ;; 2.0, the count of the deuteron's six words over the proton's three (95c_closed3.wat, $c_count(1, 2))
  (i64.store offset=16 (local.get $rec) (i64.const 0))  ;; site 1's (Z, A)
  (i64.store offset=24 (local.get $rec) (i64.const 0))  ;; site 2's (Z, A)
  (f64.store offset=104 (local.get $rec) (f64.const 2.0))  ;; m1
  (f64.store offset=112 (local.get $rec) (f64.const 2.0))  ;; m2
  (f64.store offset=80 (local.get $rec) (f64.neg (f64.mul (f64.const 2.0) (f64.load offset=8 (local.get $h)))))  ;; q0
  (f64.store offset=88 (local.get $rec) (f64.load offset=8 (local.get $h)))  ;; q1
  (call $m_copy (i32.add (local.get $rec) (i32.const 120)) (i32.add (local.get $h) (i32.const 40))
    (i32.const 24))  ;; the arm, the sine, the cosine
  (f64.store offset=224 (local.get $rec) (f64.const 0.0))  ;; slot 1's contact
  (f64.store offset=256 (local.get $rec) (f64.const 0.0))  ;; slot 2's contact
  (f64.store offset=280 (local.get $rec) (f64.load offset=64 (local.get $h)))  ;; the seat
  (local.set $mu
    (f64.mul (f64.mul (f64.const 2.0) (f64.load offset=8 (local.get $h)))
      (f64.sub (f64.mul (f64.load offset=40 (local.get $h)) (f64.load offset=56 (local.get $h)))
        (f64.load offset=64 (local.get $h)))))
  (f64.store offset=288 (local.get $rec)  ;; C6'
    (f64.sub (f64.load offset=72 (local.get $h))
      (f64.mul
        (f64.mul
          (f64.mul (f64.const 2.0)
            (f64.div
              (f64.add (f64.add (f64.load offset=16 (local.get $h)) (f64.load offset=24 (local.get $h)))
                (f64.load offset=32 (local.get $h)))
              (f64.const 3.0)))
          (local.get $mu))
        (local.get $mu))))
  (call $m_copy (i32.add (local.get $rec) (i32.const 296)) (i32.add (local.get $h) (i32.const 80))
    (i32.const 24)))  ;; the cut, r_s, b

;; $s_words(rec): THE WORDS OF THE PASS, WU5 @32 to @152, as $u_law_words lays law 6's (referee `law_words7`).
;;   rec: record 7. No result. Reads it and SNUM5's head.
(func $s_words (param $rec i32)
  (local $w i32)
  (local.set $w (global.get $WU5))
  (f64.store offset=32 (local.get $w) (f64.const 18.0))  ;; RC
  (f64.store offset=40 (local.get $w) (f64.const 14.0))  ;; R1
  (f64.store offset=48 (local.get $w) (f64.const 0x1.70a3d70a3d70ap-2))  ;; kmax, 0.36
  (f64.store offset=56 (local.get $w) (f64.load offset=304 (local.get $rec)))  ;; r_s
  (f64.store offset=64 (local.get $w) (f64.load offset=312 (local.get $rec)))  ;; b
  (f64.store offset=72 (local.get $w) (f64.load offset=104 (global.get $SNUM5)))  ;; C9
  (f64.store offset=80 (local.get $w) (f64.load offset=88 (local.get $rec)))  ;; q
  (f64.store offset=88 (local.get $w)  ;; w0
    (call $j_weight (f64.load offset=280 (local.get $rec)) (f64.load offset=120 (local.get $rec))
      (f64.load offset=136 (local.get $rec))))
  (call $m_copy (i32.add (local.get $w) (i32.const 96)) (i32.add (local.get $rec) (i32.const 120))
    (i32.const 24))  ;; the arm, the sine, the cosine
  (call $m_copy (i32.add (local.get $w) (i32.const 120)) (i32.add (global.get $SNUM5) (i32.const 16))
    (i32.const 24))  ;; the bending along x, y and z
  (f64.store offset=144 (local.get $w) (f64.load offset=32 (local.get $rec)))  ;; unit_e
  (f64.store offset=152 (local.get $w) (f64.div (f64.const 1.0) (f64.load offset=40 (local.get $rec)))))

;; $s_tables(off): THE NUMBERS LAID OUT for the pass (FINE.md B5, B6; referee `s_tables`): the contacts', the
;; turnings' with the finer pull's and the sources' words, the squares.
;;   off: the mask: 128 lays the contacts' and the turnings' numbers as 0.0, 32,768 the sources' and the finer
;;   pull's; 16,384 lays C itself where C less D stands.
;; No result. Reads SNUM5, WU5's units. Writes STAB5, STURN5, SQ5, SW5's off.
(func $s_tables (param $off i32)
  (local $n i32) (local $k i32) (local $i i32) (local $to i32) (local $from i32)
  (local.set $n (global.get $SNUM5))
  (i32.store offset=16 (global.get $SW5) (local.get $off))
  (call $m_zero (global.get $STAB5) (i32.const 2048))
  (call $m_zero (global.get $STURN5) (i32.const 2048))
  (i32.store offset=0 (global.get $STAB5) (i32.const 204))
  (f64.store offset=8 (global.get $STAB5) (f64.const 0x1.3333333333333p-1))
  (f64.store offset=0 (global.get $STURN5) (f64.const 0x1.3333333333333p-1))
  (f64.store offset=8 (global.get $STURN5) (f64.const 14.0))
  (f64.store offset=16 (global.get $STURN5) (f64.const 2.0))
  (f64.store offset=24 (global.get $STURN5) (f64.load offset=144 (global.get $WU5)))  ;; unit_e
  (f64.store offset=32 (global.get $STURN5) (f64.load offset=152 (global.get $WU5)))  ;; 1 / unit_l
  (if (i32.eqz (i32.and (local.get $off) (i32.const 128)))
    (then
      ;; one pass: power k + 1 of the contacts: block k / 2, lane k mod 2; within it number i
      (local.set $from (local.get $n))
      (loop $power
        (local.set $to
          (i32.add
            (i32.add (global.get $STAB5) (i32.mul (i32.shr_u (local.get $k) (i32.const 1)) (i32.const 544)))
            (i32.shl (i32.and (local.get $k) (i32.const 1)) (i32.const 3))))
        (local.set $i (i32.const 0))
        (loop $number
          (f64.store offset=64 (local.get $to) (f64.load offset=23072 (local.get $from)))
          (local.set $to (i32.add (local.get $to) (i32.const 16)))
          (local.set $from (i32.add (local.get $from) (i32.const 8)))
          (local.set $i (i32.add (local.get $i) (i32.const 1)))
          (br_if $number (i32.lt_u (local.get $i) (i32.const 34))))
        (local.set $k (i32.add (local.get $k) (i32.const 1)))
        (br_if $power (i32.lt_u (local.get $k) (i32.const 6))))
      ;; one pass: power k + 1 of the turnings
      (local.set $k (i32.const 0))
      (loop $turn
        (call $m_copy
          (i32.add (i32.add (global.get $STURN5) (i32.const 64)) (i32.mul (local.get $k) (i32.const 160)))
          (i32.add (i32.add (local.get $n) (i32.const 24704)) (i32.mul (local.get $k) (i32.const 152)))
          (i32.const 152))
        (local.set $k (i32.add (local.get $k) (i32.const 1)))
        (br_if $turn (i32.lt_u (local.get $k) (i32.const 4))))))
  (f64.store offset=704 (global.get $STURN5) (f64.load offset=8 (local.get $n)))  ;; q
  (f64.store offset=712 (global.get $STURN5) (f64.load offset=64 (local.get $n)))  ;; the seat
  (if (i32.eqz (i32.and (local.get $off) (i32.const 32768)))
    (then
      (call $m_copy (i32.add (global.get $STURN5) (i32.const 40)) (i32.add (local.get $n) (i32.const 25344))
        (i32.const 24))  ;; a6, a8, a10
      (f64.store offset=720 (global.get $STURN5) (f64.mul (f64.const 100.0) (f64.load offset=25312 (local.get $n))))
      (f64.store offset=728 (global.get $STURN5) (f64.mul (f64.const 100.0) (f64.load offset=25320 (local.get $n))))
      (f64.store offset=736 (global.get $STURN5) (f64.mul (f64.const 300.0) (f64.load offset=25328 (local.get $n))))
      (f64.store offset=744 (global.get $STURN5) (f64.mul (f64.const 300.0) (f64.load offset=25336 (local.get $n))))))
  ;; the squares. One pass: a word of C, and the same of C less D
  (local.set $from (i32.add (local.get $n) (i32.const 128)))
  (local.set $to (global.get $SQ5))
  (local.set $i (i32.const 1434))
  (loop $word
    (f64.store offset=0 (local.get $to) (f64.load offset=0 (local.get $from)))
    (f64.store offset=11472 (local.get $to)
      (if (result f64) (i32.and (local.get $off) (i32.const 16384))
        (then (f64.load offset=0 (local.get $from)))
        (else (f64.sub (f64.load offset=0 (local.get $from)) (f64.load offset=11472 (local.get $from))))))
    (local.set $from (i32.add (local.get $from) (i32.const 8)))
    (local.set $to (i32.add (local.get $to) (i32.const 8)))
    (local.set $i (i32.sub (local.get $i) (i32.const 1)))
    (br_if $word (local.get $i))))

;; $s_law(k, off, fnv) -> i32 (export "s_law"): LAY A LAW, the fine one (FINE.md B3; referee `s_law`). For any k but 7
;; it is u_law. For 7 the bank's record is written from the head, l_law lays it, and the rows, the words and the
;; tables follow.
;;   k: the law. off: the parts left out: law 6's bits (128 the contacts' function and the turnings, 256 the near
;;   third with the pairs' own squares, 1,024 the far pull with its third, 4,096 the waves, 8,192 the second round),
;;   16,384 the pairs' own squares, 32,768 the sources and the finer pull. fnv: the digest of the record of numbers.
;; Result: 0; -1 when refused, with code 7 for a mask past those bits, 1 for a live scene, 5 where no numbers stand,
;; 13 where the digest is not the numbers' or not fnv; or by l_law or u_law, which count in their own words.
;; Reads SNUM5, record 1. Writes record 7, what l_law writes, loff, argmin, TERM5's row 7, ZROW5 and JROW5, JTAB5, the
;; words of WU5, UFAR5, SW5, STAB5, STURN5, SQ5, stands.
;; Must not break: the bank's count is 8 while l_law reads and then what it was, for a call of an older law reads it.
(func $s_law (export "s_law") (param $k i32) (param $off i32) (param $fnv i64) (result i32)
  (local $rec i32) (local $count i32) (local $no i32) (local $L f64) (local $ll f64)
  (if (i32.ne (local.get $k) (i32.const 7))
    (then (return (call $u_law (local.get $k) (local.get $off) (local.get $fnv)))))
  (if (i32.and (local.get $off) (i32.xor (i32.const 62975) (i32.const -1)))
    (then (return (call $s_refuse (i32.const 7)))))
  (if (i32.load offset=640 (global.get $HEAD0))  ;; n5
    (then (return (call $s_refuse (i32.const 1)))))
  (if (i32.eqz (i32.load offset=0 (global.get $SNUM5)))  ;; the rows
    (then (return (call $s_refuse (i32.const 5)))))
  (if (i32.or
        (i64.ne (call $s_hash) (i64.load offset=25368 (global.get $SNUM5)))
        (i64.ne (local.get $fnv) (i64.load offset=25368 (global.get $SNUM5))))
    (then (return (call $s_refuse (i32.const 13)))))
  (call $s_record)
  (local.set $rec (i32.add (global.get $LBANK5) (i32.const 2272)))
  (local.set $count (i32.load offset=0 (global.get $LBANK5)))
  (i32.store offset=0 (global.get $LBANK5) (i32.const 8))  ;; count
  (local.set $no
    (call $l_law (i32.const 7) (i32.and (local.get $off) (i32.const 127))
      (call $m_fnv (local.get $rec) (i32.const 320))))
  (i32.store offset=0 (global.get $LBANK5) (local.get $count))
  (if (local.get $no) (then (return (i32.const -1))))
  (i32.store offset=4 (global.get $LW5) (local.get $off))  ;; loff
  (i32.store offset=12 (global.get $XW5) (i32.const 0))  ;; argmin
  (i32.store offset=16 (global.get $WU5) (local.get $off))
  (call $s_words (local.get $rec))
  (call $s_tables (local.get $off))
  (call $z_row (i32.add (global.get $TERM5) (i32.const 448)) (i32.const 7) (i32.const 2272)
    (f64.load offset=8 (global.get $STAB5)) (f64.const 1.0)  ;; the rate
    (f64.sub (f64.load offset=296 (local.get $rec)) (f64.const 2.0)) (f64.load offset=296 (local.get $rec)))
  (call $m_zero (global.get $ZROW5) (i32.const 64))
  (call $m_zero (global.get $JROW5) (i32.const 128))
  (local.set $L (f64.load offset=40 (local.get $rec)))  ;; unit_l
  (local.set $ll (f64.mul (local.get $L) (local.get $L)))
  (if (i32.and (i32.eqz (i32.and (local.get $off) (i32.const 1024)))
        (f64.ne (f64.load offset=288 (local.get $rec)) (f64.const 0.0)))
    (then
      (call $j_row (global.get $JROW5) (i32.const 9)
        (f64.mul (f64.mul (f64.load offset=32 (local.get $rec)) (f64.load offset=288 (local.get $rec)))
          (f64.mul (f64.mul (local.get $ll) (local.get $ll)) (local.get $ll))))
      (i32.store offset=12 (global.get $JROW5) (i32.load offset=276 (local.get $rec)))  ;; flags, fseam
      (f64.store offset=48 (global.get $JROW5) (f64.mul (f64.const 12.0) (local.get $L)))  ;; p4
      (f64.store offset=56 (global.get $JROW5) (f64.mul (f64.const 14.0) (local.get $L)))  ;; p5
      (call $j_table)))
  (call $u_table)
  (i32.store offset=12 (global.get $WU5) (i32.const 1))  ;; stands
  (i32.const 0))

;; ---------------------------------------------------------------------------------------------
;; the readings. A reading out of its range is 0.0 and code 6

;; $s_refused() -> i32 and $s_reason() -> i32 (exports "s_refused", "s_reason"): how many calls of this tier were
;; refused, and the last code. Read SW5.
(func $s_refused (export "s_refused") (result i32)
  (i32.load offset=0 (global.get $SW5)))
(func $s_reason (export "s_reason") (result i32)
  (i32.load offset=4 (global.get $SW5)))

;; $s_number(i) -> f64 (export "s_number"): word i of the record before its digest, i under 3,171 = 25,368 / 8
;; (FINE.md B11; referee `s_number`). Reads SNUM5.
(func $s_number (export "s_number") (param $i i32) (result f64)
  (if (i32.ge_u (local.get $i) (i32.const 3171))
    (then
      (drop (call $s_refuse (i32.const 6)))
      (return (f64.const 0.0))))
  (f64.load offset=0 (i32.add (global.get $SNUM5) (i32.shl (local.get $i) (i32.const 3)))))

;; $s_energy(k) -> f64 (export "s_energy"): the near third of the last whole look under law 7, k 0, hartree; 0.0 for
;; another k (referee `s_energy`). Reads SW5.
(func $s_energy (export "s_energy") (param $k i32) (result f64)
  (if (local.get $k)
    (then
      (return (f64.const 0.0))))
  (f64.load offset=32 (global.get $SW5)))
