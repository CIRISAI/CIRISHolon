// S5f planted faults (briefs/FLOW.md section 5): each edit is made to a copy of src_s5f/, the flow module is
// rebuilt (build_s5f.sh), and gate5f.mjs is run on it. A fault is caught when any test is red; a fault nothing
// catches is a missing test. Every edit must match exactly once (or the count it names).
// The faults are the brief's list, one for every rule of B4 to B12, made in the kernel's own text; with them the
// layers at rest (B10a) and N by one addition; then four so that each part of F2 and F14 has a fault that turns
// it red: an older module with one byte changed (F2's digests), a tick writing a byte below the flow's words and
// outside the reader's (F2's memory below the flow), an entry past the box written (F2's kept arrays), and an
// idle loop in every tick (F14, read with the cost, alone, after the others).
// The control: gate5f.mjs --no-cost --no-phases on the unplanted module runs first. Under each fault the tests
// that are red are listed, and the test lines that differ from the control's are printed.
// The idle loop is read against a control of its own, the unplanted module with the cost: it is caught when F14
// is red and a script the control reads under the water's time is over it. (On a host where the unplanted module
// misses F14's bar in some scripts, F14 is red in the control too; the scripts that turn are what the fault did.)
// The builds are made one at a time; the gate runs go --jobs at a time (default 3), each in a process of its own.
// usage: node plants5f.mjs [--build-only] [--first] [--jobs N] [name ...]   (from engine/kernel; no names: all)
//   --first hands gate5f.mjs its --first: the gate stops at its first red test (a quick reading of caught or not)
import fs from 'node:fs';
import { execFileSync, spawn } from 'node:child_process';

const FL = 'src_s5f/9f_flow5.wat';
const sub = (o, n) => (s) => { const k = s.split(o).length - 1; if (k !== 1) return k; return s.replace(o, () => n); };
// every one of exactly k occurrences
const subAll = (o, n, k) => (s) => { const c = s.split(o).length - 1; if (c !== k) return c === 1 ? -1 : c; return s.split(o).join(n); };
// edits made one after another
const seq = (...eds) => (s) => { for (const ed of eds) { s = ed(s); if (typeof s === 'number') return s; } return s; };
// an edit made inside one function's text: from its "(func $name" to the next function's
const within = (name, ed) => (s) => {
  const head = new RegExp(`\\(func \\$${name}(?=\\s)`, 'g');
  const c = (s.match(head) ?? []).length;
  if (c !== 1) return c;
  const a = s.search(head);
  const next = s.indexOf('\n(func ', a + 1);
  const b = next < 0 ? s.length : next;
  const r = ed(s.slice(a, b));
  return typeof r === 'number' ? r : s.slice(0, a) + r + s.slice(b);
};
// an edit made in the text of one function from one mark to another (each found once in it)
const between = (name, from, to, ed) => within(name, (s) => {
  const ka = s.split(from).length - 1, kb = s.split(to).length - 1;
  if (ka !== 1) return ka;
  if (kb !== 1) return kb;
  const a = s.indexOf(from), b = s.indexOf(to);
  if (b < a) return 0;
  const r = ed(s.slice(a, b));
  return typeof r === 'number' ? r : s.slice(0, a) + r + s.slice(b);
});
// text added before a named function's own text
const before = (name, text) => (s) => {
  const head = new RegExp(`\\(func \\$${name}(?=\\s)`, 'g');
  const c = (s.match(head) ?? []).length;
  if (c !== 1) return c;
  const a = s.search(head);
  return s.slice(0, a) + text + s.slice(a);
};

// 256 turns of a multiply and an add for each composite of the box, more than a tick of still water costs (on
// the host of the first runs still water at 27 a side read 278 ns a composite a tick, and 644 ns with the loop);
// the sum is kept in a global of the plant's own, so no byte of memory moves
const PLANT_IDLE = `(global $plant_s (mut i64) (i64.const 0))
(func $plant_idle
  (local $k i32) (local $n i32) (local $s i64)
  (local.set $s (global.get $plant_s))
  (local.set $n (i32.mul (i32.load (i32.const 0x4110018)) (i32.const 256)))  ;; 256 turns for each composite of the box
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $k) (local.get $n)))
      (local.set $s
        (i64.add (i64.mul (local.get $s) (i64.const 6364136223846793005)) (i64.extend_i32_u (local.get $k))))
      (local.set $k (i32.add (local.get $k) (i32.const 1)))
      (br $l)))
  (global.set $plant_s (local.get $s)))

`;

