// The band integral with separate node counts: nt (radial), nu, nv (across the face) in the seven plain boxes of each
// quarter face, and nd in the box that touches the corner where the fold meets the axis (split in three pyramids).
// Prints every box. Same map as price-verify/m1.cpp.
#include "g2.hpp"
#include <omp.h>
template<class T> void gl(int n,std::vector<T>&x,std::vector<T>&w){x.resize(n);w.resize(n);T tol=(sizeof(T)==16&&(T)1e-25Q+1!=1)?T(1e-31Q):T(1e-17Q);
  for(int i=0;i<n;i++){T z=Cos(T(M_PIq)*(T(i)+T(0.75))/(T(n)+T(0.5))),pp=0;bool last=false;for(int it=0;it<90;it++){T a=1,b=0;for(int k=1;k<=n;k++){T c=b;b=a;a=((2*k-1)*z*b-(k-1)*c)/k;}pp=n*(z*a-b)/(z*z-1);T dz=a/pp;z-=dz;if(last)break;if((dz<0?-dz:dz)<tol)last=true;}x[i]=(1-z)/2;w[i]=1/((1-z*z)*pp*pp);}}
template<class T> T foldr(const T n[3]){ T r=1.05; T tol=(sizeof(T)==8)?T(1e-15):T(1e-19Q); for(int it=0;it<100;it++){
   T h[4]={1,0,0,0},hd[4]={0,0,0,0}; for(int s=0;s<NST;s++){T al=(T)ALF[s]*n[AX[s]]/2;T c=Cos(al*r),m=Sin(al*r);int i=AX[s],j=(i+1)%3,k=(i+2)%3;auto ap=[&](T*q,const T*a,T c,T m){q[0]=a[0]*c-a[i+1]*m;q[i+1]=a[0]*m+a[i+1]*c;q[j+1]=a[j+1]*c+a[k+1]*m;q[k+1]=a[k+1]*c-a[j+1]*m;};
     T q[4],q1[4],q2[4];ap(q,h,c,m);ap(q1,hd,c,m);ap(q2,h,-al*m,al*c);for(int z=0;z<4;z++){h[z]=q[z];hd[z]=q1[z]+q2[z];}}
   T d=h[0]/hd[0]; r-=d; T ad=d<0?-d:d; if(ad<tol)break;} return r;}
template<class T> T f(T t,T u,T v){
  T q=1+u*u+v*v,sq=Sqrt(q); T n[3]={u/sq,v/sq,1/sq}; T R=foldr(n),r=t*R; T l[3]={r*n[0],r*n[1],r*n[2]},o[4]; gexact(l,o);
  return (o[0]+(o[1]+o[2]+o[3])/3)*r*r*R/(q*sq);}
static void pq(const char*nm,Q x){char b[96]; quadmath_snprintf(b,sizeof b,"%+.33Qe",x); printf("%s %s\n",nm,b);}
template<class T> void run(int nt,int nu,int nv,int nd,int na,int th,double c1,double c2,int only){
  std::vector<T> xt,wt,xu,wu,xv,wv,xd,wd,xa,wa; gl<T>(nt,xt,wt); gl<T>(nu,xu,wu); gl<T>(nv,xv,wv); gl<T>(nd,xd,wd); gl<T>(na,xa,wa);
  T S=0; long np=0; double t0=omp_get_wtime(); T tb[3]={0,(T)c1,1},ub[3]={0,(T)c2,1};
  for(int q=0;q<2;q++){ T sg=q?-1:1;
   for(int a=0;a<2;a++)for(int b=0;b<2;b++)for(int c=0;c<2;c++){ int id=q*8+a*4+b*2+c; if(only>=0&&only!=id)continue; T s=0;
     T dt=tb[a+1]-tb[a],du=ub[b+1]-ub[b],dv=ub[c+1]-ub[c]; bool duf=(a==1&&b==0&&c==0);
     if(!duf){
       #pragma omp parallel num_threads(th)
       { T sl=0;
       #pragma omp for schedule(dynamic)
       for(int i=0;i<nt;i++){ T si=0; for(int j=0;j<nu;j++){ T sj=0; for(int k=0;k<nv;k++) sj+=wv[k]*f<T>(tb[a]+dt*xt[i],ub[b]+du*xu[j],sg*(ub[c]+dv*xv[k])); si+=wu[j]*sj; } sl+=wt[i]*si*dt*du*dv; }
       #pragma omp critical
       s+=sl; }
       np+=(long)nt*nu*nv;
     } else {
       #pragma omp parallel num_threads(th)
       { T sl=0;
       #pragma omp for schedule(dynamic)
       for(int i=0;i<nd;i++){ T p=xd[i],si=0; for(int j=0;j<na;j++){ T sj=0,y=p*xa[j]; for(int k=0;k<na;k++){ T z=p*xa[k]; sj+=wa[k]*(f<T>(1-dt*p,du*y,sg*dv*z)+f<T>(1-dt*y,du*p,sg*dv*z)+f<T>(1-dt*y,du*z,sg*dv*p)); } si+=wa[j]*sj; } sl+=wd[i]*si*dt*du*dv*p*p; }
       #pragma omp critical
       s+=sl; }
       np+=3L*nd*na*na;
     }
     S+=s; char nm[40]; snprintf(nm,sizeof nm,"  box q%d %d%d%d%s",q,a,b,c,duf?" D":"  "); pq(nm,(Q)(12*s)); fflush(stdout); }}
  T I=12*S; printf("nt=%d nu=%d nv=%d nd=%d na=%d c1=%g c2=%g only=%d np=%ld threads=%d wall=%.1fs type=%s\n",nt,nu,nv,nd,na,c1,c2,only,np,th,omp_get_wtime()-t0,sizeof(T)==8?"double":((T)1e-25Q+1!=1?"quad":"long double"));
  pq("  I =",(Q)I); fflush(stdout);}
int main(int c,char**v){ if(c<8){fprintf(stderr,"usage: m1c nt nu nv nd na type(d|l|q) threads [c1 c2 [onlybox [cut]]]\n");return 2;}
  const char*cut=c>11?v[11]:"P"; setcut(cut); printf("cut %s: %d sub-steps a frame\n",cut,NSF);
  int nt=atoi(v[1]),nu=atoi(v[2]),nv=atoi(v[3]),nd=atoi(v[4]),na=atoi(v[5]),th=atoi(v[7]); double c1=c>8?atof(v[8]):.5,c2=c>9?atof(v[9]):.5; int only=c>10?atoi(v[10]):-1;
  if(v[6][0]=='d')run<double>(nt,nu,nv,nd,na,th,c1,c2,only); else if(v[6][0]=='l')run<LD>(nt,nu,nv,nd,na,th,c1,c2,only); else run<Q>(nt,nu,nv,nd,na,th,c1,c2,only);}
