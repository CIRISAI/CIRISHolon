import time,json; import knobs as KN; from knobs import *
d=json.load(open(HERE+'final.json'))['seven2']; M,c=KN.full(d); O=one(FOUR); P=np.concatenate([PP[17].reshape(-1,17,3,3)]*4)
for r in range(3):
    t=time.process_time(); groups(P,O,None,8+1); a=time.process_time()-t; t=time.process_time(); groups(P,M,None,8+1); b=time.process_time()-t; print('whole crowds of 17, processor time a crowd (with the solve to the end inside): one seat %.3f ms, the form %.3f ms, ratio %.1f'%(a/len(P)*1e3,b/len(P)*1e3,b/a))
import classes17 as C; C.tell(d,(17,))
