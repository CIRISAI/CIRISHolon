;; =====================================================================================================
;; 97i_inner4.wat -- tier S4i, the light's two numbers, a function at a nucleus, and a pair's inner part.
;; =====================================================================================================
;;
;; WHAT IT IS (the frame's words).
;;   Light has a speed, and an electron near a nucleus moves at a share of it. Two things follow to first order. A
;;   fast electron weighs more, so its motion costs less: the mass's part, which goes by the fourth power of the
;;   momentum. And an electron cannot sit on a point: it feels a nucleus's charge spread out, so being at a nucleus
;;   costs more: the contact's part. Both are one matrix. The kernel lays a share of it on the electrons and reads
;;   how the energy answers. Here stand the two numbers that light's speed gives, each shape's height at a nucleus,
;;   and the call that solves a pair with its inner electrons at three shares.
;;
;; WHY IT EXISTS.
;;   A pair of waters holds 0.1 kJ/mol by its inner electrons and by light's speed together, and law 7's pairs have
;;   neither (briefs/INNER.md, part 2). $i_pair forms both of one set of solves. The tests are I0 to I6.
;;   Declared: the fine-structure number, $i_ALPHA. Computed: every number that follows from it.
;;
;; LADDER AND STRAIGHT LINE. as 97b_wide4.wat.
;;
;; LEAN. CIRISHolon/FirstOrder.lean, `centred_slope_near_mean`: the slope of a least value by a share each way is the
;;       mean of what the share lays on, taken where the least stands, within half the bend. $i_part(3) is that slope
;;       of the mean field in the light's share, and $i_part(4) that mean.
;;
;; SPEC.    engine/kernel/briefs/INNER.md, B2 to B4.
;; REFEREE. engine/crates/holon-kernel-ref/src/lim4.rs within `S4I`: `ALPHA`, `MASS`, `CONTACT`, `Lim4::lay_touch`,
;;          the lines of `Lim4::lay_pull` behind `light`, `Lim4::lay_light`, `Lim4::inner_pair`, `Head::light` and
;;          `Head::part`. Bit for bit.
;;
;; MEMORY IT OWNS. $TOUCH4I of 00_memory.wat. Of $ONE4B the eleventh triangle. Of $H4B the light's share @624 and
;;   i_part's eight f64 @800.
;;   Read but owned by 97b_wide4.wat: $IN4B, $SHL4B, $TAB4B, the numbers of $BASE4B, and of $H4B the nuclei of each
;;   side @612, the solve's nuclei @640, shells @644, n @648 and w @660, the last solve's light @272 and the levels
;;   @288. Written: the space @512, which stands again when $i_pair ends.
;;
;; CALLS.     $b_refuse, $b_exp, $b_row, $b_solves and $b_solves_on of 97b_wide4.wat.
;; CALLED BY. 97b_wide4.wat takes $i_lay_contact, $i_mass and $i_contact.
;; EXPORTS.   b_light, e_light, i_pair, i_part.
;; CERTIFIED. engine/kernel/S4I_RESULTS.md; pins4i.json; gate4i.mjs, plants4i.mjs.
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK.
;;   Every operation and every sum stands in the referee's order, term by term from +0.0. The mass's number is under
;;   0 and the contact's over 0. A nucleus without its charge adds nothing to the contact. A refused $i_pair writes
;;   no part, and the space and the share stand as they stood.
;;
;; CONSTANTS.
;;   $i_ALPHA = 0x1.de3d42a1ed29dp-8 = 7.2973525693e-3, the fine-structure number as CODATA 2018 gives it, one over
;;   light's speed in atomic units. Declared.
;;   The mass's number is -(alpha^2 / 8) = -6.656e-6, and the contact's (pi alpha^2) / 2 = 8.365e-5, both hartree for
;;   a matrix in atomic units. 0x1.921fb54442d18p+1 = pi. 0.125 = 1/8.
;;   The shares of $i_pair: 0, 0.25 and -0.25. A slope is twice what the last two differ by.
;;   The solves of a call, as 97b_wide4.wat has them: 0x2313332211 the two alone, the pair, and each one's electrons
;;   in the functions of both; 0x231333 the last three of those.
;;   Bytes. 48 = six f64, the factors of a component. 18, the powers of a component, three a term. 80 = ten f64,
;;   the triangles of stage 2 before the contact's. 32, a solve's levels.
;; =====================================================================================================

(global $i_ALPHA f64 (f64.const 0x1.de3d42a1ed29dp-8))

;; ---------------------------------------------------------------------------------------------
;; INNER.md B3: light's first order

;; $i_mass() -> f64: what the momentum's fourth power is multiplied by, hartree: -(alpha^2 / 8) (INNER.md B3;
;; referee `MASS`).
(func $i_mass (result f64)
  (f64.neg (f64.mul (f64.mul (global.get $i_ALPHA) (global.get $i_ALPHA)) (f64.const 0.125))))

