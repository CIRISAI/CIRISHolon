;; 00_memory.wat -- SPEC section 3: the memory and the constants as globals.
;; Header fields (byte offsets): regime 0 i32, t 8 i64, a 16 f64, b 24 f64, cpp 32 f64,
;; view_w 40 i32, state 44 i32, bank_t 48 i64, mark_count 56 i32, ledger_count 60 i32,
;; budget_marks 64 i32, budget_work 68 i32, exact_t 72 i32.

(memory (export "memory") 489 489)

(global $WIDTH   i32 (i32.const 601))
(global $HALF    i32 (i32.const 300))
(global $XWIDTH  i32 (i32.const 121))
(global $XHALF   i32 (i32.const 60))

(global $CELLS    i32 (i32.const 0x1000))
(global $SCRATCH  i32 (i32.const 0x6000))
(global $BANK     i32 (i32.const 0xB000))
(global $LEDGER   i32 (i32.const 0x10000))
(global $MARKS    i32 (i32.const 0x12000))
(global $XCELLS   i32 (i32.const 0x20000))
(global $XSCRATCH i32 (i32.const 0x21000))

;; $H = 1/sqrt(2), bits 0x3FE6A09E667F3BCD
(global $H f64 (f64.const 0x1.6a09e667f3bcdp-1))
;; $INV_PI = 1/pi, bits 0x3FD45F306DC9C883
(global $INV_PI f64 (f64.const 0x1.45f306dc9c883p-2))

;; SPEC_S1 section 3: the S1 tier. Header fields (byte offsets): t3 128 i64, state3 136 i32,
;; bank_t3 144 i64, cpp3 152 f64, mark_count3 160 i32, budget_marks3 164 i32,
;; budget_work3 168 i32, x3_t 172 i32.
(global $L3       i32 (i32.const 64))
(global $N3       i32 (i32.const 262144))
(global $C3       i32 (i32.const 32))
(global $CELLS3   i32 (i32.const 0x0100000))
(global $SCRATCH3 i32 (i32.const 0x0900000))
(global $BANK3    i32 (i32.const 0x1100000))
(global $MARKS3   i32 (i32.const 0x1900000))
(global $XL3      i32 (i32.const 32))
(global $XN3      i32 (i32.const 32768))
(global $XC3      i32 (i32.const 0x1D00000))
(global $XS3      i32 (i32.const 0x1D80000))

;; SPEC_S2 section 3: the S2 tier (the links chain). Header fields (byte offsets): t2 192 i64,
;; state2 200 i32, refusals2 204 i32, bank_t2 208 i64, cpp2 216 f64, mark_count2 224 i32,
;; init_kind2 228 i32, bank_e2 232 f64.
(global $STATE2 i32 (i32.const 0x1E00000))
(global $SCR2   i32 (i32.const 0x1E00400))
(global $BANK2  i32 (i32.const 0x1E00800))
(global $MARKS2 i32 (i32.const 0x1E00C00))
(global $INIT2  i32 (i32.const 0x1E01000))
(global $OPS2   i32 (i32.const 0x1E02000))
(global $PROP2  i32 (i32.const 0x1E10000))

;; SPEC_S3 section 2: the S3 tier (the nucleus, DECLARED). Header fields (byte offsets):
;; row3 256 i32, refusals3 260 i32, mark_count3n 264 i32, cpp3n 272 f64, t3n 280 i64,
;; binding3 288 f64. The table segment lives at NUC3 (generated fragment 96_table3n.wat).
(global $NUC3    i32 (i32.const 0x1E20000))
(global $MARKS3N i32 (i32.const 0x1E20400))

