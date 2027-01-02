\p 40
read("value.gp");
A = -2*I0/(Pi*log(3));
c = contfrac(A, , 40); M = contfracpnqn(c, #c - 1);
print("continued fraction of A: ", c);
for(j = 1, matsize(M)[2], my(p = M[1, j], q = M[2, j], e = abs(A - p/q)); if(q > 1 && q < 10^16, print("   ", p, "/", q, "   misses A by ", Strprintf("%.2g", e))));
quit
