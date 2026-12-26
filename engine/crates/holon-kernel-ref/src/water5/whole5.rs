//! The whole liquid's answer (`engine/kernel/briefs/WHOLE.md`, brief 26, B4 to B8 and B11), on the Mirror: law 6's
//! pass but for the contacts' function and the far pull, which S5j's own pass makes. A child of `water5`, as law 5's
//! seat is. `src_s5u/9g_whole5.wat` and `src_s5u/9h_answer5.wat` are this file typed by hand, operation for
//! operation. The fits, the record and `u_law` are `fit5u.rs`'s, whose table a [`Form`] holds.
//!
//! Lengths are in bohr, energies in hartree, charges in e. `((a b) + c)` names the order. A sum starts at +0.0 and
//! takes its terms in the order named. Two lanes are one v128 of two f64, `(even, odd)`; "the lanes' sum" is lane 0
//! plus lane 1. `a.b` is `((ax bx) + (ay by)) + (az bz)`. "Push" is minus the slope of the energy. Between two
//! numbers that are +0.0 or -0.0 no sum here can tell: a term known to be 0 can be left out by the text.
//!
//! **1. The words** (`$WU5`). `RC`, `R1`, `kmax`; the small cloud's `rs`; the far third's `b` and `C9`; `q`, `w0 = d
//! / ((2 arm) cos)`, the arm, the half angle's sine and cosine, the bending `al` along x, y, z; `p0` the unit of
//! energy, `p1` bohr an angstrom. `Q = (-(2 q), q, q)`. `L = side p1`, `ext = ext5 p1`. The mask `off`: 256 the near
//! third, 1,024 the far third, 4,096 the waves, 8,192 the second round. A look is `(wn, wf)`. `whole` is `wf` not 0;
//! `near` is not `whole`, or `wn` not `wf`. Set 0 is the whole field's where `whole`, else the near one's, its weight
//! `W0 = wf` or `wn`; set 1 stands where `whole` and `near` both do, and is the near field's with `W1 = wn - wf`.
//! Where `wn` and `wf` are both 0 nothing is made.
//!
//! **2. The sites.** Molecule by molecule: `O`, `H1`, `H2` are `R5 p1`, word by word. `v = 1 - (2 w0)`, `X0 = ((v O)
//! + (w0 H1)) + (w0 H2)`, `X1 = H1`, `X2 = H2`. `kx = 1 / ((2 arm) sin)`, `kz = 1 / ((2 arm) cos)`, `x = kx (H1 -
//! H2)`, `z = kz ((H1 + H2) - (2 O))`, `y = z cross x`, `y0 = (z1 x2) - (z2 x1)` and so on round.
//!
//! **3. The clouds.** `cloud(R)`: `i1 = 1 / R`, `i2 = i1 i1`, `i3 = i2 i1`, `i5 = i3 i2`, `i7 = i5 i2`, `u = r2 i2`,
//!
//! ```text
//! b1 = i3 (4.375 - (u (5.25 - (u 1.875))))        b2 = i5 (10.5 - (u 7.5))        b3 = 15 i7
//! p = i1 (2.1875 - (u (2.1875 - (u (1.3125 - (u 0.3125))))))
//! ```
//!
//! `near(r2)`: under `rs rs` the cloud of `rs`; else `g = 1 / r2`, `h = sqrt(g)`, `p = h`, `b1 = g h`, `b2 = (3 b1)
//! g`, `b3 = (5 b2) g`.
//!
//! **4. A look's pairs.** `reach = R + (2 ext)`, `R = RC` where `whole` and else `R1`. For `i` rising, every `j > i`
//! rising with `R2 < reach reach`: `D = O_j - O_i`, `t = -(L nearest(D / L))` on x and y and 0 on z, `D = D + t`, `R2
//! = D.D`. The partners of `i` are packed: partner `k`'s site `s'` (0 the seat, 1, 2) is column `c = 3k + s'`, at
//! `X_j[s'] + t`, its charge `Q_c = Q[s']`. An odd count of columns takes one more, at 1e9 on each axis with the
//! charge 0.0. The separation of site `s` of `i` and column `c` is `d = X_i[s] - x_c`, `r2 = d.d`. The nine site
//! pairs of two molecules so take four lanes and a half.
//!
//! *Fields.* For `i`; for `s` = 0, 1, 2; for `c` by twos. Where `whole`: `h = near.b1 - cloud(RC).b1`, 0.0 unless `r2
//! < RC RC`; `acc = acc + ((Q_c h) d)` in lanes; `f_c = f_c - ((Q[s] h) d)`; `ue = ue + (Q_c (near.p -
//! cloud(RC).p))`, the bracket 0.0 likewise. Where `near`: the same with `R1`, an `acc` and an `f` of its own, no
//! energy. `acc` and `ue` start for each `s`, `f` for each `i`. After the columns `F_i[s] = F_i[s] +` the lanes' sum
//! of `acc`, `U = U + (Q[s]` the lanes' sum of `ue)`. After the three `s`: `F_j[s'] = F_j[s'] + f_c`, `c` rising.
//! `Fw` is the whole's, `Fn` the near's.
//!
//! *The seats' pairs*, in this order, those with `r2 < end end`, `end = RC` where `whole` and else `R1`: `d` and `r2`
//! of `s` = 0 and the partner's column of its seat; for each cloud that the look has `b1`, `b2`, `b3`, `near`'s less
//! the cloud's, all three 0.0 unless `r2` is under its square.
//!
//! *The pairs with a contact*, in this order, those with `R2 < 100`: a contact under 8 bohr is inside that for an arm
//! under 2. `R = sqrt(R2)`, `u = D (1 / R)`, from `i`'s oxygen to `j`'s. For each hydrogen `H` of `i`, `x = (H - O_j)
//! - t`, and of `j`, `x = (H - O_i) + t`: `l = sqrt(x.x)`, `il = 1 / l`, the line `x il`. The switch from `a` is `T =
//! min(max((r - a) 0.5, 0), 1)`, `k = T T`, `sw = 1 - ((k T) ((10 - (15 T)) + (6 k)))`, `dsw = (-15 k) ((1 - T) (1 -
//! T))`. A contact: `a` = 6, `e = exp(-l)`, `s = sw e`, `ds = (dsw - sw) e`. The oxygens: `a` = 8, `m = R - 5`; `e =
//! exp(-(1.4 m))`, `h = sw e`, `dh = (dsw - (1.4 sw)) e`; `e = exp(-m)`, `w = sw e`, `dw = (dsw - sw) e`. `exp` is
//! S4's `$a_exp` (`atom4::exp_k`), in lanes where the text has two. A contact at 8 bohr or past it has `s` 0.0, and
//! its lines are formed all the same.
//!
//! **5. The waves**, where `whole`, in `k_column`'s scene, without bit 4,096 and with `kmax` over 0. The waves +v and
//! -v go together. `span` the greatest less the least of the seats' z; `H = L (1.25 + (ceil((4 span) / L) / 4))`, `V
//! = (L L) H`, `b = 6.283185307179586 / L` on x and y and `/ H` on z, `m = trunc(kmax / b)`; an `m` over 31 stops the
//! pass.
//!
//! *Phases.* The sites stand in **slots**: `S = n + (n & 1)`, slot `(a S) + i` is site `a` of molecule `i`; the slot
//! past an odd `n` has places, charges and dipoles 0.0. Two slots next to each other are a lane pair, `3 S / 2` of
//! them, the seats' the first `S / 2`. For each axis `x = b X`, `k = nearest(x 0.6366197723675814)`, `r = (x - (k
//! P1)) - (k P2)`, `P1 = 1.5707963267341256`, `P2 = 6.077100506506192e-11`, `y = r r`,
//!
//! ```text
//! sn = r + ((r y) (S1 + (y (S2 + (y (S3 + (y (S4 + (y (S5 + (y S6)))))))))))
//! cn = (1 - (0.5 y)) + ((y y) (C1 + (y (C2 + (y (C3 + (y (C4 + (y (C5 + (y C6)))))))))))
//! ```
//!
//! with `S1` to `C6` those of `loop1::CONSTANTS`; the quarter `k & 3` gives (sine, cosine) = `(sn, cn)`, `(cn, -sn)`,
//! `(-sn, -cn)`, `(-cn, sn)`. The multiples: `c_0 = 1`, `s_0 = 0`, `c_p = (c_{p-1} c_1) - (s_{p-1} s_1)`, `s_p =
//! (s_{p-1} c_1) + (c_{p-1} s_1)`.
//!
//! *Rows and columns.* For `l` from 0 to `mx`, `u` from `-my` (0 where `l` is 0) to `my`: a column. In it, for `v`
//! from 0 (1 where `l` and `u` are 0) to `mz`: `k = (l bx, u by, v bz)`, `k2 = ((kx kx) + (ky ky)) + (kz kz)`; the
//! first `k2 > kmax kmax` ends the column; else a row, `x = sqrt(k2) RC`, `G = (o ((12.566370614359172 / V) / k2))
//! j(x)`, `o` = 1 where `v` is 0 or `l` and `u` are 0, else 2. A row counts `o` waves, one where `v` is 0, else two,
//! but one in the column of `l` = `u` = 0; past 2,048 waves the pass stops. `j(x) = 105 j3(x) / x^3`: with `y = x x`,
//! for `x < 1.5`, `s = 1` and for `D` = 368, 294, 228, 170, 120, 78, 44, 18: `s = 1 - ((y / D) s)`; else, `S` and `C`
//! the sine and cosine above, `i = 1 / x`, `ii = i i`,
//!
//! ```text
//! J = ((((15 ii) - 6) i) (S i)) - (((15 ii) - 1) (C i))        j = ((105 J) i) ii
//! ```
//!
//! *A column's phase* on a lane pair, `(cx, sx)` the multiple `l` along x, `(cy, sy)` the multiple `|u|` along y, `sy
//! = -sy` where `u < 0`: `cc = (cx cy) - (sx sy)`, `ss = (sx cy) + (cx sy)`. `(cz, sz)` is a row's, the multiple `v`
//! along z.
//!
//! *The four sums of a row.* Of the charges, lane pairs rising over all slots, `a = Q cc`, `b = Q ss`:
//!
//! ```text
//! A0 = A0 + (a cz)      A1 = A1 + (b sz)      A2 = A2 + (b cz)      A3 = A3 + (a sz)
//! ```
//!
//! each the lanes' sum at the end. Of dipoles `m`, over the slots they stand on: `t = (kx mx) + (ky my)`, `p1 = t
//! cc`, `p2 = t ss`, `p3 = mz cc`, `p4 = mz ss`; eight sums in lanes, `B0` of `p2 cz`, `B1` of `p3 sz`, `B2` of `p1
//! sz`, `B3` of `p4 cz`, `B4` of `p1 cz`, `B5` of `p4 sz`, `B6` of `p2 sz`, `B7` of `p3 cz`; and with their lanes'
//! sums
//!
//! ```text
//! A0 = -(B0 + (kz B1))      A1 = B2 + (kz B3)      A2 = B4 - (kz B5)      A3 = (kz B7) - B6
//! ```
//!
//! *The field of four sums* at a lane pair: with `g = 2 G`, for the rows of the column rising, the row's `a_k = g
//! A_k` and `c_k = (g kz) A_k`,
//!
//! ```text
//! P = P + ((cz a0) + (sz a3))        R = R + ((cz a2) + (sz a1))
//! M = M + ((sz c2) - (cz c1))        N = N + ((sz c0) - (cz c3))
//! h = (ss P) - (cc R)      fx = fx + (kx h)      fy = fy + (ky h)      fz = fz + ((ss M) + (cc N))
//! ```
//!
//! *The push of four sums on a dipole* `m` at a lane pair: the same four and, with `e_k = ((g kz) kz) A_k`, `P' = P'
//! + ((cz e0) + (sz e3))`, `R' = R' + ((cz e2) + (sz e1))`; `t` as above,
//!
//! ```text
//! h = (cc P) + (ss R)        k = (cc M) - (ss N)        e = (t h) + (mz k)
//! fx = fx + (kx e)      fy = fy + (ky e)      fz = fz + ((t k) + (mz ((cc P') + (ss R'))))
//! ```
//!
//! *The charges' waves*, column by column: their sums, `E = E + (G ((((A0 A0) + (A1 A1)) + (A2 A2)) + (A3 A3)))` row
//! by row, their field on every slot. Then `Mz` the sum over the lane pairs of `Q z`, its lanes' sum; `E = E +
//! (((6.283185307179586 / V) Mz) Mz)`; `fz = fz - ((12.566370614359172 / V) Mz)`.
//!
//! *A molecule's own clouds.* `up = arm cos`, `A = arm sin`, `B = up - ((2 w0) up)`, `sq = (A A) + (B B)`, `hh = (2
//! A) (2 A)`, `c1 = cloud(RC).b1(sq)`, `ch = cloud(RC).b1(hh)`, `ox = ((Q0 c1) A) + ((q ch) (2 A))`, `oz = (Q0 c1)
//! B`. Its energy is `own = (((0.5 ((Q0 Q0) + (2 (q q)))) p(0)) + ((2 (Q0 q)) p(sq))) + ((q q) p(hh))`, `p` the cloud
//! of `RC`'s. The waves' energy is `E - (n own)`. The field: site 0 `f - (oz z)`, site 1 `(f - (oz z)) - (ox x)`,
//! site 2 `(f - (oz z)) + (ox x)`, and `Fw = Fw +` that. On the axes a molecule's own field is a constant, so its
//! slope is a turning alone (part 6).
//!
//! **6. The answer**, set by set. `bend(v)`: `a_k = al_k (v.e_k)`, `((a_0 e_0) + (a_1 e_1)) + (a_2 e_2)`, `e` the
//! axes.
//!
//! *Rounds.* `m0 = bend(F_0)`; `G0 = T m0`; `m1 = bend(G0)`; `G1 = T m1`; `m2 = bend(G1)`. With bit 8,192 there is
//! one round: `m1` and so `G1` are 0.0, and `m2 = bend(G0)`. `T m`: `G` starts at 0.0, and over the seats' pairs, but
//! those whose `b1`, `b2` and `b3` of the set are all 0.0 (under the cut `b1` can round to 0.0 where `b2` does not):
//! `e = b2 (m_j.d)`, `h = b2 (m_i.d)`, `G_i = G_i + ((e d) - (b1 m_j))`, `G_j = G_j + ((h d) - (b1 m_i))`. For set 0
//! of a whole look with waves (`$u_dipoles`): `f` the field on the seats' slots of the four sums of `m`, column by
//! column; `M` the lanes' sum of `mz`; `f_z = f_z - ((12.566370614359172 / V) M)`; `G = G + (f + (own3 m))`, `own3 =
//! 4.375 i3` of `RC`. The sums of `m0` and of `m1` stay in the rows.
//!
//! *The bending's energy*, set 0 alone: `Eb = Eb - (0.5 (((F_0.m0) + (m0.G0)) + (m0.G1)))`, molecule by molecule.
//!
//! *The axes' slopes*, onto the turn `g_k` of axis `k`, with `h = G0 + G1`: `x = al_k (F_0.e_k)`, `y = al_k (h.e_k)`,
//! `z = al_k (G0.e_k)`, the last 0.0 with bit 8,192: `g_k = g_k - (W (((x (F_0 + h)) + (y F_0)) + (z G0)))`.
//!
//! *The numbers* stand at these places of 40, a place not named is 0.0. Given: this molecule's own hydrogens at the
//! other's oxygen, `s` the contact, `u` its line, `c = -(u.a)` with `a = (H - O) (1 / arm)` the giver's arm, `p =
//! u.z` with the taker's z, `y = -(u.y)` with the giver's. Taken: the other's hydrogens at this oxygen, `c` the same
//! with the giver's arm, `p = u.z`, `X = u.x`, `Y = u.y` with the taker's axes. `Sum` is hydrogen 1's and then
//! hydrogen 2's; `Dif` is 1's less 2's. The oxygens: `(x, y, z)` the line to the partner's oxygen on this molecule's
//! axes. `E_s` the field at site `s` on the axes.
//!
//! ```text
//! even @0     given Sum     0 s   1 s c   2 s p
//!             taken Sum     3 s   4 s c   5 s p   6 (s p) p   7 (s X) X   8 (s c) p
//!             the oxygen    9 h   10 w z   11 (w z) z   12 (w x) x
//!             the field     13 E0z   14 (E1z + E2z) - (2 E0z)   15 E1x - E2x
//! across @16  given Dif     16 s   17 s c   18 s p
//!             taken Sum     19 s X   20 (s X) p   21 (s X) c
//!             the oxygen    22 w x   23 (w x) z
//!             the field     24 E0x   25 (E1x + E2x) - (2 E0x)   26 E1z - E2z
//! out @28     taken Sum     28 s Y   30 (s Y) p   31 (s Y) c
//!             given Sum     29 s y
//!             the oxygen    32 w y   33 (w y) z
//!             the field     34 E0y   35 (E1y + E2y) - (2 E0y)
//! both @36    taken Sum     36 (s X) Y
//!             given Dif     37 s y
//!             the oxygen    38 (w x) y
//!             the field     39 E1y - E2y
//! ```
//!
//! With bit 256 there is no near third: no number, no slope of one, no own part. Else, before the first set, the
//! pairs with a contact in their order add what `i` gathers from `j` to `i`'s contact numbers and then `j`'s to
//! `j`'s. In a set a molecule's numbers are these with the set's field; `g_b` is the sum over `c` rising of `C_bc
//! v_c` within a kind; `Ec = Ec + (0.5 e)` in set 0 alone, `e` the lanes' sum over the places by twos of `v g`. `gc =
//! gc + (W g)` at the contacts' places. The slopes on the field, `K[s]` on the axes x, y, z:
//!
//! ```text
//! K[0] = (g24 - (2 g25), g34 - (2 g35), g13 - (2 g14))
//! K[1] = (g25 + g15, g35 + g39, g14 + g26)        K[2] = (g25 - g15, g35 - g39, g14 - g26)
//! T[s] = ((K[s]_0 x) + (K[s]_1 y)) + (K[s]_2 z)      g_k = g_k + (W (((K[0]_k F_0) + (K[1]_k F_1)) + (K[2]_k F_2)))
//! ```
//!
//! *The set's push on its field*: `P[0] = W (((m0 + m1) + m2) - T[0])`, `P[1] = -(W T[1])`, `P[2] = -(W T[2])`. For
//! set 0 of a whole look with waves, the own clouds' turning: `g_z = g_z + (oz ((P[0] + P[1]) + P[2]))`, `g_x = g_x +
//! (ox (P[1] - P[2]))`.
//!
//! *The seats' pushes on each other*, after the set's molecules, over the same pairs of seats, `u = m0 + m1`, `m =
//! m1`. For a pair of dipoles `(a, b)`: `p = a.d`, `r = b.d`, `t = (b2 (a.b)) - ((b3 p) r)`, `push(a, b) =
//! (b2 ((r a) + (p b))) + (t d)`. The force on seat `i` gains `W (push(u_i, u_j) - push(m_i, m_j))` and seat `j`'s
//! loses it.
//!
//! *A pair's own part*, with weight `wn`, after the sets, over the pairs with a contact, whatever the weights. For
//! the two ends `o`, `i` and then `j`: the contact numbers from the partner, and the field at its three sites of the
//! partner's three charges by `near.b1` alone: `f[s] = f[s] + ((Q[s'] b1) d)`, `s'` rising, `d` the separation of
//! site `s` less the partner's `s'`. `g_b` over `c` rising: every number for `b` a contact's, the contacts' alone for
//! `b` a field's. `Ec = Ec - (0.5 e)`, `e` as above, `i`'s and then `j`'s. The coefficients: `B_b = gc_b - (wn g_b)`,
//! `gc` the molecule's, for a contact's place; `B_b = -(wn g_b)` for a field's.
//!
//! *Slopes of a contact*, `i`'s two and then `j`'s two: `B` the giver's, `G` the taker's; `As = B0 + B16`, `Ac = B1 +
//! B17`, `Ap = B2 + B18`, `Ay = B29 + B37` for hydrogen 1, a difference in place of each sum for hydrogen 2. With
//! `c`, `p`, `X`, `Y`, `y` of the contact and `a`, `u`, `s`, `ds`, `il`:
//!
//! ```text
//! Tc = (((Ac + G4) + (G8 p)) + (G21 X)) + (G31 Y)
//! P1 = (((Ap + G5) + (G6 p)) + (G20 X)) + (G30 Y)          X1 = (G19 + (G7 X)) + (G36 Y)
//! T = (((((As + G3) + (c Tc)) + (p P1)) + (X X1)) + (G28 Y)) + (Ay y)
//! Tp = s ((P1 + (G6 p)) + (G8 c))            Tx = s (((X1 + (G7 X)) + (G20 p)) + (G21 c))
//! Ty = s (((G28 + (G30 p)) + (G31 c)) + (G36 X))        Tg = s Ay        Ta = s Tc
//! w = (((Tp z) + (Tx x)) + (Ty y')) - ((Ta a) + (Tg y"))
//! D = (((T ds) - ((u.w) il)) u) + (il w)            E = (Ta (1 / arm)) u
//! ```
//!
//! `x`, `y'`, `z` the taker's axes, `y"` the giver's. The push on the giver's hydrogen gains `E - D`, on its oxygen
//! `-E`, on the taker's oxygen `D`. The axes: the taker's `g_z` gains `Tp u`, `g_x` `Tx u`, `g_y` `Ty u`; the giver's
//! `g_y` loses `Tg u`.
//!
//! *Slopes of the oxygens' line*, `i`'s and then `j`'s, `u` from this oxygen to the partner's, `iR = 1 / R`:
//!
//! ```text
//! Z1 = ((B10 + (B11 z)) + (B23 x)) + (B33 y)        X1 = (B22 + (B12 x)) + (B38 y)
//! T = ((z Z1) + (x X1)) + (B32 y)
//! Tz = w (Z1 + (B11 z))        Tx = w ((X1 + (B12 x)) + (B23 z))        Ty = w ((B32 + (B33 z)) + (B38 x))
//! k = ((Tx x) + (Ty y)) + (Tz z)
//! D = ((((T dw) + (B9 dh)) - ((u.k) iR)) u) + (iR k)
//! ```
//!
//! This oxygen's push gains `D` and the partner's loses it; this molecule's `g_x` gains `Tx u`, `g_y` `Ty u`, `g_z`
//! `Tz u`.
//!
//! *Slopes of the own field*, `i`'s and then `j`'s: `K` and `T[s]` of `B` as above, `g_k = g_k + (((K[0]_k f[0]) +
//! (K[1]_k f[1])) + (K[2]_k f[2]))`; then for `s`, `s'` rising with `near`'s `b1`, `b2`: `x = Q[s'] ((b1 T[s]) - ((b2
//! (T[s].d)) d))`, the push on this molecule's site `s` loses `x` and on the partner's `s'` gains it.
//!
//! **7. Back.** The pairs and the columns of part 4, a column with `P_c = P_j[s']` of each set. For `i`, `s`, `c` by
//! twos, and for the whole's set and then the near's: `v = (Q_c P_i[s]) - (Q[s] P_c)`, `h1`, `h2` the near water's
//! `b1`, `b2` less the cloud's, 0.0 unless `r2` is under its square, `e = h2 (v.d)`, `g = (h1 v) - (e d)`. With both
//! sets `g` is the whole's plus the near's. `acc = acc + g`, `f_c = f_c - g`; after the columns the force on site `s`
//! of `i` gains the lanes' sum of `acc`; after the three `s` the partners' sites gain `f_c`.
//!
//! **8. The waves' push** (`$u_push`), where the pass has waves. Column by column: the four sums of the dipoles `P`
//! of set 0 over all slots, no row's; then on every slot `Q` times their field, `fx = fx + (Q (kx h))` with the
//! bracket formed first, and so for y and z; then the push of the charges' sums on the dipoles `P`; then on the
//! seats' slots the push of the sums of `m0` plus those of `m1` on the dipoles `wf (m0 + m1)`, and that of `m1`'s
//! sums on `-(wf m1)`. Then `Pz` the lanes' sum over all slots, `fz = fz - (((12.566370614359172 / V) Pz) Q)`. The
//! forces gain `f`, site by site. The own clouds' part is the turning of part 6.
//!
//! **9. The far third** (`$u_far`), where `whole`, without bit 1,024, with `C9` not 0. The table has `N` = 4,096
//! steps of `u = r2` to `cut` = 196, `st = 196 / 4096`: rows 0 to `N + 2` of the value `t_i` and the slope times the
//! step `s_i`, at `u = max(i st, 3)`: `r = sqrt(u)`, `r3 = u r`; `y = b r`, `D = exp(-y)`, `f = 1 - (D (1 + (y (1 +
//! ((y / 2) (1 + ((y / 3) (1 + ((y / 4) (1 + ((y / 5) (1 + (y / 6)))))))))))))`, `df = (b D) ((((y y) y) ((y y) y)) /
//! 720)`; `f = 1`, `df = 0` where `b` is 0; the switch from 12.1 to 14: `T = min(max((r - 12.1) / 1.9, 0), 1)`, `k =
//! T T`, `sw = 1 - ((k T) ((10 - (15 T)) + (6 k)))`, `ds = ((-30 k) ((1 - T) (1 - T))) / 1.9`; `t = (f sw) / r3`, `s
//! = (((((df sw) + (f ds)) - (((3 f) sw) / r)) / r3) / (2 r)) st`, and `s` is 0.0 for `i st < 3`.
//!
//! *The look*: at an `r2` of 196 or more the value and the slope are 0.0; else `x = r2 (4096 / 196)`, `i =
//! trunc(x)`, `t = x - i`, `(a, da)`, `(c, dc)` the rows `i` and `i + 1`, `p = ((3 (c - a)) - (2 da)) - dc`, `w = ((2
//! (a - c)) + da) + dc`, the value `a + (t (da + (t (p + (t w)))))`, the slope `(da + (t ((2 p) + ((3 t) w)))) (4096
//! / 196)`.
//!
//! *The triples.* For `i` rising: its partners from the seats' pairs of row `i`, those with `r2 < 196`, in their
//! order: `u = -d`, `r2`, its look `(ga, da)`, `ia = 1 / r2`. For `a` rising, for `b` from `a + 1` by twos in lanes,
//! a last odd one beside a partner at 1e9 on each axis whose look and `ia` are 0.0: `s = u_b - u_a`, `e = s.s`, its
//! look `(gb, db)`, `ie = 1 / e`; `A = r2_a`, `c = r2_b`,
//!
//! ```text
//! U = (A + c) - e        V = (A + e) - c        W = (e + c) - A        O = (U V) W        k3 = 0.375 ((ia ie) ic)
//! T = 1 + (k3 O)         ac = C9 (ga gc)        G = ac gb              E = E + (G T)        K = G k3
//! fa = 2 (((((C9 da) gc) gb) T) + (K ((((V W) + (U W)) - (U V)) - (O ia))))
//! fb = 2 (((ac db) T) + (K ((((U W) - (V W)) + (U V)) - (O ie))))
//! fc = 2 (((((C9 ga) dc) gb) T) + (K ((((V W) - (U W)) + (U V)) - (O ic))))
//! ```
//!
//! `f_i` gains `(fa u_a) + (fc u_b)`, `f_a` gains `(fb s) - (fa u_a)`, `f_b` loses `(fc u_b) + (fb s)`. `f_i`, `f_a`
//! and `E` are sums in lanes, `f_i` and the row's `E` from 0.0 for each `i` and `f_a`'s for each `a`, their lanes'
//! sums taken at the end of each. At the row's end the forces on the seats gain `wf f`, `i`'s first and then the
//! partners' in their order; the third's energy gains the row's.
//!
//! **10. Onto the sites** (`$u_spread`). `E_a = (wf Fw_a) + ((wn - wf) Fn_a)` with both sets, else `W0 F_a` of the
//! one. `T_a = f_a + (Q_a E_a)`, `f_a` the force on site `a`. `X = g_x + (g_y cross z)`, `Z = g_z + (x cross g_y)`,
//! `A` the push gathered on the atoms:
//!
//! ```text
//! O:  (A + ((2 kz) Z)) + (v T_0)
//! H1: (A - ((kz Z) + (kx X))) + ((w0 T_0) + T_1)        H2: (A - ((kz Z) - (kx X))) + ((w0 T_0) + T_2)
//! ```
//!
//! `F5 = F5 +` that times `(p0 p1)`, and the sizes `(|x| + |y|) + |z|` of what is added are summed site after site.
//!
//! **11. The pass.** Sites; fields and the lists; the charges' waves; the answer; back; the waves' push; the far
//! third; onto the sites. Its energy is `(((Ec + Eb) + E3) + Eq) p0`, `Eq = U +` the waves', 0.0 unless `whole`; the
//! words of the energies are written where `whole`. S5j's pass takes it after the sheets into `ep`, then the sizes
//! into `asum`.

