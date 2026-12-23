// 토끼 술래잡기의 3D 스프라이트 렌더러(거리 함수 레이마칭). 사용: bunny 출력.rgba 크기 bunny 동작 털색 기울기 회전 귀 앞머리
// 동작: 0 보통, 1 눈 감기, 2 기쁨, 3 놀람, 4 뛰기. 털색: 1 갈색, 2 회색, 3 엄마, 4 초콜릿색. 귀 1이면 한쪽이 접힌다
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
typedef struct{float x,y,z;}V;
#define PI 3.14159265f
static inline V v(float x,float y,float z){V a={x,y,z};return a;}
static inline V ad(V a,V b){return v(a.x+b.x,a.y+b.y,a.z+b.z);} static inline V su(V a,V b){return v(a.x-b.x,a.y-b.y,a.z-b.z);}
static inline V mu(V a,float k){return v(a.x*k,a.y*k,a.z*k);} static inline V mm(V a,V b){return v(a.x*b.x,a.y*b.y,a.z*b.z);}
static inline float dt(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;} static inline float ln(V a){return sqrtf(dt(a,a));} static inline V nm(V a){return mu(a,1/ln(a));}
static inline float cl(float x,float a,float b){return x<a?a:x>b?b:x;} static inline float ss(float a,float b,float x){x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x);}
static inline V mx(V a,V b,float t){return ad(mu(a,1-t),mu(b,t));}
static inline float sm(float a,float b,float k){float h=fmaxf(k-fabsf(a-b),0)/k;return fminf(a,b)-h*h*k*.25f;}
static float ell(V p,V c,V r){p=su(p,c);V q=v(p.x/r.x,p.y/r.y,p.z/r.z),s=v(q.x/r.x,q.y/r.y,q.z/r.z);float a=ln(q),b=ln(s);return b<1e-6f?-r.y:a*(a-1)/b;}
static float con(V p,V a,V b,float r0,float r1){V pa=su(p,a),ba=su(b,a);float h=cl(dt(pa,ba)/dt(ba,ba),0,1);return (ln(su(pa,mu(ba,h)))-(r0+(r1-r0)*h))*.95f;}
static V rx(V p,float a){float c=cosf(a),s=sinf(a);return v(p.x,p.y*c-p.z*s,p.y*s+p.z*c);} static V ry(V p,float a){float c=cosf(a),s=sinf(a);return v(p.x*c+p.z*s,p.y,-p.x*s+p.z*c);} static V rz(V p,float a){float c=cosf(a),s=sinf(a);return v(p.x*c-p.y*s,p.x*s+p.y*c,p.z);}

