;; =====================================================================================================
;; 9z_own4.wat: the triples' own pull on the field's own answer (engine/kernel/briefs/OWN.md, brief 42, S4f). Prefix
;; n_. Hand-written, for the module kernel_s4f.wasm alone, which build_s4f.sh builds.
;;
;; WHAT IT IS.
;;   Three waters pull on the arms and the angle of the first past what each pair does. S4m sums that own pull from
;;   columns that gather each neighbour. This fragment solves what the field alone holds of it, in four parts of six
;;   words, and joins them to S4m's by 80 numbers of the record.
;;
;; HOW IT JOINS. build_s4f.sh stages S4r's and S4m's texts with two names changed: $sf_threes is $sf_threes_ and
;;   $a_own is $a_own_. The two names are defined here. $sf_threes keeps the address of the row it reads; $a_own sums
;;   S4m's columns and joins the field's pull of that row. With the record's bit 1 at 0 nothing is joined.
;;
;; REFEREE. engine/crates/holon-kernel-ref/src/water5/own4.rs, operation for operation. Its head has the arithmetic.
;;
;; MEMORY IT OWNS. The record $NNUM4, 1,928 bytes, words of eight: what stands i32 @0; q0 @8; d @16; AL @24; RS @48;
;;   the arm @56; s @64; c @72; h @80; ht @88; 5.3 @96; seven shapes from @104, 168 bytes each: three charges, three
;;   places @24, a bending's three rows @96; the 80 numbers from @1280; the digest @1920. And the work $NWRK4.
;;
;; THE WORK AREA, in bytes from $NWRK4.
;;
;;   at     name  f64  holds
;;   0x000  RW         the address of the row that the last gatherings read, i32
;;   0x040  WA    27   the places of each water's nuclei from the first oxygen
;;   0x140  AX    27   each water's axes X, Y, Z
;;   0x240  SI    27   each water's sites: the seat, H1, H2
;;   0x340  CQ    3    the charges of a water at rest
;;   0x360  RB    9    the bending at rest in its own axes
;;   0x3C0  AB    27   the bendings in the room: the shape's, water 1's, water 2's
;;   0x4A0  EE    6    the fields of the waters 1 and 2 at seat 0
;;   0x4D0  FF    6    the field of 2 at seat 1 and of 1 at seat 2
;;   0x500  MM    6    what FF bends of the seats 1 and 2
;;   0x540  TT    27   the joints of the seats 0 and 1, 0 and 2, 1 and 2
;;   0x620  PS    9    the shape's three sites in the room
;;   0x680  GG    6    the shape's fields at the seats 1 and 2
;;   0x6C0  FS    9    the fields of the seats that $n_bent solves, then its answer
;;   0x740  MX    90   its nine rows of ten
;;   0xA20  MU    9    its seats' dipoles
;;   0xA80  EN    28   the energies of the seven shapes: own, one, two, all
;;   0xB80  PE    24   the six pulls of each of the four
;;   0xC40  PN    24   the four parts: own, first, rest, near
;;   0xD00  TG    24   the parts' six targets each
;;   0xDC0  YN    6    the numbers' six targets
;;   0xE00  VT    3    a place between two others
;;
;; CALLS.     9e_form5.wat: $sf_threes_. 9k_law5.wat: $l_exp. 9l_law7.wat: $s_refuse. 9r_pulls4.wat: $r_lacks.
;;            9f_fit5u.wat: $uf_lines. 9s_summed4.wat: $a_own_, $a_cols, $a_row. 99_water5.wat: $m_fnv.
;; CALLED BY. 9e_form5.wat, 9r_pulls4.wat, 9s_summed4.wat, 9t_shared4.wat: $sf_threes. The last two: $a_own.
;; EXPORTS.   n_parts, n_pull, n_number, n_hash.
;; CERTIFIED. engine/kernel/S4F_RESULTS.md; pins4f.json, pins4f.sha256; gate4f.mjs, plants4f.mjs.
;; =====================================================================================================

;; ---------------------------------------------------------------------------------------------
;; three words at a time

;; $n_dot(a, b) -> f64: a . b, from +0.0.
(func $n_dot (param $a i32) (param $b i32) (result f64)
  (f64.add
    (f64.add
      (f64.add (f64.const 0.0) (f64.mul (f64.load (local.get $a)) (f64.load (local.get $b))))
      (f64.mul (f64.load offset=8 (local.get $a)) (f64.load offset=8 (local.get $b))))
    (f64.mul (f64.load offset=16 (local.get $a)) (f64.load offset=16 (local.get $b)))))

;; $n_by(m, v, o): the three rows at m times v, at o.
(func $n_by (param $m i32) (param $v i32) (param $o i32)
  (f64.store (local.get $o) (call $n_dot (local.get $m) (local.get $v)))
  (f64.store offset=8 (local.get $o) (call $n_dot (i32.add (local.get $m) (i32.const 24)) (local.get $v)))
  (f64.store offset=16 (local.get $o) (call $n_dot (i32.add (local.get $m) (i32.const 48)) (local.get $v))))

;; $n_plus(a, b, o): a + b, at o.
(func $n_plus (param $a i32) (param $b i32) (param $o i32)
  (f64.store (local.get $o) (f64.add (f64.load (local.get $a)) (f64.load (local.get $b))))
  (f64.store offset=8 (local.get $o) (f64.add (f64.load offset=8 (local.get $a)) (f64.load offset=8 (local.get $b))))
  (f64.store offset=16 (local.get $o)
    (f64.add (f64.load offset=16 (local.get $a)) (f64.load offset=16 (local.get $b)))))

