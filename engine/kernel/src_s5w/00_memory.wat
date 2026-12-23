;; 00_memory.wat of the walk module, kernel_s5w.wasm -- SPEC_S5 Amendment 26 item 1 (SCAFFOLD.md 15.8, S5w).
;; Hand-written. The module is this fragment, src_s5/99_water5.wat, the two generated tables
;; src_s5/9a_table5.wat and src_s5/9b_table5b.wat, and src_s5w/9c_walk5.wat: S5's one text, a third size, and
;; the fold beside it. It holds no S0 to S4 text, so pages 2 to 485 are unused and kept, and every address S5
;; names below 0x1E90000 is the address kernel_s5.wasm has.
;;
;; The header is S5's, at the offsets src_s5/00_memory.wat lists (n5 640 to jg5 960; ledger_count at 60), with
;; walk5 in the four bytes at 932 that S5 leaves between rule5 and guard5 (Amendment 26 item 2). The ledger is
;; S0's region at 0x10000. The tables stay where the generated fragments write them. The regions that grow with
;; the molecule count sit above 0x1E90000 in S5m's order, sized for the window and 144 molecules more:
;;
;;   R5 V5 F5 RELV5 VB5   72 * 1440 = 103,680 bytes each, 0x1A000 apart
;;   MOL5                 32 * 1440 = 46,080 bytes
;;   ELEM5                32 * 324  = 10,368 bytes (9 x 9 x 4 cells)
;;   CAND5                48 * 1440 = 69,120 bytes
;;   ORDER5 DEG5 MTYPE5   4 * 1440  = 5,760 bytes each
;;   ROW5                 120 bytes, SCR5 144 bytes
;;   MARKS5               52 * (4 * 1440 + 64) = 302,848 bytes, ending under 0x1F84000
;;
;; and above them the walk's four regions (9c_walk5.wat):
;;
;;   WALK5                8,192 bytes: the focus, the walk's totals, G_3 to G_27, the record's tables, scratch
;;   GEN5                 320 * 1296 = 414,720 bytes: the generator's record, one row a molecule
;;   NEXT5                320 * 1440 = 460,800 bytes: the window a placement builds before it copies it back
;;   BANK5                10,288 * 256 = 2,633,728 bytes: the stacks that left the window not in generated form
;;
;; A row is a molecule's R5 (72 bytes), V5, RELV5, F5 and its MOL5 record (32 bytes), in that order. 558 pages
;; end at 0x22E0000, where BANK5 ends.

(memory (export "memory") 558 558)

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

;; the sizes that follow the molecule count (Amendment 26 item 1): 1,440 molecules, 324 cells
(global $N_MAX      i32 (i32.const 1440))
(global $SITE_BYTES i32 (i32.const 103680))
(global $MOL_BYTES  i32 (i32.const 46080))
(global $CELLS_MAX  i32 (i32.const 324))
(global $ELEM_BYTES i32 (i32.const 10368))
(global $CAND_BYTES i32 (i32.const 69120))
(global $IDX_BYTES  i32 (i32.const 5760))
(global $MARK_BYTES i32 (i32.const 302848))
