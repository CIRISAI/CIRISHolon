// PARTNER-SPEED-1 item 4: can the selectron's static scalar potential enter through K[A] = (1/2)(tr_spin W[A] + h.c.)?
// A uniform potential V puts e^{-iV} on the word's frame, so K = (1/2)(e^{-iV} 2 cos Phi + e^{iV} 2 cos Phi) = 2 cos Phi cos V
// and the selectron's phase is arccos(cos Phi cos V); a charge in a potential V moves its phase to Phi + V and Phi - V.
// usage: node time_component.mjs
for (const [P, V] of [[1, 0.1], [1, 0.01], [0.5, 0.05]]) {
  const w = Math.acos(Math.cos(P) * Math.cos(V));
  console.log(`Phi ${P} V ${V}: arccos(cos Phi cos V) = ${w.toFixed(8)}; Phi + V = ${(P + V).toFixed(8)}, Phi - V = ${(P - V).toFixed(8)}; first-order shift 0 (it is ${(w - P).toExponential(4)}, second order) against +-${V}`);
}
console.log('DONE');
