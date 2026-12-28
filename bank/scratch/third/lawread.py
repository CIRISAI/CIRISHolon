import json,sys; exec(open('/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/third/draw_read.py').read().split('\nif __name__')[0])
def go(name,n,f,g):
    ids,L,P,E,ch=load(name,n,f); A={r[0]:r[1:] for r in json.load(open(D+'third/'+g))}; mm=np.array([A[i] for i in ids]); xx=np.stack([np.concatenate([words(at(P[k:k+400],v),X8)[1] for k in range(0,len(P),400)]) for v in(-0.03,0.03)],1); qq=len(ids)**.5
    for t,dd in (('solved less the law\'s own answer',E-mm),('solved less x8',E-xx),('the law less x8',mm-xx)):
        dd=dd/(4*ch[:,None]); e=dd.mean(1); ss=(dd[:,1]-dd[:,0])/0.06; print('%s %d fours, %s: %+.3f +- %.3f, slope %+.2f +- %.2f'%(name,len(ids),t,e.mean(),e.std()/qq,ss.mean(),ss.std()/qq))
for (nm,nn,ff),gg in zip(SETS,('law_ice.json','law_liq.json')): go(nm,nn,ff,gg)
