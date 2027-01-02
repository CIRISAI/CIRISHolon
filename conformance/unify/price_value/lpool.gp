\\ L-series pool for the band integral. Builds the L-values once and writes them to lpool_values.gp.
\p 60
nm = List(); vl = List();
add(n, v) = { listput(nm, n); listput(vl, real(v)); }
\\ Dirichlet L-values that are not elementary: odd characters at even s, even characters at odd s
{foreach([-3,-4,-7,-8,-11,-15,-20,-24], d, add(Str("L(chi_", d, ",2)"), lfun(d, 2)));}
{foreach([-3,-4,-8], d, add(Str("L(chi_", d, ",4)"), lfun(d, 4)));}
add("zeta(3)", zeta(3)); add("zeta(5)", zeta(5));
{foreach([5,8,12,24], d, add(Str("L(chi_", d, ",3)"), lfun(d, 3)));}
\\ elliptic curves over Q of small conductor (the conductor is computed, not assumed)
{cv = [[0,-1,1,-10,-20],[1,0,1,4,-6],[1,1,1,-10,-10],[1,-1,1,-1,-14],[0,1,1,-9,-15],[0,1,0,4,4],[1,0,0,-4,-1],[0,-1,0,-4,4],[0,0,1,0,-7],
       [0,0,0,4,0],[0,0,0,0,1],[0,1,0,-4,-4],[1,-1,0,-2,-1],[0,0,0,-4,0],[0,0,0,6,-7],[0,0,0,0,4],[0,0,0,0,-1],[0,0,0,-1,0],[0,0,0,0,-2],[0,0,0,-3,0]];}
seen = List();
{for(i = 1, #cv, E = ellinit(cv[i]); N = ellglobalred(E)[1]; a5 = [ellap(E,5), ellap(E,7), ellap(E,11), ellap(E,13)]; key = Str(N, a5);
   dup = 0; for(j = 1, #seen, if(seen[j] == key, dup = 1)); if(dup, next); listput(seen, key);
   add(Str("L(E", N, ",2)"), lfun(E, 2)); add(Str("L(E", N, ",3)"), lfun(E, 3)));}
\\ weight 3 newforms with rational coefficients (they have complex multiplication), quadratic character D
{w3 = [[7,-7],[8,-8],[11,-11],[12,-3],[12,-4],[15,-15],[15,-3],[16,-4],[16,-8],[19,-19],[20,-4],[20,-20],[24,-3],[24,-8],[24,-24],[27,-3],[32,-4],[32,-8],[36,-3],[36,-4],[48,-3],[48,-4]];}
{for(i = 1, #w3, N = w3[i][1]; d = w3[i][2];
   iferr(mf = mfinit([N, 3, d], 0); if(mfdim(mf) == 0, next); B = mfeigenbasis(mf); fl = mffields(mf);
     for(j = 1, #B, if(poldegree(fl[j]) == 1, L = lfunmf(mf, B[j]); add(Str("L(f3_", N, "_", d, "_", j, ",2)"), lfun(L, 2)); add(Str("L(f3_", N, "_", d, "_", j, ",3)"), lfun(L, 3)))),
     e, print("skipped weight 3 level ", N, " character ", d)));}
\\ weight 4 newforms with rational coefficients, trivial character
{foreach([5,6,7,8,9,10,12,13,16,18,24,27,32,36], N,
   iferr(mf = mfinit([N, 4], 0); if(mfdim(mf) == 0, next); B = mfeigenbasis(mf); fl = mffields(mf);
     for(j = 1, #B, if(poldegree(fl[j]) == 1, L = lfunmf(mf, B[j]); add(Str("L(f4_", N, "_", j, ",2)"), lfun(L, 2)); add(Str("L(f4_", N, "_", j, ",3)"), lfun(L, 3)))),
     e, print("skipped weight 4 level ", N)));}
print(#nm, " L-values");
for(i = 1, #nm, print("  ", nm[i], " = ", precision(vl[i], 28)));
write("lpool_values.gp", "LN = ", Vec(nm), ";");
write("lpool_values.gp", "LV = ", Vec(vl), ";");
quit
