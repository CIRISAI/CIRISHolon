# the miss of the law's second-order thirds in the liquid as the fresh solves come in: python now.py [spare]
import json,glob,sys,numpy as np
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/own/past/'; P=D+'more/'; c=np.array(json.load(open(D+'numbers.json'))['plain3']['C'],dtype=np.float32)
ids=[p['id'] for p in json.load(open(P+'places.json'))]; C=json.load(open(P+'cols.json')); A=np.memmap(P+'near.f32',dtype=np.float32,mode='r').reshape(-1,748); law=np.array([q['bend'] for q in C])+np.array(A@c); fld=np.array([q['bend'] for q in C]); at={i:k for k,i in enumerate(ids)}
s={}
for f in glob.glob(P+'got/*.jsonl'):
    for l in open(f):
        try: r=json.loads(l)
        except ValueError: continue
        if r['why']==0: s[r['id']]=r['said'][0]
print(len(s),'solves; far part in the law by hand: C9 is in the field column' if False else f'{len(s)} solves')
y=np.array([s.get(i,np.nan) for i in ids]); m=y-law; ok=np.isfinite(m); print('rms solved %.4f, law less solved %.4f kJ/mol'%(np.nanmean(y**2)**.5,np.nanmean(m**2)**.5))
B0=0.529177210903
def read(keep=None):
    r=[];cl=[]
    for k in range(1,9):
        for x in json.load(open(P+f'd_{k}.json')):
            if x.get('none') or 'x' not in x: r.append((0,0,0,0,0)); cl.append(-1); continue
            a,b=at[f"{x['i']}:m"],at[f"{x['i']}:p"]; r.append((m[a],m[b],y[a],y[b],1/x['chance'])); cl.append(sorted(x['sides'])[1] if 'sides' in x else 0)
    return np.array(r),np.array(cl)
r,mid=read(); ok=np.isfinite(r[:,0])&np.isfinite(r[:,1]); 
# the draws come in the lists' order: a list's own draws up to where its solves stand; the draws with no triple count as zeros in the same share
none=mid<0; share=(ok&~none).sum()/max((~none).sum(),1); w=r[:,4]; e=(r[:,0]+r[:,1])/2*w; g=(r[:,1]-r[:,0])/0.09*w; k=ok&~none; n=k.sum()+none.sum()*share
def st(v): v=v[k]; mean=v.sum()/n; return mean,np.sqrt((v**2).sum()/n-mean**2)/n**.5
E,S=st(e),st(g); E1,S1=st((r[:,2]+r[:,3])/2*w),st((r[:,3]-r[:,2])/0.09*w); print('%d of %d draws: solved %+.3f +- %.3f | %+.2f +- %.2f ; solved less law %+.4f +- %.4f | %+.3f +- %.3f'%(n,len(r),*E1,*S1,*E,*S))
for lo,hi in((0,2.9),(2.9,3.2),(3.2,3.6),(3.6,4.0),(4.0,4.6),(4.6,5.6),(5.6,99)):
    q=k&(mid*(B0 if mid.max()>12 else 1)>=lo)&(mid*(B0 if mid.max()>12 else 1)<hi); print('   middle side %.1f-%.1f A: %5d draws, share %+.4f | %+.3f +- %.3f'%(lo,hi,q.sum(),e[q].sum()/n,g[q].sum()/n,np.sqrt((g[q]**2).sum())/n))
