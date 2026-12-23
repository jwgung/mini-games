// 규칙과 풀이 탐색. 칸은 y*w+x 번호이고 '#'은 벽이다. 상태는 {m: 엄마 칸, b: 아기 토끼 칸 배열(-1은 잡힘)}
const STEP={U:[0,-1],R:[1,0],D:[0,1],L:[-1,0]}, ORDER='URDL', SIGHT=2, SAFE=4;
const parse=rows=>{const w=rows[0].length,h=rows.length,s=rows.join(''),open=[...s].map(c=>c!=='#'),b=[];for(const c of 'abc'){const i=s.indexOf(c);if(i>=0)b.push(i)}
  const d=[-w,1,w,-1];return {w,h,open,d,start:{m:s.indexOf('M'),b}}};
// 엄마 칸에서 걸어가는 거리. 엄마의 위치마다 한 번만 계산한다
const dist=(P,m)=>{P.far=P.far||[];if(P.far[m])return P.far[m];const f=P.open.map(()=>99),q=[m];f[m]=0;for(const c of q)for(const x of P.d)if(P.open[c+x]&&f[c+x]===99){f[c+x]=f[c]+1;q.push(c+x)}return P.far[m]=f};
// 막다른 길에 속하는 칸: 끝이 막힌 가지를 끝에서부터 지운다
const blind=P=>{if(P.blind)return P.blind;const o=[...P.open];for(let more=true;more;){more=false;for(let c=0;c<o.length;c++)if(o[c]&&P.d.filter(x=>o[c+x]).length<2){o[c]=false;more=true}}return P.blind=P.open.map((x,c)=>x&&!o[c])};
const near=(P,m,b)=>dist(P,m)[b]<=SIGHT;       // 걸어서 두 칸 안이면 엄마를 알아챈다
// 도망가는 길(지나는 칸의 배열). 갈 곳이 없으면 빈 배열, 엄마가 멀면 null
// 엄마 옆을 지나지 않고 갈 수 있는 칸 중 엄마에게서 가장 먼 칸으로 간다. 막다른 길은 충분히 먼 다른 칸이 없을 때만 고른다
function flee(P,m,b,others){
  if(!near(P,m,b))return null;const f=dist(P,m),dead=blind(P),from=new Map([[b,-1]]),Q=[b];let best=b,top=f[b];
  for(const c of Q){const safe=!dead[c]&&f[c]>=SAFE,v=f[c]+(safe?100:0);if(c!==b&&f[c]>f[b]&&v>top){top=v;best=c}
    for(const x of P.d){const e=c+x;if(P.open[e]&&f[e]>1&&!from.has(e)&&!others.includes(e)){from.set(e,c);Q.push(e)}}}
  const path=[];for(let c=best;c!==b;c=from.get(c))path.unshift(c);return path}
// 엄마가 한 칸 움직인다. 막히면 null. runs: 아기 토끼마다 도망간 길, got: 잡힌 토끼 번호. 엄마에게서 먼 토끼부터 도망가야 앞의 토끼가 길을 막지 않는다
function step(P,s,q){const m=s.m+P.d[q];if(!P.open[m])return null;const b=[...s.b],got=b.indexOf(m),runs=b.map(()=>null);if(got>=0)b[got]=-1;
  const f=dist(P,m);for(const i of b.map((c,i)=>i).filter(i=>b[i]>=0).sort((x,y)=>f[s.b[y]]-f[s.b[x]]||x-y)){const r=flee(P,m,b[i],b.filter((c,j)=>j!==i&&c>=0));if(r&&r.length){runs[i]=r;b[i]=r[r.length-1]}else if(r)runs[i]=r}
  return {m,b,got,runs}}
const won=s=>s.b.every(c=>c<0);
// 너비 우선 탐색. 답: 방향 번호의 배열, 풀 수 없으면 null
function solve(P,s,limit=400000){
  const n=P.w*P.h+1,key=t=>t.b.reduce((k,c)=>k*n+c+1,t.m),seen=new Map([[key(s),null]]);let Q=[s];if(won(s))return [];
  while(Q.length){const N=[];for(const t of Q)for(let q=0;q<4;q++){const u=step(P,t,q);if(!u)continue;const k=key(u);if(seen.has(k))continue;seen.set(k,[key(t),q]);if(won(u)){const o=[];let c=k;while(seen.get(c)){o.unshift(seen.get(c)[1]);c=seen.get(c)[0]}return o}N.push(u)}
    if(seen.size>limit)return;Q=N}
  return null}
if(typeof module!=='undefined')module.exports={STEP,ORDER,parse,near,dist,blind,flee,step,won,solve};
