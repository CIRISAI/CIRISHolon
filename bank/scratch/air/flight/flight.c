// Classical flights of two stiff straight molecules (or atoms): the viscosity square and the diffusion square with the turnings let go, beside the squares with the turns held fixed.
// usage: flight LAW.txt KELVIN FLIGHTS SEED DT_PS
// LAW.txt: massA massB lenA lenB(0: an atom; angstrom, the inertia's length) na nb, na places along A, nb along B, then for every pair a table: r2 step, count, u and du/d(r2)
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
typedef double D; static int na,nb,N; static D mA,mB,IA,IB,sa[8],sb[8],h,*tu,*tg;
static unsigned long long s[4]; static inline unsigned long long rl(unsigned long long x,int k){return (x<<k)|(x>>(64-k));}
static inline D rnd(void){unsigned long long r=rl(s[1]*5,7)*9,t=s[1]<<17; s[2]^=s[0]; s[3]^=s[1]; s[1]^=s[2]; s[0]^=s[3]; s[2]^=t; s[3]=rl(s[3],45); return ((r>>11)+0.5)*0x1.0p-53;}
static D gauss(void){return sqrt(-2*log(rnd()))*cos(6.283185307179586*rnd());}
static D pull(const D*R,const D*e,const D*f,D*F,D*ga,D*gb){ // R = middle of B less middle of A; F on B; g = sum of s F on each
  D u=0; for(int k=0;k<3;k++)F[k]=ga[k]=gb[k]=0;
  for(int i=0;i<na;i++)for(int j=0;j<nb;j++){D d[3],q=0;for(int k=0;k<3;k++){d[k]=R[k]+sb[j]*f[k]-sa[i]*e[k];q+=d[k]*d[k];} D x=q/h;int c=(int)x;if(c>=N-1)continue;x-=c;const D*U=tu+(size_t)(i*nb+j)*N,*G=tg+(size_t)(i*nb+j)*N;
    D y0=U[c],y1=U[c+1],m0=G[c]*h,m1=G[c+1]*h,a=2*(y0-y1)+m0+m1,b=3*(y1-y0)-2*m0-m1; u+=((a*x+b)*x+m0)*x+y0; D g=((3*a*x+2*b)*x+m0)/h; for(int k=0;k<3;k++){D w=-2*g*d[k];F[k]+=w;gb[k]+=sb[j]*w;ga[k]-=sa[i]*w;}}
  return u;}