;; $n_from(a, b) -> i32: a - b, at VT, and its address.
(func $n_from (param $a i32) (param $b i32) (result i32)
  (local $o i32)
  (local.set $o (i32.add (global.get $NWRK4) (i32.const 0xE00)))  ;; VT
  (f64.store (local.get $o) (f64.sub (f64.load (local.get $a)) (f64.load (local.get $b))))
  (f64.store offset=8 (local.get $o) (f64.sub (f64.load offset=8 (local.get $a)) (f64.load offset=8 (local.get $b))))
  (f64.store offset=16 (local.get $o)
    (f64.sub (f64.load offset=16 (local.get $a)) (f64.load offset=16 (local.get $b))))
  (local.get $o))

;; $n_turned(a, b, o): the bending b of a water's own axes a, in the room's, at o: M[i][j] = sum over p, q of
;; ((a[p][i] b[p][q]) a[q][j]) (own4.rs part 2). i, j, p, q are byte offsets, p and q of a row.
(func $n_turned (param $a i32) (param $b i32) (param $o i32)
  (local $i i32) (local $j i32) (local $p i32) (local $q i32) (local $t f64) (local $x f64)
  (loop $row
    (local.set $j (i32.const 0))
    (loop $column
      (local.set $t (f64.const 0.0))
      (local.set $p (i32.const 0))
      (loop $first
        (local.set $x (f64.load (i32.add (i32.add (local.get $a) (local.get $p)) (local.get $i))))
        (local.set $q (i32.const 0))
        (loop $second
          (local.set $t
            (f64.add (local.get $t)
              (f64.mul
                (f64.mul (local.get $x)
                  (f64.load (i32.add (i32.add (local.get $b) (local.get $p)) (local.get $q))))
                (f64.load
                  (i32.add (i32.add (local.get $a) (i32.mul (local.get $q) (i32.const 3))) (local.get $j))))))
          (local.set $q (i32.add (local.get $q) (i32.const 8)))
          (br_if $second (i32.lt_u (local.get $q) (i32.const 24))))
        (local.set $p (i32.add (local.get $p) (i32.const 24)))
        (br_if $first (i32.lt_u (local.get $p) (i32.const 72))))
      (f64.store (local.get $o) (local.get $t))
      (local.set $o (i32.add (local.get $o) (i32.const 8)))
      (local.set $j (i32.add (local.get $j) (i32.const 8)))
      (br_if $column (i32.lt_u (local.get $j) (i32.const 24))))
    (local.set $i (i32.add (local.get $i) (i32.const 8)))
    (br_if $row (i32.lt_u (local.get $i) (i32.const 24)))))

;; ---------------------------------------------------------------------------------------------
;; the fields (own4.rs, part 3)

;; $n_b1(r2) -> f64: what a charge's field has of its way: a polynomial of r2 under the room RS, 1 / r^3 past it.
(func $n_b1 (param $r2 f64) (result f64)
  (local $r f64) (local $s f64) (local $u f64)
  (local.set $r (f64.sqrt (local.get $r2)))
  (local.set $s (f64.load offset=48 (global.get $NNUM4)))  ;; RS
  (if (f64.lt (local.get $r) (local.get $s))
    (then
      (local.set $u (f64.div (local.get $r2) (f64.mul (local.get $s) (local.get $s))))
      (return
        (f64.div
          (f64.sub (f64.const 4.375)
            (f64.mul (local.get $u) (f64.sub (f64.const 5.25) (f64.mul (f64.const 1.875) (local.get $u)))))
          (f64.mul (f64.mul (local.get $s) (local.get $s)) (local.get $s))))))
  (f64.div (f64.const 1.0) (f64.mul (local.get $r2) (local.get $r))))

;; $n_b2(r2) -> f64: what a dipole's field has of its way twice: 3 / r^5 past the room.
(func $n_b2 (param $r2 f64) (result f64)
  (local $r f64) (local $s f64) (local $u f64)
  (local.set $r (f64.sqrt (local.get $r2)))
  (local.set $s (f64.load offset=48 (global.get $NNUM4)))  ;; RS
  (if (f64.lt (local.get $r) (local.get $s))
    (then
      (local.set $u (f64.div (local.get $r2) (f64.mul (local.get $s) (local.get $s))))
      (local.set $r (f64.mul (local.get $s) (local.get $s)))
      (return
        (f64.div (f64.sub (f64.const 10.5) (f64.mul (f64.const 7.5) (local.get $u)))
          (f64.mul (f64.mul (local.get $r) (local.get $r)) (local.get $s))))))
  (f64.div (f64.const 3.0) (f64.mul (f64.mul (local.get $r2) (local.get $r2)) (local.get $r))))

;; $n_field(at, sites, q, o): the field at the place `at` of the charges q on three sites, at o.
(func $n_field (param $at i32) (param $sites i32) (param $q i32) (param $o i32)
  (local $k i32) (local $v i32) (local $b f64) (local $x f64) (local $y f64) (local $z f64)
  (loop $site
    (local.set $v (call $n_from (local.get $at) (i32.add (local.get $sites) (i32.mul (local.get $k) (i32.const 3)))))
    (local.set $b
      (f64.mul (f64.load (i32.add (local.get $q) (local.get $k)))
        (call $n_b1 (call $n_dot (local.get $v) (local.get $v)))))
    (local.set $x (f64.add (local.get $x) (f64.mul (local.get $b) (f64.load (local.get $v)))))
    (local.set $y (f64.add (local.get $y) (f64.mul (local.get $b) (f64.load offset=8 (local.get $v)))))
    (local.set $z (f64.add (local.get $z) (f64.mul (local.get $b) (f64.load offset=16 (local.get $v)))))
    (local.set $k (i32.add (local.get $k) (i32.const 8)))
    (br_if $site (i32.lt_u (local.get $k) (i32.const 24))))
  (f64.store (local.get $o) (local.get $x))
  (f64.store offset=8 (local.get $o) (local.get $y))
  (f64.store offset=16 (local.get $o) (local.get $z)))