enum{BUNNY,SHROOM,CATER,HOLE};
enum{FUR,EARIN,EYE,NOSE,BELLY,CAP,DOT,STEM,GREEN,GREEN2,FEEL,DIRT,DARK,SCARF,PETAL,PISTIL};
static int kind,pose,col,dir,ear,tuft;static const V HC={0,.06f,.05f};static float ph;
// 토끼 동작: 0 보통, 1 눈 감기, 2 기쁨, 3 놀람, 4 뛰기
static float map(V p,int*m){float d=9,x;int M=0;
  #define PUT(e,k) {x=e;if(x<d){d=x;M=k;}}
  if(kind==BUNNY){int hop=pose==4,lop=ear==1;      // 머리가 크고 몸이 작은 토끼. ear 0 짧고 둥근 귀, 1 늘어진 귀
    V h=su(p,HC);h=v(h.x,h.y,h.z);
    float head=ell(h,v(0,0,0),v(.735f,.575f,.56f));head=sm(head,ell(h,v(-.36f,-.17f,.12f),v(.33f,.29f,.36f)),.16f);head=sm(head,ell(h,v(.36f,-.17f,.12f),v(.33f,.29f,.36f)),.16f);
    float body=ell(p,v(0,-.60f,-.02f),v(.46f,.33f,.40f));float fur=sm(head,body,.07f);
    for(int s=-1;s<=1;s+=2){V A,B;float R0,R1;
      {float o=hop?.16f:0;A=v(s*.30f,.42f,-.04f);B=v(s*(.39f+o),.86f-o*.5f,-.08f);R0=.165f;R1=.185f;if(lop&&s>0){B=v(.45f+o*.4f,.74f,-.02f);R1=.17f;}}
      V q=su(p,A),ba=su(B,A);float t=cl(dt(q,ba)/dt(ba,ba),0,1);V c=ad(A,mu(ba,t));float r=R0+(R1-R0)*ss(0,.8f,t);V e=su(p,c);
      float er=(ln(v(e.x,e.y,e.z*1.5f))-r)*.66f;
      if(lop&&s>0){V T=v(.70f,.43f,.16f);V q2=su(p,B),b2=su(T,B);float t2=cl(dt(q2,b2)/dt(b2,b2),0,1);V e2=su(p,ad(B,mu(b2,t2)));er=sm(er,(ln(v(e2.x,e2.y,e2.z*1.4f))-(.17f+.015f*t2))*.68f,.05f);}
      fur=sm(fur,er,.06f);
      if(!(lop&&s>0)&&t>.02f){float in=(ln(v(e.x,e.y,(e.z-.092f)*1.5f))-r*.58f)*.64f;PUT(in,EARIN)}
      fur=sm(fur,hop?ell(p,v(s*.40f,-.40f,.26f),v(.12f,.11f,.13f)):ell(p,v(s*.17f,-.53f,.36f),v(.095f,.085f,.085f)),.03f);
      fur=sm(fur,ell(p,v(s*.24f,-.84f,.22f),v(.15f,.10f,.17f)),.035f);
      if(pose==0||pose==3||pose==4)PUT(ell(h,v(s*.285f,-.05f,.505f),v(.066f,.09f,.048f)),EYE)
    }
    if(tuft){fur=sm(fur,ell(p,v(0,.62f,.16f),v(.15f,.085f,.12f)),.06f);fur=sm(fur,ell(p,v(.09f,.68f,.2f),v(.08f,.06f,.08f)),.05f);}
    if(col==3){V q=su(p,v(0,-.40f,.03f));float r=sqrtf(q.x*q.x+q.z*q.z)-.36f;PUT((sqrtf(r*r+q.y*q.y*.6f)-.10f)*.85f,SCARF)
      PUT(con(p,v(.15f,-.44f,.44f),v(.22f,-.68f,.45f),.075f,.1f),SCARF) PUT(ell(p,v(.13f,-.40f,.47f),v(.1f,.085f,.07f)),SCARF)
      V f=v(.44f,.50f,.30f);for(int i=0;i<5;i++){float w=i*1.2566f+.3f;PUT(ell(p,ad(f,v(.105f*cosf(w),.105f*sinf(w),0)),v(.085f,.085f,.05f)),PETAL)}PUT(ell(p,ad(f,v(0,0,.035f)),v(.055f,.055f,.04f)),PISTIL)}
    fur=sm(fur,ell(p,v(0,-.62f,-.44f),v(.17f,.16f,.15f)),.03f);
    PUT(fur,FUR)
    PUT(ell(h,v(0,-.105f,.575f),v(.046f,.032f,.03f)),NOSE)
  }else if(kind==SHROOM){
    float cap=ell(p,v(0,.12f,0),v(.80f,.62f,.80f));cap=-sm(-cap,(p.y-.02f),.10f);
    float st=sm(con(p,v(0,.05f,0),v(0,-.55f,0),.27f,.34f),ell(p,v(0,-.62f,0),v(.38f,.2f,.36f)),.1f);st=-sm(-st,p.y+.78f,.06f);
    PUT(cap,CAP) PUT(st,STEM)
    for(int s=-1;s<=1;s+=2)PUT(ell(p,v(s*.135f,-.28f,.30f),v(.04f,.058f,.035f)),EYE)
  }else if(kind==CATER){  // 두 칸을 차지하는 애벌레. dir 0 가로(오른쪽 머리), 1 세로(앞쪽 머리)
    static const float U[5]={-1.42f,-.80f,-.2f,.38f,1.02f};
    for(int i=0;i<5;i++){float u=U[i]*(1),r=i==4?.56f:i==0?.34f:.45f;V c=dir?v(0,-.62f+r,u*.98f):v(u,-.62f+r+(i==2?.05f:0),0);
      x=ell(p,c,i==4?v(r*1.04f,r,r):v(dir?r*1.06f:r*.92f,r,dir?r*.92f:r*1.06f));int k=i==4?GREEN:(i&1?GREEN:GREEN2);PUT(x,k)}
    V H=dir?v(0,-.06f,1.0f):v(1.02f,-.06f,0);V f=su(p,H);
    for(int s=-1;s<=1;s+=2){PUT(ell(f,v(s*.2f,.05f,.5f),v(.06f,.085f,.05f)),EYE)
      PUT(con(f,v(s*.2f,.45f,.05f),v(s*.32f,.8f,.05f),.035f,.03f),FEEL) PUT(ln(su(f,v(s*.32f,.82f,.05f)))-.085f,FEEL)}
  }else{
    float r=sqrtf(p.x*p.x+p.z*p.z),a=atan2f(p.z,p.x),R=.74f;float q=sqrtf((r-R)*(r-R)+(p.y*1.35f)*(p.y*1.35f))-.225f-.018f*sinf(a*9)-.012f*sinf(a*17+1);PUT(q*.7f,DIRT)
    PUT(fmaxf(fabsf(p.y+.06f)-.02f,r-.72f),DARK)
  }
  if(m)*m=M;return d;}
