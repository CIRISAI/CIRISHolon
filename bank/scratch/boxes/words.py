# what the formed laws give for the arms on the published crystals: law less stiff law at three scales, beside the level read on every water; usage words.py KIND LAWS OUT a/b IN.jsonl...
import sys,json,os,time,numpy as np
D0='/tmp/claude-0/s/584917408965/scratchpad/tmp/boxes/'; sys.path.insert(0,D0); import law7box as L; from temps import *
kind,names,OUT,share=sys.argv[1:5]; a,b=[int(x) for x in share.split('/')]; rec=[json.loads(l) for f in sys.argv[5:] for l in open(f)]; laws={n:L.Law(D0+n+'.json') for n in names.split(',')}; F=frame(kind); EPS=0.005
done={tuple(json.loads(l)['at']) for l in open(OUT)} if os.path.exists(OUT) else set()
for r0 in rec[a-1::b]:
    s,q=r0['at']
    if (s,q) in done: continue
    t=time.time(); p,idx,B,r,e,f,v=F[s]; X=r[q]/L.B0; box=B[q]/L.B0; n=len(X); R=np.einsum('a,nac->nc',M/M.sum(),X); out={'at':[s,q],'whole':r0['whole']}
    for k,law in laws.items():
        Y=L.rigid(X,law); out[k]=[]
        for i,g in enumerate((-EPS,0,EPS)): sc=np.exp(g); out[k].append(L.energy(law,Y+((sc-1)*R)[:,None],box=box*sc)*L.KJ/n-r0['E'][i][0])
    open(OUT,'a').write(json.dumps(out)+'\n'); sl=lambda u:(u[-1]-u[0])/0.03
    print(s,q,'level %.3f slope %.3f'%(np.mean(r0['whole']),sl(r0['whole'])),*['| %s %.3f slope %.3f'%(k,out[k][1],sl(out[k])) for k in laws],'%.0f s'%(time.time()-t),flush=True)
