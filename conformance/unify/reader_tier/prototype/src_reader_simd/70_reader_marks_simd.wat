;; =====================================================================
;; 70_reader_marks_simd.wat
;;
;; WHAT IT IS
;;   The reader's marks: the sites of one tier, heaviest first, written
;;   as 52-byte marks, each a sphere (kind 7) with its kind in the record.
;;   The tag is the site's index plus one, so a tag of 0 is no site.
;; WHY IT EXISTS
;;   A page has room for 2,048 marks and a tier-0 field has up to
;;   157,464 sites. The family's field marks stop at the first 2,048 in
;;   raster order and leave the kind to a style table a page must fill.
;; LADDER AND STRAIGHT LINE
;;   Step 2: what a reader at tier j holds is the 27-to-1 view.
;; LEAN
;;   Tiers.closed_comp; RelationalEndToEnd.relational_closure_witness.
;; SPEC
;;   engine/kernel/SPEC_READER.md section 6.
;; REFEREE
;;   engine/kernel/reader_ref.mjs, written from the SPEC alone.
;; MEMORY IT OWNS
;;   [0x302000, 0x30a010): the rank heap, 2,049 entries of 16 bytes
;;   (2,048 kept and the one being weighed). Header word 16: the count
;;   of sites above the floor at the last call.
;; CALLS
;;   00: $sqnorm   50: $marks_begin $put52 $marks_end   60: $rd_tier
;; EXPORTS
;;   rd_marks
;; CERTIFIED
;;   engine/kernel/READER_RESULTS.md.
;; THE CONTRACT A REVIEWER MUST NOT BREAK
;;   The order is by weight, heaviest first, and by site where weights
;;   are equal. No field, view or clock changes. A view is drawn as it
;;   was last taken: rd_view, rd_sync or rd_defect takes it.
;; CONSTANTS
;;   Colours are bytes R, G, B, A in that order in memory:
;;   copy 0 38 bd f8, copy 1 f5 9e 0b, copy 2 34 d3 99, price f4 3f 5e.
;;   The floor 1e-8 is the family's.
;; =====================================================================

(func $rd_entry (param $i i32) (result i32)
  (i32.add (global.get $RDHEAP) (i32.shl (local.get $i) (i32.const 4))))

;; 1 when the entry at a ranks after the entry at b: it is lighter, or
;; as heavy and at the later site.
(func $rd_after (param $a i32) (param $b i32) (result i32)
  (local $wa f64)
  (local $wb f64)
  (local.set $wa (f64.load (local.get $a)))
  (local.set $wb (f64.load (local.get $b)))
  (i32.or
    (f64.lt (local.get $wa) (local.get $wb))
    (i32.and
      (f64.eq (local.get $wa) (local.get $wb))
      (i32.gt_u
        (i32.load offset=8 (local.get $a))
        (i32.load offset=8 (local.get $b))))))

(func $rd_swap (param $a i32) (param $b i32)
  (local $v v128)
  (local.set $v (v128.load (local.get $a)))
  (v128.store (local.get $a) (v128.load (local.get $b)))
  (v128.store (local.get $b) (local.get $v)))

;; The heap keeps at its root the entry that ranks last.
(func $rd_sift (param $i i32) (param $n i32)
  (local $c i32)
  (local $r i32)
  (block $done
    (loop $again
      (local.set $c (i32.add (i32.shl (local.get $i) (i32.const 1)) (i32.const 1)))
      (br_if $done (i32.ge_u (local.get $c) (local.get $n)))
      (local.set $r (i32.add (local.get $c) (i32.const 1)))
      (if (i32.lt_u (local.get $r) (local.get $n))
        (then
          (if (call $rd_after (call $rd_entry (local.get $r)) (call $rd_entry (local.get $c)))
            (then (local.set $c (local.get $r))))))
      (br_if $done
        (i32.eqz
          (call $rd_after (call $rd_entry (local.get $c)) (call $rd_entry (local.get $i)))))
      (call $rd_swap (call $rd_entry (local.get $i)) (call $rd_entry (local.get $c)))
      (local.set $i (local.get $c))
      (br $again))))

