"""Symbolic check of the closed form of U = A B C B A."""
import sympy as sp
k1,k2,k3=sp.symbols('k1 k2 k3',real=True)
I=sp.I
s1=sp.Matrix([[0,1],[1,0]]); s2=sp.Matrix([[0,-I],[I,0]]); s3=sp.Matrix([[1,0],[0,-1]]); E=sp.eye(2)
def ex(s,t): return sp.cos(t)*E-I*sp.sin(t)*s
A,B,C=ex(s1,k1/2),ex(s2,k2/2),ex(s3,k3)
U=A*B*C*B*A
c1,c2,c3=sp.cos(k1),sp.cos(k2),sp.cos(k3); S1,S2,S3=sp.sin(k1),sp.sin(k2),sp.sin(k3)
claim=c1*c2*c3*E-I*(S1*c2*c3*s1+c3*S2*s2+S3*s3)
print("U - claim (reviewer form):",sp.simplify(sp.expand_trig(sp.expand(U-claim))))
# extract actual coefficients
u0=sp.simplify(sp.expand_trig((U.trace()/2)))
comps=[sp.simplify(sp.expand_trig(sp.expand((I*(U*s).trace()/2)))) for s in (s1,s2,s3)]
print("u0 =",u0); print("vector part =",comps)
