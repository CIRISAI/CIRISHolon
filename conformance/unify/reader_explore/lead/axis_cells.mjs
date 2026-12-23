// Cells of the AXIS line: one pulse (angle theta) and a held pair (six pulses, angle 6 theta), q = -1/3.
const th = Math.PI / 24, q = -1 / 3;
const kn = (t) => Math.cos(t / 2) ** 2;                                   // along colour's axis n
const kp = (t, q) => Math.cos(t / 2) ** 2 * Math.cos(2 * t * q) + 0.5 * Math.sin(t) * Math.sin(2 * t * q); // across n
const kx = (t, q) => kn(t) / 3 + (2 / 3) * kp(t, q);                      // x: weights 1/3 and 2/3
const f = (x) => x.toPrecision(10);
console.log('one pulse  keep_n', f(kn(th)), 'keep_perp', f(kp(th, q)), 'keep_x', f(kx(th, q)));
console.log('one pulse  loss_n', f(1 - kn(th)), 'loss_perp', f(1 - kp(th, q)), 'loss_x', f(1 - kx(th, q)));
console.log('cell axis kept   (1-keep_n)/(1-keep_x)   =', f((1 - kn(th)) / (1 - kx(th, q))));
console.log('cell across      (1-keep_perp)/(1-keep_x) =', f((1 - kp(th, q)) / (1 - kx(th, q))));
console.log('edge low  sqrt(cell kept x 1)  =', f(Math.sqrt((1 - kn(th)) / (1 - kx(th, q)))));
console.log('edge high sqrt(1 x cell across) =', f(Math.sqrt((1 - kp(th, q)) / (1 - kx(th, q)))));
console.log('held pair  loss_n', f(1 - kn(6 * th)), 'loss_x', f(1 - kx(6 * th, q)), 'ratio', f((1 - kn(6 * th)) / (1 - kx(6 * th, q))));
console.log('g_count n', f(6 * (1 - kn(th))), 'g_count x', f(6 * (1 - kx(th, q))));
