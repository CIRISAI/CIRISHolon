;; =====================================================================================================
;; 00_memory.wat -- tier S5i, the ring's own page map.
;; =====================================================================================================
;;
;; WHAT IT IS (the frame's words).
;;   The pages of the ring of copies. The module stands alone: it holds the copies' places, velocities and
;;   forces, and a host lays each copy in an instance of the law's module for the pass.
;;
;; WHY IT EXISTS.
;;   briefs/RING.md (brief 35), B1. The ring is the exact referee of the nuclei's motion.
;;
;; LADDER AND STRAIGHT LINE. none.
;; LEAN.    none.
;; SPEC.    briefs/RING.md section 4.
;; REFEREE. engine/crates/holon-kernel-ref/src/ring5i.rs, `Ring`: the fields of the head and the regions.
;;
;; MEMORY IT OWNS. 72 pages, 0x480000 bytes.
;;   head 0x0, 368 bytes, by offset: i32 0 P, 4 n, 8 inner, 12 why, 16 refusals, 20 open (0 nothing, 1 one copy,
;;     2 a ring), 24 to 36 the generator's four words, 40 steps, 44 hold, 48 lawed; f64 56 T, 64 dt, 72 di,
;;     80 gamma, 88 mO, 96 mH, 104 OH, 112 HH, 120 hbar, 128 mu, 136 kO, 144 kH, 152 c1, 160 c2O, 168 c2H,
;;     176 w2, 184 cs, 192 cc, 200 I1, 208 I2, 216 I3, 224 xg, 232 zo, 240 zh, 248 mt, 256 pf, 264 kT,
;;     272 to 296 the four sums read by the middle, 304 u11, 312 u12, 320 u13, 328 u33 (the inverse of the arms'
;;     own matrix), 336 1/mO, 344 1/mH, 352 cg, 360 cp.
;;   $i_R 0x10000, 16 copies x 86,400 bytes: a copy's places, 72 bytes a molecule, O, H, H, as S5 lays them.
;;   $i_V 0x170000, the same of velocities, angstroms a ps. $i_F 0x2D0000, the same of forces, kJ/mol/A.
;;   $i_E 0x430000, 16 x 8: each copy's potential, kJ/mol; at +128, 16 x 8: the centres' part in a known spring.
;;   $i_W 0x431000, 86,400 bytes: one copy moved for the push. $i_A 0x450000, 86,400 bytes: the seats.
;;   $i_Q 0x470000, 2,400 bytes: a molecule's old places and old arms, the copies' centres and frames, vectors at
;;     work.
;;
;; CALLS. none.   CALLED BY. 9i_ring5.wat.   EXPORTS. memory.
;; CERTIFIED. pins5i.json, pins5i.sha256, gate5i.mjs, plants5i.mjs.
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK. The bases and the head's offsets: the gate and the host read them.
;; CONSTANTS. 86,400 = 1,200 molecules x 72 bytes, a copy's stride.
;; =====================================================================================================
(memory (export "memory") 72 72)
(global $i_R i32 (i32.const 0x10000))
(global $i_V i32 (i32.const 0x170000))
(global $i_F i32 (i32.const 0x2D0000))
(global $i_E i32 (i32.const 0x430000))
(global $i_W i32 (i32.const 0x431000))
(global $i_A i32 (i32.const 0x450000))
(global $i_Q i32 (i32.const 0x470000))
(global $i_STRIDE i32 (i32.const 86400))
