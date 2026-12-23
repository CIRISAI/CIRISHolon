// Compare a sampled run with the exact enumeration (same N, L): contact-added self part, modes q0 and y1.
import fs from 'node:fs';
const [,,a,b,f]=process.argv; const A=JSON.parse(fs.readFileSync(a)),B=JSON.parse(fs.readFileSync(b)),F=JSON.parse(fs.readFileSync(f));
console.log(`N=${A.N} L=${A.L}: exact (${A.nS} states) against sampled (${B.nS} random-phase partner states)`);
for(const i of [0,1]) for(let t=1;t<=Math.min(A.T,B.T);t++) console.log(`  mode ${['q0','y1'][i]} t=${t} added self exact ${(A.self[t][i]-F.self[t][i]).toExponential(3)} sampled ${(B.self[t][i]-F.self[t][i]).toExponential(3)} +- ${B.selfSE[t][i].toExponential(1)}  cross exact ${A.cross[t][i].toExponential(3)} sampled ${B.cross[t][i].toExponential(3)} +- ${B.crossSE[t][i].toExponential(1)}`);
