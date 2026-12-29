;; =====================================================================================================
;; 32_settle.wat -- tier S8a, calls 2 and 9, the pushes where things and ice meet.
;; =====================================================================================================
;;
;; WHAT IT IS (in plain words).
;;   Where two things touch, neither is to go into the other. This call takes the spots where things and ice meet, one
;;   after the other, and gives each the push that ends the coming together. What came fast bounces, and what lies
;;   inside another is moved out bit by bit. Against sliding it rubs, no harder than a share of that push. A push at
;;   one spot changes what goes on at the next, so the list is gone through six times.
;;
;; WHY IT EXISTS.
;;   engine/kernel/briefs/SPLASH.md (brief 47): things rest on the floor and on one another, skid and bounce. It runs
;;   twice in a step, as call 2 before the pressure and as call 9 after it, since the water's push moves what was
;;   settled. The gate P3 holds its bits and P4 what it changed.
;;
;; LADDER AND STRAIGHT LINE. none: the flow is a declared model inside the fence of TIERS.md.
;;
;; LEAN. none.
;;
;; SPEC.    briefs/SPLASH.md, B6, calls 2 and 9; B1 (the order of a sum), B4 (a mover, a meeting).
;; REFEREE. holon-splash-ref/src/body.rs, `Splash::settle`, `give`, `push`. Bit for bit.
;;
;; MEMORY IT OWNS (the addresses are those of 00_memory.wat).
;;   Writes: in mv the speed (16) and the spin (32) of all that meets, whose last lanes stay; in hits the push (48)
;;   and friction's push (32).
;;   Reads: nhits; of hits the spot, the gap, the way, the speed it came with, bounce, friction and the two movers; of
;;   mv the place, one over the mass (28) and one over the inertia (112).
;;   Working room: none.
;;
;; CALLS.     $cross3, $dot3, $tab, $xyz, $scale3, $mover, $speed_at, $mx, $mn, $len3 (10_sums.wat).
;; CALLED BY. 99_calls.wat: $c_settle.
;; EXPORTS.   none.
;; CERTIFIED. pins8a.json, gate8a.mjs, plants8a.mjs (five_rounds).
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK.
;;   Six rounds, and in each the meetings in the order of the list. Each is worked out from the speeds that the one
;;   before it left, so no two of them go at once.
;;   The push that a meeting keeps is the whole so far, never under 0. What the movers get in a round is its change.
;;   Call 1 sets both pushes to 0. Call 9 goes on from those that call 2 left.
;;   What is wanted along the way out is the larger of two speeds: the bounce, and the one that mends
;;   the gap. Each is 0 where there is none. So where the gap is still open the two end their approach before they
;;   touch, and the gap is not closed.
;;   Friction's push is held to its share of the new push, not of the old one. Both go to the movers as one arrow: the
;;   first mover takes it, then the second its opposite.
;;   The last lanes of a speed and a spin are one over the mass and the mass, so $push adds 0 there.
;;   The world, what is held and what stands fast have 0 for one over their mass and inertia. No push moves them.
;;   The gap is divided by the length of the step. $call lets no step through that is not over 0.
;;
;; CONSTANTS. 6 rounds. 8 cells a second: what came faster bounces. 0.02 cell of overlap is left alone, and 0.2 of the
;;   rest is mended in a step, at 20 cells a second at most. 1e-5 cells a second: what slides slower is not rubbed.
;;   1e-9: the least that something is divided by.
;; =====================================================================================================

;; how far a push at $r along $n moves the spot it is given at
(func $give (param $m i32) (param $r v128) (param $n v128) (result f32) (local $t v128)
  (local.set $t (call $cross3 (local.get $r) (local.get $n)))
  (f32.add (f32.load offset=28 (local.get $m)) (call $dot3 (local.get $t) (call $tab (i32.add (local.get $m) (i32.const 112)) (local.get $t)))))
;; the push $im at $r changes the speed and the spin of the mover at $m, with the sign $s
(func $push (param $m i32) (param $r v128) (param $im v128) (param $s f32)
  (v128.store offset=16 (local.get $m) (f32x4.add (v128.load offset=16 (local.get $m)) (call $xyz (call $scale3 (local.get $im) (f32.mul (local.get $s) (f32.load offset=28 (local.get $m)))))))
  (v128.store offset=32 (local.get $m) (f32x4.add (v128.load offset=32 (local.get $m)) (call $xyz (call $scale3 (call $tab (i32.add (local.get $m) (i32.const 112)) (call $cross3 (local.get $r) (local.get $im))) (local.get $s))))))

