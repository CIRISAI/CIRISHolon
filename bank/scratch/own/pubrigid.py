# the published triples beside the law without words (its thirds, its wider space, its far third) and the arms' own linear and square answer
import json,numpy as np
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/own/'; ns={}; exec(open('/tmp/claude-0/s/584917408965/scratchpad/tmp/pub/read3.py').read().split("\nif __name__")[0],ns)
P={}
for a in (1,2,3,4):
    for r,q in zip(json.load(open(D+f'pubrows_{a}.json')),json.load(open(D+f'pubcols_{a}.json'))): P[r['i']]=q
i=ns['i']; s=ns['s']; pub=ns['pub']; g=lambda k:np.array([P[n][k] for n in i]); law=g('bend')+g('near')+g('wide'); far=g('far'); arms=ns['lin']+ns['quad']; ok=(pub<14)&(pub>-25)&(s[:,0]>2.4)&(s[:,2]<8.5)
new=pub-law-far-arms; old=pub-ns['mine']; words7=ns['e7']-ns['wd']-law-far
E=[(2.4,2.8),(2.8,3.0),(3.0,3.2),(3.2,3.4),(3.4,3.6),(3.6,3.8),(3.8,4.2),(4.2,4.7),(4.7,5.5),(5.5,7),(7,8.5)]
print('longest side | rows | published less (law without words + far + arms) mean rms | by law 7 with its map of words less the words | the map of words less the words | far | arms')
for a,b in E:
    k=ok&(s[:,2]>=a)&(s[:,2]<b); n=k.sum(); f=lambda v:'%+.4f'%v[k].mean(); print('%.1f-%.1f %5d | %s +- %.4f rms %.4f | %s rms %.4f | %s | %s | %s'%(a,b,n,f(new),new[k].std()/n**.5,(new[k]**2).mean()**.5,f(old),(old[k]**2).mean()**.5,f(words7),f(far),f(arms)))
print('all: new rms %.4f mean %.4f, old rms %.4f mean %.4f'%((new[ok]**2).mean()**.5,new[ok].mean(),(old[ok]**2).mean()**.5,old[ok].mean()))
tight=ok&(s[:,2]<3.4)
for a,b in ((2.4,2.6),(2.6,2.8),(2.8,3.0),(3.0,3.4)):
    k=tight&(s[:,0]>=a)&(s[:,0]<b); print('all sides under 3.4, least side %.1f-%.1f: %4d rows, published less law %+.4f +- %.4f; of it far %+.4f'%(a,b,k.sum(),new[k].mean(),new[k].std()/max(1,k.sum())**.5,far[k].mean()))
