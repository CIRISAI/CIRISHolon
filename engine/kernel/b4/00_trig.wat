;; 00_trig.wat -- the transcendentals of tiers B4 and B5 in kernel mode (BARRINGTON4_AMEND1.md, BARRINGTON5_AMEND1.md).
;; Twin: engine/crates/holon-kernel-ref/src/bk_trig.rs. Copied unchanged from the certified kernel:
;;   L1's constants (src/b1_table_l1.wat), $l1_sincos and $l1_wrap (src/b0_loop1.wat), S0's $atan (src/30_coarse.wat),
;;   S4's $a_exp (src/97_atom4.wat) with its table EXP4 (src/98_table4.wat), here at 0x1000 (2,112 bytes).
;; Written here: $bk_atan2 (SPEC_L2 section 1, y >= +0), $bk_acos, $bk_log2 (msun e_log2.c with k_log.h k_log1p),
;;   $bk_sincos ($l1_wrap first where |x| >= 64). The tier's own memory leaves [0x1000, 0x2000) to this fragment.

(global $L1_INVPIO2 f64 (f64.const 0x1.45f306dc9c883p-1)) ;; 6.36619772367581382433e-01 bits 0x3fe45f306dc9c883
(global $L1_PIO2_1 f64 (f64.const 0x1.921fb54400000p0)) ;; 1.57079632673412561417e+00 bits 0x3ff921fb54400000
(global $L1_PIO2_1T f64 (f64.const 0x1.0b4611a626331p-34)) ;; 6.07710050650619224932e-11 bits 0x3dd0b4611a626331
(global $L1_S1 f64 (f64.const -0x1.5555555555549p-3)) ;; -1.66666666666666324348e-01 bits 0xbfc5555555555549
(global $L1_S2 f64 (f64.const 0x1.111111110f8a6p-7)) ;; 8.33333333332248946124e-03 bits 0x3f8111111110f8a6
(global $L1_S3 f64 (f64.const -0x1.a01a019c161d5p-13)) ;; -1.98412698298579493134e-04 bits 0xbf2a01a019c161d5
(global $L1_S4 f64 (f64.const 0x1.71de357b1fe7dp-19)) ;; 2.75573137070700676789e-06 bits 0x3ec71de357b1fe7d
(global $L1_S5 f64 (f64.const -0x1.ae5e68a2b9cebp-26)) ;; -2.50507602534068634195e-08 bits 0xbe5ae5e68a2b9ceb
(global $L1_S6 f64 (f64.const 0x1.5d93a5acfd57cp-33)) ;; 1.58969099521155010221e-10 bits 0x3de5d93a5acfd57c
(global $L1_C1 f64 (f64.const 0x1.555555555554cp-5)) ;; 4.16666666666666019037e-02 bits 0x3fa555555555554c
(global $L1_C2 f64 (f64.const -0x1.6c16c16c15177p-10)) ;; -1.38888888888741095749e-03 bits 0xbf56c16c16c15177
(global $L1_C3 f64 (f64.const 0x1.a01a019cb1590p-16)) ;; 2.48015872894767294178e-05 bits 0x3efa01a019cb1590
(global $L1_C4 f64 (f64.const -0x1.27e4f809c52adp-22)) ;; -2.75573143513906633035e-07 bits 0xbe927e4f809c52ad
(global $L1_C5 f64 (f64.const 0x1.1ee9ebdb4b1c4p-29)) ;; 2.08757232129817482790e-09 bits 0x3e21ee9ebdb4b1c4
(global $L1_C6 f64 (f64.const -0x1.8fae9be8838d4p-37)) ;; -1.13596475577881948265e-11 bits 0xbda8fae9be8838d4
(global $L1_PI f64 (f64.const 0x1.921fb54442d18p1)) ;; 3.141592653589793 bits 0x400921fb54442d18
(global $L1_TWO_PI f64 (f64.const 0x1.921fb54442d18p2)) ;; 6.283185307179586 bits 0x401921fb54442d18
(global $L1_INV_TWO_PI f64 (f64.const 0x1.45f306dc9c883p-3)) ;; 0.15915494309189535 bits 0x3fc45f306dc9c883
(global $EXP4 i32 (i32.const 0x1000))
(data (i32.const 0x1000) "\fe\82\2b\65\47\15\67\40\00\00\fa\fe\42\2e\76\3f\3a\3b\9e\bc\9a\f7\0c\3d\00\00\00\00\00\00\e0\3f\55\55\55\55\55\55\c5\3f\55\55\55\55\55\55\a5\3f\11\11\11\11\11\11\81\3f\00\00\00\00\00\00\00\00\00\00\00\00\00\00\f0\3f\00\00\00\00\00\00\00\00\35\33\fb\a9\3d\16\f0\3f\b8\cd\b8\9a\29\61\9b\3c\61\80\77\3e\9a\2c\f0\3f\58\08\5b\53\83\90\71\bc\85\7f\6e\e8\15\43\f0\3f\6c\c9\77\19\1c\a3\90\bc\74\85\15\d3\b0\59\f0\3f\6b\b4\75\a4\e2\73\8d\3c\de\f6\dd\29\6b\70\f0\3f\20\3c\b1\e2\df\91\8c\bc\c8\9b\75\18\45\87\f0\3f\24\85\b2\4b\be\86\61\3c\83\f3\c6\ca\3e\9e\f0\3f\3b\61\31\18\78\48\91\3c\0f\89\f9\6c\58\b5\f0\3f\10\61\dc\4a\2e\a6\98\3c\f7\47\72\2b\92\cc\f0\3f\78\4f\e2\16\dc\1e\90\3c\a2\d1\d3\32\ec\e3\f0\3f\20\7c\c5\27\17\3a\40\3c\1b\d3\fe\af\66\fb\f0\3f\40\bd\4e\c4\ed\9b\6b\bc\51\5b\12\d0\01\13\f1\3f\32\9b\44\39\10\c5\96\bc\cc\31\6c\c0\bd\2a\f1\3f\28\a5\6c\b3\14\b5\51\bc\e0\2d\a9\ae\9a\42\f1\3f\94\36\f1\9a\bf\2f\93\bc\51\8e\a5\c8\98\5a\f1\3f\20\ab\ee\b9\6a\40\82\3c\7b\51\7d\3c\b8\72\f1\3f\60\8a\d7\b9\41\90\81\bc\ea\8d\8c\38\f9\8a\f1\3f\60\0f\97\d1\23\10\91\bc\75\cb\6f\eb\5b\a3\f1\3f\fc\68\49\7b\4c\5b\8e\3c\d4\5c\04\84\e0\bb\f1\3f\fa\f5\2e\35\86\53\99\bc\aa\b9\68\31\87\d4\f1\3f\4b\64\a2\00\6e\01\9e\3c\1d\d9\fc\22\50\ed\f1\3f\7d\b7\7b\02\98\df\91\bc\d6\8c\62\88\3b\06\f2\3f\b6\84\4a\81\75\c7\8d\3c\96\dc\7d\91\49\1f\f2\3f\10\a6\94\94\7e\a9\82\3c\38\62\75\6e\7a\38\f2\3f\84\05\c7\b6\7e\b0\99\3c\3f\a6\b2\4f\ce\51\f2\3f\ca\f4\f4\be\55\c1\8a\3c\dd\7c\e2\65\45\6b\f2\3f\fe\e9\40\99\33\bd\82\3c\81\63\f5\e1\df\84\f2\3f\6a\0d\3f\8c\3a\4c\9a\bc\e1\de\1f\f5\9d\9e\f2\3f\7c\12\ad\af\e8\12\86\3c\90\d9\da\d0\7f\b8\f2\3f\e0\17\38\d6\dc\0a\41\bc\0b\03\e4\a6\85\d2\f2\3f\ec\41\db\54\47\02\90\3c\56\2f\3e\a9\af\ec\f2\3f\e2\23\d5\45\0f\ca\71\3c\15\b7\31\0a\fe\06\f3\3f\14\83\31\d2\6a\f4\86\3c\31\d8\4c\fc\70\21\f3\3f\ac\04\18\8e\e7\9c\8a\3c\ff\16\64\b2\08\3c\f3\3f\c0\59\36\84\21\27\93\3c\f1\9f\92\5f\c5\56\f3\3f\f3\45\4e\5c\ee\5c\8b\bc\cb\a9\3a\37\a7\71\f3\3f\c6\ea\42\bf\ea\3a\96\bc\66\d8\05\6d\ae\8c\f3\3f\a0\04\99\3c\8d\95\9e\bc\f7\9f\e5\34\db\a7\f3\3f\6a\f5\61\d6\36\e4\75\bc\e5\a8\13\c3\2d\c3\f3\3f\a4\29\5d\37\f8\ff\9e\bc\22\34\12\4c\a6\de\f3\3f\fc\9e\f0\11\09\da\8a\3c\1c\80\ac\04\45\fa\f3\3f\d4\f9\56\f9\23\d0\97\bc\2a\2e\f7\21\0a\16\f4\3f\68\90\30\1c\69\f3\5e\bc\97\a8\50\d9\f5\31\f4\3f\54\79\5f\e3\dd\c7\81\bc\2d\89\61\60\08\4e\f4\3f\30\85\ef\04\7a\9b\48\3c\57\00\1d\ed\41\6a\f4\3f\9c\8a\64\d1\4b\94\9c\3c\d0\3c\c1\b5\a2\86\f4\3f\8a\63\90\b6\a3\c1\73\3c\de\d3\d7\f0\2a\a3\f4\3f\7d\be\d1\f3\62\cb\99\3c\27\2a\36\d5\da\bf\f4\3f\7e\43\ec\af\97\43\7d\3c\0d\dd\fd\99\b2\dc\f4\3f\5c\78\6a\bc\db\ec\98\3c\a7\2c\9d\76\b2\f9\f4\3f\ba\57\59\d2\09\b3\94\bc\42\66\cf\a2\da\16\f5\3f\98\93\bd\69\85\76\8f\bc\82\4f\9d\56\2b\34\f5\3f\54\3c\b1\1d\be\7a\80\bc\0f\92\5d\ca\a4\51\f5\3f\42\e5\ed\ef\9c\68\8d\bc\da\27\b5\36\47\6f\f5\3f\dc\93\1d\01\2c\bb\99\3c\fd\c7\97\d4\12\8d\f5\3f\48\1e\9a\5b\e1\95\82\3c\29\54\48\dd\07\ab\f5\3f\dc\47\46\05\4c\32\96\3c\b7\46\59\8a\26\c9\f5\3f\00\93\69\81\1b\4b\3c\3c\48\21\ad\15\6f\e7\f5\3f\8f\e6\80\30\f9\a6\9b\3c\09\dc\76\b9\e1\05\f6\3f\14\de\56\9b\42\e2\93\bc\85\55\3a\b0\7e\24\f6\3f\64\b4\40\7e\c1\83\93\bc\20\c3\cc\34\46\43\f6\3f\c7\88\9d\75\3c\48\8c\bc\25\22\55\82\38\62\f6\3f\fc\1b\59\87\09\b6\9b\bc\73\a9\4c\d4\55\81\f6\3f\28\40\f7\44\ae\38\60\3c\cd\3b\7f\66\9e\a0\f6\3f\1c\64\b2\13\34\dd\9b\bc\bf\da\0b\75\12\c0\f6\3f\20\0a\ff\67\56\89\72\bc\2f\1a\65\3c\b2\df\f6\3f\d0\86\3c\68\3a\be\6b\bc\84\94\51\f9\7d\ff\f6\3f\80\0e\86\25\0f\3c\88\bc\74\5f\ec\e8\75\1f\f7\3f\1a\7a\88\86\47\6e\81\bc\74\81\a5\48\9a\3f\f7\3f\fc\d4\65\6c\d9\a8\90\bc\c9\67\42\56\eb\5f\f7\3f\92\6d\31\57\59\24\90\bc\3f\5d\de\4f\69\80\f7\3f\70\16\02\0a\b8\66\98\3c\87\01\eb\73\14\a1\f7\3f\a6\98\04\ee\77\15\84\bc\32\c1\30\01\ed\c1\f7\3f\1c\4e\16\d1\4c\12\9f\3c\62\4e\cf\36\f3\e2\f7\3f\98\7a\15\ba\02\5d\70\3c\12\1a\3e\54\27\04\f8\3f\e4\96\6d\62\86\7c\92\bc\13\ce\4c\99\89\25\f8\3f\90\32\15\d4\1d\4c\9d\bc\ad\c7\23\46\1a\47\f8\3f\62\cd\41\a3\84\d6\88\bc\ed\92\44\9b\d9\68\f8\3f\6e\f6\d4\9b\f8\c6\9f\bc\99\66\8a\d9\c7\8a\f8\3f\88\b5\7c\f3\c2\94\99\3c\db\a0\2a\42\e5\ac\f8\3f\74\4b\86\56\f1\e9\96\3c\8c\44\b5\16\32\cf\f8\3f\70\e2\e9\32\5e\d5\70\bc\36\77\15\99\ae\f1\f8\3f\0e\98\e3\a2\13\cc\85\3c\c6\ff\91\0b\5b\14\f9\3f\d0\24\58\2e\79\d6\9d\bc\e5\c5\cd\b0\37\37\f9\3f\10\7c\b5\81\c7\5f\67\bc\0f\52\c8\cb\44\5a\f9\3f\e0\ee\a5\96\7c\4b\76\bc\50\4e\de\9f\82\7d\f9\3f\77\85\1b\7c\5b\18\9d\bc\ba\07\ca\70\f1\a0\f9\3f\d8\e5\ce\91\bd\73\91\bc\90\f0\a3\82\91\c4\f9\3f\24\f4\71\b0\46\7c\7c\3c\23\23\e3\19\63\e8\f9\3f\e4\4d\e6\78\ca\24\78\3c\65\e5\5d\7b\66\0c\fa\3f\d6\d4\1c\5d\49\59\93\bc\33\2d\4a\ec\9b\30\fa\3f\08\37\dc\7d\5c\30\96\3c\5d\25\3e\b2\03\55\fa\3f\82\41\8d\db\6e\2f\9d\bc\58\b3\30\13\9e\79\fa\3f\28\64\c5\ca\7e\cb\9b\3c\bf\fd\79\55\6b\9e\fa\3f\96\fd\f7\0e\c9\fa\90\3c\7a\f3\d3\bf\6b\c3\fa\3f\04\6c\e7\ca\34\92\8f\bc\ad\d3\5a\99\9f\e8\fa\3f\e8\cc\5d\34\cd\a1\97\3c\66\b6\8d\29\07\0e\fb\3f\be\e3\80\4c\f5\de\9b\bc\fb\15\4f\b8\a2\33\fb\3f\a8\d3\84\30\5e\80\62\bc\3a\59\e5\8d\72\59\fb\3f\78\6d\ba\bb\df\71\9c\bc\47\5e\fb\f2\76\7f\fb\3f\80\aa\54\7e\4f\58\75\bc\4a\06\a1\30\b0\a5\fb\3f\c0\28\54\0e\d3\fc\9e\bc\d2\c1\4b\90\1e\cc\fb\3f\68\9f\2d\7a\d0\3d\82\3c\09\1e\d7\5b\c2\f2\fb\3f\00\9c\6b\3f\ca\fd\9e\bc\9c\52\85\dd\9b\19\fc\3f\c6\49\50\89\65\10\81\3c\7a\d0\ff\5f\ab\40\fc\3f\80\c6\83\e0\37\45\9b\3c\4b\d1\57\2e\f1\67\fc\3f\24\3d\48\ff\4d\88\92\3c\b5\e7\06\94\6d\8f\fc\3f\28\5e\80\48\bc\ac\71\3c\69\90\ef\dc\20\b7\fc\3f\c8\4b\e9\d1\cb\03\75\3c\fa\c3\5d\55\0b\df\fc\3f\70\9c\82\53\3b\d8\8d\bc\7c\89\07\4a\2d\07\fd\3f\1c\7a\79\43\37\bc\9c\bc\f2\89\0d\08\87\2f\fd\3f\f6\84\9d\71\7b\48\9d\bc\87\a4\fb\dc\18\58\fd\3f\08\38\5b\d7\02\ed\82\3c\98\83\c9\16\e3\80\fd\3f\62\df\ed\8b\c1\1e\91\bc\85\32\db\03\e6\a9\fd\3f\b8\b5\6d\69\00\23\9c\3c\60\b4\01\f3\21\d3\fd\3f\4c\19\f0\78\57\da\92\3c\5f\9b\7b\33\97\fc\fd\3f\d0\4a\18\4f\cd\a5\91\bc\29\a1\f5\14\46\26\fe\3f\0c\14\7a\81\27\b6\97\bc\f6\3f\8b\e7\2e\50\fe\3f\b0\cd\a9\80\89\9e\83\3c\83\4c\c7\fb\51\7a\fe\3f\74\8e\0c\ca\22\d5\92\3c\da\90\a4\a2\af\a4\fe\3f\02\28\9c\17\23\9c\9e\bc\f1\67\8e\2d\48\cf\fe\3f\f8\ac\11\b4\f3\93\9c\bc\27\5a\61\ee\1b\fa\fe\3f\46\b7\a4\86\f4\c7\9d\3c\97\ba\6b\37\2b\25\ff\3f\dc\8e\0d\bf\a5\a1\93\3c\40\45\6e\5b\76\50\ff\3f\24\a2\d8\2d\e1\d3\99\3c\14\be\9c\ad\fd\7b\ff\3f\6e\34\06\d0\12\bb\9d\bc\d8\90\9e\81\c1\a7\ff\3f\58\94\a5\f3\53\48\87\3c\f1\71\8f\2b\c2\d3\ff\3f\f0\7e\65\96\74\eb\62\3c")

