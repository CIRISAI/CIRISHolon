;; 00_memory.wat of the clock module, kernel_s5t.wasm -- engine/kernel/briefs/CLOCK.md B1 (brief 2, S5t).
;; Hand-written. The module is this fragment, src_s5/99_water5.wat, the two generated tables
;; src_s5/9a_table5.wat and src_s5/9b_table5b.wat, src_s5w/9c_walk5.wat and src_s5t/9d_clock5.wat: the walk
;; module's text with the coarse clock beside it. Every address the walk module names is the address
;; kernel_s5w.wasm has (src_s5w/00_memory.wat lists them, with the header's offsets and each region's size), and
;; the sizes that follow the molecule count are its sizes: 1,440 molecules, 324 cells.
;;
;; Above BANK5's end at 0x22E0000 stand the clock's six regions (9d_clock5.wat):
;;
;;   CLK5                 4,096 bytes: the clock's words (B2)
;;   CFIN5                16 * 19,683 = 314,928 bytes: the finest block, a cell h i64 @0 and dh i64 @8
;;   CLEV5                432 * 25 = 10,800 bytes: levels 2 to 26, 27 cells each, level L at 432 (L - 2)
;;   CFINN5               314,928 bytes: the finest block a placement builds before it copies it back
;;   CLEVN5               10,800 bytes: the levels a placement builds
;;   CW5                  8 * 19,683 = 157,464 bytes: w of a block's cells, written by every step
;;
;; ending at 0x23A7718. 571 pages end at 0x23B0000.

(memory (export "memory") 571 571)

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

;; the sizes that follow the molecule count (Amendment 26 item 1): 1,440 molecules, 324 cells
(global $N_MAX      i32 (i32.const 1440))
(global $SITE_BYTES i32 (i32.const 103680))
(global $MOL_BYTES  i32 (i32.const 46080))
(global $CELLS_MAX  i32 (i32.const 324))
(global $ELEM_BYTES i32 (i32.const 10368))
(global $CAND_BYTES i32 (i32.const 69120))
(global $IDX_BYTES  i32 (i32.const 5760))
(global $MARK_BYTES i32 (i32.const 302848))
