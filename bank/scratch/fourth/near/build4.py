# every product for every four and every crowd, each water at its own strengths: build3.py TAG FOURS CROWDS   (own | flat)
import sys,time,numpy as np; sys.path.insert(0,'/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/near'); from near5 import *; import strength2 as ST
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/near/'; tag,m4,mc=(sys.argv+['x','own','own'])[1:4] if len(sys.argv)>3 else ('x','own','own'); ka=float(sys.argv[4]) if len(sys.argv)>4 else 1.0; DIP=sys.argv[5] if len(sys.argv)>5 else 'm2'; t0=time.time(); BIG=np.array([-0.024,0.95,1.1,1.25]); K1=0.55
def own(P,c,LIM):       # P (n,m,3,3) -> (n,m,4)
    m=P.shape[1]; return np.stack([ST.model(c,LIM,P[:,[w]+[j for j in range(m) if j!=w]],K1) for w in range(m)],1)
def main():
    q=np.load(D+'snap_fours.npz'); z=np.load(D+'snap_crowds.npz'); c=None
    if 'own' in (m4,mc): dat=ST.data(); c=ST.fit(dat,BIG,K1,[1.,1.5,3.]+[3.]*(len(dat)-3)); np.save(D+'strength2_c.npy',c); print('strengths formed on',[len(d[0]) for d in dat],'left',[np.sqrt(((ST.model(c,BIG,d[0],K1)-d[1])**2).mean(0)).round(3) for d in dat])
    names=[]
    def f(P,S): N,X=law(P,S,ka,dip=DIP); names[:]=N; return X
    st=lambda P,m,w:own(P,c,BIG) if m=='own' else flatS(w,P)
    S=[st(q['P'][:,a],m4,forms.FOUR) for a in (0,1)]; print('fours: strengths, mean and scatter',np.concatenate(S).reshape(-1,4).mean(0).round(4),np.concatenate(S).reshape(-1,4).std(0).round(4))
    X=np.stack([fourthS(q['P'][:,a],S[a],f) for a in (0,1)],1); np.savez(D+f'x_{tag}_4.npz',X=X.astype(np.float32),names=np.array(names)); print(X.shape,round(time.time()-t0),'s',flush=True)
    for n in (5,9,17):
        P=z[f'P{n}']; S=[st(P[:,a],mc,forms.CROWD) for a in (0,1)]; X=np.stack([pastS(P[:,a],S[a],f) for a in (0,1)],1); np.savez(D+f'x_{tag}_{n}.npz',X=X.astype(np.float32),i=z[f'i{n}'],names=np.array(names)); print(n,X.shape,'the middle\'s strengths',np.mean([s[:,0].mean(0) for s in S],0).round(3),'the others\'',np.mean([s[:,1:].mean((0,1)) for s in S],0).round(3),round(time.time()-t0),'s',flush=True)
if __name__=='__main__': main()
