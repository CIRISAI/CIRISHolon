// hand2.mjs: a second estimate of the mirror ratio, from the explorer's q32 values at three charges (L = 16, beat 1, PAIR_B).
// In q32 the singlet projector acts on no pair, so the contact is exp[-i theta q A(x)A] and theta -> -theta is q -> -q.
const off = 2.3542e-3, s = { '-1/3': 2.6313e-3 - off, '0': 2.3542e-3 - off, '2/3': 2.0581e-3 - off };
// shift(q) = a q + b q^2 through q = -1/3 and q = 2/3 (it is zero at q = 0 as seen)
const b = (2 * s['-1/3'] + s['2/3']) * 9 / 6, a = (b / 9 - s['-1/3']) * 3;
const sp = a / 3 + b / 9;
console.log(`shifts: q=-1/3 ${s['-1/3'].toExponential(4)}, q=0 ${s['0'].toExponential(4)}, q=2/3 ${s['2/3'].toExponential(4)}; a = ${a.toExponential(4)}, b = ${b.toExponential(4)}`);
console.log(`shift at q = +1/3 by the two-term form: ${sp.toExponential(4)}; W3 = ${(off + sp).toExponential(4)}; m = ${(sp / s['-1/3']).toFixed(3)}; middle of m and 0: ${(sp / s['-1/3'] / 2).toFixed(3)}`);
