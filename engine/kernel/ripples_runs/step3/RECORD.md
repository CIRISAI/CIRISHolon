# S1X amendment 7, step 3: the device tier (lanes C and D) and the lanes' letters

`SPEC_S1X_AMEND7.md` section 10, step 3: `engine/crates/holon-gpu/s1x/sxc.cu`, `sxd.cu`, `build.sh`, `translate.mjs` (`--slot-base`, `--slot-bytes`, unchanged since step 2 at `112cfc20...`), `engine/kernel/gate_s1x/xc6.mjs`, `xd6.mjs`, gated by `XC0t`, `XC6`, `XD6`, the PTX build gate (amendment 3), and plants `XC-P7`, `XC-P8`, `XC-P9`, `XC-P10`, `XD-P3`. Every device job ran through `engine/kernel/gate_s1x/gpu_run.sh` (`grace-sched` low priority + `flock /home/emoore/CIRISHolon/.claude/gpu.lock`, idle GPU, start at or below 75 C, 83 C stop, 85 C kill).

## Outcome (SPEC_S1X_AMEND7.md section 9)

- **Lane C: (a), certified with the device.** Every kernel and referee gate (`XC0`, `XC0t`, `XC1`, `XC2`, `XC4`), every device gate (`XC6`, PTX build gate), and every contract plant (`XC-P1`, `XC-P2`, `XC-P3`, `XC-P4`, `XC-P5`, `XC-P6a/b`, `XC-P7`, `XC-P8`, `XC-P9`, `XC-P10`, `XC-P11`) is GREEN / CAUGHT.
- **Lane D: (a), certified with the device (under Ruling 4, `f6307c3f`).** Every kernel and referee gate (`XD1`, `XD2`, `XD4`), every device gate (`XD6`, PTX build gate), and every gating contract plant (`XD-P1a`, `XD-P1b`, `XD-P1c`, `XD-P2`, `XD-P3`, `XD-P4`, `XD-P5`, `XD-P6`, `XD-P7`; frozen `XD-P1` kept as control per Ruling 4) is GREEN / CAUGHT.
- The stakes' own gates (section 7, including `G-BIT` and `G-BIT-P`) run after the letters, on each lane at letter `(a)` (steps 4 to 6).

## Builds

Compiler: `nvcc` 12.0.140 (`Build cuda_12.0.r12.0/compiler.32267302_0`), driver `580.142`, device `NVIDIA GeForce RTX 4090 Laptop GPU`, flags `-O3 -fmad=false -prec-div=true -prec-sqrt=true -arch=sm_89 -Xcompiler -fno-fast-math,-ffp-contract=off`. Certified joined kernel: `engine/kernel/kernel.wasm` sha256 `60a466815a693614e8848bbc1bd7323139b418eaacafde498a3d5170ece73be9`.

- **Unit `sxc` (`sxc.cu`):** leaves translated by `translate.mjs --slot --slot-base 0x38E0000` at each export's section-5 slot size:
  - `sxc_rec` (`--slot-bytes 0x1000`): 66 functions, 10,936 statements (`div_one_sites=2`, `TAB_SC_POW3[81]`).
  - `sxc_line` (`--slot-bytes 0x4000`): 7 functions, 1,288 statements (`div_one_sites=0`).
  - `sxc_pairsum` (`--slot-bytes 0x6000`): 5 functions, 320 statements (`div_one_sites=0`).
  - `sxc_chain` (`--slot-bytes 0xCF000`): 38 functions, 6,285 statements (`div_one_sites=2`).
  - Digests: `leaves 5b5faeb14406415dbd9da2b8c3d1dbdfa5c9f65247f5979b080b04e3490efd54`, `ptx 364f20c5666be168a50af9ba9116ce563efb25908b64e67f76ca874ceb157868`, `bin 9c424d88e8e55ef943acd595627711a37c561862eec00f1a6f6dbdb2bef380b9`.
  - PTX gate: **GREEN** (`ptx_f64_arith=902`, `ptx_f64_without_rn=0`, `ptx_fma_mad_rcp_approx=0`; allowed: `mad.lo.s32=8`, `rcp.rn.f64=4`, `div_one_sites=4` under amendment 3).
- **Unit `sxd` (`sxd.cu`):** leaves translated by `translate.mjs --slot --slot-base 0x3AE0000 --slot-bytes 0x1000`:
  - `sxd_rec`: 45 functions, 4,902 statements (`div_one_sites=0`, `TAB_SD_KTAB[864]`). Source 1 (`KBLD`) refused cleanly on device per sections 3.1 and 6.
  - Digests: `leaves 87b1f32b913b5420192d0ce9910b46cb19d77cbd441462b01a7e9634b2eb3221`, `ptx b5a66e7084998c6b205f57e5772c602ed28129c125d6f82e534a275974b9281e`, `bin c01cd4db8da771388e85ceadc352b52d0048de8006bccfadb77ab0c66d92e780`.
  - PTX gate: **GREEN** (`ptx_f64_arith=180`, `ptx_f64_without_rn=0`, `ptx_fma_mad_rcp_approx=0`; allowed: `mad.lo.s32=2`, `rcp.rn.f64=0`, `div_one_sites=0`).

