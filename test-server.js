'use strict';
const assert=require('node:assert/strict');process.env.PORT='0';process.env.HOST='127.0.0.1';const server=require('./server');
(async()=>{try{
 if(!server.listening)await new Promise(r=>server.once('listening',r));const base='http://127.0.0.1:'+server.address().port;
 const req=async(path,data)=>{const r=await fetch(base+'/api/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});return {status:r.status,data:await r.json()}};
 let health=await fetch(base+'/healthz');assert.equal(health.status,200);assert.deepEqual(await health.json(),{ok:true,version:'0.6.0'});let blocked=await fetch(base+'/api/create',{method:'POST',headers:{'Content-Type':'application/json','Origin':'https://unrelated.example'},body:JSON.stringify({name:'X',mode:'doubt'})});assert.equal(blocked.status,403);let html=await fetch(base);assert.equal(html.status,200);assert.ok((await html.text()).includes('CasinO'));
 let a=(await req('create',{name:'Alpha',mode:'doubt'})).data,b=(await req('join',{name:'Beta',code:a.code})).data,c=(await req('join',{name:'Gamma',code:a.code})).data;let seats=[a,b,c];
 assert.equal(a.code.length,6);assert.equal(b.seat,1);assert.equal(c.seat,2);assert.equal((await req('start',{code:a.code,token:b.token})).status,400);
 let r=(await req('start',{code:a.code,token:a.token})).data;assert.ok(r.game);assert.equal(r.game.players.filter(p=>p.bot).length,0);
 for(let s of seats){let x=(await req('state',{code:s.code,token:s.token})).data.game;assert.ok(!x.deck);for(let i=0;i<3;i++)assert.ok(i===s.seat?x.players[i].hand.every(Boolean):x.players[i].hand.every(c=>c===null))}
 assert.equal((await req('state',{code:a.code,token:'wrong'})).status,404);
 let current=r.game.actor,s=seats[current];let out=await req('action',{code:s.code,token:s.token,action:{type:'claim',suit:'S',count:1,stake:5}});assert.equal(out.status,200);s=seats[out.data.game.actor];out=await req('action',{code:s.code,token:s.token,action:{type:'challenge'}});assert.equal(out.status,200);assert.equal(out.data.game.phase,'settled');
 for(let s of seats){let x=(await req('state',{code:s.code,token:s.token})).data.game;assert.equal(x.phase,'settled');assert.ok(x.players.every(p=>p.hand.every(Boolean)));assert.equal(x.players.reduce((n,p)=>n+p.stack,0),1500)}
 console.log('Private-room integration passed: create, join, permissions, card masking, claims, challenge, synchronized reveal.');
 }finally{server.close()}})().catch(e=>{console.error(e);process.exitCode=1});

