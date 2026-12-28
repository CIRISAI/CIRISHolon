import json,itertools,numpy as np; import knobs as KN; from knobs import *; from classes17 import label
D=dict(chg='4',aL=0.224,aT=0.075,share=True,b=1,tO=2.194,tH=3.569,AO=2.391,AH=.404,rho=.805,cO=.863,A2=-.591); M,c=KN.full(D); P=PP[9]; T=np.array([(0,)+t for t in itertools.combinations(range(1,9),3)]); jobs=[]
for ph,lab in (('ice240',0),('liq300',0),('liq260',0),('ice240',1),('liq300',3),('ice240',0),('liq300',0),('liq300',1)):
    best=None
    for i in np.where(CR['name9']==ph)[0]:
        if any(j[0]==i for j in jobs): continue
        Q=P[i].mean(0)[T]; l=label(Q); v=groups(Q,M,TY[9][i][T],2)@c; k=np.where(l==lab,abs(v),0).argmax()
        if best is None or abs(v[k])>best[0]: best=(abs(v[k]),i,k)
    jobs.append((int(best[1]),[int(x) for x in T[best[2]]]))
json.dump(jobs,open('jobs4.json','w')); print(jobs)
