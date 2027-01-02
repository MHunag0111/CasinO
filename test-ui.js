/* DOM-independent client wiring smoke test. Not a rendering or accessibility test. */
'use strict';
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),E=require('./engine.js');
const nodes=new Map(),events={},jobs=new Map(),data=new Map();let j=0;
function node(q){if(!nodes.has(q))nodes.set(q,{innerHTML:'',textContent:'',hidden:false,value:'',dataset:{},classList:{add(){},remove(){},toggle(){}},style:{setProperty(){}}});return nodes.get(q);}
const env={window:{CasinO:E,CasinoCrests:require('./crests.js'),CasinoEconomy:require('./economy.js')},document:{querySelector:node,querySelectorAll:()=>[],documentElement:{style:{setProperty(){}}},addEventListener:(type,cb)=>events[type]=cb},location:{protocol:'file:'},localStorage:{getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)},setTimeout:(f,ms)=>{let id=++j;jobs.set(id,{f,ms});return id},clearTimeout:id=>jobs.delete(id),setInterval:()=>0,clearInterval(){},Math,Date,console,navigator:{}};
vm.createContext(env);vm.runInContext(fs.readFileSync(__dirname+'/app.js','utf8').replace(/\}\)\(\);\s*$/,'globalThis.testAnimateCards=animateCards;globalThis.testMotionEnd=motionEnd;globalThis.testRevealGate=revealGate;globalThis.testNotifyProgress=notifyProgress;globalThis.testCloudCommand=cloudCommand;globalThis.testProfile=()=>profile;globalThis.testDiceArt=diceArt;globalThis.testDeckDesign=deckDesign;globalThis.testCosmeticArt=cosmeticArt;globalThis.testCard=card;globalThis.testRevealRewardArt=revealRewardArt;})();'),env);
const html=()=>node('#main').innerHTML;
const click=(d)=>events.click({target:{closest:()=>({dataset:d,disabled:false})},preventDefault(){}});
const enter=mode=>{click({start:mode});assert.ok(node('#modal-content').innerHTML.includes('Buy in'));node('#buyInAmount').value='5';node('#buyInConfirm').onclick()};
const active=(type)=>[...html().matchAll(/<button\b[^>]*>/g)].find(m=>m[0].includes('data-act="'+type+'"')&&!m[0].includes('disabled'));
const tick=()=>{let entry=[...jobs].find(([_,job])=>job.ms>=1500&&job.ms<2400);if(!entry)return false;jobs.delete(entry[0]);entry[1].f();return true}
assert.ok(html().includes('The table is yours.'));
click({start:'blackjack'});assert.ok(node('#modal-content').innerHTML.includes('Buy in'));click({buyInPreset:'10'});assert.equal(node('#buyInAmount').value,'10');assert.ok(node('#buyInPreview').textContent.includes('1,000 chips'));node('#buyInCancel').onclick();assert.ok(html().includes('The table is yours.'));assert.equal(JSON.parse(data.get('casino-profile-v050')).credits,300);

