;; 9c_walk5.wat -- S5w, the window on the folded cube (SCAFFOLD.md 15.8; SPEC_S5 Amendments 26, 27 and 28).
;; Hand-written. The walk module, kernel_s5w.wasm, is src_s5w/00_memory.wat, src_s5/99_water5.wat with its two
;; tables, and this fragment. No function of 99_water5.wat is changed and none here is called by it: with no
;; walk begun the module steps as the mesh module steps, to the bit.
;;
;; THE FOLD. The cube is 3^26 x 3^26 stacks in 3^25 layers; a stack is one column of four cells, E = side5 / 9
;; a side, and its address is three integers (X, Y, Z). The window is scene 6: 9 x 9 columns of memory under one
;; periodic box of side 9 E. Column c = 9 iy + ix holds, under the focus (FX, FY, FZ), the stack
;;
;;     (FX + d(ix, FX), FY + d(iy, FY), FZ),   d(a, F) = ((a - (F mod 9) + 13) mod 9) - 4,
;;
;; the one stack within four of the focus whose X is ix modulo 9 and whose Y is iy modulo 9. So a stack always
;; stands in the column of its own address modulo 9, and moving the focus rewrites no coordinate of any molecule:
;; the nine columns that fall behind give their memory to the nine that come into reach, and every other
;; molecule's bytes stay where they are. Space is folded onto the window; matter is what is left in a column
;; when its stack differs from the one generated record.
;;
;; MATTER. A molecule belongs to the stack of its home: its element's cell when it is in an element, else its
;; own cell. A stack therefore owns its composites whole. A stack that leaves the window in its generated form
;; (the record's rows, bit for bit, its closes advanced) is forgotten: the record makes it again. One that
;; differs is written to the bank under its address and comes back from there. The count of any composite of any
;; level is then the generated count plus what the bank and the window differ by, exact in two 64-bit words.
;;
;; $WALK5, 8,192 bytes (Amendment 26 item 2 names what it holds; the offsets are this file's):
;;      0 fx, 8 fy, 16 fz    i64   the focus
;;     24 gen_closes         i64   closes5 when the record was taken
;;     32 cz                 f64   the mean z of the record's oxygens
;;     40 walk_work          f64   the walk's total of the legs' work5
;;     48 walk_jg x, y, z    f64   the walk's total of the legs' jg5 (48, 56, 64)
;;     72 legs, 76 cap, 80 bank (the records in use), 84 wrefusals, 88 why    i32
;;     92 one scratch word (the bank digest's advanced closes)
;;     96 G_3 to G_27        25 x (low i64, high i64): G_L at 96 + 16 (L - 3)
;;    512 gen_first[81]      i32   the record's first row of each column
;;    840 gen_count[81]      i32   the record's rows in each column
;;   1168 gen_cell[324]      i32   the record's molecules with their home in each cell
;;   scratch, written by $w_sort and a placement and read by no step:
;;   2464 cnt[81]            i32   the window's molecules in each column now
;;   2792 start[82]          i32   cnt's running sum: column c's molecules are order[start[c] .. start[c + 1])
;;   3120 chg[81]            u8    1 where the column's stack changes at this placement
;;   3208 isgen[81]          u8    1 where the column is its generated form
;;   3296 cur[81]            i32   $w_sort's cursor: where the column's next molecule goes in order[]
;;   3624 order[1440]        u16   the molecules by column ascending, a column's in memory order
;;   6504 mcol[1440]         u8    each molecule's column
;;
;; A bank record, 10,288 bytes: X @0, Y @8, Z @16 (i64); n @24, in use @28 (i32); closes5 at leaving @32 (i64);
;; from 48 its n rows of 320 bytes, 32 at most. A row: R5 72 bytes @0, V5 @72, RELV5 @144, F5 @216, MOL5 @288
;; (coarse @288, cprev @292, grp @296, ins @300, cell @304, dwell @308, afine @312, next @316).

;; ---------------------------------------------------------------------------------------------
;; small helpers

;; $w_refuse(code) -> i32: a refusal (Amendment 26 item 5): wrefusals + 1, why <- code, and -1. Nothing else
;; of the module changes.
(func $w_refuse (param $code i32) (result i32)
  (i32.store offset=84 (global.get $WALK5)
    (i32.add (i32.load offset=84 (global.get $WALK5)) (i32.const 1)))  ;; wrefusals
  (i32.store offset=88 (global.get $WALK5) (local.get $code))  ;; why
  (i32.const -1))

;; $w_interior(x, y, z) -> i32: 1 iff the address is in the cube's interior (item 3):
;; 4 <= X, Y <= 3^26 - 5 = 2,541,865,828,324 and 0 <= Z <= 3^25 - 1 = 847,288,609,442.
(func $w_interior (param $x i64) (param $y i64) (param $z i64) (result i32)
  (i32.and
    (i32.and
      (i32.and (i64.ge_s (local.get $x) (i64.const 4)) (i64.le_s (local.get $x) (i64.const 2541865828324)))
      (i32.and (i64.ge_s (local.get $y) (i64.const 4)) (i64.le_s (local.get $y) (i64.const 2541865828324))))
    (i32.and (i64.ge_s (local.get $z) (i64.const 0)) (i64.le_s (local.get $z) (i64.const 847288609442)))))

;; $w_off(a, f) -> i64: d(a, F) = ((a - (F mod 9) + 13) mod 9) - 4 (item 3), the offset, -4 to 4, of column
;; index a from the focus's on one axis.   a: 0 to 8. f: the focus's X or Y, not negative.
(func $w_off (param $a i32) (param $f i64) (result i64)
  (i64.extend_i32_s
    (i32.sub
      (i32.rem_u
        (i32.add
          (i32.sub (local.get $a) (i32.wrap_i64 (i64.rem_u (local.get $f) (i64.const 9))))
          (i32.const 13))
        (i32.const 9))
      (i32.const 4))))

;; $w_stack(c, fx, fy) -> (i64, i64): the X and Y of the stack column c holds under the focus (fx, fy):
;; (fx + d(c mod 9, fx), fy + d(c div 9, fy)). Its Z is the focus's.
(func $w_stack (param $c i32) (param $fx i64) (param $fy i64) (result i64 i64)
  (i64.add (local.get $fx) (call $w_off (i32.rem_u (local.get $c) (i32.const 9)) (local.get $fx)))
  (i64.add (local.get $fy) (call $w_off (i32.div_u (local.get $c) (i32.const 9)) (local.get $fy))))

;; $w_colof(x, y) -> i32: the column a stack stands in, 9 (Y mod 9) + (X mod 9).
(func $w_colof (param $x i64) (param $y i64) (result i32)
  (i32.add
    (i32.mul (i32.wrap_i64 (i64.rem_u (local.get $y) (i64.const 9))) (i32.const 9))
    (i32.wrap_i64 (i64.rem_u (local.get $x) (i64.const 9)))))

;; $w_home(m) -> i32: molecule m's home (item 3): grp when it is in an element, else its own cell. Reads MOL5.
(func $w_home (param $m i32) (result i32)
  (local $mp i32) (local $g i32)
  (local.set $mp (call $m_mol (local.get $m)))
  (local.set $g (i32.load offset=8 (local.get $mp)))  ;; grp
  (if (result i32) (i32.ge_s (local.get $g) (i32.const 0))
    (then (local.get $g))
    (else (i32.load offset=16 (local.get $mp)))))  ;; cell

;; $w_adv(d, since) -> i32: min(255, d + (closes5 - since)), a molecule's closes in its cell advanced from the
;; close `since` to now (item 7).   d: the dwell it had. since: closes5 then.
(func $w_adv (param $d i32) (param $since i64) (result i32)
  (local $v i64)
  (local.set $v
    (i64.add (i64.extend_i32_s (local.get $d))
      (i64.sub (i64.load offset=680 (global.get $HEAD0)) (local.get $since))))  ;; closes5
  (if (i64.gt_s (local.get $v) (i64.const 255)) (then (local.set $v (i64.const 255))))
  (i32.wrap_i64 (local.get $v)))

;; $w_same(p, q, n) -> i32: 1 iff the n bytes at p and at q are equal, eight at a time (n a multiple of 8).
(func $w_same (param $p i32) (param $q i32) (param $n i32) (result i32)
  (local $e i32)
  (local.set $e (i32.add (local.get $p) (local.get $n)))
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $p) (local.get $e)))
      (if (i64.ne (i64.load (local.get $p)) (i64.load (local.get $q))) (then (return (i32.const 0))))
      (local.set $p (i32.add (local.get $p) (i32.const 8)))
      (local.set $q (i32.add (local.get $q) (i32.const 8)))
      (br $l)))
  (i32.const 1))