use super::*;
use crate::atom4::exp_k;
use std::ops::{Add, Mul, Neg, Sub};

/// The mask's bits (part 1).
pub const COL_NEAR: i32 = 256;
pub const COL_FAR: i32 = 1024;
pub const COL_WAVES: i32 = 4096;
pub const COL_SECOND: i32 = 8192;
/// The pass's reaches as `u_law` lays them (bohr, bohr, one over bohr), and the small cloud's radius.
pub const RC: f64 = 18.0;
pub const R1: f64 = 14.0;
pub const KMAX: f64 = 0.36;
pub const RS: f64 = 3.8;
/// The far third's table: its steps, and the square of its cut.
pub const STEPS: usize = 4096;
const CUT2: f64 = 196.0;
const FAR_ON: f64 = 12.1;
const FAR_BAND: f64 = 1.9;
/// The most waves, and the most of a multiple.
pub const WAVES_MAX: i32 = 2048;
const MULT: usize = 31;
/// The numbers a molecule gathers: their places, the kinds' first places, how many they are, how many of them the
/// contacts', and where each kind's square stands in the words of `$UTAB5`.
pub const NUMS: usize = 40;
pub const KINDS: [Kind; 4] = [
    Kind { at: 0, n: 16, contacts: 13, square: 0, row: 16 },
    Kind { at: 16, n: 11, contacts: 8, square: 256, row: 12 },
    Kind { at: 28, n: 8, contacts: 6, square: 388, row: 8 },
    Kind { at: 36, n: 4, contacts: 3, square: 452, row: 4 },
];
pub const SQUARES: usize = 468;

