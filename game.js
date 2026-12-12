'use strict';
/* Republic of Concrete — Jade Crown Estate, Hong Kong, 1997.
   8,472 residents, 48 floors, one vertical republic. Lu Shan governs.
   Simulation & management. Plain HTML/CSS/JS, offline, no CDN. */
const cv=document.getElementById('game'),ctx=cv.getContext('2d');
const W=1280,H=720,$=id=>document.getElementById(id);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),rnd=(a,b)=>a+Math.random()*(b-a),
  pick=a=>a[Math.floor(Math.random()*a.length)];
const IMG={};
const ASSETS=['bg_street','bg_alley','bg_market','npc_granny','npc_vendor','npc_student',
 'npc_courier','npc_lushan','tea_station','tea_station_damaged','pastry_case','menu_board',
 'menu_board_damaged','neon_sign','neon_sign_damaged','fridge','fridge_damaged','table',
 'table_damaged','altar','altar_damaged','clock','water_tank','water_tank_damaged',
 'generator','generator_damaged','ballot','ballot_damaged','republic_flag',
 'republic_flag_damaged','tower_money','border_post','border_post_damaged','smuggle_crate',
 'smuggle_crate_damaged','market_stall','market_stall_damaged','pump','pump_damaged',
 'lift','lift_damaged','rice_cooker','rice_cooker_damaged','cashier','cashier_damaged',
 'milk_tea','egg_tarts','soda_crate','dish_rack','bowls','thermos'];
for(const n of ASSETS){const im=new Image();
  im.src='assets/'+n+(n.startsWith('bg_')?'.jpg':'.png');IMG[n]=im;}
function imgC(n,cx,by,h,flip){const im=IMG[n];if(!im||!im.complete||!im.naturalWidth)return;
  const w=h*im.naturalWidth/im.naturalHeight;ctx.save();
  if(flip){ctx.translate(cx+w/2,by-h);ctx.scale(-1,1);ctx.drawImage(im,0,0,w,h);}
  else ctx.drawImage(im,cx-w/2,by-h,w,h);ctx.restore();}
function imgCover(n,x,y,w,h){const im=IMG[n];if(!im||!im.complete||!im.naturalWidth)return;
  const s=Math.max(w/im.naturalWidth,h/im.naturalHeight),sw=w/s,sh=h/s;
  ctx.drawImage(im,(im.naturalWidth-sw)/2,(im.naturalHeight-sh)/2,sw,sh,x,y,w,h);}
/* clothing variants: no two identical people on screen */
const VARIANT_HUES=[0,75,150,215,290],variantCache={};
function rgbToHsl(r,g,b){r/=255;g/=255;b/=255;const mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2;
  if(mx===mn)return[0,0,l];const d=mx-mn,sat=l>.5?d/(2-mx-mn):d/(mx+mn);let h;
  if(mx===r)h=(g-b)/d+(g<b?6:0);else if(mx===g)h=(b-r)/d+2;else h=(r-g)/d+4;return[h*60,sat,l];}
function hslToRgb(h,s,l){h=((h%360)+360)%360/360;const q=l<.5?l*(1+s):l+s-l*s,p=2*l-q;
  const f=t=>{t=((t%1)+1)%1;if(t<1/6)return p+(q-p)*6*t;if(t<1/2)return q;
    if(t<2/3)return p+(q-p)*(2/3-t)*6;return p;};
  return s===0?[l*255,l*255,l*255]:[f(h+1/3)*255,f(h)*255,f(h-1/3)*255];}
function variantSheet(type,variant){const key=type+'_'+variant;
  if(variantCache[key])return variantCache[key];
  const im=IMG['npc_'+type];if(!im||!im.complete||!im.naturalWidth)return im;
  if(!variant){variantCache[key]=im;return im;}
  const c2=document.createElement('canvas');c2.width=im.naturalWidth;c2.height=im.naturalHeight;
  const x2=c2.getContext('2d');x2.drawImage(im,0,0);
  try{const data=x2.getImageData(0,0,c2.width,c2.height),d=data.data,
    shift=VARIANT_HUES[variant%VARIANT_HUES.length];
    for(let i=0;i<d.length;i+=4){if(d[i+3]<24)continue;
      const[h,sat,l]=rgbToHsl(d[i],d[i+1],d[i+2]);
      const skin=h>8&&h<48&&sat>.25&&sat<.85&&l>.35;
      if(sat>.32&&l>.12&&l<.88&&!skin){const[r,g,b]=hslToRgb(h+shift,Math.min(1,sat*1.05),l);
        d[i]=r;d[i+1]=g;d[i+2]=b;}}
    x2.putImageData(data,0,0);}catch(e){return im;}
  variantCache[key]=c2;return c2;}
function framesOf(type){return type==='vendor'?6:7;}
/* one person, one walking cycle: sheet frames animate this single body */
function drawWalker(type,variant,frame,cx,by,h,flip){
  const im=variantSheet(type,variant);if(!im||!(im.naturalWidth||im.width))return;
  const iw=im.naturalWidth||im.width,ih=im.naturalHeight||im.height;
  const fw=iw/framesOf(type),w=h*fw/ih;
  ctx.save();ctx.translate(cx,by);if(flip)ctx.scale(-1,1);
  ctx.drawImage(im,(Math.floor(frame)%framesOf(type))*fw,0,fw,ih,-w/2,-h,w,h);ctx.restore();}
function rr(x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,r);}
function drawFace(e,x,y,r,t){ctx.save();ctx.translate(x,y);
  ctx.fillStyle='#fffdf4';ctx.strokeStyle='#8a5a24';ctx.lineWidth=3;
  ctx.beginPath();ctx.arc(0,0,r,0,7);ctx.fill();ctx.stroke();
  ctx.fillStyle='#2a1a08';ctx.strokeStyle='#2a1a08';ctx.lineWidth=2.4;ctx.lineCap='round';
  const blink=(t*1.3+x)%3.4<.12;
  for(const s of[-1,1]){if(blink||e==='delighted'){ctx.beginPath();
      ctx.arc(s*r*.36,-r*.12,r*.16,Math.PI*1.08,Math.PI*1.92);ctx.stroke();}
    else{ctx.beginPath();ctx.arc(s*r*.36,-r*.14,r*.1,0,7);ctx.fill();}}
  ctx.beginPath();
  if(e==='delighted'||e==='happy')ctx.arc(0,r*.08,r*.42,Math.PI*.15,Math.PI*.85);
  else if(e==='sad')ctx.arc(0,r*.62,r*.36,Math.PI*1.15,Math.PI*1.85);
  else if(e==='furious'||e==='annoyed'){ctx.moveTo(-r*.3,r*.42);ctx.lineTo(r*.3,r*.42);}
  else{ctx.moveTo(-r*.26,r*.36);ctx.lineTo(r*.26,r*.36);}
  ctx.stroke();
  if(e==='furious'||e==='annoyed')for(const s of[-1,1]){ctx.beginPath();
    ctx.moveTo(s*r*.58,-r*.52);ctx.lineTo(s*r*.16,-r*.3);ctx.stroke();}
  if(e==='sad'){ctx.fillStyle='#5b8dd9';ctx.beginPath();
    ctx.ellipse(-r*.62,r*.12,r*.13,r*.22,.4,0,7);ctx.fill();}
  if(e==='delighted'){ctx.fillStyle='#ff9db8';for(const s of[-1,1]){ctx.beginPath();
    ctx.arc(s*r*.58,r*.22,r*.17,0,7);ctx.fill();}}
  ctx.restore();}

