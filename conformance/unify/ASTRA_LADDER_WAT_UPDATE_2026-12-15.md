# GPT-6.3 Astra — Tier-LADDER WAT Kernel Update (`src_ladder/*.wat`)

- Model: `openai/gpt-6.3-astra`
- Prompt tokens: `46603` | Completion tokens: `17236`
- Cost: `$1.1555` (cumulative: `$6.8048` of `$30.00` budget)

**The supplied specification is sufficient to implement the integer encounter kernel, contact scheduler, kept-turn arithmetic, and 52-byte record packing. It is not sufficient to produce a bit-certified implementation of the complete `encounter_marks()` renderer.**

There are four concrete blockers to full certification:

1. `encounter.rs` imports `push_ring`, `sixteen_words`, `word_colour`, `PHASE_RGB`, `AMBER`, `BONE`, and `SAGE` from `beat.rs`. Their implementations and constant values are not supplied.
2. The Rust renderer explicitly emits `Kind::Line` and `Kind::Box`. Their use cannot be replaced by `Rod`, `Disc`, or `Arc` while maintaining byte equality. The `Line` and `Arc` discriminants and the implementation of `push_ring` are missing.
3. Core WebAssembly has no `f64.sin` or `f64.cos`. Rust's native trigonometric functions do not establish a portable, bit-exact transcendental arithmetic contract. A pinned implementation or pinned coefficient tables are needed.
4. The referee explicitly implements **illustrative return paths and a polar-link drawing**, not physical return matrices or a two-walker transfer operator. Implementing such an operator would introduce physics absent from the referee.

The following is the implementable kernel patch, with those certification boundaries kept explicit. It introduces no fabricated mark types, trigonometric approximations, or physical transfer laws.

## 1. `00_memory.wat` — additive memory contract

Append these globals. No existing global, memory declaration, or header field changes.

### Memory map

| Global | Start | End exclusive | Bytes | Purpose |
|---|---:|---:|---:|---|
| `$ENC` | `0xD200` | `0xD280` | 128 | Explicit encounter state |
| `$ECUBE` | `0xD280` | `0xD340` | 192 | 16 integer half-cell positions |
| `$ECONTACT` | `0xD340` | `0xD3A0` | 96 | Six selected contact records |
| `$ELOOP` | `0xD3A0` | `0xD400` | 96 | Two loop descriptors |
| `$ETRIG` | `0xD400` | `0xDB80` | 1920 | Reserved pinned integer-hop coefficients |
| `$ESAMPLE` | `0xDC00` | `0xE800` | 3072 | Two backbones and six strands at 16 endpoints |
| `$EWORDS` | `0xE800` | `0xE900` | 256 | Reserved 16-word descriptors |
| `$ERETURN` | `0xE900` | `0xEA00` | 256 | Reserved copy/link diagram workspace |
| `$MARKS` | `0x10000` | `0x2A000` | 106496 | Existing 2048 × 52-byte output buffer |

All new regions lie above the existing `PAINT` region and below `MARKS`.

The four-page memory remains exactly `0x40000` bytes.

### `$ENC` layout

| Offset | Type | Field |
|---:|---|---|
| 0 | `i32` | phase: 0 Separate, 1 Encounter, 2 Closed, 3 Scale |
| 4 | `i32` | pair: 0 A, 1 B |
| 8 | `f64` | hop |
| 16 | `f64` | join |
| 24 | `f64` | orbit |
| 32 | `f64` | nesting |
| 40 | `i32` | old_ring |
| 44 | `i32` | completed |
| 48 | `i32` | pulses |
| 52 | `i32` | schedule mask |
| 56 | `f64` | turn |
| 64 | `i32` | current integer x |
| 68 | `i32` | current integer y |
| 72 | `i32` | current integer z |
| 76 | `i32` | current odd count |
| 80 | `i32` | solid_count, reserved |
| 84 | `i32` | thin_count, reserved |
| 88 | `i32` | coefficient readiness |
| 92 | `i32` | reserved |
| 96–127 | — | reserved |

Each `$ECONTACT` entry is:

```text
+0   i32 hop
+4   i32 x
+8   i32 y
+12  i32 z
```

Each `$ELOOP` entry is:

```text
+0   f64 center.x
+8   f64 center.y
+16  f64 center.z
+24  f64 radius
+32  f64 height
+40  f64 sign
```

### WAT additions

```wat
;; =====================================================================
;; Scene 14 -- relational encounter.
;; Additive allocation. No existing base moves.
;; =====================================================================

(global $ENC      i32 (i32.const 0xD200))
(global $ECUBE    i32 (i32.const 0xD280))
(global $ECONTACT i32 (i32.const 0xD340))
(global $ELOOP    i32 (i32.const 0xD3A0))
(global $ETRIG    i32 (i32.const 0xD400))
(global $ESAMPLE  i32 (i32.const 0xDC00))
(global $EWORDS   i32 (i32.const 0xE800))
(global $ERETURN  i32 (i32.const 0xE900))

(global $E_PI  f64 (f64.const 0x1.921fb54442d18p+1))
(global $E_TAU f64 (f64.const 0x1.921fb54442d18p+2))

;; Rust: std::f64::consts::PI / 24.0
(global $E_CONTACT_TURN f64
  (f64.const 0x1.0c152382d7365p-3))

;; Bit h is set iff hop h is a scheduled contact.
;; A: 1,4,6,9,11,14
;; B: 2,3,7,8,12,13
(global $E_MASK_A i32 (i32.const 0x4A52))
(global $E_MASK_B i32 (i32.const 0x318C))
```

No new active data segments are needed. Adding these globals alone does not change the initial linear memory image.

## 2. `35_encounter.wat` — integer encounter and kept-turn kernel

Add this fragment between `30_meet.wat` and `40_totals.wat`.

The encounter uses explicit-state evaluation rather than the existing meeting's adjacent-cell evolution. In particular, `$ld_meet_frame` must remain unchanged.

### 2.1 Addressing and schedule

```wat
;; =====================================================================
;; 35_encounter.wat -- scene 14, explicit-state encounter.
;;
;; Coordinates: integer half-cells.
;; Diagram closure and spatial displacement are distinct.
;; =====================================================================

(func $ld_ecube_addr (param $h i32) (result i32)
  (i32.add
    (global.get $ECUBE)
    (i32.mul (local.get $h) (i32.const 12))))

(func $ld_econtact_addr (param $i i32) (result i32)
  (i32.add
    (global.get $ECONTACT)
    (i32.shl (local.get $i) (i32.const 4))))

(func $ld_eloop_addr (param $side i32) (result i32)
  (i32.add
    (global.get $ELOOP)
    (i32.mul (local.get $side) (i32.const 48))))

(func $ld_emask (param $pair i32) (result i32)
  (if (result i32) (i32.eqz (local.get $pair))
    (then (global.get $E_MASK_A))
    (else (global.get $E_MASK_B))))

(func $ld_ehit
      (param $pair i32)
      (param $h i32)
      (result i32)
  (if (i32.gt_u (local.get $h) (i32.const 15))
    (then (return (i32.const 0))))

  (i32.and
    (i32.shr_u
      (call $ld_emask (local.get $pair))
      (local.get $h))
    (i32.const 1)))

(func $ld_encounter_hit
      (export "ld_encounter_hit")
      (param $pair i32)
      (param $h i32)
      (result i32)
  (call $ld_ehit (local.get $pair) (local.get $h)))

(func $ld_ecompleted (param $hop f64) (result i32)
  ;; Includes negative zero and NaN in the zero-result branch.
  (if (i32.eqz (f64.gt (local.get $hop) (f64.const 0.0)))
    (then (return (i32.const 0))))

  (if (f64.ge (local.get $hop) (f64.const 15.0))
    (then (return (i32.const 15))))

  (i32.trunc_f64_u (f64.floor (local.get $hop))))

(func $ld_epulses
      (param $phase i32)
      (param $pair i32)
      (param $completed i32)
      (result i32)
  (local $prefix i32)

  ;; EncounterState::pulses.
  (if (i32.eqz (local.get $phase))
    (then (return (i32.const 0))))

  (if (i32.ge_u (local.get $phase) (i32.const 2))
    (then (return (i32.const 6))))

  ;; Mask containing bits 0 through completed, inclusive.
  (local.set $prefix
    (i32.sub
      (i32.shl
        (i32.const 1)
        (i32.add (local.get $completed) (i32.const 1)))
      (i32.const 1)))

  (i32.popcnt
    (i32.and
      (call $ld_emask (local.get $pair))
      (local.get $prefix))))

(func $ld_eturn (param $pulses i32) (result f64)
  ;; Rust: pulses as f64 * CONTACT_TURN.
  ;; Not repeated floating-point addition.
  (f64.mul
    (f64.convert_i32_u (local.get $pulses))
    (global.get $E_CONTACT_TURN)))
```