// [name, the brief's words, edits [file, edit], how]: how is absent (--no-cost --no-phases), 'older' or 'cost'
const plants = [
  // ---- B4, the velocities
  ['vel_z_half', 'the velocity of a z face with both shares 0.5',
    [[FL, within('f_vel', seq(
      sub('(f64.sub (f64.const 1) (call $f_wd (i32.sub (local.get $c) (local.get $sz))))', '(f64.const 0.5)'),
      sub('(f64.mul (call $f_wd (local.get $c)) (local.get $mc))', '(f64.mul (f64.const 0.5) (local.get $mc))')))]]],
  ['thin_dropped', 'a thin face\'s momentum dropped and not booked',
    [[FL, within('f_vel', sub('                (call $f_add (i32.const 31) (i64.load (local.get $p)))  ;; tp[2]\n', ''))]]],
  // ---- B5, the transport
  ['clip_06', 'the Courant clip at 0.6',
    [[FL, within('f_carry', seq(
      subAll('(local.set $nu (select (f64.const 0.5) (local.get $nu) (f64.gt (local.get $nu) (f64.const 0.5))))',
        '(local.set $nu (select (f64.const 0.6) (local.get $nu) (f64.gt (local.get $nu) (f64.const 0.6))))', 2),
      subAll('(local.set $nu (select (f64.const -0.5) (local.get $nu) (f64.lt (local.get $nu) (f64.const -0.5))))',
        '(local.set $nu (select (f64.const -0.6) (local.get $nu) (f64.lt (local.get $nu) (f64.const -0.6))))', 2)))]]],
  ['donor_downwind', 'the donor taken downwind',
    [[FL, within('f_carry', sub('(select (i32.sub (local.get $c8) (i32.const 8)) (local.get $c8)\n                (f64.gt (local.get $nu) (f64.const 0))))',
      '(select (i32.sub (local.get $c8) (i32.const 8)) (local.get $c8)\n                (f64.lt (local.get $nu) (f64.const 0))))'))]]],
  ['fall_no_volume', 'a falling layer\'s flux without the water\'s volume',
    [[FL, within('f_carry', sub('(f64.div (f64.neg (local.get $nu))\n                            (f64.load (i32.add (global.get $aVS) (local.get $c8))))',
      '(f64.neg (local.get $nu))'))]]],
  ['flight_face_speed', 'flying water rising at the face\'s speed',
    [[FL, within('f_carry', sub('(local.set $w\n                          (f64.mul (f64.load (i32.add (global.get $aUZ) (local.get $b8))) (local.get $dtz)))',
      '(local.set $w (local.get $nu))'))]]],
  ['limiter_not_energy', 'the limiter not applied to the energy',
    [[FL, within('f_carry', subAll('(call $f_n (f64.mul (local.get $th) (f64.convert_i64_s (i64.load (local.get $p)))))', '(i64.load (local.get $p))', 3))]]],
  ['rest_face_dry', 'a z face at rest between two full composites counted dry',
    [[FL, within('f_carry', sub('(select (f64.const 1) (f64.const 0)\n                    (i32.and', '(select (f64.const 0) (f64.const 0)\n                    (i32.and'))]]],
  ['xmom_far_speed', 'x momentum carried with the far face\'s speed',
    [[FL, within('f_carry', sub('(select (i32.const 0) (i32.const 8) (f64.gt (local.get $g) (f64.const 0)))', '(select (i32.const 8) (i32.const 0) (f64.gt (local.get $g) (f64.const 0)))'))]]],
  ['wall_carry_unbooked', 'a wall\'s carried momentum not booked',
    [[FL, within('f_carry', sub('(else (call $f_add (i32.const 23) (local.get $x)))', '(else (nop))'))]]],
  ['g2_own', 'G2 rounded on its own',
    [[FL, within('f_side', sub('(local.set $g2 (i64.sub (i64.add (local.get $l1) (local.get $l2)) (local.get $g1)))',
      '(local.set $g2 (call $f_n (f64.mul (f64.mul (f64.mul (local.get $af) (f64.add (local.get $dl) (local.get $du))) (f64.sub (f64.const 1) (call $f_wd (local.get $a)))) (f64.const 0x1p-10))))'))]]],
  ['medium_sign', 'the medium\'s term with its sign turned',
    [[FL, within('f_cr', seq(
      sub('(i32.add (global.get $aST) (local.get $r))', '(i32.add (global.get $aST) (local.get $fm_plant))'),
      sub('(i32.add (global.get $aST) (local.get $d))', '(i32.add (global.get $aST) (local.get $r))'),
      sub('(i32.add (global.get $aST) (local.get $fm_plant))', '(i32.add (global.get $aST) (local.get $d))')))]]],
  ['ymom_far_speed', 'y momentum carried with the far face\'s speed',
    [[FL, within('f_carry', sub('(select (i32.const 0) (local.get $nx8) (f64.gt (local.get $g) (f64.const 0)))', '(select (local.get $nx8) (i32.const 0) (f64.gt (local.get $g) (f64.const 0)))'))]]],
  ['emptied_unbooked', 'an emptied composite\'s energy not booked',
    [[FL, within('f_carry', sub('            (call $f_add (i32.const 15) (local.get $q))  ;; lostE\n', ''))]]],
  ['dp_not_added', 'the carried z momentum not added to its face',
    [[FL, within('f_carry', sub('(i64.add (i64.load (local.get $p)) (i64.load (i32.add (global.get $aDPZ) (local.get $c8))))', '(i64.load (local.get $p))'))]]],
  // ---- B6, the read
  ['read_motion_half', 'the read\'s motion with 0.5 on a level face',
    [[FL, within('f_read', sub('(f64.mul (f64.mul (f64.const 0.25) (local.get $m))\n                    (f64.add (f64.mul (local.get $ua) (local.get $ua))',
      '(f64.mul (f64.mul (f64.const 0.5) (local.get $m))\n                    (f64.add (f64.mul (local.get $ua) (local.get $ua))'))]]],
  ['height_left', 'the height left in the energy read',
    [[FL, within('f_read', sub('(local.get $kin))\n                  (local.get $m))\n                (local.get $gzk)))', '(local.get $kin))\n                  (local.get $m))\n                (f64.const 0)))'))]]],
  ['open_top_flight', 'an open top not seen under a shared composite in flight',
    [[FL, within('f_read', sub('(i32.eqz\n                              (i32.load8_u (i32.add (i32.add (global.get $aSET) (local.get $c)) (local.get $sz))))', '(i32.const 0)'))]]],
  ['full_kept_open', 'a full composite under the medium\'s pressure kept full though open',
    [[FL, within('f_read', sub('(i32.or (f64.ge (local.get $p0) (local.get $pamb)) (i32.eqz (local.get $open)))', '(i32.const 1)'))]]],
  ['qv_left_shared', 'E += QV left out when a full composite turns shared',
    [[FL, within('f_read', sub('(i64.store (local.get $p) (i64.add (i64.load (local.get $p)) (local.get $qv)))', '(nop)'))]]],
  ['lostE_qv_left', 'lostE += QV left out when a full one is found empty',
    [[FL, within('f_read', sub('(then (call $f_add (i32.const 15) (local.get $qv)))', '(then (nop))'))]]],
  ['squeeze_no_linear', 'the squeeze term without its linear part',
    [[FL, within('f_read', sub('(f64.add (f64.mul (f64.const 2) (local.get $du))\n                              (f64.mul (f64.const 0.3) (local.get $cs)))', '(f64.mul (f64.const 2) (local.get $du))'))]]],
  ['level_no_half_weight', 'a settled shared composite\'s level pressure without its half weight',
    [[FL, within('f_read', sub('(if (result f64) (local.get $sup)', '(if (result f64) (i32.const 0)'))]]],
  ['share_floor_unbooked', 'the moved share\'s momentum not booked at the floor',
    [[FL, within('f_read', sub('(else (call $f_add (i32.const 25) (local.get $amt))))))))  ;; aw[2]', '(else (nop)))))))  ;; aw[2]'))]]],
  // ---- B7, the kick
  ['iz_level', 'IZ from the level pressure',
    [[FL, within('f_kick', sub('(f64.mul (f64.mul (local.get $dtz) (f64.load (i32.add (global.get $aP) (local.get $c8))))', '(f64.mul (f64.mul (local.get $dtz) (local.get $pl))'))]]],
  ['pull_added', 'the pull added on a z face',
    [[FL, within('f_kz', sub('(local.set $jn (i64.sub (i64.sub (local.get $ib) (local.get $ia)) (local.get $gi)))', '(local.set $jn (i64.add (i64.sub (local.get $ib) (local.get $ia)) (local.get $gi)))'))]]],
  ['push_work_unbooked', 'a push\'s work not booked',
    [[FL, within('f_klevel', sub('  (call $f_add (i32.const 4) (local.get $xg))  ;; ext\n', ''))]]],
  ['wall_impulse_unbooked', 'a wall\'s impulse not booked',
    [[FL, within('f_kick', sub('(else (call $f_add (i32.const 21) (local.get $iz)))', '(else (nop))'))]]],
  ['held_keeps', 'a held face keeping its momentum',
    [[FL, within('f_thin', sub('(local.get $ia)))\n  (i64.store (local.get $pa) (i64.const 0)))', '(local.get $ia))))'))]]],
  ['damp_unbooked', 'the damp\'s energy not booked',
    [[FL, within('f_kz', sub('(call $f_add (i32.const 16) (local.get $xd))', '(nop)'))]]],
  // ---- B8, the exchange
  ['steam_uncapped', 'steam\'s speed not capped',
    [[FL, within('f_exch', sub('                (if (f64.gt (local.get $w) (local.get $cs)) (then (local.set $w (local.get $cs))))\n', ''))]]],
  ['steam_face_rise', 'steam rising though the face already rises faster',
    [[FL, within('f_exch', sub('(then (local.set $w (f64.sub (local.get $w) (local.get $ub))))', '(then (nop))'))]]],
  ['condenser_steam_h', 'the condenser returning at the steam\'s own enthalpy',
    [[FL, within('f_exch', sub('(f64.add (f64.load offset=152 (local.get $o)) (local.get $ksb))',
      '(f64.add (f64.add (f64.load (i32.add (global.get $aUL) (local.get $b8))) (f64.mul (local.get $pb) (local.get $vv))) (local.get $ksb))'))]]],
  ['sealed_vents', 'a sealed lid venting',
    [[FL, within('f_exch', sub('(i32.or (i32.eqz (local.get $top)) (i32.ne (local.get $lid) (i32.const 0)))', '(i32.const 1)'))]]],
  ['sink_from_1', 'the heavy phase sinking from 1.0 and not 1.02',
    [[FL, within('f_exch', sub('(f64.mul (local.get $vh) (f64.const 1.02))', '(f64.mul (local.get $vh) (f64.const 1))'))]]],
  ['sink_energy_height', 'the sinking phase\'s energy at the lower layer\'s height',
    [[FL, within('f_exch', sub('(f64.load offset=312 (i32.add (local.get $o) (i32.shl (local.get $kb) (i32.const 3))))', '(local.get $gzk)'))]]],
  // ---- B9, conduction
  ['pair_uncapped', 'a pair\'s heat not capped',
    [[FL, within('f_pair', seq(
      sub('(then (local.set $q (local.get $cap)))', '(then (nop))'),
      sub('(then (local.set $q (f64.neg (local.get $cap))))', '(then (nop))')))]]],
  ['pair_both', 'a pair\'s heat added to both',
    [[FL, within('f_pair', sub('(i64.store (local.get $p) (i64.sub (i64.load (local.get $p)) (local.get $x)))', '(i64.store (local.get $p) (i64.add (i64.load (local.get $p)) (local.get $x)))'))]]],
  ['floor_full_height', 'the floor\'s touch with the composite\'s full height',
    [[FL, between('f_cond', ';; the floor: the touch', ';; the top: for every column',
      sub('(f64.mul (f64.mul (f64.const 0.5) (local.get $hc)) (local.get $dz))', '(f64.mul (f64.const 0.5) (local.get $dz))'))]]],
  ['top_touch_empty', 'the top\'s touch on an empty top composite',
    [[FL, within('f_surface', sub('(if (i32.eq (i32.load8_u (i32.add (global.get $aST) (local.get $c))) (i32.const 2))\n    (then (return (local.get $c))))',
      '(if (i32.const 1)\n    (then (return (local.get $c))))'))]]],
  // ---- B10, the guards
  ['guard_sign', 'the hot guard with its sign turned',
    [[FL, within('f_gpass', sub('(f64.sub (local.get $hot) (local.get $t))', '(f64.sub (local.get $t) (local.get $hot))'))]]],
  ['guard_no_energy', 'a guard counted and no energy moved',
    [[FL, within('f_gpass', sub('      (i64.store (local.get $p) (i64.add (i64.load (local.get $p)) (local.get $x)))\n', ''))]]],
  // ---- B10a, the layers at rest
  ['rest_one_side', 'a layer at rest with one still layer on each side',
    [[FL, within('f_rest', seq(
      sub('(i32.and (i32.or (i32.shl (local.get $t) (i32.const 2)) (i32.const 3))\n          (i32.shr_u (local.get $t) (i32.const 1)))', '(i32.shr_u (local.get $t) (i32.const 1))'),
      sub('(i32.and (i32.shr_u (local.get $t) (i32.const 2)) (local.get $k))', '(local.get $k)')))]]],
  ['still_any', 'a layer over the floor\'s counted still whatever it holds',
    [[FL, within('f_still', sub('  (local.set $o (global.get $FW5))\n', '  (if (local.get $k) (then (return (i32.const 1))))\n  (local.set $o (global.get $FW5))\n'))]]],
  ['rest_flux_kept', 'the fluxes under a layer at rest not cleared',
    [[FL, within('f_carry', sub('(call $m_zero (i32.add (global.get $aFMZ) (local.get $c8)) (local.get $sz8))\n                (call $m_zero (i32.add (global.get $aFEZ) (local.get $c8)) (local.get $sz8))', '(nop)'))]]],
  ['rest_medium_stale', 'a layer at rest keeping the old medium\'s pressure',
    [[FL, within('f_read', sub('(br_if $qd (i32.ge_u (local.get $c8) (local.get $p)))\n          (f64.store (i32.add (global.get $aP) (local.get $c8)) (local.get $pamb))\n          (f64.store (i32.add (global.get $aPL) (local.get $c8)) (local.get $pamb))\n',
      '(br_if $qd (i32.ge_u (local.get $c8) (local.get $p)))\n'))]]],
  ['rest_walls_unbooked', 'the walls\' impulses of a layer at rest not booked',
    [[FL, within('f_kick', sub('(call $f_addn (i32.const 17) (local.get $ix) (local.get $ny))  ;; pw[0]', '(nop)  ;; pw[0]'))]]],
  ['rest_iz_unfilled', 'the impulse of a layer at rest not left for the layer over it',
    [[FL, within('f_kick', sub('(i64.store (i32.add (global.get $aIZ) (local.get $j)) (local.get $iz))', '(nop)'))]]],
  ['rest_heat_added', 'a layer at rest given the heat an earlier tick left',
    [[FL, within('f_cond', sub('(if (i32.and (i32.shr_u (global.get $fQ) (local.get $k)) (i32.const 1))\n      (then (local.set $c8 (local.get $i)))', '(if (i32.const 0)\n      (then (local.set $c8 (local.get $i)))'))]]],
  ['rest_set_kept', 'the layers at rest kept past the tick',
    [[FL, within('f_tick1', sub('  (global.set $fQ (i32.const 0))\n', ''))]]],
  // ---- the arithmetic
  ['n_add_2p53', 'N by one addition up to 2^53',
    [[FL, within('f_n', sub('(f64.const 0x1p51)', '(f64.const 0x1p53)'))]]],
  ['carry_dropped', 'an account\'s carry dropped',
    [[FL, within('f_add', sub('(i64.extend_i32_u (i64.lt_u (local.get $lo) (local.get $x)))', '(i64.const 0)'))]]],
  // ---- B11, the calls
  ['medium_shared_unmoved', 'f_medium not moving a shared composite\'s energy',
    [[FL, within('f_medium', sub('(i64.store (i32.add (global.get $aE) (local.get $c8))\n              (i64.add (i64.load (i32.add (global.get $aE) (local.get $c8))) (local.get $x)))', '(nop)'))]]],
  ['medium_old_qv', 'f_medium keeping the old QV',
    [[FL, within('f_medium', sub('      (i64.store offset=184 (local.get $o) (local.get $q1))\n', ''))]]],
  ['pull_unbooked', 'f_pull not booked',
    [[FL, within('f_pull', sub('(call $f_add (i32.const 4) (local.get $x))', '(nop)'))]]],
  ['pool_keeps_momentum', 'f_pool keeping the momentum',
    [[FL, within('f_pool', sub('  (call $m_zero (global.get $aPZ) (i32.shl (call $f_nf (i32.const 2)) (i32.const 3)))\n', ''))]]],
  ['pool_keeps_accounts', 'f_pool keeping the accounts',
    [[FL, within('f_pool', sub('  (call $m_zero (i32.add (local.get $o) (i32.const 520)) (i32.const 528))\n', ''))]]],
  ['settle_keeps_time', 'f_settle keeping its time',
    [[FL, within('f_settle', sub('  (f64.store offset=112 (local.get $o) (local.get $t0))\n', ''))]]],
  ['ticks_old_dt', 'f_ticks with the tick before\'s dt',
    [[FL, within('f_ticks', seq(
      sub('  (local $i i32)\n', '  (local $i i32) (local $dt0 f64)\n'),
      sub('  (block $d (loop $l\n    (br_if $d (i32.ge_s (local.get $i) (local.get $n)))\n    (call $f_tick1 (call $f_dt))',
        '  (local.set $dt0 (call $f_dt))\n  (block $d (loop $l\n    (br_if $d (i32.ge_s (local.get $i) (local.get $n)))\n    (call $f_tick1 (local.get $dt0))')))]]],
  ['dt_no_floor', 'f_dt without its floor',
    [[FL, within('f_dt', sub('(select (local.get $s) (f64.const 300) (f64.gt (local.get $s) (f64.const 300)))', '(local.get $s)'))]]],
  ['begin_28', 'f_begin laying 28 composites along x',
    [[FL, within('f_begin', sub('(i32.gt_u (i32.sub (local.get $nx) (i32.const 1)) (i32.const 26))', '(i32.gt_u (i32.sub (local.get $nx) (i32.const 1)) (i32.const 27))'))]]],
  ['refused_lid', 'a refused call changing the lid',
    [[FL, within('f_lid', sub('(then (return (call $f_refuse (i32.const 3)))))', '(then (i32.store offset=32 (global.get $FW5) (local.get $mode)) (return (call $f_refuse (i32.const 3)))))'))]]],
  // ---- B12, the readings
  ['digest_no_accounts', 'the digest without the accounts',
    [[FL, within('f_digest', sub('  (local.set $h (call $m_fnv_on (local.get $h) (i32.add (local.get $o) (i32.const 520)) (i32.const 528)))\n', ''))]]],
  ['book_no_qv', 'f_book without the full composites\' QV',
    [[FL, within('f_sums', sub('(then (call $f_s128 (local.get $qv)))', '(then (nop))'))]]],
  // ---- F2 and F14
  ['older_byte', 'an older module with one byte changed', [], 'older'],
  ['below_written', 'a tick writing a byte below the flow\'s words',
    [[FL, within('f_tick1', sub('  (call $f_rest)\n', '  (call $f_rest)\n  (i32.store8 (i32.const 0x23AFFF8) (i32.const 1))\n'))]]],
  ['past_box', 'an entry past the box written',
    [[FL, within('f_tick1', sub('  (call $f_rest)\n', '  (call $f_rest)\n  (i64.store (i32.add (global.get $aM) (i32.const 163832)) (i64.const 1))\n'))]]],
  ['idle_loop', 'an idle loop of 256 turns a composite in every tick',
    [[FL, seq(before('f_tick1', PLANT_IDLE), within('f_tick1', sub('  (call $f_rest)\n', '  (call $f_rest)\n  (call $plant_idle)\n')))]], 'cost'],
];

