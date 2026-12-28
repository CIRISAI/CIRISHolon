# the far third by the trace of the dipole tensors cubed, with the law's fade at 14 bohr and with none: fartail.py ice|liq a/b [FRAMES.json]
import json,sys,numpy as np,time
sys.path.insert(0,'/tmp/claude-0/s/584917408965/scratchpad/tmp/own'); ARG=sys.argv[1:]; sys.argv=sys.argv[:1]
exec(open('/tmp/claude-0/s/584917408965/scratchpad/tmp/own/farsum.py').read().split("\nif __name__")[0])
def damp(r):
    s=np.ones_like(r); t=np.ones_like(r)
    for m in range(1,7): t=t*(DAMP*r)/m; s=s+t
    return 1-np.exp(-DAMP*r)*s
def fade(r,a,b): x=np.clip((r-a)/(b-a),0,1); return 1-x**3*(10-15*x+6*x*x)
def trace(R,side,cuts,z=False):
    p=seats(R); n=len(p); d=(p[:,None]-p[None]).astype(np.float64); d[...,:2]-=side*np.round(d[...,:2]/side)
    if z: d[...,2]-=side*np.round(d[...,2]/side)
    r=np.sqrt((d**2).sum(-1)); np.fill_diagonal(r,1e6); u=d/r[...,None]; base=damp(r)/r**3; out=[]
    for a,b in cuts:
        g=base*fade(r,a,b); np.fill_diagonal(g,0); T=(3*u[...,:,None]*u[...,None,:]-np.eye(3))*g[...,None,None]; T=T.transpose(0,2,1,3).reshape(3*n,3*n).astype(np.float32); W=T@T; out.append(-(C9/18)*float((W*T).sum(dtype=np.float64))*KJ/n)
    return out
if __name__=='__main__':
    kind,share=ARG[:2]; a,b=map(int,share.split('/')); G=json.load(open(ARG[2] if len(ARG)>2 else D+f"quiver/{'frames_ice240q' if kind=='ice' else 'frames_liq300q'}.json")); half=G['side']/B0/2
    cuts=[(12.1,14.0),(16.0,18.0),(20.0,22.0),(24.0,26.0),(half-1.5,half)]; rows=[]; t=time.time()
    for f in range(a-1,len(G['frames']),b):
        R=np.array(G['frames'][f]['r']).reshape(-1,3,3); v=[]
        for ln in (-0.015,0.015):
            m=(R[:,0]*15.9949146196+(R[:,1]+R[:,2])*1.00782503223)/(15.9949146196+2*1.00782503223); q=(R+((np.exp(ln)-1)*m)[:,None])/B0; v.append(trace(q,G['side']*np.exp(ln)/B0,cuts))
        rows.append(v)
        if time.time()-t>float(ARG[3] if len(ARG)>3 else 40): break
    x=np.array(rows); e=x.mean(1); s=(x[:,1]-x[:,0])/0.09
    for k,c in enumerate(cuts): print(kind,'faded %.1f to %.1f bohr: %d frames, %.4f +- %.4f kJ/mol, slope %.3f +- %.3f'%(*c,len(x),e[:,k].mean(),e[:,k].std()/len(x)**.5,s[:,k].mean(),s[:,k].std()/len(x)**.5))