;; $i_contact() -> f64: what the contact with the nuclei is multiplied by, hartree: (pi alpha^2) / 2 (INNER.md B3;
;; referee `CONTACT`).
(func $i_contact (result f64)
  (f64.mul
    (f64.mul (f64.const 0x1.921fb54442d18p+1) (f64.mul (global.get $i_ALPHA) (global.get $i_ALPHA)))
    (f64.const 0.5)))

;; $i_power(d, k) -> f64: d to the power k, one product after another from 1.0 (referee: the innermost loop of
;; `Lim4::lay_touch`).
;;   k: 0 to 4.
(func $i_power (param $d f64) (param $k i32) (result f64)
  (local $p f64)
  (local.set $p (f64.const 1.0))
  (block $done (loop $next
    (br_if $done (i32.eqz (local.get $k)))
    (local.set $p (f64.mul (local.get $p) (local.get $d)))
    (local.set $k (i32.sub (local.get $k) (i32.const 1)))
    (br $next)))
  (local.get $p))

;; $i_lay_touch(c): every function of the solve in hand at one nucleus (INNER.md B3; referee `Lim4::lay_touch`).
;;   c: the nucleus's address in $IN4B.
;; Writes $TOUCH4I, a number a function: with d the way from the function's own nucleus to c, the sum of its
;; Gaussians, coefficient times e^-(exponent d^2), times its component's polynomial in d.
;; Must not break: the Gaussians in rising order from +0.0; a term's three powers multiplied x by y, then by z; the
;; terms in the order of the table from +0.0.
(func $i_lay_touch (param $c i32)
  (local $s i32) (local $send i32) (local $m i32) (local $k i32) (local $l i32) (local $nc i32) (local $np i32)
  (local $x i32) (local $q i32) (local $coef i32) (local $i i32) (local $f i32) (local $wide i32) (local $ma i32)
  (local $t i32) (local $tend i32) (local $pw i32) (local $to i32)
  (local $dx f64) (local $dy f64) (local $dz f64) (local $r2 f64) (local $radial f64) (local $sum f64)
  (local.set $s (global.get $SHL4B))
  (local.set $send (i32.add (local.get $s) (i32.shl (i32.load offset=644 (global.get $H4B)) (i32.const 4))))
  ;; one pass a shell
  (loop $shell
    (local.set $m (i32.load offset=0 (local.get $s)))
    (local.set $k (i32.load offset=4 (local.get $s)))
    (local.set $l (i32.load offset=0 (local.get $k)))
    (local.set $nc (i32.load offset=4 (local.get $k)))
    (local.set $np (i32.shl (i32.load offset=8 (local.get $k)) (i32.const 3)))
    (local.set $x (i32.load offset=12 (local.get $s)))
    (local.set $wide (i32.add (i32.shl (local.get $l) (i32.const 1)) (i32.const 1)))
    (local.set $to (i32.add (global.get $TOUCH4I) (i32.shl (i32.load offset=8 (local.get $s)) (i32.const 3))))
    (local.set $dx (f64.sub (f64.load offset=0 (local.get $c)) (f64.load offset=0 (local.get $m))))
    (local.set $dy (f64.sub (f64.load offset=8 (local.get $c)) (f64.load offset=8 (local.get $m))))
    (local.set $dz (f64.sub (f64.load offset=16 (local.get $c)) (f64.load offset=16 (local.get $m))))
    (local.set $r2
      (f64.add
        (f64.add (f64.mul (local.get $dx) (local.get $dx)) (f64.mul (local.get $dy) (local.get $dy)))
        (f64.mul (local.get $dz) (local.get $dz))))
    ;; one pass a function along the radius; its coefficients stand np bytes behind the one before's
    (local.set $coef (local.get $x))
    (local.set $q (i32.const 0))
    (loop $radius
      (local.set $coef (i32.add (local.get $coef) (local.get $np)))
      (local.set $radial (f64.const 0.0))
      (local.set $i (i32.const 0))
      ;; one pass a Gaussian; i counts eight bytes
      (loop $gaussian
        (local.set $radial
          (f64.add (local.get $radial)
            (f64.mul (f64.load (i32.add (local.get $coef) (local.get $i)))
              (call $b_exp
                (f64.neg (f64.mul (f64.load (i32.add (local.get $x) (local.get $i))) (local.get $r2)))))))
        (br_if $gaussian (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 8))) (local.get $np))))
      ;; one pass a component, inside it one a term
      (local.set $f (i32.const 0))
      (loop $component
        (local.set $ma (i32.add (i32.mul (local.get $l) (local.get $l)) (local.get $f)))
        (local.set $tend (i32.load8_u offset=0x1840 (i32.add (global.get $TAB4B) (local.get $ma))))
        (local.set $sum (f64.const 0.0))
        (local.set $t (i32.const 0))
        (loop $term
          (local.set $pw
            (i32.add (global.get $TAB4B)
              (i32.add (i32.mul (local.get $ma) (i32.const 18)) (i32.mul (local.get $t) (i32.const 3)))))
          (local.set $sum
            (f64.add (local.get $sum)
              (f64.mul
                (f64.load offset=0xC70
                  (i32.add (global.get $TAB4B)
                    (i32.add (i32.mul (local.get $ma) (i32.const 48)) (i32.shl (local.get $t) (i32.const 3)))))
                (f64.mul
                  (f64.mul
                    (call $i_power (local.get $dx) (i32.load8_u offset=0x1860 (local.get $pw)))
                    (call $i_power (local.get $dy) (i32.load8_u offset=0x1861 (local.get $pw))))
                  (call $i_power (local.get $dz) (i32.load8_u offset=0x1862 (local.get $pw)))))))
          (br_if $term (i32.lt_u (local.tee $t (i32.add (local.get $t) (i32.const 1))) (local.get $tend))))
        (f64.store (local.get $to) (f64.mul (local.get $radial) (local.get $sum)))
        (local.set $to (i32.add (local.get $to) (i32.const 8)))
        (br_if $component (i32.lt_u (local.tee $f (i32.add (local.get $f) (i32.const 1))) (local.get $wide))))
      (br_if $radius (i32.lt_u (local.tee $q (i32.add (local.get $q) (i32.const 1))) (local.get $nc))))
    (br_if $shell (i32.lt_u (local.tee $s (i32.add (local.get $s) (i32.const 16))) (local.get $send)))))