/// A kind of number (part 6).
#[derive(Clone, Copy, Debug)]
pub struct Kind {
    pub at: usize,
    pub n: usize,
    pub contacts: usize,
    pub square: usize,
    pub row: usize,
}

type P3 = [f64; 3];
type Three = [P3; 3];
type Nums = [f64; NUMS];

// ------------------------------------------------------------------------------------------- two lanes

/// One v128 of two f64.
#[derive(Clone, Copy, Debug, Default)]
struct V(f64, f64);

impl Add for V {
    type Output = V;
    #[inline(always)]
    fn add(self, o: V) -> V {
        V(self.0 + o.0, self.1 + o.1)
    }
}
impl Sub for V {
    type Output = V;
    #[inline(always)]
    fn sub(self, o: V) -> V {
        V(self.0 - o.0, self.1 - o.1)
    }
}
impl Mul for V {
    type Output = V;
    #[inline(always)]
    fn mul(self, o: V) -> V {
        V(self.0 * o.0, self.1 * o.1)
    }
}
impl Neg for V {
    type Output = V;
    #[inline(always)]
    fn neg(self) -> V {
        V(-self.0, -self.1)
    }
}
impl V {
    #[inline(always)]
    fn of(x: f64) -> V {
        V(x, x)
    }
    #[inline(always)]
    fn sum(self) -> f64 {
        self.0 + self.1
    }
}
type V3 = [V; 3];

#[inline(always)]
fn cross(a: P3, b: P3) -> P3 {
    [(a[1] * b[2]) - (a[2] * b[1]), (a[2] * b[0]) - (a[0] * b[2]), (a[0] * b[1]) - (a[1] * b[0])]
}
#[inline(always)]
fn gain(a: &mut P3, b: P3) {
    for c in 0..3 {
        a[c] = a[c] + b[c];
    }
}
#[inline(always)]
fn lose(a: &mut P3, b: P3) {
    for c in 0..3 {
        a[c] = a[c] - b[c];
    }
}
#[inline(always)]
fn each(f: impl Fn(usize) -> f64) -> P3 {
    [f(0), f(1), f(2)]
}

// ------------------------------------------------------------------------------------------- the clouds (part 3)

/// A charge spread over a radius: the powers of one over it.
#[derive(Clone, Copy, Debug)]
pub struct Cloud {
    r2: f64,
    i1: f64,
    i2: f64,
    i3: f64,
    i5: f64,
    i7: f64,
}

impl Cloud {
    pub fn new(r: f64) -> Cloud {
        let i1 = 1.0 / r;
        let i2 = i1 * i1;
        let i3 = i2 * i1;
        let i5 = i3 * i2;
        Cloud { r2: r * r, i1, i2, i3, i5, i7: i5 * i2 }
    }
    #[inline(always)]
    pub fn b1(&self, r2: f64) -> f64 {
        let u = r2 * self.i2;
        self.i3 * (4.375 - (u * (5.25 - (u * 1.875))))
    }
    #[inline(always)]
    pub fn b2(&self, r2: f64) -> f64 {
        self.i5 * (10.5 - ((r2 * self.i2) * 7.5))
    }
    #[inline(always)]
    pub fn b3(&self) -> f64 {
        15.0 * self.i7
    }
    #[inline(always)]
    pub fn p(&self, r2: f64) -> f64 {
        let u = r2 * self.i2;
        self.i1 * (2.1875 - (u * (2.1875 - (u * (1.3125 - (u * 0.3125))))))
    }
}

/// A charge as a near water has it: `p`, `b1`, `b2`, `b3`.
#[inline(always)]
pub fn near(s: &Cloud, r2: f64) -> [f64; 4] {
    if r2 < s.r2 {
        return [s.p(r2), s.b1(r2), s.b2(r2), s.b3()];
    }
    let g = 1.0 / r2;
    let h = g.sqrt();
    let b1 = g * h;
    let b2 = (3.0 * b1) * g;
    [h, b1, b2, (5.0 * b2) * g]
}

/// The switch from `a`, two bohr wide: its value and its slope (part 4).
#[inline(always)]
fn switch(r: f64, a: f64) -> (f64, f64) {
    let t = ((r - a) * 0.5).max(0.0).min(1.0);
    let k = t * t;
    (1.0 - ((k * t) * ((10.0 - (15.0 * t)) + (6.0 * k))), (-15.0 * k) * ((1.0 - t) * (1.0 - t)))
}

/// The sine and the cosine (part 5).
pub fn turn(x: f64) -> (f64, f64) {
    let c = |i: usize| f64::from_bits(TURN[i]);
    let k = (x * 0.6366197723675814).round_ties_even();
    let r = (x - (k * 1.5707963267341256)) - (k * 6.077100506506192e-11);
    let y = r * r;
    let sn = r + ((r * y) * (c(0) + (y * (c(1) + (y * (c(2) + (y * (c(3) + (y * (c(4) + (y * c(5))))))))))));
    let cn = (1.0 - (0.5 * y))
        + ((y * y) * (c(6) + (y * (c(7) + (y * (c(8) + (y * (c(9) + (y * (c(10) + (y * c(11))))))))))));
    match (k as i64) & 3 {
        0 => (sn, cn),
        1 => (cn, -sn),
        2 => (-sn, -cn),
        _ => (-cn, sn),
    }
}

/// `S1` to `S6` and `C1` to `C6` of `loop1::CONSTANTS`, by their bits.
const TURN: [u64; 12] = [
    0xbfc5_5555_5555_5549,
    0x3f81_1111_1110_f8a6,
    0xbf2a_01a0_19c1_61d5,
    0x3ec7_1de3_57b1_fe7d,
    0xbe5a_e5e6_8a2b_9ceb,
    0x3de5_d93a_5acf_d57c,
    0x3fa5_5555_5555_554c,
    0xbf56_c16c_16c1_5177,
    0x3efa_01a0_19cb_1590,
    0xbe92_7e4f_809c_52ad,
    0x3e21_ee9e_bdb4_b1c4,
    0xbda8_fae9_be88_38d4,
];

/// `105 j3(x) / x^3`, what a wave leaves of a cloud (part 5).
pub fn leaves(x: f64) -> f64 {
    if x < 1.5 {
        let y = x * x;
        let mut s = 1.0;
        for d in [368.0, 294.0, 228.0, 170.0, 120.0, 78.0, 44.0, 18.0] {
            s = 1.0 - ((y / d) * s);
        }
        return s;
    }
    let (s, c) = turn(x);
    let i = 1.0 / x;
    let ii = i * i;
    let j = ((((15.0 * ii) - 6.0) * i) * (s * i)) - (((15.0 * ii) - 1.0) * (c * i));
    ((105.0 * j) * i) * ii
}

// ------------------------------------------------------------------------------------------- the form

/// What `u_law` lays for the pass (part 1), and the far third's table.
#[derive(Clone, Debug)]
pub struct Form {
    pub rc: f64,
    pub r1: f64,
    pub kmax: f64,
    pub rs: f64,
    pub damp: f64,
    pub c9: f64,
    pub q: f64,
    pub w0: f64,
    pub arm: f64,
    pub sine: f64,
    pub cosine: f64,
    pub al: P3,
    pub p0: f64,
    pub p1: f64,
    pub off: i32,
    /// `$UTAB5`'s 468 words: the four squares, row after row.
    pub c: Vec<f64>,
    /// `$UFAR5`: value and slope.
    pub far: Vec<[f64; 2]>,
}

/// The far third's table (part 9).
pub fn far_table(b: f64) -> Vec<[f64; 2]> {
    let st = CUT2 / (STEPS as f64);
    (0..STEPS + 3)
        .map(|i| {
            let at = (i as f64) * st;
            let u = at.max(3.0);
            let r = u.sqrt();
            let r3 = u * r;
            let (mut f, mut df) = (1.0, 0.0);
            if b != 0.0 {
                let y = b * r;
                let d = exp_k(-y);
                let mut s = 1.0 + (y / 6.0);
                for k in [5.0, 4.0, 3.0, 2.0] {
                    s = 1.0 + ((y / k) * s);
                }
                f = 1.0 - (d * (1.0 + (y * s)));
                df = (b * d) * ((((y * y) * y) * ((y * y) * y)) / 720.0);
            }
            let t = ((r - FAR_ON) / FAR_BAND).max(0.0).min(1.0);
            let k = t * t;
            let sw = 1.0 - ((k * t) * ((10.0 - (15.0 * t)) + (6.0 * k)));
            let ds = ((-30.0 * k) * ((1.0 - t) * (1.0 - t))) / FAR_BAND;
            let slope = (((((df * sw) + (f * ds)) - (((3.0 * f) * sw) / r)) / r3) / (2.0 * r)) * st;
            [(f * sw) / r3, if at < 3.0 { 0.0 } else { slope }]
        })
        .collect()
}

