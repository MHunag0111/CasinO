'use strict';
const crypto=require('node:crypto'), E=require('./engine'), A=require('./account'), P=require('./progression'), C=require('./economy');
const games=new Map(), locks=new Set(), TTL=6*60*60*1000;
function fail(message,status=400){const e=new Error(message);e.status=status;throw e}
function schedule(r){r.botAt=r.game.phase!=='settled'&&r.game.players[r.game.actor]?.bot?Date.now()+1500+Math.random()*900:0}
const cleanup=setInterval(()=>{for(const [k,r] of games)if(Date.now()-r.touched>TTL&&!locks.has(k))games.delete(k)},60000);cleanup.unref();
// Practice game results are server authoritative; room matches retain their existing non-progression rules.
async function run(key,op,d){
 if(locks.has(key))fail('Another account action is in progress. Retry.',409);
 locks.add(key);
 try{
  const row=await A.load(key);if(!row)fail('Account session expired. Sign in again.',401);
  let r=games.get(key),profile=row.profile;
  if(op==='club-equip')return {profile:await A.update(key,p=>P.equip(p,d.id))};
  if(op==='club-buy')return {profile:await A.update(key,p=>{P.buy(p,d.id,d.offer);P.equip(p,d.id)})};
  if(op==='club-daily'){let reward;const profile=await A.update(key,p=>{reward=C.claimDaily(p)});return {profile,reward}}
  if(op==='club-mission'){let reward;const profile=await A.update(key,p=>{reward=C.claimMission(p,d.id)});return {profile,reward}}
  if(op==='club-open'){let rewards;const profile=await A.update(key,p=>{rewards=C.open(p,d.id,d.count,()=>crypto.randomInt(0,1000000)/1000000)});return {profile,rewards}}
  if(op==='club-name'){if(typeof d.name!=='string'||!d.name.trim())fail('Enter a display name');return {profile:await A.update(key,p=>p.name=d.name.trim().slice(0,18))}}
  if(op==='club-start'){
   if(!['holdem','blackjack','draw','doubt','equation','highlow'].includes(d.mode))fail('Invalid game.');
   // Recover an existing unfinished or not-yet-saved hand rather than discard it.
   if(!r||r.game.phase==='settled'&&r.recorded===r.game.round){if(!r&&games.size>=100)fail('Table capacity reached.',503);r={id:crypto.randomBytes(18).toString('hex'),game:E.make(d.mode,[profile.name,'Nova','Vesper'],[false,true,true]),recorded:0,touched:Date.now()};games.set(key,r);schedule(r)}
  }else if(!r){if(op==='club-state'||op==='club-leave')return {game:null,profile};fail('Your table expired. Return to the lobby.',404)}
  else if(op==='club-next'){if(r.game.phase!=='settled'||r.recorded!==r.game.round)fail('Finish and save your current hand first.');if(d.seq!==r.game.seq)fail('Table changed. Refresh it.',409);E.start(r.game);schedule(r)}
  else if(op==='club-action'){
   if(r.game.phase!=='settled'){if(d.seq!==r.game.seq)fail('Table changed. Refresh it.',409);E.act(r.game,0,d.action);schedule(r)}
  }else if(op==='club-leave'){
   if(r.game.phase==='settled'&&r.recorded!==r.game.round)fail('Save the finished hand first. Retry.',409);
   games.delete(key);return {game:null,profile};
  }else if(op==='club-state'){if(r.botAt&&Date.now()>=r.botAt){E.act(r.game,r.game.actor,E.botAction(r.game));schedule(r)}}
  else fail('Unknown account action.',404);
  r.touched=Date.now();
  if(r.game.phase==='settled'&&r.recorded!==r.game.round){
   const receipt=r.id+':'+r.game.round;
   profile=await A.update(key,p=>{if(p.lastReceipt!==receipt){P.reward(p,r.game.mode,r.game.result.net[0]||0);p.lastReceipt=receipt}});
   r.recorded=r.game.round;
  }
  return {game:E.view(r.game,0),mode:r.game.mode,tableId:r.id,profile};
 }finally{locks.delete(key)}
}
module.exports={run};

