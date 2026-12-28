# both densities of the sheet's slabs W2: each block moved so that the slab's middle stands at one place, two tanh skins
import json,numpy as np
from scipy.optimize import curve_fit
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/ship9/sheet/first/'; NA=0.602214076; R={}
real={420:(0.9199,0.0024,0.437),480:(0.8565,0.0090,1.790),530:(0.7885,0.0225,4.457),570:(0.7185,0.0438,8.213)}
for t in (420,480,530,570):
    j=json.load(open(D+f'W2_{t}.json')); r=j['rows'][0] if 'rows' in j else j; B=r['blocks']; side,h,mass=j['side'],j['height'],j['mass']; n=np.array([b['n'] for b in B],float); nb=n.shape[1]; w=h/nb; vol=side*side*w; x=(np.arange(nb)+0.5)*w
    # the middle of each block's slab: by the mass over the vapour's level
    rho=n*mass/(vol*NA)/400.0; mid=((rho-0.0)*x).sum(1)/rho.sum(1)
    def prof(z,l,v,a,d): return v+(l-v)/2*(np.tanh((z+a)/d)-np.tanh((z-a)/d))
    def fit(rows): 
        z=(x[None]-mid[rows][:,None]).ravel(); y=rho[rows].ravel(); p,_=curve_fit(prof,z,y,p0=[real[t][0],real[t][1]+0.01,28,4],maxfev=20000); return p
    al=np.arange(len(n)); p=fit(al); k=max(5,len(n)//12); parts=[al[i::1][i*k:(i+1)*k] for i in range(len(n)//k)]; parts=[al[i*k:(i+1)*k] for i in range(len(n)//k)]; q=np.array([fit(a) for a in parts]); e=q.std(0,ddof=1)/len(q)**.5
    R[t]=(p,e); print(t,'K,',len(n),'blocks, middle walks %.1f A rms: liquid %.4f ± %.4f (real %.4f), steam %.4f ± %.4f (real %.4f), half thickness %.1f, skin %.2f ± %.2f A; push by the walls %s'%(mid.std(),p[0],e[0],real[t][0],p[1],e[1],real[t][1],p[2],abs(p[3]),e[3],r.get('walls')))
for T in ((420,480,530,570),(480,530,570),(530,570)):
    t=np.array(T,float); dl=np.array([R[k][0][0]-R[k][0][1] for k in T]); de=np.array([np.hypot(R[k][1][0],R[k][1][1]) for k in T]); y=dl**(1/0.326); ye=y/0.326*de/dl; c,cov=np.polyfit(t,y,1,w=1/ye,cov='unscaled'); tc=-c[1]/c[0]; g=np.array([-1/c[0]*0+c[1]/c[0]**2,-1/c[0]]); er=(g@cov@g)**.5
    yr=np.array([real[k][0]-real[k][1] for k in T])**(1/0.326); cr=np.polyfit(t,yr,1); print(T,'by the universal law Tc %.1f ± %.1f K; the same reader on real water at the same places %.1f (real 647.1)'%(tc,er,-cr[1]/cr[0]))
