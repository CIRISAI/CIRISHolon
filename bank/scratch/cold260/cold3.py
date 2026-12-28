# fresh triples of the final law's liquid at 260 K, solved by the kernel to second order, less the law's own second-order thirds (the field's own third and the near one): a molecule and by slope in ln V, by classes of the middle side ; python cold3.py
import json,glob,numpy as np
P='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/cold260/'; D='/tmp/claude-0/s/584917408965/scratchpad/tmp/own/past/'; c0=np.array(json.load(open(D+'numbers.json'))['plain3']['C'],dtype=np.float32); s={}; bad=0
for f in glob.glob(P+'solves/*.jsonl'):
    for l in open(f):
        try: r=json.loads(l)
        except ValueError: continue
        if r['why']==0: s[r['id']]=r['said'][0]
        else: bad+=1
L=json.load(open(P+'places.json')); ids=[p['id'] for p in L]; at={i:k for k,i in enumerate(ids)}; C=json.load(open(P+'cols.json')); law=np.array([q['bend']+q['near'] for q in C]); y=np.array([s.get(i,np.nan) for i in ids]); m=y-law
print('solved',int(np.isfinite(y).sum()),'of',len(ids),'refused',bad,'; rms of the miss %.4f kJ/mol, of the solves %.4f'%(np.nanmean(m**2)**.5,np.nanmean(y**2)**.5))
V=[];K=[];A=[];none=tot=0
for k in range(1,5):
    for x in json.load(open(P+f'e_{k}.json')):
        tot+=1
        if x.get('none'): none+=1; continue
        a,q=at.get(f"{x['i']}:m"),at.get(f"{x['i']}:p")
        if a is None or q is None or not np.isfinite(m[a]+m[q]): continue
        V.append(((m[a]+m[q])/2/x['chance'],(m[q]-m[a])/0.09/x['chance'])); A.append(((law[a]+law[q])/2/x['chance'],(law[q]-law[a])/0.09/x['chance'])); K.append(sorted(x['sides'])[1])
V=np.array(V);A=np.array(A);K=np.array(K); n=len(V)+none*len(V)/max(tot-none,1); E=V.sum(0)/n; er=np.sqrt((V**2).sum(0)/n-E**2)/n**.5; F=A.sum(0)/n; fe=np.sqrt((A**2).sum(0)/n-F**2)/n**.5
print('260 K: %d draws of %d: solved less law %+.4f +- %.4f kJ/mol a molecule | slope %+.3f +- %.3f ; density by hand (over 33) %+.2f +- %.2f%% ; the law itself there %+.3f +- %.3f | %+.2f +- %.2f'%(round(n),tot,E[0],er[0],E[1],er[1],100*E[1]/33,100*er[1]/33,F[0],fe[0],F[1],fe[1]))
for lo,hi in((0,2.9),(2.9,3.2),(3.2,3.6),(3.6,4.0),(4.0,4.6),(4.6,5.6),(5.6,99)):
    q=(K>=lo)&(K<hi)
    if q.any(): print('    middle side %.1f-%.1f A: %5d draws, %+.4f +- %.4f | %+.3f +- %.3f'%(lo,min(hi,7),q.sum(),V[q,0].sum()/n,np.sqrt((V[q,0]**2).sum())/n,V[q,1].sum()/n,np.sqrt((V[q,1]**2).sum())/n))
json.dump(dict(draws=round(n),of=tot,energy=[float(E[0]),float(er[0])],slope=[float(E[1]),float(er[1])]),open(P+'cold3.json','w'))
