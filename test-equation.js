'use strict';
const assert=require('node:assert/strict'),E=require('./engine'),Q=E.equation;
assert.equal(Q.deck().length,52);
assert.equal(new Set(Q.deck().map(c=>c.id)).size,52);
let p={hand:[8,2,3,4].map((n,i)=>({n,color:Q.COLORS[i]})),ops:['÷','+','−'],roots:0};
let t=Array.from({length:7},(_,j)=>({kind:j%2?'op':'n',i:Math.floor(j/2)}));
assert.equal(Q.expression(p,t).value,3); // 8 / 2 + 3 - 4
assert.equal(Q.expression(p,t.map((x,i)=>i===2?{...x,i:0}:x)),null);
assert.equal(Q.expression(p,t.map((x,i)=>i===1?{...x,i:3}:x)),null);
p.hand[1].n=0;assert.equal(Q.expression(p,t),null);p.hand[1].n=2;
p.roots=1;assert.equal(Q.expression(p,t),null);
assert.equal(Q.expression(p,t.map((x,i)=>i===6?{...x,root:true}:x)).value,5);
assert.ok(Q.solve(p).low);
let cases=0;
for(let n=0;n<150;n++){
 let g=E.make('equation',['A','B','C'],[true,true,true]);
 for(let h=0;h<3;h++){
  let steps=0;
  while(g.phase!=='settled'){
   assert.ok(++steps<60);let v=E.view(g,g.actor);assert.ok(!v.deck);
   v.players.forEach((p,i)=>{if(i!==g.actor){assert.equal(p.hand[0],null);assert.equal(p.expressions,null);assert.equal(p.declaration,null);assert.ok(p.hand.slice(1).every(Boolean))}});
   let before=JSON.stringify(g);assert.throws(()=>E.act(g,(g.actor+1)%3,{type:'pass'}));assert.equal(JSON.stringify(g),before);
   E.act(g,g.actor,E.botAction(g));assert.equal(g.players.reduce((s,p)=>s+p.stack,0)+g.pot,60);assert.ok(g.players.every(p=>p.stack>=0&&Number.isInteger(p.stack)));
  }
  assert.equal(g.result.net.reduce((s,n)=>s+n,0),0);cases++;if(!E.legal(g).next)break;E.start(g);
 }
}
function settlement(decs){let g=E.make('equation');g.phase='build';g.pot=9;g.players.forEach((p,i)=>Object.assign(p,{total:3,stack:17,fold:false,declaration:decs[i][0],expressions:decs[i][1],hand:[{n:i,color:'Gold'}]}));Q.settle(g);return g.result}
let r=settlement([['low',{low:{value:1}}],['high',{high:{value:20}}],['swing',{low:{value:2},high:{value:20}}]]);
assert.deepEqual(r.failed,[2]);assert.deepEqual(r.awards,[4,5,0]);
r=settlement([['low',{low:{value:2}}],['high',{high:{value:19}}],['swing',{low:{value:1},high:{value:20}}]]);assert.deepEqual(r.awards,[0,0,9]);
r=settlement([['pass',{}],['pass',{}],['pass',{}]]);assert.deepEqual(r.awards,[3,3,3]);
console.log('Equation Showdown: '+cases+' complete randomized hands, arithmetic, secrecy, bankroll conservation, Swing and refunds passed.');


let variable=E.make('equation',['A','B','C'],[false,false,false]);
while(variable.phase==='replace')E.act(variable,variable.actor,E.botAction(variable));
const vi=variable.actor,vl=E.legal(variable),vb=JSON.stringify(variable);
for(const amount of [1,vl.maxRaise+1,2.5,null]){assert.throws(()=>E.act(variable,vi,{type:'raise',amount}));assert.equal(JSON.stringify(variable),vb)}
E.act(variable,vi,{type:'raise',amount:7});assert.equal(variable.current,7);assert.equal(variable.players[vi].stack,12);
while(variable.phase!=='settled')E.act(variable,variable.actor,E.botAction(variable));
assert.equal(variable.players.reduce((n,p)=>n+p.stack,0),60);