;; ---- copied unchanged: src/b0_loop1.wat, SPEC_L1 section 1
(func $l1_sincos (param $x f64) (result f64 f64)
  (local $n f64) (local $r f64) (local $w f64) (local $y0 f64) (local $y1 f64)
  (local $z f64) (local $v f64) (local $q f64) (local $ks f64) (local $kc f64)
  (local $ww f64) (local $hz f64) (local $w1 f64) (local $m i32)
  (if (i32.eqz (f64.lt (f64.abs (local.get $x)) (f64.const 64.0))) (then (unreachable)))
  (local.set $n (f64.nearest (f64.mul (local.get $x) (global.get $L1_INVPIO2))))
  (local.set $r (f64.sub (local.get $x) (f64.mul (local.get $n) (global.get $L1_PIO2_1))))
  (local.set $w (f64.mul (local.get $n) (global.get $L1_PIO2_1T)))
  (local.set $y0 (f64.sub (local.get $r) (local.get $w)))
  (local.set $y1 (f64.sub (f64.sub (local.get $r) (local.get $y0)) (local.get $w)))
  (local.set $z (f64.mul (local.get $y0) (local.get $y0)))
  ;; ks: v = z y0; q = S2 + z (S3 + z (S4 + z (S5 + z S6)))
  (local.set $v (f64.mul (local.get $z) (local.get $y0)))
  (local.set $q
    (f64.add (global.get $L1_S2)
      (f64.mul (local.get $z)
        (f64.add (global.get $L1_S3)
          (f64.mul (local.get $z)
            (f64.add (global.get $L1_S4)
              (f64.mul (local.get $z)
                (f64.add (global.get $L1_S5) (f64.mul (local.get $z) (global.get $L1_S6))))))))))
  ;; ks = y0 - ((z (0.5 y1 - v q) - y1) - v S1)
  (local.set $ks
    (f64.sub (local.get $y0)
      (f64.sub
        (f64.sub
          (f64.mul (local.get $z)
            (f64.sub (f64.mul (f64.const 0.5) (local.get $y1)) (f64.mul (local.get $v) (local.get $q))))
          (local.get $y1))
        (f64.mul (local.get $v) (global.get $L1_S1)))))
  ;; kc: ww = z z; q = z (C1 + z (C2 + z C3)) + (ww ww) (C4 + z (C5 + z C6))
  (local.set $ww (f64.mul (local.get $z) (local.get $z)))
  (local.set $q
    (f64.add
      (f64.mul (local.get $z)
        (f64.add (global.get $L1_C1)
          (f64.mul (local.get $z)
            (f64.add (global.get $L1_C2) (f64.mul (local.get $z) (global.get $L1_C3))))))
      (f64.mul (f64.mul (local.get $ww) (local.get $ww))
        (f64.add (global.get $L1_C4)
          (f64.mul (local.get $z)
            (f64.add (global.get $L1_C5) (f64.mul (local.get $z) (global.get $L1_C6))))))))
  (local.set $hz (f64.mul (f64.const 0.5) (local.get $z)))
  (local.set $w1 (f64.sub (f64.const 1.0) (local.get $hz)))
  ;; kc = w1 + (((1 - w1) - hz) + (z q - y0 y1))
  (local.set $kc
    (f64.add (local.get $w1)
      (f64.add
        (f64.sub (f64.sub (f64.const 1.0) (local.get $w1)) (local.get $hz))
        (f64.sub (f64.mul (local.get $z) (local.get $q)) (f64.mul (local.get $y0) (local.get $y1))))))
  (local.set $m (i32.wrap_i64 (i64.and (i64.trunc_f64_s (local.get $n)) (i64.const 3))))
  ;; m = 0: (ks, kc); 1: (kc, -ks); 2: (-ks, -kc); 3: (-kc, ks)
  (block $m3
    (block $m2
      (block $m1
        (block $m0
          (br_table $m0 $m1 $m2 $m3 (local.get $m)))
        (return (local.get $ks) (local.get $kc)))
      (return (local.get $kc) (f64.neg (local.get $ks))))
    (return (f64.neg (local.get $ks)) (f64.neg (local.get $kc))))
  (f64.neg (local.get $kc))
  (local.get $ks))

