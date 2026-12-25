/* DOM-independent client wiring smoke test. Not a rendering or accessibility test. */
'use strict';
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),E=require('./engine.js');
const nodes=new Map(),events={},jobs=new Map(),data=new Map();let j=0;
function node(q){if(!nodes.has(q))nodes.set(q,{innerHTML:'',textContent:'',hidden:false,value:'',dataset:{},classList:{add(){},remove(){},toggle(){}},style:{setProperty(){}}});return nodes.get(q);}
const env={window:{CasinO:E,CasinoCrests:require('./crests.js')},document:{querySelector:node,querySelectorAll:()=>[],documentElement:{style:{setProperty(){}}},addEventListener:(type,cb)=>events[type]=cb},location:{protocol:'file:'},localStorage:{getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)},setTimeout:(f,ms)=>{let id=++j;jobs.set(id,{f,ms});return id},clearTimeout:id=>jobs.delete(id),setInterval:()=>0,clearInterval(){},Math,Date,console,navigator:{}};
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
click({page:'collection'});assert.ok(html().includes('Table themes'));click({item:'ivory'});p=JSON.parse(data.get('casino-profile-v050'));assert.equal(p.back,'ivory');
click({page:'profile'});node('#nameInput').value='Matthew';click({click:'saveName'});assert.ok(html().includes('Matthew'));console.log('Client wiring smoke test passed: four complete hands, draw selection, profile, achievements, collection and exit modal.');


assert.equal((html().match(/data-rank-preview=/g)||[]).length,95);assert.ok(html().includes('Eternal Ascendant'));click({rankPreview:'93'});assert.equal(node('#modal').hidden,false);assert.ok(node('#modal-content').innerHTML.includes('Omega'));node('#closeRankPreview').onclick();assert.equal(node('#modal').hidden,true);console.log('All 94 rank crests, featured rank and enlarged preview verified.');

const crestArt=require('./crests.js');const illustrations=Array.from({length:94},(_,i)=>crestArt.render(i,'test'));assert.equal(new Set(illustrations).size,94);assert.equal(crestArt.themes.length,25);for(let i=0;i<94;i++){assert.ok(illustrations[i].includes('data-crest-index=\"'+i+'\"'));assert.ok(illustrations[i].includes('viewBox=\"0 0 112 128\"'))}
