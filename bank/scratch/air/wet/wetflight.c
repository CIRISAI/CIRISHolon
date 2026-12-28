// Classical flights of a stiff water past a stiff straight molecule or an atom: the diffusion square with the turnings let go.
// usage: wetflight LAW.txt KELVIN FLIGHTS SEED DT_PS
// LAW.txt: massW massB IBturn(0: an atom) ; Ix Iy Iz of the water about its own axes x (H to H), y (normal), z (bisector) ; nw, nb ; nw places in the water's frame from its middle of mass ;
//          nb places along B ; 3 charges: q x y z ; coefficients of the field's own pull (E.E and (E.u)^2) ; r2 step, count ; for every pair u and du/d(r2)
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
typedef double D; static int nw,nb,N; static D mA,mB,IB,I[3],sw[16][3],sb[8],cq[3],cp[3][3],fi,fu,h,*tu,*tg;
static unsigned long long s[4]; static inline unsigned long long rl(unsigned long long x,int k){return (x<<k)|(x>>(64-k));}
static inline D rnd(void){unsigned long long r=rl(s[1]*5,7)*9,t=s[1]<<17; s[2]^=s[0]; s[3]^=s[1]; s[1]^=s[2]; s[0]^=s[3]; s[2]^=t; s[3]=rl(s[3],45); return ((r>>11)+0.5)*0x1.0p-53;}
static D gauss(void){return sqrt(-2*log(rnd()))*cos(6.283185307179586*rnd());}
static void cross(const D*a,const D*b,D*c){c[0]=a[1]*b[2]-a[2]*b[1];c[1]=a[2]*b[0]-a[0]*b[2];c[2]=a[0]*b[1]-a[1]*b[0];}
// R = middle of B less the water's middle of mass; M = the water's axes as columns; F the push on B, tw the water's turning push, gb = sum of s F on B
static D pull(const D*R,const D M[3][3],const D*f,D*F,D*tw,D*gb){
  D u=0,FW[3]={0,0,0}; for(int k=0;k<3;k++)F[k]=tw[k]=gb[k]=0;
  for(int i=0;i<nw;i++){D p[3],w3[3]={0,0,0};for(int k=0;k<3;k++)p[k]=M[k][0]*sw[i][0]+M[k][1]*sw[i][1]+M[k][2]*sw[i][2];
    for(int j=0;j<nb;j++){D d[3],q=0;for(int k=0;k<3;k++){d[k]=R[k]+sb[j]*f[k]-p[k];q+=d[k]*d[k];} D x=q/h;int c=(int)x;if(c>=N-1)continue;x-=c;const D*U=tu+(size_t)(i*nb+j)*N,*G=tg+(size_t)(i*nb+j)*N;
      D y0=U[c],y1=U[c+1],m0=G[c]*h,m1=G[c+1]*h,a=2*(y0-y1)+m0+m1,b=3*(y1-y0)-2*m0-m1; u+=((a*x+b)*x+m0)*x+y0; D g=((3*a*x+2*b)*x+m0)/h; for(int k=0;k<3;k++){D w=-2*g*d[k];F[k]+=w;gb[k]+=sb[j]*w;w3[k]-=w;}}
    D t[3];cross(p,w3,t);for(int k=0;k<3;k++)tw[k]+=t[k];}
  // the field of the three charges at B's middle, softened, and its pull on B: -fi E.E - fu (E.f)^2
  if(fi!=0||fu!=0){D E[3]={0,0,0},J[3][3][3],p[3][3];
    for(int c=0;c<3;c++){D d[3],r2=0;for(int k=0;k<3;k++){p[c][k]=M[k][0]*cp[c][0]+M[k][1]*cp[c][1]+M[k][2]*cp[c][2];d[k]=R[k]-p[c][k];r2+=d[k]*d[k];}
      D r=sqrt(r2),v=r/1.6,v3=v*v*v,ex=exp(-v3),g=(1-ex)/(r2*r),dg=(ex*3*v*v/1.6)/(r2*r)-3*(1-ex)/(r2*r2); for(int k=0;k<3;k++){E[k]+=10*cq[c]*g*d[k];for(int l=0;l<3;l++)J[c][k][l]=10*cq[c]*((k==l)*g+dg*d[k]*d[l]/r);}}
    D Ef=0,E2=0;for(int k=0;k<3;k++)Ef+=E[k]*f[k],E2+=E[k]*E[k]; u+=-fi*E2-fu*Ef*Ef;
    for(int c=0;c<3;c++){D w[3];for(int l=0;l<3;l++){w[l]=0;for(int k=0;k<3;k++)w[l]+=(2*fi*E[k]+2*fu*Ef*f[k])*J[c][k][l];} for(int l=0;l<3;l++)F[l]+=w[l]; D m[3]={-w[0],-w[1],-w[2]},t[3];cross(p[c],m,t);for(int k=0;k<3;k++)tw[k]+=t[k];}
    for(int k=0;k<3;k++)gb[k]+=2*fu*Ef*E[k];}  // B's direction feels the field: minus du/df
  return u;}
