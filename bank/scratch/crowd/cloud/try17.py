import json,time,sys; sys.argv=['x']; exec(open('rings17.py').read().split("if __name__")[0])
P=json.load(open('/tmp/claude-0/s/584917408965/scratchpad/tmp/gap/iceread/engine/kernel/water_runs/ice/springv/rings17.json'))['places']; p=P[0]; lib.num_threads(1)
m=mol(p['x']); print('17 waters: functions',m.nao,'electrons',m.nelectron); m5=mol(p['x'][:45]); print('5:',m5.nao); t=time.time(); print(one(p['x'][:9])[:2],time.time()-t)
from pyscf import df
print('aux',df.make_auxmol(m,'aug-cc-pvdz-jkfit').nao, df.make_auxmol(m,'aug-cc-pvdz-ri').nao)
