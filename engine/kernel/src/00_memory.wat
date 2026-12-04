;; 00_memory.wat -- SPEC section 3: the memory and the constants as globals.
;; Header fields (byte offsets): regime 0 i32, t 8 i64, a 16 f64, b 24 f64, cpp 32 f64,
;; view_w 40 i32, state 44 i32, bank_t 48 i64, mark_count 56 i32, ledger_count 60 i32,
;; budget_marks 64 i32, budget_work 68 i32, exact_t 72 i32.

(memory (export "memory") 900 900)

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

;; SPEC_S1R section 3: the S1R tier (the read). Header fields (byte offsets): t1r 0 i64, T1r 8 i32,
;; place1r 12 i32, state1r 16 i32, mark_count1r 20 i32, bank_t1r 24 i64, cpp1r 32 f64,
;; p_coarse1r 40 f64, flags1r 48 i32. TABLE1R is data (generated fragment a1_table1r.wat).
(global $HEAD1R  i32 (i32.const 0x1E90000))
(global $TABLE1R i32 (i32.const 0x1E90100))
(global $FLAV1R  i32 (i32.const 0x1E91000))
(global $BANK1R  i32 (i32.const 0x1EA9000))
(global $MARKS1R i32 (i32.const 0x1EC1000))

;; SPEC_L1 section 4: the L1 tier (the one-loop integrand). Header fields from $HEADL1: z 0, p 8/16/24,
;; images 32 i32, mode 36 i32, t0 40, t1 48, tol 56, nslab 64, mind 68, maxd 72, refusals 76, boxes 80 i64,
;; capped 88 i64, OUT 0x100 (8 f64), WORK 0x200..0x2000, STACK 0x2000..0x10000 (128-byte records).
(global $HEADL1 i32 (i32.const 0x1F00000))

;; DRAW_ABI section 4: the draw buffer (tier-independent). DRAWBUF is 65536 records of 52 bytes
;; (0x340000 bytes, 0x1F10000 .. 0x2250000); DRAWTAB is up to 64 rows of 24 bytes (0x600) with the
;; 0x200-byte kind-partition scratch at +0x600 (cnt +0x000, start +0x080, fill +0x100; R11); the
;; region is rounded to 0x2260000. The state (count, rows, taken, counters, cap) is in the mutable
;; globals of b8_draw.wat, not in the memory image.
(global $DRAWBUF i32 (i32.const 0x1F10000))
(global $DRAWTAB i32 (i32.const 0x2250000))

;; SPEC_A1 section 1: the A1 region (acuity post-pass), 53 pages above the ABI: ACUBUF 65536 records of 52 bytes
;; (0x340000 bytes, 0x2260000 .. 0x25A0000), the camera block (0x180), the certificate (0x50), the level tables
;; (0x120, a data segment of the generated fragment ba_table_acu.wat), ACUTAB 256 rows of 24 bytes (0x1800).
;; The region ends at 0x25B0000 = 603 pages. ACUSCR is A1's own scratch (not in the SPEC table; see
;; A1_WAT_NOTES.md): dest[4] i32 @+0x00, cnt[4] i32 @+0x10, N_k f64 x 6 @+0x40.
(global $ACUBUF  i32 (i32.const 0x2260000))
(global $ACUCAM  i32 (i32.const 0x25A0000))
(global $ACUCERT i32 (i32.const 0x25A0200))
(global $ACUTHR  i32 (i32.const 0x25A0400))
(global $ACUSCR  i32 (i32.const 0x25A0600))
(global $ACUTAB  i32 (i32.const 0x25A1000))

;; SPEC_D1 section 1: the D1 tier (everything the page draws for ladder scene 1). Memory ends at 900 pages,
;; 0x3840000; D1 is 297 pages above A1's 0x25B0000. Header $D1HEAD fields (byte offsets): t 0x00 i64,
;; cycle 0x08 i32, cur 0x0C i32, built 0x10 i32, started 0x14 i32, owed 0x18 f64, rate 0x20 f64, idle 0x28 f64,
;; run 0x30 i64, curblk 0x38 i32, ncloud_cur 0x3C, ncloud_prev 0x40, nsites 0x44, peak 0x48 f64, cull 0x50 f64,
;; sy 0x58 f64, cy 0x60 f64, nsolid 0x68, nshell 0x6C, refusals 0x70, prev_valid 0x74; tile settings 0x100 + 0x100 i;
;; kernel scratch (not in the spec's table): histogram 0x800..0xC00, one record at 0xC00..0xC34.
;; Walk buffers: 262144 sites of 32 bytes (u_re, u_im, d_re, d_im). Sections blocks: 1632 records of 52 bytes.
(global $D1HEAD    i32 (i32.const 0x25B0000))
(global $D1CELLS_A i32 (i32.const 0x25C0000))
(global $D1CELLS_B i32 (i32.const 0x2DC0000))
(global $D1SECT0   i32 (i32.const 0x35C0000))
(global $D1SECT1   i32 (i32.const 0x35E0000))
(global $D1RHO     i32 (i32.const 0x3600000))
(global $D1SOLID   i32 (i32.const 0x3800000))
(global $D1SHELL   i32 (i32.const 0x3830000))