;; $w_out(m, dst): molecule m's row to dst: R5, V5, RELV5, F5 (72 bytes each) and MOL5 (32). Writes 320 bytes.
(func $w_out (param $m i32) (param $dst i32)
  (local $o i32)
  (local.set $o (i32.mul (local.get $m) (i32.const 72)))
  (call $m_copy (local.get $dst) (i32.add (global.get $R5) (local.get $o)) (i32.const 72))
  (call $m_copy (i32.add (local.get $dst) (i32.const 72)) (i32.add (global.get $V5) (local.get $o)) (i32.const 72))
  (call $m_copy (i32.add (local.get $dst) (i32.const 144)) (i32.add (global.get $RELV5) (local.get $o)) (i32.const 72))
  (call $m_copy (i32.add (local.get $dst) (i32.const 216)) (i32.add (global.get $F5) (local.get $o)) (i32.const 72))
  (call $m_copy (i32.add (local.get $dst) (i32.const 288)) (call $m_mol (local.get $m)) (i32.const 32)))

;; $w_in(m, src): the row at src into molecule m's places: R5, V5, RELV5, F5 and MOL5.
(func $w_in (param $m i32) (param $src i32)
  (local $o i32)
  (local.set $o (i32.mul (local.get $m) (i32.const 72)))
  (call $m_copy (i32.add (global.get $R5) (local.get $o)) (local.get $src) (i32.const 72))
  (call $m_copy (i32.add (global.get $V5) (local.get $o)) (i32.add (local.get $src) (i32.const 72)) (i32.const 72))
  (call $m_copy (i32.add (global.get $RELV5) (local.get $o)) (i32.add (local.get $src) (i32.const 144)) (i32.const 72))
  (call $m_copy (i32.add (global.get $F5) (local.get $o)) (i32.add (local.get $src) (i32.const 216)) (i32.const 72))
  (call $m_copy (call $m_mol (local.get $m)) (i32.add (local.get $src) (i32.const 288)) (i32.const 32)))

;; the scratch tables' addresses
(func $w_cnt (param $c i32) (result i32)
  (i32.add (i32.add (global.get $WALK5) (i32.const 2464)) (i32.shl (local.get $c) (i32.const 2))))
(func $w_start (param $c i32) (result i32)
  (i32.add (i32.add (global.get $WALK5) (i32.const 2792)) (i32.shl (local.get $c) (i32.const 2))))
(func $w_chg (param $c i32) (result i32)
  (i32.add (i32.add (global.get $WALK5) (i32.const 3120)) (local.get $c)))
(func $w_isg (param $c i32) (result i32)
  (i32.add (i32.add (global.get $WALK5) (i32.const 3208)) (local.get $c)))
(func $w_cur (param $c i32) (result i32)
  (i32.add (i32.add (global.get $WALK5) (i32.const 3296)) (i32.shl (local.get $c) (i32.const 2))))
(func $w_ord (param $k i32) (result i32)
  (i32.add (i32.add (global.get $WALK5) (i32.const 3624)) (i32.shl (local.get $k) (i32.const 1))))
(func $w_mcol (param $m i32) (result i32)
  (i32.add (i32.add (global.get $WALK5) (i32.const 6504)) (local.get $m)))
;; the record's tables' addresses, and a bank record's
(func $w_gfirst (param $c i32) (result i32)
  (i32.add (i32.add (global.get $WALK5) (i32.const 512)) (i32.shl (local.get $c) (i32.const 2))))
(func $w_gcount (param $c i32) (result i32)
  (i32.add (i32.add (global.get $WALK5) (i32.const 840)) (i32.shl (local.get $c) (i32.const 2))))
(func $w_gcell (param $c i32) (result i32)
  (i32.add (i32.add (global.get $WALK5) (i32.const 1168)) (i32.shl (local.get $c) (i32.const 2))))
(func $w_rec (param $r i32) (result i32)
  (i32.add (global.get $BANK5) (i32.mul (local.get $r) (i32.const 10288))))

;; ---------------------------------------------------------------------------------------------
;; the window by column

;; $w_cols: each molecule's column and each column's count: mcol[m] = home(m) mod 81, cnt[c].
;; Reads n5, MOL5. Writes the scratch cnt and mcol.
(func $w_cols
  (local $n i32) (local $m i32) (local $c i32) (local $p i32)
  (local.set $n (i32.load offset=640 (global.get $HEAD0)))  ;; n5
  (block $zd
    (loop $zl
      (br_if $zd (i32.ge_u (local.get $c) (i32.const 81)))
      (i32.store (call $w_cnt (local.get $c)) (i32.const 0))
      (local.set $c (i32.add (local.get $c) (i32.const 1)))
      (br $zl)))
  (block $md
    (loop $ml
      (br_if $md (i32.ge_u (local.get $m) (local.get $n)))
      (local.set $c (i32.rem_u (call $w_home (local.get $m)) (i32.const 81)))
      (i32.store8 (call $w_mcol (local.get $m)) (local.get $c))
      (local.set $p (call $w_cnt (local.get $c)))
      (i32.store (local.get $p) (i32.add (i32.load (local.get $p)) (i32.const 1)))
      (local.set $m (i32.add (local.get $m) (i32.const 1)))
      (br $ml))))

;; $w_sort: the window's order (item 4): $w_cols, then start[c] the running sum of cnt and order[] the
;; molecules by column ascending, a column's molecules in the order they have in memory (a counting sort,
;; which keeps that order). cur[] is its cursor and holds nothing of use after it.
(func $w_sort
  (local $n i32) (local $m i32) (local $c i32) (local $s i32) (local $p i32)
  (call $w_cols)
  (local.set $n (i32.load offset=640 (global.get $HEAD0)))  ;; n5
  (block $sd
    (loop $sl
      (br_if $sd (i32.ge_u (local.get $c) (i32.const 81)))
      (i32.store (call $w_start (local.get $c)) (local.get $s))
      (i32.store (call $w_cur (local.get $c)) (local.get $s))
      (local.set $s (i32.add (local.get $s) (i32.load (call $w_cnt (local.get $c)))))
      (local.set $c (i32.add (local.get $c) (i32.const 1)))
      (br $sl)))
  (i32.store (call $w_start (i32.const 81)) (local.get $s))
  (block $md
    (loop $ml
      (br_if $md (i32.ge_u (local.get $m) (local.get $n)))
      (local.set $p (call $w_cur (i32.load8_u (call $w_mcol (local.get $m)))))
      (i32.store16 (call $w_ord (i32.load (local.get $p))) (local.get $m))
      (i32.store (local.get $p) (i32.add (i32.load (local.get $p)) (i32.const 1)))
      (local.set $m (i32.add (local.get $m) (i32.const 1)))
      (br $ml))))

;; $w_member(c, k) -> i32: the k-th molecule of column c, after $w_sort.
(func $w_member (param $c i32) (param $k i32) (result i32)
  (i32.load16_u (call $w_ord (i32.add (i32.load (call $w_start (local.get $c))) (local.get $k)))))

;; $w_isgen(c) -> i32: 1 iff column c is its generated form (item 7), after $w_sort: it holds as many molecules
;; as the record's column and, for each k, its k-th molecule's R5, V5 and RELV5 are the record's k-th row's by
;; bits, its grp and its cell are the row's, and its dwell is the row's advanced from gen_closes to now.
(func $w_isgen (param $c i32) (result i32)
  (local $cnt i32) (local $k i32) (local $m i32) (local $g i32) (local $o i32) (local $mp i32)
  (local.set $cnt (i32.load (call $w_cnt (local.get $c))))
  (if (i32.ne (local.get $cnt) (i32.load (call $w_gcount (local.get $c)))) (then (return (i32.const 0))))
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $k) (local.get $cnt)))
      (local.set $m (call $w_member (local.get $c) (local.get $k)))
      (local.set $g
        (i32.add (global.get $GEN5)
          (i32.mul (i32.add (i32.load (call $w_gfirst (local.get $c))) (local.get $k)) (i32.const 320))))
      (local.set $o (i32.mul (local.get $m) (i32.const 72)))
      (local.set $mp (call $m_mol (local.get $m)))
      (if (i32.eqz (call $w_same (i32.add (global.get $R5) (local.get $o)) (local.get $g) (i32.const 72)))
        (then (return (i32.const 0))))
      (if (i32.eqz (call $w_same (i32.add (global.get $V5) (local.get $o))
                     (i32.add (local.get $g) (i32.const 72)) (i32.const 72)))
        (then (return (i32.const 0))))
      (if (i32.eqz (call $w_same (i32.add (global.get $RELV5) (local.get $o))
                     (i32.add (local.get $g) (i32.const 144)) (i32.const 72)))
        (then (return (i32.const 0))))
      (if (i32.ne (i32.load offset=8 (local.get $mp)) (i32.load offset=296 (local.get $g)))  ;; grp
        (then (return (i32.const 0))))
      (if (i32.ne (i32.load offset=16 (local.get $mp)) (i32.load offset=304 (local.get $g)))  ;; cell
        (then (return (i32.const 0))))
      (if (i32.ne (i32.load offset=20 (local.get $mp))  ;; dwell
            (call $w_adv (i32.load offset=308 (local.get $g)) (i64.load offset=24 (global.get $WALK5))))  ;; gen_closes
        (then (return (i32.const 0))))
      (local.set $k (i32.add (local.get $k) (i32.const 1)))
      (br $l)))
  (i32.const 1))

