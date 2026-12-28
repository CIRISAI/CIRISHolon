# N2 and O2 from solves alone: the curve of the bond, its lowest states, the mean length and what the bond's own swing holds of heat
import json,sys,os,numpy as np
U=1822.888486209; CM=219474.6313705
def curve(w):
    a=np.array(json.load(open(f'mono_{w}_aug-cc-pvtz.json'))); l=np.array(json.load(open(f'monolim_{w}.json'))); r=a[:,0]; e=a[:,1]+a[:,3]+a[:,4]; e2=l[:,3]+(64*l[:,4]-27*l[:,2])/37-(l[:,1]+l[:,2]); return r,e,e2
def states(r,e,mass):
    c=np.polyfit(1/r,e-e.min(),len(r)-1); x=np.linspace(r[0]-0.25,r[-1]+0.35,900); V=np.polyval(c,1/x); lo=np.argmin(np.where((x>r[0])&(x<r[-1]),V,9)); re=x[lo]; V=np.where((x<r[0]-0.12)|(x>r[-1]+0.3),V.max(),V); h=x[1]-x[0]; mu=mass*U/2; n=len(x); i=np.arange(n)[:,None]-np.arange(n)[None]; T=np.where(i==0,np.pi**2/3,2*(-1.0)**i/np.where(i==0,1,i)**2)/(2*mu*h*h); w,v=np.linalg.eigh(T+np.diag(V)); from numpy import interp
    xs=np.linspace(re-0.05,re+0.05,20001); re=xs[np.argmin(np.polyval(c,1/xs))]; return re,(w-w[0])*CM,(v[:,0]**2*x).sum(),1/np.sqrt((v[:,0]**2/x**2).sum())
if __name__=='__main__':
    for w,m in (('N',14.0),('O',16.0)):
        if not os.path.exists(f'mono_{w}_aug-cc-pvtz.json'): print(w,'waits'); continue
        r,e,l=curve(w); B=0.529177210903
        for nm,E in (('aug-cc-pVTZ',e),('with the limit',e+l)):
            re,s,mean,rot=states(r,E,m); t=s[1]*1.4387769/300; print(w,nm,'rest %.5f A, first step %.1f cm-1, second %.1f, mean length %.5f A, for turning %.5f A = %.6f bohr; its heat at 300 K %.4f R'%(re*B,s[1],s[2],mean*B,rot*B,rot,t*t*np.exp(t)/(np.exp(t)-1)**2))
