'use strict';
const assert=require('node:assert/strict'),crypto=require('node:crypto');
Object.assign(process.env,{GOOGLE_CLIENT_ID:'test-client.apps.googleusercontent.com',SUPABASE_SECRET_KEY:'sb_secret_test-not-real',SUPABASE_URL:'https://test.supabase.co',SESSION_SECRET:crypto.randomBytes(32).toString('hex'),PORT:'0',HOST:'127.0.0.1',NODE_ENV:'test',CASINO_ADMIN_EMAILS:'owner@example.test'});
let row={revision:0,profiles:{}}, simulateConflict=true;
const {publicKey,privateKey}=crypto.generateKeyPairSync('rsa',{modulusLength:2048}),jwk={...publicKey.export({format:'jwk'}),kid:'test-key'};
const realFetch=global.fetch;
global.fetch=async (input,opts={})=>{
 const u=new URL(input);
 if(u.hostname==='www.googleapis.com')return Response.json({keys:[jwk]},{headers:{'Cache-Control':'max-age=300'}});
 if(u.hostname==='test.supabase.co'){
  assert.equal(opts.headers.apikey,process.env.SUPABASE_SECRET_KEY);
  assert.equal(u.pathname,'/rest/v1/casino_state');assert.equal(u.searchParams.get('id'),'eq.1');
  if(opts.method==='GET')return Response.json([row]);
  if(opts.method==='PATCH'){const next=JSON.parse(opts.body);if(simulateConflict){simulateConflict=false;row.revision++;return Response.json([])}if(u.searchParams.get('revision')!=='eq.'+row.revision)return Response.json([]);row=next;return Response.json([row])}
  throw Error('Unexpected DB operation');
 }return realFetch(input,opts)
};
const server=require('./server');
function jwt(nonce,sub='person-A',extra={}){const enc=o=>Buffer.from(JSON.stringify(o)).toString('base64url');let payload=enc({alg:'RS256',kid:'test-key'})+'.'+enc({iss:'https://accounts.google.com',aud:process.env.GOOGLE_CLIENT_ID,exp:Math.floor(Date.now()/1000)+600,sub,nonce,given_name:'Test Player',...extra});return payload+'.'+crypto.sign('RSA-SHA256',Buffer.from(payload),privateKey).toString('base64url')}
(async()=>{try{
 if(!server.listening)await new Promise(r=>server.once('listening',r));const base='http://127.0.0.1:'+server.address().port;
 const req=async(op,data={},cookie='')=>{let r=await realFetch(base+'/api/'+op,{method:'POST',headers:{'Content-Type':'application/json',Cookie:cookie},body:JSON.stringify(data)});return {status:r.status,data:await r.json(),cookies:r.headers.getSetCookie?.()||String(r.headers.get('set-cookie')||'').split(/, (?=casino_)/)}};
 const config=await req('account-config');assert.equal(config.data.enabled,true);let challenge=config.cookies[0].split(';')[0];assert.match(config.cookies[0],/HttpOnly/);
 const bad=await req('account-login',{credential:jwt(config.data.nonce,'person-A',{aud:'wrong'})},challenge);assert.equal(bad.status,401);
 assert.equal((await req('account-login',{credential:jwt('wrong')},challenge)).status,401);
 assert.equal((await req('account-login',{credential:jwt(config.data.nonce,'person-A',{exp:1})},challenge)).status,401);
 const parts=jwt(config.data.nonce).split('.');parts[2]=Buffer.alloc(256).toString('base64url');
 assert.equal((await req('account-login',{credential:parts.join('.')},challenge)).status,401);
 assert.equal((await req('club-start',{mode:'blackjack'})).status,401);
 let login=await req('account-login',{credential:jwt(config.data.nonce)},challenge);assert.equal(login.status,200);assert.equal(login.data.profile.name,'Test Player');const cookie=login.cookies.find(c=>c.startsWith('casino_account=')).split(';')[0];assert.match(login.cookies[0],/HttpOnly/);
 assert.equal(Object.keys(row.profiles).length,1);
 assert.equal((await req('club-start',{mode:'blackjack'},cookie+'x')).status,401);
 assert.equal((await req('club-start',{mode:'blackjack',buyIn:301},cookie)).status,400);
 assert.equal((await req('club-start',{mode:'blackjack',buyIn:1.5},cookie)).status,400);
 let r=await req('club-start',{mode:'blackjack',buyIn:7},cookie);assert.equal(r.status,200);let d=r.data;assert.equal(d.game.deck,undefined);
 assert.equal(d.profile.credits,293);assert.equal(d.game.players[0].stack,700);assert.equal(d.profile.tableWallet.chips,700);
 const again=await req('club-start',{mode:'highlow',buyIn:10},cookie);assert.equal(again.data.tableId,d.tableId);assert.equal(again.data.profile.credits,293);
 assert.equal((await req('club-action',{seq:d.game.seq-1,action:{type:'wager',amount:10}},cookie)).status,409);
 r=await req('club-action',{seq:d.game.seq,action:{type:'wager',amount:10},xp:1e9,rp:1e9},cookie);assert.equal(r.status,200);d=r.data;
 if(d.game.phase!=='settled'){r=await req('club-action',{seq:d.game.seq,action:{type:'stand'}},cookie);assert.equal(r.status,200);d=r.data}
 assert.equal(d.game.phase,'settled');assert.equal(d.profile.hands,1);assert.ok(d.profile.xp<=30);assert.deepEqual(d.game.result.rewards,{xp:d.profile.xp,rp:d.profile.rp,credits:d.profile.credits-293});
 const xp=d.profile.xp,reward=d.game.result.rewards;d=(await req('club-state',{},cookie)).data;assert.deepEqual(d.game.result.rewards,reward);assert.equal(d.profile.xp,xp);assert.equal(d.profile.hands,1);
 const remainder=d.game.players[0].stack, before=d.profile.credits;assert.equal(d.profile.tableWallet.chips,remainder);
 const exit=await req('club-leave',{},cookie);assert.equal(exit.status,200);assert.equal(exit.data.cashOut,remainder);assert.equal(exit.data.profile.credits,Math.round((before+remainder/100)*100)/100);assert.equal(exit.data.profile.tableWallet,undefined);
 const exitAgain=await req('club-leave',{},cookie);assert.equal(exitAgain.data.profile.credits,exit.data.profile.credits);
 r=await req('club-buy',{id:'ivory',price:0,offer:'standard'},cookie);assert.equal(r.status,200);assert.equal(r.data.profile.back,'ivory');assert.ok(r.data.profile.credits<300);
 assert.equal((await req('club-equip',{id:'not-real'},cookie)).status,400);
 assert.equal((await req('club-equip',{id:'chip-verdigris'},cookie)).status,400);
 let loginReward=await req('club-daily',{},cookie);assert.equal(loginReward.status,200);assert.equal(loginReward.data.profile.daily.cycle,1);assert.equal((await req('club-daily',{},cookie)).status,400);
 assert.equal((await req('club-open',{id:'club',count:1},cookie)).status,400);
 assert.equal((await req('admin-state',{},cookie)).status,403);

 const cfgB=await req('account-config');let b=await req('account-login',{credential:jwt(cfgB.data.nonce,'person-B')},cfgB.cookies[0].split(';')[0]);assert.equal(b.data.profile.hands,0);assert.equal(b.data.profile.back,'green');
 assert.equal(Object.keys(row.profiles).length,2);
 // A signed Google email must also be verified and on the allowlist.
 let adminCfg=await req('account-config'),adminNonceCookie=adminCfg.cookies[0].split(';')[0];
 let forged=await req('account-login',{credential:jwt(adminCfg.data.nonce,'owner',{email:'owner@example.test',email_verified:false})},adminNonceCookie);
 let noAdminCookie=forged.cookies.find(c=>c.startsWith('casino_account=')).split(';')[0];assert.equal(forged.data.admin,false);assert.equal((await req('admin-state',{},noAdminCookie)).status,403);
 adminCfg=await req('account-config');let authorized=await req('account-login',{credential:jwt(adminCfg.data.nonce,'owner',{email:'owner@example.test',email_verified:true})},adminCfg.cookies[0].split(';')[0]);
 assert.equal(authorized.data.admin,true);let adminCookie=authorized.cookies.filter(c=>/^casino_(account|admin)=/.test(c)).map(c=>c.split(';')[0]).join('; ');
 let adminState=await req('admin-state',{},adminCookie);assert.equal(adminState.status,200);assert.equal(adminState.data.players.length,3);
 assert.equal((await req('admin-state',{},cookie+'; '+authorized.cookies.find(c=>c.startsWith('casino_admin=')).split(';')[0])).status,403);
 let target=Object.keys(row.profiles).find(k=>row.profiles[k].hands===1);assert.ok(target);
 assert.equal((await req('admin-grant',{id:target,kind:'box',item:'club',amount:2},adminCookie)).status,200);
 let opened=await req('club-open',{id:'club',count:2},cookie);assert.equal(opened.status,200);assert.equal(opened.data.rewards.length,2);assert.equal(opened.data.profile.boxes.club,0);assert.equal(opened.data.profile.reveals.length,2);
 let news=await req('admin-announce',{title:'New collection',message:'Test announcement'},adminCookie);assert.equal(news.status,200);assert.equal(news.data.announcements.length,1);assert.equal((await req('account-config',{},cookie)).data.announcements[0].title,'New collection');
 assert.equal((await req('admin-unpublish',{id:news.data.announcements[0].id},adminCookie)).status,200);
assert.equal((await req('account-config',{},cookie)).data.profile.xp,xp);
 // Friend codes and mutual permission: nothing appears until acceptance.
 const bCookie=b.cookies.find(c=>c.startsWith('casino_account=')).split(';')[0];
 const socialA=await req('social-state',{},cookie),socialB=await req('social-state',{},bCookie);
 assert.equal(socialA.status,200);assert.match(socialA.data.code,/^[A-F0-9]{10}$/);assert.notEqual(socialA.data.code,socialB.data.code);
 assert.equal((await req('social-state')).status,401);assert.equal((await req('social-request',{code:socialA.data.code},cookie)).status,400);
 let requested=await req('social-request',{code:socialB.data.code},cookie);assert.equal(requested.status,200);assert.equal(requested.data.friends.length,0);assert.equal(requested.data.outgoing.length,1);
 let incoming=await req('social-state',{},bCookie);assert.equal(incoming.data.incoming.length,1);
 let accepted=await req('social-accept',{id:incoming.data.incoming[0].id},bCookie);assert.equal(accepted.status,200);assert.equal(accepted.data.friends.length,1);assert.equal((await req('social-state',{},cookie)).data.friends.length,1);
 let board=await req('social-visibility',{visible:true},cookie);assert.equal(board.data.leaderboard.length,1);assert.equal(board.data.leaderboard[0].self,true);assert.ok(!Object.hasOwn(board.data.leaderboard[0],'id'));
 let otherBoard=await req('social-state',{},bCookie);assert.equal(otherBoard.data.leaderboard[0].self,false);assert.equal((await req('social-visibility',{visible:false},cookie)).data.leaderboard.length,0);
 assert.equal((await req('social-remove',{id:accepted.data.friends[0].id},bCookie)).status,200);assert.equal((await req('social-state',{},cookie)).data.friends.length,0);
 console.log('Admin and social integration passed: verified allowlist, privilege isolation, grants, announcements, mutual friends and opt-in leaderboard.');
 let cfgAgain=await req('account-config');let loginAgain=await req('account-login',{credential:jwt(cfgAgain.data.nonce)},cfgAgain.cookies[0].split(';')[0]);assert.equal(loginAgain.data.profile.xp,xp);assert.equal(loginAgain.data.profile.back,'ivory');
 const hl=await req('club-start',{mode:'highlow',buyIn:1},bCookie);assert.equal(hl.status,200);assert.equal(hl.data.game.deck,undefined);assert.equal(hl.data.game.board.length,0);assert.equal(hl.data.profile.tableWallet.chips,100);
 const invalid=await req('club-action',{seq:hl.data.game.seq,action:{type:'wager',amount:110}},bCookie);assert.equal(invalid.status,400);
 const wager=await req('club-action',{seq:hl.data.game.seq,action:{type:'wager',amount:30}},bCookie);assert.equal(wager.status,200);assert.equal(wager.data.profile.tableWallet.chips,70);assert.equal(wager.data.game.board.length,1);
 const hr=await req('club-action',{seq:wager.data.game.seq,action:{type:'higher'}},bCookie);assert.equal(hr.status,200);assert.equal(hr.data.game.phase,'settled');assert.equal(hr.data.game.board.length,2);assert.equal(hr.data.profile.played.highlow,1);
 const hlexit=await req('club-leave',{},bCookie);assert.equal(hlexit.data.cashOut,hr.data.game.players[0].stack);
 const allowance=await req('club-allowance',{},bCookie);assert.equal(allowance.status,200);assert.equal(allowance.data.profile.credits,hlexit.data.profile.credits+5);assert.equal((await req('club-allowance',{},bCookie)).status,400);
 const mid=await req('club-start',{mode:'highlow',buyIn:1},bCookie);assert.equal(mid.status,200);const midExit=await req('club-leave',{},bCookie);assert.equal(midExit.data.cashOut,100);
 console.log('Wallet integration passed: selected buy-in, invalid amounts, no duplicate debit/refund, fractional cash-out, daily allowance, and mid-hand exit.');
 const arcBefore=(await req('account-config',{},bCookie)).data.profile;
 const arc=await req('club-arcade',{game:'wheel',tier:'common',seq:arcBefore.arcadeSeq,choice:null,reward:{credits:999999}},bCookie);
 assert.equal(arc.status,200);assert.equal(arc.data.profile.arcadeTickets.common,arcBefore.arcadeTickets.common-1);assert.equal(arc.data.profile.credits,arcBefore.credits+arc.data.receipt.reward.credits);
 const retry=await req('club-arcade',{game:'wheel',tier:'common',seq:arcBefore.arcadeSeq,choice:null},bCookie);assert.equal(retry.status,200);assert.deepEqual(retry.data.receipt,arc.data.receipt);assert.equal(retry.data.profile.credits,arc.data.profile.credits);
 assert.equal((await req('club-arcade',{game:'dice',tier:'legendary',seq:arc.data.profile.arcadeSeq},bCookie)).status,400);
 console.log('Arcade HTTP integration passed: server rewards, persisted ticket debit, retry and unauthorized reward rejection.');
 assert.match((await req('account-logout',{},cookie)).cookies[0],/Max-Age=0/);
 console.log('Google account integration passed: signed credential, audience/nonce/expiry/signature rejection, cookie tamper rejection, CAS conflict, separate profiles, server-authoritative rewards, reload and equipment persistence.');
 }finally{server.close()}})().catch(e=>{console.error(e);process.exitCode=1});