static inline void turnkick(D*w,const D*e,const D*g,D t){if(IB<=0)return;D p=0;for(int k=0;k<3;k++)p+=g[k]*e[k];for(int k=0;k<3;k++)w[k]+=t*100.0*(g[k]-p*e[k])/IB;}
static inline void turn(D*e,D*w,D t){if(IB<=0)return;D o=0;for(int k=0;k<3;k++)o+=w[k]*w[k];o=sqrt(o);if(o<1e-12)return;D c=cos(o*t),q=sin(o*t);for(int k=0;k<3;k++){D x=e[k],y=w[k];e[k]=x*c+y/o*q;w[k]=y*c-x*o*q;}D n=0,p=0;for(int k=0;k<3;k++)n+=e[k]*e[k];n=1/sqrt(n);for(int k=0;k<3;k++)e[k]*=n;for(int k=0;k<3;k++)p+=w[k]*e[k];for(int k=0;k<3;k++)w[k]-=p*e[k];}
static void unit(D*e){D z=2*rnd()-1,p=6.283185307179586*rnd(),q=sqrt(1-z*z);e[0]=q*cos(p);e[1]=q*sin(p);e[2]=z;}
static void spin(D M[3][3],D*P,int k,D t){ // the water turns about its own axis k for a time t: P its turning in its own frame (u A2/ps)
  int a=(k+1)%3,b=(k+2)%3;D o=t*P[k]/I[k],c=cos(o),q=sin(o),x=P[a],y=P[b];P[a]=c*x+q*y;P[b]=c*y-q*x;for(int i=0;i<3;i++){D v=M[i][a],w=M[i][b];M[i][a]=c*v+q*w;M[i][b]=c*w-q*v;}}
