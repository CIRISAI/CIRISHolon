import fs from 'node:fs';
const f = process.argv[2]; let s = fs.readFileSync(f, 'utf8');
const rep = (a, b) => { const n = s.split(a).length - 1; if (n !== 1) { console.error('match count', n, 'for', JSON.stringify(a.slice(0, 60))); process.exit(1); } s = s.replace(a, b); };
rep("     into a closing and moves each oxygen's x at the closes after it by at most 0.152 Å, against 0.646 Å or more\n     to every face of the cell and of the frame's box (shifted-force Coulomb alone, rigid translation,\n     `Math.sin`: a scale). M1 sees it.",
    "     into a closing and moves each oxygen's x by at most 0.151 Å over the 16 steps after it, against at least\n     0.646 Å to a face of the cell and 1.019 Å to a face of the frame's box (shifted-force Coulomb alone, rigid\n     translation, `Math.sin`: a scale). M1 sees it.");
fs.writeFileSync(f, s); console.log('ok');
