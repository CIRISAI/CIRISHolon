;; =====================================================================================================
;; d0_hand1.wat -- tier HAND-1, light's one-loop response on the beat.
;; =====================================================================================================
;;
;; WHAT IT IS (the frame's words).
;;   Light going through the walk gets an answer from the walk itself. For a moment a wave splits into a
;;   pair: one wave pushed a little ahead in momentum, and one hole left behind. The pair goes round the
;;   beat and joins up again. This fragment works out that answer for one momentum of the pair, for light
;;   that holds still in time. A beat is fifteen small turns, and each turn is a 2 by 2 table of complex
;;   numbers; the fragment multiplies the tables in order. Stage A2 adds the read: every beat the pair's
;;   arrow is turned and then read, so a pair that does not come back whole loses a little each beat.
;;
;; WHY IT EXISTS.
;;   It asks whether light's own slowing on the beat is free of the grid and equals the electron's
;;   0.0205139 per unit of coupling, so that the electron and light have one top speed. Campaigns 44 and
;;   133, the owed edge "the hand" (STEELMAN.md, "The owed edges"): conformance/unify/HAND1_STAKE.md with
;;   HAND1_AMEND1.md to HAND1_AMEND4.md (stage 1 the logarithm, stage 2 the price), and HAND3_STAKE.md
;;   section 3 for the read in light's loop (stage A2). On the record (STEELMAN.md, the hand's row):
;;   light's one-loop response on the beat carries a logarithm, -1.845477, all of it from the 35 of the
;;   beat's 36 cones that are slower than light (derived from the nodes, HAND1_AMEND1.md), and at the
;;   record's standing read the logarithm is -0.151 (HAND2_NOTE.md). This tier is the instrument that
;;   reads light's integrand on the kernel.
;;   Gates: gate_hand1.mjs (65,536 points; plants P-H2, P-H3, P-H4, P-H8 by plants_hand1.sh),
;;   gate_hand1_read.mjs (stage A2: G-R1, G-R2, G-R3; plants P-R1, P-R1b, P-R2, P-R2b, P-A2, and P-R3 in
;;   the gate's own sum). The drivers hand1_drive.mjs to hand1_drive4.mjs add the point up over the zone
;;   through h1_eval_box64, h1_eval_args and h1_read_eval_args, under gates G-D1 to G-D4
;;   (gate_hand1_drive.mjs to gate_hand1_drive4.mjs).
;;
;; LADDER AND STRAIGHT LINE.
;;   Rung 6, "the three phase beat" (engine/crates/holon-draw-ladder/src/story.rs): "Three frames make one
;;   beat." The rung's scene is the 36 wells of the beat's band (NODES.md, HAND1_AMEND1.md), drawn by
;;   holon-draw-ladder in Rust; no scene calls this fragment (KERNEL_PHILOLOGY.md section D).
;;   Straight line step 2 (the beat of fifteen steps and its price, 0.0205 per unit of coupling) and step
;;   10 (the hand: what in the walk turns it).
;;
;; LEAN.
;;   lean/CIRISHolon/Contact.lean: `beat_contracts` (one beat, a turn about z and then a read, never
;;   lengthens a vector); `kept_iff` (with the read's axis off z, a thing is left alone by its beat
;;   exactly when its turn is a whole number of revolutions); `pair_kept_iff` (the two things a contact
;;   makes, at the mode before the kick and the mode after, are both left alone exactly when both turns
;;   are whole). $h1r_beat builds that beat, the read's matrix times the turn; $h1r_pair and $h1r_line
;;   add it up over every beat, and $h1_eval_impl puts that sum inside light's loop.
;;   lean/CIRISHolon/Read.lean: `read` (read n e v = e v + (1 - e) (n . v) n, the matrix $h1r_p builds)
;;   and `count_kept` (the read keeps the count: row 0 of $h1r_line's matrix is left unread).
;;   PairLine.lean, `weight_is_first_power` and `two_apart_differs`, is on branch hand1/drive-amend2
;;   and not in this tree: one line read once a beat (weight 1) weighs c(t) = n . M^t n at beat
;;   t, and two things read apart (weight 0) weigh the product of their two shares.
;;   lean/CIRISHolon/ForcedThree.lean, `kick_proportional_is_turn`: a contact turns the walk exactly when
;;   its kick is proportional to the thing's own mode. That contact's size is what HAND-1 reads; no
;;   function here computes the theorem.
;;   lean/CIRISHolon/StraightLine.lean, `step2_three_frames_one_beat`, `beat_axes_alike`: the beat whose
;;   fifteen sub-steps $h1_load_list lays out as beat_list.
;;
;; SPEC.    engine/kernel/SPEC_HAND1.md sections 1 to 5 (stage A, the point); SPEC_HAND1_READ.md sections
;;          1 to 5 (stage A2, the read); SPEC_HAND1_DRIVE.md section 4.1 (the 64-point box rule), which
;;          SPEC_HAND1_DRIVE_AMEND6.md keeps. Amendments 1 to 5 of the driver change how the zone is added
;;          up, not a bit of this fragment.
;; REFEREE. engine/crates/holon-kernel-ref/src/hand1.rs: `Hand1::init` (h1_init), `Hand1::eval` with
;;          `pol_integrand` (h1_eval, h1_eval_args), `Hand1::pair_sum` with `pair_sum` and `line_sum`
;;          (h1_pair_sum), `Hand1::eval_read` with `pol_integrand_read` and `turn_g_list`
;;          (h1_read_eval_args); engine/crates/holon-kernel-ref/examples/hand1_drive_ref.rs, `eval_rule`
;;          (h1_eval_box64's rule). Bit for bit.
;;
;; MEMORY IT OWNS (page 1785, 0x6F90000 to 0x6F9FFFF, SPEC_HAND1 section 2; SPEC_HAND1_READ section 2).
;;   The bases are globals of this fragment, not of 00_memory.wat, which only names page 1785 HAND-1's:
;;   the rule A2 fault on the record (WAT_STYLE.md section 4). HAND-1 reads and writes page 1785 only.
;;   $H1_IN     0x6F90000, 64 bytes: list_id i32 @0, field i32 @4, plants i32 @8, reserved i32 @12,
;;              q f64 x 3 @16, k f64 x 3 @40.
;;   $H1_RD     0x6F90040, 24 bytes: delta f64 @0, eps f64 @8, weight i32 @16, rplants i32 @20.
;;   $H1_OUT    0x6F90100, 16 bytes: re f64 @0, im f64 @8.
;;   $H1_STATUS 0x6F90180, 8 bytes: refusals i32 @0, last_rc i32 @4 (0 refused, 1 done, 2 not finite).
;;   $H1_META   0x6F901C0, 32 bytes: n i32 @0, nslots i32 @4, nax i32 @8 (written and read by nothing),
;;              consts_ready i32 @12, cached_list i32 @16 (-1 none), read_on i32 @20.
;;   $H1_LIST   0x6F90200, 16 x 16 bytes: sub-step t's axis i32 @0, frame i32 @4, alpha f64 @8.
;;   $H1_SLOTS  0x6F90300, 4 x i32: the clock slots.
;;   0x6F90400 .. 0x6F90BBF: the constant matrices, 3-vectors, band eigenvalues and single matrices
;;              (one global each, below). 0x6F91000 .. 0x6F93FFF: twelve arrays of 16 matrices (0x400
;;              bytes each). 0x6F94000, 0x6F94200: two step caches of 6 matrices. 0x6F94400: GX, GW.
;;              0x6F94500: the axis slot lists. 0x6F95000 .. 0x6F959FF: stage A2's scratch.
;;   Memory of other fragments: none.
;;
;; CALLS.     b0_loop1.wat (L1): $l1_sincos, $l1_cmul, $l1_mmul, $l1_madd, $l1_msub, $l1_mcs, $l1_mcopy,
;;            $l1_mzero. 30_coarse.wat: $atan (fdlibm s_atan.c), from $h1_atan2. No other global read.
;;            SPEC_HAND1 section 5 names L2's $b2_atan2, $b2_expi, $b2_inv, $b2_vs, $b2_st2, $b2_m, $b2_v
;;            and $b2_vset. L2's fragment c0_beat2.wat is not built into this kernel (it is on branch
;;            unify/price-form2-run); this fragment carries the eight as $h1_atan2, $h1_expi, $h1_inv,
;;            $h1_vs, $h1_st2, $h1_m, $h1_v, $h1_vset, token for token the same as L2's apart from names.
;; CALLED BY. no fragment of this tree. HAND-5 (e0_hand5.wat, branch hand1/drive-amend2) calls these routines.
;; EXPORTS.   h1_init, h1_in_ptr, h1_out_ptr, h1_refusals, h1_eval, h1_eval_args, h1_pair_sum,
;;            h1_read_eval_args, h1_eval_box64. All nine are funcs with no $name (rule N1 on the record;
;;            a name would change the binary, WAT_STYLE N3).
;; CERTIFIED. Stage A: pins_hand1.json, pins_hand1.sha256 (kernel.wasm 3694277f...), gate_hand1.mjs,
;;            plants_hand1.sh. Stage A2: pins_hand1_read.json, pins_hand1_read.sha256 (kernel_read.wasm
;;            519ce282..., the binary this tree builds), gate_hand1_read.mjs. Records:
;;            conformance/unify/hand1_runs/ (A2_GATE.txt, KERNEL_LOG.md, KERNEL_B_LOG.md, G_D2_gate.txt,
;;            G_D3_gate.txt).
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK.
;;   The SPEC's operation order, operand for operand. Every complex product is $l1_cmul's: both products
;;   first, then the one subtraction or addition. Every matrix chain is multiplied left to right from ID
;;   (a prefix is ID X_0 X_1 ... X_{s-1}); every sum runs from +0.0 in the SPEC's index order. A step
;;   matrix or a prefix is reused only where its operands have the same bits (SPEC_HAND1 4.8, "Permitted
;;   reuse"): k + q is formed as k + (1.0 q) and k - q as k + ((-1.0) q), the bits of k + (sg q); the
;;   point kq + (-qs) is compared with k bit for bit before PREK stands in for it, never assumed equal.
;;   The sign loop runs +1 then -1, and pff is formed at +1 only. The read's solve keeps its pivot rule
;;   (the later row wins a tie) and touches every entry, zero or not. The fast step products
;;   ($h1_mmul_step, $h1_step_mmul) and the band's direct projectors leave out terms that multiply a
;;   zero entry; the gates pin them bit for bit against the referee's full products.
;;   Core f64, i32 and i64 only: no fused multiply-add, no SIMD, no bulk memory, no threads, no imports
;;   (SPEC_HAND1 section 1); every result is bit for bit the referee's on every pin.
;;
;; CONSTANTS.
;;   $H1_PI   = 3.141592653589793       = bits 0x400921FB54442D18, the f64 of pi (fdlibm pi).
;;   $H1_PIO2 = 1.5707963267948966      = bits 0x3FF921FB54442D18, the f64 of pi / 2 (fdlibm pi_o_2).
;;   $H1_PILO = 1.2246467991473532e-16  = bits 0x3CA1A62633145C07, pi minus $H1_PI (fdlibm pi_lo;
;;              holon-kernel-ref bk_trig `PI_LO`, SPEC_L2 section 1).
;;   GX, the 4-point Gauss-Legendre nodes on [-1, 1], sqrt(3/7 + (2/7) sqrt(6/5)) and
;;        sqrt(3/7 - (2/7) sqrt(6/5)) with both signs: -0.8611363115940526 = bits 0xBFEB8E6DBCF63985,
;;        -0.3399810435848563 = bits 0xBFD5C23FD9DD3DFD, and their negatives 0x3FD5C23FD9DD3DFD,
;;        0x3FEB8E6DBCF63985.
;;   GW, the weights, (18 - sqrt 30) / 36 at the outer nodes and (18 + sqrt 30) / 36 at the inner:
;;        0.3478548451374538 = bits 0x3FD64340F7E7B66A and 0.6521451548625461 = bits 0x3FE4DE5F840C24CA,
;;        each twice. These are the bits SPEC_HAND1_DRIVE section 1 pins and holon_unify::lorentz holds.
;;        GW[0]'s pinned f64 is one unit in the last place below the f64 nearest (18 - sqrt 30) / 36,
;;        which is 0x3FD64340F7E7B66B.
;;   $H1_PI, $H1_PIO2, $H1_PILO, GX and GW are written as decimals (the rule C1 fault on the record);
;;   each decimal parses to the bits named.
;;   N0 = hex float 0x1.bb67ae8584caap-1 = bits 0x3FEBB67AE8584CAA = 0.8660254037844386 and
;;   N2 = hex float 0x1.0000000000001p-1 = bits 0x3FE0000000000001 = 0.5000000000000001: the read's axis
;;        n = (N0, 0, N2), sin 60 deg and cos 60 deg as holon_unify::lorentz3 forms them (SPEC_HAND1_READ
;;        section 1). N2 is one bit above 0.5.
;;   1e-14: band_l's cut (SPEC_HAND1 4.3 step 4). A walk matrix whose vector part is no longer than this
;;        is taken as a node, where the two bands meet: its band axis is set to z.
;;   0.5 and 1.0: the sub-steps' sizes alpha, a half step and a whole step (SPEC_HAND1 section 3), exact.
;;   32.0 (stage A), 16.0, 2.0, 64.0, 4.0 (stage A2): the argument bounds of SPEC_HAND1 section 5 and
;;        SPEC_HAND1_READ section 5. They keep every $l1_sincos argument below 64.0 in size.
;;   0.0199 and 0.01: plant P-R1's cut of the sum's first term, 1 - 0.99^2 for two things read apart
;;        (both things' c(0) at 0.99) and 1 - 0.99 for one line.
;;   Sizes: a 2 by 2 complex matrix is 8 f64, 64 bytes (SPEC_HAND1 section 1); an array of step matrices
;;        is 16 x 64 = 0x400 bytes; a list entry is 16 bytes; a row of the read's augmented array is
;;        10 complex x 16 bytes = 160 bytes.
;; =====================================================================================================

;; ---- constants for $h1_atan2 (fdlibm e_atan2.c, matching bk_trig::atan2_k bit-for-bit)
;; Three f64 globals, decimal (rule C1 fault); bits and sources in the header's CONSTANTS.
(global $H1_PI       f64 (f64.const 3.141592653589793))
(global $H1_PIO2     f64 (f64.const 1.5707963267948966))
(global $H1_PILO     f64 (f64.const 1.2246467991473532e-16))

;; ---- page 1785 memory layout ($HEADH1 = 0x6F90000)
;; One global per block; offsets in the header's MEMORY IT OWNS. The SPEC fixes IN, OUT, STATUS, LIST and
;; SLOTS (SPEC_HAND1 section 2) and RD (SPEC_HAND1_READ section 2); the rest is the fragment's own WORK.
(global $H1_IN       i32 (i32.const 0x6F90000)) ;; 64 B: list_id@0 field@4 plants@8 pad@12 q[3]@16 k[3]@40
(global $H1_OUT      i32 (i32.const 0x6F90100)) ;; 16 B: re@0 im@8
(global $H1_STATUS   i32 (i32.const 0x6F90180)) ;;  8 B: refusals@0 last_rc@4
(global $H1_META     i32 (i32.const 0x6F901C0)) ;; 32 B: n@0 nslots@4 nax@8 consts_ready@12 cached_list@16
(global $H1_LIST     i32 (i32.const 0x6F90200)) ;; 16 x 16 B: axis@0 i32, frame@4 i32, alpha@8 f64
(global $H1_SLOTS    i32 (i32.const 0x6F90300)) ;; 4 x 4 B: clock slots
(global $H1_AXSL     i32 (i32.const 0x6F94500)) ;; 3 x 16 x 4 B = 0xC0: axis-a sub-step indices at +64*a, counts at +0xC0+4*a

;; ---- constant matrices (5 x 64 B)
;; ID = the 2 by 2 identity; sigma_0, sigma_1, sigma_2 = the three Pauli matrices, one per direction of
;; space, at H1_S0 + 64 a; ZERO = all +0.0. Written by $h1_consts with SPEC_HAND1 section 1's bits.
(global $H1_ID       i32 (i32.const 0x6F90400))
(global $H1_S0       i32 (i32.const 0x6F90440)) ;; sigma_a at H1_S0 + 64 * a
(global $H1_ZERO     i32 (i32.const 0x6F90500))

;; ---- 3-vectors (32 B each)
;; Each 3-vector is 3 f64 in a 32-byte slot. k is the hole's momentum, q light's, sg = +1 or -1 the sign
;; of the pass, qs = sg q, kq = k + qs the particle's momentum; VKQ2 holds the point a chain is built at.
(global $H1_VK       i32 (i32.const 0x6F90540)) ;; k
(global $H1_VQ       i32 (i32.const 0x6F90560)) ;; q
(global $H1_VQS      i32 (i32.const 0x6F90580)) ;; qs = sg * q
(global $H1_VNQS     i32 (i32.const 0x6F905A0)) ;; nqs = -qs
(global $H1_VKQ      i32 (i32.const 0x6F905C0)) ;; kq = k + qs
(global $H1_VKQ2     i32 (i32.const 0x6F905E0)) ;; inner kq = k_arg + q_arg

;; ---- band eigenvalues (16 B each: re@0, im@8)
;; b0 is the band at k (the hole's), bq at kq (the particle's). LU = exp(-i om), the upper band's
;; eigenvalue; LL = exp(+i om), the lower band's (SPEC_HAND1 4.3 step 8).
(global $H1_B0_LU    i32 (i32.const 0x6F90600))
(global $H1_B0_LL    i32 (i32.const 0x6F90610))
(global $H1_BQ_LU    i32 (i32.const 0x6F90620))
(global $H1_BQ_LL    i32 (i32.const 0x6F90630))

;; ---- single working matrices (64 B each)
;; B0_PU, B0_PL, BQ_PU, BQ_PL: the band projectors at k and at kq. D2: the second-order term. MOUT, MBACK:
;; the first-order vertex going out (at k) and coming back (at kq). TC, T1, T2, R: products in progress.
;; NS, TA, TB and STEP are declared and used by no function.
(global $H1_B0_PU    i32 (i32.const 0x6F90700))
(global $H1_B0_PL    i32 (i32.const 0x6F90740))
(global $H1_BQ_PU    i32 (i32.const 0x6F90780))
(global $H1_BQ_PL    i32 (i32.const 0x6F907C0))
(global $H1_D2       i32 (i32.const 0x6F90800))
(global $H1_MOUT     i32 (i32.const 0x6F90840))
(global $H1_MBACK    i32 (i32.const 0x6F90880))
(global $H1_NS       i32 (i32.const 0x6F908C0))
(global $H1_TA       i32 (i32.const 0x6F90900))
(global $H1_TB       i32 (i32.const 0x6F90940))
(global $H1_TC       i32 (i32.const 0x6F90980))
(global $H1_T1       i32 (i32.const 0x6F909C0))
(global $H1_T2       i32 (i32.const 0x6F90A00))
(global $H1_R        i32 (i32.const 0x6F90A40))
(global $H1_STEP     i32 (i32.const 0x6F90A80))
(global $H1_DM05     i32 (i32.const 0x6F90AC0)) ;; cached order-1 step at alpha=0.5
(global $H1_DM10     i32 (i32.const 0x6F90B00)) ;; cached order-1 step at alpha=1.0
(global $H1_D2M05    i32 (i32.const 0x6F90B40)) ;; cached order-2 step at alpha=0.5
(global $H1_D2M10    i32 (i32.const 0x6F90B80)) ;; cached order-2 step at alpha=1.0

;; ---- matrix arrays (16 x 64 B = 0x400 each)
;; Array t holds the matrix of sub-step t (t = 0 .. n - 1), or a chain's partial product (t = 0 .. n).
;; X_t(v) is the order-0 step of sub-step t at the point v; PRE_t = ID X_0 ... X_{t-1}; SUF_t = X_t ... X_{n-1}.
(global $H1_XK       i32 (i32.const 0x6F91000)) ;; X_t(k), order 0
(global $H1_PREK     i32 (i32.const 0x6F91400)) ;; PRE_t(k), t = 0..n
(global $H1_PRE      i32 (i32.const 0x6F91800)) ;; PRE_t scratch for back when kq-qs != k
(global $H1_SUF      i32 (i32.const 0x6F91C00)) ;; SUF_t scratch for link_v1
(global $H1_XKQ      i32 (i32.const 0x6F92000)) ;; X_t(kq2) scratch for back when kq-qs != k
(global $H1_XKP      i32 (i32.const 0x6F92400)) ;; X_t(k + (+1)*q), order 0
(global $H1_XKM      i32 (i32.const 0x6F92800)) ;; X_t(k + (-1)*q), order 0
(global $H1_XMP      i32 (i32.const 0x6F92C00)) ;; X'_t(k[a] + 0.5*q[a]), order 1
(global $H1_XMM      i32 (i32.const 0x6F93000)) ;; X'_t(k[a] - 0.5*q[a]), order 1
(global $H1_PRE_XKP  i32 (i32.const 0x6F93400)) ;; PRE_t(k + q), t = 0..n
(global $H1_PRE_XKM  i32 (i32.const 0x6F93800)) ;; PRE_t(k - q), t = 0..n
(global $H1_SUFK     i32 (i32.const 0x6F93C00)) ;; SUF_t(k), t = 0..n

;; ---- 6-entry step caches (3 axes x 2 alphas: slot = ax*2 + (al==1.0 ? 1 : 0), 6 x 64 B = 0x180)
;; Slot 2 ax holds the order-0 step along axis ax at alpha 0.5, slot 2 ax + 1 at alpha 1.0.
(global $H1_SC_K     i32 (i32.const 0x6F94000)) ;; step cache for k
(global $H1_SC_TMP   i32 (i32.const 0x6F94200)) ;; step cache scratch

;; ---- stage A2 (SPEC_HAND1_READ.md): the read block and the read's scratch
;; Stage A2's scratch is 0x6F95000 .. 0x6F959FF. H1R_A is the augmented array of the read's solve, up to
;; 9 rows of 9 complex entries and the right-hand side (160 bytes a row); P, RZ, M1, M2 are 3 by 3 real,
;; row-major (24 bytes a row).
(global $H1_RD       i32 (i32.const 0x6F90040)) ;; 24 B: delta@0 eps@8 weight@16 rplants@20
(global $H1R_A       i32 (i32.const 0x6F95000)) ;; 9 rows x 10 complex (row stride 160 B)
(global $H1R_P       i32 (i32.const 0x6F95600)) ;; 9 f64: the read on a vector
(global $H1R_N       i32 (i32.const 0x6F95650)) ;; 3 f64: the read's axis
(global $H1R_RZ      i32 (i32.const 0x6F95670)) ;; 9 f64: the turn about z
(global $H1R_M1      i32 (i32.const 0x6F956C0)) ;; 9 f64: the hole's beat
(global $H1R_M2      i32 (i32.const 0x6F95710)) ;; 9 f64: the particle's beat
(global $H1R_CS      i32 (i32.const 0x6F95760)) ;; 6 f64: cos((2 alpha) k_ax), slot = ax*2 + (alpha == 1.0)
(global $H1R_T       i32 (i32.const 0x6F95800)) ;; 4 x 4 complex
(global $H1R_MM      i32 (i32.const 0x6F95900)) ;; 4 x 4 complex

;; ---- 4-pt Gauss-Legendre nodes & weights (8 x 8 B = 64 B)
;; GX at 0x6F94400 and GW at 0x6F94420, 4 f64 each; values and bits in the header's CONSTANTS.
(global $H1_GX       i32 (i32.const 0x6F94400))
(global $H1_GW       i32 (i32.const 0x6F94420))

;; ---------------------------------------------------------------------------------------------
;; self-contained vector/matrix/trig helpers (no dependency on c0_beat2.wat)

;; $h1_m(base, i) -> i32: the address of matrix i in an array of 64-byte matrices, base + 64 i (L2's $b2_m).
;;   base: an array's address. i: the matrix's index, 0 .. 16.
;; Result: an address. Reads nothing. Writes nothing.
(func $h1_m (param $base i32) (param $i i32) (result i32)
  (i32.add (local.get $base) (i32.shl (local.get $i) (i32.const 6))))
;; $h1_v(v, a) -> f64: component a of the 3-vector at v, v + 8 a (L2's $b2_v).
;; Result: the component. Reads the vector.
(func $h1_v (param $v i32) (param $a i32) (result f64)
  (f64.load (i32.add (local.get $v) (i32.shl (local.get $a) (i32.const 3)))))
;; $h1_vset(v, x0, x1, x2): store the 3-vector (x0, x1, x2) at v (L2's $b2_vset). Writes 24 bytes at v.
(func $h1_vset (param $v i32) (param $x0 f64) (param $x1 f64) (param $x2 f64)
  (f64.store (local.get $v) (local.get $x0))
  (f64.store offset=8 (local.get $v) (local.get $x1))
  (f64.store offset=16 (local.get $v) (local.get $x2)))
;; $h1_st2(re, im, a): store the complex number (re, im) at a: re @0, im @8 (L2's $b2_st2). Its address
;; comes last, so a pair a function leaves on the stack is stored by one call after it. Writes 16 bytes.
(func $h1_st2 (param $re f64) (param $im f64) (param $a i32)
  (f64.store (local.get $a) (local.get $re))
  (f64.store offset=8 (local.get $a) (local.get $im)))
;; $h1_expi(t) -> (re, im): exp(i t) = (cos t, sin t) (SPEC_HAND1 section 1, exp_i; L2's $b2_expi;
;; referee `exp_i`). $l1_sincos returns (sin, cos); the two are swapped through locals.
;;   t: an angle in radians, |t| < 64.0.
(func $h1_expi (param $t f64) (result f64 f64)
  (local $s f64) (local $c f64)
  (call $l1_sincos (local.get $t))
  (local.set $c) (local.set $s)
  (local.get $c) (local.get $s))
;; $h1_inv(r, i) -> (re, im): the reciprocal 1 / (r + i i) (SPEC_HAND1 section 1; L2's $b2_inv; referee
;; `C::inv`): n = (r r) + (i i), then (r / n, (-i) / n).
;; Must not break: n is formed once, both quotients divide by it.
(func $h1_inv (param $r f64) (param $i f64) (result f64 f64)
  (local $n f64)
  (local.set $n (f64.add (f64.mul (local.get $r) (local.get $r)) (f64.mul (local.get $i) (local.get $i))))
  (f64.div (local.get $r) (local.get $n))
  (f64.div (f64.neg (local.get $i)) (local.get $n)))
;; $h1_vs(m) -> (v0, v1, v2, s): a list's walk matrix is a turn, U = s ID - i (v0 sigma_0 + v1 sigma_1 +
;; v2 sigma_2); this splits the matrix at m into its scalar part s and its vector part v (SPEC_HAND1 4.3
;; step 2; L2's $b2_vs; referee `vs_of`): v0 = (-0.5) (m01.im + m10.im), v1 = 0.5 (m10.re - m01.re),
;; v2 = 0.5 (m11.im - m00.im), s = 0.5 (m00.re + m11.re). Returns v0, v1, v2, then s.
(func $h1_vs (param $m i32) (result f64 f64 f64 f64)
  (f64.mul (f64.const -0.5) (f64.add (f64.load offset=24 (local.get $m)) (f64.load offset=40 (local.get $m))))
  (f64.mul (f64.const 0.5) (f64.sub (f64.load offset=32 (local.get $m)) (f64.load offset=16 (local.get $m))))
  (f64.mul (f64.const 0.5) (f64.sub (f64.load offset=56 (local.get $m)) (f64.load offset=8 (local.get $m))))
  (f64.mul (f64.const 0.5) (f64.add (f64.load offset=0 (local.get $m)) (f64.load offset=48 (local.get $m)))))
;; $h1_atan2(y, x) -> f64: the angle of the point (x, y), fdlibm e_atan2.c (SPEC_L2 section 1; L2's
;; $b2_atan2, token for token; referee `bk_trig::atan2_k`, bit for bit). Called by $h1_band only, with
;; y = |v| >= +0.0 and x = s: the result is om, the band's angle per beat, in [0, pi].
;; Result: radians. Reads $H1_PI, $H1_PIO2, $H1_PILO. Calls S0's $atan.
;; Must not break: fdlibm's branch order and its two-step pi - (z - pi_lo).
(func $h1_atan2 (param $y f64) (param $x f64) (result f64)
  (local $hx i32) (local $lx i32) (local $hy i32) (local $ly i32) (local $ix i32) (local $iy i32)
  (local $m i32) (local $k i32) (local $z f64)
  ;; the high and low 32-bit words of x and y, their magnitudes ix, iy, and the quadrant m:
  ;; bit 0 the sign of y, bit 1 the sign of x
  (local.set $hx (i32.wrap_i64 (i64.shr_u (i64.reinterpret_f64 (local.get $x)) (i64.const 32))))
  (local.set $lx (i32.wrap_i64 (i64.reinterpret_f64 (local.get $x))))
  (local.set $hy (i32.wrap_i64 (i64.shr_u (i64.reinterpret_f64 (local.get $y)) (i64.const 32))))
  (local.set $ly (i32.wrap_i64 (i64.reinterpret_f64 (local.get $y))))
  (local.set $ix (i32.and (local.get $hx) (i32.const 0x7fffffff)))
  (local.set $iy (i32.and (local.get $hy) (i32.const 0x7fffffff)))
  (local.set $m (i32.or (i32.and (i32.shr_s (local.get $hy) (i32.const 31)) (i32.const 1))
                        (i32.and (i32.shr_s (local.get $hx) (i32.const 30)) (i32.const 2))))
  ;; y is zero: y itself (+0 or -0) when x has no sign bit, pi for y = +0 and x negative, -pi for
  ;; y = -0 and x negative
  (if (i32.eqz (i32.or (local.get $iy) (local.get $ly)))
    (then
      (if (i32.lt_u (local.get $m) (i32.const 2)) (then (return (local.get $y))))
      (if (i32.eq (local.get $m) (i32.const 2)) (then (return (global.get $H1_PI))))
      (return (f64.neg (global.get $H1_PI)))))
  ;; x is zero and y is not: pi / 2 with y's sign
  (if (i32.eqz (i32.or (local.get $ix) (local.get $lx)))
    (then
      (if (i32.lt_s (local.get $hy) (i32.const 0)) (then (return (f64.neg (global.get $H1_PIO2)))))
      (return (global.get $H1_PIO2))))
  ;; k: the difference of the binary exponents of y and x; z: the angle in the first quadrant
  (local.set $k (i32.shr_s (i32.sub (local.get $iy) (local.get $ix)) (i32.const 20)))
  ;; |y / x| above 2^60: pi / 2 + pi_lo / 2, with the quadrant cut to y's sign; x negative and
  ;; |y / x| below 2^-60: zero; otherwise S0's $atan of |y / x|
  (if (i32.gt_s (local.get $k) (i32.const 60))
    (then
      (local.set $z (f64.add (global.get $H1_PIO2) (f64.mul (f64.const 0.5) (global.get $H1_PILO))))
      (local.set $m (i32.and (local.get $m) (i32.const 1))))
    (else
      (if (i32.and (i32.lt_s (local.get $hx) (i32.const 0)) (i32.lt_s (local.get $k) (i32.const -60)))
        (then (local.set $z (f64.const 0.0)))
        (else (local.set $z (call $atan (f64.abs (f64.div (local.get $y) (local.get $x)))))))))
  ;; the quadrant: m 0 z, m 1 -z, m 2 pi - (z - pi_lo), m 3 (z - pi_lo) - pi
  (if (i32.eqz (local.get $m)) (then (return (local.get $z))))
  (if (i32.eq (local.get $m) (i32.const 1)) (then (return (f64.neg (local.get $z)))))
  (if (i32.eq (local.get $m) (i32.const 2))
    (then (return (f64.sub (global.get $H1_PI) (f64.sub (local.get $z) (global.get $H1_PILO))))))
  (f64.sub (f64.sub (local.get $z) (global.get $H1_PILO)) (global.get $H1_PI)))

;; ---------------------------------------------------------------------------------------------
;; list accessors & constant matrices

;; $h1_n -> i32: n, the active list's count of sub-steps (META @0): 15 for a beat, 5 for one frame.
(func $h1_n (result i32) (i32.load offset=0 (global.get $H1_META)))
;; $h1_nslots -> i32: the count of clock slots (META @4): 3 for a beat, 1 for one frame.
(func $h1_nslots (result i32) (i32.load offset=4 (global.get $H1_META)))
;; $h1_ax(t) -> i32: sub-step t's axis, 0, 1 or 2 (LIST + 16 t, @0).
(func $h1_ax (param $t i32) (result i32)
  (i32.load (i32.add (global.get $H1_LIST) (i32.shl (local.get $t) (i32.const 4)))))
;; $h1_fr(t) -> i32: sub-step t's frame, 0, 1 or 2 (LIST + 16 t, @4).
(func $h1_fr (param $t i32) (result i32)
  (i32.load offset=4 (i32.add (global.get $H1_LIST) (i32.shl (local.get $t) (i32.const 4)))))
;; $h1_al(t) -> f64: sub-step t's size alpha, 0.5 or 1.0 (LIST + 16 t, @8).
(func $h1_al (param $t i32) (result f64)
  (f64.load offset=8 (i32.add (global.get $H1_LIST) (i32.shl (local.get $t) (i32.const 4)))))
;; $h1_slot(i) -> i32: clock slot i, the sub-step that starts a frame (SLOTS + 4 i).
(func $h1_slot (param $i i32) (result i32)
  (i32.load (i32.add (global.get $H1_SLOTS) (i32.shl (local.get $i) (i32.const 2)))))
;; $h1_sig(a) -> i32: the address of sigma_a, H1_S0 + 64 a.
(func $h1_sig (param $a i32) (result i32)
  (i32.add (global.get $H1_S0) (i32.shl (local.get $a) (i32.const 6))))

;; $h1_consts: write the constant matrices ID, sigma_0, sigma_1, sigma_2, ZERO (SPEC_HAND1 section 1, the
;; bits of holon_unify::lorentz::M2), the Gauss-Legendre nodes GX and weights GW (SPEC_HAND1_DRIVE section
;; 1), then consts_ready (META @12) = 1, stored last. Called by h1_init, and by h1_eval and h1_eval_box64
;; while consts_ready is 0.
;; Writes ID, the three sigmas, ZERO, GX, GW, META @12.
;; Must not break: the -0.0 entries, sigma_1's m01 = (-0.0, -1.0), which is -I, and sigma_2's
;; m11 = (-1.0, -0.0), which is -1, each the SPEC's negation of a complex number.
(func $h1_consts
  (local $p i32)
  ;; ID = [[1, 0], [0, 1]]
  (call $l1_mzero (global.get $H1_ID))
  (f64.store offset=0 (global.get $H1_ID) (f64.const 1.0))
  (f64.store offset=48 (global.get $H1_ID) (f64.const 1.0))
  ;; sigma_0 = [[0, 1], [1, 0]]
  (local.set $p (call $h1_sig (i32.const 0)))
  (call $l1_mzero (local.get $p))
  (f64.store offset=16 (local.get $p) (f64.const 1.0))
  (f64.store offset=32 (local.get $p) (f64.const 1.0))
  ;; sigma_1 = [[0, -I], [I, 0]], -I = (-0.0, -1.0)
  (local.set $p (call $h1_sig (i32.const 1)))
  (call $l1_mzero (local.get $p))
  (f64.store offset=16 (local.get $p) (f64.const -0.0))
  (f64.store offset=24 (local.get $p) (f64.const -1.0))
  (f64.store offset=40 (local.get $p) (f64.const 1.0))
  ;; sigma_2 = [[1, 0], [0, -1]], -1 = (-1.0, -0.0)
  (local.set $p (call $h1_sig (i32.const 2)))
  (call $l1_mzero (local.get $p))
  (f64.store offset=0 (local.get $p) (f64.const 1.0))
  (f64.store offset=48 (local.get $p) (f64.const -1.0))
  (f64.store offset=56 (local.get $p) (f64.const -0.0))
  ;; ZERO
  (call $l1_mzero (global.get $H1_ZERO))
  ;; 4-pt GL nodes & weights (exact SPEC_HAND1_DRIVE.md constants)
  (f64.store offset=0  (global.get $H1_GX) (f64.const -0.8611363115940526))
  (f64.store offset=8  (global.get $H1_GX) (f64.const -0.3399810435848563))
  (f64.store offset=16 (global.get $H1_GX) (f64.const  0.3399810435848563))
  (f64.store offset=24 (global.get $H1_GX) (f64.const  0.8611363115940526))
  (f64.store offset=0  (global.get $H1_GW) (f64.const  0.3478548451374538))
  (f64.store offset=8  (global.get $H1_GW) (f64.const  0.6521451548625461))
  (f64.store offset=16 (global.get $H1_GW) (f64.const  0.6521451548625461))
  (f64.store offset=24 (global.get $H1_GW) (f64.const  0.3478548451374538))
  (i32.store offset=12 (global.get $H1_META) (i32.const 1)))

;; ---------------------------------------------------------------------------------------------
;; list builder (SPEC_HAND1 section 3) + cached axis slot lists

;; $h1_put_sub(at, ax, fr, al): write list entry at: axis ax, frame fr, size al. Writes LIST + 16 at.
(func $h1_put_sub (param $at i32) (param $ax i32) (param $fr i32) (param $al f64)
  (local $p i32)
  (local.set $p (i32.add (global.get $H1_LIST) (i32.shl (local.get $at) (i32.const 4))))
  (i32.store offset=0 (local.get $p) (local.get $ax))
  (i32.store offset=4 (local.get $p) (local.get $fr))
  (f64.store offset=8 (local.get $p) (local.get $al)))

;; $h1_push_frame(at, o0, o1, o2, fr) -> i32: append one frame, pal5([o0, o1, o2], fr), at entry at
;; (SPEC_HAND1 section 3; referee `push_frame`). THE TRAVEL as five sub-steps: half a step along o0, half
;; along o1, a whole step along o2, half along o1, half along o0. The frame reads the same both ways.
;; Result: at + 5, the next free entry. Writes five list entries.
(func $h1_push_frame (param $at i32) (param $o0 i32) (param $o1 i32) (param $o2 i32) (param $fr i32) (result i32)
  (call $h1_put_sub (local.get $at) (local.get $o0) (local.get $fr) (f64.const 0.5))
  (call $h1_put_sub (i32.add (local.get $at) (i32.const 1)) (local.get $o1) (local.get $fr) (f64.const 0.5))
  (call $h1_put_sub (i32.add (local.get $at) (i32.const 2)) (local.get $o2) (local.get $fr) (f64.const 1.0))
  (call $h1_put_sub (i32.add (local.get $at) (i32.const 3)) (local.get $o1) (local.get $fr) (f64.const 0.5))
  (call $h1_put_sub (i32.add (local.get $at) (i32.const 4)) (local.get $o0) (local.get $fr) (f64.const 0.5))
  (i32.add (local.get $at) (i32.const 5)))

;; $h1_load_list(list_id): lay out list list_id, its clock slots and its three axis slot lists (SPEC_HAND1
;; section 3; referee `build_list`). A list is read in matrix order: entry 0 is the leftmost factor of the
;; walk matrix X_0 X_1 ... X_{n-1}, so the step acting first on a wave is the last entry. Read from the
;; last entry back, beat_list is 0 1 2 1 0 | 1 2 0 2 1 | 2 0 1 0 2: the beat's three frames, each with the
;; directions turned one place (the schedule a0_read1r.wat packs).
;;   list_id: 0 to 4 (checked by the exports).
;; Writes LIST, META @0 (n), @4 (nslots), @16 (cached_list), SLOTS, AXSL.
;; Must not break: entry order (the matrix order is the SPEC's), and each axis list ascending.
(func $h1_load_list (param $list_id i32)
  (local $at i32) (local $t i32) (local $a i32) (local $cnt i32)
  ;; 0, beat_list, the staked list: frames pal5([2,0,1], 0), pal5([1,2,0], 1), pal5([0,1,2], 2)
  (if (i32.eq (local.get $list_id) (i32.const 0))
    (then
      (local.set $at (call $h1_push_frame (i32.const 0) (i32.const 2) (i32.const 0) (i32.const 1) (i32.const 0)))
      (local.set $at (call $h1_push_frame (local.get $at) (i32.const 1) (i32.const 2) (i32.const 0) (i32.const 1)))
      (local.set $at (call $h1_push_frame (local.get $at) (i32.const 0) (i32.const 1) (i32.const 2) (i32.const 2)))))
  ;; 1, beat_rev_list, the same frames in the other order (HAND1_STAKE.md's certificate G-H6)
  (if (i32.eq (local.get $list_id) (i32.const 1))
    (then
      (local.set $at (call $h1_push_frame (i32.const 0) (i32.const 0) (i32.const 1) (i32.const 2) (i32.const 2)))
      (local.set $at (call $h1_push_frame (local.get $at) (i32.const 1) (i32.const 2) (i32.const 0) (i32.const 1)))
      (local.set $at (call $h1_push_frame (local.get $at) (i32.const 2) (i32.const 0) (i32.const 1) (i32.const 0)))))
  ;; 2, triple_list, three equal frames (G-H1: zero by the single frame's theorem T1, point by point)
  (if (i32.eq (local.get $list_id) (i32.const 2))
    (then
      (local.set $at (call $h1_push_frame (i32.const 0) (i32.const 0) (i32.const 1) (i32.const 2) (i32.const 0)))
      (local.set $at (call $h1_push_frame (local.get $at) (i32.const 0) (i32.const 1) (i32.const 2) (i32.const 1)))
      (local.set $at (call $h1_push_frame (local.get $at) (i32.const 0) (i32.const 1) (i32.const 2) (i32.const 2)))))
  ;; 3, control_list, its first frame turned and the other two equal (plant P-H1 of HAND1_AMEND3.md)
  (if (i32.eq (local.get $list_id) (i32.const 3))
    (then
      (local.set $at (call $h1_push_frame (i32.const 0) (i32.const 1) (i32.const 2) (i32.const 0) (i32.const 0)))
      (local.set $at (call $h1_push_frame (local.get $at) (i32.const 0) (i32.const 1) (i32.const 2) (i32.const 1)))
      (local.set $at (call $h1_push_frame (local.get $at) (i32.const 0) (i32.const 1) (i32.const 2) (i32.const 2)))))
  ;; 4, frame_list, the single frame (G-H1c and the drivers' gates, SPEC_HAND1_DRIVE_AMEND1.md)
  (if (i32.eq (local.get $list_id) (i32.const 4))
    (then
      (local.set $at (call $h1_push_frame (i32.const 0) (i32.const 0) (i32.const 1) (i32.const 2) (i32.const 0)))))
  ;; n, then the list's id, so a later call on the same list skips this function
  (i32.store offset=0 (global.get $H1_META) (local.get $at))
  (i32.store offset=16 (global.get $H1_META) (local.get $list_id))
  ;; the clock slots: the first sub-step of each frame, 0, 5, 10 on a beat (n = 15), 0 on one frame
  (if (i32.eq (local.get $at) (i32.const 15))
    (then
      (i32.store offset=4 (global.get $H1_META) (i32.const 3))
      (i32.store offset=0 (global.get $H1_SLOTS) (i32.const 0))
      (i32.store offset=4 (global.get $H1_SLOTS) (i32.const 5))
      (i32.store offset=8 (global.get $H1_SLOTS) (i32.const 10)))
    (else
      (i32.store offset=4 (global.get $H1_META) (i32.const 1))
      (i32.store offset=0 (global.get $H1_SLOTS) (i32.const 0))))
  ;; precompute axis slot lists for a = 0, 1, 2
  (i32.store offset=192 (global.get $H1_AXSL) (i32.const 0))
  (i32.store offset=196 (global.get $H1_AXSL) (i32.const 0))
  (i32.store offset=200 (global.get $H1_AXSL) (i32.const 0))
  ;; one pass per sub-step t: t joins its axis's list, at the count so far; the lists come out ascending,
  ;; SPEC_HAND1 4.7's ax_slots
  (local.set $t (i32.const 0))
  (block $da (loop $la
    (br_if $da (i32.ge_u (local.get $t) (local.get $at)))
    (local.set $a (call $h1_ax (local.get $t)))
    (local.set $cnt (i32.load (i32.add (global.get $H1_AXSL) (i32.add (i32.const 192) (i32.shl (local.get $a) (i32.const 2))))))
    (i32.store
      (i32.add (global.get $H1_AXSL)
        (i32.add (i32.shl (local.get $a) (i32.const 6)) (i32.shl (local.get $cnt) (i32.const 2))))
      (local.get $t))
    (i32.store (i32.add (global.get $H1_AXSL) (i32.add (i32.const 192) (i32.shl (local.get $a) (i32.const 2))))
      (i32.add (local.get $cnt) (i32.const 1)))
    (local.set $t (i32.add (local.get $t) (i32.const 1)))
    (br $la))))

;; $h1_nax(a) -> i32: how many sub-steps run along axis a (AXSL + 192 + 4 a).
(func $h1_nax (param $a i32) (result i32)
  (i32.load (i32.add (global.get $H1_AXSL) (i32.add (i32.const 192) (i32.shl (local.get $a) (i32.const 2))))))
;; $h1_axslot_a(a, i) -> i32: the i-th sub-step along axis a, ascending (AXSL + 64 a + 4 i).
(func $h1_axslot_a (param $a i32) (param $i i32) (result i32)
  (i32.load (i32.add (global.get $H1_AXSL)
    (i32.add (i32.shl (local.get $a) (i32.const 6)) (i32.shl (local.get $i) (i32.const 2))))))

;; ---------------------------------------------------------------------------------------------
;; Fast bit-exact step constructors (SPEC_HAND1 section 4.1)

;; $h1_step0_direct(d, ax, a, c): THE TRAVEL of one sub-step at one momentum: the order-0 step
;; x = cos(a c) ID - i sin(a c) sigma_ax, a turn about direction ax set by the angle a c (SPEC_HAND1 4.1
;; steps 1 to 3; referee `step` at order 0). The entries are written straight into d.
;;   d: the matrix's address. ax: 0, 1, 2. a: the size alpha, 0.5 or 1.0. c: the momentum along ax.
;; Writes 64 bytes at d.
;; Must not break: the SPEC forms x as ID.sc((cs, +0.0)).add(sigma_ax.sc((+0.0, -sn))). Each add of +0.0
;; here is a zero term of that sum, kept because it turns -0.0 into +0.0 as the sum does; an entry stored
;; as plain 0.0 is one the sum gives as +0.0. A scratch test of 400,000 angles, the sign of zero
;; included, found the two forms equal.
(func $h1_step0_direct (param $d i32) (param $ax i32) (param $a f64) (param $c f64)
  (local $s f64) (local $co f64) (local $ns f64)
  ;; one sine and one cosine of a c; ns = -sin
  (call $l1_sincos (f64.mul (local.get $a) (local.get $c)))
  (local.set $co) (local.set $s)
  (local.set $ns (f64.neg (local.get $s)))
  ;; the direct entries for each axis, as the SPEC's sum gives them
  (if (i32.eqz (local.get $ax))
    (then
      ;; sigma_0 = [[0, 1], [1, 0]]
      (f64.store offset=0  (local.get $d) (f64.add (local.get $co) (f64.const 0.0)))
      (f64.store offset=8  (local.get $d) (f64.const 0.0))
      (f64.store offset=16 (local.get $d) (f64.const 0.0))
      (f64.store offset=24 (local.get $d) (f64.add (f64.const 0.0) (local.get $ns)))
      (f64.store offset=32 (local.get $d) (f64.const 0.0))
      (f64.store offset=40 (local.get $d) (f64.add (f64.const 0.0) (local.get $ns)))
      (f64.store offset=48 (local.get $d) (f64.add (local.get $co) (f64.const 0.0)))
      (f64.store offset=56 (local.get $d) (f64.const 0.0))
      (return)))
  (if (i32.eq (local.get $ax) (i32.const 1))
    (then
      ;; sigma_1 = [[0, -i], [i, 0]]
      (f64.store offset=0  (local.get $d) (f64.add (local.get $co) (f64.const 0.0)))
      (f64.store offset=8  (local.get $d) (f64.const 0.0))
      (f64.store offset=16 (local.get $d) (f64.add (f64.const 0.0) (local.get $ns)))
      (f64.store offset=24 (local.get $d) (f64.const 0.0))
      (f64.store offset=32 (local.get $d) (f64.add (f64.const 0.0) (local.get $s)))
      (f64.store offset=40 (local.get $d) (f64.const 0.0))
      (f64.store offset=48 (local.get $d) (f64.add (local.get $co) (f64.const 0.0)))
      (f64.store offset=56 (local.get $d) (f64.const 0.0))
      (return)))
  ;; sigma_2 = [[1, 0], [0, -1]]
  (f64.store offset=0  (local.get $d) (f64.add (local.get $co) (f64.const 0.0)))
  (f64.store offset=8  (local.get $d) (f64.add (f64.const 0.0) (local.get $ns)))
  (f64.store offset=16 (local.get $d) (f64.const 0.0))
  (f64.store offset=24 (local.get $d) (f64.const 0.0))
  (f64.store offset=32 (local.get $d) (f64.const 0.0))
  (f64.store offset=40 (local.get $d) (f64.const 0.0))
  (f64.store offset=48 (local.get $d) (f64.add (local.get $co) (f64.const 0.0)))
  (f64.store offset=56 (local.get $d) (f64.add (f64.const 0.0) (local.get $s))))

;; $h1_step_ax(d, ax, a, c, ord): the step of a sub-step on axis ax, size a, at momentum c, of order ord
;; (SPEC_HAND1 4.1; referee `step`). Order 0 is the plain step x. Order 1 is the step with the link
;; touching it once, (sigma_ax x) times (+0.0, -a), the derivative of x in c. Order 2 is the step touched
;; twice, x times ((-a) a, +0.0), its second derivative.
;;   ord: 0, 1 or 2.
;; Writes d; TC holds sigma_ax x at order 1.
(func $h1_step_ax (param $d i32) (param $ax i32) (param $a f64) (param $c f64) (param $ord i32)
  (call $h1_step0_direct (local.get $d) (local.get $ax) (local.get $a) (local.get $c))
  ;; order 1: TC = sigma_ax x by $l1_mmul, then d = (+0.0, -a) TC by $l1_mcs (c A for A c: the SPEC's
  ;; section 1 notes the two have the same bits)
  (if (i32.eq (local.get $ord) (i32.const 1))
    (then
      (call $l1_mmul (global.get $H1_TC) (call $h1_sig (local.get $ax)) (local.get $d))
      (call $l1_mcs (local.get $d) (f64.const 0.0) (f64.neg (local.get $a)) (global.get $H1_TC))))
  ;; order 2: d = ((-a) a, +0.0) x, in place ($l1_mcs reads each entry before it writes it)
  (if (i32.eq (local.get $ord) (i32.const 2))
    (then
      (call $l1_mcs (local.get $d) (f64.mul (f64.neg (local.get $a)) (local.get $a)) (f64.const 0.0) (local.get $d)))))

;; $h1_fill_sc(sc, v, base_v, base_sc): the six order-0 steps at the point v, one per axis and size
;; (slot 2 ax at alpha 0.5, slot 2 ax + 1 at alpha 1.0). Where base_v is not 0 and v's component on an
;; axis has the same bits as base_v's, the two matrices are copied from base_sc instead of calling
;; $l1_sincos: the same bits give the same matrix (SPEC_HAND1 4.8, "Permitted reuse"). A step along q
;; changes only the axes q is along.
;;   sc: the cache to fill. v: the point. base_v: a filled cache's point, or 0. base_sc: that cache.
;; Reads v, base_v, base_sc. Writes sc.
;; Must not break: the comparison is of bits (i64), so -0.0 and +0.0 are different points here.
(func $h1_fill_sc (param $sc i32) (param $v i32) (param $base_v i32) (param $base_sc i32)
  (local $ax i32) (local $slot i32) (local $c f64)
  ;; one pass per axis ax = 0, 1, 2
  (block $done (loop $l
    (br_if $done (i32.ge_u (local.get $ax) (i32.const 3)))
    (local.set $slot (i32.shl (local.get $ax) (i32.const 1)))
    (if (i32.and
          (i32.ne (local.get $base_v) (i32.const 0))
          (i64.eq (i64.load (i32.add (local.get $v) (i32.shl (local.get $ax) (i32.const 3))))
                  (i64.load (i32.add (local.get $base_v) (i32.shl (local.get $ax) (i32.const 3))))))
      (then
        (call $l1_mcopy (call $h1_m (local.get $sc) (local.get $slot))
                        (call $h1_m (local.get $base_sc) (local.get $slot)))
        (call $l1_mcopy (call $h1_m (local.get $sc) (i32.add (local.get $slot) (i32.const 1)))
                        (call $h1_m (local.get $base_sc) (i32.add (local.get $slot) (i32.const 1)))))
      (else
        (local.set $c (call $h1_v (local.get $v) (local.get $ax)))
        (call $h1_step0_direct (call $h1_m (local.get $sc) (local.get $slot)) (local.get $ax) (f64.const 0.5) (local.get $c))
        (call $h1_step0_direct (call $h1_m (local.get $sc) (i32.add (local.get $slot) (i32.const 1))) (local.get $ax) (f64.const 1.0) (local.get $c))))
    (local.set $ax (i32.add (local.get $ax) (i32.const 1)))
    (br $l))))

;; $h1_expand_sc(dst_arr, sc): the list's n order-0 steps from the cache: dst_arr[t] = sc[2 axis[t] +
;; (alpha[t] == 1.0)] for t = 0 .. n - 1, copied bit for bit. The comparison yields 1 or 0 as an i32.
;; Reads LIST, META @0, sc. Writes dst_arr[0 .. n - 1].
(func $h1_expand_sc (param $dst_arr i32) (param $sc i32)
  (local $t i32) (local $n i32) (local $slot i32)
  (local.set $n (call $h1_n))
  (block $done (loop $l
    (br_if $done (i32.ge_u (local.get $t) (local.get $n)))
    (local.set $slot
      (i32.add (i32.shl (call $h1_ax (local.get $t)) (i32.const 1))
               (f64.eq (call $h1_al (local.get $t)) (f64.const 1.0))))
    (call $l1_mcopy (call $h1_m (local.get $dst_arr) (local.get $t))
                    (call $h1_m (local.get $sc) (local.get $slot)))
    (local.set $t (i32.add (local.get $t) (i32.const 1)))
    (br $l))))

;; $h1_mmul_step(d, a, x, ax): d = A X, where X is an order-0 step on axis ax ($h1_step0_direct's
;; layout): on axis 0, X = [[(co, 0), (0, ns)], [(0, ns), (co, 0)]]; on axis 1, [[co, ns], [s, co]], all
;; real; on axis 2, the diagonal ((co, ns), (co, s)). Row 12 of KERNEL_PHILOLOGY.md section E: L2's step
;; in a faster form. 16 f64 multiplies and 8 adds, against $l1_mmul's 32 and 24: each entry is
;; $l1_mmul's sum with the products by X's zero entries left out, its terms in $l1_mmul's order.
;;   d: the product's address, which can be a. a: the left factor. x: the step. ax: its axis.
;; Reads a, x. Writes d.
;; Must not break: A is read whole into locals first, so d can be a (the chains multiply in place).
;; On generic entries (400,000 in a scratch test) this equals $l1_mmul bit for bit; where an entry of A is
;; exactly zero the sign of a zero in d can differ from $l1_mmul's. The gates pin the kernel's results
;; against the referee's full products with 0 differing (gate_hand1.mjs, gate_hand1_read.mjs).
(func $h1_mmul_step (param $d i32) (param $a i32) (param $x i32) (param $ax i32)
  (local $a0r f64) (local $a0i f64) (local $a1r f64) (local $a1i f64)
  (local $a2r f64) (local $a2i f64) (local $a3r f64) (local $a3i f64)
  (local $co f64) (local $ns f64) (local $s f64)
  (local.set $a0r (f64.load offset=0  (local.get $a)))
  (local.set $a0i (f64.load offset=8  (local.get $a)))
  (local.set $a1r (f64.load offset=16 (local.get $a)))
  (local.set $a1i (f64.load offset=24 (local.get $a)))
  (local.set $a2r (f64.load offset=32 (local.get $a)))
  (local.set $a2i (f64.load offset=40 (local.get $a)))
  (local.set $a3r (f64.load offset=48 (local.get $a)))
  (local.set $a3i (f64.load offset=56 (local.get $a)))
  ;; X's cosine sits at m00.re on every axis
  (local.set $co (f64.load offset=0 (local.get $x)))
  (if (i32.eqz (local.get $ax))
    (then
      ;; X = [[(co,0), (0,ns)], [(0,ns), (co,0)]]
      (local.set $ns (f64.load offset=24 (local.get $x)))
      (f64.store offset=0  (local.get $d) (f64.sub (f64.mul (local.get $a0r) (local.get $co)) (f64.mul (local.get $a1i) (local.get $ns))))
      (f64.store offset=8  (local.get $d) (f64.add (f64.mul (local.get $a0i) (local.get $co)) (f64.mul (local.get $a1r) (local.get $ns))))
      (f64.store offset=16 (local.get $d) (f64.sub (f64.mul (local.get $a1r) (local.get $co)) (f64.mul (local.get $a0i) (local.get $ns))))
      (f64.store offset=24 (local.get $d) (f64.add (f64.mul (local.get $a0r) (local.get $ns)) (f64.mul (local.get $a1i) (local.get $co))))
      (f64.store offset=32 (local.get $d) (f64.sub (f64.mul (local.get $a2r) (local.get $co)) (f64.mul (local.get $a3i) (local.get $ns))))
      (f64.store offset=40 (local.get $d) (f64.add (f64.mul (local.get $a2i) (local.get $co)) (f64.mul (local.get $a3r) (local.get $ns))))
      (f64.store offset=48 (local.get $d) (f64.sub (f64.mul (local.get $a3r) (local.get $co)) (f64.mul (local.get $a2i) (local.get $ns))))
      (f64.store offset=56 (local.get $d) (f64.add (f64.mul (local.get $a2r) (local.get $ns)) (f64.mul (local.get $a3i) (local.get $co))))
      (return)))
  (if (i32.eq (local.get $ax) (i32.const 1))
    (then
      ;; X = [[(co,0), (ns,0)], [(s,0), (co,0)]]
      (local.set $ns (f64.load offset=16 (local.get $x)))
      (local.set $s  (f64.load offset=32 (local.get $x)))
      (f64.store offset=0  (local.get $d) (f64.add (f64.mul (local.get $a0r) (local.get $co)) (f64.mul (local.get $a1r) (local.get $s))))
      (f64.store offset=8  (local.get $d) (f64.add (f64.mul (local.get $a0i) (local.get $co)) (f64.mul (local.get $a1i) (local.get $s))))
      (f64.store offset=16 (local.get $d) (f64.add (f64.mul (local.get $a0r) (local.get $ns)) (f64.mul (local.get $a1r) (local.get $co))))
      (f64.store offset=24 (local.get $d) (f64.add (f64.mul (local.get $a0i) (local.get $ns)) (f64.mul (local.get $a1i) (local.get $co))))
      (f64.store offset=32 (local.get $d) (f64.add (f64.mul (local.get $a2r) (local.get $co)) (f64.mul (local.get $a3r) (local.get $s))))
      (f64.store offset=40 (local.get $d) (f64.add (f64.mul (local.get $a2i) (local.get $co)) (f64.mul (local.get $a3i) (local.get $s))))
      (f64.store offset=48 (local.get $d) (f64.add (f64.mul (local.get $a2r) (local.get $ns)) (f64.mul (local.get $a3r) (local.get $co))))
      (f64.store offset=56 (local.get $d) (f64.add (f64.mul (local.get $a2i) (local.get $ns)) (f64.mul (local.get $a3i) (local.get $co))))
      (return)))
  ;; ax == 2: X = [[(co,ns), 0], [0, (co,s)]]
  (local.set $ns (f64.load offset=8  (local.get $x)))
  (local.set $s  (f64.load offset=56 (local.get $x)))
  (f64.store offset=0  (local.get $d) (f64.sub (f64.mul (local.get $a0r) (local.get $co)) (f64.mul (local.get $a0i) (local.get $ns))))
  (f64.store offset=8  (local.get $d) (f64.add (f64.mul (local.get $a0r) (local.get $ns)) (f64.mul (local.get $a0i) (local.get $co))))
  (f64.store offset=16 (local.get $d) (f64.sub (f64.mul (local.get $a1r) (local.get $co)) (f64.mul (local.get $a1i) (local.get $s))))
  (f64.store offset=24 (local.get $d) (f64.add (f64.mul (local.get $a1r) (local.get $s))  (f64.mul (local.get $a1i) (local.get $co))))
  (f64.store offset=32 (local.get $d) (f64.sub (f64.mul (local.get $a2r) (local.get $co)) (f64.mul (local.get $a2i) (local.get $ns))))
  (f64.store offset=40 (local.get $d) (f64.add (f64.mul (local.get $a2r) (local.get $ns)) (f64.mul (local.get $a2i) (local.get $co))))
  (f64.store offset=48 (local.get $d) (f64.sub (f64.mul (local.get $a3r) (local.get $co)) (f64.mul (local.get $a3i) (local.get $s))))
  (f64.store offset=56 (local.get $d) (f64.add (f64.mul (local.get $a3r) (local.get $s))  (f64.mul (local.get $a3i) (local.get $co)))))

;; $h1_prefixes(pre_arr, x_arr): the prefix chain pre[0] = ID, pre[t + 1] = pre[t] X_t for t = 0 .. n - 1,
;; left to right (SPEC_HAND1 4.5 step 2, and 4.2: pre[n] is walk_matrix at the chain's point). Row 12 of
;; KERNEL_PHILOLOGY.md section E. One beat's walk is pre[n] = X_0 X_1 ... X_14.
;;   pre_arr: n + 1 matrices. x_arr: the n steps.
;; Reads x_arr, LIST, META @0. Writes pre_arr[0 .. n].
;; Must not break: left to right, one factor a product; a prefix is shared only between chains of the
;; same points.
(func $h1_prefixes (param $pre_arr i32) (param $x_arr i32)
  (local $t i32) (local $n i32)
  (local.set $n (call $h1_n))
  (call $l1_mcopy (local.get $pre_arr) (global.get $H1_ID))
  ;; one pass: pre[t + 1] = pre[t] X_t
  (block $done (loop $l
    (br_if $done (i32.ge_u (local.get $t) (local.get $n)))
    (call $h1_mmul_step
      (call $h1_m (local.get $pre_arr) (i32.add (local.get $t) (i32.const 1)))
      (call $h1_m (local.get $pre_arr) (local.get $t))
      (call $h1_m (local.get $x_arr) (local.get $t))
      (call $h1_ax (local.get $t)))
    (local.set $t (i32.add (local.get $t) (i32.const 1)))
    (br $l))))

;; $h1_step_mmul(d, x, a, ax): d = X A, where X is an order-0 step on axis ax: $h1_mmul_step's
;; left-multiply twin, for the suffix chain. 16 f64 multiplies and 8 adds against $l1_mmul's 32 and 24;
;; each entry is $l1_mmul(X, A)'s sum with the products by X's zero entries left out. Where two kept
;; terms change places (axis 0's m10.im and m11.im) IEEE addition commutes.
;;   d: the product's address, not a. x: the step. a: the right factor. ax: the step's axis.
;; Reads x, a. Writes d.
;; Must not break: as $h1_mmul_step: on generic entries equal to $l1_mmul bit for bit; the sign of a zero
;; in d can differ where A has an exact zero entry; the gates pin the results with 0 differing.
(func $h1_step_mmul (param $d i32) (param $x i32) (param $a i32) (param $ax i32)
  (local $a0r f64) (local $a0i f64) (local $a1r f64) (local $a1i f64)
  (local $a2r f64) (local $a2i f64) (local $a3r f64) (local $a3i f64)
  (local $co f64) (local $ns f64) (local $s f64)
  (local.set $a0r (f64.load offset=0  (local.get $a)))
  (local.set $a0i (f64.load offset=8  (local.get $a)))
  (local.set $a1r (f64.load offset=16 (local.get $a)))
  (local.set $a1i (f64.load offset=24 (local.get $a)))
  (local.set $a2r (f64.load offset=32 (local.get $a)))
  (local.set $a2i (f64.load offset=40 (local.get $a)))
  (local.set $a3r (f64.load offset=48 (local.get $a)))
  (local.set $a3i (f64.load offset=56 (local.get $a)))
  (local.set $co (f64.load offset=0 (local.get $x)))
  (if (i32.eqz (local.get $ax))
    (then
      ;; X = [[(co,0), (0,ns)], [(0,ns), (co,0)]]
      (local.set $ns (f64.load offset=24 (local.get $x)))
      (f64.store offset=0  (local.get $d) (f64.sub (f64.mul (local.get $co) (local.get $a0r)) (f64.mul (local.get $ns) (local.get $a2i))))
      (f64.store offset=8  (local.get $d) (f64.add (f64.mul (local.get $co) (local.get $a0i)) (f64.mul (local.get $ns) (local.get $a2r))))
      (f64.store offset=16 (local.get $d) (f64.sub (f64.mul (local.get $co) (local.get $a1r)) (f64.mul (local.get $ns) (local.get $a3i))))
      (f64.store offset=24 (local.get $d) (f64.add (f64.mul (local.get $co) (local.get $a1i)) (f64.mul (local.get $ns) (local.get $a3r))))
      (f64.store offset=32 (local.get $d) (f64.sub (f64.mul (local.get $co) (local.get $a2r)) (f64.mul (local.get $ns) (local.get $a0i))))
      (f64.store offset=40 (local.get $d) (f64.add (f64.mul (local.get $ns) (local.get $a0r)) (f64.mul (local.get $co) (local.get $a2i))))
      (f64.store offset=48 (local.get $d) (f64.sub (f64.mul (local.get $co) (local.get $a3r)) (f64.mul (local.get $ns) (local.get $a1i))))
      (f64.store offset=56 (local.get $d) (f64.add (f64.mul (local.get $ns) (local.get $a1r)) (f64.mul (local.get $co) (local.get $a3i))))
      (return)))
  (if (i32.eq (local.get $ax) (i32.const 1))
    (then
      ;; X = [[(co,0), (ns,0)], [(s,0), (co,0)]]
      (local.set $ns (f64.load offset=16 (local.get $x)))
      (local.set $s  (f64.load offset=32 (local.get $x)))
      (f64.store offset=0  (local.get $d) (f64.add (f64.mul (local.get $co) (local.get $a0r)) (f64.mul (local.get $ns) (local.get $a2r))))
      (f64.store offset=8  (local.get $d) (f64.add (f64.mul (local.get $co) (local.get $a0i)) (f64.mul (local.get $ns) (local.get $a2i))))
      (f64.store offset=16 (local.get $d) (f64.add (f64.mul (local.get $co) (local.get $a1r)) (f64.mul (local.get $ns) (local.get $a3r))))
      (f64.store offset=24 (local.get $d) (f64.add (f64.mul (local.get $co) (local.get $a1i)) (f64.mul (local.get $ns) (local.get $a3i))))
      (f64.store offset=32 (local.get $d) (f64.add (f64.mul (local.get $s)  (local.get $a0r)) (f64.mul (local.get $co) (local.get $a2r))))
      (f64.store offset=40 (local.get $d) (f64.add (f64.mul (local.get $s)  (local.get $a0i)) (f64.mul (local.get $co) (local.get $a2i))))
      (f64.store offset=48 (local.get $d) (f64.add (f64.mul (local.get $s)  (local.get $a1r)) (f64.mul (local.get $co) (local.get $a3r))))
      (f64.store offset=56 (local.get $d) (f64.add (f64.mul (local.get $s)  (local.get $a1i)) (f64.mul (local.get $co) (local.get $a3i))))
      (return)))
  ;; ax == 2: X = [[(co,ns), 0], [0, (co,s)]]
  (local.set $ns (f64.load offset=8  (local.get $x)))
  (local.set $s  (f64.load offset=56 (local.get $x)))
  (f64.store offset=0  (local.get $d) (f64.sub (f64.mul (local.get $co) (local.get $a0r)) (f64.mul (local.get $ns) (local.get $a0i))))
  (f64.store offset=8  (local.get $d) (f64.add (f64.mul (local.get $co) (local.get $a0i)) (f64.mul (local.get $ns) (local.get $a0r))))
  (f64.store offset=16 (local.get $d) (f64.sub (f64.mul (local.get $co) (local.get $a1r)) (f64.mul (local.get $ns) (local.get $a1i))))
  (f64.store offset=24 (local.get $d) (f64.add (f64.mul (local.get $co) (local.get $a1i)) (f64.mul (local.get $ns) (local.get $a1r))))
  (f64.store offset=32 (local.get $d) (f64.sub (f64.mul (local.get $co) (local.get $a2r)) (f64.mul (local.get $s)  (local.get $a2i))))
  (f64.store offset=40 (local.get $d) (f64.add (f64.mul (local.get $co) (local.get $a2i)) (f64.mul (local.get $s)  (local.get $a2r))))
  (f64.store offset=48 (local.get $d) (f64.sub (f64.mul (local.get $co) (local.get $a3r)) (f64.mul (local.get $s)  (local.get $a3i))))
  (f64.store offset=56 (local.get $d) (f64.add (f64.mul (local.get $co) (local.get $a3i)) (f64.mul (local.get $s)  (local.get $a3r)))))

;; $h1_suffixes(suf_arr, x_arr): the suffix chain suf[n] = ID, suf[t] = X_t suf[t + 1] for t = n - 1 down
;; to 0 (SPEC_HAND1 4.5 step 3). Row 12 of KERNEL_PHILOLOGY.md section E. With the prefixes, a sub-step's
;; vertex is pre[s] X'_s suf[s + 1]: the chain on each side is built once, not once per sub-step.
;;   suf_arr: n + 1 matrices. x_arr: the n steps.
;; Reads x_arr, LIST, META @0. Writes suf_arr[0 .. n].
;; Must not break: each suffix is X_t times the one after it, right to left.
(func $h1_suffixes (param $suf_arr i32) (param $x_arr i32)
  (local $t i32) (local $n i32)
  (local.set $n (call $h1_n))
  (call $l1_mcopy (call $h1_m (local.get $suf_arr) (local.get $n)) (global.get $H1_ID))
  (local.set $t (local.get $n))
  ;; one pass, t counting down: suf[t] = X_t suf[t + 1]
  (block $ds (loop $ls
    (br_if $ds (i32.eqz (local.get $t)))
    (local.set $t (i32.sub (local.get $t) (i32.const 1)))
    (call $h1_step_mmul
      (call $h1_m (local.get $suf_arr) (local.get $t))
      (call $h1_m (local.get $x_arr) (local.get $t))
      (call $h1_m (local.get $suf_arr) (i32.add (local.get $t) (i32.const 1)))
      (call $h1_ax (local.get $t)))
    (br $ls))))

;; ---------------------------------------------------------------------------------------------
;; SPEC_HAND1 section 4.3: band_l from walk matrix at $m -> ($pu, $pl, $lu, $ll) — direct form

;; $h1_band(m, pu, pl, lu, ll): the band of one beat's walk matrix U at m (SPEC_HAND1 4.3; referee
;; `band_l`). U is a turn by the angle om about the axis n: its two eigenvalues are lu = exp(-i om), the
;; upper band, and ll = exp(+i om), the lower; pu and pl project a wave onto the upper and the lower band.
;; At a node, where U has no vector part (|v| <= 1e-14), the axis is set to z.
;;   m: U, the last entry of a prefix chain. pu, pl: two matrices. lu, ll: two complex numbers.
;; Reads m. Writes pu, pl, lu, ll.
;; Must not break: |v|'s sum order, ((v0 v0) + (v1 v1)) + (v2 v2); om by $h1_atan2(|v|, s). The
;; projectors are written entry by entry as pu = 0.5 (ID + n . sigma), pl = 0.5 (ID - n . sigma), the
;; SPEC's sum with its zero terms left out and +0.0 added where the sum adds it; a scratch test of
;; 500,000 axes, signed zeros included, found the direct form equal to the SPEC's.
(func $h1_band (param $m i32) (param $pu i32) (param $pl i32) (param $lu i32) (param $ll i32)
  (local $v0 f64) (local $v1 f64) (local $v2 f64) (local $s f64) (local $vn f64)
  (local $n0 f64) (local $n1 f64) (local $n2 f64) (local $om f64)
  (local $p00 f64) (local $p11 f64) (local $hn0 f64) (local $hn1 f64)
  ;; v and s of U
  (call $h1_vs (local.get $m))
  (local.set $s) (local.set $v2) (local.set $v1) (local.set $v0)
  (local.set $vn
    (f64.sqrt
      (f64.add
        (f64.add (f64.mul (local.get $v0) (local.get $v0)) (f64.mul (local.get $v1) (local.get $v1)))
        (f64.mul (local.get $v2) (local.get $v2)))))
  ;; the cut of 4.3 step 4: a node's axis is z
  (if (f64.gt (local.get $vn) (f64.const 1e-14))
    (then
      (local.set $n0 (f64.div (local.get $v0) (local.get $vn)))
      (local.set $n1 (f64.div (local.get $v1) (local.get $vn)))
      (local.set $n2 (f64.div (local.get $v2) (local.get $vn))))
    (else
      (local.set $n0 (f64.const 0.0))
      (local.set $n1 (f64.const 0.0))
      (local.set $n2 (f64.const 1.0))))
  ;; om, the angle of one beat, in [0, pi]
  (local.set $om (call $h1_atan2 (local.get $vn) (local.get $s)))
  ;; PU = 0.5 * (I + n.sigma), PL = 0.5 * (I - n.sigma)
  (local.set $p00 (f64.mul (f64.const 0.5) (f64.add (f64.const 1.0) (local.get $n2))))
  (local.set $p11 (f64.mul (f64.const 0.5) (f64.sub (f64.const 1.0) (local.get $n2))))
  (local.set $hn0 (f64.mul (f64.const 0.5) (local.get $n0)))
  (local.set $hn1 (f64.mul (f64.const 0.5) (local.get $n1)))
  ;; PU
  (f64.store offset=0  (local.get $pu) (local.get $p00))
  (f64.store offset=8  (local.get $pu) (f64.const 0.0))
  (f64.store offset=16 (local.get $pu) (f64.add (local.get $hn0) (f64.const 0.0)))
  (f64.store offset=24 (local.get $pu) (f64.add (f64.neg (local.get $hn1)) (f64.const 0.0)))
  (f64.store offset=32 (local.get $pu) (f64.add (local.get $hn0) (f64.const 0.0)))
  (f64.store offset=40 (local.get $pu) (f64.add (local.get $hn1) (f64.const 0.0)))
  (f64.store offset=48 (local.get $pu) (local.get $p11))
  (f64.store offset=56 (local.get $pu) (f64.const 0.0))
  ;; PL
  (f64.store offset=0  (local.get $pl) (local.get $p11))
  (f64.store offset=8  (local.get $pl) (f64.const 0.0))
  (f64.store offset=16 (local.get $pl) (f64.add (f64.neg (local.get $hn0)) (f64.const 0.0)))
  (f64.store offset=24 (local.get $pl) (f64.add (local.get $hn1) (f64.const 0.0)))
  (f64.store offset=32 (local.get $pl) (f64.add (f64.neg (local.get $hn0)) (f64.const 0.0)))
  (f64.store offset=40 (local.get $pl) (f64.add (f64.neg (local.get $hn1)) (f64.const 0.0)))
  (f64.store offset=48 (local.get $pl) (local.get $p00))
  (f64.store offset=56 (local.get $pl) (f64.const 0.0))
  ;; eigenvalues
  (call $h1_expi (f64.neg (local.get $om)))
  (call $h1_st2 (local.get $lu))
  (call $h1_expi (local.get $om))
  (call $h1_st2 (local.get $ll)))

;; ---------------------------------------------------------------------------------------------
;; SPEC_HAND1 section 4.4: phi_static_vertex_l using precomputed PRE(k_v+q_v) and X(k_v)

;; $h1_phi_v1_fast(dst, pre_arr, x_kv, walk_kv): the scalar field's first-order vertex, phi_static_vertex_l
;; at (q_v, k_v) (SPEC_HAND1 4.4; referee `phi_static_vertex_l`). The field Phi touches the walk once a
;; frame, at the start of a frame (a clock slot i): left of the slot the wave has momentum k_v + q_v,
;; right of it k_v. The sum over the slots of ID X_0(k_v + q_v) ... X_{i-1}(k_v + q_v) X_i(k_v) ...
;; X_{n-1}(k_v), times (+0.0, -1.0).
;;   pre_arr: the prefixes at k_v + q_v. x_kv: the steps at k_v. walk_kv: walk_matrix(k_v), the last
;;   prefix of k_v's chain.
;; Reads pre_arr, x_kv, walk_kv, SLOTS, LIST, META. Writes dst, R.
;; Must not break: the slots in SPEC order, each term added to dst in turn from ZERO; each term continues
;; its prefix left to right.
(func $h1_phi_v1_fast (param $dst i32) (param $pre_arr i32) (param $x_kv i32) (param $walk_kv i32)
  (local $n i32) (local $nslots i32) (local $idx i32) (local $slot i32) (local $t i32)
  (local.set $n (call $h1_n))
  (local.set $nslots (call $h1_nslots))
  (call $l1_mcopy (local.get $dst) (global.get $H1_ZERO))
  ;; one pass per clock slot, idx = 0 .. nslots - 1
  (block $ds (loop $ls
    (br_if $ds (i32.ge_u (local.get $idx) (local.get $nslots)))
    (local.set $slot (call $h1_slot (local.get $idx)))
    (if (i32.eqz (local.get $slot))
      (then
        ;; slot 0: no factor is left of the slot, so the term is ID X_0(k_v) ... X_{n-1}(k_v), the walk
        ;; matrix at k_v, which is walk_kv bit for bit
        (call $l1_madd (local.get $dst) (local.get $dst) (local.get $walk_kv)))
      (else
        ;; R = pre[slot], then the steps at k_v from the slot to the end
        (call $l1_mcopy (global.get $H1_R) (call $h1_m (local.get $pre_arr) (local.get $slot)))
        (local.set $t (local.get $slot))
        (block $dt (loop $lt
          (br_if $dt (i32.ge_u (local.get $t) (local.get $n)))
          (call $h1_mmul_step (global.get $H1_R) (global.get $H1_R)
            (call $h1_m (local.get $x_kv) (local.get $t)) (call $h1_ax (local.get $t)))
          (local.set $t (i32.add (local.get $t) (i32.const 1)))
          (br $lt)))
        (call $l1_madd (local.get $dst) (local.get $dst) (global.get $H1_R))))
    (local.set $idx (i32.add (local.get $idx) (i32.const 1)))
    (br $ls)))
  ;; times (+0.0, -1.0), that is -i
  (call $l1_mcs (local.get $dst) (f64.const 0.0) (f64.const -1.0) (local.get $dst)))

;; ---------------------------------------------------------------------------------------------
;; SPEC_HAND1 section 4.5: vertex_spatial_l_opt using precomputed PRE(k_v+q_v) and SUF(k_v)

;; $h1_link_v1_fast(dst, a, pre_arr, suf_arr, mid, drop7): the link's first-order vertex on axis a,
;; vertex_spatial_l_opt (SPEC_HAND1 4.5; referee `vertex_spatial_l_opt`). The link along a touches the
;; walk at each sub-step along a: the sum over those sub-steps s of pre[s] X'_s(mid) suf[s + 1], times
;; (-1.0, +0.0), with X' the order-1 step and mid = k_v[a] + 0.5 q_v[a], the momentum halfway across.
;;   a: the axis. pre_arr: prefixes at k_v + q_v. suf_arr: suffixes at k_v. mid: the halfway momentum.
;;   drop7: plant P-H3, sub-step 7 left out.
;; Reads pre_arr, suf_arr, AXSL, LIST. Writes dst, DM05, DM10, T1, T2.
;; Must not break: each term is (pre[s] X'_s) suf[s + 1], grouped left first, and the terms are added in
;; ascending s from ZERO.
(func $h1_link_v1_fast (param $dst i32) (param $a i32) (param $pre_arr i32) (param $suf_arr i32) (param $mid f64) (param $drop7 i32)
  (local $i i32) (local $nax i32) (local $s i32) (local $dm i32)
  ;; the two order-1 steps on axis a at mid, one per size (0.5 and 1.0): a sub-step's X' depends only on
  ;; its axis, size and momentum
  (call $h1_step_ax (global.get $H1_DM05) (local.get $a) (f64.const 0.5) (local.get $mid) (i32.const 1))
  (call $h1_step_ax (global.get $H1_DM10) (local.get $a) (f64.const 1.0) (local.get $mid) (i32.const 1))
  (call $l1_mcopy (local.get $dst) (global.get $H1_ZERO))
  (local.set $nax (call $h1_nax (local.get $a)))
  (local.set $i (i32.const 0))
  ;; one pass per sub-step s along a, ascending
  (block $dv (loop $lv
    (br_if $dv (i32.ge_u (local.get $i) (local.get $nax)))
    (local.set $s (call $h1_axslot_a (local.get $a) (local.get $i)))
    (if (i32.eqz (i32.and (local.get $drop7) (i32.eq (local.get $s) (i32.const 7))))
      (then
        (local.set $dm
          (if (result i32) (f64.eq (call $h1_al (local.get $s)) (f64.const 1.0))
            (then (global.get $H1_DM10))
            (else (global.get $H1_DM05))))
        (call $l1_mmul (global.get $H1_T1) (call $h1_m (local.get $pre_arr) (local.get $s)) (local.get $dm))
        (call $l1_mmul (global.get $H1_T2) (global.get $H1_T1)
          (call $h1_m (local.get $suf_arr) (i32.add (local.get $s) (i32.const 1))))
        (call $l1_madd (local.get $dst) (local.get $dst) (global.get $H1_T2))))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br $lv)))
  ;; times (-1.0, +0.0)
  (call $l1_mcs (local.get $dst) (f64.const -1.0) (f64.const 0.0) (local.get $dst)))

;; ---------------------------------------------------------------------------------------------
;; SPEC_HAND1 section 4.6: phi_static_d2_l (reuses precomputed XK, PREK, XKP, XKM)

;; $h1_phi_d2(dst, cross): the scalar field's second-order term, phi_static_d2_l (SPEC_HAND1 4.6; referee
;; `phi_static_d2_l`). The walk at k times -nslots, minus, for each pair of clock slots i < i' and each
;; sign sg = +1 then -1, the walk with momentum k + sg q between the two slots and k outside them.
;;   cross: 0 under plant P-H8 (the pairs left out), else 1.
;; Reads PREK, XK, XKP, XKM, SLOTS, LIST, META. Writes dst, R.
;; Must not break: the pairs in order (ni, then nip), the signs + then -, each walk subtracted in turn.
(func $h1_phi_d2 (param $dst i32) (param $cross i32)
  (local $n i32) (local $nslots i32) (local $ni i32) (local $nip i32)
  (local $si i32) (local $sip i32) (local $sgi i32) (local $t i32) (local $xarr i32)
  (local.set $n (call $h1_n))
  (local.set $nslots (call $h1_nslots))
  ;; dst = walk(k) times (-nslots, +0.0); PREK[n] is walk(k)
  (call $l1_mcs (local.get $dst)
    (f64.neg (f64.convert_i32_s (local.get $nslots))) (f64.const 0.0)
    (call $h1_m (global.get $H1_PREK) (local.get $n)))
  (if (i32.eqz (local.get $cross)) (then (return)))
  ;; one pass per slot pair (ni, nip), then per sign
  (block $di (loop $li
    (br_if $di (i32.ge_u (local.get $ni) (local.get $nslots)))
    (local.set $si (call $h1_slot (local.get $ni)))
    (local.set $nip (i32.add (local.get $ni) (i32.const 1)))
    (block $dip (loop $lip
      (br_if $dip (i32.ge_u (local.get $nip) (local.get $nslots)))
      (local.set $sip (call $h1_slot (local.get $nip)))
      (local.set $sgi (i32.const 0))
      (block $dsg (loop $lsg
        (br_if $dsg (i32.ge_u (local.get $sgi) (i32.const 2)))
        (local.set $xarr
          (if (result i32) (i32.eqz (local.get $sgi)) (then (global.get $H1_XKP)) (else (global.get $H1_XKM))))
        ;; R = pre[i] at k, then the steps at k + sg q from slot i to slot i', then the steps at k to the end
        (call $l1_mcopy (global.get $H1_R) (call $h1_m (global.get $H1_PREK) (local.get $si)))
        (local.set $t (local.get $si))
        (block $dt1 (loop $lt1
          (br_if $dt1 (i32.ge_u (local.get $t) (local.get $sip)))
          (call $h1_mmul_step (global.get $H1_R) (global.get $H1_R)
            (call $h1_m (local.get $xarr) (local.get $t)) (call $h1_ax (local.get $t)))
          (local.set $t (i32.add (local.get $t) (i32.const 1)))
          (br $lt1)))
        (local.set $t (local.get $sip))
        (block $dt2 (loop $lt2
          (br_if $dt2 (i32.ge_u (local.get $t) (local.get $n)))
          (call $h1_mmul_step (global.get $H1_R) (global.get $H1_R)
            (call $h1_m (global.get $H1_XK) (local.get $t)) (call $h1_ax (local.get $t)))
          (local.set $t (i32.add (local.get $t) (i32.const 1)))
          (br $lt2)))
        (call $l1_msub (local.get $dst) (local.get $dst) (global.get $H1_R))
        (local.set $sgi (i32.add (local.get $sgi) (i32.const 1)))
        (br $lsg)))
      (local.set $nip (i32.add (local.get $nip) (i32.const 1)))
      (br $lip)))
    (local.set $ni (i32.add (local.get $ni) (i32.const 1)))
    (br $li))))

;; ---------------------------------------------------------------------------------------------
;; SPEC_HAND1 section 4.7: contact_pair (reuses precomputed XK, PREK, XKP, XKM + cached ax slots)

;; $h1_contact_pair(dst, a, cross): the link's second-order term on axis a, contact_pair (SPEC_HAND1 4.7;
;; referee `contact_pair`): the contact. Part 1, each sub-step along a touched twice: the walk at k with
;; X''_s in place of X_s. Part 2, each pair of sub-steps s < s' along a, each touched once, for each sign
;; sg = +1 then -1: X'_s(cm), the steps at k + sg q between them, X'_s'(cm), and the steps at k outside,
;; with cm = k[a] + ((0.5 sg) q[a]). Under plant P-H8 (cross = 0) only pairs in one frame are kept.
;; Reads PREK, XK, XKP, XKM, VK, VQ, AXSL, LIST. Writes dst, R, D2M05, D2M10, DM05, DM10, XMP, XMM.
;; Must not break: part 1 in ascending s, part 2 in (i, j) order and signs + then -, all added in turn
;; from ZERO; each walk left to right.
(func $h1_contact_pair (param $dst i32) (param $a i32) (param $cross i32)
  (local $n i32) (local $nax i32) (local $i i32) (local $j i32) (local $s i32) (local $sp i32)
  (local $sgi i32) (local $t i32) (local $xarr i32) (local $marr i32) (local $dm i32)
  (local $ka f64) (local $qa f64) (local $cmp f64) (local $cmm f64)
  (local.set $n (call $h1_n))
  (local.set $nax (call $h1_nax (local.get $a)))
  (call $l1_mcopy (local.get $dst) (global.get $H1_ZERO))
  ;; 1. the same sub-step touched twice: the two order-2 steps at k[a] (sizes 0.5 and 1.0), then for each
  ;; s along a, R = pre[s] X''_s, then the steps at k to the end
  (local.set $ka (call $h1_v (global.get $H1_VK) (local.get $a)))
  (local.set $qa (call $h1_v (global.get $H1_VQ) (local.get $a)))
  (call $h1_step_ax (global.get $H1_D2M05) (local.get $a) (f64.const 0.5) (local.get $ka) (i32.const 2))
  (call $h1_step_ax (global.get $H1_D2M10) (local.get $a) (f64.const 1.0) (local.get $ka) (i32.const 2))
  (local.set $i (i32.const 0))
  (block $d1 (loop $l1
    (br_if $d1 (i32.ge_u (local.get $i) (local.get $nax)))
    (local.set $s (call $h1_axslot_a (local.get $a) (local.get $i)))
    (local.set $dm
      (if (result i32) (f64.eq (call $h1_al (local.get $s)) (f64.const 1.0))
        (then (global.get $H1_D2M10))
        (else (global.get $H1_D2M05))))
    (call $l1_mmul (global.get $H1_R) (call $h1_m (global.get $H1_PREK) (local.get $s)) (local.get $dm))
    (local.set $t (i32.add (local.get $s) (i32.const 1)))
    (block $d1t (loop $l1t
      (br_if $d1t (i32.ge_u (local.get $t) (local.get $n)))
      (call $h1_mmul_step (global.get $H1_R) (global.get $H1_R)
        (call $h1_m (global.get $H1_XK) (local.get $t)) (call $h1_ax (local.get $t)))
      (local.set $t (i32.add (local.get $t) (i32.const 1)))
      (br $l1t)))
    (call $l1_madd (local.get $dst) (local.get $dst) (global.get $H1_R))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br $l1)))
  ;; cmp and cmm are cm at sg = +1 and -1, (0.5 sg) formed first as the SPEC groups it. The four order-1
  ;; steps go into DM05, DM10 (at cmp) and D2M05, D2M10 (at cmm; here the D2M slots hold order-1 steps),
  ;; then are scattered by sub-step into XMP (sg = +1) and XMM (sg = -1)
  (local.set $cmp (f64.add (local.get $ka) (f64.mul (f64.mul (f64.const 0.5) (f64.const 1.0)) (local.get $qa))))
  (local.set $cmm (f64.add (local.get $ka) (f64.mul (f64.mul (f64.const 0.5) (f64.const -1.0)) (local.get $qa))))
  (call $h1_step_ax (global.get $H1_DM05) (local.get $a) (f64.const 0.5) (local.get $cmp) (i32.const 1))
  (call $h1_step_ax (global.get $H1_DM10) (local.get $a) (f64.const 1.0) (local.get $cmp) (i32.const 1))
  (call $h1_step_ax (global.get $H1_D2M05) (local.get $a) (f64.const 0.5) (local.get $cmm) (i32.const 1))
  (call $h1_step_ax (global.get $H1_D2M10) (local.get $a) (f64.const 1.0) (local.get $cmm) (i32.const 1))
  (local.set $i (i32.const 0))
  (block $dm_loop (loop $lm
    (br_if $dm_loop (i32.ge_u (local.get $i) (local.get $nax)))
    (local.set $s (call $h1_axslot_a (local.get $a) (local.get $i)))
    (if (f64.eq (call $h1_al (local.get $s)) (f64.const 1.0))
      (then
        (call $l1_mcopy (call $h1_m (global.get $H1_XMP) (local.get $s)) (global.get $H1_DM10))
        (call $l1_mcopy (call $h1_m (global.get $H1_XMM) (local.get $s)) (global.get $H1_D2M10)))
      (else
        (call $l1_mcopy (call $h1_m (global.get $H1_XMP) (local.get $s)) (global.get $H1_DM05))
        (call $l1_mcopy (call $h1_m (global.get $H1_XMM) (local.get $s)) (global.get $H1_D2M05))))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br $lm)))
  ;; 2. distinct sub-steps s < s' along a; under P-H8 only pairs in the same frame
  ;; R = pre[s] X'_s, the steps at k + sg q up to s', X'_s', the steps at k to the end
  (local.set $i (i32.const 0))
  (block $di (loop $li
    (br_if $di (i32.ge_u (local.get $i) (local.get $nax)))
    (local.set $s (call $h1_axslot_a (local.get $a) (local.get $i)))
    (local.set $j (i32.add (local.get $i) (i32.const 1)))
    (block $dj (loop $lj
      (br_if $dj (i32.ge_u (local.get $j) (local.get $nax)))
      (local.set $sp (call $h1_axslot_a (local.get $a) (local.get $j)))
      (if (i32.or (local.get $cross) (i32.eq (call $h1_fr (local.get $s)) (call $h1_fr (local.get $sp))))
        (then
          (local.set $sgi (i32.const 0))
          (block $dsg (loop $lsg
            (br_if $dsg (i32.ge_u (local.get $sgi) (i32.const 2)))
            (if (i32.eqz (local.get $sgi))
              (then (local.set $xarr (global.get $H1_XKP)) (local.set $marr (global.get $H1_XMP)))
              (else (local.set $xarr (global.get $H1_XKM)) (local.set $marr (global.get $H1_XMM))))
            (call $l1_mmul (global.get $H1_R)
              (call $h1_m (global.get $H1_PREK) (local.get $s))
              (call $h1_m (local.get $marr) (local.get $s)))
            (local.set $t (i32.add (local.get $s) (i32.const 1)))
            (block $dt1 (loop $lt1
              (br_if $dt1 (i32.ge_u (local.get $t) (local.get $sp)))
              (call $h1_mmul_step (global.get $H1_R) (global.get $H1_R)
                (call $h1_m (local.get $xarr) (local.get $t)) (call $h1_ax (local.get $t)))
              (local.set $t (i32.add (local.get $t) (i32.const 1)))
              (br $lt1)))
            (call $l1_mmul (global.get $H1_R) (global.get $H1_R) (call $h1_m (local.get $marr) (local.get $sp)))
            (local.set $t (i32.add (local.get $sp) (i32.const 1)))
            (block $dt2 (loop $lt2
              (br_if $dt2 (i32.ge_u (local.get $t) (local.get $n)))
              (call $h1_mmul_step (global.get $H1_R) (global.get $H1_R)
                (call $h1_m (global.get $H1_XK) (local.get $t)) (call $h1_ax (local.get $t)))
              (local.set $t (i32.add (local.get $t) (i32.const 1)))
              (br $lt2)))
            (call $l1_madd (local.get $dst) (local.get $dst) (global.get $H1_R))
            (local.set $sgi (i32.add (local.get $sgi) (i32.const 1)))
            (br $lsg)))))
      (local.set $j (i32.add (local.get $j) (i32.const 1)))
      (br $lj)))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br $li))))

;; $h1_pol_d2(dst, field, plants): pol_d2, the second-order term of field `field` (SPEC_HAND1 4.8;
;; referee `pol_d2`). Field 0, the scalar Phi: $h1_phi_d2. Fields 1 to 3, the link along axis field - 1:
;; ZERO under plant P-H2 (0x01), else $h1_contact_pair. P-H8 (0x08) sets cross = 0 for both.
;; Writes dst and what the called function writes.
(func $h1_pol_d2 (param $dst i32) (param $field i32) (param $plants i32)
  (local $cross i32)
  (local.set $cross (i32.eqz (i32.and (local.get $plants) (i32.const 8))))
  (if (i32.eqz (local.get $field))
    (then
      (call $h1_phi_d2 (local.get $dst) (local.get $cross))
      (return)))
  (if (i32.and (local.get $plants) (i32.const 1))
    (then
      (call $l1_mcopy (local.get $dst) (global.get $H1_ZERO))
      (return)))
  (call $h1_contact_pair (local.get $dst) (i32.sub (local.get $field) (i32.const 1)) (local.get $cross)))

;; ---------------------------------------------------------------------------------------------
;; trace helpers: direct tr(A * B) (half the multiplies of full mmul, zero memory stores)

;; $h1_mmul_tr(a, b) -> (re, im): the trace of A B, tr(A B) = (A B)_00 + (A B)_11, without forming the
;; off-diagonal entries or storing the product. Each diagonal entry is $l1_mmul's own expression for it,
;; term for term, so the result is $l1_mmul then the trace, bit for bit.
;; Reads a, b. Writes nothing.
;; Must not break: (A B)_00's sum and (A B)_11's as $l1_mmul groups them, then one add.
(func $h1_mmul_tr (param $a i32) (param $b i32) (result f64 f64)
  (local $a0r f64) (local $a0i f64) (local $a1r f64) (local $a1i f64)
  (local $a2r f64) (local $a2i f64) (local $a3r f64) (local $a3i f64)
  (local $b0r f64) (local $b0i f64) (local $b1r f64) (local $b1i f64)
  (local $b2r f64) (local $b2i f64) (local $b3r f64) (local $b3i f64)
  (local.set $a0r (f64.load offset=0  (local.get $a)))
  (local.set $a0i (f64.load offset=8  (local.get $a)))
  (local.set $a1r (f64.load offset=16 (local.get $a)))
  (local.set $a1i (f64.load offset=24 (local.get $a)))
  (local.set $a2r (f64.load offset=32 (local.get $a)))
  (local.set $a2i (f64.load offset=40 (local.get $a)))
  (local.set $a3r (f64.load offset=48 (local.get $a)))
  (local.set $a3i (f64.load offset=56 (local.get $a)))
  (local.set $b0r (f64.load offset=0  (local.get $b)))
  (local.set $b0i (f64.load offset=8  (local.get $b)))
  (local.set $b1r (f64.load offset=16 (local.get $b)))
  (local.set $b1i (f64.load offset=24 (local.get $b)))
  (local.set $b2r (f64.load offset=32 (local.get $b)))
  (local.set $b2i (f64.load offset=40 (local.get $b)))
  (local.set $b3r (f64.load offset=48 (local.get $b)))
  (local.set $b3i (f64.load offset=56 (local.get $b)))
  ;; re = c00.re + c11.re
  (f64.add
    (f64.add (f64.sub (f64.mul (local.get $a0r) (local.get $b0r)) (f64.mul (local.get $a0i) (local.get $b0i)))
             (f64.sub (f64.mul (local.get $a1r) (local.get $b2r)) (f64.mul (local.get $a1i) (local.get $b2i))))
    (f64.add (f64.sub (f64.mul (local.get $a2r) (local.get $b1r)) (f64.mul (local.get $a2i) (local.get $b1i)))
             (f64.sub (f64.mul (local.get $a3r) (local.get $b3r)) (f64.mul (local.get $a3i) (local.get $b3i)))))
  ;; im = c00.im + c11.im
  (f64.add
    (f64.add (f64.add (f64.mul (local.get $a0r) (local.get $b0i)) (f64.mul (local.get $a0i) (local.get $b0r)))
             (f64.add (f64.mul (local.get $a1r) (local.get $b2i)) (f64.mul (local.get $a1i) (local.get $b2r))))
    (f64.add (f64.add (f64.mul (local.get $a2r) (local.get $b1i)) (f64.mul (local.get $a2i) (local.get $b1r)))
             (f64.add (f64.mul (local.get $a3r) (local.get $b3i)) (f64.mul (local.get $a3i) (local.get $b3r))))))

;; $h1_tr4(a, b, c, d) -> (re, im): tr4 = (((A B) C) D).tr() (SPEC_HAND1 4.8), the pair's round. In
;; $h1_eval_impl the four are the hole's band projector, the vertex coming back, the particle's band
;; projector and the vertex going out. The last product and the trace are $h1_mmul_tr.
;; Reads a, b, c, d. Writes T1, T2.
(func $h1_tr4 (param $a i32) (param $b i32) (param $c i32) (param $d i32) (result f64 f64)
  (call $l1_mmul (global.get $H1_T1) (local.get $a) (local.get $b))
  (call $l1_mmul (global.get $H1_T2) (global.get $H1_T1) (local.get $c))
  (call $h1_mmul_tr (global.get $H1_T2) (local.get $d)))

;; ---------------------------------------------------------------------------------------------
;; exports (SPEC_HAND1 section 5)

;; ---------------------------------------------------------------------------------------------
;; stage A2 (SPEC_HAND1_READ.md): the read inside light's loop

;; $h1_turn_g(v) -> f64: G(v), the turn of a mode, the sum over the list's sub-steps of
;; 1 - cos((2.0 alpha) v[axis]), from +0.0 in list order (SPEC_HAND1_READ section 3; referee
;; `turn_g_list`). A thing at mode v has its flavour arrow turned about z by delta G(v) each beat.
;;   v: a mode's 3-vector.
;; Result: G, no unit, 0 at the origin. Reads LIST, META @0. Writes H1R_CS.
;; Must not break: the sum from +0.0 in list order; (2.0 alpha) formed first, then times v[axis]. The six
;; cosines are formed once (SPEC_HAND1_READ section 3 allows the reuse of equal arguments).
(func $h1_turn_g (param $v i32) (result f64)
  (local $ax i32) (local $t i32) (local $n i32) (local $g f64) (local $s f64) (local $c f64) (local $al f64)
  (local.set $ax (i32.const 0))
  ;; the six cosines, cos((2.0 0.5) v[ax]) and cos((2.0 1.0) v[ax]), into H1R_CS + 16 ax and + 8
  (block $da (loop $la
    (br_if $da (i32.ge_u (local.get $ax) (i32.const 3)))
    (call $l1_sincos (f64.mul (f64.mul (f64.const 2.0) (f64.const 0.5)) (call $h1_v (local.get $v) (local.get $ax))))
    (local.set $c) (local.set $s)
    (f64.store (i32.add (global.get $H1R_CS) (i32.shl (local.get $ax) (i32.const 4))) (local.get $c))
    (call $l1_sincos (f64.mul (f64.mul (f64.const 2.0) (f64.const 1.0)) (call $h1_v (local.get $v) (local.get $ax))))
    (local.set $c) (local.set $s)
    (f64.store offset=8 (i32.add (global.get $H1R_CS) (i32.shl (local.get $ax) (i32.const 4))) (local.get $c))
    (local.set $ax (i32.add (local.get $ax) (i32.const 1)))
    (br $la)))
  ;; the sum: one pass per sub-step t, g = g + (1.0 - cos)
  (local.set $n (call $h1_n))
  (local.set $g (f64.const 0.0))
  (local.set $t (i32.const 0))
  (block $dt (loop $lt
    (br_if $dt (i32.ge_u (local.get $t) (local.get $n)))
    (local.set $al (call $h1_al (local.get $t)))
    (local.set $c (f64.load (i32.add (global.get $H1R_CS)
      (i32.add (i32.shl (call $h1_ax (local.get $t)) (i32.const 4))
               (i32.shl (f64.eq (local.get $al) (f64.const 1.0)) (i32.const 3))))))
    (local.set $g (f64.add (local.get $g) (f64.sub (f64.const 1.0) (local.get $c))))
    (local.set $t (i32.add (local.get $t) (i32.const 1)))
    (br $lt)))
  (local.get $g))

;; $h1r_at(row, col) -> i32: the address of the read's augmented array entry a[row][col], H1R_A +
;; 160 row + 16 col (10 complex entries a row).
(func $h1r_at (param $row i32) (param $col i32) (result i32)
  (i32.add (global.get $H1R_A)
    (i32.add (i32.mul (local.get $row) (i32.const 160)) (i32.shl (local.get $col) (i32.const 4)))))
;; $h1r_f(base, i) -> f64: the f64 at base + 8 i (an entry of n, P, RZ, M1 or M2).
(func $h1r_f (param $base i32) (param $i i32) (result f64)
  (f64.load (i32.add (local.get $base) (i32.shl (local.get $i) (i32.const 3)))))

;; $h1r_axis(rplants): the read's axis n (SPEC_HAND1_READ section 1; referee `read_axis`):
;; (N0, +0.0, N2) = (sin 60 deg, 0, cos 60 deg), or (+0.0, +0.0, 1.0) under plant P-R2b (0x08), the axis
;; along z. Off z, a thing is left alone by its beat exactly when its turn is whole (Contact.lean
;; `kept_iff`); on z the turn leaves the axis alone, so a thing that starts on the axis keeps its length.
;; Writes H1R_N.
(func $h1r_axis (param $rplants i32)
  (if (i32.and (local.get $rplants) (i32.const 8))
    (then
      (f64.store offset=0  (global.get $H1R_N) (f64.const 0.0))
      (f64.store offset=8  (global.get $H1R_N) (f64.const 0.0))
      (f64.store offset=16 (global.get $H1R_N) (f64.const 1.0)))
    (else
      (f64.store offset=0  (global.get $H1R_N) (f64.const 0x1.bb67ae8584caap-1))
      (f64.store offset=8  (global.get $H1R_N) (f64.const 0.0))
      (f64.store offset=16 (global.get $H1R_N) (f64.const 0x1.0000000000001p-1)))))

;; $h1r_p(eps, rplants): THE READ as a matrix, P[i][l] = (((1 - eps) n[i]) n[l]) + (eps if i == l, else
;; +0.0) (SPEC_HAND1_READ 4.2 step 1; referee `read_p`): along n a vector is kept whole, across n it is
;; kept to eps (Read.lean `read`). Under plant P-R2 (0x04), P = eps ID, the keep along n as well. Read
;; body R7 of KERNEL_PHILOLOGY.md section E.
;;   eps: the keep, exp(-h), 0 to 1. rplants: the read's plant bits.
;; Reads H1R_N. Writes H1R_P, row-major.
;; Must not break: ((1 - eps) n[i]) first, then times n[l], then plus the diagonal term.
(func $h1r_p (param $eps f64) (param $rplants i32)
  (local $i i32) (local $l i32) (local $d f64) (local $x f64)
  ;; one pass per entry, i then l
  (local.set $i (i32.const 0))
  (block $di (loop $li
    (br_if $di (i32.ge_u (local.get $i) (i32.const 3)))
    (local.set $l (i32.const 0))
    (block $dl (loop $ll
      (br_if $dl (i32.ge_u (local.get $l) (i32.const 3)))
      (local.set $d (f64.const 0.0))
      (if (i32.eq (local.get $i) (local.get $l)) (then (local.set $d (local.get $eps))))
      (if (i32.and (local.get $rplants) (i32.const 4))
        (then (local.set $x (local.get $d)))
        (else
          (local.set $x (f64.add
            (f64.mul (f64.mul (f64.sub (f64.const 1.0) (local.get $eps)) (call $h1r_f (global.get $H1R_N) (local.get $i)))
                     (call $h1r_f (global.get $H1R_N) (local.get $l)))
            (local.get $d)))))
      (f64.store (i32.add (global.get $H1R_P) (i32.shl (i32.add (i32.mul (local.get $i) (i32.const 3)) (local.get $l)) (i32.const 3)))
        (local.get $x))
      (local.set $l (i32.add (local.get $l) (i32.const 1)))
      (br $ll)))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br $li))))

;; $h1r_beat(dst, phi): one beat on a flavour arrow, M = P RZ(phi): THE TURN about z by phi, then THE
;; READ (SPEC_HAND1_READ 4.2 steps 2 to 4; referee `beat_m`; Contact.lean `beat`, which
;; `beat_contracts` proves never lengthens a vector). M[i][j] = ((+0.0 + P[i][0] rz[0][j]) +
;; P[i][1] rz[1][j]) + P[i][2] rz[2][j]. Read body R7.
;;   dst: 9 f64. phi: the thing's turn this beat, delta G of its mode.
;; Reads H1R_P. Writes H1R_RZ, dst.
;; Must not break: each entry's sum from +0.0, over l = 0, 1, 2 in order.
(func $h1r_beat (param $dst i32) (param $phi f64)
  (local $s f64) (local $c f64) (local $i i32) (local $j i32) (local $pi i32)
  ;; THE TURN. rz = [[c, -s, +0.0], [s, c, +0.0], [+0.0, +0.0, 1.0]]
  (call $l1_sincos (local.get $phi))
  (local.set $c) (local.set $s)
  (f64.store offset=0  (global.get $H1R_RZ) (local.get $c))
  (f64.store offset=8  (global.get $H1R_RZ) (f64.neg (local.get $s)))
  (f64.store offset=16 (global.get $H1R_RZ) (f64.const 0.0))
  (f64.store offset=24 (global.get $H1R_RZ) (local.get $s))
  (f64.store offset=32 (global.get $H1R_RZ) (local.get $c))
  (f64.store offset=40 (global.get $H1R_RZ) (f64.const 0.0))
  (f64.store offset=48 (global.get $H1R_RZ) (f64.const 0.0))
  (f64.store offset=56 (global.get $H1R_RZ) (f64.const 0.0))
  (f64.store offset=64 (global.get $H1R_RZ) (f64.const 1.0))
  ;; THE READ after the turn: one pass per entry, i then j
  (local.set $i (i32.const 0))
  (block $di (loop $li
    (br_if $di (i32.ge_u (local.get $i) (i32.const 3)))
    (local.set $pi (i32.add (global.get $H1R_P) (i32.mul (local.get $i) (i32.const 24))))
    (local.set $j (i32.const 0))
    (block $dj (loop $lj
      (br_if $dj (i32.ge_u (local.get $j) (i32.const 3)))
      (f64.store (i32.add (local.get $dst) (i32.shl (i32.add (i32.mul (local.get $i) (i32.const 3)) (local.get $j)) (i32.const 3)))
        (f64.add
          (f64.add
            (f64.add (f64.const 0.0)
              (f64.mul (f64.load offset=0 (local.get $pi)) (call $h1r_f (global.get $H1R_RZ) (local.get $j))))
            (f64.mul (f64.load offset=8 (local.get $pi)) (call $h1r_f (global.get $H1R_RZ) (i32.add (local.get $j) (i32.const 3)))))
          (f64.mul (f64.load offset=16 (local.get $pi)) (call $h1r_f (global.get $H1R_RZ) (i32.add (local.get $j) (i32.const 6))))))
      (local.set $j (i32.add (local.get $j) (i32.const 1)))
      (br $lj)))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br $li))))

;; $h1r_solve(r): the pivot rule and the solve on rows 0 .. r - 1 and columns 0 .. r of the augmented
;; array (SPEC_HAND1_READ 4.1; referee `solve_read`). Gauss-Jordan: column by column the pivot row is
;; chosen, swapped up, scaled by its pivot's reciprocal, and cleared from every other row, so column r
;; ends holding the answer. Pointers walk the rows (160 bytes) and the entries (16 bytes); each complex
;; product is $l1_cmul's two lines written in place, and the reciprocal is $h1_inv's: the same operations
;; in the same order.
;;   r: 9 (two things read apart) or 4 (one line).
;; Reads and writes H1R_A.
;; Must not break: the later row wins a tie (the held row stays only if strictly larger), and a
;; comparison with a NaN is false; every entry is touched, zero or not.
(func $h1r_solve (param $r i32)
  (local $c i32) (local $p i32) (local $x i32) (local $row i32)
  (local $pc i32) (local $co i32) (local $a i32) (local $b i32) (local $end i32) (local $rp i32)
  (local $np f64) (local $nx f64) (local $tr f64) (local $ti f64)
  (local $dr f64) (local $di f64) (local $fr f64) (local $fi f64) (local $n f64)
  (local.set $c (i32.const 0))
  ;; one pass per column c
  (block $dc (loop $lc
    (br_if $dc (i32.ge_u (local.get $c) (local.get $r)))
    (local.set $pc (i32.add (global.get $H1R_A) (i32.mul (local.get $c) (i32.const 160))))
    (local.set $co (i32.shl (local.get $c) (i32.const 4)))
    (local.set $end (i32.add (local.get $pc) (i32.shl (i32.add (local.get $r) (i32.const 1)) (i32.const 4))))
    ;; 1. the pivot: the later row wins unless the held one is strictly larger
    (local.set $p (local.get $c))
    (local.set $a (i32.add (local.get $pc) (local.get $co)))
    (local.set $np (f64.add (f64.mul (f64.load offset=0 (local.get $a)) (f64.load offset=0 (local.get $a)))
                            (f64.mul (f64.load offset=8 (local.get $a)) (f64.load offset=8 (local.get $a)))))
    (local.set $x (i32.add (local.get $c) (i32.const 1)))
    (block $dx (loop $lx
      (br_if $dx (i32.ge_u (local.get $x) (local.get $r)))
      (local.set $a (i32.add (local.get $a) (i32.const 160)))
      (local.set $nx (f64.add (f64.mul (f64.load offset=0 (local.get $a)) (f64.load offset=0 (local.get $a)))
                              (f64.mul (f64.load offset=8 (local.get $a)) (f64.load offset=8 (local.get $a)))))
      (if (i32.eqz (f64.gt (local.get $np) (local.get $nx)))
        (then (local.set $p (local.get $x)) (local.set $np (local.get $nx))))
      (local.set $x (i32.add (local.get $x) (i32.const 1)))
      (br $lx)))
    ;; 2. rows c and p exchange
    (if (i32.ne (local.get $p) (local.get $c))
      (then
        (local.set $a (local.get $pc))
        (local.set $b (i32.add (global.get $H1R_A) (i32.mul (local.get $p) (i32.const 160))))
        (block $ds (loop $ls
          (br_if $ds (i32.ge_u (local.get $a) (local.get $end)))
          (local.set $tr (f64.load offset=0 (local.get $a)))
          (local.set $ti (f64.load offset=8 (local.get $a)))
          (f64.store offset=0 (local.get $a) (f64.load offset=0 (local.get $b)))
          (f64.store offset=8 (local.get $a) (f64.load offset=8 (local.get $b)))
          (f64.store offset=0 (local.get $b) (local.get $tr))
          (f64.store offset=8 (local.get $b) (local.get $ti))
          (local.set $a (i32.add (local.get $a) (i32.const 16)))
          (local.set $b (i32.add (local.get $b) (i32.const 16)))
          (br $ls)))))
    ;; 3. d = inv(a[c][c])
    (local.set $a (i32.add (local.get $pc) (local.get $co)))
    (local.set $tr (f64.load offset=0 (local.get $a)))
    (local.set $ti (f64.load offset=8 (local.get $a)))
    (local.set $n (f64.add (f64.mul (local.get $tr) (local.get $tr)) (f64.mul (local.get $ti) (local.get $ti))))
    (local.set $dr (f64.div (local.get $tr) (local.get $n)))
    (local.set $di (f64.div (f64.neg (local.get $ti)) (local.get $n)))
    ;; 4. a[c][l] = a[c][l] * d
    (block $dn (loop $ln
      (br_if $dn (i32.ge_u (local.get $a) (local.get $end)))
      (local.set $tr (f64.load offset=0 (local.get $a)))
      (local.set $ti (f64.load offset=8 (local.get $a)))
      (f64.store offset=0 (local.get $a)
        (f64.sub (f64.mul (local.get $tr) (local.get $dr)) (f64.mul (local.get $ti) (local.get $di))))
      (f64.store offset=8 (local.get $a)
        (f64.add (f64.mul (local.get $tr) (local.get $di)) (f64.mul (local.get $ti) (local.get $dr))))
      (local.set $a (i32.add (local.get $a) (i32.const 16)))
      (br $ln)))
    ;; 5. every other row: a[row][l] = a[row][l] - (f * a[c][l])
    (local.set $row (i32.const 0))
    (local.set $rp (global.get $H1R_A))
    (block $dr_ (loop $lr_
      (br_if $dr_ (i32.ge_u (local.get $row) (local.get $r)))
      (if (i32.ne (local.get $row) (local.get $c))
        (then
          (local.set $a (i32.add (local.get $rp) (local.get $co)))
          (local.set $fr (f64.load offset=0 (local.get $a)))
          (local.set $fi (f64.load offset=8 (local.get $a)))
          (local.set $b (i32.add (local.get $pc) (local.get $co)))
          (block $de (loop $le
            (br_if $de (i32.ge_u (local.get $b) (local.get $end)))
            (local.set $tr (f64.load offset=0 (local.get $b)))
            (local.set $ti (f64.load offset=8 (local.get $b)))
            (f64.store offset=0 (local.get $a)
              (f64.sub (f64.load offset=0 (local.get $a))
                (f64.sub (f64.mul (local.get $fr) (local.get $tr)) (f64.mul (local.get $fi) (local.get $ti)))))
            (f64.store offset=8 (local.get $a)
              (f64.sub (f64.load offset=8 (local.get $a))
                (f64.add (f64.mul (local.get $fr) (local.get $ti)) (f64.mul (local.get $fi) (local.get $tr)))))
            (local.set $a (i32.add (local.get $a) (i32.const 16)))
            (local.set $b (i32.add (local.get $b) (i32.const 16)))
            (br $le)))))
      (local.set $rp (i32.add (local.get $rp) (i32.const 160)))
      (local.set $row (i32.add (local.get $row) (i32.const 1)))
      (br $lr_)))
    (local.set $c (i32.add (local.get $c) (i32.const 1)))
    (br $lc))))

;; $h1r_pair(phi1, phi2, zre, zim) -> (re, im): weight 0, two things read apart, pair_kept_sum (SPEC_HAND1_
;; READ 4.3; referee `pair_sum` without P-R1). S = (n x n) . (ID - z M1 x M2)^-1 (n x n), the sum over
;; beats t of z^t times the two things' shares c1(t) c2(t), with M1 the hole's beat and M2 the particle's:
;; a 9 by 9 solve. With the read off and no turn, S = 1 / (1 - z), the between-band denominator it
;; replaces.
;;   phi1: the hole's turn. phi2: the particle's. zre, zim: z = bq.lu / b0.ll. The axis and P are set.
;; Reads H1R_N, H1R_P. Writes H1R_M1, H1R_M2, H1R_RZ, H1R_A.
;; Must not break: v = z scaled by ((-M1[i][l]) M2[j][m]); the diagonal (1.0 + v.re, +0.0 + v.im); the
;; final sum from +0.0 in (i, j) order.
(func $h1r_pair (param $phi1 f64) (param $phi2 f64) (param $zre f64) (param $zim f64) (result f64 f64)
  (local $i i32) (local $j i32) (local $l i32) (local $m i32) (local $a i32)
  (local $s f64) (local $vr f64) (local $vi f64) (local $w f64) (local $sr f64) (local $si f64)
  (call $h1r_beat (global.get $H1R_M1) (local.get $phi1))
  (call $h1r_beat (global.get $H1R_M2) (local.get $phi2))
  ;; a[3 i + j][3 l + m] = (1 if i == l and j == m) + z ((-M1[i][l]) M2[j][m]); a[3 i + j][9] = n[i] n[j]
  (local.set $i (i32.const 0))
  (block $di (loop $li
    (br_if $di (i32.ge_u (local.get $i) (i32.const 3)))
    (local.set $j (i32.const 0))
    (block $dj (loop $lj
      (br_if $dj (i32.ge_u (local.get $j) (i32.const 3)))
      ;; a walks row 3 i + j from column 0 to column 8, then column 9
      (local.set $a (i32.add (global.get $H1R_A)
        (i32.mul (i32.add (i32.mul (local.get $i) (i32.const 3)) (local.get $j)) (i32.const 160))))
      (local.set $l (i32.const 0))
      (block $dl (loop $ll
        (br_if $dl (i32.ge_u (local.get $l) (i32.const 3)))
        (local.set $w (f64.neg (f64.load (i32.add (global.get $H1R_M1)
          (i32.shl (i32.add (i32.mul (local.get $i) (i32.const 3)) (local.get $l)) (i32.const 3))))))
        (local.set $m (i32.const 0))
        (block $dm (loop $lm
          (br_if $dm (i32.ge_u (local.get $m) (i32.const 3)))
          (local.set $s (f64.mul (local.get $w)
            (f64.load (i32.add (global.get $H1R_M2)
              (i32.shl (i32.add (i32.mul (local.get $j) (i32.const 3)) (local.get $m)) (i32.const 3))))))
          (local.set $vr (f64.mul (local.get $zre) (local.get $s)))
          (local.set $vi (f64.mul (local.get $zim) (local.get $s)))
          (if (i32.and (i32.eq (local.get $i) (local.get $l)) (i32.eq (local.get $j) (local.get $m)))
            (then
              (local.set $vr (f64.add (f64.const 1.0) (local.get $vr)))
              (local.set $vi (f64.add (f64.const 0.0) (local.get $vi)))))
          (f64.store offset=0 (local.get $a) (local.get $vr))
          (f64.store offset=8 (local.get $a) (local.get $vi))
          (local.set $a (i32.add (local.get $a) (i32.const 16)))
          (local.set $m (i32.add (local.get $m) (i32.const 1)))
          (br $lm)))
        (local.set $l (i32.add (local.get $l) (i32.const 1)))
        (br $ll)))
      (f64.store offset=0 (local.get $a)
        (f64.mul (call $h1r_f (global.get $H1R_N) (local.get $i)) (call $h1r_f (global.get $H1R_N) (local.get $j))))
      (f64.store offset=8 (local.get $a) (f64.const 0.0))
      (local.set $j (i32.add (local.get $j) (i32.const 1)))
      (br $lj)))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br $li)))
  (call $h1r_solve (i32.const 9))
  ;; S = sum over (i, j) of a[3 i + j][9] scaled by n[i] n[j], from +0.0
  (local.set $sr (f64.const 0.0))
  (local.set $si (f64.const 0.0))
  (local.set $i (i32.const 0))
  (block $ei (loop $fi
    (br_if $ei (i32.ge_u (local.get $i) (i32.const 3)))
    (local.set $j (i32.const 0))
    (block $ej (loop $fj
      (br_if $ej (i32.ge_u (local.get $j) (i32.const 3)))
      (local.set $w (f64.mul (call $h1r_f (global.get $H1R_N) (local.get $i)) (call $h1r_f (global.get $H1R_N) (local.get $j))))
      (local.set $a (call $h1r_at (i32.add (i32.mul (local.get $i) (i32.const 3)) (local.get $j)) (i32.const 9)))
      (local.set $sr (f64.add (local.get $sr) (f64.mul (f64.load offset=0 (local.get $a)) (local.get $w))))
      (local.set $si (f64.add (local.get $si) (f64.mul (f64.load offset=8 (local.get $a)) (local.get $w))))
      (local.set $j (i32.add (local.get $j) (i32.const 1)))
      (br $fj)))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br $fi)))
  (local.get $sr) (local.get $si))

;; $h1r_line(phip, phih, zre, zim) -> (re, im): weight 1, one line read once a beat, line_kept_sum
;; (SPEC_HAND1_READ 4.4; referee `line_sum` without P-R1). The pair is one line, going forward with turn
;; phip and coming back with phih (PairLine.lean). The line's state is a count and a flavour arrow,
;; four entries. One beat, T: the arrow turned about z by the mean pb = (phip + phih) / 2, and the count
;; and the arrow's z part mixed by d = (phip - phih) / 2; then the read on the arrow, the count kept
;; (Read.lean `count_kept`). S = the sum over beats t of z^t times n . (the arrow after t beats, from
;; count 0 and arrow n): a 4 by 4 solve. T and Mm are 4 by 4 complex (a row 64 bytes, an entry 16); the
;; array's rows are 160 bytes.
;; Addresses are formed in place.
;;   phip: the particle's turn. phih: the hole's. zre, zim: z. The axis and P are set.
;; Reads H1R_N, H1R_P. Writes H1R_T, H1R_MM, H1R_A.
;; Must not break: pb and d each 0.5 times the sum or the difference; Mm's sums from +0.0 over l in
;; order; the right-hand side (0, n); a[0][0] = 1 where sd == 0.0.
(func $h1r_line (param $phip f64) (param $phih f64) (param $zre f64) (param $zim f64) (result f64 f64)
  (local $pb f64) (local $d f64) (local $s f64) (local $c f64) (local $sd f64) (local $cd f64)
  (local $i i32) (local $j i32) (local $l i32) (local $a i32) (local $b i32) (local $tj i32) (local $pi i32)
  (local $vr f64) (local $vi f64) (local $pe f64) (local $sr f64) (local $si f64) (local $w f64)
  (local $mr f64) (local $mi f64)
  (local.set $pb (f64.mul (f64.const 0.5) (f64.add (local.get $phip) (local.get $phih))))
  (local.set $d  (f64.mul (f64.const 0.5) (f64.sub (local.get $phip) (local.get $phih))))
  (call $l1_sincos (local.get $pb))
  (local.set $c) (local.set $s)
  (call $l1_sincos (local.get $d))
  (local.set $cd) (local.set $sd)
  ;; THE TURN by pb on the arrow's x and y; the mix by d of the count and the arrow's z
  ;; T, all zero but eight entries
  (local.set $i (i32.const 0))
  (block $dz (loop $lz
    (br_if $dz (i32.ge_u (local.get $i) (i32.const 256)))
    (f64.store (i32.add (global.get $H1R_T) (local.get $i)) (f64.const 0.0))
    (local.set $i (i32.add (local.get $i) (i32.const 8)))
    (br $lz)))
  (f64.store offset=0   (global.get $H1R_T) (local.get $cd))           ;; T[0][0].re
  (f64.store offset=56  (global.get $H1R_T) (f64.neg (local.get $sd))) ;; T[0][3].im
  (f64.store offset=80  (global.get $H1R_T) (local.get $c))            ;; T[1][1].re
  (f64.store offset=96  (global.get $H1R_T) (f64.neg (local.get $s)))  ;; T[1][2].re
  (f64.store offset=144 (global.get $H1R_T) (local.get $s))            ;; T[2][1].re
  (f64.store offset=160 (global.get $H1R_T) (local.get $c))            ;; T[2][2].re
  (f64.store offset=200 (global.get $H1R_T) (f64.neg (local.get $sd))) ;; T[3][0].im
  (f64.store offset=240 (global.get $H1R_T) (local.get $cd))           ;; T[3][3].re
  ;; THE READ: Mm = (count row of T kept; P times the arrow rows of T)
  ;; Mm: row 0 is T's; rows 1..3 are the read on T's rows 1..3
  (local.set $j (i32.const 0))
  (block $dj (loop $lj
    (br_if $dj (i32.ge_u (local.get $j) (i32.const 4)))
    (local.set $tj (i32.add (global.get $H1R_T) (i32.shl (local.get $j) (i32.const 4))))   ;; T[0][j]
    (local.set $b (i32.add (global.get $H1R_MM) (i32.shl (local.get $j) (i32.const 4))))   ;; Mm[0][j]
    (f64.store offset=0 (local.get $b) (f64.load offset=0 (local.get $tj)))
    (f64.store offset=8 (local.get $b) (f64.load offset=8 (local.get $tj)))
    (local.set $i (i32.const 0))
    (local.set $pi (global.get $H1R_P))
    (block $di (loop $li
      (br_if $di (i32.ge_u (local.get $i) (i32.const 3)))
      (local.set $vr (f64.const 0.0))
      (local.set $vi (f64.const 0.0))
      (local.set $l (i32.const 0))
      (local.set $a (local.get $tj))
      (block $dl (loop $ll
        (br_if $dl (i32.ge_u (local.get $l) (i32.const 3)))
        (local.set $a (i32.add (local.get $a) (i32.const 64)))                              ;; T[1 + l][j]
        (local.set $pe (f64.load (i32.add (local.get $pi) (i32.shl (local.get $l) (i32.const 3)))))
        (local.set $vr (f64.add (local.get $vr) (f64.mul (f64.load offset=0 (local.get $a)) (local.get $pe))))
        (local.set $vi (f64.add (local.get $vi) (f64.mul (f64.load offset=8 (local.get $a)) (local.get $pe))))
        (local.set $l (i32.add (local.get $l) (i32.const 1)))
        (br $ll)))
      (local.set $b (i32.add (local.get $b) (i32.const 64)))                                ;; Mm[1 + i][j]
      (f64.store offset=0 (local.get $b) (local.get $vr))
      (f64.store offset=8 (local.get $b) (local.get $vi))
      (local.set $pi (i32.add (local.get $pi) (i32.const 24)))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $li)))
    (local.set $j (i32.add (local.get $j) (i32.const 1)))
    (br $lj)))
  ;; a = 1 - z Mm, with the right-hand side (0, n)
  (local.set $i (i32.const 0))
  (local.set $b (global.get $H1R_MM))
  (block $ei (loop $fi
    (br_if $ei (i32.ge_u (local.get $i) (i32.const 4)))
    (local.set $a (i32.add (global.get $H1R_A) (i32.mul (local.get $i) (i32.const 160))))
    (local.set $j (i32.const 0))
    (block $ej (loop $fj
      (br_if $ej (i32.ge_u (local.get $j) (i32.const 4)))
      (local.set $mr (f64.load offset=0 (local.get $b)))
      (local.set $mi (f64.load offset=8 (local.get $b)))
      (local.set $vr (f64.sub (f64.mul (local.get $zre) (local.get $mr)) (f64.mul (local.get $zim) (local.get $mi))))
      (local.set $vi (f64.add (f64.mul (local.get $zre) (local.get $mi)) (f64.mul (local.get $zim) (local.get $mr))))
      (if (i32.eq (local.get $i) (local.get $j))
        (then (f64.store offset=0 (local.get $a) (f64.sub (f64.const 1.0) (local.get $vr))))
        (else (f64.store offset=0 (local.get $a) (f64.sub (f64.const 0.0) (local.get $vr)))))
      (f64.store offset=8 (local.get $a) (f64.sub (f64.const 0.0) (local.get $vi)))
      (local.set $a (i32.add (local.get $a) (i32.const 16)))
      (local.set $b (i32.add (local.get $b) (i32.const 16)))
      (local.set $j (i32.add (local.get $j) (i32.const 1)))
      (br $fj)))
    (if (i32.eqz (local.get $i))
      (then (f64.store offset=0 (local.get $a) (f64.const 0.0)))
      (else (f64.store offset=0 (local.get $a)
        (f64.load (i32.add (global.get $H1R_N) (i32.shl (i32.sub (local.get $i) (i32.const 1)) (i32.const 3)))))))
    (f64.store offset=8 (local.get $a) (f64.const 0.0))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br $fi)))
  ;; at sd == 0.0 (no mix, q = 0) row 0 and column 0 hold only a[0][0] and row 0's right-hand side is
  ;; zero, so the count's answer is zero; a[0][0] = 1 keeps it zero where 1 - z cd is zero (SPEC 4.4 step 7)
  (if (f64.eq (local.get $sd) (f64.const 0.0))
    (then
      (f64.store offset=0 (global.get $H1R_A) (f64.const 1.0))
      (f64.store offset=8 (global.get $H1R_A) (f64.const 0.0))))
  (call $h1r_solve (i32.const 4))
  ;; S = sum over i of a[1 + i][4] scaled by n[i], from +0.0
  (local.set $sr (f64.const 0.0))
  (local.set $si (f64.const 0.0))
  (local.set $i (i32.const 0))
  (block $gi (loop $hi
    (br_if $gi (i32.ge_u (local.get $i) (i32.const 3)))
    (local.set $w (f64.load (i32.add (global.get $H1R_N) (i32.shl (local.get $i) (i32.const 3)))))
    ;; a[1 + i][4]
    (local.set $a (i32.add (global.get $H1R_A) (i32.add (i32.mul (i32.add (local.get $i) (i32.const 1)) (i32.const 160)) (i32.const 64))))
    (local.set $sr (f64.add (local.get $sr) (f64.mul (f64.load offset=0 (local.get $a)) (local.get $w))))
    (local.set $si (f64.add (local.get $si) (f64.mul (f64.load offset=8 (local.get $a)) (local.get $w))))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br $hi)))
  (local.get $sr) (local.get $si))