(func $l1_wrap (param $x f64) (result f64)
  (f64.sub (local.get $x)
    (f64.mul (global.get $L1_TWO_PI)
      (f64.floor (f64.mul (f64.add (local.get $x) (global.get $L1_PI)) (global.get $L1_INV_TWO_PI))))))

;; ---- copied unchanged: src/30_coarse.wat
;; fdlibm s_atan.c. Branches on |x| against 2^66, 2^-29, 7/16, 11/16, 19/16, 39/16.
(func $atan (param $x f64) (result f64)
  (local $ax f64) (local $xx f64) (local $z f64) (local $w f64)
  (local $s1 f64) (local $s2 f64) (local $hi f64) (local $lo f64)
  (local $id i32) (local $neg i32) (local $r f64)
  (local.set $ax (f64.abs (local.get $x)))
  (local.set $neg (f64.lt (local.get $x) (f64.const 0)))
  ;; huge: |x| >= 2^66 -> atanhi[3] + atanlo[3], signed
  (if (f64.ge (local.get $ax) (f64.const 0x1p66))
    (then
      (local.set $r (f64.add
        (f64.reinterpret_i64 (i64.const 0x3FF921FB54442D18))     ;; atanhi[3]
        (f64.reinterpret_i64 (i64.const 0x3C91A62633145C07))))   ;; atanlo[3]
      (if (local.get $neg) (then (local.set $r (f64.neg (local.get $r)))))
      (return (local.get $r))))
  (local.set $xx (local.get $x))
  (if (f64.lt (local.get $ax) (f64.const 0.4375))
    (then
      ;; tiny: |x| < 2^-29 -> x
      (if (f64.lt (local.get $ax) (f64.const 0x1p-29))
        (then (return (local.get $x))))
      (local.set $id (i32.const -1)))
    (else
      (if (f64.lt (local.get $ax) (f64.const 1.1875))
        (then
          (if (f64.lt (local.get $ax) (f64.const 0.6875))
            (then
              (local.set $id (i32.const 0))
              ;; (2.0*ax - 1.0) / (2.0 + ax)
              (local.set $xx (f64.div
                (f64.sub (f64.mul (f64.const 2) (local.get $ax)) (f64.const 1))
                (f64.add (f64.const 2) (local.get $ax)))))
            (else
              (local.set $id (i32.const 1))
              ;; (ax - 1.0) / (ax + 1.0)
              (local.set $xx (f64.div
                (f64.sub (local.get $ax) (f64.const 1))
                (f64.add (local.get $ax) (f64.const 1)))))))
        (else
          (if (f64.lt (local.get $ax) (f64.const 2.4375))
            (then
              (local.set $id (i32.const 2))
              ;; (ax - 1.5) / (1.0 + 1.5*ax)
              (local.set $xx (f64.div
                (f64.sub (local.get $ax) (f64.const 1.5))
                (f64.add (f64.const 1) (f64.mul (f64.const 1.5) (local.get $ax))))))
            (else
              (local.set $id (i32.const 3))
              ;; -1.0 / ax
              (local.set $xx (f64.div (f64.const -1) (local.get $ax)))))))))
  (local.set $z (f64.mul (local.get $xx) (local.get $xx)))
  (local.set $w (f64.mul (local.get $z) (local.get $z)))
  ;; s1 = z*(aT0 + w*(aT2 + w*(aT4 + w*(aT6 + w*(aT8 + w*aT10)))))
  (local.set $s1 (f64.mul (local.get $z)
    (f64.add (f64.reinterpret_i64 (i64.const 0x3FD555555555550D))            ;; aT0
    (f64.mul (local.get $w)
    (f64.add (f64.reinterpret_i64 (i64.const 0x3FC24924920083FF))            ;; aT2
    (f64.mul (local.get $w)
    (f64.add (f64.reinterpret_i64 (i64.const 0x3FB745CDC54C206E))            ;; aT4
    (f64.mul (local.get $w)
    (f64.add (f64.reinterpret_i64 (i64.const 0x3FB10D66A0D03D51))            ;; aT6
    (f64.mul (local.get $w)
    (f64.add (f64.reinterpret_i64 (i64.const 0x3FA97B4B24760DEB))            ;; aT8
    (f64.mul (local.get $w)
             (f64.reinterpret_i64 (i64.const 0x3F90AD3AE322DA11)))))))))))))) ;; aT10
  ;; s2 = w*(aT1 + w*(aT3 + w*(aT5 + w*(aT7 + w*aT9))))
  (local.set $s2 (f64.mul (local.get $w)
    (f64.add (f64.reinterpret_i64 (i64.const 0xBFC999999998EBC4))            ;; aT1
    (f64.mul (local.get $w)
    (f64.add (f64.reinterpret_i64 (i64.const 0xBFBC71C6FE231671))            ;; aT3
    (f64.mul (local.get $w)
    (f64.add (f64.reinterpret_i64 (i64.const 0xBFB3B0F2AF749A6D))            ;; aT5
    (f64.mul (local.get $w)
    (f64.add (f64.reinterpret_i64 (i64.const 0xBFADDE2D52DEFD9A))            ;; aT7
    (f64.mul (local.get $w)
             (f64.reinterpret_i64 (i64.const 0xBFA2B4442C6A6C2F))))))))))))     ;; aT9
  ;; id < 0: x - x*(s1+s2)
  (if (i32.lt_s (local.get $id) (i32.const 0))
    (then
      (return (f64.sub (local.get $xx)
        (f64.mul (local.get $xx) (f64.add (local.get $s1) (local.get $s2)))))))
  ;; atanhi[id], atanlo[id]
  (if (i32.eq (local.get $id) (i32.const 0))
    (then
      (local.set $hi (f64.reinterpret_i64 (i64.const 0x3FDDAC670561BB4F)))
      (local.set $lo (f64.reinterpret_i64 (i64.const 0x3C7A2B7F222F65E2)))))
  (if (i32.eq (local.get $id) (i32.const 1))
    (then
      (local.set $hi (f64.reinterpret_i64 (i64.const 0x3FE921FB54442D18)))
      (local.set $lo (f64.reinterpret_i64 (i64.const 0x3C81A62633145C07)))))
  (if (i32.eq (local.get $id) (i32.const 2))
    (then
      (local.set $hi (f64.reinterpret_i64 (i64.const 0x3FEF730BD281F69B)))
      (local.set $lo (f64.reinterpret_i64 (i64.const 0x3C7007887AF0CBBD)))))
  (if (i32.eq (local.get $id) (i32.const 3))
    (then
      (local.set $hi (f64.reinterpret_i64 (i64.const 0x3FF921FB54442D18)))
      (local.set $lo (f64.reinterpret_i64 (i64.const 0x3C91A62633145C07)))))
  ;; r = hi - ((xx*(s1+s2) - lo) - xx)
  (local.set $r (f64.sub (local.get $hi)
    (f64.sub
      (f64.sub (f64.mul (local.get $xx) (f64.add (local.get $s1) (local.get $s2))) (local.get $lo))
      (local.get $xx))))
  (if (local.get $neg) (then (local.set $r (f64.neg (local.get $r)))))
  (local.get $r))