/* ---------------- lore data: Jade Crown Estate, 1997 ---------------- */
const RES=[
 {id:'water',name:'Water',icon:'💧',color:'#3fa9d9',base:9},
 {id:'food',name:'Food',icon:'🍚',color:'#e0a83c',base:12},
 {id:'power',name:'Power',icon:'⚡',color:'#f5c542',base:10}];
/* districts bottom -> top. Populations sum to exactly 8,472. */
const DISTRICTS=[
 {name:'The Underground',floors:'B3–B1',func:'Machines, waste, smuggling',
  faction:'Brotherhood of Pipes',leader:'Bo Ren',agenda:'Control the infrastructure',
  type:'courier',variant:1,pop:420,color:'#5b4a8a',prop:'pump',prop2:'generator',
  need:{water:3,food:3,power:7},prod:{water:10,power:22},
  lines:{happy:'Pipes sing, water climbs. Remember who turns the valve.',
   annoyed:'No respect for the pipes, no pressure upstairs.',
   furious:'We shut the valves. Let the roof drink air.',
   sad:'Even the basement is tired, Lu Shan…'}},
 {name:'The Bazaar',floors:'1–5',func:'Market and trade',
  faction:'Jade Merchant Council',leader:'Madame Yip',agenda:'Free trade',
  type:'granny',variant:1,pop:980,color:'#2e8a5b',prop:'market_stall',
  need:{water:7,food:5,power:6},prod:{food:24},
  lines:{happy:'Trade flows, the republic eats. Everybody wins, darling.',
   annoyed:'Dry stalls, mad prices. My council is displeased.',
   furious:'The Bazaar closes. See how the tower dines on speeches.',
   sad:'Empty crates, empty promises…'}},
 {name:'The Workshop',floors:'6–12',func:'Home factories',
  faction:'Concrete Workers Union',leader:'Wong Tek',agenda:'Power to the workers',
  type:'vendor',variant:2,pop:1150,color:'#c0392b',prop:'rice_cooker',
  need:{water:6,food:8,power:9},prod:{power:6},
  lines:{happy:'We built this tower, we run this tower. Fair shares!',
   annoyed:'Sewing by candlelight again? The union counts every hour.',
   furious:'Tools down. All 6 floors. Try governing without us.',
   sad:'Machines silent, stomachs louder…'}},
 {name:'The Commons',floors:'13–20',func:'Workers\u2019 housing',
  faction:'People\u2019s Restoration Front',leader:'Chan Lok',agenda:'Rejoin the city',
  type:'student',variant:1,pop:1680,color:'#3b6ea5',prop:'table',
  need:{water:9,food:10,power:7},prod:{food:6},
  lines:{happy:'Maybe this republic can work after all.',
   annoyed:'The city never made us queue with buckets.',
   furious:'Open the gates! Hong Kong is right outside!',
   sad:'My kids ask when the taps come back…'}},
 {name:'The Sanctuary',floors:'21–25',func:'Clinic, school, worship',
  faction:'Order of the Ninth Door',leader:'Sister Yan',agenda:'A spiritual government',
  type:'granny',variant:3,pop:760,color:'#8e5ea2',prop:'altar',
  need:{water:6,food:6,power:5},prod:{power:2},
  lines:{happy:'The Ninth Door stands open. The tower breathes.',
   annoyed:'The clinic fridge is warm. Prayers need electricity too.',
   furious:'You govern the concrete. We govern the soul. Remember.',
   sad:'Incense for a republic, perhaps…'}},
 {name:'The Assembly',floors:'26–32',func:'Government and administration',
  faction:'The Republic (you)',leader:'Lu Shan',agenda:'Hold it together',
  type:'lushan',variant:0,pop:540,color:'#d8a24a',prop:'ballot',
  need:{water:4,food:4,power:7},prod:{},
  lines:{happy:'Paperwork done. Pipes next. One floor at a time.',
   annoyed:'I fixed lifts for this building. Governing is harder.',
   furious:'Everyone wants the valve. Nobody wants the wrench.',
   sad:'My old unit is still the cheapest. And the quietest.'}},
 {name:'The Ivory District',floors:'33–40',func:'Upper-class housing',
  faction:'The Crown Families',leader:'Victor Lau',agenda:'Oligarchy',
  type:'student',variant:3,pop:690,color:'#b8860b',prop:'fridge',
  need:{water:8,food:7,power:8},prod:{power:4},
  lines:{happy:'Order, at last. My father would approve of the quiet.',
   annoyed:'My mother died in this building. Do not make it a slum.',
   furious:'We own the deeds, Lu Shan. Deeds outlive republics.',
   sad:'Even the view looks tired from up here…'}},
 {name:'The Forgotten',floors:'41–47',func:'Undocumented residents',
  faction:'The Silent Residents',leader:'Uncle Fong',agenda:'Protect the abandoned',
  type:'vendor',variant:4,pop:1122,color:'#6b7a6e',prop:'smuggle_crate',
  need:{water:7,food:8,power:4},prod:{food:4,water:4},
  lines:{happy:'You remembered us. That is already a country.',
   annoyed:'No papers, no water? We are still 1,122 people.',
   furious:'We vanish into the stairwells. Find us if you can.',
   sad:'Forgotten again. As always…'}},
 {name:'The Crown',floors:'48',func:'Communications centre',
  faction:'The Crown Families',leader:'Victor Lau\u2019s antenna',agenda:'Own the signal',
  type:null,variant:0,pop:180,color:'#8a3324',prop:'republic_flag',
  need:{water:2,food:2,power:8},prod:{power:4},
  lines:{happy:'📻 Broadcasting: the republic endures.',
   annoyed:'📻 Static… the city is listening for weakness.',
   furious:'📻 Signal hijacked. The Crown speaks for itself now.',
   sad:'📻 Silence on every frequency…'}},
 {name:'The Free Sky',floors:'Roof',func:'Farming, water, energy',
  faction:'Children of the Sky',leader:'Mei Ling',agenda:'Individual freedom',
  type:'student',variant:2,pop:950,color:'#1f9a8c',prop:'water_tank',
  need:{water:5,food:6,power:5},prod:{water:20,food:12},
  lines:{happy:'Rain in the tanks, greens on the roof. Free sky, free people.',
   annoyed:'Fence the roof and we cut the rain pipes. Try us.',
   furious:'The sky secedes! Grow your own clouds!',
   sad:'Even the pigeons left…'}}];
const DAYS=14;

