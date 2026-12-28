# which one further number would buy the most past a formed form: each knob's straight-line gain with the formed numbers free to follow
import sys,json,time; import fit as FT; from fit import *; from gen import gen,BASE
def full(d):
    M,c=gen(WT,d); 
    if 'A2' in d or 'A2r' in d: a=d.get('A2',0.0); M['A2']=np.array([[d.get('A2OO',1.),d.get('A2OH',1.),d.get('A2OH',1.)],[d.get('A2OH',1.),d.get('A2HH',1.),d.get('A2HH',1.)],[d.get('A2OH',1.),d.get('A2HH',1.),d.get('A2HH',1.)]])*a; M['R2']=np.full((3,3),d.get('rho2',d['rho']))
    if 'fAH' in d: A=M['Ax'].copy(); A[1:]*=d['fAH']; M['Ax']=A                       # the push on a hydrogen's cloud against that on the oxygen's
    if 'fAHO' in d: A=M['Ax'].copy(); A[1:,0]*=d['fAHO']; M['Ax']=A
    if 'fAHH' in d: A=M['Ax'].copy(); A[1:,1:]*=d['fAHH']; M['Ax']=A
    if 'fAOH' in d: A=M['Ax'].copy(); A[0,1:]*=d['fAOH']; M['Ax']=A
    if 'fAOO' in d: A=M['Ax'].copy(); A[0,0]*=d['fAOO']; M['Ax']=A
    if 'rhoH' in d: R=M['rh'].copy(); R[:,2 if M['sp'].shape[0]==4 else 1:]=d['rhoH']; M['rh']=R
    if 'pin' in d: S=M['sp'].copy(); S[-2]*=(1-d['pin']); S[-1]*=(1-d['pin']); M['sp']=S      # the hydrogens' charges drawn in along their arms (the moments then move)
    if 'M' in d: A=M['Ax'].copy(); A[:,1]=d['M']; M['Ax']=A                              # a push from the charge's seat, past the oxygen's
    c=c.copy()
    for k,n in enumerate(('c0','c1_','c2_')): 
        if n in d: c[4+k]+=d[n]
    for k in range(6):
        if 'q%d'%k in d: c[7+k]+=d['q%d'%k]
    return M,c
def study(D,free,knobs,sub=4,parts=(4,5,9)):
    names=list(free); f=lambda d:FT.rest(lambda p:full(d),[],sub,parts); r0=f(D); J=np.stack([(f({**D,n:D[n]*(1+2e-3)})-f({**D,n:D[n]*(1-2e-3)}))/(4e-3*D[n]) for n in names],1); Q,_=np.linalg.qr(J); r=r0-Q@(Q.T@r0); print('cost %.0f at rest, %.0f after the formed numbers\' own step'%(r0@r0,r@r)); out=[]
    for k,(a,h) in knobs.items():
        j=(f({**D,k:a+h})-r0)/h; j=j-Q@(Q.T@j); g=(j@r)**2/(j@j); out.append((g,k,a-(j@r)/(j@j)))
    for g,k,v in sorted(out,reverse=True): print('   %-6s gain %5.0f, would be near %+.3f'%(k,g,v),flush=True)
if __name__=='__main__':
    D=dict(chg='4',aL=0.224,aT=0.075,share=True,b=1,tO=2.959,tH=3.994,AO=1.868,AH=.464,rho=.731)
    K=dict(aL=(.224,.01),aT=(.075,.01),c1=(0,.004),c2=(0,.004),tOH=((2.959*3.994)**.5,.05),A2=(0,.05),fAH=(1,.1),fAHO=(1,.1),fAHH=(1,.1),fAOH=(1,.1),fAOO=(1,.1),rhoH=(.731,.01),pin=(0,.02),M=(0,.1),mq=(1,.02),cO=(0.05,.3),cH=(0.05,.3),c0=(0,2),c1_=(0,2),c2_=(0,2),g=(0,.1),q0=(0,50),q1=(0,50),q2=(0,50),q3=(0,50),q4=(0,50),q5=(0,50))
    study(D,('tO','tH','AO','AH','rho'),K)
