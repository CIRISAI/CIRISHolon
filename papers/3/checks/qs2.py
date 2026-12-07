from fractions import Fraction as Fr
class Q2:
    __slots__=('a','b')
    def __init__(s,a,b=0): s.a=Fr(a); s.b=Fr(b)
    def __add__(s,o): o=o if isinstance(o,Q2) else Q2(o); return Q2(s.a+o.a,s.b+o.b)
    __radd__=__add__
    def __neg__(s): return Q2(-s.a,-s.b)
    def __sub__(s,o): return s+(-(o if isinstance(o,Q2) else Q2(o)))
    def __rsub__(s,o): return Q2(o)-s
    def __mul__(s,o): o=o if isinstance(o,Q2) else Q2(o); return Q2(s.a*o.a+2*s.b*o.b,s.a*o.b+s.b*o.a)
    __rmul__=__mul__
    def inv(s): n=s.a*s.a-2*s.b*s.b; return Q2(s.a/n,-s.b/n)
    def __truediv__(s,o): o=o if isinstance(o,Q2) else Q2(o); return s*o.inv()
    def __eq__(s,o): o=o if isinstance(o,Q2) else Q2(o); return s.a==o.a and s.b==o.b
    def __hash__(s): return hash((s.a,s.b))
    def iszero(s): return s.a==0 and s.b==0
    def f(s): return float(s.a)+float(s.b)*2**0.5
    def __repr__(s):
        if s.b==0: return str(s.a)
        return '(%s%+s*r2)'%(s.a,s.b)
H=Q2(0,Fr(1,2))  # sqrt2/2
COS={0:Q2(1),1:H,2:Q2(0),3:-H,4:Q2(-1),5:-H,6:Q2(0),7:H}
SIN={0:Q2(0),1:H,2:Q2(1),3:H,4:Q2(0),5:-H,6:Q2(-1),7:-H}
def cosj(j): return COS[j%8]   # cos(j pi/4)
def sinj(j): return SIN[j%8]
