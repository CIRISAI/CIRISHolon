// A second forming of PRICE-FORM-3's estimator, model gates and branch from the cells' hexadecimal bits, written from
// the frozen stake's text (PRICE_FORM3_STAKE.md) and not from the instrument's code. It is a check of the read and is
// outside the stake's gates: the read is READ.txt, made by the instrument.
// usage, from the repository's root: node conformance/unify/price_form3/check.mjs conformance/unify/price_form3
import fs from 'node:fs';

const dir = process.argv[2];
const opt = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const ladder = opt('--ladder', '20,24,28,32').split(',').map(Number);
const arm = Number(opt('--arm', '24'));
const hex2f = h => Buffer.from(h, 'hex').readDoubleBE(0);
const f2hex = x => { const b = Buffer.alloc(8); b.writeDoubleBE(x, 0); return b.toString('hex'); };

const cell = (n, k) => {
  const j = JSON.parse(fs.readFileSync(`${dir}/runs/cell_n${n}_k${k}.json`, 'utf8'));
  if (j.n !== n || j.fac_k !== k || j.plant !== 'none' || j.list_plant !== 0) throw new Error(`cell ${n},${k} names another cell or a plant`);
  const ax = j.I_hex.map(hex2f);
  return { ax, mean: (ax[0] + ax[1] + ax[2]) / 3 };
};
// fac_k: 0 is fac 1, 1 is 1/2, 2 is 1/4, 3 is 1/8
const nu = 2e-8, Edec = 1e-6;
const S = {}, Sax = {};
for (const n of ladder) {
  const a = cell(n, 2), b = cell(n, 3);
  S[n] = b.mean + (b.mean - a.mean) / 15;
  Sax[n] = [0, 1, 2].map(j => b.ax[j] + (b.ax[j] - a.ax[j]) / 15);
  console.log(`S(${n}) = ${S[n].toFixed(13)} [${f2hex(S[n])}]  I(1/4) = ${a.mean.toFixed(13)}  I(1/8) = ${b.mean.toFixed(13)}`);
}
const [n0, n1, n2, n3] = ladder;
const Ihat = S[n3];
const Ahat = -2 * Ihat / (Math.PI * Math.log(3));
const delta = Math.abs(Ahat - 32 / 9);
const En = Math.max(Math.abs(S[n3] - S[n2]), nu);
const Est = Math.abs(cell(n3, 3).mean - cell(n3, 2).mean) / 15;
const sax = Math.max(...Sax[n3]) - Math.min(...Sax[n3]);
const EI = En + Est + sax + nu;
const EA = 0.5794762893 * EI;
console.log(`axes S(${n3}) = ${Sax[n3].map(x => x.toFixed(13)).join(' ')}`);
console.log(`I_hat = ${Ihat.toFixed(13)} [${f2hex(Ihat)}]`);
console.log(`A_hat = ${Ahat.toFixed(12)}  delta = ${delta}`);
console.log(`E_n = ${En}  E_st = ${Est}  s_ax = ${sax}  nu = ${nu}`);
console.log(`E_I = ${EI}  E_A = ${EA}  delta / E_A = ${(delta / EA).toFixed(3)}`);

// M1 on the arm
const I = [0, 1, 2, 3].map(k => cell(arm, k).mean); // fac 1, 1/2, 1/4, 1/8
let m1 = true, formed = 0;
for (const [num, den, name] of [[I[1] - I[2], I[0] - I[1], '[I(1/2) - I(1/4)] / [I(1) - I(1/2)]'], [I[2] - I[3], I[1] - I[2], '[I(1/4) - I(1/8)] / [I(1/2) - I(1/4)]']]) {
  if (Math.abs(num) <= nu) { console.log(`M1 ${name}: waived, the later step ${Math.abs(num)} is at or below nu`); continue; }
  if (Math.abs(den) <= nu) { console.log(`M1 ${name}: red, the earlier step alone is at or below nu`); m1 = false; continue; }
  const r = num / den; formed++;
  const ok = r >= 1 / 24 && r <= 1 / 12;
  console.log(`M1 ${name} = ${r.toFixed(5)} (steps ${Math.abs(num)}, ${Math.abs(den)}): ${ok ? 'in' : 'outside'} [1/24, 1/12]`);
  m1 = m1 && ok;
}
console.log(`M1 ${m1 ? 'green' : 'red'} (${formed} of 2 ratios formed)`);
// M2 on the ladder: both facts are printed, the inequality as written and the floor
let m2 = true;
for (const [a, b, c] of [[n0, n1, n2], [n1, n2, n3]]) {
  const left = Math.abs(S[c] - S[b]), right = Math.abs(S[b] - S[a]) / 2;
  const ineq = left <= right, floor = left <= nu;
  console.log(`M2 |S(${c}) - S(${b})| = ${left} against |S(${b}) - S(${a})| / 2 = ${right}: the inequality ${ineq ? 'holds' : 'fails'}; the left side is ${floor ? 'at or below' : 'above'} nu`);
  if (!ineq && !floor) m2 = false;
}
console.log(`M2 ${m2 ? 'green' : 'red'}`);
// the branch, the instrument gates being green (the read's own line says whether they are)
let branch;
if (!m1 || !m2 || (delta <= EA && EA > Edec) || (delta > EA && delta <= 2 * EA)) branch = 'NOT-PINNED';
else if (delta <= EA) branch = 'IS-32/9';
else branch = 'NOT-32/9';
console.log(`branch, the instrument gates being green: ${branch}`);

// against the read's own lines
const read = fs.readFileSync(`${dir}/READ.txt`, 'utf8').split('\n');
const want = [[`I_hat = S(${n3}) = `, `[${f2hex(Ihat)}]`], ...ladder.map(n => [`S(${n}) = `, `[${f2hex(S[n])}]`])];
let same = 0;
for (const [head, bits] of want) {
  const line = read.find(l => l.startsWith(head));
  if (line !== undefined && line.includes(bits)) same++;
  else console.log(`DIFFERS from the read at "${head}": the read has ${line}`);
}
console.log(`bits equal to the read's on ${same} of ${want.length} lines`);
const num = (head, key) => { const l = read.find(x => x.startsWith(head)); const m = l && l.match(new RegExp(key + ' = (\\S+)')); return m ? Number(m[1]) : NaN; };
const rEA = num('E_I = ', 'E_A'), rEI = num('E_I = ', 'E_I'), rDelta = num('A_hat = ', '\\|A_hat - 32/9\\|');
console.log(`E_I and E_A equal to the read's: ${rEI === EI && rEA === EA}; delta against the read's ${rDelta}: ${Math.abs(rDelta - delta)} apart`);
console.log(`the read's line: ${read.find(l => l.startsWith('BRANCH'))}`);