The schedule masks represent the complete schedules, not just the hop positions within an individual frame:

```text
PAIR_A = 0x4A52 = 0100 1010 0101 0010
PAIR_B = 0x318C = 0011 0001 1000 1100
```

### 2.2 Forward half-cell geometry

The supplied Rust contact coordinates establish the following axis sequence:

```text
Frame 0: X Y Z Y X
Frame 1: Y Z X Z Y
Frame 2: Z X Y X Z

Lengths: 1 1 2 1 1
```

This computes the actual forward component. It does not wrap the physical displacement at hop 15.

```wat
;; Axis of zero-based hop j, 0 <= j < 15.
(func $ld_eaxis (param $j i32) (result i32)
  (local $frame i32)
  (local $k i32)
  (local $d i32)

  (local.set $frame
    (i32.div_u (local.get $j) (i32.const 5)))

  (local.set $k
    (i32.rem_u (local.get $j) (i32.const 5)))

  ;; Palindrome 0,1,2,1,0.
  (local.set $d
    (if (result i32) (i32.le_u (local.get $k) (i32.const 2))
      (then (local.get $k))
      (else (i32.sub (i32.const 4) (local.get $k)))))

  (i32.rem_u
    (i32.add (local.get $frame) (local.get $d))
    (i32.const 3)))

;; Length in integer half-cells.
(func $ld_elen (param $j i32) (result i32)
  (if (result i32)
      (i32.eq
        (i32.rem_u (local.get $j) (i32.const 5))
        (i32.const 2))
    (then (i32.const 2))
    (else (i32.const 1))))

;; Write all sixteen endpoints, including both ends of the beat.
(func $ld_ebuild_cube
  (local $j i32)
  (local $p i32)
  (local $axis i32)
  (local $len i32)
  (local $x i32)
  (local $y i32)
  (local $z i32)

  (i32.store offset=0 (global.get $ECUBE) (i32.const 0))
  (i32.store offset=4 (global.get $ECUBE) (i32.const 0))
  (i32.store offset=8 (global.get $ECUBE) (i32.const 0))

  (block $done
    (loop $again
      (br_if $done
        (i32.ge_u (local.get $j) (i32.const 15)))

      (local.set $axis (call $ld_eaxis (local.get $j)))
      (local.set $len (call $ld_elen (local.get $j)))

      (if (i32.eqz (local.get $axis))
        (then
          (local.set $x
            (i32.add (local.get $x) (local.get $len)))))

      (if (i32.eq (local.get $axis) (i32.const 1))
        (then
          (local.set $y
            (i32.add (local.get $y) (local.get $len)))))

      (if (i32.eq (local.get $axis) (i32.const 2))
        (then
          (local.set $z
            (i32.add (local.get $z) (local.get $len)))))

      (local.set $j
        (i32.add (local.get $j) (i32.const 1)))

      (local.set $p (call $ld_ecube_addr (local.get $j)))

      (i32.store offset=0 (local.get $p) (local.get $x))
      (i32.store offset=4 (local.get $p) (local.get $y))
      (i32.store offset=8 (local.get $p) (local.get $z))

      (br $again))))

(func $ld_eodd (param $p i32) (result i32)
  (i32.add
    (i32.add
      (i32.and (i32.load offset=0 (local.get $p)) (i32.const 1))
      (i32.and (i32.load offset=4 (local.get $p)) (i32.const 1)))
    (i32.and (i32.load offset=8 (local.get $p)) (i32.const 1))))

;; Six records selected from the integer endpoint array.
(func $ld_ebuild_contacts (param $pair i32)
  (local $h i32)
  (local $i i32)
  (local $p i32)
  (local $q i32)

  (local.set $h (i32.const 1))

  (block $done
    (loop $again
      (br_if $done
        (i32.gt_u (local.get $h) (i32.const 15)))

      (if (call $ld_ehit (local.get $pair) (local.get $h))
        (then
          (local.set $p (call $ld_ecube_addr (local.get $h)))
          (local.set $q (call $ld_econtact_addr (local.get $i)))

          (i32.store offset=0 (local.get $q) (local.get $h))

          (i32.store offset=4 (local.get $q)
            (i32.load offset=0 (local.get $p)))

          (i32.store offset=8 (local.get $q)
            (i32.load offset=4 (local.get $p)))

          (i32.store offset=12 (local.get $q)
            (i32.load offset=8 (local.get $p)))

          (local.set $i
            (i32.add (local.get $i) (i32.const 1)))))

      (local.set $h
        (i32.add (local.get $h) (i32.const 1)))

      (br $again))))
```

The expected `$ECUBE` contents are:

| Hop | x | y | z | Odd count | Contact |
|---:|---:|---:|---:|---:|---|
| 0 | 0 | 0 | 0 | 0 | — |
| 1 | 1 | 0 | 0 | 1 | A |
| 2 | 1 | 1 | 0 | 2 | B |
| 3 | 1 | 1 | 2 | 2 | B |
| 4 | 1 | 2 | 2 | 1 | A |
| 5 | 2 | 2 | 2 | 0 | — |
| 6 | 2 | 3 | 2 | 1 | A |
| 7 | 2 | 3 | 3 | 2 | B |
| 8 | 4 | 3 | 3 | 2 | B |
| 9 | 4 | 3 | 4 | 1 | A |
| 10 | 4 | 4 | 4 | 0 | — |
| 11 | 4 | 4 | 5 | 1 | A |
| 12 | 5 | 4 | 5 | 2 | B |
| 13 | 5 | 6 | 5 | 2 | B |
| 14 | 6 | 6 | 5 | 1 | A |
| 15 | 6 | 6 | 6 | 0 | — |

### 2.3 Two-walker loop descriptors

This directly translates `loops(&EncounterState)`.

The center additions are retained, including additions of zero, to preserve the Rust expression structure.