/* ---------------- faction events: nobody wholly good or evil ---------------- */
const EVENTS=[
 {id:'pipes',title:'🚰 Bo Ren closes a valve',
  desc:'The Brotherhood of Pipes throttles water to the Ivory District "for maintenance". Victor Lau is furious; the Commons quietly cheers.',
  a:['Order it reopened (Bo Ren annoyed, Victor pleased)','Let it leak (Ivory furious, Commons happy)']},
 {id:'smuggler',title:'🧺 Smugglers in the Underground',
  desc:'Border guards on the stairwell catch Uncle Fong\u2019s people moving bottled water to The Forgotten, untaxed.',
  a:['Confiscate it (+14 Water, Forgotten mood down)','Tax the route (+170 TD, legitimacy down)']},
 {id:'strike',title:'✊ Wong Tek calls a warning strike',
  desc:'The Concrete Workers Union stops the home factories for one hour. The silence travels up 48 floors.',
  a:['Raise workshop rations (promise full Food tomorrow)','Threaten arrests (iron fist, union furious)']},
 {id:'merchant',title:'🏮 Madame Yip\u2019s night market',
  desc:'The Jade Merchant Council wants a licensed night market in the lobby. Tower Dollars would fly; so would food prices.',
  a:['License it (+190 TD, corporate, food prices up)','Ban it (Bazaar furious, Commons relieved)']},
 {id:'city',title:'🌆 Chan Lok negotiates with the city',
  desc:'The People\u2019s Restoration Front has a channel to the district office. Reintegration talks, or a trap?',
  a:['Let him talk (city path opens, legitimacy down)','Forbid contact (Chan Lok furious, nationalists pleased)']},
 {id:'buyout',title:'👑 Victor Lau makes an offer',
  desc:'The Crown Families will fund the treasury if the Assembly signs over the Crown antenna and market licenses.',
  a:['Take the money (+320 TD, corporate, Crown mood up)','Refuse (Victor cold, Commons proud)']},
 {id:'forgotten',title:'🕯 Uncle Fong asks for water',
  desc:'The Silent Residents queue at the Assembly with empty buckets. 1,122 undocumented neighbours, no ration cards.',
  a:['Issue ration cards (Forgotten happy, Ivory annoyed)','Turn them away (Forgotten despair, legitimacy down)']},
 {id:'sanctuary',title:'⛩ Sister Yan\u2019s procession',
  desc:'The Order of the Ninth Door will bless the water tanks, floor by floor, if the republic funds incense and clinic fuel.',
  a:['Fund it (-90 TD, all mood up)','Refuse (Sanctuary cold)']},
 {id:'lift',title:'🛗 The lift dies between floors',
  desc:'The main lift jams at floor 31 with a clinic nurse inside. Lu Shan knows this lift. He has repaired it for years.',
  a:['Lu Shan repairs it himself (-120 TD, lift fixed)','Leave it (lift broken, top floors stranded)']},
 {id:'generator',title:'🔌 Generator coughing',
  desc:'The Underground generator makes a sound like a dying kettle. Bo Ren shrugs: "Old machine. Like the republic."',
  a:['Overhaul it (-160 TD, +12 Power, generator fixed)','Kick it (+5 Power, risky)']},
 {id:'tank',title:'🛢 Rooftop tank cracked',
  desc:'Mei Ling reports a crack in the Free Sky rain tank. Water threads down the facade like a slow waterfall.',
  a:['Patch it (-140 TD, tank fixed)','Bucket brigade (-16 Water, tank stays cracked)']},
 {id:'sky',title:'🕊 Mei Ling opens the roof',
  desc:'The Children of the Sky invite every district to eat on the roof, no ration cards, no speeches.',
  a:['Go, and eat with them (all mood up, democracy up)','Send guards (iron fist, Free Sky furious)']},
 {id:'diplomacy',title:'🤝 Mahjong diplomacy',
  desc:'Sister Yan and Uncle Fong invite every faction leader to mahjong and milk tea in the Sanctuary.',
  a:['Fund the summit (-80 TD, all mood up, democracy up)','Skip it (nothing changes)']},
 {id:'tax',title:'⚖ Who pays for the republic?',
  desc:'Students in the Commons demand the Ivory District pay double tower tax. Victor Lau calls it robbery with paperwork.',
  a:['Tax the Ivory (+220 TD, Ivory annoyed, democracy up)','Flat tax (Commons annoyed, corporate up)']}];
const RESIGN_EVENT={id:'resign',title:'🔧 The Ordinary Man',
  desc:'Night. Lu Shan sits in his cheap unit, toolbox by the door. He could resign tomorrow, go back to repairing lifts, and let the factions fight over the valve. Nobody would blame him.',
  a:['Resign. Go back to being a technician','Stay. The republic still needs its plumber']};

/* ---------------- state ---------------- */
let S=null,floors=[],sel=5,particles=[],floaters=[],buttons=[],last=performance.now();
const lu={district:5,x:430,dir:1,frame:0,y:0};
function newRun(){return{day:1,state:'title',money:600,legit:60,muted:false,
  stock:{water:80,food:80,power:80},prices:{water:9,food:12,power:10},
  promise:null,dryDays:0,population:8472,liftBroken:false,
  broken:{pump:false,generator:false,tank:false},
  stats:{demo:0,iron:0,corp:0,city:0},secessions:0,ending:null};}
S=newRun();
function resetFloors(){floors=DISTRICTS.map((d,i)=>({...d,idx:i,mood:62,loyal:60,
  rebel:0,seceded:false,popNow:d.pop,alloc:{water:0,food:0,power:0},
  x:rnd(360,560),dir:1,frame:rnd(0,7),line:'',lineT:rnd(2,9)}));}
resetFloors();
function avgMood(){const act=floors.filter(f=>!f.seceded);
  return act.reduce((a,f)=>a+f.mood,0)/Math.max(1,act.length);}
function moodEmo(m){return m>=78?'delighted':m>=60?'happy':m>=45?'neutral':
  m>=32?'impatient':m>=18?'annoyed':m>=8?'furious':'sad';}
const EMO_ICON={delighted:'♥',happy:'☺',neutral:'😐',impatient:'⌛',annoyed:'💢',furious:'😡',sad:'😢'};
function lineFor(f){const e=moodEmo(f.mood);
  return f.lines[e==='delighted'||e==='happy'?'happy':e==='furious'?'furious':
    e==='sad'?'sad':'annoyed'];}

/* vertical flow: who can cut whom off */
function flow(){const ug=floors[0],bz=floors[1];
  const pipeCut=ug.seceded||ug.mood<28||S.broken.pump;
  const powerCut=ug.seceded||ug.mood<24||S.broken.generator;
  const marketStrike=bz.seceded||bz.mood<28;
  return{pipeCut,powerCut,marketStrike,liftDown:S.liftBroken};}
function effectiveness(f,r,fl){let e=1;
  if(r==='water'&&fl.pipeCut&&f.idx>=2)e*=.45;          // valves closed below
  if(r==='power'&&fl.powerCut&&f.idx>=3)e*=.5;          // generator cut
  if(r==='food'&&fl.marketStrike&&f.idx!==1)e*=.5;      // Bazaar strike
  if(fl.liftDown&&f.idx>=7)e*=.8;                        // lift dead, top stranded
  return e;}

/* ---------------- audio ---------------- */
let AC=null;
function beep(f,d=.09,type='sine',v=.1){if(S.muted)return;
  try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();
  const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=f;
  g.gain.setValueAtTime(v,AC.currentTime);
  g.gain.exponentialRampToValueAtTime(.001,AC.currentTime+d);
  o.connect(g).connect(AC.destination);o.start();o.stop(AC.currentTime+d);}catch(e){}}
const sfx={click:()=>beep(700,.05,'triangle',.07),cash:()=>{beep(990,.07,'square',.05);
  setTimeout(()=>beep(1480,.13,'square',.05),70);},
  angry:()=>beep(160,.22,'sawtooth',.08),sad:()=>beep(300,.3,'sine',.09),
  day:()=>{[523,659,784].forEach((f,i)=>setTimeout(()=>beep(f,.16,'triangle'),i*120));},
  fanfare:()=>{[523,659,784,1046].forEach((f,i)=>setTimeout(()=>beep(f,.22,'triangle'),i*140));}};

/* ---------------- UI helpers ---------------- */
function show(id){for(const s of['screen-title','screen-how','screen-event','screen-end','screen-pause'])
  $(s).classList.toggle('hidden',s!==id);}
let toastT=null;
function toast(t){const el=$('toast');el.textContent=t;el.classList.remove('hidden');
  clearTimeout(toastT);toastT=setTimeout(()=>el.classList.add('hidden'),3000);}
