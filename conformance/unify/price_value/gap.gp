\\ The gap between the integral and the hypothesis: is it a product of powers of small numbers and the walk's constants?
\p 60
read("value.gp");
Is = -(16/9)*Pi*log(3); dI = I0 - Is; A = -2*I0/(Pi*log(3)); dA = 32/9 - A; rel = dA/(32/9);
print("gap in I  ", Strprintf("%.22e", dI)); print("gap in A  ", Strprintf("%.22e", dA)); print("relative  ", Strprintf("%.22e", rel));
\\ the gap is known to 4.8e-28 in I: 23 figures of dI
D = 22;
bn = ["2", "3", "5", "7", "pi", "ln2", "ln3", "e"]; bv = [log(2), log(3), log(5), log(7), log(Pi), log(log(2)), log(log(3)), 1];
TH = [0.5, 0.2, 0.1, 0.05, 0.02, 0.01];
mult(x, tag) = { my(lx = log(abs(x)), best = vector(4, i, [10.^9, 0, 0, 0]), nt = 0, v, r, n, m, res, Q, hs = vector(#TH));
  for(k = 1, 6, forsubset([#bv, k], s, v = concat([lx], vecextract(bv, s)); r = lindep(v, D); nt++; n = k + 1;
    if(r[1] != 0, m = vecmax(abs(r)); res = abs(sum(i = 1, n, r[i]*v[i])); Q = max(m, res*10.^D)/10.^(D/n); for(j = 1, #TH, if(Q < TH[j], hs[j]++));
      if(Q < best[4][1], best[4] = [Q, Vec(s), r~, res]; best = vecsort(best, 1)))));
  print("== ", tag, ": ", nt, " bases; counts with Q below ", [0.5, 0.2, 0.1, 0.05, 0.02, 0.01], ": ", hs);
  for(i = 1, 4, print("   Q = ", Strprintf("%.3g", best[i][1]), "   ", vecextract(bn, best[i][2]), "   ", best[i][3], "   residual ", Strprintf("%.2g", best[i][4]))); }
mult(dI, "gap in I, as a product of powers");
mult(dA, "gap in A, as a product of powers");
mult(rel, "relative gap, as a product of powers");
\\ control: a planted product, cut to the same figures
pl = 7*Pi^2*log(3)/(2^15*3^4); pl = round(pl*10^27)/10.^27; mult(pl, "PLANTED 7 pi^2 ln3 / (2^15 3^4)");
mult(dI*1.0000000137, "NOT the gap (scaled by 1 + 1.37e-8)");
\\ additive: the gap against small sets, 22 figures
an = ["1", "pi", "pi^2", "ln2", "ln3", "pi ln3", "sqrt3", "pi sqrt3", "ln3^2", "pi^3", "pi^2 ln3", "zeta3", "G", "exp(-pi)", "exp(-2pi)", "exp(-pi sqrt3)", "exp(-pi^2)", "exp(-pi/sqrt3)", "3^-9", "2^-15"];
av = [1, Pi, Pi^2, log(2), log(3), Pi*log(3), sqrt(3), Pi*sqrt(3), log(3)^2, Pi^3, Pi^2*log(3), zeta(3), Catalan, exp(-Pi), exp(-2*Pi), exp(-Pi*sqrt(3)), exp(-Pi^2), exp(-Pi/sqrt(3)), 3.^-9, 2.^-15];
addt(x, tag) = { my(best = vector(4, i, [10.^9, 0, 0, 0]), nt = 0, v, r, n, m, res, Q, hs = vector(#TH));
  for(k = 1, 3, forsubset([#av, k], s, v = concat([x], vecextract(av, s)); r = lindep(v, D); nt++; n = k + 1;
    if(r[1] != 0, m = vecmax(abs(r)); res = abs(sum(i = 1, n, r[i]*v[i])); Q = max(m, res*10.^D)/10.^(D/n); for(j = 1, #TH, if(Q < TH[j], hs[j]++));
      if(Q < best[4][1], best[4] = [Q, Vec(s), r~, res]; best = vecsort(best, 1)))));
  print("== ", tag, ": ", nt, " bases; counts with Q below ", [0.5, 0.2, 0.1, 0.05, 0.02, 0.01], ": ", hs);
  for(i = 1, 4, print("   Q = ", Strprintf("%.3g", best[i][1]), "   ", vecextract(an, best[i][2]), "   ", best[i][3], "   residual ", Strprintf("%.2g", best[i][4]))); }
addt(dI*10^5, "gap in I times 1e5, additive");
addt(dA*10^5, "gap in A times 1e5, additive");
quit