;; $i_lay_contact(): the contact with the nuclei, stage 2's eleventh triangle: the sum over the nuclei that have
;; their charge of that charge times a function there times another there (INNER.md B3; referee: the lines of
;; `Lim4::lay_pull` behind `light`).
;; Reads $IN4B. Adds to the eleventh triangle of $ONE4B, which $b_lay_rows left at 0. $TOUCH4I is its scratch.
;; Must not break: the nuclei in rising order; the charge times the first function, and that times the second; a
;; nucleus that has no charge here, for it gives its functions alone, is left out.
(func $i_lay_contact
  (local $in i32) (local $inend i32) (local $n i32) (local $i i32) (local $j i32) (local $at i32) (local $tri i32)
  (local $z f64) (local $zi f64)
  (local.set $n (i32.shl (i32.load offset=648 (global.get $H4B)) (i32.const 3)))
  (local.set $tri (i32.add (global.get $ONE4B) (i32.mul (i32.load offset=660 (global.get $H4B)) (i32.const 80))))
  (local.set $in (global.get $IN4B))
  (local.set $inend (i32.add (local.get $in) (i32.shl (i32.load offset=640 (global.get $H4B)) (i32.const 5))))
  ;; one pass a nucleus
  (loop $nucleus
    (local.set $z (f64.convert_i32_s (i32.load offset=28 (local.get $in))))  ;; the charge that it has
    (if (f64.ne (local.get $z) (f64.const 0.0))
      (then
        (call $i_lay_touch (local.get $in))
        ;; one pass a row of the triangle, inside it one a member; i and j count eight bytes
        (local.set $i (i32.const 0))
        (loop $row
          (local.set $zi (f64.mul (local.get $z) (f64.load (i32.add (global.get $TOUCH4I) (local.get $i)))))
          (local.set $at
            (i32.add (local.get $tri)
              (i32.shl (call $b_row (i32.shr_u (local.get $i) (i32.const 3))) (i32.const 3))))
          (local.set $j (i32.const 0))
          (loop $member
            (f64.store (i32.add (local.get $at) (local.get $j))
              (f64.add (f64.load (i32.add (local.get $at) (local.get $j)))
                (f64.mul (local.get $zi) (f64.load (i32.add (global.get $TOUCH4I) (local.get $j))))))
            (br_if $member (i32.le_u (local.tee $j (i32.add (local.get $j) (i32.const 8))) (local.get $i))))
          (br_if $row (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 8))) (local.get $n))))))
    (br_if $nucleus (i32.lt_u (local.tee $in (i32.add (local.get $in) (i32.const 32))) (local.get $inend)))))