## Gates

Launch shapes tested on every script and export: `64x1/1L`, `256x127/1L`, `1024xlargest/1L`, `256xlargest/2L`, `256xlargest/5L`, plus twice at `1024xlargest/1L` (byte-identical).

- **`XC0t` (`step2/xc0t.log`, `translate.mjs` unchanged at `112cfc20...`):** **GREEN** — 16/16 `.cuh` sha256-equal against `fd2de602...`, 3/3 CLI refusals (`--slot-base` with `--ts`, `--slot-base` without `--slot`, `--slot-bytes` without `--slot`).
- **`XC6` (`xc6.log`):** **GREEN** — PTX gate GREEN; 0 differences and 0 guard flags across all 5 launch shapes and twice identical on:
  - `c-band` (5,152 records), `c-term` (116,452), `c-scalar` (512), `c-r6` (12,841), `c-ladder` (348), `c-mellin` (534), `c-ln` (8,201), `refuse` (12): 144,052 records total.
  - `pairsum` (14 tasks up to `n = 65,536`), `line` (128 lines at `N = 729`, forward and inverse), `chain` (147 chains up to `L = 144, R = 64, n = 128`).
  - `cube` (`27^3` 3-pass `sxc_line` against kernel `sxc_fft(3, 0/1)`): forward `diff = 0`, inverse `diff = 0`, `flags = 0`.
  - Kernel-only (section 5): `sxc_slab` (8 pins, certified in `XC1`).
  - Thermal: start 53 C, peak 70 C, throttle flags `0x24` (sw power cap / sw thermal slowdown, changes no bit).
- **`XD6` (`xd6.log`):** **GREEN** — PTX gate GREEN; 0 differences and 0 guard flags across all 5 launch shapes and twice identical on:
  - `d-kernel` (384 records: 192 matched, 192 `src=1` refused on device), `d-sum` (2,498: 2,494 matched, 4 `src=1` refused), `d-spec` (768), `d-draw` (10,240), `refuse` (7): 13,897 records total (13,701 bit-for-bit with kernel, 196 `src=1` refused cleanly).
  - Kernel-only (section 5): `sxd_kernel`, `sxd_coh`, `sxd_pctl` (certified in `XD1`).
  - Thermal: start 66 C, peak 68 C, throttle flags `0x24`.

## Plants

- **`XC-P7` (`-fmad=true` on `sxc`, `plant_XC-P7.log`):** **CAUGHT** — PTX gate RED (`ptx_f64_without_rn=512`, `ptx_fma_mad_rcp_approx=152`, `fma.rn.f64=152`); bit differences at every launch shape on `c-band` (4,448), `c-term` (58,126), `c-scalar` (2), `c-r6` (9,579), `c-ladder` (95), `c-mellin` (166), `c-ln` (66), `line` (128), `chain` (101), `cube` (31,588 fwd, 33,332 inv). Peak 74 C.
- **`XC-P8` (launch's largest `b` for every `bsum`/`absum` block, `plant_XC-P8.log`):** **CAUGHT** — PTX gate GREEN; `XC6 RED: c-term; c-r6` (`c-term` 664 diffs, `c-r6` 23 diffs across all 5 shapes). Peak 76 C.
- **`XC-P9` (a slot store past `0x1000` at `HEADC + 0x1000` from `bsum`, `plant_XC-P9.log`):** **CAUGHT** — PTX gate GREEN; `XC6 RED: c-term; c-term guard flag (8820)` (1,764 `fn 3` records set `guard flag 1` per shape across all 5 shapes, first at record 1024; 0 diffs on every other script and export). Peak 70 C. (Note: the initial draft of `xc6.mjs` used a one-line anchor that matched both `bsum` and `prof` and threw before running; tightening the anchor to `bsum`'s two-line output pair fixed the harness with zero change to unplanted `xc6`.)
- **`XC-P10` (`--slot-base` default `HEADC`, `step2/plant_XC-P10.log`):** **CAUGHT** — `XC0t RED` (2/16 equal; 14/14 lane R `--slot` outputs differ).
- **`XD-P3` (`-fmad=true` on `sxd`, `plant_XD-P3.log`):** **CAUGHT** — PTX gate RED (`ptx_f64_without_rn=116`, `ptx_fma_mad_rcp_approx=27`, `fma.rn.f64=27`); bit differences at every launch shape on `d-kernel` (184) and `d-spec` (2). Peak 67 C.
