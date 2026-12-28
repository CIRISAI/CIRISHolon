# the pair's energy along the giver's arm (the lone water's own taken off), a full scan, second order in aug-cc-pVDZ: what slope-and-curve read at +-h leave of the ground level and of the step to the next
import sys,json,numpy as np
sys.argv=[sys.argv[0],'aug-cc-pvdz',sys.argv[1],'mp2']; exec(open('/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/dimer.py').read().split('for R in Rs:')[0])
R=Rs[0]; out=[]
for d in np.arange(-0.5,0.95,0.15):
    G,T=pair(R,arm+d); at=np.vstack([G,T]); a=E(at); b=E(at,ghost=(3,4,5)); c_=E(at,ghost=(0,1,2)); out.append([float(d),*((a-b-c_)*KJ).round(4).tolist(),*(b*KJ).tolist()]); print(json.dumps(out[-1]),flush=True)