;; $w_kept(c, p) -> i32: column c's molecules' rows, as they stand and in order, written from p (after
;; $w_sort). Result: the address after the last row written.
(func $w_kept (param $c i32) (param $p i32) (result i32)
  (local $cnt i32) (local $k i32)
  (local.set $cnt (i32.load (call $w_cnt (local.get $c))))
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $k) (local.get $cnt)))
      (call $w_out (call $w_member (local.get $c) (local.get $k)) (local.get $p))
      (local.set $p (i32.add (local.get $p) (i32.const 320)))
      (local.set $k (i32.add (local.get $k) (i32.const 1)))
      (br $l)))
  (local.get $p))

;; $w_install(count): the window from $NEXT5 (item 7 c). Each of the count rows goes to its molecule's R5, V5,
;; RELV5, F5 and MOL5; n5 <- count; ELEM5 is zeroed and rebuilt, molecules ascending: a molecule with grp = g >= 0
;; makes row g alive, adds 1 to its count, is its first if the row was not alive and otherwise is linked from the
;; member before it (that member's next one more than this molecule's index); every next not so written is 0;
;; live5 is the rows alive; DEG5 is zeroed whole.
(func $w_install (param $count i32)
  (local $m i32) (local $mp i32) (local $g i32) (local $ep i32) (local $q i32) (local $nx i32) (local $live i32)
  (block $cd
    (loop $cl
      (br_if $cd (i32.ge_u (local.get $m) (local.get $count)))
      (call $w_in (local.get $m) (i32.add (global.get $NEXT5) (i32.mul (local.get $m) (i32.const 320))))
      (local.set $m (i32.add (local.get $m) (i32.const 1)))
      (br $cl)))
  (i32.store offset=640 (global.get $HEAD0) (local.get $count))  ;; n5
  (call $m_zero (global.get $ELEM5) (global.get $ELEM_BYTES))
  (local.set $m (i32.const 0))
  (block $ed
    (loop $el
      (br_if $ed (i32.ge_u (local.get $m) (local.get $count)))
      (local.set $mp (call $m_mol (local.get $m)))
      (i32.store offset=28 (local.get $mp) (i32.const 0))  ;; next: the last so far, or in no element
      (local.set $g (i32.load offset=8 (local.get $mp)))  ;; grp
      (if (i32.ge_s (local.get $g) (i32.const 0))
        (then
          (local.set $ep (call $m_elem (local.get $g)))
          (if (i32.eqz (i32.load offset=0 (local.get $ep)))  ;; alive
            (then
              (i32.store offset=0 (local.get $ep) (i32.const 1))  ;; alive
              (i32.store offset=4 (local.get $ep) (i32.const 1))  ;; count
              (i32.store offset=8 (local.get $ep) (local.get $m))  ;; first
              (local.set $live (i32.add (local.get $live) (i32.const 1))))
            (else
              (i32.store offset=4 (local.get $ep) (i32.add (i32.load offset=4 (local.get $ep)) (i32.const 1)))  ;; count
              ;; the member before this one is the chain's last: walk it from the element's first
              (local.set $q (i32.load offset=8 (local.get $ep)))  ;; first
              (block $wd
                (loop $wl
                  (local.set $nx (i32.load offset=28 (call $m_mol (local.get $q))))  ;; next
                  (br_if $wd (i32.eqz (local.get $nx)))
                  (local.set $q (i32.sub (local.get $nx) (i32.const 1)))
                  (br $wl)))
              (i32.store offset=28 (call $m_mol (local.get $q)) (i32.add (local.get $m) (i32.const 1)))))))  ;; next
      (local.set $m (i32.add (local.get $m) (i32.const 1)))
      (br $el)))
  (i32.store offset=820 (global.get $HEAD0) (local.get $live))  ;; live5
  (call $m_zero (global.get $DEG5) (global.get $IDX_BYTES)))

;; ---------------------------------------------------------------------------------------------
;; the bank

;; $w_find(x, y, z) -> i32: the bank's record in use under the address (x, y, z), or -1. All three of the
;; address's integers are compared, each whole.
(func $w_find (param $x i64) (param $y i64) (param $z i64) (result i32)
  (local $r i32) (local $rp i32)
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $r) (i32.const 256)))
      (local.set $rp (call $w_rec (local.get $r)))
      (if (i32.and
            (i32.and (i32.load offset=28 (local.get $rp))  ;; in use
              (i64.eq (i64.load offset=0 (local.get $rp)) (local.get $x)))
            (i32.and (i64.eq (i64.load offset=8 (local.get $rp)) (local.get $y))
              (i64.eq (i64.load offset=16 (local.get $rp)) (local.get $z))))
        (then (return (local.get $r))))
      (local.set $r (i32.add (local.get $r) (i32.const 1)))
      (br $l)))
  (i32.const -1))

;; $w_free() -> i32: the bank's lowest record not in use. A placement calls it only after code 5's test, which
;; leaves one; with none it executes unreachable.
(func $w_free (result i32)
  (local $r i32)
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $r) (i32.const 256)))
      (if (i32.eqz (i32.load offset=28 (call $w_rec (local.get $r)))) (then (return (local.get $r))))
      (local.set $r (i32.add (local.get $r) (i32.const 1)))
      (br $l)))
  (unreachable))

;; ---------------------------------------------------------------------------------------------
;; Amendment 26 item 5: the beginning

