# the word past second order with the field's own third at the lone water's strength (no number formed) or free, C9's free or kept, columns near: direct, and laid through the near third's forming on the map's rows
import time,sys; t0=time.time(); ARG=sys.argv[1:]; sys.argv=sys.argv[:1]
exec(open('/tmp/claude-0/s/584917408965/scratchpad/tmp/own/past/through3.py').read().split("\nif __name__")[0])
B3={k:np.array(json.load(open(D+f'bend_{k}.json'))) for k in('fit','second','list','map')}; M=np.fromfile(D+'map.f32',dtype=np.float32).reshape(-1,748).astype(float); mid_=np.searchsorted(EDGE,np.array(json.load(open(D+'mapmid.json'))))
nf=10; f=np.random.default_rng(1).integers(0,nf,draws.max()+1)[draws]; CF=former(1e-3)
SZ={'now':np.array(size),'tight':np.array([.02,.012,.012,.008,.004,.002,.001])}; PR={}
for k,s in SZ.items(): W=M/s[mid_][:,None]; PR[k]=W.T@W/len(W)
def fitp(k,lam,sz,P,fix,free):   # fix: strength of the field's own third laid by hand; free: columns with a free strength
    w=1/sz[sh[k]]; B=A[k]*w[:,None]; H=B.T@B+lam*(P+np.diag(np.diag(P))); t_=y[k]-fix*B3['fit'][k,0]; m=len(free); g=B.T@(t_*w)
    if not m: return cho_solve(cho_factor(H),g),np.zeros(0)
    E=B3['fit'][k][:,free]; es=np.sqrt((E**2).mean(0)); E=E/es*w[:,None]; h=np.zeros((748+m,748+m)); h[:748,:748]=H; h[:748,748:]=B.T@E; h[748:,:748]=h[:748,748:].T; h[748:,748:]=E.T@E+1e-6*np.eye(m); b=cho_solve(cho_factor(h),np.concatenate([g,E.T@(t_*w)])); return b[:748],b[748:]/es
def val(Q,Z,b,c,fix,free): return Q@b+fix*Z[:,0]+Z[:,free]@c
def sums(fs,fl,n): a=mg(drawsum(fs,n)); d=mg(pastsum(fl,n)); w=lambda i:((a[i]/a[i+1]**2+d[i]/d[i+1]**2)/(1/a[i+1]**2+1/d[i+1]**2),(1/(1/a[i+1]**2+1/d[i+1]**2))**.5); return w(0)+w(2)
if __name__=='__main__':
    print('ready',round(time.time()-t0),'s',flush=True)
    for name,lam,fix,free in (('now',30,-0.029,[]),('now',30,-0.029,[2]),('now',10,-0.029,[2]),('tight',30,-0.029,[2]),('tight',10,-0.029,[2]),('tight',10,0.0,[0,2])):
        P=PR[name]; sz=SZ[name]; p=np.full(n,np.nan); pl=np.full(n,np.nan); st=[]
        for q in range(nf):
            te=f==q; tr=np.where(~te)[0]; b,c=fitp(tr,lam,sz,P,fix,free); st.append(c); p[te]=val(A[te],B3['fit'][te],b,c,fix,free); pl[te]=A[te]@back(CF,val(M,B3['map'],b,c,fix,free))
        b,c=fitp(np.arange(n),lam,sz,P,fix,free); v=val(M,B3['map'],b,c,fix,free); bl=back(CF,v); st=np.array(st)
        print('%s hold %g field %+.3f free %s: strengths %s (folds +- %s); left out rms direct %.4f laid %.4f'%(name,lam,fix,free,np.round(c,3),np.round(st.std(0)*3 if len(c) else 0,3),((y-p)**2).mean()**.5,((y-pl)**2).mean()**.5),round(time.time()-t0),'s')
        for k in('ice','liq'):
            a=sums(val(SA,B3['second'],b,c,fix,free),val(LA,B3['list'],b,c,fix,free),k); d=sums(SA@bl,LA@bl,k); e,m=left(y-p,k); g,m=left(y-pl,k)
            print('   %s direct %+.3f +- %.3f | %+.2f +- %.2f, left %+.3f +- %.3f | %+.2f +- %.2f ; laid %+.3f +- %.3f | %+.2f +- %.2f, left %+.3f +- %.3f | %+.2f +- %.2f'%((k,)+tuple(a)+tuple(e)+tuple(d)+tuple(g)),flush=True)
