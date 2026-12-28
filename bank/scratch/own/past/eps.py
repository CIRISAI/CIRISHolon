import sys; exec(open('/tmp/claude-0/s/584917408965/scratchpad/tmp/own/past/versus.py').read().split("\nif __name__")[0])
C9c=np.array([[c['atm'][1]*NS['C9']*0.02] for c in CC])   # the far third at the seats' own damping on the oxygens, as a free strength beside
X6=np.concatenate([C9c,NS['cols'](CC)[:,[0,4,5,6,7,8]]],1); X6=X6/np.sqrt((X6**2).mean(0))
for eps in(1,3,10,100,1000):
    for lam in(1,3,10,30,100,300,1000): say('columns, eps %g lam*eps %g'%(eps,lam*30),y-cv(white(eps),lam*30/eps,20.0)) if lam in(1,3,10,30) else None
for eps,lam in((1,30),(3,10),(10,3)):
    say('columns + C9 free, eps %g lam %g'%(eps,lam),y-cv(white(eps),lam,20.0,xc=X6[:,:1]*3)); say('columns + 7 physical, eps %g lam %g'%(eps,lam),y-cv(white(eps),lam,20.0,xc=X6*1.0)); say('columns + 7 physical x0.3, eps %g lam %g'%(eps,lam),y-cv(white(eps),lam,20.0,xc=X6*0.3))
