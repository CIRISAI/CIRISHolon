// pairs.mjs: every pair of the protocol, printed, for one module; to see the warm-up and the spread.
// usage: node pairs.mjs control|plant [pairs=16]
import { readFileSync } from 'node:fs';
import { loadavg } from 'node:os';
import { fixture, BEATS, HOPS_N } from './state.mjs';
const which = process.argv[2] ?? 'control', n = +(process.argv[3] ?? 16);
const e = (await WebAssembly.instantiate(readFileSync(new URL(`./build/${which}.wasm`, import.meta.url)), {})).instance.exports;
fixture(e);
const now = () => process.hrtime.bigint(), ms = (a, b) => Number(b - a) / 1e6;
console.log(`${which}: load average ${loadavg().map((x) => x.toFixed(2)).join(' ')}`);
const out = [];
for (let i = 0; i < n; i++) {
  let ta, tb, t;
  if (i % 2 === 0) { t = now(); e.fd_beat(BEATS); ta = ms(t, now()); t = now(); e.rd_hop(HOPS_N); tb = ms(t, now()); }
  else { t = now(); e.rd_hop(HOPS_N); tb = ms(t, now()); t = now(); e.fd_beat(BEATS); ta = ms(t, now()); }
  out.push(`${i}:${ta.toFixed(1)}/${tb.toFixed(1)}=${(tb / ta).toFixed(3)}`);
}
console.log(out.join('  '));
console.log(`load average ${loadavg().map((x) => x.toFixed(2)).join(' ')}`);