;; $b_light(s) (export "b_light"): the share of light's first order that the solves behind lay on the electrons: the
;; one-electron numbers gain s times the mass's number times the momentum's fourth power, plus the contact's number
;; times the contact (INNER.md B2; referee `Lim4::lay_light`).
;;   s: 0.0 for none, which an init leaves; 1.0 for the whole of light's first order. A share that is no number
;;   refuses the solve behind it, code 12.
(func $b_light (export "b_light") (param $s f64)
  (f64.store offset=624 (global.get $H4B) (local.get $s)))

;; $e_light(k) -> f64 (export "e_light"): the last solve's light on its mean field's density, hartree at a whole
;; share: 0 the mass's part, 1 the contact's; 0.0 for any other k (INNER.md B2; referee `Head::light`).
(func $e_light (export "e_light") (param $k i32) (result f64)
  (if (i32.gt_u (local.get $k) (i32.const 1)) (then (return (f64.const 0.0))))
  (f64.load offset=272 (i32.add (global.get $H4B) (i32.shl (local.get $k) (i32.const 3)))))

;; ---------------------------------------------------------------------------------------------
;; INNER.md B2: a pair's inner part

;; $i_less(p, k) -> f64: a pair's number less its two sides': number k of a solve's levels, the pair's at p and the
;; sides' in the two solves behind it (referee: `p[s]` and `part[4]` of `Lim4::inner_pair`).
;;   p: the pair's levels, 32 bytes a solve. k: 0 to 3.
(func $i_less (param $p i32) (param $k i32) (result f64)
  (local.set $p (i32.add (local.get $p) (i32.shl (local.get $k) (i32.const 3))))
  (f64.sub
    (f64.sub (f64.load offset=0 (local.get $p)) (f64.load offset=32 (local.get $p)))
    (f64.load offset=64 (local.get $p))))

;; $i_gain(p, k) -> f64: the same of what each solve's number k has over its mean field (referee: `part[6]` and
;; `part[7]` of `Lim4::inner_pair`).
;;   p: the pair's levels, 32 bytes a solve. k: 1 the outer sum, 2 the whole.
;; Must not break: each solve's number less its own mean field first; then the pair's less the first side's, less the
;; second's.
(func $i_gain (param $p i32) (param $k i32) (result f64)
  (local $q i32)
  (local.set $q (i32.add (local.get $p) (i32.shl (local.get $k) (i32.const 3))))
  (f64.sub
    (f64.sub
      (f64.sub (f64.load offset=0 (local.get $q)) (f64.load offset=0 (local.get $p)))
      (f64.sub (f64.load offset=32 (local.get $q)) (f64.load offset=32 (local.get $p))))
    (f64.sub (f64.load offset=64 (local.get $q)) (f64.load offset=64 (local.get $p)))))

