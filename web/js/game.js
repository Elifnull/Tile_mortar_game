
'use strict';
const A={"bg":"assets/characters/art-d77c8d4630c2.webp","clean":"assets/characters/art-d3b468016cb2.webp","mortar":"assets/tiles/art-17239282a39c.webp","tiles":["assets/ui/title-339fedcab727.webp","assets/ui/title-64c4a7174e82.webp","assets/ui/title-5e6d611a711d.webp","assets/ui/title-517dd8790c90.webp","assets/ui/title-4aeb128d2567.webp"],"worker":"assets/characters/art-d58fe35a7e1f.webp","platform":"assets/characters/art-2a8b3dec8f5e.webp","base":"assets/characters/art-2e31db68c32e.webp","fall":["assets/characters/art-ddfcf0c63405.webp","assets/characters/art-056e738714f2.webp","assets/characters/art-5e9db2549d18.webp","assets/characters/art-b02393dca1bf.webp","assets/characters/art-b41473b4d901.webp","assets/characters/art-27364769e24b.webp","assets/characters/art-0e3cc0850ee7.webp","assets/characters/art-5ca8276c79cf.webp"]}, $=id=>document.getElementById(id), canvas=$('game'),g=canvas.getContext('2d'), W=1648,H=928;
const load=src=>{let i=new Image();i.src=src;return i}, bg=load(A.bg),clean=load(A.clean),mortar=load(A.mortar),art=A.tiles.map(load),worker=load(A.worker),platform=load(A.platform),base=load(A.base),falls=A.fall.map(load),flexFrames=["assets/characters/art-2ef73a7af6f8.webp","assets/characters/art-514f29473c17.webp","assets/characters/art-26eb63ec731d.webp","assets/characters/art-241c838b357c.webp","assets/characters/art-75d80503dacc.webp","assets/characters/art-4220f52c73b1.webp","assets/characters/art-16048e567912.webp","assets/characters/art-911521927d77.webp"].map(load);
const plugArt=load("assets/tools/equipment-fffb28c0590b.webp");
const ANIM={"idle":{"frames":["assets/characters/anim-7d206c13c086.webp","assets/characters/anim-9340af173997.webp","assets/characters/anim-752e24f4de3e.webp","assets/characters/anim-71021f5a6fbb.webp","assets/characters/anim-0a118741f35e.webp","assets/characters/anim-57ad940bb8c5.webp"],"durations":[230,230,230,230,230,230,230,230],"ms":1840},"place":{"frames":["assets/characters/anim-75179e79307f.webp","assets/characters/anim-5c8e6bc93ae5.webp","assets/characters/anim-3ac2a2109e72.webp","assets/characters/anim-ee4ffabfb04a.webp","assets/characters/anim-da213b566d29.webp","assets/characters/anim-b3a50cdedbf5.webp"],"durations":[130,130,130,130,130,130,130,130],"ms":1040},"flex":{"frames":["assets/characters/anim-1dc699ccd595.webp","assets/characters/anim-c93cd7315133.webp","assets/characters/anim-025204e7aaf6.webp","assets/characters/anim-fef5a7052861.webp","assets/characters/anim-d9e13289b9ad.webp","assets/characters/anim-c5dfa39a3c77.webp"],"durations":[170,170,170,170,170,170,170,170],"ms":1360},"fall":{"frames":["assets/characters/anim-284bb1616dbb.webp","assets/characters/anim-14b85946c7ae.webp","assets/characters/anim-f3534c687440.webp","assets/characters/anim-9919d6d6b70c.webp","assets/characters/anim-714330e2163b.webp","assets/characters/anim-1b1bff103879.webp"],"durations":[140,140,140,140,140,140,140,140],"ms":1120}}; for(const a of Object.values(ANIM))a.images=a.frames.map(load);
const toolSprites={hammer:load("assets/tools/equipment-293afebdd5b9.webp"),trowel:load("assets/tools/equipment-23258ccf92cb.webp")};
const workerTools={hammer:load("assets/tools/equipment-1d8131ee8992.webp"),trowel:load("assets/tools/equipment-29aa3ad44f68.webp")};
const plugIdle=load("assets/tools/equipment-fc0355fae1bd.webp"), repairSprite=load("assets/tools/equipment-04474f89e49c.webp");
const SPEED=1.25, fast=ms=>ms/SPEED, ASCEND_MS=fast(700), FALL_MS=fast(2500);
const DIZZY_GIF='assets/characters/scene-87a6bb4ff801.gif', CELEB_GIF='assets/ui/title-art-ce73d6e2e309.gif', REVIEW_MS=3400, DIZZY_MS=2400;
for(const a of Object.values(ANIM)){a.durations=a.durations.map(fast);a.ms=a.durations.reduce((x,y)=>x+y,0)}
const FLEX_MS=ANIM.flex.ms, FLEX_FRAME_MS=ANIM.flex.durations[0], PLACE_MS=ANIM.place.ms;
const smooth=t=>t*t*(3-2*t), cosine=t=>(1-Math.cos(Math.PI*t))/2;
// Blend the last portion of adjacent sprite poses in premultiplied alpha.
// The source artwork is retained; no opaque background or motion blur is introduced.
const poseCanvas=document.createElement('canvas'),poseCtx=poseCanvas.getContext('2d');
function spritePose(im,elapsed,frameMs,loop,sw,sh,blend=.24){
 const n=8, q=Math.max(0,elapsed)/frameMs, idx=loop?Math.floor(q)%n:Math.min(n-1,Math.floor(q)), next=loop?(idx+1)%n:Math.min(n-1,idx+1), frac=q-Math.floor(q);
 const a=next===idx?0:smooth(clamp((frac-(1-blend))/blend,0,1));
 if(poseCanvas.width!==sw||poseCanvas.height!==sh){poseCanvas.width=sw;poseCanvas.height=sh}
 poseCtx.clearRect(0,0,sw,sh);poseCtx.globalCompositeOperation='source-over';poseCtx.globalAlpha=1-a;
 poseCtx.drawImage(im,(idx%4)*sw,Math.floor(idx/4)*sh,sw,sh,0,0,sw,sh);
 if(a>0){poseCtx.globalCompositeOperation='lighter';poseCtx.globalAlpha=a;poseCtx.drawImage(im,(next%4)*sw,Math.floor(next/4)*sh,sw,sh,0,0,sw,sh)}
 poseCtx.globalAlpha=1;poseCtx.globalCompositeOperation='source-over';return poseCanvas;
} let lastHeld=null,celebrationTile=null,fallHeld=null,pausedAt=0;
const FLOOR_Y=808, FLOOR_OFFSET=40;
const X=480*1648/1920,Y=230,S=(1402-480)*1648/1920/6,N=6, tray=[...Array.from({length:5},(_,i)=>({x:465+i*97,y:824,w:89,h:87})),...Array.from({length:4},(_,i)=>({x:1000+i*104,y:824,w:96,h:87}))];
const patterns=[[0,1,2],[3,4,0],[2,3,1],[4,0,2],[1,4,3],[3,2,4],[0,3,1],[4,2,0],[1,0,4],[2,1,3]];
let state='intro',score=0,best=0,row=1,col=0,miss=0,streak=0,clock=8,limit=8,selected=null,drag=null,placed=new Map(),leak=null,repair=null,nextLeak=5,now=performance.now(),last=now,install=null,flex=0,ascend=0,fallStart=0,fallTiles=[],dust=[],toast='',toastEnd=0,shake=0;
let levelMistakes=0,reviewScene=null,dizzyScene=null;
try{best=Number(localStorage.getItem('tekmortar-wall-best')||0)}catch(e){}
let clientPatterns=new Map();
let sectionBase=0, sectionShift=null, liftMove=null;
const ROW_MOVE_MS=760, SHIFT_HOLD_MS=620, SHIFT_SLIDE_MS=880, SHIFT_MS=SHIFT_HOLD_MS+SHIFT_SLIDE_MS+100;
const stage=()=>clamp(row-sectionBase,1,3);
const liftHeightFor=n=>(n-1)*58;
function liftTravel(){if(sectionShift){let q=smooth(clamp((now-sectionShift.start-SHIFT_HOLD_MS)/SHIFT_SLIDE_MS,0,1));return liftHeightFor(3)*(1-q);}if(liftMove){let q=cosine(clamp((now-liftMove.start)/ROW_MOVE_MS,0,1));return liftMove.from+(liftMove.to-liftMove.from)*q;}return liftHeightFor(stage());}
function finishSectionShift(){if(!sectionShift||now<sectionShift.start+SHIFT_MS)return;sectionBase=sectionShift.top;for(let k of placed.keys())if(+k.split(':')[0]<sectionBase)placed.delete(k);sectionShift=null;liftMove=null;rowSweep=null;announce('New wall section. Keep climbing!');}

const key=(r,c)=>r+':'+c,pat=r=>clientPatterns.get(r)||patterns[((r%patterns.length)+patterns.length)%patterns.length],kind=(r,c)=>pat(r)[c%3],active=()=>leak||hazard||repair||{r:row,c:col},ease=t=>1-Math.pow(1-t,3),clamp=(x,a,b)=>Math.max(a,Math.min(b,x));