(func $rd_rise (param $i i32)
  (local $p i32)
  (block $done
    (loop $again
      (br_if $done (i32.eqz (local.get $i)))
      (local.set $p (i32.shr_u (i32.sub (local.get $i) (i32.const 1)) (i32.const 1)))
      (br_if $done
        (i32.eqz
          (call $rd_after (call $rd_entry (local.get $i)) (call $rd_entry (local.get $p)))))
      (call $rd_swap (call $rd_entry (local.get $i)) (call $rd_entry (local.get $p)))
      (local.set $i (local.get $p))
      (br $again))))

;; The weight of one copy at p: up and down squared, up first.
(func $rd_copy (param $p i32) (result f64)
  (f64.add
    (call $sqnorm (v128.load (local.get $p)))
    (call $sqnorm (v128.load offset=48 (local.get $p)))))

;; Six doubles at p, summed left to right.
(func $rd_six (param $p i32) (result f64)
  (f64.add
    (f64.add
      (f64.add
        (f64.add
          (f64.add
            (f64.load (local.get $p))
            (f64.load offset=8 (local.get $p)))
          (f64.load offset=16 (local.get $p)))
        (f64.load offset=24 (local.get $p)))
      (f64.load offset=32 (local.get $p)))
    (f64.load offset=40 (local.get $p))))

