// SPEC_TS ruling 2: the host's table bound. The instrument's domain is 1 <= m <= MAXF - 15 (15 = the read-ahead R, from
// ts_walkw's jj <= 15, which covers ts_walk_y's +1). Every TS host (gatets.mjs, the device host tsd.mjs, ONE-READ-1's host)
// loads a table file through loadTable, which refuses a file above the bound before any kernel call or launch.
// Plant TP29 (environment TS_HOST_PLANT=TP29): the bound moved to MAXF.
import { readFileSync } from 'node:fs';
export const MAXF = 1 << 20;
export const R = 15;
export const BOUND = process.env.TS_HOST_PLANT === 'TP29' ? MAXF : MAXF - R;
export function admit(m) { return Number.isInteger(m) && m >= 1 && m <= BOUND; }
// a table file: m (u64 LE), decays (f64), OM, SV, H (m f64 each). Returns { m, decays, bytes (OM SV H), words (every u64) } or
// throws a refusal naming the file and m.
export function loadTable(path) {
  const buf = readFileSync(path);
  const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  const m = Number(dv.getBigUint64(0, true));
  if (!admit(m)) throw new Error(`TS host refused ${path}: m = ${m} above the bound ${BOUND} (ruling 2)`);
  if (buf.byteLength !== 16 + 24 * m) throw new Error(`TS host refused ${path}: ${buf.byteLength} bytes for m = ${m}`);
  return { m, decays: dv.getFloat64(8, true), buf, bytes: buf.subarray(16) };
}