```wat
(func $ld_eloop_store
      (param $p i32)
      (param $cx f64)
      (param $cy f64)
      (param $cz f64)
      (param $radius f64)
      (param $height f64)
      (param $sign f64)

  (f64.store offset=0  (local.get $p) (local.get $cx))
  (f64.store offset=8  (local.get $p) (local.get $cy))
  (f64.store offset=16 (local.get $p) (local.get $cz))
  (f64.store offset=24 (local.get $p) (local.get $radius))
  (f64.store offset=32 (local.get $p) (local.get $height))
  (f64.store offset=40 (local.get $p) (local.get $sign)))

(func $ld_ebuild_loops
  (local $phase i32)
  (local $joined f64)
  (local $u f64)
  (local $cx f64)
  (local $cy f64)
  (local $cz f64)
  (local $radius f64)
  (local $height f64)
  (local $distance f64)

  (local.set $phase
    (i32.load offset=0 (global.get $ENC)))

  (local.set $joined
    (call $ld_clamp01
      (f64.load offset=16 (global.get $ENC))))

  ;; Separate.
  (if (i32.eqz (local.get $phase))
    (then
      (local.set $radius (f64.const 0.54))
      (local.set $height (f64.const 0.16))
      (local.set $distance (f64.const 0.84))))

  ;; Encounter.
  (if (i32.eq (local.get $phase) (i32.const 1))
    (then
      (local.set $radius
        (f64.add
          (f64.const 0.54)
          (f64.mul (f64.const 0.18) (local.get $joined))))

      (local.set $height
        (f64.add
          (f64.const 0.16)
          (f64.mul (f64.const 0.09) (local.get $joined))))

      (local.set $distance
        (f64.mul
          (f64.const 0.84)
          (f64.sub (f64.const 1.0) (local.get $joined))))))

  ;; Closed.
  (if (i32.eq (local.get $phase) (i32.const 2))
    (then
      (local.set $cx (f64.const -0.42))
      (local.set $cz (f64.const 0.08))
      (local.set $radius (f64.const 0.52))
      (local.set $height (f64.const 0.15))))

  ;; Scale.
  (if (i32.eq (local.get $phase) (i32.const 3))
    (then
      (local.set $u
        (call $ld_clamp01
          (f64.load offset=32 (global.get $ENC))))

      (local.set $cx
        (f64.mul
          (f64.const -0.42)
          (f64.sub (f64.const 1.0) (local.get $u))))

      (local.set $cz
        (f64.mul
          (f64.const 0.08)
          (f64.sub (f64.const 1.0) (local.get $u))))

      (local.set $radius
        (f64.sub
          (f64.const 0.52)
          (f64.mul (f64.const 0.35) (local.get $u))))

      (local.set $height
        (f64.sub
          (f64.const 0.15)
          (f64.mul (f64.const 0.095) (local.get $u))))))

  ;; First constituent: sign +1.
  (call $ld_eloop_store
    (call $ld_eloop_addr (i32.const 0))
    (f64.add (local.get $cx) (f64.neg (local.get $distance)))
    (f64.add (local.get $cy) (f64.const 0.0))
    (f64.add (local.get $cz) (f64.const 0.0))
    (local.get $radius)
    (local.get $height)
    (f64.const 1.0))

  ;; Second constituent: sign -1.
  (call $ld_eloop_store
    (call $ld_eloop_addr (i32.const 1))
    (f64.add (local.get $cx) (local.get $distance))
    (f64.add (local.get $cy) (f64.const 0.0))
    (f64.add (local.get $cz) (f64.const 0.0))
    (local.get $radius)
    (local.get $height)
    (f64.const -1.0)))
```

### 2.4 Explicit encounter state export

This export deliberately does not modify `$HEADL`, `$PAIR`, `$CELLS`, `$SCRATCH`, `$FLASH`, `$STYLE`, `$PAINT`, or `$OUT`.

It is therefore usable as an independent encounter-state evaluator before integrating scene dispatch.

```wat
(func $ld_encounter_set
      (export "ld_encounter_set")
      (param $phase i32)
      (param $pair i32)
      (param $hop f64)
      (param $join f64)
      (param $orbit f64)
      (param $nesting f64)
      (param $old_ring i32)

  (local $completed i32)
  (local $pulses i32)
  (local $p i32)

  ;; Legal phase and pair are part of the input contract.
  (if (i32.gt_u (local.get $phase) (i32.const 3))
    (then (return)))

  (if (i32.gt_u (local.get $pair) (i32.const 1))
    (then (return)))

  (i32.store offset=0 (global.get $ENC) (local.get $phase))
  (i32.store offset=4 (global.get $ENC) (local.get $pair))

  (f64.store offset=8  (global.get $ENC) (local.get $hop))
  (f64.store offset=16 (global.get $ENC) (local.get $join))
  (f64.store offset=24 (global.get $ENC) (local.get $orbit))
  (f64.store offset=32 (global.get $ENC) (local.get $nesting))

  (i32.store offset=40 (global.get $ENC)
    (i32.ne (local.get $old_ring) (i32.const 0)))

  (local.set $completed
    (call $ld_ecompleted (local.get $hop)))

  (local.set $pulses
    (call $ld_epulses
      (local.get $phase)
      (local.get $pair)
      (local.get $completed)))

  (i32.store offset=44 (global.get $ENC) (local.get $completed))
  (i32.store offset=48 (global.get $ENC) (local.get $pulses))

  (i32.store offset=52 (global.get $ENC)
    (call $ld_emask (local.get $pair)))

  (f64.store offset=56 (global.get $ENC)
    (call $ld_eturn (local.get $pulses)))

  (call $ld_ebuild_cube)
  (call $ld_ebuild_contacts (local.get $pair))
  (call $ld_ebuild_loops)

  (local.set $p
    (call $ld_ecube_addr (local.get $completed)))

  (i32.store offset=64 (global.get $ENC)
    (i32.load offset=0 (local.get $p)))

  (i32.store offset=68 (global.get $ENC)
    (i32.load offset=4 (local.get $p)))

  (i32.store offset=72 (global.get $ENC)
    (i32.load offset=8 (local.get $p)))

  (i32.store offset=76 (global.get $ENC)
    (call $ld_eodd (local.get $p)))

  ;; No records have been generated for this explicit state yet.
  (i32.store offset=80 (global.get $ENC) (i32.const 0))
  (i32.store offset=84 (global.get $ENC) (i32.const 0)))

(func $ld_encounter_step
      (export "ld_encounter_step")
      (param $hop f64)

  (call $ld_encounter_set
    (i32.load offset=0 (global.get $ENC))
    (i32.load offset=4 (global.get $ENC))
    (local.get $hop)
    (f64.load offset=16 (global.get $ENC))
    (f64.load offset=24 (global.get $ENC))
    (f64.load offset=32 (global.get $ENC))
    (i32.load offset=40 (global.get $ENC))))

(func $ld_encounter_ptr
      (export "ld_encounter_ptr")
      (result i32)
  (global.get $ENC))

(func $ld_encounter_cube_ptr
      (export "ld_encounter_cube_ptr")
      (result i32)
  (global.get $ECUBE))

(func $ld_encounter_contacts_ptr
      (export "ld_encounter_contacts_ptr")
      (result i32)
  (global.get $ECONTACT))

(func $ld_encounter_loops_ptr
      (export "ld_encounter_loops_ptr")
      (result i32)
  (global.get $ELOOP))

(func $ld_encounter_completed
      (export "ld_encounter_completed")
      (result i32)
  (i32.load offset=44 (global.get $ENC)))

(func $ld_encounter_pulses
      (export "ld_encounter_pulses")
      (result i32)
  (i32.load offset=48 (global.get $ENC)))

(func $ld_encounter_turn
      (export "ld_encounter_turn")
      (result f64)
  (f64.load offset=56 (global.get $ENC)))
```

An important referee detail is that `EncounterState::pulses()` does not examine `join`. The display layer schedules the approach before the beat begins. Adding a `join >= 1` predicate to `$ld_epulses` would silently change the pure-state contract.

## 3. Exact braid endpoint arithmetic

The following portion implements the backbone and strand arithmetic for all 16 integer endpoints using pinned trigonometric coefficients.

