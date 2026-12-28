# the crowding term on the solved groups of four: the four-body part (mean field) of the 630 chosen fours beside the field's forms and the product of a centre's three contacts
import json,glob,itertools,numpy as np,sys
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/'; src=open(D+'whole17/models.py').read().split("\nt0=time.time()")[0]; sys.argv=['x','0','1']; exec(src); B0=0.529177210903
Q={r['i']:r for r in json.load(open(D+'second/list2.json'))}; Z={}
for f in glob.glob(D+'fours_in/4*_second_*.jsonl'):
    for l in open(f):
        try: r=json.loads(l)
        except Exception: continue
        Z.setdefault(r['i'],{})[round(r['ln'],3)]=r['four']
ids=[i for i in Z if -0.03 in Z[i] and 0.03 in Z[i]]; P0=np.array([Q[i]['P'] for i in ids]).reshape(-1,4,3,3); Y=np.array([[Z[i][-0.03][0],Z[i][0.03][0]] for i in ids]); Y2=np.array([[Z[i][-0.03][1],Z[i][0.03][1]] for i in ids]); name=np.array([Q[i]['name'] for i in ids]); kind=np.array([Q[i]['kind'] for i in ids])
print(len(ids),'fours;',{n:int((name==n).sum()) for n in set(name)},{n:int((kind==n).sum()) for n in set(kind)})
F=[]; C={}
for a,ln in enumerate((-0.03,0.03)):
    O=P0[:,:,:1]; P=O*np.exp(ln/3)+(P0-O); m=[]
    for p in P: x=past(p,lambda q:g['answer'](q,g['LAW'])); y=past(p,lambda q:g['three'](q,g['LAW'],PAR)[:,None]); m.append([x[2],x[5],y[0]])
    F.append(m); d=np.linalg.norm(P[:,:,None,0]-P[:,None,:,0],axis=-1)*B0
    for al in (1.2,1.6,2.0,2.6,3.2):
        e=np.zeros(len(P))
        for i in range(4): j=[k for k in range(4) if k!=i]; e+=np.exp(-al*(d[:,i,j]-2.8)).prod(1)
        C.setdefault(al,[]).append(e)
F=np.array(F).transpose(1,0,2); np.savez(D+'whole17/fours_forms.npz',F=F,Y=Y,Y2=Y2,name=name,kind=kind,**{'c%g'%a:np.array(C[a]).T for a in C})
def fit(X,y):
    c,*_=np.linalg.lstsq(X.reshape(-1,X.shape[-1]),y.reshape(-1),rcond=None); d=y-X@c; k=len(y); G=np.array([np.linalg.lstsq(np.delete(X,range(t,k,20),0).reshape(-1,X.shape[-1]),np.delete(y,range(t,k,20),0).reshape(-1),rcond=None)[0] for t in range(20)]); er=(19/20*((G-G.mean(0))**2).sum(0))**.5; return c,er,d
rms=lambda d:(np.sqrt((d.mean(1)**2).mean()),np.sqrt((((d[:,1]-d[:,0])/0.06)**2).mean()))
print('size of the fours %.4f | %.3f; second order adds %.4f | %.3f; left by the law\'s two rounds %.4f | %.3f, the end %.4f | %.3f, three atoms %.4f | %.3f'%(*rms(Y),*rms(Y2),*rms(Y-F[...,0]),*rms(Y-F[...,1]),*rms(Y-F[...,2])))
for al in C:
    c=np.array(C[al]).T
    for tag,X in (('two rounds',F[...,[0]]),('three atoms',F[...,[2]]),('both',F[...,[0,2]])):
        X=np.concatenate([X,c[...,None]],2); w,er,d=fit(X,Y); print('a %.1f, %-11s'%(al,tag),' '.join('%.3f +- %.3f'%(u,v) for u,v in zip(w,er)),'; left %.4f | %.3f'%rms(d))