;; $n_joint(a, b, o): the joint of the seats a and b: the field at one of a dipole on the other, three rows at o.
(func $n_joint (param $a i32) (param $b i32) (param $o i32)
  (local $v i32) (local $i i32) (local $j i32) (local $x f64) (local $y f64) (local $t f64)
  (local.set $v (call $n_from (local.get $a) (local.get $b)))
  (local.set $t (call $n_dot (local.get $v) (local.get $v)))
  (local.set $x (call $n_b1 (local.get $t)))
  (local.set $y (call $n_b2 (local.get $t)))
  (loop $row
    (local.set $j (i32.const 0))
    (loop $column
      (local.set $t
        (f64.mul (f64.mul (local.get $y) (f64.load (i32.add (local.get $v) (local.get $i))))
          (f64.load (i32.add (local.get $v) (local.get $j)))))
      (if (i32.eq (local.get $i) (local.get $j))
        (then (local.set $t (f64.sub (local.get $t) (local.get $x)))))
      (f64.store (local.get $o) (local.get $t))
      (local.set $o (i32.add (local.get $o) (i32.const 8)))
      (local.set $j (i32.add (local.get $j) (i32.const 8)))
      (br_if $column (i32.lt_u (local.get $j) (i32.const 24))))
    (local.set $i (i32.add (local.get $i) (i32.const 8)))
    (br_if $row (i32.lt_u (local.get $i) (i32.const 24)))))

;; ---------------------------------------------------------------------------------------------
;; bent seats (own4.rs, part 5)

;; $n_seat(i, far) -> i32: the water of the solve's seat i: 0, 1, 2, or for a pair with water 2, far 1: 0 and 2.
(func $n_seat (param $i i32) (param $far i32) (result i32)
  (i32.add (local.get $i) (i32.mul (local.get $far) (i32.ne (local.get $i) (i32.const 0)))))

;; $n_bent(n, far) -> f64: THE ENERGY OF n BENT SEATS in the fields at FS, three words a seat, solved to its end: the
;; rows of mu - a T mu = a F, one after another taken off those past it, and mu from the last row up. -(0.5 sum F mu).
;; Reads AB, TT, FS. Writes MX, MU.
(func $n_bent (param $n i32) (param $far i32) (result f64)
  (local $w i32) (local $i i32) (local $p i32) (local $j i32) (local $q i32) (local $a i32) (local $t i32)
  (local $m i32) (local $r i32) (local $c i32) (local $k i32) (local $rows i32) (local $x f64) (local $wi i32)
  (local.set $w (global.get $NWRK4))
  (local.set $m (i32.add (local.get $w) (i32.const 0x740)))  ;; MX
  (local.set $r (local.get $m))
  ;; one pass: seat i, its row p, the row at r
  (loop $seat
    (local.set $wi (call $n_seat (local.get $i) (local.get $far)))
    (local.set $a (i32.add (i32.add (local.get $w) (i32.const 0x3C0)) (i32.mul (local.get $wi) (i32.const 72))))  ;; AB
    (local.set $p (i32.const 0))
    (loop $row
      (local.set $j (i32.const 0))
      (local.set $c (local.get $r))
      (loop $other
        (local.set $t
          (i32.add (i32.add (local.get $w) (i32.const 0x540))  ;; TT
            (i32.mul
              (i32.sub (i32.add (local.get $wi) (call $n_seat (local.get $j) (local.get $far))) (i32.const 1))
              (i32.const 72))))
        (local.set $q (i32.const 0))
        (loop $column
          (if (i32.eq (local.get $i) (local.get $j))
            (then (f64.store (local.get $c) (f64.convert_i32_u (i32.eq (local.get $p) (local.get $q)))))
            (else
              (f64.store (local.get $c)
                (f64.sub (f64.const 0.0)
                  (f64.add
                    (f64.add
                      (f64.add (f64.const 0.0)
                        (f64.mul (f64.load (local.get $a)) (f64.load (local.get $t))))
                      (f64.mul (f64.load offset=8 (local.get $a)) (f64.load offset=24 (local.get $t))))
                    (f64.mul (f64.load offset=16 (local.get $a)) (f64.load offset=48 (local.get $t))))))))
          (local.set $t (i32.add (local.get $t) (i32.const 8)))
          (local.set $c (i32.add (local.get $c) (i32.const 8)))
          (local.set $q (i32.add (local.get $q) (i32.const 1)))
          (br_if $column (i32.lt_u (local.get $q) (i32.const 3))))
        (local.set $j (i32.add (local.get $j) (i32.const 1)))
        (br_if $other (i32.lt_u (local.get $j) (local.get $n))))
      (f64.store (local.get $c)
        (call $n_dot (local.get $a)
          (i32.add (i32.add (local.get $w) (i32.const 0x6C0)) (i32.mul (local.get $i) (i32.const 24)))))  ;; FS
      (local.set $a (i32.add (local.get $a) (i32.const 24)))
      (local.set $r (i32.add (local.get $r) (i32.const 80)))
      (local.set $p (i32.add (local.get $p) (i32.const 1)))
      (br_if $row (i32.lt_u (local.get $p) (i32.const 3))))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br_if $seat (i32.lt_u (local.get $i) (local.get $n))))
  (local.set $rows (i32.mul (local.get $n) (i32.const 24)))   ;; eight a row: the columns' bytes, the right side past them
  ;; one pass: the row c is taken off the rows r past it. c is a column's byte offset, and its row stands at t
  (local.set $c (i32.const 0))
  (loop $take
    (local.set $t (i32.add (local.get $m) (i32.mul (local.get $c) (i32.const 10))))
    (local.set $i (i32.add (local.get $c) (i32.const 8)))
    (block $last
      (br_if $last (i32.ge_u (local.get $i) (local.get $rows)))
      (loop $past
        (local.set $r (i32.add (local.get $m) (i32.mul (local.get $i) (i32.const 10))))
        (local.set $x
          (f64.div (f64.load (i32.add (local.get $r) (local.get $c)))
            (f64.load (i32.add (local.get $t) (local.get $c)))))
        (local.set $k (i32.add (local.get $c) (i32.const 8)))
        (loop $word
          (f64.store (i32.add (local.get $r) (local.get $k))
            (f64.sub (f64.load (i32.add (local.get $r) (local.get $k)))
              (f64.mul (local.get $x) (f64.load (i32.add (local.get $t) (local.get $k))))))
          (local.set $k (i32.add (local.get $k) (i32.const 8)))
          (br_if $word (i32.le_u (local.get $k) (local.get $rows))))
        (local.set $i (i32.add (local.get $i) (i32.const 8)))
        (br_if $past (i32.lt_u (local.get $i) (local.get $rows)))))
    (local.set $c (i32.add (local.get $c) (i32.const 8)))
    (br_if $take (i32.lt_u (local.get $c) (local.get $rows))))
  ;; one pass: mu of the row r, from the last
  (local.set $a (i32.add (local.get $w) (i32.const 0xA20)))  ;; MU
  (local.set $c (local.get $rows))
  (loop $up
    (local.set $c (i32.sub (local.get $c) (i32.const 8)))
    (local.set $r (i32.add (local.get $m) (i32.mul (local.get $c) (i32.const 10))))
    (local.set $x (f64.load (i32.add (local.get $r) (local.get $rows))))
    (local.set $k (i32.add (local.get $c) (i32.const 8)))
    (block $none
      (loop $word
        (br_if $none (i32.ge_u (local.get $k) (local.get $rows)))
        (local.set $x
          (f64.sub (local.get $x)
            (f64.mul (f64.load (i32.add (local.get $r) (local.get $k)))
              (f64.load (i32.add (local.get $a) (local.get $k))))))
        (local.set $k (i32.add (local.get $k) (i32.const 8)))
        (br $word)))
    (f64.store (i32.add (local.get $a) (local.get $c))
      (f64.div (local.get $x) (f64.load (i32.add (local.get $r) (local.get $c)))))
    (br_if $up (local.get $c)))
  (local.set $x (f64.const 0.0))
  (loop $sum
    (local.set $x
      (f64.add (local.get $x)
        (f64.mul (f64.load offset=0x6C0 (i32.add (local.get $w) (local.get $c)))  ;; FS
          (f64.load (i32.add (local.get $a) (local.get $c))))))
    (local.set $c (i32.add (local.get $c) (i32.const 8)))
    (br_if $sum (i32.lt_u (local.get $c) (local.get $rows))))
  (f64.neg (f64.mul (f64.const 0.5) (local.get $x))))

