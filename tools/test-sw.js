// 서비스 워커 검사: node tools/test-sw.js. 게임마다 설치, 오프라인 실행, 다른 앱 캐시 보존을 모의로 확인한다
const fs=require('fs'),path=require('path'),vm=require('vm'),R=path.join(__dirname,'..'),O='https://x.test';let pass=0,fail=0;const ok=(n,c)=>{c?pass++:(fail++,console.log('FAIL',n))};
const OTHER=['plate-calendar-9163c1b76b','rolling-hedgehogs-c06f86fd'],store=new Map(OTHER.map(k=>[k,new Map([['x',1]])]));let online=true;
(async()=>{const base={};for(const G of ['plate-calendar','rolling-hedgehogs','dodge-the-poop']){const D=path.join(R,G),B=`${O}/mini-games/${G}/`,abs=u=>new URL(typeof u==='string'?u:u.url,B).href;
 class Req{constructor(u,o={}){this.url=abs(u);this.method='GET';this.mode=o.mode||'no-cors'}}
 const res=(b,s,url)=>{const r=new Response(b,{status:s});Object.defineProperty(r,'url',{value:url});return r},fetch_=async u=>{if(!online)throw new TypeError('offline');const p=new URL(abs(u)).pathname.replace(`/mini-games/${G}/`,'')||'index.html',f=path.join(D,p);return fs.existsSync(f)?res(fs.readFileSync(f),200,abs(u)):res('',404,abs(u))};
 const strip=u=>u.split('?')[0],find=(m,k,o={})=>{const u=abs(k);for(const [q,r] of m)if(o.ignoreSearch?strip(q)===strip(u):q===u)return r.clone()},cache=m=>({put:async(k,r)=>void m.set(abs(k),r),match:async(k,o)=>find(m,k,o),addAll:async l=>{for(const q of l){const r=await fetch_(q);if(!r.ok)throw Error('404 '+abs(q));m.set(abs(q),r)}}});
 const caches={open:async n=>(store.has(n)||store.set(n,new Map()),cache(store.get(n))),keys:async()=>[...store.keys()],delete:async n=>store.delete(n),match:async(k,o)=>store.has(o.cacheName)?find(store.get(o.cacheName),k,o):undefined};
 const on={},self={addEventListener:(t,f)=>on[t]=f,skipWaiting:async()=>{},clients:{claim:async()=>{}}};vm.runInNewContext(fs.readFileSync(D+'/sw.js','utf8'),{self,caches,fetch:fetch_,Request:Req,URL,location:{href:B+'sw.js',origin:O},setTimeout,Promise,Error});
 const run=async t=>{let p;on[t]({waitUntil:q=>p=q});await p},get=async(u,mode)=>{let p;on.fetch({request:new Req(u,{mode}),respondWith:q=>p=q});return p?await p:null};
 online=true;await run('install');await run('activate');online=false;const html=fs.readFileSync(D+'/index.html','utf8');ok(G+' page offline',(await(await get('./','navigate')).text())===html);
 for(const m of [...html.matchAll(/(?:src|href)="([\w./?=-]+\.\w+[\w?=]*)"/g),...html.matchAll(/url\(([\w./?=-]+)\)/g)].map(m=>m[1]).filter(u=>!/apple-touch/.test(u))){const r=await get(m).catch(()=>null);ok(G+' offline '+m,r&&r.ok&&(await r.arrayBuffer()).byteLength>0)}
 const id=JSON.parse(fs.readFileSync(D+'/manifest.webmanifest')).id;ok(G+' id',id===`/mini-games/${G}/`)}
 ok('other caches kept',OTHER.every(k=>store.has(k)));ok('one cache per game',store.size===5);console.log('pass',pass,'fail',fail);process.exit(fail?1:0)})();
