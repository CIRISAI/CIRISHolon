;; 01_splitmix.wat -- RIPPLES lanes ruling 2: the one SplitMix64 (Steele, Lea and Flood, OOPSLA 2014; Vigna's splitmix64.c),
;; counter-based: output n of the stream seeded `seed` is $sm64_mix(seed + n * GAMMA). Referee: holon_unify::splitmix::{mix, at}.
;; Callers: lane D's draws ($sd_uniform), lane GW, the ladder's trace. Integer operations only; no memory, no table.
(func $sm64_mix (param $z i64) (result i64)
  (local.set $z (i64.mul (i64.xor (local.get $z) (i64.shr_u (local.get $z) (i64.const 30))) (i64.const 0xBF58476D1CE4E5B9)))
  (local.set $z (i64.mul (i64.xor (local.get $z) (i64.shr_u (local.get $z) (i64.const 27))) (i64.const 0x94D049BB133111EB)))
  (i64.xor (local.get $z) (i64.shr_u (local.get $z) (i64.const 31))))

(func $sm64_at (param $seed i64) (param $n i64) (result i64)
  (call $sm64_mix (i64.add (local.get $seed) (i64.mul (local.get $n) (i64.const 0x9E3779B97F4A7C15)))))