;; ---------------------------------------------------------------------------------------------
;; the parts (own4.rs, parts 2, 4 and 6)

;; $n_water(q, row): THE WATER q OF A ROW, its places at WA, its axes at AX and its sites at SI.
(func $n_water (param $q i32) (param $row i32)
  (local $w i32) (local $a i32) (local $s i32) (local $x i32) (local $k i32) (local $sx f64) (local $sz f64)
  (local.set $w (i32.add (i32.add (global.get $NWRK4) (i32.const 0x40)) (i32.mul (local.get $q) (i32.const 72))))
  (local.set $a (i32.add (local.get $w) (i32.const 0x100)))  ;; AX
  (local.set $s (i32.add (local.get $w) (i32.const 0x200)))  ;; SI
  (local.set $x (i32.add (local.get $row) (i32.mul (local.get $q) (i32.const 72))))
  (loop $nucleus
    (f64.store (i32.add (local.get $w) (local.get $k))
      (f64.sub (f64.load (i32.add (local.get $x) (local.get $k))) (f64.load (local.get $row))))
    (f64.store offset=8 (i32.add (local.get $w) (local.get $k))
      (f64.sub (f64.load offset=8 (i32.add (local.get $x) (local.get $k))) (f64.load offset=8 (local.get $row))))
    (f64.store offset=16 (i32.add (local.get $w) (local.get $k))
      (f64.sub (f64.load offset=16 (i32.add (local.get $x) (local.get $k))) (f64.load offset=16 (local.get $row))))
    (local.set $k (i32.add (local.get $k) (i32.const 24)))
    (br_if $nucleus (i32.lt_u (local.get $k) (i32.const 72))))
  (local.set $sx (f64.mul (f64.const 2.0) (f64.load offset=56 (global.get $NNUM4))))  ;; the arm
  (local.set $sz (f64.mul (local.get $sx) (f64.load offset=72 (global.get $NNUM4))))  ;; c
  (local.set $sx (f64.mul (local.get $sx) (f64.load offset=64 (global.get $NNUM4))))  ;; s
  (local.set $k (i32.const 0))
  ;; one pass: X and Z along the direction k / 8, and the sites
  (loop $axis
    (local.set $x (i32.add (local.get $w) (local.get $k)))
    (f64.store (i32.add (local.get $a) (local.get $k))
      (f64.div (f64.sub (f64.load offset=24 (local.get $x)) (f64.load offset=48 (local.get $x))) (local.get $sx)))
    (f64.store offset=48 (i32.add (local.get $a) (local.get $k))
      (f64.div
        (f64.sub (f64.add (f64.load offset=24 (local.get $x)) (f64.load offset=48 (local.get $x)))
          (f64.mul (f64.const 2.0) (f64.load (local.get $x))))
        (local.get $sz)))
    (f64.store (i32.add (local.get $s) (local.get $k))
      (f64.add (f64.load (local.get $x))
        (f64.mul (f64.load offset=16 (global.get $NNUM4))  ;; d
          (f64.load offset=48 (i32.add (local.get $a) (local.get $k))))))
    (f64.store offset=24 (i32.add (local.get $s) (local.get $k)) (f64.load offset=24 (local.get $x)))
    (f64.store offset=48 (i32.add (local.get $s) (local.get $k)) (f64.load offset=48 (local.get $x)))
    (local.set $k (i32.add (local.get $k) (i32.const 8)))
    (br_if $axis (i32.lt_u (local.get $k) (i32.const 24))))
  ;; Y = Z x X
  (f64.store offset=24 (local.get $a)
    (f64.sub (f64.mul (f64.load offset=56 (local.get $a)) (f64.load offset=16 (local.get $a)))
      (f64.mul (f64.load offset=64 (local.get $a)) (f64.load offset=8 (local.get $a)))))
  (f64.store offset=32 (local.get $a)
    (f64.sub (f64.mul (f64.load offset=64 (local.get $a)) (f64.load (local.get $a)))
      (f64.mul (f64.load offset=48 (local.get $a)) (f64.load offset=16 (local.get $a)))))
  (f64.store offset=40 (local.get $a)
    (f64.sub (f64.mul (f64.load offset=48 (local.get $a)) (f64.load offset=8 (local.get $a)))
      (f64.mul (f64.load offset=56 (local.get $a)) (f64.load (local.get $a))))))

