# the fresh second-order triples' misses by how the three waters are bonded: kJ/mol a molecule and slope in ln V, by the draws' chances
import json,glob,numpy as np
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/own/past/'; s={}
for f in glob.glob(D+'got/second_*.jsonl'):
    for l in open(f):
        try: r=json.loads(l)
        except Exception: continue
        if r['why']==0: s[r['id']]=r['said'][0]
PL={p['id']:np.array(p['x']).reshape(3,3,3) for p in json.load(open(D+'second/second.json'))}; law={k:c['bend']+c['near'] for k,c in zip(PL,json.load(open(D+'second_cols.json')))}
def kind(P):
    b=[]
    for a in range(3):
        for c in range(3):
            if a!=c and min(np.linalg.norm(P[a,h]-P[c,0]) for h in (1,2))<4.65: b.append((a,c))
    b=sorted(set(b)); prs={tuple(sorted(x)) for x in b}
    if len(prs)==0: return 'none'
    if len(prs)==1: return 'one'
    if len(prs)==3: return 'ring'
    mid=[w for w in range(3) if sum(w in p for p in prs)==2][0]; g=sum(x[0]==mid for x in b); return {0:'two: middle takes both',1:'two: chain',2:'two: middle gives both'}[g]
for n in ('ice','liq'):
    L=json.load(open(D+f'second_{n}.json')); top=max((x['i'] for x in L if f"{x['i']}:p" in s),default=0); d=[x for x in L if (x.get('none') and x['i']<top) or (f"{x['i']}:m" in s and f"{x['i']}:p" in s)]; N=len(d); row={}
    for x in d:
        if x.get('none'): continue
        i=x['i']; k=kind((PL[f'{i}:m']+PL[f'{i}:p'])/2); m=sorted(x['sides'])[1]; k=k+(' <3.3' if m<3.3 else ' <4' if m<4 else ' <5' if m<5 else ' far') if k in('none','one') else k; e=[s[f'{i}:{q}']-law[f'{i}:{q}'] for q in 'mp']; row.setdefault(k,[]).append((sum(e)/2/x['chance'],(e[1]-e[0])/0.09/x['chance'],sum(e)/2,(s[f'{i}:m']+s[f'{i}:p'])/2/x['chance']))
    print(n,N,'draws; class | draws | mean miss kJ/mol a triple | its sum a molecule | its slope | the solved sum itself')
    for k in sorted(row): v=np.array(row[k]); f=lambda c:(v[:,c].sum()/N,np.sqrt((v[:,c]**2).sum()/N-(v[:,c].sum()/N)**2)/N**.5); a,b=f(0),f(1); print('   %-24s %5d  %+.4f +- %.4f   %+.4f +- %.4f   %+.3f +- %.3f   %+.3f'%(k,len(v),v[:,2].mean(),v[:,2].std()/len(v)**.5,*a,*b,f(3)[0]))