;; m_walk_begin(X, Y, Z) -> i32 (export): make the generator's record and stand the window at (X, Y, Z).
;; Refused with code 1 unless scene5 = 6, n5 = 1296, rule5 = 3, guard5 > 0.0, framed5 = 0, steps5 = 0 and
;; walk5 = 0, and with code 3 unless the address is in the interior. Otherwise, in this order: three frames
;; unframed, at whose third close the cells bear their elements; the frame set looking away and one frame, at
;; whose first step every element is handed up whole and every lone molecule alone, so that every molecule is
;; coarse, steps5 = 32 and closes5 = 4; the window put in order; the record taken; and the walk's state set.
;; Result: 1.
(func $m_walk_begin (export "m_walk_begin") (param $x i64) (param $y i64) (param $z i64) (result i32)
  (local $w i32) (local $n i32) (local $m i32) (local $c i32) (local $p i32) (local $l i32)
  (local $lo i64) (local $hi i64) (local $s f64)
  (local.set $w (global.get $WALK5))
  (if (i32.eqz
        (i32.and
          (i32.and
            (i32.and (i32.eq (i32.load offset=644 (global.get $HEAD0)) (i32.const 6))  ;; scene5
              (i32.eq (i32.load offset=640 (global.get $HEAD0)) (i32.const 1296)))  ;; n5
            (i32.and (i32.eq (i32.load offset=928 (global.get $HEAD0)) (i32.const 3))  ;; rule5
              (f64.gt (f64.load offset=936 (global.get $HEAD0)) (f64.const 0.0))))  ;; guard5
          (i32.and
            (i32.and (i32.eqz (i32.load offset=688 (global.get $HEAD0)))  ;; framed5
              (i64.eqz (i64.load offset=672 (global.get $HEAD0))))  ;; steps5
            (i32.eqz (i32.load offset=932 (global.get $HEAD0))))))  ;; walk5
    (then (return (call $w_refuse (i32.const 1)))))
  (if (i32.eqz (call $w_interior (local.get $x) (local.get $y) (local.get $z)))
    (then (return (call $w_refuse (i32.const 3)))))
  ;; the generator
  (drop (call $m_frame (i32.const 3)))
  (call $m_set_frame (f64.const 0.0) (f64.const 0.0) (f64.const 1.0e6)
    (f64.div (f64.load offset=648 (global.get $HEAD0)) (f64.const 12.0)))  ;; side5
  (drop (call $m_frame (i32.const 1)))
  ;; the window in order: every column gives its rows as they stand
  (call $w_sort)
  (local.set $n (i32.load offset=640 (global.get $HEAD0)))  ;; n5
  (local.set $p (global.get $NEXT5))
  (block $od
    (loop $ol
      (br_if $od (i32.ge_u (local.get $c) (i32.const 81)))
      (local.set $p (call $w_kept (local.get $c) (local.get $p)))
      (local.set $c (i32.add (local.get $c) (i32.const 1)))
      (br $ol)))
  (call $w_install (local.get $n))
  ;; the record: the rows as they stand; each column's first row and count (the order's start and cnt); each
  ;; cell's count of homes; cz, the oxygens' z added left to right from 0.0, over 1296.0
  (block $gd
    (loop $gl
      (br_if $gd (i32.ge_u (local.get $m) (local.get $n)))
      (call $w_out (local.get $m) (i32.add (global.get $GEN5) (i32.mul (local.get $m) (i32.const 320))))
      (local.set $s
        (f64.add (local.get $s)
          (f64.load offset=16 (i32.add (global.get $R5) (i32.mul (local.get $m) (i32.const 72))))))
      (local.set $m (i32.add (local.get $m) (i32.const 1)))
      (br $gl)))
  (local.set $c (i32.const 0))
  (block $fd
    (loop $fl
      (br_if $fd (i32.ge_u (local.get $c) (i32.const 81)))
      (i32.store (call $w_gfirst (local.get $c)) (i32.load (call $w_start (local.get $c))))
      (i32.store (call $w_gcount (local.get $c)) (i32.load (call $w_cnt (local.get $c))))
      (local.set $c (i32.add (local.get $c) (i32.const 1)))
      (br $fl)))
  (local.set $c (i32.const 0))
  (block $zd
    (loop $zl
      (br_if $zd (i32.ge_u (local.get $c) (i32.const 324)))
      (i32.store (call $w_gcell (local.get $c)) (i32.const 0))
      (local.set $c (i32.add (local.get $c) (i32.const 1)))
      (br $zl)))
  (local.set $m (i32.const 0))
  (block $hd
    (loop $hl
      (br_if $hd (i32.ge_u (local.get $m) (local.get $n)))
      (local.set $p (call $w_gcell (call $w_home (local.get $m))))
      (i32.store (local.get $p) (i32.add (i32.load (local.get $p)) (i32.const 1)))
      (local.set $m (i32.add (local.get $m) (i32.const 1)))
      (br $hl)))
  (i64.store offset=24 (local.get $w) (i64.load offset=680 (global.get $HEAD0)))  ;; gen_closes <- closes5
  (f64.store offset=32 (local.get $w) (f64.div (local.get $s) (f64.const 1296.0)))  ;; cz
  (i64.store offset=0 (local.get $w) (local.get $x))  ;; the focus
  (i64.store offset=8 (local.get $w) (local.get $y))
  (i64.store offset=16 (local.get $w) (local.get $z))
  ;; G_3 = 3888 = 1296 x 3, and G_(L + 1) = 27 G_L to G_27: each product three triplings, a tripling two
  ;; additions of two unsigned words with the carry of the low word into the high
  (local.set $lo (i64.const 3888))
  (local.set $hi (i64.const 0))
  (local.set $l (i32.const 3))
  (block $td
    (loop $tl
      (i64.store offset=96 (i32.add (local.get $w) (i32.shl (i32.sub (local.get $l) (i32.const 3)) (i32.const 4)))
        (local.get $lo))
      (i64.store offset=104 (i32.add (local.get $w) (i32.shl (i32.sub (local.get $l) (i32.const 3)) (i32.const 4)))
        (local.get $hi))
      (br_if $td (i32.ge_u (local.get $l) (i32.const 27)))
      (call $w_triple (local.get $lo) (local.get $hi))
      (call $w_triple)
      (call $w_triple)
      (local.set $hi)
      (local.set $lo)
      (local.set $l (i32.add (local.get $l) (i32.const 1)))
      (br $tl)))
  ;; the bank empty and every record open
  (local.set $c (i32.const 0))
  (block $bd
    (loop $bl
      (br_if $bd (i32.ge_u (local.get $c) (i32.const 256)))
      (i32.store offset=28 (call $w_rec (local.get $c)) (i32.const 0))  ;; in use
      (local.set $c (i32.add (local.get $c) (i32.const 1)))
      (br $bl)))
  (i32.store offset=80 (local.get $w) (i32.const 0))  ;; bank
  (i32.store offset=76 (local.get $w) (i32.const 256))  ;; cap
  (i32.store offset=72 (local.get $w) (i32.const 0))  ;; legs
  (f64.store offset=40 (local.get $w) (f64.const 0.0))  ;; walk_work
  (f64.store offset=48 (local.get $w) (f64.const 0.0))  ;; walk_jg x
  (f64.store offset=56 (local.get $w) (f64.const 0.0))  ;; walk_jg y
  (f64.store offset=64 (local.get $w) (f64.const 0.0))  ;; walk_jg z
  ;; the first leg starts clean: the record's making is not the walk's
  (f64.store offset=768 (global.get $HEAD0) (f64.const 0.0))  ;; work5
  (f64.store offset=944 (global.get $HEAD0) (f64.const 0.0))  ;; jg5x
  (f64.store offset=952 (global.get $HEAD0) (f64.const 0.0))  ;; jg5y
  (f64.store offset=960 (global.get $HEAD0) (f64.const 0.0))  ;; jg5z
  (f64.store offset=752 (global.get $HEAD0) (f64.const 0.0))  ;; epot5
  (i32.store offset=60 (global.get $HEAD0) (i32.const 0))  ;; ledger_count
  (i32.store offset=932 (global.get $HEAD0) (i32.const 1))  ;; walk5
  (i32.const 1))

;; $w_add(alo, ahi, blo, bhi) -> (lo, hi): two unsigned 128-bit numbers added, each two 64-bit words: the low
;; words add, and the high words add with 1 more when the low sum wrapped (it is then below either addend).
(func $w_add (param $alo i64) (param $ahi i64) (param $blo i64) (param $bhi i64) (result i64 i64)
  (local $lo i64)
  (local.set $lo (i64.add (local.get $alo) (local.get $blo)))
  (local.get $lo)
  (i64.add (i64.add (local.get $ahi) (local.get $bhi))
    (i64.extend_i32_u (i64.lt_u (local.get $lo) (local.get $alo)))))

;; $w_triple(lo, hi) -> (lo, hi): three times a 128-bit number: x + x, and that + x.
(func $w_triple (param $lo i64) (param $hi i64) (result i64 i64)
  (call $w_add
    (call $w_add (local.get $lo) (local.get $hi) (local.get $lo) (local.get $hi))
    (local.get $lo) (local.get $hi)))

;; ---------------------------------------------------------------------------------------------
;; Amendment 26 item 6: the frame on the fold

;; m_walk_look(ox, oy, cz, half) -> i32 (export): set the frame at (ox, oy) inside the focus's stack. Refused
;; with code 1 unless walk5 = 1, and with code 8 unless 0.0 <= ox < E, 0.0 <= oy < E and 0.0 < half <= side5 /
;; 12.0 each hold (a NaN holds none). Otherwise m_set_frame((rx E) + ox, (ry E) + oy, cz, half), rx and ry the
;; focus's X mod 9 and Y mod 9: the focus's stack stands in the column of its own address, so the frame's
;; centre in the window's coordinates is that column's corner and the offset. Result: 0.
(func $m_walk_look (export "m_walk_look") (param $ox f64) (param $oy f64) (param $cz f64) (param $half f64)
  (result i32)
  (local $L f64) (local $E f64)
  (if (i32.eqz (i32.load offset=932 (global.get $HEAD0))) (then (return (call $w_refuse (i32.const 1)))))  ;; walk5
  (local.set $L (f64.load offset=648 (global.get $HEAD0)))  ;; side5
  (local.set $E (f64.div (local.get $L) (f64.const 9.0)))
  (if (i32.eqz
        (i32.and
          (i32.and
            (i32.and (f64.ge (local.get $ox) (f64.const 0.0)) (f64.lt (local.get $ox) (local.get $E)))
            (i32.and (f64.ge (local.get $oy) (f64.const 0.0)) (f64.lt (local.get $oy) (local.get $E))))
          (i32.and (f64.gt (local.get $half) (f64.const 0.0))
            (f64.le (local.get $half) (f64.div (local.get $L) (f64.const 12.0))))))
    (then (return (call $w_refuse (i32.const 8)))))
  (call $m_set_frame
    (f64.add
      (f64.mul (f64.convert_i64_s (i64.rem_u (i64.load offset=0 (global.get $WALK5)) (i64.const 9))) (local.get $E))
      (local.get $ox))
    (f64.add
      (f64.mul (f64.convert_i64_s (i64.rem_u (i64.load offset=8 (global.get $WALK5)) (i64.const 9))) (local.get $E))
      (local.get $oy))
    (local.get $cz)
    (local.get $half))
  (i32.const 0))

;; m_walk_away() -> i32 (export): the frame looks away: fcz <- 1.0e6, and nothing else of it changes. Refused
;; with code 1 unless walk5 = 1. From the next step every molecule is handed up and comes to rest. Result: 0.
(func $m_walk_away (export "m_walk_away") (result i32)
  (if (i32.eqz (i32.load offset=932 (global.get $HEAD0))) (then (return (call $w_refuse (i32.const 1)))))  ;; walk5
  (f64.store offset=712 (global.get $HEAD0) (f64.const 1.0e6))  ;; fcz
  (i32.const 0))

;; ---------------------------------------------------------------------------------------------
;; Amendment 26 item 7: the placement

