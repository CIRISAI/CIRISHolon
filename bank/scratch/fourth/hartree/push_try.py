# is the rest the push of closed shells? pairs, threes and fours by the solves beside: Coulomb only; Coulomb and one overlap kernel (eta); with the exact exchange kernel too
import sys,json; sys.path.insert(0,'/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/hartree')
from hart import *
q=forms.fours(); H='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/hartree/'; z=np.load(H+'parts.npz'); n=int(sys.argv[1]); rng=np.random.default_rng(5); I=np.sort(rng.permutation(len(z['two']))[:n]); P=q['P'][I,0]; Y2=z['two'][I,0]; Y3=z['three'][I,0]; Y4=q['four'][I,0]
fit=lambda x,y:((x*y).sum()/(x*x).sum(),np.corrcoef(x.ravel(),y.ravel())[0,1],np.sqrt(((x-y)**2).mean()))
print('sizes: pairs %.2f threes %.3f fours %.4f'%tuple(np.sqrt((v**2).mean()) for v in (Y2,Y3,Y4)))
for name,eta,xch,deep in [(a.split(':')[0],*map(float,a.split(':')[1:])) for a in sys.argv[2:]]:
    t=time.time(); w=Water(name,eta=eta,xch=xch,deep=deep); f4,e3,e2,f1=w.fours(list(P)); tot2=e2+f1
    print('%-4s eta %.2f exchange %d deep %.2f | pairs whole: slope %.3f corr %.4f rms %.3f | threes: %.3f %.4f rms %.4f | fours: %.3f %.4f rms %.4f | mean four %.4f (solved %.4f)'%(name,eta,xch,deep,*fit(tot2,Y2),*fit(e3,Y3),*fit(f4,Y4),f4.mean(),Y4.mean()),round(time.time()-t,1),'s',flush=True)