const args = process.argv.slice(2);
const buildOnly = args.includes('--build-only'), FIRST = args.includes('--first');
const ji = args.indexOf('--jobs');
const JOBS = ji >= 0 ? Math.max(1, Number(args[ji + 1]) | 0) : 3;
const only = args.filter((a, i) => !a.startsWith('--') && !(ji >= 0 && i === ji + 1));
{
  const seen = new Set();
  for (const p of plants) { if (seen.has(p[0])) { console.log(`two faults are named ${p[0]}`); process.exit(2); } seen.add(p[0]); }
}
const todo = only.length ? plants.filter((p) => only.includes(p[0])) : plants;
if (only.length && todo.length !== only.length) { console.log(`unknown fault: ${only.filter((n) => !plants.some((p) => p[0] === n)).join(', ')}`); process.exit(2); }

const RED = /^(F\d+) [^\n]*?: FAIL/gm;
const redSet = (out) => [...new Set([...out.matchAll(RED)].map((m) => m[1]))];
// the test lines of one gate5f.mjs output, keyed (the F14 report and its scripts' line, which carry times, are left out)
function keyed(out) {
  const map = new Map();
  for (const l of out.split('\n')) {
    const m = l.match(/^(F\d+) /);
    if (m && !l.startsWith('F14 report') && !l.startsWith('F14 scripts')) map.set(m[1], l);
  }
  return map;
}
// the cost's nine scripts, each under or over the water's time (the gate's "F14 scripts:" line)
function scriptsOf(out) {
  const l = out.split('\n').find((x) => x.startsWith('F14 scripts: '));
  if (!l) return null;
  return Object.fromEntries(l.slice(13).trim().split(/\s+/).map((kv) => kv.split('=')));
}
const LIMIT_MS = 60 * 60 * 1000;
const gate = (gargs) => new Promise((done) => {
  const t0 = Date.now();
  const c = spawn('node', ['gate5f.mjs', ...gargs], { stdio: ['ignore', 'pipe', 'pipe'] });
  let stdout = '', stderr = '', over = false;
  c.stdout.on('data', (b) => { stdout += b; });
  c.stderr.on('data', (b) => { stderr += b; });
  const timer = setTimeout(() => { over = true; c.kill('SIGKILL'); }, LIMIT_MS);
  c.on('close', (status) => { clearTimeout(timer); done({ stdout, stderr, status, over, s: (Date.now() - t0) / 1000 }); });
});
const dirOf = (name) => `build/plant5f_${name}`;
// the gate's arguments under a fault
const gateArgs = (name, how) => (how === 'older' ? ['kernel_s5f.wasm', '--no-cost', '--no-phases', '--older-from', dirOf(name)]
  : how === 'cost' ? [`${dirOf(name)}/kernel_s5f.wasm`, '--no-phases']
    : [`${dirOf(name)}/kernel_s5f.wasm`, '--no-cost', '--no-phases']).concat(FIRST && how !== 'cost' ? ['--first'] : []);
