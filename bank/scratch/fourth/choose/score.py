# One scorer for every form, by one hand. A form is f(P) -> kJ/mol for P (k,m,3,3); f4 lays it at the fours' strengths, fc at the crowds'.
# all_of(f4,fc) -> {4:(3840,2), 5:.., 9:.., 17:..} the form's own four-body part, and its sum of sets of four and more that hold water 0; lines(X) prints the pack's lines and one line of the whole.
import sys,os,itertools,numpy as np
for k in ('OPENBLAS_NUM_THREADS','OMP_NUM_THREADS','MKL_NUM_THREADS'): os.environ.setdefault(k,'1')
R='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/'; PACK=R+'pack'; HERE=R+'choose/'; sys.path.insert(0,PACK); sys.dont_write_bytecode=True; import forms
C=itertools.combinations; es=forms.es; FO=forms.fours(); CR=forms.crowds(); PH=('liq300','liq260','ice240')
def signs(m,kind):
    if kind=='four': return {t:(-1.0)**(4-j) for j in (2,3,4) for t in C(range(4),j)}
    sg={tuple(range(m)):1.0,tuple(range(1,m)):-1.0}; add=lambda t,v:sg.__setitem__(t,sg.get(t,0.0)+v)
    for j in range(1,m): add((0,j),-1.0)
    for a,b in C(range(1,m),2): add((0,a,b),-1.0); add((0,a),1.0); add((0,b),1.0); add((a,b),1.0)
    return sg
def run(f,P,chunk=60000):           # P (k,m,3,3) -> (k,): fours: the four-body part; crowds: past
    k,m=P.shape[:2]; by={}; out=np.zeros(k)
    for t,v in signs(m,'four' if m==4 else 'past').items(): by.setdefault(len(t),[]).append((t,v))
    for n,L in by.items():
        I=np.array([t for t,_ in L]); v=np.array([x for _,x in L]); step=max(1,int(chunk/(n*n*len(I))))
        for a in range(0,k,step):
            Q=P[a:a+step][:,I]; kk=len(Q); Q=Q.reshape(-1,n,3,3); b=max(1,int(chunk/(n*n))); e=np.concatenate([f(Q[c:c+b]) for c in range(0,len(Q),b)]); out[a:a+step]+=(e.reshape(kk,len(I))*v).sum(1)
    return out
def sets(f,P): return np.stack([run(f,P[:,a]) for a in (0,1)],1)
def all_of(f4,fc,sizes=(4,5,9,17)): return {n:sets(f4 if n==4 else fc,FO['P'] if n==4 else CR[f'P{n}']) for n in sizes}
Y={4:FO['four'],**{n:CR[f'past{n}'] for n in (5,9,17)}}; NAME={4:FO['name'],**{n:CR[f'name{n}'] for n in (5,9,17)}}
rms=lambda d:np.sqrt((d**2).mean(0))
def lines(X,say=print,sizes=(5,9,17),which=None):
    out={}
    if 4 in X:
        x,y=es(X[4]),es(Y[4])
        for k in ('drawn','star','path'):
            for n in ('ice240','liq300'): s=(FO['kind']==k)&(FO['name']==n); d=(y-x)[s]; out[k,n]=d; say('fours %-5s %-6s %4d: size %.4f | %.3f, left %.4f | %.3f, solved over it %.2f | %.2f'%(k,n,s.sum(),*rms(y[s]),*rms(d),*((x*y)[s].sum(0)/(x*x)[s].sum(0))))
        d=y-x; say('fours all %d left %.4f | %.3f ; the slab\'s sum a molecule by the draw'%(len(d),*rms(d))+''.join(', %s left %+.3f +- %.3f | %+.2f +- %.2f'%(n,*slab(d,n)) for n in ('ice240','liq300')))
    for m in sizes:
        if m not in X: continue
        x,y=es(X[m]),es(Y[m])
        for ph in PH:
            s=NAME[m]==ph; k=s.sum(); r=k**.5; d=(y-x)[s]; out[m,ph]=d; say('crowds of %2d %-6s %3d: solved %+.3f | %+.2f, solved less form %+.3f +- %.3f | %+.2f +- %.2f, rms %.3f | %.2f, corr %.2f %.2f'%(m,ph,k,*y[s].mean(0),d[:,0].mean(),d[:,0].std(ddof=1)/r,d[:,1].mean(),d[:,1].std(ddof=1)/r,*rms(d),*(np.corrcoef(x[s][:,a],y[s][:,a])[0,1] for a in (0,1))))
    return out
def slab(d,n):
    s=(FO['kind']=='drawn')&(FO['name']==n); q=d[s]/(4*FO['chance'][s][:,None]); r=s.sum()**.5; return q[:,0].mean(),q[:,0].std(ddof=1)/r,q[:,1].mean(),q[:,1].std(ddof=1)/r
def short(X):
    d=es(Y[4]-X[4]); s=FO['kind']=='drawn'; o='4s %.4f|%.3f stars %.3f|%.2f paths %.3f|%.2f'%(*rms(d[s]),*rms(d[FO['kind']=='star']),*rms(d[FO['kind']=='path']))
    for n in (5,9,17):
        if n in X: d=es(Y[n]-X[n]); o+=' ; %d:'%n+' '.join('%+.3f|%+.2f'%tuple(d[NAME[n]==ph].mean(0)) for ph in PH)+' rms %.3f|%.2f'%tuple(rms(d))
    return o
def keep(tag,X): np.savez(HERE+f'x_{tag}.npz',**{f'x{n}':v for n,v in X.items()})
def take(tag): z=np.load(HERE+f'x_{tag}.npz'); return {int(k[1:]):z[k] for k in z.files}
if __name__=='__main__':
    import time
    t=time.time(); f4=lambda P:forms.rounds(P,forms.FOUR); fc=lambda P:forms.rounds(P,forms.CROWD); X=all_of(f4,fc); print(round(time.time()-t,1),'s'); q=np.array([forms.past(p,fc) for p in CR['P17'][:3,0]]); print('against the pack\'s own past:',np.abs(q-X[17][:3,0]).max(),'fourth',np.abs(forms.fourth(FO['P'][:50,1],f4)-X[4][:50,1]).max(),flush=True); lines(X); keep('law2',X)
