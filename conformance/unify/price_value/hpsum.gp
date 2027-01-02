\\ Sum the boxes of the quadruple-precision passes (hp_lo.log, hp_hi.log) and compare them box by box.
\\ Run from this folder: gp -q hpsum.gp
\p 45
box(f) = { my(L = readstr(f), V = vector(16), cur = 0, t, kv);
  for(i = 1, #L, t = select(x -> #x > 0, strsplit(L[i], " "));
    if(#t >= 4 && t[1] == "box", cur = eval(t[#t]));
    if(#t >= 1 && strsplit(t[1], "=")[1] == "nt", for(j = 1, #t, kv = strsplit(t[j], "="); if(kv[1] == "only", V[eval(kv[2]) + 1] = cur))));
  V; }
{ my(lo, hi, slo, shi); lo = box("hp_lo.log"); hi = box("hp_hi.log"); slo = vecsum(lo); shi = vecsum(hi);
  for(i = 1, 16, print("  box ", i - 1, "   hi - lo = ", Strprintf("%+.3e", hi[i] - lo[i])));
  print("I lo = ", Strprintf("%.36f", slo)); print("I hi = ", Strprintf("%.36f", shi)); print("hi - lo = ", Strprintf("%+.3e", shi - slo)); }
quit
