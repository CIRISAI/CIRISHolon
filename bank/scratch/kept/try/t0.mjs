// scratch: the kernel against the pins, script by script
import { readFileSync } from 'node:fs';
const K = '/tmp/claude-0/s/584917408965/scratchpad/wt/b_kept/engine/kernel/';
const S = await import(K + 'scripts5g.mjs');
const mod = new WebAssembly.Module(readFileSync(process.argv[2] ?? (K + 'kernel_s5g.wasm')));
const mine = S.hashes(mod);
for (const [n, h] of Object.entries(S.pins.hashes)) console.log('hash', n, h, BigInt(h) === mine[n] ? 'ok' : `MINE 0x${mine[n].toString(16)}`);
let all = 0, bad = 0;
for (const nm of S.NAMES) {
  const { recs } = S.run(mod, nm, S.pins.hashes), apart = S.apart(nm, recs);
  all += recs.length; if (apart) bad++;
  console.log(nm, recs.length, 'records', apart ?? 'by bits');
}
console.log(`${all} records, ${bad} scripts apart`);
