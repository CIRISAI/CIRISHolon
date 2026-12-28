# the held step as a word on every triple's row, added to the word past second order: python heldword.py OUT.json
import json,sys,numpy as np
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/own/past/'; A=np.memmap(D+'map.f32',dtype=np.float32,mode='r').reshape(-1,748); dc=np.load(D+'more/held.npz')['dc']; w=json.load(open(D+'host/past_956.json')); s=np.array(A@dc.astype(np.float32),dtype=float)
w['thirds']=[round(a+b,7) for a,b in zip(w['thirds'],s)]; w['by']='on trial: '+w['by']+' and the draws\' sums held'; json.dump(w,open(sys.argv[1],'w')); print('the step on the rows: rms %.4f kJ/mol, largest %.3f'%((s**2).mean()**.5,np.abs(s).max()))
