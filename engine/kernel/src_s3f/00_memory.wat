;; 00_memory.wat of the module that keeps the books of a fusion, kernel_s3f.wasm (briefs/FUSE.md, F1).
;; Hand-written. The module is this fragment, S3's src/95_nucleus3.wat and src/96_table3n.wat unchanged, S3c's
;; src_s3c/95c_closed3.wat unchanged, and 95f_fuse3.wat. It holds no other tier's text, so pages 2 to 481 are unused and
;; kept, and every address S3 and S3c name is the address kernel_s3c.wasm has. S3's header fields sit at address 0 as
;; src/00_memory.wat lists them (row3 256 to binding3 288, ledger_count 60).
;;   $LEDGER   0x10000, 256 x 32 bytes: S0's shared ledger, written by S3's n_assemble
;;   $NUC3     0x1E20000, 384 bytes: S3's ten declared rows
;;   $MARKS3N  0x1E20400, 2 x 52 bytes: S3's marks
;;   $SET3     0x1E21000, 64 bytes: the closed set or the nucleus that stands (95c_closed3.wat)
;;   $FUSE3    0x1E21100, 128 bytes: the two sides of the reaction that stands (95f_fuse3.wat)

(memory (export "memory") 483 483)

(global $LEDGER   i32 (i32.const 0x10000))
(global $NUC3     i32 (i32.const 0x1E20000))
(global $MARKS3N  i32 (i32.const 0x1E20400))
(global $SET3     i32 (i32.const 0x1E21000))
(global $FUSE3    i32 (i32.const 0x1E21100))
