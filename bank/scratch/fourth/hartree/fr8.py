from fr4 import *; from push4 import *
d=data2(300,75,seed=2); lo=[-0.3,0.1,0.02,0.02,-1,-1,0.05,-0.08,0.9,-0.1,0.7,-0.1,-0.08]; hi=[1.2,0.9,4,4,6,4,7,0.08,3.0,0.1,3.0,0.1,0.08]; out={}
for tag,p0,free in (('field read at three places',[0.5,0.45,1.2,1.6,2.8,1.8,3.0,-0.002,1.5,-0.002,1.2,0.0,0.0],[0,1,2,3,4,5,6,7,9,11,12]),):
    print(tag,end=' ',flush=True); a,c=fit(spread,p0,free,d,lo=lo,hi=hi); out[tag]=a.tolist(); json.dump(out,open('fr8.json','w')); judge(lambda P:spread(P,forms.FOUR,a),lambda P:spread(P,forms.CROWD,a)); sys.stdout.flush()
