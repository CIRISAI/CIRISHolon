#include <stdio.h>
#include <string.h>
// all C(32,16) sixteen-word subsets of the 32 five-bit words
static int T[32],Y[32],COL[32],cls[32],neg[32],ncls; static long long Y3[32];
static int tgt[32],tgtn[32];
static long n_all,n_gen,n_conj,n_an,n_anch,n_anch_dbl,n_anch_other,n_an_dbl, n_ch, n_q0, n_anch_q0;
static int cnt[32]; static int Q[32];
static void rec(int i,int k,long sy,long long sy3,long sd,long sc,long sq){
  if(k==0){
    n_all++;
    int an=(sy==0&&sy3==0&&sd==0&&sc==0);
    int ch=0; for(int c=0;c<ncls;c++) if(cnt[c]!=cnt[neg[c]]){ch=1;break;}
    int gen=!memcmp(cnt,tgt,sizeof(int)*ncls), conj=!memcmp(cnt,tgtn,sizeof(int)*ncls);
    n_gen+=gen;n_conj+=conj;n_an+=an;n_ch+=ch;n_anch+=an&&ch;n_anch_other+=an&&ch&&!gen&&!conj; n_q0+=(sq==0); n_anch_q0+=(an&&ch&&sq==0);
    return;}
  if(32-i<k) return;
  // take i
  cnt[cls[i]]++; rec(i+1,k-1,sy+Y[i],sy3+Y3[i],sd+(T[i]?Y[i]:0),sc+(COL[i]?Y[i]:0),sq+Q[i]); cnt[cls[i]]--;
  rec(i+1,k,sy,sy3,sd,sc,sq);
}
int main(){
  int ct[32],cy[32]; ncls=0;
  for(int w=0;w<32;w++){int s[5];for(int j=0;j<5;j++)s[j]=((w>>j)&1)?1:-1; int ss=s[0]+s[1]+s[2];
    T[w]=s[3]-s[4]; Y[w]=3*s[3]+3*s[4]+2*ss; Y3[w]=(long long)Y[w]*Y[w]*Y[w]; COL[w]=(ss!=3&&ss!=-3); Q[w]=3*s[3]+ss;
    int c=-1; for(int j=0;j<ncls;j++) if(ct[j]==T[w]&&cy[j]==Y[w]) c=j; if(c<0){c=ncls;ct[c]=T[w];cy[c]=Y[w];ncls++;} cls[w]=c;}
  for(int c=0;c<ncls;c++){neg[c]=-1; for(int j=0;j<ncls;j++) if(ct[j]==-ct[c]&&cy[j]==-cy[c]) neg[c]=j;}
  printf("classes of (4T3,12Y) among the 32 words: %d\n",ncls);
  for(int w=0;w<32;w++){int par=__builtin_popcount(w)&1; /* even number of OFF bits <=> popcount odd (5 bits) */ if(par==1) tgt[cls[w]]++; else tgtn[cls[w]]++;}
  rec(0,16,0,0,0,0,0);
  printf("subsets %ld; generation multiset %ld; conjugate %ld; four anomaly sums zero %ld; chiral %ld; anomaly-free and chiral %ld; of those neither generation nor conjugate %ld; charge sum zero %ld; anomfree&chiral&chargesum0 %ld\n",n_all,n_gen,n_conj,n_an,n_ch,n_anch,n_anch_other,n_q0,n_anch_q0);
  return 0;}
