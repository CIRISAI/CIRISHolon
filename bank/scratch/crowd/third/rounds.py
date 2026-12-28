# what the law leaves out by letting the waters answer each other in two rounds and no more: the field's answer to its end less the law's two rounds, on whole slabs, and the share of it that pairs and triples hold (which the law's forming has put right); kJ/mol a molecule and its slope in ln V
# usage: rounds.py FRAMES.json FROM TO [CUT bohr]
import json,sys,itertools,time,numpy as np
from scipy.spatial import cKDTree
KJ=2625.499639479163; B0=0.529177210903; q0,d0=0.579895239448743,0.4988419285376877; AL=np.array([10.32908460526162,8.724835460629343,9.992929227408208]); arm,s,c=1.826444257670242,0.78766998466527,0.6160973910490234; RS=3.8; qs=np.array([-2*q0,q0,q0])
def axes(w): x=(w[...,1,:]-w[...,2,:])/(2*arm*s); z=(w[...,1,:]+w[...,2,:]-2*w[...,0,:])/(2*arm*c); y=np.cross(z,x); return np.stack([x,y,z],-1)
def bs(r2): r=np.sqrt(r2); u=r2/RS**2; near=r<RS; return np.where(near,(4.375-u*(5.25-1.875*u))/RS**3,1/(r2*r)),np.where(near,(10.5-7.5*u)/RS**5,3/(r2*r2*r))
def both(P,side=0.0):      # P (n,m,3,3): the answer to its end and after 0, 1, 2, 3, 4 rounds
    n,m=P.shape[:2]; Ax=axes(P); seat=P[:,:,0]+Ax[...,2]*d0; al=np.einsum('nmij,j,nmkj->nmik',Ax,AL,Ax); iv=np.einsum('nmij,j,nmkj->nmik',Ax,1/AL,Ax); src=np.stack([seat,P[:,:,1],P[:,:,2]],2); same=np.eye(m,dtype=bool); sh=0.0
    if side: o=P[:,:,None,0]-P[:,None,:,0]; sh=np.zeros_like(o); sh[...,:2]=side*np.round(o[...,:2]/side)
    v=seat[:,:,None,None]-src[:,None]-(sh[:,:,:,None] if side else 0.0); b1,_=bs(np.where(same[None,:,:,None],1.0,(v**2).sum(-1))); E=np.einsum('nimk,nimkx,k,im->nix',b1,v,qs,(~same).astype(float))
    v=seat[:,:,None]-seat[:,None]-(sh if side else 0.0); b1,b2=bs(np.where(same[None],1.0,(v**2).sum(-1))); T=(b2[...,None,None]*v[...,:,None]*v[...,None,:]-b1[...,None,None]*np.eye(3))*(~same)[None,:,:,None,None]; T=T.transpose(0,1,3,2,4).reshape(n,3*m,3*m)
    A=np.zeros((n,3*m,3*m)); M=-T.copy()
    for a in range(m): A[:,3*a:3*a+3,3*a:3*a+3]=al[:,a]; M[:,3*a:3*a+3,3*a:3*a+3]=iv[:,a]
    b=E.reshape(n,3*m,1); m0=A@b; k=m0; tot=(b*m0).sum((1,2)); out=[-0.5*tot*KJ]
    for _ in range(4): g=T@k; tot=tot+(m0*g).sum((1,2)); out.append(-0.5*tot*KJ); k=A@g
    return np.stack([-0.5*(b*np.linalg.solve(M,b)).sum((1,2))*KJ]+out,1)      # (n,6): the end, then 0..4 rounds
def batches(P,ix,k=4000): return np.concatenate([both(P[ix[a:a+k]]) for a in range(0,len(ix),k)])
if __name__=='__main__':
    F=json.load(open(sys.argv[1])); a,b=int(sys.argv[2]),int(sys.argv[3]); CUT=float(sys.argv[4]) if len(sys.argv)>4 else 9.5; side=F.get('side',0)/B0; t0=time.time(); R=[]
    for f in range(a,min(b,len(F['frames']))):
        fr=F['frames'][f]; r=np.array(fr['r']).reshape(-1,3,3)/B0; sd=(fr.get('side',0)/B0) or side; rec=[]
        for ln in (-0.015,0.015):
            e=np.exp(ln); cm=(15.9949146196*r[:,0]+1.00782503223*(r[:,1]+r[:,2]))/(15.9949146196+2*1.00782503223); x=r+(e-1)*cm[:,None]; L=sd*e; n=len(x); w=both(x[None],L)[0]/n
            O=x[:,0].copy(); O[:,:2]-=L*np.floor(O[:,:2]/L); O[:,2]-=O[:,2].min()-1; tr=cKDTree(O,boxsize=[L,L,1e4]); nb=[[j for j in tr.query_ball_point(O[i],CUT) if j!=i] for i in range(n)]
            pr=np.array([(i,j) for i in range(n) for j in nb[i] if j>i]); near=[set(v) for v in nb]
            tri=set()
            for i in range(n):
                for j,k in itertools.combinations(nb[i],2): tri.add(tuple(sorted((i,j,k))))
            tri=np.array(sorted(tri))
            def at(ix):   # the set's waters brought to the first one's image
                P=x[ix].copy(); dd=P[:,:,0]-P[:,:1,0]; P[...,:2]-=(L*np.round(dd[...,:2]/L))[:,:,None]; return P
            def of(ix): return np.concatenate([both(at(ix[q:q+4000])) for q in range(0,len(ix),4000)])
            e2=of(pr); W2=np.zeros((n,n,6)); W2[pr[:,0],pr[:,1]]=e2; W2[pr[:,1],pr[:,0]]=e2; e3=of(tri); 
            far=lambda i,j: W2[i,j]
            e3=e3-W2[tri[:,0],tri[:,1]]-W2[tri[:,0],tri[:,2]]-W2[tri[:,1],tri[:,2]]
            # pairs of a triple that stand past the cut were not solved: solve them once
            miss=[(i,j) for t in tri for i,j in ((t[0],t[1]),(t[0],t[2]),(t[1],t[2])) if j not in near[i]]; miss=np.array(sorted(set(miss)))
            if len(miss): em=of(miss); D={tuple(p):v for p,v in zip(miss,em)}; W2[miss[:,0],miss[:,1]]=em; e3=e3-sum(np.where((~np.array([q in near[p] for p,q in tri[:,[u,v_]]]))[:,None],W2[tri[:,u],tri[:,v_]],0) for u,v_ in ((0,1),(0,2),(1,2)))
            rec.append(np.stack([w,e2.sum(0)/n,e3.sum(0)/n])); 
        R.append(rec); g=np.array(rec); d=g[:,:,0]-g[:,:,3]; rest=d[:,0]-d[:,1]-d[:,2]; print(f,len(r),'waters',len(pr),'pairs',len(tri),'triples',round(time.time()-t0),'s; end less two rounds: whole %.4f, pairs %.4f, triples %.4f, past triples %.4f | slope %+.3f ; with one more round past triples %.4f'%(d[:,0].mean(),d[:,1].mean(),d[:,2].mean(),rest.mean(),(rest[1]-rest[0])/0.09,((g[:,0,0]-g[:,0,4])-(g[:,1,0]-g[:,1,4])-(g[:,2,0]-g[:,2,4])).mean()),flush=True)
    R=np.array(R); np.save(sys.argv[1].split('/')[-1].replace('.json','')+f'_rounds_{a}.npy',R)