;; $h1r_sum(phih, phip, eps, zre, zim, weight, rplants) -> (re, im): the pair's sum S by weight
;; (SPEC_HAND1_READ 4.3, 4.4, and P-R1): sets the axis and P, then weight 0 is $h1r_pair(phih, phip),
;; weight 1 is $h1r_line(phip, phih). Plant P-R1 (0x01) subtracts 0.0199 (weight 0) or 0.01 (weight 1)
;; from S.re, the sum's first term scaled. phih is the hole's turn, phip the particle's.
;; Writes H1R_N, H1R_P and what the two sums write.
(func $h1r_sum (param $phih f64) (param $phip f64) (param $eps f64) (param $zre f64) (param $zim f64)
               (param $weight i32) (param $rplants i32) (result f64 f64)
  (local $sr f64) (local $si f64)
  (call $h1r_axis (local.get $rplants))
  (call $h1r_p (local.get $eps) (local.get $rplants))
  (if (i32.eqz (local.get $weight))
    (then
      (call $h1r_pair (local.get $phih) (local.get $phip) (local.get $zre) (local.get $zim))
      (local.set $si) (local.set $sr)
      (if (i32.and (local.get $rplants) (i32.const 1))
        (then (local.set $sr (f64.sub (local.get $sr) (f64.const 0.0199))))))
    (else
      (call $h1r_line (local.get $phip) (local.get $phih) (local.get $zre) (local.get $zim))
      (local.set $si) (local.set $sr)
      (if (i32.and (local.get $rplants) (i32.const 1))
        (then (local.set $sr (f64.sub (local.get $sr) (f64.const 0.01)))))))
  (local.get $sr) (local.get $si))

