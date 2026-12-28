import knobs as KN; from knobs import *; import dipfit as DF
def res(d,sub=4,wd=3.0): return np.concatenate([FT.rest(lambda p:KN.full(d),[],sub),wd*np.nan_to_num(DF.rd(d),nan=30.)])
def m17(d): x=Y[17]-value(lambda p:KN.full(d),[],17); return np.concatenate([x[CR['name17']==ph].mean(0) for ph in PH])
def study2(D,free,knobs):
    n=list(free); st=lambda k:max(abs(D[k])*2e-3,1e-4); r0=res(D); J=np.stack([(res({**D,k:D[k]+st(k)})-res({**D,k:D[k]-st(k)}))/(2*st(k)) for k in n],1); Q,Rm=np.linalg.qr(J); r=r0-Q@(Q.T@r0); w0=m17(D); JW=np.stack([(m17({**D,k:D[k]+st(k)})-m17({**D,k:D[k]-st(k)}))/(2*st(k)) for k in n],1); print('cost %.0f at rest, %.0f after its own step; 17s'%(r0@r0,r@r),w0.round(2)); out=[]
    for k,(a,h) in knobs.items():
        j=(res({**D,k:a+h})-r0)/h; q=Q.T@j; jp=j-Q@q; s=-(jp@r)/(jp@jp); g=(jp@r)**2/(jp@jp); jw=(m17({**D,k:a+h})-w0)/h; dw=s*(jw-JW@np.linalg.solve(Rm,q)); out.append((g,k,a+s,dw))
    for g,k,v,dw in sorted(out,key=lambda t:-t[0]): print('   %-6s gain %5.0f, would be near %+.3f, the 17s\' misses then change by'%(k,g,v),dw.round(2),flush=True)
KS=dict(aL=(.224,.01),aT=(.075,.01),c1=(0,.004),c2=(0,.004),tOH=((3.088*3.916)**.5,.05),A2=(0,.05),fAHO=(1,.1),fAHH=(1,.1),fAOH=(1,.1),fAOO=(1,.1),rhoH=(.789,.01),pin=(0,.02),M=(0,.1),mq=(1,.02),cO=(0.05,.4),cH=(0.05,.4),c0=(0,2),c1_=(0,2),c2_=(0,2),g=(0,.1),q0=(0,50),q1=(0,50),q2=(0,50),q3=(0,50),q4=(0,50),q5=(0,50))
if __name__=='__main__':
    D=dict(chg='4',aL=0.224,aT=0.075,share=True,b=1,tO=3.088,tH=3.916,AO=1.586,AH=.309,rho=.789); study2(D,('tO','tH','AO','AH','rho'),KS)
    for a2 in (dict(A2OH=1.,A2OO=0.,A2HH=0.),dict(A2OH=0.,A2OO=1.,A2HH=0.),dict(A2OH=0.,A2OO=0.,A2HH=1.)):
        for r2 in (.6,1.0,1.6): print(a2,r2); study2({**D,**a2,'rho2':r2},('tO','tH','AO','AH','rho'),dict(A2=(0,.05)))