;; ---- copied unchanged: src/97_atom4.wat, SPEC_S4 section 3 (export name dropped)
(func $a_exp (param $x f64) (result f64)
  (local $kd f64) (local $ki i64) (local $r f64) (local $p f64) (local $j i32) (local $e i64)
  (local $row i32) (local $t f64) (local $y f64)
  (if (f64.le (local.get $x) (f64.const -708.0)) (then (return (f64.const 0.0))))
  (if (f64.gt (local.get $x) (f64.const 709.0)) (then (unreachable)))
  (local.set $kd (f64.nearest (f64.mul (local.get $x) (f64.load (global.get $EXP4)))))
  (local.set $ki (i64.trunc_f64_s (local.get $kd)))
  (local.set $r
    (f64.sub
      (f64.sub (local.get $x) (f64.mul (local.get $kd) (f64.load offset=8 (global.get $EXP4))))
      (f64.mul (local.get $kd) (f64.load offset=16 (global.get $EXP4)))))
  (local.set $j (i32.wrap_i64 (i64.and (local.get $ki) (i64.const 127))))
  (local.set $e (i64.shr_s (local.get $ki) (i64.const 7)))
  ;; p = r + (r*r) * (C2 + r*(C3 + r*(C4 + r*C5)))
  (local.set $p
    (f64.add (local.get $r)
      (f64.mul (f64.mul (local.get $r) (local.get $r))
        (f64.add (f64.load offset=24 (global.get $EXP4))
          (f64.mul (local.get $r)
            (f64.add (f64.load offset=32 (global.get $EXP4))
              (f64.mul (local.get $r)
                (f64.add (f64.load offset=40 (global.get $EXP4))
                  (f64.mul (local.get $r) (f64.load offset=48 (global.get $EXP4)))))))))))
  (local.set $row
    (i32.add (global.get $EXP4) (i32.add (i32.const 64) (i32.shl (local.get $j) (i32.const 4)))))
  (local.set $t (f64.load (local.get $row)))
  ;; y = T + ((T*p) + Tlo)
  (local.set $y
    (f64.add (local.get $t)
      (f64.add (f64.mul (local.get $t) (local.get $p)) (f64.load offset=8 (local.get $row)))))
  (f64.mul (local.get $y)
    (f64.reinterpret_i64
      (i64.shl (i64.add (local.get $e) (i64.const 1023)) (i64.const 52)))))

