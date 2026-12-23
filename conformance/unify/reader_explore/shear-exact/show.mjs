import fs from 'node:fs';
const MODES=["q0","y1","y2","z1","x1","y1sin"];
const [,,onf,offf,which]=process.argv;
const on=JSON.parse(fs.readFileSync(onf)), off=JSON.parse(fs.readFileSync(offf));
const sel=(which??"q0,y1").split(",");
console.log(`N=${on.N} L=${on.L} V_class=${on.V} mode=${on.mode} nS=${on.nS} normErr=${on.normErr.toExponential(1)} sec=${on.seconds}`);
for(const name of sel){ const i=MODES.indexOf(name);
  console.log(` mode ${name}: t | free C_off | self C_on | added self = on-off | cross (per partner) | added total = self+(N-1)cross-off | SE(self) SE(cross)`);
  for(let t=0;t<=on.T;t++){ const f=off.self[t][i], s=on.self[t][i], c=on.cross?on.cross[t][i]:0;
    console.log(`  ${String(t).padStart(2)} ${f.toFixed(6).padStart(10)} ${s.toFixed(6).padStart(10)} ${(s-f).toExponential(3).padStart(11)} ${c.toExponential(3).padStart(11)} ${(s+(on.N-1)*c-f).toExponential(3).padStart(11)}  ${on.selfSE[t][i].toExponential(1)} ${on.crossSE?on.crossSE[t][i].toExponential(1):""}`); } }
