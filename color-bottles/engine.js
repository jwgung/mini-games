// 규칙과 풀이 탐색. 병은 아래부터 색 번호를 이어 쓴 문자열이고, 상태는 병의 배열이다
const CAP=4;
const last=b=>b[b.length-1], run=b=>{let n=0;while(n<b.length&&b[b.length-1-n]===last(b))n++;return n};
const full=b=>b.length===CAP&&run(b)===CAP;                                   // 한 색으로 가득 찬 병
const amount=(s,i,j)=>i===j||!s[i]||full(s[i])||s[j].length>=CAP||(s[j]&&last(s[j])!==last(s[i]))?0:Math.min(run(s[i]),CAP-s[j].length);   // 부을 수 있는 칸 수
function pour(s,i,j){const n=amount(s,i,j),o=[...s];o[j]+=s[i].slice(-n);o[i]=s[i].slice(0,-n);return o}
const won=s=>s.every(b=>!b||full(b));
// 도움이 되는 수: 한 색만 든 병을 빈 병으로 옮기는 것은 뺀다
function moves(s){const o=[];for(let i=0;i<s.length;i++){if(!s[i]||full(s[i]))continue;const one=run(s[i])===s[i].length;let empty=false;
  for(let j=0;j<s.length;j++){if(!s[j]){if(one||empty)continue;empty=true}if(amount(s,i,j))o.push([i,j])}}return o}
const blocks=s=>{let n=0;for(const b of s)for(let i=0;i<b.length;i++)if(b[i]!==b[i-1])n++;return n};
// 가중 A* 탐색. 답: 수의 배열, 풀 수 없으면 null, 한도 안에 찾지 못하면 undefined
function solve(s,limit=60000,w=1.6){
  const colors=new Set(s.join('')).size,h=t=>blocks(t)-colors,key=t=>[...t].sort().join(),Q=[],put=n=>{const f=Math.round((n.g+w*n.h)*5);(Q[f]=Q[f]||[]).push(n)};
  const seen=new Map([[key(s),0]]);put({s,g:0,h:h(s)});let c=0;
  for(let f=0;f<Q.length;f++)while(Q[f]&&Q[f].length){const n=Q[f].pop();if(won(n.s)){const o=[];for(let q=n;q.m;q=q.p)o.unshift(q.m);return o}
    if(seen.get(key(n.s))<n.g)continue;if(++c>limit)return;
    for(const m of moves(n.s)){const t=pour(n.s,...m),k=key(t),g=n.g+1;if(seen.has(k)&&seen.get(k)<=g)continue;seen.set(k,g);const q={s:t,g,h:h(t),p:n,m};put(q);const e=Math.round((g+w*q.h)*5);if(e<f)f=e}}
  return null}
if(typeof module!=='undefined')module.exports={CAP,last,run,full,amount,pour,won,moves,solve,blocks};
