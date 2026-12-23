// Screens, scoring, daily streak, level select and saving
const $=s=>document.querySelector(s),ui=$('#ui'),hudEl=$('#hud');
const esc=s=>String(s).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
const get=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}};
const put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
let st=get('eu3d',null),days=get('eu3d-days',[]),lv=0,tt,timer=0,last=0;
const save=()=>put('eu3d',st);
const toast=m=>{const t=$('#toast');t.textContent=m;t.className='on';clearTimeout(tt);tt=setTimeout(()=>t.className='',2200)};
const day=d=>d.toLocaleDateString('en-CA');
function streak(){const d=new Date();let n=0;if(!days.includes(day(d)))d.setDate(d.getDate()-1);while(days.includes(day(d))){n++;d.setDate(d.getDate()-1)}return n}
const clock=s=>{s=Math.max(0,Math.ceil(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const timeUp=()=>st.total&&st.left<=0;
const count=()=>{const v=Object.values(st.res),right=v.filter(x=>x.ok).length;return{right,wrong:v.length-right,left:END-v.length}};
function screen(html){document.body.classList.remove('playing');clearInterval(timer);timer=0;$('#fade').classList.remove('on');ui.innerHTML=html;scrollTo(0,0)}
function streakCard(){const n=streak(),today=days.includes(day(new Date()));
const week=[6,5,4,3,2,1,0].map(i=>{const d=new Date();d.setDate(d.getDate()-i);const y=days.includes(day(d));return`<div>${d.toLocaleDateString('en',{weekday:'narrow'})}<i class="${y?'y':''}">${y?'✓':''}</i></div>`}).join('');
return`<div class="card"><span class="flame ${today?'':'off'}">🔥</span> <b>${n} day streak</b><p>${today?'Done for today. Come back tomorrow.':'Solve one level today to '+(n?'keep your streak.':'start a streak.')}</p><div class="week">${week}</div></div>`}
function home(){screen(`<h1>Escape the University</h1><p>${END} locked classrooms stand between you and graduation.</p>${streakCard()}
${st?`<div class="card"><b>${esc(st.team)}</b><button class="go" id="cont">Continue</button><button class="go" id="map">Choose a level</button></div>`:''}
<div class="card"><b>${st?'Start a new game':'Create your team'}</b><input id="tn" maxlength="30" placeholder="Team name" aria-label="Team name"><input id="mem" placeholder="Members, separated by commas" aria-label="Members"><label>Time limit<select id="min"><option value="90">90 minutes</option><option value="60">60 minutes</option><option value="45">45 minutes</option><option value="0">No limit (study mode)</option></select></label><button class="go" id="new">Create team and start</button></div>
<p><small>Biomechanics 2: clinical gait analysis.</small></p>`);
if(st){$('#cont').onclick=()=>play(nextFrom(st.level));$('#map').onclick=map}
$('#new').onclick=()=>{const m=$('#mem').value.split(/[,،]/).map(x=>x.trim()).filter(Boolean);if(!m.length)m.push('Player 1');
st={team:$('#tn').value.trim()||'Team',m,res:{},level:0,hints:2,total:$('#min').value*60};st.left=st.total;save();play(0)}}
const nextFrom=i=>{for(let k=0;k<END;k++){const j=(i+k)%END;if(!st.res[j])return j}return -1};
function map(){let html='',f='';
rooms.forEach((r,i)=>{if(r.f!=f){html+=(f?' </div></div>':'')+`<div class="card"><h3>${f=r.f}</h3><div class="grid">`}const x=st.res[i];html+=`<button data-i="${i}" class="${x?x.ok?'y':'n':''}" aria-label="Level ${i+1}${x?x.ok?', right':', wrong':''}">${i+1}</button>`});
screen(`<button id="back">Back</button> <button id="stats">My results</button>${html}</div></div>`);$('#back').onclick=home;$('#stats').onclick=results;
ui.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>play(+b.dataset.i))}
function hud(){const c=count();hudEl.innerHTML=`<button id="lv">Levels</button><span>${lv+1}/${END}</span>${st.total?`<span>⏱ <b id="time">${clock(st.left)}</b></span>`:''}<span>🔥 ${streak()}</span><span>✅ ${c.right} ❌ ${c.wrong}</span><button id="hint">🔑 ${st.hints}</button><button id="face">Face board</button><span>${esc(st.m[lv%st.m.length])}’s turn</span>`;
$('#lv').onclick=map;$('#face').onclick=Room.face;$('#hint').onclick=()=>{if(Board.L.done)return;if(!st.hints)return toast('No hint keys. Look around: one is hidden on a desk.');st.hints--;save();const m=Board.hint();hud();if(m)toast(m)}}
function tick(){const n=Date.now();if(st.total){st.left-=(n-last)/1000;save();const e=$('#time');if(e)e.textContent=clock(st.left);if(st.left<=0)results()}last=n}
function play(i){if(i<0||timeUp())return results();lv=i;st.level=i;save();document.body.classList.add('playing');$('#fade').classList.remove('on');Room.enter();Board.load(rooms[i],i+1);hud();
if(!timer){last=Date.now();timer=setInterval(tick,500)}}
Board.onNote=toast;
Board.onAnswer=async ok=>{const i=lv;st.res[i]={ok,by:i%st.m.length};st.level=(i+1)%END;save();
let msg=ok?'Correct! +100':'Wrong. Moving to the next level.';if(ok&&!days.includes(day(new Date()))){days.push(day(new Date()));put('eu3d-days',days);msg=`🔥 ${streak()} day streak!`}
hud();toast(msg);await new Promise(r=>setTimeout(r,ok?1200:3200));if(!document.body.classList.contains('playing')||lv!=i)return;
await Room.leave(ok);if(document.body.classList.contains('playing')&&lv==i)play(nextFrom(i+1))};
function results(){const c=count(),done=c.right+c.wrong,wrong=Object.keys(st.res).filter(i=>!st.res[i].ok);
screen(`<h1>${!c.left?'You escaped! 🎓':timeUp()?'Time’s up':'Your results'}</h1><div class="card big"><div>${c.right}<small>right</small></div><div>${c.wrong}<small>wrong</small></div><div>${c.left}<small>not played</small></div></div>
<div class="card"><p>Score: <b>${c.right*100}</b></p><p>Accuracy: <b>${done?Math.round(c.right/done*100):0}%</b></p><ul>${st.m.map((n,k)=>`<li>${esc(n)}: ${Object.values(st.res).filter(x=>x.ok&&x.by==k).length*100} points</li>`).join('')}</ul></div>
${wrong.length?`<div class="card"><b>Levels to retry</b><div class="grid">${wrong.map(i=>`<button class="n" data-i="${i}">${+i+1}</button>`).join('')}</div></div>`:''}${streakCard()}<button class="go" id="map">Choose a level</button><button class="go" id="home">Home</button>`);
$('#map').onclick=map;$('#home').onclick=home;ui.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>play(+b.dataset.i))}
Room.on(toast,()=>{st.hints++;save();hud();toast('You found a hint key!')});
document.fonts&&document.fonts.ready.then(()=>Board.draw());
home();