function hud(){$('hud-day').textContent='Day '+S.day+'/'+DAYS;
  $('hud-money').textContent='💵 '+Math.floor(S.money)+' TD';
  $('hud-rep').textContent='🏛 Legitimacy '+Math.floor(S.legit);
  $('hud-clock').textContent='☺ Mood '+Math.floor(avgMood());
  $('hud-pop').textContent='👥 '+Math.floor(S.population).toLocaleString();
  $('goalfill').style.width=clamp(S.day/DAYS*100,0,100)+'%';
  $('btn-mute').textContent=S.muted?'🔇':'🔊';}
function save(){try{localStorage.setItem('roc-save',JSON.stringify(
  {day:S.day,money:S.money,legit:S.legit,stock:S.stock,population:S.population,
   stats:S.stats}));}catch(e){}}
function loadSave(){try{return JSON.parse(localStorage.getItem('roc-save'));}catch(e){return null;}}

/* ---------------- flow ---------------- */
function startRun(fromSave){const muted=S.muted;S=newRun();S.muted=muted;
  resetFloors();sel=5;lu.district=5;lu.x=430;
  if(fromSave)Object.assign(S,fromSave);
  $('hud').classList.remove('hidden');show(null);S.state='play';
  morning();hud();sfx.day();
  toast('Day '+S.day+' — Lu Shan governs. Allocate, then End Day (Enter)');}
function morning(){for(const f of floors){if(f.seceded)continue;
    for(const r in f.prod)S.stock[r]+=f.prod[r];}
  S.stock.water+=11;S.stock.food+=11;S.stock.power+=11; // rain, smugglers, solar scraps
  if(S.broken.tank)S.stock.water=Math.max(0,S.stock.water-8);
  for(const r of RES)S.prices[r.id]=clamp(Math.round(S.prices[r.id]*rnd(.82,1.24)),4,30);
  autoAllocate(false);
  for(const f of floors){f.line=lineFor(f);f.lineT=rnd(4,11);}}
function autoAllocate(announce){
  for(const f of floors)f.alloc={water:0,food:0,power:0};
  for(const r of RES){let left=S.stock[r.id];
    const order=floors.filter(f=>!f.seceded).sort((a,b)=>b.need[r.id]-a.need[r.id]);
    let guard=0;
    while(left>0&&guard++<600){let gave=false;
      for(const f of order){if(left<=0)break;
        if(f.alloc[r.id]<f.need[r.id]){f.alloc[r.id]++;left--;gave=true;}}
      if(!gave)break;}}
  if(announce){toast('Fair share allocated');sfx.click();}}
function allocated(r){return floors.reduce((a,f)=>a+f.alloc[r],0);}
function adjust(f,r,d){const next=clamp(f.alloc[r]+d,0,f.need[r]+6);
  const delta=next-f.alloc[r];
  if(delta>0&&allocated(r)+delta>S.stock[r]){
    toast('Not enough '+r+' in stock — buy in the Bazaar');sfx.angry();return;}
  f.alloc[r]=next;sfx.click();}
function buy(r){const cost=S.prices[r]*5;
  if(S.money<cost){toast('Not enough Tower Dollars');sfx.angry();return;}
  S.money-=cost;S.stock[r]+=5;S.prices[r]=clamp(S.prices[r]+1,4,30);
  floaters.push({x:1030,y:150,t:0,text:'+5 '+r+'  (-'+cost+' TD)',color:'#ffe259'});
  sfx.cash();hud();}
function repair(){const fl=flow();let what=null,cost=0;
  if(S.broken.pump){what='pump';cost=130;}
  else if(S.broken.generator){what='generator';cost=160;}
  else if(S.broken.tank){what='tank';cost=140;}
  else if(S.liftBroken){what='lift';cost=120;}
  if(!what){toast('Nothing broken that money can fix');return;}
  if(S.money<cost){toast('Repair needs '+cost+' TD');sfx.angry();return;}
  S.money-=cost;
  if(what==='lift')S.liftBroken=false;else S.broken[what]=false;
  toast('🔧 Lu Shan repaired the '+what+' himself');sfx.cash();hud();}

function endDay(){if(S.state!=='play')return;
  const fl=flow();
  if(S.promise){const f=floors[S.promise.floor],r=S.promise.res;
    if(f.alloc[r]>=f.need[r]){S.legit=clamp(S.legit+6,0,100);f.mood=clamp(f.mood+8,0,100);
      S.stats.demo++;toast('✅ Campaign promise kept! Legitimacy up');sfx.fanfare();}
    else{S.legit=clamp(S.legit-10,0,100);f.mood=clamp(f.mood-12,0,100);
      toast('❌ Broken promise to '+f.name+'!');sfx.angry();}
    S.promise=null;}
  let waterSat=0;
  for(const f of floors){
    if(f.seceded){ // independence from the republic: full rations may win them back
      const fed=RES.every(r=>f.alloc[r.id]>=f.need[r.id]);
      for(const r of RES)S.stock[r.id]=Math.max(0,S.stock[r.id]-f.alloc[r.id]);
      if(fed){f.seceded=false;f.mood=42;f.rebel=0;S.legit=clamp(S.legit+4,0,100);
        toast('🤝 '+f.name+' rejoins the republic!');sfx.fanfare();}
      continue;}
    let sat=0;
    for(const r of RES){const eff=effectiveness(f,r.id,fl);
      sat+=clamp(f.alloc[r.id]*eff/f.need[r.id],0,1.25);
      S.stock[r.id]=Math.max(0,S.stock[r.id]-f.alloc[r.id]);}
    sat/=3;if(f.idx===3)waterSat=clamp(f.alloc.water*effectiveness(f,'water',fl)/f.need.water,0,1);
    const delta=(sat-.85)*34+(f.loyal-55)*.05;
    f.mood=clamp(f.mood+delta,0,100);
    f.loyal=clamp(f.loyal+(sat>.9?3:sat<.55?-5:-1),0,100);
    f.rebel=f.mood<16?f.rebel+1:Math.max(0,f.rebel-1);
    f.line=lineFor(f);f.lineT=9;
    // population drifts with misery
    const drift=f.mood>=60?f.popNow*.002:f.mood>=40?0:-f.popNow*(40-f.mood)/900;
    f.popNow=clamp(f.popNow+drift,0,f.pop*1.02);
    floaters.push({x:430,y:floorY(f.idx)+26,t:0,
      text:(delta>=0?'+':'')+Math.round(delta),color:delta>=0?'#9fe8a8':'#ff8a7a'});}
  // secessions: a floor declares independence from the republic
  for(const f of floors)if(!f.seceded&&f.rebel>=2&&f.idx!==5){
    f.seceded=true;S.secessions++;S.legit=clamp(S.legit-8,0,100);
    toast('⚔ '+f.name+' declares independence from the republic!');
    sfx.angry();}
  const tax=Math.round(floors.filter(f=>!f.seceded)
    .reduce((a,f)=>a+f.popNow,0)/8472*(62+avgMood()*1.05));
  S.money+=tax;
  S.legit=clamp(S.legit+(avgMood()>58?2:avgMood()<35?-5:-1),0,100);
  S.population=floors.reduce((a,f)=>a+f.popNow,0);
  if(S.stock.water<=0&&waterSat<.5)S.dryDays++;else S.dryDays=0;
  hud();save();
  const seceded=floors.filter(f=>f.seceded).length;
  if(seceded>=3)return endGame('broken');
  if(S.population<=80)return endGame('last');
  if(S.population<=900)return endGame('empty');
  if(S.dryDays>=2){S.population=Math.min(S.population,700);
    return endGame(S.legit>=55?'empty':'last');}
  if(S.legit<=0)return endGame('broken');
  if(S.day>=DAYS)return endGame(resolveEnding());
  if([4,8,12].includes(S.day))return election();
  if(S.day===13)return showEvent(RESIGN_EVENT);
  return dailyEvent();}
