# the three points' answer fitted to the solved triples and fours: widths, the hydrogens' share, the size; the fours held out by halves
import sys,numpy as np
from scipy.optimize import least_squares
sys.argv=['x']; exec(open('/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/model4.py').read().split("if __name__=='__main__':")[0])
lev=int(1); s3=T3[...,lev]; s4=F4[:,lev]
def par(x): return dict(kind='three',aH=x[0],w=x[1],wH=x[2])
def res(x,k=slice(None)): 
    try: t,f=nbody(par(x))
    except Exception: return np.full(5*len(I),9.0)
    return np.concatenate([((t-s3)/6.0)[k].ravel(),((f-s4)/0.4)[k]*2])
for lo in ([1.5,2.5,2.0],):
    o=least_squares(res,lo,diff_step=1e-3,bounds=([0.2,1.0,0.8],[4.0,5.0,4.0])); print('fit',o.x.round(3)); show('fitted',par(o.x))
o4=least_squares(lambda x:(nbody(par(x))[1]-s4)/0.1,o.x,diff_step=1e-3,bounds=([0.2,1.0,0.8],[4.0,5.0,4.0])); print('fours alone',o4.x.round(3)); t,f=show('fours alone',par(o4.x)); print(np.c_[f,s4].round(3).tolist())