/// The words of a pass (part 1 and part 2), formed once.
struct Words {
    q: P3,
    l: f64,
    v: f64,
    kx: f64,
    kz: f64,
    whole: bool,
    both: bool,
    /// The two sets' weights.
    w: [f64; 2],
    s: Cloud,
    rc: Cloud,
    r1: Cloud,
    /// A molecule's own clouds: its energy, and its field on the axes.
    own: f64,
    ox: f64,
    oz: f64,
}

/// A seats' pair (part 4): `b` by cloud, the whole's and the near's.
#[derive(Clone, Copy, Debug, Default)]
struct Seats {
    i: usize,
    j: usize,
    d: P3,
    r2: f64,
    b: [P3; 2],
}

/// A contact: its line, one over its length, its size and its slope.
#[derive(Clone, Copy, Debug, Default)]
struct Contact {
    u: P3,
    il: f64,
    s: f64,
    ds: f64,
}

/// A pair with a contact (part 4).
#[derive(Clone, Copy, Debug, Default)]
struct Close {
    i: usize,
    j: usize,
    t: P3,
    u: P3,
    r: f64,
    h: f64,
    w: f64,
    dh: f64,
    dw: f64,
    /// `i`'s two hydrogens at `j`'s oxygen, then `j`'s two at `i`'s.
    c: [[Contact; 2]; 2],
}

/// What a contact is to the numbers, but for its line (part 6).
#[derive(Clone, Copy, Debug, Default)]
struct Lines {
    a: P3,
    c: f64,
    p: f64,
    x: f64,
    y: f64,
    e: f64,
}

/// A row of the waves: `G`, `kz`, the multiple along z, the four sums of the charges, of `m0` and of `m1`.
#[derive(Clone, Copy, Debug)]
struct Row {
    g: f64,
    kz: f64,
    v: usize,
    a: [[f64; 4]; 3],
}

/// A column of rows.
#[derive(Clone, Copy, Debug)]
struct Column {
    l: usize,
    u: usize,
    turned: bool,
    kx: f64,
    ky: f64,
    from: usize,
    to: usize,
}

/// The waves of a look (part 5).
#[derive(Default)]
struct Waves {
    slots: usize,
    vol: f64,
    high: f64,
    rows: Vec<Row>,
    cols: Vec<Column>,
    count: i32,
    /// `ph[axis][lane pair][multiple]`, a cosine and a sine.
    ph: [Vec<Vec<(V, V)>>; 3],
}

/// What the pass gathers, molecule by molecule.
#[derive(Default)]
struct Work {
    o: Vec<P3>,
    h: Vec<[P3; 2]>,
    x: Vec<Three>,
    e: Vec<Three>,
    fw: Vec<Three>,
    fnear: Vec<Three>,
    list: Vec<Vec<(usize, P3)>>,
    seats: Vec<Seats>,
    close: Vec<Close>,
    waves: Waves,
    /// The sets' pushes on their fields, the whole's and the near's.
    pw: Vec<Three>,
    pn: Vec<Three>,
    force: Vec<Three>,
    turn: Vec<Three>,
    atom: Vec<Three>,
    /// `m0` and `m1` of the whole's set.
    bent: [Vec<P3>; 2],
}

/// What a pass leaves: its energies (hartree), the forces (kJ/mol/Å), and what the words of `$WU5` read.
#[derive(Clone, Debug, Default)]
pub struct Read {
    /// Near third, bending, far third, charges.
    pub e: [f64; 4],
    pub pot: f64,
    pub sizes: f64,
    pub f: Vec<P3>,
    pub waves: i32,
    pub seats: i32,
    pub close: i32,
    /// The column's height for the waves and its box, bohr; 0.0 where the pass has none.
    pub high: f64,
    pub side: f64,
}

/// One edit of the pass, for the tests' own planted faults.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub enum Plant {
    #[default]
    None,
    /// `b3` of the point inside the small cloud.
    Third,
    /// The seats' pushes by one round's dipoles alone.
    OneRound,
    /// The own clouds left in the waves' field.
    OwnLeft,
}

/// The scene a pass reads: the sites in Å, the column's side, the molecule's reach, whether it is `k_column`'s.
#[derive(Clone, Copy, Debug)]
pub struct Scene<'a> {
    pub r5: &'a [P3],
    pub n: usize,
    pub side: f64,
    pub ext: f64,
    pub column: bool,
}

impl Form {
    fn words(&self, side: f64, wn: f64, wf: f64) -> Words {
        let q = [-(2.0 * self.q), self.q, self.q];
        let whole = wf != 0.0;
        let both = whole && wn != wf;
        let rc = Cloud::new(self.rc);
        let up = self.arm * self.cosine;
        let a = self.arm * self.sine;
        let b = up - ((2.0 * self.w0) * up);
        let sq = (a * a) + (b * b);
        let hh = (2.0 * a) * (2.0 * a);
        let qq = self.q * self.q;
        let own = (((0.5 * ((q[0] * q[0]) + (2.0 * qq))) * rc.p(0.0)) + ((2.0 * (q[0] * self.q)) * rc.p(sq)))
            + (qq * rc.p(hh));
        let c1 = rc.b1(sq);
        Words {
            q,
            l: side * self.p1,
            v: 1.0 - (2.0 * self.w0),
            kx: 1.0 / ((2.0 * self.arm) * self.sine),
            kz: 1.0 / ((2.0 * self.arm) * self.cosine),
            whole,
            both,
            w: [if whole { wf } else { wn }, wn - wf],
            s: Cloud::new(self.rs),
            rc,
            r1: Cloud::new(self.r1),
            own,
            ox: ((q[0] * c1) * a) + ((self.q * rc.b1(hh)) * (2.0 * a)),
            oz: (q[0] * c1) * b,
        }
    }

    /// The pass (part 11). `plant` is the tests'.
    pub fn run(&self, s: &Scene, wn: f64, wf: f64, plant: Plant) -> Read {
        let mut r = Read { f: vec![[0.0; 3]; 3 * s.n], ..Read::default() };
        if wn == 0.0 && wf == 0.0 {
            return r;
        }
        let c = self.words(s.side, wn, wf);
        let mut w = self.sites(s, &c);
        let mut eq = self.fields(&mut w, s, &c, plant);
        if c.whole && self.waved(s) {
            eq = eq + self.waves(&mut w, &c, plant);
        }
        let [near, bent] = self.answer(&mut w, &c, wn, plant);
        self.back(&mut w, &c);
        self.push(&mut w, &c);
        let far = if c.whole && self.off & COL_FAR == 0 && self.c9 != 0.0 { self.thirds(&mut w, wf) } else { 0.0 };
        r.sizes = self.spread(&w, &c, &mut r.f);
        r.waves = w.waves.count;
        r.seats = w.seats.len() as i32;
        r.close = w.close.len() as i32;
        r.high = w.waves.high;
        r.side = if r.high == 0.0 { 0.0 } else { c.l };
        if c.whole {
            r.e = [near, bent, far, eq];
            r.pot = (((near + bent) + far) + eq) * self.p0;
        }
        r
    }

    /// The pass of a whole look has waves.
    fn waved(&self, s: &Scene) -> bool {
        s.column && self.off & COL_WAVES == 0 && self.kmax > 0.0
    }

    /// The form that `u_law` leaves in `$WU5` and `$UTAB5`.
    pub fn laid(words: &[u8], tab: &[u8]) -> Form {
        let w = |at: usize| get_f64(words, at);
        let damp = w(64);
        Form {
            rc: w(32),
            r1: w(40),
            kmax: w(48),
            rs: w(56),
            damp,
            c9: w(72),
            q: w(80),
            w0: w(88),
            arm: w(96),
            sine: w(104),
            cosine: w(112),
            al: [w(120), w(128), w(136)],
            p0: w(144),
            p1: w(152),
            off: get_i32(words, 16),
            c: (0..SQUARES).map(|k| get_f64(tab, 8 * k)).collect(),
            far: far_table(damp),
        }
    }

    // --------------------------------------------------------------------------------------- part 2

    fn sites(&self, s: &Scene, c: &Words) -> Work {
        let mut w = Work::default();
        for i in 0..s.n {
            let [o, h1, h2] = [0, 1, 2].map(|k| each(|a| s.r5[(3 * i) + k][a] * self.p1));
            let seat = each(|a| ((c.v * o[a]) + (self.w0 * h1[a])) + (self.w0 * h2[a]));
            let x = each(|a| c.kx * (h1[a] - h2[a]));
            let z = each(|a| c.kz * ((h1[a] + h2[a]) - (2.0 * o[a])));
            w.o.push(o);
            w.h.push([h1, h2]);
            w.x.push([seat, h1, h2]);
            w.e.push([x, cross(z, x), z]);
        }
        let clear = || vec![[[0.0f64; 3]; 3]; s.n];
        w.fw = clear();
        w.fnear = clear();
        w.pw = clear();
        w.pn = clear();
        w.force = clear();
        w.turn = clear();
        w.atom = clear();
        w
    }

    // --------------------------------------------------------------------------------------- part 4

    /// The partners' sites of `i` in columns, with an odd count's last at 1e9.
    fn pack(&self, w: &Work, i: usize, q: P3) -> Vec<(P3, f64)> {
        let mut v: Vec<(P3, f64)> = Vec::new();
        for &(j, t) in &w.list[i] {
            for s in 0..3 {
                v.push((each(|a| w.x[j][s][a] + t[a]), q[s]));
            }
        }
        if v.len() % 2 == 1 {
            v.push(([1e9; 3], 0.0));
        }
        v
    }

    fn fields(&self, w: &mut Work, s: &Scene, c: &Words, plant: Plant) -> f64 {
        let reach = if c.whole { self.rc } else { self.r1 } + (2.0 * (s.ext * self.p1));
        let end2 = if c.whole { c.rc.r2 } else { c.r1.r2 };
        let near_too = !c.whole || c.both;
        let mut all = 0.0f64;
        for i in 0..s.n {
            let mut row = Vec::new();
            for j in i + 1..s.n {
                let mut d = each(|a| w.o[j][a] - w.o[i][a]);
                let t = [-(c.l * (d[0] / c.l).round_ties_even()), -(c.l * (d[1] / c.l).round_ties_even()), 0.0];
                gain(&mut d, t);
                let r2 = dot(d, d);
                if r2 < reach * reach {
                    row.push((j, t));
                    if r2 < 100.0 {
                        w.close.push(self.closed(w, i, j, t, d, r2));
                    }
                }
            }
            w.list.push(row);
            let cols = self.pack(w, i, c.q);
            let mut fj = [vec![[0.0f64; 3]; cols.len()], vec![[0.0f64; 3]; cols.len()]];
            for a in 0..3 {
                let x = w.x[i][a];
                let mut acc = [[V::default(); 3]; 2];
                let mut ue = V::default();
                for (k, two) in cols.chunks(2).enumerate() {
                    let mut add = [[[0.0f64; 3]; 2]; 2];
                    let mut eb = [0.0f64; 2];
                    for (m, &(y, q)) in two.iter().enumerate() {
                        let d = sub(x, y);
                        let r2 = dot(d, d);
                        let n = near(&c.s, r2);
                        for (set, cloud, on) in [(0, &c.rc, c.whole), (1, &c.r1, near_too)] {
                            if !on {
                                continue;
                            }
                            let h = if r2 < cloud.r2 { n[1] - cloud.b1(r2) } else { 0.0 };
                            add[set][m] = each(|b| (q * h) * d[b]);
                            let f = &mut fj[set][(2 * k) + m];
                            lose(f, each(|b| (c.q[a] * h) * d[b]));
                        }
                        if c.whole {
                            eb[m] = q * if r2 < c.rc.r2 { n[0] - c.rc.p(r2) } else { 0.0 };
                        }
                    }
                    for set in 0..2 {
                        for b in 0..3 {
                            acc[set][b] = acc[set][b] + V(add[set][0][b], add[set][1][b]);
                        }
                    }
                    ue = ue + V(eb[0], eb[1]);
                }
                gain(&mut w.fw[i][a], acc[0].map(V::sum));
                gain(&mut w.fnear[i][a], acc[1].map(V::sum));
                all = all + (c.q[a] * ue.sum());
            }
            for (k, &(j, _)) in w.list[i].iter().enumerate() {
                for b in 0..3 {
                    gain(&mut w.fw[j][b], fj[0][(3 * k) + b]);
                    gain(&mut w.fnear[j][b], fj[1][(3 * k) + b]);
                }
                // the seats' pair of these two
                let d = sub(w.x[i][0], cols[3 * k].0);
                let r2 = dot(d, d);
                if !(r2 < end2) {
                    continue;
                }
                let n = near(&c.s, r2);
                let b3 = if plant == Plant::Third { (5.0 * n[2]) * (1.0 / r2) } else { n[3] };
                let less = |cloud: &Cloud, on: bool| {
                    if !(on && r2 < cloud.r2) {
                        return [0.0; 3];
                    }
                    [n[1] - cloud.b1(r2), n[2] - cloud.b2(r2), b3 - cloud.b3()]
                };
                w.seats.push(Seats { i, j, d, r2, b: [less(&c.rc, c.whole), less(&c.r1, near_too)] });
            }
        }
        all
    }

