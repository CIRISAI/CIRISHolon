# the joint answer as a function of the level, over the molecules solved so far; converged by 1/(1-x), x how much longer the arms grow at the first pass
import re,numpy as np,ast
rows=[]
for l in open('/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/joint_now.txt'):
    m=re.match(r'(ice240|liq300) (\d+) (\d+) (-?[\d.]+) (\{.*\})',l)
    if m: rows.append((m[1],int(m[2]),int(m[3]),float(m[4]),ast.literal_eval(m[5])))
L=np.array([r[4]['level'] for r in rows]); g=np.array([r[4]['all'] for r in rows]); x=np.array([r[4]['longer']/r[4]['arms']-1 for r in rows]); ph=np.array([r[0]=='ice240' for r in rows]); G=g/(1-x)
print(len(rows),'places: x mean %.3f ice, %.3f liquid'%(x[ph].mean(),x[~ph].mean() if (~ph).any() else 0))
for nm,y in (('first pass',g),('converged',G)):
    b,a=np.polyfit(np.log(-L),np.log(-y),1); fit=-np.exp(a)*np.abs(L)**b; print(nm,'= -%.4f |level|^%.3f'%(np.exp(a),b),'rest %.3f'%(y-fit).std(),'ice mean rest %.3f liquid %.3f'%((y-fit)[ph].mean(),(y-fit)[~ph].mean() if (~ph).any() else 0)); c=np.polyfit(L,y,1); print('    line',c.round(4),'rest %.3f'%(y-np.polyval(c,L)).std())
key={}
for r,y in zip(rows,G): key.setdefault(r[:3],{})[r[3]]=(y,r[4]['level'])
for p in ('ice240','liq300'):
    q=[(k[0.015][0]-k[-0.015][0])/0.09 for n,k in key.items() if n[0]==p and len(k)==2]; s=[(k[0.015][1]-k[-0.015][1])/0.09 for n,k in key.items() if n[0]==p and len(k)==2]
    if q: print(p,len(q),'molecules: slope of the converged joint answer %.2f, of the level %.2f, their ratio %.4f'%(np.mean(q),np.mean(s),np.mean(q)/np.mean(s)))
