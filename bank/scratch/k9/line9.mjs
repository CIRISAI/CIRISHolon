// the new line and the record's own, to all digits: node line9.mjs OUT.json
import { writeFileSync } from 'node:fs';
import * as V from './scripts4s.mjs';
import * as R from './scripts4r.mjs';
import { lined } from './run4s.mjs';
const old = V.opened(), was = [1, 2, 3, 4].map((k) => old.X.t_number(k)), m = V.opened(), got = lined(m, V.readScript()).line, N = [R.KJ * got[0], got[1], got[2], got[3], was[1]];
console.log('the record\'s', was[0] * R.KJ, ...was.slice(1), 'the new', ...N); writeFileSync(process.argv[2], JSON.stringify(N));