int main(int c,char**a){
  int S=atoi(a[2]);kind=!strcmp(a[3],"bunny")?BUNNY:!strcmp(a[3],"shroom")?SHROOM:!strcmp(a[3],"cater")?CATER:HOLE;
  pose=c>4?atoi(a[4]):0;col=c>5?atoi(a[5]):0;dir=kind==CATER?pose:0;
  float yaw=0,tilt=c>6?atof(a[6]):kind==HOLE?.9f:kind==CATER?.55f:.30f,H=kind==BUNNY?1.05f:kind==SHROOM?.98f:kind==CATER?1.75f:1.05f,cy=kind==BUNNY?.05f:kind==CATER?0:0;
  if(c>7)yaw=atof(a[7]);ear=c>8?atoi(a[8]):0;tuft=c>9?atoi(a[9]):0;
  int A=3;unsigned char*o=malloc(S*S*4);V L=nm(v(-.5f,.85f,.75f));
  #define MOD(p) ry(rx(p,tilt),-yaw)
  #pragma omp parallel for schedule(dynamic,4)
  for(int j=0;j<S;j++)for(int i=0;i<S;i++){V C=v(0,0,0);float al=0;
    for(int k=0;k<A*A;k++){float X=((i+(k%A+.5f)/A)/S*2-1)*H,Y=(1-(j+(k/A+.5f)/A)/S*2)*H+cy;V ro=MOD(v(X,Y,4)),rd=MOD(v(0,0,-1)),l=MOD(L);float t=1.4f;int hit=0,m=0;
      for(int n=0;n<170&&t<6.8f;n++){float d=map(ad(ro,mu(rd,t)),0);if(d<.0012f){hit=1;break;}t+=d*.85f;}
      if(!hit)continue;al+=1;V p=ad(ro,mu(rd,t));map(p,&m);float e=.002f;
      V n=nm(v(map(v(p.x+e,p.y,p.z),0)-map(v(p.x-e,p.y,p.z),0),map(v(p.x,p.y+e,p.z),0)-map(v(p.x,p.y-e,p.z),0),map(v(p.x,p.y,p.z+e),0)-map(v(p.x,p.y,p.z-e),0)));
      V col3=v(1,1,1);float gl=.08f,sh=14,sss=.45f;V ik=v(.07f,.035f,.03f);
      static const float F[4][3]={{.97f,.90f,.80f},{.80f,.45f,.22f},{.47f,.47f,.57f},{.30f,.155f,.10f}},B[4][3]={{1.f,.97f,.92f},{.98f,.82f,.62f},{.88f,.87f,.92f},{.93f,.76f,.60f}};
      if(m==FUR){int cc=col==3?0:col==4?3:col;col3=v(F[cc][0],F[cc][1],F[cc][2]);V bl=v(B[cc][0],B[cc][1],B[cc][2]);
        V h=su(p,HC);
        if(p.z<-.40f&&p.y<-.44f&&p.y>-.8f)col3=bl;
        if(p.z>.05f){float mz=sqrtf(h.x*h.x/.075f+(h.y+.20f)*(h.y+.20f)/.030f);col3=mx(col3,bl,ss(1.2f,.75f,mz)*(h.z>.2f));
          if(cc==1&&h.z>.2f&&h.y>-.1f){float bz=fabsf(h.x)/(.045f+.10f*ss(.55f,.1f,h.y));col3=mx(col3,bl,ss(1.15f,.85f,bz)*ss(.5f,.36f,h.y));}
          float be=sqrtf(p.x*p.x/.075f+(p.y+.66f)*(p.y+.66f)/.075f);if(h.y<-.52f)col3=mx(col3,bl,ss(1.1f,.8f,be));}
        if(h.z>.15f&&h.y>-.5f&&h.y<.3f){for(int s=-1;s<=1;s+=2){V q=su(h,v(s*.47f,-.20f,.42f));q.y*=1.25f;col3=mx(col3,v(1.f,.36f,.34f),cl(expf(-dt(q,q)/.0165f),0,.62f));}
          float w=.019f,ink=0,y;
          if(pose==1||pose==2)for(int s=-1;s<=1;s+=2){float q=h.x-s*.285f;y=h.y+(pose==1?.03f:.075f);if(pose==1?y<0:y>0)ink=fmaxf(ink,ss(w+.006f,w-.006f,fabsf(sqrtf(q*q+y*y)-.066f)));}
          if(pose==2||pose==4){y=h.y+.158f;float g=sqrtf(h.x*h.x/.0044f+y*y/.0066f);if(y<.0f)col3=mx(col3,v(.72f,.13f,.12f),ss(1.08f,.94f,g));}
          else if(pose==3){y=h.y+.195f;col3=mx(col3,v(.5f,.09f,.07f),ss(1.08f,.92f,sqrtf(h.x*h.x/.0013f+y*y/.0019f)));}
          else for(int s=-1;s<=1;s+=2){float q=h.x-s*.038f;y=h.y+.152f;if(y<0)ink=fmaxf(ink,ss(w*.7f+.006f,w*.7f-.006f,fabsf(sqrtf(q*q+y*y)-.038f)));}
          col3=mx(col3,ik,ink);}}
      else if(m==EARIN){col3=v(1.f,.60f,.55f);sss=.5f;}
      else if(m==EYE){col3=v(.035f,.026f,.028f);gl=.75f;sh=90;sss=0;}
      else if(m==NOSE){col3=v(.95f,.36f,.36f);gl=.4f;sh=30;}
      else if(m==CAP){col3=v(.90f,.16f,.11f);gl=.32f;sh=30;sss=.35f;
        static const float K[8][3]={{0,.62f,.35f},{-.42f,.38f,.5f},{.40f,.34f,.52f},{.02f,.22f,.8f},{-.72f,.12f,.2f},{.7f,.2f,.1f},{-.36f,.55f,-.2f},{.42f,.52f,-.25f}};
        static const float Kr[8]={.155f,.125f,.14f,.10f,.11f,.11f,.13f,.13f};
        for(int i2=0;i2<8;i2++){V q=su(nm(v(p.x/.8f,(p.y-.0f)/.72f,p.z/.8f)),nm(v(K[i2][0],K[i2][1],K[i2][2])));col3=mx(col3,v(1.f,.93f,.84f),ss(Kr[i2]*1.35f+.012f,Kr[i2]*1.35f-.012f,ln(q)));}
        if(p.y<.05f)col3=v(.97f,.80f,.66f);}
      else if(m==STEM){col3=v(1.f,.88f,.70f);if(p.z>.1f){for(int s=-1;s<=1;s+=2){V q=su(p,v(s*.235f,-.36f,.27f));col3=mx(col3,v(1.f,.45f,.36f),cl(expf(-dt(q,q)/.005f),0,.65f));}
          float y=p.y+.355f;if(y<0){float ink=ss(.021f,.010f,fabsf(sqrtf(p.x*p.x+y*y)-.045f));col3=mx(col3,ik,ink);}}}
      else if(m==GREEN||m==GREEN2){col3=m==GREEN?v(.55f,.78f,.20f):v(.80f,.86f,.28f);gl=.2f;sh=24;
        V f=su(p,dir?v(0,-.06f,1.0f):v(1.02f,-.06f,0));if(f.z>.2f&&ln(f)<.62f){for(int s=-1;s<=1;s+=2){V q=su(f,v(s*.33f,-.09f,.42f));col3=mx(col3,v(1.f,.45f,.25f),cl(expf(-dt(q,q)/.009f),0,.7f));}
          float y=f.y+.05f;if(y<0){float ink=ss(.026f,.014f,fabsf(sqrtf(f.x*f.x+y*y)-.07f));col3=mx(col3,ik,ink);}}}
      else if(m==FEEL){col3=v(.93f,.42f,.18f);gl=.25f;}
      else if(m==DIRT){col3=mx(v(.52f,.29f,.14f),v(.66f,.40f,.21f),.5f+.5f*sinf(p.x*31)*sinf(p.z*27+p.y*19));sss=.1f;gl=.02f;}
      else if(m==SCARF){col3=v(.10f,.56f,.52f);sss=.25f;gl=.05f;if(sinf(p.y*46+atan2f(p.x,p.z)*2)>.55f)col3=v(.88f,.95f,.88f);}
      else if(m==PETAL){col3=v(1.f,.80f,.24f);}
      else if(m==PISTIL){col3=v(.95f,.45f,.15f);}
      else if(m==DARK){col3=v(.10f,.045f,.025f);sss=0;gl=0;}
      float ao=0,w=1;for(int k2=1;k2<=5;k2++){float h=.045f*k2;ao+=(h-map(ad(p,mu(n,h)),0))*w;w*=.72f;}ao=cl(1-1.8f*ao,0.18f,1);
      float sd=1,s0=.03f;for(int k2=0;k2<30&&s0<1.6f;k2++){float h=map(ad(p,mu(l,s0)),0);sd=fminf(sd,.5f+.5f*h/(.16f*s0));if(sd<0)break;s0+=cl(h,.02f,.12f);}sd=cl(sd,0,1);sd=sd*sd*(3-2*sd);
      float nl=dt(n,l),dif=cl((nl+.35f)/1.35f,0,1)*(.45f+.55f*sd);V upv=MOD(v(0,1,0)),vw=mu(rd,-1),hf=nm(ad(l,vw));float sky=.5f+.5f*dt(n,upv),fr=powf(1-cl(dt(n,vw),0,1),3);
      V li=ad(ad(mu(v(1.f,.94f,.85f),1.28f*dif),mu(v(.76f,.78f,.8f),.5f*sky*ao)),mu(v(.58f,.5f,.42f),.42f*ao));
      V sc=mu(v(.35f,.14f,.07f),sss*(1-dif)*.5f);V r=mm(col3,ad(li,sc));float spc=powf(cl(dt(n,hf),0,1),sh)*gl*(.3f+.7f*sd);r=ad(r,mu(v(1,.97f,.92f),spc+fr*.1f*ao));
      {r=mu(r,1.02f);float lm=dt(r,v(.3f,.59f,.11f)),q2=(1-expf(-lm*1.35f))/fmaxf(lm,1e-4f);V u=mu(r,q2),w2=v(1-expf(-r.x*1.35f),1-expf(-r.y*1.35f),1-expf(-r.z*1.35f));u=mx(w2,u,.55f);C=ad(C,v(powf(cl(u.x,0,1),.4545f),powf(cl(u.y,0,1),.4545f),powf(cl(u.z,0,1),.4545f)));}}
    unsigned char*z=o+(j*S+i)*4;if(al>0){C=mu(C,1/al);z[0]=cl(C.x,0,1)*255+.5f;z[1]=cl(C.y,0,1)*255+.5f;z[2]=cl(C.z,0,1)*255+.5f;}else z[0]=z[1]=z[2]=0;z[3]=al*255/(A*A)+.5f;}
  FILE*f=fopen(a[1],"wb");fwrite(o,1,S*S*4,f);fclose(f);return 0;}