function resolveEnding(){const seceded=floors.filter(f=>f.seceded).length;
  const mood=avgMood(),st=S.stats;
  if(seceded>=2)return'broken';
  if(S.population<=900)return'empty';
  if(st.iron>=5&&S.legit>=35)return'iron';
  if(st.corp>=5)return'corporate';
  if(st.city>=4&&S.legit<68)return'city';
  if(mood>=70&&S.legit>=72&&S.population>=7300)return'utopia';
  if(S.legit>=50&&mood>=45)return'peoples';
  if(seceded>=1)return'broken';
  if(st.city>=2)return'city';
  return'empty';}
const ENDINGS={
 peoples:{win:true,kicker:'🏆 THE PEOPLE\u2019S REPUBLIC',title:'The People\u2019s Republic',
  desc:'Fourteen days. Elections held, promises mostly kept, water mostly flowing. Jade Crown Estate governs itself — loudly, messily, democratically. Lu Shan keeps the wrench. The republic keeps Lu Shan.'},
 iron:{win:true,kicker:'⛓ THE IRON CONCRETE',title:'The Iron Concrete',
  desc:'The valves obey. The lift obeys. The floors obey. Lu Shan the technician became Lu Shan the warden of 48 floors, and the republic is quiet, punctual, and afraid.'},
 corporate:{win:false,kicker:'🏢 THE CORPORATE TOWER',title:'The Corporate Tower',
  desc:'The treasury is full and the flag is a logo now. Madame Yip and Victor Lau split the building between them, and Lu Shan is offered a salary to keep the pipes quiet.'},
 broken:{win:false,kicker:'💔 THE BROKEN FLOORS',title:'The Broken Floors',
  desc:'Civil war without anyone leaving the building. Stairwells become borders, floors become countries, and the Republic of Concrete shatters into a dozen vertical states.'},
 empty:{win:false,kicker:'🚪 THE EMPTY BUILDING',title:'The Empty Building',
  desc:'One by one, then family by family, the residents walk out into Hong Kong. Jade Crown Estate stands lit and hollow — a republic with no one left to govern.'},
 utopia:{win:true,kicker:'🌈 THE VERTICAL UTOPIA',title:'The Vertical Utopia',
  desc:'Rain gardens on the roof, mahjong diplomacy in the Sanctuary, full buckets on every floor. 8,472 people built a self-governing city in the sky, and it works.'},
 city:{win:true,kicker:'🌆 RETURN TO THE CITY',title:'Return to the City',
  desc:'Chan Lok\u2019s channel held. The city takes Jade Crown Estate back — water, power, paperwork and all. The republic ends, but nobody starves for it. Lu Shan signs, and sleeps.'},
 last:{win:false,kicker:'🕯 THE LAST RESIDENT',title:'The Last Resident',
  desc:'The tanks echo. The lift rests. One light burns in the cheapest unit in the building, where Lu Shan still repairs a republic of one.'},
 ordinary:{win:true,kicker:'🔧 THE ORDINARY MAN',title:'The Ordinary Man',
  desc:'Lu Shan resigns, picks up his red toolbox, and goes back to repairing lifts. The factions rage, negotiate, and somehow carry on. He whistles in the stairwell. It is enough.'}};
function dailyEvent(){showEvent(pick(EVENTS));}
function showEvent(ev){S.state='event';
  $('event-kicker').textContent='DAY '+S.day+' · EVENING';
  $('event-title').textContent=ev.title;$('event-desc').textContent=ev.desc;
  const box=$('event-choices');box.innerHTML='';
  ev.a.forEach((label,i)=>{const b=document.createElement('button');b.className='big';
    b.textContent=label;b.onclick=()=>{applyEvent(ev.id,i);};box.appendChild(b);});
  show('screen-event');}
function applyEvent(id,choice){const F=n=>floors[n];
  const mood=(f,d)=>f.mood=clamp(f.mood+d,0,100);
  if(id==='resign'){if(choice===0)return endGame('ordinary');
    S.legit=clamp(S.legit+5,0,100);S.stats.demo++;return nextDay();}
  if(id==='pipes'){if(choice===0){mood(F(0),-9);mood(F(6),9);}
    else{mood(F(6),-15);mood(F(3),7);S.broken.pump=true;}}
  else if(id==='smuggler'){if(choice===0){S.stock.water+=14;mood(F(7),-11);}
    else{S.money+=170;S.legit=clamp(S.legit-6,0,100);S.stats.corp++;}}
  else if(id==='strike'){if(choice===0){S.promise={floor:2,res:'food'};mood(F(2),7);S.stats.demo++;}
    else{S.stats.iron+=2;mood(F(2),-16);S.legit=clamp(S.legit-5,0,100);}}
  else if(id==='merchant'){if(choice===0){S.money+=190;S.stats.corp++;
      S.prices.food=clamp(S.prices.food+4,4,30);mood(F(1),8);}
    else{mood(F(1),-15);mood(F(3),6);}}
  else if(id==='city'){if(choice===0){S.stats.city+=2;mood(F(3),9);
      S.legit=clamp(S.legit-4,0,100);}
    else{mood(F(3),-13);S.stats.iron++;}}
  else if(id==='buyout'){if(choice===0){S.money+=320;S.stats.corp+=2;mood(F(6),9);mood(F(8),6);}
    else{mood(F(6),-8);mood(F(3),7);S.stats.demo++;}}
  else if(id==='forgotten'){if(choice===0){mood(F(7),14);mood(F(6),-7);S.stats.demo++;}
    else{mood(F(7),-16);S.legit=clamp(S.legit-7,0,100);}}
  else if(id==='sanctuary'){if(choice===0){S.money-=90;floors.forEach(f=>mood(f,6));
      S.legit=clamp(S.legit+3,0,100);}
    else mood(F(4),-10);}
  else if(id==='lift'){if(choice===0){S.money-=120;S.liftBroken=false;
      floors.forEach(f=>mood(f,3));}
    else{S.liftBroken=true;mood(F(7),-8);mood(F(9),-8);}}
  else if(id==='generator'){if(choice===0){S.money-=160;S.stock.power+=12;
      S.broken.generator=false;}
    else{S.stock.power+=5;if(Math.random()<.45){S.broken.generator=true;
      S.stock.power=Math.max(0,S.stock.power-12);
      toast('💥 The generator backfired and died!');sfx.angry();}}}
  else if(id==='tank'){if(choice===0){S.money-=140;S.broken.tank=false;mood(F(9),7);}
    else{S.stock.water=Math.max(0,S.stock.water-16);S.broken.tank=true;}}
  else if(id==='sky'){if(choice===0){floors.forEach(f=>mood(f,6));S.stats.demo++;}
    else{S.stats.iron+=2;mood(F(9),-16);}}
  else if(id==='diplomacy'){if(choice===0){S.money-=80;floors.forEach(f=>mood(f,7));
      S.legit=clamp(S.legit+4,0,100);S.stats.demo++;}}
  else if(id==='tax'){if(choice===0){S.money+=220;mood(F(6),-11);mood(F(3),8);S.stats.demo++;}
    else{mood(F(3),-10);S.stats.corp++;}}
  sfx.click();hud();nextDay();}