    /// The record of a pair with a contact.
    fn closed(&self, w: &Work, i: usize, j: usize, t: P3, d: P3, r2: f64) -> Close {
        let r = r2.sqrt();
        let ir = 1.0 / r;
        let one = |x: P3| {
            let l = dot(x, x).sqrt();
            let il = 1.0 / l;
            let (sw, dsw) = switch(l, 6.0);
            let e = exp_k(-l);
            Contact { u: each(|a| x[a] * il), il, s: sw * e, ds: (dsw - sw) * e }
        };
        let mine = w.h[i].map(|h| one(each(|a| (h[a] - w.o[j][a]) - t[a])));
        let theirs = w.h[j].map(|h| one(each(|a| (h[a] - w.o[i][a]) + t[a])));
        let (sw, dsw) = switch(r, 8.0);
        let m = r - 5.0;
        let (e, f) = (exp_k(-(1.4 * m)), exp_k(-m));
        Close {
            i,
            j,
            t,
            u: each(|a| d[a] * ir),
            r,
            h: sw * e,
            w: sw * f,
            dh: (dsw - (1.4 * sw)) * e,
            dw: (dsw - sw) * f,
            c: [mine, theirs],
        }
    }

    // --------------------------------------------------------------------------------------- part 5

    fn waves(&self, w: &mut Work, c: &Words, plant: Plant) -> f64 {
        let n = w.o.len();
        let (mut lo, mut hi) = (f64::INFINITY, f64::NEG_INFINITY);
        for x in &w.x {
            lo = lo.min(x[0][2]);
            hi = hi.max(x[0][2]);
        }
        let high = c.l * (1.25 + (((4.0 * (hi - lo)) / c.l).ceil() / 4.0));
        let mut v = Waves { slots: n + (n & 1), vol: (c.l * c.l) * high, high, ..Waves::default() };
        let b = [TWO_PI / c.l, TWO_PI / c.l, TWO_PI / high];
        let top = b.map(|b| (self.kmax / b).trunc());
        assert!(top.iter().all(|&m| m <= MULT as f64), "a multiple past {MULT}");
        let top = top.map(|m| m as i32);
        let pairs = (3 * v.slots) / 2;
        // the phases
        for a in 0..3 {
            for p in 0..pairs {
                let (at, i) = (p / (v.slots / 2), 2 * (p % (v.slots / 2)));
                let x = |i: usize| if i < n { w.x[i][at][a] } else { 0.0 };
                let one = |i: usize| turn(b[a] * x(i));
                let (s0, s1) = (one(i), one(i + 1));
                let (c1, s1) = (V(s0.1, s1.1), V(s0.0, s1.0));
                let mut m = vec![(V::of(1.0), V::of(0.0))];
                for _ in 0..top[a] {
                    let (cp, sp) = m[m.len() - 1];
                    m.push(((cp * c1) - (sp * s1), (sp * c1) + (cp * s1)));
                }
                v.ph[a].push(m);
            }
        }
        // the rows
        for l in 0..=top[0] {
            for u in if l == 0 { 0 } else { -top[1] }..=top[1] {
                let line = l == 0 && u == 0;
                let (kx, ky) = ((l as f64) * b[0], (u as f64) * b[1]);
                let from = v.rows.len();
                for m in line as i32..=top[2] {
                    let kz = (m as f64) * b[2];
                    let k2 = ((kx * kx) + (ky * ky)) + (kz * kz);
                    if k2 > self.kmax * self.kmax {
                        break;
                    }
                    let half = line || m == 0;
                    v.count += if half { 1 } else { 2 };
                    assert!(v.count <= WAVES_MAX, "the waves are past {WAVES_MAX}");
                    let g = ((if half { 1.0 } else { 2.0 }) * ((FOUR_PI / v.vol) / k2)) * leaves(k2.sqrt() * self.rc);
                    v.rows.push(Row { g, kz, v: m as usize, a: [[0.0; 4]; 3] });
                }
                let to = v.rows.len();
                v.cols.push(Column { l: l as usize, u: u.unsigned_abs() as usize, turned: u < 0, kx, ky, from, to });
            }
        }
        // the charges' sums, their energy and their field
        let mut e = 0.0f64;
        let mut f = vec![[V::default(); 3]; pairs];
        let half = v.slots / 2;
        let charge = |p: usize| V(c.q[p / half], if (2 * (p % half)) + 1 < n { c.q[p / half] } else { 0.0 });
        for k in 0..v.cols.len() {
            let col = v.cols[k];
            let sums = v.charges(&col, pairs, &charge);
            for (r, a) in v.rows[col.from..col.to].iter_mut().zip(&sums) {
                r.a[0] = *a;
                e = e + (r.g * ((((a[0] * a[0]) + (a[1] * a[1])) + (a[2] * a[2])) + (a[3] * a[3])));
            }
            v.field(&col, &sums, 0..pairs, |p, g| {
                for a in 0..3 {
                    f[p][a] = f[p][a] + g[a];
                }
            });
        }
        let mut mz = V::default();
        for p in 0..pairs {
            let (at, i) = (p / half, 2 * (p % half));
            mz = mz + (charge(p) * V(w.x[i][at][2], if i + 1 < n { w.x[i + 1][at][2] } else { 0.0 }));
        }
        let mz = mz.sum();
        e = e + (((TWO_PI / v.vol) * mz) * mz);
        let even = (FOUR_PI / v.vol) * mz;
        for i in 0..n {
            for s in 0..3 {
                let g = f[((s * v.slots) + i) / 2].map(|x| if i % 2 == 0 { x.0 } else { x.1 });
                let g = [g[0], g[1], g[2] - even];
                let [x, _, z] = w.e[i];
                let own = each(|a| {
                    let h = g[a] - (c.oz * z[a]);
                    match s {
                        0 => h,
                        1 => h - (c.ox * x[a]),
                        _ => h + (c.ox * x[a]),
                    }
                });
                gain(&mut w.fw[i][s], if plant == Plant::OwnLeft { g } else { own });
            }
        }
        w.waves = v;
        e - ((n as f64) * c.own)
    }

    /// The waves' field of the dipoles `m` of round `o`, added to `g` (part 6).
    fn dipoles(&self, w: &mut Work, c: &Words, o: usize, m: &[P3], g: &mut [P3]) {
        if w.waves.rows.is_empty() {
            return;
        }
        let (n, half) = (m.len(), w.waves.slots / 2);
        let two = lanes_of(m, half);
        let mut f = vec![[V::default(); 3]; half];
        for k in 0..w.waves.cols.len() {
            let col = w.waves.cols[k];
            let sums = w.waves.of_dipoles(&col, &two);
            for (r, a) in w.waves.rows[col.from..col.to].iter_mut().zip(&sums) {
                r.a[1 + o] = *a;
            }
            w.waves.field(&col, &sums, 0..half, |p, g| {
                for a in 0..3 {
                    f[p][a] = f[p][a] + g[a];
                }
            });
        }
        let even = (FOUR_PI / w.waves.vol) * two.iter().fold(V::default(), |s, m| s + m[2]).sum();
        let own = 4.375 * c.rc.i3;
        for i in 0..n {
            let h = f[i / 2].map(|x| if i % 2 == 0 { x.0 } else { x.1 });
            let h = [h[0], h[1], h[2] - even];
            gain(&mut g[i], each(|a| h[a] + (own * m[i][a])));
        }
    }

    // --------------------------------------------------------------------------------------- part 6

    fn bend(&self, e: &Three, v: P3) -> P3 {
        let a = each(|k| self.al[k] * dot(v, e[k]));
        each(|c| ((a[0] * e[0][c]) + (a[1] * e[1][c])) + (a[2] * e[2][c]))
    }

    /// `g_b` over a kind's columns; `own` leaves the field on the field out.
    fn square(&self, v: &Nums, own: bool) -> Nums {
        let mut g = [0.0f64; NUMS];
        for k in KINDS {
            for b in 0..k.n {
                let to = if own && b >= k.contacts { k.contacts } else { k.n };
                let mut s = 0.0f64;
                for c in 0..to {
                    s = s + (self.c[k.square + (k.row * b) + c] * v[k.at + c]);
                }
                g[k.at + b] = s;
            }
        }
        g
    }

    /// What `i` and `j` of a pair gather from each other of contacts, and the lines they are read by.
    fn gather(&self, w: &Work, p: &Close) -> ([Nums; 2], [[Lines; 2]; 2]) {
        let ka = 1.0 / self.arm;
        let ends = [p.i, p.j];
        let mut lines = [[Lines::default(); 2]; 2];
        let mut v = [[0.0f64; NUMS]; 2];
        for o in 0..2 {
            let (giver, taker) = (ends[o], ends[1 - o]);
            for h in 0..2 {
                let u = p.c[o][h].u;
                let a = each(|c| (w.h[giver][h][c] - w.o[giver][c]) * ka);
                let t = &w.e[taker];
                lines[o][h] =
                    Lines {
                        a,
                        c: -dot(u, a),
                        p: dot(u, t[2]),
                        x: dot(u, t[0]),
                        y: dot(u, t[1]),
                        e: -dot(u, w.e[giver][1]),
                    };
            }
        }
        for o in 0..2 {
            let v = &mut v[o];
            // given
            let of = |h: usize| {
                let (s, l) = (p.c[o][h].s, &lines[o][h]);
                [s, s * l.c, s * l.p, s * l.e]
            };
            let (a, b) = (of(0), of(1));
            for (k, (sum, dif)) in [(0, 16), (1, 17), (2, 18), (29, 37)].into_iter().enumerate() {
                v[sum] = a[k] + b[k];
                v[dif] = a[k] - b[k];
            }
            // taken
            let of = |h: usize| {
                let (s, l) = (p.c[1 - o][h].s, &lines[1 - o][h]);
                let (sc, sp, sx, sy) = (s * l.c, s * l.p, s * l.x, s * l.y);
                [s, sc, sp, sp * l.p, sx * l.x, sc * l.p, sx, sx * l.p, sx * l.c, sy, sy * l.p, sy * l.c, sx * l.y]
            };
            let (a, b) = (of(0), of(1));
            for (k, at) in [3, 4, 5, 6, 7, 8, 19, 20, 21, 28, 30, 31, 36].into_iter().enumerate() {
                v[at] = a[k] + b[k];
            }
            // the oxygens
            let u = if o == 0 { p.u } else { p.u.map(|x| -x) };
            let e = &w.e[ends[o]];
            let (x, y, z) = (dot(u, e[0]), dot(u, e[1]), dot(u, e[2]));
            let (wx, wy, wz) = (p.w * x, p.w * y, p.w * z);
            for (at, x) in [
                (9, p.h),
                (10, wz),
                (11, wz * z),
                (12, wx * x),
                (22, wx),
                (23, wx * z),
                (32, wy),
                (33, wy * z),
                (38, wx * y),
            ] {
                v[at] = x;
            }
        }
        (v, lines)
    }

    /// What the pass gathers in a whole look, for the fits and the doubt: each molecule's 40 numbers with the whole
    /// field in them, and for each pair with a contact, in the pass's order, `(i, j)` and its two ends' 40 by the
    /// partner alone: the partner's contacts and its plain field.
    pub fn told(&self, scene: &Scene) -> (Vec<Nums>, Vec<(usize, usize, [Nums; 2])>) {
        let c = self.words(scene.side, 1.0, 1.0);
        let mut w = self.sites(scene, &c);
        self.fields(&mut w, scene, &c, Plant::None);
        if self.waved(scene) {
            self.waves(&mut w, &c, Plant::None);
        }
        let mut all = vec![[0.0f64; NUMS]; scene.n];
        let mut pairs = Vec::new();
        for p in &w.close {
            let (mut v, _) = self.gather(&w, p);
            for (o, m) in [p.i, p.j].into_iter().enumerate() {
                for k in 0..NUMS {
                    all[m][k] = all[m][k] + v[o][k];
                }
                let (f, _) = self.plain(&w, &c, p, o);
                tell(&w.e[m], &f, &mut v[o]);
            }
            pairs.push((p.i, p.j, v));
        }
        for (i, v) in all.iter_mut().enumerate() {
            tell(&w.e[i], &w.fw[i], v);
        }
        (all, pairs)
    }