It does not approximate trigonometric functions or require a host trigonometric import.

**Certification prerequisite:** `$ETRIG` must contain the pinned Rust coefficient bits described below. These values are not provided by the original six fragments.

### 3.1 Coefficient ABI

For each `h = 0..14`, define:

```text
a = TAU * h / 15.0

twist(side,phase) =
    4.0 * a
    - 0.28 * sin(3.0 * a)
    + phase * TAU / 3.0
    + if side == 1 { PI } else { 0.0 }
```

Each record is 128 bytes:

| Offset | `f64` |
|---:|---|
| 0 | `cos(a)` |
| 8 | `sin(a)` |
| 16 | `cos(3*a)` |
| 24 | `cos(TAU * (h % 5) / 5.0)` |
| 32 + 16k | `cos(twist)` |
| 40 + 16k | `sin(twist)` |

Here `k = 3*side + phase`.

The threshold values are already represented by the fourth fields of records 1 and 2.

Hop 15 uses record 0. This is essential: evaluating a fresh sine at `TAU` is not equivalent to Rust's `h.rem_euclid(15.0)`.

### 3.2 Separation and endpoint calculation

Append to `35_encounter.wat`:

```wat
;; Address of pinned coefficients for wrapped integer hop h.
(func $ld_etrig_addr (param $h i32) (result i32)
  (i32.add
    (global.get $ETRIG)
    (i32.shl
      (i32.rem_u (local.get $h) (i32.const 15))
      (i32.const 7))))

;; 16 endpoints per curve, 24 bytes per endpoint.
;;
;; curve 0: backbone, side 0
;; curve 1: backbone, side 1
;; curve 2..4: side 0 strands
;; curve 5..7: side 1 strands
(func $ld_esample_addr
      (param $curve i32)
      (param $h i32)
      (result i32)
  (i32.add
    (global.get $ESAMPLE)
    (i32.add
      (i32.mul (local.get $curve) (i32.const 384))
      (i32.mul (local.get $h) (i32.const 24)))))

;; Exact endpoint branch precedes evaluation of the profile.
(func $ld_eseparation
      (param $pair i32)
      (param $h i32)
      (result f64)

  (local $threshold f64)
  (local $v f64)
  (local $a i32)

  (local.set $h
    (i32.rem_u (local.get $h) (i32.const 15)))

  (if (call $ld_ehit (local.get $pair) (local.get $h))
    (then (return (f64.const 0.0))))

  (local.set $a
    (i32.add (local.get $pair) (i32.const 1)))

  (local.set $threshold
    (f64.load offset=24
      (call $ld_etrig_addr (local.get $a))))

  (local.set $v
    (f64.sub
      (f64.load offset=24
        (call $ld_etrig_addr (local.get $h)))
      (local.get $threshold)))

  (if (result f64)
      (f64.ge (local.get $v) (f64.const 0.0))
    (then
      (f64.div
        (local.get $v)
        (f64.sub (f64.const 1.0) (local.get $threshold))))
    (else
      (f64.div
        (local.get $v)
        (f64.add (f64.const 1.0) (local.get $threshold))))))

(func $ld_ebackbone
      (param $lp i32)
      (param $h i32)
      (param $dst i32)

  (local $q i32)
  (local $r f64)
  (local $z f64)

  (local.set $q (call $ld_etrig_addr (local.get $h)))

  (local.set $r
    (f64.mul
      (f64.load offset=24 (local.get $lp))
      (f64.sub
        (f64.const 1.0)
        (f64.mul
          (f64.const 0.145)
          (f64.load offset=16 (local.get $q))))))

  (local.set $z
    (call $ld_eseparation
      (i32.load offset=4 (global.get $ENC))
      (local.get $h)))

  (f64.store offset=0 (local.get $dst)
    (f64.add
      (f64.load offset=0 (local.get $lp))
      (f64.mul
        (local.get $r)
        (f64.load offset=0 (local.get $q)))))

  (f64.store offset=8 (local.get $dst)
    (f64.add
      (f64.load offset=8 (local.get $lp))
      (f64.mul
        (local.get $r)
        (f64.load offset=8 (local.get $q)))))

  (f64.store offset=16 (local.get $dst)
    (f64.add
      (f64.load offset=16 (local.get $lp))
      (f64.mul
        (f64.mul
          (f64.load offset=40 (local.get $lp))
          (f64.load offset=32 (local.get $lp)))
        (local.get $z)))))

(func $ld_estrand
      (param $side i32)
      (param $phase i32)
      (param $h i32)
      (param $dst i32)

  (local $lp i32)
  (local $base i32)
  (local $q i32)
  (local $tw i32)
  (local $k i32)

  (local $z f64)
  (local $neck f64)
  (local $tube f64)
  (local $radial f64)
  (local $vertical f64)

  (local.set $lp
    (call $ld_eloop_addr (local.get $side)))

  (local.set $base
    (call $ld_esample_addr (local.get $side) (local.get $h)))

  (local.set $q
    (call $ld_etrig_addr (local.get $h)))

  (local.set $k
    (i32.add
      (i32.mul (local.get $side) (i32.const 3))
      (local.get $phase)))

  (local.set $tw
    (i32.add
      (local.get $q)
      (i32.add
        (i32.const 32)
        (i32.shl (local.get $k) (i32.const 4)))))

  (local.set $z
    (call $ld_eseparation
      (i32.load offset=4 (global.get $ENC))
      (local.get $h)))

  (local.set $neck
    (f64.min
      (f64.mul
        (f64.abs (local.get $z))
        (f64.const 4.0))
      (f64.const 1.0)))

  ;; radius * 0.105 * neck
  (local.set $tube
    (f64.mul
      (f64.mul
        (f64.load offset=24 (local.get $lp))
        (f64.const 0.105))
      (local.get $neck)))

  (local.set $radial
    (f64.mul
      (local.get $tube)
      (f64.load offset=0 (local.get $tw))))

  (local.set $vertical
    (f64.mul
      (local.get $tube)
      (f64.load offset=8 (local.get $tw))))

  (f64.store offset=0 (local.get $dst)
    (f64.add
      (f64.load offset=0 (local.get $base))
      (f64.mul
        (local.get $radial)
        (f64.load offset=0 (local.get $q)))))

  (f64.store offset=8 (local.get $dst)
    (f64.add
      (f64.load offset=8 (local.get $base))
      (f64.mul
        (local.get $radial)
        (f64.load offset=8 (local.get $q)))))

  (f64.store offset=16 (local.get $dst)
    (f64.add
      (f64.load offset=16 (local.get $base))
      (local.get $vertical))))

(func $ld_encounter_samples
      (export "ld_encounter_samples")
      (result i32)

  (local $side i32)
  (local $phase i32)
  (local $h i32)
  (local $curve i32)
  (local $lp i32)

  ;; Refuse to present zero-filled coefficient memory as geometry.
  (if (i32.ne
        (i32.load offset=88 (global.get $ENC))
        (i32.const 1))
    (then (return (i32.const 0))))

  (block $s_done
    (loop $s_again
      (br_if $s_done
        (i32.ge_u (local.get $side) (i32.const 2)))

      (local.set $lp
        (call $ld_eloop_addr (local.get $side)))

      (local.set $h (i32.const 0))

      (block $h_done
        (loop $h_again
          (br_if $h_done
            (i32.gt_u (local.get $h) (i32.const 15)))

          (call $ld_ebackbone
            (local.get $lp)
            (local.get $h)
            (call $ld_esample_addr
              (local.get $side)
              (local.get $h)))

          (local.set $phase (i32.const 0))

          (block $p_done
            (loop $p_again
              (br_if $p_done
                (i32.ge_u (local.get $phase) (i32.const 3)))

              (local.set $curve
                (i32.add
                  (i32.const 2)
                  (i32.add
                    (i32.mul (local.get $side) (i32.const 3))
                    (local.get $phase))))

              (call $ld_estrand
                (local.get $side)
                (local.get $phase)
                (local.get $h)
                (call $ld_esample_addr
                  (local.get $curve)
                  (local.get $h)))

              (local.set $phase
                (i32.add (local.get $phase) (i32.const 1)))

              (br $p_again)))

          (local.set $h
            (i32.add (local.get $h) (i32.const 1)))

          (br $h_again)))

      (local.set $side
        (i32.add (local.get $side) (i32.const 1)))

      (br $s_again)))

  (global.get $ESAMPLE))
```

