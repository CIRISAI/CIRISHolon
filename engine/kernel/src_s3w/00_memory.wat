;; 00_memory.wat of the module that turns one word of a nucleon, kernel_s3w.wasm (briefs/WEAK.md, B1). Hand-written.
;; The module is this fragment, S3's src/95_nucleus3.wat and src/96_table3n.wat, S3c's src_s3c/95c_closed3.wat, all
;; three unchanged, and 95w_weak3.wat. It holds no other tier's text, so pages 2 to 481 are unused and kept, and every
;; address that S3 and S3c name is the address that their own modules have. S3's header fields sit at address 0 as
;; src/00_memory.wat lists them (row3 256 to binding3 288, ledger_count 60).
;;   $LEDGER   0x10000, 256 x 32 bytes: S0's shared ledger, written by S3's n_assemble
;;   $NUC3     0x1E20000, 384 bytes: S3's ten declared rows
;;   $MARKS3N  0x1E20400, 2 x 52 bytes: S3's marks
;;   $SET3     0x1E21000, 64 bytes: S3c's closed set or nucleus that stands (95c_closed3.wat)
;;   $WEAK     0x1E21040, 192 bytes: the turned set, its strengths, its energy and its rate (95w_weak3.wat)
;;   $STATE3W  0x1E21200, 512 bytes: scratch, the states of the two nucleons while w_strengths sums them; 0 before the
;;             call and 0 after it

(memory (export "memory") 483 483)

(global $LEDGER   i32 (i32.const 0x10000))
(global $NUC3     i32 (i32.const 0x1E20000))
(global $MARKS3N  i32 (i32.const 0x1E20400))
(global $SET3     i32 (i32.const 0x1E21000))
(global $WEAK     i32 (i32.const 0x1E21040))
(global $STATE3W  i32 (i32.const 0x1E21200))