;; The marks of tier j, heaviest first.
;;   what 0: the tier's own field, weight its density.
;;   what 1: the tier's view, weight the density it keeps.
;;   what 2: the price of the view, weight what the view lost.
;; Returns the count written; 0 for a tier or a what that does not exist.
;; A cap of 0 writes nothing and still counts the sites above the floor.
(func (export "rd_marks")
  (param $cap i32) (param $j i32) (param $what i32) (param $scale f64)
  (result i32)
  (local $t i32)
  (local $l i32)
  (local $v i32)
  (local $base i32)
  (local $stride i32)
  (local $p i32)
  (local $s i32)
  (local $n i32)
  (local $e i32)
  (local $i i32)
  (local $period i32)
  (local $origin i32)
  (local $ox i32)
  (local $oy i32)
  (local $oz i32)
  (local $x i32)
  (local $y i32)
  (local $z i32)
  (local $rem i32)
  (local $rgba i32)
  (local $lit i32)
  (local $w f64)
  (local $c0 f64)
  (local $c1 f64)
  (local $c2 f64)
  (local $kept f64)
  (local $fine f64)
  (local $lost f64)
  (local $inv f64)
  (local $half f64)
  (local $edge f64)
  (local $px f64)
  (local $py f64)
  (local $pz f64)

  (call $marks_begin (local.get $cap))
  (i32.store offset=16 (global.get $RDH) (i32.const 0))
  (if (i32.or
        (i32.ge_u (local.get $j) (i32.load offset=4 (global.get $RDH)))
        (i32.or
          (i32.gt_u (local.get $what) (i32.const 2))
          (i32.and (i32.eqz (local.get $j)) (i32.ne (local.get $what) (i32.const 0)))))
    (then (return (call $marks_end))))
  (local.set $cap (i32.load (i32.const 20)))

  (local.set $t (call $rd_tier (local.get $j)))
  (local.set $l (i32.load (local.get $t)))
  (local.set $v (i32.load offset=40 (local.get $t)))
  (if (i32.eqz (local.get $what))
    (then
      (local.set $base (i32.load offset=16 (local.get $t)))
      (local.set $stride (i32.const 96)))
    (else
      (local.set $base (i32.load offset=24 (local.get $t)))
      (local.set $stride (i32.const 192))))

  ;; Choose: the cap heaviest sites above the floor.
  (local.set $p (local.get $base))
  (local.set $s (i32.const 0))
  (block $done
    (loop $again
      (br_if $done (i32.ge_u (local.get $s) (local.get $v)))
      (local.set $w
        (if (result f64) (i32.eq (local.get $what) (i32.const 2))
          (then (call $rd_six (i32.add (local.get $p) (i32.const 144))))
          (else
            (f64.add
              (call $rd_copy (local.get $p))
              (f64.add
                (call $rd_copy (i32.add (local.get $p) (i32.const 16)))
                (call $rd_copy (i32.add (local.get $p) (i32.const 32))))))))
      (if (f64.gt (local.get $w) (f64.const 1e-8))
        (then
          (local.set $lit (i32.add (local.get $lit) (i32.const 1)))
          (if (i32.lt_u (local.get $n) (local.get $cap))
            (then
              (local.set $e (call $rd_entry (local.get $n)))
              (f64.store (local.get $e) (local.get $w))
              (i32.store offset=8 (local.get $e) (local.get $s))
              (i32.store offset=12 (local.get $e) (i32.const 0))
              (call $rd_rise (local.get $n))
              (local.set $n (i32.add (local.get $n) (i32.const 1))))
            (else
              (local.set $e (call $rd_entry (local.get $cap)))
              (f64.store (local.get $e) (local.get $w))
              (i32.store offset=8 (local.get $e) (local.get $s))
              (i32.store offset=12 (local.get $e) (i32.const 0))
              (if (call $rd_after (global.get $RDHEAP) (local.get $e))
                (then
                  (v128.store (global.get $RDHEAP) (v128.load (local.get $e)))
                  (call $rd_sift (i32.const 0) (local.get $cap))))))))
      (local.set $p (i32.add (local.get $p) (local.get $stride)))
      (local.set $s (i32.add (local.get $s) (i32.const 1)))
      (br $again)))

  (i32.store offset=16 (global.get $RDH) (local.get $lit))

  ;; Order: the root goes to the end, so the heaviest ends first.
  (local.set $i (local.get $n))
  (block $done
    (loop $again
      (br_if $done (i32.le_u (local.get $i) (i32.const 1)))
      (local.set $i (i32.sub (local.get $i) (i32.const 1)))
      (call $rd_swap (global.get $RDHEAP) (call $rd_entry (local.get $i)))
      (call $rd_sift (i32.const 0) (local.get $i))
      (br $again)))

  ;; The block's edge in tier-0 sites, and where its first block begins.
  (local.set $period (i32.load offset=12 (local.get $t)))
  (local.set $i (i32.const 1))
  (local.set $e (i32.const 1))
  (block $done
    (loop $again
      (br_if $done (i32.gt_u (local.get $i) (local.get $j)))
      (local.set $origin (call $rd_tier (local.get $i)))
      (local.set $ox
        (i32.add (local.get $ox) (i32.mul (local.get $e) (i32.load offset=28 (local.get $origin)))))
      (local.set $oy
        (i32.add (local.get $oy) (i32.mul (local.get $e) (i32.load offset=32 (local.get $origin)))))
      (local.set $oz
        (i32.add (local.get $oz) (i32.mul (local.get $e) (i32.load offset=36 (local.get $origin)))))
      (local.set $e (i32.mul (local.get $e) (i32.const 3)))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $again)))
  (local.set $inv
    (f64.div (f64.const 1)
      (f64.convert_i32_u (i32.load (call $rd_tier (i32.const 0))))))
  (local.set $half (f64.mul (f64.const 0.5) (f64.convert_i32_u (local.get $period))))
  (local.set $edge (f64.mul (f64.convert_i32_u (local.get $period)) (local.get $inv)))

  ;; Write.
  (local.set $i (i32.const 0))
  (block $done
    (loop $again
      (br_if $done (i32.ge_u (local.get $i) (local.get $n)))
      (local.set $e (call $rd_entry (local.get $i)))
      (local.set $w (f64.load (local.get $e)))
      (local.set $s (i32.load offset=8 (local.get $e)))
      (local.set $p (i32.add (local.get $base) (i32.mul (local.get $s) (local.get $stride))))
      (local.set $z (i32.div_u (local.get $s) (i32.mul (local.get $l) (local.get $l))))
      (local.set $rem (i32.rem_u (local.get $s) (i32.mul (local.get $l) (local.get $l))))
      (local.set $y (i32.div_u (local.get $rem) (local.get $l)))
      (local.set $x (i32.rem_u (local.get $rem) (local.get $l)))
      (local.set $c0 (call $rd_copy (local.get $p)))
      (local.set $c1 (call $rd_copy (i32.add (local.get $p) (i32.const 16))))
      (local.set $c2 (call $rd_copy (i32.add (local.get $p) (i32.const 32))))
      (local.set $kept (f64.add (local.get $c0) (f64.add (local.get $c1) (local.get $c2))))
      (if (local.get $what)
        (then
          (local.set $fine (call $rd_six (i32.add (local.get $p) (i32.const 96))))
          (local.set $lost (call $rd_six (i32.add (local.get $p) (i32.const 144)))))
        (else
          (local.set $fine (f64.const 0))
          (local.set $lost (f64.const 0))))
      (local.set $rgba
        (if (result i32) (i32.eq (local.get $what) (i32.const 2))
          (then (i32.const 0xFF5E3FF4))
          (else
            (if (result i32)
              (i32.and
                (f64.ge (local.get $c0) (local.get $c1))
                (f64.ge (local.get $c0) (local.get $c2)))
              (then (i32.const 0xFFF8BD38))
              (else
                (select (i32.const 0xFF0B9EF5) (i32.const 0xFF99D334)
                  (f64.ge (local.get $c1) (local.get $c2))))))))
      (local.set $px
        (f64.sub
          (f64.mul
            (f64.add
              (f64.convert_i32_u
                (i32.add (i32.mul (local.get $period) (local.get $x)) (local.get $ox)))
              (local.get $half))
            (local.get $inv))
          (f64.const 0.5)))
      (local.set $py
        (f64.sub
          (f64.mul
            (f64.add
              (f64.convert_i32_u
                (i32.add (i32.mul (local.get $period) (local.get $y)) (local.get $oy)))
              (local.get $half))
            (local.get $inv))
          (f64.const 0.5)))
      (local.set $pz
        (f64.sub
          (f64.mul
            (f64.add
              (f64.convert_i32_u
                (i32.add (i32.mul (local.get $period) (local.get $z)) (local.get $oz)))
              (local.get $half))
            (local.get $inv))
          (f64.const 0.5)))
      (if (f64.ge (local.get $px) (f64.const 0.5))
        (then (local.set $px (f64.sub (local.get $px) (f64.const 1)))))
      (if (f64.ge (local.get $py) (f64.const 0.5))
        (then (local.set $py (f64.sub (local.get $py) (f64.const 1)))))
      (if (f64.ge (local.get $pz) (f64.const 0.5))
        (then (local.set $pz (f64.sub (local.get $pz) (f64.const 1)))))
      (drop
        (call $put52
          (i32.const 7)
          (local.get $px)
          (local.get $py)
          (local.get $pz)
          (f64.mul (f64.sqrt (local.get $w)) (local.get $scale))
          (local.get $edge)
          (f64.const 0)
          (local.get $kept)
          (local.get $fine)
          (local.get $lost)
          (f64.const 0)
          (local.get $rgba)
          (i32.add (local.get $s) (i32.const 1))
          (local.get $j)
          (i32.shl (i32.gt_u (local.get $n) (i32.const 512)) (i32.const 1))
          (i32.const 0)))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $again)))
  (call $marks_end))