// V15: construction emergencies. Only one can be active at once.
const TOOLS=[{id:'plug',key:'P',name:'PLUG',color:'#86e7ff'},{id:'hammer',key:'H',name:'HAMMER',color:'#ff9c79'},{id:'trowel',key:'T',name:'TROWEL',color:'#ffe09b'},{id:'reset',key:'R',name:'LIFT RESET',color:'#ffbf67'}];
const HAZARDS={crack:{tool:'hammer',title:'CRACKED TILE!',hint:'Use hammer on cracked tile.',color:'#ff987a'},dry:{tool:'trowel',title:'MORTAR DRIED!',hint:'Apply fresh mortar here.',color:'#ffe09b'},lift:{tool:'reset',title:'LIFT JAMMED!',hint:'Use reset on lift panel.',color:'#ffbd66'}};
let hazard=null,work=null,seen=new Set(),jobs={crack:0,dry:0,lift:0},lastHazard='';
const workDuration=type=>fast(type==='dry'?1040:960), liftTarget={x:105,y:540,w:311,h:259};
const toolFor=()=>leak?'plug':hazard?HAZARDS[hazard.type].tool:null;
const accentFor=()=>leak||repair?.source==='pipe'?'#7cecff':hazard?HAZARDS[hazard.type].color:repair?'#ffb092':'#ffdb62';
function nextEmergency(){nextLeak=score+Math.max(2,7-Math.floor(score/14))+Math.floor(Math.random()*2)}
function createEmergency(){
 let eligible=[['pipe',5],['crack',12],['dry',24],['lift',36]].filter(a=>score>=a[1]).map(a=>a[0]);
 let type=eligible.find(t=>!seen.has(t));if(!type){let pool=eligible.filter(t=>t!==lastHazard);if(!pool.length)pool=eligible;type=pool[Math.floor(Math.random()*pool.length)]||'pipe';}
 seen.add(type);lastHazard=type;if(type==='pipe'){makeLeak();return;}
 let target={r:row,c:col};if(type==='crack'){let cs=[];for(let r=sectionBase;r<=row;r++)for(let c=0;c<N;c++)if(placed.has(key(r,c)))cs.push({r,c});if(!cs.length){makeLeak();return;}target=cs[Math.floor(Math.random()*cs.length)];}
 hazard={...target,type};selected=null;drag=null;resetClock();sfx(type==='crack'?'crack':type==='dry'?'dry':'jam');announce(HAZARDS[type].title+' '+HAZARDS[type].hint);
}
function finishWork(){let a=work;work=null;let p=position(a.r,a.c);jobs[a.type]++;hazard=null;
 if(a.type==='crack'){let i=placed.get(key(a.r,a.c));placed.delete(key(a.r,a.c));brokenTile={i,x:p.x+S/2,y:p.y+S/2,start:now};burst(p.x+S/2,p.y+S/2,'#eacbaa',32);repair={r:a.r,c:a.c,source:'crack'};announce('Cracked tile removed. Install the correct replacement.');}
 else if(a.type==='dry'){burst(p.x+S/2,p.y+S/2,'#eacbaa',26);announce('Fresh mortar applied. Continue tiling.');nextEmergency();}
 else{burst(270,650,'#ffc761',25);announce('Lift restored. Continue tiling.');nextEmergency();}
 sfx('fix');resetClock();
}
// V15: streak milestones and permanent personal achievements.
const ACH=[{id:'apprentice',name:'Apprentice',desc:'Install 25 tiles in one job',goal:25,stat:'score',icon:'25'},{id:'journeyman',name:'Journeyman',desc:'Install 50 tiles in one job',goal:50,stat:'score',icon:'50'},{id:'master',name:'Master Craftsman',desc:'Install 100 tiles in one job',goal:100,stat:'score',icon:'100'},{id:'perfect',name:'The Perfectionist',desc:'50 consecutive correct tiles',goal:50,stat:'peak',icon:'50'},{id:'plumber',name:'The Plumber',desc:'Seal 25 leaks in one job',goal:25,stat:'repairs',icon:'P'},{id:'unbreakable',name:'Unbreakable',desc:'Recover after two consecutive mistakes',goal:1,stat:'recovered',icon:'U'},{id:'legend',name:'Tek-Mortar Legend',desc:'Install 250 tiles in one job',goal:250,stat:'score',icon:'250'}];
let record={score:best,peak:0,repairs:0,recovered:0},peak=0,repairs=0,recovered=0,reward=null,bonusTiles=0,bonusActive=false,notices=[],notice=null,achievementOpened=false,resumeFromAchievements=false;
try{let saved=JSON.parse(localStorage.getItem('tekmortar-v13-record')||'{}');for(let k of Object.keys(record))record[k]=Math.max(record[k],Number(saved[k])||0)}catch(e){}
const earned=a=>record[a.stat]>=a.goal;
function badgeLabel(){ $('achBtn').textContent='★ '+ACH.filter(earned).length+'/'+ACH.length; }
function updateRecord(){let old=ACH.filter(earned).map(a=>a.id);for(let [k,v] of Object.entries({score,peak,repairs,recovered}))record[k]=Math.max(record[k],v);try{localStorage.setItem('tekmortar-v13-record',JSON.stringify(record))}catch(e){}for(let a of ACH)if(earned(a)&&!old.includes(a.id))notices.push(a);badgeLabel();}
function openAchievements(){if(state==='falling'||reviewScene||dizzyScene)return;if(achievementOpened){closeAchievements();return}resumeFromAchievements=state==='playing';if(resumeFromAchievements)pause();achievementOpened=true;$('achSummary').textContent=`${ACH.filter(earned).length} of ${ACH.length} unlocked · Best score ${record.score} · Best streak ${record.peak}`;$('achList').replaceChildren(...ACH.map(a=>{let e=document.createElement('div');e.className='achievement'+(earned(a)?' earned':'');let v=Math.min(a.goal,record[a.stat]);e.innerHTML=`<span class="medal">${a.icon}</span><div class="achText"><b>${a.name}</b>${a.desc}<div class="achBar"><i style="width:${v/a.goal*100}%"></i></div>${earned(a)?'UNLOCKED':v+' / '+a.goal}</div>`;return e}));$('achModal').hidden=false;$('achClose').focus();}
function closeAchievements(){if(!achievementOpened)return;achievementOpened=false;$('achModal').hidden=true;if(resumeFromAchievements&&state==='paused')pause();resumeFromAchievements=false;$('achBtn').blur();}
$('achBtn').onclick=openAchievements;$('achClose').onclick=closeAchievements;badgeLabel();
const MILESTONES={5:['NICE WORK!','5 correct in a row','#ffe0a0'],10:['PROFESSIONAL','10 correct in a row','#ffe06c'],25:['MASTER INSTALLER','+2s for the next 3 tiles','#ffe28b'],50:['TILE MACHINE','+2s for the next 5 tiles','#ff9e53'],100:['TEK-MORTAR LEGEND','+2s for the next 8 tiles','#e9b5ff']};
function milestone(){let m=MILESTONES[streak];if(!m)return;reward={title:m[0],desc:m[1],color:m[2],start:now,end:now+2600};if(streak===25||streak===50||streak===100)bonusTiles+=streak===25?3:streak===50?5:8;sfx('milestone');let p=position(row,Math.min(col,N-1));burst(p.x+S/2,p.y+S/2,m[2],streak>=25?42:20);}
function drawRewards(){if(state==='over'||state==='falling')return;if(state==='playing'&&!notice&&notices.length){notice={a:notices.shift(),start:now,end:now+3400};sfx('achievement')}if(notice&&now>=notice.end)notice=null;
 if(client||changeVisible())return;let x=1220,y=199,w=410,h=57;
 if(reward&&now<reward.end){let f=Math.min(1,(now-reward.start)/160,(reward.end-now)/250);g.save();g.globalAlpha=Math.max(0,f);wood(x,y,w,h,10,reward.color);txt(reward.title,x+w/2,y+18,21,'#8c4d2c','center');txt(reward.desc,x+w/2,y+40,15,'#78533b','center');g.restore()}
 else if(bonusTiles>0||bonusActive){wood(x,y,w,h,10,'#ffda7a');txt('OVERTIME +2s',x+w/2,y+18,21,'#8c4d2c','center');txt(`${bonusTiles+(bonusActive?1:0)} boosted placements left`,x+w/2,y+40,16,'#78533b','center')}
 if(notice){let f=Math.min(1,(now-notice.start)/160,(notice.end-now)/300);g.save();g.globalAlpha=Math.max(0,f);wood(1220,263,410,57,8,'#d5a44f');txt('★ ACHIEVEMENT UNLOCKED',1425,280,17,'#98562e','center',null);txt(notice.a.name,1425,303,19,'#69412d','center',null);g.restore()}
 if(streak>=50){let p=clamp((Math.sin(now/120)+1)/2,0,1);g.save();g.globalAlpha=.4+.3*p;g.shadowColor=streak>=100?'#e6a6ff':'#ff8d24';g.shadowBlur=18;rect(536,12,216,59,'#0000',8,streak>=100?'#e6a6ff':'#ff993d',3);g.restore()}
}
// V15: responsive, original synthesized construction/arcade feedback.
let audio=null, master=null, noiseBuffer=null, soundOn=true;
try{soundOn=localStorage.getItem('tekmortar-sfx')!=='off'}catch(e){}
function soundLabel(){ $('sound').textContent=soundOn?'SFX ON':'SFX OFF';$('sound').setAttribute('aria-pressed',String(soundOn)); }
function unlockAudio(){if(!soundOn)return;try{if(!audio){audio=new (window.AudioContext||window.webkitAudioContext)();master=audio.createGain();master.gain.value=.43;let comp=audio.createDynamicsCompressor();master.connect(comp);comp.connect(audio.destination);noiseBuffer=audio.createBuffer(1,Math.ceil(audio.sampleRate*.45),audio.sampleRate);let d=noiseBuffer.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;}if(audio.state==='suspended')audio.resume().catch(()=>{});}catch(e){}}
function tone(freq,dur=.1,vol=.12,type='sine',delay=0,end=freq){if(!soundOn||!audio||!master)return;let t=audio.currentTime+delay,o=audio.createOscillator(),a=audio.createGain();o.type=type;o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,end),t+dur);a.gain.setValueAtTime(.0001,t);a.gain.linearRampToValueAtTime(vol,t+.006);a.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(a);a.connect(master);o.start(t);o.stop(t+dur+.01);}
function grit(dur=.12,vol=.13,freq=1400,delay=0,type='bandpass'){if(!soundOn||!audio||!noiseBuffer)return;let t=audio.currentTime+delay,n=audio.createBufferSource(),a=audio.createGain(),f=audio.createBiquadFilter();n.buffer=noiseBuffer;f.type=type;f.frequency.value=freq;f.Q.value=.8;a.gain.setValueAtTime(vol,t);a.gain.exponentialRampToValueAtTime(.0001,t+dur);n.connect(f);f.connect(a);a.connect(master);n.start(t);n.stop(t+dur);}
const notes=[392,440,494,523,587,659,698,784,880,988];
function sfx(which){if(!soundOn)return;unlockAudio();switch(which){
case 'milestone':[587,740,880,1175].forEach((f,i)=>tone(f,.15,.09,'triangle',i*.06));break;
case 'achievement':[660,880,1109,1320].forEach((f,i)=>tone(f,.18,.085,'sine',i*.085));break;
case 'client':tone(294,.13,.09,'triangle');tone(220,.19,.08,'triangle',.15);break;case 'change':tone(392,.10,.09,'triangle');tone(330,.10,.09,'triangle',.12);tone(523,.22,.10,'triangle',.24);break;
 case 'pick':tone(520,.06,.045,'triangle',0,660);break;
case 'start':tone(440,.09,.10,'triangle');tone(660,.18,.09,'triangle',.09);break;
case 'place':grit(.14,.17,1250);tone(155,.12,.19,'triangle',0,83);tone(2350,.055,.09,'sine',.013,1560);tone(notes[Math.min(9,Math.max(0,(streak-1)%10))],.20,.115,'triangle',.055);break;
case 'row':[392,523,659,784,1047,1319].forEach((f,i)=>tone(f,.18+(i>2?.05:0),.095,'triangle',.045*i));tone(156,.24,.12,'triangle',0,82);tone(196,.22,.10,'triangle',.06,110);grit(.09,.16,2100,0,'bandpass');grit(.28,.07,520,.08,'lowpass');grit(.22,.05,3400,.19,'highpass');break;
case 'section':tone(220,.45,.07,'triangle',.48,110);grit(.38,.045,620,.68,'lowpass');[659,784,1047].forEach((f,i)=>tone(f,.25,.075,'sine',1.12+i*.08));break;
case 'flex':[523,659,784,1047,1319].forEach((f,i)=>tone(f,.25,.10,'triangle',.085*i));break;
case 'leak':grit(.43,.18,2500,0,'highpass');tone(230,.2,.11,'triangle',0,120);break;
case 'seal':tone(170,.12,.18,'triangle',0,70);grit(.17,.10,1000);tone(740,.22,.1,'sine',.12,990);break;
case 'crack':grit(.17,.2,2600);tone(1050,.09,.12,'triangle',0,400);break;case 'dry':grit(.3,.12,900);break;case 'jam':tone(110,.28,.13,'square',0,60);break;case 'fix':grit(.12,.11,1300);tone(440,.10,.1,'triangle');tone(880,.18,.1,'triangle',.1);break;case 'wrong':tone(190,.19,.13,'triangle',0,90);break;
case 'fall':tone(220,.38,.14,'triangle',0,45);for(let i=0;i<6;i++){grit(.12,.14,1800+i*120,.12+i*.12);tone(250+i*70,.09,.06,'triangle',.12+i*.12,110);}break;
}}
function toggleSound(){soundOn=!soundOn;try{localStorage.setItem('tekmortar-sfx',soundOn?'on':'off')}catch(e){}if(master)master.gain.value=soundOn?.43:0;soundLabel();if(soundOn)sfx('pick')}
$('sound').onclick=toggleSound;soundLabel();
let impacts=[],rowSweep=null,scorePulse=0,wrongFlash=0,wrongTarget=null;
function impact(a){let p=position(a.r,a.c);impacts.push({r:a.r,c:a.c,start:now,life:760});scorePulse=now+320;burst(p.x+S/2,p.y+S/2,'#f4d8a0',24);burst(p.x+S/2,p.y+S/2,'#ffdf80',12);}
function sparkle(x,y,size,alpha){g.save();g.globalAlpha=alpha;g.fillStyle='#fff4b4';g.beginPath();g.moveTo(x,y-size);g.lineTo(x+size*.24,y-size*.24);g.lineTo(x+size,y);g.lineTo(x+size*.24,y+size*.24);g.lineTo(x,y+size);g.lineTo(x-size*.24,y+size*.24);g.lineTo(x-size,y);g.lineTo(x-size*.24,y-size*.24);g.closePath();g.fill();g.restore()}
function sheen(p,f){g.save();g.beginPath();g.rect(p.x+5,p.y+5,S-10,S-10);g.clip();let x=p.x-S+f*S*3;let gr=g.createLinearGradient(x-25,p.y,x+25,p.y+20);gr.addColorStop(0,'#fff7c500');gr.addColorStop(.5,'#fff8d2a8');gr.addColorStop(1,'#fff7c500');g.fillStyle=gr;g.beginPath();g.moveTo(x-42,p.y+S);g.lineTo(x+12,p.y+S);g.lineTo(x+70,p.y);g.lineTo(x+16,p.y);g.closePath();g.fill();g.restore();}
function feedback(){if(state==='falling'||state==='over')return;impacts=impacts.filter(a=>now-a.start<a.life);for(let a of impacts){let p=position(a.r,a.c),f=clamp((now-a.start)/a.life,0,1),cx=p.x+S/2,cy=p.y+S/2;g.save();g.globalAlpha=(1-f)*.75;g.strokeStyle='#ffe38a';g.lineWidth=3*(1-f)+1;g.strokeRect(p.x+4-f*10,p.y+4-f*10,S-8+f*20,S-8+f*20);g.restore();if(f<.56)sheen(p,f/.56);for(let j=0;j<5;j++){let an=j*Math.PI*2/5+.4; sparkle(cx+Math.cos(an)*(S*.44+f*30),cy+Math.sin(an)*(S*.44+f*30),10*(1-f)+2,1-f)}g.save();g.globalAlpha=Math.min(1,(1-f)*3);txt('+1',cx,cy-18-ease(f)*75,34,'#ffe579','center');g.restore();}
if(rowSweep){let t=now-rowSweep.start;if(t>1280)rowSweep=null;else{let p0=position(rowSweep.r,0),midX=X+N*S/2,baseY=p0.y+S/2,f=clamp(t/1280,0,1),glow=Math.sin(Math.min(1,t/700)*Math.PI);g.save();g.globalAlpha=.16*(1-f);let gr=g.createLinearGradient(X,p0.y-16,X,p0.y+S+16);gr.addColorStop(0,'#fff7cf00');gr.addColorStop(.5,'#fff0aa');gr.addColorStop(1,'#fff7cf00');g.fillStyle=gr;g.fillRect(X-8,p0.y-16,N*S+16,S+32);g.restore();for(let c=0;c<N;c++){let ft=(t-c*45)/520;if(ft>=0&&ft<1.05){let p=position(rowSweep.r,c),cx=p.x+S/2,cy=p.y+S/2;sheen(p,clamp(ft,0,1));g.save();g.globalAlpha=(1-Math.min(1,ft));g.strokeStyle='#ffe49a';g.lineWidth=4-2*Math.min(1,ft);g.strokeRect(p.x+6-ft*8,p.y+6-ft*8,S-12+ft*16,S-12+ft*16);g.restore();sparkle(cx,cy-S*.28,16+12*Math.sin(Math.PI*Math.min(1,ft)),1-Math.min(1,ft));sparkle(cx-S*.23,cy,8+8*Math.sin(Math.PI*Math.min(1,ft)),.9-(Math.min(1,ft)*.9));sparkle(cx+S*.23,cy,8+8*Math.sin(Math.PI*Math.min(1,ft)),.9-(Math.min(1,ft)*.9));}}g.save();g.globalAlpha=Math.min(1,(1-f)*4);g.shadowColor='#ffe6a6';g.shadowBlur=18+8*glow;if(t<ROW_MOVE_MS||sectionShift&&t<SHIFT_HOLD_MS+150){txt(sectionShift?'WALL COMPLETE!':'ROW COMPLETE!',midX,p0.y+S*.43,38,'#fff2bc','center','#503023');txt(sectionShift?'NEXT SECTION':'6 / 6  ·  GREAT WORK',midX,p0.y+S*.70,18,'#fff6dd','center','#503023');}g.restore();}}
if(wrongTarget&&now<wrongFlash){let p=position(wrongTarget.r,wrongTarget.c),f=(wrongFlash-now)/380;g.save();g.globalAlpha=f*.7;rect(p.x+5,p.y+5,S-10,S-10,'#ff47383d',6,'#ff6250',5);g.restore();}
}


