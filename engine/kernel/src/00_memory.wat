;; 00_memory.wat -- SPEC section 3: the memory and the constants as globals.
;; Header fields (byte offsets): regime 0 i32, t 8 i64, a 16 f64, b 24 f64, cpp 32 f64,
;; view_w 40 i32, state 44 i32, bank_t 48 i64, mark_count 56 i32, ledger_count 60 i32,
;; budget_marks 64 i32, budget_work 68 i32, exact_t 72 i32.

(memory (export "memory") 4 4)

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
