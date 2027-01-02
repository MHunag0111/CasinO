/* CasinO cosmetic catalog and shared economy. Earned credits only; no cash value. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.CasinoEconomy=factory()})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const ITEMS=[{id:'classic',type:'felt',name:'Club Emerald',price:0,art:'#174431',felt:'#184132',felt2:'#0e261c'},{id:'ruby',type:'felt',name:'Ruby Salon',price:160,art:'#6c2e32',felt:'#632e32',felt2:'#2a1519'},{id:'midnight',type:'felt',name:'Midnight Blue',price:220,art:'#263d65',felt:'#29415e',felt2:'#152339'},{id:'green',type:'back',name:'Founders',price:0,art:'#264e3b'},{id:'ivory',type:'back',name:'Ivory Crest',price:100,art:'#6a5b3e'},{id:'violet',type:'back',name:'Amethyst',price:180,art:'#52365c'},{"id":"obsidian","type":"felt","name":"Obsidian Lounge","price":350,"art":"#252631","felt":"#252631","felt2":"#15151c"},{"id":"royalblue","type":"felt","name":"Royal Sapphire","price":450,"art":"#203d79","felt":"#203d79","felt2":"#101d39"},{"id":"goldfelt","type":"felt","name":"Golden Palace","price":600,"art":"#75602b","felt":"#75602b","felt2":"#34270e"},{"id":"amethystfelt","type":"felt","name":"Amethyst Hall","price":500,"art":"#59316e","felt":"#59316e","felt2":"#241333"},{"id":"crimsonback","type":"back","name":"Crimson Ace","price":260,"art":"#872f42"},{"id":"goldback","type":"back","name":"Imperial Gold","price":500,"art":"#a77c32"},{"id":"iceback","type":"back","name":"Glacial Diamond","price":380,"art":"#477c99"},{"id":"onyxback","type":"back","name":"Black Crown","price":650,"art":"#22242b"}];
const TYPES={felt:'Table themes',back:'Card sets',chip:'Chip designs',frame:'Profile frames',theme:'Lobby themes',victory:'Victory effects'};
const RARITY=['Classic','Rare','Epic','Legendary','Mythic'];
const pattern=['lattice','rays','diamond','waves','ornate','stars'];
const themes=[
 ['verdigris','Verdigris','#286859','#102c28','Rare','lattice'],
 ['sangria','Velvet Rouge','#8c2b46','#361927','Rare','ornate'],
 ['ocean','Abyssal Blue','#235a8d','#12233e','Rare','waves'],
 ['plum','Midnight Orchid','#70528d','#28203d','Epic','stars'],
 ['copper','Copper Royale','#ae7047','#43281d','Epic','rays'],
 ['frost','Glacier Crown','#5597a7','#1b3c4a','Epic','diamond'],
 ['nebula','Nebula Night','#6446b1','#201435','Legendary','stars'],
 ['imperial','Imperial Sun','#b88b34','#392b15','Legendary','ornate'],
 ['obsidianlux','Obsidian Royale','#42495f','#171922','Legendary','diamond'],
 ['aurora','Aurora Diamond','#3d9c86','#292353','Mythic','waves'],
 ['eclipse','Velvet Eclipse','#ae3955','#21173c','Mythic','rays'],
 ['celestial','Celestial Palace','#8c80c9','#242646','Mythic','stars']
];
const defaults={felt:'classic',back:'green',chip:'chip-classic',frame:'frame-classic',theme:'theme-classic',victory:'victory-classic'};
const baseArt={chip:['Gold Standard','#b68b43','#49351a','◆'],frame:['Club Crest','#bba16d','#19352a','♠'],theme:['Club House','#17372a','#101714','♣'],victory:['Classic Shine','#c8a065','#3b2e1d','✦']};
for(const it of ITEMS){Object.assign(it,{rarity:it.price===0?'Classic':it.price>=500?'Legendary':it.price>=260?'Epic':'Rare',source:'shop',pattern:'lattice',symbol:it.type==='back'?'◇':'♣',secondary:it.felt2||'#17231b'})}
for(const [type,row] of Object.entries(baseArt)){let [name,art,secondary,symbol]=row;ITEMS.push({id:defaults[type],type,name,art,secondary,symbol,rarity:'Classic',price:0,source:'shop',pattern:'ornate'})}
const typeSuffix={felt:'Felt',back:'Deck',chip:'Chips',frame:'Frame',theme:'Lounge',victory:'Burst'};
const symbol={felt:'♣',back:'♠',chip:'C',frame:'♛',theme:'◆',victory:'✦'};
for(let i=0;i<themes.length;i++){const [id,name,art,secondary,rarity,pat]=themes[i];for(const [n,type] of Object.keys(TYPES).entries()){
 // Each theme has one design for every cosmetic slot.
 const source=i>=9?((i+n)%2===0?'weekly':'box'):i>=6&&(i+n)%3===0?'box':'shop';
 const price={Rare:180,Epic:340,Legendary:620,Mythic:980}[rarity]+n*20;
 ITEMS.push({id:type+'-'+id,type,family:id,name:name+' '+typeSuffix[type],art,secondary,symbol:symbol[type],rarity,source,pattern:pat,price,...(type==='felt'?{felt:art,felt2:secondary}:{})})
}}
// Preserve legacy IDs, art, prices and unlock sources. Associate their existing
// designs with matching families and generate only the previously missing slots.
const legacyFamilies=[
 ['classic','Club Emerald','#174431','#0e261c','Classic','ornate',Object.values(defaults)],
 ['ruby','Ruby Salon','#872f42','#2a1519','Rare','ornate',['ruby','crimsonback']],
 ['midnight','Midnight Blue','#29415e','#152339','Rare','stars',['midnight']],
 ['obsidian','Obsidian Lounge','#252631','#15151c','Epic','diamond',['obsidian','onyxback']],
 ['royalblue','Royal Sapphire','#203d79','#101d39','Epic','rays',['royalblue']],
 ['goldfelt','Golden Palace','#a77c32','#34270e','Legendary','ornate',['goldfelt','goldback']],
 ['amethyst','Amethyst Hall','#59316e','#241333','Legendary','stars',['amethystfelt','violet']],
 ['ivory','Ivory Crest','#a89a73','#3b3021','Rare','lattice',['ivory']],
 ['glacial','Glacial Diamond','#477c99','#1b3c4a','Epic','diamond',['iceback']]
];
for(const [id,name,art,secondary,rarity,pat,existing] of legacyFamilies){
 const members=ITEMS.filter(i=>existing.includes(i.id));
 for(const it of members)it.family=id;
 for(const [n,type] of Object.keys(TYPES).entries()){
  if(members.some(i=>i.type===type))continue;
  const price={Rare:180,Epic:340,Legendary:620,Mythic:980}[rarity]+n*20;
  ITEMS.push({id:type+'-'+id,type,family:id,name:name+' '+typeSuffix[type],art,secondary,symbol:symbol[type],rarity,source:'shop',pattern:pat,price,...(type==='felt'?{felt:art,felt2:secondary}:{})});
 }
}
// Arcade-exclusive cosmetics cannot be bought or pulled directly from ordinary cases.
for(const [n,type] of Object.keys(TYPES).entries()){
 const art=n%2?'#a56dda':'#d6a74b',secondary='#372244';
 ITEMS.push({id:type+'-arcade',type,family:'arcade',name:'Arcade Royale '+typeSuffix[type],art,secondary,symbol:symbol[type],rarity:n<3?'Epic':'Legendary',source:'arcade',pattern:n%2?'stars':'ornate',price:n<3?400:800,...(type==='felt'?{felt:'#483261',felt2:'#231a36'}:{})});
}
const FAMILIES=Object.fromEntries([...legacyFamilies,...themes,['arcade','Arcade Royale']].map(([id,name])=>[id,name]));
// Seasonal designs are kept separate from regular shop, weekly rotation, cases and arcade.
const SEASONS=[
 {id:'christmas2026',name:'Christmas 2026',start:Date.parse('2026-12-28T00:00:00+08:00'),end:Date.parse('2027-01-06T00:00:00+08:00'),names:["Santa's Ace",'Frosted Dice','Mistletoe Royale','The Merry Dealer'],art:['#9b313a','#86cde0','#247451','#b03a43'],secondary:['#143b2d','#1d3850','#721e30','#123827'],symbols:['♠','⚄','❄','✦']},
 {id:'newyear2027',name:'New Year 2027',start:Date.parse('2026-12-31T00:00:00+08:00'),end:Date.parse('2027-01-11T00:00:00+08:00'),names:['Midnight Royale','Golden Fortune','The Final Countdown','The First Ace'],art:['#47465a','#d4a64f','#b99958','#ffd27c'],secondary:['#14131c','#382c16','#14141d','#16141a'],symbols:['♠','◆','✦','♛']}
];
TYPES.title='Player titles';
const seasonalTypes=['back','chip','frame','title'],seasonalChannels=['gift','shop','challenge','completion'],seasonalGoal=10;
for(const e of SEASONS){FAMILIES[e.id]=e.name;for(let j=0;j<4;j++)ITEMS.push({id:e.id+'-'+seasonalChannels[j],type:seasonalTypes[j],family:e.id,name:e.names[j],art:e.art[j],secondary:e.secondary[j],symbol:e.symbols[j],rarity:'Legendary',source:'seasonal',seasonal:e.id,channel:seasonalChannels[j],pattern:e.id==='christmas2026'?'snow':'fireworks',price:j===1?200:0})}
const seasonalActive=(e,at)=>at>=e.start&&at<e.end;
const seasonalItems=e=>ITEMS.filter(i=>i.seasonal===e.id);
function seasonalGrant(p,id){if(!p.owned.includes(id))p.owned.push(id)}
function seasonalComplete(p,e){const list=seasonalItems(e);if(list.slice(0,3).every(i=>p.owned.includes(i.id)))seasonalGrant(p,list[3].id)}
function seasonalLogin(p,now){for(const e of SEASONS)if(seasonalActive(e,now)){seasonalGrant(p,e.id+'-gift');seasonalComplete(p,e)}}
function seasonalHand(p,now){for(const e of SEASONS)if(seasonalActive(e,now)){p.seasonal??={};const n=p.seasonal[e.id]=Math.min(seasonalGoal,(p.seasonal[e.id]||0)+1);if(n>=seasonalGoal)seasonalGrant(p,e.id+'-challenge');seasonalComplete(p,e)}}
function seasonalShop(now=Date.now()){return SEASONS.filter(e=>seasonalActive(e,now)).flatMap(e=>seasonalItems(e).filter(i=>i.channel==='shop'))}
function seasonalView(p,now=Date.now()){return SEASONS.map(e=>({id:e.id,name:e.name,start:e.start,end:e.end,active:seasonalActive(e,now),progress:p.seasonal?.[e.id]||0,goal:seasonalGoal,items:seasonalItems(e).map(i=>({...i,owned:p.owned.includes(i.id)}))}))}
const item=id=>ITEMS.find(i=>i.id===id);
const DAY=86400000, OFFSET=8*3600000, day=now=>Math.floor((now+OFFSET)/DAY), week=now=>Math.floor((day(now)+3)/7);
const today=(now=Date.now())=>day(now);
const TICKETS={common:{name:'Common',mult:1},rare:{name:'Rare',mult:2},epic:{name:'Epic',mult:4},legendary:{name:'Legendary',mult:8}};
const ARCADE={
 wheel:{name:'Lucky Wheel',weights:[50,30,15,5],amounts:[10,20,35,65],description:'Spin the wheel and reveal its reward.'},
 scratch:{name:'Scratch Cards',weights:[40,35,20,5],amounts:[12,18,30,65],description:'Scratch nine tiles to find the matching trio.'},
 mystery:{name:'Mystery Cards',weights:[40,30,20,10],amounts:[8,15,26,60],description:'Choose one of three sealed cards.'},
 dice:{name:'Lucky Dice',weights:[10,16,7,3],amounts:[10,16,28,55],description:'Roll two dice. The sum determines the reward tier.'}
};
const levelAt=x=>1+Math.floor((Math.sqrt(9025+20*Math.max(0,Number(x)||0))-95)/10);
function rankAt(rp){let n=0;while(n<93&&rp>=100*(n+1)+5*(n+1)*n/2)n++;return n;}
const ticketAtLevel=l=>l%20===0?'legendary':l%10===0?'epic':l%5===0?'rare':'common';
function ticketGrant(p,tier,count=1){if(Object.hasOwn(TICKETS,tier)&&Number.isSafeInteger(count)&&count>0)p.arcadeTickets[tier]+=count;}
function arcadeMilestones(p){
 const level=levelAt(p.xp),rank=rankAt(p.rp);
 for(let l=p.arcadeBestLevel+1;l<=level;l++)ticketGrant(p,ticketAtLevel(l));
 for(let r=p.arcadeBestRank+1;r<=rank;r++)ticketGrant(p,r===93?'legendary':r%4===0?'epic':'rare');
 p.arcadeBestLevel=Math.max(p.arcadeBestLevel,level);p.arcadeBestRank=Math.max(p.arcadeBestRank,rank);
}
function arcadeOdds(game,tier){
 if(!Object.hasOwn(ARCADE,game)||!Object.hasOwn(TICKETS,tier))throw Error('Invalid arcade game or ticket.');
 const a=ARCADE[game],sum=a.weights.reduce((x,y)=>x+y,0),mult=TICKETS[tier].mult;
 return a.weights.map((w,i)=>({index:i,percent:100*w/sum,credits:a.amounts[i]*mult,cosmetic:i===3&&['epic','legendary'].includes(tier)}));
}
function playArcade(p,game,tier,seq,choice=null,random=Math.random,now=Date.now()){
 ensure(p);const odds=arcadeOdds(game,tier);
 if(game==='mystery'){if(!Number.isInteger(choice)||choice<0||choice>2)throw Error('Choose one card.');}else if(choice!==null)throw Error('Unexpected arcade choice.');
 if(!Number.isSafeInteger(seq)||seq<0)throw Error('Invalid arcade receipt.');
 const last=p.arcadeHistory[0];
 if(seq===p.arcadeSeq-1&&last?.seq===seq&&last.game===game&&last.tier===tier&&last.choice===choice)return structuredCloneJSON(last);
 if(seq!==p.arcadeSeq)throw Error('Arcade has changed. Refresh and try again.');
 if(p.arcadeTickets[tier]<1)throw Error('No '+TICKETS[tier].name+' tickets available.');
 const pick=n=>Math.min(n-1,Math.max(0,Math.floor(random()*n)));
 let index=0,dice=null,tiles=null;
 if(game==='dice'){dice=[1+pick(6),1+pick(6)];const total=dice[0]+dice[1];index=total<=5?0:total<=8?1:total<=10?2:3;}
 else{let x=pick(100);for(;index<3;index++){x-=ARCADE[game].weights[index];if(x<0)break}}
 const option=odds[index],reward={credits:option.credits};
 if(option.cosmetic){const rarity=tier==='epic'?'Epic':'Legendary',pool=ITEMS.filter(i=>i.source==='arcade'&&i.rarity===rarity&&!p.owned.includes(i.id));if(pool.length){delete reward.credits;reward.item=pool[pick(pool.length)].id;reward.rarity=rarity;}}
 if(game==='scratch'){tiles=[index,index,index,...[0,1,2,3].filter(k=>k!==index).flatMap(k=>[k,k])];for(let i=tiles.length-1;i>0;i--){const j=pick(i+1);[tiles[i],tiles[j]]=[tiles[j],tiles[i]];}}
 p.arcadeTickets[tier]--;if(reward.item)p.owned.push(reward.item);else p.credits=Math.round((p.credits+reward.credits)*100)/100;
 const receipt={seq,game,tier,choice,index,dice,tiles,reward,at:now};p.arcadeSeq++;p.arcadeHistory.unshift(receipt);p.arcadeHistory=p.arcadeHistory.slice(0,30);return structuredCloneJSON(receipt);
}
const structuredCloneJSON=x=>JSON.parse(JSON.stringify(x));
function ensure(p){p.credits=Math.round((Number(p.credits)||0)*100)/100;p.owned=Array.isArray(p.owned)?p.owned:[];for(const [type,id] of Object.entries(defaults)){if(!p.owned.includes(id))p.owned.push(id);if(!item(p[type])||item(p[type]).type!==type||!p.owned.includes(p[type]))p[type]=id}
 if(item(p.title)?.type!=='title'||!p.owned.includes(p.title))delete p.title;
 p.boxes={club:0,royal:0,imperial:0,...p.boxes};p.daily=p.daily&&typeof p.daily==='object'?p.daily:{last:-1,cycle:0};p.daily.last=Number.isInteger(p.daily.last)?p.daily.last:-1;p.daily.cycle=Number.isInteger(p.daily.cycle)?Math.max(0,Math.min(6,p.daily.cycle)):0;
 p.missions=p.missions&&typeof p.missions==='object'?p.missions:{day:-1,hands:0,wins:0,modes:[],claimed:[]};p.reveals=Array.isArray(p.reveals)?p.reveals:[];
 if(!p.arcadeTickets||typeof p.arcadeTickets!=='object')p.arcadeTickets={common:1,rare:0,epic:0,legendary:0};
 for(const tier of Object.keys(TICKETS))if(!Number.isSafeInteger(p.arcadeTickets[tier])||p.arcadeTickets[tier]<0)p.arcadeTickets[tier]=0;
 p.arcadeHistory=Array.isArray(p.arcadeHistory)?p.arcadeHistory.slice(0,30):[];p.arcadeSeq=Number.isSafeInteger(p.arcadeSeq)&&p.arcadeSeq>=0?p.arcadeSeq:0;
 if(!Number.isInteger(p.arcadeBestLevel)||p.arcadeBestLevel<1)p.arcadeBestLevel=levelAt(p.xp);
 if(!Number.isInteger(p.arcadeBestRank)||p.arcadeBestRank<0)p.arcadeBestRank=rankAt(p.rp);
 return p}
// Fictional wallet: store the remaining table balance as whole chips.
function buyIn(p,id,credits){ensure(p);if(p.tableWallet)throw Error('A practice table is already open.');if(!Number.isInteger(credits)||credits<1||credits>1000)throw Error('Choose 1–1,000 whole credits.');const cents=Math.round(p.credits*100);if(cents<credits*100)throw Error('Not enough credits.');p.credits=(cents-credits*100)/100;p.tableWallet={id,chips:credits*100};}
function checkpoint(p,id,chips){if(p.tableWallet?.id!==id)throw Error('Table wallet has changed.');if(!Number.isSafeInteger(chips)||chips<0)throw Error('Invalid chip balance.');p.tableWallet.chips=chips;}
function cashOut(p,id){ensure(p);if(!p.tableWallet||p.tableWallet.id!==id)return 0;const chips=p.tableWallet.chips;p.credits=(Math.round(p.credits*100)+chips)/100;delete p.tableWallet;return chips;}
function claimAllowance(p,now=Date.now()){ensure(p);if(p.allowanceDay>=day(now))throw Error('Daily 5 credits already claimed.');p.allowanceDay=day(now);p.credits=(Math.round(p.credits*100)+500)/100;return {credits:5};}
function dailyState(p,now=Date.now()){ensure(p);if(p.missions.day!==day(now))p.missions={day:day(now),hands:0,wins:0,modes:[],claimed:[]};return p.missions}
function hash(x){let h=2166136261;for(let c of String(x)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0}
function deals(now=Date.now()){let d=day(now);return ITEMS.filter(i=>i.price>0&&i.source==='shop').sort((a,b)=>hash(d+':'+a.id)-hash(d+':'+b.id)||a.id.localeCompare(b.id)).slice(0,4).map((i,n)=>({id:i.id,price:Math.ceil(i.price*(.65+n*.08)),discount:Math.round((1-Math.ceil(i.price*(.65+n*.08))/i.price)*100)}))}
function weekly(now=Date.now()){let w=week(now);return ITEMS.filter(i=>i.source==='weekly').sort((a,b)=>hash(w+':'+a.id)-hash(w+':'+b.id)||a.id.localeCompare(b.id)).slice(0,3)}
function buy(p,id,offer='standard',now=Date.now()){ensure(p);const i=item(id);if(!i)throw Error('Unknown cosmetic.');if(p.owned.includes(id))return;
 let cost=i.price;
 if(offer==='deal'){const d=deals(now).find(x=>x.id===id);if(!d)throw Error('This deal has expired. Refresh the shop.');cost=d.price}
 else if(offer==='seasonal'){if(!seasonalShop(now).some(x=>x.id===id))throw Error('This seasonal cosmetic is unavailable.')}
 else if(offer==='weekly'){if(!weekly(now).some(x=>x.id===id))throw Error('This exclusive is not in the current rotation.')}
 else if(offer!=='standard'||i.source!=='shop')throw Error('This cosmetic must be earned or unlocked during its rotation.');
 if(!Number.isSafeInteger(cost)||cost<0||p.credits<cost)throw Error('Not enough earned credits.');p.credits-=cost;p.owned.push(id);for(const e of SEASONS)if(seasonalActive(e,now))seasonalComplete(p,e)}
function equip(p,id){ensure(p);let i=item(id);if(!i)throw Error('Unknown cosmetic.');if(!p.owned.includes(id))throw Error('Unlock this cosmetic first.');p[i.type]=id}
const LOGIN=[{credits:20,ticket:'common'},{credits:30,ticket:'common'},{box:'club',ticket:'rare'},{credits:40,ticket:'common'},{credits:50,ticket:'common'},{box:'club',ticket:'rare'},{box:'royal',credits:75,ticket:'epic'}];
function claimDaily(p,now=Date.now()){ensure(p);if(p.daily.last>=day(now))throw Error('Today’s reward has already been claimed.');let r=LOGIN[p.daily.cycle];p.daily.last=day(now);p.daily.cycle=(p.daily.cycle+1)%LOGIN.length;grant(p,r);seasonalLogin(p,now);return r}
const MISSIONS=[{id:'hands',title:'Table regular',desc:'Complete 3 practice hands',goal:3,progress:m=>m.hands,reward:{credits:25,ticket:'common'}},{id:'win',title:'Win a hand',desc:'Finish 1 practice hand ahead',goal:1,progress:m=>m.wins,reward:{credits:20,ticket:'common'}},{id:'modes',title:'Club tour',desc:'Complete hands in 2 different games',goal:2,progress:m=>m.modes.length,reward:{box:'club',ticket:'rare'}}];
function grant(p,r){if(r.credits)p.credits+=r.credits;if(r.box)p.boxes[r.box]+=(r.count||1);if(r.ticket)ticketGrant(p,r.ticket)}
function claimMission(p,id,now=Date.now()){let m=dailyState(p,now),task=MISSIONS.find(x=>x.id===id);if(!task||task.progress(m)<task.goal||m.claimed.includes(id))throw Error('Mission reward not available.');m.claimed.push(id);grant(p,task.reward);return task.reward}
function onHand(p,mode,net,now=Date.now()){let m=dailyState(p,now);m.hands++;seasonalHand(p,now);if(net>0)m.wins++;if(!m.modes.includes(mode))m.modes.push(mode);if(p.hands%5===0)p.boxes.club++;if(p.hands%25===0)p.boxes.royal++;if(p.hands%100===0)p.boxes.imperial++;arcadeMilestones(p)}
const BOXES={
 club:{name:'Club Case',desc:'Earned every 5 completed practice hands, through missions and login rewards.',weights:{Rare:70,Epic:25,Legendary:5},creditRange:[40,160],ticketWeights:{common:65,rare:25,epic:8,legendary:2},art:'#b99154',secondary:'#3b2b19'},
 royal:{name:'Royal Case',desc:'Earned every 25 completed hands and on the seventh login claim.',weights:{Rare:20,Epic:60,Legendary:20},creditRange:[80,320],ticketWeights:{common:15,rare:50,epic:28,legendary:7},art:'#9c7ce5',secondary:'#37214e'},
 imperial:{name:'Imperial Case',desc:'Earned every 100 completed practice hands.',weights:{Epic:45,Legendary:40,Mythic:15},creditRange:[150,600],ticketWeights:{common:0,rare:5,epic:35,legendary:60},art:'#e6ba70',secondary:'#55321d'}
};
function pool(p,rarity){return ITEMS.filter(i=>i.source!=='weekly'&&i.source!=='arcade'&&i.source!=='seasonal'&&i.price>0&&i.rarity===rarity&&!p.owned.includes(i.id))}
function boxOdds(p,id){ensure(p);let b=Object.hasOwn(BOXES,id)?BOXES[id]:null;if(!b)return [];let eligible=Object.entries(b.weights).filter(([r])=>pool(p,r).length);let sum=eligible.reduce((s,[,w])=>s+w,0);return sum?eligible.map(([rarity,w])=>({rarity,percent:w/sum*100})):[]}
// When the cosmetic pool is exhausted, choose a non-empty reward bundle.
const CASE_FALLBACK={credits:50,tickets:20,both:30};
function weightedKey(weights,random){const entries=Object.entries(weights).filter(([,w])=>w>0);let roll=random()*entries.reduce((sum,[,w])=>sum+w,0);for(const [key,w] of entries){roll-=w;if(roll<0)return key}return entries.at(-1)[0]}
function rangeRoll(min,max,random){return min+Math.min(max-min,Math.floor(random()*(max-min+1)))}
function open(p,id,count=1,random=Math.random,now=Date.now()){
 ensure(p);let b=Object.hasOwn(BOXES,id)?BOXES[id]:null;if(!b||!Number.isInteger(count)||count<1||count>5||p.boxes[id]<count)throw Error('Not enough cases.');
 let results=[];for(let j=0;j<count;j++){
  p.boxes[id]--;let odds=boxOdds(p,id),r={},ticketMax=0;
  if(!odds.length){
   const kind=weightedKey(CASE_FALLBACK,random);
   if(kind!=='tickets'){r.credits=rangeRoll(...b.creditRange,random);p.credits=Math.round((p.credits+r.credits)*100)/100}
   if(kind!=='credits')ticketMax=kind==='tickets'?3:2;
  }else{
   const rarity=weightedKey(Object.fromEntries(odds.map(o=>[o.rarity,o.percent])),random),list=pool(p,rarity),i=list[rangeRoll(0,list.length-1,random)];
   p.owned.push(i.id);r={item:i.id,rarity:i.rarity};ticketMax=1;
  }
  if(ticketMax){r.ticket=weightedKey(b.ticketWeights,random);r.ticketCount=ticketMax===1?1:rangeRoll(1,ticketMax,random);ticketGrant(p,r.ticket,r.ticketCount)}
  results.push(r);p.reveals.unshift({...r,box:id,at:now});
 }
 p.reveals=p.reveals.slice(0,30);return results;
}
function snapshot(p,now=Date.now()){ensure(p);dailyState(p,now);return {day:day(now),deals:deals(now),weekly:weekly(now).map(i=>i.id)}}
return {SEASONS,seasonalShop,seasonalView,ITEMS,TYPES,FAMILIES,RARITY,defaults,item,ensure,buyIn,checkpoint,cashOut,claimAllowance,day,today,week,deals,weekly,buy,equip,LOGIN,claimDaily,MISSIONS,claimMission,dailyState,onHand,BOXES,CASE_FALLBACK,boxOdds,open,snapshot,TICKETS,ARCADE,arcadeOdds,playArcade};
});

