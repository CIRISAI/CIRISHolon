# where the site laws' walls top out: for every turn the outermost distance of 8 and 20 kJ/mol, the top inside, and the atoms' least distance there
import sys,numpy as np
A='/tmp/claude-0/s/584917408965/scratchpad/tmp/air/'; sys.path.insert(0,A); import gas
for kd in ('N2 N2','N2 O2','O2 O2','N2 Ar','O2 Ar','Ar Ar'):
    l=gas.Law(kd); T,W,la,lb=gas.turned(l,12,8); PA,PB=gas.lay(la,T[:,0],0*T[:,0]),gas.lay(lb,T[:,1],T[:,2]); r=np.linspace(2.0,6,801); u=l.u(PA,PB,r); na=1 if l.a=='Ar' else 2; nb=1 if l.b=='Ar' else 2
    def least(k,rr): d=PB[k,:nb][None]+np.array([0,0,rr])-PA[k,:na][:,None]; return np.sqrt((d**2).sum(2)).min()
    top=u.argmax(1); ut=u.max(1); out=[]
    for k in range(len(u)):
        w=np.where(u[k]>8)[0]; w2=np.where(u[k]>20)[0]; out.append((ut[k],r[top[k]],least(k,r[top[k]]),r[w[-1]] if len(w) else np.nan,least(k,r[w[-1]]) if len(w) else np.nan,least(k,r[w2[-1]]) if len(w2) else np.nan))
    o=np.array(out); lo=np.argsort(o[:,0])[:4]; print('%-6s tops: least %.1f, 5%% %.1f, median %.1f kJ/mol; atoms\' least distance at the top: least %.2f most %.2f A; at 8 kJ/mol: %.2f to %.2f A; at 20: %.2f to %.2f'%(kd,ut.min(),np.quantile(ut,0.05),np.median(ut),np.nanmin(o[:,2]),np.nanmax(o[:,2]),np.nanmin(o[:,4]),np.nanmax(o[:,4]),np.nanmin(o[:,5]),np.nanmax(o[:,5]))); 
    for k in lo: print('      turn',np.degrees(T[k]).round(0),'top %.1f at %.2f A, atoms at %.2f'%tuple(o[k,:3]))
