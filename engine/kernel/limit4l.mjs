// The limit of one hydrogen bond, and the third of one three, solved by the kernel (briefs/LIMIT.md, part 1).
// usage: node limit4l.mjs [bond | three] [--kernel path]
// Two waters solved in a finite set of functions borrow each other's functions. So the bond is solved two ways, each
// water alone in its own functions, as solved, and each in the functions of both. The two ways stand apart by what is
// borrowed, and they draw together as the space widens. Three waters stand in one space with every part of them, and
// nothing is borrowed. All is by second order, each oxygen's 1s frozen. Real water's number is read by this print
// alone. Times are a processor's.
import { existsSync } from 'node:fs';
import { KERNEL, open } from './run4l.mjs';
import { BOND, RING, middle, oxygens, whole } from './scripts4l.mjs';

const args = process.argv.slice(2), k = args.indexOf('--kernel'), path = k < 0 ? KERNEL : args.splice(k, 2)[1];
const what = args[0] ?? 'both', stop = (why) => { console.log(why); process.exit(1); };
if (!['both', 'bond', 'three'].includes(what)) stop(`"${what}" is neither bond nor three`);
if (!existsSync(path)) stop(`${path} is absent: --kernel names the module`);
const K = open(path), f2 = (v) => v.toFixed(2);
const row = (name, ...v) => console.log(`${name.padEnd(40)}${v.map((c) => c.padStart(24)).join('')}`);
if (what !== 'three') {
  const { why, kj, columns, seconds } = K.pair(BOND);
  if (why) stop(`the bond is refused, code ${why}`);
  console.log(`one hydrogen bond, its oxygens ${f2(oxygens(BOND))} angstrom apart, solved in ${seconds.toFixed(1)} `
    + `s, ${columns[0]} squares for the wider space`);
  row('kJ/mol', 'each in its own functions', 'each in those of both');
  row('aug-cc-pVDZ, 41 functions a water', f2(whole(kj.narrow.solved)), f2(whole(kj.narrow.both)));
  row('aug-cc-pVTZ, 92', f2(whole(kj.wide.solved)), f2(whole(kj.wide.both)));
  row('these two carried on by the cube rule', f2(kj.cubes.solved), f2(kj.cubes.both));
  console.log(`where they meet, by the rule: ${f2(kj.limit)}, ${f2(kj.shift)} from the narrower space as solved; `
    + 'real water\'s bond is -21.0 at 2.912 angstrom');
}
if (what !== 'bond') {
  const { why, kj, columns, seconds } = K.third(RING);
  if (why) stop(`the three are refused, code ${why}`);
  console.log(`${what === 'both' ? '\n' : ''}three waters in a ring, their oxygens ${f2(middle(RING))} angstrom `
    + `apart, seven parts in one space of 123 functions, ${columns[0]} squares, solved in ${seconds.toFixed(1)} s`);
  console.log(`what the three hold past their pairs: ${f2(kj.third)} kJ/mol, ${f2(kj.field)} of it the mean field's `
    + `and ${f2(kj.correlation)} the correlation's`);
}