const OLDER = ['kernel_s5.wasm', 'kernel_s5m.wasm', 'kernel_s5w.wasm', 'kernel_s5t.wasm', 'kernel_s5p.wasm', 'src_s5/00_memory.wat', 'src_s5/99_water5.wat',
  'src_s5/9a_table5.wat', 'src_s5/9b_table5b.wat', 'src_s5m/00_memory.wat', 'src_s5w/00_memory.wat', 'src_s5w/9c_walk5.wat', 'src_s5t/00_memory.wat',
  'src_s5t/9d_clock5.wat', 'src_s5p/00_memory.wat', 'src_s5p/9e_phase5.wat'];

// ---- the builds, one at a time ---------------------------------------------------------------------
let built = 0;
for (const [name, , edits, how] of todo) {
  const dir = dirOf(name);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(`${dir}/src_s5f`, { recursive: true });
  if (how === 'older') {
    for (const f of OLDER) { fs.mkdirSync(`${dir}/${f}`.replace(/\/[^/]*$/, ''), { recursive: true }); fs.copyFileSync(f, `${dir}/${f}`); }
    const b = fs.readFileSync('kernel_s5m.wasm');
    b[b.length - 1] ^= 1;
    fs.writeFileSync(`${dir}/kernel_s5m.wasm`, b);
    built++;
    if (buildOnly) console.log(`BUILT  ${name}: kernel_s5m.wasm with its last byte changed, ${b.length} bytes`);
    continue;
  }
  for (const f of fs.readdirSync('src_s5f')) fs.copyFileSync(`src_s5f/${f}`, `${dir}/src_s5f/${f}`);
  for (const [f, ed] of edits) {
    const p = `${dir}/${f}`;
    const s = ed(fs.readFileSync(p, 'utf8'));
    if (s === 0) { console.log(`${name}: EDIT FOUND NOTHING in ${f}`); process.exit(1); }
    if (typeof s === 'number') { console.log(`${name}: EDIT MATCHED ${s < 0 ? 1 : s} TIMES in ${f}`); process.exit(1); }
    fs.writeFileSync(p, s);
  }
  let out;
  try {
    out = execFileSync('./build_s5f.sh', [`${dir}/kernel_s5f.wasm`, `${dir}/src_s5f`], { stdio: 'pipe', encoding: 'utf8' });
  } catch (e) {
    console.log(`${name}: BUILD FAILED: ${(e.stderr || e.message).trim().split('\n').slice(0, 3).join(' / ')}`);
    process.exit(1);
  }
  built++;
  if (buildOnly) console.log(`BUILT  ${name}: kernel_s5f.wasm ${out.trim().split('\n').filter((l) => !l.startsWith('sha256=')).join(' ')}`);
}
if (buildOnly) { console.log(`S5f planted faults built: ${built}/${todo.length}`); process.exit(built === todo.length ? 0 : 1); }

