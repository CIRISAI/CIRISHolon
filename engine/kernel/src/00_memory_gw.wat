;; 00_memory_gw.wat -- SPEC_GOLDWORM section 5: the standalone gw.wasm's memory fragment, in place of 00_memory.wat. The same
;; fragments (01_splitmix.wat, g0_goldworm.wat) with lane GW's region at page 1: 126 pages, $HEADGW = 0x10000. build.sh leaves
;; this file out of any directory that also holds 00_memory.wat (the joined kernel).

(memory (export "memory") 126 126)

(global $HEADGW i32 (i32.const 0x10000))