;; calls 2 and 9, a step of $dt seconds: six rounds over the meetings, one after the other in the order of the list
(func $c_settle (param $dt f32)
  (local $round i32) (local $h i32) (local $end i32) (local $a i32) (local $b i32) (local $c v128) (local $n v128) (local $ra v128) (local $rb v128) (local $rel v128) (local $im v128) (local $t v128) (local $j v128) (local $nt v128)
  (local $d f32) (local $vn f32) (local $want f32) (local $mend f32) (local $j0 f32) (local $jn f32) (local $tl f32) (local $l f32) (local $most f32)
  (local.set $end (i32.add (i32.const 0x10000) (i32.mul (i32.load (i32.const 0x410)) (i32.const 80)))) (if (i32.eq (local.get $end) (i32.const 0x10000)) (then (return)))
  (loop $rounds
    (local.set $h (i32.const 0x10000))
    (loop $hits
      (local.set $a (call $mover (i32.load offset=64 (local.get $h)))) (local.set $b (call $mover (i32.load offset=68 (local.get $h))))
      (local.set $c (v128.load (local.get $h))) (local.set $d (f32x4.extract_lane 3 (local.get $c))) (local.set $c (call $xyz (local.get $c))) (local.set $n (v128.load offset=16 (local.get $h)))
      (local.set $ra (f32x4.sub (local.get $c) (call $xyz (v128.load (local.get $a))))) (local.set $rb (f32x4.sub (local.get $c) (call $xyz (v128.load (local.get $b)))))
      (local.set $rel (f32x4.sub (call $speed_at (local.get $a) (local.get $c)) (call $speed_at (local.get $b) (local.get $c)))) (local.set $vn (call $dot3 (local.get $rel) (local.get $n)))
      ;; what it is to leave with: its bounce, or the speed that mends the gap
      (local.set $mend (f32.div (f32.mul (call $mx (f32.sub (f32.neg (local.get $d)) (f32.const 0.02)) (f32.const 0)) (f32.const 0.2)) (local.get $dt)))
      (local.set $want (call $mx (if (result f32) (f32.lt (f32.load offset=52 (local.get $h)) (f32.const -8)) (then (f32.mul (f32.neg (f32.load offset=56 (local.get $h))) (f32.load offset=52 (local.get $h)))) (else (f32.const 0)))
        (call $mn (local.get $mend) (f32.const 20))))
      (local.set $j0 (f32.load offset=48 (local.get $h)))
      (local.set $jn (call $mx (f32.add (local.get $j0) (f32.div (f32.sub (local.get $want) (local.get $vn)) (call $mx (f32.add (call $give (local.get $a) (local.get $ra) (local.get $n)) (call $give (local.get $b) (local.get $rb) (local.get $n))) (f32.const 1e-9)))) (f32.const 0)))
      (f32.store offset=48 (local.get $h) (local.get $jn)) (local.set $im (call $scale3 (local.get $n) (f32.sub (local.get $jn) (local.get $j0))))
      ;; friction, against what slides
      (local.set $t (f32x4.sub (local.get $rel) (call $scale3 (local.get $n) (local.get $vn)))) (local.set $tl (call $len3 (local.get $t)))
      (if (f32.gt (local.get $tl) (f32.const 1e-5)) (then
        (local.set $t (call $scale3 (local.get $t) (f32.div (f32.const 1) (local.get $tl)))) (local.set $j (call $xyz (v128.load offset=32 (local.get $h))))
        (local.set $nt (f32x4.add (local.get $j) (call $scale3 (local.get $t) (f32.div (f32.neg (local.get $tl)) (call $mx (f32.add (call $give (local.get $a) (local.get $ra) (local.get $t)) (call $give (local.get $b) (local.get $rb) (local.get $t))) (f32.const 1e-9))))))
        (local.set $l (call $len3 (local.get $nt))) (local.set $most (f32.mul (f32.load offset=60 (local.get $h)) (local.get $jn)))
        (if (f32.gt (local.get $l) (local.get $most)) (then (local.set $nt (call $scale3 (local.get $nt) (f32.div (local.get $most) (call $mx (local.get $l) (f32.const 1e-9)))))))
        (local.set $im (f32x4.add (local.get $im) (f32x4.sub (local.get $nt) (local.get $j)))) (v128.store offset=32 (local.get $h) (call $xyz (local.get $nt)))))
      (call $push (local.get $a) (local.get $ra) (local.get $im) (f32.const 1)) (call $push (local.get $b) (local.get $rb) (local.get $im) (f32.const -1))
      (br_if $hits (i32.lt_u (local.tee $h (i32.add (local.get $h) (i32.const 80))) (local.get $end))))
    (br_if $rounds (i32.lt_u (local.tee $round (i32.add (local.get $round) (i32.const 1))) (i32.const 6)))))
