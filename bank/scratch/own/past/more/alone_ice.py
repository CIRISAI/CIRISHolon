# the fresh draws of ice and of the liquid alone: solved less the law, a molecule and by slope in ln V, by classes of the middle side: python alone_ice.py
import json,glob,numpy as np
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/own/past/'; P=D+'more/'; c0=np.array(json.load(open(D+'numbers.json'))['plain3']['C'],dtype=np.float32); s={}
for f in glob.glob(P+'got/*.jsonl'):
    for l in open(f):
        try: r=json.loads(l)
        except ValueError: continue
        if r['why']==0: s[r['id']]=r['said'][0]
out={}
for nm,pl,co,ne,fs,by in (('ice',P+'places_ice.json',P+'cols_ice.json',P+'near_ice.f32',[P+f'ctl/ice_{k}.json' for k in range(1,7)],176),('liquid',P+'places.json',P+'cols.json',P+'near.f32',[P+f'd_{k}.json' for k in range(1,9)],38)):
    ids=[p['id'] for p in json.load(open(pl))]; at={i:k for k,i in enumerate(ids)}; b=np.array([q['bend'] for q in json.load(open(co))]); A=np.memmap(ne,dtype=np.float32,mode='r').reshape(-1,748); m=np.array([s.get(i,np.nan) for i in ids])-b-np.array(A@c0); V=[];K=[];none=tot=0
    for f in fs:
        for x in json.load(open(f)):
            tot+=1
            if x.get('none'): none+=1; continue
            a,q=at.get(f"{x['i']}:m"),at.get(f"{x['i']}:p")
            if a is None or q is None or not np.isfinite(m[a]+m[q]): continue
            V.append(((m[a]+m[q])/2/x['chance'],(m[q]-m[a])/0.09/x['chance'])); K.append(sorted(x['sides'])[1])
    V=np.array(V);K=np.array(K); n=len(V)+none*len(V)/max(tot-none,1); E=V.sum(0)/n; er=np.sqrt((V**2).sum(0)/n-E**2)/n**.5; out[nm]=dict(draws=round(n),energy=[float(E[0]),float(er[0])],slope=[float(E[1]),float(er[1])],density=[100*float(E[1])/by,100*float(er[1])/by])
    print('%-7s %5d draws of %d: solved less law %+.4f +- %.4f kJ/mol a molecule | slope %+.3f +- %.3f ; density by hand %+.2f +- %.2f%%'%(nm,n,tot,E[0],er[0],E[1],er[1],100*E[1]/by,100*er[1]/by))
    for lo,hi in((0,2.9),(2.9,3.2),(3.2,3.6),(3.6,4.0),(4.0,4.6),(4.6,5.6),(5.6,99)):
        q=(K>=lo)&(K<hi)
        if q.any(): print('    middle side %.1f-%.1f A: %5d draws, %+.4f +- %.4f | %+.3f +- %.3f'%(lo,min(hi,7),q.sum(),V[q,0].sum()/n,np.sqrt((V[q,0]**2).sum())/n,V[q,1].sum()/n,np.sqrt((V[q,1]**2).sum())/n))
json.dump(out,open(P+'alone_ice.json','w'),indent=1)
