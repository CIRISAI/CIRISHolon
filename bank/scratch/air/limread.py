# the weight w that carries second order past aug-cc-pVQZ, end = Q + w (Q - T): 27/37 = 0.7297 by the law of the cube; what the wider space says
import json,glob,numpy as np
A='/tmp/claude-0/s/584917408965/scratchpad/tmp/air/'
def lim():
    out={}
    for f in [A+'limit5_try.jsonl']+glob.glob(A+'got/*_limit5*.jsonl'):
        for l in open(f):
            if l.strip().endswith('}'): r=json.loads(l); out[(r['kind'],r['i'])]=r
    return out
def weight(kind,R=None):   # one weight a kind by squares, each place weighed by its size, and what it leaves
    R=R or lim(); v=[r for (k,i),r in R.items() if k==kind]
    if not v: return None
    x=np.array([r['Q'][1]-r['T'][1] for r in v]); y=np.array([r['q5']-r['Q'][1]+(r['P'][0]-r['Q'][0]) for r in v]); z=1/np.array([0.02+0.01*abs(r['q5']) for r in v]); w=((x*y*z*z).sum()/(x*x*z*z).sum()); return w,y-w*x,x,v
if __name__=='__main__':
    R=lim()
    for k in sorted({q[0] for q in R}):
        w,left,x,v=weight(k,R); y0=np.array([r['tq']-r['q5'] for r in v]); print('%-7s %2d places: w %.3f (0.730 by the cube), the end moves by %.4f in the mean, up to %.4f; one weight leaves %.4f rms, %.4f at most | each: %s'%(k,len(v),w,y0.mean(),y0.max(),np.sqrt((left**2).mean()),np.abs(left).max(),' '.join('%.2f:%.2f'%(r['gap'],(r['q5']-r['Q'][1]+(r['P'][0]-r['Q'][0]))/q) for r,q in zip(v,x))))
