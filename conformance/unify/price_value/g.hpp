// exact integrand g_j(l) of route R on beat P: forward-mode derivatives in (Z,p0,p1,p2), no stencil.
#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <vector>
#include <quadmath.h>
typedef __float128 Q; typedef long double LD;
static inline double Sin(double x){return sin(x);} static inline double Cos(double x){return cos(x);} static inline double Sqrt(double x){return sqrt(x);} static inline double At2(double y,double x){return atan2(y,x);}
static inline LD Sin(LD x){return sinl(x);} static inline LD Cos(LD x){return cosl(x);} static inline LD Sqrt(LD x){return sqrtl(x);} static inline LD At2(LD y,LD x){return atan2l(y,x);}
static inline Q Sin(Q x){return sinq(x);} static inline Q Cos(Q x){return cosq(x);} static inline Q Sqrt(Q x){return sqrtq(x);} static inline Q At2(Q y,Q x){return atan2q(y,x);}
#ifndef NDV
#define NDV 4
#endif
const int ND=NDV;
template<class T> struct D{ T v; T d[ND];
  D(){v=0;for(int i=0;i<ND;i++)d[i]=0;} D(T x){v=x;for(int i=0;i<ND;i++)d[i]=0;} };
#define DT template<class T> static inline D<T>
DT operator+(const D<T>&a,const D<T>&b){D<T> r;r.v=a.v+b.v;for(int i=0;i<ND;i++)r.d[i]=a.d[i]+b.d[i];return r;}
DT operator-(const D<T>&a,const D<T>&b){D<T> r;r.v=a.v-b.v;for(int i=0;i<ND;i++)r.d[i]=a.d[i]-b.d[i];return r;}
DT operator-(const D<T>&a){D<T> r;r.v=-a.v;for(int i=0;i<ND;i++)r.d[i]=-a.d[i];return r;}
DT operator*(const D<T>&a,const D<T>&b){D<T> r;r.v=a.v*b.v;for(int i=0;i<ND;i++)r.d[i]=a.d[i]*b.v+a.v*b.d[i];return r;}
DT inv(const D<T>&a){D<T> r;r.v=T(1)/a.v;for(int i=0;i<ND;i++)r.d[i]=-a.d[i]*r.v*r.v;return r;}
DT dsqrt(const D<T>&a){D<T> r;r.v=Sqrt(a.v);for(int i=0;i<ND;i++)r.d[i]=a.d[i]/(2*r.v);return r;}
DT dsin(const D<T>&a){D<T> r;r.v=Sin(a.v);T c=Cos(a.v);for(int i=0;i<ND;i++)r.d[i]=a.d[i]*c;return r;}
DT dcos(const D<T>&a){D<T> r;r.v=Cos(a.v);T c=-Sin(a.v);for(int i=0;i<ND;i++)r.d[i]=a.d[i]*c;return r;}
template<class T> struct Cx{ D<T> re,im; Cx(){} Cx(D<T> a,D<T> b):re(a),im(b){} };
#define CT template<class T> static inline Cx<T>
CT operator+(const Cx<T>&a,const Cx<T>&b){return Cx<T>(a.re+b.re,a.im+b.im);}
CT operator-(const Cx<T>&a,const Cx<T>&b){return Cx<T>(a.re-b.re,a.im-b.im);}
CT operator-(const Cx<T>&a){return Cx<T>(-a.re,-a.im);}
CT operator*(const Cx<T>&a,const Cx<T>&b){return Cx<T>(a.re*b.re-a.im*b.im,a.re*b.im+a.im*b.re);}
CT operator*(const D<T>&s,const Cx<T>&a){return Cx<T>(s*a.re,s*a.im);}
CT inv(const Cx<T>&a){D<T> n=inv(a.re*a.re+a.im*a.im);return Cx<T>(a.re*n,-(a.im*n));}
// general 2x2 as x0 + x.sigma (complex)
template<class T> struct M{ Cx<T> c[4]; };
template<class T> static M<T> operator+(const M<T>&a,const M<T>&b){M<T> r;for(int i=0;i<4;i++)r.c[i]=a.c[i]+b.c[i];return r;}
template<class T> static M<T> operator-(const M<T>&a,const M<T>&b){M<T> r;for(int i=0;i<4;i++)r.c[i]=a.c[i]-b.c[i];return r;}
template<class T> static M<T> operator*(const Cx<T>&s,const M<T>&a){M<T> r;for(int i=0;i<4;i++)r.c[i]=s*a.c[i];return r;}
template<class T> static Cx<T> mI(const Cx<T>&a){return Cx<T>(-a.im,a.re);} // i*a
template<class T> static M<T> operator*(const M<T>&a,const M<T>&b){M<T> r;
  r.c[0]=a.c[0]*b.c[0]+a.c[1]*b.c[1]+a.c[2]*b.c[2]+a.c[3]*b.c[3];
  for(int i=0;i<3;i++){int j=(i+1)%3,k=(i+2)%3; r.c[i+1]=a.c[0]*b.c[i+1]+a.c[i+1]*b.c[0]+mI(a.c[j+1]*b.c[k+1]-a.c[k+1]*b.c[j+1]);}
  return r;}
