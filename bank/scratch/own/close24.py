# the kernel's own solves of close-packed published triples beside the published values and beside the law
import json,numpy as np
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/own/'; ns={}; exec(open('/tmp/claude-0/s/584917408965/scratchpad/tmp/pub/read3.py').read().split("\nif __name__")[0],ns)
R=[json.loads(l) for l in open(D+'close24.jsonl')]; w={r['id']:r['said'] for r in R if r['tier']=='w' and r['why']==0}; c={r['id'].split(':')[0]:r['said'] for r in R if r['tier']=='c' and r['why']==0}; at={int(i):n for n,i in enumerate(ns['i'])}
P={}
for a in (1,2,3,4):
    for r,q in zip(json.load(open(D+f'pubrows_{a}.json')),json.load(open(D+f'pubcols_{a}.json'))): P[r['i']]=q
ids=sorted({int(k.split(':')[0]) for k in w}); print('   id    sides            published | kernel as laid: limit (narrow) | rest: limit, law (third+wide) , law far | arms: solved, model | past 2nd: solved, far | published less (limit+past)')
T=[]
for i in ids:
    n=at[i]; q=P[i]; a,r=w.get(f'{i}:as'),w.get(f'{i}:rest'); p=c.get(str(i)); law=q['bend']+q['near']+q['wide']; past=None if p is None else p[3]-p[1]; f=lambda x:'     .  ' if x is None else '%8.3f'%x
    row=[ns['pub'][n],a and a[1],a and a[2],r and r[1],law,q['far'],(a[1]-r[1]) if a and r else None,ns['lin'][n]+ns['quad'][n],past,q['far'],(ns['pub'][n]-a[1]-(past if past is not None else q['far'])) if a else None,(law-r[1]) if r else None,ns['pub'][n]-ns['mine'][n]]; T.append(row)
    print('%6d %s'%(i,' '.join('%.2f'%v for v in ns['s'][n])),' '.join(f(v) for v in row))
M=np.array([[np.nan if v is None else v for v in r] for r in T]); g=lambda k:'%+.4f +- %.4f (%d)'%(np.nanmean(M[:,k]),np.nanstd(M[:,k])/max(1,np.isfinite(M[:,k]).sum())**.5,np.isfinite(M[:,k]).sum())
print('published less the kernel\'s own solve (limit + past second order, the far third where none is solved)',g(10)); print('law (third and wide) less the kernel\'s limit at rest',g(11)); print('arms: model less solved %+.4f'%np.nanmean(M[:,7]-M[:,6]),'; past second order: law\'s far third less solved %+.4f'%np.nanmean(M[:,9]-M[:,8])); print('published less the law',g(12))
