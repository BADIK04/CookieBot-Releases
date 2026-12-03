(()=>{if(location.hostname!=='orteil.dashnet.org'||!location.pathname.startsWith('/cookieclicker/')){alert('Abre Cookie Clicker oficial primero.');return;}try{
(()=>{
'use strict';
if(!window.Game?.ready){alert('Abre Cookie Clicker y espera a que cargue.');return;}
window.CookieBot?.stop?.();
const G=Game, defaults={click:true,golden:true,build:true,upgrade:true,lumps:true,save:true,wrinklers:true,ascend:false,prestige:false,reincarnate:false,dragon:false,santa:false,season:false,garden:false,harvest:false,stock:false,spell:true,pantheon:false,level:false,rate:40,reserve:0,heaven:100,wrinkle:15,stockLow:5,stockHigh:80,magic:90,levelReserve:20,plant:0,soil:0,seasonName:'christmas',god:0,slot:0,horizon:30,combo:true,adaptive:true,ascMinutes:120,comboMin:7,comboSeconds:8,comboBoost:true,comboGod:false,comboSell:10,comboLoss:1,autoStrategy:true,firstPrestige:365,relativePrestige:20,maxFail:20,smartBank:true,lumpRefills:true,refillReserve:100};
let c={...defaults,ascend:true,prestige:true,reincarnate:true,dragon:true,santa:true,season:true,garden:true,harvest:true,stock:true,pantheon:true,level:true,comboGod:false,spell:true,rate:50,levelReserve:0,heaven:1};
let running=true, timers=[], logs=[], stats={clicks:0,purchases:0,shimmers:0,golden:0}, lastAsc=0;
// BEGIN MANUAL PURE
function manualValidGrant(g){
 return !!g&&Number.isSafeInteger(g.amount)&&g.amount>=1&&g.amount<=1000000&&Number.isSafeInteger(g.t)&&g.t>0&&Number.isSafeInteger(g.before)&&g.before>=0&&Number.isSafeInteger(g.after)&&g.after===g.before+g.amount&&typeof g.applied==='boolean';
}
function manualNormalize(p){
 if(!p||p.assisted!==true||!manualValidGrant(p)||!Array.isArray(p.history))return null;
 if(!Object.hasOwn(p,'grants'))return {...p,grants:[{t:p.t,before:p.before,after:p.after,amount:p.amount,applied:p.applied}],grantCount:p.applied?1:0,grantTotal:p.applied?p.amount:0,grimoireStatus:0};
 if(!Array.isArray(p.grants)||p.grants.length<1||p.grants.length>100||!p.grants.every(manualValidGrant)||p.grants.slice(0,-1).some(g=>!g.applied)||!Number.isSafeInteger(p.grantCount)||p.grantCount<0||!Number.isSafeInteger(p.grantTotal)||p.grantTotal<0||![0,1,2,3,4].includes(p.grimoireStatus))return null;
 const confirmed=p.grants.filter(g=>g.applied);
 if(p.grantCount<confirmed.length||p.grantTotal<confirmed.reduce((n,g)=>n+g.amount,0))return null;
 return p;
}
function manualLumpPlan(balance,allowed,existing,now,amount=10){
 if(!allowed||!Number.isSafeInteger(amount)||amount<1||amount>1000000||!Number.isSafeInteger(balance)||balance<0||balance>Number.MAX_SAFE_INTEGER-amount||!Number.isSafeInteger(now)||now<=0)return null;
 if(existing&&(!existing.applied||!existing.grants?.at(-1)?.applied||!Number.isSafeInteger(existing.grantCount+1)||!Number.isSafeInteger(existing.grantTotal+amount)))return null;
 
 return {t:now,before:balance,after:balance+amount,amount,applied:false};
}
function manualPrepare(existing,grant){
 const base=existing||{...grant,assisted:true,history:[],grants:[],grantCount:0,grantTotal:0,grimoireStatus:0};
 return {...base,grants:[...base.grants,{...grant}].slice(-100),grimoireStatus:base.grimoireStatus};
}
function manualConfirm(state,balance){
 const g=state.grants.at(-1);if(g.applied||balance!==g.after)return false;
 g.applied=true;if(state.grantCount===0)state.applied=true;
 state.grantCount++;state.grantTotal+=g.amount;
 return true;
}
function manualCookieAmount(input){
 const m=String(input).trim().toLowerCase().match(/^(\d+(?:[.,]\d+)?|[.,]\d+)\s*(k|m|b|t|qa|qi|sx|sp|oc|no|dc)?$/);
 if(!m)return null;
 const scale={k:1e3,m:1e6,b:1e9,t:1e12,qa:1e15,qi:1e18,sx:1e21,sp:1e24,oc:1e27,no:1e30,dc:1e33};
 const n=Number(m[1].replace(',','.'))*(scale[m[2]]||1);
 return Number.isFinite(n)&&n>=1&&n<=1e100?Math.floor(n):null;
}
function manualCookieReason(balance,input,ascending,prompt,challenge){
 const amount=manualCookieAmount(input);
 if(amount===null)return 'Cantidad inválida. Ejemplo: 1qa = 10^15 galletas.';
 if(ascending)return 'Espera a terminar la ascensión.';
 if(prompt)return 'Cierra el diálogo pendiente del juego.';
 if(challenge)return 'No disponible en un desafío de ascensión.';
 if(!Number.isFinite(balance)||balance<0||!Number.isFinite(balance+amount))return 'Saldo fuera del rango numérico.';
 if(balance+amount<=balance)return 'La cantidad es demasiado pequeña respecto al saldo actual.';
 return '';
}
function manualCookiePlan(balance,input,allowed,now){
 const amount=manualCookieAmount(input),after=balance+amount;
 if(!allowed||amount===null||!Number.isFinite(balance)||balance<0||!Number.isFinite(after)||after<=balance||!Number.isSafeInteger(now)||now<=0)return null;
 return {t:now,before:balance,after,amount,applied:false};
}
function manualCookieValid(s){
 return !!s&&s.assisted===true&&Number.isSafeInteger(s.count)&&s.count>=0&&Number.isFinite(s.total)&&s.total>=0&&Array.isArray(s.grants)&&s.grants.length>0&&s.grants.length<=100&&s.grants.every(g=>Number.isSafeInteger(g.t)&&g.t>0&&[g.before,g.after,g.amount].every(Number.isFinite)&&g.before>=0&&g.amount>=1&&g.after===g.before+g.amount&&g.after>g.before&&typeof g.applied==='boolean')&&s.grants.slice(0,-1).every(g=>g.applied)&&Array.isArray(s.history)&&s.history.length<=250;
}
// END MANUAL PURE
const manualKey='cb-manual-intervention-v1';
let manualState=null,manualStorageOK=true;
try{const raw=localStorage.getItem(manualKey);if(raw){const p=JSON.parse(raw);manualState=manualNormalize(p);if(!manualState)manualStorageOK=false;}}catch{manualStorageOK=false;}
const cookieManualKey='cb-manual-cookies-v1';
let cookieManualState=null,cookieManualOK=true;
try{const raw=localStorage.getItem(cookieManualKey);if(raw){const v=JSON.parse(raw);if(!manualCookieValid(v))throw Error('Registro de galletas inválido');cookieManualState=v;}}catch{cookieManualOK=false;}
function cookieManualSave(){localStorage.setItem(cookieManualKey,JSON.stringify(cookieManualState));}
function cookieManualPending(){return !!cookieManualState&&!cookieManualState.grants.at(-1)?.applied;}
function manualAssisted(){return !!manualState?.assisted||!!cookieManualState?.assisted||!cookieManualOK;}
function manualSave(){localStorage.setItem(manualKey,JSON.stringify(manualState));}
function manualPending(){return !!manualState&&!manualState.grants.at(-1)?.applied;}
function manualGrimoireActive(){return manualState?.grimoireStatus===2;}
function manualAbortAnalysis(){
 dqnAbort();reviewClock=Date.now();obsClock=Date.now();ascClock=Date.now();
 if(ascMem.pending?.started)finishRecovery(ascMem.pending,false);
}

// BEGIN OBSERVATORIO PURE
function obsForecast(cash,rate,target){if(![cash,rate,target].every(Number.isFinite)||cash<0||target<0)return null;if(cash>=target)return 0;return rate>0?(target-cash)/rate:null;}
function obsStagnation(samples){const a=samples.slice(-11);if(a.length<11)return false;const first=a[0],last=a.at(-1);if(last.active-first.active<600000||a.some(p=>p.stage!==first.stage||p.resets!==first.resets||p.prestige!==first.prestige||!Number.isFinite(p.cps)||p.cps<=0||p.cps>=1e300))return false;return Math.max(...a.slice(1).map(p=>p.cps))<first.cps*1.01&&last.won===first.won;}
function obsFailure(row,now,ok){if(ok)return {streak:0,total:row.total,until:0,opens:0,message:''};const streak=row.streak+1,opens=row.opens+(streak>=3?1:0);return {...row,streak,total:row.total+1,opens,until:streak>=3?now+Math.min(300000,30000*Math.pow(2,Math.min(4,opens-1))):0};}
function obsPairResult(pair){if(!pair||!Number.isFinite(pair.aReward)||!Number.isFinite(pair.bReward))return null;return {stage:pair.stage,a:pair.a,b:pair.b,aName:pair.aName,bName:pair.bName,aReward:pair.aReward,bReward:pair.bReward,difference:pair.bReward-pair.aReward};}
function obsRank(policies,snap,horizon,score){return policies.map(p=>({id:p.id,name:p.name,score:score(p,snap,horizon)})).filter(x=>Number.isFinite(x.score)).sort((a,b)=>b.score-a.score);}
// END OBSERVATORIO PURE

const persist=()=>{};
let decisions=[];try{decisions=JSON.parse(localStorage.getItem('cb-decisions-v5')||'[]');if(!Array.isArray(decisions))decisions=[];}catch{}
const log=s=>{logs.unshift(new Date().toLocaleTimeString()+' · '+s);logs=logs.slice(0,20);};
const decision=s=>{log(s);decisions.unshift({t:Date.now(),s});decisions=decisions.slice(0,200);try{localStorage.setItem('cb-decisions-v5',JSON.stringify(decisions));}catch{}};
let focus='Crecimiento', focusUntil=0;
function setFocus(next,reason){if(focus!==next){focus=next;decision('Estrategia: '+next+' — '+reason);}}

const moduleHealth=new Map();
const safe=(name,f)=>{const now=Date.now();let row=moduleHealth.get(name)||{streak:0,total:0,until:0,opens:0,message:''};if(row.until>now)return;try{f();if(row.streak){moduleHealth.set(name,obsFailure(row,now,true));log(name+': recuperado');}}catch(e){row=obsFailure(row,now,false);row.message=String(e?.message||e).slice(0,200);moduleHealth.set(name,row);try{window.CBDiagnostics?.record(name,e);}catch{}if(row.until>now)log(name+': aislado temporalmente ('+Math.ceil((row.until-now)/1000)+' s)');else if(!logs[0]?.endsWith(name+': '+row.message))log(name+': '+row.message);}};
// A dedicated challenge owns all automatic game mutations while Born Again is active.
let challenge2WasActive=false;
const challenge2Allowed=new Set(['Challenge Engine 2.1','Catálogo','Panel celestial','Panel logros turbios','Guardado']);
function challenge2Active(){return Number(G.ascensionMode)===1||challenge2WasActive&&!!(G.OnAscend||G.AscendTimer);}
const loop=(name,ms,f)=>timers.push(setInterval(()=>{if(running&&(!challenge2Active()||challenge2Allowed.has(name)))safe(name,f);},ms));
const mini=n=>G.Objects[n]?.minigame;
const blocked=()=>G.OnAscend||G.AscendTimer||G.promptOn;
const backup=reason=>{try{const data=G.WriteSave(1);if(typeof data==='string'&&data.length>100){localStorage.setItem('cb7-backup',JSON.stringify({t:Date.now(),reason,data}));decision('Copia de seguridad: '+reason);}}catch(e){log('Copia: '+e.message);}};
let stage='Inicio', strategy='Evaluando partida', runStart=Date.now(), previousEarned=G.cookiesEarned;
let gardenReserve=0,gardenReserveUntil=0;
// BEGIN TOWER GOAL PURE
function towerGoalDecision(amount,cash,price,allowed){
 if(!Number.isFinite(amount)||amount<0)return 'invalid';
 if(amount>=1)return 'done';
 if(!allowed)return 'paused';
 if(!Number.isFinite(cash)||cash<0||!Number.isFinite(price)||price<=0)return 'invalid';
 return cash>=price?'buy':'save';
}
// END TOWER GOAL PURE
const towerGoalKey='cb-tower-goal-v1';
let towerGoal={status:G.Objects['Wizard tower']?.amount>0?'done':'active',at:Date.now()},towerGoalStorage=true;
try{const raw=localStorage.getItem(towerGoalKey);if(raw){const p=JSON.parse(raw);if(!['active','done','cancelled'].includes(p?.status)||!Number.isFinite(p.at))throw Error('Registro inválido');towerGoal=p;}else localStorage.setItem(towerGoalKey,JSON.stringify(towerGoal));}catch{towerGoal={status:'cancelled',at:Date.now()};towerGoalStorage=false;}
function towerGoalActive(){return towerGoal.status==='active';}
function towerGoalSave(){try{localStorage.setItem(towerGoalKey,JSON.stringify(towerGoal));}catch{towerGoalStorage=false;}}
function towerGoalFinish(status){
 towerGoal={status,at:Date.now()};towerGoalSave();dqnAbort();obsClock=Date.now();reviewClock=Date.now();
 decision(status==='done'?'Objetivo completado: torre de magos. Estrategia normal reanudada.':'Objetivo cancelado: estrategia normal reanudada.');
}
function towerGoalSnapshot(){
 const b=G.Objects['Wizard tower'],price=Number(b?.getPrice?.()),cash=Number(G.cookies),amount=Number(b?.amount);
 return {active:towerGoalActive(),done:towerGoal.status==='done',cancelled:towerGoal.status==='cancelled',storageOK:towerGoalStorage,price:Number.isFinite(price)?price:0,cash:Number.isFinite(cash)?cash:0,amount:Number.isFinite(amount)?amount:0};
}
loop('Objetivo torre de magos',1000,()=>{
 if(!towerGoalActive())return;
 const b=G.Objects['Wizard tower'];if(!b)return;
 const p=towerGoalDecision(Number(b.amount),Number(G.cookies),Number(b.getPrice()),c.build&&!blocked()&&!shadowChallenge()&&!clickCombo()&&!protectRun()&&typeof b.buy==='function');
 if(p==='done'){towerGoalFinish('done');return;}
 if(p==='invalid'){towerGoalFinish('cancelled');return;}
 if(p==='paused'){plan='Objetivo torre de magos · esperando condición segura';return;}
 if(p==='save'){plan='Ahorrando para torre de magos · '+Math.floor(100*Math.min(1,G.cookies/b.getPrice()))+'%';return;}
 if(G.buyMode===-1||bulkCost(b,100)>budget()){plan='Ahorrando para 100 torres de magos';return;}
 if(buyHundred(b)){stats.purchases++;towerGoalFinish('done');}
});

const baseBudget=()=>{let cash=G.cookies*(1-c.reserve/100);if(c.autoStrategy&&c.smartBank&&stage!=='Inicio'&&G.Has?.('Get lucky')){const target=Math.max(0,(G.unbuffedCps||G.cookiesPs)*6000);cash=Math.max(0,cash-Math.min(target,G.cookies*.35));}return Math.max(0,cash);};
const budget=()=>purchaseBudget(baseBudget(),c.garden&&Date.now()<gardenReserveUntil?gardenReserve:0);
function profile(){const unlocked=G.ObjectsById.filter(b=>b.amount>0).length;const prestige=G.prestige||0;stage=prestige>=1e9?'Endgame':prestige>=1e5||unlocked>=16?'Avanzada':unlocked>=8||prestige>0?'Desarrollo':'Inicio';const elapsed=(Date.now()-runStart)/60000;const horizon=c.autoStrategy?({Inicio:5,Desarrollo:20,Avanzada:60,Endgame:120}[stage]+Math.min(60,elapsed/20)):c.horizon;return {horizon,elapsed};}
loop('Estrategia',2000,()=>{if(G.OnAscend)return;if(G.cookiesEarned<previousEarned)runStart=Date.now();previousEarned=G.cookiesEarned;const p=profile();strategy=stage+' · horizonte '+Math.round(p.horizon)+' min';});
// BEGIN VEIL PURE
function veilProtected(hasVeil,active){return !!hasVeil&&!!active;}
// END VEIL PURE
function veilActive(){return veilProtected(G.Has?.('Shimmering veil'),G.Has?.('Shimmering veil [off]'));}
function autoClickAllowed(){return c.click&&!veilActive()&&!shadowNoClick();}
function pendingGolden(){return !veilActive()&&G.shimmers.some(s=>s.type==='golden');}
loop('Clics',100,()=>{if(autoClickAllowed()&&!blocked()){for(let i=0,n=Math.floor(c.rate/10)+(Math.random()<c.rate%10/10?1:0);i<n;i++){G.ClickCookie();stats.clicks++;}}});
loop('Galletas',250,()=>{if(c.golden&&!blocked()&&!veilActive()){const hold=shadowGoldenHold();for(const s of [...G.shimmers]){if(!['golden','reindeer'].includes(s.type)||(s.force==='wrath'&&!(completionMode()&&c.autoStrategy&&completion2State.season?.id==='easter'))||(s.type==='golden'&&hold))continue;const before=G.cookies, prior=new Set(Object.keys(G.buffs||{})); s.pop();recordRng(s,prior,before);stats.shimmers++;if(s.type==='golden')stats.golden++;telemetry.events++;telemetry.rewards+=Math.max(0,G.cookies-before);}}});
// Forecast purchases over a configurable horizon; only simulate building quantity, never buy during evaluation.
let plan='Calculando...', lastPlan=0, purchaseTurn='building', turboBuildings=0,turboUpgrades=0;
const telemetry={events:0, rewards:0, history:[], started:Date.now()};
try{Object.assign(telemetry,JSON.parse(localStorage.getItem('cb-adaptive-telemetry')||'{}'));}catch{}
const effective=()=>Math.max(0.01,G.cookiesPs*(1-(G.cpsSucked||0))+(autoClickAllowed()?Math.min(c.rate, G.fps||30)*Math.max(0,G.computedMouseCps||0):0));
// Native bulk quote plus a conservative allowance for per-unit rounding.
function bulkCost(b,n){if(n===1)return Number(b.getPrice());if(typeof b.getSumPrice!=='function')return Infinity;const price=Number(b.getSumPrice(n));return Number.isFinite(price)&&price>0?price+n-1:Infinity;}
function ordinaryUpgrade(u){return !!u&&!u.bought&&u.unlocked&&!u.isVaulted?.()&&!['toggle','prestige','tech','debug'].includes(u.pool)&&!u.choicesFunction&&!u.clickFunction&&!(u.priceLumps>0)&&typeof u.buy==='function'&&typeof u.getPrice==='function';}
function buyUpgradeBatch(){
 if(!c.upgrade||blocked()||shadowNoUpgrade())return 0;
 const rows=[...G.UpgradesInStore].filter(ordinaryUpgrade).sort((a,b)=>{
 const priority=u=>fullMode()&&completion2Seasons.some(([id,,names])=>id===G.season&&names.includes(u.name))?1:0;
 return priority(b)-priority(a)||a.getPrice()-b.getPrice();
 });
 const start=performance.now();let count=0;
 for(const u of rows){if(blocked()||count>=64||performance.now()-start>20)break;
  if(!ordinaryUpgrade(u)||!G.UpgradesInStore.includes(u))continue;
  const price=u.getPrice();if(!Number.isFinite(price)||price<0||price>budget())continue;
  u.buy();if(u.bought)count++;
 }
 if(count){stats.purchases+=count;turboUpgrades+=count;decision('Compra todas las mejoras disponibles: '+count);}
 return count;
}
function completionAchievementRows(){
 const rows=[];
 for(const b of G.ObjectsById){
  const thresholds=new Set();
  for(const a of Object.values(b.tieredAchievs||{})){const n=G.Tiers?.[a?.tier]?.achievUnlock;if(a&&!a.won&&Number.isFinite(n)&&n>b.amount&&n<=b.amount+100)thresholds.add(n);}
  if(!G.HasAchiev?.('Builder')&&b.amount===0)thresholds.add(1);
  const cost=bulkCost(b,100);
  if(thresholds.size&&Number.isFinite(cost)&&cost>0)rows.push({b,cost,count:thresholds.size});
 }
 return rows;
}
function buyHundred(b){if(!b||G.buyMode===-1||blocked()||!Number.isFinite(bulkCost(b,100))||bulkCost(b,100)>budget())return false;const old=b.amount;b.buy(100);const gained=b.amount-old;if(gained===100){decision('Compra múltiple: '+b.name+' ×100');return true;}if(gained>0)decision('Compra parcial inesperada: '+b.name+' ×'+gained);return false;}
loop('Compras',40,()=>{
 if(towerGoalActive()||blocked()||G.buyMode===-1||(c.combo&&(clickCombo()||pendingGolden()||productionCombo()>=c.comboMin&&comboChain?.casts===1))||Date.now()<focusUntil||G.recalculateGains)return;
 const income=effective(), cash=budget(), horizon=profile().horizon*60*activePolicy().h;
 const options=[];
 if(c.build)for(const b of G.ObjectsById){
 const unitDelta=Math.max(0,b.storedCps||b.baseCps||0)*(G.globalCpsMult||1)+(b.id===0?Math.max(.1,(G.computedMouseCps||1)*.02)*Math.min(c.rate,G.fps||30):0);
 const qty=100,price=bulkCost(b,qty),delta=unitDelta*qty;if(Number.isFinite(price)&&price>0&&price<=cash&&Number.isFinite(delta)&&delta>0)options.push({name:b.name+' ×100',price,delta,building:b.id,qty,buy:()=>buyHundred(b)});
 }
 if(c.upgrade&&!shadowNoUpgrade())for(const u of G.UpgradesInStore){if(!ordinaryUpgrade(u))continue;const price=u.getPrice();if(!Number.isFinite(price)||price<0||price>cash)continue;
 // Conservative heuristic from description, not a game-state mutation.
 const d=String(u.desc||'').toLowerCase();let delta=0;
 const pct=d.match(/(?:cookie production multiplier|cookie production|cookies per second)[^%]{0,35}?([0-9]+(?:\.[0-9]+)?)\s*%/);
 if(pct)delta=G.cookiesPs*Number(pct[1])/100;
 for(const b of G.ObjectsById)if(d.includes(b.name.toLowerCase())&&/twice as efficient|twice as much|double/.test(d))delta=Math.max(delta,b.amount*(b.storedCps||0)*(G.globalCpsMult||1));
 if(/clicking|mouse/.test(d)&&/twice|double/.test(d))delta=Math.max(delta,(G.computedMouseCps||0)*Math.min(c.rate,G.fps||30));
 if(!delta)delta=income*0.005;
 options.push({name:u.name,price,delta,buy:()=>{u.buy();return !!u.bought;}});}
 const goal=completionMode()&&c.autoStrategy&&c.build?completion2State.building:null;
  if(fullMode()&&goal){
   const b=G.ObjectsById[goal.id],qty=goal.target-(b?.amount||0);
   if(qty>0&&qty<=100&&b&&!b.locked){
    const cost=bulkCost(b,qty),eta=Math.max(0,cost-cash)/Math.max(1,effective());
    if(cost<=cash){plan='FULL · '+goal.name+' '+goal.target+' · compra ×'+qty;if(fullBuyGoal(goal))return;}
    else if(eta<=120){plan='FULL · ahorrando para '+goal.name+' '+goal.target+' · '+ascFmt(cost);return;}
   }
  }
  const achievement=completionMode()&&c.build?completionBuildingChoice(completionAchievementRows(),cash):null;
 const achievementOption=achievement?options.find(o=>o.building===achievement.b.id):null;
 const goalOption=goal?options.find(o=>o.building===goal.id):null;
  const best=goalOption||(achievementOption&&purchaseTurn==='building'?achievementOption:balancedTurboPurchase(options,cash,horizon,purchaseTurn));
 if(!best){plan='Ahorrando · saldo inversión '+ascFmt(cash)+' · reserva jardín '+ascFmt(Math.max(0,baseBudget()-cash));return;}
 plan=best.name+' · compra inmediata · retorno '+Math.ceil(best.price/best.delta)+' s';
 // Recheck budget immediately before every native purchase. Never spend a reserved balance.
 if(best.price<=budget()&&G.buyMode!==-1&&!blocked()){if(best.building==null){buyUpgradeBatch();purchaseTurn='building';}else{if(best.buy()){stats.purchases++;turboBuildings++;}purchaseTurn='upgrade';}}

});
loop('Telemetría',60000,()=>{telemetry.history.push({t:Date.now(),cps:G.cookiesPs,earned:G.cookiesEarned,prestige:G.prestige,assisted:manualAssisted()});telemetry.history=telemetry.history.slice(-10080);localStorage.setItem('cb-adaptive-telemetry',JSON.stringify(telemetry));});
loop('Recursos',5000,()=>{if(G.OnAscend)return;if(c.lumps&&G.canLumps?.()&&Date.now()-G.lumpT>=G.lumpRipeAge)G.clickLump();if(c.wrinklers&&completionMode()&&c.autoStrategy){completion2Wrinkler();}else if(c.wrinklers){const a=G.wrinklers.filter(w=>w.phase===2);if(a.length>=G.getWrinklersMax()){const w=a.filter(w=>w.type===0&&w.sucked>=G.cookiesPs*c.wrinkle*60).sort((a,b)=>b.sucked-a.sucked)[0];if(w)w.hp=0;}}if(false&&c.level&&G.lumps>c.levelReserve){const b=G.ObjectsById.filter(b=>b.amount>0&&G.lumps-(b.level+1)>=c.levelReserve).sort((a,b)=>a.level-b.level)[0];b?.levelUp?.();}});
// 9.4: bounded celestial planning and recovery feedback. No game-state mutation in simulations.
const ascKey='cb94-celestial-v1';
const ascControlKey='cb-ascension-control-v1';
let ascControl={mode:'manual',minimum:15,target:0};
try{const v=JSON.parse(localStorage.getItem(ascControlKey)||'null');if(v&&['manual','auto','complete'].includes(v.mode)&&Number.isFinite(v.minimum)&&v.minimum>=5&&v.minimum<=720&&Number.isSafeInteger(v.target)&&v.target>=0)ascControl=v;}catch{}
// One-time migration explicitly requested by the owner: autonomous completion.
if(!localStorage.getItem('cb-completion-mode-v1')){ascControl={mode:'complete',minimum:10,target:0};try{localStorage.setItem('cb-completion-mode-v1','1');localStorage.setItem(ascControlKey,JSON.stringify(ascControl));}catch{}}
if(!localStorage.getItem('cb-full-achievements-v2')){ascControl.mode='complete';ascControl.target=0;c.autoStrategy=true;try{localStorage.setItem('cb-full-achievements-v2','1');localStorage.setItem(ascControlKey,JSON.stringify(ascControl));}catch{}}
function completionMode(){return ascControl.mode==='complete';}
function saveAscControl(){try{localStorage.setItem(ascControlKey,JSON.stringify(ascControl));}catch{}}
let ascMem={history:[],pending:null,simulations:0,reviewed:0};
try{const a=JSON.parse(localStorage.getItem(ascKey)||'null');if(a&&Array.isArray(a.history))ascMem={...ascMem,...a};}catch(e){log('Ascensión: memoria no legible');}
const ascSave=()=>{try{localStorage.setItem(ascKey,JSON.stringify(ascMem));}catch(e){window.CBDiagnostics?.record('Memoria celestial',e);}};
const ascNum=x=>Number.isFinite(Number(x))?Math.max(0,Number(x)):0;
const ascFmt=x=>Number(x).toLocaleString('es-ES',{maximumFractionDigits:1,notation:Math.abs(x)>=1e9?'compact':'standard'});
const slotNames=['I','II','III','IV','V'].map(s=>'Permanent upgrade slot '+s);
const ascHas=n=>!!G.Upgrades[n]?.bought;
function celestialUtility(u){
 const n=u.name.toLowerCase(), d=String(u.desc||'').replace(/<[^>]*>/g,' ').toLowerCase();
 if(n==='legacy')return 30;
 if(n==='heralds')return 14;
 if(n==='heavenly cookies')return 10;
 if(n==='how to bake your dragon')return 10;
 if(n==='season switcher')return 9;
 if(n==='persistent memory')return 7;
 if(/permanent upgrade slot/.test(n))return Math.max(4,10-slotNames.indexOf(u.name));
 if(/synergies vol|kitten angels|unshackled|sugar baking|sugar crystal cookies|sugar aging process|elder spice|sacrilegious corruption|wrinkly cookies|heavenly key/.test(n))return 7;
 if(/starter kit|starter kitchen|divine discount|divine sales|divine bakeries|box of |tin of |milk|power clicks|aura|heavenly chip/.test(n))return 5;
 if(/heavenly luck|lasting fortune|decisive fate|lucky digit|lucky number|lucky payout|golden switch/.test(n))return 3;
 if(/wallpaper|dairy selection|sound|label printer|accounting|checklist|background|music|wrapping paper/.test(n))return .02;
 if(/game is closed|offline|while the game is closed/.test(d))return .15;
 if(/production|cps|cookie production|more powerful|cheaper|multiplier|sugar lump|research|prestige level/.test(d))return 3;
 return .4; // unknown effects get low priority, not invented numerical returns
}
function celestialGraph(future=false){
 const nodes=new Map(), owned=new Set();
 for(const u of Object.values(G.UpgradesById||{})){if(!u||u.pool!=='prestige')continue;if(u.bought)owned.add(u.name);
  const parents=Array.isArray(u.parents)?u.parents.filter(p=>p!==-1).map(p=>typeof p==='string'?p:typeof p==='number'?G.UpgradesById[p]?.name:p?.name):[];
  if(u.name!=='Legacy'&&!parents.length&&G.Upgrades.Legacy)parents.push('Legacy');
  let visible=true;if(typeof u.showIf==='function'){if(future)visible=false;else try{visible=!!u.showIf.call(u);}catch{visible=false;}}
  const cost=Number(u.getPrice?.()??u.basePrice);if(!Number.isFinite(cost)||cost<0)continue;
  nodes.set(u.name,{name:u.name,cost,parents,visible,utility:celestialUtility(u),id:u.id});
 }return {nodes,owned};
}
function celestialClosure(target,graph,have){const order=[], visiting=new Set(), done=new Set(have);
 function visit(n){if(done.has(n))return true;if(visiting.has(n))return false;const x=graph.nodes.get(n);if(!x||!x.visible)return false;visiting.add(n);for(const p of x.parents){if(!p||!visit(p))return false;}visiting.delete(n);done.add(n);order.push(x);return true;}
 return visit(target)?order:null;
}
function celestialPlan(graph,budget,depth=5,width=18){
 budget=ascNum(budget);const targets=[...graph.nodes.values()].filter(n=>n.visible&&!graph.owned.has(n.name));
 const initial={route:[],cost:0,score:0,have:new Set(graph.owned)};let beam=[initial],best=initial,count=0;
 const better=(a,b)=>a.score>b.score+1e-8||(Math.abs(a.score-b.score)<1e-8&&a.cost<b.cost);
 for(let k=0;k<depth;k++){const next=new Map();for(const s of beam)for(const t of targets){if(s.have.has(t.name))continue;const path=celestialClosure(t.name,graph,s.have);if(!path?.length)continue;const cost=s.cost+path.reduce((v,x)=>v+x.cost,0);count++;if(cost>budget||!Number.isFinite(cost))continue;
  const have=new Set(s.have);path.forEach(x=>have.add(x.name));const route=s.route.concat(path), score=s.score+path.reduce((v,x)=>v+x.utility,0);const a={route,cost,score,have};const key=route.map(x=>x.id).sort((a,b)=>a-b).join(',');const old=next.get(key);if(!old||better(a,old))next.set(key,a);if(better(a,best))best=a;
 }if(!next.size)break;beam=[...next.values()].sort((a,b)=>b.score-a.score||a.cost-b.cost).slice(0,width);}
 return {...best,count};
}
// BEGIN COMPLETION PURE
function completionCelestial(graph,budget,closure){
 const have=new Set(graph.owned),route=[];let cost=0,score=0,count=0;
 const targets=[...graph.nodes.values()].filter(n=>n.visible&&!have.has(n.name));
 while(route.length<targets.length){
  let best=null;
  for(const n of targets){if(have.has(n.name))continue;
   const path=closure(n.name,graph,have);if(!path?.length)continue;
   const price=path.reduce((v,x)=>v+x.cost,0),value=path.reduce((v,x)=>v+1+Math.min(30,Math.max(0,x.utility||0))*.2,0);
   count++;if(!Number.isFinite(price)||price>budget-cost)continue;
   const priority=value/Math.max(1,price)**.45;
   if(!best||priority>best.priority||priority===best.priority&&price<best.price)best={path,price,priority};
  }
  if(!best)break;
  for(const n of best.path){if(!have.has(n.name)){have.add(n.name);route.push(n);score+=n.utility||0;}}
  cost+=best.price;
 }
 let next=null;
 for(const n of targets){if(have.has(n.name))continue;const path=closure(n.name,graph,have);if(!path?.length)continue;
  const price=path.reduce((v,x)=>v+x.cost,0);if(Number.isFinite(price)&&(!next||price<next.price))next={name:n.name,price};
 }
 return {route,cost,score,have,count,next};
}
function completionComboProtected(buffs,fps,pending,chain){
 if(pending||chain||!Number.isFinite(fps)||fps<=0)return true;
 const positive=buffs.filter(b=>Number(b.multCpS)>1);
 if(buffs.some(b=>Number(b.multClick)>1))return true;
 // Protect short-lived rewards and real stacked combos, not isolated long-duration buffs.
 if(positive.length>=2||positive.some(b=>Number(b.multCpS)>=7))return true;
 return positive.some(b=>!Number.isFinite(b.maxTime)||b.maxTime/fps<=300||!Number.isFinite(b.time)||b.time/fps<=90);
}
function completionAscension(s){
 if(![s.elapsed,s.minimum,s.gain,s.cash,s.routeCount,s.futureCount,s.recovery,s.nearAchievements].every(Number.isFinite)||s.elapsed<0)return {ready:false,reason:0};
 if(!s.routeCount)return {ready:false,reason:1};
 const minimum=Math.max(5,s.minimum,Math.min(20,s.recovery*.5));
 if(s.elapsed<minimum)return {ready:false,reason:2};
 // Delay briefly for a concrete near-term gain, but never indefinitely.
 if(s.elapsed<minimum+10&&s.futureCount>s.routeCount&&s.extraGain>0)return {ready:false,reason:4};
 if(s.elapsed<minimum+15&&s.nearAchievements>0)return {ready:false,reason:5};
 if(s.gain<=0&&s.cash<=0)return {ready:false,reason:1};
 return {ready:true,reason:3};
}
function completionBuildingChoice(rows,cash){
 return rows.filter(x=>Number.isFinite(x.cost)&&x.cost>0&&x.cost<=cash&&x.count>0)
 .sort((a,b)=>b.count/Math.max(1,b.cost)**.5-a.count/Math.max(1,a.cost)**.5||a.cost-b.cost)[0]||null;
}
// END COMPLETION PURE
function celestialOptions(graph,budget){
 if(completionMode()){
  const chosen=completionCelestial(graph,budget,celestialClosure),expanded=completionCelestial(graph,budget*1.5,celestialClosure);
  const plans=[chosen,completionCelestial(graph,budget*.75,celestialClosure),completionCelestial(graph,budget*.5,celestialClosure)];
  ascMem.simulations+=plans.reduce((n,p)=>n+p.count,0)+expanded.count;
  return {chosen,goal:chosen.next?chosen.cost+chosen.next.price:0,plans,expanded,graph};
 }

 const plans=[celestialPlan(graph,budget),celestialPlan(graph,budget*.75,4,12),celestialPlan(graph,budget*.5,4,12)];
 const expanded=celestialPlan(graph,budget*1.5,5,16);ascMem.simulations+=plans.reduce((v,p)=>v+p.count,0)+expanded.count;
 const best=plans[0];let chosen=best, goal=0;
 const strategicLeft=[...graph.nodes.values()].some(n=>n.visible&&!graph.owned.has(n.name)&&n.utility>=3);
 if(strategicLeft&&best.route.length&&best.score<1){chosen={route:[],cost:0,score:0,count:0};}
 // Reserve if a near-future bundle is substantially more useful and buying now would prevent it.
 const additions=expanded.route.filter(x=>!best.have.has(x.name));const extraScore=additions.reduce((v,x)=>v+x.utility,0);
 if(budget>=1&&expanded.cost>budget&&extraScore>=5&&expanded.score>best.score*1.35){
  const reserve=Math.max(0,budget-(expanded.cost-budget));const restricted=celestialPlan(graph,reserve,4,12);ascMem.simulations+=restricted.count;
  // Buy only prerequisites/parts of the future route, or keep chips untouched.
  if(best.route.every(x=>expanded.have.has(x.name)))chosen=best;
  else if(restricted.route.every(x=>expanded.have.has(x.name)))chosen=restricted;
  else chosen={route:[],cost:0,score:0,count:0};
  goal=expanded.cost-chosen.cost;
 }
 if(strategicLeft&&chosen.route.length){const keep=new Set();for(const n of chosen.route.filter(n=>n.utility>=1)){const req=celestialClosure(n.name,graph,graph.owned);req?.forEach(x=>keep.add(x.name));}const route=chosen.route.filter(x=>keep.has(x.name));chosen={...chosen,route,cost:route.reduce((v,x)=>v+x.cost,0),score:route.reduce((v,x)=>v+x.utility,0)};if(goal)goal=Math.max(0,expanded.cost-chosen.cost);}
 return {chosen,goal,plans,expanded};
}
function slotUtility(u){const n=u.name.toLowerCase(),d=String(u.desc||'').replace(/<[^>]*>/g,' ').toLowerCase();const price=Math.log10(Math.max(1,ascNum(u.basePrice)||ascNum(u.getPrice?.())));let score=price*.22;
 if(/kitten/.test(n))score+=12+price*.65;
 else if(/fortune #/.test(n))score+=8;
 else if(/omelette|egg/.test(n))score+=2;
 else if(/fingers|mouse|clicking/.test(n))score+=5;
 else if(u.pool==='cookie')score+=4+Math.min(12,ascNum(u.power))/2;
 else if(/twice as efficient|twice as powerful|production|cps/.test(d))score+=3;
 return score;
}
function eligibleSlot(u){return !!(u&&u.bought&&u.unlocked&&!u.noPerm&&(u.pool===''||u.pool==='cookie'));}
// BEGIN FAST PURCHASE PURE
function purchaseBudget(cash,reserve){
 if(!Number.isFinite(cash)||cash<=0)return 0;
 return cash-Math.min(cash*.1,Number.isFinite(reserve)?Math.max(0,reserve):0);
}
function gardenAffordable(cash,cost){
 return Number.isFinite(cash)&&cash>=0&&Number.isFinite(cost)&&cost>=0&&cost<=cash*.1;
}
function turboPurchase(options,cash,horizon){
 if(!Number.isFinite(cash)||cash<0||!Number.isFinite(horizon)||horizon<=0)return null;
 const affordable=options.filter(o=>Number.isFinite(o.price)&&o.price>=0&&o.price<=cash&&Number.isFinite(o.delta)&&o.delta>0);
 if(!affordable.length)return null;
 // Keep the largest fully affordable native batch per building.
 const largest=new Map(),upgrades=[];
 for(const o of affordable){if(o.building==null){upgrades.push(o);continue;}const prior=largest.get(o.building);if(!prior||o.qty>prior.qty)largest.set(o.building,o);}
 const buildings=[...largest.values()],hundreds=buildings.filter(o=>o.qty===100);
 // Prefer affordable hundreds; compare ordinary upgrades by marginal return so strong multipliers are not starved.
 const rate=o=>o.delta/Math.max(1,o.price);
 const best=(hundreds.length?hundreds:buildings).sort((a,b)=>rate(b)-rate(a)||b.delta-a.delta)[0];
 const upgrade=upgrades.sort((a,b)=>rate(b)-rate(a)||a.price-b.price)[0];
 if(upgrade&&(!best||upgrade.price===0||rate(upgrade)>=rate(best)))return upgrade;
 return best||upgrade||null;
}
function balancedTurboPurchase(options,cash,horizon,turn){const buildings=options.filter(o=>o.building!=null&&o.qty===100),upgrades=options.filter(o=>o.building==null);const first=turn==='upgrade'?upgrades:buildings,second=turn==='upgrade'?buildings:upgrades;return turboPurchase(first,cash,horizon)||turboPurchase(second,cash,horizon);}
function fastPurchaseWait(wait,horizon){return Math.max(0,Math.min(10,Number.isFinite(wait)?wait:10,Number.isFinite(horizon)?horizon/4:10));}
function choosePermanentCandidate(rows,used,current){
 const allowed=rows.filter(r=>r.eligible&&Number.isInteger(r.id)&&Number.isFinite(r.score)&&!used.includes(r.id)&&r.id!==current).sort((a,b)=>b.score-a.score||a.id-b.id);
 const old=rows.find(r=>r.id===current&&r.eligible);
 return allowed.length&&(!old||allowed[0].score>old.score+.01)?allowed[0].id:null;
}
// END FAST PURCHASE PURE
function permanentRows(){return Object.values(G.UpgradesById||{}).filter(eligibleSlot).map(u=>({id:u.id,eligible:true,score:slotUtility(u)}));}
function resolvePermanentPrompt(){
 if(!G.OnAscend||!G.promptOn||G.ascensionMode===1||!Array.isArray(G.permanentUpgrades))return false;
 const content=document.getElementById('promptContentPickPermaUpgrade'),confirm=document.getElementById('promptOption0');
 if(!content||!confirm||!G.promptL?.contains(content)||!G.promptL.contains(confirm)||typeof G.PutUpgradeInPermanentSlot!=='function')return false;
 // Read the native confirm handler solely to identify the slot. Never evaluate it.
 const handler=confirm.getAttribute(G.clickStr)||confirm.getAttribute('onclick')||'';
 const match=handler.match(/Game\.permanentUpgrades\[(\d+)\]\s*=\s*Game\.SelectingPermanentUpgrade/);
 if(!match)return false;
 const slot=Number(match[1]);if(slot<0||slot>=slotNames.length||!ascHas(slotNames[slot]))return false;
 const current=G.permanentUpgrades[slot],used=G.permanentUpgrades.filter((_,i)=>i!==slot);
 const rows=permanentRows().filter(r=>r.id===current||!!content.querySelector('#upgradeForPermanent'+r.id));
 const chosen=choosePermanentCandidate(rows,used,current);
 if(chosen!==null){G.PutUpgradeInPermanentSlot(chosen,slot);if(G.SelectingPermanentUpgrade!==chosen)return false;confirm.click();if(!G.promptOn&&G.permanentUpgrades[slot]===chosen){decision('Ranura '+(slot+1)+': '+G.UpgradesById[chosen].name);return true;}return false;}
 // No better legal candidate: cancel this specific selection, preserving the previous upgrade.
 if(typeof G.ClosePrompt==='function'){G.ClosePrompt();return !G.promptOn;}return false;
}
function optimizeSlots(){
 if(!G.OnAscend||G.promptOn||G.ascensionMode===1||!Array.isArray(G.permanentUpgrades)||typeof G.AssignPermanentSlot!=='function')return [];
 const rows=permanentRows();
 for(let i=0;i<slotNames.length;i++){if(!ascHas(slotNames[i]))continue;
 const current=G.permanentUpgrades[i],used=G.permanentUpgrades.filter((_,j)=>j!==i),id=choosePermanentCandidate(rows,used,current);
 if(id===null)continue;
 G.AssignPermanentSlot(i);
 if(resolvePermanentPrompt()&&G.permanentUpgrades[i]===id)return ['Ranura '+(i+1)+': '+G.UpgradesById[id].name];
 if(G.promptOn)return [];
 }return [];
}
let ascCache=null,ascCacheAt=0,ascCacheSig='',ascActionAt=0,ascWasOn=false,ascClock=Date.now(),ascLastSave=0,ascStatus='Analizando',ascBlockedPurchase=null;
function refreshAscPlan(force=false){const on=!!G.OnAscend,budget=ascNum(G.heavenlyChips)+(on?0:ascNum(G.ascendMeterLevel));const sig=ascControl.mode+'|'+on+'|'+(G.prestige||0)+'|'+G.heavenlyChips+'|'+Object.values(G.UpgradesById||{}).filter(u=>u?.pool==='prestige'&&u.bought).length;
 if(force||!ascCache||sig!==ascCacheSig||Date.now()-ascCacheAt>=(completionMode()?5000:30000)){ascCache=celestialOptions(celestialGraph(!on),budget);ascCacheAt=Date.now();ascCacheSig=sig;}return ascCache;
}
function recoveryBias(){const recent=ascMem.history.filter(h=>!!h.assisted===manualAssisted()&&h.recovered&&Number.isFinite(h.minutes)).slice(-5);if(recent.length<2)return 1;const average=recent.reduce((v,h)=>v+h.minutes,0)/recent.length;return Math.min(1.5,Math.max(.85,average/30));}
function finishRecovery(p,recovered){ascMem.history.push({...p,assisted:manualAssisted(),recovered,minutes:p.active/60000,afterCps:ascNum(G.unbuffedCps||G.cookiesPs),afterPrestige:ascNum(G.prestige),finished:Date.now()});ascMem.history=ascMem.history.slice(-100);ascMem.pending=null;ascSave();decision('Ascensión: '+(recovered?'producción recuperada en '+ascFmt(p.active/60000)+' min':'medición interrumpida'));}
function trackRecovery(){const now=Date.now(),dt=now-ascClock;ascClock=now;const p=ascMem.pending;if(!p||G.OnAscend||G.AscendTimer)return;if((G.resets||0)<p.resets){ascMem.pending=null;ascSave();return;}if((G.resets||0)===p.resets&&G.prestige===p.prestige)return;
 if(!p.started){p.started=now;p.postResets=G.resets||0;p.active=0;}if(p.postResets!==(G.resets||0)){finishRecovery(p,false);return;}if(dt>0&&dt<8000)p.active+=dt;
 const cps=ascNum(G.unbuffedCps||G.cookiesPs);p.best=Math.max(p.best||0,cps);p.streak=cps>=p.beforeCps?(p.streak||0)+1:0;if(p.streak>=3){finishRecovery(p,true);return;}if(now-ascLastSave>15000){ascLastSave=now;ascSave();}
}
// BEGIN ASCENSION TIMING PURE
function ascTiming(s){
 const {gain,target,prestige,elapsed,recovery,routeScore,rate,goal,cash}=s;
 if(![gain,target,prestige,elapsed,recovery,routeScore,rate,goal,cash].every(Number.isFinite)||gain<0||target<=0||prestige<0||elapsed<0||recovery<0||rate<0||cash<0)return {ready:false,reason:0,minimum:0,wait:0};
 const minimum=Math.max(s.minimum??10,prestige===0?10:Math.max(15,Math.min(45,recovery)));
 if(gain<target)return {ready:false,reason:1,minimum,wait:rate>0?(target-gain)/rate:0};
 if(elapsed<minimum)return {ready:false,reason:2,minimum,wait:minimum-elapsed};
 const gap=Math.max(0,goal-cash-gain),wait=rate>0?gap/rate:Infinity;
 if(gap>0&&wait<=Math.min(10,Math.max(2,recovery*.25)))return {ready:false,reason:4,minimum,wait};
 if(prestige>0&&routeScore<3&&gain<target*2)return {ready:false,reason:5,minimum,wait:rate>0?(target*2-gain)/rate:0};
 return {ready:true,reason:3,minimum,wait:0};
}
function celestialCanPurchase(u,chips){
 return !!u&&u.pool==='prestige'&&!u.bought&&!!u.canBePurchased&&Number.isFinite(chips)&&chips>=0&&typeof u.getPrice==='function'&&Number.isFinite(u.getPrice())&&u.getPrice()>=0&&u.getPrice()<=chips;
}
// END ASCENSION TIMING PURE
let completionForecast={rate:0,extra:0,target:0,next:'',nextId:-1,routeCount:0}, completionEarnedSamples=[],ascGuardCode=0;
let ascSamples=[],ascTimingState={ready:false,reason:0,minimum:0,wait:0};
function ascEstimate(now,p,target){
 const gain=ascNum(G.ascendMeterLevel),prestige=ascNum(G.prestige),reset=G.resets||0;
 if(ascSamples.length&&(ascSamples[0].reset!==reset||ascSamples.at(-1).gain>gain))ascSamples=[];
 if(!ascSamples.length||now-ascSamples.at(-1).t>=15000)ascSamples.push({t:now,gain,reset});
 ascSamples=ascSamples.filter(x=>now-x.t<=180000);
 const first=ascSamples[0],rate=first&&now-first.t>=30000?Math.max(0,(gain-first.gain)/((now-first.t)/60000)):0;
 const h=ascMem.history.filter(x=>x.recovered&&!!x.assisted===manualAssisted()&&Number.isFinite(x.minutes)).slice(-5);
 const recovery=h.length?h.reduce((n,x)=>n+x.minutes,0)/h.length:10;
 const elapsed=G.startDate?Math.max(0,(now-G.startDate)/60000):0;
 let state;
 if(completionMode()){
  const earned=ascNum(G.cookiesEarned),resetCookies=ascNum(G.cookiesReset);
  if(completionEarnedSamples.length&&(completionEarnedSamples[0].reset!==reset||completionEarnedSamples.at(-1).earned>earned))completionEarnedSamples=[];
  if(!completionEarnedSamples.length||now-completionEarnedSamples.at(-1).t>=10000)completionEarnedSamples.push({t:now,earned,reset});
  completionEarnedSamples=completionEarnedSamples.filter(x=>now-x.t<=120000);
  const sample=completionEarnedSamples[0],base=Math.max(0,ascNum(G.unbuffedCps||G.cookiesPs)*(1-Math.min(1,ascNum(G.cpsSucked))));
  const observed=sample&&now-sample.t>=20000?Math.max(0,(earned-sample.earned)/((now-sample.t)/1000)):base;
  const income=Math.max(base,Math.min(observed,Math.max(base*3,1)));
  let extra=0;
  if(typeof G.HowMuchPrestige==='function'){
   const current=Math.floor(G.HowMuchPrestige(resetCookies+earned)),future=Math.floor(G.HowMuchPrestige(resetCookies+earned+income*300));
   if(Number.isFinite(current)&&Number.isFinite(future))extra=Math.max(0,future-current);
  }
  const graph=p.graph||celestialGraph(true),available=ascNum(G.heavenlyChips)+gain;
  const current=completionCelestial(graph,available,celestialClosure);
  const future=extra>0?completionCelestial(graph,available+extra,celestialClosure):current;
  const near=c.build?completionAchievementRows().filter(x=>x.cost<=budget()&&x.count>0).length+(c.autoStrategy&&completion2State.building?.eta>0?1:0):0;
  completionForecast={rate:income,extra,target:current.next?Math.max(0,current.cost+current.next.price-ascNum(G.heavenlyChips)):0,next:current.next?.name||'',nextId:graph.nodes.get(current.next?.name)?.id??-1,routeCount:current.route.length};
  state=completionAscension({elapsed,minimum:ascControl.minimum,gain,cash:ascNum(G.heavenlyChips),routeCount:current.route.length,futureCount:future.route.length,recovery,nearAchievements:near,extraGain:extra});
  if(ascControl.target>0&&gain<ascControl.target)state={ready:false,reason:1};
 }else state=ascTiming({gain,target,prestige,elapsed,recovery,routeScore:ascNum(p?.chosen?.score),rate,goal:ascNum(p?.expanded?.cost),cash:ascNum(G.heavenlyChips),minimum:ascControl.minimum});
 return {...state,elapsed,recovery,rate};
}
function ascThreshold(p){if(ascControl.target>0)return ascControl.target;if(completionMode())return Math.max(0,Math.ceil((p?.chosen?.route.length?p.chosen.cost:p?.goal||0)-ascNum(G.heavenlyChips)));const base=Math.max(365,c.heaven,c.firstPrestige,Math.ceil((G.prestige||0)*.5));let target=Math.max(base,Math.ceil(base*recoveryBias()));
 if(p?.goal>0&&p.expanded.cost>ascNum(G.heavenlyChips)+target&&p.expanded.cost<=ascNum(G.heavenlyChips)+target*1.5)target=Math.ceil(p.expanded.cost-ascNum(G.heavenlyChips));return target;
}
loop('Ascensión inteligente 9.4',500,()=>{
 const now=Date.now();trackRecovery();if(G.OnAscend){if(!ascWasOn){ascWasOn=true;ascActionAt=now;ascCache=null;ascBlockedPurchase=null;}if(G.AscendTimer)return;if(G.promptOn){if(c.prestige&&resolvePermanentPrompt()){ascActionAt=now;ascCache=null;}return;}const p=refreshAscPlan();const u=c.prestige&&p.chosen.route[0]?G.Upgrades[p.chosen.route[0].name]:null;
  if(u&&!u.bought){if(!celestialCanPurchase(u,G.heavenlyChips)||typeof G.PurchaseHeavenlyUpgrade!=='function'){ascStatus='Compra no disponible: '+u.name;return;}if(ascBlockedPurchase===u.name){ascStatus='Compra fallida; reencarnación detenida. Revisa el diagnóstico.';return;}const chips=G.heavenlyChips;G.PurchaseHeavenlyUpgrade(u.id);if(!u.bought){ascBlockedPurchase=u.name;throw Error('Compra celestial no confirmada: '+u.name);}ascMem.pending?.bought?.push({name:u.name,cost:chips-G.heavenlyChips});ascSave();decision('Mejora celestial priorizada: '+u.name);ascCache=null;ascActionAt=now;return;}
  if(c.prestige){const changes=optimizeSlots();if(G.promptOn)return;if(changes.length){if(ascMem.pending)ascMem.pending.slots=G.permanentUpgrades.slice();ascSave();ascActionAt=now;return;}}
  ascStatus=p.goal?'Reserva para próxima ruta: '+ascFmt(p.goal)+' chips objetivo':'Ruta terminada; '+ascFmt(G.heavenlyChips)+' chips conservados';if(c.reincarnate&&now-ascActionAt>3000){if(ascMem.pending){ascMem.pending.left=G.heavenlyChips;ascMem.pending.slots=Array.isArray(G.permanentUpgrades)?G.permanentUpgrades.slice():[];ascSave();}decision('Reencarnación tras plan celestial');G.Reincarnate(1);ascActionAt=lastAsc=now;}return;
 }
 if(ascWasOn){ascWasOn=false;ascCache=null;ascBlockedPurchase=null;ascSamples=[];}if(blocked())return;const p=refreshAscPlan(),target=ascThreshold(p);
 ascTimingState=ascEstimate(now,p,target);
 const comboProtected=completionMode()?completionComboProtected(Object.values(G.buffs||{}),G.fps||30,pendingGolden(),!!(comboChain&&now-comboChain.t<20000&&comboChain.resets===(G.resets||0))):ultimateBusy();
 ascGuardCode=ascControl.mode==='manual'?1:!c.ascend?2:towerGoalActive()?3:shadowChallenge()?4:protectRun()?5:comboProtected?6:now-lastAsc<=60000?7:ascMem.pending?.started&&!completionMode()?8:0;
 const achievementHold=fullRunHold(ascTimingState.elapsed);
  if(!ascGuardCode&&achievementHold)ascGuardCode=9;
  const guard=['','Acumulando pepitas · ascensión solo manual','Ascensión automática desactivada','Objetivo torre de magos activo','Desafío activo','Protección de beneficio bursátil','Esperando fin del combo','Intervalo entre ascensiones','Recuperando producción anterior',achievementHold][ascGuardCode];
 const reasons=completionMode()?['Datos insuficientes','Ahorrando para una mejora celestial real','Estabilizando producción','Ruta celestial disponible','Esperando más mejoras con la producción actual','Terminando logros asequibles']:['Datos insuficientes','Acumulando prestigio','Estabilización breve de la partida','Ascensión rentable según objetivos','Esperando ruta celestial cercana','Acumulando para una mejora importante'];
 ascStatus='Objetivo: +'+ascFmt(target)+' prestigio; disponible: +'+ascFmt(G.ascendMeterLevel)+'\n'+(guard||reasons[ascTimingState.reason])+' · '+ascFmt(ascTimingState.elapsed)+' min de partida'+(ascTimingState.wait>0&&Number.isFinite(ascTimingState.wait)?' · espera estimada '+ascFmt(ascTimingState.wait)+' min':'');
 if(!guard&&ascTimingState.ready&&(!completionMode()||c.prestige&&p.chosen.route.length>0)){
  if(completionMode()&&c.autoStrategy&&completion2Wrinkler(true)){ascStatus='Recogiendo arrugadores antes de ascender';return;}
   if(ascMem.pending?.started)finishRecovery(ascMem.pending,false);backup('Antes de ascender · 9.4');ascMem.pending={t:now,resets:G.resets||0,prestige:G.prestige||0,beforeCps:Math.max(1,ascNum(G.unbuffedCps||G.cookiesPs)),earned:ascNum(G.ascendMeterLevel),active:0,bought:[],slots:[],target,planned:p.chosen.route.map(x=>x.name)};ascSave();lastAsc=now;decision('Ascensión inteligente: +'+ascFmt(G.ascendMeterLevel)+' prestigio');G.Ascend(1);
 }
});

let season3Status=0,season3Cost=0,season3Next=0,season3Last=0;
loop('Temporadas',1500,()=>{
 season3Status=0;if(towerGoalActive()||blocked()||shadowChallenge())return;
 const busy=fullMode()?completionComboProtected(Object.values(G.buffs||{}),G.fps||30,pendingGolden(),false):ultimateBusy();
 const target=fullMode()?completion2State.season?.id:c.seasonName;
 if(!c.season||!target)return;
 if(G.season===target){
  season3Status=4;
  if(target==='christmas'&&c.santa){
   const hat=G.Upgrades?.['A festive hat'];if(hat?.unlocked&&!hat.bought&&hat.getPrice()<=budget()&&!busy)hat.buy();
   if(G.Has?.('A festive hat')&&G.santaLevel<14&&typeof G.UpgradeSanta==='function'&&!busy)G.UpgradeSanta();
  }
  return;
 }
 if(veilActive()){season3Status=5;return;}
 if(busy){season3Status=2;return;}
 if(Date.now()-season3Last<8000){season3Status=6;return;}
 const name=G.seasons?.[target]?.trigger||({christmas:'Festive biscuit',halloween:'Ghostly biscuit',valentines:'Lovesick biscuit',easter:'Bunny biscuit',fools:"Fool's biscuit"})[target];
 const u=G.Upgrades?.[name];season3Next=Math.max(0,['','christmas','valentines','halloween','easter','fools'].indexOf(target));
 if(!u?.unlocked||typeof u.buy!=='function'){season3Status=1;return;}
 const price=Number(u.getPrice());season3Cost=Number.isFinite(price)?price:0;
 if(!Number.isFinite(price)||price<0||price>G.cookies||price>baseBudget()){season3Status=3;return;}
 // Explicit season toggle: never buy the active trigger (that cancels it).
 season3Last=Date.now();u.buy();season3Status=G.season===target?4:7;
 if(G.season===target)decision('Temporada activada: '+target);
});
// BEGIN DRAGON PURE
function dragonRequirements(level,max,ids){
 if(level<5||level>=max)return [];
 if(level===max-2)return ids.map(id=>({id,need:50,keep:100}));
 if(level===max-1)return ids.map(id=>({id,need:200,keep:100}));
 return [{id:level-5,need:100,keep:100}];
}
function dragonAuraPlan(level,max,auras,kittenCount,clickShare){
 const scores={'Radiant Appetite':100,'Breath of Milk':kittenCount?Math.min(85,12+kittenCount*5):1,'Reality Bending':45,'Dragonflight':clickShare>.5?30:8,'Dragon God':15,'Dragon Cursor':clickShare>.5?10:2,'Reaper of Fields':7,'Fierce Hoarder':5,'Master of the Armory':4,'Arcane Aura':3};
 const allowed=auras.filter(a=>a.id>0&&level>=a.id+4&&scores[a.name]>0).sort((a,b)=>scores[b.name]-scores[a.name]||a.id-b.id);
 return allowed.slice(0,level>=max?2:level>=5?1:0).map(a=>a.id);
}
// END DRAGON PURE
let dragonLastAura=0,dragonState='Pendiente';
function dragonTick(){
 if(!c.dragon||towerGoalActive()||blocked()||shadowChallenge()||ultimateBusy()||!G.Has?.('A crumbly egg')||G.recalculateGains)return;
 const levels=G.dragonLevels,max=(levels?.length||0)-1,l=Number(G.dragonLevel);
 if(max<6||!Number.isInteger(l)||l<0||l>max||typeof G.UpgradeDragon!=='function')return;
 const auras=Object.values(G.dragonAuras||{}),kittenCount=Object.values(G.Upgrades||{}).filter(u=>u.bought&&u.kitten).length;
 const click=autoClickAllowed()?Math.min(c.rate,G.fps||30)*Math.max(0,G.computedMouseCps||0):0,desired=dragonAuraPlan(l,max,auras,kittenCount,click/Math.max(1,click+G.cookiesPs));
 if(Date.now()-dragonLastAura>=60000&&desired.length&&typeof G.SetDragonAura==='function'){
  const current=[G.dragonAura,G.dragonAura2];
  for(let slot=0;slot<desired.length;slot++){
   if(current[slot]===desired[slot]||current[1-slot]===desired[slot])continue;
   const highest=[...G.ObjectsById].reverse().find(b=>b.amount>0);
   if(highest&&highest.amount<2)break;
   G.SetDragonAura(desired[slot],slot);
   const content=document.getElementById('promptContentPickDragonAura'),confirm=document.getElementById('promptOption0');
   const handler=confirm?.getAttribute(G.clickStr)||confirm?.getAttribute('onclick')||'';
   if(G.promptOn&&content&&confirm&&G.promptL?.contains(content)&&G.promptL.contains(confirm)&&G.SelectingDragonAura===desired[slot]&&handler.includes(slot===0?'Game.dragonAura=Game.SelectingDragonAura':'Game.dragonAura2=Game.SelectingDragonAura')){
    confirm.click();dragonLastAura=Date.now();if((slot===0?G.dragonAura:G.dragonAura2)===desired[slot]){dragonState='Aura '+auras.find(a=>a.id===desired[slot])?.name;decision('Dragón: '+dragonState);}
   }
   return;
  }
 }
 if(l>=max){dragonState='Entrenamiento completo';return;}
 if(l<5){if(budget()<1e6*2**l){dragonState='Ahorrando para eclosión';return;}}
 else{
  const req=dragonRequirements(l,max,G.ObjectsById.map(b=>b.id));
  const missing=req.find(r=>(G.ObjectsById[r.id]?.amount||0)<r.need+r.keep);
  if(missing){const target=G.ObjectsById[missing.id];dragonState='Entrenando: '+target?.name+' ('+(target?.amount||0)+'/'+(missing.need+missing.keep)+')';if(c.build&&target&&buyHundred(target)){stats.purchases++;turboBuildings++;}return;}
 }
 if(typeof levels[l]?.cost==='function'&&levels[l].cost()){
  G.UpgradeDragon();if(G.dragonLevel>l){dragonState='Nivel '+G.dragonLevel+'/'+max;decision('Dragón: '+dragonState);}
 }
}
loop('Dragón Ultimate',250,dragonTick);
// Garden: ordered parent recipes; preserve immature mutations and free tiles.
const recipes=[["bakerWheat","bakerWheat","thumbcorn"],["bakerWheat","thumbcorn","cronerice"],["cronerice","thumbcorn","gildmillet"],["bakerWheat","gildmillet","clover"],["clover","gildmillet","shimmerlily"],["bakerWheat","gildmillet","goldenClover"],["shimmerlily","cronerice","elderwort"],["bakerWheat","bakerWheat","bakeberry"],["bakerWheat","brownMold","chocoroot"],["brownMold","brownMold","whiteMildew"],["whiteMildew","chocoroot","whiteChocoroot"],["shimmerlily","whiteChocoroot","whiskerbloom"],["shimmerlily","whiskerbloom","chimerose"],["whiskerbloom","whiskerbloom","nursetulip"],["chocoroot","bakeberry","queenbeet"],["queenbeet","queenbeet","duketater"],["queenbeet","queenbeet","queenbeetLump",8],["crumbspore","crumbspore","doughshroom"],["crumbspore","thumbcorn","glovemorel"],["crumbspore","shimmerlily","cheapcap"],["crumbspore","brownMold","wrinklegill"],["whiteMildew","clover","greenRot"],["greenRot","brownMold","keenmoss"],["cronerice","whiteMildew","wardlichen"],["chocoroot","keenmoss","drowsyfern"],["doughshroom","greenRot","foolBolete"],["wrinklegill","elderwort","shriekbulb"],["bakerWheat","whiteChocoroot","tidygrass"],["tidygrass","elderwort","everdaisy",6],["elderwort","crumbspore","ichorpuff"]];
let gardenGoal='', gardenSince=0;
// BEGIN MINI PURE
function miniLayout(tiles,same,required=2){
 const grid=new Map(tiles.map(t=>[t.x+','+t.y,t]));
 const adjacent=(a,b)=>a!==b&&Math.abs(a.x-b.x)<=1&&Math.abs(a.y-b.y)<=1;
 let best=[],score=-Infinity;
 for(let axis=0;axis<2;axis++)for(let offset=0;offset<3;offset++)for(let shift=0;shift<2;shift++){
  const rows=tiles.map(t=>{const v=axis?t.y:t.x,w=axis?t.x:t.y;return {...t,role:(v+offset)%3===1?-1:(same?0:(w+Math.floor((v+offset)/3)+shift)%2)};});
  const valid=rows.filter(t=>t.role===-1).filter(t=>{const n=rows.filter(p=>p.role>=0&&adjacent(t,p));return same?n.length>=required:n.some(p=>p.role===0)&&n.some(p=>p.role===1);}).length;
  const planted=rows.filter(t=>t.role>=0).length, kept=rows.filter(t=>t.role>=0&&t.parent===t.role).length;
  const v=valid*10-planted*.25+kept*1.2;if(valid&&v>score){score=v;best=rows;}
 }
 if(required===8&&same){
  best=[];score=-Infinity;
  for(const t of tiles){const around=tiles.filter(p=>adjacent(t,p));if(around.length!==8)continue;
   const rows=tiles.map(p=>({...p,role:around.includes(p)?0:-1}));const v=10+rows.filter(p=>p.role===0&&p.parent===0).length;if(v>score||!best.length){score=v;best=rows;}}
 }
 return best;
}
function marketQuote(m,g){
 if(!g||!g.building||!Number.isInteger(g.id)||g.id<0||m.goodsById?.[g.id]!==g||g.hidden||g.active===false||g.active===0)return null;
 if(typeof m.getGoodMaxStock!=='function'||typeof m.getGoodPrice!=='function')return null;
 // Both native quote functions take a good object, unlike buyGood/sellGood.
 const max=Number(m.getGoodMaxStock(g)),price=Number(m.getGoodPrice(g));
 if(!Number.isFinite(max)||max<0||!Number.isFinite(price)||price<=0||!Number.isFinite(g.stock)||g.stock<0)return null;
 return {max,price};
}
function miniMarketLimits(stage){
 return ({Inicio:{seconds:30,fraction:.05,units:1},Desarrollo:{seconds:120,fraction:.03,units:3},Avanzada:{seconds:300,fraction:.02,units:10},Endgame:{seconds:600,fraction:.02,units:20}})[stage]||{seconds:600,fraction:.02,units:1};
}
function miniMarketPlan(price,history,stock,max,bank,raw,entry,stage='Endgame',full=false){
 if(![price,stock,max,bank,raw].every(Number.isFinite)||price<=0||raw<=0||bank<0||stock<0||max<stock)return null;
 const h=history.filter(v=>Number.isFinite(v)&&v>0).slice(-240).sort((a,b)=>a-b);
 const low=h.length>=15?(full?h[Math.floor(h.length*.18)]:Math.min(12,h[Math.floor(h.length*.15)])):5,high=h.length>=15?Math.max(low*1.7,h[Math.floor(h.length*.85)]):80;
 if(stock>0&&price>=Math.max(high,entry>0?entry*1.3:high))return {sell:stock};
 const limit=full?{seconds:60,fraction:.10,units:100}:miniMarketLimits(stage),cost=price*raw*1.2,reserve=raw*limit.seconds;
 // Keep the reserve AFTER payment; allow only one share early and never bypass the native price.
 const qty=Math.min(Math.floor(max-stock),Math.max(1,Math.floor(max*.05)),limit.units,Math.floor(Math.min(bank*limit.fraction*ultimateMarketRisk(history),Math.max(0,bank-reserve))/cost));
 return price<=low&&qty>0?{buy:qty}:null;
}
function miniPantheonPlan(click,prestige,sell,clickShare,hasMilk){
 if(sell&&click)return ['ruin','labor',hasMilk?'mother':'industry'];
 if(click&&clickShare>=.18)return ['labor',hasMilk?'mother':'creation','industry'];
 return hasMilk?['mother','industry','labor']:['industry','creation','labor'];
}
// END MINI PURE
// BEGIN ULTIMATE PURE
function ultimateRecipe(plants,tiles){
 if(plants.meddleweed&&!plants.meddleweed.unlocked&&plants.clover?.unlocked)return [null,null,'meddleweed'];
 const candidates=recipes.filter(r=>plants[r[2]]&&!plants[r[2]].unlocked&&plants[r[0]]?.unlocked&&plants[r[1]]?.unlocked&&(!r[3]||tiles>=9));
 if(plants.meddleweed?.unlocked&&['brownMold','crumbspore'].some(k=>plants[k]&&!plants[k].unlocked))return ['meddleweed','meddleweed','spores'];
 return candidates[0]||(plants.meddleweed&&!plants.meddleweed.unlocked?[null,null,'meddleweed']:null);
}
function ultimateLayout(tiles,recipe){
 const [a,b,,required]=recipe;
 if(!a)return [];
 if(required===6){
  let best=[],score=-1;
  for(const t of tiles){const n=tiles.filter(p=>p!==t&&Math.abs(p.x-t.x)<=1&&Math.abs(p.y-t.y)<=1);if(n.length<6)continue;
   const rows=tiles.map(p=>({...p,role:n.indexOf(p)>=0&&n.indexOf(p)<6?n.indexOf(p)%2:-1}));
   const kept=rows.filter(p=>p.role>=0&&p.parent===p.role).length;if(kept>score){score=kept;best=rows;}
  }return best;
 }
 return miniLayout(tiles,a===b,required||2);
}
function ultimateSoil(goal,ready,amount){
 if(goal==='Producción')return amount>=50?'fertilizer':'dirt';
 if(goal==='meddleweed'||goal==='spores')return amount>=50?'fertilizer':'dirt';
 return ready&&amount>=300?'woodchips':amount>=50?'fertilizer':'dirt';
}
function ultimateMode(buff,click,pending){return click||buff>1||pending?'combo':'growth';}
function ultimateMarketRisk(history){
 const h=history.filter(x=>Number.isFinite(x)&&x>0).slice(-30);if(h.length<10)return 1;
 const mean=h.reduce((a,b)=>a+b,0)/h.length,sd=Math.sqrt(h.reduce((a,b)=>a+(b-mean)**2,0)/h.length);
 return Math.max(.25,Math.min(1,1/(1+sd/mean*3)));
}
function ultimateRefillPlan(s){
 if(!s.enabled||!s.ready||!Number.isFinite(s.lumps)||!Number.isFinite(s.reserve)||s.reserve<0||s.lumps-1<s.reserve)return null;
 const g=s.magic;
 if(g&&[g.magic,g.max,g.cost,g.fail,g.maxFail,g.mult,g.remaining,g.casts].every(Number.isFinite)&&!g.occupied&&g.casts<2&&g.cost>0&&g.magic<g.cost&&Math.min(g.max,g.magic+100)>=g.cost&&g.fail>=0&&g.fail<=1&&g.fail*100<=g.maxFail&&g.mult>=7&&g.remaining>=6)return 'grimoire';
 if(s.busy)return null;
 const p=s.temple;
 if(p&&p.swaps===0&&p.missing>=1)return 'temple';
 const f=s.garden;
 if(f&&f.maturePairs>=1&&f.emptyTargets>=1&&f.wait>=120000)return 'garden';
 return null;
}
// END ULTIMATE PURE
function ultimateBusy(){return ultimateMode(Object.values(G.buffs||{}).reduce((n,b)=>n*Math.max(1,Number(b.multCpS)||1),1),clickCombo(),pendingGolden())==='combo';}
// BEGIN GARDEN 3 PURE
function garden3Recipe(P,n){
 if(!P.meddleweed?.unlocked)return [null,null,'meddleweed'];
 if(['brownMold','crumbspore'].some(k=>P[k]&&!P[k].unlocked))return ['meddleweed','meddleweed','spores'];
 const priority=['gildmillet','clover','shimmerlily','chocoroot','whiteMildew','whiteChocoroot','whiskerbloom','nursetulip','bakeberry','queenbeet','goldenClover','keenmoss','drowsyfern','greenRot'];
 const available=recipes.filter(([a,b,k,req])=>P[k]&&!P[k].unlocked&&P[a]?.unlocked&&P[b]?.unlocked&&(!req||n>=9));
 return available.sort((a,b)=>(priority.includes(a[2])?priority.indexOf(a[2]):100)-(priority.includes(b[2])?priority.indexOf(b[2]):100))[0]||null;
}
function garden3Slow(parents,P){return [...new Set(parents)].filter(k=>P[k]).sort((a,b)=>garden3Maturity(P[b])-garden3Maturity(P[a]))[0];}
function garden3Maturity(p){return p.mature/Math.max(.05,p.ageTick+p.ageTickR/2);}
function garden3Budget(cash,cost){return Number.isFinite(cash)&&cash>=0&&Number.isFinite(cost)&&cost>=0&&cost<=cash*.35;}
function garden3Production(P){return ['whiskerbloom','drowsyfern','bakeberry','cronerice','bakerWheat'].find(k=>P[k]?.unlocked)||null;}
function garden3Layout(tiles,recipe,P,production){
 if(!recipe)return tiles.map(t=>({...t,role:2}));
 if(!recipe[0])return tiles.map(t=>({...t,role:-1}));
 if(recipe[2]==='spores')return tiles.map(t=>({...t,role:0}));
 const special=recipe[3]||0,cols=[...new Set(tiles.map(t=>t.x))].sort((a,b)=>a-b);
 const split=!!production&&tiles.length>=30&&!special&&recipe[0]!==recipe[1]&&cols.length>=6;
 const edge=cols.at(-1),mut=split?tiles.filter(t=>t.x!==edge):tiles;
 let rows;
 if(special===6){
  const adjacent=(a,b)=>a!==b&&Math.abs(a.x-b.x)<=1&&Math.abs(a.y-b.y)<=1;
  let best=null,score=-Infinity;
  for(const t of mut){const around=mut.filter(p=>adjacent(t,p));if(around.length<6)continue;
   const candidate=mut.map(p=>({...p,role:around.indexOf(p)>=0&&around.indexOf(p)<6?around.indexOf(p)%2:-1}));
   const value=candidate.filter(p=>p.role>=0&&p.parent===p.role).length;
   if(value>score){best=candidate;score=value;}
  }
  rows=best||[];
 }else if(recipe[0]===recipe[1]&&['whiteMildew'].includes(recipe[2])){
  // A single neighbouring brown mold suffices for white mildew.
  rows=mut.map(t=>({...t,role:(t.x%3===1&&t.y%3===1)?0:-1}));
 }else rows=ultimateLayout(mut,recipe);
 if(split&&rows.length)rows=rows.concat(tiles.filter(t=>t.x===edge).map(t=>({...t,role:2})));
 return rows;
}
// END GARDEN 3 PURE
let gardenPlan=null,gardenPlanKey='',garden3Status=0,garden3Mature=0,garden3Occupied=0,garden3ProductionCount=0,garden3NextCost=0,garden3RecipeNow=null;
loop('Jardín Ultimate',1000,()=>{
 const m=mini('Farm');garden3Status=0;
 if(!c.garden||!m?.plants||m.freeze||blocked()||shadowChallenge())return;
 const tiles=[];for(let y=0;y<6;y++)for(let x=0;x<6;x++)if(m.isTileUnlocked(x,y)&&Array.isArray(m.plot?.[y]?.[x]))tiles.push({x,y,t:m.plot[y][x]});
 if(!tiles.length){garden3Status=1;return;}
 const P=m.plants,recipe=fullMode()?garden3Recipe(P,tiles.length):ultimateRecipe(P,tiles.length),production=garden3Production(P),goal=recipe?.[2]||'Producción';
 garden3RecipeNow=recipe;
 if(goal!==gardenGoal){gardenGoal=goal;gardenSince=Date.now();decision('Jardín prioritario: '+goal);}
 const parents=recipe?recipe.slice(0,2):[production],key=goal+'|'+production+'|'+tiles.map(t=>t.x+','+t.y).join(';');
 if(key!==gardenPlanKey){gardenPlanKey=key;gardenPlan=garden3Layout(tiles.map(t=>({...t,parent:parents.indexOf(m.plantsById[t.t[0]-1]?.key)})),recipe,P,fullMode()&&['whiskerbloom','drowsyfern','bakeberry'].includes(production)?production:null);}
 const roles=new Map((gardenPlan||[]).map(t=>[t.x+','+t.y,t.role]));
 const busy=fullMode()?completionComboProtected(Object.values(G.buffs||{}),G.fps||30,pendingGolden(),false):ultimateBusy();
 garden3Occupied=tiles.filter(t=>t.t[0]).length;garden3Mature=0;garden3ProductionCount=0;garden3NextCost=0;
 if(!gardenPlan?.length){garden3Status=2;return;}
 if(c.harvest)for(const {x,y,t} of tiles){
  const p=m.plantsById[t[0]-1];if(!p)continue;
  const role=roles.get(x+','+y),expected=role===2?production:parents[role],mature=t[1]>=p.mature;
  if(!p.unlocked){if(mature){m.harvest(x,y);decision('Jardín: semilla recogida '+p.name);}continue;}
  if(role===2&&p.key===production){garden3ProductionCount++;if(mature)garden3Mature++;if(p.key==='bakeberry'&&mature&&(productionCombo()>=7||t[1]>=94)){m.harvest(x,y);}continue;}
  if(goal==='spores'&&p.key==='meddleweed'){if(t[1]>=80)m.harvest(x,y);continue;}
  if(goal==='meddleweed'&&p.key==='meddleweed')continue;
  if(p.key===expected){if(mature)garden3Mature++;continue;}
  // Clear known non-parent obstacles promptly, but preserve uncollected mutations above.
  if(!busy)m.harvest(x,y);
 }
 const parentTiles=gardenPlan.filter(t=>t.role===0||t.role===1);
 const ready=parentTiles.length>0&&parentTiles.every(t=>{const v=m.plot[t.y][t.x],p=m.plantsById[v[0]-1];return p?.key===parents[t.role]&&v[1]>=p.mature;});
 const soilKey=!recipe?(m.parent.amount>=100&&garden3Mature>=Math.max(1,tiles.length*.65)?'clay':m.parent.amount>=50?'fertilizer':'dirt'):ultimateSoil(goal,ready,m.parent.amount);
 const soil=m.soils?.[soilKey];
 if(c.autoStrategy&&!busy&&soil&&m.soil!==soil.id&&Date.now()>=m.nextSoil&&m.parent.amount>=soil.req)document.getElementById('gardenSoil-'+soil.id)?.click();
 if(busy||towerGoalActive()){garden3Status=3;return;}
 if(recipe&&!recipe[0]){garden3Status=4;return;}
 gardenReserve=0;gardenReserveUntil=0;let planted=0;
 const slow=garden3Slow(parents,P),ordered=[...gardenPlan].sort((a,b)=>(parents[a.role]===slow?0:a.role===2?2:1)-(parents[b.role]===slow?0:b.role===2?2:1));
 for(const {x,y,role} of ordered){
  if(role<0||m.plot[y][x][0])continue;
  const p=P[role===2?production:parents[role]];if(!p?.unlocked)continue;
  if(recipe&&role!==2&&slow&&slow!==p.key){
   const sp=P[slow],delay=Math.max(0,garden3Maturity(sp)-garden3Maturity(p));
   const age=Math.min(sp.mature,delay*(sp.ageTick+sp.ageTickR/2));
   if(delay>1&&!parentTiles.some(t=>{const v=m.plot[t.y][t.x];return m.plantsById[v[0]-1]?.key===slow&&v[1]>=age;}))continue;
  }
  const cost=Number(m.getCost(p));if(!Number.isFinite(cost)||cost<0)continue;
  garden3NextCost=cost;
  if(!(fullMode()?garden3Budget(baseBudget(),cost):gardenAffordable(baseBudget(),cost))||cost>G.cookies||typeof m.canPlant==='function'&&!m.canPlant(p)){
   gardenReserve=Math.min(cost,baseBudget()*.1);gardenReserveUntil=Date.now()+2500;garden3Status=5;continue;
  }
  const old=m.seedSelected;m.seedSelected=p.id;try{m.clickTile(x,y);}finally{m.seedSelected=old;}
  if(m.plot[y][x][0]!==p.id+1){garden3Status=6;break;}
  if(++planted>=4)break;
 }
 if(planted){garden3Status=7;garden3Occupied=tiles.filter(t=>m.plot[t.y][t.x][0]).length;}
 else if(!garden3Status)garden3Status=ready?8:9;
});
// BEGIN MARKET 3 PURE
function market3Plan(s){
 const {price,rest,stock,max,cash,raw,overhead,entry,mode,delta}=s;
 if(![price,rest,stock,max,cash,raw,overhead].every(Number.isFinite)||price<=0||rest<=0||raw<=0||cash<0||stock<0||max<stock||overhead<1)return null;
 const h=(s.history||[]).filter(x=>Number.isFinite(x)&&x>0).slice(-180).sort((a,b)=>a-b);
 const q=h.length>=15?h[Math.floor(h.length*.2)]:rest*.55;
 const low=Math.max(3,Math.min(75,rest*.60,q));
 const known=Number.isFinite(entry)&&entry>0,high=known?Math.max(entry*1.18,Math.min(rest*.9,entry*1.55)):rest*1.20;
 if(stock>0&&price>=high&&(mode!==3||delta<=0||price>=high*1.30))return {sell:stock};
 if(!known&&stock>0)return null;
 if(price>low||mode===4&&price>low*.50||delta<0&&price>low*.72)return null;
 const qty=Math.floor(Math.min(max-stock,Math.max(1,max*.16),150,Math.max(0,cash-raw*90)/(price*raw*overhead),cash*.12/(price*raw*overhead)));
 return qty>0?{buy:qty,score:(rest-price)/Math.max(price,1)}:null;
}
function market3Entry(oldQty,oldEntry,added,price,overhead){return (oldQty*oldEntry+added*price*overhead)/(oldQty+added);}
// END MARKET 3 PURE
const tradeHistory={},tradeEntry={};let tradeReset=G.resets||0,tradeTick=null,marketBuyMinute=null,market3Brokers=0,market3Equity=0;
const tradeKey='cb-market-v3';let market3Loaded=false;
function market3Load(m){if(market3Loaded)return;market3Loaded=true;try{const saved=JSON.parse(localStorage.getItem(tradeKey)||'null');if(saved?.resets===G.resets&&saved?.start===G.startDate){for(const [id,p] of Object.entries(saved.entry||{})){const g=m.goodsById?.[id];if(g&&g.stock===p.qty&&Number.isFinite(p.price)&&p.price>0)tradeEntry[id]=p.price;}for(const [id,h] of Object.entries(saved.history||{}))if(Array.isArray(h))tradeHistory[id]=h.filter(v=>Number.isFinite(v)&&v>0).slice(-180);}}catch{}}
function market3Save(m){try{localStorage.setItem(tradeKey,JSON.stringify({resets:G.resets,start:G.startDate,entry:Object.fromEntries(Object.entries(tradeEntry).map(([id,price])=>[id,{price,qty:m.goodsById[id]?.stock||0}])),history:tradeHistory}));}catch{}}

let marketStatus=0,marketChecks=0,marketBuys=0,marketSells=0,marketReserve=0,marketFree=0,marketRaw=0,marketReserveSeconds=0,marketFraction=0;
loop('Mercado 10.2.3',10000,()=>{
 marketStatus=0;if(!c.stock)return;const m=mini('Bank');if(!m?.goodsById)return;market3Load(m);
 if(blocked()||(fullMode()?completionComboProtected(Object.values(G.buffs||{}),G.fps||30,pendingGolden(),false):ultimateBusy())||shadowChallenge()){marketStatus=2;return;}
 if(tradeReset!==(G.resets||0)){tradeReset=G.resets||0;for(const k of Object.keys(tradeHistory))delete tradeHistory[k];for(const k of Object.keys(tradeEntry))delete tradeEntry[k];tradeTick=null;marketBuyMinute=null;}
 const minute=Math.floor(Date.now()/60000),sample=minute!==tradeTick;tradeTick=minute;
 const raw=Number(G.cookiesPsRawHighest);if(!Number.isFinite(raw)||raw<=0||typeof m.getGoodMaxStock!=='function'||typeof m.getGoodPrice!=='function'||typeof m.buyGood!=='function'||typeof m.sellGood!=='function'){marketStatus=6;return;}
 profile();const full=fullMode()&&!!fullMarketTarget(),limit=full?{seconds:90,fraction:.12,units:150}:miniMarketLimits(stage);
 marketRaw=raw;marketReserveSeconds=limit.seconds;marketFraction=limit.fraction;marketReserve=raw*limit.seconds;marketFree=budget();marketChecks++;marketStatus=marketFree<marketReserve?4:5;
 market3Brokers=Number(m.brokers)||0;market3Equity=(Number(m.profit)||0)+m.goodsById.reduce((v,g)=>v+(Number(g.stock)||0)*(Number(g.val)||0),0);
 if(full&&!towerGoalActive()&&typeof m.getMaxBrokers==='function'&&typeof m.getBrokerPrice==='function'&&m.brokers<Math.min(60,m.getMaxBrokers())&&m.getBrokerPrice()<=budget()*.03){
  const old=m.brokers;document.getElementById('bankBrokersBuy')?.click();if(m.brokers>old)market3Brokers=m.brokers;
 }
 const overhead=1+.2*Math.pow(.95,Math.max(0,Number(m.brokers)||0)),buys=[];let valid=0,changed=false;
 for(const g of Object.values(m.goodsById)){
  const quote=marketQuote(m,g);if(!quote)continue;valid++;
  const {max,price}=quote,h=tradeHistory[g.id]||=[];if(sample){h.push(price);if(h.length>180)h.shift();}
  const rest=typeof m.getRestingVal==='function'?m.getRestingVal(g.id):10+10*g.id+Math.max(0,(m.parent?.level||1)-1);
  const plan=full?market3Plan({price,rest,stock:g.stock,max,cash:budget(),raw,overhead,entry:tradeEntry[g.id],mode:g.mode,delta:Number(g.d)||0,history:h}):miniMarketPlan(price,h,g.stock,max,budget(),raw,tradeEntry[g.id],stage);
  if(!plan)continue;
  if(plan.sell&&g.last!==1){const old=g.stock;m.sellGood(g.id,plan.sell);if(g.stock<old){if(!g.stock)delete tradeEntry[g.id];marketSells++;changed=true;marketStatus=7;decision('Mercado: venta '+g.name+' a '+price.toFixed(2));}}
  else if(plan.buy&&g.last!==2)buys.push({g,price,plan});
 }
 if(!towerGoalActive()&&marketBuyMinute!==minute){
  buys.sort((a,b)=>(b.plan.score||0)-(a.plan.score||0)||a.price-b.price);
  const x=buys[0];if(x){const {g,price,plan}=x,old=g.stock,entry=tradeEntry[g.id]||0;
   if((!full||!old||entry>0)&&price*raw*overhead*plan.buy<=budget()){m.buyGood(g.id,plan.buy);if(g.stock>old){tradeEntry[g.id]=market3Entry(old,entry,g.stock-old,price,overhead);marketBuyMinute=minute;marketBuys++;changed=true;marketStatus=7;decision('Mercado: compra '+g.name+' a '+price.toFixed(2));}}
  }
 }
 if(!valid)marketStatus=6;market3Equity=(Number(m.profit)||0)+m.goodsById.reduce((v,g)=>v+(Number(g.stock)||0)*(Number(g.val)||0),0);if(sample||changed)market3Save(m);
});
function protectRun(){const m=mini('Bank');return Boolean(m&&m.profit>=8e6&&m.profit<1e7&&!G.Achievements?.['Liquid assets']?.won);}
let comboLastCast=0, comboLastSell=0, comboChain=null;
const comboBuffs=()=>Object.values(G.buffs||{});
const clickCombo=()=>comboBuffs().some(b=>b.multClick>1);
const productionCombo=()=>comboBuffs().filter(b=>b.multCpS>1&&b.time/(G.fps||30)>=c.comboSeconds).reduce((n,b)=>n*b.multCpS,1);
// BEGIN GRIMOIRE PURE
function grimoirePlan({magic,max,cost,fail,maxFail,mult,click,combo,min,threshold,occupied,cooldown}){
 if(occupied||cooldown||![magic,max,cost,fail,maxFail,mult,min,threshold].every(Number.isFinite)||max<=0||cost<=0||magic<cost||fail<0||fail>1||fail*100>maxFail)return false;
 if(combo)return !click&&mult>=min;
 return magic>=max*threshold/100;
}
function ultimateSecondCast({magic,cost,fail,maxFail,mult,remaining,occupied,casts}){
 return [magic,cost,fail,maxFail,mult,remaining,casts].every(Number.isFinite)&&!occupied&&casts===1&&cost>0&&magic>=cost&&fail>=0&&fail<=1&&fail*100<=maxFail&&mult>=7&&remaining>=4;
}
// END GRIMOIRE PURE
loop('Grimorio adaptativo 11.1',250,()=>{
 const m=mini('Wizard tower');if(!c.spell||!c.golden||veilActive()||!m||blocked()||shadowChallenge()||typeof m.getSpellCost!=='function'||typeof m.castSpell!=='function'||typeof m.getFailChance!=='function')return;
 const spell=m.spells?.['hand of fate'];if(!spell)return;
 const fail=m.getFailChance(spell),mult=productionCombo(),now=Date.now();
 if(comboChain&&(now-comboChain.t>20000||comboChain.resets!==(G.resets||0)||mult<7))comboChain=null;
 const remaining=comboBuffs().filter(b=>b.multCpS>1).reduce((n,b)=>Math.max(n,b.time/(G.fps||30)),0);
 if(c.combo&&comboChain&&now-comboLastCast>=1000&&ultimateSecondCast({magic:m.magic,cost:m.getSpellCost(spell),fail,maxFail:c.maxFail,mult,remaining,occupied:G.shimmers.some(s=>s.type==='golden'),casts:comboChain.casts})){const before=m.magic;comboLastCast=now;m.castSpell(spell);if(m.magic<before){comboChain.casts=2;decision('Ultimate: segundo FtHoF con maná natural');}return;}
 if(comboChain||!grimoirePlan({magic:m.magic,max:m.magicM,cost:m.getSpellCost(spell),fail,maxFail:c.maxFail,mult,click:clickCombo(),combo:c.combo,min:c.comboMin,threshold:c.magic,occupied:G.shimmers.some(s=>s.type==='golden'),cooldown:Date.now()-comboLastCast<3000}))return;
 comboLastCast=Date.now();const before=m.magic;m.castSpell(spell);
 if(m.magic<before){comboChain={t:now,resets:G.resets||0,casts:1};decision('FtHoF adaptativo · '+Math.round(fail*100)+'% fallo · CPS ×'+mult.toFixed(1));}
});
let refillLast=0,refillStatus=0,refillCounts=[0,0,0],refillPending=null;
function refillGardenState(m){
 if(!m?.plants||m.freeze||!gardenPlan?.length||!gardenGoal||['Producción','meddleweed','spores'].includes(gardenGoal))return null;
 const recipe=garden3RecipeNow;if(!recipe||recipe[2]!==gardenGoal)return null;
 let maturePairs=0,emptyTargets=0;
 for(const t of gardenPlan){if(t.role!==-1||m.plot[t.y][t.x][0])continue;
  const n=gardenPlan.filter(p=>p!==t&&Math.abs(p.x-t.x)<=1&&Math.abs(p.y-t.y)<=1).map(p=>{const v=m.plot[p.y][p.x],plant=m.plantsById[v[0]-1];return plant&&v[1]>=plant.mature?plant.key:null;});
  const a=n.filter(k=>k===recipe[0]).length,b=n.filter(k=>k===recipe[1]).length;
  const ok=recipe[3]===6?a>=3&&b>=3:recipe[0]===recipe[1]?a>=(recipe[3]||2):a>=1&&b>=1;
  if(ok){maturePairs++;emptyTargets++;}
 }
 return {maturePairs,emptyTargets,wait:m.nextStep-Date.now()};
}
loop('Recargas Ultimate',500,()=>{
 const now=Date.now();
 if(refillPending){const p=refillPending;if(G.lumps===p.before-1){refillCounts[p.index]++;decision('Recarga con terrón: '+p.name);refillPending=null;}else if(!G.promptOn&&now-p.t>2000)refillPending=null;else return;}
 refillStatus=0;
 if(!c.lumpRefills||!c.lumps||blocked()||shadowChallenge()||towerGoalActive()||manualPending()||cookieManualPending()||manualGrimoireActive()||!G.canLumps?.()||typeof G.canRefillLump!=='function'||!G.canRefillLump()||now-refillLast<900000){refillStatus=1;return;}
 const m=mini('Wizard tower'),p=mini('Temple'),f=mini('Farm'),spell=m?.spells?.['hand of fate'];
 const magic=c.spell&&c.golden&&!veilActive()&&c.combo&&spell&&typeof m.getSpellCost==='function'&&typeof m.getFailChance==='function'?{magic:m.magic,max:m.magicM,cost:m.getSpellCost(spell),fail:m.getFailChance(spell),maxFail:c.maxFail,mult:productionCombo(),remaining:comboBuffs().filter(b=>b.multCpS>1).reduce((n,b)=>Math.max(n,b.time/(G.fps||30)),0),occupied:G.shimmers.some(s=>s.type==='golden'),casts:comboChain?.casts||0}:null;
 const share=autoClickAllowed()?Math.min(c.rate,G.fps||30)*Math.max(0,G.computedMouseCps||0):0;
 const keys=p&&c.pantheon?miniPantheonPlan(c.click,G.prestige||0,c.comboGod,share/Math.max(1,share+G.cookiesPs),(G.milkProgress||0)>=1):[];
 const temple=p&&c.pantheon&&!p.dragging&&Array.isArray(p.slot)?{swaps:p.swaps,missing:keys.filter((k,i)=>p.gods?.[k]&&p.gods[k].id!==p.slot[i]).length}:null;
 const reserve=Math.max(0,c.levelReserve,c.refillReserve);
 const choice=ultimateRefillPlan({enabled:true,ready:true,lumps:G.lumps,reserve,busy:ultimateBusy(),magic,temple,garden:c.garden?refillGardenState(f):null});
 if(!choice){refillStatus=G.lumps<=reserve?2:3;return;}
 const idx=['grimoire','temple','garden'].indexOf(choice),target=[m,p,f][idx],name=['Grimorio','Panteón','Jardín'][idx];
 if(typeof target?.lumpRefill?.click!=='function')return;
 // Use the native control; never reset cooldown or bypass the game's confirmation.
 refillLast=now;refillPending={before:G.lumps,index:idx,name,t:now};target.lumpRefill.click();refillStatus=4;
});
loop('Godzamok combo',200,()=>{
 if(towerGoalActive()||!c.comboGod||!c.click||!clickCombo()||G.OnAscend||G.AscendTimer||Date.now()-comboLastSell<15000)return;
 const m=mini('Temple');if(!m||typeof m.hasGod!=='function'&&typeof G.hasGod!=='function')return;
 if(!(G.hasGod?.('ruin')||m.hasGod?.('ruin')))return;
 const total=Math.max(1,G.cookiesPs/(G.globalCpsMult||1));
 const options=G.ObjectsById.filter(b=>b.id<4&&b.amount>20&&typeof b.sell==='function').sort((a,b)=>(a.storedCps||0)-(b.storedCps||0));
 let left=c.comboSell,loss=0;for(const b of options){const n=Math.min(left,b.amount-20);const delta=n*Math.max(0,b.storedCps||b.baseCps||0);if(n>0&&loss+delta<=total*c.comboLoss/100){b.sell(n);loss+=delta;left-=n;}}
 if(left<c.comboSell){comboLastSell=Date.now();decision('Godzamok: '+(c.comboSell-left)+' edificios vendidos');}
});
// BEGIN PANTHEON PURE
function pantheonVisualPlan(m,get){
 if(!Array.isArray(m.slot)||m.slot.length!==3||!Array.isArray(m.godsById)||m.dragging)return null;
 const ids=m.slot.filter(id=>id!==-1);
 if(ids.some(id=>!Number.isInteger(id)||id<0||!m.godsById[id])||new Set(ids).size!==ids.length)return null;
 const rows=[];
 for(const god of m.godsById){
  if(!god||!Number.isInteger(god.id)||Number(god.slot)!==m.slot.indexOf(god.id))return null;
  const el=get('templeGod'+god.id),placeholder=get('templeGodPlaceholder'+god.id);
  const slot=m.slot.indexOf(god.id),parent=slot>=0?get('templeSlot'+slot):placeholder?.parentNode;
  if(!el||!placeholder||!parent)return null;
  rows.push({el,placeholder,parent,slot});
 }
 return rows;
}
function pantheonNativeSwap(m,god,slot){
 if(!god||!Number.isInteger(slot)||slot<0||slot>2||m.dragging||!Number.isInteger(m.swaps)||m.swaps<=0||m.slot[slot]===god.id||typeof m.dragGod!=='function'||typeof m.dropGod!=='function')return false;
 const before=m.swaps,hover=m.slotHovered;
 try{m.dragGod(god);m.slotHovered=slot;m.dropGod();}
 finally{m.slotHovered=hover;}
 return m.slot[slot]===god.id&&m.swaps===before-1;
}
// END PANTHEON PURE
let pantheonChange=0,pantheonStatus=0,pantheonVisualRepairs=0,pantheonNativeSwaps=0;
loop('Panteón 10.2.1',5000,()=>{
 const m=mini('Temple');pantheonStatus=0;
 if(!c.pantheon||!m||blocked()||shadowChallenge()||m.dragging)return;
 const get=id=>document.getElementById(id),rows=pantheonVisualPlan(m,get);
 if(!rows){pantheonStatus=2;return;}
 // Repair display of previously assigned gods without changing slots, timers or swaps.
 for(const r of rows){
  if(r.el.parentNode!==r.parent){
   if(r.slot>=0)r.parent.appendChild(r.el);else r.parent.insertBefore(r.el,r.placeholder);
   pantheonVisualRepairs++;
  }
  r.placeholder.style.display=r.slot>=0?'inline-block':'none';
 }
 pantheonStatus=1;
 if(ultimateBusy()||m.swaps<=0||Date.now()-pantheonChange<30000)return;
 const clickRate=autoClickAllowed()?Math.min(c.rate,G.fps||30)*Math.max(0,G.computedMouseCps||0):0;
 const share=clickRate/Math.max(1,clickRate+G.cookiesPs);
 const keys=miniPantheonPlan(c.click,G.prestige||0,c.comboGod,share,(G.milkProgress||0)>=1);
 for(let slot=0;slot<3;slot++){
  const god=m.gods?.[keys[slot]];if(!god||m.slot[slot]===god.id)continue;
  if(m.swaps===1&&m.slot.every(x=>x>=0))return;
  pantheonChange=Date.now();
  if(!pantheonNativeSwap(m,god,slot)){pantheonStatus=3;throw Error('Intercambio nativo no confirmado');}
  pantheonNativeSwaps++;decision('Panteón: '+god.name+' · ranura '+(slot+1));break;
 }
});

// BEGIN FULL ACHIEVEMENTS PURE
function fullAchievementRank(rows,cash,rate){
 if(!Number.isFinite(cash)||cash<0||!Number.isFinite(rate)||rate<0)return null;
 return rows.filter(x=>Number.isFinite(x.cost)&&x.cost>0&&Number.isInteger(x.qty)&&x.qty>0&&x.count>0)
 .map(x=>({...x,eta:x.cost<=cash?0:rate>0?(x.cost-cash)/rate:Infinity}))
 .filter(x=>x.eta<=120).sort((a,b)=>b.count/(1+b.eta/30)-a.count/(1+a.eta/30)||a.eta-b.eta||a.cost-b.cost||a.id-b.id)[0]||null;
}
function fullSeasonMissing(collectionPending,unlockedMissing,reindeerPending){
 return (collectionPending?Math.max(1,unlockedMissing):0)+(reindeerPending?1:0);
}
function fullAscensionHold(s){
 if(s.nearBuilding)return 'Logro de edificio alcanzable';
 if(s.collectionNear&&s.elapsed<30)return 'Colección de temporada próxima a completarse';
 if(s.marketPending&&s.marketProfit>0&&s.marketProfit>=s.marketTarget*.75&&s.marketProfit<s.marketTarget)return 'Protegiendo beneficio bursátil próximo a logro';
 return '';
}
// END FULL ACHIEVEMENTS PURE
function fullMode(){return completionMode()&&c.autoStrategy&&!challenge2Active();}
function fullBuildingRows(){
 const rows=[];
 for(const b of G.ObjectsById){
  if(!b||b.locked)continue;
  const thresholds=[...new Set(Object.values(b.tieredAchievs||{}).filter(a=>a&&!a.won).map(a=>G.Tiers?.[a.tier]?.achievUnlock).filter(n=>Number.isInteger(n)&&n>b.amount))].sort((a,b)=>a-b);
  for(const n of thresholds.slice(0,3)){
   const qty=n-b.amount;if(qty>100)continue;
   const cost=bulkCost(b,qty),count=thresholds.filter(v=>v<=n).length;
   if(Number.isFinite(cost)&&cost>0)rows.push({id:b.id,name:b.name,count,cost,target:n,qty});
  }
 }
 return rows;
}
function fullBuyGoal(goal){
 const b=G.ObjectsById[goal.id];if(!b||b.locked||blocked()||G.buyMode===-1)return false;
 const qty=goal.target-b.amount;if(!Number.isInteger(qty)||qty<1||qty>100||bulkCost(b,qty)>budget())return false;
 const before=b.amount;b.buy(qty);
 if(b.amount>before){stats.purchases++;turboBuildings++;decision('FULL logros: '+b.name+' ×'+(b.amount-before)+' · '+b.amount+'/'+goal.target);return true;}
 return false;
}
const fullSeasonAchievements={christmas:'Let it snow',valentines:'Lovely cookies',halloween:'Spooky cookies',easter:'Hide & seek champion'};
function fullPending(n){return !!G.Achievements?.[n]&&!G.Achievements[n].won;}
function fullMarketTarget(){return fullPending('Liquid assets')?1e7:fullPending('Gaseous assets')?31536000:0;}
function fullRunHold(elapsed){
 if(!fullMode())return '';
 const g=completion2State.building,season=completion2State.season,m=mini('Bank'),target=fullMarketTarget();
 const farm=mini('Farm'),newPlant=c.garden&&c.harvest&&!farm?.freeze&&Object.values(farm?.plot||{}).flat().some(t=>{const p=farm?.plantsById?.[t?.[0]-1];return p&&!p.unlocked;});
 if(newPlant)return 'Protegiendo mutación sin desbloquear hasta cosecharla';
 if(c.garden&&c.harvest&&!farm?.freeze&&garden3Occupied>0&&gardenGoal&&gardenGoal!=='Producción'&&Date.now()-gardenSince<20*60000)return 'Protegiendo el establecimiento de la nueva receta del jardín';
 return fullAscensionHold({nearBuilding:!!(c.build&&g&&g.eta<=20&&elapsed<Math.max(25,ascControl.minimum+15)),collectionNear:!!(c.season&&season?.collectionPending&&season.unlockedMissing<=2&&G.season===season.id),elapsed,marketPending:!!(c.stock&&target),marketProfit:Number(m?.profit)||0,marketTarget:target});
}
// BEGIN COMPLETION 2 PURE
function completion2Rank(rows,cash,rate){
 return rows.filter(x=>Number.isFinite(x.cost)&&x.cost>=0&&x.count>0).map(x=>({...x,eta:Math.max(0,x.cost-cash)/Math.max(1,rate),score:x.count/(1+Math.max(0,x.cost-cash)/Math.max(1,rate)/60)})).filter(x=>x.eta<=120).sort((a,b)=>b.score-a.score||a.cost-b.cost)[0]||null;
}
function completion2Season(rows,current){
 const pending=rows.filter(x=>x.total>0&&x.missing>0&&x.available);
 return pending.find(x=>x.id===current)||pending[0]||null;
}
function completion2Pop(rows,max,collect,ascend,minimum){
 const normal=rows.filter(x=>x.phase===2&&x.type===0&&x.hp>0);
 if(ascend||collect)return normal.slice().sort((a,b)=>b.sucked-a.sucked)[0]||null;
 return rows.filter(x=>x.phase===2&&x.hp>0).length>=max?normal.filter(x=>x.sucked>=minimum).sort((a,b)=>b.sucked-a.sucked)[0]||null:null;
}
// END COMPLETION 2 PURE
const completion2Seasons=[
 ['christmas','Festive biscuit',['Christmas tree biscuits','Snowflake biscuits','Snowman biscuits','Holly biscuits','Candy cane biscuits','Bell biscuits','Present biscuits']],
 ['valentines','Lovesick biscuit',['Pure heart biscuits','Ardent heart biscuits','Sour heart biscuits','Weeping heart biscuits','Golden heart biscuits','Eternal heart biscuits','Prism heart biscuits']],
 ['halloween','Ghostly biscuit',['Skull cookies','Ghost cookies','Bat cookies','Slime cookies','Pumpkin cookies','Eyeball cookies','Spider cookies']],
 ['easter','Bunny biscuit',['Chicken egg','Duck egg','Turkey egg','Quail egg','Robin egg','Ostrich egg','Cassowary egg','Salmon roe','Frogspawn','Shark egg','Turtle egg','Ant larva','Golden goose egg','Faberge egg','Wrinklerspawn','Cookie egg','Omelette','Chocolate egg','Century egg','"egg"']]
];
let completion2State={building:null,season:null,seasonRows:[],objective:'Evaluando objetivos',since:0},completion2LastPop=0,completion2ResearchAt=0,completion2Saving=null,completion2Cooldown=new Map();
function completion2SeasonRows(){
 return completion2Seasons.map(([id,trigger,names])=>{
  const upgrades=names.map(n=>G.Upgrades?.[n]).filter(Boolean),u=G.Upgrades?.[trigger],a=G.Achievements?.[fullSeasonAchievements[id]],unlockedMissing=upgrades.filter(x=>!x.unlocked&&!x.bought).length;
  const collectionPending=a?!a.won:unlockedMissing>0,reindeerPending=id==='christmas'&&['Oh deer','Sleigh of hand','Reindeer sleigher'].some(fullPending);
  const missing=fullSeasonMissing(collectionPending,unlockedMissing,reindeerPending);
  return {id,total:upgrades.length,missing,unlockedMissing,collectionPending,reindeerPending,available:G.season===id||!!u?.unlocked};
 });
}
function completion2Refresh(){
 if(!completionMode()||!c.autoStrategy||blocked()||towerGoalActive()||shadowChallenge()){completion2State.building=null;completion2State.season=null;completion2Saving=null;return;}
 const cash=budget(),rate=effective(),rows=c.build?fullBuildingRows():[];
 const now=Date.now();
 for(const [id,until] of completion2Cooldown)if(now>=until)completion2Cooldown.delete(id);
 let building=fullAchievementRank(rows.filter(x=>!completion2Cooldown.has(x.id)||x.cost<=cash),cash,rate);
 if(building&&building.eta>0){
  if(completion2Saving?.id!==building.id)completion2Saving={id:building.id,until:now+120000};
  if(now>=completion2Saving.until){completion2Cooldown.set(building.id,now+60000);completion2Saving=null;building=null;}
 }else completion2Saving=null;
 completion2State.building=building;
 const seasonRows=completion2SeasonRows();completion2State.seasonRows=seasonRows;
 completion2State.season=c.season?completion2Season(seasonRows,G.season):null;
 if(completion2State.season)c.seasonName=completion2State.season.id;
 const g=completion2State.season;
 const objective=c.garden&&gardenGoal&&gardenGoal!=='Producción'?'Jardín: '+gardenGoal+(g?' · temporada '+g.id:''):building?'Logro: '+building.name+' '+building.target+(building.eta>0?' · ahorrando':' · compra ×'+building.qty):g?'Temporada '+g.id+' · '+g.unlockedMissing+' coleccionables pendientes'+(g.reindeerPending?' · renos pendientes':''):completionForecast.next?'Árbol celestial: '+completionForecast.next:'Producción, niveles y minijuegos';
 if(objective!==completion2State.objective){completion2State.objective=objective;completion2State.since=Date.now();decision('Ultimate 2.0 · '+objective);}
}
function completion2Research(){
 if(!completionMode()||!c.autoStrategy||!c.upgrade||blocked()||towerGoalActive()||shadowChallenge()||clickCombo()||Date.now()-completion2ResearchAt<5000)return;
 const names=['Bingo center/Research facility','Specialized chocolate chips','Designer cocoa beans','Ritual rolling pins','Underworld ovens','One mind','Exotic nuts','Communal brainsweep','Arcane sugar','Elder Pact'];
 const needWrinklers=completion2State.season?.id==='halloween'||['Itchscratcher','Wrinklesquisher','Moistburster','Last Chance to See'].some(n=>G.Achievements?.[n]&&!G.Achievements[n].won);
 if(!needWrinklers)return;
 for(const n of names){const u=G.Upgrades?.[n];if(!u||u.bought||!u.unlocked||u.isVaulted?.()||!G.UpgradesInStore.includes(u)||typeof u.buy!=='function'||typeof u.getPrice!=='function'||u.getPrice()>budget())continue;
  completion2ResearchAt=Date.now();u.buy();if(u.bought)decision('Investigación: '+n);else if(G.promptOn&&n==='One mind'&&typeof G.ConfirmPrompt==='function'){G.ConfirmPrompt();if(u.bought)decision('Investigación confirmada: '+n);}break;
 }
}
function completion2Wrinkler(ascend=false){
 if(!c.wrinklers||blocked()||towerGoalActive()||shadowChallenge()||(!ascend&&clickCombo())||!Array.isArray(G.wrinklers)||(!ascend&&Date.now()-completion2LastPop<5000))return false;
 const collect=(['halloween','easter'].includes(completion2State.season?.id)&&G.season===completion2State.season?.id)||['Itchscratcher','Wrinklesquisher','Moistburster'].some(n=>G.Achievements?.[n]&&!G.Achievements[n].won);
 const w=completion2Pop(G.wrinklers,typeof G.getWrinklersMax==='function'?G.getWrinklersMax():10,collect,ascend,G.cookiesPs*c.wrinkle*60);
 if(!w)return false;w.hp=0;completion2LastPop=Date.now();return true;
}
loop('Completion Engine 2.0',2000,()=>{completion2Refresh();completion2Research();});

// BEGIN CHALLENGE 2 PURE
function challenge2Phase(s){
 if(!s.active)return 'normal';
 if(s.ascending)return 'transition';
 if(![s.trueWon,s.neverWon,s.hardWon].every(x=>typeof x==='boolean')||![s.clicks,s.upgrades,s.earned].every(x=>Number.isFinite(x)&&x>=0))return 'unknown';
 if(s.trueWon&&s.neverWon&&s.hardWon)return 'done';
 if(!s.trueWon&&s.clicks===0||!s.neverWon&&s.clicks<=15)return 'never';
 if(!s.hardWon&&s.upgrades===0)return 'hardcore';
 return 'invalid';
}
function challenge2Building(rows,cash){
 if(!Number.isFinite(cash)||cash<0)return null;
 return rows.filter(x=>!x.locked&&Number.isFinite(x.price)&&x.price>0&&x.price<=cash&&Number.isFinite(x.cps)&&x.cps>0).sort((a,b)=>b.cps/b.price-a.cps/a.price||a.price-b.price||a.id-b.id)[0]||null;
}
function challenge2ActionAllowed(phase){return phase==='never'||phase==='hardcore';}
// END CHALLENGE 2 PURE
const challenge2Names=['True Neverclick','Neverclick','Hardcore'];
function challenge2Snapshot(){
 const flags=challenge2Names.map(n=>G.Achievements?.[n]?!!G.Achievements[n].won:null);
 const state={active:challenge2Active(),ascending:!!(G.OnAscend||G.AscendTimer),trueWon:flags[0],neverWon:flags[1],hardWon:flags[2],clicks:Number(G.cookieClicks),upgrades:Number(G.UpgradesOwned),earned:Number(G.cookiesEarned)};
 return {...state,phase:challenge2Phase(state)};
}
let challenge2LastPhase='',challenge2LastRun=0;
const challenge2Label={normal:'Modo normal',transition:'Esperando reencarnación manual',unknown:'No se pueden verificar los logros; detenido',done:'Los tres logros conseguidos. Esperando salida manual',never:'1 millón sin clics nuevos ni mejoras',hardcore:'1.000 millones sin mejoras',invalid:'Requisitos invalidados. Revisa los clics y mejoras; reinicia manualmente si procede'};
function challenge2DisarmLegacy(){
 if(window.challengeEngine!=null){clearInterval(window.challengeEngine);window.challengeEngine=null;}
}
if(Number(G.ascensionMode)===1)challenge2DisarmLegacy();
function challenge2Tick(){
 const state=challenge2Snapshot(),now=Date.now();
 if(state.active!==challenge2WasActive){
  challenge2WasActive=state.active;dqnAbort();obsClock=reviewClock=ascClock=now;
  if(state.active)challenge2DisarmLegacy();
  decision(state.active?'Renacer: prioridad exclusiva a Neverclick, True Neverclick y Hardcore':'Renacer finalizado: estrategia FULL restaurada');
 }
 if(!state.active){challenge2LastPhase='';return;}
 if(state.phase!==challenge2LastPhase){challenge2LastPhase=state.phase;decision('Renacer: '+challenge2Label[state.phase]);}
 if(blocked()||!challenge2ActionAllowed(state.phase))return;
 // Do not use the standard purchase, upgrade, minigame or ascension modules.
 if(!veilActive()){
  for(const sh of [...G.shimmers]){
   if(sh.type!=='golden'||sh.force==='wrath')continue;
   const before=G.cookies,prior=new Set(Object.keys(G.buffs||{}));sh.pop();recordRng(sh,prior,before);stats.shimmers++;stats.golden++;
  }
  // Only after the click-limited achievements have been awarded or are no longer attainable.
  if(state.phase==='hardcore'){
   const n=Math.max(1,Math.min(10,Math.floor((Number(c.rate)||50)/10)));
   for(let i=0;i<n;i++){G.ClickCookie();stats.clicks++;}
  }
 }
 if(blocked()||G.buyMode===-1||G.recalculateGains||now-challenge2LastRun<200)return;
 challenge2LastRun=now;
 const rows=G.ObjectsById.filter(b=>b&&typeof b.buy==='function'&&typeof b.getPrice==='function').map(b=>({id:b.id,locked:!!b.locked,price:Number(b.getPrice()),cps:Math.max(0,Number(b.storedCps)||Number(b.baseCps)|| (b.id===0?.1:0))}));
 const choice=challenge2Building(rows,G.cookies);if(!choice)return;
 const b=G.ObjectsById[choice.id];if(!b||b.getPrice()>G.cookies)return;
 const before=b.amount;b.buy(1);if(b.amount>before){stats.purchases++;if(b.amount-before!==1)decision('Renacer: compra nativa inesperada de '+(b.amount-before)+' unidades');}
}
loop('Challenge Engine 2.1',100,challenge2Tick);

// Autonomous priorities and achievement tracking. Never grant achievements directly.
let achievementCount=G.AchievementsOwned||0, achievementTarget='Progresión natural', lastSeasonChange=0;
const stockHistory={};
const allAchievements=()=>Object.values(G.Achievements||{}).filter(a=>a&&typeof a==='object');
let knownWon=new Set(allAchievements().filter(a=>a.won).map(a=>a.name));
let previousBuffs=new Set(), previousSeason=G.season, previousPrestige=G.prestige;
loop('Decisiones',500,()=>{
 const active=comboBuffs().filter(b=>b.multCpS>1||b.multClick>1).map(b=>b.name||b.id);
 const fresh=active.filter(n=>!previousBuffs.has(n));
 if(fresh.length)decision((active.length>1?'Combo activo: ':'Bonificación: ')+active.join(' + '));
 previousBuffs=new Set(active);
 if(clickCombo())setFocus('Combo','multiplicador de clic activo');
 else if(Date.now()>=focusUntil)setFocus('Crecimiento','inversión y producción');
 if(G.season!==previousSeason){previousSeason=G.season;decision('Temporada activa: '+(G.season||'normal'));}
 if(G.prestige!==previousPrestige){previousPrestige=G.prestige;decision('Prestigio actual: '+G.prestige);}
 for(const a of allAchievements())if(a.won&&!knownWon.has(a.name)){knownWon.add(a.name);decision('Logro conseguido: '+a.name);}
});
loop('Piloto automático',10000,()=>{
 if(G.OnAscend||G.AscendTimer||!c.autoStrategy)return;
 profile(); const advanced=stage==='Avanzada'||stage==='Endgame';
 c.comboSell=advanced?100:20;c.comboLoss=advanced?3:1;c.magic=advanced?75:90;c.comboSeconds=advanced?5:8;c.maxFail=advanced?25:20;
 c.levelReserve=(G.Objects['Farm']?.level>=9&&G.Objects['Bank']?.level>=1&&G.Objects['Temple']?.level>=1&&G.Objects['Wizard tower']?.level>=1)?100:0;
 c.relativePrestige=advanced?10:20;c.ascMinutes=advanced?60:120;
 const seasons=['christmas','valentines','easter','halloween','fools'];
 if(!lastSeasonChange)lastSeasonChange=Date.now();
 if(!completionMode()&&Date.now()-lastSeasonChange>3600000){c.seasonName=seasons[(seasons.indexOf(c.seasonName)+1)%seasons.length];lastSeasonChange=Date.now();decision('Objetivo de temporada: '+c.seasonName);}
 const m=mini('Bank');if(m?.goodsById){for(const g of m.goodsById){const a=stockHistory[g.id]||=[];a.push(g.val);if(a.length>360)a.shift();}const all=Object.values(stockHistory).filter(a=>a.length>12).flat().sort((a,b)=>a-b);if(all.length){c.stockLow=Math.max(1,all[Math.floor(all.length*.15)]);c.stockHigh=Math.max(c.stockLow+5,all[Math.floor(all.length*.85)]);}}
});
loop('Logros',2000,()=>{
 if(towerGoalActive()||blocked()||G.buyMode===-1||G.recalculateGains||ultimateBusy())return;
 const count=G.AchievementsOwned||0;if(count>achievementCount)log('Logros nuevos: +'+(count-achievementCount));achievementCount=count;
 if(completionMode()){achievementTarget=c.autoStrategy?completion2State.objective:completionBuildingChoice(completionAchievementRows(),budget())?.b.name||'Logros, producción y mejoras';return;}
 const candidates=[];
 for(const b of G.ObjectsById){for(const a of Object.values(b.tieredAchievs||{})){if(!a||a.won||a.tier==null)continue;const n=G.Tiers?.[a.tier]?.achievUnlock;if(!Number.isFinite(n)||n<=b.amount||n-b.amount>10)continue;const cost=bulkCost(b,100);if(cost<=budget()*activePolicy().achievement)candidates.push({b,n,cost});}}
 candidates.sort((a,b)=>a.cost-b.cost);const next=candidates[0];
 if(next&&!clickCombo()){achievementTarget=next.b.name+' '+next.n;setFocus('Logros','objetivo asequible: '+achievementTarget);focusUntil=Date.now()+150;if(buyHundred(next.b))decision('Compra para logro: '+achievementTarget+' (×100)');}else achievementTarget='Producción, compras y eventos';
 // Las mejoras de nivel se gestionan exclusivamente en el módulo Terrones.
});

// 9.5 Shadow achievement module: observe real state, use native actions, never grant achievements.
const shadowKey='cb95-shadow-v1';
let shadowMem={events:[],goal:'auto',rapid:false};
try{const saved=JSON.parse(localStorage.getItem(shadowKey)||'null');if(saved&&Array.isArray(saved.events)){shadowMem.events=saved.events.slice(-250);if(['auto','never','speed','normal','hardcore'].includes(saved.goal))shadowMem.goal=saved.goal;shadowMem.rapid=saved.rapid===true;}}catch{}
const shadowSave=()=>{try{localStorage.setItem(shadowKey,JSON.stringify(shadowMem));}catch(e){window.CBDiagnostics?.record('Memoria logros turbios',e);}};
const shadowWon=n=>!!G.Achievements?.[n]?.won;
const shadowExists=n=>!!G.Achievements?.[n];
const shadowPending=n=>shadowExists(n)&&!shadowWon(n);
const shadowEvent=(type,message)=>{shadowMem.events.push({t:Date.now(),type,message});shadowMem.events=shadowMem.events.slice(-250);shadowSave();decision('Turbios: '+message);};
let shadowLastCast=0,shadowHoldStart=0,shadowHoldCount=0,shadowNameTried=false,shadowStatus='Vigilancia activa';
let shadowKnown=new Set(Object.values(G.Achievements||{}).filter(a=>a.pool==='shadow'&&a.won).map(a=>a.name));
const shadowEligible=()=>Number(G.resets||0)===0||Number(G.ascensionMode)===1;
function shadowGoal(){if(!shadowEligible())return 'normal';const goal=shadowMem.goal;if(goal==='normal')return 'normal';if(goal==='hardcore')return shadowPending('Hardcore')?'hardcore':'normal';if(goal==='speed')return ['Speed baking I','Speed baking II','Speed baking III'].some(shadowPending)?'speed':'normal';if(goal==='never')return shadowPending('True Neverclick')&&Number(G.cookieClicks)===0?'never':'normal';if(shadowPending('True Neverclick')&&Number(G.cookieClicks)===0&&Number(G.cookiesEarned)<1e6)return 'never';if(['Speed baking I','Speed baking II','Speed baking III'].some(shadowPending)&&Number(G.cookiesEarned)<1e6&&Date.now()-Number(G.startDate||0)<35*60000)return 'speed';return 'normal';}
const shadowNoClick=()=>shadowGoal()==='never';
const shadowNoUpgrade=()=>shadowGoal()==='hardcore';
const shadowChallenge=()=>shadowNoClick()||shadowNoUpgrade()||(shadowGoal()==='speed'&&Number(G.cookiesEarned)<1e6&&Date.now()-Number(G.startDate||0)<35*60000);
function shadowGoldenHold(){if(veilActive()||!c.golden||!c.spell||!shadowPending('Four-leaf cookie')||shadowChallenge())return false;const gs=(G.shimmers||[]).filter(s=>s.type==='golden');const n=gs.length;if(n<2){shadowHoldStart=0;shadowHoldCount=0;return false;}if(n!==shadowHoldCount){shadowHoldCount=n;shadowHoldStart=Date.now();}if(n>=4)return Date.now()-shadowHoldStart<1500;const m=mini('Wizard tower'), spell=m?.spells?.['hand of fate'];if(n===3&&spell&&typeof m.getSpellCost==='function'&&typeof m.castSpell==='function'&&m.magic>=m.getSpellCost(spell)&&Date.now()-shadowLastCast>5000){shadowLastCast=Date.now();m.castSpell(spell);shadowEvent('oportunidad','Cuatro doradas: hechizo ante 3 galletas presentes');return true;}return n>=3&&!!spell&&Date.now()-shadowHoldStart<1800;}
function shadowRapidReady(){return shadowMem.rapid&&shadowPending('Endless cycle')&&!shadowChallenge()&&!ascMem.pending&&Number(G.ascendMeterLevel)>=1&&Number(G.resets||0)>0&&!clickCombo();}
function shadowWatch(){if(blocked())return;for(const a of allAchievements())if(a.pool==='shadow'&&a.won&&!shadowKnown.has(a.name)){shadowKnown.add(a.name);shadowEvent('logro',a.name+' conseguido por el juego');}
 if(shadowPending('Last Chance to See')){for(const w of G.wrinklers||[])if(w.type===1&&w.phase===2&&w.hp>0){w.hp=0;shadowEvent('oportunidad','Arrugador brillante detectado y recogido');}}
 if(shadowPending('All-natural cane sugar')&&G.canLumps?.()&&Number(G.lumpCurrentType)===2&&Date.now()-G.lumpT>=G.lumpRipeAge&&typeof G.clickLump==='function'){G.clickLump();shadowEvent('oportunidad','Terrón dorado maduro recogido');}
 if(!shadowNameTried&&shadowPending('God complex')&&typeof G.bakeryNameSet==='function'&&!shadowChallenge()){shadowNameTried=true;const original=String(G.bakeryName||'');if(original&&original!=='Orteil'){try{G.bakeryNameSet('Orteil');}finally{G.bakeryNameSet(original);}shadowEvent('acción','Nombre temporal Orteil; nombre original restaurado');}}
 // El módulo de logros no inicia ascensiones por su cuenta.
 shadowStatus=({never:'Desafío sin clics: recoge doradas y compra edificios',speed:'Desafío de velocidad',hardcore:'Desafío sin mejoras',normal:'Crecimiento y vigilancia de oportunidades'})[shadowGoal()];}
loop('Logros turbios 9.5',250,shadowWatch);

// Resource priorities and actual completion inventory.
// BEGIN LEVEL PURE
function levelPlan(buildings,lumps,reserve){
 if(!Number.isFinite(lumps)||!Number.isFinite(reserve)||lumps<0||reserve<0)return null;
 const owned=buildings.filter(b=>b.amount>0&&Number.isInteger(b.level)&&b.level>=0);
 const order=['Farm','Wizard tower','Temple','Bank'];
 const unlock=order.map(n=>owned.find(b=>b.name===n&&b.level===0)).find(Boolean);
 if(unlock)return lumps>=1?unlock:null;
 const farm=owned.find(b=>b.name==='Farm'&&b.level<9);
 if(farm)return lumps>=farm.level+1?farm:null;
 return owned.filter(b=>b.level<10&&lumps-b.level-1>=reserve&&Number.isFinite(b.production)&&b.production>0)
 .sort((a,b)=>b.production/((b.level+1)**2)-a.production/((a.level+1)**2)||a.level-b.level)[0]||null;
}
// END LEVEL PURE
loop('Terrones adaptativos 11.1',300,()=>{
 if(!c.level||manualGrimoireActive()||towerGoalActive()||blocked()||shadowChallenge()||clickCombo()||productionCombo()>1)return;
 const rows=G.ObjectsById.map(b=>({id:b.id,name:b.name,amount:b.amount,level:b.level,production:Math.max(0,Number(b.storedCps||0))*b.amount}));
 const p=levelPlan(rows,G.lumps,c.levelReserve);if(!p)return;
 const b=G.ObjectsById[p.id];if(!b||typeof b.levelUp!=='function'||G.lumps<b.level+1)return;
 const old=b.level;b.levelUp();if(b.level>old)decision('Terrones adaptativos: '+b.name+' nivel '+b.level);
});
let catalog={total:0,won:0,shadow:0,shadowWon:0};
loop('Catálogo',5000,()=>{const a=allAchievements();catalog={total:a.length,won:a.filter(x=>x.won).length,shadow:a.filter(x=>x.pool==='shadow').length,shadowWon:a.filter(x=>x.pool==='shadow'&&x.won).length};});
loop('Informe diario',60000,()=>{const key='cb7-daily';let days={};try{days=JSON.parse(localStorage.getItem(key)||'{}');}catch{}const day=new Date().toLocaleDateString('sv-SE');days[day]={t:Date.now(),cps:G.cookiesPs,prestige:G.prestige,achievements:catalog.won};const entries=Object.entries(days).slice(-60);localStorage.setItem(key,JSON.stringify(Object.fromEntries(entries)));});
// Contextual bandit: learn which economic policy works in each stage.
const aiPolicies=[{name:'Crecimiento rápido',h:0.5,achievement:0.10},{name:'Inversión a largo plazo',h:2,achievement:0.20},{name:'Caza de logros',h:1,achievement:0.55}];
// Evolution operates on bounded numeric policies, never executable strings.
const evoKey='cb8-evolution-v1';
let evo={stages:{},rng:{},history:[]};
try{const x=JSON.parse(localStorage.getItem(evoKey)||'null');if(x?.stages&&x?.rng&&Array.isArray(x.history))evo=x;}catch{}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const rngSave=()=>{try{localStorage.setItem(evoKey,JSON.stringify(evo));}catch{log('IA evolutiva: almacenamiento no disponible');}};
function recordRng(shimmer,prior,before){const names=Object.keys(G.buffs||{}).filter(n=>!prior.has(n));const key=shimmer.type+': '+(names.join(' + ')||(G.cookies>before?'recompensa directa':'sin nuevo efecto observable'));const r=evo.rng[key]||={n:0,sum:0};r.n++;r.sum+=Math.max(0,G.cookies-before);}
function population(st){return evo.stages[st]||=( {generation:0,next:3,rows:aiPolicies.map((p,i)=>({...p,id:i,wait:120,n:0,mean:0}))} );}
let evoId=0;
let remotePolicy=null;
function activePolicy(){const rows=population(stage).rows;if(remotePolicy?.until>Date.now()&&remotePolicy.stage===stage){const p=rows.find(p=>p.id===remotePolicy.id);if(p)return p;}return rows.find(p=>p.id===evoId)||rows[0];}
function chooseEvo(st){const pop=population(st), rows=pop.rows;const champion=review.champions[st];if(champion!=null&&review.turn++%4!==0){const p=rows.find(x=>x.id===champion);if(p)return p;}const fresh=rows.find(p=>p.n===0);if(fresh)return fresh;const total=rows.reduce((n,p)=>n+p.n,0);return [...rows].sort((a,b)=>(b.mean+.35*Math.sqrt(2*Math.log(total)/b.n))-(a.mean+.35*Math.sqrt(2*Math.log(total)/a.n)))[0];}
function evolve(st){const pop=population(st);if(pop.rows.some(p=>p.n<2))return;const total=pop.rows.reduce((n,p)=>n+p.n,0);if(total<6+pop.generation*2)return;const ranked=[...pop.rows].sort((a,b)=>b.mean-a.mean);const a=ranked[0],b=ranked[1];const jitter=()=>.8+Math.random()*.4;const id=pop.next++;const child={id,name:'Evolutiva '+id,h:clamp((a.h+b.h)/2*jitter(),.25,3),achievement:clamp((a.achievement+b.achievement)/2*jitter(),.05,.65),wait:clamp((a.wait+b.wait)/2*jitter(),15,180),n:0,mean:0};if(pop.rows.length>=8){const worst=ranked.findLast(p=>p.id>=3);if(!worst)return;pop.rows=pop.rows.filter(p=>p.id!==worst.id);}pop.rows.push(child);pop.generation++;decision('IA evolución · nueva política '+id+' · generación '+pop.generation);}
const aiKey='cb7-ai-v1';let aiMemory={};try{const x=JSON.parse(localStorage.getItem(aiKey)||'{}');if(x&&typeof x==='object'&&!Array.isArray(x))aiMemory=x;}catch{}
let aiArm=0,aiTrial=null;

// Observatorio 9.7: métricas locales y pruebas acotadas; no modifica el estado de Game.
const obsKey='cb-observatory-v1';
let obs={samples:[],pairs:[],active:0,target:0,ab:true,stalls:[],completed:0};
try{const p=JSON.parse(localStorage.getItem(obsKey)||'null');if(p&&Array.isArray(p.samples)&&Array.isArray(p.pairs)&&Array.isArray(p.stalls)&&Number.isFinite(p.active)&&p.active>=0){obs={...obs,...p,samples:p.samples.slice(-720),pairs:p.pairs.slice(-200),stalls:p.stalls.slice(-100)};}}catch{}
function obsSave(){try{localStorage.setItem(obsKey,JSON.stringify(obs));}catch{}}
let obsClock=Date.now(),obsSampleAt=obs.active,obsLastStall=obs.active-900000,obsPair=null,obsReplan=false,obsSimulation=[],obsSimulationAt=0;
function obsAbort(){obsPair=null;}
function obsCompare(){const horizon=Math.max(120,Math.min(3600,profile().horizon*60));const snap=modelSnapshot();obsSimulation=obsRank(population(stage).rows.filter(validPolicy),snap,horizon,modelScore);obsSimulationAt=Date.now();return obsSimulation;}
function obsSelect(st){
 const rows=population(st).rows.filter(validPolicy);
 if(!obs.ab||review.rollback[st]){obsAbort();return chooseEvo(st);}
 if(obsPair){const wanted=rows.find(p=>p.id===obsPair.order[obsPair.index]);if(obsPair.stage===st&&wanted)return wanted;obsAbort();}
 if(rows.length>=2&&(obsReplan||obs.completed%4===0)){
  const a=rows.find(p=>p.id===review.champions[st])||rows.find(p=>p.id===evoId)||rows[0];
  const ranks=obsReplan?obsCompare():[];
  const b=rows.find(p=>p.id!==a.id&&p.id===ranks.find(x=>x.id!==a.id)?.id)||rows.filter(p=>p.id!==a.id).sort((x,y)=>x.n-y.n||x.id-y.id)[0];
  if(b){obsReplan=false;obsPair={stage:st,a:a.id,b:b.id,aName:a.name,bName:b.name,order:Math.random()<.5?[a.id,b.id]:[b.id,a.id],index:0};return rows.find(p=>p.id===obsPair.order[0]);}
 }
 return chooseEvo(st);
}
function obsComplete(st,p,reward){
 obs.completed=(Number.isFinite(obs.completed)?obs.completed:0)+1;
 if(obsPair){if(obsPair.stage!==st||obsPair.order[obsPair.index]!==p.id){obsAbort();}else{
  if(p.id===obsPair.a)obsPair.aReward=reward;else obsPair.bReward=reward;
  obsPair.index++;if(obsPair.index===2){const result=obsPairResult(obsPair);if(result){obs.pairs.push({...result,t:Date.now()});obs.pairs=obs.pairs.slice(-200);}obsAbort();}
 }}
 obsSave();
}
function obsTick(){
 const now=Date.now(),dt=now-obsClock;obsClock=now;if(towerGoalActive()||manualAssisted()||blocked()||shadowChallenge()||dt<=0||dt>5000)return;obs.active+=dt;
 if(obs.active-obsSampleAt<60000)return;obsSampleAt=obs.active;
 const cps=Number(G.unbuffedCps??G.cookiesPs),cash=Number(G.cookies),earned=Number(G.cookiesEarned);
 if(![cps,cash,earned].every(Number.isFinite)||cps<0||cash<0||earned<0)return;
 obs.samples.push({t:now,active:obs.active,stage,resets:G.resets||0,prestige:G.prestige||0,cps,cash,earned,won:allAchievements().filter(a=>a.won).length});obs.samples=obs.samples.slice(-720);
 if(obs.active-obsLastStall>=900000&&obsStagnation(obs.samples)){obsLastStall=obs.active;obsReplan=true;obs.stalls.push({t:now,stage,cps});obs.stalls=obs.stalls.slice(-100);decision('Observatorio: crecimiento bajo; próxima prueba comparará otra estrategia');}
 obsSave();
}
loop('Observatorio',1000,obsTick);

const aiHistoryKey='cb7-ai-history-v2';
let aiHistory=[];try{const h=JSON.parse(localStorage.getItem(aiHistoryKey)||'[]');if(Array.isArray(h))aiHistory=h.filter(x=>x&&Number.isFinite(x.reward)&&Number.isFinite(x.t)).slice(-2000);}catch{}
function aiRecord(entry){aiHistory.push(entry);aiHistory=aiHistory.slice(-2000);try{localStorage.setItem(aiHistoryKey,JSON.stringify(aiHistory));}catch{log('IA: historial no guardado');}}

function aiRows(st){if(!Array.isArray(aiMemory[st])||aiMemory[st].length!==3)aiMemory[st]=aiPolicies.map(()=>({n:0,mean:0}));return aiMemory[st];}
function aiChoose(rows){const untried=rows.findIndex(r=>!r.n);if(untried>=0)return untried;const total=rows.reduce((v,r)=>v+r.n,0);return rows.map((r,i)=>({i,v:r.mean+0.35*Math.sqrt(2*Math.log(total)/r.n)})).sort((a,b)=>b.v-a.v)[0].i;}
function aiSnapshot(){return {t:Date.now(),stage,prestige:G.prestige||0,resets:G.resets||0,earned:G.cookiesEarned||0,cps:Math.max(1,G.unbuffedCps||G.cookiesPs||0),won:allAchievements().filter(a=>a.won).length};}
function aiSave(){try{localStorage.setItem(aiKey,JSON.stringify(aiMemory));}catch(e){log('IA: no se pudo guardar');}}
// BEGIN DQN PURE
const DQN_DIMS=[18,24,16,3],DQN_CAP=384,DQN_WARMUP=24,DQN_GAMMA=.95,DQN_LR=.001,DQN_WEIGHTS=[.07,.03,.25,.40,.25];
const dqBound=(v,lo=-1,hi=1)=>Math.max(lo,Math.min(hi,Number.isFinite(v)?v:0));
const dqNum=v=>Number.isFinite(Number(v))?Math.max(0,Number(v)):0;
const dqLog=v=>Math.log1p(dqNum(v));
function dqNetwork(random=Math.random){
 return DQN_DIMS.slice(1).map((out,i)=>({w:Array.from({length:out},()=>Array.from({length:DQN_DIMS[i]},()=> (random()*2-1)*Math.sqrt(6/(DQN_DIMS[i]+out)))),b:Array(out).fill(0)}));
}
function dqClone(n){return n.map(l=>({w:l.w.map(r=>r.slice()),b:l.b.slice()}));}
function dqValidNet(n){return Array.isArray(n)&&n.length===3&&n.every((l,i)=>Array.isArray(l?.w)&&l.w.length===DQN_DIMS[i+1]&&Array.isArray(l.b)&&l.b.length===DQN_DIMS[i+1]&&l.b.every(v=>Number.isFinite(v)&&Math.abs(v)<=10)&&l.w.every(row=>Array.isArray(row)&&row.length===DQN_DIMS[i]&&row.every(v=>Number.isFinite(v)&&Math.abs(v)<=10)));}
function dqForward(net,x){
 const a=[x];for(let i=0;i<net.length;i++){const l=net[i];a.push(l.w.map((row,j)=>{const z=row.reduce((sum,w,k)=>sum+w*a[i][k],l.b[j]);return i===net.length-1?z:Math.max(0,z);}));}return a;
}
function dqArgmax(q){return q.reduce((best,v,i)=>v>q[best]?i:best,0);}
function dqState(s){
 const st=['Inicio','Desarrollo','Avanzada','Endgame'].indexOf(s.stage);
 return [0,1,2,3].map(i=>i===st?1:0).concat([
  dqBound(dqLog(s.cps)/100,0,1),dqBound(dqLog(s.cash/Math.max(1,s.cps))/12,0,1),
  dqBound(dqLog(s.prestige)/60,0,1),dqBound(dqLog(s.potential)/60,0,1),
  dqBound(s.normal/800,0,1),dqBound(s.shadow/50,0,1),
  dqBound(s.seeds/34,0,1),dqBound(Math.asinh(s.market/10000)/10),
  dqBound(s.lumps/100,0,1),dqBound(s.types/20,0,1),dqBound(s.mana,0,1),dqBound(s.swaps/3,0,1),dqBound(s.farmLevel/9,0,1),dqBound(s.comboReady,0,1)]);
}
function dqReward(a,b,seconds){
 if(!Number.isFinite(seconds)||seconds<=0||a.resets!==b.resets||b.earned<a.earned)return null;
 const growth=dqBound(Math.log(Math.max(1,b.cps)/Math.max(1,a.cps))/Math.log(2));
 const production=dqBound(Math.log1p((b.earned-a.earned)/Math.max(1,a.cps*seconds))/Math.log(5),0,1);
 const celestial=dqBound((dqLog(b.potential)-dqLog(a.potential))/Math.log(2));
 const achievements=dqBound((Math.max(0,b.normal-a.normal)+2*Math.max(0,b.shadow-a.shadow))/4,0,1);
 const mini=dqBound((b.seeds-a.seeds)/2+Math.asinh((b.market-a.market)/Math.max(1,seconds))/4);
 const parts=[growth,production,celestial,achievements,mini];
 return {value:parts.reduce((sum,v,i)=>sum+v*DQN_WEIGHTS[i],0),parts};
}
function dqValidState(x){return Array.isArray(x)&&x.length===DQN_DIMS[0]&&x.every(v=>Number.isFinite(v)&&Math.abs(v)<=1);}
function dqValidExperience(e){return !!e&&dqValidState(e.s)&&dqValidState(e.next)&&Number.isInteger(e.action)&&e.action>=0&&e.action<3&&Number.isFinite(e.reward)&&Math.abs(e.reward)<=1&&typeof e.done==='boolean';}
function dqNew(random=Math.random){const online=dqNetwork(random);return {online,target:dqClone(online),replay:[],steps:0,updates:0,counts:[0,0,0],last:0,mean:0,loss:0,parts:[0,0,0,0,0]};}
function dqValidModel(v){return !!v&&dqValidNet(v.online)&&dqValidNet(v.target)&&Array.isArray(v.replay)&&v.replay.length<=DQN_CAP&&v.replay.every(dqValidExperience)&&Number.isSafeInteger(v.steps)&&v.steps>=v.replay.length&&Number.isSafeInteger(v.updates)&&v.updates>=0&&Array.isArray(v.counts)&&v.counts.length===3&&v.counts.every(n=>Number.isSafeInteger(n)&&n>=0)&&[v.last,v.mean,v.loss].every(Number.isFinite)&&Array.isArray(v.parts)&&v.parts.length===5&&v.parts.every(x=>Number.isFinite(x)&&Math.abs(x)<=1);}
function dqEpsilon(m){return m.steps<DQN_WARMUP?1:Math.max(.08,.35*Math.pow(.997,m.steps-DQN_WARMUP));}
function dqChoose(m,x,random=Math.random){
 if(m.steps<DQN_WARMUP){const min=Math.min(...m.counts),ids=[0,1,2].filter(i=>m.counts[i]===min);return ids[Math.min(ids.length-1,Math.floor(random()*ids.length))];}
 return random()<dqEpsilon(m)?Math.min(2,Math.floor(random()*3)):dqArgmax(dqForward(m.online,x).at(-1));
}
function dqTrainOne(m,e){
 if(!dqValidExperience(e))return null;
 const a=dqForward(m.online,e.s),q=a.at(-1),nextOnline=dqForward(m.online,e.next).at(-1),nextTarget=dqForward(m.target,e.next).at(-1);
 const target=dqBound(e.reward+(e.done?0:DQN_GAMMA*nextTarget[dqArgmax(nextOnline)]),-20,20),error=q[e.action]-target;
 if(!Number.isFinite(error))return null;
 // Double DQN target; Huber derivative, clipped gradients and weights.
 const delta=[0,0,0];delta[e.action]=dqBound(error);
 let d=delta;
 for(let i=m.online.length-1;i>=0;i--){
  const l=m.online[i],prev=a[i],nextD=prev.map((v,k)=>i===0?0:(v>0?l.w.reduce((sum,row,j)=>sum+row[k]*d[j],0):0));
  for(let j=0;j<l.w.length;j++){for(let k=0;k<prev.length;k++)l.w[j][k]=dqBound(l.w[j][k]-DQN_LR*dqBound(d[j]*prev[k]),-10,10);l.b[j]=dqBound(l.b[j]-DQN_LR*dqBound(d[j]),-10,10);}
  d=nextD.map(v=>dqBound(v));
 }
 m.updates++;if(m.updates%128===0)m.target=dqClone(m.online);
 return Math.abs(error)<=1?.5*error*error:Math.abs(error)-.5;
}
function dqRemember(m,e,parts,random=Math.random){
 if(!dqValidExperience(e))return false;
 m.replay.push(e);if(m.replay.length>DQN_CAP)m.replay.shift();m.steps++;m.counts[e.action]++;
 m.last=e.reward;m.mean+= (e.reward-m.mean)/m.steps;m.parts=parts.slice();
 if(m.replay.length>=DQN_WARMUP){let loss=0,n=0;for(let i=0;i<16;i++){const v=dqTrainOne(m,m.replay[Math.min(m.replay.length-1,Math.floor(random()*m.replay.length))]);if(v!==null){loss+=v;n++;}}if(n)m.loss=loss/n;}
 return true;
}
function dqMigrate(v){
 if(v?.schema===2)return v;
 if(v?.schema!==1)return null;
 const copy=JSON.parse(JSON.stringify(v));
 for(const m of [copy.natural,copy.assisted]){
  if(!m||!Array.isArray(m.replay))return null;
  for(const net of [m.online,m.target]){
   if(!Array.isArray(net?.[0]?.w)||!net[0].w.every(r=>Array.isArray(r)&&r.length===14))return null;
   net[0].w=net[0].w.map(r=>r.concat([0,0,0,0]));
  }
  for(const e of m.replay){if(e.s?.length!==14||e.next?.length!==14)return null;e.s=e.s.concat([0,0,0,0]);e.next=e.next.concat([0,0,0,0]);}
 }
 copy.schema=2;return copy;
}
// END DQN PURE
const dqnKey='cb-dqn-full-v2';
let dqn={schema:2,enabled:true,natural:dqNew(),assisted:dqNew()},dqnTrial=null,dqnClock=Date.now(),dqnStorageOK=true;
try{const raw=localStorage.getItem(dqnKey);if(raw){const original=JSON.parse(raw),v=dqMigrate(original);if(v?.schema!==2||typeof v.enabled!=='boolean'||!dqValidModel(v.natural)||!dqValidModel(v.assisted))throw Error('Memoria DQN inválida');if(original.schema===1)localStorage.setItem('cb-dqn-v1-backup',raw);dqn=v;}}catch{dqn.enabled=false;dqnStorageOK=false;}
function dqnSave(){try{if(dqnStorageOK)localStorage.setItem(dqnKey,JSON.stringify(dqn));}catch{dqnStorageOK=false;dqn.enabled=false;dqnTrial=null;aiTrial=null;log('DQN: almacenamiento no disponible; piloto clásico');}}
function dqnModel(){return dqn[manualAssisted()?'assisted':'natural'];}
function dqnAbort(){dqnTrial=null;dqnClock=Date.now();aiTrial=null;obsAbort();}
function dqnSnapshot(){
 const bank=mini('Bank'),farm=mini('Farm'),ach=allAchievements(),earned=dqNum(G.cookiesEarned),total=dqNum(G.cookiesReset)+earned;
 const market=(Number.isFinite(bank?.profit)?bank.profit:0)+Object.values(bank?.goodsById||{}).reduce((v,g)=>v+dqNum(g?.stock)*dqNum(g?.val),0);
 return {t:Date.now(),stage,assisted:manualAssisted(),resets:dqNum(G.resets),prestige:dqNum(G.prestige),earned,cash:dqNum(G.cookies),cps:Math.max(1,dqNum(G.unbuffedCps??G.cookiesPs)),potential:Math.cbrt(total/1e12),normal:ach.filter(a=>a.won&&a.pool!=='shadow').length,shadow:ach.filter(a=>a.won&&a.pool==='shadow').length,seeds:Object.values(farm?.plants||{}).filter(p=>p?.unlocked).length,market:Number.isFinite(market)?market:0,lumps:dqNum(G.lumps),types:G.ObjectsById.filter(b=>b.amount>0).length,mana:(mini('Wizard tower')?.magic||0)/Math.max(1,mini('Wizard tower')?.magicM||0),swaps:mini('Temple')?.swaps||0,farmLevel:farm?.parent?.level||0,comboReady:ultimateBusy()?1:0,config:JSON.stringify(['click','golden','build','upgrade','lumps','lumpRefills','refillReserve','wrinklers','ascend','prestige','reincarnate','dragon','santa','season','garden','harvest','stock','spell','pantheon','level','combo','comboGod','smartBank','autoStrategy','rate','reserve','horizon','seasonName'].map(k=>c[k]))};
}
function dqnStatus(){const m=dqnModel();return {enabled:dqn.enabled,storageOK:dqnStorageOK,assisted:manualAssisted(),steps:m.steps,replay:m.replay.length,updates:m.updates,epsilon:dqEpsilon(m),last:m.last,mean:m.mean,loss:m.loss,action:dqnTrial?.action??-1,seconds:dqnTrial?Math.max(0,Math.min(120,Math.floor((Date.now()-dqnTrial.start.t)/1000))):0,naturalSteps:dqn.natural.steps,assistedSteps:dqn.assisted.steps,parts:m.parts.slice(),counts:m.counts.slice()};}
function dqnTick(){
 const t=Date.now(),dt=t-dqnClock;dqnClock=t;
 if(towerGoalActive()||!dqn.enabled||!dqnStorageOK||blocked()||shadowChallenge()||remotePolicy?.until>t||dt<0||dt>25000){dqnAbort();return;}
 profile();const now=dqnSnapshot(),model=dqnModel(),old=dqnTrial;
 if(old&&(old.start.assisted!==now.assisted||old.start.resets!==now.resets||old.start.stage!==now.stage||old.start.prestige!==now.prestige||old.start.config!==now.config||now.earned<old.start.earned||evoId!==old.action||t-old.start.t>150000)){dqnTrial=null;}
 if(dqnTrial&&t-dqnTrial.start.t<120000)return;
 if(dqnTrial){
  const start=dqnTrial.start,reward=dqReward(start,now,(t-start.t)/1000);
  if(reward){dqRemember(model,{s:dqState(start),action:dqnTrial.action,reward:reward.value,next:dqState(now),done:false},reward.parts);dqnSave();decision('DQN · recompensa '+reward.value.toFixed(3)+' · '+model.steps+' experiencias');}
  dqnTrial=null;if(!dqn.enabled)return;
 }
 const action=dqChoose(model,dqState(now)),p=population(stage).rows.find(p=>p.id===action&&validPolicy(p));
 if(!p){dqn.enabled=false;dqnAbort();dqnSave();return;}
 evoId=action;aiArm=action;aiTrial=null;obsAbort();dqnTrial={start:now,action};decision('DQN · '+p.name+' · '+(model.steps<DQN_WARMUP?'exploración inicial':'evaluación'));
}
loop('DQN 11.0',10000,dqnTick);
loop('IA adaptativa',10000,()=>{
 if(towerGoalActive()||dqn.enabled){aiTrial=null;obsAbort();return;}
 if(blocked()||shadowChallenge()||remotePolicy?.until>Date.now()){aiTrial=null;obsAbort();return;}profile();const now=aiSnapshot();
 if(!aiTrial||aiTrial.stage!==stage||aiTrial.resets!==now.resets||aiTrial.prestige!==now.prestige||now.earned<aiTrial.earned||now.t-aiTrial.t>180000){obsAbort();aiTrial=now;if(!manualAssisted())evoId=obsSelect(stage).id;else evoId=activePolicy().id;aiArm=Math.min(evoId,2);decision('IA · '+stage+': '+activePolicy().name+' (evaluación)');return;}
 if(now.t-aiTrial.t<120000)return;
 const growth=Math.log(now.cps/aiTrial.cps), achievements=Math.max(0,now.won-aiTrial.won);
 const reward=0.25*Math.max(-2,Math.min(2,growth))+1.5*Math.min(8,achievements);
 if(manualAssisted()){const target=manualState||cookieManualState;if(target){target.history.push({t:now.t,cps:now.cps,reward,id:activePolicy().id,achievements,assisted:true});target.history=target.history.slice(-250);try{if(manualState)manualSave();else cookieManualSave();}catch{}}aiTrial=now;obsAbort();return;}
 const rows=aiRows(stage), ep=activePolicy();ep.n++;ep.mean+=(reward-ep.mean)/ep.n;if(evoId<3){const r=rows[evoId];r.n++;r.mean+=(reward-r.mean)/r.n;aiSave();}evo.history.push({t:now.t,stage,id:evoId,name:ep.name,reward,growth,achievements,policy:{h:ep.h,achievement:ep.achievement,wait:ep.wait}});evo.history=evo.history.slice(-2000);reviewObserve(stage,ep,reward);rngSave();
 aiRecord({t:now.t,stage,arm:evoId,name:ep.name,reward,growth,achievements,seconds:(now.t-aiTrial.t)/1000,cps:now.cps});
 decision('IA · '+ep.name+': puntuación '+reward.toFixed(2)+'; logros +'+achievements);obsComplete(stage,ep,reward);
 evoId=obsSelect(stage).id;aiArm=Math.min(evoId,2);aiTrial=now;decision('IA · nueva estrategia: '+activePolicy().name);
});


// 9.0: bounded strategic program, persistent versions, review based on active time.
const REVIEW_MS=1800000, reviewKey='cb9-review-v1';
let review={version:0,cycles:0,simulations:0,accepted:0,rejected:0,reverted:0,elapsed:0,turn:0,champions:{},rollback:{},history:[]};
try{const saved=JSON.parse(localStorage.getItem(reviewKey)||'null');if(saved&&Array.isArray(saved.history)&&saved.champions&&saved.rollback)Object.assign(review,saved);}catch{}
let reviewClock=Date.now();
const saveReview=()=>{try{localStorage.setItem(reviewKey,JSON.stringify(review));}catch{log('Revisión: memoria no guardada');}};
function reviewEvent(message){review.history.push({t:Date.now(),stage,version:review.version,message});review.history=review.history.slice(-300);saveReview();decision('Autoevolución: '+message);}
function validPolicy(p){return p&&Number.isFinite(p.h)&&p.h>=.25&&p.h<=3&&Number.isFinite(p.achievement)&&p.achievement>=.05&&p.achievement<=.65&&Number.isFinite(p.wait)&&p.wait>=15&&p.wait<=180;}
// Pure, approximate building-only model. No buys, saves, or mutations of Game.
function modelSnapshot(){return {cash:Math.max(0,budget()),rate:Math.max(.01,G.unbuffedCps||effective()),items:G.ObjectsById.map(b=>({price:Number(b.getPrice()),delta:Number(b.storedCps||b.baseCps||0)*(G.globalCpsMult||1)})).filter(b=>Number.isFinite(b.price)&&b.price>0&&Number.isFinite(b.delta)&&b.delta>0)};}
function modelScore(p,s,horizon){let cash=s.cash,rate=s.rate,t=0;const items=s.items.map(x=>({...x})), r=Number(G.priceIncrease)||1.15;for(let i=0;i<40&&t<horizon;i++){let best=null,score=0;for(const b of items)for(const qty of [100]){const price=b.price*(r===1?qty:(Math.pow(r,qty)-1)/(r-1))+qty-1,delta=b.delta*qty;const wait=Math.max(0,price-cash)/rate;if(wait>p.wait||t+wait>=horizon)continue;const value=delta*Math.max(0,Math.min(horizon-t,p.h*horizon)-wait)-price;if(value>score){score=value;best={b,wait,qty,price,delta};}}if(!best)break;const dt=Math.max(2,best.wait);if(t+dt>horizon)break;cash+=rate*dt-best.price;t+=dt;rate+=best.delta;best.b.price*=Math.pow(r,best.qty);}return cash+rate*(horizon-t);}
function reviewObserve(st,p,reward){const rb=review.rollback[st];if(!rb||p.id!==rb.current)return;rb.n++;rb.sum+=reward;if(rb.n>=5){if(rb.sum/rb.n<rb.baseline-.20){review.champions[st]=rb.previous;review.reverted++;review.version++;delete review.rollback[st];reviewEvent('Reversión: rendimiento observado inferior al anterior');}else{delete review.rollback[st];saveReview();}}}
function strategicReview(){profile();refreshAscPlan(true);if(manualAssisted()){review.elapsed=0;obsCompare();saveReview();decision('Revisión asistida: simulación sin modificar puntuaciones limpias');return;}ascMem.reviewed++;ascSave();const pop=population(stage), rows=pop.rows.filter(validPolicy), measured=rows.filter(p=>p.n>=3).sort((a,b)=>b.mean-a.mean);review.cycles++;review.elapsed=0;
 const incumbent=rows.find(p=>p.id===review.champions[stage])||measured[0]||rows[0];if(!incumbent){reviewEvent('Sin política válida');return;}
 if(review.champions[stage]==null)review.champions[stage]=incumbent.id;
 const challenger=measured.find(p=>p.id!==incumbent.id&&p.mean>incumbent.mean+.10&&incumbent.n>=3);
 if(challenger&&!review.rollback[stage]){review.champions[stage]=challenger.id;review.rollback[stage]={current:challenger.id,previous:incumbent.id,baseline:incumbent.mean,n:0,sum:0};review.version++;review.accepted++;reviewEvent('Política '+challenger.name+' adoptada provisionalmente; se validará con cinco pruebas');}else{review.rejected++;reviewEvent('Sin mejora observada suficiente para sustituir la política actual');}
 const base=rows.find(p=>p.id===review.champions[stage])||incumbent, snap=modelSnapshot(), horizon=Math.max(120,Math.min(3600,profile().horizon*60));
 const baseline=modelScore(base,snap,horizon);review.simulations++;let best=null,bestScore=baseline;
 for(const h of [.5,.75,1,1.5,2,3])for(const wait of [15,30,60,90,120,180]){const candidate={h,wait,achievement:base.achievement};if(rows.some(p=>Math.abs(p.h-h)<.001&&Math.abs(p.wait-wait)<.001&&p.achievement===candidate.achievement))continue;const score=modelScore(candidate,snap,horizon);review.simulations++;if(score>bestScore*1.005){bestScore=score;best=candidate;}}
 if(best){if(pop.rows.length>=10){const protectedIds=new Set([0,1,2,evoId,review.champions[stage],review.rollback[stage]?.previous]);const worst=pop.rows.filter(p=>!protectedIds.has(p.id)&&p.n>=3).sort((a,b)=>a.mean-b.mean)[0];if(worst)pop.rows=pop.rows.filter(p=>p!==worst);}
 if(pop.rows.length<10){const id=pop.next++;pop.rows.push({...best,id,name:'Revisión '+id,n:0,mean:0});pop.generation++;reviewEvent('Nueva candidata '+id+'; mejora simulada '+((bestScore/baseline-1)*100).toFixed(2)+'%, pendiente de pruebas reales');}}
 rngSave();saveReview();}
loop('Revisión estratégica 9',1000,()=>{const now=Date.now(),dt=now-reviewClock;reviewClock=now;if(towerGoalActive()||blocked()||shadowChallenge()||dt<0||dt>5000)return;review.elapsed+=dt;if(review.elapsed>=REVIEW_MS)strategicReview();});
loop('Memoria revisión',60000,saveReview);

loop('Guardado',60000,()=>{rngSave();if(c.save)G.WriteSave();});
const host=document.createElement('div');document.body.append(host);const root=host.attachShadow({mode:'open'});root.innerHTML=`<style>:host{position:fixed;right:16px;top:65px;z-index:2147483647;font:13px system-ui;color:#e8e7f2}*{box-sizing:border-box}main{width:min(365px,90vw);background:#171923;border:1px solid #36384b;border-radius:16px;box-shadow:0 16px 60px #0009;overflow:hidden}header{padding:16px;background:#222438;display:flex;align-items:center;gap:8px}strong{font-size:17px;flex:1}button{background:#34354c;color:#eee;border:0;border-radius:8px;padding:8px;cursor:pointer}button:hover{background:#51536d}section{max-height:65vh;overflow:auto;padding:12px}details{background:#202230;border-radius:10px;margin:8px 0;padding:10px}summary{cursor:pointer;font-weight:650;color:#c4b5fd}label{display:flex;justify-content:space-between;align-items:center;gap:8px;margin:10px 0}input[type=checkbox]{appearance:none;width:34px;height:19px;border-radius:20px;background:#505166;position:relative;cursor:pointer}input[type=checkbox]:checked{background:#55b995}input[type=checkbox]:before{content:'';position:absolute;width:13px;height:13px;top:3px;left:3px;background:white;border-radius:50%}input:checked:before{left:18px}input[type=range]{width:115px;accent-color:#a78bfa}select{background:#34354c;color:white;border:0;padding:5px;border-radius:5px}small{color:#a5a8ba}#stats{padding:10px;background:#292b3d;border-radius:9px;line-height:1.7}footer{padding:10px;display:flex;gap:8px}pre{white-space:pre-wrap;font:11px monospace;color:#a5a8ba}</style><main><header><strong>🍪 CookieBot Ultimate 2.2</strong><button id="pause">Pausar</button><button id="fold">−</button></header><section id="body"><div id="stats"></div><div id="controls"></div><details id="aiDetails"><summary>🧠 Aprendizaje de la IA</summary><div id="aiStatus" style="margin:10px 0;line-height:1.6"></div><label>Etapa <select id="aiFilter"><option value="auto">Actual</option><option>Inicio</option><option>Desarrollo</option><option>Avanzada</option><option>Endgame</option></select></label><div id="aiScores"></div><details open><summary>Evolución y RNG</summary><pre id="evoStats" style="max-height:260px;overflow:auto"></pre></details><div id="aiGraph" style="margin:10px 0"></div><small>Recompensa de cada evaluación (no es un porcentaje de inteligencia).</small><pre id="aiHistory" style="max-height:160px;overflow:auto"></pre><button id="aiExport">Exportar aprendizaje</button></details><details id="reviewDetails"><summary>Autoactualización estratégica</summary><pre id="reviewStatus"></pre><pre id="reviewLog" style="max-height:180px;overflow:auto"></pre><button id="reviewExport">Exportar revisión</button></details><div id="decisionBox" style="margin:10px 0;padding:10px;background:#242638;border-radius:9px;border-left:3px solid #a78bfa"><strong style="font-size:13px">Última decisión</strong><p id="latest" style="margin:6px 0;line-height:1.5"></p><details open><summary>Historial importante</summary><pre id="decisions" style="max-height:190px;overflow:auto"></pre></details></div><details id="cbTechnical"><summary>Registro técnico</summary><pre id="logs"></pre></details></section><footer><button id="reset">Detener bot</button><button id="close">Cerrar bot</button></footer></main>`;
const $=id=>root.getElementById(id);const groups=[['Estrategia adaptativa',[['autoStrategy','Adaptar estrategia automáticamente'],['smartBank','Reserva dinámica para Lucky'],['firstPrestige','Primer prestigio objetivo',1,1000],['relativePrestige','Aumento de prestigio objetivo %',1,100],['maxFail','Riesgo máximo de fallo %',0,100],['horizon','Horizonte (min)',5,180],['combo','Priorizar combos de magia'],['comboMin','Multiplicador CPS mínimo',2,30],['comboSeconds','Segundos restantes mínimos',3,30],['comboBoost','Clics rápidos durante combos'],['comboGod','Godzamok: vender edificios'],['comboSell','Máximo edificios vendidos',1,100],['comboLoss','Pérdida CPS estimada máxima %',1,5],['adaptive','Prestigio relativo y duración mínima'],['ascMinutes','Duración mínima run (min)',5,720]]],['Producción',[['click','Clic automático'],['rate','Clics / segundo',1,50],['golden','Doradas y renos'],['build','Edificios'],['upgrade','Mejoras'],['reserve','Reserva de galletas %',0,90]]],['Recursos',[['lumps','Terrones maduros'],['wrinklers','Wrinklers normales'],['wrinkle','Espera equivalente (min)',1,120],['level','Subir edificios de nivel'],['levelReserve','Reserva de terrones',0,100],['lumpRefills','Recargas inteligentes con terrones'],['refillReserve','Reserva mínima para recargas',0,1000]]],['Prestigio',[['ascend','Ascender automáticamente'],['heaven','Prestigio mínimo',1,10000],['prestige','Comprar mejoras celestiales'],['reincarnate','Reencarnar automáticamente']]],['Eventos',[['santa','Mejorar Santa'],['dragon','Dragón (niveles iniciales)'],['season','Cambiar temporada'],['seasonName','Temporada',['christmas','halloween','valentines','easter','fools']]]],['Jardín',[['garden','Plantar semilla elegida'],['harvest','Cosechar plantas maduras'],['plant','ID de semilla',0,33],['soil','ID de suelo',0,4]]],['Mercado',[['stock','Comprar barato / vender caro'],['stockLow','Precio de compra',1,50],['stockHigh','Precio de venta',51,200]]],['Magia y panteón',[['spell','Hechizo Hand of Fate'],['magic','Magia mínima %',20,100],['pantheon','Colocar dios'],['god','ID de dios',0,10],['slot','Ranura (0–2)',0,2]]],['Sistema',[['save','Guardado automático']]]];
$('controls').textContent='Piloto automático: todas las decisiones se toman sin configuración manual.';
function renderAI(){
 const d=$('aiDetails');if(!d.open)return;
 const st=$('aiFilter').value==='auto'?stage:$('aiFilter').value;
 const pop=population(st);$('evoStats').textContent=`Generación ${pop.generation} · ${pop.rows.length} políticas\n`+pop.rows.map(p=>`${p.name}: ${p.n} pruebas · ${p.n?p.mean.toFixed(3):"sin datos"} · horizonte ×${p.h.toFixed(2)} · logros ${Math.round(p.achievement*100)}% · espera ${Math.round(p.wait)}s`).join("\n")+"\n\nRNG observado (no predicción):\n"+Object.entries(evo.rng).sort((a,b)=>b[1].n-a[1].n).slice(0,15).map(([k,v])=>`${k}: ${v.n} eventos`).join("\n");const rows=aiRows(st), total=evo.history.length;
 const elapsed=aiTrial?Math.min(120,Math.max(0,Math.floor((Date.now()-aiTrial.t)/1000))):0;
 $('aiStatus').textContent=`${running?'Aprendiendo':'En pausa'} · ${stage} · ${activePolicy().name} · ${elapsed}/120 s de evaluación · ${total} evaluaciones acumuladas`;
 const scores=$('aiScores');scores.replaceChildren();
 rows.forEach((r,i)=>{const line=document.createElement('div');line.style.cssText='margin:10px 0;line-height:1.5';line.textContent=aiPolicies[i].name+' · '+r.n+' pruebas · '+(r.n?r.mean.toFixed(3):'sin datos');const bar=document.createElement('div');bar.style.cssText='height:7px;background:#38394d;border-radius:6px;overflow:hidden';const fill=document.createElement('div');fill.style.cssText='height:100%;background:#a78bfa;width:'+ (r.n?Math.min(100,Math.max(0,(r.mean+2)/6*100)):0)+'%';bar.append(fill);line.append(bar);scores.append(line);});
 const entries=aiHistory.filter(x=>x.stage===st);const recent=entries.slice(-60);const graph=$('aiGraph');graph.replaceChildren();
 if(recent.length){const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 300 100');svg.style.width='100%';const axis=document.createElementNS(ns,'line');for(const [k,v] of Object.entries({x1:5,x2:295,y1:65,y2:65,stroke:'#60647b'}))axis.setAttribute(k,v);svg.append(axis);const path=document.createElementNS(ns,'polyline');path.setAttribute('points',recent.map((x,i)=>`${5+290*i/Math.max(1,recent.length-1)},${95-(Math.max(-2,Math.min(4,x.reward))+2)*15}`).join(' '));path.setAttribute('fill','none');path.setAttribute('stroke','#a78bfa');path.setAttribute('stroke-width','2');svg.append(path);graph.append(svg);}else graph.textContent='Todavía no hay evaluaciones registradas en esta etapa.';
 $('aiHistory').textContent=entries.slice(-20).reverse().map(x=>new Date(x.t).toLocaleString()+' · '+(x.name||aiPolicies[x.arm]?.name||'?')+' · '+x.reward.toFixed(2)+' · logros +'+x.achievements).join('\n');
}
function renderReview(){const remaining=Math.max(0,Math.ceil((REVIEW_MS-review.elapsed)/1000));$('reviewStatus').textContent=`Próxima revisión: ${Math.floor(remaining/60)}:${String(remaining%60).padStart(2,'0')}\nVersión estratégica: 9.5.${review.version}\nRevisiones: ${review.cycles} · Simulaciones: ${review.simulations}\nAceptadas: ${review.accepted} · Sin mejora: ${review.rejected} · Reversiones: ${review.reverted}\nPolítica activa: ${activePolicy().name}`;$('reviewLog').textContent=review.history.slice(-15).reverse().map(x=>new Date(x.t).toLocaleString()+' · '+x.message).join('\n');}timers.push(setInterval(()=>safe("Panel revisión",renderReview),1000));renderReview();$('reviewExport').onclick=()=>{const url=URL.createObjectURL(new Blob([JSON.stringify({review,evolution:evo},null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='CookieBot-revision.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
$('aiDetails').addEventListener('toggle',renderAI);$('aiFilter').onchange=renderAI;timers.push(setInterval(()=>safe("Panel IA",renderAI),2000));
$('aiExport').onclick=()=>{const url=URL.createObjectURL(new Blob([JSON.stringify({memory:aiMemory,history:aiHistory,evolution:evo,review},null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='CookieBot-aprendizaje.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};

// Celestial panel uses textContent for all game-derived strings.
const ascPanel=document.createElement('details');ascPanel.id='cbCelestial';ascPanel.innerHTML='<summary>Ascensiones · control de pepitas</summary><label>Modo <select id="cbAscMode"><option value="manual">Acumular · solo manual</option><option value="auto">Automático conservador</option><option value="complete">FULL · Logros y árbol celestial</option></select></label><label>Pepitas objetivo (0 = auto)<input id="cbAscTarget" type="number" min="0" step="1" style="width:95px"></label><label>Minutos mínimos<input id="cbAscMinimum" type="number" min="5" max="720" step="1" style="width:65px"></label><small>El modo manual conserva las compras celestiales y la reencarnación cuando asciendes tú.</small><pre id="cbAscStatus" style="max-height:280px;overflow:auto"></pre><details><summary>Rutas simuladas</summary><pre id="cbAscRoutes" style="max-height:220px;overflow:auto"></pre></details><details><summary>Ranuras permanentes</summary><pre id="cbAscSlots"></pre></details><details><summary>Aprendizaje entre ascensiones</summary><pre id="cbAscHistory" style="max-height:220px;overflow:auto"></pre></details><button id="cbAscExport">Exportar ascensiones</button>';
$('body').insertBefore(ascPanel,$('decisionBox'));
$('cbAscMode').value=ascControl.mode;$('cbAscTarget').value=ascControl.target;$('cbAscMinimum').value=ascControl.minimum;
$('cbAscMode').onchange=()=>{ascControl.mode=$('cbAscMode').value;ascCache=null;saveAscControl();};$('cbAscTarget').onchange=()=>{const n=Number($('cbAscTarget').value);if(Number.isSafeInteger(n)&&n>=0)ascControl.target=n;$('cbAscTarget').value=ascControl.target;saveAscControl();};$('cbAscMinimum').onchange=()=>{const n=Number($('cbAscMinimum').value);if(Number.isFinite(n)&&n>=5&&n<=720)ascControl.minimum=n;$('cbAscMinimum').value=ascControl.minimum;saveAscControl();};
function renderAsc(){const p=ascCache, budget=ascNum(G.heavenlyChips)+(G.OnAscend?0:ascNum(G.ascendMeterLevel));$('cbAscStatus').textContent=ascStatus+(completionMode()?'\nModo FULL · producción estimada '+ascFmt(completionForecast.rate)+'/s\nPepitas extra estimadas en 5 min: '+ascFmt(completionForecast.extra)+'\nPróxima mejora pendiente: '+(completionForecast.next||'—')+'\nÁrbol: '+Object.values(G.UpgradesById).filter(u=>u.pool==='prestige'&&u.bought).length+'/'+Object.values(G.UpgradesById).filter(u=>u.pool==='prestige').length:'')+'\nChips actuales: '+ascFmt(G.heavenlyChips)+'\nPresupuesto si asciende: '+ascFmt(budget)+'\nCoste ruta elegida: '+ascFmt(p?.chosen.cost||0)+'\nReserva prevista tras compras: '+ascFmt(Math.max(0,budget-(p?.chosen.cost||0)))+'\nRutas evaluadas: '+ascFmt(ascMem.simulations)+'\nFactor recuperación: '+recoveryBias().toFixed(2)+'\n'+(p?.chosen.route.length?p.chosen.route.map((x,i)=>(i+1)+'. '+x.name+' · '+ascFmt(x.cost)).join('\n'):'Sin compra prevista');
 $('cbAscRoutes').textContent=p?[...p.plans,p.expanded].map((r,i)=>['100% presupuesto','75% presupuesto','50% presupuesto','150% presupuesto (futura)'][i]+': '+ascFmt(r.cost)+' HC · utilidad '+r.score.toFixed(2)+'\n'+r.route.map(x=>x.name).join(' → ')).join('\n\n'):'Pendiente de planificación';
 $('cbAscSlots').textContent=slotNames.map((n,i)=>n+': '+(!ascHas(n)?'Bloqueada':G.UpgradesById[G.permanentUpgrades?.[i]]?.name||'Vacía')).join('\n');
 const pending=ascMem.pending;$('cbAscHistory').textContent=(pending?'Seguimiento activo: '+ascFmt(pending.active/60000)+' min; objetivo '+ascFmt(pending.beforeCps)+' CPS\n':'')+'Ascensiones registradas: '+ascMem.history.length+'\n'+ascMem.history.slice(-10).reverse().map(h=>new Date(h.t).toLocaleString()+' · '+(h.recovered?'Recuperada':'Interrumpida')+' · '+ascFmt(h.minutes)+' min activos · '+ascFmt(h.earned)+' prestigio · '+h.bought.length+' mejoras').join('\n');}
loop('Panel celestial',2000,renderAsc);renderAsc();$('cbAscExport').onclick=()=>{ascSave();const u=URL.createObjectURL(new Blob([JSON.stringify({version:'9.4',memory:ascMem},null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=u;a.download='CookieBot-ascensiones.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);};

const shadowPanel=document.createElement('details');shadowPanel.id='cbShadow';shadowPanel.innerHTML='<summary>Logros turbios · oportunidades 9.5</summary><pre id="cbShadowStatus"></pre><label>Desafío <select id="cbShadowGoal"><option value="auto">Automático</option><option value="never">True Neverclick</option><option value="speed">Speed baking</option><option value="hardcore">Hardcore (normal)</option><option value="normal">Sin desafío</option></select></label><label>Ascensiones rápidas (desactivadas para proteger pepitas) <input id="cbShadowRapid" type="checkbox" disabled></label><pre id="cbShadowList" style="max-height:350px;overflow:auto"></pre><details><summary>Últimas oportunidades</summary><pre id="cbShadowEvents"></pre></details><button id="cbShadowCopy">Copiar informe</button>';
$('body').insertBefore(shadowPanel,$('decisionBox'));
$('cbShadowGoal').value=shadowMem.goal;$('cbShadowGoal').onchange=()=>{shadowMem.goal=$('cbShadowGoal').value;aiTrial=null;shadowSave();};$('cbShadowRapid').checked=false;$('cbShadowRapid').onchange=()=>{shadowMem.rapid=$('cbShadowRapid').checked;shadowSave();};
function shadowRows(){const notes={'Seven horseshoes':'Recogida de doradas · '+(G.goldenClicks||0)+'/27777 (contador del juego)','Endless cycle':'Ascensiones · '+(G.resets||0)+'/1000','Just plain lucky':'Evento pasivo aleatorio','Last Chance to See':'Vigilancia y recogida de arrugador brillante','All-natural cane sugar':'Recogida de terrón dorado maduro','Four-leaf cookie':'Vigilancia de doradas simultáneas; intento condicionado','So much to do so much to see':'Antigüedad real de la partida','True Neverclick':'Desafío sin clics; requiere partida inicial o Born again','Speed baking I':'Desafío de velocidad; partida inicial o Born again','Speed baking II':'Desafío de velocidad; partida inicial o Born again','Speed baking III':'Desafío de velocidad; partida inicial o Born again','God complex':'Cambio temporal de nombre si la API está disponible','Third-party':'Requiere reconocimiento de add-on por el juego; no forzado','Cheated cookies taste awful':'Excluido: requiere trampas','Gaseous assets':'Seguimiento de beneficio; mercado especulativo desactivado','In her likeness':'Pendiente: personalización nativa del clon','When the cookies ascend just right':'Actúa si se observa el total exacto; no garantiza alcanzarlo'};return allAchievements().filter(a=>a.pool==='shadow').map(a=>({name:a.name,won:!!a.won,note:notes[a.name]||'Sin estrategia específica'}));}
function renderShadow(){const rows=shadowRows();$('cbShadowStatus').textContent=rows.filter(a=>a.won).length+'/'+rows.length+' conseguidos\n'+shadowStatus+(!shadowEligible()?'\nPara desafíos: selecciona Born again en una ascensión.':'');$('cbShadowList').textContent=rows.map(a=>(a.won?'✓ ':'· ')+a.name+'\n  '+a.note).join('\n');$('cbShadowEvents').textContent=shadowMem.events.slice(-15).reverse().map(e=>new Date(e.t).toLocaleString()+' · '+e.message).join('\n')||'Sin eventos detectados';}
loop('Panel logros turbios',2000,renderShadow);renderShadow();$('cbShadowCopy').onclick=async()=>{try{await navigator.clipboard.writeText(JSON.stringify({version:'9.5',goal:shadowGoal(),rows:shadowRows(),events:shadowMem.events},null,2));$('cbShadowCopy').textContent='Informe copiado';}catch(e){window.CBDiagnostics?.record('Copiar logros turbios',e);$('cbShadowCopy').textContent='No se pudo copiar';}};


const obsPanel=document.createElement('details');obsPanel.id='cbObservatory';
obsPanel.innerHTML='<summary>📊 Observatorio · 9.7</summary><p>Predicción a producción constante, sin compras ni azar.</p><label>Objetivo de galletas en banco <input id="cbObsTarget" type="number" min="1" step="any" style="width:115px" placeholder="Automático"></label><pre id="cbObsForecast"></pre><div id="cbObsGraph"></div><details><summary>Simulación de políticas</summary><button id="cbObsSim">Comparar estrategias</button><pre id="cbObsSimText"></pre><small>Modelo aproximado de edificios; no ejecuta compras. No incluye mejoras, logros ni eventos aleatorios.</small></details><details><summary>Pruebas A/B reales</summary><label>Comparaciones por pares <input id="cbObsAB" type="checkbox"></label><pre id="cbObsABText"></pre><small>Orden aleatorio, misma etapa, dos ventanas consecutivas. Las diferencias no prueban causalidad.</small></details><details><summary>Autodiagnóstico por módulo</summary><pre id="cbObsHealth"></pre><small>Tras tres fallos consecutivos, pausa solo el módulo; prueba de recuperación automática con espera creciente.</small></details><details><summary>Novedades de la versión</summary><p>9.7: previsiones, gráfico de CPS base, comparación simulada, pares A/B, detección de estancamiento, aislamiento temporal de errores y mascota reactiva. El gestor 10.0 sigue requiriendo instalación autorizada.</p><p>11.1: grimorio adaptativo, patrón de jardín corregido y niveles por rentabilidad.</p><p>11.0.2: aportaciones manuales repetibles y objetivo de grimorio nivel 2, con registro separado.</p><p>11.0.1: ahorro temporal para la primera torre de magos; reanudación automática y evaluación DQN separada.</p><p>11.0: DQN local, replay de experiencias y memorias independientes natural/asistida.</p><p>10.3: panel por pestañas, indicadores en vivo y acceso rápido a conexión y actualizaciones.</p><p>10.2.3: reserva por fase y compras pequeñas sin bloquear la producción.</p><p>10.2.2: corrige la consulta de capacidad de bolsa y registra motivos de espera.</p><p>10.2.1: Panteón con interfaz y consumo nativo de intercambios.</p><p>10.2: jardín con reserva de plantación, bolsa prudente, panteón adaptable y grimorio coordinado.</p><p>10.1.2: registro local de diez terrones de prueba y separación del aprendizaje asistido.</p><p>10.1.1: conectar y desconectar Live Sync y Remote Control con un botón.</p><p>10.1: órdenes de juego estructuradas y autorizadas, sin ejecución remota de código.</p><p>10.0: sincronización voluntaria de estadísticas a un repositorio privado mediante puente local.</p><p>9.7.3: acceso a una conversación de ChatGPT mediante ventana independiente.</p><p>9.7.2: imagen realista generada integrada en la mascota.</p><p>9.7.1: mascota con textura, mensajes por logro normal o turbio y botón de prueba.</p><p>9.6.1: compatibilidad del catálogo de mejoras con listas y objetos.</p><button id="cbObsExport">Exportar observatorio</button></details>';
$('body').prepend(obsPanel);
$('cbObsTarget').value=obs.target>0?obs.target:'';
$('cbObsTarget').onchange=e=>{const n=Number(e.target.value);obs.target=Number.isFinite(n)&&n>0?n:0;obsSave();};
$('cbObsAB').checked=obs.ab!==false;$('cbObsAB').onchange=e=>{obs.ab=e.target.checked;obsAbort();aiTrial=null;obsSave();};
$('cbObsSim').onclick=()=>safe('Simulación manual',()=>{obsCompare();obsRender();});
$('cbObsExport').onclick=()=>safe('Exportar observatorio',()=>{const u=URL.createObjectURL(new Blob([JSON.stringify({version:'9.7',...obs,simulation:obsSimulation,health:[...moduleHealth]},null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=u;a.download='CookieBot-observatorio.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);});
function obsRender(){
 if(!obsPanel.open)return;
 const cash=Math.max(0,Number(G.cookies)||0),rate=Math.max(0,Number(G.unbuffedCps??G.cookiesPs)||0),target=obs.target>0?obs.target:Math.max(100,Math.pow(10,Math.floor(Math.log10(Math.max(1,cash)))+1));const eta=obsForecast(cash,rate,target);
 $('cbObsForecast').textContent='Banco: '+ascFmt(cash)+' / '+ascFmt(target)+'\nCPS base: '+ascFmt(rate)+'\nTiempo estimado: '+(eta===null||!Number.isFinite(eta)?'No estimable':eta===0?'Objetivo alcanzado':ascFmt(eta/60)+' min')+'\nEstancamientos detectados: '+obs.stalls.length+(obsReplan?' · nueva comparación pendiente':'');
 const data=obs.samples.filter(p=>p.stage===stage&&p.resets===(G.resets||0)&&p.prestige===(G.prestige||0)).slice(-60);
 const graph=$('cbObsGraph');graph.replaceChildren();const label=document.createElement('small');label.textContent=data.length<2?'El gráfico necesita dos muestras de un minuto.':'CPS base · últimas '+data.length+' muestras activas (escala lineal)';graph.append(label);
 if(data.length>=2){const max=Math.max(1,...data.map(p=>p.cps));const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 280 96');svg.setAttribute('width','100%');svg.setAttribute('role','img');svg.setAttribute('aria-label','Gráfico de CPS base');const line=document.createElementNS(svg.namespaceURI,'polyline');line.setAttribute('points',data.map((p,i)=>(i*280/(data.length-1))+','+(90-80*p.cps/max)).join(' '));line.setAttribute('fill','none');line.setAttribute('stroke','#a78bfa');line.setAttribute('stroke-width','2');svg.append(line);graph.append(svg);}
 $('cbObsSimText').textContent=obsSimulation.length?(new Date(obsSimulationAt).toLocaleTimeString()+' · saldo final estimado\n'+obsSimulation.map(x=>x.name+': '+ascFmt(x.score)).join('\n')):'Pulsa Comparar estrategias para simular sin comprar.';
 const groups=new Map();for(const p of obs.pairs.filter(p=>p.stage===stage)){const key=p.a+'|'+p.b;const g=groups.get(key)||{a:p.aName,b:p.bName,n:0,sum:0};g.n++;g.sum+=p.difference;groups.set(key,g);}
 $('cbObsABText').textContent='Pares completos: '+obs.pairs.length+(obsPair?' · ventana '+(obsPair.index+1)+'/2':'')+'\n'+([...groups.values()].map(g=>g.a+' / '+g.b+' · n='+g.n+' · B−A '+(g.sum/g.n).toFixed(3)+(g.n<5?' (muestra pequeña)':'')).join('\n')||'Sin pares completos en esta etapa.');
 $('cbObsHealth').textContent=[...moduleHealth].map(([name,r])=>name+' · '+r.total+' fallos · '+(r.until>Date.now()?'en pausa '+Math.ceil((r.until-Date.now())/1000)+' s':r.streak?'pendiente de recuperación':'recuperado')+(r.message?'\n'+r.message:'')).join('\n')||'Sin fallos desde el arranque.';
}
timers.push(setInterval(()=>safe('Panel observatorio',obsRender),5000));

// Copy/paste updates: data only, no eval or executable source.
const towerGoalPanel=document.createElement('details');towerGoalPanel.id='cbTowerGoal';towerGoalPanel.open=towerGoalActive();
towerGoalPanel.innerHTML='<summary>Objetivo temporal · torre de magos</summary><pre id="cbTowerGoalStatus"></pre><button id="cbTowerCancel" type="button">Cancelar ahorro y continuar</button><small>La configuración original se conserva; la evaluación de IA se suspende durante el objetivo.</small>';
$('body').append(towerGoalPanel);
function towerGoalRender(){const d=towerGoalSnapshot();$('cbTowerGoalStatus').textContent=d.active?'Ahorrando para la primera torre\nSaldo: '+ascFmt(d.cash)+' / '+ascFmt(d.price)+' galletas\n'+(d.price>0?Math.floor(100*Math.min(1,d.cash/d.price))+'%':'Precio pendiente')+'\nAl comprarla, volverá a la estrategia normal.':d.done?'Torre conseguida. Estrategia normal.':'Objetivo cancelado. Estrategia normal.';$('cbTowerCancel').disabled=!d.active;}
$('cbTowerCancel').onclick=()=>{if(towerGoalActive()){towerGoalFinish('cancelled');towerGoalRender();}};
towerGoalRender();timers.push(setInterval(()=>safe('Panel objetivo temporal',towerGoalRender),1000));
const completion2Panel=document.createElement('details');completion2Panel.id='cbCompletion2';completion2Panel.open=true;completion2Panel.innerHTML='<summary>Ultimate 2.0 · Completion Engine</summary><pre id="cbCompletion2Status" style="white-space:pre-wrap"></pre>';$('body').append(completion2Panel);
function completion2Render(){if(challenge2Active()){
 const p=challenge2Snapshot(),target=p.phase==='never'?1e6:1e9;
 $('cbCompletion2Status').textContent='RENACER · '+(running?'Activo':'Pausado')+'\n'+challenge2Label[p.phase]+'\n'+challenge2Names.map((n,i)=>([p.trueWon,p.neverWon,p.hardWon][i]?'✓ ':'· ')+n).join('\n')+'\nFabricadas: '+ascFmt(p.earned)+' / '+ascFmt(target)+'\nClics: '+ascFmt(p.clicks)+' · Mejoras: '+ascFmt(p.upgrades)+'\nCompras ×1 · ascensiones y mejoras bloqueadas'+(p.earned===0&&G.cookies<15?'\nEsperando doradas Lucky para el primer cursor.':'')+(G.buyMode===-1?'\nCambia la tienda a Comprar.':'')+(veilActive()?'\nVelo activo: se respetan sus protecciones.':'')+(!p.trueWon&&p.clicks>0?'\nTrue Neverclick no es alcanzable en esta ronda.':'')+(!p.hardWon&&p.upgrades>0?'\nHardcore no es alcanzable en esta ronda.':'');return;}
 const a=allAchievements(),u=Object.values(G.UpgradesById||{}).filter(x=>x?.pool==='prestige'),f=mini('Farm'),plants=Object.values(f?.plants||{}),g=completion2State.building;$('cbCompletion2Status').textContent=(completionMode()&&c.autoStrategy?'FULL activo':'Piloto normal')+'\nObjetivo: '+completion2State.objective+'\nLogros: '+a.filter(x=>x.won).length+'/'+a.length+' · Celestiales: '+u.filter(x=>x.bought).length+'/'+u.length+'\nSemillas: '+plants.filter(x=>x.unlocked).length+'/'+plants.length+'\n'+completion2State.seasonRows.map(x=>x.id+': '+(x.total-x.unlockedMissing)+'/'+x.total+(x.reindeerPending?' · renos':'')).join(' · ')+'\nJardín: '+gardenGoal+' · '+garden3Occupied+' casillas · '+(['inactivo','sin casillas','sin diseño','esperando combo','esperando hierbas','ahorrando semillas','plantación no confirmada','plantando','mutación lista','madurando'][garden3Status]||'—')+'\nTemporada: '+(['inactiva','no desbloqueada','esperando combo','ahorrando','activa','velo protegido','esperando','compra no confirmada'][season3Status]||'—')+' · coste '+ascFmt(season3Cost)+'\nBolsa: '+market3Brokers+' agentes · valor neto '+ascFmt(market3Equity)+' $\n'+(g?'Saldo: '+ascFmt(budget())+' / '+ascFmt(g.cost)+' · ×'+g.qty+' · ETA '+Math.ceil(g.eta)+' s\n':'')+(veilActive()?'Velo protegido · eventos de clic bloqueados\n':'')+ascStatus;}
timers.push(setInterval(()=>safe('Panel Completion 2.0',completion2Render),1000));
const dqnPanel=document.createElement('details');dqnPanel.id='cbDqn';dqnPanel.open=true;
dqnPanel.innerHTML='<summary>Deep Q-Network · 11.0</summary><p>Entrenamiento local experimental. La red selecciona una de tres políticas económicas; no decide ascensiones ni modifica las protecciones de los minijuegos.</p><label>Entrenar y usar DQN <input type="checkbox" id="cbDqnEnabled"></label><pre id="cbDqnStatus"></pre><pre id="cbDqnRewards"></pre><button type="button" id="cbDqnExport">Exportar memoria DQN</button>';
$('body').append(dqnPanel);
const dqnToggle=$('cbDqnEnabled');dqnToggle.checked=dqn.enabled;dqnToggle.disabled=!dqnStorageOK;
dqnToggle.onchange=()=>{dqn.enabled=dqnToggle.checked&&dqnStorageOK;dqnAbort();dqnSave();dqnRender();};
function dqnRender(){const d=dqnStatus();dqnToggle.checked=d.enabled;dqnToggle.disabled=!d.storageOK;$('cbDqnStatus').textContent=(d.enabled?'DQN activa':'Piloto clásico')+' · '+(d.assisted?'Memoria asistida':'Memoria natural')+'\n'+(d.steps<DQN_WARMUP?'Exploración inicial '+d.steps+'/'+DQN_WARMUP:'Entrenando con replay')+'\nExperiencias: '+d.steps+' · Replay: '+d.replay+'/'+DQN_CAP+'\nActualizaciones de red: '+d.updates+' · ε '+(d.epsilon*100).toFixed(1)+'%\nVentana: '+d.seconds+'/120 s · Acción: '+(d.action<0?'—':aiPolicies[d.action]?.name||'—')+'\nRecompensa: '+d.last.toFixed(3)+' · Media: '+d.mean.toFixed(3)+'\nPérdida Huber: '+d.loss.toFixed(4)+'\nNatural: '+d.naturalSteps+' · Asistida: '+d.assistedSteps;$('cbDqnRewards').textContent=['CPS (7%)','Producción (3%)','Prestigio potencial (25%)','Logros (40%)','Minijuegos (25%)'].map((n,i)=>n+': '+d.parts[i].toFixed(3)).join('\n');}
dqnRender();timers.push(setInterval(()=>safe('Panel DQN',dqnRender),1000));
$('cbDqnExport').onclick=()=>{const u=URL.createObjectURL(new Blob([JSON.stringify(dqn,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=u;a.download='CookieBot-DQN.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);};
const updateBox=document.createElement('details');updateBox.id='cbUpdates';
updateBox.innerHTML=`<summary>Gestor de políticas · 9.4</summary><p>Pega una política JSON. Se incorpora como candidata de aprendizaje; no sustituye automáticamente a la ganadora.</p><textarea id="cbUpdateText" rows="7" style="width:100%;background:#10121b;color:#eee;border:1px solid #51536d;border-radius:6px;padding:6px;resize:vertical" placeholder='{"schema":1,"stage":"Inicio","name":"Nueva estrategia","h":1.2,"achievement":0.2,"wait":60}'></textarea><button id="cbUpdateApply">Validar y añadir</button> <button id="cbUpdateUndo">Retirar última actualización</button><pre id="cbUpdateStatus" style="white-space:pre-wrap"></pre>`;
$('body').append(updateBox);
const updateStatus=$('cbUpdateStatus');
function updateMessage(msg){updateStatus.textContent=msg;}
function parseUpdate(raw){if(raw.length>4000)throw Error('Texto demasiado largo');const p=JSON.parse(raw);const keys=['schema','stage','name','h','achievement','wait'];if(!p||typeof p!=='object'||Array.isArray(p)||Object.keys(p).length!==keys.length||!keys.every(k=>Object.hasOwn(p,k)))throw Error('Formato JSON no válido');if(p.schema!==1||!['Inicio','Desarrollo','Avanzada','Endgame'].includes(p.stage)||typeof p.name!=='string'||!p.name.trim()||p.name.length>60||!validPolicy(p))throw Error('Etapa, nombre o parámetros fuera de los límites');return p;}
function updatePersist(){localStorage.setItem(evoKey,JSON.stringify(evo));}
$('cbUpdateApply').onclick=()=>{try{const p=parseUpdate($('cbUpdateText').value),pop=population(p.stage);if(pop.rows.length>=10)throw Error('Población llena; retira una actualización anterior o espera a la evolución');if(pop.rows.some(x=>x.h===p.h&&x.achievement===p.achievement&&x.wait===p.wait))throw Error('Ya existe una política con esos parámetros');const before=JSON.stringify(evo);const id=pop.next++;pop.rows.push({id,name:p.name.trim(),h:p.h,achievement:p.achievement,wait:p.wait,n:0,mean:0});(evo.updates||=[]).push({stage:p.stage,id,name:p.name.trim(),t:Date.now()});try{updatePersist();}catch(e){evo=JSON.parse(before);throw e;}decision('Actualización manual: candidata '+p.name+' · '+p.stage);updateMessage('Añadida y guardada: '+p.name+' · '+p.stage+'. Pendiente de evaluación.');}catch(e){updateMessage('No instalada: '+e.message);}};
$('cbUpdateUndo').onclick=()=>{try{const u=evo.updates?.at(-1);if(!u)throw Error('No hay actualizaciones manuales');const pop=population(u.stage);if(review.champions[u.stage]===u.id||review.rollback[u.stage]?.current===u.id||review.rollback[u.stage]?.previous===u.id)throw Error('Política protegida por la revisión estratégica');const before=JSON.stringify(evo);pop.rows=pop.rows.filter(x=>x.id!==u.id);evo.updates.pop();try{updatePersist();}catch(e){evo=JSON.parse(before);throw e;}if(stage===u.stage&&evoId===u.id){evoId=pop.rows[0].id;aiTrial=null;}decision('Actualización retirada: '+u.name);updateMessage('Retirada: '+u.name+'. Historial de pruebas conservado.');}catch(e){updateMessage('No retirada: '+e.message);}};
updateMessage(evo.updates?.length?'Última actualización: '+evo.updates.at(-1).name:'Sin actualizaciones manuales.');

$('pause').onclick=()=>{running=!running;dqnAbort();ascClock=Date.now();reviewClock=Date.now();obsClock=Date.now();obsAbort();saveReview();obsSave();aiTrial=null;$('pause').textContent=running?'Pausar':'Reanudar';};$('fold').onclick=()=>{$('body').hidden=!$('body').hidden;};$('reset').onclick=()=>{window.CookieBot.stop();};$('close').onclick=()=>window.CookieBot.stop();timers.push(setInterval(()=>{$('stats').textContent=`${running?'● Activo':'○ Pausado'} · ${stats.clicks.toLocaleString()} clics · ${stats.purchases} compras · ${stats.shimmers} eventos · ${strategy} · IA: ${activePolicy().name} (${population(stage).rows.reduce((n,r)=>n+r.n,0)} evaluaciones) · ${plan} · Logros: ${catalog.won}/${catalog.total} · Secretos: ${catalog.shadowWon}/${catalog.shadow} · Jardín: ${gardenGoal||'Pendiente'} · Objetivo: ${achievementTarget} · RNG: ${telemetry.events} eventos registrados · recompensa directa media ${Math.round(telemetry.rewards/Math.max(1,telemetry.events)).toLocaleString()}`;$('logs').textContent=logs.join('\n');$('latest').textContent=focus+' · '+(decisions[0]?.s||'Analizando partida');$('decisions').textContent=decisions.slice(0,40).map(d=>new Date(d.t).toLocaleString()+' · '+d.s).join('\n');},500));
// BEGIN LIVE PURE
const liveFields=(o,keys)=>Object.fromEntries(keys.split(' ').filter(k=>typeof o?.[k]==='boolean'||Number.isFinite(o?.[k])).map(k=>[k,o[k]]));
const liveRows=(o,keys,max=2000)=>Object.values(o||{}).filter(x=>x&&typeof x==='object').slice(0,max).map(x=>liveFields(x,keys));
const livePolicy=p=>p?liveFields(p,'id h achievement wait n mean'):null;
function liveGame(g){
 const game=liveFields(g,'cookies cookiesEarned cookiesReset cookiesPs unbuffedCps globalCpsMult computedMouseCps cookieClicks handmadeCookies goldenClicks goldenClicksLocal missedGoldenClicks resets prestige heavenlyChips heavenlyChipsSpent ascendMeterLevel ascensionMode OnAscend AscendTimer lumps lumpT lumpCurrentType lumpsTotal BuildingsOwned UpgradesOwned AchievementsOwned milkProgress dragonLevel santaLevel wrinklersPopped reindeerClicked seasonT pledges pledgeT researchT elderWrath heralds startDate fullDate');
 const building=liveRows(g.ObjectsById,'id amount bought free level totalCookies storedCps storedTotalCps baseCps price',100);
 const upgrades=Object.values(g.UpgradesById||g.Upgrades||{}).filter(x=>x&&Number.isInteger(x.id)).slice(0,2000).map(x=>({...liveFields(x,'id bought unlocked basePrice'),pool:['prestige','toggle','debug','cookie','tech'].includes(x.pool)?x.pool:'normal'}));
 const achievements=Object.values(g.AchievementsById||g.Achievements||{}).filter(x=>x&&Number.isInteger(x.id)).slice(0,2000).map(x=>({...liveFields(x,'id won'),pool:x.pool==='shadow'?'shadow':'normal'}));
 const mini=n=>g.Objects?.[n]?.minigame;
 const farm=mini('Farm'),bank=mini('Bank'),wizard=mini('Wizard tower'),temple=mini('Temple');
 return {game,buildings:building,upgrades,achievements,season:['christmas','easter','halloween','valentines','fools'].includes(g.season)?g.season:'normal',
  buffs:Object.values(g.buffs||{}).slice(0,100).map(x=>liveFields(x,'time maxTime multCpS multClick power')),
  wrinklers:liveRows(g.wrinklers,'id phase type sucked hp',100),
  permanentUpgrades:(Array.isArray(g.permanentUpgrades)?g.permanentUpgrades:[]).filter(Number.isFinite).slice(0,20),
  garden:farm?{...liveFields(farm,'soil nextStep stepT freeze plantsUnlocked'),plot:Array.isArray(farm.plot)?farm.plot.slice(0,10).map(row=>Array.isArray(row)?row.slice(0,10).map(tile=>Array.isArray(tile)?tile.slice(0,2).map(v=>Number.isFinite(v)?v:null):[]):[]):[],plants:liveRows(farm.plantsById,'id unlocked mature ageTick ageTickR',100)}:null,
  stock:bank?{...liveFields(bank,'profit brokers officeLevel tickT'),goods:liveRows(bank.goodsById,'id val stock stockMax mode dur d hidden',100)}:null,
  magic:wizard?liveFields(wizard,'magic magicM spellsCast spellsCastTotal'):null,
  pantheon:temple?{...liveFields(temple,'swaps swapT'),slots:(Array.isArray(temple.slot)?temple.slot:[]).filter(Number.isFinite).slice(0,3)}:null};
}
// END LIVE PURE
const livePanel=document.createElement('details');livePanel.id='cbLiveSync';
livePanel.innerHTML='<summary>🔒 Live Sync · 10.1</summary><p>Envía estadísticas de esta partida al repositorio privado cada 60 s aproximadamente. No envía el guardado bruto, nombres personalizados, mensajes, enlaces ni credenciales. GitHub conserva versiones anteriores.</p><label><input type="checkbox" id="cbLiveEnable"> Activar envío durante esta sesión</label><button type="button" id="cbLiveNow">Sincronizar ahora</button><pre id="cbLiveStatus" aria-live="polite">Desactivado. Inicia el puente en modo Live Sync.</pre>';
$('body').append(livePanel);
const liveEnable=livePanel.querySelector('#cbLiveEnable'),liveNow=livePanel.querySelector('#cbLiveNow'),liveStatus=livePanel.querySelector('#cbLiveStatus');
let liveBusy=false,liveLast=0,liveAbort=null,liveEpoch=0,liveConfirmedAt=0,liveConfirmedSession=null,liveError=false;

// BEGIN REMOTE PURE
const rcId=/^[0-9a-f]{32}$/;
const rcModules=['click','golden','build','upgrade','lumps','save','wrinklers','ascend','prestige','reincarnate','dragon','santa','season','garden','harvest','stock','spell','pantheon','level','combo','smartBank'];
function rcValid(q,session,now){
 if(!q||Object.keys(q).sort().join(',')!=='action,args,expiresAt,id,schema,session'||q.schema!==1||!rcId.test(q.id||'')||!rcId.test(session||'')||q.session!==session||!Number.isSafeInteger(q.expiresAt)||q.expiresAt<=now||q.expiresAt>now+600000||!Array.isArray(q.args))return false;
 const a=q.args, integer=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max;
 switch(q.action){
  case 'pause':case 'resume':case 'save':case 'ascend':case 'reincarnate':case 'auto_policy':return a.length===0;
  case 'module':return a.length===2&&rcModules.includes(a[0])&&typeof a[1]==='boolean';
  case 'policy':return a.length===2&&integer(a[0],0,1000000)&&integer(a[1],1,30);
  case 'buy_building':return a.length===2&&integer(a[0],0,99)&&[1,10,100].includes(a[1]);
  case 'buy_upgrade':return a.length===1&&integer(a[0],0,10000);
  case 'target':return a.length===1&&Number.isFinite(a[0])&&a[0]>=0&&a[0]<=1e300;
  default:return false;
 }
}
// END REMOTE PURE
const rcPanel=document.createElement('details');rcPanel.id='cbRemoteControl';rcPanel.innerHTML='<summary>🎮 Remote Control · 10.1</summary><p>Permite recibir órdenes concretas de juego mediante Live Sync. No admite código ni acciones del ordenador. Compras, ascensiones y cambios de módulos requieren confirmación aquí.</p><label><input type="checkbox" id="rcEnable"> Autorizar órdenes durante esta sesión</label><pre id="rcStatus" aria-live="polite">Desactivado</pre><div id="rcPending" hidden><button type="button" id="rcYes">Confirmar orden</button><button type="button" id="rcNo">Rechazar orden</button></div>';
$('body').append(rcPanel);
const rcEnable=rcPanel.querySelector('#rcEnable'),rcStatus=rcPanel.querySelector('#rcStatus'),rcPending=rcPanel.querySelector('#rcPending');
let rcSession=null,rcLast=null,rcAwait=null;const rcSeen=new Set();
const rcNewId=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('');
function rcFinish(q,status,detail){dqnAbort();rcLast={id:q.id,status,at:Date.now()};rcAwait=null;rcPending.hidden=true;rcStatus.textContent=detail;decision('Control remoto: '+q.action+' · '+status);}
function rcDisable(){rcEnable.checked=false;rcSession=null;rcAwait=null;rcLast=null;rcSeen.clear();rcPending.hidden=true;remotePolicy=null;rcStatus.textContent='Desactivado';}
rcEnable.addEventListener('change',()=>{if(!rcEnable.checked){rcDisable();return;}if(!liveEnable.checked){rcDisable();rcStatus.textContent='Activa Live Sync primero.';return;}try{rcSession=rcNewId();rcLast=null;rcSeen.clear();rcStatus.textContent='Autorizado. Esperando sincronización.';}catch{rcDisable();}});
function rcLabel(q){const a=q.args;switch(q.action){case 'buy_building':return 'Comprar '+a[1]+' × '+(G.ObjectsById?.[a[0]]?.name||'edificio '+a[0]);case 'buy_upgrade':return 'Comprar mejora '+(G.UpgradesById?.[a[0]]?.name||a[0]);case 'ascend':return 'Ascender (prestigio disponible: '+G.ascendMeterLevel+')';case 'reincarnate':return 'Reencarnar';case 'module':return (a[1]?'Activar ':'Desactivar ')+a[0];default:return q.action;}}
function rcExecute(q){
 if(!rcEnable.checked||!liveEnable.checked||!rcValid(q,rcSession,Date.now())){rcFinish(q,'expired','Orden caducada o control desactivado.');return;}
 const a=q.args;try{
  switch(q.action){
   case 'pause':if(running)$('pause').click();break;
   case 'resume':if(!running)$('pause').click();break;
   case 'save':G.WriteSave();break;
   case 'target':obs.target=a[0];$('cbObsTarget').value=a[0]||'';obsSave();break;
   case 'policy':{const p=population(stage).rows.find(x=>x.id===a[0]&&validPolicy(x));if(!p)throw Error('Política no disponible');remotePolicy={id:p.id,stage,until:Date.now()+a[1]*60000};aiTrial=null;obsAbort();break;}
   case 'auto_policy':remotePolicy=null;aiTrial=null;obsAbort();break;
   case 'module':c[a[0]]=a[1];break;
   case 'buy_building':{if(blocked()||shadowChallenge())throw Error('Partida ocupada o reto');const b=G.ObjectsById?.[a[0]];if(!b||bulkCost(b,a[1])>G.cookies)throw Error('Saldo insuficiente o edificio no disponible');const before=b.amount;b.buy(a[1]);if(b.amount-before!==a[1])throw Error('Compra no completada');break;}
   case 'buy_upgrade':{if(blocked()||challenge2Active()||shadowNoUpgrade()||shadowChallenge())throw Error('Partida ocupada o reto');const u=G.UpgradesById?.[a[0]];if(!u||u.bought||!u.unlocked||['toggle','prestige','tech','debug'].includes(u.pool)||!G.UpgradesInStore.includes(u)||u.getPrice()>G.cookies)throw Error('Mejora no disponible');u.buy();if(!u.bought)throw Error('Compra no confirmada');break;}
   case 'ascend':{if(blocked()||challenge2Active()||shadowChallenge()||protectRun()||clickCombo()||!(G.ascendMeterLevel>0))throw Error('Ascensión no disponible o partida protegida');backup('Antes de ascender · orden remota');lastAsc=Date.now();G.Ascend(0);rcFinish(q,'requested','Confirmación nativa de ascensión solicitada.');return;}
   case 'reincarnate':{if(!G.OnAscend||G.AscendTimer||G.promptOn)throw Error('No estás en ascensión');G.Reincarnate(0);rcFinish(q,'requested','Confirmación nativa de reencarnación solicitada.');return;}
  }
  rcFinish(q,'done','Orden realizada: '+rcLabel(q));
 }catch(e){rcFinish(q,'failed','No se completó la orden: '+String(e.message||e).slice(0,180));}
}
function rcReceive(q){if(!rcEnable.checked||!liveEnable.checked||!rcValid(q,rcSession,Date.now())||rcSeen.has(q.id))return;
 if(rcAwait)return;if(rcSeen.size>=500){rcDisable();return;}rcSeen.add(q.id);
 if(['ascend','reincarnate','buy_building','buy_upgrade','module'].includes(q.action)){rcAwait=q;rcLast={id:q.id,status:'pending',at:Date.now()};rcPanel.open=true;rcPending.hidden=false;rcStatus.textContent='Orden pendiente: '+rcLabel(q);return;}
 rcExecute(q);
}
rcPanel.querySelector('#rcYes').onclick=()=>{if(rcAwait)rcExecute(rcAwait);};
rcPanel.querySelector('#rcNo').onclick=()=>{if(rcAwait)rcFinish(rcAwait,'rejected','Orden rechazada.');};
timers.push(setInterval(()=>{if(rcAwait&&rcAwait.expiresAt<=Date.now())rcFinish(rcAwait,'expired','Orden caducada.');},1000));

// BEGIN QUICK CONNECT PURE
function quickConnectionState(live,remote,session,confirmedSession,confirmedAt,error,now){
 if(!live)return 'off';
 if(error)return 'error';
 if(!confirmedAt||now-confirmedAt>150000)return 'waiting';
 if(remote&&session&&confirmedSession===session)return 'connected';
 if(remote)return 'waiting';
 return 'read_only';
}
// END QUICK CONNECT PURE
const quickPanel=document.createElement('section');quickPanel.id='cbQuickConnect';quickPanel.style.cssText='padding:9px;margin:6px 0;border:1px solid #55516b;border-radius:8px;';
quickPanel.innerHTML='<strong>Conexión con ChatGPT</strong><p style="margin:5px 0;font-size:12px">Conecta las estadísticas privadas y las órdenes del juego durante esta sesión. Las compras y ascensiones conservan su confirmación.</p><button type="button" id="quickConnect" style="width:100%">Conectar con ChatGPT</button><small id="quickStatus" role="status" aria-live="polite" style="display:block;margin-top:5px"></small>';
$('body').prepend(quickPanel);
const quickButton=quickPanel.querySelector('#quickConnect'),quickStatus=quickPanel.querySelector('#quickStatus');
function quickRender(){
 const state=quickConnectionState(liveEnable.checked,rcEnable.checked,rcSession,liveConfirmedSession,liveConfirmedAt,liveError,Date.now());
 const labels={off:'Desconectado',waiting:'Conexión pendiente de confirmar. Comprueba que Live Agent esté autorizado.',connected:'Conectado · estadísticas y órdenes habilitadas',read_only:'Conectado · solo estadísticas',error:'Error de conexión. Comprueba Live Agent y los permisos del navegador.'};
 quickStatus.textContent=labels[state]+(state==='connected'||state==='read_only'?' · último envío '+new Date(liveConfirmedAt).toLocaleTimeString():'');
 quickStatus.style.color=state==='connected'?'#86efac':state==='error'?'#fca5a5':state==='waiting'?'#fcd34d':'#c4b5fd';
 quickButton.textContent=liveEnable.checked||rcEnable.checked?'Desconectar de ChatGPT':'Conectar con ChatGPT';
 quickButton.setAttribute('aria-pressed',String(liveEnable.checked&&rcEnable.checked));
}
quickButton.addEventListener('click',()=>{
 if(liveEnable.checked||rcEnable.checked){liveEnable.checked=false;liveEnable.dispatchEvent(new Event('change'));quickRender();return;}
 // La autorización explícita de ambos servicios precede a la primera captura.
 liveEnable.checked=true;rcEnable.checked=true;rcEnable.dispatchEvent(new Event('change'));
 if(!rcEnable.checked||!rcSession){liveEnable.checked=false;liveEnable.dispatchEvent(new Event('change'));quickStatus.textContent='No se pudo iniciar una sesión segura.';return;}
 liveEnable.dispatchEvent(new Event('change'));quickRender();
});
rcEnable.addEventListener('change',quickRender);
timers.push(setInterval(quickRender,1000));
quickRender();

const manualPanel=document.createElement('details');manualPanel.id='cbManualIntervention';
manualPanel.innerHTML='<summary>Intervención manual · recursos de prueba</summary><p>Introduce una cantidad de terrones de prueba (1–1000000). Se registra por separado, no cuenta como recolección natural y se descarta la ventana de aprendizaje en curso. La autorización se conserva solo mientras este panel siga cargado.</p><label><input type="checkbox" id="cbManualConsent"> Autorizo aportaciones manuales de prueba durante esta sesión.</label><label>Terrones <input id="cbManualAmount" type="number" min="1" max="1000000" step="1" value="10"></label><button type="button" id="cbManualAdd" disabled>Añadir terrones</button><label>Galletas <input id="cbCookieAmount" type="text" inputmode="decimal" maxlength="110" placeholder="Ej. 2,5m"></label><button type="button" id="cbCookieAdd" disabled>Añadir galletas</button><p>k = mil · m = millón · b = 10⁹ · t = 10¹² · qa = 10¹⁵ · qi = 10¹⁸. Solo saldo de prueba; sin otorgar prestigio ni logros directamente.</p><pre id="cbCookieStatus" aria-live="polite"></pre><button type="button" id="cbGrimoireAdd" hidden disabled></button><pre id="cbManualStatus" aria-live="polite"></pre><pre id="cbGrimoireStatus" aria-live="polite"></pre><button type="button" id="cbGrimoireCancel" hidden>Cancelar reserva del grimorio</button>';
$('body').append(manualPanel);
const manualConsent=$('cbManualConsent'),manualAdd=$('cbManualAdd'),manualStatus=$('cbManualStatus'),grimoireAdd=$('cbGrimoireAdd'),grimoireStatus=$('cbGrimoireStatus'),grimoireCancel=$('cbGrimoireCancel');
let cookieManualMessage='';
function manualRender(){
 const locked=!manualStorageOK||manualPending()||!manualConsent.checked;
 manualAdd.disabled=locked||cookieManualPending()||!cookieManualOK;
 $('cbCookieAdd').disabled=locked||!cookieManualOK||cookieManualPending();
 $('cbCookieStatus').textContent=!cookieManualOK?'Registro de galletas no disponible.':cookieManualPending()?'Aportación pendiente de verificar; bloqueada.':cookieManualMessage|| (cookieManualState?'Galletas manuales: '+cookieManualState.total.toExponential(4)+' · '+cookieManualState.count+' aportaciones.':'Sin aportaciones de galletas.');
 const tower=G.Objects['Wizard tower'],goal=manualState?.grimoireStatus||0;
 grimoireAdd.disabled=true;
 grimoireCancel.hidden=!manualGrimoireActive();
 if(!manualStorageOK)manualStatus.textContent='Registro local no disponible. Aportaciones bloqueadas.';
 else if(manualPending())manualStatus.textContent='Última aportación pendiente de confirmar. No se permite repetir.';
 else if(manualAssisted())manualStatus.textContent='Partida asistida · '+(manualState?.grantTotal||0)+' terrones artificiales registrados en '+(manualState?.grantCount||0)+' aportaciones.\nEvaluaciones antiguas conservadas: '+(manualState?.history.length||0);
 else manualStatus.textContent='Sin aportaciones manuales registradas.';
 grimoireStatus.textContent=goal===2?'Reserva para grimorio: '+(tower?.amount>0?'nivel '+tower.level+'/2':'esperando la primera torre')+' · saldo '+G.lumps:goal===3?'Objetivo grimorio nivel 2 completado.':goal===4?'Reserva cancelada.':goal===1?'Aportación de grimorio pendiente de confirmar.':'Sin objetivo de grimorio pendiente.';
}
function manualGrant(amount){
 if(!manualConsent.checked||!manualStorageOK||manualPending()||!cookieManualOK||cookieManualPending())return;
 const tower=G.Objects['Wizard tower'];
 
 const plan=manualLumpPlan(G.lumps,typeof G.canLumps==='function'&&G.canLumps()&&!blocked()&&!challenge2Active()&&!shadowChallenge()&&!clickCombo(),manualState,Date.now(),amount);
 if(!plan){manualStatus.textContent='Aportación no disponible en el estado actual.';return;}
 backup('Antes de aportación manual de terrones');manualAbortAnalysis();
 const prior=manualState;manualState=manualPrepare(prior,plan);
 try{manualSave();}catch{manualState=prior;manualStorageOK=false;manualRender();return;}
 // Solo moneda ficticia de prueba: no se invoca recolección ni se cambia lumpsTotal.
 try{
  G.lumps=plan.after;G.recalculateGains=1;manualConfirm(manualState,G.lumps);
 }catch(e){window.CBDiagnostics?.record('Aportación manual',e);}
 try{manualSave();}catch{manualStorageOK=false;}
 try{G.WriteSave();}catch{}
 manualAbortAnalysis();manualRender();
 decision('Intervención del jugador: +'+amount+' terrones de prueba · '+(manualState.grants.at(-1).applied?'confirmada':'no confirmada'));
}
function manualCookieGrant(){
 if(!manualConsent.checked||!manualStorageOK||manualPending()||!cookieManualOK||cookieManualPending())return;
 const input=$('cbCookieAmount'),status=$('cbCookieStatus');
 const reason=manualCookieReason(G.cookies,input.value,!!(G.OnAscend||G.AscendTimer),!!G.promptOn,challenge2Active()||shadowChallenge());
 if(reason){cookieManualMessage=reason;status.textContent=reason;return;}
 const p=manualCookiePlan(G.cookies,input.value,true,Date.now());
 if(!p){cookieManualMessage='No se pudo calcular la aportación.';status.textContent=cookieManualMessage;return;}
 const prior=cookieManualState,base=prior||{assisted:true,count:0,total:0,grants:[],history:[]};
 if(!Number.isFinite(base.total+p.amount)||!Number.isSafeInteger(base.count+1))return;
 if(!window.confirm('Añadir '+p.amount.toExponential(4)+' galletas de prueba al saldo? La partida quedará marcada como asistida.'))return;
 backup('Antes de aportación manual de galletas');manualAbortAnalysis();
 cookieManualState={...base,grants:[...base.grants,p].slice(-100)};
 try{cookieManualSave();}catch{cookieManualState=prior;cookieManualOK=false;manualRender();return;}
 // Solo saldo; no usar Earn ni incrementar cookiesEarned, prestigio o logros.
 G.cookies=p.after;
 if(G.cookies===p.after){p.applied=true;cookieManualState.count++;cookieManualState.total+=p.amount;}
 try{cookieManualSave();}catch{cookieManualOK=false;}
 try{G.WriteSave();}catch{}
 cookieManualMessage=p.applied?'Aportación confirmada: +'+p.amount.toExponential(4):'Aportación pendiente de verificar.';
 manualAbortAnalysis();manualRender();input.value='';
 decision('Intervención del jugador: aportación manual de galletas · '+(p.applied?'confirmada':'pendiente'));
}
$('cbCookieAdd').addEventListener('click',manualCookieGrant);
$('cbCookieAmount').addEventListener('input',()=>{cookieManualMessage='';manualRender();});
manualConsent.addEventListener('change',manualRender);
manualAdd.addEventListener('click',()=>manualGrant(Number($('cbManualAmount').value)));

grimoireCancel.onclick=()=>{if(manualGrimoireActive()){manualState.grimoireStatus=4;try{manualSave();}catch{manualStorageOK=false;}manualRender();}};
loop('Objetivo grimorio 11.0.2',1000,()=>{
 if(!manualStorageOK||!manualGrimoireActive()||manualPending()||blocked()||shadowChallenge()||clickCombo()||towerGoalActive())return;
 const b=G.Objects['Wizard tower'];if(!b||b.amount<1)return;
 if(b.level>=2){manualState.grimoireStatus=3;try{manualSave();}catch{manualStorageOK=false;}manualRender();return;}
 if(!Number.isInteger(b.level)||b.level<0||G.lumps<b.level+1||typeof b.levelUp!=='function')return;
 const before=b.level;manualAbortAnalysis();b.levelUp();manualAbortAnalysis();
 if(b.level>before){decision('Objetivo manual: grimorio nivel '+b.level);if(b.level>=2)manualState.grimoireStatus=3;try{manualSave();G.WriteSave();}catch{manualStorageOK=false;}manualRender();}
});
manualRender();timers.push(setInterval(manualRender,3000));
// Live protocol 10.1 only permits numerical fields and enumerations on its allowlist.
function fullLiveSummary(){
 const g=completion2State.building,season=completion2State.season?.id;
 return {enabled:fullMode(),objectiveCode:c.garden&&gardenGoal&&gardenGoal!=='Producción'?5:g?1:season?2:completionForecast.next?3:4,building:g?{id:g.id,target:g.target,qty:g.qty,eta:Number.isFinite(g.eta)?g.eta:null}:null,seasonCode:Math.max(0,['','christmas','valentines','halloween','easter'].indexOf(season||'')),marketTarget:fullMarketTarget(),gardenStatus:garden3Status,gardenOccupied:garden3Occupied,gardenMature:garden3Mature,gardenProduction:garden3ProductionCount,gardenNextCost:Number.isFinite(garden3NextCost)?garden3NextCost:null,seasonStatus:season3Status,seasonCost:season3Cost,seasonNext:season3Next,marketBrokers:market3Brokers,marketEquity:Number.isFinite(market3Equity)?market3Equity:null};
}
function liveSnapshot(){
 const state=liveGame(G),config=liveFields(c,Object.keys(defaults).join(' '));
 const stages=Object.fromEntries(['Inicio','Desarrollo','Avanzada','Endgame'].filter(k=>evo.stages[k]).map(k=>[k,{...liveFields(evo.stages[k],'generation next'),rows:evo.stages[k].rows.map(livePolicy)}]));
 const histories=(a,keys,n)=>liveRows(Array.isArray(a)?a.slice(-n):[],keys,n);
 return {schema:1,version:'10.1',capturedAt:new Date().toISOString(),...state,bot:{running,stage,full:fullLiveSummary(),config,towerGoal:towerGoalSnapshot(),dqn:{...dqnStatus()},minigames:{veilActive:veilActive(),refillStatus,refillGrimoire:refillCounts[0],refillTemple:refillCounts[1],refillGarden:refillCounts[2],gardenReserve,gardenActive:c.garden,marketActive:c.stock,marketStatus,marketChecks,marketBuys,marketSells,marketReserve,marketFree,marketRaw,marketReserveSeconds,marketFraction,spellActive:c.spell,pantheonActive:c.pantheon,pantheonStatus,pantheonVisualRepairs,pantheonNativeSwaps},manual:{assisted:manualAssisted(),cookieGrantTotal:cookieManualState?.total||0,cookieGrantCount:cookieManualState?.count||0,...liveFields(manualState,'t before after amount applied grantCount grantTotal grimoireStatus'),grants:liveRows(manualState?.grants?.slice(-30)||[],'t before after amount applied',30),evaluations:manualState?.history.length||0,history:liveRows(manualState?.history||[],'t cps reward id achievements assisted',100)},remote:{enabled:!!rcSession&&rcEnable.checked,session:rcSession,last:rcLast},stats:liveFields(stats,'clicks purchases shimmers golden'),policy:livePolicy(activePolicy()),stages,
   trial:liveFields(aiTrial,'t earned cps resets prestige won'),history:histories(aiHistory,'t reward policy id cps earned achievements prestige resets',250),
   review:liveFields(review,'version cycles simulations accepted rejected reverted elapsed turn'),champions:liveFields(review.champions,'Inicio Desarrollo Avanzada Endgame'),
   observatory:{...liveFields(obs,'active target ab completed'),samples:histories(obs.samples,'t active cps earned resets prestige won',120),pairs:histories(obs.pairs,'t a b aReward bReward difference',100),stalls:histories(obs.stalls,'t cps',100),simulation:histories(obsSimulation,'id score',30)},
   ascensions:{controlMode:ascControl.mode==='complete'?2:ascControl.mode==='auto'?1:0,controlTarget:ascControl.target,controlMinimum:ascControl.minimum,guardCode:ascGuardCode,timingReason:ascTimingState.reason,ready:!!ascTimingState.ready,forecastRate:completionForecast.rate,forecastExtra:completionForecast.extra,forecastTarget:completionForecast.target,nextUpgradeId:completionForecast.nextId,routeCount:completionForecast.routeCount,...liveFields(ascMem,'simulations reviewed'),pending:liveFields(ascMem.pending,'t resets prestige beforeCps earned active target left'),history:histories(ascMem.history,'t resets prestige beforeCps earned active target left recovered minutes afterCps afterPrestige finished assisted',100)},
   health:[...moduleHealth].slice(0,100).map(([name,row])=>({module:String(name).slice(0,80),...liveFields(row,'streak total until opens')})),
   telemetry:{...liveFields(telemetry,'events rewards started'),history:histories(telemetry.history,'t cps earned prestige assisted',120)}
 }};
}
async function liveSend(){
 if(!liveEnable.checked||liveBusy)return;
 if(Date.now()-liveLast<60000){if(!liveError&&!liveConfirmedAt)liveStatus.textContent='Espera al siguiente intervalo de 60 s.';return;}
 liveLast=Date.now();liveBusy=true;liveError=false;const requestEpoch=liveEpoch,requestSession=rcSession;liveAbort=new AbortController();const controller=liveAbort;const timeout=setTimeout(()=>controller.abort(),50000);quickRender();
 liveStatus.textContent='Enviando estadísticas…';
 try{const payload=JSON.stringify(liveSnapshot());if(new TextEncoder().encode(payload).length>240000)throw Error('size');
 const res=await fetch('http://127.0.0.1:8765/live',{method:'POST',mode:'cors',credentials:'omit',redirect:'error',headers:{'Content-Type':'application/json','X-CookieBot-Live':'1'},body:payload,signal:liveAbort.signal});
 if(!res.ok)throw Error('HTTP '+res.status);const data=await res.json();if(data.ok!==true)throw Error('invalid');
 if(liveEnable.checked&&requestEpoch===liveEpoch){liveConfirmedAt=Date.now();liveConfirmedSession=requestSession;liveError=false;liveStatus.textContent='Sincronizado: '+new Date().toLocaleTimeString();if(data.command)rcReceive(data.command);}
 }catch(e){if(liveEnable.checked&&requestEpoch===liveEpoch){liveError=true;const msg=String(e?.message||'');const hint=/^HTTP [0-9]{3}$/.test(msg)?msg:msg==='size'?'Captura supera 240 KB':msg==='invalid'?'Respuesta inválida':e?.name==='AbortError'?'Tiempo de espera agotado':'Conexión no disponible';liveStatus.textContent='Error Live Sync: '+hint+'. Comprueba el agente y su autorización. Se conserva este error hasta el próximo intento.';}}
 finally{clearTimeout(timeout);liveBusy=false;liveAbort=null;quickRender();}
}
liveEnable.addEventListener('change',()=>{if(liveEnable.checked){liveSend();}else{liveEpoch++;liveConfirmedAt=0;liveConfirmedSession=null;liveError=false;rcDisable();liveAbort?.abort();liveStatus.textContent='Desactivado. Los envíos anteriores permanecen en GitHub.';}quickRender();});
liveNow.addEventListener('click',liveSend);
timers.push(setInterval(()=>{if(liveEnable.checked&&Date.now()-liveLast>=60000)liveSend();},5000));

window.CookieBot={config:c,stats,telemetry,dqnStatus,panelSnapshot:()=>({running,stage,challenge:challenge2Snapshot(),turboBuildings,turboUpgrades,dragonState,veilActive:veilActive(),policy:activePolicy().name,assisted:manualAssisted(),gardenGoal,marketStatus,marketChecks,marketBuys,marketSells,marketFree,marketReserve,marketReserveSeconds,pantheonStatus,pantheonNativeSwaps,errors:[...moduleHealth.values()].reduce((n,v)=>n+(v.total||0),0),won:catalog.won,total:catalog.total,shadowWon:catalog.shadowWon,shadow:catalog.shadow,simulations:ascMem.simulations}),ai:{memory:aiMemory,policy:()=>activePolicy().name,review:()=>JSON.parse(JSON.stringify(review)),ascensions:()=>JSON.parse(JSON.stringify(ascMem))},backup:()=>backup('Manual'),pending:()=>allAchievements().filter(a=>!a.won).map(a=>({name:a.name,desc:a.desc,pool:a.pool})),stop(){dqnAbort();dqnSave();liveEpoch++;rcDisable();liveEnable.checked=false;liveAbort?.abort();obsSave();shadowSave();ascSave();saveReview();rngSave();timers.forEach(clearInterval);host.remove();running=false;}};decision('Piloto automático iniciado');})();

;
(()=>{
const host=[...document.body.children].find(e=>e.shadowRoot?.querySelector('#fold')&&e.shadowRoot?.querySelector('#stats'));
if(!host){console.warn('Abre CookieBot Pro primero.');return;}
const r=host.shadowRoot,m=r.querySelector('main'),h=r.querySelector('header');
if(r.querySelector('#cbLayout'))return;
let c={x:Math.max(0,innerWidth-380),y:65,w:365,height:Math.min(650,innerHeight-85),scale:1,opacity:100,fold:false};
try{Object.assign(c,JSON.parse(localStorage.getItem('cb-layout-v2')||'{}'));}catch{}
const save=()=>{try{localStorage.setItem('cb-layout-v2',JSON.stringify(c));}catch{}};
const style=document.createElement('style');style.textContent=`main{display:flex;flex-direction:column;min-width:0;min-height:0}header{cursor:move;touch-action:none;flex-shrink:0;padding:10px}header strong{font-size:14px}section{flex:1;min-height:0;max-height:none;overflow:auto}footer{flex-shrink:0}#cbLayout{padding:8px;background:#222438;flex-shrink:0}#cbLayout label{margin:4px 0}#cbGrip{height:16px;cursor:nwse-resize;text-align:right;padding-right:6px;touch-action:none;color:#b5a0ef;flex-shrink:0}#cbMini{border:1px solid #77718f;background:#222438;color:#eee;padding:8px 12px;cursor:grab;touch-action:none;white-space:nowrap} [hidden]{display:none!important}`;r.append(style);
const settings=document.createElement('details');settings.id='cbLayout';settings.innerHTML='<summary>Ajustes del panel</summary><label>Escala <span id="cbScaleText"></span><input id="cbScale" type="range" min="60" max="140" step="5"></label><label>Opacidad <span id="cbOpacityText"></span><input id="cbOpacity" type="range" min="35" max="100" step="5"></label><button id="cbReset">Restablecer posición y tamaño</button>';h.after(settings);
const grip=document.createElement('div');grip.id='cbGrip';grip.textContent='◢';m.append(grip);
const mini=document.createElement('button');mini.id='cbMini';mini.textContent='🍪 CookieBot · Abrir';r.append(mini);
const $=id=>r.getElementById(id);
function apply(){c.scale=Math.max(.6,Math.min(1.4,c.scale));c.w=Math.max(220,Math.min(c.w,innerWidth/c.scale));c.height=Math.max(180,Math.min(c.height,innerHeight/c.scale));const w=c.fold?mini.offsetWidth||160:c.w, ht=c.fold?36:c.height;c.x=Math.max(0,Math.min(c.x,Math.max(0,innerWidth-w*c.scale)));c.y=Math.max(0,Math.min(c.y,Math.max(0,innerHeight-ht*c.scale)));Object.assign(host.style,{left:c.x+'px',top:c.y+'px',right:'auto',bottom:'auto',transform:`scale(${c.scale})`,transformOrigin:'top left',opacity:c.opacity/100});Object.assign(m.style,{width:c.w+'px',height:c.height+'px'});m.hidden=c.fold;mini.hidden=!c.fold;$('body').hidden=false;$('cbScale').value=c.scale*100;$('cbOpacity').value=c.opacity;$('cbScaleText').textContent=Math.round(c.scale*100)+'%';$('cbOpacityText').textContent=c.opacity+'%';}
function drag(el,resize=false){el.addEventListener('pointerdown',e=>{if(e.button!==0||(!resize&&el===h&&e.target.closest('button,input,select')))return;const x=e.clientX,y=e.clientY,old={...c};let moved=false;el.setPointerCapture(e.pointerId);const move=v=>{const dx=v.clientX-x,dy=v.clientY-y;if(Math.abs(dx)+Math.abs(dy)>4)moved=true;if(!moved)return;if(resize){c.w=old.w+dx/c.scale;c.height=old.height+dy/c.scale;}else{c.x=old.x+dx;c.y=old.y+dy;}apply();};const end=()=>{el.removeEventListener('pointermove',move);el.removeEventListener('pointerup',end);el.removeEventListener('pointercancel',end);if(el===mini&&moved){mini.addEventListener('click',v=>v.stopImmediatePropagation(),{capture:true,once:true});setTimeout(()=>{},0);}save();};el.addEventListener('pointermove',move);el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end);});}
drag(h);drag(grip,true);drag(mini);
$('fold').onclick=()=>{c.fold=true;apply();save();};mini.onclick=()=>{c.fold=false;apply();save();};
$('cbScale').oninput=e=>{c.scale=Number(e.target.value)/100;apply();save();};$('cbOpacity').oninput=e=>{c.opacity=Number(e.target.value);apply();save();};$('cbReset').onclick=()=>{Object.assign(c,{x:Math.max(0,innerWidth-380),y:65,w:365,height:Math.min(650,innerHeight-85),scale:1,opacity:100,fold:false});apply();save();};
const onResize=()=>{if(!host.isConnected){window.removeEventListener('resize',onResize);return;}apply();save();};window.addEventListener('resize',onResize);apply();console.log('CookieBot: panel adaptable activado.');
})();


// Mascota decorativa: no interviene en la partida ni en el aprendizaje.
(()=>{
  const bot=window.CookieBot;
  const host=[...document.body.children].find(e=>e.shadowRoot?.querySelector('#fold')&&e.shadowRoot?.querySelector('#stats'));
  const body=host?.shadowRoot?.querySelector('#body');
  if(!bot||!body||document.getElementById('cb-cookie-pet'))return;
  const key='cb-cookie-pet-v1', size=84;
  let pref={x:Math.max(0,innerWidth/2-34),y:Math.max(0,innerHeight-105),visible:true};
  try{const p=JSON.parse(localStorage.getItem(key)||'null');if(p&&Number.isFinite(p.x)&&Number.isFinite(p.y)){pref.x=p.x;pref.y=p.y;pref.visible=p.visible!==false;}}catch{}
  const save=()=>{try{localStorage.setItem(key,JSON.stringify(pref));}catch{}};
  const ctrl=new AbortController(),opts={signal:ctrl.signal};
  const pet=document.createElement('button');pet.id='cb-cookie-pet';pet.type='button';pet.title='Arrastra para mover · doble clic para abrir ChatGPT';
  pet.setAttribute('aria-label','Mascota galleta. Arrastra o usa las flechas para moverla. Doble clic o Enter para abrir ChatGPT.');
  Object.assign(pet.style,{position:'fixed',width:size+'px',height:size+'px',padding:'0',border:'0',borderRadius:'50%',background:'transparent',cursor:'grab',touchAction:'none',userSelect:'none',zIndex:'2147483646',filter:'drop-shadow(0 3px 4px #0008)'});
  // Dibujo vectorial local, sin imágenes externas ni peticiones de red.
  const art=document.createElement('span');art.setAttribute('aria-hidden','true');Object.assign(art.style,{display:'block',width:'100%',height:'100%',pointerEvents:'none'});
  art.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100%" height="100%"><defs><radialGradient id="cbPetDough" cx=".36" cy=".28" r=".78"><stop stop-color="#f9d394"/><stop offset=".52" stop-color="#d9944e"/><stop offset=".82" stop-color="#b66c32"/><stop offset="1" stop-color="#85451e"/></radialGradient><radialGradient id="cbPetChip" cx=".29" cy=".2" r=".9"><stop stop-color="#8b5140"/><stop offset=".45" stop-color="#50271c"/><stop offset="1" stop-color="#29140e"/></radialGradient><clipPath id="cbPetClip"><path d="M50 4 Q60 2 68 9 Q80 9 87 21 Q96 28 94 41 Q100 51 94 63 Q94 77 82 84 Q74 96 61 95 Q49 100 38 94 Q24 96 17 84 Q5 79 6 65 Q0 54 6 42 Q4 29 15 21 Q22 9 35 9 Q42 3 50 4Z"/></clipPath></defs><path d="M50 4 Q60 2 68 9 Q80 9 87 21 Q96 28 94 41 Q100 51 94 63 Q94 77 82 84 Q74 96 61 95 Q49 100 38 94 Q24 96 17 84 Q5 79 6 65 Q0 54 6 42 Q4 29 15 21 Q22 9 35 9 Q42 3 50 4Z" fill="url(#cbPetDough)" stroke="#8a4b24" stroke-width="1.5"/><g id="cbPetTexture" clip-path="url(#cbPetClip)"></g><g fill="url(#cbPetChip)" stroke="#66351e" stroke-width=".7"><path d="M24 17q7-5 11 1l2 6-7 4-8-4z"/><path d="M61 13l8 3 2 7-6 4-7-3-2-6z"/><path d="M78 30l7 2 4 6-5 6-7-2-3-7z"/><path d="M13 43l6-5 7 2 2 7-5 5-8-1z"/><path d="M26 72l8-4 5 5-1 7-7 4-7-5z"/><path d="M65 78l5-8 8 1 4 7-6 7-8-2z"/><path d="M44 86l8-4 6 5-4 7-8-1z"/><path d="M43 24l5-3 6 4-1 5-7 2z"/></g><g stroke="#f7c686" stroke-width="1.3" opacity=".45" fill="none"><path d="M16 35q6-13 13-15M70 11q12 5 16 16M14 64q1 10 9 16M81 83q8-6 10-17"/></g><g id="cbPetEyes" fill="#352016"><ellipse cx="40" cy="47" rx="4.5" ry="6"/><ellipse cx="62" cy="47" rx="4.5" ry="6"/><circle cx="38.5" cy="45" r="1.4" fill="#fff4d9"/><circle cx="60.5" cy="45" r="1.4" fill="#fff4d9"/></g><g fill="#dc8061" opacity=".55"><ellipse cx="31" cy="56" rx="6" ry="3"/><ellipse cx="71" cy="56" rx="6" ry="3"/></g><path id="cbPetMouth" d="M44 57Q51 64 58 57" stroke="#44251a" stroke-width="2.6" fill="none" stroke-linecap="round"/></svg>';
  const texture=art.querySelector('#cbPetTexture');
  let seed=731;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  for(let i=0;i<240;i++){const dot=document.createElementNS('http://www.w3.org/2000/svg','circle');dot.setAttribute('cx',String(rand()*100));dot.setAttribute('cy',String(rand()*100));dot.setAttribute('r',String(.3+rand()*1.25));dot.setAttribute('fill',i%3===0?'#fff0bc':'#713815');dot.setAttribute('opacity',String(.08+rand()*.22));texture.append(dot);}

  // Render de la galleta generada, recortado y comprimido para la mascota.
  // Se conserva el dibujo vectorial como alternativa si el navegador no admite el recurso.
  const petSvg=art.querySelector('svg'),petEyes=art.querySelector('#cbPetEyes');
  const photo=document.createElementNS('http://www.w3.org/2000/svg','image');
  for(const [k,v] of Object.entries({x:'0',y:'12',width:'100',height:'76',preserveAspectRatio:'xMidYMid meet'}))photo.setAttribute(k,v);
  const oldDough=[...petSvg.children].filter(n=>n!==petEyes&&n!==petEyes.nextElementSibling&&n!==petSvg.querySelector('#cbPetMouth')&&n.tagName.toLowerCase()!=='defs');
  photo.addEventListener('load',()=>{for(const n of oldDough)n.style.display='none';},{once:true,signal:ctrl.signal});
  photo.addEventListener('error',()=>{photo.remove();},{once:true,signal:ctrl.signal});
  petSvg.insertBefore(photo,petEyes);
  photo.setAttribute('href','data:image/webp;base64,UklGRv4LAABXRUJQVlA4WAoAAAAQAAAAbwAAUQAAQUxQSMsEAAABoEVtmyFJ+uKPqLG9tm3btm3btm3btm3btjFGRcT/fxfNqoq8j4gJQJO6AIycb8199t1g7sFov++gngKg5lFcJxKAxS/6YDxJjn7pspMO2Gq9Ay9/7MV7bzpx42kB7wAn3nvviiACAOGYf0lqzpld/eKqhQCPDn3LSQjA8IVWOuB1sp7NSGqK9ZhyjCmlGDM55vrZ0WPUqrsfccg6g1GTlhIPYIFLfiFJVXbajO1bTuRvpzz4H9t+tBYQfMuIAP2XOPlv0jQrG2hKkpZzVk7YbyQAaY0ALHTVp/+QSdlwjcnYNpPf3LJFT/hWCJjqpDEkk7KpLZP6xLToIc0mAat+QmY1NrvlrHxvFJz45nHBA9hqPDNbNfPtrYYBCE0SAPSZ9/poma2rTD/evmoNwTVDQL+1LnxrCqls5WwkH1sO3jXOY7lnSFKNLa5ZOfkIONeonth0NFPKxhKmxHMRfGN6YKVxrBtLmSP3h9SkAR4r/cbMgqrFwwYCvtsCNhlNZVHN+Pp+g+Cke7xbcCwTC2uJ/HxrQLpF3P2ss7w5kdcMhnRDwEpUFlkjn+olrkseA9+0QpGR58F3RTDzS8wsdq6vDd85wayfM7HciY/Xgutc71eYWHDLE9dEz870xPFMLHriuyPgO6phht+zlo2Zjw2Ga08wy8vMLL3yiYHetRHM/y2V5Y88HTUHiJvuK9ZZgZonLo0ABFzFOitR+em0cMDCY1SrgZmP1sThdEZWZeIBCANftFQZWb+bzs38G7UymHgAFpliViH20qB5RlOrw2zigoNeZaoOZm6OfSvmQCw1llolh7g1JqtVyQ44kLE6zOqLDnqRiZWZ7e2hK6hadUzhEdiVmZWpfHuUHGrVYfx/Afi9WB2ZZ8Bj3r+oVaFc03v0fMhiRSjHzQQBdmOqiMS7gwNCr6eZKsEi10EAPOb4lloFkff3EAcgYH2tAuUPs4ugrfR4lrl4Zv8uB492vTuLsXiZ+6OG9gMOKp/yn5mcdGK1qFa4ZM/0g+vASb+XmQpX5/kI6LiGbTWXTXX0oq4zTvq/zVw2HoGAzgqWGsdUsMzHvHedgsfmk5jKpdwUHl0MWPUb5lKp/TcdXFcQMPPrzIWawou8oOsBU7/JVCKr84Np0B2oYeZPmctjmU/MCEG39sC6KVlxlJfVIOhmLzcwlmYKb5Xg0d0O/Z9n1JJonS8OloDuF4x8gKrF0Gh8bloIGukhh9eZrQSajRxzQn8IGusEm/1OpmwtppnkD+ctBAga7Xpgpuv/JpO1kkXy+5NXGAQEQRN6YLZj3iBzi2jOSTn+rJEARNCczgMDD5zArNZslpXtPrw8EMSheaUGrPgByajNYppziiTjH6/cfPQyvREETS41DD7+nX/JmNQaZymx7aT3TlhqENoGtKAAfomz/yVJzdYQU5K/f/jO0+es0wsAxItDS7rggfkPuf/bSDKrdc5UzUia5kSOv3rduaYe0QeQ4B1a2fkA9Bg812bX/06mmNRImqYYSVpK9ZiMHHfLPA5tQ3BofR8cAMx44fckqTlnJcmJo0dPYtux71+1NCBeRBxK6cR7YLatz3jiH7b99ZnLdl9p6aVX3mzv4/bbZLkhgHcor9QA9Jtzzb0P2n61mQeg8zWPJgcAVlA4IAwHAABwIwCdASpwAFIAPsFQn0unpSKhs9gN+PAYCWgAvYwmiufR787IzfjDh7dLnd/Oq30PeTv8ParHILGm22rQoJTtpVyOwd9d9B6I/7FLrfwE5VI8wO0Uq9KnVsCmHq+ey5YvaauXsuBEX28CI9+AOvp51v4NBGv2Anf9/uQo0F7wo0AdT7lkZiyDO6VT0lyGn9ctGFJHG5AQeMUhye6tnGgxxWcvLAI1/FaqdlheO1oMhyB9Omimw/VCHP1xj+AuzngP2F4fT3S307kut8nEbZiT46bGd+q5qTH+KcVb96q8UBjxKm6qLJWdN9g+ol4tkPxwxqjMP2VOdTPXntb8Tj94x4Ox3wQXf7aPHjTL/CQTOHQXcFLsT49M5CUOaUH35vz+UYUAAP792Q//27Qi2FIYxlxvUBkqPMDFGsSSLKeU6zTc0/QscNga7+HsW3E2GKzVpqsI0rfekOaiqPnuscxfJNny8F2cYw0Dvg2Loi1nneOau93vRbCQggKob+qgPxF40U7hGYfXqH309QB73wwz6iHOmmsI/VCSAMaITCkryQwYTYaisuWchLGGKOymI8IqLDGfhhNEdcM9eEHJpPJZIPHYBXi2reiXqAQdg6OVE5NkBFNofO40jNdm9jCNjq37jYhYOdMNtW4+lxl81T/or9S1UJE3UrRTAbq/n36qzfCZMaE5c5/wmSXnbm5Gi6rZRhVLhKEoEJXzgzRv2qImQk+jS8C0g8bFayAwdRYUrAeRmmnGrKPArNZKS7EDTpskA2rLklJG5pG/en8dXenRa57pqeX6Edin2ZlW28XV16rtICP+yiNw251noAmwblj4lSOeHe6C/6xMbhCP3bWYSg0qC7pO27j7Xo0XsCSG0wP+x9Mtdb7JInvziLL3kdFyADaLeEr1iWWgJqRTvZUbxf6RynaUdVvhKdkEP6TibIAZwh4Y41HLaENJBOi/Bd6wRViyRMrRUpJ0ELQ0cLfcXy3Bh+JcMRAlMhjJHEJdkDYHMBCY1DrQhdiI+CZxjflmlDOF03snGvR43lLip2V4pQ6/x8SIGKXjPZu3ILWenY5ODJkm1q+q1qUG7KXkfrV/iLMSFVWIPc8WtFWAz2/24bJwTdkXmF/INAi6KsQqI/i/FaB34J2LZJgvQiN6BOKD9F6oCNklWZBrQPd1C0X0yqHrNjmLS+etil+gCGHG4xDQQPT51qVt5u3yCEtf80gLxwyjdqxQ0p9QNHHtFGCv3qm9nSPgPfRTTF0KfQ7CHJ6m1ViM37xHa2USTbddBpaqGJVO4GysBHdlTC2JXAB+0++rDDHAfN0Bxz9ryPjl2ngpsrI3VBwiuHnlgMQoknzaNnq1DCntc6GAAjQzxxA/Xxg/j1+LZokzjGjmLKsqqQeHjX6j/mWiQTn5Ls2dJ0GoEPX71Xe0AHDK8URzpLmUCi0LnwFv5oAxPBOd3LAu3otmUao3Vdl8EWEpaCEa+PyGfSI9I7Ih5qjJ/2sW9955zRxGrg+hqVPLK7guphC0dMm8qKVgwMKXny/0LP4IdCp2iahnPr8+5T4Sq3sPb5wt5hWtr6rASDMsnU2JWGv6DqujB6ALKjVEZv2vFejhsaNutkrAjMgw2F+B0z5TEsOxjXHTILZx/sZdyjnQORpvlr0ea/RzG+PYiXJjOzIyegFCKsycKbmzPdnaPdhb6YtsJ7huge9fA7vQ5PkU0v/QItHvyG+iU8sdGqXWHWBW9Rfn55YIK3ihDY3bvrcUBGDw4CrK1DYSpasYFR1rhMykeu9+ND4BnQ8gF2tuSGKMIcApG26P7Gav48HEbL7oYi/gJnebNzqwuBG0wMnJ7ezhz61v7r7A69ewN0Tux7aakVTGitRkH11MZEQBscpNpAXme+9k6/k7wA5Gkhi1xIqdMxHPpBPSB1uXQCvRj2GElOYEdP8uFv6ijHfkwAQegVrtOiAqI+aNabrfByuUcBUloYXuEGDrdS56OpY3FmvhPPhHjak8dymvWKv4RylpCWehrzWpFrYvS6pmvo5+qF+lQN55FBT4YQkJzwF8XQng73xPcuLiLSZyj39RU3omvJCAKN7tosz5hTD1RdAWRrlOc1CeatDE1OxFNEPGVdlSHbWHYqRIAU7Gn2Ds7b/yj52kj0gO+ZFwiWbK4okjRfBKs40fOq2ZFw66pqxMM+Q4uOW2OH5zRUQmODiaH8AJn0Qw5X+VwuRtwlJwMTVULPFYtWM9qpk9tGeA8tB6y+Oa4O/+M+vuzDv0nYrCt5pSfvmiyu9DZZEKYOdLtmf0BmEGwnafDznzgukPbU9En+flj53xBKsVI/XQjHRfXN6n1jf5mzBin1jf5mzJblUqjK6n2Lv3azQA3Ars3zIXIBvuvzjgZ/5+ARoH8cG3a4EV4Nu3EUItMN+KLsMAAAAA');
  const face=art.querySelector('#cbPetMouth');
  pet.append(art);document.body.append(pet);
  const toggle=document.createElement('button');toggle.id='cbPetToggle';toggle.type='button';body.append(toggle);
  function draw(){pref.x=Math.max(0,Math.min(pref.x,Math.max(0,innerWidth-size)));pref.y=Math.max(0,Math.min(pref.y,Math.max(0,innerHeight-size)));pet.style.left=pref.x+'px';pet.style.top=pref.y+'px';pet.style.display=pref.visible?'block':'none';toggle.textContent=pref.visible?'Ocultar mascota 🍪':'Mostrar mascota 🍪';toggle.setAttribute('aria-pressed',String(pref.visible));positionBubble();}
  let drag=null,lastPetDrag=0;
  pet.addEventListener('pointerdown',e=>{if(e.button!==0||drag)return;e.preventDefault();e.stopPropagation();pet.focus({preventScroll:true});drag={id:e.pointerId,dx:e.clientX-pref.x,dy:e.clientY-pref.y};pet.setPointerCapture(e.pointerId);pet.style.cursor='grabbing';},opts);
  pet.addEventListener('pointermove',e=>{if(drag?.id!==e.pointerId)return;if(Math.abs(e.clientX-drag.dx-pref.x)+Math.abs(e.clientY-drag.dy-pref.y)>2)lastPetDrag=Date.now();pref.x=e.clientX-drag.dx;pref.y=e.clientY-drag.dy;draw();},opts);
  function end(e){if(drag?.id!==e.pointerId)return;drag=null;pet.style.cursor='grab';save();}
  ['pointerup','pointercancel','lostpointercapture'].forEach(n=>pet.addEventListener(n,end,opts));
  pet.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();},opts);
  pet.addEventListener('keydown',e=>{const d={ArrowLeft:[-12,0],ArrowRight:[12,0],ArrowUp:[0,-12],ArrowDown:[0,12]}[e.key];if(!d)return;e.preventDefault();e.stopPropagation();pref.x+=d[0];pref.y+=d[1];draw();save();},opts);
  toggle.addEventListener('click',()=>{pref.visible=!pref.visible;draw();save();},opts);
  window.addEventListener('resize',()=>{draw();save();},opts);

  // BEGIN PET PURE
  function petWon(game){const won=new Map();for(const a of Object.values(game.Achievements||{})){if(!a||!a.won||typeof a.name!=='string')continue;const id=Number.isInteger(a.id)?'id:'+a.id:'name:'+a.name;won.set(id,a.name);}return won;}
  function petNew(previous,current){return [...current].filter(([id])=>!previous.has(id)).map(([,name])=>name);}
  const petPhrases=['¡Otro logro para la colección!','¡Ese no se nos escapó!','¡Una galleta más sabia!','¡Buen trabajo!','¡Otro objetivo cumplido!','¡La fábrica hace historia!','¡Eso merece una celebración!','¡Bien conseguido!'];
  function petPhrase(index,name){return petPhrases[((index%petPhrases.length)+petPhrases.length)%petPhrases.length]+' '+name;}
  // END PET PURE
  const bubble=document.createElement('span');bubble.setAttribute('role','status');bubble.setAttribute('aria-live','polite');Object.assign(bubble.style,{position:'absolute',bottom:(size-2)+'px',left:'50%',transform:'translateX(-50%)',background:'#fff3d8',color:'#432719',border:'1px solid #a76b36',boxShadow:'0 3px 8px #0005',borderRadius:'10px',padding:'8px 10px',font:'600 13px/1.35 system-ui',width:'max-content',maxWidth:'min(230px, 85vw)',whiteSpace:'normal',overflowWrap:'anywhere',textAlign:'center',pointerEvents:'none',display:'none'});pet.append(bubble);
  function positionBubble(){bubble.style.bottom='auto';bubble.style.top='auto';bubble.style.left='50%';bubble.style.transform='translateX(-50%)';if(pref.y<100)bubble.style.top=(size+4)+'px';else bubble.style.bottom=(size+4)+'px';if(bubble.style.display==='none'||!pref.visible)return;const rect=bubble.getBoundingClientRect(),dx=rect.left<4?4-rect.left:rect.right>innerWidth-4?innerWidth-4-rect.right:0;if(dx)bubble.style.left='calc(50% + '+dx+'px)';}
  const preview=document.createElement('button');preview.id='cbPetPreview';preview.type='button';preview.textContent='Probar frase de la mascota';body.append(preview);
  let lastWon=petWon(Game),lastReset=Number(Game.resets)||0,lastGolden=bot.stats.golden||0,lastAsc=!!Game.OnAscend,reactionUntil=0,phraseIndex=Math.floor(Math.random()*petPhrases.length);
  const messages=[];let currentPriority=0;
  function enqueue(msg,priority=1){if(priority===2){messages.push({msg,priority});}else if(!messages.length&&currentPriority!==2){messages.push({msg,priority});}}
  function react(msg,priority){currentPriority=priority;bubble.textContent=msg;bubble.style.display='block';face.setAttribute('d','M43 56Q51 74 59 56Z');face.setAttribute('fill','#44251a');reactionUntil=Date.now()+(priority===2?4500:3000);positionBubble();}
  function nextMessage(){if(Date.now()<reactionUntil)return;if(messages.length){const idx=messages.findIndex(x=>x.priority===2),item=messages.splice(idx<0?0:idx,1)[0];react(item.msg,item.priority);}else{currentPriority=0;bubble.style.display='none';face.setAttribute('d','M44 57Q51 64 58 57');face.setAttribute('fill','none');}}
  preview.addEventListener('click',()=>{if(!pref.visible){pref.visible=true;draw();save();}enqueue(petPhrase(phraseIndex++,'(mensaje de prueba, sin otorgar logros)'),2);nextMessage();},opts);
  const reactionTimer=setInterval(()=>{try{
   const won=petWon(Game),reset=Number(Game.resets)||0,gold=bot.stats.golden||0,on=!!Game.OnAscend;
   // Evitar anunciar logros que ya existían al arrancar; detectar nombres, incluidos turbios.
   if(reset>=lastReset)for(const name of petNew(lastWon,won))enqueue(petPhrase(phraseIndex++,name),2);
   if(reset>lastReset||on&&!lastAsc)enqueue('¡Ascensión completada o iniciada!');
   if(gold>lastGolden)enqueue('¡Galleta dorada recogida!');
   lastWon=won;lastReset=reset;lastGolden=gold;lastAsc=on;
   if(pref.visible)nextMessage();
  }catch(e){window.CBDiagnostics?.record('Mascota',e);}},1000);


  // Acceso opcional a una conversación existente. Nunca guarda la URL en el repositorio.
  function validChatUrl(raw){
    if(typeof raw!=='string')return null;
    const match=raw.trim().match(/^(https:\/\/chatgpt\.com(?:\/g\/[a-zA-Z0-9_-]+)?\/c\/[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}\/?)(?:[?#][^\s]*)?$/i);
    return match?match[1]:null;
  }
  const chatKey='cb-pet-chat-url-v1';let chatUrl=null;
  try{chatUrl=validChatUrl(localStorage.getItem(chatKey)||'');}catch{}
  const chat=document.createElement('details');chat.id='cbPetChat';chat.innerHTML='<summary>💬 ChatGPT · conversación</summary><p>Abre tu conversación de ChatGPT en una ventana independiente. No se envían estadísticas del juego ni credenciales.</p><input type="url" placeholder="https://chatgpt.com/…/c/…" aria-label="URL privada de la conversación" style="width:100%;box-sizing:border-box;padding:6px;background:#171923;color:white;border:1px solid #51536d;border-radius:6px"><div style="margin-top:6px;display:flex;gap:5px;flex-wrap:wrap"><button type="button" data-save>Guardar enlace</button><button type="button" data-open>Abrir conversación</button><button type="button" data-clear>Olvidar enlace</button></div><p><a data-link target="_blank" rel="noopener noreferrer" hidden>Alternativa: abrir en otra pestaña</a></p><small data-status aria-live="polite"></small>';
  body.append(chat);
  const chatInput=chat.querySelector('input'),chatStatus=chat.querySelector('[data-status]'),chatLink=chat.querySelector('[data-link]');
  function renderChat(){chatInput.value=chatUrl||'';chatLink.hidden=!chatUrl;if(chatUrl)chatLink.href=chatUrl;else chatLink.removeAttribute('href');chatStatus.textContent=chatUrl?'Enlace configurado en este navegador.':'Pega la dirección de tu conversación de ChatGPT.';}
  function openChat(){if(!chatUrl){body.getRootNode().querySelector('[data-cb-tab="system"]')?.click();chat.open=true;chat.scrollIntoView({block:'nearest'});chatInput.focus();return;}
    window.open(chatUrl,'_blank','popup,width=480,height=720,noopener,noreferrer');
    chatStatus.textContent='Se ha solicitado abrir ChatGPT. Si no aparece, usa el enlace alternativo; no cambies las restricciones del navegador.';
  }
  chat.querySelector('[data-save]').addEventListener('click',()=>{const url=validChatUrl(chatInput.value);if(!url){chatStatus.textContent='Introduce una URL HTTPS de una conversación de chatgpt.com, no un enlace compartido.';return;}chatUrl=url;try{localStorage.setItem(chatKey,url);renderChat();}catch{renderChat();chatStatus.textContent='Enlace disponible solo durante esta sesión.';}},opts);
  chat.querySelector('[data-clear]').addEventListener('click',()=>{chatUrl=null;try{localStorage.removeItem(chatKey);}catch{}renderChat();},opts);
  chat.querySelector('[data-open]').addEventListener('click',openChat,opts);
  pet.addEventListener('dblclick',e=>{e.preventDefault();e.stopPropagation();if(Date.now()-lastPetDrag>400)openChat();},opts);
  pet.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();e.stopPropagation();openChat();}},opts);
  renderChat();

  const originalStop=bot.stop;bot.stop=function(...args){try{return originalStop.apply(this,args);}finally{clearInterval(reactionTimer);ctrl.abort();pet.remove();toggle.remove();preview.remove();chat.remove();}};
  draw();
})();

/* BEGIN DASHBOARD PURE */
function dashboardRoute(id){
 if(['stats','controls','decisionBox','cbQuickConnect','cbTowerGoal','cbCompletion2'].includes(id))return 'home';
 if(['cbDqn','aiDetails','reviewDetails','cbObservatory','cbUpdates'].includes(id))return 'ai';
 if(['cbCelestial','cbShadow'].includes(id))return 'ascend';
 return 'system';
}
function dashboardMarketStatus(code){
 return ({0:'No disponible o desactivada',2:'Esperando fin de combo o protección',3:'Entre evaluaciones',4:'Esperando saldo',5:'Buscando oportunidades',6:'Datos o API no disponibles',7:'Operación confirmada'})[code]||'Pendiente de evaluación';
}
/* END DASHBOARD PURE */
(()=>{
 const bot=window.CookieBot,host=[...document.body.children].find(e=>e.shadowRoot?.querySelector('#fold')&&e.shadowRoot?.querySelector('#stats'));
 const r=host?.shadowRoot,body=r?.getElementById('body'),main=r?.querySelector('main'),header=r?.querySelector('header');
 if(!bot||!r||!body||!main||!header||r.getElementById('cbTabs'))return;
 const names=[['home','Resumen'],['ai','IA'],['mini','Minijuegos'],['ascend','Ascensión'],['system','Sistema']];
 const style=document.createElement('style');
 style.textContent=`
 main{background:#121620!important;border-color:#333c4e!important;border-radius:14px!important;font:13px system-ui;color:#eef2f9}
 header{background:#1b2230!important;gap:6px!important}
 header strong{font-size:13px!important;line-height:1.3}
 button{background:#293346!important;border:1px solid #354156!important;color:#f0f4ff!important;font-size:12px;font-weight:600}
 button:hover{background:#3b4962!important}
 button:focus-visible,summary:focus-visible{outline:2px solid #9daaff;outline-offset:2px}
 button:disabled{opacity:.45;cursor:not-allowed}
 #cbDock{flex-shrink:0;padding:7px 10px;background:#171e2b;border-bottom:1px solid #303a4b}
 #cbMetrics{display:grid;grid-template-columns:1fr 1fr;gap:7px}
 #cbMetrics>div,.cbMiniCard{padding:8px 10px;border:1px solid #303a4b;border-radius:9px;background:#1c2534;min-width:0}
 #cbMetrics small,.cbMiniCard small{display:block;color:#aebbd0;font-size:10px;letter-spacing:.02em}
 #cbMetrics b{display:block;color:#f7f9ff;font-size:17px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
 #cbDashLine{font-size:11px;line-height:1.4;color:#b4c4dd;margin-top:5px}
 #cbTabs{display:grid;grid-template-columns:repeat(auto-fit,minmax(59px,1fr));gap:3px;padding:6px;background:#111722;border-bottom:1px solid #303a4b;flex-shrink:0}
 #cbTabs button{padding:7px 1px;border:0!important;min-width:0;font-size:10px;border-radius:6px;background:transparent!important;color:#aab9ce!important;white-space:nowrap;letter-spacing:-.15px}
 #cbTabs button[aria-selected=true]{background:#304161!important;color:#f1f5ff!important;box-shadow:inset 0 -2px #9daaff}
 #body{padding:9px!important;scrollbar-width:thin;scrollbar-color:#495871 #171e2b}
 .cbPage{min-width:0}
 .cbPage>details,.cbPage #cbLayout{background:#1c2534!important;border:1px solid #303a4b;padding:9px;margin:0 0 7px;border-radius:9px}
 .cbPage details summary{color:#c7d4fa;font-size:12px}
 .cbPage details details{background:#151c29;border:1px solid #303a4b}
 .cbPage p,.cbPage pre{overflow-wrap:anywhere}
 .cbPage textarea{max-width:100%}
 #cbQuickConnect{background:#1c2534;border-color:#35445d!important;border-radius:9px;margin:0 0 7px!important;overflow:visible}
 #cbQuickConnect strong{font-size:13px}
 #cbQuickConnect p{color:#afbdd1;font-size:11px!important}
 #quickConnect{background:#294966!important;border-color:#436687!important}
 #cbQuickConnect small{overflow-wrap:anywhere}
 #stats{background:#1c2534!important;border:1px solid #303a4b;padding:8px!important;line-height:1.5!important;font-size:11px}
 #controls{font-size:11px;color:#aebbd0;padding:5px 1px}
 #decisionBox{background:#1c2534!important;margin:7px 0!important;border-color:#879af9!important}
 #cbMiniGrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;margin-bottom:7px}
 .cbMiniCard h3{font-size:12px;margin:0 0 5px;color:#f3f6fd}
 .cbMiniCard b{display:block;font-size:13px;color:#c5d8f9;margin-bottom:4px}
 .cbMiniCard p{font-size:11px;color:#b3c1d5;margin:3px 0;line-height:1.4}
 #cbDashTitle{font-size:12px;font-weight:700;margin:0 0 7px;color:#b8c8e7}
 #cbDashNotice{font-size:11px;color:#f1cd85;margin:6px 0}
 #cbPetToggle,#cbPetPreview{margin:0 4px 7px 0}
 footer{padding:6px 9px!important;border-top:1px solid #303a4b;background:#171e2b}
 footer button{padding:5px 9px}
 #cbGrip{height:12px!important;font-size:10px}
 [hidden]{display:none!important}
`;
 r.append(style);
 const dock=document.createElement('div');dock.id='cbDock';dock.innerHTML='<div id="cbMetrics"><div><small>GALLETAS</small><b id="cbDashCash">—</b></div><div><small>GALLETAS / SEG</small><b id="cbDashCps">—</b></div></div><div id="cbDashLine"></div>';
 const nav=document.createElement('nav');nav.id='cbTabs';nav.setAttribute('role','tablist');nav.setAttribute('aria-label','Secciones de CookieBot');
 const existing=[...body.children],pages={},buttons={};let active='home';
 for(const [id,label] of names){
  const btn=document.createElement('button');btn.type='button';btn.id='cbTab-'+id;btn.dataset.cbTab=id;btn.textContent=label;btn.setAttribute('role','tab');btn.setAttribute('aria-controls','cbPage-'+id);nav.append(btn);buttons[id]=btn;
  const page=document.createElement('div');page.className='cbPage';page.id='cbPage-'+id;page.setAttribute('role','tabpanel');page.setAttribute('aria-labelledby',btn.id);page.hidden=true;body.append(page);pages[id]=page;
 }
 header.after(dock);dock.after(nav);
 function select(id,focus=false){if(!pages[id])return;active=id;for(const [key] of names){const on=key===id;pages[key].hidden=!on;buttons[key].setAttribute('aria-selected',String(on));buttons[key].tabIndex=on?0:-1;}body.scrollTop=0;if(focus)buttons[id].focus();}
 for(const [id] of names){buttons[id].onclick=()=>select(id);buttons[id].addEventListener('keydown',e=>{const i=names.findIndex(x=>x[0]===id);const next=e.key==='ArrowRight'?(i+1)%names.length:e.key==='ArrowLeft'?(i+names.length-1)%names.length:e.key==='Home'?0:e.key==='End'?names.length-1:null;if(next!==null){e.preventDefault();select(names[next][0],true);}});}
 function route(el){if(!el||el.parentNode!==body||Object.values(pages).includes(el))return;const page=pages[dashboardRoute(el.id)];if(el.id==='cbFullUpdate'){page.prepend(el);el.addEventListener('toggle',()=>{if(el.open&&active!=='system')select('system');});}else page.append(el);}
 existing.forEach(route);
 const layout=r.getElementById('cbLayout');if(layout)pages.system.append(layout);
 const home=pages.home,quick=r.getElementById('cbQuickConnect');if(quick)home.prepend(quick);const goal=r.getElementById('cbTowerGoal');if(goal)home.prepend(goal);
 const decision=r.getElementById('decisionBox');if(decision){const history=decision.querySelector('details');if(history)history.open=false;home.append(decision);}
 const stats=r.getElementById('stats');if(stats){const d=document.createElement('details');d.innerHTML='<summary>Estadísticas detalladas</summary>';stats.before(d);d.append(stats);}
 const obs=r.getElementById('cbObservatory');if(obs)pages.ai.prepend(obs);const dqnPanel=r.getElementById('cbDqn');if(dqnPanel)pages.ai.prepend(dqnPanel);
 const ai=r.getElementById('aiDetails');if(ai)ai.open=true;
 const mini=pages.mini;mini.innerHTML='<p id="cbDashTitle">Estado de los minijuegos</p><div id="cbMiniGrid"><div class="cbMiniCard"><h3>Jardín</h3><b id="cbDashGarden">—</b><p id="cbDashGardenInfo"></p></div><div class="cbMiniCard"><h3>Bolsa</h3><b id="cbDashMarket">—</b><p id="cbDashMarketInfo"></p><p id="cbDashMarketBank"></p></div><div class="cbMiniCard"><h3>Panteón</h3><b id="cbDashTemple">—</b><p id="cbDashTempleInfo"></p></div><div class="cbMiniCard"><h3>Grimorio</h3><b id="cbDashMagic">—</b><p id="cbDashMagicInfo"></p></div></div><small>Datos de la partida actual. Los indicadores no modifican el juego.</small>';
 const notice=document.createElement('p');notice.id='cbDashNotice';notice.hidden=true;home.append(notice);
 const pending=r.getElementById('rcPending'),rc=r.getElementById('cbRemoteControl');
 let lastPending=false;
 function pendingCheck(){const p=!!pending&&!pending.hidden;if(p&&!lastPending){select('system');if(rc){rc.open=true;rc.scrollIntoView({block:'nearest'});}}lastPending=p;notice.hidden=!p;notice.textContent=p?'Hay una orden remota pendiente de confirmación en Sistema.':'';}
 const observer=new MutationObserver(records=>{for(const record of records){if(record.type==='childList'){for(const n of record.addedNodes){if(n.nodeType===1)route(n);}}else if(record.type==='attributes'){pendingCheck();}}});
 // Only direct body children: compatible with older managers that append the update panel after the core starts.
 observer.observe(body,{childList:true});if(pending)observer.observe(pending,{attributes:true,attributeFilter:['hidden']});
 const $=id=>r.getElementById(id),set=(id,text)=>{const el=$(id);if(el&&el.textContent!==String(text))el.textContent=String(text);};
 const fmt=new Intl.NumberFormat('es-ES',{notation:'compact',maximumFractionDigits:2});
 const num=n=>Number.isFinite(Number(n))?fmt.format(Number(n)):'—';
 function render(){
  if(!host.isConnected)return;
  const d=bot.panelSnapshot(),g=window.Game,objects=g.Objects||{},m=n=>objects[n]?.minigame,level=n=>objects[n]?.level||0;
  set('cbDashCash',num(g.cookies));set('cbDashCps',num(g.cookiesPs));set('cbDashLine',(d.running?'● Activo':'○ Pausado')+' · '+d.stage+' · '+(d.assisted?'Partida asistida':'Sin aportación registrada')+' · '+num(Math.max(0,g.lumps||0))+' terrones · '+num(d.turboBuildings)+' lotes / '+num(d.turboUpgrades)+' mejoras · Dragón: '+d.dragonState+(d.veilActive?' · Velo protegido':'')+(d.challenge?.active?' · RENACER':''));
  if(active==='mini'){
   const farm=m('Farm'),bank=m('Bank'),temple=m('Temple'),magic=m('Wizard tower');
   set('cbDashGarden',farm?'Nivel '+level('Farm'):'Bloqueado');set('cbDashGardenInfo',farm?(bot.config.garden?'Activo':'Desactivado')+' · '+(d.gardenGoal||'Pendiente')+' · '+Object.values(farm.plants||{}).filter(p=>p?.unlocked).length+' semillas':'Sube una granja a nivel 1');
   set('cbDashMarket',bank?(bot.config.stock?'Activo':'Desactivado'):'Bloqueada');set('cbDashMarketInfo',bank?dashboardMarketStatus(d.marketStatus)+' · '+d.marketBuys+' compras / '+d.marketSells+' ventas':'Sube un banco a nivel 1');set('cbDashMarketBank',bank?'Saldo libre '+num(d.marketFree)+' · reserva '+num(d.marketReserve):'');
   const gods=temple?.slot?.map(id=>id<0?'Vacío':temple.godsById?.[id]?.name||'Dios '+id);
   set('cbDashTemple',temple?'Nivel '+level('Temple')+' · '+temple.swaps+' cambios':'Bloqueado');set('cbDashTempleInfo',temple?(bot.config.pantheon?'Activo':'Desactivado')+' · '+(gods||[]).join(' / '):'Sube un templo a nivel 1');
   set('cbDashMagic',magic?num(magic.magic)+' / '+num(magic.magicM)+' magia':'Bloqueado');set('cbDashMagicInfo',magic?(bot.config.spell?'Hechizos activos':'Desactivado'):'Sube una torre de magos a nivel 1');
  }
  pendingCheck();
 }
 select('home');render();
 const timer=setInterval(()=>{try{render();}catch(e){window.CBDiagnostics?.record('Panel 10.3',e);}},1000);
 const oldStop=bot.stop;bot.stop=function(...args){try{return oldStop.apply(this,args);}finally{clearInterval(timer);observer.disconnect();}};
})();

}catch(e){window.CBDiagnostics?.record("Inicio",e);throw e;}})();
