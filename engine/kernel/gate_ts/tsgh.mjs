// SPEC_TS ruling 2's host line TSGH: a table of m = MAXF - 14 is refused and one of m = MAXF - 15 admitted, before any kernel call.
// The two files are cap_tau384's arrays extended with their own last entries, in tsframes' format. Plant TP29 (TS_HOST_PLANT=TP29)
// moves the bound to MAXF and must turn TSGH red.
// usage: node gate_ts/tsgh.mjs <tables_dir> <scratch_dir>
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { MAXF, BOUND, loadTable } from '../tshost.mjs';
const [tdir, sdir] = process.argv.slice(2);
mkdirSync(sdir, { recursive: true });
const src = readFileSync(join(tdir, 'cap_tau384.bin'));
const sv = new DataView(src.buffer, src.byteOffset, src.byteLength);
const m0 = Number(sv.getBigUint64(0, true));
function make(m) {
  const b = Buffer.alloc(16 + 24 * m);
  b.writeBigUInt64LE(BigInt(m), 0); b.writeDoubleLE(sv.getFloat64(8, true), 8);
  for (let a = 0; a < 3; a++) for (let k = 0; k < m; k++) b.writeDoubleLE(sv.getFloat64(16 + 8 * (a * m0 + Math.min(k, m0 - 1)), true), 16 + 8 * (a * m + k));
  const p = join(sdir, `tsgh_m${m}.bin`); writeFileSync(p, b); return p;
}
const verdict = (p) => { try { loadTable(p); return 'admitted'; } catch (e) { return 'refused'; } };
const above = verdict(make(MAXF - 14)), at = verdict(make(MAXF - 15));
const ok = above === 'refused' && at === 'admitted';
console.log(`TSGH host bound ${BOUND}: m = ${MAXF - 14} ${above}, m = ${MAXF - 15} ${at} (want refused, admitted): ${ok ? 'GREEN' : 'RED'}`);
process.exit(ok ? 0 : 1);