for(let mode of ['holdem','blackjack','draw','doubt']){
 enter(mode);assert.ok(html().includes('class="table"'));assert.ok(html().includes('data-click="tableRules"'));assert.ok(html().includes('action-dock'));click({click:'tableRules'});assert.ok(node('#modal-content').innerHTML.includes('table-rules'));if(mode==='doubt'){click({tutorialNext:'1'});assert.ok(node('#modal-content').innerHTML.includes('Example 1 / 3'));click({tutorialAnswer:'1'});assert.ok(node('#modal-content').innerHTML.includes('Correct!'));click({tutorialNext:'1'});click({tutorialAnswer:'0'});assert.ok(node('#modal-content').innerHTML.includes('Not quite.'));click({tutorialNext:'1'});click({tutorialAnswer:'1'});assert.ok(node('#modal-content').innerHTML.includes('Back to table'));}click({tutorialClose:'1'});assert.equal(node('#modal').hidden,true);
 let loops=0;while(!html().includes('class="result"')){
  if(++loops>100)throw Error('No result '+mode);
  let act=['wager','stand','check','call','draw','challenge','claim','fold'].find(active);
  if(!act){assert.ok(tick(),'Bot timer expected');continue}
  if(act==='wager'){assert.ok(html().includes('type="range"'));node('#betAmount').value='30';events.input({target:{id:'betAmount',value:'30'}});assert.equal(node('#betAmountValue').textContent,'30 chips');click({act})}
  else if(act==='claim'){node('#bidSuit').value='S';node('#bidCount').value='1';node('#bidStake').value='5';click({act})}
  else if(act==='draw'){click({card:'2'});assert.ok(html().includes('aria-pressed="true"'));click({act})}
  else click({act});
 }
 assert.ok(html().includes('Hand rewards'));assert.ok(html().includes('Table chips'));assert.ok(html().includes('XP'));assert.ok(html().includes('Credits'));assert.ok(html().includes('RP'));click({page:'lobby'});assert.equal(node('#modal').hidden,false);node('#yesModal').onclick();assert.ok(html().includes('Choose a table'));
}
let p=JSON.parse(data.get('casino-profile-v050'));assert.equal(p.hands,4);assert.equal(Object.keys(p.played).length,4);assert.ok(p.ach.includes('all'));
// Deterministic equation builder: replay the actual clickable number and operator controls.
const originalMake=E.make, originalBot=E.botAction;
E.botAction=g=>g.mode==='equation'&&['bet1','bet2'].includes(g.phase)?{type:E.legal(g).check?'check':'call'}:originalBot(g);
let eqGame;
E.make=(...args)=>{eqGame=originalMake(...args);return eqGame};
enter('equation');click({click:'tableRules'});click({tutorialNext:'1'});assert.ok(node('#modal-content').innerHTML.includes('8 ÷ 2 + 3 − 4'));click({tutorialAnswer:'1'});assert.ok(node('#modal-content').innerHTML.includes('Correct!'));click({tutorialNext:'1'});click({tutorialAnswer:'1'});click({tutorialNext:'1'});click({tutorialAnswer:'1'});assert.ok(node('#modal-content').innerHTML.includes('Back to table'));click({tutorialClose:'1'});
let steps=0;
while(!html().includes('class="result"')){
 assert.ok(++steps<100,'Equation UI terminates');
 if(active('replace')){click({act:'replace',op:eqGame.players[0].ops.find(o=>o==='+'||o==='−')});continue}
 if(eqGame.actor===0&&eqGame.phase==='build'){
  const b=E.equation.solve(eqGame.players[0]);
  assert.ok(html().includes('Build your equation'));
  if(!b.low){click({act:'pass'});continue}
  click({eqChoice:'swing'});
  for(const k of ['low','high']){
   click({eqEdit:k});
   for(const t of b[k].tokens){if(t.root)click({eqRoot:'1'});click(t.kind==='n'?{eqNumber:String(t.i)}:{eqOp:String(t.i)})}
  }
  assert.ok(active('declare'),'Valid Swing becomes submittable');
  click({act:'declare'});continue
 }
 let act=['check','call','fold'].find(active);
 if(act)click({act});else assert.ok(tick(),'Equation bot timer expected');
}
assert.equal(eqGame.players.reduce((n,p)=>n+p.stack,0),1500);
click({page:'lobby'});node('#yesModal').onclick();
p=JSON.parse(data.get('casino-profile-v050'));assert.equal(p.hands,5);assert.ok(p.ach.includes('all5'));assert.equal(node('#progressNotice').hidden,false);assert.ok(node('#progressNotice').innerHTML.includes('Level up!'));assert.ok(node('#progressNotice').innerHTML.includes('<strong>2</strong>'));click({click:'dismissProgress'});assert.equal(node('#progressNotice').hidden,true);
E.make=originalMake;E.botAction=originalBot;
console.log('Equation builder integration passed: number/operator clicks, root selection, Swing submission and five-game achievement.');
click({page:'collection'});assert.ok(html().includes('Table themes'));assert.ok(html().includes(' / 140'));assert.equal((html().match(/class="cosmetic-tile"/g)||[]).length,140);
events.change({target:{id:'collectionFamily',value:'nebula'}});
assert.equal((html().match(/class="cosmetic-tile"/g)||[]).length,6);
assert.ok(html().includes('Nebula Night Burst'));
click({collectionFilter:'chip'});assert.equal((html().match(/class="cosmetic-tile"/g)||[]).length,1);
events.change({target:{id:'collectionFamily',value:'all'}});click({collectionFilter:'all'});assert.equal((html().match(/class="cosmetic-tile"/g)||[]).length,140);
click({page:'shop'});assert.ok(html().includes('Daily deals'));assert.ok(html().includes('Weekly exclusives'));
click({buy:'ivory',offer:'standard'});assert.equal(node('#modal').hidden,false);node('#yesModal').onclick();p=JSON.parse(data.get('casino-profile-v050'));assert.equal(p.back,'ivory');
// All existing deck IDs provide a matching face, with accessible ink on both paper stops.
const eco=env.window.CasinoEconomy;
function luminance(hex){const rgb=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);return .2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2]}
const contrast=(a,b)=>(Math.max(luminance(a),luminance(b))+.05)/(Math.min(luminance(a),luminance(b))+.05);
const deckItems=eco.ITEMS.filter(i=>i.type==='back'),palettes=new Set();
for(const i of deckItems){const style=env.testDeckDesign(i);palettes.add(style['--face-paper']+style['--face-paper2']);for(const ink of ['--face-ink','--face-red'])for(const paper of ['--face-paper','--face-paper2'])assert.ok(contrast(style[ink],style[paper])>=4.5,i.id+' '+ink);const art=env.testCosmeticArt(i);assert.ok(art.includes('cosmetic-ornament'));assert.ok(art.includes('deck-preview-front'));assert.ok(art.includes('deck-pattern-'+i.pattern));}
assert.equal(palettes.size,deckItems.length);
click({page:'lobby'});assert.ok(html().includes('data-deck="ivory"'));assert.ok(html().includes('data-chip="chip-classic"'));assert.ok(html().includes('hero-deck-back'));assert.ok(html().includes('court-suit'));
const player=env.testProfile(),savedChip=player.chip;player.owned.push('chip-nebula');eco.equip(player,'chip-nebula');click({page:'lobby'});assert.ok(html().includes('data-chip="chip-nebula"'));assert.ok(html().includes('<div class="hero-chip">C</div>'));const seasonalChip=eco.ITEMS.find(i=>i.type==='chip'&&i.symbol==='⚄');assert.ok(seasonalChip);player.owned.push(seasonalChip.id);eco.equip(player,seasonalChip.id);click({page:'lobby'});assert.ok(html().includes('data-chip="'+seasonalChip.id+'"'));assert.ok(html().includes('<div class="hero-chip">C</div>'));player.owned=player.owned.filter(x=>x!==seasonalChip.id);eco.equip(player,savedChip);player.owned=player.owned.filter(x=>x!=='chip-nebula');
const face=env.testCard({id:'H13',s:'H',r:13},{large:true});assert.ok(face.includes('deck-face'));assert.ok(face.includes('red'));assert.ok(face.includes('♥'));assert.ok(env.testCard(null).includes('back'));assert.ok(!env.testCard(null).includes('deck-face'));
click({page:'collection'});click({cosmeticPreview:'ivory'});assert.ok(node('#modal-content').innerHTML.includes('Front & back equipped together'));assert.ok(node('#modal-content').innerHTML.includes('deck-preview-front'));node('#closeCosmetic').onclick();
console.log('Coordinated decks: all face palettes, contrast, dual preview, live equipped hero card/chip and hidden back passed.');
click({page:'daily'});assert.ok(html().includes('Seven-claim calendar'));click({daily:'1'});p=JSON.parse(data.get('casino-profile-v050'));assert.equal(p.daily.cycle,1);let afterDaily=p.credits;click({daily:'1'});assert.equal(JSON.parse(data.get('casino-profile-v050')).credits,afterDaily);
click({page:'cases'});assert.ok(html().includes('Club Case'));assert.ok(p.boxes.club>=1);click({openCase:'club',count:'1'});p=JSON.parse(data.get('casino-profile-v050'));assert.equal(p.reveals.length,1);
click({page:'collection'});click({collectionFilter:'chip'});assert.ok(html().includes('Gold Standard'));

