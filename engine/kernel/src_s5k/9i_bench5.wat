;; =====================================================================================================
;; 9i_bench5.wat -- tier S5k, the bench: a column of ice, layers held at set temperatures, heat counted.
;; =====================================================================================================
;;
;; WHAT IT IS (the frame's words).
;;   The window's molecules are S5's rigid water. This fragment lays them as a column of ordinary ice
;;   (k_column), and after each step of S5's own law it can do three things to their velocities and
;;   nothing to their places: take the column's mean velocity out so that it stays where it is
;;   (k_hold); set the temperature of the molecules in a layer and count the kinetic energy that the
;;   setting gives or takes (k_zone: a layer held hot and a layer held cold are a measured flow of heat
;;   between them); and add every molecule's kinetic energy into the bin of its height (k_bins: the
;;   temperature along the column). k_steps takes the steps. The measuring program on the host turns
;;   the counts into the model's own heat and ice constants.
;;
;; WHY IT EXISTS.
;;   engine/kernel/briefs/BENCH.md (brief 8), BUILD_MODE.md's queue item 6: the coarse clock runs on six
;;   numbers of water, and the page's are real water's. The kernel's molecules have numbers of their
;;   own. Each is a first measurement on this bench.
;;
;; WHAT IT DOES NOT TOUCH.
;;   No function of S5, of the fold, of the clock, of the phases or of the flow is changed, and the
;;   bench reads none of the clock's, the phases' or the flow's regions. It calls S5's own $m_step,
;;   $m_forces, $m_shake, $m_ekin and $m_pax and writes S5's header and V5 as S5's start and S5's bath
;;   do. The step's order is S5's: the bench acts after $m_step returns.
;;
;; THE REFEREE.
;;   holon-kernel-ref/src/water5/bench.rs holds every function below in this order of arithmetic;
;;   kernel/pins5k.json holds its records (PINS5K_SHAPE.md) and gate5k.mjs reads this module against
;;   them bit for bit (K1), and against a twin stepped by m_advance with the hold, the zones and the
;;   bins done by the gate's own arithmetic (K4).
;;
;; MEMORY (src_s5k/00_memory.wat; BENCH.md B1, B2).
;;   $KB5, the words:  krefusals i32 @0   kwhy i32 @4   khold i32 @8   knb i32 @12
;;                     kcount i64 @16     kheld f64 @24 kblo f64 @32   kbw f64 @40
;;                     four zones of 64 bytes from @64:
;;                       on i32 @0  n i32 @4  dof i32 @8  lo f64 @16  hi f64 @24
;;                       t0 f64 @32  tau f64 @40  heat f64 @48  tz f64 @56
;;   $KBIN5, 64 bins of 24 bytes:  n i64 @0   dof i64 @8   ke f64 @16
;;   $KICE5, the ice table (9j_table5k.wat, written by the referee's pin5k):
;;     bytes 0 to 127: for each of the eight types of molecule its four bonds, (di, dj, dl, t') as
;;       signed bytes: the bonded molecule is of type t' in the cell (i + di, j + dj, l + dl);
;;     bytes 128 to 1,327: a code a molecule, k1 + 4 k2: its two hydrogens lie on its bonds k1 and k2.
;;
;; UNITS. angstrom, picosecond, amu, kJ/mol, kelvin: S5's.

;; ---------------------------------------------------------------------------------------------
;; the lattice in whole numbers (BENCH.md B3)

;; $k_x2(t) -> i32: twice the fraction of the cell's a at which a molecule of type t stands: the types
;; in order (0, 0, 1, 1, 1, 1, 0, 0), bit t of 0x3C.
(func $k_x2 (param $t i32) (result i32)
  (i32.and (i32.shr_u (i32.const 0x3C) (local.get $t)) (i32.const 1)))

;; $k_y6(t) -> i32: six times its fraction of the cell's b: (2, 2, 1, 1, 5, 5, 4, 4), the hex digit t
;; of 0x44551122 from the right.
(func $k_y6 (param $t i32) (result i32)
  (i32.and (i32.shr_u (i32.const 0x44551122) (i32.shl (local.get $t) (i32.const 2))) (i32.const 15)))

;; $k_z16(t) -> i32: sixteen times its fraction of the cell's c: (1, 7, 9, 15, 1, 7, 9, 15), the hex
;; digit t of 0xF971F971 from the right.
(func $k_z16 (param $t i32) (result i32)
  (i32.and (i32.shr_u (i32.const 0xF971F971) (i32.shl (local.get $t) (i32.const 2))) (i32.const 15)))

;; $k_unit(t, k, side, rise) -> f64, f64, f64: the unit vector along bond k of a molecule of type t, in
;; the column's axes (x along a, y along c, z along b, upward), BENCH.md B4:
;;   d = ((f64(2 di + X2[t'] - X2[t]) side) / 10.0,
;;        (f64(16 dl + Z16[t'] - Z16[t]) side) / 48.0,
;;        (f64(6 dj + Y6[t'] - Y6[t]) rise) / 6.0),   u = d / sqrt(dot(d, d)) per axis.
;;   t: the type, 0 to 7. k: the bond, 0 to 3. side: the column's side; a cell is side / 5 along a and
;;   side / 3 along c. rise: a cell's height along b. Reads $KICE5.
(func $k_unit (param $t i32) (param $k i32) (param $side f64) (param $rise f64) (result f64 f64 f64)
  (local $bp i32) (local $t2 i32) (local $dx f64) (local $dy f64) (local $dz f64) (local $len f64)
  (local.set $bp
    (i32.add (global.get $KICE5) (i32.add (i32.shl (local.get $t) (i32.const 4)) (i32.shl (local.get $k) (i32.const 2)))))
  (local.set $t2 (i32.load8_u offset=3 (local.get $bp)))
  (local.set $dx
    (f64.div
      (f64.mul
        (f64.convert_i32_s
          (i32.sub
            (i32.add (i32.shl (i32.load8_s offset=0 (local.get $bp)) (i32.const 1)) (call $k_x2 (local.get $t2)))
            (call $k_x2 (local.get $t))))
        (local.get $side))
      (f64.const 10.0)))
  (local.set $dy
    (f64.div
      (f64.mul
        (f64.convert_i32_s
          (i32.sub
            (i32.add (i32.shl (i32.load8_s offset=2 (local.get $bp)) (i32.const 4)) (call $k_z16 (local.get $t2)))
            (call $k_z16 (local.get $t))))
        (local.get $side))
      (f64.const 48.0)))
  (local.set $dz
    (f64.div
      (f64.mul
        (f64.convert_i32_s
          (i32.sub
            (i32.add (i32.mul (i32.load8_s offset=1 (local.get $bp)) (i32.const 6)) (call $k_y6 (local.get $t2)))
            (call $k_y6 (local.get $t))))
        (local.get $rise))
      (f64.const 6.0)))
  (local.set $len
    (f64.sqrt
      (call $m_dot (local.get $dx) (local.get $dy) (local.get $dz) (local.get $dx) (local.get $dy) (local.get $dz))))
  (f64.div (local.get $dx) (local.get $len))
  (f64.div (local.get $dy) (local.get $len))
  (f64.div (local.get $dz) (local.get $len)))

;; ---------------------------------------------------------------------------------------------
;; small helpers

;; $k_refuse(code) -> i32: a refusal (BENCH.md B9): krefusals gains one, kwhy <- code, nothing else
;; changes. Result: -1, the refused call's own result (k_column's is 0, by $m_refuse).
(func $k_refuse (param $code i32) (result i32)
  (i32.store offset=0 (global.get $KB5)
    (i32.add (i32.load offset=0 (global.get $KB5)) (i32.const 1)))  ;; krefusals
  (i32.store offset=4 (global.get $KB5) (local.get $code))  ;; kwhy
  (i32.const -1))

;; $k_zp(i) -> i32: zone i's record, $KB5 + 64 + 64 i.
(func $k_zp (param $i i32) (result i32)
  (i32.add (i32.add (global.get $KB5) (i32.const 64)) (i32.shl (local.get $i) (i32.const 6))))

;; $k_ke_on(e, m) -> f64: e and then molecule m's kinetic energy, site by site: for its sites k
;; ascending below its nsites, e <- e + (((0.5 mass[k]) dot(v, v)) / ACCEL), $m_ekin's term. A zone's
;; sum passes its running sum through its members; a bin's passes 0.0 through one molecule.
;;   e: the sum so far, kJ/mol. m: the molecule. Reads V5, MTYPE5, the row.
(func $k_ke_on (param $e f64) (param $m i32) (result f64)
  (local $row i32) (local $ns i32) (local $k i32) (local $p i32)
  (local $vx f64) (local $vy f64) (local $vz f64)
  (local.set $row (call $m_row (local.get $m)))
  (local.set $ns (call $m_nsites (local.get $row)))
  (local.set $p (i32.add (global.get $V5) (i32.mul (local.get $m) (i32.const 72))))
  ;; one pass: site k at p, 24 bytes a site
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $k) (local.get $ns)))
      (local.set $vx (f64.load offset=0 (local.get $p)))
      (local.set $vy (f64.load offset=8 (local.get $p)))
      (local.set $vz (f64.load offset=16 (local.get $p)))
      (local.set $e
        (f64.add (local.get $e)
          (f64.div
            (f64.mul
              (f64.mul (f64.const 0.5) (call $m_mass (local.get $row) (local.get $k)))
              (call $m_dot (local.get $vx) (local.get $vy) (local.get $vz) (local.get $vx) (local.get $vy) (local.get $vz)))
            (global.get $m_ACCEL))))
      (local.set $p (i32.add (local.get $p) (i32.const 24)))
      (local.set $k (i32.add (local.get $k) (i32.const 1)))
      (br $l)))
  (local.get $e))

;; $k_scale(m, f): molecule m's site velocities each times f, per axis, its sites below its nsites.
;;   m: the molecule. f: the factor. Reads the row. Writes V5.
(func $k_scale (param $m i32) (param $f f64)
  (local $ns i32) (local $k i32) (local $p i32)
  (local.set $ns (call $m_nsites (call $m_row (local.get $m))))
  (local.set $p (i32.add (global.get $V5) (i32.mul (local.get $m) (i32.const 72))))
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $k) (local.get $ns)))
      (f64.store offset=0 (local.get $p) (f64.mul (f64.load offset=0 (local.get $p)) (local.get $f)))
      (f64.store offset=8 (local.get $p) (f64.mul (f64.load offset=8 (local.get $p)) (local.get $f)))
      (f64.store offset=16 (local.get $p) (f64.mul (f64.load offset=16 (local.get $p)) (local.get $f)))
      (local.set $p (i32.add (local.get $p) (i32.const 24)))
      (local.set $k (i32.add (local.get $k) (i32.const 1)))
      (br $l))))

;; $k_height(m) -> f64: molecule m's height, the z of its site 0. Reads R5.
(func $k_height (param $m i32) (result f64)
  (f64.load offset=16 (i32.add (global.get $R5) (i32.mul (local.get $m) (i32.const 72)))))

;; ---------------------------------------------------------------------------------------------
;; BENCH.md B2 to B6: the calls that set the bench

;; k_reset() (export): zero the bench's words and its bins. The ice table is a table and is left, as
;; m_boot leaves CONST5. m_boot, k_column and S5's inits leave the bench's words and bins.
(func $k_reset (export "k_reset")
  (call $m_zero (global.get $KB5) (i32.const 4096))
  (call $m_zero (global.get $KBIN5) (i32.const 1536)))

;; k_column(nz, side, rise, head, fnv) -> i32 (export): start scene 7, a column of ordinary ice of
;; 120 nz molecules (BENCH.md B4): 5 cells along x and 3 along y fill the box of side `side`, periodic
;; as every S5 scene is; nz cells of height `rise` stand along z from 0.0, with `head` of room past each
;; end before S5's two walls.
;;   nz: the cells along z, 1 to 10. side, rise, head: angstrom. fnv: the FNV-1a 64 of $KICE5's 4,096
;;   bytes (pins5k.json's ice.fnv).
;; Result: 1, or 0 when refused, with the first code that holds, every range written so that a NaN is
;; refused: 1 nz not 1 to 10, or N_MAX under 120 nz; 6 S5's term rows or type row 0 refused; 2 unless
;; 2.0 r_mol <= side <= 1.0e6, r_mol the COULOMB row's cut and twice type 0's reach; 3 unless 0.0 < rise
;; <= 1.0e6; 4 unless 10.0 <= head <= 1.0e6; 5 the table's digest not fnv. A refusal adds one to krefusals
;; and to S5's init_refusals5, stores the code in kwhy and changes nothing else.
;; Else $m_start's own lines, in its order, with the column's sites for a scene's rows: the header but
;; init_refusals5 and every S5 region but the tables zeroed; ledger_count 0; scene5 7; side5; floor5 =
;; 0.0 - head; ceil5 = (f64(nz) rise) + head; n5 = 120 nz; every molecule type 0; ext5; then molecule m =
;; 120 j + 8 (5 l + i) + t, ascending:
;;   oxygen ((f64(2 i + X2[t]) side) / 10.0, (f64(16 l + Z16[t]) side) / 48.0, (f64(6 j + Y6[t]) rise) / 6.0);
;;   u1, u2 the unit vectors of its code's two bonds ($k_unit); s = u1 + u2, b = s / sqrt(dot(s, s));
;;   w = u1 - u2, p = w / sqrt(dot(w, w)); hydrogen 1 = (O + (b (OH cosh))) + (p (OH sinh)), hydrogen 2 =
;;   (O + (b (OH cosh))) - (p (OH sinh)), per axis, sinh and cosh CONST5's; SHAKEn from its own sites.
;; Then $m_forces; the bath on at the BATH row's values; ekin5, kb5, elf5, l0_5, p0; every molecule's cell
;; and grp -1. V5 stays +0.0: the column is laid at rest.
;; Must not break: the refusals checked before anything is written; $m_start's order.
(func $k_column (export "k_column")
  (param $nz i32) (param $side f64) (param $rise f64) (param $head f64) (param $fnv i64) (result i32)
  (local $code i32) (local $ir i32) (local $n i32) (local $m i32) (local $t i32) (local $cell i32)
  (local $kc i32) (local $p i32) (local $mp i32) (local $brow i32)
  (local $sn f64) (local $cs f64) (local $len f64) (local $hb f64) (local $hp f64)
  (local $ox f64) (local $oy f64) (local $oz f64)
  (local $u1x f64) (local $u1y f64) (local $u1z f64) (local $u2x f64) (local $u2y f64) (local $u2z f64)
  (local $bx f64) (local $by f64) (local $bz f64) (local $px f64) (local $py f64) (local $pz f64)
  ;; the refusals, the first that holds
  (block $chk
    (local.set $code (i32.const 1))
    (br_if $chk (i32.or (i32.lt_s (local.get $nz) (i32.const 1)) (i32.gt_s (local.get $nz) (i32.const 10))))
    (br_if $chk (i32.lt_u (global.get $N_MAX) (i32.mul (local.get $nz) (i32.const 120))))
    (local.set $code (i32.const 6))
    (br_if $chk (i32.or (call $m_tables_bad) (call $m_type_bad (global.get $MOLTYPE5))))
    (local.set $code (i32.const 2))
    (br_if $chk
      (i32.eqz
        (i32.and
          (f64.ge (local.get $side)
            (f64.mul (f64.const 2.0)
              (f64.add (f64.load offset=24 (call $m_term (i32.const 1)))  ;; the COULOMB row's p1, the cut
                (f64.mul (f64.const 2.0) (call $m_ext (i32.const 1))))))
          (f64.le (local.get $side) (f64.const 1.0e6)))))
    (local.set $code (i32.const 3))
    (br_if $chk
      (i32.eqz (i32.and (f64.gt (local.get $rise) (f64.const 0.0)) (f64.le (local.get $rise) (f64.const 1.0e6)))))
    (local.set $code (i32.const 4))
    (br_if $chk
      (i32.eqz (i32.and (f64.ge (local.get $head) (f64.const 10.0)) (f64.le (local.get $head) (f64.const 1.0e6)))))
    (local.set $code (i32.const 5))
    (br_if $chk (i64.ne (call $m_fnv (global.get $KICE5) (i32.const 4096)) (local.get $fnv)))
    (local.set $code (i32.const 0)))
  (if (local.get $code)
    (then
      (drop (call $k_refuse (local.get $code)))
      (return (call $m_refuse))))
  ;; clear: the header but init_refusals5, every region but the tables; ledger_count 0
  (local.set $ir (i32.load offset=812 (global.get $HEAD0)))  ;; init_refusals5
  (call $m_zero (i32.add (global.get $HEAD0) (i32.const 640)) (i32.const 328))
  (i32.store offset=812 (global.get $HEAD0) (local.get $ir))  ;; init_refusals5
  (call $m_zero_regions)
  (i32.store offset=60 (global.get $HEAD0) (i32.const 0))  ;; ledger_count
  (i32.store offset=644 (global.get $HEAD0) (i32.const 7))  ;; scene5
  (f64.store offset=648 (global.get $HEAD0) (local.get $side))  ;; side5
  (f64.store offset=656 (global.get $HEAD0) (f64.sub (f64.const 0.0) (local.get $head)))  ;; floor5
  (f64.store offset=664 (global.get $HEAD0)
    (f64.add (f64.mul (f64.convert_i32_s (local.get $nz)) (local.get $rise)) (local.get $head)))  ;; ceil5
  (local.set $n (i32.mul (local.get $nz) (i32.const 120)))
  (i32.store offset=640 (global.get $HEAD0) (local.get $n))  ;; n5
  ;; the types: MTYPE5 is zero after the clear, every molecule type 0; ext5 over row 0
  (f64.store offset=888 (global.get $HEAD0) (call $m_ext (i32.const 1)))  ;; ext5
  ;; the sites: hb = OH cosh along the bisector, hp = OH sinh across it
  (local.set $sn (f64.load offset=0 (global.get $CONST5)))
  (local.set $cs (f64.load offset=8 (global.get $CONST5)))
  (local.set $hb (f64.mul (global.get $m_OH) (local.get $cs)))
  (local.set $hp (f64.mul (global.get $m_OH) (local.get $sn)))
  ;; one pass: molecule m of type t = m mod 8 in the cell i = cell mod 5, l = cell div 5 (cell = (m div
  ;; 8) mod 15), j = m div 120
  (block $md
    (loop $ml
      (br_if $md (i32.ge_u (local.get $m) (local.get $n)))
      (local.set $t (i32.and (local.get $m) (i32.const 7)))
      (local.set $cell (i32.rem_u (i32.shr_u (local.get $m) (i32.const 3)) (i32.const 15)))
      (local.set $ox
        (f64.div
          (f64.mul
            (f64.convert_i32_s
              (i32.add (i32.shl (i32.rem_u (local.get $cell) (i32.const 5)) (i32.const 1)) (call $k_x2 (local.get $t))))
            (local.get $side))
          (f64.const 10.0)))
      (local.set $oy
        (f64.div
          (f64.mul
            (f64.convert_i32_s
              (i32.add (i32.shl (i32.div_u (local.get $cell) (i32.const 5)) (i32.const 4)) (call $k_z16 (local.get $t))))
            (local.get $side))
          (f64.const 48.0)))
      (local.set $oz
        (f64.div
          (f64.mul
            (f64.convert_i32_s
              (i32.add (i32.mul (i32.div_u (local.get $m) (i32.const 120)) (i32.const 6)) (call $k_y6 (local.get $t))))
            (local.get $rise))
          (f64.const 6.0)))
      ;; the code's two bonds: k1 its bits 0 and 1, k2 its bits 2 and 3
      (local.set $kc (i32.load8_u offset=128 (i32.add (global.get $KICE5) (local.get $m))))
      (call $k_unit (local.get $t) (i32.and (local.get $kc) (i32.const 3)) (local.get $side) (local.get $rise))
      (local.set $u1z) (local.set $u1y) (local.set $u1x)
      (call $k_unit (local.get $t) (i32.and (i32.shr_u (local.get $kc) (i32.const 2)) (i32.const 3))
        (local.get $side) (local.get $rise))
      (local.set $u2z) (local.set $u2y) (local.set $u2x)
      ;; b = (u1 + u2) / |u1 + u2|, the bisector
      (local.set $bx (f64.add (local.get $u1x) (local.get $u2x)))
      (local.set $by (f64.add (local.get $u1y) (local.get $u2y)))
      (local.set $bz (f64.add (local.get $u1z) (local.get $u2z)))
      (local.set $len
        (f64.sqrt
          (call $m_dot (local.get $bx) (local.get $by) (local.get $bz) (local.get $bx) (local.get $by) (local.get $bz))))
      (local.set $bx (f64.div (local.get $bx) (local.get $len)))
      (local.set $by (f64.div (local.get $by) (local.get $len)))
      (local.set $bz (f64.div (local.get $bz) (local.get $len)))
      ;; p = (u1 - u2) / |u1 - u2|, across it
      (local.set $px (f64.sub (local.get $u1x) (local.get $u2x)))
      (local.set $py (f64.sub (local.get $u1y) (local.get $u2y)))
      (local.set $pz (f64.sub (local.get $u1z) (local.get $u2z)))
      (local.set $len
        (f64.sqrt
          (call $m_dot (local.get $px) (local.get $py) (local.get $pz) (local.get $px) (local.get $py) (local.get $pz))))
      (local.set $px (f64.div (local.get $px) (local.get $len)))
      (local.set $py (f64.div (local.get $py) (local.get $len)))
      (local.set $pz (f64.div (local.get $pz) (local.get $len)))
      ;; the three sites: the oxygen; hydrogen 1 = (O + (b hb)) + (p hp); hydrogen 2 = (O + (b hb)) - (p hp)
      (local.set $p (i32.add (global.get $R5) (i32.mul (local.get $m) (i32.const 72))))
      (f64.store offset=0 (local.get $p) (local.get $ox))
      (f64.store offset=8 (local.get $p) (local.get $oy))
      (f64.store offset=16 (local.get $p) (local.get $oz))
      (f64.store offset=24 (local.get $p)
        (f64.add (f64.add (local.get $ox) (f64.mul (local.get $bx) (local.get $hb))) (f64.mul (local.get $px) (local.get $hp))))
      (f64.store offset=32 (local.get $p)
        (f64.add (f64.add (local.get $oy) (f64.mul (local.get $by) (local.get $hb))) (f64.mul (local.get $py) (local.get $hp))))
      (f64.store offset=40 (local.get $p)
        (f64.add (f64.add (local.get $oz) (f64.mul (local.get $bz) (local.get $hb))) (f64.mul (local.get $pz) (local.get $hp))))
      (f64.store offset=48 (local.get $p)
        (f64.sub (f64.add (local.get $ox) (f64.mul (local.get $bx) (local.get $hb))) (f64.mul (local.get $px) (local.get $hp))))
      (f64.store offset=56 (local.get $p)
        (f64.sub (f64.add (local.get $oy) (f64.mul (local.get $by) (local.get $hb))) (f64.mul (local.get $py) (local.get $hp))))
      (f64.store offset=64 (local.get $p)
        (f64.sub (f64.add (local.get $oz) (f64.mul (local.get $bz) (local.get $hb))) (f64.mul (local.get $pz) (local.get $hp))))
      ;; q = its sites, p = q, SHAKE(p, q) by its row, r = p; v stays 0.0
      (call $m_shake (call $m_row (local.get $m)) (local.get $p)
        (f64.load offset=0 (local.get $p)) (f64.load offset=8 (local.get $p)) (f64.load offset=16 (local.get $p))
        (f64.load offset=24 (local.get $p)) (f64.load offset=32 (local.get $p)) (f64.load offset=40 (local.get $p))
        (f64.load offset=48 (local.get $p)) (f64.load offset=56 (local.get $p)) (f64.load offset=64 (local.get $p)))
      (local.set $m (i32.add (local.get $m) (i32.const 1)))
      (br $ml)))
  ;; the forces, unframed (framed5 is 0 after the clear)
  (drop (call $m_forces))
  ;; the bath, from the BATH row: on, T0 = p0, tau = p1
  (local.set $brow (call $m_term (i32.const 4)))
  (i32.store offset=728 (global.get $HEAD0) (i32.const 1))  ;; bath_on5
  (f64.store offset=736 (global.get $HEAD0) (f64.load offset=16 (local.get $brow)))  ;; bath_t0
  (f64.store offset=744 (global.get $HEAD0) (f64.load offset=24 (local.get $brow)))  ;; bath_tau
  ;; ekin5; kb5 <- ekin5; elf5 = epot5 + (0.5 (kb5 + ekin5)); l0_5 <- elf5; p0 <- P
  (f64.store offset=760 (global.get $HEAD0) (call $m_ekin))  ;; ekin5
  (f64.store offset=832 (global.get $HEAD0) (f64.load offset=760 (global.get $HEAD0)))  ;; kb5
  (f64.store offset=840 (global.get $HEAD0)
    (f64.add (f64.load offset=752 (global.get $HEAD0))
      (f64.mul (f64.const 0.5)
        (f64.add (f64.load offset=832 (global.get $HEAD0)) (f64.load offset=760 (global.get $HEAD0))))))  ;; elf5
  (f64.store offset=776 (global.get $HEAD0) (f64.load offset=840 (global.get $HEAD0)))  ;; l0_5
  (f64.store offset=856 (global.get $HEAD0) (call $m_pax (i32.const 0)))  ;; p0x
  (f64.store offset=864 (global.get $HEAD0) (call $m_pax (i32.const 8)))  ;; p0y
  (f64.store offset=872 (global.get $HEAD0) (call $m_pax (i32.const 16)))  ;; p0z
  ;; every molecule: cell -1, grp -1
  (local.set $m (i32.const 0))
  (block $gd
    (loop $gl
      (br_if $gd (i32.ge_u (local.get $m) (local.get $n)))
      (local.set $mp (call $m_mol (local.get $m)))
      (i32.store offset=16 (local.get $mp) (i32.const -1))  ;; cell
      (i32.store offset=8 (local.get $mp) (i32.const -1))  ;; grp
      (local.set $m (i32.add (local.get $m) (i32.const 1)))
      (br $gl)))
  (i32.const 1))

;; k_zone(i, on, lo, hi, t0, tau) -> i32 (export): set zone i (BENCH.md B5). A zone that is on holds
;; the molecules whose height z has lo <= z < hi toward the temperature t0 with the time tau, as S5's
;; bath holds the scene: tau = DT sets the temperature each step, tau = 1.0e30 changes nothing and reads
;; it (a thermometer).
;;   i: the zone, 0 to 3. on: 0 off, else on. lo, hi: angstrom. t0: kelvin. tau: picoseconds.
;; Result: 0, or -1 when refused: i not 0 to 3 (code 7); or on and, the first that holds, each written so
;; that a NaN is refused: not hi > lo (8); not 0.0 < t0 <= 1.0e6 (9); not tau >= DT (10). Else the zone's on
;; <- (on != 0), lo, hi, t0, tau stored and its n, dof, heat and tz set to 0.
(func $k_zone (export "k_zone")
  (param $i i32) (param $on i32) (param $lo f64) (param $hi f64) (param $t0 f64) (param $tau f64) (result i32)
  (local $z i32)
  (if (i32.gt_u (local.get $i) (i32.const 3)) (then (return (call $k_refuse (i32.const 7)))))
  (if (local.get $on)
    (then
      (if (i32.eqz (f64.gt (local.get $hi) (local.get $lo)))
        (then (return (call $k_refuse (i32.const 8)))))
      (if (i32.eqz (i32.and (f64.gt (local.get $t0) (f64.const 0.0)) (f64.le (local.get $t0) (f64.const 1.0e6))))
        (then (return (call $k_refuse (i32.const 9)))))
      (if (i32.eqz (f64.ge (local.get $tau) (global.get $m_DT)))
        (then (return (call $k_refuse (i32.const 10)))))))
  (local.set $z (call $k_zp (local.get $i)))
  (i32.store offset=0 (local.get $z) (i32.ne (local.get $on) (i32.const 0)))  ;; on
  (i32.store offset=4 (local.get $z) (i32.const 0))  ;; n
  (i32.store offset=8 (local.get $z) (i32.const 0))  ;; dof
  (f64.store offset=16 (local.get $z) (local.get $lo))  ;; lo
  (f64.store offset=24 (local.get $z) (local.get $hi))  ;; hi
  (f64.store offset=32 (local.get $z) (local.get $t0))  ;; t0
  (f64.store offset=40 (local.get $z) (local.get $tau))  ;; tau
  (f64.store offset=48 (local.get $z) (f64.const 0.0))  ;; heat
  (f64.store offset=56 (local.get $z) (f64.const 0.0))  ;; tz
  (i32.const 0))

;; k_bins(nb, lo, hi) -> i32 (export): set the bins by height (BENCH.md B6): nb bins of equal width from
;; lo to hi, all zeroed. nb = 0 turns them off.
;;   nb: the bins, 0 to 64. lo, hi: angstrom.
;; Result: 0, or -1 when refused: nb not 0 to 64 (code 11); nb > 0 and not hi > lo (12, a NaN refused).
;; Else knb <- nb, kblo <- lo, kbw <- (hi - lo) / f64(nb) (0.0 at nb = 0), $KBIN5 zeroed.
(func $k_bins (export "k_bins") (param $nb i32) (param $lo f64) (param $hi f64) (result i32)
  (if (i32.gt_u (local.get $nb) (i32.const 64)) (then (return (call $k_refuse (i32.const 11)))))
  (if (i32.and (i32.gt_s (local.get $nb) (i32.const 0)) (i32.eqz (f64.gt (local.get $hi) (local.get $lo))))
    (then (return (call $k_refuse (i32.const 12)))))
  (i32.store offset=12 (global.get $KB5) (local.get $nb))  ;; knb
  (f64.store offset=32 (global.get $KB5) (local.get $lo))  ;; kblo
  (f64.store offset=40 (global.get $KB5)
    (if (result f64) (i32.gt_s (local.get $nb) (i32.const 0))
      (then (f64.div (f64.sub (local.get $hi) (local.get $lo)) (f64.convert_i32_s (local.get $nb))))
      (else (f64.const 0.0))))  ;; kbw
  (call $m_zero (global.get $KBIN5) (i32.const 1536))
  (i32.const 0))

;; k_hold(on) (export): khold <- (on != 0). While it is on, every step of k_steps takes the scene's mean
;; velocity out, so a column with two free ends stays where it was laid.
(func $k_hold (export "k_hold") (param $on i32)
  (i32.store offset=8 (global.get $KB5) (i32.ne (local.get $on) (i32.const 0))))  ;; khold

;; ---------------------------------------------------------------------------------------------
;; BENCH.md B7: the steps

;; $k_hold_step: the hold's part of a step (B7 item 2): before = $m_ekin; P = the scene's momentum, an
;; axis a pass ($m_pax); M = the molecules' mass_total summed from 0.0, m ascending; vc = P / M per axis;
;; every site's v = v - vc; ekin5 <- $m_ekin; kheld = kheld + (ekin5 - before): kheld counts the kinetic
;; energy the hold takes, kJ/mol, never above 0.0 but for the last bits.
;; Reads n5, V5, MTYPE5, the rows. Writes V5, ekin5, kheld.
(func $k_hold_step
  (local $n i32) (local $m i32) (local $k i32) (local $ns i32) (local $p i32)
  (local $before f64) (local $mt f64) (local $vcx f64) (local $vcy f64) (local $vcz f64)
  (local.set $n (i32.load offset=640 (global.get $HEAD0)))  ;; n5
  (local.set $before (call $m_ekin))
  (local.set $vcx (call $m_pax (i32.const 0)))
  (local.set $vcy (call $m_pax (i32.const 8)))
  (local.set $vcz (call $m_pax (i32.const 16)))
  (block $td
    (loop $tl
      (br_if $td (i32.ge_u (local.get $m) (local.get $n)))
      (local.set $mt (f64.add (local.get $mt) (call $m_mtot (call $m_row (local.get $m)))))
      (local.set $m (i32.add (local.get $m) (i32.const 1)))
      (br $tl)))
  (local.set $vcx (f64.div (local.get $vcx) (local.get $mt)))
  (local.set $vcy (f64.div (local.get $vcy) (local.get $mt)))
  (local.set $vcz (f64.div (local.get $vcz) (local.get $mt)))
  ;; one pass: molecule m's sites below its nsites, 24 bytes a site from V5 + 72 m
  (local.set $m (i32.const 0))
  (block $md
    (loop $ml
      (br_if $md (i32.ge_u (local.get $m) (local.get $n)))
      (local.set $ns (call $m_nsites (call $m_row (local.get $m))))
      (local.set $p (i32.add (global.get $V5) (i32.mul (local.get $m) (i32.const 72))))
      (local.set $k (i32.const 0))
      (block $d
        (loop $l
          (br_if $d (i32.ge_u (local.get $k) (local.get $ns)))
          (f64.store offset=0 (local.get $p) (f64.sub (f64.load offset=0 (local.get $p)) (local.get $vcx)))
          (f64.store offset=8 (local.get $p) (f64.sub (f64.load offset=8 (local.get $p)) (local.get $vcy)))
          (f64.store offset=16 (local.get $p) (f64.sub (f64.load offset=16 (local.get $p)) (local.get $vcz)))
          (local.set $p (i32.add (local.get $p) (i32.const 24)))
          (local.set $k (i32.add (local.get $k) (i32.const 1)))
          (br $l)))
      (local.set $m (i32.add (local.get $m) (i32.const 1)))
      (br $ml)))
  (f64.store offset=760 (global.get $HEAD0) (call $m_ekin))  ;; ekin5
  (f64.store offset=24 (global.get $KB5)
    (f64.add (f64.load offset=24 (global.get $KB5))
      (f64.sub (f64.load offset=760 (global.get $HEAD0)) (local.get $before)))))  ;; kheld

;; $k_zone_step(z): one zone's part of a step (B7 item 3). Its members are the molecules m ascending with
;; lo <= z_m < hi. ke = their kinetic energy, summed site by site from 0.0 ($k_ke_on); dof = their 3 nsites
;; - ncons summed; n = their count. With dof > 0: tz = (2.0 ke) / (K_B f64(dof)); t = max(tz, 1.0);
;; lambda = sqrt(max(1.0 + ((DT / tau) ((t0 / t) - 1.0)), 0.0)); every member site's v = v lambda; heat =
;; heat + (ke ((lambda lambda) - 1.0)), the kinetic energy the reset gave. With dof = 0: tz <- 0.0 and no
;; velocity is touched. S5's bath on a layer: the same t, the same lambda, the same guard at 1 K.
;;   z: the zone's record. Reads n5, R5, V5, the rows. Writes V5 and the zone's n, dof, heat, tz.
(func $k_zone_step (param $z i32)
  (local $n i32) (local $m i32) (local $row i32) (local $dof i32) (local $members i32)
  (local $lo f64) (local $hi f64) (local $h f64) (local $ke f64) (local $tz f64) (local $t f64) (local $lam f64)
  (local.set $n (i32.load offset=640 (global.get $HEAD0)))  ;; n5
  (local.set $lo (f64.load offset=16 (local.get $z)))
  (local.set $hi (f64.load offset=24 (local.get $z)))
  ;; one pass: the members' kinetic energy, freedoms and count
  (block $md
    (loop $ml
      (br_if $md (i32.ge_u (local.get $m) (local.get $n)))
      (local.set $h (call $k_height (local.get $m)))
      (if (i32.and (f64.ge (local.get $h) (local.get $lo)) (f64.lt (local.get $h) (local.get $hi)))
        (then
          (local.set $ke (call $k_ke_on (local.get $ke) (local.get $m)))
          (local.set $row (call $m_row (local.get $m)))
          (local.set $dof
            (i32.add (local.get $dof)
              (i32.sub (i32.mul (i32.const 3) (call $m_nsites (local.get $row))) (call $m_ncons (local.get $row)))))
          (local.set $members (i32.add (local.get $members) (i32.const 1)))))
      (local.set $m (i32.add (local.get $m) (i32.const 1)))
      (br $ml)))
  (if (i32.gt_s (local.get $dof) (i32.const 0))
    (then
      (local.set $tz
        (f64.div (f64.mul (f64.const 2.0) (local.get $ke))
          (f64.mul (global.get $m_KB) (f64.convert_i32_s (local.get $dof)))))
      (local.set $t (f64.max (local.get $tz) (f64.const 1.0)))
      (local.set $lam
        (f64.sqrt
          (f64.max
            (f64.add (f64.const 1.0)
              (f64.mul (f64.div (global.get $m_DT) (f64.load offset=40 (local.get $z)))  ;; DT / tau
                (f64.sub (f64.div (f64.load offset=32 (local.get $z)) (local.get $t)) (f64.const 1.0))))  ;; (t0 / t) - 1.0
            (f64.const 0.0))))
      ;; one pass: the members again, by the same test on the same heights
      (local.set $m (i32.const 0))
      (block $sd
        (loop $sl
          (br_if $sd (i32.ge_u (local.get $m) (local.get $n)))
          (local.set $h (call $k_height (local.get $m)))
          (if (i32.and (f64.ge (local.get $h) (local.get $lo)) (f64.lt (local.get $h) (local.get $hi)))
            (then (call $k_scale (local.get $m) (local.get $lam))))
          (local.set $m (i32.add (local.get $m) (i32.const 1)))
          (br $sl)))
      (f64.store offset=48 (local.get $z)
        (f64.add (f64.load offset=48 (local.get $z))
          (f64.mul (local.get $ke)
            (f64.sub (f64.mul (local.get $lam) (local.get $lam)) (f64.const 1.0)))))))  ;; heat
  (i32.store offset=4 (local.get $z) (local.get $members))  ;; n
  (i32.store offset=8 (local.get $z) (local.get $dof))  ;; dof
  (f64.store offset=56 (local.get $z) (local.get $tz)))  ;; tz

;; $k_bin_step: the bins' part of a step (B7 item 4): for m ascending, q = (z_m - kblo) / kbw; with q >=
;; 0.0 and q < f64(knb), b = trunc(q): bin b's n gains 1, its dof the molecule's 3 nsites - ncons and its ke
;; the molecule's kinetic energy, summed site by site from 0.0 ($k_ke_on). A NaN q passes neither test and
;; the truncation is taken only inside them, so it cannot trap.
;; Reads n5, knb, kblo, kbw, R5, V5, the rows. Writes $KBIN5.
(func $k_bin_step
  (local $n i32) (local $m i32) (local $row i32) (local $bin i32)
  (local $lo f64) (local $bw f64) (local $nbf f64) (local $q f64)
  (local.set $n (i32.load offset=640 (global.get $HEAD0)))  ;; n5
  (local.set $lo (f64.load offset=32 (global.get $KB5)))  ;; kblo
  (local.set $bw (f64.load offset=40 (global.get $KB5)))  ;; kbw
  (local.set $nbf (f64.convert_i32_s (i32.load offset=12 (global.get $KB5))))  ;; knb
  (block $md
    (loop $ml
      (br_if $md (i32.ge_u (local.get $m) (local.get $n)))
      (local.set $q (f64.div (f64.sub (call $k_height (local.get $m)) (local.get $lo)) (local.get $bw)))
      (if (i32.and (f64.ge (local.get $q) (f64.const 0.0)) (f64.lt (local.get $q) (local.get $nbf)))
        (then
          (local.set $bin
            (i32.add (global.get $KBIN5) (i32.mul (i32.trunc_f64_s (local.get $q)) (i32.const 24))))
          (local.set $row (call $m_row (local.get $m)))
          (i64.store offset=0 (local.get $bin) (i64.add (i64.load offset=0 (local.get $bin)) (i64.const 1)))  ;; n
          (i64.store offset=8 (local.get $bin)
            (i64.add (i64.load offset=8 (local.get $bin))
              (i64.extend_i32_s
                (i32.sub (i32.mul (i32.const 3) (call $m_nsites (local.get $row))) (call $m_ncons (local.get $row))))))  ;; dof
          (f64.store offset=16 (local.get $bin)
            (f64.add (f64.load offset=16 (local.get $bin)) (call $k_ke_on (f64.const 0.0) (local.get $m))))))  ;; ke
      (local.set $m (i32.add (local.get $m) (i32.const 1)))
      (br $ml))))

;; k_steps(n) -> i32 (export): n steps of S5's law at DT, each followed by the bench (BENCH.md B7):
;;   1. $m_step(DT), with S5's bath as m_set_bath left it;
;;   2. the hold, if khold ($k_hold_step);
;;   3. the zones that are on, i ascending ($k_zone_step); a molecule in two zones is reset by each in
;;      turn; after them, if any is on, ekin5 <- $m_ekin;
;;   4. the bins, if knb > 0 ($k_bin_step);
;;   5. kcount gains one.
;;   n: the steps; none at n <= 0.
;; Result: 0, or -1 when refused: a frame is set (framed5 not 0, code 13): under a frame S5's step hands
;; molecules to elements, and the bench's layers are molecules. Nothing is done at n5 = 0.
;; Must not break: the order above; the bench acts on the velocities the step left and writes no place.
(func $k_steps (export "k_steps") (param $n i32) (result i32)
  (local $it i32) (local $i i32) (local $z i32) (local $any i32)
  (if (i32.load offset=688 (global.get $HEAD0))  ;; framed5
    (then (return (call $k_refuse (i32.const 13)))))
  (if (i32.eqz (i32.load offset=640 (global.get $HEAD0)))  ;; n5
    (then (return (i32.const 0))))
  (block $d
    (loop $l
      (br_if $d (i32.ge_s (local.get $it) (local.get $n)))
      (call $m_step (global.get $m_DT))
      (if (i32.load offset=8 (global.get $KB5))  ;; khold
        (then (call $k_hold_step)))
      (local.set $any (i32.const 0))
      (local.set $i (i32.const 0))
      (block $zd
        (loop $zl
          (br_if $zd (i32.ge_u (local.get $i) (i32.const 4)))
          (local.set $z (call $k_zp (local.get $i)))
          (if (i32.load offset=0 (local.get $z))  ;; on
            (then
              (local.set $any (i32.const 1))
              (call $k_zone_step (local.get $z))))
          (local.set $i (i32.add (local.get $i) (i32.const 1)))
          (br $zl)))
      (if (local.get $any)
        (then (f64.store offset=760 (global.get $HEAD0) (call $m_ekin))))  ;; ekin5
      (if (i32.gt_s (i32.load offset=12 (global.get $KB5)) (i32.const 0))  ;; knb
        (then (call $k_bin_step)))
      (i64.store offset=16 (global.get $KB5)
        (i64.add (i64.load offset=16 (global.get $KB5)) (i64.const 1)))  ;; kcount
      (local.set $it (i32.add (local.get $it) (i32.const 1)))
      (br $l)))
  (i32.const 0))

;; ---------------------------------------------------------------------------------------------
;; BENCH.md B8: the readings. A zone index out of 0 to 3 reads 0.

;; k_heat(i) -> f64 (export): zone i's heat, the kinetic energy its resets have given since k_zone set
;; it, kJ/mol (negative: taken).
(func $k_heat (export "k_heat") (param $i i32) (result f64)
  (if (i32.gt_u (local.get $i) (i32.const 3)) (then (return (f64.const 0.0))))
  (f64.load offset=48 (call $k_zp (local.get $i))))

;; k_zone_n(i) -> i32 (export): zone i's members at the last step.
(func $k_zone_n (export "k_zone_n") (param $i i32) (result i32)
  (if (i32.gt_u (local.get $i) (i32.const 3)) (then (return (i32.const 0))))
  (i32.load offset=4 (call $k_zp (local.get $i))))

;; k_zone_t(i) -> f64 (export): zone i's tz, its members' temperature before the last reset, kelvin.
(func $k_zone_t (export "k_zone_t") (param $i i32) (result f64)
  (if (i32.gt_u (local.get $i) (i32.const 3)) (then (return (f64.const 0.0))))
  (f64.load offset=56 (call $k_zp (local.get $i))))

;; k_held() -> f64 (export): kheld, the kinetic energy the hold has taken since k_reset, kJ/mol.
(func $k_held (export "k_held") (result f64) (f64.load offset=24 (global.get $KB5)))  ;; kheld

;; k_count() -> i64 (export): kcount, the steps k_steps has taken since k_reset.
(func $k_count (export "k_count") (result i64) (i64.load offset=16 (global.get $KB5)))  ;; kcount

;; k_refusals() -> i32 (export): krefusals, the bench's refused calls since k_reset.
(func $k_refusals (export "k_refusals") (result i32) (i32.load offset=0 (global.get $KB5)))  ;; krefusals

;; k_why() -> i32 (export): kwhy, the code of the last refused call (BENCH.md B9), 0 before any.
(func $k_why (export "k_why") (result i32) (i32.load offset=4 (global.get $KB5)))  ;; kwhy

;; k_digest() -> i64 (export): FNV-1a 64 of the bench's words from byte 8 to 319 and then of the bins'
;; 1,536 bytes. The two refusal words, bytes 0 to 7, are left out, so a refused call moves no digest.
(func $k_digest (export "k_digest") (result i64)
  (call $m_fnv_on
    (call $m_fnv (i32.add (global.get $KB5) (i32.const 8)) (i32.const 312))
    (global.get $KBIN5) (i32.const 1536)))
