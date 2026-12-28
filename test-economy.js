'use strict';
const assert=require('node:assert/strict'),C=require('./economy'),P=require('./progression');
assert.equal(C.ITEMS.length,126);
assert.equal(Object.keys(C.FAMILIES).length,21);
for(const family of Object.keys(C.FAMILIES)){
 const set=C.ITEMS.filter(i=>i.family===family);
 assert.equal(set.length,6);
 assert.deepEqual(set.map(i=>i.type).sort(),Object.keys(C.TYPES).sort());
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
p.owned=C.ITEMS.map(i=>i.id);const c=p.credits;assert.deepEqual(C.open(p,'club',1,()=>.5),[{credits:80}]);assert.equal(p.credits,c+80);
console.log('Economy rules passed: 126 distinct designs across 21 complete families, legacy migration, daily/weekly rotation, non-consecutive login, daily missions, case grants, no duplicate rewards, fixed fallback and validation.');


const wallet={credits:10};C.buyIn(wallet,'table',5);assert.equal(wallet.credits,5);assert.equal(wallet.tableWallet.chips,500);assert.throws(()=>C.buyIn(wallet,'other',1));C.checkpoint(wallet,'table',467);assert.equal(C.cashOut(wallet,'table'),467);assert.equal(wallet.credits,9.67);assert.equal(C.cashOut(wallet,'table'),0);assert.equal(wallet.credits,9.67);assert.throws(()=>C.buyIn(wallet,'bad',10));assert.throws(()=>C.buyIn(wallet,'bad',1.5));C.claimAllowance(wallet,0);assert.equal(wallet.credits,14.67);assert.throws(()=>C.claimAllowance(wallet,0));C.claimAllowance(wallet,86400000);assert.equal(wallet.credits,19.67);console.log('Wallet conversions and daily allowance passed.');

// Rank points and XP are independent. Wins, losses and pushes use the same server rules.
const progressPlayer=P.fresh();
P.reward(progressPlayer,'highlow',30);assert.equal(progressPlayer.rp,12);assert.equal(progressPlayer.xp,30);
P.reward(progressPlayer,'highlow',-30);assert.equal(progressPlayer.rp,7);assert.equal(progressPlayer.xp,50);
P.reward(progressPlayer,'highlow',0);assert.equal(progressPlayer.rp,7);assert.equal(progressPlayer.xp,70);
P.reward(progressPlayer,'highlow',-30);P.reward(progressPlayer,'highlow',-30);assert.equal(progressPlayer.rp,0);assert.equal(progressPlayer.xp,110);
console.log('Progression outcomes: +12 RP win, -5 RP loss, no RP change on pushes, XP and zero floor verified.');
