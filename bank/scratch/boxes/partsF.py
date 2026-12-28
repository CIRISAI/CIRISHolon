# the energy of each part law on the published frames, for first-order shifts of the density: partsF.py KIND SET N OUT a/b [NAMES]
import sys,json,os,time,numpy as np
sys.path.insert(0,'/tmp/claude-0/s/584917408965/scratchpad/tmp/boxes'); import manybox as B; from temps import *
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/boxes/'; kind,st,cnt,OUT,share=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4],sys.argv[5]; a,b=[int(x) for x in share.split('/')]
names=(sys.argv[6] if len(sys.argv)>6 else 'partP,partB,partO,partI,partL,law7,crowd1').split(','); base=B.Law(D+'rigid.json'); L=[B.Law(D+n+'.json') for n in names]
p,idx,BB,r,e,f,v=frame(kind)[st]; o=np.argsort(idx); o=np.array([q for q in o if idx[q]>=30 or len(e)<50 or 'dlpoly' in kind]); o=o[np.linspace(0,len(o)-1,min(cnt,len(o))).round().astype(int)]
done={json.loads(l)['q'] for l in open(OUT)} if os.path.exists(OUT) else set()
for q in o[a-1::b]:
    if int(q) in done: continue
    X=B.rigid(r[q]/B.B0,base); box=BB[q]/B.B0; E=B.many(base,L,X,box=box)*B.KJ
    open(OUT,'a').write(json.dumps({'q':int(q),'n':len(X),'V':float(BB[q].prod()),'names':names,'dE':E.tolist()})+'\n')
