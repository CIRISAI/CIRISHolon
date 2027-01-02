\p 60
cl2(x) = imag(polylog(2, exp(I*x)));
Ihi = -6.135774307794478597489455421418285840; Ilo = -6.135774307794478597489455421902397838;
r = [1423, -11115, -8554, 4094, -2872];
f(x) = r[1]*x + r[2]*log(2) + r[3]*cl2(Pi/3) + r[4]*Pi^2*log(2) + r[5]*Catalan*log(3);
print("polylog candidate: residual with the second pass ", Strprintf("%.3e", f(Ihi)), "   with the first pass ", Strprintf("%.3e", f(Ilo)));
print("   the value it would need: I = ", Strprintf("%.34f", Ihi - f(Ihi)/1423), "   second pass minus that: ", Strprintf("%.3e", f(Ihi)/1423));
quit
