'use strict';
const assert=require('node:assert/strict'),C=require('./economy'),P=require('./progression');
assert.equal(C.ITEMS.length,140);
assert.equal(Object.keys(C.FAMILIES).length,24);
for(const family of Object.keys(C.FAMILIES)){
 const set=C.ITEMS.filter(i=>i.family===family);
 assert.equal(set.length,set[0].source==='seasonal'?4:6);
 if(set[0].source!=='seasonal')assert.deepEqual(set.map(i=>i.type).sort(),Object.keys(C.TYPES).filter(t=>t!=='title').sort());
}
assert.ok(C.ITEMS.every(i=>Object.hasOwn(C.FAMILIES,i.family)&&Number.isSafeInteger(i.price)));
const match=P.fresh('Theme test');match.credits=10000;
for(const i of C.ITEMS.filter(i=>i.family==='glacial')){
 C.buy(match,i.id);C.equip(match,i.id);assert.equal(match[i.type],i.id);
}
assert.equal(new Set(C.ITEMS.map(i=>i.id)).size,C.ITEMS.length);
const week0=Date.UTC(2026,11,20,16),d0=Date.UTC(2026,11,25,12);
let p=P.fresh('Test');
assert.equal(p.owned.length,6);
let old=C.ensure({owned:['classic','green','ivory'],felt:'classic',back:'ivory',credits:777,xp:100,rp:12,hands:1,wins:0,played:{},ach:[]});
assert.equal(old.back,'ivory');assert.equal(old.credits,777);assert.equal(old.rp,12);
assert.equal(C.week(week0-1)+1,C.week(week0));
assert.deepEqual(C.deals(d0),C.deals(d0+500));
assert.equal(C.deals(d0).length,4);assert.equal(C.weekly(d0).length,3);
for(let deal of C.deals(d0)){const i=C.item(deal.id);assert.ok(deal.price<i.price&&deal.price>=0&&i.source==='shop')}
let d=C.deals(d0)[0];p.credits=5000;C.buy(p,d.id,'deal',d0);assert.equal(p.credits,5000-d.price);C.buy(p,d.id,'deal',d0);assert.equal(p.credits,5000-d.price);C.equip(p,d.id);assert.equal(p[C.item(d.id).type],d.id);
assert.throws(()=>C.buy(p,C.ITEMS.find(i=>i.source==='box').id,'standard',d0));assert.throws(()=>C.buy(p,C.ITEMS.find(i=>i.source==='weekly').id,'standard',d0));assert.throws(()=>C.equip(p,'not-real'));
for(let i=0;i<7;i++){let r=C.claimDaily(p,d0+i*2*86400000);assert.deepEqual(r,C.LOGIN[i]);assert.throws(()=>C.claimDaily(p,d0+i*2*86400000))}
assert.equal(p.daily.cycle,0);assert.equal(p.boxes.club,2);assert.equal(p.boxes.royal,1);
p=P.fresh();for(let i=0;i<100;i++)P.reward(p,i%2?'draw':'holdem',i%2?1:-1);assert.equal(p.boxes.club,20);assert.equal(p.boxes.royal,4);assert.equal(p.boxes.imperial,1);
let mission=C.dailyState(p);assert.equal(mission.hands,100);assert.equal(mission.wins,50);assert.equal(mission.modes.length,2);
C.claimMission(p,'hands');assert.throws(()=>C.claimMission(p,'hands'));C.claimMission(p,'modes');assert.equal(p.boxes.club,21);
const results=C.open(p,'club',5,()=>.01);assert.equal(results.length,5);assert.equal(new Set(results.map(x=>x.item)).size,5);assert.equal(p.boxes.club,16);assert.equal(p.reveals.length,5);
assert.throws(()=>C.open(p,'__proto__',1));assert.throws(()=>C.open(p,'club',6));assert.throws(()=>C.open(p,'club',-1));
p.owned=C.ITEMS.map(i=>i.id);const c=p.credits;assert.deepEqual(C.open(p,'club',1,()=>0),[{credits:40}]);assert.equal(p.credits,c+40);
console.log('Economy rules passed: 140 distinct designs across 24 families, legacy migration, daily/weekly rotation, non-consecutive login, daily missions, case grants, no duplicate rewards, random fallback and validation.');


