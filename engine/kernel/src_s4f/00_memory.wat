;; 00_memory.wat of the module of the triples' own pull on the field's answer, kernel_s4f.wasm --
;; engine/kernel/briefs/OWN.md B1 (brief 42, S4f). Hand-written. The module is this fragment; the fragments of the
;; arms' shared answer as build_s4s.sh stages them, unchanged but for this one, two names (build_s4f.sh) and three
;; records; the new 9z_own4.wat (the field's pull in four parts, the own pull) and 9m_own4.wat (its record as data).
;;
;; The fine law's pages end at 0x13C20000. Twelve pages stand above them, 5,058 to 5,069:
;;
;;   RNUM4     0x13C20000, 78,984 bytes: the record of the pulls' numbers, bohr and hartree (9r_pulls4.wat lists it)
;;   RSUM4     0x13C34000, 33,440 bytes: the three parts' numbers in one, the even targets and the odd ones
;;   RWRK4     0x13C3D000, 20,480 bytes: the work of one row's pulls and answers
;;   RLEF4     0x13C42000, 9,728 bytes: what the forming tells of the kinds 4 to 22, 64 f64 a kind
;;   MNUM4     0x13C90000, 133,528 bytes: the record of the summed pull (9s_summed4.wat lists it)
;;   MWRK4     0x13CB1000, 40,960 bytes: the work of one own pull and one answer on twenty states
;;   TNUM4     0x13CC0000, 208 bytes: the record of the shared answer (9t_shared4.wat lists it)
;;   TWRK4     0x13CC1000, 5,616 bytes: the work of a state, a molecule's said words, the lists of the line
;;   NNUM4     0x13CD0000, 1,928 bytes: the record of the field's constants and numbers (9z_own4.wat lists it)
;;   NWRK4     0x13CD1000, 3,608 bytes: the work of one triple's field
;;
;; 5,070 pages end at 0x13CE0000. No boot and no init clears a word of the regions above. The fine law's first lines
;; follow as they stand.
;;
;; 00_memory.wat of the fine law's module, kernel_s5s.wasm -- engine/kernel/briefs/FINE.md B1 (brief 31, S5s).
;; Hand-written. The module is this fragment; the whole answer's fragments as build_s5u.sh stages them, unchanged but
;; for those that src_s5s/ holds a fork of (99_water5.wat, 9p_poly5.wat, 9g_whole5.wat, 9h_answer5.wat, 9w_seat5.wat);
;; and the new 9i_fine5.wat (what a molecule gathers of contacts, the squares, the loop), 9k_field5.wat (the field's
;; slopes and the four sources), 9o_turn5.wat (the turnings and the finer pull), 9l_law7.wat (the law's laying),
;; 9e_form5.wat (the forming) and 9n_numbers5.wat (the formed numbers as data).
;;
;; The whole answer's pages end at 0xAF60000. Two thousand two hundred and fifty-two pages stand above them, 2,806 to
;; 5,057:
;;
;;   SNUM5     0xAF60000, 25,376 bytes: the record of the formed numbers, bohr and hartree: the head of 128 bytes @0;
;;             C @128 and D @11600, four whole squares each, 28, 20, 15 and 5 to a side; the contacts' 204 numbers
;;             @23072, the turnings' 76 @24704, the sources' 4 @25312, the finer pull's 3 @25344; the digest @25368
;;   SW5       0xAF67000, 1,024 bytes: the words of law 7 (9l_law7.wat lists them)
;;   STAB5     0xAF67400, 2,048 bytes: the contacts' table under law 7, YTAB5's form with three blocks
;;   STURN5    0xAF67C00, 2,048 bytes: the turnings' numbers, the finer pull's, and their work (9o_turn5.wat)
;;   SQ5       0xAF68400, 22,944 bytes: the squares that the pass reads: C @0 and C less D @11472
;;   SROOM5    0xAF70000, 589,824 bytes: the work of one gathering molecule (9i, 9k)
;;   SF5       0xB000000, 1,440 x 1,280 bytes: what a molecule gathers, a set 640 bytes on
;;   SG5       0xB1D0000, 1,440 x 1,280 bytes: its slope, the same form
;;   SLIST5    0xB3A0000, 1,440 x 2,048 bytes: the partners of a molecule, both ways
;;   SSPIN5    0xB670000, 1,440 x 32 bytes: a molecule's turning
;;   SROW5     0xB67B400, 1,441 x 8 bytes: the rows' counts
;;   SPHI5     0xB680000, 26,214,400 bytes: what a pair holds
;;   SROWS5    0xCFA0000, 2,048 x 256 bytes: the room of rows that a host hands over
;;   SFOLD5    0xD020000, 46,137,344 bytes: the ten folds' sums of squares (9e)
;;   SWORK5    0xFC20000, 67,108,864 bytes: the forming's work (9e)
;;
;; LBANK5 grows by record 7, 320 bytes @2272, to 2,592 bytes; its next region starts @3840. No boot and no init clears
;; a word of the regions above. The whole answer's first lines follow as they stand.
;;
;; 00_memory.wat of the whole answer's module, kernel_s5u.wasm -- engine/kernel/briefs/WHOLE.md B1 (brief 26, S5u).
;; Hand-written. The module is this fragment; the joined law's fragments as build_s5j.sh stages them, unchanged
;; but for those that src_s5u/ holds a fork of; and the new 9g_whole5.wat (the sites, the fields, the waves, the
;; pushes), 9h_answer5.wat (the answer, the near third, the far third) and 9f_fit5u.wat (the fits and the doubt),
;; with the maps 9r_map5u.wat and 9u_map5u.wat.
;;
;; The joined law's pages end at 0x68F0000. One thousand one hundred and twenty-seven pages stand above them, 1,679
;; to 2,805. In bytes:
;;
;;   WU5       0x68F0000, 1,024 bytes: the words of law 6, part 2
;;   UTAB5     0x68F0400, 4,096 bytes: C, part 3
;;   UPASS5    0x68F1400, 8,192 bytes: a pass's constants in two lanes: 9g's from 0, 9h's from 4,096
;;   UCON5     0x68F3400, 12,288 bytes: what u_const reads and the digests of u_fit (9f)
;;   UFAR5     0x68F6400, 65,584 bytes: the far third's table: 4,099 rows of value and slope (9h lays it, u_law calls)
;;   UPOS5     0x6910000, 1,440 x 96 bytes: O, H1, H2 in bohr: a site is 32 bytes, x y z 0.0
;;   USITE5    0x6931C00, 1,440 x 96 bytes: the charges' places: the seat, H1, H2
;;   UAXIS5    0x6953800, 1,440 x 96 bytes: the axes x, y, z
;;   UFW5      0x6975400, 1,440 x 96 bytes: the whole field at the three sites, waves in it
;;   UFN5      0x6997000, 1,440 x 96 bytes: the near field at the three sites
;;   UPW5      0x69B8C00, 1,440 x 96 bytes: P of the whole field, times its weight wf
;;   UPN5      0x69DA800, 1,440 x 96 bytes: P of the near field, times its weight
;;   USLOPE5   0x69FC400, 1,440 x 96 bytes: the FORCE gathered on the seat, H1, H2
;;   UTURN5    0x6A1E000, 1,440 x 96 bytes: the SLOPE gathered on the axes x, y, z
;;   UATOM5    0x6A3FC00, 1,440 x 96 bytes: the FORCE gathered on O, H1, H2 (contacts)
;;   UDIP5     0x6A61800, 6 x 1,440 x 32 bytes: m: array 3k + o, set k, order o = 0, 1, 2; x y z 0.0 a molecule
;;   UBENT5    0x6AA5000, 4 x 1,440 x 32 bytes: G: array 2k + o, o = 0, 1
;;   UGATH5    0x6AD2000, 1,440 x 640 bytes: what a molecule gathers: v, 40 f64 @0; its slope C v, 40 f64 @320 (9h)
;;   UHEAD5    0x6BB3000, 64 bytes: the head of the pass's own list (9g)
;;   UROWS5    0x6BB3040, 1,441 x 4 bytes: its rows (9g)
;;   UFROM5    0x6BB4700, 1,440 x 24 bytes: where the oxygens stood when it was laid (9g)
;;   ULIST5    0x6BBCE00, 460,800 bytes: its entries, 160 a molecule (9g)
;;   ULOOK5    0x6C2D600, 3,686,400 bytes: the partners of the present look, 2,560 a molecule in the mean (9g)
;;   UPACK5    0x6FB1600, 99,840 bytes: one molecule's partners' sites in lanes, 320 partners at the most (9g)
;;   UPROW5    0x6FC9C00, 1,441 x 4 bytes: the address of the first row of molecule i in $UPAIR5; word n is the end
;;   UNROW5    0x6FCB2C0, 1,441 x 4 bytes: the same of $UNEAR5
;;   UNEAR5    0x7360000, 23,040 x 288 bytes: the pairs with a contact, 16 a molecule
;;   UPHI5     0x79C0000, 23,040 x 640 bytes: 9h's own: what the two of a pair gather from each other
;;   UWAVE5    0x87D0000, 2,048 x 160 bytes: the waves, a row the two of +v and -v
;;   UPHASE5   0x8820000, 6,635,520 bytes: a site's phases along x, y, z (9g)
;;   UWORKW5   0x8E74000, 974,848 bytes: the waves' work (9g)
;;   UNB5      0x8F62000, 1,440 x 64 bytes: the far third's work on one molecule's partners (9h)
;;   YMAP5     0x8F80000, 128 + 4,096 x 176 bytes: the pairs' map, moved; every law's
;;   YWORK5    0x9040000, 6,815,744 bytes: the pairs' fits' work, moved and wider
;;   ZMAP5     0x96C0000, 128 + 3,072 x 256 bytes: the triples' map, moved; every law's
;;   ZWORK5    0x9790000, 1,805,984 bytes: z_fit's work, moved
;;   UWORK5    0x9950000, 10,485,760 bytes: u_fit's work: 3,072 lines of 248 f64 is 6,094,848; four squares of 248 x
;;             248 are 1,968,128
;;   UDOUBT5   0xA350000, 1,572,864 bytes: the doubt: the inverse the fit leaves, 248 x 248 f64 @0; the watched slopes
;;             from @0x80000
;;   UPAIR5    0xA4D0000, 115,200 x 96 bytes: the seats' pairs, 80 a molecule
;;
;; 2,806 pages end at 0xAF60000. YMAP5, YWORK5, ZMAP5 and ZWORK5 keep their names and have new places here: no text of
;; this module reads the old ones, and the places and sizes that the lines below give them are the older modules'.
;; LBANK5 grows by record 6, 320 bytes @1952, to 2,272 bytes. No boot and no init clears a word of the regions above.
;;
;; The joined law's first lines follow as they stand.
;;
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

(memory (export "memory") 5070 5070)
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

;; the grown function's regions (briefs/GROWN.md B2); the map and the work stand past the joined law
;; (briefs/WHOLE.md B1)
(global $YW5      i32 (i32.const 0x54A0000))
(global $YTAB5    i32 (i32.const 0x54A0100))
(global $YSCR5    i32 (i32.const 0x54A0580))
(global $YCON5    i32 (i32.const 0x54A0800))
(global $YMAP5    i32 (i32.const 0x8F80000))
(global $YWORK5   i32 (i32.const 0x9040000))

;; the third water's regions (briefs/THIRD.md B1); the map and the work stand past the joined law (briefs/WHOLE.md B1)
(global $ZW5      i32 (i32.const 0x56B0000))
(global $ZROW5    i32 (i32.const 0x56B0040))
(global $ZTAB5    i32 (i32.const 0x56B0100))
(global $ZCON5    i32 (i32.const 0x56B0800))
(global $ZSCR5    i32 (i32.const 0x56B0C00))
(global $ZMAP5    i32 (i32.const 0x96C0000))
(global $ZWORK5   i32 (i32.const 0x9790000))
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

;; the whole answer's regions (briefs/WHOLE.md B1)
(global $WU5      i32 (i32.const 0x68F0000))
(global $UTAB5    i32 (i32.const 0x68F0400))
(global $UPASS5   i32 (i32.const 0x68F1400))
(global $UCON5    i32 (i32.const 0x68F3400))
(global $UFAR5    i32 (i32.const 0x68F6400))
(global $UPOS5    i32 (i32.const 0x6910000))
(global $USITE5   i32 (i32.const 0x6931C00))
(global $UAXIS5   i32 (i32.const 0x6953800))
(global $UFW5     i32 (i32.const 0x6975400))
(global $UFN5     i32 (i32.const 0x6997000))
(global $UPW5     i32 (i32.const 0x69B8C00))
(global $UPN5     i32 (i32.const 0x69DA800))
(global $USLOPE5  i32 (i32.const 0x69FC400))
(global $UTURN5   i32 (i32.const 0x6A1E000))
(global $UATOM5   i32 (i32.const 0x6A3FC00))
(global $UDIP5    i32 (i32.const 0x6A61800))
(global $UBENT5   i32 (i32.const 0x6AA5000))
(global $UGATH5   i32 (i32.const 0x6AD2000))
(global $UHEAD5   i32 (i32.const 0x6BB3000))
(global $UROWS5   i32 (i32.const 0x6BB3040))
(global $UFROM5   i32 (i32.const 0x6BB4700))
(global $ULIST5   i32 (i32.const 0x6BBCE00))
(global $ULOOK5   i32 (i32.const 0x6C2D600))
(global $UPACK5   i32 (i32.const 0x6FB1600))
(global $UPROW5   i32 (i32.const 0x6FC9C00))
(global $UNROW5   i32 (i32.const 0x6FCB2C0))
(global $UPAIR5   i32 (i32.const 0xA4D0000))
(global $UNEAR5   i32 (i32.const 0x7360000))
(global $UPHI5    i32 (i32.const 0x79C0000))
(global $UWAVE5   i32 (i32.const 0x87D0000))
(global $UPHASE5  i32 (i32.const 0x8820000))
(global $UWORKW5  i32 (i32.const 0x8E74000))
(global $UNB5     i32 (i32.const 0x8F62000))
(global $UWORK5   i32 (i32.const 0x9950000))
(global $UDOUBT5  i32 (i32.const 0xA350000))
;; the fine law's regions (briefs/FINE.md B1)
(global $SNUM5    i32 (i32.const 0xAF60000))
(global $SW5      i32 (i32.const 0xAF67000))
(global $STAB5    i32 (i32.const 0xAF67400))
(global $STURN5   i32 (i32.const 0xAF67C00))
(global $SQ5      i32 (i32.const 0xAF68400))
(global $SROOM5   i32 (i32.const 0xAF70000))
(global $SF5      i32 (i32.const 0xB000000))
(global $SG5      i32 (i32.const 0xB1D0000))
(global $SLIST5   i32 (i32.const 0xB3A0000))
(global $SSPIN5   i32 (i32.const 0xB670000))
(global $SROW5    i32 (i32.const 0xB67B400))
(global $SPHI5    i32 (i32.const 0xB680000))
(global $SROWS5   i32 (i32.const 0xCFA0000))
(global $SFOLD5   i32 (i32.const 0xD020000))
(global $SWORK5   i32 (i32.const 0xFC20000))

;; the regions of the arms' pulls (briefs/PULLS.md B1)
(global $RNUM4    i32 (i32.const 0x13C20000))
(global $RSUM4    i32 (i32.const 0x13C34000))
(global $RWRK4    i32 (i32.const 0x13C3D000))
(global $RLEF4    i32 (i32.const 0x13C42000))

;; the regions of the summed pull (briefs/SUMMED.md B1)
(global $MNUM4    i32 (i32.const 0x13C90000))
(global $MWRK4    i32 (i32.const 0x13CB1000))

;; the regions of the arms' shared answer (briefs/SHARED.md B1)
(global $TNUM4    i32 (i32.const 0x13CC0000))
(global $TWRK4    i32 (i32.const 0x13CC1000))

;; the regions of the field's own answer (briefs/OWN.md B1)
(global $NNUM4    i32 (i32.const 0x13CD0000))
(global $NWRK4    i32 (i32.const 0x13CD1000))
