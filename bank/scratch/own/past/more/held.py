# on trial: the near third's 748 numbers moved so that the draws' sums (energy and push of the solved less the law) are held, all rows kept in weight: python held.py [HOLD] [RIDGE]
import json,glob,sys,numpy as np,time
from scipy.linalg import cho_factor,cho_solve
ARG=sys.argv[1:]; HOLD=float(ARG[0]) if ARG else 10.0; RID=float(ARG[1]) if len(ARG)>1 else 1.0; t0=time.time()
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/own/past/'; P=D+'more/'; B0=0.529177210903; c0=np.array(json.load(open(D+'numbers.json'))['plain3']['C'],dtype=float); N=748
EDG=[2.9,3.2,3.6,4.0,4.6,5.6]; SIZ=np.array([.093,.072,.041,.027,.014,.011,.004]); mid=lambda X:np.sort(np.stack([np.linalg.norm(X[:,0]-X[:,3],axis=1),np.linalg.norm(X[:,0]-X[:,6],axis=1),np.linalg.norm(X[:,3]-X[:,6],axis=1)],1),1)[:,1]*B0
X1=np.array([r['x'] for r in json.load(open(D+'maprows.json'))]).reshape(-1,9,3); R=json.load(open(D+'maprows2.json')); b1=np.array([q['bend'] for q in json.load(open(D+'mapcols.json'))]); y1=np.array([r[0] for r in R]); A1=np.memmap(D+'map.f32',dtype=np.float32,mode='r').reshape(-1,N)
def solves(g):
    s={}
    for f in glob.glob(g):
        for l in open(f):
            try: r=json.loads(l)
            except ValueError: continue
            if r['why']==0: s[r['id']]=r['said'][0]
    return s
PL=json.load(open(D+'second/second.json')); s2=solves(D+'got/second_*.jsonl'); X2=np.array([p['x'] for p in PL]).reshape(-1,9,3); b2=np.array([q['bend'] for q in json.load(open(D+'second_cols.json'))]); y2=np.array([s2.get(p['id'],np.nan) for p in PL]); A2=np.memmap(D+'second.f32',dtype=np.float32,mode='r').reshape(-1,N); at2={p['id']:k for k,p in enumerate(PL)}
PM=json.load(open(P+'places.json')); s3=solves(P+'got/*.jsonl'); X3=np.array([p['x'] for p in PM]).reshape(-1,9,3); b3=np.array([q['bend'] for q in json.load(open(P+'cols.json'))]); y3=np.array([s3.get(p['id'],np.nan) for p in PM]); A3=np.memmap(P+'near.f32',dtype=np.float32,mode='r').reshape(-1,N); at3={p['id']:k for k,p in enumerate(PM)}
m1,m2,m3=(y-b-np.array(A@c0.astype(np.float32)) for y,b,A in((y1,b1,A1),(y2,b2,A2),(y3,b3,A3)))
def normal(A,m,X,pick):
    k=np.where(pick&np.isfinite(m))[0]; w=1/SIZ[np.searchsorted(EDG,mid(X[k]))]; G=np.zeros((N,N)); g=np.zeros(N)
    for q in range(0,len(k),4000): i=k[q:q+4000]; a=np.array(A[i],dtype=float)*w[q:q+4000,None]; G+=a.T@a; g+=a.T@(m[i]*w[q:q+4000])
    return G,g
# the draws: rows of (list, columns' sums, misses) with a row for every draw
def draws(files,at,m,A,pick=lambda i:True):
    n=0; J=[]; none=0; tot=0
    for f in files:
        for x in json.load(open(f)):
            if not pick(x['i']): continue
            tot+=1
            if x.get('none'): none+=1; continue
            a,b=at.get(f"{x['i']}:m"),at.get(f"{x['i']}:p")
            if a is None or b is None or not np.isfinite(m[a]+m[b]): continue
            J.append((a,b,1/x['chance']))
    share=len(J)/max(tot-none,1); return np.array(J),none*share+len(J)
