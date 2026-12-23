// Text edits for scratch builds of the family. Each `from` must occur exactly once in its file
// (build.mjs refuses otherwise). Nothing here writes to the repository.
//
// 1. INSTR: a behaviour-neutral event log at 0x2f0000 (count) and 0x2f0010 (16-byte events),
//    inside the family's free range [0x2e8080, 0x300000). Kinds (low byte; high bits carry $L):
//      1 $shift (axis, w, inv)        2 $fd_encounter (inv)       3 $travel (code, j)
//      4 $scatter_contacts (h)        5 $pair_shift (walker, axis | w<<4, inv)
//      6 $contact (inv, active)       7 $port (inject)
// 2. AMEND_A: the pulse reads bit h+1 after hop h (one edit in $fd_hit; the contact tier's $pair_run
//    reads rs_hit's bit h+1 the same way).
// 3. AMEND_B: the pulse moves before the shift (fd_beat, fd_beat_inv, rd_step, rd_unstep, $pair_run).
// 4. Plants on the reader: P-RD2's text, and the old placement fd_hit(h-1) on the amended family.

export const LOG = 0x2f0000;

const DBG = `(func $dbg (param $kind i32) (param $a i32) (param $b i32) (param $c i32)
  (local $n i32)
  (local $p i32)
  (local.set $n (i32.load (i32.const 0x2f0000)))
  (if (i32.lt_u (local.get $n) (i32.const 4000))
    (then
      (local.set $p (i32.add (i32.const 0x2f0010) (i32.shl (local.get $n) (i32.const 4))))
      (i32.store (local.get $p) (local.get $kind))
      (i32.store offset=4 (local.get $p) (local.get $a))
      (i32.store offset=8 (local.get $p) (local.get $b))
      (i32.store offset=12 (local.get $p) (local.get $c))))
  (i32.store (i32.const 0x2f0000) (i32.add (local.get $n) (i32.const 1))))

`;

const E20 = '20_encounter_simd.wat', EC = 'contact.wat', ER = '60_reader_simd.wat';

export const INSTR_FAMILY = [
  { file: E20, from: '(func $mask (param $pair i32) (result i32)', to: DBG + '(func $mask (param $pair i32) (result i32)' },
  { file: E20, from: '(local.set $stride', to: '(call $dbg (i32.or (i32.const 1) (i32.shl (global.get $L) (i32.const 8))) (local.get $axis) (local.get $w) (local.get $inv))\n  (local.set $stride' },
  { file: E20, from: '(func $fd_encounter (param $inv i32)', to: '(func $fd_encounter (param $inv i32)\n  (call $dbg (i32.or (i32.const 2) (i32.shl (global.get $L) (i32.const 8))) (local.get $inv) (i32.const 0) (i32.const 0))' },
  { file: E20, from: '(func $travel (param $code i32)\n  (local $p i32)\n  (local $end i32)\n  (local $d v128)\n', to: '(func $travel (param $code i32)\n  (local $p i32)\n  (local $end i32)\n  (local $d v128)\n  (call $dbg (i32.const 3) (local.get $code) (i32.load (i32.const 8)) (i32.const 0))\n' },
  { file: E20, from: '(local $link i32)\n', to: '(local $link i32)\n  (call $dbg (i32.const 4) (i32.load (i32.const 8)) (i32.const 0) (i32.const 0))\n' },
];

export const INSTR_CONTACT = [
  { file: EC, from: '(local $fp v128) (local $fm v128) (local $temp v128)', to: '(local $fp v128) (local $fm v128) (local $temp v128)\n  (call $dbg (i32.const 5) (local.get $j) (i32.or (local.get $a) (i32.shl (local.get $w) (i32.const 4))) (local.get $inv))' },
  { file: EC, from: '(local $v v128) (local $i i32) (local $u v128) (local $c v128) (local $b v128)', to: '(local $v v128) (local $i i32) (local $u v128) (local $c v128) (local $b v128)\n  (call $dbg (i32.const 6) (local.get $inv) (global.get $active) (i32.const 0))' },
  { file: EC, from: '(local $i i32) (local $x i32) (local $y i32)', to: '(local $i i32) (local $x i32) (local $y i32)\n  (call $dbg (i32.const 7) (local.get $inject) (i32.const 0) (i32.const 0))' },
];

