// G12: every refusal stops its call; with the refusal taken out the call is not stopped by it
import { ruled } from './crew.mjs';
const one = (N) => ruled(Array(N).fill(1)), bad = { read: [[1, 0.01], [1, 0]], meet: [[[1, 0], [1, 0]], [[1, 0], [1, 0]]] };
const calls = { walkers: [{ N: 7, L: 2, evenSector: true }, 'walkers'], class: [{ N: 2, L: 3, evenSector: true }, 'parity class'], links: [{ N: 2, L: 3, relative: true, field: () => null }, 'links need places'], turn: [{ N: 2, L: 3, law: bad }, 'a turn that is no turn'], size: [{ N: 4, L: 8, evenSector: true }, 'past 4 GB'], digest: [{ N: 1, L: 3 }, 'kernel digest'] };
for (const [k, [o, word]] of Object.entries(calls)) {
  const say = async (file) => { const { crew } = await import(file); try { const K = await crew({ law: one(Math.min(o.N, 7)), ...o }); await K.close?.(); return 'ran'; } catch (e) { return e.message; } };
  const host = await say(k === 'digest' ? './plant_digest.mjs' : './crew.mjs'), out = await say(`./plant_no_${k}.mjs`);
  console.log(`${k}: the host says "${host}" ${host === word ? 'REFUSED' : 'NOT REFUSED'}; taken out: "${String(out).slice(0, 70)}" ${out === word ? 'plant not caught' : 'plant caught'}`);
}
process.exit(0);
