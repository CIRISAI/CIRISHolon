# ice's volume, laid apart by what pushes on it (law 7, kernel's own numbers): at rest and at 240 K, from the walks and springs in hand
import json,numpy as np
V=lambda rho: 18.0153/(rho*0.602214076)
rows=[('rest, arms at rest energy alone (machine 6)',0.937),('rest, law 7',0.970),('240 K classical inside, arms at rest energy alone',0.8962),('240 K classical inside, law 7',0.9275),('240 K classical free ends, rest energy alone',0.9060),('240 K classical free ends, law 7',0.9346),('240 K, spread, trial host',0.9043),('0 K, spread',0.9104),('real, 0 K',0.93328),('real, 240 K',0.9213)]
for n,r in rows: print(f'{n:55s} {r:.4f} g/cm3 {V(r):.3f} A^3')
print('zero-point of the arms at rest: %.2f%%; at 240 K: %.2f%% (inside), %.2f%% (free ends)'%(100*(V(.970)/V(.937)-1),100*(V(.9275)/V(.8962)-1),100*(V(.9346)/V(.9060)-1)))
print('zero-point of the bodies near 0 K: %+.2f%%; at 240 K %+.2f%%'%(100*(V(.9104)/V(.970)-1),100*(V(.9043)/V(.9368)-1)))
print('all zero-point near 0 K over the lattice with its arms at rest: %+.2f%%; what real ice needs from that lattice: %+.2f%%'%(100*(V(.9104)/V(.937)-1),100*(V(.93328)/V(.937)-1)))