This endpoint kernel evaluates the two independent backbones and six strands. It does not yet implement the fractional `150`-segment or `60`-segment drawing grids.

### 3.3 Local coincidence readout

Use the two calculated backbone positions rather than returning zero based on schedule membership.

Otherwise a planted separation fault could survive the gate.

```wat
(func $ld_edistance2
      (param $a i32)
      (param $b i32)
      (result f64)

  (local $dx f64)
  (local $dy f64)
  (local $dz f64)

  (local.set $dx
    (f64.sub
      (f64.load offset=0 (local.get $a))
      (f64.load offset=0 (local.get $b))))

  (local.set $dy
    (f64.sub
      (f64.load offset=8 (local.get $a))
      (f64.load offset=8 (local.get $b))))

  (local.set $dz
    (f64.sub
      (f64.load offset=16 (local.get $a))
      (f64.load offset=16 (local.get $b))))

  (f64.add
    (f64.add
      (f64.mul (local.get $dx) (local.get $dx))
      (f64.mul (local.get $dy) (local.get $dy)))
    (f64.mul (local.get $dz) (local.get $dz))))

(func $ld_encounter_r2
      (export "ld_encounter_r2")
      (param $h i32)
      (result f64)

  (if (i32.gt_u (local.get $h) (i32.const 15))
    (then (return (f64.const -1.0))))

  (if (i32.ne
        (i32.load offset=88 (global.get $ENC))
        (i32.const 1))
    (then (return (f64.const -1.0))))

  ;; Evaluate the actual two positions for the current state.
  (call $ld_ebackbone
    (call $ld_eloop_addr (i32.const 0))
    (local.get $h)
    (call $ld_esample_addr (i32.const 0) (local.get $h)))

  (call $ld_ebackbone
    (call $ld_eloop_addr (i32.const 1))
    (local.get $h)
    (call $ld_esample_addr (i32.const 1) (local.get $h)))

  (call $ld_edistance2
    (call $ld_esample_addr (i32.const 0) (local.get $h))
    (call $ld_esample_addr (i32.const 1) (local.get $h))))
```

For the joined encounter:

\[
r^2(h)=
\begin{cases}
0,&h\in\mathrm{schedule},\\
>0,&h\notin\mathrm{schedule}.
\end{cases}
\]

This is geometric coincidence, not the existing scene's adjacency test `xP - xT == 1`.

## 4. `50_marks.wat` — complete 52-byte packing primitive

Do not modify `$ld_put`.

Its implicit conventions are incompatible with a general encounter record:

- It always writes zero angle.
- It always writes zero detail.
- It requires a legacy paint slot.
- It reserves eight tagged records.
- It does not distinguish solid and thin streams.

Instead, introduce a separate encounter packer.

### 4.1 General record writer

Append:

```wat
;; =====================================================================
;; Scene 14 -- complete Instance packing.
;;
;; rgba: packed little-endian RGBA, red in the low byte.
;; index: target record number, 0..2047.
;;
;; No legacy style lookup.
;; No budget policy here: the encounter stream owns admission.
;; =====================================================================

(func $ld_eput52
      (param $index i32)
      (param $kind i32)

      (param $px f64)
      (param $py f64)
      (param $pz f64)

      (param $sx f64)
      (param $sy f64)
      (param $sz f64)

      (param $ax f64)
      (param $ay f64)
      (param $az f64)

      (param $angle f64)
      (param $rgba i32)
      (param $tag i32)
      (param $detail i32)
      (param $flags i32)
      (param $variant i32)

  (local $r i32)
  (local $k i32)

  (if (i32.ge_u (local.get $index) (i32.const 2048))
    (then (return)))

  (local.set $r
    (i32.add
      (global.get $MARKS)
      (i32.mul (local.get $index) (i32.const 52))))

  ;; Zero the entire Instance before storing any fields.
  (block $done
    (loop $again
      (br_if $done
        (i32.ge_u (local.get $k) (i32.const 52)))

      (i32.store
        (i32.add (local.get $r) (local.get $k))
        (i32.const 0))

      (local.set $k
        (i32.add (local.get $k) (i32.const 4)))

      (br $again)))

  ;; pos
  (f32.store offset=0 (local.get $r)
    (f32.demote_f64 (local.get $px)))

  (f32.store offset=4 (local.get $r)
    (f32.demote_f64 (local.get $py)))

  (f32.store offset=8 (local.get $r)
    (f32.demote_f64 (local.get $pz)))

  ;; size
  (f32.store offset=12 (local.get $r)
    (f32.demote_f64 (local.get $sx)))

  (f32.store offset=16 (local.get $r)
    (f32.demote_f64 (local.get $sy)))

  (f32.store offset=20 (local.get $r)
    (f32.demote_f64 (local.get $sz)))

  ;; aux
  (f32.store offset=24 (local.get $r)
    (f32.demote_f64 (local.get $ax)))

  (f32.store offset=28 (local.get $r)
    (f32.demote_f64 (local.get $ay)))

  (f32.store offset=32 (local.get $r)
    (f32.demote_f64 (local.get $az)))

  ;; angle
  (f32.store offset=36 (local.get $r)
    (f32.demote_f64 (local.get $angle)))

  ;; remaining 12 bytes
  (i32.store offset=40 (local.get $r) (local.get $rgba))
  (i32.store offset=44 (local.get $r) (local.get $tag))

  (i32.store8 offset=48 (local.get $r) (local.get $kind))
  (i32.store8 offset=49 (local.get $r) (local.get $detail))
  (i32.store8 offset=50 (local.get $r) (local.get $flags))
  (i32.store8 offset=51 (local.get $r) (local.get $variant)))
```

### 4.2 RGBA composition and endpoint equality

The Rust `rod()` and `line()` functions compare the **demoted endpoint coordinates**, not their original `f64` representations.

The comparison must also treat positive and negative zero as numerically equal.

```wat
(func $ld_ergba
      (param $rgb i32)
      (param $alpha i32)
      (result i32)

  (i32.or
    (i32.and (local.get $rgb) (i32.const 0x00FFFFFF))
    (i32.shl (local.get $alpha) (i32.const 24))))

(func $ld_ep32_equal
      (param $a i32)
      (param $b i32)
      (result i32)

  (i32.and
    (i32.and
      (f32.eq
        (f32.demote_f64 (f64.load offset=0 (local.get $a)))
        (f32.demote_f64 (f64.load offset=0 (local.get $b))))
      (f32.eq
        (f32.demote_f64 (f64.load offset=8 (local.get $a)))
        (f32.demote_f64 (f64.load offset=8 (local.get $b)))))
    (f32.eq
      (f32.demote_f64 (f64.load offset=16 (local.get $a)))
      (f32.demote_f64 (f64.load offset=16 (local.get $b))))))
```

### 4.3 Sphere emission

