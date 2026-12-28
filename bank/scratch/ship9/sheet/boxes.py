# the hot boxes of the final law beside the reference equations of real water at the same temperature and density
import re,glob,sys
from CoolProp.CoolProp import PropsSI as P
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/ship9/sheet/k/engine/kernel/water_runs/sheet/final/'; R={}
for f in sorted(glob.glob(D+'W1_*.txt')):
    for l in open(f):
        m=re.match(r'W1:([\d.]+) ([\d.]+) K: the walls (-?[\d.]+) ± ([\d.]+), the molecules (-?[\d.]+) ± ([\d.]+) MPa over an arm.*; ([\d.]+) ± ([\d.]+) g/cm³ in the middle half; ([\d.]+) K',l)
        if m: R[(float(m[1]),float(m[2]))]=[float(x) for x in m.groups()]
print('box     T K   density (err)     walls MPa        molecules MPa    real MPa   molecules/real')
for (b,t),r in sorted(R.items()):
    T,rho=r[8],r[6]*1000
    try: p=P('P','T',T,'D',rho,'Water')/1e6; q=P('Phase','T',T,'D',rho,'Water')
    except Exception as x: p=float('nan'); q=-1
    print('%5.3f %6.1f  %.4f ± %.4f  %7.2f ± %5.2f  %7.2f ± %5.2f  %7.2f   %.3f%s'%(b,T,r[6],r[7],r[2],r[3],r[4],r[5],p,r[4]/p,'  (two phases in real water)' if q==6 else ''))
import math
z=[]
for (b,t),r in sorted(R.items()):
    T,rho=r[8],r[6]*1000; g=(P('P','T',T,'D',rho*1.01,'Water')-P('P','T',T,'D',rho*0.99,'Water'))/1e6/(0.02*r[6]); p=P('P','T',T,'D',rho,'Water')/1e6
    w=1/(1/r[3]**2+1/r[5]**2); m=w*(r[2]/r[3]**2+r[4]/r[5]**2); e=math.sqrt(w+(g*r[7])**2); z.append((b,T,m,p,e,(m-p)/e)); print('%5.2f %6.1f K: both gauges %.2f, real %.2f, error with the density\'s %.2f: %+.1f errors, %+.1f%%'%(b,T,m,p,e,(m-p)/e,100*(m/p-1)))
print('within one error %d, within two %d of %d; chi2 %.1f'%(sum(abs(x[5])<1 for x in z),sum(abs(x[5])<2 for x in z),len(z),sum(x[5]**2 for x in z)))
print('mean of the ratio, weighed: %.3f ± %.3f'%(sum((x[2]/x[3])/(x[4]/x[3])**2 for x in z)/sum(1/(x[4]/x[3])**2 for x in z),1/math.sqrt(sum(1/(x[4]/x[3])**2 for x in z))))