    /// The field of one end's partner alone at its three sites, each charge a small cloud, and the nine separations
    /// with their `b1` and `b2`. `o` is 0 for `i` and 1 for `j`.
    fn plain(&self, w: &Work, c: &Words, p: &Close, o: usize) -> (Three, [[(P3, f64, f64); 3]; 3]) {
        let ends = [p.i, p.j];
        let (me, other) = (ends[o], ends[1 - o]);
        let mut f = [[0.0f64; 3]; 3];
        let mut far = [[([0.0f64; 3], 0.0f64, 0.0f64); 3]; 3];
        for s in 0..3 {
            for q in 0..3 {
                let d = each(|a| {
                    let d = w.x[me][s][a] - w.x[other][q][a];
                    if o == 0 { d - p.t[a] } else { d + p.t[a] }
                });
                let n = near(&c.s, dot(d, d));
                gain(&mut f[s], each(|a| (c.q[q] * n[1]) * d[a]));
                far[s][q] = (d, n[1], n[2]);
            }
        }
        (f, far)
    }

    fn answer(&self, w: &mut Work, c: &Words, wn: f64, plant: Plant) -> [f64; 2] {
        let n = w.o.len();
        let (mut ec, mut eb) = (0.0f64, 0.0f64);
        let thirds = self.off & COL_NEAR == 0;
        let second = self.off & COL_SECOND == 0;
        let mut ph = vec![[0.0f64; NUMS]; n];
        let mut gc = vec![[0.0f64; NUMS]; n];
        let mut kept = Vec::new();
        if thirds {
            for p in &w.close {
                let (v, lines) = self.gather(w, p);
                for (o, m) in [p.i, p.j].into_iter().enumerate() {
                    for k in 0..NUMS {
                        ph[m][k] = ph[m][k] + v[o][k];
                    }
                }
                kept.push((v, lines));
            }
        }
        for set in 0..=c.both as usize {
            let weight = c.w[set];
            let whole = c.whole && set == 0;
            let f = if whole { w.fw.clone() } else { w.fnear.clone() };
            let cloud = !whole as usize;
            let waved = whole && !w.waves.rows.is_empty();
            // the rounds
            let m0: Vec<P3> = (0..n).map(|i| self.bend(&w.e[i], f[i][0])).collect();
            let mut g0 = tensor(&w.seats, cloud, &m0);
            if whole {
                self.dipoles(w, c, 0, &m0, &mut g0);
            }
            let bent: Vec<P3> = (0..n).map(|i| self.bend(&w.e[i], g0[i])).collect();
            let m1 = if second { bent.clone() } else { vec![[0.0f64; 3]; n] };
            let mut g1 = tensor(&w.seats, cloud, &m1);
            if whole {
                self.dipoles(w, c, 1, &m1, &mut g1);
            }
            let m2 = if second { (0..n).map(|i| self.bend(&w.e[i], g1[i])).collect() } else { bent };
            for i in 0..n {
                let e = w.e[i];
                let f0 = f[i][0];
                if set == 0 {
                    eb = eb - (0.5 * ((dot(f0, m0[i]) + dot(m0[i], g0[i])) + dot(m0[i], g1[i])));
                }
                let h = each(|a| g0[i][a] + g1[i][a]);
                for k in 0..3 {
                    let x = self.al[k] * dot(f0, e[k]);
                    let y = self.al[k] * dot(h, e[k]);
                    let z = if second { self.al[k] * dot(g0[i], e[k]) } else { 0.0 };
                    let g = each(|a| weight * (((x * (f0[a] + h[a])) + (y * f0[a])) + (z * g0[i][a])));
                    lose(&mut w.turn[i][k], g);
                }
                let mut t = [[0.0f64; 3]; 3];
                if thirds {
                    let mut v = ph[i];
                    tell(&e, &f[i], &mut v);
                    let g = self.square(&v, false);
                    if set == 0 {
                        ec = ec + (0.5 * paired(&v, &g));
                    }
                    for k in KINDS {
                        for b in k.at..k.at + k.contacts {
                            gc[i][b] = gc[i][b] + (weight * g[b]);
                        }
                    }
                    let k = slopes(&g);
                    t = along(&k, &e);
                    for a in 0..3 {
                        let [f0, f1, f2] = f[i];
                        let g = each(|b| weight * (((k[0][a] * f0[b]) + (k[1][a] * f1[b])) + (k[2][a] * f2[b])));
                        gain(&mut w.turn[i][a], g);
                    }
                }
                let p = [
                    each(|a| weight * (((m0[i][a] + m1[i][a]) + m2[i][a]) - t[0][a])),
                    each(|a| -(weight * t[1][a])),
                    each(|a| -(weight * t[2][a])),
                ];
                if waved && plant != Plant::OwnLeft {
                    gain(&mut w.turn[i][2], each(|a| c.oz * ((p[0][a] + p[1][a]) + p[2][a])));
                    gain(&mut w.turn[i][0], each(|a| c.ox * (p[1][a] - p[2][a])));
                }
                if whole {
                    w.pw[i] = p;
                } else {
                    w.pn[i] = p;
                }
            }
            // the seats' pushes on each other
            let less = plant != Plant::OneRound;
            for s in &w.seats {
                let [b1, b2, b3] = s.b[cloud];
                if s.b[cloud] == [0.0; 3] {
                    continue;
                }
                let of = |a: P3, b: P3| {
                    let (p, r) = (dot(a, s.d), dot(b, s.d));
                    let t = (b2 * dot(a, b)) - ((b3 * p) * r);
                    each(|c| (b2 * ((r * a[c]) + (p * b[c]))) + (t * s.d[c]))
                };
                let u = |i: usize| each(|a| m0[i][a] + m1[i][a]);
                let a = of(u(s.i), u(s.j));
                let b = if less { of(m1[s.i], m1[s.j]) } else { [0.0; 3] };
                let g = each(|c| weight * (a[c] - b[c]));
                gain(&mut w.force[s.i][0], g);
                lose(&mut w.force[s.j][0], g);
            }
            if whole {
                w.bent = [m0, m1];
            }
        }
        for (k, (v, lines)) in kept.iter().enumerate() {
            ec = self.own(w, c, k, wn, v, lines, &gc, ec);
        }
        [ec, eb]
    }

    /// A pair's own part and the slopes of its contacts. Returns `Ec`.
    #[allow(clippy::too_many_arguments)]
    fn own(
        &self,
        w: &mut Work,
        c: &Words,
        k: usize,
        wn: f64,
        v: &[Nums; 2],
        lines: &[[Lines; 2]; 2],
        gc: &[Nums],
        mut ec: f64,
    ) -> f64 {
        let p = w.close[k];
        let ends = [p.i, p.j];
        let ka = 1.0 / self.arm;
        let mut b = [[0.0f64; NUMS]; 2];
        // the partner's plain field, and each of its nine separations with `b1` and `b2`
        let mut f = [[[0.0f64; 3]; 3]; 2];
        let mut far = [[[([0.0f64; 3], 0.0f64, 0.0f64); 3]; 3]; 2];
        for o in 0..2 {
            let me = ends[o];
            (f[o], far[o]) = self.plain(w, c, &p, o);
            let mut v = v[o];
            tell(&w.e[me], &f[o], &mut v);
            let g = self.square(&v, true);
            ec = ec - (0.5 * paired(&v, &g));
            for k in KINDS {
                for a in k.at..k.at + k.n {
                    b[o][a] = if a < k.at + k.contacts { gc[me][a] - (wn * g[a]) } else { -(wn * g[a]) };
                }
            }
        }
        // the contacts
        for o in 0..2 {
            let (giver, taker) = (ends[o], ends[1 - o]);
            let (bb, g) = (&b[o], &b[1 - o]);
            for h in 0..2 {
                let Contact { u, il, s, ds } = p.c[o][h];
                let Lines { a, c: cc, p: pp, x, y, e } = lines[o][h];
                let of = |sum: usize, dif: usize| if h == 0 { bb[sum] + bb[dif] } else { bb[sum] - bb[dif] };
                let (as_, ac, ap, ay) = (of(0, 16), of(1, 17), of(2, 18), of(29, 37));
                let tc = (((ac + g[4]) + (g[8] * pp)) + (g[21] * x)) + (g[31] * y);
                let p1 = (((ap + g[5]) + (g[6] * pp)) + (g[20] * x)) + (g[30] * y);
                let x1 = (g[19] + (g[7] * x)) + (g[36] * y);
                let t = (((((as_ + g[3]) + (cc * tc)) + (pp * p1)) + (x * x1)) + (g[28] * y)) + (ay * e);
                let tp = s * ((p1 + (g[6] * pp)) + (g[8] * cc));
                let tx = s * (((x1 + (g[7] * x)) + (g[20] * pp)) + (g[21] * cc));
                let ty = s * (((g[28] + (g[30] * pp)) + (g[31] * cc)) + (g[36] * x));
                let (tg, ta) = (s * ay, s * tc);
                let e = &w.e[taker];
                let yg = w.e[giver][1];
                let q = each(|c| (((tp * e[2][c]) + (tx * e[0][c])) + (ty * e[1][c])) - ((ta * a[c]) + (tg * yg[c])));
                let k = (t * ds) - (dot(u, q) * il);
                let d = each(|c| (k * u[c]) + (il * q[c]));
                let along = each(|c| (ta * ka) * u[c]);
                gain(&mut w.atom[giver][1 + h], each(|c| along[c] - d[c]));
                lose(&mut w.atom[giver][0], along);
                gain(&mut w.atom[taker][0], d);
                gain(&mut w.turn[taker][2], each(|c| tp * u[c]));
                gain(&mut w.turn[taker][0], each(|c| tx * u[c]));
                gain(&mut w.turn[taker][1], each(|c| ty * u[c]));
                lose(&mut w.turn[giver][1], each(|c| tg * u[c]));
            }
        }
        // the oxygens' line
        for o in 0..2 {
            let (me, other) = (ends[o], ends[1 - o]);
            let g = &b[o];
            let u = if o == 0 { p.u } else { p.u.map(|x| -x) };
            let e = w.e[me];
            let (x, y, z) = (dot(u, e[0]), dot(u, e[1]), dot(u, e[2]));
            let ir = 1.0 / p.r;
            let z1 = ((g[10] + (g[11] * z)) + (g[23] * x)) + (g[33] * y);
            let x1 = (g[22] + (g[12] * x)) + (g[38] * y);
            let t = ((z * z1) + (x * x1)) + (g[32] * y);
            let tz = p.w * (z1 + (g[11] * z));
            let tx = p.w * ((x1 + (g[12] * x)) + (g[23] * z));
            let ty = p.w * ((g[32] + (g[33] * z)) + (g[38] * x));
            let q = each(|c| ((tx * e[0][c]) + (ty * e[1][c])) + (tz * e[2][c]));
            let k = ((t * p.dw) + (g[9] * p.dh)) - (dot(u, q) * ir);
            let d = each(|c| (k * u[c]) + (ir * q[c]));
            gain(&mut w.atom[me][0], d);
            lose(&mut w.atom[other][0], d);
            gain(&mut w.turn[me][0], each(|c| tx * u[c]));
            gain(&mut w.turn[me][1], each(|c| ty * u[c]));
            gain(&mut w.turn[me][2], each(|c| tz * u[c]));
        }
        // the own field
        for o in 0..2 {
            let (me, other) = (ends[o], ends[1 - o]);
            let k = slopes(&b[o]);
            let t = along(&k, &w.e[me]);
            for a in 0..3 {
                let g = each(|c| ((k[0][a] * f[o][0][c]) + (k[1][a] * f[o][1][c])) + (k[2][a] * f[o][2][c]));
                gain(&mut w.turn[me][a], g);
            }
            for s in 0..3 {
                for q in 0..3 {
                    let (d, b1, b2) = far[o][s][q];
                    let e = b2 * dot(t[s], d);
                    let x = each(|a| c.q[q] * ((b1 * t[s][a]) - (e * d[a])));
                    lose(&mut w.force[me][s], x);
                    gain(&mut w.force[other][q], x);
                }
            }
        }
        ec
    }

    // --------------------------------------------------------------------------------------- part 7

