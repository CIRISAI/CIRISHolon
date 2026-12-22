;; 00_memory.wat of the mesh module, kernel_s5m.wasm -- SPEC_S5 Amendment 21 item 1 (SCAFFOLD.md 15.7, S5m).
;; Hand-written. The module is this fragment, src_s5/99_water5.wat, and the two generated tables
;; src_s5/9a_table5.wat and src_s5/9b_table5b.wat: one text, a second size. It holds no S0 to S4 text, so pages 2 to
;; 485 are unused and kept, and every address S5 names below 0x1E90000 is the address kernel_s5.wasm has.
;;
;; The header is S5's, at the offsets src_s5/00_memory.wat lists (n5 640 to jg5 960; ledger_count at 60). The
;; ledger is S0's region at 0x10000. The tables stay where the generated fragments write them: CONST5 (with SPECIES5
;; at +64 and TERM5 at +192), SCENE0, SCENE1 and MOLTYPE5. The regions that grow with the molecule count sit above
;; 0x1E90000 in the order Amendment 21 item 1 gives, each on a page boundary of 0x1000:
;;
;;   R5 V5 F5 RELV5 VB5   72 * 1296 = 93,312 bytes each, 0x17000 apart
;;   MOL5                 32 * 1296 = 41,472 bytes
;;   ELEM5                32 * 324  = 10,368 bytes (9 x 9 x 4 cells)
;;   CAND5                48 * 1296 = 62,208 bytes
;;   ORDER5 DEG5 MTYPE5   4 * 1296  = 5,184 bytes each
;;   ROW5                 120 bytes, SCR5 144 bytes
;;   MARKS5               52 * (4 * 1296 + 64) = 272,896 bytes, ending under 0x1F6C000
;;
;; 503 pages end at 0x1F70000.

(memory (export "memory") 503 503)

(global $HEAD0    i32 (i32.const 0))
(global $LEDGER   i32 (i32.const 0x10000))

(global $CONST5   i32 (i32.const 0x1E60000))
(global $SPECIES5 i32 (i32.const 0x1E60040))
(global $TERM5    i32 (i32.const 0x1E600C0))
(global $SCENE0   i32 (i32.const 0x1E61000))
(global $SCENE1   i32 (i32.const 0x1E66000))
(global $MOLTYPE5 i32 (i32.const 0x1E8F900))

(global $R5       i32 (i32.const 0x1E90000))
(global $V5       i32 (i32.const 0x1EA7000))
(global $F5       i32 (i32.const 0x1EBE000))
(global $RELV5    i32 (i32.const 0x1ED5000))
(global $VB5      i32 (i32.const 0x1EEC000))
(global $MOL5     i32 (i32.const 0x1F03000))
(global $ELEM5    i32 (i32.const 0x1F0E000))
(global $CAND5    i32 (i32.const 0x1F11000))
(global $ORDER5   i32 (i32.const 0x1F21000))
(global $ROW5     i32 (i32.const 0x1F23000))
(global $DEG5     i32 (i32.const 0x1F24000))
(global $MTYPE5   i32 (i32.const 0x1F26000))
(global $SCR5     i32 (i32.const 0x1F28000))
(global $MARKS5   i32 (i32.const 0x1F29000))

;; the sizes that follow the molecule count (Amendment 21 item 1): 1,296 molecules, 324 cells
(global $N_MAX      i32 (i32.const 1296))
(global $SITE_BYTES i32 (i32.const 93312))
(global $MOL_BYTES  i32 (i32.const 41472))
(global $CELLS_MAX  i32 (i32.const 324))
(global $ELEM_BYTES i32 (i32.const 10368))
(global $CAND_BYTES i32 (i32.const 62208))
(global $IDX_BYTES  i32 (i32.const 5184))
(global $MARK_BYTES i32 (i32.const 272896))
