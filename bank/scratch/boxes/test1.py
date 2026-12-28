import sys,json,subprocess,numpy as np
sys.path.insert(0,'.'); import law7box as L
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/'; f=json.load(open(D+'quiver/t240.json')); r=np.array(f['frames'][0]['r']).reshape(-1,3,3)/L.B0; law=L.Law('law7.json'); O=r[:,0]; mid=O.mean(0); o=np.argsort(((O-mid)**2).sum(1)); C=[]
for n in (1,2,3,10,40,90): c=L.rigid(r[o[:n]]-mid,law); C.append(c)
json.dump([c.ravel().tolist() for c in C],open('c.json','w'))
for name,mod in (('law7',D+'walks/k/engine/kernel/kernel_s5g.wasm'),('rigid',D+'crowd/map/rigid.wasm'),('crowd1',D+'crowd/map/crowd1.wasm')):
    law=L.Law(name+'.json'); k=json.loads(subprocess.run(['node','kern.mjs','c.json',mod],capture_output=True,text=True).stdout); print(name,'zero',k['zero'])
    for c,e in zip(C,k['e']): t,p=L.energy(law,c,parts=True); print(len(c),'kernel %.5f mine %.5f kJ/mol, apart %.5f'%(e,t*L.KJ,t*L.KJ-e),{q:round(v*L.KJ,3) for q,v in p.items()})