;; ---- written here (twin: bk_trig.rs)

;; (sin x, cos x): L1's l1_sincos, after L1's wrap where |x| >= 64
(func $bk_sincos (param $x f64) (result f64 f64)
  (if (result f64 f64) (f64.lt (f64.abs (local.get $x)) (f64.const 64.0))
    (then (call $l1_sincos (local.get $x)))
    (else (call $l1_sincos (call $l1_wrap (local.get $x))))))

(func $bk_sin (export "bk_sin") (param $x f64) (result f64)
  (call $bk_sincos (local.get $x))
  (drop))

(func $bk_cos (export "bk_cos") (param $x f64) (result f64)
  (local $c f64)
  (call $bk_sincos (local.get $x))
  (local.set $c)
  (drop)
  (local.get $c))

(func $bk_atan (export "bk_atan") (param $x f64) (result f64)
  (call $atan (local.get $x)))

(func $bk_exp (export "bk_exp") (param $x f64) (result f64)
  (call $a_exp (local.get $x)))

;; atan2(y, x) for y >= +0, SPEC_L2 section 1
(func $bk_atan2 (param $y f64) (param $x f64) (result f64)
  (local $k i32) (local $z f64)
  (if (f64.eq (local.get $y) (f64.const 0))
    (then
      (if (i32.or (f64.gt (local.get $x) (f64.const 0))
                  (i32.and (f64.eq (local.get $x) (f64.const 0))
                           (i64.ge_s (i64.reinterpret_f64 (local.get $x)) (i64.const 0))))
        (then (return (f64.const 0))))
      (return (f64.reinterpret_i64 (i64.const 0x400921FB54442D18)))))
  (if (f64.eq (local.get $x) (f64.const 0))
    (then (return (f64.reinterpret_i64 (i64.const 0x3FF921FB54442D18)))))
  (local.set $k
    (i32.shr_s
      (i32.sub
        (i32.and (i32.wrap_i64 (i64.shr_u (i64.reinterpret_f64 (local.get $y)) (i64.const 32))) (i32.const 0x7fffffff))
        (i32.and (i32.wrap_i64 (i64.shr_u (i64.reinterpret_f64 (local.get $x)) (i64.const 32))) (i32.const 0x7fffffff)))
      (i32.const 20)))
  (if (i32.gt_s (local.get $k) (i32.const 60))
    (then
      (local.set $z (f64.add (f64.reinterpret_i64 (i64.const 0x3FF921FB54442D18))
                             (f64.mul (f64.const 0.5) (f64.const 1.2246467991473532e-16)))))
    (else
      (if (i32.and (f64.lt (local.get $x) (f64.const 0)) (i32.lt_s (local.get $k) (i32.const -60)))
        (then (local.set $z (f64.const 0)))
        (else (local.set $z (call $atan (f64.abs (f64.div (local.get $y) (local.get $x)))))))))
  (if (result f64) (f64.gt (local.get $x) (f64.const 0))
    (then (local.get $z))
    (else
      (f64.sub (f64.reinterpret_i64 (i64.const 0x400921FB54442D18))
               (f64.sub (local.get $z) (f64.const 1.2246467991473532e-16))))))

