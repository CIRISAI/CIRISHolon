;; 00_memory.wat of the phases module, kernel_s5p.wasm -- engine/kernel/briefs/PHASES.md B1 (brief 3, S5p).
;; Hand-written. The module is this fragment, src_s5/99_water5.wat, the two generated tables
;; src_s5/9a_table5.wat and src_s5/9b_table5b.wat, src_s5w/9c_walk5.wat, src_s5t/9d_clock5.wat and
;; src_s5p/9e_phase5.wat: the clock module's text with the reader of the phases beside it. Every address the
;; clock module names is the address kernel_s5t.wasm has (src_s5t/00_memory.wat lists them), and the sizes that
;; follow the molecule count are its sizes: 1,440 molecules, 324 cells.
;;
;; Above the clock's pages, which end at 0x23B0000, stand the reader's nine regions (9e_phase5.wat):
;;
;;   PH5                  4,096 bytes: the reader's words (B2)
;;   PSH5                 4,460,544 bytes: the sheet's bytes as the host wrote them (B3), 4,456,464 at most
;;   PSHP5                65,536 bytes: an element's shape, a byte each
;;   PHLO5                8 * 65,536 = 524,288 bytes: HLO, an f64 an element
;;   PHHI5                524,288 bytes: HHI, an f64 an element
;;   PGS5                 36,864 bytes: the two grids' starts, 4,097 i32 each, grid g at 16,388 g
;;   PGL5                 8,388,608 bytes: the two grids' lists, 1,048,576 i32 at most each, grid g at 4,194,304 g
;;   PGC5                 16,384 bytes: the boot's counts, 4,096 i32
;;   PTB5                 256 * 65,536 = 16,777,216 bytes: the table, a row of 256 bytes an element
;;
;; The first eight end at 0x310F000 and the table stands from 0x3110000 to 0x4110000, where 1,041 pages end.

(memory (export "memory") 1041 1041)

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
