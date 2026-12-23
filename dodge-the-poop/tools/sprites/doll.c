// 3D 스프라이트 렌더러(거리 함수 레이마칭). 사용: doll 출력.rgba 크기 종류 [동작 위상 팔]
// 종류: kid(아이) poop(똥) umbrella(우산) cloud(구름, 동작=모양) bush(덤불)
// 아이 동작: 0 서기, 1 눈 감기, 2 달리기(위상 0~1), 3 맞음. 팔: 1이면 우산을 든 손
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
enum{KID,POOP,UMB,CLOUD,BUSH};
enum{SKIN,COAT,TRIM,BOOT,EYE,BUTTON,BROWN,PANEL,WOOD,METAL,WHITE,LEAF,BERRY,LEG};
static int kind,pose,up;static float ph;
static V hipL,hipR,ftL,ftR,haL,haR;static float bob,lean;
static void setup(void){
  float a=pose==2?ph*2*PI:0;bob=pose==2?.045f*fabsf(cosf(a)):0;lean=pose==2?.13f:0;
  float k=pose==2?1:0;
  ftL=v(-.19f,-.93f+.2f*k*fmaxf(0,cosf(a)),.36f*k*sinf(a));ftR=v(.19f,-.93f+.2f*k*fmaxf(0,-cosf(a)),-.36f*k*sinf(a));
  haL=v(-.6f,-.36f+.06f*k,-.3f*k*sinf(a)+.1f);haR=v(.6f,-.36f+.06f*k,.3f*k*sinf(a)+.1f);
  if(pose==3){haL=v(-.74f,.12f,.12f);haR=v(.74f,.12f,.12f);ftL=v(-.3f,-.92f,.08f);ftR=v(.3f,-.92f,.08f);}
  if(up)haR=v(.66f,.02f,.24f);
}
static float ring(V p,V c,float R,float r,float tilt){p=rz(su(p,c),tilt);float q=sqrtf(p.x*p.x+p.z*p.z)-R;float d=sqrtf(q*q+p.y*p.y*1.12f)-r;return q<0?fminf(d,fabsf(p.y)*1.0f-r*.9f):d;}
static float map0(V p){                                   // 똥 몸통: 조금씩 기울어진 고리 세 개와 휘어진 끝
    float d=ring(p,v(0,-.46f,0),.5f,.29f,.0f),x=ring(p,v(.01f,.02f,0),.34f,.3f,-.06f);d=sm(d,x,.06f);x=ring(p,v(-.01f,.42f,0),.17f,.2f,.12f);d=sm(d,x,.06f);
    d=sm(d,con(p,v(.02f,.56f,0),v(.05f,.78f,.0f),.17f,.085f),.07f);d=sm(d,con(p,v(.05f,.78f,0),v(-.07f,.92f,.02f),.085f,.03f),.05f);
    return -sm(-d,p.y+.7f,.12f);}