;; $h1r_finish(re, im) -> i32: the end of h1_pair_sum and h1_read_eval_args (SPEC_HAND1_READ section 5;
;; referee `Hand1::finish_read`). A finite value is stored with last_rc = 1 and returns 1; a value that is
;; not finite (re - re or im - im not zero) is stored as +0.0, +0.0 with last_rc = 2 and returns 2;
;; refusals does not change.
;; Writes OUT, STATUS @4.
;; Must not break: x - x is +0.0 for a finite x and NaN for an infinite or NaN x; f64.eq treats -0.0 as zero.
(func $h1r_finish (param $re f64) (param $im f64) (result i32)
  (if (i32.and (f64.eq (f64.sub (local.get $re) (local.get $re)) (f64.const 0.0))
               (f64.eq (f64.sub (local.get $im) (local.get $im)) (f64.const 0.0)))
    (then
      (f64.store offset=0 (global.get $H1_OUT) (local.get $re))
      (f64.store offset=8 (global.get $H1_OUT) (local.get $im))
      (i32.store offset=4 (global.get $H1_STATUS) (i32.const 1))
      (return (i32.const 1))))
  (f64.store offset=0 (global.get $H1_OUT) (f64.const 0.0))
  (f64.store offset=8 (global.get $H1_OUT) (f64.const 0.0))
  (i32.store offset=4 (global.get $H1_STATUS) (i32.const 2))
  (i32.const 2))

