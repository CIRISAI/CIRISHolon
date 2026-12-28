# second order of N2 and O2 along the bond in aug-cc-pVTZ, QZ: the limit less the wide space
import sys,time; WHO=sys.argv[1]; sys.argv=['x']; exec(open('airpair.py').read())
spin={'N':0,'O':2}[WHO]; c0={'N':2.08,'O':2.29}[WHO]; out=[]
for d in (-0.16,-0.08,0,0.08,0.16,0.26):
    r=c0+d; row=[r]
    for b in ('aug-cc-pvtz','aug-cc-pvqz'):
        m=gto.M(atom=[(WHO,(0,0,-r/2)),(WHO,(0,0,r/2))],basis=b,unit='Bohr',spin=spin,verbose=0,max_memory=4000); row+=second(m,b).tolist()
    out.append(row)
json.dump(out,open(f'monolim_{WHO}.json','w')); print(WHO,len(out))
