#include <stdio.h>
#include <stdlib.h>
#include <string.h>
static int st[16][4]; static int aff[32][16]; static int walkQ[16];
static int smc[16], smcn[16];
static int cmpi(const void*a,const void*b){return *(int*)a-*(int*)b;}
static int code(int t,int y){return (t+2)/2*25+(y+12);}
typedef struct {long n,gen,conj,an,an_ch,an_ch_inj,gen_wq,wq,inj,gen_inj,an_ch_wq,an_ch_other,an_ch_other_inj,gen_or_conj_inj,an_ch_dbl,an_ch_dbl_other;} T;
static void analyse(const int*s1,const int*s2,const int*s3,const int*w1,const int*w2,T*t){
  int c[16],cn[16],wid[16]; long sy=0,sy3=0,sd=0,sc=0; int wq=1;
  int cntp[40]={0},cntm[40]={0};
  for(int i=0;i<16;i++){int ss=s1[i]+s2[i]+s3[i]; int Q=3*w1[i]+ss,Tt=w1[i]-w2[i],Y=3*w1[i]+3*w2[i]+2*ss;
    c[i]=code(Tt,Y); cn[i]=code(-Tt,-Y); sy+=Y; sy3+=(long)Y*Y*Y; if(Tt)sd+=Y; if(ss!=3&&ss!=-3)sc+=Y; if(Q!=walkQ[i])wq=0;
    if(Tt>0)cntp[Y+12]++; if(Tt<0)cntm[Y+12]++;
    wid[i]=(s1[i]>0)+2*(s2[i]>0)+4*(s3[i]>0)+8*(w1[i]>0)+16*(w2[i]>0);}
  qsort(c,16,sizeof(int),cmpi);qsort(cn,16,sizeof(int),cmpi);qsort(wid,16,sizeof(int),cmpi);
  int gen=!memcmp(c,smc,sizeof c), conj=!memcmp(c,smcn,sizeof c), ch=memcmp(c,cn,sizeof c)!=0;
  int inj=1; for(int i=0;i<15;i++) if(wid[i]==wid[i+1]) inj=0;
  int an=(sy==0&&sy3==0&&sd==0&&sc==0);
  int dbl=1; for(int i=0;i<40;i++) if(cntp[i]!=cntm[i]) dbl=0;
  t->n++; t->gen+=gen; t->conj+=conj; t->an+=an; t->an_ch+=an&&ch; t->an_ch_inj+=an&&ch&&inj; t->gen_wq+=gen&&wq; t->wq+=wq; t->inj+=inj; t->gen_inj+=gen&&inj;
  t->an_ch_wq+=an&&ch&&wq; t->an_ch_other+=an&&ch&&!gen&&!conj; t->an_ch_other_inj+=an&&ch&&!gen&&!conj&&inj; t->gen_or_conj_inj+=(gen||conj)&&inj; t->an_ch_dbl+=an&&ch&&dbl; t->an_ch_dbl_other+=an&&ch&&dbl&&!gen&&!conj;
}
static void pr(const char*name,T*t){printf("%s: n=%ld gen=%ld conj=%ld gen&inj=%ld gen&walkQ=%ld walkQ=%ld inj=%ld anomfree=%ld anomfree&chiral=%ld (..&inj=%ld, ..&walkQ=%ld, ..&doublets_paired=%ld) anomfree&chiral&not(gen|conj)=%ld (&inj=%ld, &doublets_paired=%ld)\n",name,t->n,t->gen,t->conj,t->gen_inj,t->gen_wq,t->wq,t->inj,t->an,t->an_ch,t->an_ch_inj,t->an_ch_wq,t->an_ch_dbl,t->an_ch_other,t->an_ch_other_inj,t->an_ch_dbl_other);}
int main(){
  for(int i=0;i<16;i++){st[i][0]=i&1;st[i][1]=(i>>1)&1;st[i][2]=(i>>2)&1;st[i][3]=(i>>3)&1; walkQ[i]=6*st[i][3]+2*(st[i][0]+st[i][1]+st[i][2])-6;}
  for(int a=0;a<32;a++)for(int i=0;i<16;i++){int v=(a>>4)&1;for(int j=0;j<4;j++)v^=((a>>j)&1)&st[i][j];aff[a][i]=v?1:-1;}
  int g[16][2]={{2,2},{2,2},{2,2},{-2,2},{-2,2},{-2,2},{0,-8},{0,-8},{0,-8},{0,4},{0,4},{0,4},{2,-6},{-2,-6},{0,12},{0,0}};
  for(int i=0;i<16;i++){smc[i]=code(g[i][0],g[i][1]);smcn[i]=code(-g[i][0],-g[i][1]);}
  qsort(smc,16,sizeof(int),cmpi);qsort(smcn,16,sizeof(int),cmpi);
  // K2: affine class
  T t; memset(&t,0,sizeof t);
  for(int a=0;a<32;a++)for(int b=0;b<32;b++)for(int c=0;c<32;c++)for(int d=0;d<32;d++)for(int e=0;e<32;e++) analyse(aff[a],aff[b],aff[c],aff[d],aff[e],&t);
  pr("K2 affine 2^25",&t);
  // K1: 96 identifications x 65536 w2
  int perms[6][3]={{0,1,2},{0,2,1},{1,0,2},{1,2,0},{2,0,1},{2,1,0}};
  T k1; memset(&k1,0,sizeof k1); int per_gen_min=1<<30,per_gen_max=0, idents_wq=0;
  for(int p=0;p<6;p++)for(int fl=0;fl<8;fl++)for(int nb=0;nb<2;nb++){
    int s[3][16],w1[16],w2[16]; for(int i=0;i<16;i++){for(int j=0;j<3;j++)s[j][i]=(st[i][perms[p][j]]^((fl>>j)&1))?1:-1; w1[i]=(st[i][3]^nb)?1:-1;}
    T o; memset(&o,0,sizeof o);
    for(int f=0;f<65536;f++){for(int i=0;i<16;i++)w2[i]=((f>>i)&1)?1:-1; analyse(s[0],s[1],s[2],w1,w2,&o);}
    if(o.gen<per_gen_min)per_gen_min=o.gen; if(o.gen>per_gen_max)per_gen_max=o.gen; if(o.wq)idents_wq++;
    k1.n+=o.n;k1.gen+=o.gen;k1.conj+=o.conj;k1.an+=o.an;k1.an_ch+=o.an_ch;k1.gen_wq+=o.gen_wq;k1.wq+=o.wq;k1.inj+=o.inj;k1.gen_inj+=o.gen_inj;k1.an_ch_wq+=o.an_ch_wq;k1.an_ch_other+=o.an_ch_other;k1.an_ch_inj+=o.an_ch_inj;k1.an_ch_other_inj+=o.an_ch_other_inj;k1.an_ch_dbl+=o.an_ch_dbl;k1.an_ch_dbl_other+=o.an_ch_dbl_other;
  }
  pr("K1 96 idents x 2^16",&k1); printf("  per ident gen count min %d max %d; idents meeting walkQ: %d\n",per_gen_min,per_gen_max,idents_wq);
  return 0;}
