# the evidence of the walk's own error on the final law's liquid: fifteen rings of eight copies beside the coins' twelve thin walks, all of 600 waters at 300 K: rings.py OUT.json [FROM_RING FROM_COINS]
import re,json,hashlib,subprocess,sys,numpy as np
G=['git','-c','gc.auto=0','-c','maintenance.auto=false','-C','/home/user/cirisai/cirisholon']; lo,lc=(float(sys.argv[2]),float(sys.argv[3])) if len(sys.argv)>3 else (40.0,20.0)
def sh(*a): return subprocess.run(G+list(a),capture_output=True,text=True).stdout
RP=re.compile(r'^\s*(\d+) ps\s+([\d.]+) g/cm3\s+U (-?[\d.]+)\s+K ([\d.]+) \(springs ([\d.]+)\)'); CP=re.compile(r'^\s*([\d.]+) ps\s+([\d.]+) g/cm3\s+(-?[\d.]+) kJ/mol')
RING={37:(1,2,3,4),34:(5,6,7,8),38:(9,10,11,12),33:(13,14,15)}; COIN={'claude/water-runs-52':('deaaf762b175c276d568b0166bbeb9960af5b3f1',(1,2,3,4)),'claude/water-runs-36':(None,(5,6,7,8,9,10,11,12))}
def row(t,P,a,name,branch,commit):
    v=np.array([[float(x) for x in P.match(l).groups()] for l in t.split('\n') if P.match(l)]); k=v[:,0]>a; s=re.search(r'seed (\d+)',t); w=lambda x,y:[round(float(v[(v[:,0]>p)&(v[:,0]<=p+20),1].mean()),5) for p in range(0,int(v[-1,0])-19,20)]
    r=dict(walk=name,seed=int(s[1]),branch=branch,commit=commit,sha256=hashlib.sha256(t.encode()).hexdigest(),ps=float(v[-1,0]),by_twenties=w(0,0)); 
    if k.sum()>3: r.update(density=round(float(v[k,1].mean()),5),energy=round(float(v[k,2].mean()),4))
    if P is RP and k.sum()>3: r['kinetic']=round(float(v[k,3].mean()),4)
    return r
A=[];B=[]
for n,ks in RING.items():
    b=f'claude/water-runs-{n}'; ref=f'origin/water-runs-{n}'; f0='engine/kernel/water_runs/crowd/props/ring/'
    for k in ks:
        p=f0+f'finl_{k}.txt'; t=sh('show',f'{ref}:{p}'); 
        if t: A.append(row(t,RP,lo,f'finl_{k}',b,sh('log','-1','--format=%H',ref,'--',p).strip()))
for b,(c,ks) in COIN.items():
    ref=c or 'origin/'+b.split('/')[1]
    for k in ks:
        p=f'engine/kernel/water_runs/crowd/props/ten/s300_{k}.txt'; t=sh('show',f'{ref}:{p}')
        if t: B.append(row(t,CP,lc,f's300_{k}',b,c or sh('log','-1','--format=%H',ref,'--',p).strip()))
def mean(R,q): x=np.array([r[q] for r in R if q in r]); return [round(float(x.mean()),5),round(float(x.std(ddof=1)/len(x)**.5),5),len(x)] if len(x)>1 else None
o=dict(what='The final law\'s liquid at 300 K in slabs of 600 waters with two free faces, side 29.5 angstrom, in empty space: the nuclei\'s motion by a ring of eight copies and by the spread walk with coins',units=dict(density='g/cm3, the middle half of the slab',energy='kJ/mol a molecule: the mean potential of the ring\'s copies, the spread potential of the spread walk',error='of the mean over the walks'),law=dict(module='kernel_s5a.wasm',sha256='28a8d1de7a14a06c55d6e8c64c923d6794dabe8cdb009079b182daa735f9e192'),ring=dict(host='ring5w.mjs: ring5i.mjs with its line 194 opened on the module above; the log\'s head says "law 7", the slot',copies=8,bath='1 a ps',read_past_ps=lo,density=mean(A,'density'),energy=mean(A,'energy'),kinetic=mean(A,'kinetic'),rows=A),coins=dict(host='props5g.mjs',read_past_ps=lc,density=mean(B,'density'),energy=mean(B,'energy'),rows=B))
a,b=o['ring']['density'],o['coins']['density']
if a and b: o['ring_less_coins']=dict(density=[round(a[0]-b[0],5),round(float(np.hypot(a[1],b[1])),5)],energy=[round(o['ring']['energy'][0]-o['coins']['energy'][0],4),round(float(np.hypot(o['ring']['energy'][1],o['coins']['energy'][1])),4)])
json.dump(o,open(sys.argv[1],'w'),indent=1,ensure_ascii=False)
for q,R in (('ring',A),('coins',B)): print(q,len(R),'walks, to',min(r['ps'] for r in R),'to',max(r['ps'] for r in R),'ps; density',o[q]['density'],'energy',o[q]['energy']); [print('   ',r['walk'],r['seed'],r['ps'],r['by_twenties']) for r in R]
print('ring less coins',o.get('ring_less_coins'))
