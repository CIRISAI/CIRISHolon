exec(open('/tmp/claude-0/s/584917408965/scratchpad/tmp/own/past/versus.py').read().split("\nif __name__")[0])
if __name__=='__main__':
    for eps in (1,3):
        Q=white(eps)
        for lam in (1,3,10,30):
            for mu in (5.0,20.0,80.0): say('columns, eps %.1f lam %d mu %g'%(eps,lam,mu),y-cv(Q,lam,mu))