// ---- the control, then the gate runs ---------------------------------------------------------------
const r0 = await gate(['kernel_s5f.wasm', '--no-cost', '--no-phases']);
const control = { red: redSet(r0.stdout), keys: keyed(r0.stdout) };
console.log(`control: gate5f.mjs --no-cost --no-phases on the unplanted kernel_s5f.wasm, exit ${r0.status}, red ${control.red.join(',') || 'none'} (${r0.s.toFixed(0)} s)`);
for (const l of r0.stdout.trimEnd().split('\n')) if (/^F\d+ [^\n]*?: (PASS|FAIL)|kernel tests: /.test(l)) console.log(`  : ${l.length > 200 ? `${l.slice(0, 200)}...` : l}`);
if (control.red.length || r0.status !== 0) console.log('the control is not green: a verdict below is read only on a green control');

const results = new Array(todo.length);
// the faults read without the cost, --jobs at a time; then those read with the cost, alone
const quick = todo.map((p, i) => i).filter((i) => todo[i][3] !== 'cost');
const slow = todo.map((p, i) => i).filter((i) => todo[i][3] === 'cost');
let nextJob = 0;
async function worker() {
  for (;;) {
    const j = nextJob++;
    if (j >= quick.length) return;
    const i = quick[j], dir = dirOf(todo[i][0]);
    const r = await gate(gateArgs(todo[i][0], todo[i][3]));
    fs.writeFileSync(`${dir}/gate5f.out`, r.stdout + (r.stderr ? `\n# stderr\n${r.stderr}` : ''));
    results[i] = r;
  }
}
await Promise.all(Array.from({ length: Math.min(JOBS, quick.length) }, worker));
// the cost's control: the unplanted module read with the cost. A script's cost is caught when the control reads it
// under the water's time and the fault over it.
let cost0 = null;
if (slow.length) {
  const rc = await gate(['kernel_s5f.wasm', '--no-phases']);
  cost0 = { red: redSet(rc.stdout), keys: keyed(rc.stdout), scripts: scriptsOf(rc.stdout) };
  console.log(`control with the cost: gate5f.mjs --no-phases on the unplanted kernel_s5f.wasm, exit ${rc.status}, red ${cost0.red.join(',') || 'none'} (${rc.s.toFixed(0)} s)`);
  console.log(`  : F14 scripts: ${cost0.scripts ? Object.entries(cost0.scripts).map(([k, v]) => `${k} ${v}`).join(', ') : 'not read'}`);
  for (const l of rc.stdout.split('\n')) if (/^ {2}F14 read: /.test(l)) console.log(`  : ${l.trim()}`);
  if (cost0.red.some((g) => g !== 'F14')) console.log('the control with the cost has a red test other than F14: a verdict below is read only where F14 alone is red');
}
for (const i of slow) {
  const r = await gate(gateArgs(todo[i][0], todo[i][3]));
  fs.writeFileSync(`${dirOf(todo[i][0])}/gate5f.out`, r.stdout + (r.stderr ? `\n# stderr\n${r.stderr}` : ''));
  results[i] = r;
}