The sphere helper takes the fully computed `f64` position from a 24-byte point.

```wat
(func $ld_esphere
      (param $index i32)
      (param $p i32)
      (param $radius f64)
      (param $rgb i32)
      (param $alpha i32)
      (param $variant i32)
      (result i32)

  (if (i32.ge_u (local.get $index) (i32.const 2048))
    (then (return (local.get $index))))

  (call $ld_eput52
    (local.get $index)
    (i32.const 7)

    (f64.load offset=0 (local.get $p))
    (f64.load offset=8 (local.get $p))
    (f64.load offset=16 (local.get $p))

    (local.get $radius)
    (f64.const 0.0)
    (f64.const 0.0)

    (f64.const 0.0)
    (f64.const 0.0)
    (f64.const 0.0)

    (f64.const 0.0)

    (call $ld_ergba (local.get $rgb) (local.get $alpha))

    (i32.const 0)
    (i32.const 0)
    (i32.const 0)
    (local.get $variant))

  (i32.add (local.get $index) (i32.const 1)))
```

### 4.4 Rod and line emission

Both use the same endpoint packing in the supplied Rust, with a different kind, width, and variant.

```wat
(func $ld_esegment
      (param $index i32)
      (param $kind i32)
      (param $a i32)
      (param $b i32)
      (param $width f64)
      (param $rgb i32)
      (param $alpha i32)
      (param $variant i32)
      (result i32)

  (if (i32.ge_u (local.get $index) (i32.const 2048))
    (then (return (local.get $index))))

  ;; Rust rod/line: if p32(a) == p32(b) { return; }
  (if (call $ld_ep32_equal (local.get $a) (local.get $b))
    (then (return (local.get $index))))

  (call $ld_eput52
    (local.get $index)
    (local.get $kind)

    (f64.load offset=0 (local.get $a))
    (f64.load offset=8 (local.get $a))
    (f64.load offset=16 (local.get $a))

    (local.get $width)
    (f64.const 0.0)
    (f64.const 0.0)

    (f64.load offset=0 (local.get $b))
    (f64.load offset=8 (local.get $b))
    (f64.load offset=16 (local.get $b))

    (f64.const 0.0)

    (call $ld_ergba (local.get $rgb) (local.get $alpha))

    (i32.const 0)
    (i32.const 0)
    (i32.const 0)
    (local.get $variant))

  (i32.add (local.get $index) (i32.const 1)))
```

### 4.5 Box emission

`draw_walk_inset()` and `draw_blocks()` require this implementation. Omitting it cannot produce the reference stream.

```wat
(func $ld_ebox
      (param $index i32)
      (param $p i32)
      (param $side f64)
      (param $rgb i32)
      (param $alpha i32)
      (result i32)

  (if (i32.ge_u (local.get $index) (i32.const 2048))
    (then (return (local.get $index))))

  (call $ld_eput52
    (local.get $index)
    (i32.const 5)

    (f64.load offset=0 (local.get $p))
    (f64.load offset=8 (local.get $p))
    (f64.load offset=16 (local.get $p))

    (local.get $side)
    (local.get $side)
    (local.get $side)

    (f64.const 0.0)
    (f64.const 0.0)
    (f64.const 0.0)

    (f64.const 0.0)

    (call $ld_ergba (local.get $rgb) (local.get $alpha))

    (i32.const 0)
    (i32.const 0)
    (i32.const 0)
    (i32.const 0))

  (i32.add (local.get $index) (i32.const 1)))
```

These wrappers use the existing ladder convention of zero tag, detail, and flags. `Instance::new` must be checked before certifying that those defaults are also correct for the encounter referee.

## 5. Required `$ld_encounter_marks` contract

The supplied renderer produces two vectors. The existing kernel has one mark buffer.

The least disruptive proposed serialization is:

```text
MARKS
  ├── solid[0]
  ├── ...
  ├── solid[solid_count - 1]
  ├── thin[0]
  ├── ...
  └── thin[thin_count - 1]

HEADL + 16 = solid_count + thin_count
ENC   + 80 = solid_count
ENC   + 84 = thin_count
```

The equivalent Rust referee serialization must explicitly be:

```rust
let marks = encounter_marks(&state);

let solid_count = marks.solid.len();
let thin_count = marks.thin.len();

for instance in marks.solid.iter().chain(marks.thin.iter()) {
    // Existing canonical 52-byte Instance packing.
}
```

The certification target is **`encounter_marks()`**, not:

- `marks_at(k)`;
- `tiles_in`;
- `output`;
- `faded`;
- viewport fitting;
- display easing;
- elapsed time.

`marks_at(k)` performs additional `f32` multiplications that belong outside this contract.

### Required emission order

| Stage | Solid stream | Thin stream |
|---|---|---|
| 1 | First loop, RGB strands, 150 segments each | — |
| 2 | First loop hop spheres and active sphere | — |
| 3 | Second loop, RGB strands, 150 segments each | — |
| 4 | Second loop hop spheres and active sphere | — |
| 5 | Six contact spheres when joined | Local hot-contact halo |
| 6a | Encounter inset contact spheres | Three boxes, 15 lines |
| 6b | Closed words, nodes, moving guides | Word rim and dashed paths |
| 6c | Neighbour's 360 strand rods and link guide | 32 polar-link lines |
| 6d | — | 27 children, parent, preview, three axes |
| 7 | Optional old-ring support rod | Optional old ring |

The renderer must preserve order independently within each stream. Interleaving records in Rust function-call order would produce a different byte sequence.

### Structural count fixtures

For ordinary finite inputs with nondegenerate segments, `old_ring=false`, and no active local halo:

| State | Solid | Thin | Total |
|---|---:|---:|---:|
| Separate | 932 | 0 | 932 |
| Encounter, before join | 938 | 18 | 956 |
| Encounter, joined | 932 | 18 | 950 |
| Closed, joined | 1310 | 65 | 1375 |
| Scale, joined, nesting 0 | 926 | 0 | 926 |
| Scale, joined, nesting 1 | 926 | 32 | 958 |

For example, the closed solid count is:

```text
900  main strand rods
 20  main loop endpoint and active spheres
  6  contact spheres
 16  word spheres
  3  copy nodes
  4  candidate return guides
360  neighbour strand rods
  1  polar-link guide
----
1310
```

The closed thin count is:

```text
 1  active-word rim
32  candidate return dashes
32  polar-link segments
--
65
```

The hot-ring and old-ring count increments cannot be established without `push_ring`.

**I would not add a placeholder `$ld_encounter_marks` returning zero or an approximate record stream.** Either would make the new scene appear implemented while guaranteeing failure of the requested bit-equality gate.

## 6. 16-word orbit, three copies, and polar link

The three components have distinct mathematical status.

### 6.1 Even-parity word membership

The exact five-bit even-parity predicate is implementable independently of the unknown `sixteen_words()` ordering.

```wat
(func $ld_encounter_even_word
      (export "ld_encounter_even_word")
      (param $word i32)
      (result i32)

  (if (i32.gt_u (local.get $word) (i32.const 31))
    (then (return (i32.const 0))))

  (i32.eqz
    (i32.and
      (i32.popcnt (local.get $word))
      (i32.const 1))))
```

The membership set is:

```text
0, 3, 5, 6, 9, 10, 12, 15,
17, 18, 20, 23, 24, 27, 29, 30
```

This establishes membership, not the display ordering, `q6` assignments, or word colours. Those remain controlled by `beat.rs`.

### 6.2 Three-copy nodes

The node coordinates are completely specified:

