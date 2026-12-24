// The flow's refusals (engine/kernel/briefs/FLOW.md, B13, `refuse`): a list of calls with the return and the code
// each must give. K has the flow's calls; boot() boots the sheet; rec(label, K) takes a record.
import { ATM, G0, cube } from './scripts5f.mjs';
export function refuse(K, boot, rec) {
  const out = []; const c5 = cube(5), [n, , , dx, , dz] = c5;
  const call = (name, args, ret, why) => { const r = K[name](...args); out.push({ name, args: args.map(String), ret: typeof r === 'bigint' ? r.toString() : r, why: K.f_why(), refusals: K.f_refusals(), want: [ret, why] }); return r; };
  const A = [5, 5, 5, 1.0, 1.0, 1.0, ATM, G0];
  call('f_begin', A, -2, 1);
  for (const [nm, a] of [['f_pool', [300.0, 1.0]], ['f_settle', [1, 1700.0]], ['f_tick', [1.0]], ['f_ticks', [1]], ['f_medium', [ATM]], ['f_pull', [1.0]], ['f_push', [0.0, 0.0]], ['f_face', [0, 0, 0.0]], ['f_heat', [1.0]], ['f_lid', [1]], ['f_guard', [0.0, 0.0]]]) call(nm, a, -2, 4);
  call('f_dt', [], 0.0, 4); call('f_time', [], 0.0, 4); call('f_digest', [], '0', 4); call('f_count', [0], '0', 4);
  boot(); rec('boot', K);
  const bad = (i, v, why) => { const a = A.slice(); a[i] = v; call('f_begin', a, -2, why); };
  bad(0, 0, 3); bad(0, 28, 3); bad(1, 28, 3); bad(1, 0, 3); bad(2, -1, 3); bad(2, 28, 3); bad(3, 0.0, 2); bad(4, NaN, 2); bad(5, -1.0, 2); bad(6, 0.0, 2); bad(6, Infinity, 2); bad(7, -1.0, 2); bad(7, NaN, 2);
  call('f_pool', [300.0, 1.0], -2, 4);
  call('f_begin', [...c5, ATM, G0], 0, 4); call('f_guard', [780.0, 208.0], 0, 4); call('f_pool', [300.0, 2.5 * dz], 0, 4); call('f_settle', [50, 1700.0], 0, 4); call('f_ticks', [20], 20, 4); rec('held', K);
  for (const [nm, a, why] of [['f_pool', [NaN, 1.0], 2], ['f_pool', [0.0, 1.0], 2], ['f_pool', [300.0, NaN], 2], ['f_pool', [900.0, 100.0], 5], ['f_pool', [150.0, 100.0], 5],
    ['f_settle', [-1, 1700.0], 3], ['f_settle', [1, 0.0], 2], ['f_settle', [1, NaN], 2], ['f_tick', [0.0], 2], ['f_tick', [NaN], 2], ['f_tick', [-1.0], 2], ['f_ticks', [-1], 3],
    ['f_medium', [0.0], 2], ['f_medium', [NaN], 2], ['f_medium', [-5.0], 2], ['f_pull', [-1.0], 2], ['f_pull', [NaN], 2], ['f_push', [NaN, 0.0], 2], ['f_push', [0.0, Infinity], 2],
    ['f_face', [6, 0, 0.0], 3], ['f_face', [-1, 1, 300.0], 3], ['f_face', [0, 2, 300.0], 3], ['f_face', [0, 1, 0.0], 2], ['f_face', [0, 1, NaN], 2],
    ['f_heat', [-1.0], 2], ['f_heat', [NaN], 2], ['f_lid', [3], 3], ['f_lid', [-1], 3], ['f_guard', [-1.0, 0.0], 2], ['f_guard', [0.0, NaN], 2]]) call(nm, a, -2, why);
  rec('refused', K);
  // a box so tall that a pool's first full layer has no state on the sheet
  call('f_begin', [1, 1, 3, 1.0, 1.0, 1.0e7, ATM, G0], 0, 2); rec('tall', K);
  call('f_pool', [300.0, 2.5e7], -2, 5); rec('tall refused', K);
  // answers that are no refusal
  call('f_pull', [G0], 0, 5); call('f_medium', [ATM], 0, 5); call('f_face', [0, 0, NaN], 0, 5); call('f_ticks', [0], 0, 5); call('f_settle', [0, 1700.0], 0, 5); call('f_pool', [300.0, -5.0], 0, 5); call('f_ticks', [2], 2, 5);
  rec('end', K);
  return out;
}