click({page:'profile'});node('#nameInput').value='Matthew';click({click:'saveName'});assert.ok(html().includes('Matthew'));console.log('Client wiring smoke test passed: four complete hands, draw selection, profile, achievements, collection and exit modal.');


assert.equal((html().match(/data-rank-preview=/g)||[]).length,95);assert.ok(html().includes('Eternal Ascendant'));click({rankPreview:'93'});assert.equal(node('#modal').hidden,false);assert.ok(node('#modal-content').innerHTML.includes('God of Gamblers'));assert.ok(node('#modal-content').innerHTML.includes('30,690 RP'));node('#closeRankPreview').onclick();assert.equal(node('#modal').hidden,true);console.log('All 94 rank crests, featured rank and enlarged preview verified.');

const crestArt=require('./crests.js');const illustrations=Array.from({length:94},(_,i)=>crestArt.render(i,'test'));assert.equal(new Set(illustrations).size,94);assert.equal(crestArt.themes.length,25);for(let i=0;i<94;i++){assert.ok(illustrations[i].includes('data-crest-index=\"'+i+'\"'));assert.ok(illustrations[i].includes('viewBox=\"0 0 112 128\"'))}

// Rank labels, crest marks and RP order must match after the division rename.
for(const [i,label,rp] of [[0,"I",0],[1,"II",100],[2,"III",205],[3,"IV",315]]){assert.ok(html().includes('aria-label="Bronze '+label+', '+rp+' RP'));assert.ok(illustrations[i].includes('>'+label+'</text>'))}
assert.ok(html().includes('aria-label="Silver I, 430 RP'));
console.log("Rank divisions verified from I through IV with unchanged RP thresholds.");


