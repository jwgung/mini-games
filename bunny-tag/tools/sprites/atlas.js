// 프레임을 bunnies.webp 한 장(208px 칸 8×4)으로 묶고 앱 아이콘과 게임 목록의 그림을 만든다. 사용: node atlas.js <프레임 폴더> <게임 폴더>
const {createCanvas,ImageData}=require(process.env.CANVAS||'@napi-rs/canvas'),fs=require('fs'),[W,T]=process.argv.slice(2);
const img=f=>{const b=fs.readFileSync(W+'/'+f),S=Math.sqrt(b.length/4),c=createCanvas(S,S);c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(b),S,S),0,0);return c};
const S=208,a=createCanvas(S*8,S*4),g=a.getContext('2d');g.imageSmoothingQuality='high';for(let i=0;i<32;i++)g.drawImage(img('f'+i),(i%8)*S,(i>>3)*S,S,S);
fs.writeFileSync(T+'/bunnies.webp',a.toBuffer('image/webp',88));console.log('bunnies.webp',fs.statSync(T+'/bunnies.webp').size);
fs.mkdirSync(T+'/icons',{recursive:true});const mom=img('m512'),b1=img('a512'),b2=img('b512');
for(const [n,w,r,k] of [['icon-512',512,.2,1],['icon-192',192,.2,1],['apple-touch-icon',180,0,.96],['maskable-512',512,0,.8]]){const c=createCanvas(w,w),q=c.getContext('2d');q.imageSmoothingQuality='high';q.beginPath();q.roundRect(0,0,w,w,w*r);q.clip();
 q.fillStyle='#f7c1b8';q.fillRect(0,0,w,w);q.translate(w/2,w/2);q.scale(w*k,w*k);q.drawImage(b1,-.47,-.50,.98,.98);fs.writeFileSync(`${T}/icons/${n}.png`,c.toBuffer('image/png'))}
{const c=createCanvas(640,560),q=c.getContext('2d'),sh=(x,y,w)=>{q.fillStyle='#7a2f3a33';q.beginPath();q.ellipse(x,y,w,w*.17,0,0,7);q.fill()};q.imageSmoothingQuality='high';sh(405,502,150);q.drawImage(mom,190,90,430,430);sh(130,508,98);q.drawImage(b1,-14,232,290,290);sh(268,534,84);q.drawImage(b2,144,300,248,248);
 const D=T+'/../img';if(fs.existsSync(D))fs.writeFileSync(D+'/bunny-tag.webp',c.toBuffer('image/webp',86));fs.writeFileSync(W+'/poster.png',c.toBuffer('image/png'))}
