# the units that set ice VI, ice VII and the liquid beside each other by their free energies: writes tie1.txt (rests), tie2.txt
# (the counts' parts), tie3.txt (the walks between held walls). Each crystal stands at the gap that its spread walk at 300 K
# and 2.3 GPa kept, read from ices/NAME.json over its last five rows.
import json
T0,P0='300','2.3'; K=8
rest,part,walks=[],[],[]
for kind,nz,na in (('vii',5,7),('vi',3,4)):
    for st in (1,2):
        name=('vii7' if kind=='vii' else 'vi6')+'_%s_%s_%d'%(T0,P0,st)
        j=json.load(open('ices/%s.json'%name)); rows=j['rows'][-5:]; gap=sum(r[4] for r in rows)/len(rows)
        tag='%s_%d'%(kind,st); f='rest/%s.json'%tag
        crystal='%s %.4f %.4f %d %d %d %d'%(kind,j['a'],j['c'],na,nz,st,j['seed'])
        rest.append('node count.mjs rest %s %s 0 %.4f'%(f,crystal,gap))
        part+=['node count.mjs part %s %d %d'%(f,i,K) for i in range(K)]
        common='%.4f %.4f %d %d %d %d'%(j['a'],j['c'],na,nz,st,j['seed'])
        for T in (75,150,225,300): walks.append((j['n'],'node ice.mjs cl_%s_%d %s %d %s 5 %s --mode %s --hold 0,%.4f --from %s --settle 1 --out held'%(tag,T,kind,T,P0,common,'heard' if T==300 else 'classical',gap,f)))
        walks.append((j['n'],'node ice.mjs sp_%s_300 %s 300 %s 5 %s --mode spread --hold 0,%.4f --from %s --settle 1.5 --out held'%(tag,kind,P0,common,gap,f)))
walks.sort(key=lambda x:-x[0])
open('tie1.txt','w').write('\n'.join(rest)+'\n'); open('tie2.txt','w').write('\n'.join(part)+'\n'); open('tie3.txt','w').write('\n'.join(x[1] for x in walks)+'\n')
print('\n'.join(rest)); print(len(part),'parts',len(walks),'walks'); print(walks[0][1])
