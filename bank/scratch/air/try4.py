import sys; sys.argv=['x']; exec(open('airpair.py').read().replace("if m.spin:                      #","if False:                      #"))
A=1/0.529177210903
for basis in ('aug-cc-pvdz','aug-cc-pvtz'):
    m=gto.M(atom=[('O',(0,0,-0.604*A)),('O',(0,0,0.604*A))],basis=basis,unit='Bohr',spin=2,verbose=0); t=time.time(); f=scf.UHF(m); f.conv_tol=1e-11; f.kernel(); print(basis,'field',f.e_tot,f.spin_square(),round(time.time()-t,2)); t=time.time()
    r=f.stability(return_status=True); print('stable',r[2:],round(time.time()-t,1),flush=True); t=time.time(); print(whole(m),round(time.time()-t,1),flush=True)
