# published bonded pairs whose bends stand far from rest, both ways and for both waters: the list for pubdirect.mjs
import sys,json,contextlib,io; sys.argv=sys.argv[:1]
with contextlib.redirect_stdout(io.StringIO()): exec(open('/tmp/claude-0/s/584917408965/scratchpad/tmp/pub/pullcheck.py').read().split("\nfor lo,hi in")[0])
P='/tmp/claude-0/s/584917408965/scratchpad/tmp/pub/'; o=1-w; ag=L[n,w,2]; at=L[n,o,2]; rig=r2.rigid; ok=np.where((rig<-14)&(R>2.75)&(R<3.10))[0]; print(len(ok),'bonded pairs; bend parts sd giver %.3f taker %.3f, bonded arm %.3f, other arms %.3f kJ/mol'%(ag[ok].std(),at[ok].std(),bl[ok].std(),ol[ok].std()))
take=[]
for v in (ag,-ag,at,-at):
    k=[i for i in ok[np.argsort(v[ok])] if i not in take][:24]; take+=k
rng=np.random.default_rng(5); take=[int(i) for i in rng.permutation(take)]; src=json.load(open(P+'in2.json')); print('taken',len(take),'giver part %.2f to %.2f, taker %.2f to %.2f'%(ag[take].min(),ag[take].max(),at[take].min(),at[take].max()))
print('same order as in2:',len(src)==len(R)); json.dump([{'i':src[k]['i'],'k':k,'x':(np.array(src[k]['x'])/0.529177210903).round(9).tolist()} for k in take],open(P+'direct_list.json','w'))
np.savez(P+'direct_parts.npz',k=np.array(take),R=R[take],pub=r2.pub[take],rigid=rig[take],bonded=bl[take],others=ol[take],giver=ag[take],taker=at[take],curves=(bq+oq)[take],qb=bq[take])
