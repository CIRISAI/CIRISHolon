# the lengths, wave numbers and moments of N2 and O2 from solves alone: CCSD(T), outer electrons, aug-cc-pVTZ and aug-cc-pVQZ
import sys,time; WHO=sys.argv[1]; BAS=sys.argv[2]; sys.argv=['x']; exec(open('airpair.py').read())
spin={'N':0,'O':2}[WHO]; c0={'N':2.08,'O':2.29}[WHO]; t=time.time(); out=[]
for d in (-0.16,-0.08,0,0.08,0.16,0.26):
    r=c0+d; m=gto.M(atom=[(WHO,(0,0,-r/2)),(WHO,(0,0,r/2))],basis=BAS,unit='Bohr',spin=spin,verbose=0,max_memory=6000); e=whole(m); out.append([r]+e.tolist()); print(WHO,BAS,r,e.round(8).tolist(),round(time.time()-t,1),flush=True)
json.dump(out,open(f'mono_{WHO}_{BAS}.json','w'))