static inline void turnkick(D*w,const D*e,const D*g,D I,D t){if(I<=0)return;D p=0;for(int k=0;k<3;k++)p+=g[k]*e[k];for(int k=0;k<3;k++)w[k]+=t*100.0*(g[k]-p*e[k])/I;}
static inline void turn(D*e,D*w,D I,D t){if(I<=0)return;D o=0;for(int k=0;k<3;k++)o+=w[k]*w[k];o=sqrt(o);if(o<1e-12)return;D c=cos(o*t),q=sin(o*t);for(int k=0;k<3;k++){D x=e[k],y=w[k];e[k]=x*c+y/o*q;w[k]=y*c-x*o*q;}D n=0,p=0;for(int k=0;k<3;k++)n+=e[k]*e[k];n=1/sqrt(n);for(int k=0;k<3;k++)e[k]*=n;for(int k=0;k<3;k++)p+=w[k]*e[k];for(int k=0;k<3;k++)w[k]-=p*e[k];}
static void unit(D*e){D z=2*rnd()-1,p=6.283185307179586*rnd(),q=sqrt(1-z*z);e[0]=q*cos(p);e[1]=q*sin(p);e[2]=z;}
static D swing(D*e,D*w,D I,D kT){if(I<=0){w[0]=w[1]=w[2]=0;return 0;}D a[3],p=0,q=0;for(int k=0;k<3;k++)a[k]=gauss()*sqrt(100*kT/I),p+=a[k]*e[k];for(int k=0;k<3;k++)w[k]=a[k]-p*e[k],q+=w[k]*w[k];return 0.5*I*q/100/kT;}
int main(int c,char**v){FILE*f=fopen(v[1],"r");D la,lb;if(fscanf(f,"%lf %lf %lf %lf %d %d",&mA,&mB,&la,&lb,&na,&nb)!=6)return 1;for(int i=0;i<na;i++)if(fscanf(f,"%lf",sa+i)!=1)return 1;for(int i=0;i<nb;i++)if(fscanf(f,"%lf",sb+i)!=1)return 1;if(fscanf(f,"%lf %d",&h,&N)!=2)return 1;tu=malloc(sizeof(D)*na*nb*N);tg=malloc(sizeof(D)*na*nb*N);for(int i=0;i<na*nb*N;i++)if(fscanf(f,"%lf %lf",tu+i,tg+i)!=2)return 1;fclose(f);
  D T=atof(v[2]),kT=0.0083144626*T,dt0=atof(v[5]);long n=atol(v[3]);unsigned long long z=strtoull(v[4],0,10);for(int i=0;i<4;i++){z+=0x9E3779B97F4A7C15ULL;unsigned long long q=z;q=(q^(q>>30))*0xBF58476D1CE4E5B9ULL;q=(q^(q>>27))*0x94D049BB133111EBULL;s[i]=q^(q>>31);}
  IA=la>0?mA/4*la*la:0;IB=lb>0?mB/4*lb*lb:0;D mu=mA*mB/(mA+mB),S2=0,Q2=0,S1=0,Q1=0,E2=0,worst=0,mis=0;long lost=0;D P1[32]={0},P2[32]={0};D o1=rnd(),o2=rnd();D R0=sqrt(h*(N-2))-1.5;if(R0>14)R0=14;
  for(long q=0;q<n;q++){D u1=fmod(o1+q*0.7548776662466927,1.0),u2=fmod(o2+q*0.5698402909980532,1.0),lo=0,hi=40,x;for(int k=0;k<48;k++){x=0.5*(lo+hi);if(1-exp(-x)*(1+x*(1+x*(0.5+x/6)))<u1)lo=x;else hi=x;}D wt=6/(x*x),vr=sqrt(2*100*kT*x/mu);D bm=x<0.3?13.0:(x<1?11.0:9.5),bi=x<0.3?7.5:(x<1?6.5:(x<3?5.6:5.0)),b;const D in=0.8;if(u2<in){b=bi*sqrt(u2/in);wt*=bi*bi/(bm*bm)/in;}else{b=sqrt(bi*bi+(bm*bm-bi*bi)*(u2-in)/(1-in));wt*=(bm*bm-bi*bi)/(bm*bm)/(1-in);}D R[3]={b,0,-sqrt(R0*R0-b*b)},V[3]={0,0,vr},e[3],g[3],w[3],y[3];unit(e);unit(g);D ei=swing(e,w,IA,kT)+swing(g,y,IB,kT);
    D F[3],ga[3],gb[3],u=pull(R,e,g,F,ga,gb),E0=u/kT+x+ei;D dt=dt0/sqrt(1+x/2);long st=0;
    while(1){for(int k=0;k<3;k++)V[k]+=0.5*dt*100*F[k]/mu;turnkick(w,e,ga,IA,0.5*dt);turnkick(y,g,gb,IB,0.5*dt);for(int k=0;k<3;k++)R[k]+=dt*V[k];turn(e,w,IA,dt);turn(g,y,IB,dt);u=pull(R,e,g,F,ga,gb);for(int k=0;k<3;k++)V[k]+=0.5*dt*100*F[k]/mu;turnkick(w,e,ga,IA,0.5*dt);turnkick(y,g,gb,IB,0.5*dt);D r2=0,rv=0;for(int k=0;k<3;k++)r2+=R[k]*R[k],rv+=R[k]*V[k];st++;if((r2>R0*R0&&rv>0)||st>400000)break;}
    if(st>400000){lost++;continue;}
    D v2=0,er=0;for(int k=0;k<3;k++)v2+=V[k]*V[k],er+=0.5*(IA*w[k]*w[k]+IB*y[k]*y[k])/100/kT;D x1=0.5*mu*v2/100/kT,E1=u/kT+x1+er,co=V[2]/sqrt(v2),de=x1-x;D er_=fabs(E1-E0);mis+=er_;if(er_>worst)worst=er_;
    D W=x*x1*(1-co*co)+de*de/3,area=3.141592653589793*bm*bm,a2=wt*W*area/4;S2+=a2;Q2+=a2*a2;D a1=wt*(x-sqrt(x*x1)*co)*area/2;S1+=a1;Q1+=a1*a1;E2+=wt*de*de*area;P2[q*32/n]+=a2;P1[q*32/n]+=a1;}
  S2/=n;S1/=n;Q1=Q2=0;for(int i=0;i<32;i++){D d=P2[i]*32/n-S2;Q2+=d*d;d=P1[i]*32/n-S1;Q1+=d*d;}Q2=sqrt(Q2/32/31);Q1=sqrt(Q1/32/31);
  D eta=5.0/16*sqrt(3.141592653589793*2*mu*1.66053907e-27*1.380649e-23*T)/(S2*1e-20)*1e6;printf("%s %g K: %ld flights, viscosity square %.4f +- %.4f A2 (over pi %.4f), diffusion square %.4f +- %.4f (over pi %.4f), viscosity %.3f +- %.3f uPa s, energy kept to %.2g kT in the mean, %.2g at worst, %ld lost\n",v[1],T,n,S2,Q2,S2/3.141592653589793,S1,Q1,S1/3.141592653589793,eta,eta*Q2/S2,mis/n,worst,lost);return 0;}