;; m_walk_place(X, Y, Z) -> i32 (export): stand the window at (X, Y, Z). Refused, by the first that applies:
;; code 1 unless walk5 = 1; code 2 unless steps5 = 8 closes5 (the last step closed a frame); code 3 unless the
;; address is in the interior; code 4 if a column that changes holds a molecule with coarse = 0, cprev = 0 or
;; DEG5 != 0 (it is not at rest); code 6 if a column that changes holds more than 32 molecules; code 5 if the
;; changing columns not their generated form number more than cap less the bank's count; code 7 if the new
;; window would hold more than N_MAX molecules. Otherwise:
;;   (a) columns ascending, each changing column not its generated form goes to the bank's lowest free record
;;       under its old stack's address, with closes5 and its molecules' rows in the window's order;
;;   (b) the new window is built in $NEXT5, columns ascending: a column that does not change gives its rows as
;;       they stand, in order; a changing column gives the rows of the bank's record of its new stack, which is
;;       then freed, or with no such record the record's rows of that column. No stack both leaves and arrives,
;;       so the lookup finds after (a) what code 7's count found before it. An arriving row's MOL5 is coarse 1,
;;       cprev 1, its own grp and cell, ins 0, afine 0, next 0, and its dwell advanced from the close it left at;
;;   (c) $w_install; (d) the leg closes: the walk's totals take work5 and jg5, legs + 1, and work5, jg5 and
;;       epot5 start again at 0.0; (e) the focus is the new address.
;; Result: the number of columns that changed. No coordinate of any molecule is rewritten.
(func $m_walk_place (export "m_walk_place") (param $x i64) (param $y i64) (param $z i64) (result i32)
  (local $w i32) (local $n i32) (local $c i32) (local $m i32) (local $k i32)
  (local $fx i64) (local $fy i64) (local $fz i64)
  (local $ox i64) (local $oy i64) (local $nx i64) (local $ny i64)
  (local $ch i32) (local $nchg i32) (local $tobank i32) (local $newn i32) (local $r i32) (local $rp i32)
  (local $p i32) (local $cnt i32) (local $src i32) (local $mp i32) (local $since i64)
  (local.set $w (global.get $WALK5))
  (if (i32.eqz (i32.load offset=932 (global.get $HEAD0))) (then (return (call $w_refuse (i32.const 1)))))  ;; walk5
  (if (i64.ne (i64.load offset=672 (global.get $HEAD0))  ;; steps5
        (i64.mul (i64.const 8) (i64.load offset=680 (global.get $HEAD0))))  ;; closes5
    (then (return (call $w_refuse (i32.const 2)))))
  (if (i32.eqz (call $w_interior (local.get $x) (local.get $y) (local.get $z)))
    (then (return (call $w_refuse (i32.const 3)))))
  (local.set $fx (i64.load offset=0 (local.get $w)))
  (local.set $fy (i64.load offset=8 (local.get $w)))
  (local.set $fz (i64.load offset=16 (local.get $w)))
  (call $w_sort)
  (local.set $n (i32.load offset=640 (global.get $HEAD0)))  ;; n5
  ;; a column changes when its stack under the new focus is not its stack under the old
  (block $cd
    (loop $cl
      (br_if $cd (i32.ge_u (local.get $c) (i32.const 81)))
      (call $w_stack (local.get $c) (local.get $fx) (local.get $fy))
      (local.set $oy)
      (local.set $ox)
      (call $w_stack (local.get $c) (local.get $x) (local.get $y))
      (local.set $ny)
      (local.set $nx)
      (local.set $ch
        (i32.or
          (i32.or (i64.ne (local.get $ox) (local.get $nx)) (i64.ne (local.get $oy) (local.get $ny)))
          (i64.ne (local.get $fz) (local.get $z))))
      (i32.store8 (call $w_chg (local.get $c)) (local.get $ch))
      (local.set $nchg (i32.add (local.get $nchg) (local.get $ch)))
      (local.set $c (i32.add (local.get $c) (i32.const 1)))
      (br $cl)))
  ;; code 4: every molecule of a column that changes is at rest
  (block $rd
    (loop $rl
      (br_if $rd (i32.ge_u (local.get $m) (local.get $n)))
      (if (i32.load8_u (call $w_chg (i32.load8_u (call $w_mcol (local.get $m)))))
        (then
          (local.set $mp (call $m_mol (local.get $m)))
          (if (i32.or
                (i32.or (i32.eqz (i32.load offset=0 (local.get $mp)))  ;; coarse
                  (i32.eqz (i32.load offset=4 (local.get $mp))))  ;; cprev
                (i32.ne (i32.load (i32.add (global.get $DEG5) (i32.shl (local.get $m) (i32.const 2))))
                  (i32.const 0)))
            (then (return (call $w_refuse (i32.const 4)))))))
      (local.set $m (i32.add (local.get $m) (i32.const 1)))
      (br $rl)))
  ;; code 6: a record holds 32 molecules
  (local.set $c (i32.const 0))
  (block $sd
    (loop $sl
      (br_if $sd (i32.ge_u (local.get $c) (i32.const 81)))
      (if (i32.and (i32.load8_u (call $w_chg (local.get $c)))
            (i32.gt_u (i32.load (call $w_cnt (local.get $c))) (i32.const 32)))
        (then (return (call $w_refuse (i32.const 6)))))
      (local.set $c (i32.add (local.get $c) (i32.const 1)))
      (br $sl)))
  ;; code 5: the changing columns not their generated form are the stacks the bank must take
  (local.set $c (i32.const 0))
  (block $gd
    (loop $gl
      (br_if $gd (i32.ge_u (local.get $c) (i32.const 81)))
      (if (i32.load8_u (call $w_chg (local.get $c)))
        (then
          (local.set $ch (call $w_isgen (local.get $c)))
          (i32.store8 (call $w_isg (local.get $c)) (local.get $ch))
          (local.set $tobank (i32.add (local.get $tobank) (i32.eqz (local.get $ch))))))
      (local.set $c (i32.add (local.get $c) (i32.const 1)))
      (br $gl)))
  (if (i32.gt_s (local.get $tobank)
        (i32.sub (i32.load offset=76 (local.get $w)) (i32.load offset=80 (local.get $w))))  ;; cap - bank
    (then (return (call $w_refuse (i32.const 5)))))
  ;; code 7: the new window's count: a changing column brings its new stack's record's members, or with no
  ;; record the generator's
  (local.set $c (i32.const 0))
  (block $nd
    (loop $nl
      (br_if $nd (i32.ge_u (local.get $c) (i32.const 81)))
      (if (i32.load8_u (call $w_chg (local.get $c)))
        (then
          (call $w_stack (local.get $c) (local.get $x) (local.get $y))
          (local.set $ny)
          (local.set $nx)
          (local.set $r (call $w_find (local.get $nx) (local.get $ny) (local.get $z)))
          (if (i32.ge_s (local.get $r) (i32.const 0))
            (then (local.set $newn (i32.add (local.get $newn) (i32.load offset=24 (call $w_rec (local.get $r))))))  ;; n
            (else (local.set $newn (i32.add (local.get $newn) (i32.load (call $w_gcount (local.get $c))))))))
        (else (local.set $newn (i32.add (local.get $newn) (i32.load (call $w_cnt (local.get $c)))))))
      (local.set $c (i32.add (local.get $c) (i32.const 1)))
      (br $nl)))
  (if (i32.gt_u (local.get $newn) (global.get $N_MAX)) (then (return (call $w_refuse (i32.const 7)))))
  ;; (a) the stacks that leave and differ from the record go to the bank
  (local.set $c (i32.const 0))
  (block $ad
    (loop $al
      (br_if $ad (i32.ge_u (local.get $c) (i32.const 81)))
      (if (i32.and (i32.load8_u (call $w_chg (local.get $c))) (i32.eqz (i32.load8_u (call $w_isg (local.get $c)))))
        (then
          (local.set $rp (call $w_rec (call $w_free)))
          (call $w_stack (local.get $c) (local.get $fx) (local.get $fy))
          (local.set $oy)
          (local.set $ox)
          (local.set $cnt (i32.load (call $w_cnt (local.get $c))))
          (i64.store offset=0 (local.get $rp) (local.get $ox))  ;; X
          (i64.store offset=8 (local.get $rp) (local.get $oy))  ;; Y
          (i64.store offset=16 (local.get $rp) (local.get $fz))  ;; Z
          (i32.store offset=24 (local.get $rp) (local.get $cnt))  ;; n
          (i32.store offset=28 (local.get $rp) (i32.const 1))  ;; in use
          (i64.store offset=32 (local.get $rp) (i64.load offset=680 (global.get $HEAD0)))  ;; closes5
          (drop (call $w_kept (local.get $c) (i32.add (local.get $rp) (i32.const 48))))
          (i32.store offset=80 (local.get $w) (i32.add (i32.load offset=80 (local.get $w)) (i32.const 1)))))  ;; bank
      (local.set $c (i32.add (local.get $c) (i32.const 1)))
      (br $al)))
  ;; (b) the new window, columns ascending
  (local.set $p (global.get $NEXT5))
  (local.set $c (i32.const 0))
  (block $bd
    (loop $bl
      (br_if $bd (i32.ge_u (local.get $c) (i32.const 81)))
      (if (i32.eqz (i32.load8_u (call $w_chg (local.get $c))))
        (then (local.set $p (call $w_kept (local.get $c) (local.get $p))))
        (else
          ;; the bank's record of the column's new stack, looked up now that (a) has written the bank
          (call $w_stack (local.get $c) (local.get $x) (local.get $y))
          (local.set $ny)
          (local.set $nx)
          (local.set $r (call $w_find (local.get $nx) (local.get $ny) (local.get $z)))
          (if (i32.ge_s (local.get $r) (i32.const 0))
            (then
              ;; the stack was here before: its rows as it left, and its record free again
              (local.set $rp (call $w_rec (local.get $r)))
              (local.set $cnt (i32.load offset=24 (local.get $rp)))  ;; n
              (local.set $src (i32.add (local.get $rp) (i32.const 48)))
              (local.set $since (i64.load offset=32 (local.get $rp)))  ;; closes
              (i32.store offset=28 (local.get $rp) (i32.const 0))  ;; in use
              (i32.store offset=80 (local.get $w) (i32.sub (i32.load offset=80 (local.get $w)) (i32.const 1))))  ;; bank
            (else
              ;; never refined: the record makes it
              (local.set $cnt (i32.load (call $w_gcount (local.get $c))))
              (local.set $src
                (i32.add (global.get $GEN5) (i32.mul (i32.load (call $w_gfirst (local.get $c))) (i32.const 320))))
              (local.set $since (i64.load offset=24 (local.get $w)))))  ;; gen_closes
          (local.set $k (i32.const 0))
          (block $kd
            (loop $kl
              (br_if $kd (i32.ge_u (local.get $k) (local.get $cnt)))
              (call $m_copy (local.get $p) (i32.add (local.get $src) (i32.mul (local.get $k) (i32.const 320)))
                (i32.const 320))
              (i32.store offset=288 (local.get $p) (i32.const 1))  ;; coarse
              (i32.store offset=292 (local.get $p) (i32.const 1))  ;; cprev
              (i32.store offset=300 (local.get $p) (i32.const 0))  ;; ins
              (i32.store offset=308 (local.get $p)
                (call $w_adv (i32.load offset=308 (local.get $p)) (local.get $since)))  ;; dwell
              (i32.store offset=312 (local.get $p) (i32.const 0))  ;; afine
              (i32.store offset=316 (local.get $p) (i32.const 0))  ;; next
              (local.set $p (i32.add (local.get $p) (i32.const 320)))
              (local.set $k (i32.add (local.get $k) (i32.const 1)))
              (br $kl)))))
      (local.set $c (i32.add (local.get $c) (i32.const 1)))
      (br $bl)))
  ;; (c) the window, its elements and DEG5
  (call $w_install (local.get $newn))
  ;; (d) the leg closes
  (f64.store offset=40 (local.get $w)
    (f64.add (f64.load offset=40 (local.get $w)) (f64.load offset=768 (global.get $HEAD0))))  ;; walk_work + work5
  (f64.store offset=48 (local.get $w)
    (f64.add (f64.load offset=48 (local.get $w)) (f64.load offset=944 (global.get $HEAD0))))  ;; walk_jg x + jg5x
  (f64.store offset=56 (local.get $w)
    (f64.add (f64.load offset=56 (local.get $w)) (f64.load offset=952 (global.get $HEAD0))))  ;; y
  (f64.store offset=64 (local.get $w)
    (f64.add (f64.load offset=64 (local.get $w)) (f64.load offset=960 (global.get $HEAD0))))  ;; z
  (i32.store offset=72 (local.get $w) (i32.add (i32.load offset=72 (local.get $w)) (i32.const 1)))  ;; legs
  (f64.store offset=768 (global.get $HEAD0) (f64.const 0.0))  ;; work5
  (f64.store offset=944 (global.get $HEAD0) (f64.const 0.0))  ;; jg5x
  (f64.store offset=952 (global.get $HEAD0) (f64.const 0.0))  ;; jg5y
  (f64.store offset=960 (global.get $HEAD0) (f64.const 0.0))  ;; jg5z
  (f64.store offset=752 (global.get $HEAD0) (f64.const 0.0))  ;; epot5
  ;; (e) the focus
  (i64.store offset=0 (local.get $w) (local.get $x))
  (i64.store offset=8 (local.get $w) (local.get $y))
  (i64.store offset=16 (local.get $w) (local.get $z))
  (local.get $nchg))