;; $h1_refuse -> i32: a refusal (SPEC_HAND1 section 5): OUT = +0.0, +0.0, refusals + 1, last_rc = 0.
;; Result: 0. Writes OUT, STATUS @0, @4.
(func $h1_refuse (result i32)
  (f64.store offset=0 (global.get $H1_OUT) (f64.const 0.0))
  (f64.store offset=8 (global.get $H1_OUT) (f64.const 0.0))
  (i32.store offset=0 (global.get $H1_STATUS)
    (i32.add (i32.load offset=0 (global.get $H1_STATUS)) (i32.const 1)))
  (i32.store offset=4 (global.get $H1_STATUS) (i32.const 0))
  (i32.const 0))

;; h1_init() (export, no $name): zero IN (64 bytes by i64 stores), OUT, STATUS, RD; mark no list cached
;; (META @16 = -1) and the read off (META @20 = 0); write the constants by $h1_consts (SPEC_HAND1 section
;; 5; SPEC_HAND1_READ section 5; referee `Hand1::init`).
(func (export "h1_init")
  (local $i i32)
  (block $d (loop $l
    (br_if $d (i32.ge_u (local.get $i) (i32.const 64)))
    (i64.store (i32.add (global.get $H1_IN) (local.get $i)) (i64.const 0))
    (local.set $i (i32.add (local.get $i) (i32.const 8)))
    (br $l)))
  (f64.store offset=0 (global.get $H1_OUT) (f64.const 0.0))
  (f64.store offset=8 (global.get $H1_OUT) (f64.const 0.0))
  (i32.store offset=0 (global.get $H1_STATUS) (i32.const 0))
  (i32.store offset=4 (global.get $H1_STATUS) (i32.const 0))
  (i32.store offset=16 (global.get $H1_META) (i32.const -1))
  (i32.store offset=20 (global.get $H1_META) (i32.const 0))
  (i64.store offset=0  (global.get $H1_RD) (i64.const 0))
  (i64.store offset=8  (global.get $H1_RD) (i64.const 0))
  (i64.store offset=16 (global.get $H1_RD) (i64.const 0))
  (call $h1_consts))