const LOCATIONS=[['Residential Bathroom',0,'#ffd17b'],['Luxury Kitchen',40,'#aad6c3'],['Grand Hotel',80,'#f5ce85'],['Roman Bathhouse',120,'#e8c197'],['Japanese Spa',160,'#b9d5a0'],['Luxury Penthouse',200,'#b7d7f5']];
const roomSources=["assets/backgrounds/room-a06485018c83.webp","assets/backgrounds/room-31067390c115.webp","assets/backgrounds/room-b3021664c0ad.webp","assets/backgrounds/room-0a56dec702a1.webp","assets/backgrounds/room-e633133a4a7a.webp","assets/ui/title-72a167902d26.webp"];
const rooms=roomSources.map((s,i)=>i===0?load(s):new Image());
function prefetchRoom(i){if(i>=rooms.length)return Promise.resolve();if(!rooms[i].getAttribute("src"))rooms[i].src=roomSources[i];return imageReady(rooms[i]);}
let locationIndex=0, pendingLocation=false, journey=null;
const JOURNEY_MS=1900;
function queueLocation(){if(locationIndex<5&&score>=LOCATIONS[locationIndex+1][1])pendingLocation=true;}
function startJourney(){pendingLocation=false;journey={start:now,to:locationIndex+1,swapped:false};selected=null;drag=null;announce('New job: '+LOCATIONS[journey.to][0]);sfx('row');}
function updateJourney(){let t=now-journey.start;if(!rooms[journey.to].naturalWidth){journey.start=now;return;}if(t>=JOURNEY_MS*.32&&!journey.swapped){locationIndex=journey.to;journey.swapped=true;prefetchRoom(locationIndex+1).catch(()=>{});webEvent("level_start",{level:locationIndex+1});sectionBase=row-1;sectionShift=liftMove=null;placed=new Map();for(let c=0;c<N;c++)placed.set(key(sectionBase,c),kind(sectionBase,c));impacts=[];rowSweep=null;particles=[];brokenTile=null;resetClock();}if(t>=JOURNEY_MS){journey=null;announce('Welcome to '+LOCATIONS[locationIndex][0]);}}
function drawLocation(){let loc=LOCATIONS[locationIndex];wood(1220,96,410,94,12,'#b8794d','#f4ddc2');txt('LEVEL '+(locationIndex+1)+' / 6',1238,118,15,'#97603d','left',null);txt(loc[0],1238,146,22,'#69412d','left',null);txt(locationIndex<5?'NEXT AT '+LOCATIONS[locationIndex+1][1]+' TILES':'FINAL LOCATION',1238,173,14,'#976b4d','left',null);}
function drawRoomSign(){wood(1055,106,460,145,18,'#dfad65');rect(1065,116,440,126,'#ffcf80',11,'#f7e1a9',3);rect(1150,123,350,32,'#5b3320',8);txt('CURRENT ACTION',1325,139,24,'#fff2d6','center');drawTool('trowel',1104,190,68,-.15,0);}
function drawJourney(){if(!journey)return;let f=clamp((now-journey.start)/JOURNEY_MS,0,1),a=Math.min(1,f/.18,(1-f)/.25),loc=LOCATIONS[journey.to];g.save();g.globalAlpha=a*.86;rect(0,82,W,H-82,'#211810');g.globalAlpha=a;wood(380,310,888,285,22,loc[2]);txt('JOB '+(journey.to+1)+' / 6',824,365,32,'#98562e','center');txt(loc[0].toUpperCase(),824,435,52,'#69412d','center');txt('New location · same streak · keep climbing',824,496,25,'#78533b','center');rect(540,550,568,9,'#26160f',4);rect(540,550,568*f,9,loc[2],4);g.restore();}
function reviewForMistakes(m){
 const clients=['Mia','Ethan','Sophia','Marcus','Naomi','Elena'], jobs=['bathroom tile wall','kitchen backsplash','hotel feature wall','roman bathhouse wall','spa tile feature','penthouse wall'];
 let stars=5,text='Absolutely flawless work. Clean layout, fast install, and the room looks incredible.';
 if(m===1){stars=5;text='Great job overall. There was one small stumble, but the final result still looks fantastic.';}
 else if(m===2){stars=4;text='Really happy with the finished wall. A couple of mistakes happened, but the contractor recovered well.';}
 else if(m>=3&&m<=4){stars=4;text='The install turned out nicely. The process had a few bumps, but the end result is solid.';}
 else if(m>=5&&m<=6){stars=3;text='The tile work looks good in the end, although there were several mistakes during the job.';}
 else if(m>=7){stars=2;text='The wall was eventually finished, but there were too many mistakes along the way for a smooth experience.';}
 return {name:clients[locationIndex%clients.length],job:jobs[locationIndex%jobs.length],stars,text};
}
function showScene(mode,data){
 $('scene').hidden=false;$('sceneTag').textContent=mode==='review'?'LEVEL COMPLETE':'JOB FAILED';
 $('sceneBadge').textContent=mode==='review'?'CLIENT REVIEW':'BACK TO THE SHOP';
 $('sceneTitle').textContent=data.title;$('sceneDesc').textContent=data.desc;$('sceneArt').src=data.art;
 $('sceneReviewBox').hidden=!data.review;$('sceneMeta').textContent=data.meta||'';
 if(data.review){$('sceneStars').textContent='★'.repeat(data.review.stars)+'☆'.repeat(5-data.review.stars);$('sceneReview').innerHTML='<b>'+data.review.name+'</b> · '+data.review.job+'<br>'+data.review.text;}
 $('sceneCountdownBar').style.width='100%';
}
function hideScene(){$('scene').hidden=true;$('sceneArt').src='';}
function startReviewScene(){webEvent("level_complete",{level:locationIndex+1,score,mistakes:levelMistakes,rating:reviewForMistakes(levelMistakes).stars});
 const review=reviewForMistakes(levelMistakes),next=LOCATIONS[Math.min(LOCATIONS.length-1,locationIndex+1)][0];
 reviewScene={start:now,end:now+REVIEW_MS,review};
 showScene('review',{title:'Level Complete!',desc:'Beautiful install. Pack up the lift — next stop: '+next+'.',art:CELEB_GIF,review,meta:'Mistakes this level: '+levelMistakes+' · Next location: '+next});
 sfx('section');
}
function updateReviewScene(){
 const t=clamp((now-reviewScene.start)/(reviewScene.end-reviewScene.start),0,1);$('sceneCountdownBar').style.width=((1-t)*100)+'%';
 if(now>=reviewScene.end){if(!rooms[locationIndex+1].naturalWidth){$('sceneMeta').textContent='Preparing the next job…';$('retryArt').hidden=false;return;} $('retryArt').hidden=true;hideScene();reviewScene=null;levelMistakes=0;startJourney();}
}
function startDizzyScene(){webEvent("game_over",{score,level:locationIndex+1,peak});
 dizzyScene={start:now,end:now+DIZZY_MS};state='dizzy';
 showScene('dizzy',{title:'Too Many Mistakes',desc:'The installer got knocked dizzy after three mistakes in a row.',art:DIZZY_GIF,meta:'Tiles installed: '+score+' · Best streak: '+peak+' · Leaks sealed: '+repairs});
}
function updateDizzyScene(){
 const t=clamp((now-dizzyScene.start)/(dizzyScene.end-dizzyScene.start),0,1);$('sceneCountdownBar').style.width=((1-t)*100)+'%';
 if(now>=dizzyScene.end){hideScene();dizzyScene=null;state='over';modal('JOB COMPLETE',score+' TILES INSTALLED',`Lift level ${row} · Best streak ${peak} · ${repairs} leaks sealed · ${jobs.crack+jobs.dry+jobs.lift} other fixes · ${bonusWon} bonus rounds won. Personal best: ${best} tiles. Achievements: ${ACH.filter(earned).length}/${ACH.length}.`, 'TRY AGAIN');showResultsAndSave();}
}



const POWERS=[{id:'coffee',label:'COFFEE',key:'Z',color:'#f4c487',hint:'Half-speed clock for 15 decision seconds'},{id:'shield',label:'SHIELD',key:'X',color:'#a8d6f4',hint:'Protects your next mistake'},{id:'overtime',label:'OVERTIME',key:'C',color:'#ffda75',hint:'2 extra seconds for five tiles'},{id:'plumber',label:'PLUMBER',key:'V',color:'#83e8df',hint:'Automatically seals the next pipe leak'}];
let stock=[0,0,0,0],coffee=0,shield=false,overtime=0,plumber=false,bonusNext=30,bonusRound=null,bonusWon=0,powerMessage='',powerMessageUntil=0;
const powerRects=POWERS.map((p,i)=>({x:20+(i%2)*132,y:232+Math.floor(i/2)*28,w:128,h:26}));
function resetPowers(){stock=[0,0,0,0];coffee=0;shield=false;overtime=0;plumber=false;bonusNext=30;bonusRound=null;bonusWon=0;powerMessage='';powerMessageUntil=0;}
function powerNotice(t){powerMessage=t;powerMessageUntil=now+2200;announce(t)}
function givePower(i){stock[i]++;powerNotice(POWERS[i].label+' EARNED!');sfx('achievement')}
function usePower(i){if(state!=='playing'||client||journey||pendingLocation||install||sealing||work||now<flex||now<ascend||!stock[i])return; if((i===0&&coffee>0)||(i===1&&shield)||(i===2&&overtime>0)||(i===3&&plumber))return;stock[i]--;if(i===0)coffee=15;if(i===1)shield=true;if(i===2){overtime=5;limit+=2;clock+=2}if(i===3){plumber=true;autoPlug()}sfx('milestone');powerNotice(POWERS[i].hint);}
function autoPlug(){if(!plumber||!leak||sealing)return;plumber=false;sealing={...leak,start:now};selected=null;drag=null;powerNotice('Emergency plumber!');}
function endBonus(win){if(!bonusRound)return;bonusRound=null;if(win){bonusWon++;givePower(1);powerNotice('BONUS WON! +1 SHIELD');sfx('milestone')}else powerNotice('Bonus ended — keep climbing!');}
function maybeBonus(){if(!bonusRound&&score>=bonusNext&&col===0&&!leak&&!repair&&!hazard){bonusNext+=30;bonusRound={remaining:12,done:0};powerNotice('BONUS ROW: 6 tiles in 12 seconds!');sfx('row');}}
function drawBonusOnly(){if(bonusRound){wood(1220,326,410,43,8,'#d7a355');txt('BONUS '+bonusRound.done+'/6 · '+bonusRound.remaining.toFixed(1)+'s',1425,348,18,'#8c4d2c','center',null);}}
function drawPowers(){wood(19,218,264,71,7,'#b98b5c');txt('POWER-UPS',151,225,12,'#ffdf9d','center');for(let i=0;i<4;i++){let r=powerRects[i],p=POWERS[i],active=[coffee>0,shield,overtime>0,plumber][i];rect(r.x,r.y,r.w,r.h,active?'#78522e':stock[i]?'#4c392b':'#382820',5,active?p.color:stock[i]?'#a67c51':'#674d3d',active?2:1);txt(p.key+' '+p.label,r.x+6,r.y+13,12,stock[i]||active?p.color:'#ae9880');txt(active?(i===0?Math.ceil(coffee)+'s':i===2?overtime+'t':'ON'):('×'+stock[i]),r.x+r.w-5,r.y+13,12,active?p.color:'#e6d1ac','right');}
if(bonusRound){wood(955,95,235,35,5,'#ffdc76');txt('BONUS '+bonusRound.done+'/6 · '+bonusRound.remaining.toFixed(1)+'s',1072,112,17,'#ffe78f','center');}
else if(now<powerMessageUntil){wood(955,95,235,35,5,'#ffdc76');let t=powerMessage.length>25?powerMessage.slice(0,24)+'…':powerMessage;txt(t,1072,112,14,'#ffe7aa','center');}}


// Customer change order: only at an untouched row boundary, so completed tiles and repair patterns stay valid.
const CLIENT_ART={"enter":{"src":"assets/characters/client_art-c92c18b5eb33.webp","w":444,"h":444,"durations":[130,130,130,130,130,130,130,130]},"angry":{"src":"assets/characters/client_art-9cda785607b1.webp","w":443,"h":443,"durations":[180,180,180,180,180,180,180,180]},"exit":{"src":"assets/characters/client_art-2052cf45730a.webp","w":443,"h":443,"durations":[160,160,160,160,160,160,160,160]}};
const BREAK_CLIENT_ART={"enter":{"src":"assets/characters/break_client_art-2d8d3ce5bffa.webp","w":445,"h":444,"durations":[140,140,140,140,140,140,140,140]},"angry":{"src":"assets/characters/break_client_art-9ac500a9e9fa.webp","w":443,"h":443,"durations":[150,150,150,150,150,150,150,150]},"exit":{"src":"assets/characters/break_client_art-f41c3f2fcb22.webp","w":443,"h":443,"durations":[180,90,90,100,110,110,110,110,110,110,110,110,110,110,300]}};
const INSPECTOR_ART={"enter":{"src":"assets/characters/inspector_art-3597c015ade1.webp","w":364,"h":362,"durations":[150,150,150,150,150,150,150,150,150,150,150,150]},"angry":{"src":"assets/characters/inspector_art-613cf58a5950.webp","w":443,"h":443,"durations":[180,180,180,180,180,180,180,180]},"exit":{"src":"assets/characters/inspector_art-b23a253f93a9.webp","w":362,"h":362,"durations":[140,140,140,140,140,140,140,140,140,140,140,140]}};
const AUDITOR_ART={"enter":{"src":"assets/characters/auditor_art-6055dc61712f.webp","w":360,"h":360,"durations":[130,130,130,130,130,130,130,130,130,130,130,130]},"angry":{"src":"assets/characters/auditor_art-d5bd589e8852.webp","w":443,"h":443,"durations":[160,160,160,160,160,160,160,160]},"inspect":{"src":"assets/characters/auditor_art-a74a07310c71.webp","w":315,"h":311,"durations":[130,130,130,130,130,130,130,130,130,130,130,130,130,130,130,130]},"exit":{"src":"assets/characters/auditor_art-8785af99b9cb.webp","w":362,"h":362,"durations":[120,120,120,120,120,120,120,120,120,120,120,120]}};
for(const a of [...Object.values(AUDITOR_ART),...Object.values(CLIENT_ART),...Object.values(BREAK_CLIENT_ART),...Object.values(INSPECTOR_ART)]){a.image=new Image();a.durations=a.durations.map(fast);a.ms=a.durations.reduce((sum,t)=>sum+t,0);}
const CLIENT_ANGRY_MS=CLIENT_ART.angry.ms*1.6;
let client=null, nextClient=12, clientCount=0, clientNoticeUntil=0, clientChange=null;
let customerRepairs=[], customerDebris=[], breakCount=0, brokenCount=0;
let auditorHidden=false,auditorShuffle=null,auditorCount=0;
const AUDIT_HOLD=()=>AUDITOR_ART.angry.ms+AUDITOR_ART.inspect.ms+450;
let trayOrder=[0,1,2,3,4],trayShuffle=null,inspectorMortar=false,clientDeck=[],lastClientType=null,inspectorCount=0;
const clientArt=()=>client?.type==='auditor'?AUDITOR_ART:client?.type==='inspector'?INSPECTOR_ART:client?.type==='break'?BREAK_CLIENT_ART:CLIENT_ART;
const clientAngryDuration=()=>client?.type==='auditor'?AUDIT_HOLD():client?.type==='inspector'?INSPECTOR_ART.angry.ms*2:client?.type==='break'?BREAK_CLIENT_ART.angry.ms*1.6:CLIENT_ANGRY_MS;
function breakCustomerTiles(count=2){
 let candidates=[];for(let r=sectionBase;r<=row;r++)for(let c=0;c<N;c++)if(placed.has(key(r,c)))candidates.push({r,c});
 for(let i=candidates.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[candidates[i],candidates[j]]=[candidates[j],candidates[i]];}
 customerRepairs=candidates.slice(0,count).map(a=>({...a,source:'customer'}));
 for(let a of customerRepairs){let p=position(a.r,a.c),i=placed.get(key(a.r,a.c));placed.delete(key(a.r,a.c));
  customerDebris.push({i,x:p.x+S/2,y:p.y+S/2,start:now});burst(p.x+S/2,p.y+S/2,'#ecd3b0',36);burst(p.x+S/2,p.y+S/2,'#ffb17c',12);}
 client.changed=true;clientCount++;breakCount++;brokenCount+=customerRepairs.length;sfx('crack');announce(count===1?'One tile broken! Replace it, then apply mortar.':'Two tiles broken! Replace both damaged tiles.');
}
function drawCustomerDamage(){
 if(state==='falling'||state==='over')return;
 for(const a of [...(repair?.source==='customer'?[repair]:[]),...customerRepairs]){let p=position(a.r,a.c),pulse=.65+.35*Math.sin(now/130);g.save();g.shadowColor='#ff6f48';g.shadowBlur=12*pulse;g.setLineDash([9,5]);rect(p.x+5,p.y+5,S-10,S-10,'#6e211b22',5,'#ff8e65',4);g.setLineDash([]);g.restore();if(!install||install.r!==a.r||install.c!==a.c)txt('REPLACE',p.x+S/2,p.y+S*.55,19,'#ffb18b','center');}
 customerDebris=customerDebris.filter(a=>now-a.start<850);for(const a of customerDebris){let t=(now-a.start)/850;for(let j=0;j<4;j++){g.save();g.globalAlpha=1-t;g.translate(a.x+(j%2-.5)*(S/2+180*t),a.y+(Math.floor(j/2)-.5)*S/2+310*t*t);g.rotate((j%2?1:-1)*t*2);g.beginPath();g.rect(-S/4,-S/4,S/2,S/2);g.clip();tile(a.i,-(j%2)*S/2-S/4,-Math.floor(j/2)*S/2-S/4,S,S);g.restore();}}
}
function customerRemaining(){return customerRepairs.length+(repair?.source==='customer'?1:0);}