;; ---------------------------------------------------------------------------------------------
;; Amendment 26 item 8: the bank's cap

;; m_walk_cap(k) -> i32 (export): cap <- k, the bank's records open to a placement. Refused with code 1 unless
;; walk5 = 1, and with code 9 unless 1 <= k <= 256 and k is at least the bank's count. Result: 0.
(func $m_walk_cap (export "m_walk_cap") (param $k i32) (result i32)
  (if (i32.eqz (i32.load offset=932 (global.get $HEAD0))) (then (return (call $w_refuse (i32.const 1)))))  ;; walk5
  (if (i32.or
        (i32.or (i32.lt_s (local.get $k) (i32.const 1)) (i32.gt_s (local.get $k) (i32.const 256)))
        (i32.lt_s (local.get $k) (i32.load offset=80 (global.get $WALK5))))  ;; bank
    (then (return (call $w_refuse (i32.const 9)))))
  (i32.store offset=76 (global.get $WALK5) (local.get $k))  ;; cap
  (i32.const 0))

;; ---------------------------------------------------------------------------------------------
;; Amendment 26 item 9: the counts

;; $w_pow3(k) -> i64: 3^k, k from 0 to 26.
(func $w_pow3 (param $k i32) (result i64)
  (local $p i64)
  (local.set $p (i64.const 1))
  (block $d
    (loop $l
      (br_if $d (i32.eqz (local.get $k)))
      (local.set $p (i64.mul (local.get $p) (i64.const 3)))
      (local.set $k (i32.sub (local.get $k) (i32.const 1)))
      (br $l)))
  (local.get $p))

