# the field's answer of three waters in its three first parts and the rest, each also weighed by how near the neighbour stands: columns for the own pull
import sys,json,time,numpy as np
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/own/'
def feats(names,RS_=None):
    g={'__name__':'x'}; exec(open('/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/crowd.py').read().split("\nif __name__")[0],g)
    if RS_: g['RS']=RS_
    axes,field,tens,pulls,CH,PL,BE,AL,q0,d=[g[k] for k in ('axes','field','tens','pulls','CH','PL','BE','AL','q0','d')]; one=g['one']; KJ=g['KJ']; out={}
    for nm in names:
        T=json.load(open(D+nm+'.json')); F=np.zeros((3*len(T),4,6)); R=np.zeros((3*len(T),2)); C=np.zeros((3*len(T),2,6))
        for k,t in enumerate(T):
            x=np.array(t['x']).reshape(3,3,3)
            for w in range(3):
                o=[q for q in range(3) if q!=w]; X=x[w]-x[w,0]; W=x[o]-x[w,0]; RX=axes(X); RW=axes(W); sites=np.einsum('ij,nkj->nki',RX,PL); aX=np.einsum('ij,njk,lk->nil',RX,BE,RX); sX=RX[:,2]*d; seat=W[:,0]+RW[:,:,2]*d; qs=np.array([-2*q0,q0,q0])
                src=[np.stack([seat[b],W[b,1],W[b,2]]) for b in (0,1)]; al=[RW[b]@np.diag(AL)@RW[b].T for b in (0,1)]
                E0=[field(sX,src[b],qs).sum(0) for b in (0,1)]                                    # at the water's own seat, of each neighbour
                Eb=[field(seat[b][None,None],sites,CH).sum(1) for b in (0,1)]                    # 7,3 at neighbour b's seat, of the water at each shape
                Eo=[field(seat[b],src[1-b],qs).sum(0) for b in (0,1)]                            # at neighbour b's seat, of the other
                T0=-np.einsum('i,nij,j->n',E0[0],aX,E0[1]); T1=-Eb[0]@al[0]@Eo[0]; T2=-Eb[1]@al[1]@Eo[1]
                p=lambda E:pulls(E[None])[0]/KJ
                full=one(X,W,True)[1]/KJ; a,b,c=p(T0),p(T1),p(T2); F[3*k+w]=[a,b+c,full-a-b-c,full]; C[3*k+w]=[b,c]; R[3*k+w]=[np.linalg.norm(W[0,0]),np.linalg.norm(W[1,0])]
        out[nm]=(F,C,R)
    return out
if __name__=='__main__':
    t0=time.time(); o=feats(['old','new']); [np.savez(D+'parts_%s.npz'%k,F=v[0],C=v[1],R=v[2]) for k,v in o.items()]; print('%.0f s'%(time.time()-t0))