// ---- amendment (a): the pulse after hop h reads bit h + 1 ----
export const AMEND_A_FAMILY = [
  { file: E20,
    from: '(i32.eq (global.get $SCHEDULE) (i32.const 1)))\n          (local.get $h))',
    to: '(i32.eq (global.get $SCHEDULE) (i32.const 1)))\n          (i32.add (local.get $h) (i32.const 1)))' },
];
export const AMEND_A_CONTACT = [
  { file: EC,
    from: '(local.set $hit (call $hit (i32.const 1) (local.get $h)))',
    to: '(local.set $hit (call $hit (i32.const 1) (i32.add (local.get $h) (i32.const 1))))' },
];

// ---- amendment (b): the pulse before the shift, reading bit h ----
const FWD_SHIFT = `(local.set $code (call $hopcode (local.get $h)))
          (call $shift
            (i32.shr_u (local.get $code) (i32.const 2))
            (i32.and (local.get $code) (i32.const 3))
            (i32.const 0))`;
const FWD_PULSE = `(if (call $fd_hit (local.get $h))
            (then (call $fd_encounter (i32.const 0))))`;
const INV_SHIFT = `(local.set $code (call $hopcode (local.get $h)))
          (call $shift
            (i32.shr_u (local.get $code) (i32.const 2))
            (i32.and (local.get $code) (i32.const 3))
            (i32.const 1))`;
const INV_PULSE = `(if (call $fd_hit (local.get $h))
            (then (call $fd_encounter (i32.const 1))))`;
export const AMEND_B_FAMILY = [
  { file: E20, from: FWD_SHIFT + '\n          ' + FWD_PULSE, to: FWD_PULSE + '\n          ' + FWD_SHIFT },
  { file: E20, from: INV_PULSE + '\n          ' + INV_SHIFT, to: INV_SHIFT + '\n          ' + INV_PULSE },
];
const RD_SHIFT = (inv) => `(local.set $code (call $hopcode (local.get $h)))
  (call $shift
    (i32.shr_u (local.get $code) (i32.const 2))
    (i32.and (local.get $code) (i32.const 3))
    (i32.const ${inv}))`;
const RD_PULSE = (inv) => `(if (i32.and
        (i32.shr_u (i32.load offset=12 (global.get $RDH)) (local.get $j))
        (i32.const 1))
    (then
      (if (call $fd_hit (local.get $h))
        (then (call $fd_encounter (i32.const ${inv}))))))`;
export const AMEND_B_READER = [
  { file: ER, from: RD_SHIFT(0) + '\n  ' + RD_PULSE(0), to: RD_PULSE(0) + '\n  ' + RD_SHIFT(0) },
  { file: ER, from: RD_PULSE(1) + '\n  ' + RD_SHIFT(1), to: RD_SHIFT(1) + '\n  ' + RD_PULSE(1) },
];
const PR_INV = '(if (i32.and (local.get $inv) (local.get $hit)) (then (call $contact (i32.const 1))))';
const PR_SHIFTS = `(call $pair_shift (local.get $inv) (local.get $a) (local.get $w) (local.get $inv))
    (call $pair_shift (i32.eqz (local.get $inv)) (local.get $a) (local.get $w) (local.get $inv))`;
const PR_FWD = `(if (i32.and (i32.eqz (local.get $inv)) (local.get $hit)) (then
      (if (local.get $mode)
        (then (call $port (local.get $p) (i32.eq (local.get $mode) (i32.const 2)))
          (local.set $p (i32.add (local.get $p) (i32.const 64))))
        (else (call $contact (i32.const 0))))))`;
export const AMEND_B_CONTACT = [
  { file: EC, from: PR_INV + '\n    ' + PR_SHIFTS + '\n    ' + PR_FWD, to: PR_FWD + '\n    ' + PR_SHIFTS + '\n    ' + PR_INV },
];

// ---- plants on the reader's forward step ----
// P-RD2 as SPEC_READER's plant table writes it: rd_step's pulse reads fd_hit(h + 1).
export const PLANT_PRD2 = [
  { file: ER,
    from: '(if (call $fd_hit (local.get $h))\n        (then (call $fd_encounter (i32.const 0))))',
    to: '(if (call $fd_hit (i32.add (local.get $h) (i32.const 1)))\n        (then (call $fd_encounter (i32.const 0))))' },
];
// The old placement as a plant on the amended family: rd_step's pulse reads fd_hit(h - 1), i.e. bit h.
export const PLANT_LATE = [
  { file: ER,
    from: '(if (call $fd_hit (local.get $h))\n        (then (call $fd_encounter (i32.const 0))))',
    to: '(if (call $fd_hit (i32.sub (local.get $h) (i32.const 1)))\n        (then (call $fd_encounter (i32.const 0))))' },
];
