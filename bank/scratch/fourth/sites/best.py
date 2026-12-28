# THE FORM, in plain numpy, for anyone to import:  sys.path.insert(0, this folder); import best; best.energy(P, w)  -> kJ/mol of whole groups, P (k,m,3,3), atoms O H H, bohr
# Each water: three dipoles that bend (O, H, H; the hydrogens' bending along and across their arms is a held share of the mean bending, the oxygen has the rest),
# four charges that carry the lone water's dipole and second moments, its cubic answer to the field; between waters: the charges' field, a neighbour's cloud that
# pushes (exponential), the dipoles' pulls softened by a cube in the exponent and a contact part of the clouds' own; to the end.
import sys,numpy as np
PACK='/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/fourth/pack'
if PACK not in sys.path: sys.path.insert(0,PACK)
import forms; from forms import arm,s_,c_,axes,KJ
HELD=dict(sL=0.224,sT=0.075,mxx=2.485,mzz=1.396,cubic=(-12.7,-0.04,-5.4))        # read from the lone water alone, nothing formed
SEVEN=dict(tO=2.2,tH=4.1,AO=2.1,AH=0.4,AHH=-0.7,rho=0.78,A2=-0.25)                 # set below from final.json when it is there
def energy(P,w,p=None,h=HELD,K=None):     # K rounds of answers, or None: to the end
    p=(SEVEN if K is None else TWO) if p is None else p; P=np.asarray(P,float); n,m=P.shape[:2]; N=3*m; Ax=axes(P); al=np.array(w['al']); mean=al.mean(); aL,aT=h['sL']*mean,h['sT']*mean; u=(P[:,:,1:]-P[:,:,:1])/arm
    aH=aT*np.eye(3)+(aL-aT)*u[...,:,None]*u[...,None,:]; tot=np.einsum('nmij,j,nmkj->nmik',Ax,al,Ax); A3=np.concatenate([(tot-aH.sum(2))[:,:,None],aH],2).reshape(n,N,3,3); own=np.repeat(np.arange(m),3)
    qh=h['mxx']/(2*(arm*s_)**2); a=w['mu']-2*qh*arm*c_; b=h['mzz']-2*qh*(arm*c_)**2; zm=b/a; qm=a/zm; Q=np.array([-qm-2*qh,qm,qh,qh]); src=np.stack([P[:,:,0],P[:,:,0]+Ax[...,2]*zm,P[:,:,1],P[:,:,2]],2)
    S=P.reshape(n,N,3); same=own[:,None]==np.arange(m)[None]; v=S[:,:,None,None]-src[:,None]; r=np.where(same[None,:,:,None],1.0,np.sqrt((v**2).sum(-1))); push=np.zeros((N,4)); push[:,0]=p['AO']; push[::3,2:]=p['AH']; push[1::3,2:]=p['AHH']; push[2::3,2:]=p['AHH']
    g=Q/r**3-push[None,:,None]*np.exp(-r/p['rho'])/(p['rho']*r); E=np.einsum('nimk,nimkx,im->nix',g,v,(~same).astype(float))
    v=S[:,:,None]-S[:,None]; off=own[:,None]!=own[None]; r=np.where(off,np.sqrt((v**2).sum(-1)),1.0); W=np.tile([p['tO'],p['tH'],p['tH']],m); U=(r/np.sqrt(W[:,None]*W[None]))**3; e=np.exp(-np.minimum(U,700)); x=p['A2']*np.exp(-r/p['rho'])/p['rho']
    b1=(1-e)/r**3+x/r; b2=3*(1-(1+U)*e)/r**5+x*(1/(p['rho']*r**2)+1/r**3); T=(b2[...,None,None]*v[...,:,None]*v[...,None,:]-b1[...,None,None]*np.eye(3))*off[None,:,:,None,None]; T=T.transpose(0,1,3,2,4).reshape(n,3*N,3*N); A=np.zeros((n,3*N,3*N))
    for i in range(N): A[:,3*i:3*i+3,3*i:3*i+3]=A3[:,i]
    B=E.reshape(n,3*N,1); m0=A@B
    if K is None: mu=np.linalg.solve(np.eye(3*N)-A@T,m0); out=-0.5*(B*mu).sum((1,2))
    else:
        mu=m0; tot=0
        for _ in range(K-1): mu=m0+A@(T@mu)
        g=T@mu; out=-0.5*((B*m0).sum((1,2))+(m0*g).sum((1,2))); mu=m0+A@g
    M=np.einsum('nmxk,nmx->nmk',Ax,mu.reshape(n,m,3,3).sum(2))/al; cx,cy,cz=h['cubic']; X,Y_,Z=M[...,0],M[...,1],M[...,2]
    return (out-(cx*X*X*Z/2+cy*Y_*Y_*Z/2+cz*Z**3/6).sum(1))*KJ
TWO=dict(SEVEN)
def load():
    import json,os; f=os.path.dirname(os.path.abspath(__file__))+'/final.json'
    if os.path.exists(f):
        for k,q in (('seven',SEVEN),('seven2',TWO)): d=json.load(open(f))[k]; q.update(tO=d['tO'],tH=d['tH'],AO=d['AO'],AH=d['AH'],AHH=d['AH']*d['fAHH'],rho=d['rho'],A2=d['A2'])
load()
if __name__=='__main__':
    F=forms.FOUR; r=lambda q:{k:round(v,4) for k,v in q.items()}; print('every solved group is laid at one strength, the fours\' (the same four solved in its own and in a crowd\'s functions differs by under 1%)')
    print('THE FORM, to the end',r(SEVEN)); forms.table(lambda P:energy(P,F),lambda P:energy(P,F)); print('THE FORM, two rounds',r(TWO)); forms.table(lambda P:energy(P,F,K=2),lambda P:energy(P,F,K=2))
    print('the law\'s two rounds, crowds at the fours\' strength too'); forms.table(lambda P:forms.rounds(P,F),lambda P:forms.rounds(P,F)); print('three atoms, crowds at the fours\' strength too'); forms.table(lambda P:forms.atoms(P,F),lambda P:forms.atoms(P,F))
