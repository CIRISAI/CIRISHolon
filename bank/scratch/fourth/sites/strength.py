# every water of every solved group at its own strength in the group's functions: an additive account of what each neighbour's functions lend, formed on lend*.jsonl and the six middle waters of 17s (lone17.jsonl), laid in 28 steps
import json,glob,numpy as np,fld
FO=np.load(fld.HERE+'data/fours.npz'); CR=np.load(fld.HERE+'data/crowds.npz'); base=np.array([0.8170347,8.33288,6.77459,7.28654]); R=[json.loads(l) for f in ('lend.jsonl','lend9.jsonl') for l in (open(fld.HERE+f) if __import__('os').path.exists(fld.HERE+f) else [])]
L17={r['i']:np.array(r['P']).reshape(-1,3,3) for r in json.load(open('/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/whole17/list17.json'))}
G=[((FO['P'] if r['m']==4 else CR['P%d'%r['m']])[r['i']].mean(0),r['w'],r) for r in R]+[(L17[r['i']],0,dict(r,m=17)) for r in map(json.loads,open('/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/whole17/lone17.jsonl'))]
def feats(P):      # (n,m,3,3) -> (n,m,F): sums over the other waters
    ax=fld.forms.axes(P); n,m=P.shape[:2]; v=P[:,None]-P[:,:,None,:1]; v=np.einsum('nijax,nixc->nijac',v,ax); r=np.linalg.norm(v,axis=-1); r=np.where(r<1e-9,1e3,r); same=np.eye(m,dtype=bool)[None,:,:,None]; e=np.where(same,0,np.exp(-r/2.0)); c=v/r[...,None]; f=[]
    for at in ((0,),(1,2)):
        a=e[...,list(at)]; k=c[...,list(at),:]; f+=[a.sum((2,3)),(a*k[...,0]**2).sum((2,3)),(a*k[...,2]**2).sum((2,3)),(a*k[...,2]).sum((2,3))]
    return np.stack(f,-1)
X=np.array([feats(P[None])[0,w] for P,w,r in G]); Yv=np.array([[r['mu'][2]]+r['al'] for *_,r in G])-base; m=np.array([r['m'] for *_,r in G]); wt=np.where(m==17,5,1.0)
YM=np.array([-0.027,0.95,1.07,1.25]); tr=lambda y:-np.log(1-np.clip(y/YM,-0.5,0.985)); bk=lambda t:YM*(1-np.exp(-np.maximum(t,0)))      # what is lent saturates
w2=wt[:,None]*(1-np.clip(Yv/YM,-0.5,0.985)); C=np.stack([np.linalg.lstsq(X*w2[:,[k]],tr(Yv)[:,k]*w2[:,k],rcond=1e-6)[0] for k in range(4)],1); D=Yv-bk(X@C)
if __name__=='__main__':
    for k in (4,5,9,17):
        s=m==k
        if s.any(): print(k,s.sum(),'mean left dipole %+.4f bending %+.3f %+.3f %+.3f, scatter %.4f %.3f %.3f %.3f'%(*D[s].mean(0),*D[s].std(0)))
    all_={4:FO['P'].mean(1),**{n:CR['P%d'%n].mean(1) for n in (5,9,17)}}; V={}; 
    for n,P in all_.items(): f=feats(P); V[n]=bk(f@C)
    s=np.concatenate([v[...,1:].mean(-1).ravel() for v in V.values()]); vv=np.concatenate([v.reshape(-1,4) for v in V.values()]); ed=np.quantile(s,np.linspace(0,1,29)); ed[0]-=1; ed[-1]+=1; k=np.searchsorted(ed,s,'right')-1; T=np.array([vv[k==j].mean(0) for j in range(28)])+base; out=dict(mu=T[:,0],al=T[:,1:])
    for n,v in V.items(): out['ty%d'%n]=np.clip(np.searchsorted(ed,v[...,1:].mean(-1),'right')-1,0,27)
    np.savez(fld.HERE+'strength.npz',**out); print('steps from',T[0].round(3),'to',T[-1].round(3))
    for n in (4,5,9,17): a=np.concatenate([out['mu'][:,None],out['al']],1)[out['ty%d'%n]]; print(n,'middle water',a[:,0].mean(0).round(3),'next four',a[:,1:5].mean((0,1)).round(3),'farther',a[:,5:].mean((0,1)).round(3) if n>5 else '')
