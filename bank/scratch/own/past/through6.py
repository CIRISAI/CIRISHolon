# the form past second order with other sizes a shell and with free strengths of C9's third and of the field's own third beside the columns
import time; t0=time.time()
exec(open('/tmp/claude-0/s/584917408965/scratchpad/tmp/own/past/through3.py').read().split("\nif __name__")[0])
B3={k:np.array(json.load(open(D+f'bend_{k}.json'))) for k in('fit','second','list')}; P0s=[]; S0=np.array(size)
X_=json.load(open(D+'maprows.json')) if False else None
def gram(sz):   # the map's own rows, their prior at these sizes
    M=np.fromfile(D+'map.f32',dtype=np.float32).reshape(-1,748)
    return M
exec("MS=None")
extra={'far':lambda b:b[:,2],'bend':lambda b:b[:,0],'near':lambda b:b[:,1]}
nf=10; f=np.random.default_rng(1).integers(0,nf,draws.max()+1)[draws]
def fitp(k,lam,sz,ex,P):
    w=1/sz[sh[k]]; B=A[k]*w[:,None]; H=B.T@B+lam*(P+np.diag(np.diag(P))); g=B.T@(y[k]*w); m=len(ex)
    if not m: return cho_solve(cho_factor(H),g),np.zeros(0)
    E=np.stack([extra[q](B3['fit'])[k] for q in ex],1); es=np.sqrt((E**2).mean(0)); E=E/es*w[:,None]; h=np.zeros((748+m,748+m)); h[:748,:748]=H; h[:748,748:]=B.T@E; h[748:,:748]=h[:748,748:].T; h[748:,748:]=E.T@E+1e-6*np.eye(m)
    b=cho_solve(cho_factor(h),np.concatenate([g,E.T@(y[k]*w)])); return b[:748],b[748:]/es
def bothx(b,c,ex,n):
    val=lambda M,Z:M@b+sum(c[i]*extra[q](Z) for i,q in enumerate(ex)); a=mg(drawsum(val(SA,B3['second']),n)); d=mg(pastsum(val(LA,B3['list']),n)); w=lambda i:((a[i]/a[i+1]**2+d[i]/d[i+1]**2)/(1/a[i+1]**2+1/d[i+1]**2),(1/(1/a[i+1]**2+1/d[i+1]**2))**.5); return w(0)+w(2)
import sys
if __name__=='__main__':
    print('sizes now',S0,'rms of y by shell',[round(float((y[sh==s]**2).mean()**.5),4) if (sh==s).any() else 0 for s in range(7)],[int((sh==s).sum()) for s in range(7)])
    M=np.fromfile(D+'map.f32',dtype=np.float32).reshape(-1,748).astype(np.float64); mm=json.load(open(D+'mapmid.json')) if __import__('os').path.exists(D+'mapmid.json') else None
    if mm is None: raise SystemExit('no mapmid.json')
    ms_=np.searchsorted(EDGE,np.array(mm)); mean=(S0**2).mean()
    for name,sz in (('now',S0),('tight',np.array([.02,.012,.012,.008,.004,.002,.001])),('tighter',np.array([.02,.012,.008,.005,.0025,.0012,.0006]))):
        W=M/sz[ms_][:,None]; P=W.T@W/len(W)
        for lam,ex in ((30,()),(30,('far',)),(30,('far','bend')),(10,('far','bend'))):
            p=np.full(n,np.nan)
            for q in range(nf): te=f==q; tr=np.where(~te)[0]; b,c=fitp(tr,lam,sz,ex,P); p[te]=A[te]@b+sum(c[i]*extra[e](B3['fit'])[te] for i,e in enumerate(ex))
            b,c=fitp(np.arange(n),lam,sz,ex,P); r=y-p; print('%-8s hold %g free %-10s left out rms %.4f, by shells %s; strengths %s'%(name,lam,'+'.join(ex) or '-',(r**2).mean()**.5,' '.join('%.4f'%((r[sh==s]**2).mean()**.5) for s in range(6)),' '.join('%+.3f'%v for v in c)),round(time.time()-t0),'s')
            for k in('ice','liq'): w=bothx(b,c,ex,k); e,m=left(r,k); print('    %s by all draws %+.3f +- %.3f | %+.2f +- %.2f ; left on %d: %+.3f +- %.3f | %+.2f +- %.2f'%((k,)+tuple(w)+(m,)+tuple(e)),flush=True)
