# The native layout of the L2 GPU kernel: design (written before the code)

1. Where a point's traffic comes from (`gpu/native_profile.mjs`, the WASM kernel itself, L2G2(b)'s points, 256 a world). P: 200,164
   words a point (1.63 MB); d9 432,059 (3.51 MB). By the leaf routines' callers, P / d9 (thousands of words): the contraction
   46 / 46, the step builder 44 / 78, the contact 26 / 171, the prefix-suffix chains 20 / 35, sub_terms 19 / 34, the step
   cache's copies and key tests 17 / 28, the vertex sums 15 / 22, w_chain 10 / 17. Every `l1_mmul` loads 16 words and
   stores 8 (4,339 calls a point on P, 11,721 on d9: 52 % and 65 % of all traffic); every temporary (`M_TA`, `M_T1`, `M_R`,
   ...) goes through memory.
2. What can go without changing an operation: (a) every temporary matrix, and every running chain product (PRE, the
   suffix being formed, the contact's `R`, the contraction's `T1`, `T2`, `TOT`), lives in registers: only the operand that
   is a held table entry is loaded; (b) the step builder works in registers and stores its matrix once; (c) the cache's
   copies go: a step matrix is held once and named by index; (d) TOUT/TIN are added into the vertex sums as they are
   formed, and W_t is formed only at a run's first entry (the only W the vertices read); (e) WP is stored, the pairs read it.
3. The step store. A step matrix is a pure function of `(t, bits of v[axis t], order)`. Per point, the roles of SPEC_L2's
   vectors (`-l`, `p + (-l)`, `p - l`, `p`, `(p - l) + l`, `p + l` at order 0; `p + 0.5(-l)`, `(p - l) + 0.5 l`, `p + 0.5 l` at
   order 1) are resolved at `p = 0` once: per `t`, a role whose component has the bits of an earlier role's (same order)
   names that role's matrix, else its matrix is formed by the kernel's own step operations. For the stencil point
   `p = h e_j`, components off axis `j` are the same operations on the same operands as at `p = 0`, so only the `t` with
   axis `j` are resolved again. `walk(l/2)` (the photon) is formed and multiplied in registers, never stored.
4. Memory: the store, the suffix chain, WP, the vertex sums, PHI, mdel live in the instance's own WORK words (`Ctx.W`,
   per-thread local memory, interleaved across a warp), so the device's local-memory reservation does not grow.
5. Kept from the port, called as translated: `l1_sincos`, `atan2`, `asin`, `expi`, `cpart`, `chole`, `st5`, `cmul`
   (scalar, no memory). Kept whole as the fallback: fold, vol_dir, trig (and the port binary itself, `gpu/build/`).
   Native: the point (production path and the `point` export) and the `sigma` export. Values never read (the WASM
   kernel's unused step matrices of a slot, W_t off run starts, `vs`'s unused components) are not formed; every
   value that is formed is formed by the same operations on the same operand bits in the same order.
6. Build: `L2GPU_NATIVE=1 gpu/build.sh gpu/build_native` (same flags, `-DL2_NATIVE`); every gate takes `--bin`.
