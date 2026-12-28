# the pull of a pair on its arms and bends: the step past second order in the narrow and in the wider space
import json,numpy as np
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/pub/widestep/'; r=[json.loads(l) for k in (1,2) for l in open(D+f'w_{k}.jsonl')]; H=[0.2265398977419864,0.2265398977419864,0.2664712974193606]
g={}
for x in r: g.setdefault((x['p'],round(x['R'],3),x['w'],x['c']),{})[x['s']]=x
rows=[]
for (p,R,w,c),v in sorted(g.items()):
    if len(v)<2: continue
    h=H[c]; f=lambda a:(a[1]-a[0])/(2*h); n=f(v[1]['narrow']); s=f(v[1]['second']); l=f(v[1]['limit']); W=[(v[1]['said'][k]-v[-1]['said'][k])/(2*h) for k in (0,1,2)]; rows.append((p,R,w,c,s,l,n,W[0]))
    print('pair %d R %.3f water %d move %s: second %+.3f limit %+.3f step narrow %+.3f wider %+.3f (solved %+.3f both %+.3f) ; whole %+.3f -> %+.3f, %+.3f, %+.1f%%'%(p,R,w,'arm arm bend'.split()[c] if c!=1 else 'arm2',s,l,n,W[0],W[1],W[2],s+l+n,s+l+W[0],W[0]-n,100*(W[0]-n)/(s+l+n)))