static float ez[2];
static float map(V p,int*m){
  float d=9,x;int M=0;
  #define PUT(e,k) x=e;if(x<d){d=x;M=k;}
  if(kind==KID){
    V b=su(p,v(0,bob,0));b=rx(b,-lean);                       // 몸통과 머리는 앞으로 기운다
    V h=v(b.x,b.y,b.z);
    float head=ell(h,v(0,.3f,.02f),v(.5f,.46f,.44f));
    float hood=sm(ell(h,v(0,.36f,-.05f),v(.655f,.625f,.6f)),con(h,v(0,.8f,-.14f),v(0,1.02f,-.24f),.2f,.07f),.22f);
    float hole=ell(h,v(0,.27f,.62f),v(.455f,.4f,.62f));hood=-sm(-hood,hole,.09f);
    float coat=con(b,v(0,-.14f,0),v(0,-.5f,0),.3f,.44f);coat=-sm(-coat,b.y+.68f,.1f);coat=sm(coat,hood,.07f);
    float arm=fminf(con(b,v(-.3f,-.14f,.02f),haL,.15f,.135f),con(b,v(.3f,-.14f,.02f),haR,.15f,.135f));coat=sm(coat,arm,.08f);
    PUT(coat,COAT) PUT(head,SKIN)
    {V r=h;float rr=ln(v((r.x)/.455f,(r.y-.27f)/.4f,0));float w=(rr-1.0f)*.41f,zc=.40f-.55f*(r.x*r.x)-.35f*(r.y-.27f)*(r.y-.27f);x=sqrtf(w*w+(r.z-zc)*(r.z-zc))*.85f-.052f;PUT(x,TRIM)}
    for(int s=-1;s<=1;s+=2){V ha=s<0?haL:haR,dr=nm(su(ha,v(s*.3f,-.14f,.02f)));PUT(ln(su(b,ad(ha,mu(dr,.1f))))-.118f,SKIN)
      if(pose==0||pose==2)PUT(ell(h,v(s*.185f,.27f,.425f),v(.058f,.08f,.05f)),EYE)
      V f=s<0?ftL:ftR,hip=v(s*.17f,-.56f+bob,0);PUT(con(p,hip,v(f.x,f.y+.12f,f.z-.02f),.115f,.11f),LEG)
      float bt=sm(ell(p,v(f.x,f.y,f.z+.07f),v(.155f,.125f,.225f)),con(p,v(f.x,f.y+.05f,f.z-.02f),v(f.x,f.y+.2f,f.z-.02f),.13f,.145f),.08f);bt=-sm(-bt,p.y-f.y+.1f,.03f);PUT(bt,BOOT)}
    for(int i=0;i<2;i++){PUT(ell(b,v(0,-.24f-.2f*i,.325f+.062f*i),v(.052f,.052f,.035f)),BUTTON)}
  }else if(kind==POOP){
    d=map0(p);M=BROWN;for(int i=0;i<2;i++){PUT(ell(p,v(i?.23f:-.23f,.07f,ez[i]),v(.07f,.098f,.05f)),EYE)}
  }else if(kind==UMB){
    float an=atan2f(p.z,p.x)/(2*PI)*8+.5f,g=fabsf(an-floorf(an)-.5f)*2;  // 0 살 사이 한가운데, 1 살 위치
    V q=su(p,v(0,-.02f,0));float r=ln(v(q.x,q.y*1.28f,q.z)),R=.97f+.03f*g*g;float sh=fabsf(r-R)*.78f-.022f;float hr=sqrtf(q.x*q.x+q.z*q.z);float cut=-(q.y-.17f+.1f*g*g*ss(.3f,1.f,hr)-.03f);
    x=-sm(-sh,-cut,.03f);PUT(x*.85f,PANEL)
    PUT(con(p,v(0,.74f,0),v(0,.92f,0),.05f,.025f),METAL)
    PUT(con(p,v(0,.7f,0),v(0,-.72f,0),.03f,.03f),METAL)
    {V c=v(.13f,-.74f,0);float w=sqrtf((p.x-c.x)*(p.x-c.x)+(p.y-c.y)*(p.y-c.y));x=p.y<c.y?sqrtf((w-.13f)*(w-.13f)+p.z*p.z)-.055f:fminf(ln(su(p,v(.26f,-.74f,0))),con(p,v(0,-.74f,0),v(0,-.5f,0),0,0))-.055f;PUT(x,WOOD)}
  }else if(kind==CLOUD){static const float B[2][6][4]={{{-.62f,-.12f,0,.33f},{-.2f,.12f,0,.44f},{.3f,.06f,.05f,.4f},{.68f,-.14f,0,.29f},{0,-.16f,.15f,.38f},{.38f,-.18f,.1f,.32f}},{{-.5f,-.1f,0,.34f},{.02f,.1f,0,.42f},{.48f,-.1f,0,.33f},{0,-.16f,.12f,.36f},{-.24f,-.16f,.14f,.32f},{.27f,-.17f,.14f,.32f}}};
    for(int i=0;i<6;i++){const float*c=B[pose&1][i];d=sm(d,ln(su(p,v(c[0],c[1],c[2])))-c[3],.12f);}d=-sm(-d,p.y+.38f,.14f);M=WHITE;
  }else{static const float B[7][4]={{-.55f,-.2f,0,.4f},{-.12f,.1f,-.05f,.5f},{.42f,-.05f,0,.44f},{.72f,-.32f,.1f,.28f},{-.3f,-.3f,.25f,.36f},{.18f,-.28f,.28f,.38f},{-.78f,-.38f,.08f,.24f}};
    for(int i=0;i<7;i++){const float*c=B[i];d=sm(d,ln(su(p,v(c[0],c[1],c[2])))-c[3],.06f);}
    d+=.016f*sinf(p.x*21)*sinf(p.y*23+1)*sinf(p.z*19+2);d=-sm(-d,p.y+.56f,.05f);d*=.8f;M=LEAF;
    static const float K[6][2]={{-.5f,.02f},{.0f,.28f},{.36f,.16f},{-.12f,-.18f},{.5f,-.2f},{.18f,-.1f}};for(int i=0;i<6;i++){V c=v(K[i][0],K[i][1],0);float z=.75f;for(int k=0;k<30;k++){float e=9;for(int j=0;j<7;j++)e=fminf(e,ln(su(v(c.x,c.y,z),v(B[j][0],B[j][1],B[j][2])))-B[j][3]);if(e<.005f)break;z-=e;}c.z=z;PUT(ln(su(p,c))-.055f,BERRY)}
  }
  if(m)*m=M;return d;}
