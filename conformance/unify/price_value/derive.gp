\p 40
I0 = -6.135774307794478597489455421418285840;
A = -2*I0/(Pi*log(3)); X = -I0/(8*Pi^3) - 1/(24*Pi^2);
print("I            = ", precision(I0, 31));
print("A            = ", precision(A, 31));
print("32/9 - A     = ", precision(32/9 - A, 12), "   relative ", precision((32/9 - A)/(32/9), 6));
print("I - I*       = ", precision(I0 + 16*Pi*log(3)/9, 14));
print("price X      = ", precision(X, 31));
print("X at 32/9    = ", precision((16*log(3) - 3)/(72*Pi^2), 20));
print("16 pi^2 X    = ", precision(16*Pi^2*X, 31));
print("-2I/pi       = ", precision(-2*I0/Pi, 31));
print("kernel read I_hat - I = ", precision(-6.1357743003560 - I0, 6), "   (the read's error in I: ", precision(2.33774e-8*Pi*log(3)/2, 4), ")");
print("17-figure scratch value - I = ", precision(-6.1357743077944786 - I0, 4));
quit