;; acos x = atan2(sqrt((1 - x) * (1 + x)), x)
(func $bk_acos (export "bk_acos") (param $x f64) (result f64)
  (call $bk_atan2
    (f64.sqrt (f64.mul (f64.sub (f64.const 1) (local.get $x)) (f64.add (f64.const 1) (local.get $x))))
    (local.get $x)))

;; msun k_log.h k_log1p
(func $bk_klog1p (param $f f64) (result f64)
  (local $s f64) (local $z f64) (local $w f64) (local $t1 f64) (local $t2 f64)
  (local.set $s (f64.div (local.get $f) (f64.add (f64.const 2) (local.get $f))))
  (local.set $z (f64.mul (local.get $s) (local.get $s)))
  (local.set $w (f64.mul (local.get $z) (local.get $z)))
  (local.set $t1
    (f64.mul (local.get $w)
      (f64.add (f64.reinterpret_i64 (i64.const 0x3FD999999997FA04))
        (f64.mul (local.get $w)
          (f64.add (f64.reinterpret_i64 (i64.const 0x3FCC71C51D8E78AF))
            (f64.mul (local.get $w) (f64.reinterpret_i64 (i64.const 0x3FC39A09D078C69F))))))))
  (local.set $t2
    (f64.mul (local.get $z)
      (f64.add (f64.reinterpret_i64 (i64.const 0x3FE5555555555593))
        (f64.mul (local.get $w)
          (f64.add (f64.reinterpret_i64 (i64.const 0x3FD2492494229359))
            (f64.mul (local.get $w)
              (f64.add (f64.reinterpret_i64 (i64.const 0x3FC7466496CB03DE))
                (f64.mul (local.get $w) (f64.reinterpret_i64 (i64.const 0x3FC2F112DF3E5244))))))))))
  (f64.mul (local.get $s)
    (f64.add (f64.mul (f64.mul (f64.const 0.5) (local.get $f)) (local.get $f))
             (f64.add (local.get $t2) (local.get $t1)))))