```wat
;; Write three illustrative copy nodes, 24 bytes each.
;; Does not claim or calculate physical inter-copy transfer.
(func $ld_encounter_copy_nodes
      (export "ld_encounter_copy_nodes")
      (result i32)

  (local $center i32)
  (local $i i32)
  (local $p i32)
  (local $dx f64)

  (local.set $center (global.get $ELOOP))

  (block $done
    (loop $again
      (br_if $done
        (i32.ge_u (local.get $i) (i32.const 3)))

      (local.set $p
        (i32.add
          (global.get $ERETURN)
          (i32.mul (local.get $i) (i32.const 24))))

      (local.set $dx
        (if (result f64) (i32.eqz (local.get $i))
          (then (f64.const -0.35))
          (else
            (if (result f64)
                (i32.eq (local.get $i) (i32.const 1))
              (then (f64.const 0.0))
              (else (f64.const 0.35))))))

      (f64.store offset=0 (local.get $p)
        (f64.add
          (f64.load offset=0 (local.get $center))
          (local.get $dx)))

      (f64.store offset=8 (local.get $p)
        (f64.add
          (f64.load offset=8 (local.get $center))
          (f64.const 0.0)))

      (f64.store offset=16 (local.get $p)
        (f64.add
          (f64.load offset=16 (local.get $center))
          (f64.const -0.48)))

      (local.set $i
        (i32.add (local.get $i) (i32.const 1)))

      (br $again)))

  (global.get $ERETURN))
```

For the closed phase these nodes are:

```text
node 0 = (-0.42 - 0.35, 0, 0.08 - 0.48)
node 1 = (-0.42 + 0.00, 0, 0.08 - 0.48)
node 2 = (-0.42 + 0.35, 0, 0.08 - 0.48)
```

Their candidate paths are the two adjacent pairs, each drawn in two directions. They must not be represented as measured transfer probabilities.

### 6.3 Polar gauge link

The supplied mathematical contract is:

\[
M_{yx}=X_y^\dagger U X_x,
\]

\[
M'_{yx}=g_y^\dagger M_{yx}g_x,
\]

and, for a supplied unitary polar factor,

\[
L'_{yx}=g_y^\dagger L_{yx}g_x.
\]

The renderer instead draws the illustrative filament:

\[
p(u)=
(1-u)a+ub+
\begin{bmatrix}
0\\
0.047\sin(\pi u)\cos(2\tau u)\\
0.047\sin(\pi u)\sin(2\tau u)
\end{bmatrix}.
\]

These are not interchangeable computations.

No basis matrices `X_x`, `X_y`, joint operator `U`, physical polar factor, or return-channel matrices are supplied. Consequently, the physical return-algebra gate must remain separate from the mark and geometric gates.

## 7. `G-L7*` / `P-L7*` certification checklist

The existing source already refers to `G-L7` as a legacy mark-decoding gate. Preserve it. Use suffixed IDs for the encounter extension.

### G-L7a — integer forward geometry

For both schedules, evaluate every integer hop `0..15`.

Require:

```text
cube_pos(0)  == [0,0,0]
cube_pos(5)  == [2,2,2]
cube_pos(10) == [4,4,4]
cube_pos(15) == [6,6,6]
```

Compare all 192 bytes of `$ECUBE` against independently generated Rust coordinates.

For each frame `f` and each `i = 0..5`:

\[
p(5f+i)+p(5f+5-i)=p(5f)+p(5f+5).
\]

Require odd counts:

```text
0,1,2,2,1,0
```

**Plants**

| Plant | Mutation | Required conviction |
|---|---|---|
| `P-L7a1` | Central hop length `2 → 1` | Forward endpoint mismatch |
| `P-L7a2` | Remove frame-axis rotation | Interior coordinate mismatch |
| `P-L7a3` | Wrap physical hop 15 to hop 0 | Final displacement mismatch |
| `P-L7a4` | Change palindrome `a,b,c,b,a` to `a,b,c,a,b` | Reflection mismatch |

### G-L7b — exact contact selection

Require exactly six distinct contacts per schedule.

```text
PAIR_A: 1,4,6,9,11,14
PAIR_B: 2,3,7,8,12,13
```

Require:

```text
mask_A == 0x4A52
mask_B == 0x318C

popcnt(mask_A) == 6
popcnt(mask_B) == 6

mask_A & mask_B == 0
```

Compare every `$ECONTACT` record with the Rust `exact_pair_coordinates` fixtures.

For every integer hop:

```text
PAIR_A.contains(h) == (odd_count(cube_pos(h)) == 1)
PAIR_B.contains(h) == (odd_count(cube_pos(h)) == 2)
```

**Plants**

| Plant | Mutation | Required conviction |
|---|---|---|
| `P-L7b1` | Swap A/B masks | Stratum mismatch |
| `P-L7b2` | Replace A hop 4 with 5 | Interior-contact violation |
| `P-L7b3` | Replace B hop 13 with 14 | Coordinate mismatch |
| `P-L7b4` | Duplicate a contact record | Exhaustiveness mismatch |

### G-L7c — exact local coincidence

Prerequisite: pinned trigonometric arithmetic.

For each pair, use:

```text
phase   = Encounter
join    = 1.0
orbit   = 0.0
nesting = 0.0
```

For each `h=1..15`:

```text
r2 = (dx*dx + dy*dy) + dz*dz

scheduled:     r2 == 0.0
not scheduled: r2 > 0.0
```

At each contact, compare:

```text
backbone_A(h) == backbone_B(h)

strand_A(h,0) == backbone_A(h)
strand_A(h,1) == backbone_A(h)
strand_A(h,2) == backbone_A(h)

strand_B(h,0) == backbone_A(h)
strand_B(h,1) == backbone_A(h)
strand_B(h,2) == backbone_A(h)
```

Also require:

```text
backbone(side,0) == backbone(side,15)
strand(side,k,0) == strand(side,k,15)
```

Use exact floating-point equality for coincidence. Do not introduce an epsilon.

Run a second fixture with `join=0.5`, requiring the constituent centers to remain separated.

**Plants**

| Plant | Mutation | Required conviction |
|---|---|---|
| `P-L7c1` | Replace exact separation zero with `1e-12` | Nonzero contact distance |
| `P-L7c2` | Change second sign `-1 → +1` | Coincidence at nonscheduled hops |
| `P-L7c3` | Replace neck with constant `1.0` | Strand collapse failure |
| `P-L7c4` | Suppress integer-hop wrapping | Closed endpoint failure |
| `P-L7c5` | Return literal zero for every distance | Nonscheduled-distance failure |
| `P-L7c6` | Offset only the second center | Contact-distance failure |

### G-L7d — kept-turn stacking

Require exact Rust `f64::to_bits` equality for the stored turn.

The implementation is:

```text
theta = (pulses as f64) * (PI / 24.0)
```

Not:

```text
theta += PI / 24.0
```

Repeated addition is a different floating-point program.

| Completed frame | Pulses | Kept turn |
|---:|---:|---|
| 0 | 0 | 0 |
| 1 | 2 | π/12 |
| 2 | 4 | π/6 |
| 3 | 6 | π/4 |

Required endpoint bits:

```text
CONTACT_TURN       = 0x3FC0C152382D7365
6 * CONTACT_TURN   = 0x3FE921FB54442D18
PI / 4             = 0x3FE921FB54442D18
```

Require the supplied overlap endpoint:

```text
record_overlap(0) == 1.0
record_overlap(6) == 0.0
```

The latter is a literal endpoint branch in Rust, not `cos(PI/2)` evaluated numerically.

For every scheduled contact `h`, check:

```text
next_down(h)
h
next_up(h)
```

The pulse count must change at `h`, not before or after.