function election(){S.state='event';
  const f=pick(floors.filter(x=>x.idx!==5&&x.idx!==8&&!x.seceded)),r=pick(RES);
  $('event-kicker').textContent='🗳 ELECTION DAY '+S.day;
  $('event-title').textContent='The tower votes';
  $('event-desc').textContent=f.leader+' of '+f.name+' ('+f.faction+') demands a '+
    'campaign promise: full '+r.name+' for their district tomorrow. '+
    'The ballot boxes are already in the Assembly.';
  const box=$('event-choices');box.innerHTML='';
  const b1=document.createElement('button');b1.className='big';
  b1.textContent='Promise full '+r.name+' to '+f.name;
  b1.onclick=()=>{S.promise={floor:f.idx,res:r.id};f.mood=clamp(f.mood+6,0,100);
    toast('🗳 Promise made: '+f.name+' gets full '+r.name+' tomorrow');nextDay();};
  const b2=document.createElement('button');b2.className='ghost';
  b2.textContent='No promises — govern fairly';
  b2.onclick=()=>{S.legit=clamp(S.legit-3,0,100);S.stats.demo++;nextDay();};
  box.appendChild(b1);box.appendChild(b2);show('screen-event');}
function nextDay(){S.day++;S.state='play';show(null);morning();hud();sfx.day();
  toast('Day '+S.day+' of '+DAYS+' — tax collected, prices moved');}
function endGame(key){const e=ENDINGS[key];S.state='end';S.ending=key;
  try{localStorage.removeItem('roc-save');}catch(err){}
  $('end-kicker').textContent=e.kicker;$('end-title').textContent=e.title;
  $('end-desc').textContent=e.desc;
  $('end-stats').innerHTML='Days governed <b>'+S.day+'</b> · Legitimacy <b>'+
    Math.floor(S.legit)+'</b> · Average mood <b>'+Math.floor(avgMood())+
    '</b><br>Population <b>'+Math.floor(S.population).toLocaleString()+
    ' / 8,472</b> · Treasury <b>'+Math.floor(S.money)+' TD</b> · Secessions <b>'+
    S.secessions+'</b>';
  show('screen-end');if(e.win)sfx.fanfare();else sfx.sad();}

/* ---------------- drawing ---------------- */
const BX=36,BW=716,FH=54,TOP=92; // building x/width, district band height, top
function floorY(i){return TOP+(9-i)*FH;} // district 0 Underground at bottom
function propFor(f){const fl=flow();
  let damaged=f.seceded||f.mood<28;
  if(f.idx===0&&(S.broken.pump||fl.pipeCut))damaged=true;
  if(f.idx===1&&fl.marketStrike)damaged=true;
  if(f.idx===5&&S.legit<30)damaged=true;
  if(f.idx===8&&(S.legit<25||floors.some(x=>x.seceded)))damaged=true;
  if(f.idx===9&&S.broken.tank)damaged=true;
  return f.prop+(damaged?'_damaged':'');}