;; h1_in_ptr() -> i32 (export, no $name): 0x6F90000, the input block IN (SPEC_HAND1 section 5).
(func (export "h1_in_ptr") (result i32) (global.get $H1_IN))
;; h1_out_ptr() -> i32 (export, no $name): 0x6F90100, the output block OUT (SPEC_HAND1 section 5).
(func (export "h1_out_ptr") (result i32) (global.get $H1_OUT))
;; h1_refusals() -> i32 (export, no $name): the count of refused calls since h1_init, STATUS @0
;; (SPEC_HAND1 section 5).
(func (export "h1_refusals") (result i32) (i32.load offset=0 (global.get $H1_STATUS)))

;; $h1_eval_impl -> i32: pol_integrand_l at the point in IN, and with the read on (META @20 = 1, set by
;; h1_read_eval_args) its stage A2 form (SPEC_HAND1 4.8 and section 5; SPEC_HAND1_READ 4.5; referee
;; `pol_integrand`, `pol_integrand_read`). Light's one-loop static response to a pair: the second-order
;; term traced on the hole's band, plus, for each sign sg = +1 then -1, the pair's round tr4(b0.pl, back,
;; bq.pu, out) over the between-band denominator b0.ll - bq.lu (or, with the read, times the pair's sum
;; S over b0.ll), and the within-band term pff at sg = +1; then r = ((I / b0.ll) tot) - (I pff).
;; Result: 1 done, 0 refused. Reads IN, RD, META. Writes OUT, STATUS, and the work of page 1785.
;; Must not break: every chain and sum in the SPEC's order; the reuse of PREK only on a bit comparison;
;; the sign loop + then -; pff at + only.
(func $h1_eval_impl (result i32)
  (local $list_id i32) (local $field i32) (local $plants i32)
  (local $q0 f64) (local $q1 f64) (local $q2 f64)
  (local $k0 f64) (local $k1 f64) (local $k2 f64)
  (local $n i32) (local $sgi i32) (local $sg f64)
  (local $qs0 f64) (local $qs1 f64) (local $qs2 f64)
  (local $kq0 f64) (local $kq1 f64) (local $kq2 f64)
  (local $b20 f64) (local $b21 f64) (local $b22 f64)
  (local $totr f64) (local $toti f64) (local $pffr f64) (local $pffi f64)
  (local $b0llr f64) (local $b0lli f64) (local $bqlur f64) (local $bqlui f64)
  (local $bqllr f64) (local $bqlli f64)
  (local $xr f64) (local $xi f64) (local $yr f64) (local $yi f64) (local $zr f64) (local $zi f64)
  (local $t2r f64) (local $t2i f64) (local $t3r f64) (local $t3i f64)
  (local $xarr i32) (local $pre_kq i32) (local $pre_back i32)
  (local $va i32) (local $drop7 i32) (local $mid f64)
  (local $rd i32) (local $phi0 f64) (local $phiq f64) (local $ir f64) (local $ii f64)

  ;; load input block
  (local.set $list_id (i32.load offset=0 (global.get $H1_IN)))
  (local.set $field   (i32.load offset=4 (global.get $H1_IN)))
  (local.set $plants  (i32.load offset=8 (global.get $H1_IN)))
  (local.set $q0 (f64.load offset=16 (global.get $H1_IN)))
  (local.set $q1 (f64.load offset=24 (global.get $H1_IN)))
  (local.set $q2 (f64.load offset=32 (global.get $H1_IN)))
  (local.set $k0 (f64.load offset=40 (global.get $H1_IN)))
  (local.set $k1 (f64.load offset=48 (global.get $H1_IN)))
  (local.set $k2 (f64.load offset=56 (global.get $H1_IN)))

  ;; validate
  (if (i32.or (i32.or (i32.gt_u (local.get $list_id) (i32.const 4))
                      (i32.gt_u (local.get $field) (i32.const 3)))
              (i32.ne (i32.and (local.get $plants) (i32.const -16)) (i32.const 0)))
    (then (return (call $h1_refuse))))
  (if (i32.eqz
        (i32.and
          (i32.and (i32.and (f64.lt (f64.abs (local.get $q0)) (f64.const 32.0))
                            (f64.lt (f64.abs (local.get $q1)) (f64.const 32.0)))
                   (f64.lt (f64.abs (local.get $q2)) (f64.const 32.0)))
          (i32.and (i32.and (f64.lt (f64.abs (local.get $k0)) (f64.const 32.0))
                            (f64.lt (f64.abs (local.get $k1)) (f64.const 32.0)))
                   (f64.lt (f64.abs (local.get $k2)) (f64.const 32.0)))))
    (then (return (call $h1_refuse))))

  ;; lazy init constants and cached list
  ;; the constants are written once and the list is laid out only when list_id changes; SPEC_HAND1
  ;; section 5's "writes constant matrices, loads the list" on every call gives the same bits
  (if (i32.eqz (i32.load offset=12 (global.get $H1_META)))
    (then (call $h1_consts)))
  (if (i32.ne (i32.load offset=16 (global.get $H1_META)) (local.get $list_id))
    (then (call $h1_load_list (local.get $list_id))))
  (local.set $n (call $h1_n))

  ;; store k, q
  (call $h1_vset (global.get $H1_VQ) (local.get $q0) (local.get $q1) (local.get $q2))
  (call $h1_vset (global.get $H1_VK) (local.get $k0) (local.get $k1) (local.get $k2))

  ;; precompute XK (6 sincos), PREK, XKP (2 sincos when q along 1 axis), PRE_XKP, XKM (2 sincos), PRE_XKM
  ;; the chains at k, at k + q and at k - q. k + q is formed as k + (1.0 q) and k - q as k + ((-1.0) q),
  ;; the bits of k + (sg q) below; their caches copy k's matrices on the axes q does not move
  (call $h1_fill_sc (global.get $H1_SC_K) (global.get $H1_VK) (i32.const 0) (i32.const 0))
  (call $h1_expand_sc (global.get $H1_XK) (global.get $H1_SC_K))
  (call $h1_prefixes (global.get $H1_PREK) (global.get $H1_XK))

  (call $h1_vset (global.get $H1_VKQ2)
    (f64.add (local.get $k0) (f64.mul (f64.const 1.0) (local.get $q0)))
    (f64.add (local.get $k1) (f64.mul (f64.const 1.0) (local.get $q1)))
    (f64.add (local.get $k2) (f64.mul (f64.const 1.0) (local.get $q2))))
  (call $h1_fill_sc (global.get $H1_SC_TMP) (global.get $H1_VKQ2) (global.get $H1_VK) (global.get $H1_SC_K))
  (call $h1_expand_sc (global.get $H1_XKP) (global.get $H1_SC_TMP))
  (call $h1_prefixes (global.get $H1_PRE_XKP) (global.get $H1_XKP))

  (call $h1_vset (global.get $H1_VKQ2)
    (f64.add (local.get $k0) (f64.mul (f64.const -1.0) (local.get $q0)))
    (f64.add (local.get $k1) (f64.mul (f64.const -1.0) (local.get $q1)))
    (f64.add (local.get $k2) (f64.mul (f64.const -1.0) (local.get $q2))))
  (call $h1_fill_sc (global.get $H1_SC_TMP) (global.get $H1_VKQ2) (global.get $H1_VK) (global.get $H1_SC_K))
  (call $h1_expand_sc (global.get $H1_XKM) (global.get $H1_SC_TMP))
  (call $h1_prefixes (global.get $H1_PRE_XKM) (global.get $H1_XKM))

  ;; if link field, precompute SUFK once for out
  ;; a link (field 1 to 3): the suffixes at k for the vertex going out; the vertex axis va = field - 1,
  ;; turned to (va + 1) mod 3 under plant P-H4 (0x04); drop7 under plant P-H3 (0x02)
  (if (i32.ne (local.get $field) (i32.const 0))
    (then
      (call $h1_suffixes (global.get $H1_SUFK) (global.get $H1_XK))
      (local.set $va (i32.sub (local.get $field) (i32.const 1)))
      (if (i32.and (local.get $plants) (i32.const 4))
        (then (local.set $va (i32.rem_u (i32.add (local.get $va) (i32.const 1)) (i32.const 3)))))
      (local.set $drop7 (i32.ne (i32.and (local.get $plants) (i32.const 2)) (i32.const 0)))))

  ;; 1. b0 = band_l(k), from PREK[n] = walk_matrix(k)
  (call $h1_band
    (call $h1_m (global.get $H1_PREK) (local.get $n))
    (global.get $H1_B0_PU) (global.get $H1_B0_PL)
    (global.get $H1_B0_LU) (global.get $H1_B0_LL))
  (local.set $b0llr (f64.load offset=0 (global.get $H1_B0_LL)))
  (local.set $b0lli (f64.load offset=8 (global.get $H1_B0_LL)))

  ;; stage A2: with the read on, phi0 = delta * G(k)
  (local.set $rd (i32.load offset=20 (global.get $H1_META)))
  (if (local.get $rd)
    (then (local.set $phi0 (f64.mul (f64.load offset=0 (global.get $H1_RD)) (call $h1_turn_g (global.get $H1_VK))))))

  ;; 2-3. d2 = pol_d2(field, q, k, plants); tot = (b0.pl * d2).tr()
  (call $h1_pol_d2 (global.get $H1_D2) (local.get $field) (local.get $plants))
  (call $h1_mmul_tr (global.get $H1_B0_PL) (global.get $H1_D2))
  (local.set $toti) (local.set $totr)
  (local.set $pffr (f64.const 0.0))
  (local.set $pffi (f64.const 0.0))

  ;; 5. loop sg in [+1.0, -1.0]
  ;; one pass per sign, sg = +1.0 then -1.0: qs = sg q, kq = k + qs, nqs = -qs
  (local.set $sgi (i32.const 0))
  (block $dsg (loop $lsg
    (br_if $dsg (i32.ge_u (local.get $sgi) (i32.const 2)))
    (if (i32.eqz (local.get $sgi))
      (then
        (local.set $sg (f64.const 1.0))
        (local.set $xarr (global.get $H1_XKP))
        (local.set $pre_kq (global.get $H1_PRE_XKP)))
      (else
        (local.set $sg (f64.const -1.0))
        (local.set $xarr (global.get $H1_XKM))
        (local.set $pre_kq (global.get $H1_PRE_XKM))))
    (local.set $qs0 (f64.mul (local.get $sg) (local.get $q0)))
    (local.set $qs1 (f64.mul (local.get $sg) (local.get $q1)))
    (local.set $qs2 (f64.mul (local.get $sg) (local.get $q2)))
    (local.set $kq0 (f64.add (local.get $k0) (local.get $qs0)))
    (local.set $kq1 (f64.add (local.get $k1) (local.get $qs1)))
    (local.set $kq2 (f64.add (local.get $k2) (local.get $qs2)))
    (call $h1_vset (global.get $H1_VQS) (local.get $qs0) (local.get $qs1) (local.get $qs2))
    (call $h1_vset (global.get $H1_VNQS) (f64.neg (local.get $qs0)) (f64.neg (local.get $qs1)) (f64.neg (local.get $qs2)))
    (call $h1_vset (global.get $H1_VKQ) (local.get $kq0) (local.get $kq1) (local.get $kq2))

    ;; bq = band_l(kq), from pre_kq[n] = walk_matrix(kq)
    (call $h1_band
      (call $h1_m (local.get $pre_kq) (local.get $n))
      (global.get $H1_BQ_PU) (global.get $H1_BQ_PL)
      (global.get $H1_BQ_LU) (global.get $H1_BQ_LL))
    (local.set $bqlur (f64.load offset=0 (global.get $H1_BQ_LU)))
    (local.set $bqlui (f64.load offset=8 (global.get $H1_BQ_LU)))
    (local.set $bqllr (f64.load offset=0 (global.get $H1_BQ_LL)))
    (local.set $bqlli (f64.load offset=8 (global.get $H1_BQ_LL)))

    ;; the coming-back vertex is built at kq + (-qs): if that point has k's bits on all three axes, PREK
    ;; is its prefix chain; otherwise its own chain is built (the SPEC never replaces it by k)
    (local.set $b20 (f64.add (local.get $kq0) (f64.neg (local.get $qs0))))
    (local.set $b21 (f64.add (local.get $kq1) (f64.neg (local.get $qs1))))
    (local.set $b22 (f64.add (local.get $kq2) (f64.neg (local.get $qs2))))
    (if (i32.and
          (i32.and (i64.eq (i64.reinterpret_f64 (local.get $b20)) (i64.reinterpret_f64 (local.get $k0)))
                   (i64.eq (i64.reinterpret_f64 (local.get $b21)) (i64.reinterpret_f64 (local.get $k1))))
          (i64.eq (i64.reinterpret_f64 (local.get $b22)) (i64.reinterpret_f64 (local.get $k2))))
      (then
        (local.set $pre_back (global.get $H1_PREK)))
      (else
        (call $h1_vset (global.get $H1_VKQ2) (local.get $b20) (local.get $b21) (local.get $b22))
        (call $h1_fill_sc (global.get $H1_SC_TMP) (global.get $H1_VKQ2) (global.get $H1_VK) (global.get $H1_SC_K))
        (call $h1_expand_sc (global.get $H1_XKQ) (global.get $H1_SC_TMP))
        (call $h1_prefixes (global.get $H1_PRE) (global.get $H1_XKQ))
        (local.set $pre_back (global.get $H1_PRE))))

    ;; out = pol_v1(field, qs, k), the vertex going out; back = pol_v1(field, -qs, kq), the vertex coming
    ;; back, each with the plant bits. Scalar: the prefixes at the far side and the steps at the near
    ;; side. Link: the prefixes, the suffixes and the halfway momentum on axis va
    (if (i32.eqz (local.get $field))
      (then
        (call $h1_phi_v1_fast (global.get $H1_MOUT)  (local.get $pre_kq)   (global.get $H1_XK) (call $h1_m (global.get $H1_PREK) (local.get $n)))
        (call $h1_phi_v1_fast (global.get $H1_MBACK) (local.get $pre_back) (local.get $xarr)    (call $h1_m (local.get $pre_kq) (local.get $n))))
      (else
        ;; out: mid = k[va] + 0.5 * qs[va]
        (local.set $mid (f64.add (call $h1_v (global.get $H1_VK) (local.get $va))
                                 (f64.mul (f64.const 0.5) (call $h1_v (global.get $H1_VQS) (local.get $va)))))
        (call $h1_link_v1_fast (global.get $H1_MOUT) (local.get $va)
          (local.get $pre_kq) (global.get $H1_SUFK) (local.get $mid) (local.get $drop7))
        ;; back: build SUF of xarr, mid = kq[va] + 0.5 * (-qs[va])
        (call $h1_suffixes (global.get $H1_SUF) (local.get $xarr))
        (local.set $mid (f64.add (call $h1_v (global.get $H1_VKQ) (local.get $va))
                                 (f64.mul (f64.const 0.5) (call $h1_v (global.get $H1_VNQS) (local.get $va)))))
        (call $h1_link_v1_fast (global.get $H1_MBACK) (local.get $va)
          (local.get $pre_back) (global.get $H1_SUF) (local.get $mid) (local.get $drop7))))

    ;; the pair's round, tr4(b0.pl, back, bq.pu, out)
    (call $h1_tr4 (global.get $H1_B0_PL) (global.get $H1_MBACK) (global.get $H1_BQ_PU) (global.get $H1_MOUT))
    (local.set $xi) (local.set $xr)
    (if (local.get $rd)
      (then
        ;; stage A2: tot = tot + ((tr4 S) / b0.ll), S the pair's sum at z = bq.lu / b0.ll, the hole's
        ;; turn phi0 = delta G(k) and the particle's phiq = delta G(kq), or phi0 under plant P-R1b (0x02)
        (if (i32.and (i32.load offset=20 (global.get $H1_RD)) (i32.const 2))
          (then (local.set $phiq (local.get $phi0)))
          (else (local.set $phiq (f64.mul (f64.load offset=0 (global.get $H1_RD)) (call $h1_turn_g (global.get $H1_VKQ))))))
        (call $h1_inv (local.get $b0llr) (local.get $b0lli))
        (local.set $ii) (local.set $ir)
        (call $l1_cmul (local.get $bqlur) (local.get $bqlui) (local.get $ir) (local.get $ii))
        (local.set $yi) (local.set $yr)
        (call $h1r_sum (local.get $phi0) (local.get $phiq) (f64.load offset=8 (global.get $H1_RD))
          (local.get $yr) (local.get $yi)
          (i32.load offset=16 (global.get $H1_RD)) (i32.load offset=20 (global.get $H1_RD)))
        (local.set $yi) (local.set $yr)
        (call $l1_cmul (local.get $xr) (local.get $xi) (local.get $yr) (local.get $yi))
        (local.set $yi) (local.set $yr)
        (call $l1_cmul (local.get $yr) (local.get $yi) (local.get $ir) (local.get $ii))
        (local.set $zi) (local.set $zr))
      (else
        ;; the read off: tot = tot + tr4 / (b0.ll - bq.lu), the between-band denominator
        (call $h1_inv (f64.sub (local.get $b0llr) (local.get $bqlur)) (f64.sub (local.get $b0lli) (local.get $bqlui)))
        (local.set $yi) (local.set $yr)
        (call $l1_cmul (local.get $xr) (local.get $xi) (local.get $yr) (local.get $yi))
        (local.set $zi) (local.set $zr)))
    (local.set $totr (f64.add (local.get $totr) (local.get $zr)))
    (local.set $toti (f64.add (local.get $toti) (local.get $zi)))

    ;; at sg = +1 only: the within-band term pff = tr4(b0.pl, back, bq.pl, out) / (b0.ll bq.ll)
    (if (i32.eqz (local.get $sgi))
      (then
        (call $h1_tr4 (global.get $H1_B0_PL) (global.get $H1_MBACK) (global.get $H1_BQ_PL) (global.get $H1_MOUT))
        (local.set $xi) (local.set $xr)
        (call $l1_cmul (local.get $b0llr) (local.get $b0lli) (local.get $bqllr) (local.get $bqlli))
        (local.set $yi) (local.set $yr)
        (call $h1_inv (local.get $yr) (local.get $yi))
        (local.set $yi) (local.set $yr)
        (call $l1_cmul (local.get $xr) (local.get $xi) (local.get $yr) (local.get $yi))
        (local.set $pffi) (local.set $pffr)))

    (local.set $sgi (i32.add (local.get $sgi) (i32.const 1)))
    (br $lsg)))

  ;; 6. r = ((I / b0.ll) tot) - (I pff), stored in OUT with last_rc = 1
  (call $h1_inv (local.get $b0llr) (local.get $b0lli))
  (local.set $xi) (local.set $xr)
  (call $l1_cmul (f64.const 0.0) (f64.const 1.0) (local.get $xr) (local.get $xi))
  (local.set $yi) (local.set $yr)
  (call $l1_cmul (local.get $yr) (local.get $yi) (local.get $totr) (local.get $toti))
  (local.set $t2i) (local.set $t2r)
  (call $l1_cmul (f64.const 0.0) (f64.const 1.0) (local.get $pffr) (local.get $pffi))
  (local.set $t3i) (local.set $t3r)
  (f64.store offset=0 (global.get $H1_OUT) (f64.sub (local.get $t2r) (local.get $t3r)))
  (f64.store offset=8 (global.get $H1_OUT) (f64.sub (local.get $t2i) (local.get $t3i)))
  (i32.store offset=4 (global.get $H1_STATUS) (i32.const 1))
  (i32.const 1))

