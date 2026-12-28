# what the solved fours hold past the law's own answer and past the three-point answer: the second answer of a water (its field cubed), by three numbers, at every water of a four
import json,sys,time; t0=time.time()
exec(open('/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/third/draw_read.py').read().split('\nif __name__')[0])
def stars(P,rs=0.0,at_=0.0):          # P (n,4,3,3) bohr; the field at each water (at_ bohr along its own axis from the oxygen) of each other water's charges, in its own axes; the product of the three
    Ax=axes(P); n=len(P); qs=np.array([-2*q0,q0,q0]); src=np.stack([P[:,:,0]+Ax[...,2]*d0,P[:,:,1],P[:,:,2]],2); pt=P[:,:,0]+Ax[...,2]*at_; out=np.zeros((n,3))
    for w in range(4):
        o=[k for k in range(4) if k!=w]; v=pt[:,w][:,None,None]-src[:,o]; r=np.sqrt((v**2).sum(-1)+rs*rs); E=np.einsum('nki,nkic,i->nkc',1/r**3,v,qs); e=np.einsum('nkc,ncj->nkj',E,Ax[:,w]); x,y,z=e[...,0],e[...,1],e[...,2]
        out[:,0]+=z[:,0]*z[:,1]*z[:,2]
        out[:,1]+=z[:,0]*x[:,1]*x[:,2]+x[:,0]*z[:,1]*x[:,2]+x[:,0]*x[:,1]*z[:,2]
        out[:,2]+=z[:,0]*y[:,1]*y[:,2]+y[:,0]*z[:,1]*y[:,2]+y[:,0]*y[:,1]*z[:,2]
    return -out*KJ
def model(P,x): return np.stack([np.concatenate([words(at(P[k:k+400],v),x)[1] for k in range(0,len(P),400)]) for v in(-0.03,0.03)],1)
def fit(y,X,w):
    H=(X*w[:,None]).T@X; c=np.linalg.solve(H,X.T@(w*y)); r=y-X@c; h=np.linalg.inv(H); g=X*(w*r)[:,None]; return c,np.sqrt(np.diag(h@(g.T@g)@h)),r
def left(dd,ch):
    q=len(ch)**.5; d=dd/(4*ch[:,None]); s=(d[:,1]-d[:,0])/0.06; return '%+.3f +- %.3f | %+.2f +- %.2f'%(d.mean(),d.mean(1).std()/q,s.mean(),s.std()/q)
if __name__=='__main__':
    print('q0 %.4f seat %.4f'%(q0,d0)); A=[]
    for (name,n,f),g in zip(SETS,('law_ice.json','law_liq.json')):
        ids,L,P,E,ch=load(name,n,f); W={r[0]:r[1:] for r in json.load(open(D+'third/'+g))}; m=np.array([W[i] for i in ids]); x8=model(P,X8); st=[np.stack([stars(at(P,v),rs) for v in(-0.03,0.03)],1) for rs in(0.0,2.0,3.0)]; A.append((name,E,ch,m,x8,st)); print(name,len(ids),round(time.time()-t0),'s; left rms of the law %.4f, of x8 %.4f'%(((E-m)**2).mean()**.5,((E-x8)**2).mean()**.5),flush=True)
    for j,rs in enumerate((0.0,2.0,3.0)):
        for tag in ('even','chance'):
            for base in ('law','x8'):
                y=np.concatenate([(E-(m if base=='law' else x8)).ravel() for _,E,ch,m,x8,_ in A]); b=np.concatenate([(m if base=='law' else x8).ravel() for _,E,ch,m,x8,_ in A]); X=np.column_stack([b]+[np.concatenate([st[j][:,:,c].ravel() for *_,st in A]) for c in range(3)]); w=np.ones(len(y)) if tag=='even' else np.concatenate([np.repeat(1/ch**2,2) for _,E,ch,*_ in A]); w=w/w.mean()
                c,e,r=fit(y,X,w); k=0; s=[]
                for name,E,ch,m,x8,_ in A: q=r[k:k+E.size].reshape(E.shape); k+=E.size; s.append('%s left %.4f, sum %s'%(name,(q**2).mean()**.5,left(q,ch)))
                print('softened %.0f, %s, past %s: strength %+.4f +- %.4f, second answer zzz %+.1f +- %.1f, zxx %+.1f +- %.1f, zyy %+.1f +- %.1f ; %s'%(rs,tag,base,c[0],e[0],c[1],e[1],c[2],e[2],c[3],e[3],' ; '.join(s)),flush=True)
