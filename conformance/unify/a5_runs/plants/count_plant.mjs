// Plants of amendment 2 item 3: a pairBasis that throws at one pair must turn G-COPY (exact 54) and
// G-COPY-A4A (exact 26) red. Run from the repository root: node conformance/unify/a5_runs/plants/count_plant.mjs
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const here=p=>fileURLToPath(new URL(p,import.meta.url));
const out=x=>console.log(JSON.stringify(x));
function run(script,args,env) {
  const text=execFileSync(process.execPath,['--import',here('./throw_register.mjs'),here(script),...args],
    {encoding:'utf8',env:{...process.env,A5_PLANT_THROW:env},maxBuffer:1<<28});
  return text.trim().split('\n').map(s=>JSON.parse(s));
}
const g=run('../a5_gates.mjs',[],'2,6,1').find(x=>x.gate==='G-COPY'&&'green' in x);
out({plant:'G-COPY exact 54, pairBasis throws at n=2 S=6 (N=3 L=12) depth>=1',compared:g.comparedBitForBit,
  refused:g.refusedByPairBasisPreflight,exact54:g.exact54,gateGreen:g.green,convicted:g.green===false});
const p=run('../a4a_profile.mjs',['--gates-only'],'10,6,1').find(x=>x.gate==='G-COPY-A4A');
out({plant:'G-COPY-A4A exact 26, pairBasis throws at n=10 S=6 depth>=1',comparedAtN7to19:p.comparedAtN7to19,
  refused:p.refusedByPairBasisPreflight,gateGreen:p.green,convicted:p.green===false});