int main(int c,char**a){
  int S=atoi(a[2]);kind=!strcmp(a[3],"kid")?KID:!strcmp(a[3],"poop")?POOP:!strcmp(a[3],"umbrella")?UMB:!strcmp(a[3],"cloud")?CLOUD:BUSH;
  pose=c>4?atoi(a[4]):0;ph=c>5?atof(a[5]):0;up=c>6?atoi(a[6]):0;setup();
  float yaw=kind==KID&&pose==2?.82f:kind==POOP?0:0,tilt=kind==UMB?.3f:kind==POOP?-.12f:kind==KID?.1f:.12f,H=kind==KID?1.2f:kind==POOP?1.08f:kind==UMB?1.08f:1.08f,cy=kind==KID?.02f:kind==POOP?-.02f:kind==UMB?.0f:0;
  for(int i=0;i<2;i++){float z=1.3f;for(int k=0;k<90;k++){float e=map0(v(i?.23f:-.23f,.07f,z));if(e<.002f)break;z-=e;}ez[i]=z;}
  int A=3;unsigned char*o=malloc(S*S*4);V L=nm(v(-.5f,.85f,.75f));
  #define MOD(p) ry(rx(p,tilt),-yaw)
  #pragma omp parallel for schedule(dynamic,4)
  for(int j=0;j<S;j++)for(int i=0;i<S;i++){V C=v(0,0,0);float al=0;
    for(int k=0;k<A*A;k++){float X=((i+(k%A+.5f)/A)/S*2-1)*H,Y=(1-(j+(k/A+.5f)/A)/S*2)*H+cy;V ro=MOD(v(X,Y,3)),rd=MOD(v(0,0,-1)),l=MOD(L);float t=1.4f;int hit=0,m=0;
      for(int n=0;n<140&&t<4.8f;n++){float d=map(ad(ro,mu(rd,t)),0);if(d<.0012f){hit=1;break;}t+=d*.85f;}
      if(!hit)continue;al+=1;V p=ad(ro,mu(rd,t));map(p,&m);float e=.002f;
      V n=nm(v(map(v(p.x+e,p.y,p.z),0)-map(v(p.x-e,p.y,p.z),0),map(v(p.x,p.y+e,p.z),0)-map(v(p.x,p.y-e,p.z),0),map(v(p.x,p.y,p.z+e),0)-map(v(p.x,p.y,p.z-e),0)));
      V col=v(.93f,.7f,.52f);float gl=.10f,sh=14,sss=.5f;V ik=v(.05f,.03f,.03f);
      if(m==SKIN){col=v(.98f,.71f,.5f);
        V h=su(p,v(0,bob,0));h=rx(h,-lean);
        if(h.y>-.2f&&h.z>.1f&&fabsf(h.x)<.5f){for(int s=-1;s<=1;s+=2){V q=su(h,v(s*.3f,.14f,.37f));col=mx(col,v(.95f,.34f,.26f),cl(expf(-dt(q,q)/.011f),0,.75f));}
          float w=.021f,ink=0,x=h.x,y;
          float bang=.47f+.05f*cosf(h.x*17)-.5f*h.x*h.x;col=mx(col,v(.2f,.085f,.045f),ss(bang-.012f,bang+.012f,h.y));
          if(pose==1)for(int s=-1;s<=1;s+=2){float q=h.x-s*.185f;y=h.y-.25f;if(y>-.0f)ink=fmaxf(ink,ss(w+.006f,w-.006f,fabsf(sqrtf(q*q+y*y)-.062f)));}
          if(pose==3)for(int s=-1;s<=1;s+=2){float q=(h.x-s*.19f)*s;y=fabsf(h.y-.27f);if(q>-.075f&&q<.075f)ink=fmaxf(ink,ss(w+.006f,w-.006f,fabsf(y-(q+.06f)*.62f)*.85f));}
          if(pose==3){y=h.y-.07f;float g=ss(1.08f,.94f,sqrtf(x*x/.0075f+y*y/.0062f));col=mx(col,v(.42f,.07f,.05f),g);}
          else{y=h.y-.14f;if(y<0)ink=fmaxf(ink,ss(w*.8f+.006f,w*.8f-.006f,fabsf(sqrtf(x*x+y*y)-.06f)));}
          col=mx(col,ik,ink);}}
      else if(m==COAT){col=v(1.f,.62f,.05f);gl=.3f;sh=26;sss=.35f;V b=rx(su(p,v(0,bob,0)),-lean);if(b.z>.1f&&b.y<-.14f&&fabsf(b.x)<.02f&&b.y>-.64f)col=mu(col,.72f);if(b.y<-.585f)col=v(1.f,.75f,.22f);}
      else if(m==TRIM){col=v(1.f,.78f,.26f);gl=.25f;sh=26;sss=.3f;}
      else if(m==BOOT){col=v(.86f,.13f,.09f);gl=.35f;sh=34;sss=.25f;}
      else if(m==LEG){col=v(.13f,.2f,.42f);sss=.15f;}
      else if(m==BUTTON){col=v(.55f,.2f,.04f);gl=.3f;}
      else if(m==EYE){col=v(.035f,.026f,.028f);gl=.75f;sh=90;sss=0;}
      else if(m==BROWN){col=v(.3f,.115f,.038f);gl=.26f;sh=22;sss=.45f;float x=p.x,y=p.y,ink=0;
        if(p.z>.2f){for(int s=-1;s<=1;s+=2){float q0=p.x-s*.38f,q1=p.y+.06f;col=mx(col,v(.9f,.3f,.2f),cl(expf(-(q0*q0+q1*q1*1.6f)/.0085f),0,.62f));}y+=.0f;if(y<0){ink=ss(.032f,.018f,fabsf(sqrtf(x*x+y*y)-.085f));}col=mx(col,ik,ink);}}
      else if(m==PANEL){int s=(int)floorf(atan2f(p.z,p.x)/(2*PI)*8+8.5f);col=s&1?v(.96f,.92f,.86f):v(.9f,.17f,.13f);gl=.25f;sh=24;sss=.4f;}
      else if(m==WOOD){col=v(.42f,.18f,.06f);gl=.25f;}
      else if(m==METAL){col=v(.6f,.6f,.62f);gl=.4f;sh=30;sss=0;}
      else if(m==WHITE){col=v(.96f,.97f,1.f);sss=.0f;gl=.02f;}
      else if(m==LEAF){col=mx(v(.1f,.36f,.13f),v(.24f,.55f,.17f),ss(-.5f,.5f,p.y));sss=.0f;gl=.05f;}
      else if(m==BERRY){col=v(.86f,.1f,.06f);gl=.5f;sh=40;sss=.2f;}
      float ao=0,w=1;for(int k2=1;k2<=5;k2++){float h=.045f*k2;ao+=(h-map(ad(p,mu(n,h)),0))*w;w*=.72f;}ao=cl(1-(m==WHITE?1.f:2.f)*ao,0.15f,1);
      float sd=1,s0=.03f;for(int k2=0;k2<30&&s0<1.6f;k2++){float h=map(ad(p,mu(l,s0)),0);sd=fminf(sd,.5f+.5f*h/(.16f*s0));if(sd<0)break;s0+=cl(h,.02f,.12f);}sd=cl(sd,0,1);sd=sd*sd*(3-2*sd);
      float nl=dt(n,l),dif=cl((nl+.35f)/1.35f,0,1)*(.45f+.55f*sd);V upv=MOD(v(0,1,0)),vw=mu(rd,-1),hf=nm(ad(l,vw));float sky=.5f+.5f*dt(n,upv),fr=powf(1-cl(dt(n,vw),0,1),3);
      V li=ad(ad(mu(v(1.f,.94f,.85f),1.28f*dif),mu(v(.76f,.78f,.8f),.5f*sky*ao)),mu(kind==CLOUD?v(.5f,.62f,.8f):v(.58f,.5f,.42f),.42f*ao));
      V sc=mu(m==BROWN?v(.25f,.08f,.02f):v(.35f,.12f,.05f),sss*(1-dif)*.5f);V r=mm(col,ad(li,sc));float sp=powf(cl(dt(n,hf),0,1),sh)*gl*(.3f+.7f*sd);r=ad(r,mu(v(1,.97f,.92f),sp+fr*.1f*ao));
      {r=mu(r,1.02f);float lm=dt(r,v(.3f,.59f,.11f)),q2=(1-expf(-lm*1.35f))/fmaxf(lm,1e-4f);V u=mu(r,q2),w2=v(1-expf(-r.x*1.35f),1-expf(-r.y*1.35f),1-expf(-r.z*1.35f));u=mx(w2,u,.55f);C=ad(C,v(powf(cl(u.x,0,1),.4545f),powf(cl(u.y,0,1),.4545f),powf(cl(u.z,0,1),.4545f)));}}
    unsigned char*z=o+(j*S+i)*4;if(al>0){C=mu(C,1/al);z[0]=cl(C.x,0,1)*255+.5f;z[1]=cl(C.y,0,1)*255+.5f;z[2]=cl(C.z,0,1)*255+.5f;}else z[0]=z[1]=z[2]=0;z[3]=al*255/(A*A)+.5f;}
  FILE*f=fopen(a[1],"wb");fwrite(o,1,S*S*4,f);fclose(f);return 0;}
