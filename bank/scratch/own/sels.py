import sys; ARG_=sys.argv[1:]; sys.argv=sys.argv[:1]
D='/tmp/claude-0/s/584917408965/scratchpad/tmp/own/'; exec(open(D+'taught.py').read().split("\nif __name__=='__main__':")[0])
import os
f=D+'exact_%d.npy'%n; FE=np.load(f) if os.path.exists(f) else exact(); np.save(f,FE)
MIX=np.concatenate([FT[:,:,:4],FE[:,:,4:]],2)
for a in ARG_:
    k,_,s=a.partition(':'); run(s.split(','),dict(exact=FE,taught=FT,mixed=MIX)[k],k,folds=5)