;; msun e_log2.c __ieee754_log2
(func $bk_log2 (export "bk_log2") (param $x f64) (result f64)
  (local $hx i32) (local $lx i32) (local $k i32) (local $i i32)
  (local $y f64) (local $f f64) (local $hfsq f64) (local $r f64) (local $hi f64) (local $lo f64)
  (local $vhi f64) (local $vlo f64) (local $w f64)
  (local.set $hx (i32.wrap_i64 (i64.shr_u (i64.reinterpret_f64 (local.get $x)) (i64.const 32))))
  (local.set $lx (i32.wrap_i64 (i64.reinterpret_f64 (local.get $x))))
  (if (i32.lt_s (local.get $hx) (i32.const 0x00100000))
    (then
      (if (i32.eqz (i32.or (i32.and (local.get $hx) (i32.const 0x7fffffff)) (local.get $lx)))
        (then (return (f64.const -inf))))
      (if (i32.lt_s (local.get $hx) (i32.const 0)) (then (return (f64.const nan))))
      (local.set $k (i32.sub (local.get $k) (i32.const 54)))
      (local.set $x (f64.mul (local.get $x) (f64.const 1.8014398509481984e16)))
      (local.set $hx (i32.wrap_i64 (i64.shr_u (i64.reinterpret_f64 (local.get $x)) (i64.const 32))))))
  (if (i32.ge_s (local.get $hx) (i32.const 0x7ff00000))
    (then (return (f64.add (local.get $x) (local.get $x)))))
  (if (i32.and (i32.eq (local.get $hx) (i32.const 0x3ff00000)) (i32.eqz (local.get $lx)))
    (then (return (f64.const 0))))
  (local.set $k (i32.add (local.get $k) (i32.sub (i32.shr_s (local.get $hx) (i32.const 20)) (i32.const 1023))))
  (local.set $hx (i32.and (local.get $hx) (i32.const 0x000fffff)))
  (local.set $i (i32.and (i32.add (local.get $hx) (i32.const 0x95f64)) (i32.const 0x00100000)))
  ;; SET_HIGH_WORD(x, hx | (i ^ 0x3ff00000))
  (local.set $x
    (f64.reinterpret_i64
      (i64.or
        (i64.shl (i64.extend_i32_u (i32.or (local.get $hx) (i32.xor (local.get $i) (i32.const 0x3ff00000))))
                 (i64.const 32))
        (i64.and (i64.reinterpret_f64 (local.get $x)) (i64.const 0xffffffff)))))
  (local.set $k (i32.add (local.get $k) (i32.shr_s (local.get $i) (i32.const 20))))
  (local.set $y (f64.convert_i32_s (local.get $k)))
  (local.set $f (f64.sub (local.get $x) (f64.const 1)))
  (local.set $hfsq (f64.mul (f64.mul (f64.const 0.5) (local.get $f)) (local.get $f)))
  (local.set $r (call $bk_klog1p (local.get $f)))
  (local.set $hi
    (f64.reinterpret_i64
      (i64.and (i64.reinterpret_f64 (f64.sub (local.get $f) (local.get $hfsq))) (i64.const 0xffffffff00000000))))
  (local.set $lo (f64.add (f64.sub (f64.sub (local.get $f) (local.get $hi)) (local.get $hfsq)) (local.get $r)))
  (local.set $vhi (f64.mul (local.get $hi) (f64.reinterpret_i64 (i64.const 0x3ff7154765200000))))
  (local.set $vlo
    (f64.add
      (f64.mul (f64.add (local.get $lo) (local.get $hi)) (f64.reinterpret_i64 (i64.const 0x3de705fc2eefa200)))
      (f64.mul (local.get $lo) (f64.reinterpret_i64 (i64.const 0x3ff7154765200000)))))
  (local.set $w (f64.add (local.get $y) (local.get $vhi)))
  (local.set $vlo (f64.add (local.get $vlo) (f64.add (f64.sub (local.get $y) (local.get $w)) (local.get $vhi))))
  (f64.add (local.get $vlo) (local.get $w)))
