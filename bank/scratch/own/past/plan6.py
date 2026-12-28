# which places would be solved last, given where each process stands, and what sixteen more processes should take
import json,glob,random
P='/tmp/claude-0/s/584917408965/scratchpad/tmp/own/past/'; L=json.load(open(P+'list.json')); ids=[r['id'] for r in L]; at={r['id']:r for r in L}
T2=[r['id'] for r in json.load(open(P+'send4/tail2.json'))]; T3=[r['id'] for r in json.load(open(P+'send5/tail3.json'))]; T1=[r['id'] for r in json.load(open(P+'send3/tail.json'))]
def got(f):
    out=set()
    try:
        for l in open(P+'got/'+f):
            try: r=json.loads(l)
            except Exception: continue
            if r.get('why')==0 and r.get('tier')=='c': out.add(r['id'])
    except FileNotFoundError: pass
    return out
proc=[(f'past_{a}of32.jsonl',ids[a-1::32]) for a in range(1,33)]+[(f'past_tail_{a}of4.jsonl',T1[a-1::4]) for a in range(1,5)]+[(f'past_tail2_{a}of12.jsonl',T2[a-1::12]) for a in range(1,13)]+[(f'past_tail3_{a}of12.jsonl',T3[a-1::12]) for a in range(1,13)]
have={f:got(f) for f,_ in proc}; done=set().union(*have.values())
def when(extra=[],late=4.0,step=5.7):
    t={i:0 for i in done}
    for f,l in proc:
        rest=[i for i in l if i not in have[f]]
        for k,i in enumerate(rest): t[i]=min(t.get(i,1e9),(k+0.6)*step)
    for l in extra:
        for k,i in enumerate(l): t[i]=min(t.get(i,1e9),late+(k+1)*step)
    return t
t0=when(); print('whole in',round(max(t0.values()),1),'minutes as it stands;',len(done),'done')
best=None
for n in range(16,200,8):
    order=sorted([i for i in ids if i not in done],key=lambda i:-t0[i])[:n]; ex=[order[k::16] for k in range(16)]; ex=[sorted(l,key=lambda i:-t0[i]) for l in ex]; m=max(when(ex).values())
    if best is None or m<best[0]-0.01: best=(m,n,order)
print('with sixteen more',round(best[0],1),'minutes, by',best[1],'places')
order=best[2]; json.dump([at[i] for i in order],open(P+'send6/tail4.json','w')); print(len(order),order[:4])
