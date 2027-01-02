\\ Closed-form search for the band integral I, scored on coefficients and residual together.
\\ For a basis of K numbers (the form of I and K-1 constants) the shortest relation r is found on DIG figures and scored
\\   Q = max(largest coefficient, 10^DIG x |r.v|) / 10^(DIG/K).
\\ A relation that holds to the figures given has Q = (largest coefficient)/10^(DIG/K), far below 1. Chance gives Q near 1, with
\\ P(Q < t) falling like t^K, so the surprise of a basis is S = N_K x Q^K, N_K the number of bases of that size searched.
\\ Chance gives a smallest S near 1; a true relation gives S many orders below.
\p 60
read("value.gp");
D = DIG;
cl2(x) = imag(polylog(2, exp(I*x)));
s2 = sqrt(2); s3 = sqrt(3); s5 = sqrt(5); s6 = sqrt(6); l2 = log(2); l3 = log(3); l5 = log(5); G = Catalan; z3 = zeta(3);
phi = (1+s5)/2; th = asin(1/phi); at2 = atan(s2); C3 = cl2(Pi/3); C4 = cl2(Pi/4); C6 = cl2(Pi/6);
g3 = gamma(1/3); g4 = gamma(1/4); g24 = gamma(1/24)*gamma(5/24)*gamma(7/24)*gamma(11/24);
Wf = 3*g3^6/(2^(14/3)*Pi^4); Wb = g4^4/(4*Pi^3); Ws = s6/(96*Pi^3)*g24;
\\ pool 1, wide: used on I, I/pi, I/pi^2, I/pi^3
{n1 = ["1","pi","1/pi","sqrt2","sqrt3","sqrt6","sqrt5","ln2","ln3","ln5","ln(1+sqrt2)","ln(2+sqrt3)","ln(phi)","atan(sqrt2)","theta",
 "ln2^2","ln3^2","ln2 ln3","Li2(1/3)","G","Cl2(pi/3)","Cl2(pi/4)","Cl2(pi/6)","zeta3","sqrt3 ln3","sqrt3 ln2","sqrt2 ln3","sqrt2 ln2","sqrt2 atan(sqrt2)",
 "atan(sqrt2) ln3","atan(sqrt2)^2","W_fcc","W_bcc","W_sc","1/W_fcc","1/W_bcc","1/W_sc","G(1/3)^3","G(1/4)^2/sqrt(pi)","sqrt(pi)/G(1/4)^2","1/G(1/3)^3","sqrt3 Cl2(pi/3)","sqrt2 G"];}
{v1 = [1, Pi, 1/Pi, s2, s3, s6, s5, l2, l3, l5, log(1+s2), log(2+s3), log(phi), at2, th,
 l2^2, l3^2, l2*l3, real(polylog(2,1/3)), G, C3, C4, C6, z3, s3*l3, s3*l2, s2*l3, s2*l2, s2*at2,
 at2*l3, at2^2, Wf, Wb, Ws, 1/Wf, 1/Wb, 1/Ws, g3^3, g4^2/sqrt(Pi), sqrt(Pi)/g4^2, 1/g3^3, s3*C3, s2*G];}
