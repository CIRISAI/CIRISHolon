;; 00_memory.wat of the joined law's module, kernel_s5j.wasm -- engine/kernel/briefs/JOINED.md B1 (brief 18, S5j).
;; Hand-written. The module is this fragment; the looks' fragments as build_s5o.sh stages them, unchanged but for the
;; seven that src_s5j/ holds a fork of or a new map for: 99_water5.wat, 9s_sum5.wat, 9p_poly5.wat, 9q_fit5y.wat,
;; 9t_fit5z.wat, and the generated maps 9r_map5j.wat and 9u_map5j.wat in the place of 9r_map5y.wat and
;; 9u_map5z.wat; and the new 9w_seat5.wat (the seat, the cloud's own energy, the far pull and its sheets, law 5).
;;
;; The looks' pages end at 0x63D0000. Eighty-two pages stand above them, 1,597 to 1,678:
;;
;;   JW5        0x63D0000, 64 bytes: the sheets' points in the last pass that had them i32 @0, and their energy f64
;;              @8, kJ/mol
;;   JHEAD5     0x63D0040, 128 bytes: the head of the pairs' map that the last y_fit that stood read
;;   JROW5      0x63D00C0, 128 bytes: two rows in TERM5's form: the far pull, kind 9, @0; the seat, kind 10, @64
;;   JPASS5     0x63D0200, 240 bytes: what a pass reads of the law's rows, laid once a pass (9w_seat5.wat lists it)
;;   SEAT5      0x63D1000, 69,120 bytes = 1,440 x 48: a molecule's seat, x, y, z in angstrom @0 and in bohr @24
;;   JGRID5     0x63E2000, 32,768 bytes = 4,096 x 8: the oxygens' numbers along z
;;   JPHI5      0x63EA000, 32,768 bytes: what the sheets have at each point
;;   JTAB5      0x63F2000, 65,536 bytes = 8,192 x 8: a sheet's energy at each step of the grid
;;   YMAP5      0x6410000, 360,576 bytes = 128 + 2,048 x 176: the pairs in the wide head
;;   YWORK5     0x6470000, 3,303,104 bytes: the work of the pairs' fit
;;   ZMAP5      0x67A0000, 393,344 bytes = 128 + 1,536 x 256: the triples in the wide head
;;   ZWORK5     0x6810000, 902,992 bytes: the work of the triples' two fits
;;
;; 1,679 pages end at 0x68F0000. YMAP5, YWORK5, ZMAP5 and ZWORK5 keep their names and have new places here: no text of
;; this module reads the old ones, and the sizes that the lines below give them are the older modules'. LBANK5 grows
;; by record 5, 320 bytes @1632, to 1,952 bytes. No boot and no init clears a word of the regions above.
;;
;; The looks' first lines follow as they stand.
;;
;; 00_memory.wat of the module of the looks, kernel_s5o.wasm -- engine/kernel/briefs/LOOKS.md B1 (brief 23, S5o).
;; Hand-written. The module is this fragment; the third water's fragments as build_s5z.sh stages them, unchanged but
;; for three, this one, the water text and the term (src_s5z/00_memory.wat lists them; src_s5z/9t_fit5z.wat and
;; src_s5z/9u_map5z.wat stand); and src_s5o/: the forks 99_water5.wat and 9s_sum5.wat, and 9v_look5.wat (the looks,
;; the clocks they pick and the beat). Every address the third water's module names is the address kernel_s5z.wasm
;; has, and the sizes that follow the molecule count are its sizes: 1,440 molecules, 324 cells.
;;
;; The third water's pages end at 0x6330000. Ten pages stand above them, 1,587 to 1,596, with three regions:
;;
;;   OW5        0x6330000, 256 bytes: the head of the looks and of the beat (9v_look5.wat lists its words)
;;   OPUSH5     0x6340000, 311,040 bytes = 3 x 1,440 x 72: the forces of the three parts at the open look
;;   OTAB5      0x6390000, 262,144 bytes = 4,096 x 64: the table of looks
;;
;; 1,597 pages end at 0x63D0000. The list of a beat's near pairs stands in the upper 313,344 bytes of XWORK5, past the
;; molecules' frames, where x_fit alone writes, with no scene live:
;;
;;   OHEAD5     0x5453800, 64 bytes: whether the list holds, its molecules, its reach and its box
;;   OROWS5     0x5453840, 5,764 bytes = 1,441 x 4: where each molecule's entries start
;;   OFROM5     0x5454EC8, 34,560 bytes = 1,440 x 24: the oxygens' places when it was laid
;;   OLIST5     0x545D5C8, 272,952 bytes = 136,476 x 2: the entries
;;
;; The third water's first lines follow as they stand.
;;
;; 00_memory.wat of the third water's module, kernel_s5z.wasm -- engine/kernel/briefs/THIRD.md B1 (brief 16, S5z).
;; Hand-written. The module is this fragment; the grown module's fragments as build_s5y.sh stages them, unchanged but
;; for two, this one and the water text (src_s5y/00_memory.wat lists them; src_s5y/9p_poly5.wat, src_s5y/9q_fit5y.wat
;; and src_s5y/9r_map5y.wat stand); and src_s5z/: the fork 99_water5.wat, 9s_sum5.wat (what a third water adds),
;; 9t_fit5z.wat (its fit) and the generated 9u_map5z.wat (the map of triples). Every address the grown module names is
;; the address kernel_s5y.wasm has, and the sizes that follow the molecule count are its sizes: 1,440 molecules, 324
;; cells.
;;
;; The grown module's pages end at 0x56B0000. Two hundred pages stand above them, 1,387 to 1,586, with the eleven
;; regions of the third water, each 64-byte aligned:
;;
;;   ZW5        0x56B0000, 64 bytes: the term's words: refusals i32 @0, why i32 @4, fitted i32 @8, n i32 @12, the
;;              triples of the last fit; f64 @16 the term's energy in the last pass that had it, kJ/mol; i32 @24 the
;;              pairs that pass kept, @28 those with a contact; then what the last run leaves, three f64 in hartree
;;              and bohr: @32 its energy, @40 the sum of its slopes' sizes, @48 what the In and the Out pairs change;
;;              and @56 those sizes in the last pass, kJ/mol a angstrom
;;   ZROW5      0x56B0040, 64 bytes: the term's row in TERM5's form, kind 8 where the term stands. TERM5's eight rows
;;              are taken, so it stands here
;;   ZTAB5      0x56B0100, 880 bytes: the table the term reads: n i32 @0, six f64 @8 to @48, and from @64 the matrix,
;;              102 f64 in four full blocks
;;   ZCON5      0x56B0800, 1,024 bytes: what z_const reads, 64 f64 from @0, then the fit's eight digests, i64 from
;;   @512
;;   ZSCR5      0x56B0C00, 1,024 bytes: the term's work on one pair (9s_sum5.wat lists it)
;;   ZMAP5      0x56B1000, 262,208 bytes = 64 + 1,024 x 256: the map of solved triples. 9u_map5z.wat's segment lays
;;              its head and its first rows, and the host writes rows past them
;;   ZWORK5     0x5700000, 639,920 bytes = 79,990 f64: the fit's work (9t_fit5z.wat lists it)
;;   ZMOL5      0x57B0000, 829,440 bytes = 1,440 x 576: a molecule's places, its lines, its slopes and its sums
;;   ZDIF5      0x5880000, 207,360 bytes = 1,440 x 144: under a frame, a molecule's numbers from its Out pairs less
;;              those from its In pairs
;;   ZPAIR5     0x58C0000, 6,451,200 bytes = 57,600 x 112: the pairs a pass keeps, 40 a molecule of the most
;;   ZNEAR5     0x5EF0000, 4,423,680 bytes = 23,040 x 192: the contacts of a pair, 16 a molecule of the most
;;
;; 1,587 pages end at 0x6330000. LBANK5, the bank, takes 1,632 bytes for the grown module's 1,312: its fifth record,
;; record 4, is z_fit's.

(memory (export "memory") 1679 1679)
(global $HEAD0    i32 (i32.const 0))
(global $LEDGER   i32 (i32.const 0x10000))

(global $CONST5   i32 (i32.const 0x1E60000))
(global $SPECIES5 i32 (i32.const 0x1E60040))
(global $TERM5    i32 (i32.const 0x1E600C0))
(global $SCENE0   i32 (i32.const 0x1E61000))
(global $SCENE1   i32 (i32.const 0x1E66000))
(global $MOLTYPE5 i32 (i32.const 0x1E8F900))

(global $R5       i32 (i32.const 0x1E90000))
(global $V5       i32 (i32.const 0x1EAA000))
(global $F5       i32 (i32.const 0x1EC4000))
(global $RELV5    i32 (i32.const 0x1EDE000))
(global $VB5      i32 (i32.const 0x1EF8000))
(global $MOL5     i32 (i32.const 0x1F12000))
(global $ELEM5    i32 (i32.const 0x1F1E000))
(global $CAND5    i32 (i32.const 0x1F21000))
(global $ORDER5   i32 (i32.const 0x1F32000))
(global $ROW5     i32 (i32.const 0x1F34000))
(global $DEG5     i32 (i32.const 0x1F35000))
(global $MTYPE5   i32 (i32.const 0x1F37000))
(global $SCR5     i32 (i32.const 0x1F39000))
(global $MARKS5   i32 (i32.const 0x1F3A000))

;; the walk's regions (Amendment 26 item 1)
(global $WALK5    i32 (i32.const 0x1F84000))
(global $GEN5     i32 (i32.const 0x1F86000))
(global $NEXT5    i32 (i32.const 0x1FEC000))
(global $BANK5    i32 (i32.const 0x205D000))

;; the clock's regions (briefs/CLOCK.md B1)
(global $CLK5     i32 (i32.const 0x22E0000))
(global $CFIN5    i32 (i32.const 0x22E1000))
(global $CLEV5    i32 (i32.const 0x232E000))
(global $CFINN5   i32 (i32.const 0x2331000))
(global $CLEVN5   i32 (i32.const 0x237E000))
(global $CW5      i32 (i32.const 0x2381000))

;; the phases' regions (briefs/PHASES.md B1)
(global $PH5      i32 (i32.const 0x23B0000))
(global $PSH5     i32 (i32.const 0x23B1000))
(global $PSHP5    i32 (i32.const 0x27F2000))
(global $PHLO5    i32 (i32.const 0x2802000))
(global $PHHI5    i32 (i32.const 0x2882000))
(global $PGS5     i32 (i32.const 0x2902000))
(global $PGL5     i32 (i32.const 0x290B000))
(global $PGC5     i32 (i32.const 0x310B000))
(global $PTB5     i32 (i32.const 0x3110000))

;; the sizes that follow the molecule count (Amendment 26 item 1): 1,440 molecules, 324 cells
(global $N_MAX      i32 (i32.const 1440))
(global $SITE_BYTES i32 (i32.const 103680))
(global $MOL_BYTES  i32 (i32.const 46080))
(global $CELLS_MAX  i32 (i32.const 324))
(global $ELEM_BYTES i32 (i32.const 10368))
(global $CAND_BYTES i32 (i32.const 69120))
(global $IDX_BYTES  i32 (i32.const 5760))
(global $MARK_BYTES i32 (i32.const 302848))

;; the flow's regions (briefs/FLOW.md B1)
(global $FW5  i32 (i32.const 0x4110000))
;; the stores: mass and energy a composite, momentum a face
(global $aM   i32 (i32.const 0x4120000))
(global $aE   i32 (i32.const 0x4148000))
(global $aPX  i32 (i32.const 0x4170000))
(global $aPY  i32 (i32.const 0x4198000))
(global $aPZ  i32 (i32.const 0x41C0000))
;; a face's velocity
(global $aUX  i32 (i32.const 0x41E8000))
(global $aUY  i32 (i32.const 0x4210000))
(global $aUZ  i32 (i32.const 0x4238000))
;; a tick's scratch on faces: the fluxes of mass and of energy, the momentum carried, the wet share, the medium's term
(global $aFMX i32 (i32.const 0x4260000))
(global $aFMY i32 (i32.const 0x4288000))
(global $aFMZ i32 (i32.const 0x42B0000))
(global $aFEX i32 (i32.const 0x42D8000))
(global $aFEY i32 (i32.const 0x4300000))
(global $aFEZ i32 (i32.const 0x4328000))
(global $aDPX i32 (i32.const 0x4350000))
(global $aDPY i32 (i32.const 0x4378000))
(global $aDPZ i32 (i32.const 0x43A0000))
(global $aWVX i32 (i32.const 0x43C8000))
(global $aWVY i32 (i32.const 0x43F0000))
(global $aWVZ i32 (i32.const 0x4418000))
(global $aCRX i32 (i32.const 0x4440000))
(global $aCRY i32 (i32.const 0x4468000))
(global $aCRZ i32 (i32.const 0x4490000))
;; a composite's doubles: the limiter's share, then the words of its read
(global $aTH  i32 (i32.const 0x44B8000))
(global $aP   i32 (i32.const 0x44E0000))
(global $aPT  i32 (i32.const 0x4508000))
(global $aPL  i32 (i32.const 0x4530000))
(global $aQ   i32 (i32.const 0x4558000))
(global $aT   i32 (i32.const 0x4580000))
(global $aVS  i32 (i32.const 0x45A8000))
(global $aPHI i32 (i32.const 0x45D0000))
(global $aVW  i32 (i32.const 0x45F8000))
(global $aKS  i32 (i32.const 0x4620000))
(global $aFL  i32 (i32.const 0x4648000))
(global $aFI  i32 (i32.const 0x4670000))
(global $aFV  i32 (i32.const 0x4698000))
(global $aXV  i32 (i32.const 0x46C0000))
(global $aXI  i32 (i32.const 0x46E8000))
(global $aXL  i32 (i32.const 0x4710000))
(global $aVL  i32 (i32.const 0x4738000))
(global $aUL  i32 (i32.const 0x4760000))
(global $aXH  i32 (i32.const 0x4788000))
(global $aVH  i32 (i32.const 0x47B0000))
(global $aUH  i32 (i32.const 0x47D8000))
(global $aML  i32 (i32.const 0x4800000))
(global $aMH  i32 (i32.const 0x4828000))
;; conduction's scratch, and the kick's impulses
(global $aKC  i32 (i32.const 0x4850000))
(global $aCC  i32 (i32.const 0x4878000))
(global $aHH  i32 (i32.const 0x48A0000))
(global $aHQ  i32 (i32.const 0x48C8000))
(global $aIX  i32 (i32.const 0x48F0000))
(global $aIY  i32 (i32.const 0x4918000))
(global $aIZ  i32 (i32.const 0x4940000))
;; a composite's two hints, i32
(global $aELV i32 (i32.const 0x4968000))
(global $aELP i32 (i32.const 0x497C000))
;; a composite's bytes: its state, its state before the read, settled, its ice, its light phase
(global $aST  i32 (i32.const 0x4990000))
(global $aST0 i32 (i32.const 0x4995000))
(global $aSET i32 (i32.const 0x499A000))
(global $aICE i32 (i32.const 0x499F000))
(global $aLPH i32 (i32.const 0x49A4000))

;; the bench's regions (briefs/BENCH.md B1)
(global $KB5      i32 (i32.const 0x49B0000))
(global $KBIN5    i32 (i32.const 0x49B1000))
(global $KICE5    i32 (i32.const 0x49B2000))

;; the regions of the tiers below (briefs/LAW.md B1)
(global $NUC3     i32 (i32.const 0x1E20000))
(global $SET3     i32 (i32.const 0x1E21000))
(global $CURVE4   i32 (i32.const 0x1E30000))
(global $EXP4     i32 (i32.const 0x1E34000))

;; the law's regions (briefs/LAW.md B1)
(global $LW5      i32 (i32.const 0x53F0000))
(global $LBANK5   i32 (i32.const 0x53F0100))
(global $LNODE5   i32 (i32.const 0x53F1000))

;; the crossing's regions (briefs/CROSSING.md B1)
(global $XW5      i32 (i32.const 0x5400000))
(global $XSCR5    i32 (i32.const 0x5400100))
(global $XTAB5    i32 (i32.const 0x5400400))
(global $XCON5    i32 (i32.const 0x5401000))
(global $XMAP5    i32 (i32.const 0x5402000))
(global $XWORK5   i32 (i32.const 0x5410000))

;; the grown function's regions (briefs/GROWN.md B2); the map and the work stand past the looks (briefs/JOINED.md B1)
(global $YW5      i32 (i32.const 0x54A0000))
(global $YTAB5    i32 (i32.const 0x54A0100))
(global $YSCR5    i32 (i32.const 0x54A0580))
(global $YCON5    i32 (i32.const 0x54A0800))
(global $YMAP5    i32 (i32.const 0x6410000))
(global $YWORK5   i32 (i32.const 0x6470000))

;; the third water's regions (briefs/THIRD.md B1); the map and the work stand past the looks (briefs/JOINED.md B1)
(global $ZW5      i32 (i32.const 0x56B0000))
(global $ZROW5    i32 (i32.const 0x56B0040))
(global $ZTAB5    i32 (i32.const 0x56B0100))
(global $ZCON5    i32 (i32.const 0x56B0800))
(global $ZSCR5    i32 (i32.const 0x56B0C00))
(global $ZMAP5    i32 (i32.const 0x67A0000))
(global $ZWORK5   i32 (i32.const 0x6810000))
(global $ZMOL5    i32 (i32.const 0x57B0000))
(global $ZDIF5    i32 (i32.const 0x5880000))
(global $ZPAIR5   i32 (i32.const 0x58C0000))
(global $ZNEAR5   i32 (i32.const 0x5EF0000))

;; the looks' regions and the list's (briefs/LOOKS.md B1)
(global $OW5      i32 (i32.const 0x6330000))
(global $OPUSH5   i32 (i32.const 0x6340000))
(global $OTAB5    i32 (i32.const 0x6390000))
(global $OHEAD5   i32 (i32.const 0x5453800))
(global $OROWS5   i32 (i32.const 0x5453840))
(global $OFROM5   i32 (i32.const 0x5454EC8))
(global $OLIST5   i32 (i32.const 0x545D5C8))

;; the joined law's regions (briefs/JOINED.md B1)
(global $JW5      i32 (i32.const 0x63D0000))
(global $JHEAD5   i32 (i32.const 0x63D0040))
(global $JROW5    i32 (i32.const 0x63D00C0))
(global $JPASS5   i32 (i32.const 0x63D0200))
(global $SEAT5    i32 (i32.const 0x63D1000))
(global $JGRID5   i32 (i32.const 0x63E2000))
(global $JPHI5    i32 (i32.const 0x63EA000))
(global $JTAB5    i32 (i32.const 0x63F2000))
