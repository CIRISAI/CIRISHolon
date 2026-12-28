# the plain step (first space) from the parts of the solve with functions between: how well a line of the parts says it, by kinds
import json,glob,os,sys,numpy as np
A='/tmp/claude-0/s/584917408965/scratchpad/tmp/air/'
def load():
    mid={}; plain={}; tz={}
    for f in sorted(glob.glob(A+'got/*_solved_*.jsonl')):
        for l in open(f):
            try: r=json.loads(l); mid[r['i']]=(r['kind'],r['d'])
            except Exception: pass
    for f in sorted(glob.glob(A+'got/*_plain_*.jsonl'))+sorted(glob.glob(A+'got/*_wide_*.jsonl'))+[A+'tz_try.jsonl']:
        for l in open(f):
            try: r=json.loads(l)
            except Exception: continue
            m,s=r.get('mode','plain'),r.get('space','dz')
            if (m,s)==('plain','dz'): plain[r['i']]=r['step']
            else: tz.setdefault((m,s),{})[r['i']]=r['step']
    return mid,plain,tz
def line(kind,mid,plain,folds=8):
    ii=sorted(i for i in plain if i in mid and mid[i][0]==kind); X=np.array([[d[2]+d[3]-d[1],d[1],d[0],d[3]] for d in (mid[i][1] for i in ii)]); y=np.array([plain[i] for i in ii]); w=1/(0.02+np.abs(y)*0.05)
    def go(tr,cols): return np.linalg.lstsq(X[tr][:,cols]*w[tr,None],y[tr]*w[tr],rcond=None)[0]
    out={}
    for name,cols in (('ratio',[0]),('two',[0,1]),('three',[0,1,3]),('four',[0,1,2,3])):
        n=len(ii); o=np.random.default_rng(0).permutation(n); f=np.zeros(n)
        for k in range(folds): te=o[k::folds]; tr=np.setdiff1d(o,te); f[te]=X[te][:,cols]@go(tr,cols)-y[te]
        lo=np.abs(y)<1.0; out[name]=(go(np.arange(n),cols),np.sqrt((f[lo]**2).mean()),np.abs(f[lo]).max())
    return ii,out
if __name__=='__main__':
    mid,plain,tz=load()
    for k in ('N2 N2','N2 O2','O2 O2','O2 Ar','H2O N2','H2O O2'):
        try: ii,o=line(k,mid,plain); print(k,len(ii),'; '.join('%s: %s folds %.4f worst %.3f'%(q,' '.join('%.3f'%c for c in v[0]),v[1],v[2]) for q,v in o.items()))
        except Exception as e: print(k,e)