;; $i_pair() -> i32 (export "i_pair"): sides 0 and 1 as p_solve(4) takes them, by second order in the third space
;; with every electron's pairs, at no share of the light; then the pair and each side in the pair's functions at the
;; shares 1/4 and -1/4, on the columns that stand; whatever the space, the reach and the share stand at (INNER.md
;; B2; referee `Lim4::inner_pair`). Eleven solves. The space and the share stand again at the end.
;; Result: 1, and i_part's eight numbers written; or 0 and a refusal of code 5 (a side with no nucleus), 7, 11, 12 or
;; 14, and none written.
;; Must not break: every part is the pair less its two sides in the pair's functions; a slope is the share 1/4 less
;; the share -1/4, times 2; the inner part is the whole sum's less the outer sum's.
(func $i_pair (export "i_pair") (result i32)
  (local $h i32) (local $stood i32) (local $s i32) (local $lv i32) (local $ok i32)
  (local $share f64) (local $light f64) (local $field f64) (local $outer f64) (local $whole f64)
  (local $f1 f64) (local $w1 f64) (local $f2 f64) (local $w2 f64) (local $inner f64) (local $slope f64)
  (local.set $h (global.get $H4B))
  (if (i32.or (i32.eqz (i32.load offset=612 (local.get $h))) (i32.eqz (i32.load offset=616 (local.get $h))))
    (then (return (call $b_refuse (i32.const 5) (i32.const 0)))))
  (local.set $stood (i32.load offset=512 (local.get $h)))
  (local.set $share (f64.load offset=624 (local.get $h)))
  (i32.store offset=512 (local.get $h) (i32.const 2))
  ;; one pass a share: 0, 1/4, -1/4
  (loop $shares
    (f64.store offset=624 (local.get $h)
      (select (f64.const 0.0)
        (select (f64.const 0.25) (f64.const -0.25) (i32.eq (local.get $s) (i32.const 1)))
        (i32.eqz (local.get $s))))
    (local.set $ok
      (if (result i32) (local.get $s)
        (then (call $b_solves_on (i64.const 0x231333) (i32.const 3) (i32.const 1)))
        (else (call $b_solves (i64.const 0x2313332211) (i32.const 5) (i32.const 1)))))
    (if (i32.eqz (local.get $ok))
      (then
        (i32.store offset=512 (local.get $h) (local.get $stood))
        (f64.store offset=624 (local.get $h) (local.get $share))
        (return (i32.const 0))))
    ;; the pair's levels: the third solve of the first call, the first of the later ones
    (local.set $lv (i32.add (local.get $h) (select (i32.const 288) (i32.const 352) (local.get $s))))
    (if (i32.eqz (local.get $s))
      (then
        (local.set $light (call $i_less (local.get $lv) (i32.const 3)))
        (local.set $field (call $i_less (local.get $lv) (i32.const 0)))
        (local.set $outer (call $i_gain (local.get $lv) (i32.const 1)))
        (local.set $whole (call $i_gain (local.get $lv) (i32.const 2)))))
    (if (i32.eq (local.get $s) (i32.const 1))
      (then
        (local.set $f1 (call $i_less (local.get $lv) (i32.const 0)))
        (local.set $w1 (call $i_less (local.get $lv) (i32.const 2)))))
    (if (i32.eq (local.get $s) (i32.const 2))
      (then
        (local.set $f2 (call $i_less (local.get $lv) (i32.const 0)))
        (local.set $w2 (call $i_less (local.get $lv) (i32.const 2)))))
    (br_if $shares (i32.lt_u (local.tee $s (i32.add (local.get $s) (i32.const 1))) (i32.const 3))))
  (i32.store offset=512 (local.get $h) (local.get $stood))
  (f64.store offset=624 (local.get $h) (local.get $share))
  (local.set $inner (f64.sub (local.get $whole) (local.get $outer)))
  (local.set $slope (f64.mul (f64.sub (local.get $w1) (local.get $w2)) (f64.const 2.0)))
  (f64.store offset=800 (local.get $h) (f64.add (local.get $inner) (local.get $slope)))  ;; part 0, the word
  (f64.store offset=808 (local.get $h) (local.get $inner))  ;; part 1, the inner electrons
  (f64.store offset=816 (local.get $h) (local.get $slope))  ;; part 2, the light with the whole sum
  (f64.store offset=824 (local.get $h)
    (f64.mul (f64.sub (local.get $f1) (local.get $f2)) (f64.const 2.0)))  ;; part 3, the light on the mean field
  (f64.store offset=832 (local.get $h) (local.get $light))  ;; part 4, the light's mean
  (f64.store offset=840 (local.get $h) (local.get $field))  ;; part 5, the mean field
  (f64.store offset=848 (local.get $h) (local.get $outer))  ;; part 6, the outer sum
  (f64.store offset=856 (local.get $h) (local.get $whole))  ;; part 7, the whole sum
  (i32.const 1))

;; $i_part(k) -> f64 (export "i_part"): what the last i_pair ended in, hartree, each the pair less its two sides in
;; the pair's functions (INNER.md B2; referee `Head::part`): 0 the word, the sum of 1 and 2; 1 the inner electrons,
;; the whole sum less the outer; 2 the light, the slope in the share of the mean field with the whole sum; 3 that
;; slope of the mean field alone; 4 the light's mean on the mean field's density; 5 the mean field; 6 the outer sum;
;; 7 the whole sum; 4 to 7 at no share. 0.0 for any other k.
(func $i_part (export "i_part") (param $k i32) (result f64)
  (if (i32.gt_u (local.get $k) (i32.const 7)) (then (return (f64.const 0.0))))
  (f64.load offset=800 (i32.add (global.get $H4B) (i32.shl (local.get $k) (i32.const 3)))))