// Regression: changed cards are covered during the stagger and preserve their
// original timeline across repeated renders, including an interrupted flip.
const animationNode=()=>{const classes=new Set();return {classes,style:{setProperty(k,v){this[k]=v}},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k)},addEventListener(){}}};
const animate=env.testAnimateCards;
let first=[animationNode(),animationNode()],labels=['Hidden card','A spades'];
let cardActive=animate(first,labels,null,1000,false);
assert.ok(first[1].classes.has('club-reveal'));assert.equal(first[1].style['--card-motion-delay'],'45ms');
let next=[animationNode(),animationNode()];cardActive=animate(next,labels,{values:labels,active:cardActive},1100,false);
assert.ok(next[1].classes.has('club-reveal'));assert.equal(next[1].style['--card-motion-delay'],'-55ms');
let done=[animationNode(),animationNode()];animate(done,labels,{values:labels,active:cardActive},2100,false);assert.equal(done[1].style.animation,'none');assert.ok(!done[1].classes.has('club-reveal'));
let reduced=[animationNode(),animationNode()];animate(reduced,labels,null,1000,true);assert.ok(!reduced[1].classes.has('club-reveal'));
const css=fs.readFileSync(__dirname+'/style.css','utf8');assert.ok(css.includes('z-index:5; border:3px double'));assert.ok(css.includes('animation:club-face 720ms steps(1,end) var(--card-motion-delay,0ms) both'));console.log('Card reveal cover, stagger, rerender continuity and reduced motion passed.');