;; $n_shape(n): THE FOUR ENERGIES of the answering water's shape n, to EN. s is the shape's record.
(func $n_shape (param $n i32)
  (local $w i32) (local $s i32) (local $k i32) (local $p i32) (local $o i32) (local $e i32) (local $x f64)
  (local.set $w (global.get $NWRK4))
  (local.set $s (i32.add (i32.add (global.get $NNUM4) (i32.const 104)) (i32.mul (local.get $n) (i32.const 168))))
  (local.set $e (i32.add (i32.add (local.get $w) (i32.const 0xA80)) (i32.shl (local.get $n) (i32.const 3))))  ;; EN
  ;; the sites in the room: the place at p of the record, along the direction k / 8
  (local.set $p (i32.add (local.get $s) (i32.const 24)))
  (local.set $o (i32.add (local.get $w) (i32.const 0x620)))  ;; PS
  (loop $site
    (local.set $k (i32.const 0))
    (loop $way
      (f64.store (local.get $o)
        (f64.add
          (f64.add
            (f64.add (f64.const 0.0)
              (f64.mul (f64.load offset=0x140 (i32.add (local.get $w) (local.get $k))) (f64.load (local.get $p))))
            (f64.mul (f64.load offset=0x158 (i32.add (local.get $w) (local.get $k))) (f64.load offset=8 (local.get $p))))
          (f64.mul (f64.load offset=0x170 (i32.add (local.get $w) (local.get $k)))
            (f64.load offset=16 (local.get $p)))))
      (local.set $o (i32.add (local.get $o) (i32.const 8)))
      (local.set $k (i32.add (local.get $k) (i32.const 8)))
      (br_if $way (i32.lt_u (local.get $k) (i32.const 24))))
    (local.set $p (i32.add (local.get $p) (i32.const 24)))
    (br_if $site (i32.lt_u (local.get $p) (i32.add (local.get $s) (i32.const 96)))))
  (call $n_turned (i32.add (local.get $w) (i32.const 0x140)) (i32.add (local.get $s) (i32.const 96))
    (i32.add (local.get $w) (i32.const 0x3C0)))  ;; AX, AB
  (call $n_field (i32.add (local.get $w) (i32.const 0x288)) (i32.add (local.get $w) (i32.const 0x620)) (local.get $s)
    (i32.add (local.get $w) (i32.const 0x680)))  ;; the seat of 1, PS, GG
  (call $n_field (i32.add (local.get $w) (i32.const 0x2D0)) (i32.add (local.get $w) (i32.const 0x620)) (local.get $s)
    (i32.add (local.get $w) (i32.const 0x698)))  ;; the seat of 2, PS, GG
  ;; own, one, two
  (call $n_by (i32.add (local.get $w) (i32.const 0x3C0)) (i32.add (local.get $w) (i32.const 0x4B8))
    (i32.add (local.get $w) (i32.const 0xE00)))  ;; AB, EE of 2, VT
  (f64.store (local.get $e)
    (f64.neg (call $n_dot (i32.add (local.get $w) (i32.const 0x4A0)) (i32.add (local.get $w) (i32.const 0xE00)))))
  (f64.store offset=56 (local.get $e)
    (f64.neg (call $n_dot (i32.add (local.get $w) (i32.const 0x680)) (i32.add (local.get $w) (i32.const 0x500)))))
  (f64.store offset=112 (local.get $e)
    (f64.neg (call $n_dot (i32.add (local.get $w) (i32.const 0x698)) (i32.add (local.get $w) (i32.const 0x518)))))
  ;; all: the three, less each pair with water 0
  (call $n_plus (i32.add (local.get $w) (i32.const 0x4A0)) (i32.add (local.get $w) (i32.const 0x4B8))
    (i32.add (local.get $w) (i32.const 0x6C0)))
  (call $n_plus (i32.add (local.get $w) (i32.const 0x680)) (i32.add (local.get $w) (i32.const 0x4D0))
    (i32.add (local.get $w) (i32.const 0x6D8)))
  (call $n_plus (i32.add (local.get $w) (i32.const 0x698)) (i32.add (local.get $w) (i32.const 0x4E8))
    (i32.add (local.get $w) (i32.const 0x6F0)))
  (local.set $x (call $n_bent (i32.const 3) (i32.const 0)))
  (call $n_lay (i32.const 0x4A0) (i32.const 0x680))
  (local.set $x (f64.sub (local.get $x) (call $n_bent (i32.const 2) (i32.const 0))))
  (call $n_lay (i32.const 0x4B8) (i32.const 0x698))
  (f64.store offset=168 (local.get $e) (f64.sub (local.get $x) (call $n_bent (i32.const 2) (i32.const 1)))))

