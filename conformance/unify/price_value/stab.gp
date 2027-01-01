\\ stability of the lowest-scoring candidates: a true relation is found with the same whole numbers at every figure count that can hold it
\p 60
read("value.gp"); read("lpool_values.gp");
lv(s) = { my(k = 0); for(i = 1, #LN, if(LN[i] == s, k = i)); if(k == 0, error("no L-value ", s)); LV[k]; }
cl2(x) = imag(polylog(2, exp(I*x)));
tst(tag, v) = { print(tag); forstep(d = 22, 28, 2, my(r = lindep(v, d)); print("   figures ", d, ": ", r~, "   residual ", Strprintf("%.2g", abs(sum(i = 1, #v, r[i]*v[i]))))); }
tst("L-series: I pi^-4 with L(f4 level 5, 3), L(f4 level 36, 2)", [I0/Pi^4, lv("L(f4_5_1,3)"), lv("L(f4_36_1,2)")]);
tst("L-series: I pi^-4 sqrt2 with zeta(5), L(f4 level 7, 2)", [I0/Pi^4*sqrt(2), zeta(5), lv("L(f4_7_1,2)")]);
tst("L-series, bases of 4: I pi^-2 sqrt3 with ln2, L(chi_-4,4), zeta(5), L(f3 level 27, 3)", [I0/Pi^2*sqrt(3), log(2), lv("L(chi_-4,4)"), zeta(5), lv("L(f3_27_-3_1,3)")]);
tst("wide: I pi^-3 with Li2(1/3), Cl2(pi/6)", [I0/Pi^3, real(polylog(2, 1/3)), cl2(Pi/6)]);
tst("polylogarithms: I with ln2, Cl2(pi/3), pi^2 ln2, G ln3", [I0, log(2), cl2(Pi/3), Pi^2*log(2), Catalan*log(3)]);
tst("walk constants: I with pi sqrt3, pi ln3, pi^2 ln3, pi ln2, sqrt2, pi sqrt2, pi ln3^2", [I0, Pi*sqrt(3), Pi*log(3), Pi^2*log(3), Pi*log(2), sqrt(2), Pi*sqrt(2), Pi*log(3)^2]);
\\ the same test on a planted relation
x = round(Pi^2*((3/5)*lv("L(E27,3)") - (2/7)*lv("L(chi_-3,2)") + 1/4)*10^28)/10.^28;
tst("PLANTED: pi^2 (3/5 L(E27,3) - 2/7 L(chi_-3,2) + 1/4)", [x/Pi^2, lv("L(E27,3)"), lv("L(chi_-3,2)"), 1]);
quit
