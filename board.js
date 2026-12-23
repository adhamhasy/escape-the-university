// The chalkboard: draws each puzzle on a canvas and handles taps on it
const Board={cv:document.createElement('canvas'),hits:[],onAnswer:null,onNote:null,onChange:null,
size(w,h){this.cv.width=w;this.cv.height=h},
load(r,n){this.L={r,n,opts:r.t=='m'?mix(r.o):r.t=='o'?mix(r.items):[],picked:0,typed:'',x:0,off:new Set(),done:false,msg:'',chosen:null};this.draw()},
lines(t,w){const g=this.g,out=[];let l='';for(const word of String(t).split(' ')){const n=l?l+' '+word:word;if(l&&g.measureText(n).width>w){out.push(l);l=word}else l=n}out.push(l);return out},
text(t,x,y,w,size,weight=500){const g=this.g;g.font=`${weight} ${size}px 'Space Grotesk',sans-serif`;g.textAlign='center';g.textBaseline='middle';const a=this.lines(t,w);a.forEach((l,i)=>g.fillText(l,x,y+i*size*1.2));return a.length*size*1.2},
box(x,y,w,h,label,fill,fn,size=40){const g=this.g;g.beginPath();g.rect(x,y,w,h);if(fill){g.fillStyle=fill;g.fill()}g.strokeStyle='#ffffffa0';g.lineWidth=4;g.setLineDash(fill?[]:[16,10]);g.stroke();g.setLineDash([]);
let s=size,n;do{g.font=`500 ${s}px 'Space Grotesk',sans-serif`;n=this.lines(label,w-30).length}while(n*s*1.2>h-12&&(s-=2)>20);
g.fillStyle='#f3f8f0';this.text(label,x+w/2,y+h/2-(n-1)*s*.6,w-30,s);if(fn)this.hits.push({x,y,w,h,fn})},
draw(){const L=this.L;if(!L)return;const g=this.g=this.cv.getContext('2d'),W=this.cv.width,H=this.cv.height,r=L.r;this.hits=[];
g.fillStyle='#1d493d';g.fillRect(0,0,W,H);g.fillStyle='#ffffff08';for(let i=0;i<400;i++)g.fillRect(i*397%W,i*211%H,3+i%9,2);
g.fillStyle='#b9d8c9';this.text(`Level ${L.n} of ${END}, ${r.f}`,W/2,40,W-60,30);
g.fillStyle='#fff';const qs=W>H?42:50,y=110+this.text(r.q,W/2,100,W-80,qs,700),bottom=H-120,A=bottom-y;
if(r.t=='m'||r.t=='o'){const n=L.opts.length,c=(W>H||n>5)?2:1,rows=Math.ceil(n/c),bh=Math.min(150,(A-16*(rows-1))/rows),bw=(W-80-16*(c-1))/c;
L.opts.forEach((o,i)=>{let label=o,fill=null;if(r.t=='m'){if(L.done&&o==r.a)fill='#14804f';else if(L.chosen==o)fill='#b8324a'}else{const k=r.items.indexOf(o);if(k<L.picked||L.done){label=(k+1)+'. '+o;fill='#14804f'}}
if(L.off.has(o))label='✕';this.box(40+(i%c)*(bw+16),y+Math.floor(i/c)*(bh+16),bw,bh,label,fill,L.off.has(o)?null:()=>this.pick(o))})}
if(r.t=='n'){const kh=(A-60)/6;this.box(W*.2,y,W*.6,kh,L.typed||'Door code','#0004',null,56);
['1','2','3','4','5','6','7','8','9','.','0','⌫'].forEach((k,i)=>this.box(W*.2+(i%3)*W*.205,y+kh+12+Math.floor(i/3)*(kh+10),W*.19,kh,k,null,()=>{L.typed=k=='⌫'?L.typed.slice(0,-1):(L.typed+k).slice(0,8);this.draw()},48));
this.box(W*.2,y+kh*5+54,W*.6,kh,'Unlock','#5b3fe0',()=>{if(L.typed)this.answer(Math.abs(L.typed-r.a)<.001,'The code was '+r.a)})}
if(r.t=='g'){const h=A-130,cx=W/2,u=(W-120)/140,px=cx+L.x*u;g.lineCap=g.lineJoin='round';
g.strokeStyle='#ffffff70';g.lineWidth=30;g.beginPath();g.moveTo(cx,y);g.lineTo(cx,y+h-30);g.lineTo(cx+80,y+h-30);g.stroke();
g.fillStyle='#ffd34d';g.beginPath();g.arc(cx,y+h/2,28,0,7);g.fill();
g.strokeStyle=g.fillStyle='#ff6b7b';g.lineWidth=12;g.beginPath();g.moveTo(px,y+h-20);g.lineTo(px,y+10);g.moveTo(px-24,y+40);g.lineTo(px,y+10);g.lineTo(px+24,y+40);g.stroke();
g.fillStyle='#fff';this.text(r.j,cx-100,y+h/2,200,34);this.text('← posterior',150,y+h+6,300,30);this.text('anterior →',W-150,y+h+6,300,30);
this.hits.push({x:0,y,w:W,h,drag:true,fn:x=>{if(L.done)return;L.x=Math.max(-60,Math.min(60,(x-cx)/u));this.draw()}});
this.box(W*.2,y+h+36,W*.6,84,'Try the lock','#5b3fe0',()=>{if(Math.abs(L.x)<15)return this.onNote('Too close to the joint. Drag the arrow further.');this.answer(Math.sign(L.x)==r.d,'The vector had to be '+(r.d>0?'anterior':'posterior'))})}
if(L.msg){g.fillStyle=L.ok?'#8ff0b6':'#ffb3bd';this.text(L.msg,W/2,H-88,W-60,30,700)}this.onChange&&this.onChange()},
pick(o){const L=this.L,r=L.r;if(L.done)return;if(r.t=='m'){L.chosen=o;return this.answer(o==r.a,'Correct answer: '+r.a)}
const k=r.items.indexOf(o);if(k<L.picked)return;if(k!=L.picked)return this.answer(false,'Order: '+r.items.join(', '));
if(++L.picked==r.items.length)return this.answer(true);this.draw()},
answer(ok,why){const L=this.L;if(L.done)return;L.done=true;L.ok=ok;L.msg=ok?'Correct! The door is unlocking.':'Wrong. '+why;this.draw();this.onAnswer(ok)},
hint(){const L=this.L,r=L.r;if(r.t=='m')mix(r.o.slice(1)).slice(0,2).forEach(o=>L.off.add(o));else if(r.t=='o')this.pick(r.items[L.picked]);else return r.t=='n'?'Torque = force × (lever arm in cm ÷ 100)':r.j=='ankle'?'Anterior gives dorsiflexion, posterior gives plantar flexion':r.j=='knee'?'Anterior gives extension, posterior gives flexion':'Anterior gives flexion, posterior gives extension';this.draw()},
tap(x,y,dragOnly){const h=this.hits.find(h=>x>=h.x&&x<=h.x+h.w&&y>=h.y&&y<=h.y+h.h&&(!dragOnly||h.drag));if(h&&!this.L.done)h.fn(x);return h}};
