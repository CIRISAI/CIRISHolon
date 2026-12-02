;; 00_memory.wat -- SPEC section 3: the memory and the constants as globals.
;; Header fields (byte offsets): regime 0 i32, t 8 i64, a 16 f64, b 24 f64, cpp 32 f64,
;; view_w 40 i32, state 44 i32, bank_t 48 i64, mark_count 56 i32, ledger_count 60 i32,
;; budget_marks 64 i32, budget_work 68 i32, exact_t 72 i32.

(memory (export "memory") 483 483)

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