function drawBuilding(t){
  imgCover('bg_street',0,0,W,H);ctx.fillStyle='rgba(10,14,34,.58)';ctx.fillRect(0,0,W,H);
  const fl=flow();
  ctx.font='700 13px sans-serif';ctx.textAlign='center';ctx.fillStyle=fl.pipeCut?'#ff8a7a':'#bfe3ff';
  ctx.fillText(fl.pipeCut?'🚰 JADE CROWN ESTATE · PIPES CUT — upper floors going dry':
    fl.marketStrike?'🏮 BAZAAR STRIKE — food stopped building-wide':
    fl.liftDown?'🛗 LIFT DEAD — top floors stranded':
    'JADE CROWN ESTATE · 48 floors · 10 districts · 8 factions · one Lu Shan',BX+BW/2,TOP-14);
  ctx.fillStyle='#2a2118';rr(BX-8,TOP-6,BW+16,FH*10+14,10);ctx.fill();
  // vertical pipe + power cable: the geography of power
  const pipeX=BX+16,cableX=BX+BW-58;
  ctx.strokeStyle=fl.pipeCut?'#7a3b2e':'#3fa9d9';ctx.lineWidth=5;
  ctx.beginPath();ctx.moveTo(pipeX,TOP+FH*10);ctx.lineTo(pipeX,TOP+10);ctx.stroke();
  ctx.strokeStyle=fl.powerCut?'#6e5a2e':'#f5c542';ctx.lineWidth=3;
  ctx.beginPath();ctx.moveTo(cableX,TOP+FH*10);ctx.lineTo(cableX,TOP+10);ctx.stroke();
  if(!fl.pipeCut)for(let k=0;k<9;k++){const y=TOP+FH*10-((t*70+k*62)%(FH*10));
    ctx.fillStyle='#bfe3ff';ctx.beginPath();ctx.arc(pipeX,y,3.4,0,7);ctx.fill();}
  if(fl.pipeCut){ctx.strokeStyle='#ff3b30';ctx.lineWidth=4;
    const y=floorY(1)+FH/2;
    ctx.beginPath();ctx.moveTo(pipeX-9,y-9);ctx.lineTo(pipeX+9,y+9);
    ctx.moveTo(pipeX+9,y-9);ctx.lineTo(pipeX-9,y+9);ctx.stroke();}
  // lift shaft on the right edge, cabin follows Lu Shan
  const shaftX=BX+BW-44;
  ctx.fillStyle='rgba(0,0,0,.5)';ctx.fillRect(shaftX,TOP,36,FH*10);
  ctx.strokeStyle='#d8a24a';ctx.lineWidth=2;ctx.strokeRect(shaftX,TOP,36,FH*10);
  const cabY=clamp(lu.y-FH+8,TOP+4,TOP+FH*10-46);
  ctx.fillStyle=fl.liftDown?'#5a3a2e':'#1f7a8c';ctx.fillRect(shaftX+4,cabY,28,42);
  ctx.strokeStyle='#0d0a06';ctx.strokeRect(shaftX+4,cabY,28,42);
  ctx.fillStyle=fl.liftDown?'#ff3b30':'#9fe8a8';
  ctx.beginPath();ctx.arc(shaftX+18,cabY+9,4,0,7);ctx.fill();
  floors.forEach((f,i)=>{const y=floorY(i),emo=moodEmo(f.mood);
    const tint=f.seceded?'#3a2030':f.mood>=60?'#3d5a43':f.mood>=45?'#5a5138':
      f.mood>=32?'#6b4a2e':f.mood>=18?'#6e3226':'#4a2430';
    ctx.fillStyle=tint;ctx.fillRect(BX,y,BW,FH-4);
    ctx.strokeStyle=i===sel?'#ffcf3f':'#17110b';ctx.lineWidth=i===sel?4:2;
    ctx.strokeRect(BX,y,BW,FH-4);
    for(let k=0;k<4;k++){const wx=BX+452+k*52;
      ctx.fillStyle=f.seceded?'#39424c':f.mood>=32?'#ffd98a':'#5b6b7a';
      ctx.fillRect(wx,y+9,36,26);
      ctx.strokeStyle='#17110b';ctx.lineWidth=2;ctx.strokeRect(wx,y+9,36,26);}
    const DECOR=[['smuggle_crate','thermos'],['soda_crate','egg_tarts'],
      ['dish_rack','bowls'],['milk_tea','stools'],['clock','thermos'],
      ['menu_board','order_pad'],['cashier','pastry_case'],['soda_crate','bowls'],
      ['neon_sign','clock'],['egg_tarts','thermos']][i];
    DECOR.forEach((dn,k)=>{const dname=dn+((f.seceded||f.mood<28)&&IMG[dn+'_damaged']?'_damaged':'');
      imgC(dname,BX+548+k*46,y+FH-6,34);});
    // district prop: good or damaged version, state visible in the picture
    imgC(propFor(f),BX+BW-104,y+FH-6,48);
    if(f.prop2)imgC(f.prop2+((S.broken.generator||fl.powerCut)?'_damaged':''),
      BX+BW-168,y+FH-6,44);
    // leader walking: one person, own variant, never a clone
    if(f.type&&f.idx!==5){
      const shake=(emo==='annoyed'||emo==='furious')?Math.sin(t*30+i)*2:0;
      const slump=emo==='sad'?3:0;
      drawWalker(f.type,f.variant,f.frame,f.x+shake,y+FH-6+slump,50,f.dir<0);}
    if(f.seceded){ctx.fillStyle='#ff6a8a';ctx.font='900 15px sans-serif';
      ctx.textAlign='center';ctx.fillText('⚔ INDEPENDENT',BX+430,y+32);}
    // name plate + mood face
    ctx.fillStyle='rgba(20,12,6,.85)';rr(BX+26,y+5,238,38,9);ctx.fill();
    ctx.fillStyle=f.color;ctx.fillRect(BX+26,y+5,8,38);
    ctx.fillStyle='#fff3d6';ctx.font='900 15px sans-serif';ctx.textAlign='left';
    ctx.fillText(f.floors+' · '+f.name,BX+42,y+22);
    ctx.font='700 12px sans-serif';ctx.fillStyle='#e8d9b8';
    ctx.fillText(f.leader+' · '+Math.floor(f.popNow).toLocaleString(),BX+42,y+38);
    drawFace(emo,BX+290,y+24,15,t);
    ctx.font='900 15px sans-serif';ctx.textAlign='center';
    ctx.fillStyle=emo==='furious'?'#ff6a3d':emo==='sad'?'#8fb8e8':'#ffcf3f';
    ctx.fillText(EMO_ICON[emo]+Math.floor(f.mood),BX+322,y+30);
    // allocation pips
    RES.forEach((r,k)=>{const px=BX+348+k*72,py=y+FH-22;
      const eff=effectiveness(f,r.id,fl);
      ctx.fillStyle='rgba(0,0,0,.5)';rr(px,py,68,17,8);ctx.fill();
      ctx.fillStyle=f.alloc[r.id]*eff>=f.need[r.id]?'#9fe8a8':
        f.alloc[r.id]*eff>=f.need[r.id]*.6?'#ffcf3f':'#ff8a7a';
      ctx.font='900 12px sans-serif';ctx.textAlign='center';
      ctx.fillText(r.icon+f.alloc[r.id]+'/'+f.need[r.id]+(eff<1?'✂':''),px+34,py+13);});
    if(f.lineT>0&&f.line&&S.state==='play'&&(i===sel||f.mood<32||f.mood>78)){
      ctx.font='700 12px sans-serif';
      const txt=f.line.length>58?f.line.slice(0,57)+'…':f.line;
      const w=ctx.measureText(txt).width+20;
      const x=clamp(f.x-30,BX+28,BX+BW-w-52);
      ctx.fillStyle='rgba(20,12,6,.9)';rr(x,y+3,w,23,9);ctx.fill();
      ctx.fillStyle='#ffe9a8';ctx.textAlign='center';ctx.fillText(txt,x+w/2,y+19);}
  });
  // Lu Shan himself, walking between districts
  drawWalker('lushan',0,lu.frame,lu.x,lu.y,54,lu.dir<0);
  ctx.fillStyle='rgba(20,12,6,.9)';rr(lu.x-34,lu.y-60,68,18,9);ctx.fill();
  ctx.fillStyle='#ffcf3f';ctx.font='900 12px sans-serif';ctx.textAlign='center';
  ctx.fillText('LU SHAN',lu.x,lu.y-47);
  // ground: border post, market, lift doors, ballot
  const gy=TOP+FH*10+58;
  imgC('border_post'+(floors.some(f=>f.seceded)?'_damaged':''),BX+86,gy,54);
  imgC('market_stall'+(fl.marketStrike?'_damaged':''),BX+252,gy,58);
  imgC('lift'+(fl.liftDown?'_damaged':''),BX+430,gy,60);
  imgC('tea_station'+(floors[3].mood<28?'_damaged':''),BX+586,gy,54);
  imgC('ballot'+(S.legit<30?'_damaged':''),BX+BW-56,gy,54);
}
function button(x,y,w,h,label,fn,color){buttons.push({x,y,w,h,fn});
  ctx.fillStyle=color||'#8a5a24';rr(x,y,w,h,12);ctx.fill();
  ctx.strokeStyle='#2a1a08';ctx.lineWidth=2;rr(x,y,w,h,12);ctx.stroke();
  ctx.fillStyle='#fff8ec';ctx.font='900 15px sans-serif';ctx.textAlign='center';
  ctx.fillText(label,x+w/2,y+h/2+5);ctx.textAlign='left';}
