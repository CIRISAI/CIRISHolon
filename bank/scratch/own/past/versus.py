# the forms side by side on the same folds of whole groups: the near third's columns with the map's prior, the learnt function, both
import sys; exec(open('/tmp/claude-0/s/584917408965/scratchpad/tmp/own/past/nearprior.py').read().split("\nif __name__")[0].replace("import sys; exec(","import sys; exec(",1))
base=dict(globals()); src=open('/tmp/claude-0/s/584917408965/scratchpad/tmp/own/past/pastform.py').read().split("\nif __name__")[0]; NS={}; exec(src,NS)
import subprocess,os
if not os.path.exists(D+'fit_cols.json') or os.path.getmtime(D+'fit_cols.json')<os.path.getmtime(D+'fit_all.json'): subprocess.run(['node',D+'../deepcols.mjs',D+'fit_all.json',D+'fit_cols.json'],check=True,stdout=subprocess.DEVNULL)
CC=json.load(open(D+'fit_cols.json')); T=NS['X']([r['x'] for r in R],CC); NAMES=NS['NAMES']; n=len(y); fresh=np.isin(frm,('ice','liq'))
def cvk(use,sig,amp,noise,nf=10,seed=1,y=y):
    f=np.random.default_rng(seed).integers(0,nf,draws.max()+1)[draws]; p=np.full(n,np.nan)
    for q in range(nf): te=f==q; p[te]=NS['Form'](T.take(~te),y[~te],use,sig,amp,noise)(T.take(te))
    return p
def say(t,r): print('%-52s rms %.4f old'%(t,(r**2).mean()**.5),shells(r,frm=='old'),'| fresh',shells(r,fresh),flush=True)
if __name__=='__main__':
    say('nothing',y)
    for eps,lam in((1,30),(1,100),(0.3,30),(0.3,100),(0.1,30),(0.1,100)): say('columns, eps %.1f lam %d'%(eps,lam),y-cv(white(eps),lam,20.0))
    for use in(['atm'],NAMES[:3]+NAMES[4:9]):
        for sig,amp,noise in((0.35,0.08,0.004),(0.6,0.08,0.004),(1.0,0.08,0.004),(1.8,0.08,0.004),(0.6,0.03,0.004),(1.0,0.03,0.004),(1.0,0.08,0.002)): say('learnt %d cols sig %.2f amp %.2f noise %.3f'%(len(use),sig,amp,noise),y-cvk(use,sig,amp,noise))