// SU(2)-type real quaternion product for the walk itself: U = s - i v.sigma, real s,v. X = cos - i sin sigma_a; X' = -alpha(sin + i cos sigma_a) also of that form.
template<class T> struct R4{ D<T> c[4]; }; // s, v
template<class T> static R4<T> operator*(const R4<T>&a,const R4<T>&b){R4<T> r; // (s-iv.s)(t-iw.s)= st - v.w - i(s w + t v + v x w).sigma
  r.c[0]=a.c[0]*b.c[0]-a.c[1]*b.c[1]-a.c[2]*b.c[2]-a.c[3]*b.c[3];
  for(int i=0;i<3;i++){int j=(i+1)%3,k=(i+2)%3; r.c[i+1]=a.c[0]*b.c[i+1]+a.c[i+1]*b.c[0]+a.c[j+1]*b.c[k+1]-a.c[k+1]*b.c[j+1];}
  return r;}
template<class T> static R4<T> operator+(const R4<T>&a,const R4<T>&b){R4<T> r;for(int i=0;i<4;i++)r.c[i]=a.c[i]+b.c[i];return r;}
template<class T> static R4<T> idR(){R4<T> r;r.c[0]=D<T>(1);return r;}
template<class T> static M<T> toM(const R4<T>&a){M<T> r;r.c[0]=Cx<T>(a.c[0],D<T>());for(int i=1;i<4;i++)r.c[i]=Cx<T>(D<T>(),-a.c[i]);return r;}
static const int AX[15]={2,0,1,0,2, 1,2,0,2,1, 0,1,2,1,0};
static const int AL2[15]={1,1,2,1,1, 1,1,2,1,1, 1,1,2,1,1}; // alpha*2
template<class T> static R4<T> step(int s,const D<T>&c,int ord){ R4<T> r; D<T> al(T(AL2[s])/2); D<T> x=al*c; D<T> cs=dcos(x),sn=dsin(x); int a=AX[s]+1;
  if(ord==0){r.c[0]=cs;r.c[a]=sn;} else {r.c[0]=-(al*sn);r.c[a]=al*cs;} return r;}
// plain walk (s,v) and s-gradient helper
template<class T> static void walk0(const T l[3],T out[4]){ T r[4]={1,0,0,0}; for(int s=0;s<15;s++){T x=l[AX[s]]*AL2[s]/2;T c=Cos(x),n=Sin(x);int i=AX[s],j=(i+1)%3,k=(i+2)%3; T q[4];
   q[0]=r[0]*c-r[i+1]*n; q[i+1]=r[0]*n+r[i+1]*c; q[j+1]=r[j+1]*c+r[k+1]*n; q[k+1]=r[k+1]*c-r[j+1]*n; for(int m=0;m<4;m++)r[m]=q[m];} for(int m=0;m<4;m++)out[m]=r[m]; }
