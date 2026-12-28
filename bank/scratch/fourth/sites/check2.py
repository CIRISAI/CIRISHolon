import best,json; import knobs as KN; from knobs import *
d=json.load(open(HERE+'final.json'))['seven2']; M,c=KN.full(d); P=FO['P'][::19,0]; a=forms.fourth(P,lambda p:best.energy(p,FOUR,K=2)); b=groups(P,M,None,2+4)@c; print('two rounds, best.py against field.c on %d fours: %.1e of %.3f'%(len(P),abs(a-b).max(),abs(a).max()))
for n,i in ((5,7),(9,3),(17,3)): print(n,'%.6f %.6f'%(forms.past(CR['P%d'%n][i,0],lambda p:best.energy(p,FOUR,K=2)),(groups(CR['P%d'%n][i:i+1,0],M,None,2+4)@c)[0]))
print({k:round(v,4) for k,v in best.TWO.items()},{k:round(v,4) for k,v in best.SEVEN.items()})
