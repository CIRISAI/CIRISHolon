import json,numpy as np,math,sys
S='/tmp/claude-0/s/584917408965/scratchpad/tmp/boxes/'
def gm(z,side):  # the kernel's own reading of a slab's middle half
    n=len(z); q=np.sort(z); at=lambda t:q[int(round(t*(n-1)))]; tall=(at(.95)-at(.05))/.9; mid=.5*(at(.95)+at(.05)); return (abs(z-mid)<.25*tall).sum()*18.015*1.66053907/(.5*tall*side*side),tall
def lay(z,side,wide=8.0): # molecules within `wide` of the slab's own middle
    c=np.median(z); return (abs(z-c)<wide).sum()*18.01528*1.66053907/(2*wide*side*side)
for a in sys.argv[2:]:
    F=json.load(open(S+a+'.json'))[int(sys.argv[1]):]; s=F[0]['side']; Z=[np.array(f['r']).reshape(-1,3,3)[:,0,2] for f in F]; R=np.array([[*gm(z,s),lay(z,s,5.0),lay(z,s,8.0)] for z in Z]); k=len(R)//6; B=R[:6*k].reshape(6,k,-1).mean(1)
    print(a,len(R),'frames: by the kernel %.4f ± %.4f, tall %.2f; within 5 A %.4f ± %.4f; within 8 A %.4f ± %.4f'%(R[:,0].mean(),B[:,0].std(ddof=1)/math.sqrt(6),R[:,1].mean(),R[:,2].mean(),B[:,2].std(ddof=1)/math.sqrt(6),R[:,3].mean(),B[:,3].std(ddof=1)/math.sqrt(6)))