;; h1_eval() -> i32 (export): pol_integrand_l at the point in IN (SPEC_HAND1 section 5; referee
;; `Hand1::eval`). Result: 1 done, 0 refused.
(func (export "h1_eval") (result i32)
  (call $h1_eval_impl))

;; h1_eval_args(list_id, field, plants, q0, q1, q2, k0, k1, k2) -> i32 (export): write the arguments and
;; a 0 at IN @12, then h1_eval (SPEC_HAND1 section 5; referee `Hand1::eval`).
(func (export "h1_eval_args")
  (param $list_id i32) (param $field i32) (param $plants i32)
  (param $q0 f64) (param $q1 f64) (param $q2 f64)
  (param $k0 f64) (param $k1 f64) (param $k2 f64)
  (result i32)
  (i32.store offset=0  (global.get $H1_IN) (local.get $list_id))
  (i32.store offset=4  (global.get $H1_IN) (local.get $field))
  (i32.store offset=8  (global.get $H1_IN) (local.get $plants))
  (i32.store offset=12 (global.get $H1_IN) (i32.const 0))
  (f64.store offset=16 (global.get $H1_IN) (local.get $q0))
  (f64.store offset=24 (global.get $H1_IN) (local.get $q1))
  (f64.store offset=32 (global.get $H1_IN) (local.get $q2))
  (f64.store offset=40 (global.get $H1_IN) (local.get $k0))
  (f64.store offset=48 (global.get $H1_IN) (local.get $k1))
  (f64.store offset=56 (global.get $H1_IN) (local.get $k2))
  (call $h1_eval_impl))