;; SPEC_S4 section 2: the S4 tier (the atom). Header fields (byte offsets): n4 320 i32, curve4 324 i32,
;; dt4 328 f64, m4 336, L4 344, steps4 352 i64, frame4 360 i64, framed4 368 i32, mark_count4 372,
;; live4 376, fcx..fhalf 384..408, e_kin4 416, e_pair4 424, work4 432, fine4 440 i64, skip4 448 i64,
;; trans4 456 i64, refusals4 464 i32, init_refusals4 468 i32, p0 472..488, mom_peak4 496, l0_4 504,
;; drift_peak4 512, ref_peak4 520, lo_a 528, lo_b 536, hi_a 544, hi_b 552, lo_lin 560 i32, hi_lin 564 i32,
;; dt_ref4 568, e_rel_max4 576, k_env4 584. CURVE4 and EXP4 are data (generated fragment 98_table4.wat).
(global $CURVE4 i32 (i32.const 0x1E30000))
(global $EXP4   i32 (i32.const 0x1E34000))
(global $ATOMS4 i32 (i32.const 0x1E35000))
(global $APAIR4 i32 (i32.const 0x1E35C00))
(global $RELV4  i32 (i32.const 0x1E36200))
(global $FLAGS4 i32 (i32.const 0x1E36800))
(global $POS0   i32 (i32.const 0x1E36C00))
(global $REF4   i32 (i32.const 0x1E37200))
(global $TAKEN4 i32 (i32.const 0x1E37800))
(global $READ4  i32 (i32.const 0x1E38000))
(global $CAND4  i32 (i32.const 0x1E40000))
(global $ROWS4  i32 (i32.const 0x1E50000))
(global $ELIG4  i32 (i32.const 0x1E51000))
(global $MARKS4 i32 (i32.const 0x1E54000))
;; SPEC_S5 section 2 and Amendment 2 item 2: the S5a tier (the molecule and the fluid element), pages
;; 486 to 488. $HEAD0 names S0's header at address 0 (WAT_STYLE.md A3). Header fields (byte offsets):
;; n5 640 i32, scene5 644 i32, side5 648 f64, floor5 656, ceil5 664, steps5 672 i64, closes5 680 i64,
;; framed5 688 i32, mode5 692 i32, fcx..fhalf 696..720 f64, bath_on5 728 i32, bath_t0 736, bath_tau
;; 744, epot5 752, ekin5 760, work5 768, l0_5 776, fine5 784 i64, skip5 792 i64, trans5 800 i64,
;; refusals5 808 i32, init_refusals5 812, across5 816, live5 820, mark_count5 824, maxdeg5 828, kb5
;; 832 f64, elf5 840, etest5 848, p0x..p0z 856..872, mom_peak5 880, ext5 888 f64 (S5b's, zero in
;; S5a), asum5 896, bsum5 904, wander5 912, ekmean5 920, rule5 928 i32 (S5r's, Amendment 18: 0 S5a's law,
;; 1 an element is an object, 2 the coarse set is one object); the S5 header is 640 to 936, 296 bytes. CONST5
;; (with SPECIES5 at +64 and TERM5 at +192), SCENE0 and SCENE1 are data (generated fragment
;; 9a_table5.wat). SCR5 is the per-pair scratch of Amendment 1 item 1. S5b's two (SPEC_S5 section 10
;; item 1, Amendment 13 item 1): MTYPE5, a molecule's type, 144 x 4 bytes, cleared with the regions;
;; MOLTYPE5, the type rows, 4 x 168 bytes, data (generated fragment 9b_table5b.wat), a table.
(global $HEAD0 i32 (i32.const 0))
(global $CONST5 i32 (i32.const 0x1E60000))
(global $SPECIES5 i32 (i32.const 0x1E60040))
(global $TERM5 i32 (i32.const 0x1E600C0))
(global $SCENE0 i32 (i32.const 0x1E61000))
(global $SCENE1 i32 (i32.const 0x1E66000))
(global $R5 i32 (i32.const 0x1E70000))
(global $V5 i32 (i32.const 0x1E73000))
(global $F5 i32 (i32.const 0x1E76000))
(global $RELV5 i32 (i32.const 0x1E79000))
(global $MOL5 i32 (i32.const 0x1E7C000))
(global $ELEM5 i32 (i32.const 0x1E7E000))
(global $VB5 i32 (i32.const 0x1E7F000))
(global $CAND5 i32 (i32.const 0x1E82000))
(global $ORDER5 i32 (i32.const 0x1E84000))
(global $ROW5 i32 (i32.const 0x1E85000))
(global $DEG5 i32 (i32.const 0x1E86000))
(global $MARKS5 i32 (i32.const 0x1E87000))
(global $SCR5 i32 (i32.const 0x1E8F800))
(global $MTYPE5 i32 (i32.const 0x1E8F400))
(global $MOLTYPE5 i32 (i32.const 0x1E8F900))

;; SPEC_S5 Amendment 21 item 1 (S5m): the sizes the S5 text reads by name, so that one text builds two
;; modules. These are kernel_s5.wasm's, S5a's own: 144 molecules and 36 cells. kernel_s5m.wasm reads the same
;; names from src_s5m/00_memory.wat, with 1,296 molecules and 324 cells on a memory of 503 pages.
;; N_MAX molecules; SITE_BYTES = 72 N_MAX (R5, V5, F5, RELV5, VB5); MOL_BYTES = 32 N_MAX; CELLS_MAX cells;
;; ELEM_BYTES = 32 CELLS_MAX; CAND_BYTES = 48 N_MAX; IDX_BYTES = 4 N_MAX (ORDER5, DEG5, MTYPE5);
;; MARK_BYTES = 52 (4 N_MAX + 64).
;; S5m's header fields (Amendment 21 items 4 and 5): rule5 takes 3, the coarse set at rest on the ground;
;; guard5 936 f64, the guard's width, 0.0 off; jg5x, jg5y, jg5z 944, 952, 960 f64, the impulse the ground
;; has taken under rule 3. The S5 header is 640 to 968, 328 bytes.
(global $N_MAX i32 (i32.const 144))
(global $SITE_BYTES i32 (i32.const 10368))
(global $MOL_BYTES i32 (i32.const 4608))
(global $CELLS_MAX i32 (i32.const 36))
(global $ELEM_BYTES i32 (i32.const 1152))
(global $CAND_BYTES i32 (i32.const 6912))
(global $IDX_BYTES i32 (i32.const 576))
(global $MARK_BYTES i32 (i32.const 33280))
