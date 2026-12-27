/* DOM-independent client wiring smoke test. Not a rendering or accessibility test. */
'use strict';
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),E=require('./engine.js');
const nodes=new Map(),events={},jobs=new Map(),data=new Map();let j=0;
function node(q){if(!nodes.has(q))nodes.set(q,{innerHTML:'',textContent:'',hidden:false,value:'',dataset:{},classList:{add(){},remove(){},toggle(){}},style:{setProperty(){}}});return nodes.get(q);}
const env={window:{CasinO:E,CasinoCrests:require('./crests.js'),CasinoEconomy:require('./economy.js')},document:{querySelector:node,querySelectorAll:()=>[],documentElement:{style:{setProperty(){}}},addEventListener:(type,cb)=>events[type]=cb},location:{protocol:'file:'},localStorage:{getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)},setTimeout:(f,ms)=>{let id=++j;jobs.set(id,{f,ms});return id},clearTimeout:id=>jobs.delete(id),setInterval:()=>0,clearInterval(){},Math,Date,console,navigator:{}};
vm.createContext(env);vm.runInContext(fs.readFileSync(__dirname+'/app.js','utf8'),env);
const html=()=>node('#main').innerHTML;
const click=(d)=>events.click({target:{closest:()=>({dataset:d,disabled:false})},preventDefault(){}});
const active=(type)=>[...html().matchAll(/<button\b[^>]*>/g)].find(m=>m[0].includes('data-act="'+type+'"')&&!m[0].includes('disabled'));
const tick=()=>{let entry=[...jobs].find(([_,job])=>job.ms>=1500&&job.ms<2400);if(!entry)return false;jobs.delete(entry[0]);entry[1].f();return true}
assert.ok(html().includes('The table is yours.'));
for(let mode of ['holdem','blackjack','draw','doubt']){
 click({start:mode});assert.ok(html().includes('class="table"'));
 let loops=0;while(!html().includes('class="result"')){
  if(++loops>100)throw Error('No result '+mode);
  let act=['wager','stand','check','call','draw','challenge','claim','fold'].find(active);
  if(!act){assert.ok(tick(),'Bot timer expected');continue}
  if(act==='wager')click({act,amount:'10'});
  else if(act==='claim'){node('#bidSuit').value='S';node('#bidCount').value='1';node('#bidStake').value='5';click({act})}
  else if(act==='draw'){click({card:'2'});assert.ok(html().includes('aria-pressed="true"'));click({act})}
  else click({act});
 }
 click({page:'lobby'});assert.equal(node('#modal').hidden,false);node('#yesModal').onclick();assert.ok(html().includes('Choose a table'));
}
let p=JSON.parse(data.get('casino-profile-v050'));assert.equal(p.hands,4);assert.equal(Object.keys(p.played).length,4);assert.ok(p.ach.includes('all'));
// Deterministic equation builder: replay the actual clickable number and operator controls.
const originalMake=E.make, originalBot=E.botAction;
E.botAction=g=>g.mode==='equation'&&['bet1','bet2'].includes(g.phase)?{type:E.legal(g).check?'check':'call'}:originalBot(g);
let eqGame;
E.make=(...args)=>{eqGame=originalMake(...args);return eqGame};
click({start:'equation'});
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
assert.equal(eqGame.players.reduce((n,p)=>n+p.stack,0),60);
click({page:'lobby'});node('#yesModal').onclick();
p=JSON.parse(data.get('casino-profile-v050'));assert.equal(p.hands,5);assert.ok(p.ach.includes('all5'));
E.make=originalMake;E.botAction=originalBot;
console.log('Equation builder integration passed: number/operator clicks, root selection, Swing submission and five-game achievement.');
click({page:'collection'});assert.ok(html().includes('Table themes'));assert.ok(html().includes(' / 126'));assert.equal((html().match(/class="cosmetic-tile"/g)||[]).length,126);
events.change({target:{id:'collectionFamily',value:'nebula'}});
assert.equal((html().match(/class="cosmetic-tile"/g)||[]).length,6);
assert.ok(html().includes('Nebula Night Burst'));
click({collectionFilter:'chip'});assert.equal((html().match(/class="cosmetic-tile"/g)||[]).length,1);
events.change({target:{id:'collectionFamily',value:'all'}});click({collectionFilter:'all'});assert.equal((html().match(/class="cosmetic-tile"/g)||[]).length,126);
click({page:'shop'});assert.ok(html().includes('Daily deals'));assert.ok(html().includes('Weekly exclusives'));
click({buy:'ivory',offer:'standard'});assert.equal(node('#modal').hidden,false);node('#yesModal').onclick();p=JSON.parse(data.get('casino-profile-v050'));assert.equal(p.back,'ivory');
click({page:'daily'});assert.ok(html().includes('Seven-claim calendar'));click({daily:'1'});p=JSON.parse(data.get('casino-profile-v050'));assert.equal(p.daily.cycle,1);let afterDaily=p.credits;click({daily:'1'});assert.equal(JSON.parse(data.get('casino-profile-v050')).credits,afterDaily);
click({page:'cases'});assert.ok(html().includes('Club Case'));assert.ok(p.boxes.club>=1);click({openCase:'club',count:'1'});p=JSON.parse(data.get('casino-profile-v050'));assert.equal(p.reveals.length,1);
click({page:'collection'});click({collectionFilter:'chip'});assert.ok(html().includes('Gold Standard'));

click({page:'profile'});node('#nameInput').value='Matthew';click({click:'saveName'});assert.ok(html().includes('Matthew'));console.log('Client wiring smoke test passed: four complete hands, draw selection, profile, achievements, collection and exit modal.');


assert.equal((html().match(/data-rank-preview=/g)||[]).length,95);assert.ok(html().includes('Eternal Ascendant'));click({rankPreview:'93'});assert.equal(node('#modal').hidden,false);assert.ok(node('#modal-content').innerHTML.includes('Omega'));node('#closeRankPreview').onclick();assert.equal(node('#modal').hidden,true);console.log('All 94 rank crests, featured rank and enlarged preview verified.');

const crestArt=require('./crests.js');const illustrations=Array.from({length:94},(_,i)=>crestArt.render(i,'test'));assert.equal(new Set(illustrations).size,94);assert.equal(crestArt.themes.length,25);for(let i=0;i<94;i++){assert.ok(illustrations[i].includes('data-crest-index=\"'+i+'\"'));assert.ok(illustrations[i].includes('viewBox=\"0 0 112 128\"'))}

// Rank labels, crest marks and RP order must match after the division rename.
for(const [i,label,rp] of [[0,"I",0],[1,"II",100],[2,"III",205],[3,"IV",315]]){assert.ok(html().includes('aria-label="Bronze '+label+', '+rp+' RP'));assert.ok(illustrations[i].includes('>'+label+'</text>'))}
assert.ok(html().includes('aria-label="Silver I, 430 RP'));
console.log("Rank divisions verified from I through IV with unchanged RP thresholds.");

