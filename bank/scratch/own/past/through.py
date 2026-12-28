# the learnt function laid on the map's 28,085 triples and formed there in the near third's own columns: left out by the same whole groups
exec(open('/tmp/claude-0/s/584917408965/scratchpad/tmp/own/past/versus.py').read().split("\nif __name__")[0])
import time
MC=json.load(open(D+'mapcols.json')); TM=NS['X']([r['x'] for r in MP],MC); W1=1/size[msh]; GR=gram(size)*len(AM); U8=NAMES[:3]+NAMES[4:9]
def former(lam): K=GR+lam*np.diag(np.diag(GR)); return cho_factor(K)
def lay(F): return np.concatenate([F(TM.take(np.arange(i,min(i+2000,len(AM))))) for i in range(0,len(AM),2000)])
def back(CF,v):
    r=np.zeros(748)
    for i in range(0,len(AM),4000): r+=(AM[i:i+4000].astype(float)*(W1[i:i+4000]**2)[:,None]).T@v[i:i+4000]
    return cho_solve(CF,r)
if __name__=='__main__':
    t=time.time(); F=NS['Form'](T,y,U8,1.0,0.08,0.002); v=lay(F); print('one laying %.1f s'%(time.time()-t),'the word on the map rms %.4f'%(v**2).mean()**.5,shells2:='',flush=True)
    for lam in (1e-7,1e-5,1e-4,1e-3): b=back(former(lam),v); e=v-np.concatenate([AM[i:i+4000]@b for i in range(0,len(AM),4000)]); print('ridge %.0e: formed less laid, by shells'%lam,' '.join('%.4f'%(e[msh==q]**2).mean()**.5 for q in range(7)),'| on the solves %.4f'%((y-A@b)**2).mean()**.5)