{
// New cards deal then flip; existing hidden cards reveal without dealing.
// Added opponent cards do not shift stable slots or restart unaffected motions.
assert.ok(first[0].style.animation.startsWith('club-deal'));assert.ok(first[1].style.animation.startsWith('club-draw-flip'));
let a=[animationNode(),animationNode()],v=['hidden','card:S2'],k=['seat-1:0','seat-0:0'];let motions=animate(a,v,null,0,false,k);
let b=[animationNode(),animationNode(),animationNode()],w=['hidden:draw1','hidden','card:S2'],j=['seat-1:0','seat-1:1','seat-0:0'];animate(b,w,{values:v,keys:k,active:motions},1500,false,j);
assert.ok(b[0].style.animation.startsWith('club-deal'));assert.ok(b[1].style.animation.startsWith('club-deal'));assert.equal(b[2].style.animation,'none');
let revealed=[animationNode()];animate(revealed,['card:H14'],{values:['hidden'],active:[]},2000,false);assert.ok(revealed[0].style.animation.startsWith('club-flip'));assert.ok(!revealed[0].classes.has('club-draw-reveal'));
click({page:'lobby'});assert.ok(html().includes('6 games available'));enter('highlow');assert.ok(html().includes('HIGH & LOW'));assert.ok(active('wager'));assert.ok(!active('higher'));node('#betAmount').value='40';click({act:'wager'});assert.ok(active('higher'));assert.ok(active('lower'));click({act:'higher'});assert.ok(html().includes('class="result"'));click({click:'nextHand'});assert.ok(active('wager'));
console.log('Stable card groups, hidden opponent replacement, deal-then-flip and High & Low UI passed.');

}