template<class T> static T sval(const T l[3]){T h[3]={l[0]/2,l[1]/2,l[2]/2},o[4];walk0(h,o);return o[0];}
// out: A, B0,B1,B2
template<class T> void gexact(const T l[3],T out[4]){
  D<T> Z(1); Z.d[0]=1; D<T> p[3],k[3],pm[3]; for(int a=0;a<3;a++){p[a]=D<T>(T(0));p[a].d[1+a]=1; k[a]=p[a]-D<T>(l[a]); pm[a]=p[a]-D<T>(l[a]/2);}
  T h[3]={l[0]/2,l[1]/2,l[2]/2},o[4]; walk0(h,o); T vn=Sqrt(o[1]*o[1]+o[2]*o[2]+o[3]*o[3]); T w=2*At2(vn,o[0])/3; // o[0]>0 in F
  D<T> pref(1/(4*Sin(w/2)));
  auto ei=[&](T t){return Cx<T>(D<T>(Cos(t)),D<T>(Sin(t)));};
  // step matrices at p, at k, derivative at midpoint p-l/2
  R4<T> Xp[15],Xk[15],Xd[15]; for(int s=0;s<15;s++){Xp[s]=step(s,p[AX[s]],0);Xk[s]=step(s,k[AX[s]],0);Xd[s]=step(s,pm[AX[s]],1);}
  R4<T> preP[16],preK[16],sufP[16],sufK[16]; preP[0]=preK[0]=sufP[15]=sufK[15]=idR<T>();
  for(int s=0;s<15;s++){preP[s+1]=preP[s]*Xp[s];preK[s+1]=preK[s]*Xk[s];}
  for(int s=14;s>=0;s--){sufP[s]=Xp[s]*sufP[s+1];sufK[s]=Xk[s]*sufK[s+1];}
  // band at k
  R4<T> U=preK[15]; D<T> vv=dsqrt(U.c[1]*U.c[1]+U.c[2]*U.c[2]+U.c[3]*U.c[3]); D<T> iv=inv(vv);
  Cx<T> lu(U.c[0],-vv),ll(U.c[0],vv); D<T> hf(T(1)/2);
  M<T> pu,pl; pu.c[0]=pl.c[0]=Cx<T>(hf,D<T>()); for(int i=1;i<4;i++){D<T> n=hf*U.c[i]*iv; pu.c[i]=Cx<T>(n,D<T>());pl.c[i]=Cx<T>(-n,D<T>());}
  Cx<T> an=Z*ei(3*w), bn=Z*ei(-3*w); Cx<T> ran=inv(an-lu), rbn=inv(ll-bn), ilu=inv(lu), ill=inv(ll);
  M<T> md[5]; for(int d=-2;d<=2;d++){ Cx<T> cu=ran; if(d>=1)cu=cu+ilu; cu=pref*(ei(-w*d)*cu); Cx<T> cl= d<=0? rbn : bn*(ill*rbn); cl=-(pref*(ei(w*d)*cl)); md[d+2]=cu*pu+cl*pl; }
  M<T> tot; Cx<T> mone(D<T>(T(-1)),D<T>());
  M<T> po[3],pi[3],so[3][3],si[3][3];
  for(int b=0;b<3;b++){int s0=5*b; po[b]=toM(preP[s0]*sufK[s0]); pi[b]=toM(preK[s0]*sufP[s0]);
    R4<T> ao[3],ai[3]; for(int s=s0;s<s0+5;s++){ao[AX[s]]=ao[AX[s]]+preP[s]*Xd[s]*sufK[s+1];ai[AX[s]]=ai[AX[s]]+preK[s]*Xd[s]*sufP[s+1];}
    for(int a=0;a<3;a++){so[b][a]=toM(ao[a]);si[b][a]=toM(ai[a]);} }
  // scalar: -( -i po)M(-i pi) = + po M pi ; spatial + so M si (two minus signs cancel)
  for(int bo=0;bo<3;bo++){ for(int d=-2;d<=2;d++){int bi=bo+d; if(bi<0||bi>2)continue; tot=tot+po[bo]*md[d+2]*pi[bi]; for(int a=0;a<3;a++)tot=tot+so[bo][a]*md[d+2]*si[bi][a];}}
  // contact: (N/2 - a2/2) U(p) + pairs in a block, slots carry X'(p+l/2), between p+l
  { R4<T> ct; D<T> pq[3],pmq[3]; for(int a=0;a<3;a++){pq[a]=p[a]+D<T>(l[a]);pmq[a]=p[a]+D<T>(l[a]/2);}
    T a2=0; for(int s=0;s<15;s++)a2+=T(AL2[s]*AL2[s])/4; D<T> c0((T(3)-a2)/2); for(int i=0;i<4;i++)ct.c[i]=c0*preP[15].c[i];
    for(int b=0;b<3;b++)for(int s=5*b;s<5*b+5;s++)for(int sp=s+1;sp<5*b+5;sp++){ if(AX[s]!=AX[sp])continue; R4<T> r=preP[s]*step(s,pmq[AX[s]],1); for(int t=s+1;t<sp;t++)r=r*step(t,pq[AX[t]],0); r=r*step(sp,pmq[AX[sp]],1)*sufP[sp+1]; ct=ct+r; }
    for(int i=0;i<4;i++)ct.c[i]=pref*ct.c[i]; tot=tot+toM(ct); }
  out[0]=tot.c[0].re.d[0]; for(int j=0;j<3;j++) out[1+j]=-tot.c[1+j].im.d[1+j]/3;
}
