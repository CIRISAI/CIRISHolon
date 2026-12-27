// the seeds' means of the liquid at 300 K, the count at the two ends, and the heat of boiling by each road
import { readFileSync, readdirSync } from 'node:fs';
const D = (process.env.TRIAL_ROOT ?? '/root/trial') + '/tmp/gap/critic/', RT = 0.0083144626 * 300, rows = {};
for (const f of readdirSync(D)) { const g = f.match(/^l7_liq300_(sp|cl)_(\d)\.txt$/); if (!g) continue; const l = readFileSync(D + f, 'utf8').trim().split('\n').pop(); if (l[0] === '{') (rows[g[1]] ??= []).push(JSON.parse(l)); }
const ms = (v) => { const n = v.length, m = v.reduce((a, b) => a + b, 0) / n; return [m, Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / (n * (n - 1)))]; }, pm = (v, d = 3) => `${v[0].toFixed(d)} +- ${v[1].toFixed(d)}`;
const out = {}; for (const md of ['cl', 'sp']) { const v = rows[md]; out[md] = { rho: ms(v.map((j) => j.rho[0])), U: ms(v.map((j) => j.U[0])), a: ms(v.map((j) => j.ear.a)), e: ms(v.map((j) => j.ear.e)), first: ms(v.map((j) => j.ear.first)), oa: ms(v.map((j) => j.ear.own.a)), oe: ms(v.map((j) => j.ear.own.e)), adds: ms(v.map((j) => j.adds[0])), push: ms(v.map((j) => j.push[0])), heats: [0, 1, 2, 3].map((k) => ms(v.map((j) => j.heats[k]))[0].toFixed(1)).join(' ') };
  const o = out[md]; console.log(`${md}, ${v.length} seeds: ${pm(o.rho, 4)} g/cm3, U ${pm(o.U)}, the spread adds ${pm(o.adds)}, push ${pm(o.push, 1)} MPa, heats ${o.heats} K; heard: count ${pm(o.a)}, its energy ${pm(o.e)}, first ${pm(o.first)}; by the step's own springs ${pm(o.oa)}, ${pm(o.oe)}`); }
const { cl, sp } = out, q = (x, y) => Math.sqrt(x * x + y * y);
console.log(`heat of boiling at a bath of 300 K, kJ/mol: classical ${(-cl.U[0] + RT).toFixed(2)} +- ${cl.U[1].toFixed(2)}`);
console.log(`  by the count, the mean of its energy at the two ends added to the classical walk: ${(-cl.U[0] - 0.5 * (cl.e[0] + sp.e[0]) + RT).toFixed(2)} +- ${q(cl.U[1], 0.5 * q(cl.e[1], sp.e[1])).toFixed(2)}; the two ends ${(-cl.U[0] - cl.e[0] + RT).toFixed(2)} and ${(-cl.U[0] - sp.e[0] + RT).toFixed(2)}`);
console.log(`  by the spread walk itself, its potential and half the far end's count of energy for the motion over 3 RT: ${(-sp.U[0] - 0.5 * sp.e[0] + RT).toFixed(2)} +- ${q(sp.U[1], 0.5 * sp.e[1]).toFixed(2)}`);
console.log(`the free energy's count, the mean of the two ends: ${(0.5 * (cl.a[0] + sp.a[0])).toFixed(3)} kJ/mol; the far end over the near ${(sp.a[0] / cl.a[0]).toFixed(3)}`);
