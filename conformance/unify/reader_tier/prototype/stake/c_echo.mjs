// c_echo.mjs: control reads of the echo at points the explorers already saw (off the staked point).
// usage: node c_echo.mjs N L T [workers]
import { echo, MODES } from '/tmp/claude-0/s/139123152730/scratchpad/explore/shear-exact/shear.mjs';
const [N, L, T, workers] = process.argv.slice(2).map(Number);
const r = await echo({ N, L, Ts: [T], mode: 'enum', samples: 1, seed: 1, workers: workers || 1 });
const E = r.oneWalkerInverse[0];
console.log(`N=${N} L=${L} T=${T} V_class=${r.V} partner_states=${r.nS} seconds=${r.seconds.toFixed(1)}`);
console.log(`joint inverse: largest amplitude error ${r.jointInverseMaxAbsError.toExponential(3)}; mode back ${r.jointInverseMode.toFixed(15)}`);
for (let a = 0; a < MODES.length; a++) console.log(`${MODES[a].padEnd(6)} E=${E[a].toFixed(15)} R=${(a === 5 ? -E[a] : 1 - E[a]).toExponential(6)} g=${((1 - E[a]) * r.V / ((N - 1) * T)).toFixed(6)}`);
console.log(`R(y1)/R(q0)=${((1 - E[1]) / (1 - E[0])).toFixed(6)} R(q0)/R(y1)=${((1 - E[0]) / (1 - E[1])).toFixed(6)} R(y2)/R(y1)=${((1 - E[2]) / (1 - E[1])).toFixed(6)}`);
