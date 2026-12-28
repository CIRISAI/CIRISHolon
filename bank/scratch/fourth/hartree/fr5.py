from fr4 import *; from push3 import *
import fit as ft
WT=sys.argv[1]
if WT=='rel': ft.resid=lambda d,f4,fc,**k:resid2(d,f4,fc)
d=data2(300,75,seed=2); lo=[-0.3,0.1,0.02,0.05,-0.05,0.5,-0.05,0.5,-0.1,0.3,-0.1]; hi=[1.2,0.9,4,7,0.05,3.0,0.05,3.0,0.1,3.0,0.1]; out={}
for tag,p0,free in (('rates from the pair, rest free',[0.4988,0.4988,0.5,4.0,0.0067,1.0,-0.0045,1.3,0.004,1.0,0.0],[0,1,2,3,4,6,8,9]),('all free',None,[0,1,2,3,4,5,6,7,8,9,10])):
    p0=a if p0 is None else p0; print(tag,end=' ',flush=True); a,c=fit(contact,p0,free,d,lo=lo,hi=hi); out[tag]=a.tolist(); json.dump(out,open(f'fr5_{WT}.json','w')); judge(lambda P:contact(P,forms.FOUR,a),lambda P:contact(P,forms.CROWD,a)); sys.stdout.flush()
