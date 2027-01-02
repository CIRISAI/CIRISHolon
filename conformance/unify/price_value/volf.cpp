// Geometry of the first band F (the region around the origin where the photon's beat scalar s(l/2) > 0):
// its volume  V = Int dOmega R(n)^3/3,  the mean radius moment  M1 = Int dOmega R(n),  and  M2 = Int dOmega R(n)^2/2.
// Same face map as m1.cpp: +z face, n = (u,v,1)/sqrt(1+u^2+v^2), two quarter faces, times 12.
#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <vector>
#include <quadmath.h>
typedef __float128 Q;
static const int AX[15]={2,0,1,0,2, 1,2,0,2,1, 0,1,2,1,0};
static const int AL2[15]={1,1,2,1,1, 1,1,2,1,1, 1,1,2,1,1};
static void gl(int n,std::vector<Q>&x,std::vector<Q>&w){x.resize(n);w.resize(n);
  for(int i=0;i<n;i++){Q z=cosq(M_PIq*(Q(i)+Q(0.75))/(Q(n)+Q(0.5))),pp=0;bool last=false;for(int it=0;it<90;it++){Q a=1,b=0;for(int k=1;k<=n;k++){Q c=b;b=a;a=((2*k-1)*z*b-(k-1)*c)/k;}pp=n*(z*a-b)/(z*z-1);Q dz=a/pp;z-=dz;if(last)break;if(fabsq(dz)<1e-31Q)last=true;}x[i]=(1-z)/2;w[i]=1/((1-z*z)*pp*pp);}}
static Q foldr(const Q n[3]){ Q r=1.05; for(int it=0;it<100;it++){
   Q h[4]={1,0,0,0},hd[4]={0,0,0,0}; for(int s=0;s<15;s++){Q al=Q(AL2[s])*n[AX[s]]/4;Q c=cosq(al*r),m=sinq(al*r);int i=AX[s],j=(i+1)%3,k=(i+2)%3;
     auto ap=[&](Q*q,const Q*a,Q c,Q m){q[0]=a[0]*c-a[i+1]*m;q[i+1]=a[0]*m+a[i+1]*c;q[j+1]=a[j+1]*c+a[k+1]*m;q[k+1]=a[k+1]*c-a[j+1]*m;};
     Q q[4],q1[4],q2[4];ap(q,h,c,m);ap(q1,hd,c,m);ap(q2,h,-al*m,al*c);for(int z=0;z<4;z++){h[z]=q[z];hd[z]=q1[z]+q2[z];}}
   Q d=h[0]/hd[0]; r-=d; if(fabsq(d)<1e-19Q)break;} return r;}
static void pq(const char*nm,Q x){char b[96]; quadmath_snprintf(b,sizeof b,"%.33Qe",x); printf("%s %s\n",nm,b);}
int main(int c,char**v){int n=atoi(v[1]); int ns=c>2?atoi(v[2]):2; std::vector<Q> x,w; gl(n,x,w); Q V=0,M1=0,M2=0,Rmin=10,Rmax=0;
  for(int q=0;q<2;q++){Q sg=q?-1:1; for(int a=0;a<ns;a++)for(int b=0;b<ns;b++){ Q sv=0,s1=0,s2=0;
    for(int i=0;i<n;i++){ Q tv=0,t1=0,t2=0; for(int j=0;j<n;j++){ Q u=(a+x[i])/ns, vv=sg*(b+x[j])/ns; Q qq=1+u*u+vv*vv,sq=sqrtq(qq); Q nn[3]={u/sq,vv/sq,1/sq}; Q R=foldr(nn);
        if(R<Rmin)Rmin=R; if(R>Rmax)Rmax=R; Q J=1/(qq*sq); tv+=w[j]*R*R*R/3*J; t1+=w[j]*R*J; t2+=w[j]*R*R/2*J; }
      sv+=w[i]*tv; s1+=w[i]*t1; s2+=w[i]*t2; }
    V+=sv/(ns*ns); M1+=s1/(ns*ns); M2+=s2/(ns*ns); }}
  printf("n=%d panels=%d\n",n,ns); pq("  volume V  =",12*V); pq("  Int R dOm =",12*M1); pq("  Int R^2/2 =",12*M2); pq("  R min     =",Rmin); pq("  R max     =",Rmax); return 0;}
