import sys,json,subprocess,numpy as np
sys.path.insert(0,'.'); import law7box as L
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/'; law=L.Law('law7.json'); rng=np.random.default_rng(1)
def rot(): q=rng.normal(size=4); q/=np.linalg.norm(q); a,b,c,d=q; return np.array([[a*a+b*b-c*c-d*d,2*(b*c-a*d),2*(b*d+a*c)],[2*(b*c+a*d),a*a-b*b+c*c-d*d,2*(c*d-a*b)],[2*(b*d-a*c),2*(c*d+a*b),a*a-b*b-c*c+d*d]])
w=np.array([[0,0,0],[1.44,1.12,0],[-1.44,1.12,0]]); C=[]; Rs=[4,5,6,6.5,7,7.5,8,9,10,11,11.5,12,12.5,13,14,16,18]
base=[(rot(),rot(),(lambda v:v/np.linalg.norm(v))(rng.normal(size=3))) for _ in range(60)]
for R in Rs:
    for A,B,u in base: C.append(L.rigid(np.stack([w@A.T,w@B.T+u*R/L.B0]),law))
json.dump([c.ravel().tolist() for c in C],open('c2.json','w')); k=json.loads(subprocess.run(['node','kern.mjs','c2.json',D+'walks/k/engine/kernel/kernel_s5g.wasm'],capture_output=True,text=True).stdout)['e']
for q,R in enumerate(Rs):
    s=slice(60*q,60*q+60); e=np.array(k[s]); p=[L.energy(law,c,parts=True) for c in C[s]]; t=np.array([x[0] for x in p])*L.KJ; six=np.mean([x[1]['six'] for x in p])*L.KJ; ch=np.array([x[1]['charges'] for x in p])*L.KJ; d=e-t
    print('R %5.1f A kernel less mine: mean %.5f sd %.5f | six %.5f charges sd %.4f'%(R,d.mean(),d.std(),six,ch.std()))