int main(int c,char**v){FILE*f=fopen(v[1],"r");if(fscanf(f,"%lf %lf %lf",&mA,&mB,&IB)!=3||fscanf(f,"%lf %lf %lf",I,I+1,I+2)!=3||fscanf(f,"%d %d",&nw,&nb)!=2)return 1;for(int i=0;i<nw;i++)if(fscanf(f,"%lf %lf %lf",sw[i],sw[i]+1,sw[i]+2)!=3)return 1;for(int i=0;i<nb;i++)if(fscanf(f,"%lf",sb+i)!=1)return 1;
  for(int i=0;i<3;i++)if(fscanf(f,"%lf %lf %lf %lf",cq+i,cp[i],cp[i]+1,cp[i]+2)!=4)return 1;if(fscanf(f,"%lf %lf",&fi,&fu)!=2||fscanf(f,"%lf %d",&h,&N)!=2)return 1;tu=malloc(sizeof(D)*nw*nb*N);tg=malloc(sizeof(D)*nw*nb*N);for(int i=0;i<nw*nb*N;i++)if(fscanf(f,"%lf %lf",tu+i,tg+i)!=2)return 1;fclose(f);
  D T=atof(v[2]),kT=0.0083144626*T,dt0=atof(v[5]);long n=atol(v[3]);unsigned long long z=strtoull(v[4],0,10);for(int i=0;i<4;i++){z+=0x9E3779B97F4A7C15ULL;unsigned long long q=z;q=(q^(q>>30))*0xBF58476D1CE4E5B9ULL;q=(q^(q>>27))*0x94D049BB133111EBULL;s[i]=q^(q>>31);}
  D mu=mA*mB/(mA+mB),S1=0,Q1=0,E2=0,worst=0,mis=0,deep=0,W1=0;long lost=0;D P1[32]={0};D o1=rnd(),o2=rnd();D R0=sqrt(h*(N-2))-2.0;if(R0>14)R0=14;
  if(n==0){D R[3]={0.3,-0.2,4.0},M[3][3]={{1,0,0},{0,1,0},{0,0,1}},g[3],F[3],tw[3],gb[3],P[3]={0.3,0.5,-0.2};unit(g);spin(M,P,0,1.1);spin(M,P,1,0.7);spin(M,P,2,0.4);D u0=pull(R,M,g,F,tw,gb),e=1e-5;(void)u0;for(int k=0;k<3;k++){D A[3]={0},B[3]={0},x[3];R[k]+=e;D up=pull(R,M,g,A,B,x);R[k]-=2*e;D um=pull(R,M,g,A,B,x);R[k]+=e;printf("push %d: %.7f by hand %.7f\n",k,F[k],-(up-um)/2/e);}
    for(int k=0;k<3;k++){D X[2],a[3],b[3],x[3];for(int m=0;m<2;m++){D q=(m?-1:1)*e,K[3][3];int i=(k+1)%3,j=(k+2)%3;for(int l=0;l<3;l++){K[k][l]=M[k][l];K[i][l]=cos(q)*M[i][l]-sin(q)*M[j][l];K[j][l]=sin(q)*M[i][l]+cos(q)*M[j][l];}X[m]=pull(R,K,g,a,b,x);}printf("turning push %d: %.7f by hand %.7f\n",k,tw[k],-(X[0]-X[1])/2/e);}
    D t[3];cross(g,gb,t);for(int k=0;k<3;k++){D X[2],a[3],b[3],x[3];for(int m=0;m<2;m++){D q=(m?-1:1)*e,K[3];int i=(k+1)%3,j=(k+2)%3;K[k]=g[k];K[i]=cos(q)*g[i]-sin(q)*g[j];K[j]=sin(q)*g[i]+cos(q)*g[j];X[m]=pull(R,M,K,a,b,x);}printf("turning push of B %d: %.7f by hand %.7f\n",k,t[k],-(X[0]-X[1])/2/e);}return 0;}
  for(long q=0;q<n;q++){D u1=fmod(o1+q*0.7548776662466927,1.0),u2=fmod(o2+q*0.5698402909980532,1.0),lo=0,hi=40,x;for(int k=0;k<48;k++){x=0.5*(lo+hi);if(1-exp(-x)*(1+x*(1+x*(0.5+x/6)))<u1)lo=x;else hi=x;}D wt=6/(x*x),vr=sqrt(2*100*kT*x/mu);D bm=x<0.3?13.0:(x<1?11.0:9.5),bi=x<0.3?7.5:(x<1?6.5:(x<3?5.6:5.0)),b;const D in=0.8;if(u2<in){b=bi*sqrt(u2/in);wt*=bi*bi/(bm*bm)/in;}else{b=sqrt(bi*bi+(bm*bm-bi*bi)*(u2-in)/(1-in));wt*=(bm*bm-bi*bi)/(bm*bm)/(1-in);}
    D R[3]={b,0,-sqrt(R0*R0-b*b)},V[3]={0,0,vr},g[3],y[3]={0,0,0},M[3][3],P[3],ei=0,K[3];unit(g);{D a[3],t[3],r=0;unit(K);unit(a);for(int k=0;k<3;k++)r+=a[k]*K[k];D nn=0;for(int k=0;k<3;k++){a[k]-=r*K[k];nn+=a[k]*a[k];}nn=1/sqrt(nn);for(int k=0;k<3;k++)a[k]*=nn;cross(K,a,t);for(int k=0;k<3;k++){M[k][0]=a[k];M[k][1]=t[k];M[k][2]=K[k];}}
    for(int k=0;k<3;k++){P[k]=gauss()*sqrt(100*kT*I[k]);ei+=0.5*P[k]*P[k]/I[k]/100/kT;} if(IB>0){D a[3],p=0,qq=0;for(int k=0;k<3;k++)a[k]=gauss()*sqrt(100*kT/IB),p+=a[k]*g[k];for(int k=0;k<3;k++)y[k]=a[k]-p*g[k],qq+=y[k]*y[k];ei+=0.5*IB*qq/100/kT;}
    D F[3],tw[3],gb[3],u=pull(R,M,g,F,tw,gb),E0=u/kT+x+ei;D dt=dt0/sqrt(1+x/2);long st=0;
    while(1){for(int k=0;k<3;k++)V[k]+=0.5*dt*100*F[k]/mu;for(int k=0;k<3;k++)P[k]+=0.5*dt*100*(M[0][k]*tw[0]+M[1][k]*tw[1]+M[2][k]*tw[2]);turnkick(y,g,gb,0.5*dt);
      for(int k=0;k<3;k++)R[k]+=dt*V[k];spin(M,P,0,0.5*dt);spin(M,P,1,0.5*dt);spin(M,P,2,dt);spin(M,P,1,0.5*dt);spin(M,P,0,0.5*dt);turn(g,y,dt);
      u=pull(R,M,g,F,tw,gb);if(u<deep)deep=u;for(int k=0;k<3;k++)V[k]+=0.5*dt*100*F[k]/mu;for(int k=0;k<3;k++)P[k]+=0.5*dt*100*(M[0][k]*tw[0]+M[1][k]*tw[1]+M[2][k]*tw[2]);turnkick(y,g,gb,0.5*dt);
      D r2=0,rv=0;for(int k=0;k<3;k++)r2+=R[k]*R[k],rv+=R[k]*V[k];st++;if((r2>R0*R0&&rv>0)||st>800000)break;}
    if(st>800000){lost++;continue;}
    D v2=0,er=0;for(int k=0;k<3;k++)v2+=V[k]*V[k],er+=0.5*(P[k]*P[k]/I[k]+IB*y[k]*y[k])/100/kT;D x1=0.5*mu*v2/100/kT,E1=u/kT+x1+er,co=V[2]/sqrt(v2),de=x1-x;D er_=fabs(E1-E0);mis+=er_;if(er_>worst)worst=er_;
    D area=3.141592653589793*bm*bm,a1=wt*(x-sqrt(x*x1)*co)*area/2;S1+=a1;E2+=wt*de*de*area;W1+=wt*de*area/2;P1[q*32/n]+=a1;}
  S1/=n;for(int i=0;i<32;i++){D d=P1[i]*32/n-S1;Q1+=d*d;}Q1=sqrt(Q1/32/31);
  D nd=101325/(1.380649e-23*T),dif=3*3.141592653589793/(8*nd*S1*1e-20)*sqrt(1.380649e-23*T/(2*3.141592653589793*mu*1.66053907e-27))*1e4;
  printf("%s %g K: %ld flights, diffusion square %.4f +- %.4f A2 (over pi %.4f), at 1 atm %.5f +- %.5f cm2/s, energy kept to %.2g kT in the mean, %.2g at worst, %ld lost, deepest %.2f kJ/mol\n",v[1],T,n,S1,Q1,S1/3.141592653589793,dif,dif*Q1/S1,mis/n,worst,lost,deep);return 0;}
