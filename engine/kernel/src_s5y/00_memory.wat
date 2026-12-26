;; 00_memory.wat of the grown module, kernel_s5y.wasm -- engine/kernel/briefs/GROWN.md B1 and B2 (brief 14, S5y).
;; Hand-written. The module is this fragment; the crossing module's fragments as build_s5x.sh stages them, unchanged
;; but for two, this one and the water text (src_s5x/00_memory.wat lists them; src_s5x/9x_cross5.wat,
;; src_s5x/9w_fit5.wat and src_s5x/9y_map5x.wat stand); and src_s5y/: the fork 99_water5.wat, 9p_poly5.wat (the
;; contact's function), 9q_fit5y.wat (its fit) and the generated 9r_map5y.wat (the map). Every address the crossing
;; module names is the address kernel_s5x.wasm has, and the sizes that follow the molecule count are its sizes: 1,440
;; molecules, 324 cells.
;;
;; The crossing's pages end at 0x54A0000. Thirty-three pages stand above them, 1,354 to 1,386, with the six regions
;; of the grown function, each 64-byte aligned:
;;
;;   YW5        0x54A0000, 64 bytes: the function's words: refusals i32 @0, why i32 @4, fitted i32 @8, n i32 @12, the
;;              pairs of the last fit
;;   YTAB5      0x54A0100, 1,152 bytes: the table the term reads: n i32 @0, the rate f64 @8, then from @64 the 136
;;              numbers in two blocks of 34 rows of two f64, powers 1 and 2, then 3 and 4
;;   YSCR5      0x54A0580, 640 bytes: the term's work: contact k at 32 k, k from 0 to 3, its vector 3 f64 @0 and its
;;              length @24; the row of kind 7 that y_pair reads @128, six f64; the frames of its two molecules @192
;;              and @384, 192 bytes each; three running values @576 and a contact's switch and its slope @624
;;   YCON5      0x54A0800, 1,024 bytes: what y_const reads, 64 f64 from @0, then the fit's ten digests, i64 from @512
;;   YMAP5      0x54A1000, 163,904 bytes = 64 + 1,024 x 160: the map (B2). 9r_map5y.wat's segment lays its head and
;;              its first rows, and the host writes rows past them
;;   YWORK5     0x54D0000, 1,959,616 bytes = 244,952 f64: the fit's work (9q_fit5y.wat lists it)
;;
;; 1,387 pages end at 0x56B0000. SCR5 is as the crossing's fork has it, 3,744 bytes. LBANK5, the bank, takes 1,312
;; bytes for the crossing's 992: its fourth record, record 3, is y_fit's. XWORK5's first 276,480 bytes hold the
;; molecules' frames in a pass with a row of kind 7 too: the function reads the frames that $x_frames forms
;; (9x_cross5.wat).

(memory (export "memory") 1387 1387)

(global $HEAD0    i32 (i32.const 0))
(global $LEDGER   i32 (i32.const 0x10000))

(global $CONST5   i32 (i32.const 0x1E60000))
(global $SPECIES5 i32 (i32.const 0x1E60040))
(global $TERM5    i32 (i32.const 0x1E600C0))
(global $SCENE0   i32 (i32.const 0x1E61000))
(global $SCENE1   i32 (i32.const 0x1E66000))
(global $MOLTYPE5 i32 (i32.const 0x1E8F900))

(global $R5       i32 (i32.const 0x1E90000))
(global $V5       i32 (i32.const 0x1EAA000))
(global $F5       i32 (i32.const 0x1EC4000))
(global $RELV5    i32 (i32.const 0x1EDE000))
(global $VB5      i32 (i32.const 0x1EF8000))
(global $MOL5     i32 (i32.const 0x1F12000))
(global $ELEM5    i32 (i32.const 0x1F1E000))
(global $CAND5    i32 (i32.const 0x1F21000))
(global $ORDER5   i32 (i32.const 0x1F32000))
(global $ROW5     i32 (i32.const 0x1F34000))
(global $DEG5     i32 (i32.const 0x1F35000))
(global $MTYPE5   i32 (i32.const 0x1F37000))
(global $SCR5     i32 (i32.const 0x1F39000))
(global $MARKS5   i32 (i32.const 0x1F3A000))

;; the walk's regions (Amendment 26 item 1)
(global $WALK5    i32 (i32.const 0x1F84000))
(global $GEN5     i32 (i32.const 0x1F86000))
(global $NEXT5    i32 (i32.const 0x1FEC000))
(global $BANK5    i32 (i32.const 0x205D000))

;; the clock's regions (briefs/CLOCK.md B1)
(global $CLK5     i32 (i32.const 0x22E0000))
(global $CFIN5    i32 (i32.const 0x22E1000))
(global $CLEV5    i32 (i32.const 0x232E000))
(global $CFINN5   i32 (i32.const 0x2331000))
(global $CLEVN5   i32 (i32.const 0x237E000))
(global $CW5      i32 (i32.const 0x2381000))

;; the phases' regions (briefs/PHASES.md B1)
(global $PH5      i32 (i32.const 0x23B0000))
(global $PSH5     i32 (i32.const 0x23B1000))
(global $PSHP5    i32 (i32.const 0x27F2000))
(global $PHLO5    i32 (i32.const 0x2802000))
(global $PHHI5    i32 (i32.const 0x2882000))
(global $PGS5     i32 (i32.const 0x2902000))
(global $PGL5     i32 (i32.const 0x290B000))
(global $PGC5     i32 (i32.const 0x310B000))
(global $PTB5     i32 (i32.const 0x3110000))

;; the sizes that follow the molecule count (Amendment 26 item 1): 1,440 molecules, 324 cells
(global $N_MAX      i32 (i32.const 1440))
(global $SITE_BYTES i32 (i32.const 103680))
(global $MOL_BYTES  i32 (i32.const 46080))
(global $CELLS_MAX  i32 (i32.const 324))
(global $ELEM_BYTES i32 (i32.const 10368))
(global $CAND_BYTES i32 (i32.const 69120))
(global $IDX_BYTES  i32 (i32.const 5760))
(global $MARK_BYTES i32 (i32.const 302848))

;; the flow's regions (briefs/FLOW.md B1)
(global $FW5  i32 (i32.const 0x4110000))
;; the stores: mass and energy a composite, momentum a face
(global $aM   i32 (i32.const 0x4120000))
(global $aE   i32 (i32.const 0x4148000))
(global $aPX  i32 (i32.const 0x4170000))
(global $aPY  i32 (i32.const 0x4198000))
(global $aPZ  i32 (i32.const 0x41C0000))
;; a face's velocity
(global $aUX  i32 (i32.const 0x41E8000))
(global $aUY  i32 (i32.const 0x4210000))
(global $aUZ  i32 (i32.const 0x4238000))
;; a tick's scratch on faces: the fluxes of mass and of energy, the momentum carried, the wet share, the medium's term
(global $aFMX i32 (i32.const 0x4260000))
(global $aFMY i32 (i32.const 0x4288000))
(global $aFMZ i32 (i32.const 0x42B0000))
(global $aFEX i32 (i32.const 0x42D8000))
(global $aFEY i32 (i32.const 0x4300000))
(global $aFEZ i32 (i32.const 0x4328000))
(global $aDPX i32 (i32.const 0x4350000))
(global $aDPY i32 (i32.const 0x4378000))
(global $aDPZ i32 (i32.const 0x43A0000))
(global $aWVX i32 (i32.const 0x43C8000))
(global $aWVY i32 (i32.const 0x43F0000))
(global $aWVZ i32 (i32.const 0x4418000))
(global $aCRX i32 (i32.const 0x4440000))
(global $aCRY i32 (i32.const 0x4468000))
(global $aCRZ i32 (i32.const 0x4490000))
;; a composite's doubles: the limiter's share, then the words of its read
(global $aTH  i32 (i32.const 0x44B8000))
(global $aP   i32 (i32.const 0x44E0000))
(global $aPT  i32 (i32.const 0x4508000))
(global $aPL  i32 (i32.const 0x4530000))
(global $aQ   i32 (i32.const 0x4558000))
(global $aT   i32 (i32.const 0x4580000))
(global $aVS  i32 (i32.const 0x45A8000))
(global $aPHI i32 (i32.const 0x45D0000))
(global $aVW  i32 (i32.const 0x45F8000))
(global $aKS  i32 (i32.const 0x4620000))
(global $aFL  i32 (i32.const 0x4648000))
(global $aFI  i32 (i32.const 0x4670000))
(global $aFV  i32 (i32.const 0x4698000))
(global $aXV  i32 (i32.const 0x46C0000))
(global $aXI  i32 (i32.const 0x46E8000))
(global $aXL  i32 (i32.const 0x4710000))
(global $aVL  i32 (i32.const 0x4738000))
(global $aUL  i32 (i32.const 0x4760000))
(global $aXH  i32 (i32.const 0x4788000))
(global $aVH  i32 (i32.const 0x47B0000))
(global $aUH  i32 (i32.const 0x47D8000))
(global $aML  i32 (i32.const 0x4800000))
(global $aMH  i32 (i32.const 0x4828000))
;; conduction's scratch, and the kick's impulses
(global $aKC  i32 (i32.const 0x4850000))
(global $aCC  i32 (i32.const 0x4878000))
(global $aHH  i32 (i32.const 0x48A0000))
(global $aHQ  i32 (i32.const 0x48C8000))
(global $aIX  i32 (i32.const 0x48F0000))
(global $aIY  i32 (i32.const 0x4918000))
(global $aIZ  i32 (i32.const 0x4940000))
;; a composite's two hints, i32
(global $aELV i32 (i32.const 0x4968000))
(global $aELP i32 (i32.const 0x497C000))
;; a composite's bytes: its state, its state before the read, settled, its ice, its light phase
(global $aST  i32 (i32.const 0x4990000))
(global $aST0 i32 (i32.const 0x4995000))
(global $aSET i32 (i32.const 0x499A000))
(global $aICE i32 (i32.const 0x499F000))
(global $aLPH i32 (i32.const 0x49A4000))

;; the bench's regions (briefs/BENCH.md B1)
(global $KB5      i32 (i32.const 0x49B0000))
(global $KBIN5    i32 (i32.const 0x49B1000))
(global $KICE5    i32 (i32.const 0x49B2000))

;; the regions of the tiers below (briefs/LAW.md B1)
(global $NUC3     i32 (i32.const 0x1E20000))
(global $SET3     i32 (i32.const 0x1E21000))
(global $CURVE4   i32 (i32.const 0x1E30000))
(global $EXP4     i32 (i32.const 0x1E34000))

;; the law's regions (briefs/LAW.md B1)
(global $LW5      i32 (i32.const 0x53F0000))
(global $LBANK5   i32 (i32.const 0x53F0100))
(global $LNODE5   i32 (i32.const 0x53F1000))

;; the crossing's regions (briefs/CROSSING.md B1)
(global $XW5      i32 (i32.const 0x5400000))
(global $XSCR5    i32 (i32.const 0x5400100))
(global $XTAB5    i32 (i32.const 0x5400400))
(global $XCON5    i32 (i32.const 0x5401000))
(global $XMAP5    i32 (i32.const 0x5402000))
(global $XWORK5   i32 (i32.const 0x5410000))

;; the grown function's regions (briefs/GROWN.md B2)
(global $YW5      i32 (i32.const 0x54A0000))
(global $YTAB5    i32 (i32.const 0x54A0100))
(global $YSCR5    i32 (i32.const 0x54A0580))
(global $YCON5    i32 (i32.const 0x54A0800))
(global $YMAP5    i32 (i32.const 0x54A1000))
(global $YWORK5   i32 (i32.const 0x54D0000))
