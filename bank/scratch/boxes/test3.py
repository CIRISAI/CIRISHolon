import sys,json,subprocess,time,numpy as np
sys.path.insert(0,'.'); import law7box as L
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/'; law=L.Law('law7.json'); f=json.load(open(D+'quiver/l240.json')); n=f['n']
k=json.loads(subprocess.run(['node','kernslab.mjs',D+'quiver/l240.json',D+'walks/k/engine/kernel/kernel_s5g.wasm','3'],capture_output=True,text=True).stdout)
z=json.loads(subprocess.run(['node','kern.mjs','c.json',D+'walks/k/engine/kernel/kernel_s5g.wasm'],capture_output=True,text=True).stdout)['zero']
for q in range(3):
    P=np.array(f['frames'][q]['r']).reshape(-1,3,3)/L.B0; h=np.ptp(P[:,0,2]); side=f['side']/L.B0
    for lz in (2.2,3.0):
        t0=time.time(); e,p=L.energy(law,P,box=np.array([side,side,h*lz]),rc=side/2,parts=True,slab=True); print(q,lz,'kernel %.4f mine %.4f kJ/mol a molecule'%(k[q],e*L.KJ/n),{a:round(b*L.KJ/n,3) for a,b in p.items()},'%.1f s'%(time.time()-t0),flush=True)
print('a lone water in the 60 A box',z)
