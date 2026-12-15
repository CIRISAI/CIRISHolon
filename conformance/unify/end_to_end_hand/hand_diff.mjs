// The hand as the difference of light's and the electron's one-loop prices on HAND-6's ladder
// (first-order carrier, conformance/unify/HAND6_RESULTS.md lines 1-10 and 82-85), against the three asks.
// Regime: d(lambda) linear between ladder points; every answer is checked to fall inside the segment it uses.
const ladder = [ // lambda, delta_gamma, delta_f
  [0.82, -5.803916924e-2, 0.022291809484],
  [0.86, -1.396986796e-2, 0.022116210827],
  [0.90, 6.614754691e-3, 0.021923451550],
  [0.95, 2.282753457e-2, 0.021659187058],
  [1.00, 3.414723001e-2, 0.0213699295377],
];
const nu = 0.5129;               // PLACE-MOVE-1: n eps = nu
const asks = { ct: 1.88e-4, ripples: 1.198e-5, ripplesLean: 1.21e-5 };
const shares = { whole: 1, light: 3 / 16 };
const d = ladder.map(([l, g, f]) => [l, g - f]);
const segs = d.slice(1).map((p, i) => ({ a: d[i], b: p, k: (p[1] - d[i][1]) / (p[0] - d[i][0]) }));
const seg = segs.find(s => s.a[1] < 0 && s.b[1] >= 0);
const lstar = seg.a[0] - seg.a[1] / seg.k;
const out = [];
out.push(`d(lambda): ${d.map(([l, x]) => `${l}: ${x.toExponential(6)}`).join(', ')}`);
out.push(`root segment [${seg.a[0]}, ${seg.b[0]}], slope ${seg.k.toPrecision(7)}, lambda* = ${lstar.toFixed(6)}`);
for (const [sn, s] of Object.entries(shares)) {
  for (const [an, a] of Object.entries(asks)) {
    const dl = a / (s * seg.k);
    const inside = lstar + dl <= seg.b[0] && lstar - dl >= seg.a[0];
    out.push(`share ${sn}: hand = ${a} at |lambda - lambda*| = ${dl.toExponential(4)} (${an}); inside the segment: ${inside}`);
  }
  const h1 = s * d[d.length - 1][1];
  out.push(`share ${sn}: hand at lambda = 1 is ${h1.toExponential(6)}; the place's gap ${(nu / h1).toFixed(2)} frames; meets nu/(2t) at t = ${(nu / (2 * h1)).toFixed(2)}; over the ripples' 1.21e-5 by ${(h1 / 1.21e-5).toFixed(1)}; over c/t's 1.88e-4 by ${(h1 / 1.88e-4).toFixed(2)}`);
}
const x0 = 0.0213699295377;
out.push(`for comparison, X_0: gap ${(nu / x0).toFixed(2)}; (3/16) X_0: gap ${(nu / (3 / 16 * x0)).toFixed(2)}`);
out.push(`c/t's turn moves the place every ${(nu / asks.ct).toFixed(1)} frames, whichever hand is meant`);
console.log(out.join('\n'));