    fn back(&self, w: &mut Work, c: &Words) {
        for i in 0..w.o.len() {
            let cols = self.pack(w, i, c.q);
            let mut push = [Vec::new(), Vec::new()];
            for (set, p) in [&w.pw, &w.pn].into_iter().enumerate() {
                push[set] = w.list[i].iter().flat_map(|&(j, _)| p[j]).collect::<Vec<P3>>();
                push[set].resize(cols.len(), [0.0; 3]);
            }
            let mut fj = vec![[0.0f64; 3]; cols.len()];
            for s in 0..3 {
                let x = w.x[i][s];
                let mut acc = [V::default(); 3];
                for k in (0..cols.len()).step_by(2) {
                    let one = |m: usize| {
                        let (y, q) = cols[k + m];
                        let d = sub(x, y);
                        let r2 = dot(d, d);
                        let n = near(&c.s, r2);
                        let of = |cloud: &Cloud, mine: P3, theirs: P3| {
                            let v = each(|a| (q * mine[a]) - (c.q[s] * theirs[a]));
                            let on = r2 < cloud.r2;
                            let h1 = if on { n[1] - cloud.b1(r2) } else { 0.0 };
                            let h2 = if on { n[2] - cloud.b2(r2) } else { 0.0 };
                            let e = h2 * dot(v, d);
                            each(|a| (h1 * v[a]) - (e * d[a]))
                        };
                        let far = of(&c.rc, w.pw[i][s], push[0][k + m]);
                        let near = of(&c.r1, w.pn[i][s], push[1][k + m]);
                        match (c.whole, c.both) {
                            (true, true) => each(|a| far[a] + near[a]),
                            (true, false) => far,
                            _ => near,
                        }
                    };
                    let g = [one(0), one(1)];
                    for a in 0..3 {
                        acc[a] = acc[a] + V(g[0][a], g[1][a]);
                    }
                    for m in 0..2 {
                        lose(&mut fj[k + m], g[m]);
                    }
                }
                gain(&mut w.force[i][s], acc.map(V::sum));
            }
            for (k, &(j, _)) in w.list[i].iter().enumerate() {
                for s in 0..3 {
                    gain(&mut w.force[j][s], fj[(3 * k) + s]);
                }
            }
        }
    }

    // --------------------------------------------------------------------------------------- part 8

    fn push(&self, w: &mut Work, c: &Words) {
        if w.waves.rows.is_empty() {
            return;
        }
        let v = &w.waves;
        let (n, half) = (w.o.len(), v.slots / 2);
        let pairs = 3 * half;
        let of = |s: usize| lanes_of(&w.pw.iter().map(|p| p[s]).collect::<Vec<_>>(), half);
        let p = [of(0), of(1), of(2)].concat();
        let charge = |k: usize| V(c.q[k / half], if (2 * (k % half)) + 1 < n { c.q[k / half] } else { 0.0 });
        let m = &w.bent;
        let u = lanes_of(&(0..n).map(|i| each(|a| c.w[0] * (m[0][i][a] + m[1][i][a]))).collect::<Vec<_>>(), half);
        let less = lanes_of(&(0..n).map(|i| each(|a| -(c.w[0] * m[1][i][a]))).collect::<Vec<_>>(), half);
        let mut f = vec![[V::default(); 3]; pairs];
        for col in &v.cols {
            let sums = v.of_dipoles(col, &p);
            v.field(col, &sums, 0..pairs, |k, g| {
                for a in 0..3 {
                    f[k][a] = f[k][a] + (charge(k) * g[a]);
                }
            });
            let rows = &v.rows[col.from..col.to];
            let mut on = |sums: &[[f64; 4]], m: &[V3]| {
                v.on_dipoles(col, sums, m, |k, g| {
                    for a in 0..3 {
                        f[k][a] = f[k][a] + g[a];
                    }
                })
            };
            on(&rows.iter().map(|r| r.a[0]).collect::<Vec<_>>(), &p);
            let both = |r: &Row| -> [f64; 4] { std::array::from_fn(|k| r.a[1][k] + r.a[2][k]) };
            on(&rows.iter().map(both).collect::<Vec<_>>(), &u);
            on(&rows.iter().map(|r| r.a[2]).collect::<Vec<_>>(), &less);
        }
        let pz = p.iter().fold(V::default(), |s, p| s + p[2]).sum();
        let even = (FOUR_PI / v.vol) * pz;
        let slots = v.slots;
        for i in 0..n {
            for s in 0..3 {
                let g = f[((s * slots) + i) / 2].map(|x| if i % 2 == 0 { x.0 } else { x.1 });
                gain(&mut w.force[i][s], [g[0], g[1], g[2] - (even * c.q[s])]);
            }
        }
    }
}

const TWO_PI: f64 = 6.283185307179586;
const FOUR_PI: f64 = 12.566370614359172;

/// The seats' slots of a list of molecules' lines, in lanes; what stands past the list is 0.0.
fn lanes_of(m: &[P3], half: usize) -> Vec<V3> {
    let at = |i: usize| if i < m.len() { m[i] } else { [0.0; 3] };
    (0..half).map(|p| std::array::from_fn(|c| V(at(2 * p)[c], at((2 * p) + 1)[c]))).collect()
}

impl Waves {
    /// A column's phase on lane pair `p`: `cc` and `ss`.
    #[inline(always)]
    fn phase(&self, col: &Column, p: usize) -> (V, V) {
        let (cx, sx) = self.ph[0][p][col.l];
        let (cy, sy) = self.ph[1][p][col.u];
        let sy = if col.turned { -sy } else { sy };
        ((cx * cy) - (sx * sy), (sx * cy) + (cx * sy))
    }

    /// The four sums of the charges, a row each.
    fn charges(&self, col: &Column, pairs: usize, q: &impl Fn(usize) -> V) -> Vec<[f64; 4]> {
        let rows = &self.rows[col.from..col.to];
        let mut s = vec![[V::default(); 4]; rows.len()];
        for p in 0..pairs {
            let (cc, ss) = self.phase(col, p);
            let (a, b) = (q(p) * cc, q(p) * ss);
            for (r, s) in rows.iter().zip(&mut s) {
                let (cz, sz) = self.ph[2][p][r.v];
                *s = [s[0] + (a * cz), s[1] + (b * sz), s[2] + (b * cz), s[3] + (a * sz)];
            }
        }
        s.iter().map(|s| s.map(V::sum)).collect()
    }

    /// The four sums of the dipoles `m`, which stand on the first slots.
    fn of_dipoles(&self, col: &Column, m: &[V3]) -> Vec<[f64; 4]> {
        let rows = &self.rows[col.from..col.to];
        let mut s = vec![[V::default(); 8]; rows.len()];
        for (p, m) in m.iter().enumerate() {
            let (cc, ss) = self.phase(col, p);
            let t = (V::of(col.kx) * m[0]) + (V::of(col.ky) * m[1]);
            let (p1, p2, p3, p4) = (t * cc, t * ss, m[2] * cc, m[2] * ss);
            for (r, s) in rows.iter().zip(&mut s) {
                let (cz, sz) = self.ph[2][p][r.v];
                let x = [p2 * cz, p3 * sz, p1 * sz, p4 * cz, p1 * cz, p4 * sz, p2 * sz, p3 * cz];
                for k in 0..8 {
                    s[k] = s[k] + x[k];
                }
            }
        }
        s.iter()
            .zip(rows)
            .map(|(s, r)| {
                let b = s.map(V::sum);
                let z = r.kz;
                [-(b[0] + (z * b[1])), b[2] + (z * b[3]), b[4] - (z * b[5]), (z * b[7]) - b[6]]
            })
            .collect()
    }

    /// The field of four sums at the lane pairs `at`, handed to `take`.
    fn field(&self, col: &Column, sums: &[[f64; 4]], at: std::ops::Range<usize>, mut take: impl FnMut(usize, V3)) {
        let rows = &self.rows[col.from..col.to];
        for p in at {
            let (cc, ss) = self.phase(col, p);
            let mut s = [V::default(); 4];
            for (r, a) in rows.iter().zip(sums) {
                let (cz, sz) = self.ph[2][p][r.v];
                let g = 2.0 * r.g;
                let gz = g * r.kz;
                let v = |x: f64| V::of(x);
                s[0] = s[0] + ((cz * v(g * a[0])) + (sz * v(g * a[3])));
                s[1] = s[1] + ((cz * v(g * a[2])) + (sz * v(g * a[1])));
                s[2] = s[2] + ((sz * v(gz * a[2])) - (cz * v(gz * a[1])));
                s[3] = s[3] + ((sz * v(gz * a[0])) - (cz * v(gz * a[3])));
            }
            let h = (ss * s[0]) - (cc * s[1]);
            take(p, [V::of(col.kx) * h, V::of(col.ky) * h, (ss * s[2]) + (cc * s[3])]);
        }
    }

    /// The push of four sums on the dipoles `m`.
    fn on_dipoles(&self, col: &Column, sums: &[[f64; 4]], m: &[V3], mut take: impl FnMut(usize, V3)) {
        let rows = &self.rows[col.from..col.to];
        for (p, m) in m.iter().enumerate() {
            let (cc, ss) = self.phase(col, p);
            let t = (V::of(col.kx) * m[0]) + (V::of(col.ky) * m[1]);
            let mut s = [V::default(); 6];
            for (r, a) in rows.iter().zip(sums) {
                let (cz, sz) = self.ph[2][p][r.v];
                let g = 2.0 * r.g;
                let gz = g * r.kz;
                let gg = gz * r.kz;
                let v = |x: f64| V::of(x);
                s[0] = s[0] + ((cz * v(g * a[0])) + (sz * v(g * a[3])));
                s[1] = s[1] + ((cz * v(g * a[2])) + (sz * v(g * a[1])));
                s[2] = s[2] + ((sz * v(gz * a[2])) - (cz * v(gz * a[1])));
                s[3] = s[3] + ((sz * v(gz * a[0])) - (cz * v(gz * a[3])));
                s[4] = s[4] + ((cz * v(gg * a[0])) + (sz * v(gg * a[3])));
                s[5] = s[5] + ((cz * v(gg * a[2])) + (sz * v(gg * a[1])));
            }
            let h = (cc * s[0]) + (ss * s[1]);
            let k = (cc * s[2]) - (ss * s[3]);
            let e = (t * h) + (m[2] * k);
            take(p, [V::of(col.kx) * e, V::of(col.ky) * e, (t * k) + (m[2] * ((cc * s[4]) + (ss * s[5])))]);
        }
    }
}

/// `T m` over the seats' pairs of one cloud (part 6).
fn tensor(seats: &[Seats], cloud: usize, m: &[P3]) -> Vec<P3> {
    let mut g = vec![[0.0f64; 3]; m.len()];
    for s in seats {
        let [b1, b2, _] = s.b[cloud];
        if s.b[cloud] == [0.0; 3] {
            continue;
        }
        let (a, b) = (m[s.i], m[s.j]);
        let (e, h) = (b2 * dot(b, s.d), b2 * dot(a, s.d));
        gain(&mut g[s.i], each(|c| (e * s.d[c]) - (b1 * b[c])));
        gain(&mut g[s.j], each(|c| (h * s.d[c]) - (b1 * a[c])));
    }
    g
}

/// The field's ten numbers (part 6) at their places.
pub(super) fn tell(e: &Three, f: &Three, v: &mut Nums) {
    let on = |s: usize, k: usize| dot(f[s], e[k]);
    let (x, y, z) = (0, 1, 2);
    v[13] = on(0, z);
    v[14] = (on(1, z) + on(2, z)) - (2.0 * on(0, z));
    v[15] = on(1, x) - on(2, x);
    v[24] = on(0, x);
    v[25] = (on(1, x) + on(2, x)) - (2.0 * on(0, x));
    v[26] = on(1, z) - on(2, z);
    v[34] = on(0, y);
    v[35] = (on(1, y) + on(2, y)) - (2.0 * on(0, y));
    v[39] = on(1, y) - on(2, y);
}

/// The lanes' sum over the places by twos of `v g`.
fn paired(v: &Nums, g: &Nums) -> f64 {
    (0..NUMS).step_by(2).fold(V::default(), |s, k| s + (V(v[k], v[k + 1]) * V(g[k], g[k + 1]))).sum()
}

/// `K`: the slopes on the field at the three sites, on the axes.
fn slopes(g: &Nums) -> Three {
    [
        [g[24] - (2.0 * g[25]), g[34] - (2.0 * g[35]), g[13] - (2.0 * g[14])],
        [g[25] + g[15], g[35] + g[39], g[14] + g[26]],
        [g[25] - g[15], g[35] - g[39], g[14] - g[26]],
    ]
}

/// `T`: the same along x, y and z of the scene.
fn along(k: &Three, e: &Three) -> Three {
    std::array::from_fn(|s| each(|a| ((k[s][0] * e[0][a]) + (k[s][1] * e[1][a])) + (k[s][2] * e[2][a])))
}

impl Form {
    // --------------------------------------------------------------------------------------- part 9

    #[inline(always)]
    fn look(&self, r2: f64) -> (f64, f64) {
        if r2 >= CUT2 {
            return (0.0, 0.0);
        }
        let ih = (STEPS as f64) / CUT2;
        let x = r2 * ih;
        let i = x.trunc();
        let t = x - i;
        let ([a, da], [c, dc]) = (self.far[i as usize], self.far[i as usize + 1]);
        let p = ((3.0 * (c - a)) - (2.0 * da)) - dc;
        let w = ((2.0 * (a - c)) + da) + dc;
        let slope = da + (t * ((2.0 * p) + ((3.0 * t) * w)));
        (a + (t * (da + (t * (p + (t * w))))), slope * ih)
    }

