IP = -6.135774307794478597489455421418; I6 = -5.675894334713330520794660749572813; I7 = -5.622274672848561006231749015427113; I9 = -5.565722385777514394800818964270661;
\p 30
\\ The controls' question, off stake: does a finer cut's coefficient sit on a fraction p/q with q <= 100?
A(I) = -2*I/(Pi*log(3));
near(a, Q) = { my(best = 1, bp = 0, bq = 1, d, p); for(q = 1, Q, p = round(a*q); d = abs(a - p/q); if(d < best, best = d; bp = p; bq = q)); [bp, bq, best]; }
cnt(Q) = { my(s = 0); for(q = 1, Q, for(p = 3*q, 4*q - 1, if(gcd(p, q) == 1, s++))); s; }
print("fractions in [3,4) with q <= 100: ", cnt(100), ";  q <= 12: ", cnt(12));
{ my(v = [["P ", IP], ["d6", I6], ["d7", I7], ["d9", I9]], a, r, r12);
  for(i = 1, #v, a = A(v[i][2]); r = near(a, 100); r12 = near(a, 12);
    print(v[i][1], "  I = ", Strprintf("%.10f", v[i][2]), "  A = ", Strprintf("%.8f", a),
      "   nearest q<=100: ", r[1], "/", r[2], " off by ", Strprintf("%.2e", r[3]),
      "   nearest q<=12: ", r12[1], "/", r12[2], " off by ", Strprintf("%.2e", r12[3]))); }
print("chance that one number in [3,4) lies within 1.2e-6 of one of them: ", Strprintf("%.4f", 2*1.2e-6*cnt(100)));
quit
