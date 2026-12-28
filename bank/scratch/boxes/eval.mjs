// the energy of kept frames under several maps: node eval.mjs OUT.json box[,box] map[:off] ...     every --skip th ps on is read; kJ/mol a molecule
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
const S0 = '/tmp/claude-0/s/584917408965/scratchpad/', K = process.env.KDIR ?? `${S0}wt/whole/engine/kernel/`, G = await import(`${K}grow5u.mjs`), S = await import(`${K}scripts5u.mjs`), Z = await import(`${K}grow5z.mjs`), [, , out, bb, ...maps] = process.argv;
const old = existsSync(out) ? JSON.parse(readFileSync(out)) : {}, mod = new WebAssembly.Module(readFileSync(`${K}kernel_s5u.wasm`));
for (const spec of maps.filter((x) => !x.startsWith('--'))) { const [f, off = '0'] = spec.split(':'), nm = `${f.split('/').pop().replace('.json', '')}${off === '0' ? '' : `:${off}`}`, m = G.start(mod, 6, Number(off), S.readMaps(f)); let laid = '';
  for (const b of bb.split(',')) { const F = JSON.parse(readFileSync(`${S0}tmp/boxes/${b}.json`)); old[nm] ??= {}; const have = old[nm][b] ??= [];
    for (let i = have.length; i < F.length; i++) { const { r, side, n } = F[i], key = `${n} ${side}`; if (laid !== key) { Z.column(m, n / 120, side, 7.0); laid = key; } new Float64Array(m.X.memory.buffer, S.R5, 9 * n).set(r); G.passAt(m); have.push([m.X.m_e_pot() / n]); } }
  writeFileSync(out, JSON.stringify(old)); }