    fn thirds(&self, w: &mut Work, wf: f64) -> f64 {
        /// A partner: its place, its line from `i`, the line's square, its look, one over the square.
        #[derive(Clone, Copy)]
        struct Leg {
            j: usize,
            u: P3,
            r2: f64,
            g: f64,
            d: f64,
            ir: f64,
        }
        let none = Leg { j: 0, u: [1e9; 3], r2: 3e18, g: 0.0, d: 0.0, ir: 0.0 };
        let mut all = 0.0f64;
        let mut at = 0;
        for i in 0..w.o.len() {
            let mut legs = Vec::new();
            while at < w.seats.len() && w.seats[at].i == i {
                let s = &w.seats[at];
                at += 1;
                if s.r2 < CUT2 {
                    let (g, d) = self.look(s.r2);
                    legs.push(Leg { j: s.j, u: s.d.map(|x| -x), r2: s.r2, g, d, ir: 1.0 / s.r2 });
                }
            }
            let n = legs.len();
            legs.push(none);
            let mut force = vec![[0.0f64; 3]; n + 1];
            let mut fi = [V::default(); 3];
            let mut ei = V::default();
            for a in 0..n {
                let mut fa = [V::default(); 3];
                for b in (a + 1..n).step_by(2) {
                    let one = |b: usize| {
                        let (p, q) = (&legs[a], &legs[b]);
                        let s = sub(q.u, p.u);
                        let e = dot(s, s);
                        let (gb, db) = self.look(e);
                        let ie = 1.0 / e;
                        let (aa, cc) = (p.r2, q.r2);
                        let (u, v, w) = ((aa + cc) - e, (aa + e) - cc, (e + cc) - aa);
                        let o = (u * v) * w;
                        let k3 = 0.375 * ((p.ir * ie) * q.ir);
                        let t = 1.0 + (k3 * o);
                        let ac = self.c9 * (p.g * q.g);
                        let g = ac * gb;
                        let k = g * k3;
                        let (vw, uw, uv) = (v * w, u * w, u * v);
                        let x = 2.0 * (((((self.c9 * p.d) * q.g) * gb) * t) + (k * (((vw + uw) - uv) - (o * p.ir))));
                        let y = 2.0 * (((ac * db) * t) + (k * (((uw - vw) + uv) - (o * ie))));
                        let z = 2.0 * (((((self.c9 * p.g) * q.d) * gb) * t) + (k * (((vw - uw) + uv) - (o * q.ir))));
                        let on_i = each(|c| (x * p.u[c]) + (z * q.u[c]));
                        let on_a = each(|c| (y * s[c]) - (x * p.u[c]));
                        let on_b = each(|c| (z * q.u[c]) + (y * s[c]));
                        (g * t, on_i, on_a, on_b)
                    };
                    let (l, m) = (one(b), one(b + 1));
                    ei = ei + V(l.0, m.0);
                    for c in 0..3 {
                        fi[c] = fi[c] + V(l.1[c], m.1[c]);
                        fa[c] = fa[c] + V(l.2[c], m.2[c]);
                    }
                    lose(&mut force[b], l.3);
                    lose(&mut force[b + 1], m.3);
                }
                gain(&mut force[a], fa.map(V::sum));
            }
            all = all + ei.sum();
            gain(&mut w.force[i][0], fi.map(|x| wf * x.sum()));
            for (l, f) in legs[..n].iter().zip(&force) {
                gain(&mut w.force[l.j][0], f.map(|x| wf * x));
            }
        }
        all
    }

    // -------------------------------------------------------------------------------------- part 10

    /// The pushes onto the sites, in kJ/mol/Å. Returns their sizes.
    fn spread(&self, w: &Work, c: &Words, out: &mut [P3]) -> f64 {
        let unit = self.p0 * self.p1;
        let mut size = 0.0f64;
        for i in 0..w.o.len() {
            let t: Three = std::array::from_fn(|a| {
                each(|b| {
                    let e = match (c.whole, c.both) {
                        (true, true) => (c.w[0] * w.fw[i][a][b]) + (c.w[1] * w.fnear[i][a][b]),
                        (true, false) => c.w[0] * w.fw[i][a][b],
                        _ => c.w[0] * w.fnear[i][a][b],
                    };
                    w.force[i][a][b] + (c.q[a] * e)
                })
            });
            let ([gx, gy, gz], [x, _, z]) = (w.turn[i], w.e[i]);
            let (a, b) = (cross(gy, z), cross(x, gy));
            let x = each(|k| gx[k] + a[k]);
            let z = each(|k| gz[k] + b[k]);
            let a = &w.atom[i];
            let on = [
                each(|k| (a[0][k] + ((2.0 * c.kz) * z[k])) + (c.v * t[0][k])),
                each(|k| (a[1][k] - ((c.kz * z[k]) + (c.kx * x[k]))) + ((self.w0 * t[0][k]) + t[1][k])),
                each(|k| (a[2][k] - ((c.kz * z[k]) - (c.kx * x[k]))) + ((self.w0 * t[0][k]) + t[2][k])),
            ];
            for (s, f) in on.into_iter().enumerate() {
                let f = f.map(|x| x * unit);
                out[(3 * i) + s] = f;
                size = size + ((f[0].abs() + f[1].abs()) + f[2].abs());
            }
        }
        size
    }
}

// ------------------------------------------------------------------------------------------- the Mirror

/// Law 6 on the Mirror: its form where it stands, and what the last pass left.
#[derive(Clone, Debug, Default)]
pub struct Whole {
    pub form: Option<Box<Form>>,
    /// The words that every pass writes, and those of the last whole one; `f` is empty.
    pub read: Read,
    pub plant: Plant,
}

impl Mirror {
    /// The rest of the pass (part 11), after the sheets: its energy and its sizes; the forces onto F5.
    pub(super) fn whole_pass(&mut self, wn: f64, wf: f64) -> (f64, f64) {
        let Some(form) = self.whole.form.as_deref() else { return (0.0, 0.0) };
        if wn == 0.0 && wf == 0.0 {
            return (0.0, 0.0);
        }
        let column = self.scene5 == bench::SCENE_COLUMN;
        let s = Scene { r5: &self.r5, n: self.n5, side: self.side5, ext: self.ext5, column };
        let mut r = form.run(&s, wn, wf, self.whole.plant);
        for (f, g) in self.f5.iter_mut().zip(std::mem::take(&mut r.f)) {
            gain(f, g);
        }
        let (pot, sizes) = (r.pot, r.sizes);
        if wf == 0.0 {
            (r.e, r.pot) = (self.whole.read.e, self.whole.read.pot);
        }
        if r.high == 0.0 {
            (r.high, r.side) = (self.whole.read.high, self.whole.read.side);
        }
        self.whole.read = r;
        (pot, sizes)
    }
}

// ------------------------------------------------------------------------------------------- the module

/// This tier's module: the Mirror of the tiers under it, and what `fit5u.rs` lays beside it.
#[derive(Clone)]
pub struct Module {
    pub m: Mirror,
    pub f: fit5u::Formed,
}

/// `llaw` of law 6.
pub const SIX: i32 = 6;

impl Module {
    /// A fresh instance: S5j's with the two maps in the room of this tier. `ymap` and `map` are the heads and the
    /// rows that two data segments lay.
    pub fn new(t: &Table5, l: &law::Table5l, xmap: &[u8], ymap: &[u8], map: &[u8]) -> Module {
        let mut m = Mirror::new_joined(t, l, xmap, &[], &[]);
        let room = [(fit5u::ROW2, fit5u::PAIRS), (fit5u::ROW3, fit5u::TRIPLES)];
        for ((to, from), (row, n)) in [(&mut m.poly.map, ymap), (&mut m.sum.map, map)].into_iter().zip(room) {
            let bytes = fit5u::HEAD + (row * n);
            assert!(from.len() <= bytes, "a map holds {} bytes", from.len());
            *to = from.to_vec();
            to.resize(bytes, 0);
        }
        Module { m, f: fit5u::Formed::default() }
    }

    /// Law 6 stands.
    pub fn six(&self) -> bool {
        self.m.l_now() == SIX
    }

    /// A call of an earlier tier's. Under law 6 its lines read the pairs' function in law 6's own table; what the
    /// pass leaves in `$WU5` is laid after it.
    pub fn call<R>(&mut self, go: impl FnOnce(&mut Mirror) -> R) -> R {
        if !self.six() {
            self.m.whole.form = None;
            return go(&mut self.m);
        }
        let own = self.f.con[fit5u::AT_FUN..][..self.m.poly.tab.len()].to_vec();
        let theirs = std::mem::replace(&mut self.m.poly.tab, own);
        let ret = go(&mut self.m);
        self.m.poly.tab = theirs;
        let (b, r) = (&mut self.f.words, &self.m.whole.read);
        for (at, x) in [(20, r.waves), (24, r.seats), (28, r.close)] {
            put_i32(b, at, x);
        }
        let [near, bent, far, charges] = r.e;
        for (k, x) in [near, bent, far, charges, r.high, r.side, r.pot, r.sizes].into_iter().enumerate() {
            put_f64(b, 160 + (8 * k), x);
        }
        ret
    }

    pub fn u_fit(&mut self) -> i32 {
        self.f.u_fit(&mut self.m)
    }
    /// `u_law`, and the form of the pass where it lays law 6.
    pub fn u_law(&mut self, k: i32, off: i32, fnv: u64) -> i32 {
        let ret = self.f.u_law(&mut self.m, k, off, fnv);
        if ret == 0 {
            let form = || Box::new(Form::laid(&self.f.words, &self.f.tab));
            self.m.whole.form = (k == SIX).then(form);
        }
        ret
    }
    /// The gate laid a word of `$WU5`: the pass reads it from its next look on.
    pub fn reform(&mut self) {
        if self.six() && self.m.whole.form.is_some() {
            self.m.whole.form = Some(Box::new(Form::laid(&self.f.words, &self.f.tab)));
        }
    }
    /// `u_energy(k) -> f64`: 0 to 3 the parts of the last whole pass (hartree), 4 its energy (kJ/mol), 5 the last
    /// pass's sizes (kJ/mol/Å); 0.0 for another `k`.
    pub fn u_energy(&self, k: i32) -> f64 {
        match k {
            0..=3 => get_f64(&self.f.words, 160 + (8 * k as usize)),
            4 | 5 => get_f64(&self.f.words, 176 + (8 * k as usize)),
            _ => 0.0,
        }
    }
    /// `m_set_frame` and `m_use_alloc` under law 6: refused with code 12, and nothing else moves.
    pub fn framed(&mut self) -> bool {
        if self.six() {
            let n = get_i32(&self.f.words, 0) + 1;
            put_i32(&mut self.f.words, 0, n);
            put_i32(&mut self.f.words, 4, 12);
        }
        self.six()
    }
    /// `u_watch` over the pass's own gathering.
    pub fn u_watch(&mut self) -> i32 {
        let Module { m, f } = self;
        f.u_watch(m, |m| m.gathered())
    }
}

impl Mirror {
    /// A row of kind 7 to 10 fails one of law 6's rules, each written so that a NaN fails it: kind 7 and kind 9 keep
    /// law 5's own, no row of kind 8 or 10 stands, and the field's cloud has no word.
    pub(super) fn whole_rows_bad(&self) -> bool {
        let coul = self.row_of(COULOMB_SF).p;
        let seven = (0..8).map(|i| (i, self.term_row(i))).filter(|(_, r)| r.kind == poly5::POLY).any(|(i, r)| {
            let [p0, p1, p2, _, p4, p5] = r.p;
            !(i == poly5::POLY_ROW
                && p0.abs() <= law::AMP_MAX
                && p1 > 0.0
                && p2 > 0.0
                && p4 >= 0.0
                && p5 > p4
                && p5 <= coul[1])
        });
        let of = |b: &[u8], k: usize| get_f64(b, 16 + (8 * k));
        let row = &self.joined.row;
        let nine = get_i32(row, 0) == seat5::PULL
            && !(of(row, 0).abs() <= law::AMP_MAX
                && of(row, 4) > 0.0
                && of(row, 5) > of(row, 4)
                && of(row, 5) <= coul[1]);
        let other = get_i32(&self.sum.row, 0) == sum5::SUM
            || get_i32(row, 0) == seat5::SEAT
            || [seat5::PULL, seat5::SEAT].contains(&get_i32(row, 64));
        seven || nine || other || coul[2] != 0.0
    }

    /// What `fit5u.rs`'s watch reads of the scene as it stands ([`Form::told`]).
    pub fn gathered(&self) -> fit5u::Look {
        let Some(form) = self.whole.form.as_deref() else { return fit5u::Look::default() };
        let column = self.scene5 == bench::SCENE_COLUMN;
        let (v, pairs) = form.told(&Scene { r5: &self.r5, n: self.n5, side: self.side5, ext: self.ext5, column });
        fit5u::Look { v, pairs: pairs.into_iter().map(|(_, _, v)| v).collect() }
    }
}