const wallet={credits:10};C.buyIn(wallet,'table',5);assert.equal(wallet.credits,5);assert.equal(wallet.tableWallet.chips,500);assert.throws(()=>C.buyIn(wallet,'other',1));C.checkpoint(wallet,'table',467);assert.equal(C.cashOut(wallet,'table'),467);assert.equal(wallet.credits,9.67);assert.equal(C.cashOut(wallet,'table'),0);assert.equal(wallet.credits,9.67);assert.throws(()=>C.buyIn(wallet,'bad',10));assert.throws(()=>C.buyIn(wallet,'bad',1.5));C.claimAllowance(wallet,0);assert.equal(wallet.credits,14.67);assert.throws(()=>C.claimAllowance(wallet,0));C.claimAllowance(wallet,86400000);assert.equal(wallet.credits,19.67);console.log('Wallet conversions and daily allowance passed.');

// Rank points and XP are independent. Wins, losses and pushes use the same server rules.
const progressPlayer=P.fresh();
P.reward(progressPlayer,'highlow',30);assert.equal(progressPlayer.rp,12);assert.equal(progressPlayer.xp,30);
P.reward(progressPlayer,'highlow',-30);assert.equal(progressPlayer.rp,7);assert.equal(progressPlayer.xp,50);
P.reward(progressPlayer,'highlow',0);assert.equal(progressPlayer.rp,7);assert.equal(progressPlayer.xp,70);
P.reward(progressPlayer,'highlow',-30);P.reward(progressPlayer,'highlow',-30);assert.equal(progressPlayer.rp,0);assert.equal(progressPlayer.xp,110);
console.log('Progression outcomes: +12 RP win, -5 RP loss, no RP change on pushes, XP and zero floor verified.');

// Arcade rewards are ticket-limited and persisted exactly once.
const arcade=P.fresh('Arcade');
assert.deepEqual(arcade.arcadeTickets,{common:1,rare:0,epic:0,legendary:0});
const startCredits=arcade.credits;
const spin=C.playArcade(arcade,'wheel','common',0,null,()=>0);
assert.deepEqual(spin.reward,{credits:10});
assert.equal(arcade.credits,startCredits+10);assert.equal(arcade.arcadeTickets.common,0);
assert.deepEqual(C.playArcade(arcade,'wheel','common',0,null,()=>.99),spin);
assert.equal(arcade.credits,startCredits+10);assert.equal(arcade.arcadeHistory.length,1);
assert.throws(()=>C.playArcade(arcade,'wheel','common',1));assert.throws(()=>C.playArcade(arcade,'__proto__','common',1));
assert.throws(()=>C.playArcade(arcade,'wheel','__proto__',1));assert.throws(()=>C.playArcade(arcade,'wheel','common',99));
C.ensure(arcade);assert.equal(arcade.arcadeTickets.common,0);
arcade.arcadeTickets.rare=1;const scratch=C.playArcade(arcade,'scratch','rare',1,null,()=>.8);
assert.equal(scratch.tiles.length,9);assert.equal(scratch.tiles.filter(x=>x===scratch.index).length,3);
for(let i=0;i<4;i++)if(i!==scratch.index)assert.equal(scratch.tiles.filter(x=>x===i).length,2);
arcade.arcadeTickets.epic=2;assert.throws(()=>C.playArcade(arcade,'mystery','epic',2,3));
const mystery=C.playArcade(arcade,'mystery','epic',2,1,()=>.99);assert.equal(mystery.choice,1);assert.equal(C.item(mystery.reward.item).source,'arcade');assert.equal(C.item(mystery.reward.item).rarity,'Epic');
arcade.arcadeTickets.legendary=1;const dice=C.playArcade(arcade,'dice','legendary',3,null,()=>.99);assert.deepEqual(dice.dice,[6,6]);assert.equal(dice.index,3);assert.equal(C.item(dice.reward.item).rarity,'Legendary');
const exclusives=C.ITEMS.filter(i=>i.source==='arcade');assert.equal(exclusives.length,6);
const locked=exclusives.find(i=>!arcade.owned.includes(i.id));assert.throws(()=>C.buy(arcade,locked.id));arcade.owned=[...new Set([...arcade.owned,...exclusives.map(i=>i.id)])];
assert.deepEqual(C.playArcade(arcade,'wheel','epic',4,null,()=>.99).reward,{credits:260});
for(const g of Object.keys(C.ARCADE))for(const t of Object.keys(C.TICKETS))assert.ok(Math.abs(C.arcadeOdds(g,t).reduce((a,x)=>a+x.percent,0)-100)<1e-8);
const rankPlayer=P.fresh();rankPlayer.rp=99;P.reward(rankPlayer,'draw',1);assert.equal(rankPlayer.arcadeTickets.rare,1);P.reward(rankPlayer,'draw',-1);rankPlayer.rp=99;P.reward(rankPlayer,'draw',1);assert.equal(rankPlayer.arcadeTickets.rare,1);
const sourcePlayer=P.fresh();C.claimDaily(sourcePlayer,d0);assert.equal(sourcePlayer.arcadeTickets.common,2);
sourcePlayer.boxes.club=1;sourcePlayer.boxes.royal=1;sourcePlayer.boxes.imperial=1;
for(const box of Object.keys(C.BOXES)){const before=sourcePlayer.arcadeTickets.legendary,r=C.open(sourcePlayer,box,1,()=>.999999)[0];assert.equal(r.ticket,'legendary');assert.equal(r.ticketCount,1);assert.equal(sourcePlayer.arcadeTickets.legendary,before+1);assert.ok(r.item);assert.notEqual(C.item(r.item).source,'arcade');}
for(const [box,b] of Object.entries(C.BOXES)){
 const full=P.fresh('Full collection');full.owned=C.ITEMS.map(i=>i.id);full.boxes[box]=5;
 const originalCredits=full.credits,originalTickets={...full.arcadeTickets};
 const rolls=(...vals)=>()=>{assert.ok(vals.length,'Unexpected random call');return vals.shift()};
 const lo=C.open(full,box,1,rolls(0,0))[0];assert.deepEqual(lo,{credits:b.creditRange[0]});
 const hi=C.open(full,box,1,rolls(.49,.999999))[0];assert.deepEqual(hi,{credits:b.creditRange[1]});
 const tickets=C.open(full,box,1,rolls(.5,.999999,.999999))[0];assert.deepEqual(tickets,{ticket:'legendary',ticketCount:3});
 const both=C.open(full,box,1,rolls(.7,0,0,.999999))[0];assert.equal(both.credits,b.creditRange[0]);assert.equal(both.ticketCount,2);assert.equal(both.ticket,Object.keys(b.ticketWeights).find(t=>b.ticketWeights[t]>0));
 const one=C.open(full,box,1,rolls(.69,.999999,0))[0];assert.deepEqual(one,{ticket:'legendary',ticketCount:1});
 assert.equal(full.boxes[box],0);assert.equal(full.credits,originalCredits+lo.credits+hi.credits+both.credits);
 assert.equal(full.arcadeTickets.legendary,originalTickets.legendary+4+(both.ticket==='legendary'?2:0));assert.equal(full.arcadeTickets[both.ticket],originalTickets[both.ticket]+2+(both.ticket==='legendary'?4:0));
 assert.equal(full.reveals.length,5);assert.equal(full.reveals[0].ticketCount,1);assert.equal(Object.values(b.ticketWeights).reduce((a,v)=>a+v,0),100);
 assert.equal(.8*(b.creditRange[0]+b.creditRange[1])/2,{club:80,royal:160,imperial:300}[box]);
}
assert.equal(Object.values(C.CASE_FALLBACK).reduce((a,b)=>a+b,0),100);
console.log('Varied case rewards: all bundle types, credit bounds, ticket weights, quantities, grant accounting and receipts passed.');
console.log('Bonus Arcade: all four games, exact scratch/dice outcomes, exclusive pool, odds, starter/milestone/case tickets and replay protection passed.');

