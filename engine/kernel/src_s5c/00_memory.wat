;; 00_memory.wat of the count with the walk's step right, kernel_s5c.wasm -- engine/kernel/briefs/STEP.md B1 and B2
;; (brief 43, S5c), a fork of src_s5n/00_memory.wat with its two numbers.
;; Hand-written. The module is the law module's fragments, every one unchanged (build_s5c.sh stages them by the law's
;; own build script), this fragment and 9v_count5.wat. The law's own 00_memory.wat stands beside this one and names
;; every region of the law at the address its own module has. Its line of the memory's size is left out of the staged
;; copy, and the line below takes its place.
;;
;; The count has one address, the first page past the law's last region. Everything of its own stands at an offset
;; from it, in 226 pages: one of words, names, sums, cosines and shares, and 225 of readings, 256 rows of 57,600
;; bytes. 9v_count5.wat lists the offsets.
;;
;; The two numbers below are those of S5y's law, whose 1,387 pages end at 0x56B0000. Under a law whose module ends
;; elsewhere build_s5c.sh moves both by the pages between, and nothing else of the count's text changes.

(memory (export "memory") 1613 1613)

(global $UW5      i32 (i32.const 0x56B0000))
