# gauge of the S3 reader on the MPS against the exact-diagonalisation reader, outside the reserve (x = 1, 0.5; N = 14)
import sys; sys.path.insert(0,'.')
import w0_dmrg as W, w0_reader as R
worst=0
for (x,N,mu) in ((1.0,14,-0.25),(1.0,14,0.0),(0.5,14,-0.25),(1.0,14,40.0)):
    w,_=W.w0_centre(x,N,32,mu); e=R.w0(N,x,mu)[0]; worst=max(worst,abs(w-e)); print(f"x={x} N={N} mu={mu}: DMRG w0_centre {w:.8f}  ED {e:.8f}  diff {abs(w-e):.1e}")
print("worst",worst,"MET" if worst<1e-6 else "FAILED")