;; h1_pair_sum(phi1, phi2, eps, zre, zim, weight, rplants) -> i32 (export): the pair's sum S alone
;; (SPEC_HAND1_READ section 5; referee `Hand1::pair_sum`). Refuses unless |phi1| < 64.0, |phi2| < 64.0,
;; 0.0 <= eps <= 1.0, |zre| < 4.0, |zim| < 4.0, weight 0 or 1, and no read plant bit above bit 3; phi1 is
;; the hole's turn, phi2 the particle's. Result: 1, 2 (not finite) or 0 (refused); S in OUT.
(func (export "h1_pair_sum")
  (param $phi1 f64) (param $phi2 f64) (param $eps f64) (param $zre f64) (param $zim f64)
  (param $weight i32) (param $rplants i32)
  (result i32)
  (local $sr f64) (local $si f64)
  (if (i32.eqz
        (i32.and
          (i32.and (i32.and (f64.lt (f64.abs (local.get $phi1)) (f64.const 64.0))
                            (f64.lt (f64.abs (local.get $phi2)) (f64.const 64.0)))
                   (i32.and (f64.ge (local.get $eps) (f64.const 0.0))
                            (f64.le (local.get $eps) (f64.const 1.0))))
          (i32.and (i32.and (f64.lt (f64.abs (local.get $zre)) (f64.const 4.0))
                            (f64.lt (f64.abs (local.get $zim)) (f64.const 4.0)))
                   (i32.and (i32.le_u (local.get $weight) (i32.const 1))
                            (i32.eqz (i32.and (local.get $rplants) (i32.const -16)))))))
    (then (return (call $h1_refuse))))
  (call $h1r_sum (local.get $phi1) (local.get $phi2) (local.get $eps) (local.get $zre) (local.get $zim)
    (local.get $weight) (local.get $rplants))
  (local.set $si) (local.set $sr)
  (call $h1r_finish (local.get $sr) (local.get $si)))