def sums(J,n,m,A):
    a,b,w=J[:,0].astype(int),J[:,1].astype(int),J[:,2]; v=np.stack([(m[a]+m[b])/2*w,(m[b]-m[a])/0.09*w],1); S=v.sum(0)/n; E=np.sqrt((v**2).sum(0)/n-S**2)/n**.5; C=np.zeros((2,N))
    for q in range(0,len(a),4000): i,j,u=a[q:q+4000],b[q:q+4000],w[q:q+4000]; Am,Ap=np.array(A[i],dtype=float),np.array(A[j],dtype=float); C[0]+=((Am+Ap)/2*u[:,None]).sum(0); C[1]+=((Ap-Am)/0.09*u[:,None]).sum(0)
    return S,E,C/n
def move(G,g,held):   # the numbers' step: rows, a ridge on the step in the rows' own scale, the held sums
    d=np.diag(G)+1e-12; H=G+np.diag(d*1e-6*RID)+np.eye(N)*1e-9*d.max(); h=g.copy()
    for S,E,C in held:
        for q in range(2): w=(HOLD/E[q])**2; H+=w*np.outer(C[q],C[q]); h+=w*C[q]*S[q]
    s=1/np.sqrt(np.diag(H)); return s*cho_solve(cho_factor(H*s[:,None]*s[None]),h*s)
if __name__=='__main__':
    print('solves',len(y1),np.isfinite(y2).sum(),np.isfinite(y3).sum(),'rms misses %.4f %.4f %.4f'%tuple(np.nanmean(m**2)**.5 for m in(m1,m2,m3)),round(time.time()-t0),'s',flush=True)
    G1,g1=normal(A1,m1,X1,np.ones(len(m1),bool)); L2=lambda n:[D+f'second_{n}.json']; L3=[P+f'd_{k}.json' for k in range(1,9)]
    J2l,n2l=draws(L2('liq'),at2,m2,A2); J2i,n2i=draws(L2('ice'),at2,m2,A2); sl2=sums(J2l,n2l,m2,A2); si2=sums(J2i,n2i,m2,A2); J3,n3=draws(L3,at3,m3,A3); sl3=sums(J3,n3,m3,A3)
    say=lambda nm,s,dc=None:print('  %-34s %+.4f +- %.4f | %+.3f +- %.3f'%(nm,s[0][0],s[1][0],s[0][1],s[1][1])+('' if dc is None else ' ; the step gives %+.4f | %+.3f'%tuple(s[2]@dc)))
    print('misses, solved less law'); say('liquid, first 3,200',sl2); say('ice, 1,600',si2); say('liquid, the fresh so far',sl3)
    G2,g2=normal(A2,m2,X2,np.ones(len(m2),bool)); G3,g3=normal(A3,m3,X3,np.ones(len(m3),bool)); print('sums made',round(time.time()-t0),'s')
    # one half teaches, the other tells
    for nm,G,g,H in(('all rows, nothing held',G1+G2+G3,g1+g2+g3,[]),('law\'s rows; the first 3,200 held',G1+G2,g1+g2,[sl2]),('law\'s rows; the fresh held',G1+G3,g1+g3,[sl3]),('all rows; both liquids held',G1+G2+G3,g1+g2+g3,[sl2,sl3]),('all rows; both liquids and ice held',G1+G2+G3,g1+g2+g3,[sl2,sl3,si2])):
        dc=move(G,g,H); print(nm); say('liquid, first 3,200',sl2,dc); say('liquid, the fresh',sl3,dc); say('ice',si2,dc); r=[np.nanmean((m-np.array(A@dc.astype(np.float32)))**2)**.5 for m,A in((m1,A1),(m2,A2),(m3,A3))]; print('     rows left %.4f %.4f %.4f'%tuple(r))
    np.savez(P+'held.npz',dc=dc); print(round(time.time()-t0),'s')
