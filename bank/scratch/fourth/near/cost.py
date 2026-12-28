# how many rounds make "to the end", and what the form costs beside the two rounds in this code
import sys,time,numpy as np; sys.path.insert(0,'/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/near'); from near20 import *; z=np.load(D+'snap_crowds.npz'); nm,c=load('os'); P=z['P17'][:,0]; S=flatS(forms.CROWD,P)
def solve(P,S,K):
    G=gatherS(P,S); m=G['m0']; o=[]
    for _ in range(K): m=G['m0']+np.einsum('kmij,kmnjl,knl->kmi',G['al'],G['T'],m,optimize=True); o.append(-0.5*KJ*(G['b']*m).sum((1,2)))
    return np.stack(o,1),G['ee'],np.abs(G['me']-m).max()
o,e,x=solve(P,S,10); print('whole crowds of 17: round n less the end, rms',np.sqrt(((o-e[:,None])**2).mean(0)).round(4).tolist(),'largest dipole miss after ten',x)
f=lambda p,s:solve(p,s,8)[0]; g=lambda p,s:gatherS(p,s)['ee'][:,None]
Q=[z['P17'][:40,a] for a in (0,1)]; a=es(np.stack([pastS(q,flatS(forms.CROWD,q),lambda p,s:np.concatenate([f(p,s),g(p,s)],1)) for q in Q],1)); print('sets of four and more: round n less the end, rms E',np.sqrt(((a[:,0,:8]-a[:,0,8:])**2).mean(0)).round(4).tolist(),'slope',np.sqrt(((a[:,1,:8]-a[:,1,8:])**2).mean(0)).round(3).tolist())
def clock(h,n=3):
    t=[]; 
    for _ in range(n): t0=time.process_time(); h(); t.append(time.process_time()-t0)
    return min(t)
a=clock(lambda:forms.rounds(P,forms.CROWD)); b=clock(lambda:gatherS(P,S)); d=clock(lambda:form(P,S,nm,c)); print('149 crowds of 17, s of one core: forms.rounds %.3f, gathering with the solve %.3f, the whole form with all the products of its four families %.3f'%(a,b,d))
