\\ Third pass against the second, box by box, and the value with the third pass's boxes put in.
\p 45
box(f) = { my(L = readstr(f), V = vector(16), cur = 0, t, kv);
  for(i = 1, #L, t = select(x -> #x > 0, strsplit(L[i], " "));
    if(#t >= 4 && t[1] == "box", cur = eval(t[#t]));
    if(#t >= 1 && strsplit(t[1], "=")[1] == "nt", for(j = 1, #t, kv = strsplit(t[j], "="); if(kv[1] == "only", V[eval(kv[2]) + 1] = cur))));
  V; }
{ my(lo, hi, h3, s, n = 0, d = 0); lo = box("hp_lo.log"); hi = box("hp_hi.log"); h3 = box("hp_hi3.log"); s = vecsum(hi);
  for(i = 1, 16, if(h3[i] != 0, n++; d += h3[i] - hi[i]; print("  box ", i - 1, "   third - second = ", Strprintf("%+.3e", h3[i] - hi[i]), "   second - first = ", Strprintf("%+.3e", hi[i] - lo[i]))));
  print(n, " boxes in the third pass; their sum moves the value by ", Strprintf("%+.3e", d));
  print("I with the third pass's boxes = ", Strprintf("%.36f", s + d)); }
quit