**Plants**

| Plant | Mutation | Required conviction |
|---|---|---|
| `P-L7d1` | `h <= completed` becomes `h < completed` | Boundary count mismatch |
| `P-L7d2` | `PI/24 → PI/12` | Turn mismatch |
| `P-L7d3` | Repeated floating-point addition | Intermediate or final bit mismatch |
| `P-L7d4` | Reset turn at frame boundary | Kept-turn failure |
| `P-L7d5` | Return numerical `cos(PI/2)` at six | Exact overlap endpoint failure |
| `P-L7d6` | Count contacts during Separate | Phase-policy mismatch |

Strictly, the kept parameter is a 45° turn. The eigenrecord separation is the quarter-turn, \(2\theta=\pi/2\).

### G-L7e — certified packed mark equality

Prerequisites:

- Actual `beat.rs` helpers.
- Actual `Kind` discriminants.
- Actual `Instance::new` defaults.
- Pinned trigonometric implementation.
- Agreed solid/thin serialization and encounter budget policy.

For every tested state:

```text
wasm.solid_count == rust.solid.len()
wasm.thin_count  == rust.thin.len()
wasm.mark_count  == rust.solid.len() + rust.thin.len()
```

Then compare the complete byte ranges:

```text
MARKS[0 .. 52 * solid_count]

MARKS[
    52 * solid_count
    ..
    52 * (solid_count + thin_count)
]
```

Compare each byte, not merely the digest.

Each record must satisfy the existing packing layout:

| Bytes | Field |
|---|---|
| `0..11` | pos |
| `12..23` | size |
| `24..35` | aux |
| `36..39` | angle |
| `40..43` | rgba |
| `44..47` | tag |
| `48` | kind |
| `49` | detail |
| `50` | flags |
| `51` | variant |

On first mismatch, report:

```text
phase
pair
hop bits
join bits
orbit bits
nesting bits
old_ring
stream
record index
record offset
field
Rust bytes
WASM bytes
```

**Plants**

| Plant | Mutation | Required conviction |
|---|---|---|
| `P-L7e1` | Demote an intermediate radius | Packed size mismatch |
| `P-L7e2` | Swap RGB strand iteration | First differing ordered record |
| `P-L7e3` | Set second constituent to glow | Variant mismatch |
| `P-L7e4` | Emit duplicate shared-contact endpoints | Count mismatch |
| `P-L7e5` | Substitute Rod for Line | Kind mismatch |
| `P-L7e6` | Interleave thin and solid records | Stream-order mismatch |
| `P-L7e7` | Compare endpoints as `f64` instead of `f32` | Degenerate-segment fixture mismatch |
| `P-L7e8` | Change hot predicate `<0.65` to `<=0.65` | Hot-boundary fixture mismatch |
| `P-L7e9` | Leave previous record's detail byte | Dirty-buffer mismatch |
| `P-L7e10` | Change Rod aux endpoint | Aux byte mismatch |

The gate should dirty the destination buffer before emission so that failure to initialize a field cannot survive because WASM memory originally happened to be zero.

### G-L7f — orbit, copies, and transport illustration

Require:

```text
16 distinct even-parity words
3 copy nodes
4 moving candidate-return guides
32 dashed transfer segments
360 neighbour strand rods
32 polar-link segments
1 polar-link guide
```

Compare word ordering, word charges, colours, and all resulting packed positions directly with `sixteen_words()` and `word_colour()`.

**Plants**

| Plant | Mutation | Required conviction |
|---|---|---|
| `P-L7f1` | Admit an odd-parity word | Word membership failure |
| `P-L7f2` | Swap two word indices | Ordered orbit mismatch |
| `P-L7f3` | Change active index 15 to 14 | Active-word mismatch |
| `P-L7f4` | Remove one candidate path direction | Segment-count mismatch |
| `P-L7f5` | Change polar-link twist from two turns to one | Link geometry mismatch |
| `P-L7f6` | Treat guide position as a probability readout | Referee state mismatch |

This gate does not certify physical inter-copy transfer.

### G-L7g — legacy isolation

Run all existing `G-L1` through `G-L6e` scripts and the existing mark-decoding gate without altering their reference images.

Additionally:

1. Initialize a legacy WALK scene.
2. Snapshot all legacy regions.
3. Call `ld_encounter_set` and `ld_encounter_step`.
4. Compare every legacy region with its snapshot.
5. Repeat using a legacy MEET scene.

For state-only encounter calls, require byte equality of:

```text
HEADL
CELLS
SCRATCH
PAIR
FLASH
OUT
STYLE
PAINT
MARKS
```

Because the encounter extensions add exports, any existing exact-export allowlist must be extended deliberately. The original export signatures must remain unchanged.

**Plants**

| Plant | Mutation | Required conviction |
|---|---|---|
| `P-L7g1` | Move `$PAIR` | Legacy memory gate |
| `P-L7g2` | Write encounter turn into `HEADL+152` | WALK isolation gate |
| `P-L7g3` | Reuse legacy `$PAIR` as loop storage | MEET isolation gate |
| `P-L7g4` | Change legacy `$ld_put` | Legacy packed-mark gate |
| `P-L7g5` | Change legacy `$ld_meet_frame` adjacency | Existing G-L6 family |
| `P-L7g6` | Grow memory to five pages | Memory-contract gate |

### G-L7h — physical return algebra

Keep this gate **STAKED**.

It requires a separately specified joint transfer operator and physical projection data. Its eventual obligations are:

- Accessibility.
- Transfer between distinct copies.
- Scalar commutant.
- Noncommuting reductions.
- Nonzero CP determinant.
- Physical projected transport.
- Physical two-walker closure witness.

The displayed paths must not be used as evidence that these obligations have passed.

## 8. Assembly

The supplied WAT additions are module fragments following the existing concatenation convention.

```sh
cd engine/kernel

{
    printf '(module\n'

    cat src_ladder/00_memory.wat
    cat src_ladder/10_style.wat
    cat src_ladder/20_walk.wat
    cat src_ladder/30_meet.wat
    cat src_ladder/35_encounter.wat
    cat src_ladder/40_totals.wat
    cat src_ladder/50_marks.wat

    printf ')\n'
} > ladder.wat

wat2wasm ladder.wat -o ladder.wasm
wasm-validate ladder.wasm
```

I have not executed `wat2wasm` or the Rust gates here, so this is not a claim of assembly or certification success.

## 9. Remaining files needed for the exact patch

To complete the actual `$ld_encounter_marks`, including fractional braid coordinates, word orbit, candidate returns, ring geometry, and polar-link records, the missing referee inputs are:

```text
engine/crates/holon-draw-ladder/src/scenes/frame/beat.rs
    push_ring
    sixteen_words
    word_colour
    word descriptor
    PHASE_RGB
    AMBER
    BONE
    SAGE
    VARIANT_GLOW
    VARIANT_METAL

engine/crates/holon-draw-ladder/src/scenes/frame/grid.rs
    braid_substeps

holon-draw
    Kind
    Instance::new
    Instance::pack_as

engine/kernel
    SPEC_LADDER.md sections 1, 2, 5, 6
    gate_ladder.mjs
    plants_ladder.mjs
```

The transcendental contract must also be selected. For unrestricted explicit `hop` and `orbit` values, the appropriate solution is a **shared, pinned deterministic trigonometric implementation in Rust and hand-written WAT**, rather than a finite endpoint table or browser `Math.sin` imports.

Until those dependencies are fixed, the integer kernel, schedule, descriptor arithmetic, and record-packing primitive above are the defensible implementation boundary. The complete encounter mark stream and physical return algebra remain uncertified.
