# crowds for the whole solve: a middle water of a frame and its 16 nearest, drawn evenly over the frames the drawn fours came from
import json,sys,numpy as np
sys.argv=['x']; D='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/'
def go():
    g={}; R7=open(D+'refit7.py').read(); exec(R7[:R7.index("z=np.load(D+'fours360.npz')")],g); s7=open(D+'past7.py').read(); exec(s7[s7.index('def get(name,vol)'):s7.rindex("if __name__=='__main__':")],g); get=g['get']; out=[]; rng=np.random.default_rng(1717)
    F={n:get(n,1.0) for n in ('ice240','liq300')}; print({n:(len(f),len(f[0][0]),f[0][1]*0.529177) for n,f in F.items()})
    for k in range(120):
        for name in ('liq300','ice240'):
            f=F[name]; j=int(rng.integers(len(f))); r,s_=f[j]; O=r[:,0]; mid=np.argsort(np.abs(O[:,2]-np.median(O[:,2])))[:150]; w=int(mid[rng.integers(150)]); v=O-O[w]; sh=np.zeros_like(v); sh[:,:2]=-s_*np.round(v[:,:2]/s_); d=np.linalg.norm(v+sh,axis=1); o=np.argsort(d)[:17]; P=r[o]+sh[o][:,None]-O[w]; assert o[0]==w; out.append(dict(i=len(out),name=name,frame=j,water=w,far=round(float(d[o[-1]]*0.529177),3),ln=[-0.03,0.03],P=np.round(P.ravel(),8).tolist()))
    json.dump(out,open(D+'whole17/list17.json','w')); print(len(out),'crowds; the sixteenth neighbour at',[round(np.mean([x['far'] for x in out if x['name']==n]),2) for n in F])
go()
