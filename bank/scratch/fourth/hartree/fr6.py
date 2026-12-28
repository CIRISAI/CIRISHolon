from fr4 import *; from push3 import *
d=data2(300,75,seed=2); lo=[-0.3,0.1,0.02,0.05,-0.05,0.5,-0.05,0.5,-0.1,0.7,-0.1]; hi=[1.2,0.9,4,7,0.05,3.0,0.05,3.0,0.1,3.0,0.1]; out={}
for tag,p0,free in (('far word bare',[0.55,0.46,2.2,2.5,0.0085,0.95,0.0,1.3,-0.004,1.2,0.001],[0,1,2,4,5,6,8,9,10]),):
    print(tag,end=' ',flush=True); a,c=fit(contact,p0,free,d,lo=lo,hi=hi); out[tag]=a.tolist(); json.dump(out,open('fr6.json','w')); judge(lambda P:contact(P,forms.FOUR,a),lambda P:contact(P,forms.CROWD,a)); sys.stdout.flush()
