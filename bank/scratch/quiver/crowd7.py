# the carrying line with no constant (a law of waters is nothing where they part): formed on the 32 whole slabs through the map, and what it leaves on single waters inside
exec(open('/tmp/claude-0/s/584917408965/scratchpad/tmp/quiver/crowd5.py').read().split("\nshow('the lists line'")[0])
show('the lists line',LINE); w9=np.array([-0.1542,0.7074,1.2837,1.5001]); show('law9b\'s line',w9)
for tight in (1e6,1.0,0.3,0.15,0.05):
    for start in ([1,1.3,1.4],[1,1.5,1.5],[1,1,1]):
        st=np.r_[0,start]; Dg=tight*np.array(start,float); G=np.vstack([A[:,1:]/s[:,None],np.diag(1/Dg)]); y=np.r_[(b-A@st)/s,np.zeros(3)]; d=np.linalg.lstsq(G,y,rcond=None)[0]; cov=np.linalg.inv(G.T@G); show('no constant, by %.4g from %s'%(tight,start),st+np.r_[0,d]); print('   +-',np.sqrt(np.diag(cov)).round(3))
        if tight>1e5: break