;; h1_read_eval_args(list_id, field, plants, q0, q1, q2, k0, k1, k2, delta, eps, weight, rplants) -> i32
;; (export): HAND-1's integrand with the read inside light's loop (SPEC_HAND1_READ 4.5 and section 5;
;; referee `Hand1::eval_read`). Writes IN and RD, then refuses unless |q[a]| < 16.0, |k[a]| < 16.0,
;; |delta| <= 2.0, 0.0 <= eps <= 1.0, weight 0 or 1, and no read plant bit above bit 3; the bounds keep
;; |(2.0 alpha) (k + q)| < 64.0 and |delta G| <= 60.0. Sets read_on (META @20) around h1_eval's body.
;; Result: 1, 2 (not finite) or 0 (refused).
(func (export "h1_read_eval_args")
  (param $list_id i32) (param $field i32) (param $plants i32)
  (param $q0 f64) (param $q1 f64) (param $q2 f64)
  (param $k0 f64) (param $k1 f64) (param $k2 f64)
  (param $delta f64) (param $eps f64) (param $weight i32) (param $rplants i32)
  (result i32)
  (local $rc i32)
  (i32.store offset=0  (global.get $H1_IN) (local.get $list_id))
  (i32.store offset=4  (global.get $H1_IN) (local.get $field))
  (i32.store offset=8  (global.get $H1_IN) (local.get $plants))
  (i32.store offset=12 (global.get $H1_IN) (i32.const 0))
  (f64.store offset=16 (global.get $H1_IN) (local.get $q0))
  (f64.store offset=24 (global.get $H1_IN) (local.get $q1))
  (f64.store offset=32 (global.get $H1_IN) (local.get $q2))
  (f64.store offset=40 (global.get $H1_IN) (local.get $k0))
  (f64.store offset=48 (global.get $H1_IN) (local.get $k1))
  (f64.store offset=56 (global.get $H1_IN) (local.get $k2))
  (f64.store offset=0  (global.get $H1_RD) (local.get $delta))
  (f64.store offset=8  (global.get $H1_RD) (local.get $eps))
  (i32.store offset=16 (global.get $H1_RD) (local.get $weight))
  (i32.store offset=20 (global.get $H1_RD) (local.get $rplants))
  (if (i32.eqz
        (i32.and
          (i32.and
            (i32.and (i32.and (f64.lt (f64.abs (local.get $q0)) (f64.const 16.0))
                              (f64.lt (f64.abs (local.get $q1)) (f64.const 16.0)))
                     (f64.lt (f64.abs (local.get $q2)) (f64.const 16.0)))
            (i32.and (i32.and (f64.lt (f64.abs (local.get $k0)) (f64.const 16.0))
                              (f64.lt (f64.abs (local.get $k1)) (f64.const 16.0)))
                     (f64.lt (f64.abs (local.get $k2)) (f64.const 16.0))))
          (i32.and
            (i32.and (f64.le (f64.abs (local.get $delta)) (f64.const 2.0))
                     (i32.and (f64.ge (local.get $eps) (f64.const 0.0))
                              (f64.le (local.get $eps) (f64.const 1.0))))
            (i32.and (i32.le_u (local.get $weight) (i32.const 1))
                     (i32.eqz (i32.and (local.get $rplants) (i32.const -16)))))))
    (then (return (call $h1_refuse))))
  (i32.store offset=20 (global.get $H1_META) (i32.const 1))
  (local.set $rc (call $h1_eval_impl))
  (i32.store offset=20 (global.get $H1_META) (i32.const 0))
  (if (i32.eqz (local.get $rc)) (then (return (i32.const 0))))
  (call $h1r_finish (f64.load offset=0 (global.get $H1_OUT)) (f64.load offset=8 (global.get $H1_OUT))))

;; h1_eval_box64(list_id, field, plants, q0, q1, q2, c0, c1, c2, h0, h1, h2) -> i32 (export): the
;; 4 by 4 by 4 Gauss-Legendre rule over the box c +/- h, in the exact order of SPEC_HAND1_DRIVE 4.1
;; (referee hand1_drive_ref `eval_rule`): r = +0.0; for i, j, k in 0 .. 3, outermost first,
;; w = ((((GW[i] GW[j]) GW[k]) h0) h1) h2 and r = r + (w f(c + h GX)) in each part. The box is a
;; quadrature cube in the zone of momenta, not the walk's reach. Writes (r0, r1) to OUT; returns 1 on
;; success, 0 on the first point h1_eval refuses (OUT then holds that refusal's zeros). The read stays
;; off (META @20 is 0 outside h1_read_eval_args).
;; Must not break: the loop order i, j, k; gwij = GW[i] GW[j] formed once per (i, j); the products'
;; grouping; each part's sum from +0.0 in point order.
(func (export "h1_eval_box64")
  (param $list_id i32) (param $field i32) (param $plants i32)
  (param $q0 f64) (param $q1 f64) (param $q2 f64)
  (param $c0 f64) (param $c1 f64) (param $c2 f64)
  (param $h0 f64) (param $h1 f64) (param $h2 f64)
  (result i32)
  (local $i i32) (local $j i32) (local $k i32)
  (local $gwi f64) (local $gwij f64) (local $w f64)
  (local $k0 f64) (local $k1 f64) (local $k2 f64)
  (local $r0 f64) (local $r1 f64) (local $v0 f64) (local $v1 f64)
  (if (i32.eqz (i32.load offset=12 (global.get $H1_META)))
    (then (call $h1_consts)))
  (i32.store offset=0  (global.get $H1_IN) (local.get $list_id))
  (i32.store offset=4  (global.get $H1_IN) (local.get $field))
  (i32.store offset=8  (global.get $H1_IN) (local.get $plants))
  (i32.store offset=12 (global.get $H1_IN) (i32.const 0))
  (f64.store offset=16 (global.get $H1_IN) (local.get $q0))
  (f64.store offset=24 (global.get $H1_IN) (local.get $q1))
  (f64.store offset=32 (global.get $H1_IN) (local.get $q2))
  (local.set $r0 (f64.const 0.0))
  (local.set $r1 (f64.const 0.0))
  (local.set $i (i32.const 0))
  (block $di (loop $li
    (br_if $di (i32.ge_u (local.get $i) (i32.const 4)))
    (local.set $gwi (f64.load (i32.add (global.get $H1_GW) (i32.shl (local.get $i) (i32.const 3)))))
    (local.set $k0 (f64.add (local.get $c0) (f64.mul (local.get $h0) (f64.load (i32.add (global.get $H1_GX) (i32.shl (local.get $i) (i32.const 3)))))))
    (f64.store offset=40 (global.get $H1_IN) (local.get $k0))
    (local.set $j (i32.const 0))
    (block $dj (loop $lj
      (br_if $dj (i32.ge_u (local.get $j) (i32.const 4)))
      (local.set $gwij (f64.mul (local.get $gwi) (f64.load (i32.add (global.get $H1_GW) (i32.shl (local.get $j) (i32.const 3))))))
      (local.set $k1 (f64.add (local.get $c1) (f64.mul (local.get $h1) (f64.load (i32.add (global.get $H1_GX) (i32.shl (local.get $j) (i32.const 3)))))))
      (f64.store offset=48 (global.get $H1_IN) (local.get $k1))
      (local.set $k (i32.const 0))
      (block $dk (loop $lk
        (br_if $dk (i32.ge_u (local.get $k) (i32.const 4)))
        (local.set $w (f64.mul (f64.mul (f64.mul (f64.mul (local.get $gwij)
          (f64.load (i32.add (global.get $H1_GW) (i32.shl (local.get $k) (i32.const 3)))))
          (local.get $h0)) (local.get $h1)) (local.get $h2)))
        (local.set $k2 (f64.add (local.get $c2) (f64.mul (local.get $h2) (f64.load (i32.add (global.get $H1_GX) (i32.shl (local.get $k) (i32.const 3)))))))
        (f64.store offset=56 (global.get $H1_IN) (local.get $k2))
        (if (i32.ne (call $h1_eval_impl) (i32.const 1)) (then (return (i32.const 0))))
        (local.set $v0 (f64.load offset=0 (global.get $H1_OUT)))
        (local.set $v1 (f64.load offset=8 (global.get $H1_OUT)))
        (local.set $r0 (f64.add (local.get $r0) (f64.mul (local.get $w) (local.get $v0))))
        (local.set $r1 (f64.add (local.get $r1) (f64.mul (local.get $w) (local.get $v1))))
        (local.set $k (i32.add (local.get $k) (i32.const 1)))
        (br $lk)))
      (local.set $j (i32.add (local.get $j) (i32.const 1)))
      (br $lj)))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br $li)))
  (f64.store offset=0 (global.get $H1_OUT) (local.get $r0))
  (f64.store offset=8 (global.get $H1_OUT) (local.get $r1))
  (i32.const 1))
