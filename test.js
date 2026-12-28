'use strict';
const assert=require('node:assert/strict'),E=require('./engine.js');
let checks=0;const ok=(cond,msg)=>{assert.ok(cond,msg);checks++};
const C=(s,r)=>({s,r,id:s+r}), H=(arr)=>arr.map(([s,r])=>C(s,r));
ok(E.deck().length===52&&new Set(E.deck().map(c=>c.id)).size===52,'Deck size');
const dd=E.doubtDeck();ok(dd.length===50&&dd.filter(c=>c.s==='W').length===10,'Doubt deck');
ok(E.best(H([['S',14],['S',13],['S',12],['S',11],['S',10]])).name==='Royal flush','Royal');
ok(E.best(H([['S',14],['H',2],['D',3],['S',4],['C',5]])).v[1]===5,'Wheel');
ok(E.best(H([['S',4],['H',4],['D',4],['S',5],['C',5],['D',5],['S',14]])).v.join(',')==='6,5,4','Full house');
ok(E.cmp(E.best(H([['S',8],['H',8],['D',4],['S',5],['C',14]])),E.best(H([['S',8],['H',8],['D',4],['S',5],['C',13]])))>0,'Kicker');
ok(E.bjValue(H([['S',14],['H',14],['D',9]])).total===21,'Ace adjustment');
ok(Math.abs(E.tail(10,4,3,2)-1/3)<1e-9,'Hypergeometric');
for(let mode of ['holdem','draw','doubt'])for(let t=0;t<200;t++){
 const g=E.make(mode,['A','B','C'],[true,true,true]);for(let hand=0;hand<6;hand++){let steps=0;while(g.phase!=='settled'){ok(++steps<100,'Hand terminates');let v=E.view(g,g.actor);ok(!('deck'in v),'Deck hidden');for(let j=0;j<v.players.length;j++)if(j!==g.actor)ok(v.players[j].hand.every(c=>c===null),'Private card hidden');E.act(g,g.actor,E.botAction(g));ok(g.players.every(p=>Number.isInteger(p.stack)&&p.stack>=0),'Valid stacks');}
 ok(g.players.reduce((n,p)=>n+p.stack,0)===1500,'Chips conserved '+mode);ok(g.result.net.reduce((a,b)=>a+b,0)===0,'Net sums to 0');if(!E.legal(g).next)break;E.start(g);
 }}
for(let t=0;t<400;t++){let g=E.make('blackjack',['A'],[false]);E.act(g,0,{type:'wager',amount:20});let n=0;while(g.phase!=='settled'){let l=E.legal(g);let type=l.split?'split':l.double&&Math.random()<.2?'double':E.bjValue(g.hands[g.activeHand].cards).total<17?'hit':'stand';E.act(g,0,{type});ok(++n<30,'Blackjack terminates');}ok(g.players[0].stack===500+g.result.net[0],'Blackjack accounting');}
let g=E.make('holdem');ok(!E.view(g,0).deck,'No private deck in view');assert.throws(()=>E.act(g,(g.actor+1)%3,{type:'fold'}));checks++;
// Explicit split-pot / side-pot scenario: short seat wins main, middle seat wins side, uncalled excess refunded.
g=E.make('holdem',['A','B','C'],[false,false,false]);Object.assign(g,{phase:'river',board:H([['S',2],['H',4],['D',7],['C',9],['S',11]]),pot:600,current:300,pending:[2],actor:2});g.players.forEach((p,i)=>Object.assign(p,{total:[100,200,300][i],street:300,stack:500-[100,200,300][i],fold:false,hand:[H([['H',11],['D',11]]),H([['H',9],['D',9]]),H([['H',14],['D',13]])][i]}));E.act(g,2,{type:'check'});ok(g.result.awards.join(',')==='300,200,100','Side pot and refund');
console.log('Passed '+checks.toLocaleString()+' assertions across randomized hands and deterministic rules.');


// High & Low: authoritative hidden draw, ace high, strict comparison and push.
for(const [first,next,choice,net] of [[7,10,'higher',10],[7,2,'lower',10],[7,2,'higher',-10],[7,7,'lower',0],[13,14,'higher',10],[14,2,'lower',10]]){
 const h=E.make('highlow');assert.equal(h.board.length,0);assert.equal(h.pot,0);assert.throws(()=>E.act(h,0,{type:'higher'}));assert.throws(()=>E.act(h,0,{type:'wager',amount:110}));h.deck=[C('H',next),C('S',first)];E.act(h,0,{type:'wager',amount:30});
 assert.equal(h.players.length,1);assert.equal(h.pot,30);assert.equal(E.view(h,0).deck,undefined);
 assert.equal(E.view(h,0).board.length,1);assert.throws(()=>E.act(h,0,{type:'raise'}));
 E.act(h,0,{type:choice});assert.equal(h.phase,'settled');assert.equal(h.result.net[0],net*3);assert.equal(h.players[0].stack,500+net*3);assert.equal(h.board.length,2);assert.throws(()=>E.act(h,0,{type:'higher'}));
 E.start(h);assert.equal(h.pot,0);assert.equal(h.board.length,0);
}
console.log('High & Low: higher, lower, loss, tie, ace high, hidden deck and replay passed.');

for(const mode of ['holdem','draw']){
 const g=E.make(mode),i=g.actor,l=E.legal(g),before=JSON.stringify(g);
 for(const amount of [l.raise-1,l.maxRaise+1,12.5,null,'30']){assert.throws(()=>E.act(g,i,{type:'raise',amount}));assert.equal(JSON.stringify(g),before)}
 const amount=l.raise+17;E.act(g,i,{type:'raise',amount});assert.equal(g.players[i].stack,JSON.parse(before).players[i].stack-amount);
 while(g.phase!=='settled')E.act(g,g.actor,E.botAction(g));
 assert.equal(g.players.reduce((n,p)=>n+p.stack,0),1500);
}
const bj=E.make('blackjack',['A'],[false],80);assert.equal(E.legal(bj).wager,80);
assert.throws(()=>E.act(bj,0,{type:'wager',amount:90}));assert.throws(()=>E.act(bj,0,{type:'wager',amount:35}));E.act(bj,0,{type:'wager',amount:40});assert.equal(bj.hands[0].bet,40);
const doubt=E.make('doubt'),da=doubt.actor;assert.throws(()=>E.act(doubt,da,{type:'claim',suit:'S',count:1,stake:51}));E.act(doubt,da,{type:'claim',suit:'S',count:1,stake:37});assert.equal(doubt.claim.stake,37);
console.log('Custom poker raises, Blackjack wagers and Doubt stakes validated.');