;; $n_lay(a, b): the fields at the offsets a and b of the work stand as those of a pair's two seats, at FS.
(func $n_lay (param $a i32) (param $b i32)
  (call $m_copy (i32.add (global.get $NWRK4) (i32.const 0x6C0)) (i32.add (global.get $NWRK4) (local.get $a))
    (i32.const 24))
  (call $m_copy (i32.add (global.get $NWRK4) (i32.const 0x6D8)) (i32.add (global.get $NWRK4) (local.get $b))
    (i32.const 24)))

;; $n_pulls(e, p): the seven energies at e as three slopes and three curves at p.
(func $n_pulls (param $e i32) (param $p i32)
  (local $a i32) (local $h f64) (local $lo f64) (local $hi f64)
  (loop $move
    (local.set $h
      (select (f64.load offset=80 (global.get $NNUM4)) (f64.load offset=88 (global.get $NNUM4))
        (i32.lt_u (local.get $a) (i32.const 16))))
    (local.set $lo (f64.load offset=8 (i32.add (local.get $e) (i32.shl (local.get $a) (i32.const 1)))))
    (local.set $hi (f64.load offset=16 (i32.add (local.get $e) (i32.shl (local.get $a) (i32.const 1)))))
    (f64.store (i32.add (local.get $p) (local.get $a))
      (f64.div (f64.sub (local.get $hi) (local.get $lo)) (f64.mul (f64.const 2.0) (local.get $h))))
    (f64.store offset=24 (i32.add (local.get $p) (local.get $a))
      (f64.div
        (f64.sub (f64.add (local.get $hi) (local.get $lo)) (f64.mul (f64.const 2.0) (f64.load (local.get $e))))
        (f64.mul (local.get $h) (local.get $h))))
    (local.set $a (i32.add (local.get $a) (i32.const 8)))
    (br_if $move (i32.lt_u (local.get $a) (i32.const 24)))))

;; $n_fall(q) -> f64: exp(5.3 - r), r the way of water q's oxygen from the first water's.
(func $n_fall (param $q i32) (result f64)
  (local $w i32)
  (local.set $w (i32.add (i32.add (global.get $NWRK4) (i32.const 0x40)) (i32.mul (local.get $q) (i32.const 72))))
  (call $l_exp
    (f64.sub (f64.load offset=96 (global.get $NNUM4)) (f64.sqrt (call $n_dot (local.get $w) (local.get $w))))))

