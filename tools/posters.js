// 게임 목록의 그림과 아이콘을 만든다. 사용: node tools/posters.js <3D 프레임 폴더> <출력 폴더>
// 프레임: dodge-the-poop/tools/sprites/build.sh가 만든 kid512·hit512·run512·poop512와 rolling-hedgehogs/tools/hog3d/hog.c로 만든 h_mom·h_b0·h_b1
const {createCanvas,ImageData}=require(process.env.CANVAS||'@napi-rs/canvas'),fs=require('fs'),[W,T]=process.argv.slice(2);
const img=f=>{const b=fs.readFileSync(W+'/'+f),S=Math.sqrt(b.length/4),c=createCanvas(S,S);c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(b),S,S),0,0);return c};
const put=(g,m,x,y,s,r=0)=>{g.save();g.translate(x,y);g.rotate(r);g.imageSmoothingQuality='high';g.drawImage(m,-s/2,-s/2,s,s);g.restore()},sh=(g,x,y,w,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,w*.17,0,0,7);g.fill()};
const out=(c,n,q=86)=>fs.writeFileSync(`${T}/img/${n}.webp`,c.toBuffer('image/webp',q));
const run=img('run512'),poop=img('poop512'),mom=img('h_mom'),b0=img('h_b0'),b1=img('h_b1'),hit=img('hit512');
let c=createCanvas(640,560),g=c.getContext('2d');sh(g,300,520,130,'#12314a33');put(g,run,300,340,420);put(g,poop,120,120,170,-.12);put(g,poop,540,210,210,.1);put(g,poop,395,62,110,.05);out(c,'dodge-the-poop');
c=createCanvas(640,560);g=c.getContext('2d');sh(g,400,512,165,'#a8691466');put(g,mom,400,300,470);sh(g,118,512,100,'#a8691466');put(g,b0,122,410,240);sh(g,250,540,86,'#a8691466');put(g,b1,252,452,200);out(c,'rolling-hedgehogs');
fs.mkdirSync(T+'/icons',{recursive:true});
for(const [n,w,r] of [['icon-192',192,.2],['apple-touch-icon',180,0]]){c=createCanvas(w,w);g=c.getContext('2d');g.scale(w/192,w/192);g.beginPath();g.roundRect(0,0,192,192,192*r);g.clip();g.fillStyle='#6cc3ee';g.fillRect(0,0,192,96);g.fillStyle='#f4bd3f';g.fillRect(0,96,96,96);g.fillStyle='#15616d';g.fillRect(96,96,96,96);
 g.save();g.beginPath();g.rect(0,0,192,96);g.clip();put(g,hit,54,68,112);put(g,poop,140,50,80);g.restore();put(g,b0,48,146,88);const s=22,x=111,y=111;for(const [k,col] of [['0000,0100,0200,0201','#5aa9e6'],['0002,0102,0101,0001','#ef6f5e']])for(const q of k.split(',')){g.fillStyle=col;g.fillRect(x+ +q.slice(2)*s,y+ +q.slice(0,2)*s,s+.5,s+.5)}g.fillStyle='#ffd23f';g.fillRect(x+2*s,y+2*s,s,s);fs.writeFileSync(`${T}/icons/${n}.png`,c.toBuffer('image/png'))}
