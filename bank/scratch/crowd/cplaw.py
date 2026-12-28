# the whole crowd's pull on a water's arms by the law's own answer: pairs, triples, past; mean over waters, by name and volume
import json,glob,re,collections,numpy as np
K=collections.defaultdict(list)
for f in sorted(glob.glob('/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/cp_*.jsonl')):
    m=re.match(r'.*cp_(\w+?)_([\d.]+)_([\d.]+)_(\d+)of(\d+)\.jsonl',f)
    if not m: continue
    for l in open(f):
        r=json.loads(l); K[m[1],float(m[2]),float(m[3])].append(r)
for k in sorted(K):
    R=K[k]; a=np.array([[np.ravel(r[i])[:6] for i in range(3,9)] for r in R]); n=len(R); arm=lambda x:(x[:,:,:2].mean(2),x[:,:,3:5].mean(2)); g,c=arm(a); f=lambda v:'%7.2f ± %.2f'%(v.mean(),v.std(ddof=1)/n**.5 if n>1 else 0)
    print(k,n,'waters of',int(np.mean([r[2] for r in R])),'neighbours | x7 slope: pairs',f(g[:,0]),'triples',f(g[:,1]),'past',f(g[:,2]),'| law past: slope',f(g[:,5]),'curve',f(c[:,5]),'angle',f(a[:,5,2]))
