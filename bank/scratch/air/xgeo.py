# two O2 crossed, side by side, in T and in line by the law; and the solved places nearest the crossed shape
import sys; sys.argv=['x']; exec(open('/tmp/claude-0/s/584917408965/scratchpad/tmp/air/o2look.py').read().split("\nfor k in")[0]); import json
law=G.Law('O2 O2'); la=law.line('O2'); r=np.linspace(2.9,5.5,261); pi=np.pi
for n,(a,b,g) in {'crossed':(pi/2,pi/2,pi/2),'side by side':(pi/2,pi/2,0),'T':(0,pi/2,0),'in line':(0,0,0)}.items():
    u=law.u(G.lay(la,np.array([a]),np.array([0.0])),G.lay(la,np.array([b]),np.array([g])),r)[0]; k=u.argmin(); print('%-13s least %.3f kJ/mol = %.2f meV at %.3f A = %.3f bohr; at 3.0 A %.3f'%(n,u[k],u[k]*10.36427,r[k],r[k]/0.529177,u[np.argmin(abs(r-3.0))]))
e,t,w,old=M.energies5('O2 O2'); st=M.steps('O2 O2',t); P=t['P']; print(P[0].keys()); rows=[]
for k,p in enumerate(P):
    x=np.array([list(q)[-3:] if not isinstance(q[-1],(list,tuple)) else q[-1] for q in p['at']],float)
    if k==0: print(p['at'],p['r'])
    n1=x[1]-x[0]; n2=x[3]-x[2]; R=(x[2]+x[3]-x[0]-x[1])/2; d=np.linalg.norm(R); R=R/d; d/=0.529177; n1/=np.linalg.norm(n1); n2/=np.linalg.norm(n2); rows.append((abs(n1@R),abs(n2@R),abs(n1@n2),d*0.529177,e[k],t['hf'][k],e[k]-t['hf'][k]-st[k],st[k],p['i'],bool(~np.isnan(t['plain'][k]))))
rows.sort(key=lambda q:q[0]**2+q[1]**2+q[2]**2)
for q in rows[:14]: print('%.2f %.2f %.2f  %.3f A  whole %+.3f  field %+.3f second %+.3f step %+.3f  i %d %s'%q[:8]+(''),end='') if False else print('cos to the line %.2f %.2f, between %.2f, %.3f A: whole %+.3f, field %+.3f, second order %+.3f, step %+.3f, place %d, plain %s'%q)