function drawPanel(t){const px=772,pw=472,fl=flow();
  ctx.fillStyle='rgba(24,16,10,.93)';rr(px,64,pw,592,18);ctx.fill();
  ctx.strokeStyle='#d8a24a';ctx.lineWidth=3;rr(px,64,pw,592,18);ctx.stroke();
  ctx.fillStyle='#ffcf3f';ctx.font='900 19px sans-serif';ctx.textAlign='left';
  ctx.fillText('🔧 LU SHAN\u2019S DESK · THE ASSEMBLY',px+20,94);
  RES.forEach((r,k)=>{const y=106+k*46;
    ctx.fillStyle='#fff3d6';ctx.font='900 17px sans-serif';
    ctx.fillText(r.icon+' '+r.name,px+20,y+21);
    ctx.font='700 14px sans-serif';ctx.fillStyle='#e8d9b8';
    ctx.fillText('stock '+S.stock[r.id]+' · alloc '+allocated(r.id),px+142,y+21);
    button(px+pw-150,y,130,36,'Buy 5 · '+S.prices[r.id]*5+' TD',()=>buy(r.id),'#2e8a5b');});
  const warn=fl.pipeCut?'🚰 Pipes cut: upper water 45%':
    fl.powerCut?'⚡ Power cut: upper power 50%':
    fl.marketStrike?'🏮 Bazaar strike: food 50%':
    fl.liftDown?'🛗 Lift dead: top districts 80%':
    'Vertical flow normal';
  ctx.fillStyle=warn.startsWith('Vertical')?'#9fe8a8':'#ff8a7a';
  ctx.font='900 14px sans-serif';ctx.fillText(warn,px+20,262);
  const brokenList=[S.broken.pump?'pump':null,S.broken.generator?'generator':null,
    S.broken.tank?'roof tank':null,S.liftBroken?'lift':null].filter(Boolean);
  ctx.fillStyle='#e8d9b8';ctx.font='700 14px sans-serif';
  ctx.fillText(brokenList.length?'Broken: '+brokenList.join(', '):
    'Treasury '+Math.floor(S.money)+' TD · tax arrives each night',px+20,284);
  button(px+pw-170,252,150,40,'🔧 Repair',()=>repair(),
    brokenList.length?'#c0392b':'#5a4a33');
  if(S.promise){ctx.fillStyle='#ffcf3f';ctx.font='900 14px sans-serif';
    ctx.fillText('🗳 Promise: full '+S.promise.res+' for '+floors[S.promise.floor].name,px+20,308);}
  const f=floors[sel],fy=322;
  ctx.fillStyle=f.color;rr(px+16,fy,pw-32,58,12);ctx.fill();
  ctx.fillStyle='#fff';ctx.font='900 18px sans-serif';
  ctx.fillText(f.floors+' · '+f.name+'  '+EMO_ICON[moodEmo(f.mood)]+' '+Math.floor(f.mood)+
    (f.seceded?'  ⚔ INDEPENDENT':''),px+30,fy+24);
  ctx.font='700 13px sans-serif';
  ctx.fillText(f.faction+' — '+f.leader+' · '+f.agenda,px+30,fy+45);
  ctx.fillStyle='#e8d9b8';ctx.font='700 13px sans-serif';
  ctx.fillText(f.func+' · pop '+Math.floor(f.popNow).toLocaleString(),px+20,fy+78);
  RES.forEach((r,k)=>{const y=fy+90+k*48;
    const eff=effectiveness(f,r.id,fl);
    ctx.fillStyle='#fff3d6';ctx.font='900 16px sans-serif';
    ctx.fillText(r.icon+' '+r.name+'  '+f.alloc[r.id]+' / need '+f.need[r.id]+
      (eff<1?'  (flow '+Math.round(eff*100)+'%)':''),px+20,y+25);
    button(px+pw-166,y,52,38,'−',()=>adjust(f,r.id,-1),'#a33b2e');
    button(px+pw-102,y,52,38,'+',()=>adjust(f,r.id,1),'#2e8a5b');});
  ctx.fillStyle='#e8d9b8';ctx.font='700 13px sans-serif';
  ctx.fillText('Keys 1–9,0 district · Q/A water · W/S food · E/D power',px+20,fy+246);
  button(px+16,600,200,48,'⚖ Fair share (Space)',()=>autoAllocate(true),'#3b6ea5');
  button(px+pw-216,600,200,48,'🌙 End Day (Enter)',()=>endDay(),'#c0392b');
}
function draw(t){ctx.clearRect(0,0,W,H);buttons=[];
  if(S.state==='title'||S.state==='how'){
    imgCover('bg_street',0,0,W,H);ctx.fillStyle='rgba(10,10,26,.62)';ctx.fillRect(0,0,W,H);
    imgC('republic_flag',140,320,250);imgC('water_tank',1150,330,210);
    imgC('lift',1130,700,190);
    const cyc=[['lushan',0],['granny',1],['vendor',4],['courier',1],['student',2]];
    cyc.forEach(([n,v],i)=>{const x=((t*85+i*300)%(W+340))-170;
      drawWalker(n,v,t*7+i*2,x,700,165,false);});
    return;}
  drawBuilding(t);drawPanel(t);
  for(const p of particles){ctx.save();ctx.globalAlpha=1-p.t/p.life;
    ctx.fillStyle='#ffd34d';ctx.font='18px sans-serif';ctx.textAlign='center';
    ctx.fillText('★',p.x,p.y);ctx.restore();}
  for(const f of floaters){ctx.save();ctx.globalAlpha=1-f.t/1.8;
    ctx.font='900 19px sans-serif';ctx.textAlign='center';ctx.lineWidth=5;
    ctx.strokeStyle='#2a1a08';ctx.strokeText(f.text,f.x,f.y);
    ctx.fillStyle=f.color;ctx.fillText(f.text,f.x,f.y);ctx.restore();}
}
function update(dt){
  for(const f of floors){f.frame+=dt*7;f.lineT=Math.max(0,f.lineT-dt);
    f.x+=f.dir*40*dt;
    if(f.x>BX+BW-230){f.x=BX+BW-230;f.dir=-1;}
    if(f.x<BX+350){f.x=BX+350;f.dir=1;}}
  // Lu Shan travels to the selected district, slower when the lift is dead
  const targetY=floorY(sel)+FH-6;
  if(!lu.y)lu.y=targetY;
  const speed=S.liftBroken?55:170;
  if(Math.abs(lu.y-targetY)>3){lu.frame+=dt*9;
    lu.y+=Math.sign(targetY-lu.y)*Math.min(Math.abs(targetY-lu.y),speed*dt);
    lu.x+= (BX+BW-96-lu.x)*Math.min(1,dt*3);}
  else{lu.frame+=dt*7;lu.x+=lu.dir*44*dt;
    if(lu.x>BX+BW-190){lu.x=BX+BW-190;lu.dir=-1;}
    if(lu.x<BX+350){lu.x=BX+350;lu.dir=1;}}
  lu.district=sel;
  for(const p of particles){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;}
  particles=particles.filter(p=>p.t<p.life);
  for(const f of floaters){f.t+=dt;f.y-=36*dt;}
  floaters=floaters.filter(f=>f.t<1.8);}
function loop(now){const dt=Math.min(.05,(now-last)/1000);last=now;
  update(dt);draw(now/1000);requestAnimationFrame(loop);}
requestAnimationFrame(loop);

/* ---------------- input ---------------- */
function canvasPos(ev){const r=cv.getBoundingClientRect();
  return{x:(ev.clientX-r.left)/r.width*W,y:(ev.clientY-r.top)/r.height*H};}
cv.addEventListener('pointerdown',ev=>{if(S.state!=='play')return;const p=canvasPos(ev);
  for(const b of buttons)if(p.x>b.x&&p.x<b.x+b.w&&p.y>b.y&&p.y<b.y+b.h){b.fn();hud();return;}
  for(let i=0;i<10;i++){const y=floorY(i);
    if(p.x>BX&&p.x<BX+BW&&p.y>y&&p.y<y+FH){sel=i;sfx.click();return;}}});
document.addEventListener('keydown',ev=>{const k=ev.key.toLowerCase();
  if(S.state==='play'){
    if(k>='1'&&k<='9'){sel=+k-1;sfx.click();}
    else if(k==='0'){sel=9;sfx.click();}
    else if(k==='q')adjust(floors[sel],'water',1);
    else if(k==='a')adjust(floors[sel],'water',-1);
    else if(k==='w')adjust(floors[sel],'food',1);
    else if(k==='s')adjust(floors[sel],'food',-1);
    else if(k==='e')adjust(floors[sel],'power',1);
    else if(k==='d')adjust(floors[sel],'power',-1);
    else if(k===' '){ev.preventDefault();autoAllocate(true);}
    else if(k==='enter')endDay();
    else if(k==='r')repair();
    hud();}
  if(k==='p'||k==='escape'){
    if(S.state==='play'){S.state='pause';show('screen-pause');}
    else if(S.state==='pause'){S.state='play';show(null);}}
  else if(k==='m'){S.muted=!S.muted;hud();}});
$('btn-play').onclick=()=>{sfx.click();startRun(false);};
$('btn-how').onclick=()=>{S.state='how';show('screen-how');};
$('btn-how-back').onclick=()=>{S.state='title';show('screen-title');};
$('btn-continue').onclick=()=>{const s=loadSave();if(s)startRun(s);};
$('btn-again').onclick=()=>startRun(false);
$('btn-resume').onclick=()=>{S.state='play';show(null);};
$('btn-restart').onclick=()=>startRun(false);
$('btn-pause').onclick=()=>{if(S.state==='play'){S.state='pause';show('screen-pause');}};
$('btn-mute').onclick=()=>{S.muted=!S.muted;hud();};
if(loadSave())$('btn-continue').classList.remove('hidden');
window.__game={get S(){return S;},get floors(){return floors;},
  startRun,endDay,autoAllocate,adjust,buy,applyEvent,repair,resolveEnding,
  select:i=>{sel=i;},flow,effectiveness,ENDINGS};