const seasonPlayer=P.fresh('Seasonal'),x=C.SEASONS[0],y=C.SEASONS[1];
assert.equal(C.seasonalShop(x.start-1).length,0);
assert.equal(C.seasonalShop(y.start).length,2);
assert.equal(C.seasonalShop(x.end).length,1);
assert.equal(C.seasonalShop(y.end).length,0);
const seasonalOffer=C.seasonalShop(x.start)[0];
assert.throws(()=>C.buy(seasonPlayer,seasonalOffer.id,'seasonal',x.start-1));
assert.throws(()=>C.buy(seasonPlayer,seasonalOffer.id,'standard',x.start));
C.claimDaily(seasonPlayer,x.start);
C.buy(seasonPlayer,seasonalOffer.id,'seasonal',x.start);
for(let i=0;i<10;i++)C.onHand(seasonPlayer,'draw',0,x.start);
assert.ok(C.seasonalView(seasonPlayer,x.end)[0].items.every(i=>i.owned));
C.equip(seasonPlayer,x.id+'-completion');assert.equal(seasonPlayer.title,x.id+'-completion');
assert.equal(C.ensure(JSON.parse(JSON.stringify(seasonPlayer))).title,seasonPlayer.title);
assert.throws(()=>C.buy(P.fresh(),x.id+'-challenge','seasonal',x.start));
assert.equal(C.deals(x.start).some(d=>C.item(d.id).source==='seasonal'),false);
console.log('Seasonal boundaries, gift, challenge, exclusive purchase and permanent ownership passed.');
