# the far places solved (AIR/far/got/far*_*.jsonl): their mean over the turns beside each air law's mean at the same places; C6 and C8 of both
import sys,json,glob,numpy as np
sys.argv=['x']; A='/tmp/claude-0/s/584917408965/scratchpad/tmp/air/'; sys.path.insert(0,A); import gas as G
B0=0.529177210903; H=2625.499639479163; L={r['i']:r for r in json.load(open(A+'far/far.json'))}; R={}
for f in glob.glob(A+'far/got/far*_*.jsonl'):
    for l in open(f):
        if l.strip().endswith('}'): r=json.loads(l); R[r['i']]=r
print(len(R),'of',len(L),'far places')
out={}
for k in dict.fromkeys(r['kind'] for r in L.values()):
    law=G.Law(k); la,lb=law.line(law.a),law.line(law.b); th=np.arccos(1/np.sqrt(3)); rows=[]
    for g in (7.0,8.0,9.0,10.5):
        q=[r for r in L.values() if r['kind']==k and r['gap']==g]
        if not all(r['i'] in R for r in q): continue
        e=sum(r['w']*R[r['i']]['e'] for r in q); d=sum(r['w']*np.array(R[r['i']]['d']) for r in q); T=sum(r['w']*np.array(R[r['i']]['T']) for r in q); Q=sum(r['w']*np.array(R[r['i']]['Q']) for r in q)
        PA=G.lay(la,np.array([th if law.a!='Ar' else 0.0]),np.zeros(1)); u=sum(r['w']*law.u(PA,G.lay(lb,np.array([th if law.b!='Ar' else 0.0]),np.array([np.radians(r['turn'])])),np.array([g]))[0,0] for r in q)
        x=(g/B0)**6/H; rows.append((g,e,u,-e*x,-u*x,-Q[1]*x,-T[1]*x,-(d[2]+d[3])*x,-d[1]*x)); print('%-6s %5.1f A: solved %.5f kJ/mol, law %.5f; r^6 times: solved %.2f, law %.2f; second order T %.2f Q %.2f; CCSD(T) in the first space %.2f, its second order %.2f'%(k,g,e,u,rows[-1][3],rows[-1][4],rows[-1][6],rows[-1][5],rows[-1][7],rows[-1][8]))
    if len(rows)>=3:
        r=np.array([v[0] for v in rows])/B0
        for name,c in (('solved',3),('law',4)):
            y=np.array([v[c] for v in rows]); M=np.stack([np.ones(len(r)),1/r**2],1); s=np.linalg.lstsq(M,y,rcond=None)[0]; print('   %s: C6 %.1f hartree bohr^6, C8 %.0f; left %s'%(name,s[0],s[1],np.round(M@s-y,2)))
        out[k]=[list(map(float,v)) for v in rows]
json.dump(out,open(A+'far/farread.json','w'))
