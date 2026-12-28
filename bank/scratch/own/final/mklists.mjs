// the final law's walks, thick slabs of 1,200 waters at every temperature: node mklists.mjs (writes props/lists/ten_<letter>.txt, a list a machine)
import { writeFileSync } from 'node:fs';
const out = {}, add = (box, l) => { (out[box] ??= []).push(l); }; let seed = 7400; const next = () => (seed += 1);
const thick = (box, K, from, n, ps, read) => { for (let i = 0; i < n; i++) add(box, `ten t${K}_${from + i} ${K} ${ps} ${10 + i} --count 1200 --seed ${next()} --from ${read}`); };
const thin = (box, K, n, ps, read) => { for (let i = 1; i <= n; i++) add(box, `ten s${K}_${i} ${K} ${ps} ${10 + i} --seed ${next()} --from ${read}`); };
const ice = (box, tag, K, side, n, ps, read, count) => { for (let i = 1; i <= n; i++) add(box, `ten ${tag}${K}w${side.replace('.', '')}_${i} ${K} ${ps} ${10 + i} --ice --side ${side}${count ? ` --count ${count}` : ''} --seed ${next()} --from ${read}`); };
thick('A', 300, 1, 4, 110, 40); thick('B', 300, 5, 4, 110, 40); thick('C', 280, 1, 4, 120, 45); thick('D', 280, 5, 4, 120, 45); thick('E', 260, 1, 4, 140, 60); thick('F', 260, 5, 4, 140, 60);
thick('G', 270, 1, 4, 130, 50); thick('H', 320, 1, 4, 110, 40); thick('I', 340, 1, 4, 100, 35); thick('J', 360, 1, 4, 100, 35);
ice('K', 'j', 240, '22.20', 2, 80, 20, 1200); ice('K', 'j', 240, '22.35', 2, 80, 20, 1200);
for (const [K, a, b] of [[240, '22.20', '22.35'], [200, '22.12', '22.30'], [260, '22.20', '22.40']]) { ice('L', 'i', K, a, 2, 60, 10); ice('L', 'i', K, b, 2, 60, 10); }
thin('M', 300, 4, 100, 20); thin('M', 360, 4, 80, 10); thin('M', 280, 4, 100, 20);
for (const [k, l] of Object.entries(out)) writeFileSync(`props/lists/ten_${k}.txt`, `${l.join('\n')}\n`);
console.log(Object.entries(out).map(([k, l]) => `${k} ${l.length}`).join(', '), 'walks', Object.values(out).flat().length, 'seeds', new Set(Object.values(out).flat().map((l) => l.match(/--seed (\d+)/)[1])).size, 'names', new Set(Object.values(out).flat().map((l) => l.split(' ')[1])).size);
