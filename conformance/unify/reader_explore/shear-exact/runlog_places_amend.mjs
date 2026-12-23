import fs from 'node:fs';
for(const f of fs.readdirSync('out_places_amend').filter(f=>f.endsWith('.json')).sort()){ let r; try { r=JSON.parse(fs.readFileSync('out_places_amend/'+f)); } catch { console.log(f,'(empty)'); continue; }
  console.log(`${f}: N=${r.N} L=${r.L} V=${r.V} ${r.full?'full box':'even class'} ${r.mode}(${r.nS}) seed=${r.seed} theta=${r.theta.toFixed(6)} ${r.T!==undefined?'T='+r.T:'Ts='+r.Ts} ${r.normErr!==undefined?'normErr='+r.normErr.toExponential(1):'jointInvErr='+r.jointInverseMaxAbsError.toExponential(1)} ${r.seconds}s`); }
