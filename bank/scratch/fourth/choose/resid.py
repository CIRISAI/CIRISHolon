# the crowds of 17: what the sites form (seven numbers on one set of functions) leaves, crowd by crowd, against what the crowd looks like
from mixed0 import *
d={'aL':.224,'aT':.075,'tO':1.497,'tH':4.216,'AO':2.207,'AH':.447,'rho':.784,'fAHH':-1.428,'A2':-.525}; json.dump(d,open(HERE+'one7.json','w'))
P=D[17]; r=T[17]-es(value(P,F,d,9,2)); nm=NM[17]; Pm=P.mean(1); O=Pm[:,:,0]; R=np.linalg.norm(O[:,1:]-O[:,:1],axis=2); R.sort(1)
def hb(p):      # all contacts H...O under 4.7 bohr in the crowd: number and the shortest; those of the middle water
    H=p[:,1:].reshape(-1,3); w=np.repeat(np.arange(len(p)),2); q=np.linalg.norm(H[:,None]-p[None,:,0],axis=2); q[np.arange(len(H)),w]=99; k=q<4.7; mid=(w==0)[:,None]|(np.arange(len(p))==0)[None]; return k.sum(),(k&mid).sum(),q.min(),q[mid&(q<90)].min()
B_=np.array([hb(p) for p in Pm]); o=es(groups(P.reshape((-1,)+P.shape[2:]),F,d,9)[:,:9].reshape(len(P),2,9).transpose(2,0,1).reshape(9*len(P),2)).reshape(9,len(P),2)
f9=np.array([value(P[i:i+1][:,:,np.r_[0,1+np.argsort(np.linalg.norm(O[i,1:]-O[i,:1],axis=1))[:8]]],F,d,9,2)[0] for i in range(len(P))]); f9=es(f9); f17=es(value(P,F,d,9,2))
DS={'fourth neighbour':R[:,3],'fifth':R[:,4],'sixth':R[:,5],'ninth':R[:,8],'sixteenth':R[:,15],'contacts in the crowd':B_[:,0],'of the middle water':B_[:,1],'shortest':B_[:,2],'its shortest':B_[:,3],'one round, energy':o[1,:,0]-o[0,:,0],'two, energy':o[2,:,0]-o[1,:,0],'one, slope':o[1,:,1]-o[0,:,1],'whole, energy':f17[:,0],'whole, slope':f17[:,1],'within the first 9, energy':f9[:,0],'past them, energy':f17[:,0]-f9[:,0],'past them, slope':f17[:,1]-f9[:,1]}
for ph in PH:
    s=nm==ph; q=r[s]; n=s.sum(); t=np.sort(q,0); k=n//10; print(ph,n,'mean %+.3f|%+.2f median %+.3f|%+.2f trimmed %+.3f|%+.2f; share positive %.2f|%.2f; form within the first nine %+.2f|%+.2f, past them %+.2f|%+.2f'%(*q.mean(0),*np.median(q,0),*t[k:-k].mean(0),*(q>0).mean(0),*f9[s].mean(0),*(f17-f9)[s].mean(0)))
print('correlation of what is left (energy | slope) with:'); 
for k,v in DS.items():
    out=[]
    for ph in PH+('all',):
        s=np.ones(len(nm),bool) if ph=='all' else nm==ph; x=v[s].astype(float); out.append('%s %+.2f|%+.2f'%(ph,*(np.corrcoef(x,r[s][:,a])[0,1] if x.std()>0 else 0 for a in (0,1))))
    print('  %-28s'%k,'  '.join(out))