;; $n_take(row): THE FOUR PARTS of the field's pull on water 0 of a triple's row, 24 words at PN (referee
;; `Field::parts`). Reads the record's constants.
(func $n_take (param $row i32)
  (local $w i32) (local $n i32) (local $k i32) (local $o f64) (local $a f64) (local $b f64) (local $f f64)
  (local $n1 f64) (local $n2 f64)
  (local.set $w (global.get $NWRK4))
  (call $n_water (i32.const 0) (local.get $row))
  (call $n_water (i32.const 1) (local.get $row))
  (call $n_water (i32.const 2) (local.get $row))
  (f64.store offset=0x340 (local.get $w) (f64.mul (f64.const -2.0) (f64.load offset=8 (global.get $NNUM4))))
  (f64.store offset=0x348 (local.get $w) (f64.load offset=8 (global.get $NNUM4)))
  (f64.store offset=0x350 (local.get $w) (f64.load offset=8 (global.get $NNUM4)))
  (call $m_zero (i32.add (local.get $w) (i32.const 0x360)) (i32.const 72))  ;; RB
  (f64.store offset=0x360 (local.get $w) (f64.load offset=24 (global.get $NNUM4)))
  (f64.store offset=0x380 (local.get $w) (f64.load offset=32 (global.get $NNUM4)))
  (f64.store offset=0x3A0 (local.get $w) (f64.load offset=40 (global.get $NNUM4)))
  (call $n_turned (i32.add (local.get $w) (i32.const 0x188)) (i32.add (local.get $w) (i32.const 0x360))
    (i32.add (local.get $w) (i32.const 0x408)))  ;; water 1's axes, AB of 1
  (call $n_turned (i32.add (local.get $w) (i32.const 0x1D0)) (i32.add (local.get $w) (i32.const 0x360))
    (i32.add (local.get $w) (i32.const 0x450)))  ;; water 2's axes, AB of 2
  (call $n_field (i32.add (local.get $w) (i32.const 0x240)) (i32.add (local.get $w) (i32.const 0x288))
    (i32.add (local.get $w) (i32.const 0x340)) (i32.add (local.get $w) (i32.const 0x4A0)))  ;; of 1 at seat 0
  (call $n_field (i32.add (local.get $w) (i32.const 0x240)) (i32.add (local.get $w) (i32.const 0x2D0))
    (i32.add (local.get $w) (i32.const 0x340)) (i32.add (local.get $w) (i32.const 0x4B8)))  ;; of 2 at seat 0
  (call $n_field (i32.add (local.get $w) (i32.const 0x288)) (i32.add (local.get $w) (i32.const 0x2D0))
    (i32.add (local.get $w) (i32.const 0x340)) (i32.add (local.get $w) (i32.const 0x4D0)))  ;; of 2 at seat 1
  (call $n_field (i32.add (local.get $w) (i32.const 0x2D0)) (i32.add (local.get $w) (i32.const 0x288))
    (i32.add (local.get $w) (i32.const 0x340)) (i32.add (local.get $w) (i32.const 0x4E8)))  ;; of 1 at seat 2
  (call $n_by (i32.add (local.get $w) (i32.const 0x408)) (i32.add (local.get $w) (i32.const 0x4D0))
    (i32.add (local.get $w) (i32.const 0x500)))
  (call $n_by (i32.add (local.get $w) (i32.const 0x450)) (i32.add (local.get $w) (i32.const 0x4E8))
    (i32.add (local.get $w) (i32.const 0x518)))
  (call $n_joint (i32.add (local.get $w) (i32.const 0x240)) (i32.add (local.get $w) (i32.const 0x288))
    (i32.add (local.get $w) (i32.const 0x540)))
  (call $n_joint (i32.add (local.get $w) (i32.const 0x240)) (i32.add (local.get $w) (i32.const 0x2D0))
    (i32.add (local.get $w) (i32.const 0x588)))
  (call $n_joint (i32.add (local.get $w) (i32.const 0x288)) (i32.add (local.get $w) (i32.const 0x2D0))
    (i32.add (local.get $w) (i32.const 0x5D0)))
  (loop $shape
    (call $n_shape (local.get $n))
    (local.set $n (i32.add (local.get $n) (i32.const 1)))
    (br_if $shape (i32.lt_u (local.get $n) (i32.const 7))))
  (local.set $n (i32.const 0))
  (loop $four
    (call $n_pulls (i32.add (i32.add (local.get $w) (i32.const 0xA80)) (i32.mul (local.get $n) (i32.const 56)))
      (i32.add (i32.add (local.get $w) (i32.const 0xB80)) (i32.mul (local.get $n) (i32.const 48))))  ;; EN, PE
    (local.set $n (i32.add (local.get $n) (i32.const 1)))
    (br_if $four (i32.lt_u (local.get $n) (i32.const 4))))
  (local.set $n1 (call $n_fall (i32.const 1)))
  (local.set $n2 (call $n_fall (i32.const 2)))
  ;; one pass: the word k / 8 of the four parts
  (loop $word
    (local.set $n (i32.add (local.get $w) (local.get $k)))
    (local.set $o (f64.load offset=0xB80 (local.get $n)))
    (local.set $a (f64.load offset=0xBB0 (local.get $n)))
    (local.set $b (f64.load offset=0xBE0 (local.get $n)))
    (local.set $f (f64.load offset=0xC10 (local.get $n)))
    (f64.store offset=0xC40 (local.get $n) (local.get $o))
    (f64.store offset=0xC70 (local.get $n) (f64.add (local.get $a) (local.get $b)))
    (f64.store offset=0xCA0 (local.get $n)
      (f64.sub (f64.sub (f64.sub (local.get $f) (local.get $o)) (local.get $a)) (local.get $b)))
    (f64.store offset=0xCD0 (local.get $n)
      (f64.add (f64.mul (local.get $a) (local.get $n1)) (f64.mul (local.get $b) (local.get $n2))))
    (local.set $k (i32.add (local.get $k) (i32.const 8)))
    (br_if $word (i32.lt_u (local.get $k) (i32.const 48)))))

;; ---------------------------------------------------------------------------------------------
;; what the field adds to the own pull (own4.rs, part 7)

;; $n_join(o): the parts at PN by the record's 80 numbers join the six words at o.
(func $n_join (param $o i32)
  (local $w i32) (local $p i32) (local $t i32) (local $at i32) (local $from i32) (local $to i32) (local $g i32)
  (local $s f64)
  (local.set $w (global.get $NWRK4))
  ;; the parts' targets, from PN to TG, 0xC0 past it
  (local.set $p (i32.add (local.get $w) (i32.const 0xC40)))
  (loop $part
    (f64.store offset=0xC0 (local.get $p)
      (f64.mul (f64.add (f64.load (local.get $p)) (f64.load offset=8 (local.get $p))) (f64.const 0.5)))
    (f64.store offset=0xC8 (local.get $p) (f64.load offset=16 (local.get $p)))
    (f64.store offset=0xD0 (local.get $p)
      (f64.mul (f64.add (f64.load offset=24 (local.get $p)) (f64.load offset=32 (local.get $p))) (f64.const 0.5)))
    (f64.store offset=0xD8 (local.get $p) (f64.load offset=40 (local.get $p)))
    (f64.store offset=0xE0 (local.get $p)
      (f64.mul (f64.sub (f64.load (local.get $p)) (f64.load offset=8 (local.get $p))) (f64.const 0.5)))
    (f64.store offset=0xE8 (local.get $p)
      (f64.mul (f64.sub (f64.load offset=24 (local.get $p)) (f64.load offset=32 (local.get $p))) (f64.const 0.5)))
    (local.set $p (i32.add (local.get $p) (i32.const 48)))
    (br_if $part (i32.lt_u (local.get $p) (i32.add (local.get $w) (i32.const 0xD00)))))
  ;; one pass: the target t / 8, its numbers from `at` on
  (local.set $at (i32.add (global.get $NNUM4) (i32.const 1280)))
  (local.set $to (i32.const 32))
  (loop $target
    (if (i32.eq (local.get $t) (i32.const 32))
      (then (local.set $from (i32.const 32)) (local.set $to (i32.const 48))))
    (local.set $s (f64.const 0.0))
    (local.set $p (i32.const 0))
    (loop $of
      (local.set $g (local.get $from))
      (loop $by
        (local.set $s
          (f64.add (local.get $s)
            (f64.mul (f64.load (local.get $at))
              (f64.load offset=0xD00 (i32.add (i32.add (local.get $w) (local.get $p)) (local.get $g))))))  ;; TG
        (local.set $at (i32.add (local.get $at) (i32.const 8)))
        (local.set $g (i32.add (local.get $g) (i32.const 8)))
        (br_if $by (i32.lt_u (local.get $g) (local.get $to))))
      (local.set $p (i32.add (local.get $p) (i32.const 48)))
      (br_if $of (i32.lt_u (local.get $p) (i32.const 192))))
    (f64.store offset=0xDC0 (i32.add (local.get $w) (local.get $t)) (local.get $s))  ;; YN
    (local.set $t (i32.add (local.get $t) (i32.const 8)))
    (br_if $target (i32.lt_u (local.get $t) (i32.const 48))))
  (local.set $w (i32.add (local.get $w) (i32.const 0xDC0)))
  (f64.store (local.get $o)
    (f64.add (f64.load (local.get $o)) (f64.add (f64.load (local.get $w)) (f64.load offset=32 (local.get $w)))))
  (f64.store offset=8 (local.get $o)
    (f64.add (f64.load offset=8 (local.get $o)) (f64.sub (f64.load (local.get $w)) (f64.load offset=32 (local.get $w)))))
  (f64.store offset=16 (local.get $o) (f64.add (f64.load offset=16 (local.get $o)) (f64.load offset=8 (local.get $w))))
  (f64.store offset=24 (local.get $o)
    (f64.add (f64.load offset=24 (local.get $o))
      (f64.add (f64.load offset=16 (local.get $w)) (f64.load offset=40 (local.get $w)))))
  (f64.store offset=32 (local.get $o)
    (f64.add (f64.load offset=32 (local.get $o))
      (f64.sub (f64.load offset=16 (local.get $w)) (f64.load offset=40 (local.get $w)))))
  (f64.store offset=40 (local.get $o) (f64.add (f64.load offset=40 (local.get $o)) (f64.load offset=24 (local.get $w)))))

