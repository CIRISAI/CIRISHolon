# the dispersion pull of four waters at once, by the same oscillators as the far third: fourtail.py ice|liq a/b
import sys,json,numpy as np,time
sys.path.insert(0,'/tmp/claude-0/s/584917408965/scratchpad/tmp/own'); ARG2=sys.argv[1:]; sys.argv=sys.argv[:1]
exec(open('/tmp/claude-0/s/584917408965/scratchpad/tmp/own/fartail.py').read().split("\nif __name__=='__main__'")[0])
AL=9.6; W3=C9*16/9; K4=-(5/256)*W3*AL
def four(R,side,a=20.0,b=22.0):
    p=seats(R); n=len(p); d=p[:,None]-p[None]; d[...,:2]-=side*np.round(d[...,:2]/side); r=np.sqrt((d**2).sum(-1)); np.fill_diagonal(r,1e6); u=d/r[...,None]; g=damp(r)/r**3*fade(r,a,b); np.fill_diagonal(g,0)
    T=(3*u[...,:,None]*u[...,None,:]-np.eye(3))*g[...,None,None]; B=np.einsum('ijab,ijbc->ijac',T,T.transpose(1,0,2,3).transpose(0,1,2,3)); A=B.sum(1)
    M=T.transpose(0,2,1,3).reshape(3*n,3*n); W=M@M; t4=(W*W.T).sum(); two=2*np.einsum('iab,iba->',A,A); one=np.einsum('ijab,ijba->',B,B); t3=(W*M).sum()
    return K4*(t4-two+one)*KJ/n, -(C9/18)*t3*KJ/n
kind,share=ARG2[:2]; a,b=map(int,share.split('/')); G=json.load(open(D+f"quiver/{'frames_ice240q' if kind=='ice' else 'frames_liq300q'}.json")); rows=[]
for f in range(a-1,len(G['frames']),b):
    R=np.array(G['frames'][f]['r']).reshape(-1,3,3); v=[]
    for ln in (-0.015,0.015):
        m=(R[:,0]*15.9949146196+(R[:,1]+R[:,2])*1.00782503223)/(15.9949146196+2*1.00782503223); q=(R+((np.exp(ln)-1)*m)[:,None])/B0; v.append(four(q,G['side']*np.exp(ln)/B0))
    rows.append(v)
x=np.array(rows); e=x.mean(1); s=(x[:,1]-x[:,0])/0.09
print(kind,len(x),'frames: four waters %.4f kJ/mol a molecule, slope %.3f | three %.4f, %.3f'%(e[:,0].mean(),s[:,0].mean(),e[:,1].mean(),s[:,1].mean()))