// Test progression notifications independently from transient table rendering.
const notify=env.testNotifyProgress,notice=node('#progressNotice');
assert.equal(notify({xp:80,rp:88},{xp:110,rp:100}),true);
assert.ok(notice.innerHTML.includes('Level up!'));assert.ok(notice.innerHTML.includes('Bronze II'));assert.ok(notice.innerHTML.includes('+30 XP'));assert.ok(notice.innerHTML.includes('+12 RP'));
click({click:'dismissProgress'});assert.equal(notice.hidden,true);
assert.equal(notify({xp:110,rp:100},{xp:130,rp:95}),false);assert.equal(notice.hidden,true);
assert.equal(notify({xp:110,rp:30680},{xp:130,rp:30692}),true);
assert.ok(notice.innerHTML.includes('Rank promoted!'));assert.ok(notice.innerHTML.includes('God of Gamblers'));assert.ok(notice.innerHTML.includes('data-crest-index="93"'));
click({click:'dismissProgress'});
// The presentation lock ends after the slowest staggered card completes, not the first.
const end=env.testMotionEnd([{kind:'flip',start:1000},{kind:'draw',start:1090}],1000);
assert.equal(end,2050);assert.equal(env.testMotionEnd([],1000),1000);
const gateClasses=new Set(),actionControl={inert:false};
env.document.documentElement.classList={toggle:(name,on)=>on?gateClasses.add(name):gateClasses.delete(name)};
node('#main').querySelector=selector=>selector==='.actions'?actionControl:null;
env.testRevealGate(Date.now()+950);assert.ok(gateClasses.has('table-revealing'));assert.equal(actionControl.inert,true);
const beforeLocked=html();click({act:'wager'});assert.equal(html(),beforeLocked);
env.testRevealGate(0);assert.ok(!gateClasses.has('table-revealing'));assert.equal(actionControl.inert,false);
assert.ok(css.includes('.action-dock{position:sticky;bottom:8px'));
assert.ok(css.includes('.table-revealing .table .bj-total'));
assert.ok(css.includes('@media(min-width:761px){.game-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}'));
console.log('Table tutorials, reward summary, staggered reveal lock and responsive layout rules passed.');
// Cloud responses are compared against the current profile, not an untrusted client award.
(async()=>{
 // Exercise actual case opening with a minimal in-place DOM fixture.
 const ap=env.testProfile();ap.boxes.club=5;click({page:'cases'});if(!node('#modal').hidden&&node('#yesModal').onclick)node('#yesModal').onclick();
 const modalContent=node('#modal-content'), originalQuery=modalContent.querySelector,originalQueryAll=modalContent.querySelectorAll;
 const makeRewardNode=(i)=>{const attrs={'data-reveal':String(i)},classes=new Set(['unrevealed']),n={attrs,classes,writes:0,animations:0,tabIndex:0,body:'',removeAttribute(k){delete attrs[k]},setAttribute(k,v){attrs[k]=v},classList:{add(k){if(k==='revealed'&&!classes.has(k))n.animations++;classes.add(k)},remove(k){classes.delete(k)}}};Object.defineProperty(n,'innerHTML',{get:()=>n.body,set:v=>{n.body=v;n.writes++}});return n};
 let cards=[0,1,2,3,4].map(makeRewardNode),controls=[{disabled:false},{disabled:false}];
 modalContent.querySelector=sel=>cards.find(n=>sel==='[data-reveal="'+n.attrs['data-reveal']+'"]')||null;modalContent.querySelectorAll=()=>controls;
 click({openCase:'club',count:'5'});await Promise.resolve();await Promise.resolve();
 const initialMarkup=modalContent.innerHTML;assert.ok(initialMarkup.includes('Reveal reward 5'));
 click({reveal:'0'});assert.equal(cards[0].animations,1);assert.equal(cards[0].writes,1);const firstBody=cards[0].body;
 click({reveal:'1'});click({reveal:'0'});assert.equal(cards[0].animations,1);assert.equal(cards[0].writes,1);assert.equal(cards[0].body,firstBody);assert.equal(cards[1].animations,1);assert.equal(modalContent.innerHTML,initialMarkup);
 click({revealAll:'1'});assert.ok(cards.every(n=>n.writes===1&&n.animations===1&&n.classes.has('revealed')));assert.ok(controls.every(n=>n.disabled));assert.equal(modalContent.innerHTML,initialMarkup);
 node('#closeReveal').onclick();ap.boxes.club=3;cards=[0,1,2].map(makeRewardNode);controls=[{disabled:false},{disabled:false}];
 click({openCase:'club',count:'3'});await Promise.resolve();await Promise.resolve();click({reveal:'0'});click({revealSkip:'1'});assert.ok(cards.every(n=>n.writes===1));assert.ok(!cards[0].classes.has('skip'));assert.ok(cards.slice(1).every(n=>n.classes.has('skip')&&n.classes.has('revealed')));assert.ok(controls.every(n=>n.disabled));node('#closeReveal').onclick();
 click({reveal:'0'});assert.equal(cards[0].writes,1);modalContent.querySelector=originalQuery;modalContent.querySelectorAll=originalQueryAll;
 console.log('Case reveals: individual, reveal all, skip, repeated clicks, stable DOM and previously opened animations passed.');
 assert.ok(env.testRevealRewardArt({ticket:'legendary',ticketCount:3}).includes('3 × Legendary tickets'));
 assert.ok(!env.testRevealRewardArt({ticket:'legendary',ticketCount:3}).includes('Credits'));
 assert.ok(env.testRevealRewardArt({credits:88,ticket:'rare',ticketCount:2}).includes('2 × Rare tickets'));
 assert.ok(env.testRevealRewardArt({credits:88}).includes('88'));assert.ok(env.testRevealRewardArt({credits:88,ticket:'common'}).includes('Common ticket'));
 const ownedBefore=ap.owned,historyBefore=ap.reveals;ap.owned=eco.ITEMS.map(i=>i.id);ap.reveals=[{box:'club',ticket:'epic',ticketCount:2},{box:'royal',credits:120,ticket:'rare'}];click({page:'cases'});
 assert.ok(html().includes('40–160 credits when awarded'));assert.ok(html().includes('Credits only 50%'));assert.ok(html().includes('Tickets only 20%'));assert.ok(html().includes('Legendary 60%'));assert.ok(html().includes('2 × Epic tickets'));assert.ok(html().includes('120 credits'));ap.owned=ownedBefore;ap.reveals=historyBefore;

 ap.arcadeTickets.common=4;
 click({page:'arcade'});if(!node('#modal').hidden)node('#yesModal').onclick();assert.ok(html().includes('Bonus Arcade'));assert.ok(html().includes('Lucky Wheel'));assert.ok(html().includes('Reward chances'));
 click({arcadePlay:'1'});await Promise.resolve();await Promise.resolve();click({arcadeReveal:'1'});assert.ok(html().includes('REWARD ADDED'));
 click({arcadeGame:'scratch'});click({arcadePlay:'1'});await Promise.resolve();await Promise.resolve();for(let i=0;i<9;i++)click({arcadeScratch:String(i)});assert.ok(html().includes('REWARD ADDED'));
 click({arcadeGame:'mystery'});click({arcadeChoice:'2'});await Promise.resolve();await Promise.resolve();click({arcadeReveal:'1'});assert.ok(html().includes('REVEALED'));
 click({arcadeGame:'dice'});
 assert.equal((html().match(/data-face="/g)||[]).length,12);assert.equal((html().match(/class="arcade-pip"/g)||[]).length,42);
 for(let face=1;face<=6;face++){const matches=[...env.testDiceArt(null).matchAll(new RegExp('data-face="'+face+'">([^]*?)</div>','g'))];assert.equal(matches.length,2);for(const m of matches)assert.equal((m[1].match(/class="arcade-pip"/g)||[]).length,face);}
 assert.ok(html().includes('Two dice ready to roll'));assert.ok(!html().includes('class="arcade-die">?'));
 click({arcadePlay:'1'});await Promise.resolve();await Promise.resolve();assert.ok(html().includes('arcade-rolling'));assert.equal((html().match(/data-face="/g)||[]).length,12);assert.equal((html().match(/class="arcade-pip"/g)||[]).length,42);
 assert.ok(!html().includes('Dice total:'));assert.ok(!html().includes('REWARD ADDED'));
 const rollJob=[...jobs].find(([_,job])=>job.ms===2500);assert.ok(rollJob,'2.5 second roll timer');jobs.delete(rollJob[0]);rollJob[1].f();
 const rolled=ap.arcadeHistory[0].dice;assert.ok(html().includes('Dice: '+rolled.join(' and ')));assert.ok(html().includes('Dice total: <strong>'+rolled.reduce((x,y)=>x+y,0)));assert.ok(html().includes('REWARD ADDED'));assert.equal(ap.arcadeTickets.common,0);assert.equal(ap.arcadeHistory.length,4);
 const expectedAngles=[[0,0],[-90,0],[0,-90],[0,90],[90,0],[0,180]];
 for(let v=1;v<=6;v++){const [x,y]=expectedAngles[v-1];assert.ok(env.testDiceArt({stage:'done',receipt:{dice:[v,v]}}).includes('--die-x:'+x+'deg;--die-y:'+y+'deg;'));}
 assert.ok(css.includes('transform-style:preserve-3d'));assert.ok(css.includes('@keyframes arcade-tumble'));assert.ok(css.includes('@keyframes arcade-bounce'));assert.ok(css.includes('border-radius:50%;background:radial-gradient'));
 console.log('3D dice: permanent pip faces, full tumble duration, matching landed faces and result timing passed.');
 console.log('Bonus Arcade UI: navigation, spin, nine scratch tiles, card choice, dice and receipt reveal passed.');
 const before=env.testProfile();
 const threshold=before.xp<100?100:210;
 const updated={...before,xp:Math.max(before.xp+30,threshold),rp:before.rp+12,hands:before.hands+1};
 env.fetch=async()=>({ok:true,json:async()=>({profile:updated})});
 await env.testCloudCommand('club-action',{});
 assert.equal(notice.hidden,false);assert.ok(notice.innerHTML.includes('Level up!'));click({click:'dismissProgress'});
 await env.testCloudCommand('club-state',{});assert.equal(notice.hidden,true);
 console.log('Guest and cloud level-up notifications, combined promotions, ultimate rank and duplicate suppression passed.');
})().catch(e=>{console.error(e);process.exitCode=1});