;; ---------------------------------------------------------------------------------------------
;; the two names

;; $sf_threes(row): 9e_form5.wat's, and the row's address is kept at RW.
(func $sf_threes (param $row i32)
  (i32.store (global.get $NWRK4) (local.get $row))
  (call $sf_threes_ (local.get $row)))

;; $a_own(): THE OWN PULL of the columns at ZE and ZO, into OW: 9s_summed4.wat's, and the field's of the kept row
;; where the record's numbers stand (referee `Sum::own_of`).
(func $a_own
  (call $a_own_)
  (if (i32.eq (i32.and (i32.load (global.get $NNUM4)) (i32.const 3)) (i32.const 3))
    (then
      (call $n_take (i32.load (global.get $NWRK4)))
      (call $n_join (i32.add (global.get $MWRK4) (i32.const 0x9D40))))))  ;; OW

;; ---------------------------------------------------------------------------------------------
;; the calls (OWN.md B8)

;; $n_parts(i) -> i32 (export "n_parts"): the address of the four parts of the field's pull on water 0 of the triple
;; in row i. Result: 0 with code 6 for a row past the room or a pair's, 5 where the constants do not stand.
(func $n_parts (export "n_parts") (param $i i32) (result i32)
  (local $row i32)
  (local.set $row (call $a_row (local.get $i) (i32.const 0)))
  (if (i32.eqz (local.get $row))
    (then
      (drop (call $s_refuse (i32.const 6)))
      (return (i32.const 0))))
  (if (i32.eqz (i32.and (i32.load (global.get $NNUM4)) (i32.const 1)))
    (then
      (drop (call $s_refuse (i32.const 5)))
      (return (i32.const 0))))
  (call $n_take (local.get $row))
  (i32.add (global.get $NWRK4) (i32.const 0xC40)))

;; $n_pull(i) -> i32 (export "n_pull"): the address of the whole own pull of water 0 of the triple in row i, three
;; slopes and three curves. Result: 0 with code 6 as n_parts has it, 5 where S4m's record or S4r's does not stand.
(func $n_pull (export "n_pull") (param $i i32) (result i32)
  (local $row i32)
  (local.set $row (call $a_row (local.get $i) (i32.const 0)))
  (if (i32.eqz (local.get $row))
    (then
      (drop (call $s_refuse (i32.const 6)))
      (return (i32.const 0))))
  (if (i32.or (i32.ne (i32.and (i32.load (global.get $MNUM4)) (i32.const 3)) (i32.const 3))
        (call $r_lacks (i32.const 0x3FFFF0)))
    (then
      (drop (call $s_refuse (i32.const 5)))
      (return (i32.const 0))))
  (call $uf_lines (global.get $RNUM4))
  (call $sf_threes (local.get $row))
  (call $a_cols)
  (call $a_own)
  (i32.add (global.get $MWRK4) (i32.const 0x9D40)))

;; $n_number(i) -> f64 (export "n_number"): word i of the record, 0.0 with code 6 past the digest's place.
(func $n_number (export "n_number") (param $i i32) (result f64)
  (if (i32.ge_u (local.get $i) (i32.const 240))
    (then
      (drop (call $s_refuse (i32.const 6)))
      (return (f64.const 0.0))))
  (f64.load (i32.add (global.get $NNUM4) (i32.shl (local.get $i) (i32.const 3)))))

;; $n_hash() -> i64 (export "n_hash"): FNV-1a 64 of the record's bytes before its digest.
(func $n_hash (export "n_hash") (result i64)
  (call $m_fnv (global.get $NNUM4) (i32.const 1920)))
