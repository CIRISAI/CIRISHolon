;; =====================================================================================================
;; 00_memory.wat -- tier LANDSCAPE, the page map of the landscape's own module.
;; =====================================================================================================
;;
;; WHAT IT IS (the frame's words).
;;   The tier's memory is 86 pages. This file says where each thing lives: the header and its readouts,
;;   the style and paint, the 36 nodes of the beat and their own gaps, the face's heights and depths, the
;;   table of the walk at every point of the zone's grid, and the draw records.
;;
;; WHY IT EXISTS.
;;   One page map, so that no two fragments claim the same bytes (WAT_STYLE rule A2). G-LS1 compares every
;;   region with the referee's memory image.
;;
;; LADDER AND STRAIGHT LINE.
;;   The floor of the ladder's scene 17, why light keeps one speed (scenes/frame/onespeed.rs). Straight
;;   line steps 1, 2 and 8.
;;
;; LEAN.    none (a byte layout).
;;
;; SPEC.    engine/kernel/SPEC_LANDSCAPE.md section 4.
;; REFEREE. engine/crates/holon-kernel-ref/src/landscape.rs, the constants and `Landscape::memory`.
;;
;; MEMORY IT OWNS. Every base below is an immutable i32 global.
;;   $HEADL  0x0000,   256 bytes: the header, its fields in SPEC_LANDSCAPE section 5 by offset.
;;   $STYLE  0x0100,   16 x f64.  $PAINT 0x0180, 8 x 4 bytes, red lowest.
;;   $NODES  0x0200,   36 x 64 bytes: i, j, l, orbit (i32), k1, k2, k3, then S, VV, G (f64).
;;   $NODEG  0x0C00,   36 x f64: each node row's own gap.
;;   $HFACE  0x1000,   3,600 x f64: the face's heights H.  $DEPTH 0x8100, 3,600 x i32.
;;   $TS     0x10000,  216,000 x f64: S.  $TVV 0x1C0000: VV.  $TG 0x370000: G.
;;   $MARKS  0x520000, 4,096 x 52 bytes: holon_draw's Instance records.
;;
;; CALLS.     none.
;; CALLED BY. every fragment reads these globals.
;; EXPORTS.   "memory".
;; CERTIFIED. engine/kernel/LANDSCAPE_RESULTS.md (G-LS-B); gate_landscape.mjs.
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK.
;;   No base moves. The memory is 86 pages, minimum and maximum equal, and never grows.
;;
;; CONSTANTS.
;;   $N = 60 points a side; a face row is 60 x 60 table points; the table 60^3 = 216,000 points.
;;   $NROWS = 36 node rows of 64 bytes. $LS_PI bits 0x400921FB54442D18 = 3.141592653589793 (the f64
;;   nearest pi); $LS_PIO2 bits 0x3FF921FB54442D18 = 1.5707963267948966; $LS_PILO bits 0x3CA1A62633145C07
;;   = 1.2246467991473532e-16 (pi - $LS_PI, SPEC_L2 section 1). $CLOSE_EPS = 1e-9 (SPEC section 5).
;; =====================================================================================================

;; The memory: 86 pages of 65,536 bytes, minimum and maximum equal, exported.
(memory (export "memory") 86 86)

(global $HEADL i32 (i32.const 0x0000))
(global $STYLE i32 (i32.const 0x0100))
(global $PAINT i32 (i32.const 0x0180))
(global $NODES i32 (i32.const 0x0200))
(global $NODEG i32 (i32.const 0x0C00))
(global $HFACE i32 (i32.const 0x1000))
(global $DEPTH i32 (i32.const 0x8100))
(global $TS    i32 (i32.const 0x10000))
(global $TVV   i32 (i32.const 0x1C0000))
(global $TG    i32 (i32.const 0x370000))
(global $MARKS i32 (i32.const 0x520000))

(global $N     i32 (i32.const 60))
(global $NROWS i32 (i32.const 36))

(global $LS_PI   f64 (f64.const 0x1.921fb54442d18p1))
(global $LS_PIO2 f64 (f64.const 0x1.921fb54442d18p0))
(global $LS_PILO f64 (f64.const 0x1.1a62633145c07p-53))
(global $CLOSE_EPS f64 (f64.const 1e-9))