;; m_walk_count(L, j, w) -> i64 (export): the count of a composite, exact, as two unsigned 64-bit words: w = 0
;; the low word, w = 1 the high. Refused (result 0) with code 1 unless walk5 = 1, and with code 9 unless w is 0
;; or 1 and (L = 1 and 0 <= j < 36) or (2 <= L <= 26 and 0 <= j < 27) or (L = 27 and j = 0).
;;   L = 1: cell j = (iz 3 + sy) 3 + sx of the focus's slab: the window's molecules whose home is the cell
;;     (iz 9 + b) 9 + a, with (a, b) the column of the slab's stack (sx, sy).
;;   2 <= L <= 26: child j = (jz 3 + jy) 3 + jx of the focus's ancestor at level L + 1: the composite of level
;;     L with index (3 ax + jx, 3 ay + jy, 3 az + jz), a = (FX div 3^L, FY div 3^L, FZ div 3^(L - 1)); its stacks
;;     are 3^(L - 1) across in X and in Y and 3^(L - 2) layers.
;;   L = 27: the cube.
;; A composite's count is gen + sum (n - g) over the bank's records and the window's 81 columns whose stack is
;; inside it: n a record's members or a column's molecules now, g the record's count of that column, gen G_L for
;; L >= 3 and for L = 2 the record's counts of the slab's nine columns. The differences add in one signed word;
;; the sum with gen carries or borrows across the two words.
(func $m_walk_count (export "m_walk_count") (param $l i32) (param $j i32) (param $wd i32) (result i64)
  (local $w i32) (local $n i32) (local $m i32) (local $c i32) (local $r i32) (local $rp i32) (local $cell i32)
  (local $fx i64) (local $fy i64) (local $fz i64)
  (local $ww i64) (local $wz i64)
  (local $lox i64) (local $loy i64) (local $loz i64) (local $hix i64) (local $hiy i64) (local $hiz i64)
  (local $sx i64) (local $sy i64) (local $glo i64) (local $ghi i64) (local $d i64) (local $lo i64) (local $k i64)
  (local.set $w (global.get $WALK5))
  (if (i32.eqz (i32.load offset=932 (global.get $HEAD0)))  ;; walk5
    (then (drop (call $w_refuse (i32.const 1))) (return (i64.const 0))))
  (if (i32.eqz
        (i32.and (i32.lt_u (local.get $wd) (i32.const 2))
          (i32.or
            (i32.or
              (i32.and (i32.eq (local.get $l) (i32.const 1)) (i32.lt_u (local.get $j) (i32.const 36)))
              (i32.and
                (i32.and (i32.ge_s (local.get $l) (i32.const 2)) (i32.le_s (local.get $l) (i32.const 26)))
                (i32.lt_u (local.get $j) (i32.const 27))))
            (i32.and (i32.eq (local.get $l) (i32.const 27)) (i32.eqz (local.get $j))))))
    (then (drop (call $w_refuse (i32.const 9))) (return (i64.const 0))))
  (local.set $fx (i64.load offset=0 (local.get $w)))
  (local.set $fy (i64.load offset=8 (local.get $w)))
  (local.set $fz (i64.load offset=16 (local.get $w)))
  (local.set $n (i32.load offset=640 (global.get $HEAD0)))  ;; n5
  (if (i32.eq (local.get $l) (i32.const 1))
    (then
      ;; a cell of the focus's slab: the stack (3 (FX div 3) + sx, 3 (FY div 3) + sy) stands in column (a, b)
      (local.set $cell
        (i32.add
          (i32.mul
            (i32.add (i32.mul (i32.div_u (local.get $j) (i32.const 9)) (i32.const 9))
              (i32.wrap_i64
                (i64.rem_u
                  (i64.add (i64.mul (i64.const 3) (i64.div_u (local.get $fy) (i64.const 3)))
                    (i64.extend_i32_u (i32.rem_u (i32.div_u (local.get $j) (i32.const 3)) (i32.const 3))))
                  (i64.const 9))))
            (i32.const 9))
          (i32.wrap_i64
            (i64.rem_u
              (i64.add (i64.mul (i64.const 3) (i64.div_u (local.get $fx) (i64.const 3)))
                (i64.extend_i32_u (i32.rem_u (local.get $j) (i32.const 3))))
              (i64.const 9)))))
      (block $md
        (loop $ml
          (br_if $md (i32.ge_u (local.get $m) (local.get $n)))
          (if (i32.eq (call $w_home (local.get $m)) (local.get $cell))
            (then (local.set $k (i64.add (local.get $k) (i64.const 1)))))
          (local.set $m (i32.add (local.get $m) (i32.const 1)))
          (br $ml)))
      (return (select (i64.const 0) (local.get $k) (local.get $wd)))))
  ;; the composite's stacks: lo <= (X, Y, Z) < hi
  (if (i32.eq (local.get $l) (i32.const 27))
    (then
      (local.set $hix (i64.const 2541865828329))  ;; 3^26
      (local.set $hiy (i64.const 2541865828329))
      (local.set $hiz (i64.const 847288609443)))  ;; 3^25
    (else
      (local.set $ww (call $w_pow3 (i32.sub (local.get $l) (i32.const 1))))
      (local.set $wz (call $w_pow3 (i32.sub (local.get $l) (i32.const 2))))
      (local.set $lox
        (i64.mul (local.get $ww)
          (i64.add (i64.mul (i64.const 3) (i64.div_u (local.get $fx) (i64.mul (local.get $ww) (i64.const 3))))
            (i64.extend_i32_u (i32.rem_u (local.get $j) (i32.const 3))))))
      (local.set $loy
        (i64.mul (local.get $ww)
          (i64.add (i64.mul (i64.const 3) (i64.div_u (local.get $fy) (i64.mul (local.get $ww) (i64.const 3))))
            (i64.extend_i32_u (i32.rem_u (i32.div_u (local.get $j) (i32.const 3)) (i32.const 3))))))
      (local.set $loz
        (i64.mul (local.get $wz)
          (i64.add (i64.mul (i64.const 3) (i64.div_u (local.get $fz) (i64.mul (local.get $wz) (i64.const 3))))
            (i64.extend_i32_u (i32.div_u (local.get $j) (i32.const 9))))))
      (local.set $hix (i64.add (local.get $lox) (local.get $ww)))
      (local.set $hiy (i64.add (local.get $loy) (local.get $ww)))
      (local.set $hiz (i64.add (local.get $loz) (local.get $wz)))))
  ;; gen
  (if (i32.ge_s (local.get $l) (i32.const 3))
    (then
      (local.set $glo
        (i64.load offset=96 (i32.add (local.get $w) (i32.shl (i32.sub (local.get $l) (i32.const 3)) (i32.const 4)))))
      (local.set $ghi
        (i64.load offset=104 (i32.add (local.get $w) (i32.shl (i32.sub (local.get $l) (i32.const 3)) (i32.const 4))))))
    (else
      ;; a slab: the record's counts of its nine columns, sy then sx ascending
      (local.set $c (i32.const 0))
      (block $qd
        (loop $ql
          (br_if $qd (i32.ge_u (local.get $c) (i32.const 9)))
          (local.set $glo
            (i64.add (local.get $glo)
              (i64.extend_i32_u
                (i32.load
                  (call $w_gcount
                    (call $w_colof
                      (i64.add (local.get $lox) (i64.extend_i32_u (i32.rem_u (local.get $c) (i32.const 3))))
                      (i64.add (local.get $loy) (i64.extend_i32_u (i32.div_u (local.get $c) (i32.const 3))))))))))
          (local.set $c (i32.add (local.get $c) (i32.const 1)))
          (br $ql)))))
  ;; what the bank's records inside the composite differ by
  (block $rd
    (loop $rl
      (br_if $rd (i32.ge_u (local.get $r) (i32.const 256)))
      (local.set $rp (call $w_rec (local.get $r)))
      (if (i32.load offset=28 (local.get $rp))  ;; in use
        (then
          (local.set $sx (i64.load offset=0 (local.get $rp)))
          (local.set $sy (i64.load offset=8 (local.get $rp)))
          (if (i32.and
                (i32.and
                  (i32.and (i64.ge_s (local.get $sx) (local.get $lox)) (i64.lt_s (local.get $sx) (local.get $hix)))
                  (i32.and (i64.ge_s (local.get $sy) (local.get $loy)) (i64.lt_s (local.get $sy) (local.get $hiy))))
                (i32.and (i64.ge_s (i64.load offset=16 (local.get $rp)) (local.get $loz))
                  (i64.lt_s (i64.load offset=16 (local.get $rp)) (local.get $hiz))))
            (then
              (local.set $d
                (i64.add (local.get $d)
                  (i64.extend_i32_s
                    (i32.sub (i32.load offset=24 (local.get $rp))  ;; n
                      (i32.load (call $w_gcount (call $w_colof (local.get $sx) (local.get $sy))))))))))))
      (local.set $r (i32.add (local.get $r) (i32.const 1)))
      (br $rl)))
  ;; what the window's columns inside the composite differ by
  (call $w_cols)
  (local.set $c (i32.const 0))
  (block $cd
    (loop $cl
      (br_if $cd (i32.ge_u (local.get $c) (i32.const 81)))
      (call $w_stack (local.get $c) (local.get $fx) (local.get $fy))
      (local.set $sy)
      (local.set $sx)
      (if (i32.and
            (i32.and
              (i32.and (i64.ge_s (local.get $sx) (local.get $lox)) (i64.lt_s (local.get $sx) (local.get $hix)))
              (i32.and (i64.ge_s (local.get $sy) (local.get $loy)) (i64.lt_s (local.get $sy) (local.get $hiy))))
            (i32.and (i64.ge_s (local.get $fz) (local.get $loz)) (i64.lt_s (local.get $fz) (local.get $hiz))))
        (then
          (local.set $d
            (i64.add (local.get $d)
              (i64.extend_i32_s
                (i32.sub (i32.load (call $w_cnt (local.get $c))) (i32.load (call $w_gcount (local.get $c)))))))))
      (local.set $c (i32.add (local.get $c) (i32.const 1)))
      (br $cl)))
  ;; gen + d over two words: d's sign fills its high word; the low words add; the high takes the carry
  (local.set $lo (i64.add (local.get $glo) (local.get $d)))
  (if (result i64) (local.get $wd)
    (then
      (i64.add
        (i64.add (local.get $ghi) (i64.shr_s (local.get $d) (i64.const 63)))
        (i64.extend_i32_u (i64.lt_u (local.get $lo) (local.get $glo)))))
    (else (local.get $lo))))

;; ---------------------------------------------------------------------------------------------
;; Amendment 26 item 10: the readings

;; m_walk_digest() -> i64 (export): FNV-1a 64 over, molecule by molecule below n5, its 72 bytes of R5, of V5, of
;; RELV5, of F5 and its coarse, cprev, grp, cell and dwell (five i32). It reads with or without a walk.
(func $m_walk_digest (export "m_walk_digest") (result i64)
  (local $n i32) (local $m i32) (local $o i32) (local $mp i32) (local $h i64)
  (local.set $n (i32.load offset=640 (global.get $HEAD0)))  ;; n5
  (local.set $h (i64.const 0xcbf29ce484222325))
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $m) (local.get $n)))
      (local.set $o (i32.mul (local.get $m) (i32.const 72)))
      (local.set $mp (call $m_mol (local.get $m)))
      (local.set $h (call $m_fnv_on (local.get $h) (i32.add (global.get $R5) (local.get $o)) (i32.const 72)))
      (local.set $h (call $m_fnv_on (local.get $h) (i32.add (global.get $V5) (local.get $o)) (i32.const 72)))
      (local.set $h (call $m_fnv_on (local.get $h) (i32.add (global.get $RELV5) (local.get $o)) (i32.const 72)))
      (local.set $h (call $m_fnv_on (local.get $h) (i32.add (global.get $F5) (local.get $o)) (i32.const 72)))
      (local.set $h (call $m_fnv_on (local.get $h) (local.get $mp) (i32.const 12)))  ;; coarse, cprev, grp
      (local.set $h (call $m_fnv_on (local.get $h) (i32.add (local.get $mp) (i32.const 16)) (i32.const 8)))  ;; cell, dwell
      (local.set $m (i32.add (local.get $m) (i32.const 1)))
      (br $l)))
  (local.get $h))

;; m_walk_bank() -> i32 (export): the bank's records in use; 0 with no walk begun.
(func $m_walk_bank (export "m_walk_bank") (result i32)
  (if (result i32) (i32.load offset=932 (global.get $HEAD0))  ;; walk5
    (then (i32.load offset=80 (global.get $WALK5)))  ;; bank
    (else (i32.const 0))))

