# x8's whole sum of fours a molecule and its slope in ln V, water by water, over the same kind of waters the draws took: x8whole.py NAME WATERS SEED
import sys; ARG=sys.argv[1:]; src=open('/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/third/draw4.py').read(); head=src[:src.index('for k in range(waters):')]; sys.argv=['x',ARG[0],ARG[1],'1',ARG[2],'0']; exec(head)
def one():
    j=int(rng.integers(len(F))); r,s_=F[j]; O=r[:,0]; mid=np.argsort(np.abs(O[:,2]-np.median(O[:,2])))[:150]; w=int(mid[rng.integers(150)]); v=O-O[w]; sh=np.zeros_like(v)
    if s_: sh[:,:2]=-s_*np.round(v[:,:2]/s_)
    d=np.linalg.norm(v+sh,axis=1); ids=np.where((d<RC)&(np.arange(len(O))!=w))[0]; P=np.concatenate([(r[w]-O[w])[None],r[ids]+sh[ids][:,None]-O[w]]); out=[]
    for ln in (-0.03,0.03): o=P[:,:1]; Q=o*np.exp(ln/3)+(P-o); out.append(fours(Q)[1].sum()/4)
    return out
t=time.time(); a=np.array([one() for _ in range(waters)]); m=a.mean(1); g=(a[:,1]-a[:,0])/0.06; print(name,waters,'waters: x8 whole %.3f +- %.3f, slope %.2f +- %.2f'%(m.mean(),m.std(ddof=1)/waters**.5,g.mean(),g.std(ddof=1)/waters**.5),round(time.time()-t),'s')
