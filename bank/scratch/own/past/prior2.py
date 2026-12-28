# plain statement of the columns' form: every row of the map stands as a solve whose answer is 0, all together of weight lam, and each number is held by eps of its own share; b solves (A'WA + lam (G + eps diag G)) b = A'W y
exec(open('/tmp/claude-0/s/584917408965/scratchpad/tmp/own/past/versus.py').read().split("\nif __name__")[0])
P0=G.copy(); dG=np.diag(np.diag(G))
def fitp(k,lam,eps,xs=1.0):
    w=1/size[sh[k]]*np.array([xs if frm[i] in('ice','liq') else 1.0 for i in k]); B=A[k]*w[:,None]; H=B.T@B+lam*(P0+eps*dG); return cho_solve(cho_factor(H),B.T@(y[k]*w))
def cvp(lam,eps,nf=10,seed=1,xs=1.0):
    f=np.random.default_rng(seed).integers(0,nf,draws.max()+1)[draws]; p=np.full(n,np.nan)
    for q in range(nf): te=np.where(f==q)[0]; p[te]=A[te]@fitp(np.where(f!=q)[0],lam,eps,xs)
    return p
if __name__=='__main__':
    print(n,'rows',draws.max()+1,'groups'); say('nothing',y)
    for eps in (0.3,1,3):
        for lam in (10,30,60): say('columns, lam %g eps %g'%(lam,eps),y-cvp(lam,eps))
    say('learnt 8 cols',y-cvk(NAMES[:3]+NAMES[4:9],1.0,0.08,0.002))
