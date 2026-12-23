// timing.mjs -- WATER-WALK-1's run times, measured beside the gates and deciding nothing: one staked start (IND, the
// body diagonal, n = 1, rho) for 16 beats on 64^3 and on 128^3, on tier W0's kernel (V8, one thread), on the referee (1
// and 4 threads, the process with its pipes) and on the WGSL layout (Dawn, one dispatch of at most 32,768 sites at a
// time, readback excluded), each alone on the machine. The bytes of the three are compared too. Writes gates/timing.tsv.
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import * as W from './ww_lib.mjs';

const G = await import('../../../engine/kernel/wgsl/ww_gpu.mjs');
const T = W.loadTables();
const K = new W.Kernel();
const rows = [];
for (const L of [64, 128]) {
  for (const name of ['IND', 'COH', 'D3Q19', 'CARRY']) {
    if (L === 128 && (name === 'D3Q19' || name === 'CARRY')) continue;
    const arm = T[name];
    const s = W.stakedStarts(L).find((x) => x.arm === name && (name === 'CARRY' ? x.id === 'CARRY.x.n1.pxy.L64' : x.id === `${name}.xyz.n1.rho.L${L}`));
    const start = W.startOf(T, s, s.fbox);
    K.setup(arm, s.fbox, {}); K.load(start);
    let t = performance.now(); K.run(W.BEATS_GATE); const tk = performance.now() - t;
    const kb = W.sha256(K.stateBytes());
    t = performance.now(); const r1 = await W.refRun(arm, s.fbox, start, W.BEATS_GATE, { threads: 1 }); const tr1 = performance.now() - t;
    t = performance.now(); const r4 = await W.refRun(arm, s.fbox, start, W.BEATS_GATE, { threads: 4 }); const tr4 = performance.now() - t;
    const g = await G.run({ table: W.gpuTable(arm, 0), box: s.fbox, nv: arm.nv, np: arm.places.length, flags: arm.carry ? 8 : 0, start, beats: W.BEATS_GATE });
    const same = kb === W.sha256(r1.bytes) && kb === W.sha256(r4.bytes) && kb === W.sha256(g.bytes);
    const per = (ms) => ms / W.BEATS_GATE / 1000;
    rows.push([s.id, s.fbox.join('x'), per(tk), per(tr1), per(tr4), per(g.ms), same ? 'EQUAL' : 'DIFFERENT']);
    console.log(rows[rows.length - 1].map(W.f17).join('\t'));
  }
}
const head = ['start', 'box', 'kernel_s_per_beat', 'referee_1thread_s_per_beat', 'referee_4threads_s_per_beat', 'webgpu_s_per_beat', 'bytes'];
writeFileSync(join(W.here, 'gates', 'timing.tsv'), [`# timing: 16 beats each, alone on the machine; deciding nothing`, `# machine: ${JSON.stringify(W.machine())}`,
  `# device: ${JSON.stringify((await (await import('../../../engine/kernel/wgsl/host.mjs')).device()).info)}`, W.tsvRow(head), ...rows.map(W.tsvRow)].join('\n') + '\n');
process.exit(0);