\\ pool 2, the walk's own constants (the record's exact results hold sqrt 3, ln 3 and small integers): used on I alone, larger bases
{n2 = ["1","pi","pi^2","pi^3","sqrt3","pi sqrt3","pi^2 sqrt3","ln3","pi ln3","pi^2 ln3","sqrt3 ln3","pi sqrt3 ln3","ln2","pi ln2","sqrt2","pi sqrt2","ln3^2","pi ln3^2"];}
{v2 = [1, Pi, Pi^2, Pi^3, s3, Pi*s3, Pi^2*s3, l3, Pi*l3, Pi^2*l3, s3*l3, Pi*s3*l3, l2, Pi*l2, s2, Pi*s2, l3^2, Pi*l3^2];}
if(#n1 != #v1 || #n2 != #v2, error("names and values differ"));
li(n, x) = real(polylog(n, x));
{n4 = ["1", "pi", "ln2", "ln3",
 "pi^2", "pi ln2", "pi ln3", "ln2^2", "ln2 ln3", "ln3^2", "G", "Cl2(pi/3)", "Cl2(pi/6)", "Cl2(pi/4)", "Li2(1/3)", "Li2(1/4)",
 "pi^3", "pi^2 ln2", "pi^2 ln3", "pi ln2^2", "pi ln2 ln3", "pi ln3^2", "ln2^3", "ln3^3", "ln2^2 ln3", "ln2 ln3^2", "zeta3", "pi G", "pi Cl2(pi/3)", "pi Cl2(pi/6)", "pi Cl2(pi/4)",
 "G ln2", "G ln3", "Cl2(pi/3) ln2", "Cl2(pi/3) ln3", "Li3(1/2)", "Li3(1/3)", "Li3(-1/3)", "Li3(1/4)", "Li3(2/3)", "pi Li2(1/3)", "ln3 Li2(1/3)", "Im Li3(e^(i pi/6))", "Re Li3((1+i)/2)", "Im Li3((1+i)/2)"];}
{v4 = [1, Pi, l2, l3,
 Pi^2, Pi*l2, Pi*l3, l2^2, l2*l3, l3^2, G, C3, C6, C4, li(2,1/3), li(2,1/4),
 Pi^3, Pi^2*l2, Pi^2*l3, Pi*l2^2, Pi*l2*l3, Pi*l3^2, l2^3, l3^3, l2^2*l3, l2*l3^2, z3, Pi*G, Pi*C3, Pi*C6, Pi*C4,
 G*l2, G*l3, C3*l2, C3*l3, li(3,1/2), li(3,1/3), li(3,-1/3), li(3,1/4), li(3,2/3), Pi*li(2,1/3), l3*li(2,1/3), imag(polylog(3, exp(I*Pi/6))), real(polylog(3, (1+I)/2)), imag(polylog(3, (1+I)/2))];}
if(#n4 != #v4, error("names and values differ"));
read("lpool_values.gp");
an = ["1", "pi", "pi^2", "ln2", "ln3"]; av = [1, Pi, Pi^2, log(2), log(3)];
nL = concat(an, LN); vL = concat(av, LV);
keep(s) = { my(ok = 0); if(#strsplit(s, "chi_") > 1 || #strsplit(s, "zeta") > 1, ok = 1);
  foreach(["E24,","E27,","E32,","E36,","E48,","E64,","E72,","E108,","E144,","f3_8_","f3_12_","f3_16_","f3_24_","f3_27_","f3_32_","f3_36_","f3_48_"], t, if(#strsplit(s, t) > 1, ok = 1)); ok; }
ri = List([1,2,3,4,5]); for(i = 1, #LN, if(keep(LN[i]), listput(ri, 5 + i))); ri = Vec(ri);
nR = vecextract(nL, ri); vR = vecextract(vL, ri);
TH = [0.5, 0.2, 0.1, 0.05, 0.02, 0.01, 0.005, 0.002, 0.001, 0.0002];
NB = 8;
\\ forms of I: names and values
forms(I1, kl, sd, sn) = { my(L = List(), N = List()); foreach(kl, k, for(j = 1, #sd, listput(L, I1*Pi^k*sd[j]); listput(N, Str("I", if(k, Str(" pi^", k), ""), sn[j])))); [Vec(L), Vec(N)]; }
\\ the search: every basis of kmin..kmax constants of the pool, on every form
search(I1, kl, sd, sn, pn, pv, kmin, kmax, tag) = { my(F = forms(I1, kl, sd, sn), nf = #F[1], np = #pv, NK = vector(kmax, k, nf*binomial(np, k)), cnt = vector(kmax), mn = vector(kmax, k, 10.^9), hs = matrix(kmax, #TH),
    best = vector(NB, i, [10.^30, 0, 0, 0, 0, 0]), v, r, n, m, res, Q, S);
  for(f = 1, nf, for(k = kmin, kmax, n = k + 1; forsubset([np, k], s, v = concat([F[1][f]], vecextract(pv, s)); r = lindep(v, D); cnt[k]++;
    if(r[1] != 0, m = vecmax(abs(r)); res = abs(sum(i = 1, n, r[i]*v[i])); Q = max(m, res*10.^D)/10.^(D/n); if(Q < mn[k], mn[k] = Q);
      for(j = 1, #TH, if(Q < TH[j], hs[k, j]++));
      S = NK[k]*Q^n; if(S < best[NB][1], best[NB] = [S, Q, f, Vec(s), r~, res]; best = vecsort(best, 1))))));
  print("== ", tag, ": ", np, " constants, bases of ", kmin, " to ", kmax, ", ", nf, " forms of I, figures ", D);
  print("   counts are of bases with Q below 0.5, 0.2, 0.1, 0.05, 0.02, 0.01, 0.005, 0.002, 0.001, 0.0002");
  for(k = kmin, kmax, print("   bases of ", k, ": ", cnt[k], " searched, smallest Q ", Strprintf("%.4g", mn[k]), ", N^(-1/K) = ", Strprintf("%.3g", (1./NK[k])^(1/(k+1))), ";  counts ", hs[k, ]));
  for(i = 1, NB, if(best[i][3] != 0, print("   S = ", Strprintf("%.3g", best[i][1]), "  Q = ", Strprintf("%.3g", best[i][2]), "   ", F[2][best[i][3]], " with ", vecextract(pn, best[i][4]), "   ", best[i][5], "   residual ", Strprintf("%.2g", best[i][6]))));
  best[1][1]; }
cut(x) = round(x*10^(D+1))/10.^(D+1);  \\ a planted number is cut where the integral's own error sits, one figure past D
idx(pn, nm) = { my(k = 0); for(i = 1, #pn, if(pn[i] == nm, k = i)); if(k == 0, error("no constant ", nm)); k; }
\\ a planted relation: the basis that holds it, scored the same way against N bases of its size
plant(x, pn, pv, names, NKk, tag) = { my(v = concat([x], vector(#names, i, pv[idx(pn, names[i])])), r = lindep(v, D), n = #v, m = vecmax(abs(r)), res = abs(sum(i = 1, n, r[i]*v[i])), Q = max(m, res*10.^D)/10.^(D/n));
  print("CONTROL ", tag, ": found ", r~, "   Q = ", Strprintf("%.3g", Q), "   S = ", Strprintf("%.3g", NKk*Q^n)); }
one = [1]; onen = [""]; r4 = [1, sqrt(2), sqrt(3), sqrt(6)]; r4n = ["", " sqrt2", " sqrt3", " sqrt6"]; r5 = [sqrt(5), sqrt(7), sqrt(11), sqrt(15), sqrt(19)]; r5n = [" sqrt5", " sqrt7", " sqrt11", " sqrt15", " sqrt19"];
lv(s) = vL[idx(nL, s)];
if(MODE == "w1", search(I0, [0, -1, -2, -3], one, onen, n1, v1, 1, 5, "wide pool"));
if(MODE == "w2", search(I0, [0], one, onen, n2, v2, 1, 7, "the walk's constants"));
if(MODE == "pl", search(I0, [0], r4, r4n, n4, v4, 1, 5, "polylogarithms to weight 3"));
if(MODE == "L3", search(I0, [1, 0, -1, -2, -3, -4], r4, r4n, nL, vL, 1, 3, "L-series, full pool"));
if(MODE == "L4", search(I0, [0, -1, -2, -3, -4], [1, sqrt(3)], ["", " sqrt3"], nR, vR, 4, 4, "L-series, levels built from 2 and 3"));
if(MODE == "LN", search(I0, [1, 0, -1, -2, -3, -4], r5, r5n, nL, vL, 1, 3, "L-series, full pool, square roots of the other levels"));
if(MODE == "sh", search(I0 + 1.37e-9, [1, 0, -1, -2, -3, -4], r4, r4n, nL, vL, 1, 3, "NOT the integral (shifted by 1.37e-9): L-series, full pool"));
if(MODE == "w2s", for(j = 1, 20, search(I0 + j*1.37e-9, [0], one, onen, n2, v2, 1, 7, Str("NOT the integral (shift ", j, "): the walk's constants"))));
if(MODE == "w1s", search(I0 + 1.37e-9, [0, -1, -2, -3], one, onen, n1, v1, 1, 4, "NOT the integral (shifted): wide pool, bases to 4"));
if(MODE == "pls", search(I0 + 1.37e-9, [0], r4, r4n, n4, v4, 1, 4, "NOT the integral (shifted): polylogarithms, bases to 4"));
if(MODE == "vol", D = 30; search(4.959683180807099818038630347803206, [0, -1, -2, -3], one, onen, n1, v1, 1, 4, "THE BAND'S VOLUME V (read I as V), wide pool"));
{if(MODE == "ct",
  plant(cut(-(16/9)*Pi*l3 + Pi*at2/7 - Pi^2/11)/Pi, n1, v1, ["ln3", "atan(sqrt2)", "pi"], 4*binomial(43, 3), "wide pool, I/pi = -(16/9) ln3 + atan(sqrt2)/7 - pi/11");
  plant(cut(Pi^2*(3*l3/7 - 5*s3/4 + Wb/2 - 2*G/7 + 1/4))/Pi^2, n1, v1, ["ln3", "sqrt3", "W_bcc", "G", "1"], 4*binomial(43, 5), "wide pool, I/pi^2 = 3 ln3/7 - 5 sqrt3/4 + W_bcc/2 - 2G/7 + 1/4");
  plant(cut(-(16/9)*Pi*l3 + Pi/3 - 5*s3*l3/12 + 7*Pi*s3/36 - 3/8 + Pi^2/24), n2, v2, ["pi ln3", "pi", "sqrt3 ln3", "pi sqrt3", "1", "pi^2"], binomial(18, 6), "walk constants, I = -(16/9) pi ln3 + pi/3 - 5 sqrt3 ln3/12 + 7 pi sqrt3/36 - 3/8 + pi^2/24");
  plant(cut((-(16/9)*Pi*l3 + (5/12)*z3 - (3/8)*Pi*C3 + (7/6)*l2*l3 + Pi^3/27)/sqrt(3))*sqrt(3), n4, v4, ["pi ln3", "zeta3", "pi Cl2(pi/3)", "ln2 ln3", "pi^3"], 4*binomial(45, 5), "polylogarithms, sqrt3 I = -(16/9) pi ln3 + 5/12 zeta3 - 3/8 pi Cl2(pi/3) + 7/6 ln2 ln3 + pi^3/27");
  plant(cut(Pi^2*((3/5)*lv("L(E27,3)") - (2/7)*lv("L(chi_-3,2)") + 1/4))/Pi^2, nL, vL, ["L(E27,3)", "L(chi_-3,2)", "1"], 24*binomial(128, 3), "L-series, I/pi^2 = 3/5 L(E27,3) - 2/7 L(chi_-3,2) + 1/4");
  plant(cut(Pi^3*sqrt(3)*((5/9)*lv("L(f3_12_-3_1,3)") + (1/6)*lv("L(chi_-4,2)") - (4/3)*log(3) + (1/8)*lv("L(E36,2)")))/Pi^3*sqrt(3), nL, vL, ["L(f3_12_-3_1,3)", "L(chi_-4,2)", "ln3", "L(E36,2)"], 10*binomial(60, 4), "L-series, sqrt3 I/pi^3 = 3 (5/9 L(f3 level 12,3) + 1/6 G - 4/3 ln3 + 1/8 L(E36,2))");
  plant(cut(-(16/9)*Pi*l3), n2, v2, ["pi ln3"], 18, "the hypothesis itself, I = -(16/9) pi ln3");
  plant(I0, n2, v2, ["pi ln3"], 18, "THE INTEGRAL against pi ln3 alone"))}
quit