;; m_walk_bank_digest() -> i64 (export): the sum, wrapping, over the records in use of FNV-1a 64 over the
;; record's X, Y, Z and n and, member by member, the row's first 288 bytes, its grp, its cell and its dwell
;; advanced from the close it left at to now, as i32. A sum, so that it does not depend on which record a stack
;; took. 0 with no walk begun.
(func $m_walk_bank_digest (export "m_walk_bank_digest") (result i64)
  (local $r i32) (local $rp i32) (local $k i32) (local $cnt i32) (local $row i32) (local $h i64) (local $sum i64)
  (if (i32.eqz (i32.load offset=932 (global.get $HEAD0))) (then (return (i64.const 0))))  ;; walk5
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $r) (i32.const 256)))
      (local.set $rp (call $w_rec (local.get $r)))
      (if (i32.load offset=28 (local.get $rp))  ;; in use
        (then
          (local.set $h (call $m_fnv (local.get $rp) (i32.const 28)))  ;; X, Y, Z, n
          (local.set $cnt (i32.load offset=24 (local.get $rp)))
          (local.set $k (i32.const 0))
          (block $kd
            (loop $kl
              (br_if $kd (i32.ge_u (local.get $k) (local.get $cnt)))
              (local.set $row (i32.add (i32.add (local.get $rp) (i32.const 48)) (i32.mul (local.get $k) (i32.const 320))))
              (local.set $h (call $m_fnv_on (local.get $h) (local.get $row) (i32.const 288)))
              (local.set $h (call $m_fnv_on (local.get $h) (i32.add (local.get $row) (i32.const 296)) (i32.const 4)))  ;; grp
              (local.set $h (call $m_fnv_on (local.get $h) (i32.add (local.get $row) (i32.const 304)) (i32.const 4)))  ;; cell
              (i32.store offset=92 (global.get $WALK5)
                (call $w_adv (i32.load offset=308 (local.get $row)) (i64.load offset=32 (local.get $rp))))
              (local.set $h (call $m_fnv_on (local.get $h) (i32.add (global.get $WALK5) (i32.const 92)) (i32.const 4)))
              (local.set $k (i32.add (local.get $k) (i32.const 1)))
              (br $kl)))
          (local.set $sum (i64.add (local.get $sum) (local.get $h)))))
      (local.set $r (i32.add (local.get $r) (i32.const 1)))
      (br $l)))
  (local.get $sum))

;; m_walk_touched() -> i32 (export): the window's columns that are not their generated form; 0 with no walk
;; begun. Writes the scratch alone.
(func $m_walk_touched (export "m_walk_touched") (result i32)
  (local $c i32) (local $t i32)
  (if (i32.eqz (i32.load offset=932 (global.get $HEAD0))) (then (return (i32.const 0))))  ;; walk5
  (call $w_sort)
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $c) (i32.const 81)))
      (local.set $t (i32.add (local.get $t) (i32.eqz (call $w_isgen (local.get $c)))))
      (local.set $c (i32.add (local.get $c) (i32.const 1)))
      (br $l)))
  (local.get $t))

;; m_walk_span(k) -> f64 (export), k 0 for x and 1 for y: the extent of the matter in play when each molecule
;; is placed by its stack's address. Over the molecules with coarse = 0 or DEG5 != 0 (fine, or a pair term taken
;; at the last pass): u = o - (side5 floor(o / side5)) is the oxygen's coordinate folded as $m_close folds it,
;; a = trunc(u / E) held to 0 to 8 the column index $m_close takes from it, d = d(a, F) that column's offset
;; from the focus, and p = (d E) + (u - (a E)) the oxygen's place measured from the focus's column. Result: the
;; greatest p less the least; 0.0 with no such molecule, for any other k, and with no walk begun. With
;; span + R_MOL < 9 E no pair of those molecules is in reach of one another across the window's seam.
(func $m_walk_span (export "m_walk_span") (param $k i32) (result f64)
  (local $n i32) (local $m i32) (local $a i32) (local $any i32)
  (local $L f64) (local $E f64) (local $o f64) (local $u f64) (local $p f64) (local $lo f64) (local $hi f64)
  (local $f i64)
  (if (i32.eqz (i32.load offset=932 (global.get $HEAD0))) (then (return (f64.const 0.0))))  ;; walk5
  (if (i32.ge_u (local.get $k) (i32.const 2)) (then (return (f64.const 0.0))))
  (local.set $n (i32.load offset=640 (global.get $HEAD0)))  ;; n5
  (local.set $L (f64.load offset=648 (global.get $HEAD0)))  ;; side5
  (local.set $E (f64.div (local.get $L) (f64.const 9.0)))
  (local.set $f (i64.load (i32.add (global.get $WALK5) (i32.shl (local.get $k) (i32.const 3)))))  ;; fx or fy
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $m) (local.get $n)))
      (if (i32.or
            (i32.eqz (i32.load offset=0 (call $m_mol (local.get $m))))  ;; coarse
            (i32.ne (i32.load (i32.add (global.get $DEG5) (i32.shl (local.get $m) (i32.const 2)))) (i32.const 0)))
        (then
          (local.set $o
            (f64.load
              (i32.add (i32.add (global.get $R5) (i32.mul (local.get $m) (i32.const 72)))
                (i32.shl (local.get $k) (i32.const 3)))))
          (local.set $u
            (f64.sub (local.get $o) (f64.mul (local.get $L) (f64.floor (f64.div (local.get $o) (local.get $L))))))
          (local.set $a (i32.trunc_f64_s (f64.div (local.get $u) (local.get $E))))
          (if (i32.lt_s (local.get $a) (i32.const 0)) (then (local.set $a (i32.const 0))))
          (if (i32.gt_s (local.get $a) (i32.const 8)) (then (local.set $a (i32.const 8))))
          (local.set $p
            (f64.add
              (f64.mul (f64.convert_i64_s (call $w_off (local.get $a) (local.get $f))) (local.get $E))
              (f64.sub (local.get $u) (f64.mul (f64.convert_i32_s (local.get $a)) (local.get $E)))))
          (if (local.get $any)
            (then
              (if (f64.lt (local.get $p) (local.get $lo)) (then (local.set $lo (local.get $p))))
              (if (f64.gt (local.get $p) (local.get $hi)) (then (local.set $hi (local.get $p)))))
            (else
              (local.set $lo (local.get $p))
              (local.set $hi (local.get $p))
              (local.set $any (i32.const 1))))))
      (local.set $m (i32.add (local.get $m) (i32.const 1)))
      (br $l)))
  (if (result f64) (local.get $any)
    (then (f64.sub (local.get $hi) (local.get $lo)))
    (else (f64.const 0.0))))

;; m_walk_addr(c) -> i64 (export): the focus's X, Y, Z for c = 0, 1, 2; 0 for any other and with no walk begun.
(func $m_walk_addr (export "m_walk_addr") (param $c i32) (result i64)
  (if (result i64)
    (i32.and (i32.load offset=932 (global.get $HEAD0)) (i32.lt_u (local.get $c) (i32.const 3)))  ;; walk5
    (then (i64.load (i32.add (global.get $WALK5) (i32.shl (local.get $c) (i32.const 3)))))
    (else (i64.const 0))))

;; m_walk_legs() -> i32 (export): the placements made; 0 with no walk begun.
(func $m_walk_legs (export "m_walk_legs") (result i32)
  (if (result i32) (i32.load offset=932 (global.get $HEAD0))  ;; walk5
    (then (i32.load offset=72 (global.get $WALK5)))  ;; legs
    (else (i32.const 0))))

;; m_walk_work() -> f64 (export): the walk's total of the closed legs' work5, kJ/mol; 0.0 with no walk begun.
(func $m_walk_work (export "m_walk_work") (result f64)
  (if (result f64) (i32.load offset=932 (global.get $HEAD0))  ;; walk5
    (then (f64.load offset=40 (global.get $WALK5)))  ;; walk_work
    (else (f64.const 0.0))))

;; m_walk_ground(c) -> f64 (export): the walk's total of the closed legs' jg5 on axis c = 0, 1, 2; 0.0 for any
;; other and with no walk begun.
(func $m_walk_ground (export "m_walk_ground") (param $c i32) (result f64)
  (if (result f64)
    (i32.and (i32.load offset=932 (global.get $HEAD0)) (i32.lt_u (local.get $c) (i32.const 3)))  ;; walk5
    (then (f64.load offset=48 (i32.add (global.get $WALK5) (i32.shl (local.get $c) (i32.const 3)))))  ;; walk_jg
    (else (f64.const 0.0))))

;; m_walk_cz() -> f64 (export): the mean z of the record's oxygens, angstrom; 0.0 with no walk begun.
(func $m_walk_cz (export "m_walk_cz") (result f64)
  (if (result f64) (i32.load offset=932 (global.get $HEAD0))  ;; walk5
    (then (f64.load offset=32 (global.get $WALK5)))  ;; cz
    (else (f64.const 0.0))))

;; m_walk_refusals() -> i32 (export): wrefusals, the walk's refusals since the module was instantiated.
(func $m_walk_refusals (export "m_walk_refusals") (result i32)
  (i32.load offset=84 (global.get $WALK5)))

;; m_walk_why() -> i32 (export): the last refusal's code; 0 with none.
(func $m_walk_why (export "m_walk_why") (result i32)
  (i32.load offset=88 (global.get $WALK5)))