let ok = 0, own = 0;
todo.forEach(([name, row, , how], i) => {
  const r = results[i];
  const failed = redSet(r.stdout);
  // caught: the gate ran to its end (exit 1, its last line read) and a test is red
  const ended = /^S5f kernel tests: (\d+\/\d+|red at F\d+)/m.test(r.stdout);
  let good = !r.over && ended && r.status === 1 && failed.length > 0 && control.red.length === 0;
  let turned = [];
  if (how === 'cost') {
    // with the cost: a script the control reads under the water's time is over it
    const a = scriptsOf(r.stdout);
    turned = cost0 && cost0.scripts && a ? Object.keys(cost0.scripts).filter((nm) => cost0.scripts[nm] === 'under' && a[nm] === 'over') : [];
    good = good && failed.includes('F14') && turned.length > 0 && !cost0.red.some((g) => g !== 'F14');
  }
  if (good) ok++;
  if (good && failed.some((g) => g !== 'F1')) own++;
  console.log(`${good ? 'CAUGHT' : 'MISSED'} ${name} (${row}): red ${failed.join(',') || 'none'}${how ? ` [read ${how === 'older' ? 'with the changed copy' : 'with the cost'}]` : ''}`
    + `${how === 'cost' ? `; under the water's time in the control and over it here: ${turned.join(', ') || 'none'}` : ''}`
    + ` (exit ${r.status}${r.over ? ', stopped at the limit' : ''}${ended ? '' : ', the gate did not reach its last line'}, ${r.s.toFixed(0)} s)`);
  if (r.status !== 0 && r.status !== 1) console.log(`  gate5f.mjs exit ${r.status}: ${(r.stderr || '').trim().split('\n').slice(-3).join(' / ')}`);
  const k = keyed(r.stdout);
  const base = how === 'cost' && cost0 ? cost0.keys : control.keys;
  const show = (l) => (l.trim().length > 420 ? `${l.trim().slice(0, 420)}...` : l.trim());
  for (const [key, l] of k) if (base.get(key) !== l && /^F\d+$/.test(key)) console.log(`  + ${show(l)}`);
});
console.log(`S5f planted faults: ${ok}/${todo.length} caught; ${own} of them turn a test other than F1 red${FIRST ? ' (each run stopped at its first red test)' : ''}`);
process.exit(ok === todo.length ? 0 : 1);