const changeVisible=()=>!!clientChange&&(state==='playing'||state==='paused')&&!leak&&!repair&&!hazard&&!work&&!sealing&&!journey&&clientChange.row===row&&(!!client?.changed||now<clientNoticeUntil&&col===0);
function clientPhase(){if(!client)return null;let t=Math.max(0,now-client.start), art=clientArt();return t<art.enter.ms?'enter':t<art.enter.ms+clientAngryDuration()?'angry':'exit';}
function canClient(){return visitorsReady&&score>=nextClient&&col===0&&!leak&&!repair&&!hazard&&!work&&!sealing&&!install&&!bonusRound&&!journey&&!pendingLocation;}
function shuffleList(a){for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function nextClientType(){if(!clientDeck.length){clientDeck=shuffleList(['pattern','break','inspector','auditor']);if(clientDeck[0]===lastClientType)[clientDeck[0],clientDeck[1]]=[clientDeck[1],clientDeck[0]];}return lastClientType=clientDeck.shift();}
function startClient(){client={start:now,r:row,old:pat(row).slice(),changed:false,type:nextClientType()};clientChange=null;clientNoticeUntil=0;selected=null;drag=null;announce('Customer incoming!');sfx('client');}
function changeClientPattern(){let a=client.old;let b=Math.random()<.5?[a[1],a[2],a[0]]:[a[2],a[0],a[1]];clientPatterns.set(client.r,b);clientChange={row:client.r,old:a.slice(),next:b.slice(),at:now};client.changed=true;clientCount++;sfx('change');announce('Change order! Follow the new tile pattern.');}
function inspectorDamage(){let old=trayOrder.slice(),next=shuffleList(old.slice());if(next.every((v,i)=>v===old[i]))next.push(next.shift());trayOrder=next;trayShuffle={old,start:now};inspectorMortar=true;inspectorCount++;breakCustomerTiles(1);sfx('change');announce('Inspection failed! Tiles shuffled. Replace the broken tile, then apply mortar.');}
function requireInspectorMortar(){inspectorMortar=false;hazard={r:row,c:col,type:'dry'};selected=null;drag=null;resetClock();sfx('dry');announce('Apply fresh mortar to the next tile.');}

// The fourth visitor conceals the answer, then breaks a tile and rearranges the previous row.
function auditorBurst(){
 const r=row-1,c=Math.floor(Math.random()*N); if(!placed.has(key(r,c)))return;
 auditorHidden=true;auditorCount++;clientCount++;client.changed=true;client.auditTarget={r,c};
 const p=position(r,c),i=placed.get(key(r,c));leak={r,c};placed.delete(key(r,c));
 customerDebris.push({i,x:p.x+S/2,y:p.y+S/2,start:now});burst(p.x+S/2,p.y+S/2,'#82dbf4',38);burst(p.x+S/2,p.y+S/2,'#ead0a8',20);sfx('leak');announce('Inspector blocked the pattern! Pipe burst.');
}
function auditorRearrange(){
 const {r,c}=client.auditTarget, old=pat(r).slice(), fixed=c%3, others=[0,1,2].filter(i=>i!==fixed), [a,b]=others;
 let next=old.slice();[next[a],next[b]]=[next[b],next[a]];
 // Swap the two other motifs in both repeats. The pipe opening stays fixed, and its twin is still visible.
 const moves=[];for(let j=0;j<N;j++){if(j===c)continue;let k=j%3===a?j-a+b:j%3===b?j-b+a:j; if(k!==j)moves.push({from:j,to:k,i:placed.get(key(r,j))});}
 clientPatterns.set(r,next);for(let j=0;j<N;j++)if(j!==c)placed.set(key(r,j),next[j%3]);
 auditorShuffle={r,moves,start:now};client.shuffled=true;sfx('change');announce('Previous row shuffled. Use the remaining tiles to solve the repair.');
}
function updateAuditor(){
 const t=now-client.start-AUDITOR_ART.enter.ms;
 if(t>=0)auditorHidden=true;
 if(t>=AUDITOR_ART.angry.ms*.62&&!client.changed)auditorBurst();
 if(t>=AUDITOR_ART.angry.ms+220&&client.auditTarget&&!client.shuffled)auditorRearrange();
 if(t>=AUDIT_HOLD()+AUDITOR_ART.exit.ms){client=null;nextClient=score+Math.max(12,24-Math.floor(score/40)*2)+Math.floor(Math.random()*7);resetClock();announce('Seal the leak, then infer the missing tile from the row.');autoPlug();}
}
function contactShadow(x,y,rx,ry=8){if(rx<2||x+rx<0||x-rx>W)return;g.save();g.translate(x,y);g.scale(rx,ry);let q=g.createRadialGradient(0,0,0,0,0,1);q.addColorStop(0,'rgba(42,26,15,.38)');q.addColorStop(.55,'rgba(42,26,15,.20)');q.addColorStop(1,'rgba(42,26,15,0)');g.fillStyle=q;g.fillRect(-1,-1,2,2);g.restore();}
const footCanvas=document.createElement('canvas'),footCtx=footCanvas.getContext('2d',{willReadFrequently:true}),footCache=new WeakMap();
function visitorShadow(im,j,w,h,x,y,scale){if(!im.complete||!im.naturalWidth)return;let frames=footCache.get(im);if(!frames){frames=new Map();footCache.set(im,frames);}if(!frames.has(j)){footCanvas.width=w;footCanvas.height=h;footCtx.clearRect(0,0,w,h);footCtx.drawImage(im,j%4*w,Math.floor(j/4)*h,w,h,0,0,w,h);const d=footCtx.getImageData(0,0,w,h).data;let bottom=-1,left=w,right=-1;for(let yy=h-1;yy>=0&&bottom<0;yy--)for(let xx=0;xx<w;xx++)if(d[(yy*w+xx)*4+3]>160){bottom=yy;break;}if(bottom>=0)for(let yy=Math.max(0,bottom-30);yy<=bottom;yy++)for(let xx=0;xx<w;xx++)if(d[(yy*w+xx)*4+3]>160){left=Math.min(left,xx);right=Math.max(right,xx);}frames.set(j,{bottom,left,right});}let f=frames.get(j);if(f.bottom<0)return;contactShadow(x+(f.left+f.right)*scale/2,y+f.bottom*scale+3,Math.max(12,(f.right-f.left)*scale*.62),8);}
function drawAuditor(){
 const phase=clientPhase(),t=now-client.start-AUDITOR_ART.enter.ms;
 let name=phase,elapsed=phase==='enter'?now-client.start:phase==='exit'?t-AUDIT_HOLD():t;
 if(phase==='angry'&&t>=AUDITOR_ART.angry.ms){name='inspect';elapsed=t-AUDITOR_ART.angry.ms;}
 const a=AUDITOR_ART[name];if(!a.image.complete||!a.image.naturalWidth)return;
 let local=clamp(elapsed,0,a.ms-.01),j=0;while(j<a.durations.length-1&&local>=a.durations[j])local-=a.durations[j++];
 const info={enter:[356/343,353,182],angry:[356/428,437,240],inspect:[356/295,306,176],exit:[356/344,357,202]}[name], [scale,feet,center]=info;
 let x=1154-center*scale,y=FLOOR_Y-feet*scale;
 if(name==='enter')x+=500*(1-smooth(clamp(elapsed/a.ms,0,1)));
 if(name==='exit')x+=560*smooth(clamp(elapsed/a.ms,0,1));
 visitorShadow(a.image,j,a.w,a.h,x,y,scale);g.save();g.drawImage(a.image,j%4*a.w,Math.floor(j/4)*a.h,a.w,a.h,x,y,a.w*scale,a.h*scale);g.restore();
 if(phase==='angry'){wood(1230,302,400,112,12,'#b26b46','#f9e1bc');txt(client.shuffled?'PATTERN BLOCKED':client.changed?'PIPE BURST!':'LET ME INSPECT…',1430,327,21,'#914528','center',null);txt(client.shuffled?'Previous row shuffled':client.changed?'Now let’s see your work.':'No peeking at the guide.',1430,359,17,'#69412d','center',null);txt('STRICT INSPECTOR',1430,388,15,'#9a492c','center',null);}
}
function drawAuditorShuffle(){if(!auditorShuffle)return;const f=clamp((now-auditorShuffle.start)/650,0,1);if(f>=1){auditorShuffle=null;return;}g.save();g.beginPath();g.rect(X,Y,N*S,4*S);g.clip();for(const m of auditorShuffle.moves){let p=position(auditorShuffle.r,m.from),q=position(auditorShuffle.r,m.to),e=smooth(f),sz=S*(1-.12*Math.sin(Math.PI*f)),xx=p.x+(q.x-p.x)*e+(S-sz)/2,yy=p.y+(m.to>m.from?-1:1)*25*Math.sin(Math.PI*f)+(S-sz)/2;tile(m.i,xx,yy,sz,sz);}g.restore();}
function updateClient(){if(client.type==='auditor'){updateAuditor();return;}let t=now-client.start, art=clientArt(), e=art.enter.ms,a=clientAngryDuration(),x=art.exit.ms;
 if(!client.changed&&t>=e+art.angry.durations.slice(0,3).reduce((v,k)=>v+k,0)){if(client.type==='inspector')inspectorDamage();else if(client.type==='break')breakCustomerTiles();else changeClientPattern();}
 if(t>=e+a+x){let wasInspector=client.type==='inspector',wasBreak=client.type==='break'||wasInspector;client=null;nextClient=score+Math.max(12,24-Math.floor(score/40)*2)+Math.floor(Math.random()*7);
 if(wasBreak){repair=customerRepairs.shift()||null;resetClock();announce(wasInspector?'Replace the broken tile, then apply mortar.':'Replace both damaged tiles before continuing.');if(wasInspector&&!repair)requireInspectorMortar();}else{clientNoticeUntil=now+3200;announce('New pattern approved. Continue installing!');}}}
function drawBreakClient(){
 const phase=clientPhase(),art=clientArt(),a=art[phase], elapsed=Math.max(0,now-client.start-(phase==='angry'?art.enter.ms:phase==='exit'?art.enter.ms+clientAngryDuration():0));
 const local=phase==='angry'?elapsed%a.ms:Math.min(elapsed,a.ms-.001);let j=0,rem=local;while(j<a.durations.length-1&&rem>=a.durations[j])rem-=a.durations[j++];
 // Match the existing customer's approximately 310px head-to-boot height, not the GIF canvas size.
 const scale=phase==='enter'?310/405*1.15:310/423*1.15, floor=FLOOR_Y;let x=1290,y=floor-(phase==='enter'?418:432)*scale;
 if(phase==='enter')x+=145*(1-cosine(clamp(elapsed/a.ms,0,1)));
 g.save();g.beginPath();g.rect(1210,240,W-1210,580);g.clip();visitorShadow(a.image,j,a.w,a.h,x,y,scale);
 // Blend adjacent poses with actual per-frame timing, including all 15 exit frames.
 let n=j+1<a.durations.length?j+1:phase==='angry'?0:j, blend=n===j?0:smooth(clamp((rem/a.durations[j]-.82)/.18,0,1));
 if(poseCanvas.width!==a.w||poseCanvas.height!==a.h){poseCanvas.width=a.w;poseCanvas.height=a.h;}poseCtx.clearRect(0,0,a.w,a.h);poseCtx.globalCompositeOperation='source-over';poseCtx.globalAlpha=1-blend;poseCtx.drawImage(a.image,j%4*a.w,Math.floor(j/4)*a.h,a.w,a.h,0,0,a.w,a.h);if(blend){poseCtx.globalCompositeOperation='lighter';poseCtx.globalAlpha=blend;poseCtx.drawImage(a.image,n%4*a.w,Math.floor(n/4)*a.h,a.w,a.h,0,0,a.w,a.h);}poseCtx.globalAlpha=1;poseCtx.globalCompositeOperation='source-over';g.drawImage(poseCanvas,x,y,a.w*scale,a.h*scale);g.restore();
 if(phase==='angry'){wood(1242,402,342,65,11,'#ff8d66');txt(client.changed?'Fix those tiles!':'This is unacceptable!',1413,424,23,'#69412d','center',null);txt(client.changed?'2 TILES BROKEN!':'ANGRY CUSTOMER',1413,447,16,'#b8583b','center',null);}
}
function drawInspector(){
 const phase=clientPhase(),a=INSPECTOR_ART[phase],elapsed=Math.max(0,now-client.start-(phase==='angry'?INSPECTOR_ART.enter.ms:phase==='exit'?INSPECTOR_ART.enter.ms+clientAngryDuration():0));
 let local=phase==='angry'?elapsed%a.ms:Math.min(elapsed,a.ms-.001),j=0;while(j<a.durations.length-1&&local>=a.durations[j])local-=a.durations[j++];
 if(!a.image.complete||!a.image.naturalWidth)return;
 const scale=phase==='angry'?356/429:356/333, floor=FLOOR_Y;
 let x=phase==='angry'?1450-236*scale:1450-181*scale,y=floor-(phase==='angry'?435:phase==='enter'?345:354)*scale;
 if(phase==='enter')x+=110*(1-smooth(clamp(elapsed/a.ms,0,1)));
 if(phase==='exit')x+=225*smooth(clamp((elapsed/a.ms-.58)/.42,0,1));
 // Match the existing human sprite height and preserve the original frame sequence.
 g.save();g.beginPath();g.rect(1210,220,W-1210,600);g.clip();visitorShadow(a.image,j,a.w,a.h,x,y,scale);g.drawImage(a.image,j%4*a.w,Math.floor(j/4)*a.h,a.w,a.h,x,y,a.w*scale,a.h*scale);g.restore();
 if(phase==='angry'){wood(1230,300,400,100,12,'#bd7043','#f9e1bc');txt(client.changed?'INSPECTION FAILED':'NOT GOOD ENOUGH!',1430,322,22,'#9a492c','center',null);txt(client.changed?'Tiles shuffled · 1 broken':'Let me see your work…',1430,350,18,'#69412d','center',null);txt(client.changed?'Fresh mortar required next':'INSPECTOR',1430,376,16,'#9a492c','center',null);}
}
function drawClient(){
 if(!client)return;if(client.type==='auditor'){drawAuditor();return;}if(client.type==='inspector'){drawInspector();return;}if(client.type==='break'){drawBreakClient();return;}const phase=clientPhase(),a=CLIENT_ART[phase];
 const elapsed=Math.max(0,now-client.start-(phase==='angry'?CLIENT_ART.enter.ms:phase==='exit'?CLIENT_ART.enter.ms+CLIENT_ANGRY_MS:0));
 const local=phase==='angry'?elapsed%a.ms:Math.min(elapsed,a.ms-0.001);
 let j=0,rem=local;while(j<7&&rem>=a.durations[j])rem-=a.durations[j++];
 // Human body scale only: match the installer from helmet to boots, not the lift.
 const scale=.74*1.15,floor=FLOOR_Y;let x=1290,y=floor-431*scale;
 if(phase==='enter'){x=1298+118*(1-cosine(clamp(elapsed/a.ms,0,1)));y=floor-428*scale;}
 if(phase==='exit'){x=1271+205*smooth(clamp((elapsed/a.ms-.22)/.78,0,1));y=floor-437*scale;}
 const im=spritePose(a.image,local,a.durations[0],phase==='angry',a.w,a.h,.18);
 g.save();g.beginPath();g.rect(1210,240,W-1210,580);g.clip();visitorShadow(a.image,j,a.w,a.h,x,y,scale);g.drawImage(im,x,y,a.w*scale,a.h*scale);g.restore();
 if(phase==='angry'){const text=client.changed?'Use THIS pattern!':'I changed my mind!';wood(1242,402,342,65,11,'#ffcb72');txt(text,1413,424,23,'#69412d','center',null);txt('CHANGE ORDER',1413,447,16,'#a95b2e','center',null);}
}
function drawChangeOrder(){if(!changeVisible())return;let x=1220,y=273,w=410,h=118;wood(x,y,w,h,11,'#d78b38','#f9e1bc');txt('CHANGE ORDER',x+15,y+18,17,'#a3582c','left',null);txt('OLD',x+16,y+47,14,'#936c50','left',null);txt('NEW',x+16,y+86,14,'#a95b2e','left',null);for(let i=0;i<3;i++){tile(clientChange.old[i],x+80+i*47,y+29,36,36);tile(clientChange.next[i],x+80+i*47,y+69,36,36);rect(x+78+i*47,y+67,40,40,'#0000',4,'#b77833',2);}txt('NEW PATTERN',x+w-14,y+89,14,'#a95b2e','right',null);}

const clockRate=()=>1+locationIndex*.15;
function resetClock(){limit=Math.max(2.25,8-score*.085)+(bonusActive?2:0)+(overtime>0?2:0);clock=limit}
function start(){beginWebRun();prefetchRoom(1).catch(()=>{});prepareVisitors();$('titleScreen').hidden=true;auditorHidden=false;auditorShuffle=null;auditorCount=0;trayOrder=[0,1,2,3,4];trayShuffle=null;inspectorMortar=false;inspectorCount=0;clientDeck=[];lastClientType=null;client=null;clientPatterns.clear();nextClient=12;clientCount=0;clientNoticeUntil=0;clientChange=null;customerRepairs=[];customerDebris=[];breakCount=brokenCount=0;resetPowers();locationIndex=0;pendingLocation=false;journey=null;sfx('start');impacts=[];rowSweep=null;scorePulse=wrongFlash=0;wrongTarget=null;state='playing';hazard=work=null;seen=new Set();jobs={crack:0,dry:0,lift:0};lastHazard='';peak=repairs=recovered=bonusTiles=0;bonusActive=false;reward=notice=null;notices=[];score=miss=streak=0;row=1;col=0;sectionBase=0;sectionShift=liftMove=null;placed=new Map();for(let c=0;c<N;c++)placed.set(key(0,c),kind(0,c));leak=repair=null;nextLeak=5;install=null;flex=ascend=0;fallTiles=[];dust=[];particles=[];brokenTile=null;repairFx=0;sealing=null;toast='';selected=null;lastHeld=null;celebrationTile=null;fallHeld=null;drag=null;levelMistakes=0;reviewScene=null;dizzyScene=null;hideScene();resetClock();$('modal').hidden=true;announce('Match the current row.');}
function announce(s){$('sr').textContent=s;toast=s;toastEnd=now+1700}
function modal(tag,title,desc,button){$('webResults').hidden=true;$('heroArt').hidden=true;$('featureList').hidden=true;$('heroRow').style.gridTemplateColumns='1fr';$('tag').textContent=tag;$('title').textContent=title;$('desc').textContent=desc;$('start').textContent=button;$('modal').hidden=false}
function pause(){if(reviewScene||dizzyScene)return;if(state==='playing'){state='paused';pausedAt=now;drag=null;modal('JOB ON HOLD','PAUSED','Your tiles, lift and timer are exactly where you left them.','RESUME')}else if(state==='paused'){let delta=now-pausedAt;if(install)install.start+=delta;if(sealing)sealing.start+=delta;if(work)work.start+=delta;if(journey)journey.start+=delta;if(client)client.start+=delta;if(trayShuffle)trayShuffle.start+=delta;if(auditorShuffle)auditorShuffle.start+=delta;if(clientNoticeUntil>pausedAt)clientNoticeUntil+=delta;if(clientChange)clientChange.at+=delta;for(let a of customerDebris)a.start+=delta;if(flex>pausedAt)flex+=delta;if(ascend>pausedAt)ascend+=delta;for(let p of particles)p.start+=delta;for(let p of impacts)p.start+=delta;if(rowSweep)rowSweep.start+=delta;if(sectionShift)sectionShift.start+=delta;if(liftMove)liftMove.start+=delta;if(scorePulse>pausedAt)scorePulse+=delta;if(wrongFlash>pausedAt)wrongFlash+=delta;if(brokenTile)brokenTile.start+=delta;if(toastEnd>pausedAt)toastEnd+=delta;if(reward){reward.start+=delta;reward.end+=delta}if(notice){notice.start+=delta;notice.end+=delta}if(powerMessageUntil>pausedAt)powerMessageUntil+=delta;if(reviewScene){reviewScene.start+=delta;reviewScene.end+=delta}if(dizzyScene){dizzyScene.start+=delta;dizzyScene.end+=delta}state='playing';$('modal').hidden=true;last=performance.now()}}
$('start').onclick=()=>state==='paused'?pause():start();$('titleStart').onclick=()=>{if(state==='intro'&&!$('titleStart').disabled){start();}};$('pause').onclick=pause;
function position(r,c){let slide=sectionShift?3*S*smooth(clamp((now-sectionShift.start-SHIFT_HOLD_MS)/SHIFT_SLIDE_MS,0,1)):0;return{x:X+c*S,y:Y+(3-(r-sectionBase))*S+slide}}
function tile(i,x,y,w=S,h=w){if(art[i]?.complete&&art[i].naturalWidth)g.drawImage(art[i],x,y,w,h);else{g.fillStyle=['#6298b5','#d97838','#315e7e','#408b66','#943e58'][i];g.fillRect(x,y,w,h)}}
function rect(x,y,w,h,color,rad=0,stroke=null,lw=2){g.beginPath();g.roundRect(x,y,w,h,rad);g.fillStyle=color;g.fill();if(stroke){g.strokeStyle=stroke;g.lineWidth=lw;g.stroke()}}
function txt(s,x,y,size=26,color='#fff4d5',align='left',stroke='#29170f'){g.font=`900 ${size}px Arial`;g.textAlign=align;g.textBaseline='middle';g.lineJoin='round';if(stroke){g.strokeStyle=stroke;g.lineWidth=Math.max(2,size*.105);g.strokeText(s,x,y)}g.fillStyle=color;g.fillText(s,x,y)}
function line(x,y,X,Y,color,w){g.strokeStyle=color;g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()}
function heart(x,y,on){g.save();g.translate(x,y);g.beginPath();g.moveTo(0,8);g.bezierCurveTo(-32,-12,-15,-26,0,-14);g.bezierCurveTo(15,-26,32,-12,0,8);g.closePath();g.fillStyle=on?'#f84449':'#522a27';g.strokeStyle='#25110b';g.lineWidth=4;g.fill();g.stroke();if(on){line(-12,-12,-6,-16,'#ffb4a0',4)}g.restore()}
function drawHud(){
 wood(0,0,W,84,2,'#b77951','#efcfaa');
 const group=(x,w,label,value,color='#603c2b',size=30)=>{wood(x,10,w,63,10,'#bb8a62','#f7e4cc');txt(label,x+14,24,14,'#8c5e43','left',null);txt(value,x+14,48,size,color,'left',null)};
 wood(13,10,190,63,10,'#a86442','#f8e5cd');txt('TEK',29,30,28,'#6a3c29','left',null);txt('MORTAR',30,55,18,'#aa613a','left',null);
 group(214,166,'SCORE',score.toLocaleString(),'#603c2b',30+4*Math.sin(Math.PI*clamp((scorePulse-now)/320,0,1)));group(391,132,'BEST',best.toLocaleString(),'#603c2b',27);
 wood(534,10,220,63,10,'#bc8752','#f7e4cc');txt('STREAK',550,24,14,'#8c5e43','left',null);txt(String(streak),550,49,28,'#603c2b','left',null);for(let j=0;j<10;j++)rect(623+j*11,39,8,19,j<streak%10||now<flex?'#d99438':'#d9b99b',2,'#ae805d',1);
 wood(765,10,277,63,10,'#bd7d48','#f7e4cc');txt('TIME  ·  '+clockRate().toFixed(2)+'×',780,24,14,'#8c5e43','left',null);txt(Math.max(0,clock).toFixed(1)+'s',780,49,30,clock/limit<.25?'#b74636':'#603c2b','left',null);rect(912,42,111,9,'#d7b89a',4,'#b88e68',1);rect(912,42,111*clamp(clock/limit,0,1),9,clock/limit<.25?'#c45140':'#c88c39',4);
 wood(1053,10,180,63,10,'#b96b51','#f7e4cc');txt('LIVES',1067,24,14,'#8c5e43','left',null);for(let i=0;i<3;i++)heart(1082+i*48,53,i<3-miss);
}
function oldDrawGuide(){let a=active(),repairPrev=(leak||repair)&&a.r===row-1;let current=pat(row),previous=pat(row-1);for(let j=0;j<6;j++){tile(current[j%3],462+j*74.5,165,68,65);tile(previous[j%3],462+j*74.5,250,68,62)}g.fillStyle=repairPrev?'#24171166':'#24171155';g.fillRect(462,repairPrev?165:250,442,repairPrev?65:62);if(repairPrev){rect(457,245,452,72,'#0000',8,'#6ce8ff',5)}else{rect(457,159,452,77,'#0000',8,'#ffdc59',4)}let yy=repairPrev?250:165,xx=462+(a.c%4)*74.5;g.save();g.shadowColor=leak||repair?'#6aefff':'#fff39a';g.shadowBlur=12;rect(xx-2,yy-2,72,69,'#0000',5,leak||repair?'#72e9ff':'#fff0a3',4);g.restore();}
function drawAction(){// Preserve the illustrated sign and its header; replace only message area.
 let a=active();let msg1='Place the next tile',msg2='that follows the pattern!';if(state==='falling'||state==='over'){msg1='JOB OVER!';msg2='WATCH OUT BELOW!'}else if(client){if(client.type==='break'){msg1=client.changed?'2 TILES BROKEN!':'ANGRY CUSTOMER';msg2=client.changed?'Replace both damaged tiles.':'Please wait…'}else{msg1=client.changed?'PATTERN CHANGED!':'CUSTOMER VISIT';msg2=client.changed?'Check the new guide.':'Please wait for instructions.'}}else if(now<clientNoticeUntil&&!leak&&!hazard&&!repair&&!work&&!sealing){msg1='NEW PATTERN APPROVED';msg2='Follow the updated guide!'}else if(sealing){msg1='SEALING PIPE…';msg2='Hold tight!'}else if(leak){msg1='PIPE BURST!';msg2='Drag the plug to the leak!'}else if(work){msg1='REPAIR IN PROGRESS';msg2='Hold tight!'}else if(hazard){msg1=HAZARDS[hazard.type].title;msg2=HAZARDS[hazard.type].hint}else if(repair){msg1=repair.source==='customer'?'REPLACE '+customerRemaining()+' TILE'+(customerRemaining()===1?'':'S'):repair.source==='crack'?'Tile removed!':'Leak sealed!';msg2='Replace the missing tile.'}else if(now<flex){msg1=streak+' IN A ROW!';msg2='Looking strong!'}else if(now<toastEnd&&/Wrong|Time expired/.test(toast)){msg1=toast;msg2=`${3-miss} chances remaining`}
 let gr=g.createLinearGradient(0,160,0,236);gr.addColorStop(0,'#ffdd8e');gr.addColorStop(1,'#ffd17b');rect(1148,160,351,76,gr,4);txt(msg1,1326,183,msg1.length>19?24:28,leak?'#22516a':hazard?'#8b3d20':'#3a2418','center',null);txt(msg2,1326,215,msg2.length>26?22:26,'#3a2418','center',null);}
function blank(x,y){g.drawImage(mortar,x,y,S,S);g.strokeStyle='#70554488';g.lineWidth=1.5;g.strokeRect(x+1,y+1,S-2,S-2)}
function drawWall(){g.save();g.beginPath();g.rect(X,Y,S*N,4*S);g.clip();for(let i=0;i<4;i++)for(let c=0;c<N;c++)blank(X+c*S,Y+i*S);for(let r=sectionBase;r<=sectionBase+3;r++)for(let c=0;c<N;c++){let p=position(r,c),k=key(r,c),v=placed.get(k);if(v===undefined)continue;if(auditorShuffle&&now-auditorShuffle.start<650&&r===auditorShuffle.r&&auditorShuffle.moves.some(m=>m.to===c))continue;if((state==='falling'||state==='over')&&fallTiles.some(t=>t.k===k&&now-fallStart>=t.delay))continue;tile(v,p.x,p.y,S,S)}g.restore();g.save();g.strokeStyle='#91684c';g.lineWidth=2;g.strokeRect(X-1,Y-1,S*N+2,4*S+2);g.restore();if((state==='playing'||state==='paused'||state==='intro')&&hazard?.type!=='lift'&&!sectionShift&&now>=ascend){let t=active(),p=position(t.r,t.c);g.save();g.shadowColor=accentFor();g.shadowBlur=13;g.strokeStyle=accentFor();g.lineWidth=5;g.setLineDash([14,7]);g.strokeRect(p.x+4,p.y+4,S-8,S-8);g.setLineDash([]);g.restore();if(leak){let cx=p.x+S/2,cy=p.y+S/2;rect(cx-20,cy-20,40,40,'#664333',6,'#2b211a',3);rect(cx-11,cy-11,22,22,'#246b86',5,'#abdce5',3);for(let i=0;i<23;i++){let t=((now*.0015*SPEED+i*.071)%1),ang=-2.9+(i%7)*.22,x=cx+Math.cos(ang)*t*105,y=cy+Math.sin(ang)*t*105+t*t*45;g.fillStyle=i%3?'#81e6ff':'#e4fbff';g.fillRect(x,y,5+3*(1-t),9-3*t)}if(!sealing){wood(cx-53,p.y+S-37,106,29,5,'#83def4');txt('PLUG · P',cx,p.y+S-23,16,'#a6ecff','center');}}else if(!install){let cx=p.x+S/2,cy=p.y-10+Math.sin(now*SPEED/160)*3;g.fillStyle='#ffd45f';g.strokeStyle='#56310e';g.lineWidth=3;g.beginPath();g.moveTo(cx-12,cy-14);g.lineTo(cx+12,cy-14);g.lineTo(cx,cy);g.closePath();g.fill();g.stroke()}}}
function oldDrawTray(){for(let i=0;i<3;i++){let r=tray[i];rect(r.x-3,r.y-3,r.w+6,r.h+6,'#382117',11,selected===i?'#ffe168':'#a86c42',selected===i?5:3);tile(i,r.x+5,r.y+5,r.w-10,r.h-10);txt(String(i+1),r.x+15,r.y+r.h-13,17,'#ffedc4','center');if(leak){rect(r.x,r.y,r.w,r.h,'#37231988',7)}}if(leak||selected==='plug'){g.save();g.shadowColor='#56dfff';g.shadowBlur=20;rect(1002,783,420,122,'#0000',16,'#7cecff',5);g.restore()}txt('P',1034,896,19,'#fff0d1','center');}
function oldDrawMovingLift(){let falling=state==='falling'||state==='over',t=(now-fallStart)/1000;let jump=ascend>now?-Math.sin(Math.PI*clamp((now-(ascend-700))/700,0,1))*65:0;let flexing=now<flex&&!falling;g.drawImage(base,110,669,273,155);g.save();g.translate(245,607+jump);g.rotate(falling?Math.min(.20,Math.max(0,t-.12)*.6):0);g.translate(-245,-607);if(!falling||t<.26){if(flexing){let elapsed=Math.max(0,now-(flex-FLEX_MS)),i=Math.min(flexFrames.length-1,Math.floor(elapsed/FLEX_FRAME_MS)),im=flexFrames[i];if(im.complete&&im.naturalWidth){let h=335,w=h*im.naturalWidth/im.naturalHeight;g.drawImage(im,180,632-h,w,h)}else g.drawImage(worker,180,297,235,335)}else g.drawImage(worker,180,297,235,335);}g.drawImage(platform,87,522,317,153);g.restore();if(falling&&t>=.26&&t<1.42){let f=t-.26;let im=falls[Math.min(7,Math.floor(f*7))];let x=205+f*150,y=285-f*100+f*f*570;g.save();g.translate(x+94,y+136);g.rotate(f*.9);g.drawImage(im,-94,-136,188,272);g.restore()}if(flexing){txt('10 IN A ROW!',240,280,27,'#ffe16a','center');for(let i=0;i<8;i++){let ang=i*Math.PI/4+now*SPEED/400;txt('✦',240+Math.cos(ang)*110,410+Math.sin(ang)*65,22,'#ffdc61','center')}}}
function drawFall(){let t=now-fallStart;for(let a of fallTiles){if(t<a.delay)continue;let f=(t-a.delay)*SPEED/1000,xx=a.x+a.vx*Math.min(f,1.2),yy=Math.min(a.floor,a.y+35*f+530*f*f);g.save();g.translate(xx,yy);g.rotate(a.spin*Math.min(f,1.1));tile(a.i,-S/2,-S/2,S,S);g.restore()}if(t>fast(1000)){for(let j=0;j<10;j++){let f=(t-fast(1000))/fast(900);if(f<1){g.globalAlpha=(1-f)*.55;g.fillStyle='#dac5a6';g.beginPath();g.arc(330+j*53+f*15,799-f*42,12+f*24,0,Math.PI*2);g.fill();g.globalAlpha=1}}}}
function oldDrawInstall(){if(!install)return;let a=install,p=position(a.r,a.c),f=clamp((now-a.start)/350,0,1),e=ease(f);let x=a.x+(p.x-a.x)*e,y=a.y+(p.y-a.y)*e;tile(a.i,x,y,S,S);if(f>.7){g.save();g.globalAlpha=(1-f)*2;rect(p.x,p.y,S,S,'#fff4be',4);g.restore()}}
function oldRender(){if(!bg.complete||!bg.naturalWidth)return;let moving=state==='falling'||state==='over'||now<flex||now<ascend;g.drawImage(moving?clean:bg,0,0,W,H);drawWall();if(moving)drawMovingLift();if(state==='falling'||state==='over')drawFall();drawGuide();drawAction();drawHud();drawTray();drawInstall();if(drag?.moved){g.save();g.globalAlpha=.92;if(drag.item==='plug'){drawPlug(drag.x,drag.y,96,84)}else tile(drag.item,drag.x-42,drag.y-42,84,84);g.restore()}}
function wood(x,y,w,h,rad=10,edge='#b77b50',inner='#f3dcc0'){
 g.save();g.shadowColor='#39221850';g.shadowBlur=8;g.shadowOffsetY=3;rect(x,y,w,h,'#986244',rad,'#6e4632',1);g.restore();
 let gr=g.createLinearGradient(x,y,x,y+h);gr.addColorStop(0,'#fff4df');gr.addColorStop(.42,inner);gr.addColorStop(1,'#dfb990');
 rect(x+4,y+4,w-8,h-8,gr,Math.max(1,rad-3),'#f8dfb8',1.5);rect(x+7,y+7,w-14,h-14,'#0000',Math.max(1,rad-6),'#c99870',1);line(x+10,y+7,x+w-10,y+7,'#fff7e5',1.4);if(edge)rect(x+10,y+h-9,w-20,3,edge,1);
}
function drawGuide(){
 let a=sectionShift?{r:sectionShift.top,c:N-1}:active(),changed=changeVisible(), r=a.r, x=X,y=96,w=N*S,h=119;
 wood(x,y,w,h,13,changed?'#d08a35':'#aa6946','#f8e8d0');
 if(auditorHidden){wood(x+12,y+10,w-24,h-20,10,'#a96842','#e3c09b');txt('PATTERN BLOCKED',x+w/2,y+34,24,'#713e28','center',null);txt(leak?'Seal the pipe first.':client?'The inspector is checking your work.':'Match the missing tile using its repeating row.',x+w/2,y+70,19,'#754a33','center',null);return;}
 let label=sectionShift?'WALL COMPLETE':changed?'NEW PATTERN':hazard?.type==='dry'?'APPLY MORTAR':r===row?'MATCH PATTERN':'REPAIR PATTERN';
 txt(label,x+24,y+31,21,'#693f2b','left',null);txt('ROW '+clamp(r-sectionBase+1,1,4)+' / 4',x+24,y+60,16,'#98613d','left',null);
 for(let j=0;j<4;j++){let filled=sectionBase+j<row;rect(x+25+j*29,y+82,22,12,filled?'#b87743':'#ddc3a7',3,'#b38b66',1);if(sectionBase+j===r)rect(x+22+j*29,y+79,28,18,'#0000',3,'#75452e',2);}
 let accent=changed?'#d68e29':leak||repair?.source==='pipe'?'#258eb2':repair||hazard?'#bd5b37':'#bc7935';
 for(let j=0;j<3;j++){let xx=x+w/2-119+j*82;wood(xx-4,y+12,76,92,7,'#b98057','#f4dfc1');tile(pat(r)[j],xx,y+16,68,68);if(j===a.c%3){g.save();g.shadowColor=changed?'#ffc659':'#d9a043';g.shadowBlur=changed?13+4*Math.sin(now/140):5;rect(xx-3,y+13,74,74,'#0000',5,accent,4);g.restore();}txt(String(j+1),xx+34,y+94,12,'#805639','center',null);}
 txt('REPEAT ×2',x+w-22,y+35,18,'#815032','right',null);txt((sectionShift?'SECTION DONE':r===row?(Math.min(col,N-1)+1)+' / 6  ·  NEXT':'REPLACE TILE'),x+w-22,y+63,15,'#9b6b4b','right',null);
}
let trayMotion=Array(5).fill(0), visualDt=1/60;let hover=-1, repairFx=0, brokenTile=null, particles=[], sealing=null; const SEAL_MS=fast(1280);
function drawTray(){
 wood(181,814,1275,106,16,'#b8794d','#edcda7');txt('TILES',215,840,18,'#875b42','left',null);txt(trayShuffle||client?.type==='inspector'&&client.changed?'Order shuffled!':'Select & drag',215,863,20,'#68432e','left',null);txt('1–5',215,887,16,'#976b4d','left',null);line(985,824,985,911,'#c0b2a3',1.5);
 for(let i=0;i<5;i++){let r=tray[i],is=selected===trayOrder[i],over=hover===i,target=is||over?3:0;trayMotion[i]+=(target-trayMotion[i])*(1-Math.exp(-visualDt*18*SPEED));let y=r.y-trayMotion[i];wood(r.x,y,r.w,r.h,9,is?'#b97430':'#c99870','#f8e5cb');if(is||over)rect(r.x+2,y+2,r.w-4,r.h-4,'#0000',8,is?'#c18131':'#d09b63',is?3:2);if(!trayShuffle||now-trayShuffle.start>=620)tile(trayOrder[i],r.x+(r.w-65)/2,y+4,65,65);txt(String(i+1),r.x+r.w/2,y+76,16,'#7c7065','center',null);if(leak)rect(r.x,y,r.w,r.h,'#f1ece466',7);}
 if(trayShuffle){let f=clamp((now-trayShuffle.start)/620,0,1);if(f>=1)trayShuffle=null;else{for(let i=0;i<5;i++){let id=trayOrder[i],from=tray[trayShuffle.old.indexOf(id)],to=tray[i],q=smooth(f);tile(id,from.x+(from.w-65)/2+(to.x-from.x)*q,to.y+4-Math.sin(Math.PI*f)*(18+(i%2)*12),65,65);}}}
 for(let j=0;j<TOOLS.length;j++){let t=TOOLS[j],r=tray[j+5],required=toolFor()===t.id,is=selected===t.id,over=hover===j+5;g.save();if(required){g.shadowColor=t.color;g.shadowBlur=8+Math.sin(now/100)*4}wood(r.x,r.y,r.w,r.h,9,required||is?t.color:'#c99870','#f8e5cb');if(required||is||over)rect(r.x+2,r.y+2,r.w-4,r.h-4,'#0000',8,required||is?t.color:'#d09b63',required||is?3:2);g.restore();drawTool(t.id,r.x+r.w/2,r.y+28,47,Math.sin(now/210)*(required?.08:.025));txt(t.name,r.x+r.w/2,r.y+59,13,required?t.color:'#68432e','center',null);txt(t.key,r.x+r.w/2,r.y+76,14,'#976b4d','center',null);}
}
function drawTool(id,x,y,size=65,angle=0,elapsed=null){
 if(toolSprites[id]?.complete&&toolSprites[id].naturalWidth){g.save();g.translate(x,y);g.rotate(angle);const im=spritePose(toolSprites[id],elapsed===null?now:elapsed,fast(120),elapsed===null,443,443,.22);g.drawImage(im,-size*.58,-size*.58,size*1.16,size*1.16);g.restore();return;}
 if(id==='plug'){drawPlug(x,y,size,size,angle);return;}g.save();g.translate(x,y);g.rotate(angle);g.scale(size/64,size/64);g.lineJoin='round';
 if(id==='hammer'){g.rotate(-.55);rect(-7,-4,14,39,'#b7763a',4,'#281b16',3);rect(-8,11,16,24,'#81502c',4,'#3b251a',2);rect(-27,-22,54,24,'#89939c',5,'#231d1b',3);rect(-23,-19,46,5,'#e1e3db',2);rect(-28,-23,11,27,'#b9c0c2',3,'#28221e',3);}
 else if(id==='trowel'){g.rotate(-.45);g.fillStyle='#a9bac2';g.strokeStyle='#2c2925';g.lineWidth=3;g.beginPath();g.moveTo(-28,20);g.lineTo(27,20);g.lineTo(19,-13);g.lineTo(-18,-13);g.closePath();g.fill();g.stroke();line(-22,15,19,15,'#e6e7da',3);line(0,-9,0,-25,'#4d5355',7);rect(-15,-33,30,13,'#d28c3a',5,'#302019',3);}
 else{rect(-25,-26,50,52,'#5d6669',8,'#231d18',3);rect(-19,-20,38,40,'#ce973f',5,'#ffdc78',2);g.beginPath();g.arc(0,0,14,0,Math.PI*2);g.fillStyle='#c84832';g.fill();g.lineWidth=3;g.strokeStyle='#54241b';g.stroke();g.strokeStyle='#ffecc3';g.lineWidth=3;g.beginPath();g.arc(0,0,8,-.6,4.5);g.stroke();g.beginPath();g.moveTo(6,-10);g.lineTo(10,-2);g.lineTo(1,-3);g.stroke();}
 g.restore();}
function drawHazard(){if(!hazard||state==='falling'||state==='over')return;let a=hazard,p=position(a.r,a.c),cx=p.x+S/2,cy=p.y+S/2,col=HAZARDS[a.type].color;
 if(a.type==='crack'){g.save();g.translate(cx,cy);let pts=[[-S*.45,-S*.36],[-15,-14],[5,-20],[-4,4],[23,17],[S*.38,S*.4]];for(let i=1;i<pts.length;i++)line(...pts[i-1],...pts[i],'#392b28',5);line(-4,4,-30,28,'#392b28',4);line(5,-20,26,-37,'#392b28',3);g.restore();}
 if(a.type==='dry'){g.save();g.globalAlpha=.68;rect(p.x+5,p.y+5,S-10,S-10,'#c6a47b',5);g.restore();for(let i=0;i<5;i++){let x=p.x+12+i*22;line(x,p.y+10,x+8,p.y+42,'#876a50',3);line(x+8,p.y+42,x-4,p.y+67,'#876a50',3);line(x-4,p.y+67,x+12,p.y+S-12,'#876a50',3);}}
 if(a.type==='lift'){cx=273;cy=638+FLOOR_OFFSET;g.save();g.shadowColor=col;g.shadowBlur=14;rect(liftTarget.x,liftTarget.y,liftTarget.w,liftTarget.h,'#0000',10,col,4);g.restore();drawTool('reset',cx,cy,70);for(let j=0;j<5;j++)sparkle(215+j*27,590+FLOOR_OFFSET+Math.sin(now/100+j)*15,6,.8);}
 if(!work){let yy=a.type==='lift'?liftTarget.y-22:p.y+S*.68;wood(cx-64,yy-17,128,34,6,col);txt(a.type==='crack'?'HAMMER · H':a.type==='dry'?'TROWEL · T':'RESET · R',cx,yy,16,col,'center');}
 if(work){let f=clamp((now-work.start)/workDuration(work.type),0,1),q=ease(Math.min(1,f*2)),x=workerX(315)+(cx-workerX(315))*q,y=workerY(480)+(cy-workerY(480))*q;drawTool(HAZARDS[a.type].tool,x,y-8*Math.sin(f*Math.PI),110,a.type==='lift'?Math.sin(f*Math.PI*8)*.35:0,now-work.start);}
}

function drawPlug(x,y,w,h,angle=0,bob=0){g.save();g.translate(x,y+bob);g.rotate(angle);if(plugIdle.complete&&plugIdle.naturalWidth){let sw=251,sh=319,s=Math.min(w/sw,h/sh),im=spritePose(plugIdle,now,fast(150),true,sw,sh,.30);g.drawImage(im,-sw*s/2,-sh*s/2,sw*s,sh*s)}else if(plugArt.complete&&plugArt.naturalWidth)g.drawImage(plugArt,-w/2,-h/2,w,h);g.restore();}
function drawSealing(){if(!sealing)return;let t=clamp((now-sealing.start)/SEAL_MS,0,1),p=position(sealing.r,sealing.c),x=p.x+S/2,y=p.y+S/2;let reach=ease(clamp(t/.48,0,1)),pulse=t>.48?Math.sin((t-.48)*Math.PI*12)*5*(1-t):0;drawPlug(workerX(315)+(x-workerX(315))*reach,workerY(490)+(y-workerY(490))*reach,84,74,-.38*reach+pulse*.02,pulse);if(t>.65){g.save();g.globalAlpha=(t-.65)/.35;g.strokeStyle='#9ceeff';g.lineWidth=4;g.beginPath();g.arc(x,y,21+24*(t-.65)/.35,0,Math.PI*2);g.stroke();g.restore();}}
const SPRITE_SCALE=1.15, workerX=x=>250+(x-250)*SPRITE_SCALE, workerY=y=>768+FLOOR_OFFSET+(y-768-liftTravel())*SPRITE_SCALE;
function drawMovingLift(){contactShadow(262,FLOOR_Y+2,145,12);g.save();g.translate(250,768+FLOOR_OFFSET);g.scale(SPRITE_SCALE,SPRITE_SCALE);g.translate(-250,-768);try{drawMovingLiftOriginal()}finally{g.restore()}}
function drawLiftPose(im,travel=0){let scale=1.12,dx=12,dy=294,upper=310,cut=345;if(travel<=0){g.drawImage(im,dx,dy,443*scale,443*scale);return;}g.drawImage(im,0,0,443,upper,dx,dy-travel,443*scale,upper*scale);g.drawImage(im,0,upper,443,cut-upper,dx,dy+upper*scale-travel,443*scale,(cut-upper)*scale+travel);g.drawImage(im,0,cut,443,443-cut,dx,dy+cut*scale,443*scale,(443-cut)*scale);}
function drawMovingLiftOriginal(){
 let falling=state==='falling'||state==='over', flexing=now<flex&&!falling, mode=falling?'fall':flexing?'flex':install||sealing||work?'place':'idle';
 if(!falling&&!flexing&&(sealing||selected==='plug')&&repairSprite.complete&&repairSprite.naturalWidth){let elapsed=sealing?now-sealing.start:0,im=spritePose(repairSprite,elapsed,fast(160),false,443,443,.22);drawLiftPose(im,liftTravel());return;}
 // Original eight-frame worker + lift animations, selected pose then full repair cycle.
 const workerTool=work?HAZARDS[work.type].tool:selected;
 if(!falling&&!flexing&&!install&&!sealing&&workerTools[workerTool]?.complete&&workerTools[workerTool].naturalWidth){
   const elapsed=work?now-work.start:0, frameMs=fast(workerTool==='trowel'?130:120);
   const im=spritePose(workerTools[workerTool],elapsed,frameMs,false,443,443,.22);
   drawLiftPose(im,liftTravel());return;
 }
 let a=ANIM[mode],elapsed=falling?now-fallStart:flexing?now-(flex-FLEX_MS):install?now-install.start:sealing?(now-sealing.start)*PLACE_MS/SEAL_MS:work?(now-work.start)*PLACE_MS/workDuration(work.type):now;
 let frame=mode==='idle'?Math.floor((elapsed%a.ms)/a.durations[0]):Math.min(7,Math.floor(Math.max(0,elapsed)/a.durations[0]));
 let held=falling?fallHeld:flexing?celebrationTile:install?install.i:sealing||selected==='plug'?lastHeld:selected;
 let im=a.images[Number.isInteger(held)?held:5];if(!im.complete||!im.naturalWidth)return;
 im=spritePose(im,elapsed,a.durations[0],mode==='idle',443,443,mode==='idle'?.32:.18);let sx=0,sy=0,scale=1.12,dx=12,dy=294;
 // Preserve the supplied sprite sequence. During row transition extend the scissor section only.
 let travel=falling?0:liftTravel();drawLiftPose(im,travel);
 if(typeof selected==='string'&&selected!=='plug'&&mode==='idle')drawTool(selected,315,490-travel,85,Math.sin(now/210)*.03,0);if(selected==='plug'&&mode==='idle'){drawPlug(315,490-travel,67,60,Math.sin(now*SPEED/170)*.06,Math.sin(now*SPEED/220)*2)}
 if(flexing){txt(streak+' IN A ROW!',250,274-travel,26,'#ffe16a','center');for(let j=0;j<7;j++){let ang=j*Math.PI*2/7+now*SPEED/400;txt('✦',250+Math.cos(ang)*105,400-travel+Math.sin(ang)*65,20,'#ffdc61','center')}}
}
function burst(x,y,color,n=15){for(let i=0;i<n;i++){let a=Math.random()*Math.PI*2,v=30+Math.random()*120;particles.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-35,start:now,life:fast(300+Math.random()*370),color,size:2+Math.random()*5})}}
function drawEffects(){particles=particles.filter(p=>now-p.start<p.life);for(let p of particles){let t=(now-p.start)*SPEED/1000;g.save();g.globalAlpha=1-(now-p.start)/p.life;g.fillStyle=p.color;g.fillRect(p.x+p.vx*t,p.y+p.vy*t+135*t*t,p.size,p.size);g.restore()}
 if(brokenTile){let t=(now-brokenTile.start)*SPEED/1000;if(t<.7){g.save();g.translate(brokenTile.x+50*t,brokenTile.y+400*t*t);g.rotate(t*5);g.globalAlpha=1-t/.7;tile(brokenTile.i,-S/2,-S/2,S,S);g.restore()}else brokenTile=null;}
}
function drawInstall(){if(!install)return;let a=install,elapsed=now-a.start;const release=fast(520);if(elapsed<release)return;let p=position(a.r,a.c),f=clamp((elapsed-release)/(PLACE_MS-release),0,1),e=1-Math.pow(1-f,3),cx=workerX(365)+(p.x+S/2-workerX(365))*e,cy=workerY(411)+(p.y+S/2-workerY(411))*e-34*Math.sin(Math.PI*f),sz=S*(.47+.53*e+.055*Math.sin(Math.PI*f));g.save();g.translate(cx,cy);g.rotate(-.19*Math.sin(Math.PI*f));g.shadowColor="#21140d99";g.shadowBlur=12*(1-f);g.shadowOffsetY=8*(1-f);tile(a.i,-sz/2,-sz/2,sz,sz);g.restore();}
function render(){if(!bg.complete||!bg.naturalWidth)return;g.drawImage(rooms[locationIndex],0,0,W,H);drawWall();drawAuditorShuffle();drawMovingLift();drawHazard();if(state==='falling'||state==='over')drawFall();drawInstall();drawSealing();drawEffects();drawCustomerDamage();g.save();g.beginPath();g.rect(X-9,Y-8,N*S+18,4*S+16);g.clip();feedback();g.restore();drawClient();drawGuide();drawHud();drawTray();drawRewards();drawLocation();drawBonusOnly();drawChangeOrder();drawJourney();if(drag?.moved){g.save();g.globalAlpha=.95;g.shadowColor='#160e08aa';g.shadowBlur=15;if(typeof drag.item==='string')drawTool(drag.item,drag.x,drag.y,90);else tile(drag.item,drag.x-47,drag.y-47,94,94);g.restore()}}
function fail(reason){if(state!=='playing')return;endBonus(false);levelMistakes++;if(shield){shield=false;selected=null;drag=null;resetClock();powerNotice('Shield absorbed the mistake!');sfx('fix');return;}wrongTarget={...active()};wrongFlash=now+380;sfx('wrong');fallHeld=Number.isInteger(selected)?selected:lastHeld;miss++;streak=0;selected=null;drag=null;announce(reason);if(miss>=3){sfx('fall');state='falling';fallStart=now;fallTiles=[];for(let r=sectionBase;r<=row;r++)for(let c=0;c<N;c++){let k=key(r,c),i=placed.get(k);if(i===undefined)continue;let p=position(r,c);fallTiles.push({k,i,x:p.x+S/2,y:p.y+S/2,delay:fast(620+c*65+Math.random()*320),vx:(Math.random()-.5)*160,spin:(Math.random()-.5)*7,floor:765+Math.random()*38})}leak=repair=hazard=work=null;customerRepairs=[];customerDebris=[];inspectorMortar=false;auditorHidden=false;auditorShuffle=null;install=null}else resetClock()}
function makeLeak(){let cs=[];for(let r=sectionBase;r<=row;r++)for(let c=0;c<N;c++)if(placed.has(key(r,c)))cs.push({r,c});if(!cs.length)return;sfx('leak');leak=cs[Math.floor(Math.random()*cs.length)];let pos=position(leak.r,leak.c);brokenTile={i:placed.get(key(leak.r,leak.c)),x:pos.x+S/2,y:pos.y+S/2,start:now};burst(pos.x+S/2,pos.y+S/2,'#83def4',28);placed.delete(key(leak.r,leak.c));selected=null;resetClock();announce('Pipe burst. Drag the plug onto the leak.');autoPlug()}
function attempt(item,x,y){if(state!=='playing'||reviewScene||dizzyScene||client||journey||pendingLocation||install||sealing||work||now<flex||now<ascend)return;let t=active();if(leak){if(item!=='plug'){announce('Plug the leak first!');return}sealing={...leak,start:now};selected=null;announce('Sealing the pipe…');return}if(hazard){if(item!==HAZARDS[hazard.type].tool){announce('Use '+HAZARDS[hazard.type].tool+' to fix this first!');sfx('wrong');return}work={...hazard,start:now};selected=null;announce('Repairing…');return}if(typeof item==='string'){announce('No emergency requires that tool.');return}if(item!==kind(t.r,t.c)){fail('Wrong tile!');return}let p=position(t.r,t.c);lastHeld=item;install={...t,i:item,x:x??p.x-100,y:y??p.y+10,start:now};selected=null;}
function finish(){let a=install;install=null;placed.set(key(a.r,a.c),a.i);let p=position(a.r,a.c);score++;streak++;if(overtime>0)overtime--;if(score%12===0)givePower((score/12-1)%4);if(bonusRound&&!repair){bonusRound.done++;if(bonusRound.done>=6)endBonus(true)}peak=Math.max(peak,streak);if(miss===2)recovered=1;miss=0;bonusActive=false;impact(a);sfx('place');if(score>best){best=score;try{localStorage.setItem('tekmortar-wall-best',String(best))}catch(e){}}if(repair){if(auditorHidden&&repair.source==='pipe'){auditorHidden=false;announce('Repair correct! Pattern guide restored.');}if(repair.source==='customer'&&customerRepairs.length){repair=customerRepairs.shift();announce('One more damaged tile to replace!');}else{if(repair.source==='customer'&&!inspectorMortar)announce('Damaged tiles replaced! Continue the job.');repair=null;if(inspectorMortar)requireInspectorMortar();else nextEmergency();}}else{col++;if(col>=N){rowSweep={r:row,start:now};scorePulse=now+900;announce('Row complete! Great work — moving up.');sfx('row');for(let c=0;c<N;c++){let p=position(row,c),cx=p.x+S/2,cy=p.y+S/2;burst(cx,cy,'#ffe08a',18);burst(cx,cy,'#fff4cf',8);if(c===0||c===N-1||c===Math.floor(N/2))burst(cx,cy,'#f4b667',12);}let completed=row;row++;col=0;if(completed===sectionBase+3){sectionShift={top:completed,start:now};liftMove=null;ascend=now+SHIFT_MS;queueLocation();sfx('section');announce('Wall complete! Sliding to the next section.');}else{liftMove={from:liftHeightFor(completed-sectionBase),to:liftHeightFor(row-sectionBase),start:now};ascend=now+ROW_MOVE_MS;}}}if(streak%10===0){sfx('flex');celebrationTile=a.i;flex=now+FLEX_MS;announce(streak+' in a row!')}milestone();if(bonusTiles>0){bonusActive=true;bonusTiles--}updateRecord();resetClock()}
function frame(ts){let dt=Math.min(.05,(ts-last)/1000);visualDt=dt;last=ts;now=ts;if(reviewScene){updateReviewScene()}else if(dizzyScene){updateDizzyScene()}else if(state==='playing'){finishSectionShift();if(client){updateClient()}else if(journey){updateJourney()}else if(work){if(now-work.start>=workDuration(work.type))finishWork()}else if(sealing){if(now-sealing.start>=SEAL_MS){let p=position(sealing.r,sealing.c);burst(p.x+S/2,p.y+S/2,'#a6ecff',24);repair={r:sealing.r,c:sealing.c,source:'pipe'};leak=null;sealing=null;resetClock();sfx('seal');repairs++;updateRecord();announce('Leak sealed. Replace the missing tile.')}}else if(install){if(now-install.start>=PLACE_MS)finish()}else if(now>=flex&&now>=ascend){if(pendingLocation){startReviewScene()}else if(canClient()){startClient()}else{maybeBonus();if(!bonusRound&&score>=nextLeak&&!leak&&!repair&&!hazard)createEmergency();if(!sealing){if(bonusRound){bonusRound.remaining-=dt;if(bonusRound.remaining<=0)endBonus(false)}clock-=dt*clockRate()*(coffee>0?.5:1);coffee=Math.max(0,coffee-dt);}if(clock<=0&&!sealing)fail('Time expired!')}}}else if(state==='falling'&&now-fallStart>FALL_MS){startDizzyScene()}if(state==='paused'){let realNow=now;now=pausedAt;render();now=realNow}else render();requestAnimationFrame(frame)}
function point(e){let b=canvas.getBoundingClientRect();return{x:(e.clientX-b.left)*W/b.width,y:(e.clientY-b.top)*H/b.height}}function inRect(p,r){return p.x>=r.x&&p.x<=r.x+r.w&&p.y>=r.y&&p.y<=r.y+r.h}function hit(p){if(hazard?.type==='lift')return inRect(p,liftTarget);let a=active(),b=position(a.r,a.c);return inRect(p,{x:b.x-7,y:b.y-7,w:S+14,h:S+14})}
canvas.addEventListener('pointerdown',e=>{if(state!=='playing'||reviewScene||dizzyScene||client||journey||pendingLocation||install||sealing||work||now<flex||now<ascend)return;let p=point(e);let i=tray.findIndex(r=>inRect(p,r));if(i>=0){sfx('pick');selected=i>=5?TOOLS[i-5].id:trayOrder[i];drag={item:selected,id:e.pointerId,x:p.x,y:p.y,startX:p.x,startY:p.y,moved:false};canvas.setPointerCapture(e.pointerId);e.preventDefault()}else if(selected!==null&&hit(p)){attempt(selected,p.x-42,p.y-42)}});canvas.addEventListener('pointermove',e=>{let p=point(e);hover=tray.findIndex(r=>inRect(p,r));canvas.style.cursor=tray.some(r=>inRect(p,r))||hit(p)?'pointer':'default';if(drag&&drag.id===e.pointerId){drag.x=p.x;drag.y=p.y;drag.moved||=Math.hypot(p.x-drag.startX,p.y-drag.startY)>7}});canvas.addEventListener('pointerup',e=>{if(!drag||drag.id!==e.pointerId)return;let d=drag,p=point(e);drag=null;if(d.moved&&hit(p))attempt(d.item,p.x-42,p.y-42)});canvas.addEventListener('pointercancel',()=>drag=null);
window.addEventListener('keydown',e=>{if(e.key.toLowerCase()==='a'){openAchievements();return}if(achievementOpened){if(e.key==='Escape')closeAchievements();return}if(e.key.toLowerCase()==='m'){toggleSound();return}if(e.key==='Escape'){pause();return}if(state!=='playing'||reviewScene||dizzyScene||client||journey||pendingLocation||install||sealing||work||now<flex||now<ascend)return;if(POWERS.some(p=>p.key.toLowerCase()===e.key.toLowerCase())){usePower(POWERS.findIndex(p=>p.key.toLowerCase()===e.key.toLowerCase()));return}if(/^[12345]$/.test(e.key)){selected=trayOrder[+e.key-1];sfx('pick')}else if(TOOLS.some(t=>t.key.toLowerCase()===e.key.toLowerCase())){selected=TOOLS.find(t=>t.key.toLowerCase()===e.key.toLowerCase()).id;sfx('pick')}else if(e.key==='Enter'&&selected!==null){e.preventDefault();attempt(selected)}});
// Exposed read-only diagnostic snapshot, no game state mutation.
window.gameStatus=()=>({state,location:LOCATIONS[locationIndex][0],locationIndex,transitioning:!!journey,pendingLocation,score,row,col,miss,streak,clock,leak:!!leak,repair:!!repair,hazard:hazard?.type??null,working:!!work,requiredTool:toolFor(),jobs:{...jobs},client:client?{phase:clientPhase(),type:client.type,changed:client.changed,old:client.old.slice()}:null,clientCount,nextClient,breakCount,brokenCount,inspectorCount,auditorCount,auditorHidden,auditorShuffling:!!auditorShuffle,trayOrder:[...trayOrder],inspectorMortar,customerRemaining:customerRemaining(),customerRepairTargets:[...(repair?.source==='customer'?[repair]:[]),...customerRepairs].map(a=>({r:a.r,c:a.c})),customerAngryMs:CLIENT_ANGRY_MS,customerBaseAngryMs:CLIENT_ART.angry.ms,changeOrderVisible:changeVisible(),pattern:auditorHidden?null:pat(active().r).slice(),target:active().c,selected,heldTile:Number.isInteger(selected)?selected:install?.i??null,celebrating:now<flex,flexFrame:now<flex?Math.min(7,Math.floor(Math.max(0,now-(flex-FLEX_MS))/FLEX_FRAME_MS)):null,powers:{stock:[...stock],coffee,shield,overtime,plumber,bonusRound:bonusRound?{...bonusRound}:null,bonusWon},spriteScale:SPRITE_SCALE,animationSpeed:SPEED,tilesPerRow:N,wallRows:4,sectionBase,wallShifting:!!sectionShift,sectionRow:row-sectionBase+1,visibleTiles:Array.from({length:4},(_,i)=>Array.from({length:N},(_,c)=>placed.get(key(sectionBase+3-i,c))??null)),clockRate:clockRate(),patternLength:3,soundOn,peak,repairs,bonusTiles,bonusActive,achievements:ACH.filter(earned).map(a=>a.id),achievementOpened,workerTool:work?HAZARDS[work.type].tool:selected==='hammer'||selected==='trowel'?selected:null,animation:state==='falling'||state==='over'||state==='dizzy'?'fall':now<flex?'flex':sealing?'seal':work?'repair':install?'place':'idle',reviewScene:!!reviewScene,dizzyScene:!!dizzyScene,levelMistakes});
placed=new Map();for(let c=0;c<N;c++)placed.set(key(0,c),kind(0,c));
$('start').disabled=true; $('start').textContent='LOADING ART…';
// Website integration: no tracking service or account required for core gameplay.
const WEB=Object.assign({leaderboard:false,analytics:false,shareUrl:'https://www.tile-tek.com/mortar',contactUrl:'https://www.tile-tek.com/contact',apiBase:'api/'},window.TEK_MORTAR_CONFIG||{});
let webRun=null, runSerial=0, finalResult=null, boardOpen=false, resumeBoard=false, boardReturn=null;
function webEvent(name,detail={}){const event={event:'tekmortar_'+name,...detail};window.dispatchEvent(new CustomEvent('tekmortar:analytics',{detail:event}));if(WEB.analytics){window.dataLayer=window.dataLayer||[];window.dataLayer.push(event);}}
async function api(path,body){if(!WEB.leaderboard||location.protocol==='file:')throw Error('Online leaderboard is not configured.');const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),7000);try{const res=await fetch(new URL(WEB.apiBase+path,document.baseURI),{method:body?'POST':'GET',headers:body?{'Content-Type':'application/json'}:{},body:body?JSON.stringify(body):undefined,signal:controller.signal,cache:'no-store',credentials:'same-origin'});if(!res.ok){let msg='Online leaderboard unavailable.';try{msg=(await res.json()).error||msg}catch{}throw Error(msg)}return await res.json()}finally{clearTimeout(timeout)}}
function beginWebRun(){const serial=++runSerial;webRun=null;finalResult=null;$('webResults').hidden=true;$('scoreForm').hidden=true;webEvent('game_start');if(WEB.leaderboard&&location.protocol!=='file:')api('runs',{}).then(r=>{if(serial===runSerial){webRun=r.token;if(finalResult)$('scoreForm').hidden=false}}).catch(()=>{});}
function showResults(){finalResult={score,level:locationIndex+1,streak:peak};$('webResults').hidden=false;$('resultStats').textContent='Personal best: '+best+' tiles';$('resultStatus').textContent='';$('submitScore').disabled=false;$('scoreForm').hidden=!webRun;$('contactCTA').href=WEB.contactUrl;}
function readLocal(){try{return JSON.parse(localStorage.getItem('tekmortar-v17-local')||'[]').filter(x=>typeof x.name==='string'&&Number.isInteger(x.score)).slice(0,20)}catch{return []}}
function recordLocal(){if(!finalResult)return;const a=readLocal();a.push({name:'You',...finalResult});a.sort((a,b)=>b.score-a.score||b.streak-a.streak);try{localStorage.setItem('tekmortar-v17-local',JSON.stringify(a.slice(0,20)))}catch{}}
const showResultsOriginal=showResults;
// The end-of-run screen calls showResults exactly once; persist a local result even offline.
function showResultsAndSave(){showResultsOriginal();recordLocal();}
$('scoreForm').addEventListener('submit',async e=>{e.preventDefault();if(!webRun||!finalResult)return;const name=$('playerName').value.trim();if(!/^[\p{L}\p{N} _.-]{2,20}$/u.test(name)){$('resultStatus').textContent='Use 2–20 letters, numbers, spaces, dots, underscores or hyphens.';return;}$('submitScore').disabled=true;try{await api('scores',{token:webRun,name,...finalResult});webRun=null;$('scoreForm').hidden=true;$('resultStatus').textContent='Score submitted!';webEvent('score_submitted',{score:finalResult.score});}catch(e){$('resultStatus').textContent=e.message;$('submitScore').disabled=false;}});
async function refreshBoard(){const list=$('boardList');list.replaceChildren();let entries;try{entries=(await api('scores')).scores;$('boardStatus').textContent='Community scores · top 20'}catch{entries=readLocal();$('boardStatus').textContent='Personal scores on this device · online board unavailable'}for(const x of entries){const li=document.createElement('li');const name=document.createElement('span');name.textContent=x.name;const value=document.createElement('strong');value.textContent=x.score+' tiles';li.append(name,value);list.append(li)}if(!entries.length)$('boardStatus').textContent+=' · No scores yet';}
function openBoard(){if(boardOpen||reviewScene||dizzyScene||state==='falling')return;boardReturn=document.activeElement;resumeBoard=state==='playing';if(resumeBoard)pause();boardOpen=true;$('boardModal').hidden=false;$('closeBoard').focus();refreshBoard();}
function closeBoard(){if(!boardOpen)return;boardOpen=false;$('boardModal').hidden=true;if(resumeBoard&&state==='paused')pause();resumeBoard=false;boardReturn?.focus();}
$('titleBoard').onclick=openBoard;$('resultBoard').onclick=openBoard;$('closeBoard').onclick=closeBoard;$('refreshBoard').onclick=refreshBoard;
$('shareScore').onclick=async()=>{if(!finalResult)return;const text=`I installed ${finalResult.score} tiles in Tek-Mortar! Can you beat my score?`;try{if(navigator.share){await navigator.share({title:'Tek-Mortar',text,url:WEB.shareUrl});}else if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(text+' '+WEB.shareUrl);$('resultStatus').textContent='Score and link copied.';}else{window.prompt('Copy your score and link:',text+' '+WEB.shareUrl);}webEvent('score_shared',{score:finalResult.score});}catch(e){if(e.name!=='AbortError')$('resultStatus').textContent='Sharing unavailable. Copy your score manually.';}};
$('contactCTA').onclick=()=>webEvent('estimate_click');
async function fullscreen(){try{if(document.fullscreenElement){await document.exitFullscreen();return;}if(document.documentElement.requestFullscreen){await document.documentElement.requestFullscreen();}else if(document.documentElement.webkitRequestFullscreen){document.documentElement.webkitRequestFullscreen();}else{if(window.self!==window.top)window.open(WEB.shareUrl,'_blank','noopener');else $('sr').textContent='Fullscreen not supported. Rotate your device for larger controls.';}}catch{$('sr').textContent='Fullscreen not permitted in this browser.';}}
$('fullBtn').onclick=fullscreen;$('titleFull').onclick=fullscreen;
if(!document.documentElement.requestFullscreen&&!document.documentElement.webkitRequestFullscreen){$('fullBtn').hidden=true;$('titleFull').hidden=true;}
let rotationPaused=false;
function needsRotation(){return matchMedia('(pointer:coarse)').matches&&innerHeight>innerWidth&&innerWidth<680;}
function rotationHint(){const need=needsRotation();$('rotateHint').hidden=!need;$('rotateWhy').textContent=state==='playing'||rotationPaused?'Your job is paused. Rotate your phone to carry on where you left off.':'Tek-Mortar is built for landscape. Rotate your phone to see the full wall and get bigger tiles.';if(need){if(state==='playing'){rotationPaused=true;pause();}}else if(rotationPaused){rotationPaused=false;if(state==='paused')pause();}}
window.addEventListener('resize',rotationHint);window.addEventListener('orientationchange',()=>setTimeout(rotationHint,150));rotationHint();document.addEventListener('visibilitychange',()=>{if(document.hidden&&state==='playing'&&!reviewScene&&!dizzyScene&&!boardOpen)pause();});
window.addEventListener('keydown',e=>{if(boardOpen){e.stopImmediatePropagation();if(e.key==='Escape')closeBoard();}},true);
$('retryArt').onclick=()=>{const i=locationIndex+1;if(i>=rooms.length)return;rooms[i].src=roomSources[i];prefetchRoom(i).catch(()=>{$('sceneMeta').textContent='Next room could not load. Check your connection and retry.';});};
// Progressively refresh the touch rotation hint without changing the game geometry.
setInterval(rotationHint,800);

