\\ JOIN-RATE-2, amendment 4: the frozen integrand (`join_rate2::fe_kernel`, GGS Eqs. 30, 32, 33, 53) in 60 figures at the exact numbers
\\ `join_rate2_pole form` prints, against the form in the distance from the cone. usage: join_rate2_pole form > form.txt; gp -q spike_form.gp
\p 60
lpe(a) = log(1 + exp(a));
lme(a) = log(abs(1 - exp(a)));
I0(y0, y) = -y + lpe((y0 + y)/2) - lpe((y0 - y)/2) + lme((y0 + y)/2) - lme((y0 - y)/2);
f33(x, y0) = x*(lpe(x) - lme(x - y0)) + real(dilog(-exp(x))) - real(dilog(exp(x - y0)));
I1(y0, y) = f33((y0 + y)/2, y0) - f33((y0 - y)/2, y0);
F(G, p, K, u, m) = {
  my(k0 = K + u, c, a1, a0, pre, sa0, sas, l, h0, hs, x0, xs, ax, x2, a2, n0, ns, d);
  c = (2*k0*p - (k0^2 - K^2))/(2*K*p);
  a1 = I1(k0, K); a0 = if(m == "no_i0", 0, I0(k0, K));
  pre = G/(16*Pi*K); sa0 = pre*a1; sas = pre*(k0/K*a1 - (k0^2 - K^2)/(2*K)*a0);
  l = log((k0 + K)/(k0 - K)); h0 = if(m == "no_sh", 0, G/(32*K)*l); hs = if(m == "no_sh", 0, G/(32*K)*(k0/K*l - 2));
  x0 = k0 - h0; xs = K - hs; ax = sa0*x0 - sas*xs; x2 = x0^2 - xs^2; a2 = sa0^2 - sas^2;
  n0 = 2*x0*ax - sa0*(x2 - a2); ns = 2*xs*ax - sas*(x2 - a2); d = (x2 - a2)^2 + 4*ax^2;
  if(m == "half", 2, 4)*(n0*p - ns*p*c)/d * (1/(exp(k0) + 1) + 1/(exp(k0 - p) - 1))
};
L = readstr("form.txt"); w = 0; wp = 0; at = "";
{
for(i = 1, #L, my(t = strsplit(L[i], " "), v, r);
  v = vector(5, j, eval(t[2*j])*2.^eval(t[2*j + 1]));
  r = abs(v[5] - F(v[1], v[2], v[3], v[4], t[1]))*eval(t[12]);
  if(r > w, w = r; at = strprintf("fault %s, G = %.3g, p = %.3g, K = %.3g, u = %.4g", t[1], v[1], v[2], v[3], v[4]));
  \\ the planted fault, held to the same bar: p moved by a part in a million
  wp = max(wp, abs(v[5] - F(v[1], v[2]*(1 + 10^-6), v[3], v[4], t[1]))*eval(t[12])));
printf("%d points: the new form is the frozen integrand to %.2e of the cell's part, against 1e-7 (worst at %s); with p moved by a part in a million, %.2e\n", #L, w, at, wp);
print(if(w < 1e-7, "agree", "DIFFER"), ", the planted fault ", if(wp > 1e-7, "convicted", "PASSES"));
}
quit
