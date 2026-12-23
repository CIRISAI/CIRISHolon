// The record's own test statements (tests/tip3p.rs) read on the kernel's trajectory. No referee value.
import { readFileSync } from 'node:fs';
const bytes = readFileSync(process.argv[2]);
const OH = 0.9572;
const mk = async () => (await WebAssembly.instantiate(bytes, {})).instance.exports;
{
  const k = await mk(); const dv = () => new DataView(k.memory.buffer);
  k.m_boot(); k.m_init(1, dv().getBigUint64(0x1E60000 + 40, true)); k.m_set_bath(0, 300.0, 0.5);
  const trace = [];
  for (let s = 0; s < 2500; s++) { k.m_advance(1); trace.push(k.m_e_test()); }
  const ke = k.m_e_kin();
  let a = 0; for (let s = 0; s < 250; s++) a += trace[s]; const first = a / 250.0;
  let b = 0; for (let s = 2250; s < 2500; s++) b += trace[s]; const last = b / 250.0;
  const wander = trace.reduce((w, e) => Math.max(w, Math.abs(e - first)), 0.0);
  let bond = 0;
  for (let m = 0; m < 144; m++) for (const h of [1, 2]) {
    const o = 0x1E70000 + 72 * m, p = o + 24 * h, d = dv();
    const dd = Math.sqrt((d.getFloat64(o, true) - d.getFloat64(p, true)) ** 2 + (d.getFloat64(o + 8, true) - d.getFloat64(p + 8, true)) ** 2 + (d.getFloat64(o + 16, true) - d.getFloat64(p + 16, true)) ** 2);
    bond = Math.max(bond, Math.abs(dd - OH));
  }
  console.log(`NVE 2500 steps: ke ${ke.toFixed(4)} first ${first.toFixed(4)} last ${last.toFixed(4)} wander ${wander.toFixed(4)} (${(wander / ke * 100).toFixed(3)}% of ke; record: < 5%) drift ${(last - first).toFixed(4)} (${(Math.abs(last - first) / ke * 100).toFixed(4)}% of ke; record: < 0.3%) bonds ${bond.toExponential(3)} (record: < 1e-6)`);
}
{
  const k = await mk(); const dv = () => new DataView(k.memory.buffer);
  k.m_boot(); k.m_init(1, dv().getBigUint64(0x1E60000 + 40, true));
  let t = 0.0; const oo = new Array(80).fill(0); let hb = 0.0;
  const R = (s, c) => dv().getFloat64(0x1E70000 + 24 * s + 8 * c, true);
  const side = k.m_side();
  for (let st = 0; st < 2000; st++) {
    k.m_advance(1);
    t += k.m_temp() / 2000.0;
    if (st % 20 === 19) {
      let top = -Number.MAX_VALUE; for (let m = 0; m < 144; m++) top = Math.max(top, R(3 * m, 2));
      const bulk = []; for (let m = 0; m < 144; m++) if (R(3 * m, 2) < top - 4.0 && R(3 * m, 2) > top - 9.0) bulk.push(m);
      for (const i of bulk) for (let j = 0; j < 144; j++) {
        if (i === j) continue;
        const d = [R(3 * i, 0) - R(3 * j, 0), R(3 * i, 1) - R(3 * j, 1), R(3 * i, 2) - R(3 * j, 2)];
        d[0] -= side * Math.sign(d[0] / side) * Math.floor(Math.abs(d[0] / side) + 0.5);
        d[1] -= side * Math.sign(d[1] / side) * Math.floor(Math.abs(d[1] / side) + 0.5);
        const r = Math.sqrt(d[0] * d[0] + d[1] * d[1] + d[2] * d[2]);
        if (r < 4.0) oo[Math.trunc(r / 0.05)]++;
        for (const h of [1, 2]) {
          const v = [R(3 * j, 0) - R(3 * i + h, 0), R(3 * j, 1) - R(3 * i + h, 1), R(3 * j, 2) - R(3 * i + h, 2)];
          v[0] -= side * Math.sign(v[0] / side) * Math.floor(Math.abs(v[0] / side) + 0.5);
          v[1] -= side * Math.sign(v[1] / side) * Math.floor(Math.abs(v[1] / side) + 0.5);
          const rv = Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]);
          const bb = [R(3 * i, 0) - R(3 * i + h, 0), R(3 * i, 1) - R(3 * i + h, 1), R(3 * i, 2) - R(3 * i + h, 2)];
          const cos = (v[0] * bb[0] + v[1] * bb[1] + v[2] * bb[2]) / (rv * OH);
          if (rv < 2.4 && cos < -0.766) hb += 1.0 / (bulk.length * 100.0);
        }
      }
    }
  }
  let pk = 0; for (let i = 1; i < 80; i++) if (oo[i] >= oo[pk]) pk = i;
  const peak = pk * 0.05 + 0.025;
  console.log(`bath 2000 steps: mean T ${t.toFixed(3)} (record: within 8 of 300) O-O peak ${peak.toFixed(3)} (record: 2.6 to 2.95) hydrogen bonds ${hb.toFixed(3)} (record: 1.2 to 2.2)`);
}