const visitors=[...Object.values(AUDITOR_ART),...Object.values(CLIENT_ART),...Object.values(BREAK_CLIENT_ART),...Object.values(INSPECTOR_ART)];
let visitorsReady=false,visitorPromise=null;
function imageReady(i){return new Promise((ok,no)=>{if(i.complete&&i.naturalWidth){ok(i);return;}if(i.complete&&i.getAttribute('src')){no(new Error('Image unavailable'));return;}i.addEventListener('load',()=>ok(i),{once:true});i.addEventListener('error',()=>no(new Error('Image unavailable')),{once:true});});}
function prepareVisitors(){if(visitorsReady||visitorPromise)return;visitorPromise=Promise.all(visitors.map(a=>{if(!a.image.naturalWidth)a.image.src=a.src;return imageReady(a.image)})).then(()=>{visitorsReady=true;}).catch(()=>{visitorPromise=null;announce('Visitor artwork unavailable; retrying shortly.');setTimeout(prepareVisitors,10000)});}
const required=[...new Set([rooms[0],bg,clean,mortar,...art,plugArt,plugIdle,repairSprite,...Object.values(toolSprites),...Object.values(workerTools),...Object.values(ANIM).flatMap(a=>a.images)])];
let loaded=0;
Promise.all(required.map(i=>imageReady(i).then(()=>{loaded++;$('loadProgress').value=100*loaded/required.length;$('loadInfo').textContent='Preparing equipment · '+Math.round(100*loaded/required.length)+'%';}))).then(()=>{$('start').disabled=false;$('start').textContent='START JOB';$('titleStart').disabled=false;$('titleStart').textContent='START JOB  ▶';$('loadInfo').textContent='Ready to build';$('loadProgress').hidden=true;last=performance.now();requestAnimationFrame(frame);}).catch(()=>{$('loadInfo').textContent='Artwork unavailable. Reload this page to retry.';$('titleStart').textContent='ART NOT LOADED';});
