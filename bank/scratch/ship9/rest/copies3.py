# the coins' thin walks at three temperatures: whole energies, widths, and what springs alone say of eight copies less coins at each
import re,glob,numpy as np
exec(open('/tmp/claude-0/s/584917408965/scratchpad/tmp/ship9/rest/copies.py').read().split("M=[(n,freq")[0])
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/walks/ten/'; R=8.314462618e-3
P=re.compile(r'^\s*([\d.]+) ps\s+([\d.]+) g/cm3\s+(-?[\d.]+) kJ/mol\s+([\d.]+) K.*?gap ([\d.]+) kJ/mol\s+widths ([\d.]+) ([\d.]+) ([\d.]+) ([\d.]+)')
for T,frm in ((280,40),(300,20),(360,20)):
    kT=R*T; o=[]
    for f in sorted(glob.glob(D+'s%d_*.txt'%T)):
        v=np.array([[float(x) for x in P.match(l).groups()] for l in open(f) if P.match(l)]); k=v[:,0]>frm; o.append(np.r_[v[k].mean(0)[1:],v[-1,0]])
    o=np.array(o); n=len(o); m=o.mean(0); e=o.std(0,ddof=1)/n**.5; E=o[:,1]+o[:,3]+3*kT; w=m[4:8]
    M=[(a,freq(s*s,hb*hb/(4*kT)/(0.01*I[a])),1) for a,s in zip(('about H-H','normal','bisector'),w[1:])]+[('travel',freq(w[0]**2,hb*hb/(4*kT)/(0.01*18)),3)]
    print('%d K: %d walks to %s ps, past %d: density %.4f +- %.4f, V_s %.3f +- %.3f, gap %.4f, widths %s, whole %.3f +- %.3f; f %s'%(T,n,sorted(set(o[:,-1])),frm,m[0],e[0],m[1],e[1],m[3],np.round(w,4),E.mean(),E.std(ddof=1)/n**.5,[round(f,3) for _,f,_ in M]))
    for rel in (0.3,0.5,0.7):
        one=sum(k*(g(f)-1) for _,f,k in M)*kT; true=sum(k*(spread(f*f,rel,g)-1) for _,f,k in M)*kT; eight=sum(k*(spread(f*f,rel,lambda y:gP(y,8))-1) for _,f,k in M)*kT; print('    spread %.1f: eight copies less coins %.3f, true less coins %.3f, true less eight %.3f'%(rel,eight-one,true-one,true-eight))
