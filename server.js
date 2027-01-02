/* Private rooms for CasinO v0.10.5 — local or single-instance hosted preview. */
'use strict';
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),E=require('./engine.js');
const limits=new Map(), A=require('./account'), Club=require('./club');
const rooms=new Map(),codes='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',MAX_ROOMS=100,TTL=6*60*60*1000;
const securityHeaders={'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY','Cross-Origin-Opener-Policy':'same-origin-allow-popups','Content-Security-Policy':"default-src 'self'; script-src 'self' https://accounts.google.com/gsi/client; style-src 'self' 'unsafe-inline' https://accounts.google.com/gsi/style; img-src 'self' data:; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'; connect-src 'self' https://accounts.google.com/gsi/; frame-src https://accounts.google.com/gsi/"};
function rate(req,route){
 // Use the immediate peer; on Render, use the final address supplied by the proxy.
 const forwarded=String(req.headers['x-forwarded-for']||'').split(',').map(x=>x.trim()).filter(Boolean);
 const ip=process.env.RENDER==='true'&&forwarded.length?forwarded[forwarded.length-1]:req.socket.remoteAddress||'unknown';
 const now=Date.now(),bucket=route==='/api/create'||route==='/api/join'||route==='/api/account-login'?'join':'api',key=ip+'|'+bucket,cap=bucket==='join'?30:900;
 let entry=limits.get(key);
 if(!entry||entry.until<=now){if(limits.size>=20000&&!limits.has(key))fail('Server busy. Try again shortly.',429);entry={count:0,until:now+60000};limits.set(key,entry)}
 if(++entry.count>cap)fail('Too many requests. Please wait a minute.',429);
}
const staticFiles={'/':'index.html','/index.html':'index.html','/style.css':'style.css','/app.js':'app.js','/engine.js':'engine.js','/crests.js':'crests.js','/equation.js':'equation.js','/economy.js':'economy.js'};
const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8'};
function freshCode(){let c;do{c=Array.from({length:6},()=>codes[crypto.randomInt(codes.length)]).join('')}while(rooms.has(c));return c}
function name(v){if(typeof v!=='string'||!v.trim())return 'Player';return v.trim().slice(0,18);}
function send(res,status,data){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store',...securityHeaders});res.end(JSON.stringify(data))}
function fail(msg,status=400){let e=new Error(msg);e.status=status;throw e}
async function body(req){let chunks=[],size=0;for await(const c of req){size+=c.length;if(size>8192)fail('Request too large',413);chunks.push(c)}try{const d=JSON.parse(Buffer.concat(chunks).toString());if(!d||typeof d!=='object'||Array.isArray(d))throw Error();return d}catch{fail('Invalid JSON')}}
function state(room,seat){return {mode:room.mode,players:room.members.map(m=>({name:m.name})),game:room.game?E.view(room.game,seat):null}}
function member(d){if(typeof d.code!=='string'||typeof d.token!=='string')fail('Invalid room credentials',401);let r=rooms.get(d.code),i=r?.members.findIndex(m=>m.token===d.token);if(!r||i<0)fail('Room not found or expired.',404);r.touched=Date.now();return [r,i]}
function bots(r){clearTimeout(r.timer);if(!r.game||r.game.phase==='settled'||!r.game.players[r.game.actor]?.bot)return;r.timer=setTimeout(()=>{try{E.act(r.game,r.game.actor,E.botAction(r.game));bots(r)}catch(e){console.error('Bot error:',e.message)}},1500+Math.random()*900);r.timer.unref()}
const cleanup=setInterval(()=>{for(let [k,r] of rooms)if(Date.now()-r.touched>TTL){clearTimeout(r.timer);rooms.delete(k)}},60000);cleanup.unref();
const sweep=setInterval(()=>{for(const [k,v] of limits)if(v.until<=Date.now())limits.delete(k)},60000);sweep.unref();
const server=http.createServer(async(req,res)=>{try{
 const url=new URL(req.url,'http://localhost');const route=url.pathname;
 if((req.method==='GET'||req.method==='HEAD')&&route==='/healthz')return send(res,200,{ok:true,version:'0.10.5'});
 if(route.startsWith('/api/')){rate(req,route);const origin=req.headers.origin;if(req.headers['sec-fetch-site']==='cross-site')fail('Cross-site API request rejected.',403);if(origin){let h;try{h=new URL(origin).host}catch{fail('Invalid origin.',403)}if(h!==req.headers.host)fail('Cross-origin API request rejected.',403)}}
 if(req.method==='GET'&&Object.hasOwn(staticFiles,route)){let f=path.join(__dirname,staticFiles[route]);res.writeHead(200,{'Content-Type':mime[path.extname(f)],'Cache-Control':'no-store',...securityHeaders});return res.end(fs.readFileSync(f))}
 if(!route.startsWith('/api/')||req.method!=='POST')return send(res,404,{error:'Not found'});
 if(!/^application\/json(?:;|$)/i.test(req.headers['content-type']||''))return send(res,415,{error:'JSON required'});
 let d=await body(req),op=route.slice(5);
 if(op==='account-config'){
  if(!A.enabled)return send(res,200,{enabled:false,profile:null});
  let info=await A.publicInfo(),key=A.session(req),row=key?await A.load(key):null;
  return send(res,200,{enabled:true,clientId:A.clientId,nonce:row?'':A.challenge(res),profile:row?.profile||null,admin:!!row&&A.isAdmin(req),announcements:info.announcements});
 }
 if(op==='account-login'){const identity=await A.verify(req,d.credential),row=await A.getOrCreate(identity);A.login(res,identity.key,identity.adminTag);return send(res,200,{profile:row.profile,admin:!!identity.adminTag})}
 if(op==='account-logout'){A.logout(res);return send(res,200,{ok:true})}
 if(op.startsWith('social-')){const key=A.session(req);if(!key)fail('Sign in to continue.',401);return send(res,200,await A.socialCommand(key,op,d))}
 if(op.startsWith('admin-')){if(!A.isAdmin(req))fail('Administrator access required.',403);return send(res,200,await A.adminCommand(op,d))}
 if(op.startsWith('club-')){const key=A.session(req);if(!key)fail('Sign in to continue.',401);return send(res,200,await Club.run(key,op,d))}

 if(op==='create'){if(!['holdem','draw','doubt','equation'].includes(d.mode))fail('Choose a multiplayer game.');if(rooms.size>=MAX_ROOMS)fail('Room capacity reached.',503);let code=freshCode(),token=crypto.randomBytes(24).toString('hex'),r={code,mode:d.mode,members:[{name:name(d.name),token}],touched:Date.now(),game:null,timer:null};rooms.set(code,r);return send(res,201,{code,token,seat:0,state:state(r,0)})}
 if(op==='join'){let code=typeof d.code==='string'?d.code.toUpperCase():'',r=rooms.get(code);if(!r)fail('Room not found.',404);if(r.game||r.members.length>=3)fail('Room is full or already started.');let token=crypto.randomBytes(24).toString('hex'),seat=r.members.length;r.members.push({name:name(d.name),token});r.touched=Date.now();return send(res,200,{code,token,seat,state:state(r,seat)})}
 let [r,i]=member(d);
 if(op==='state')return send(res,200,state(r,i));
 if(op==='start'){if(i!==0||r.game)fail('Only the host can start an unstarted room.');let names=r.members.map(m=>m.name),isBot=names.map(()=>false);while(names.length<3){names.push(names.length===1?'Nova':'Vesper');isBot.push(true)}r.game=E.make(r.mode,names,isBot);bots(r);return send(res,200,state(r,i))}
 if(!r.game)fail('The room has not started.');
 if(op==='next'){if(i!==0)fail('Only the host can start the next hand.');E.start(r.game);bots(r);return send(res,200,state(r,i))}
 if(op==='action'){E.act(r.game,i,d.action);bots(r);return send(res,200,state(r,i))}
 fail('Unknown action.',404);
 }catch(e){if(!res.headersSent)send(res,e.status||400,{error:e.message||'Request failed'});else res.end()}});
server.requestTimeout=15000;server.headersTimeout=10000;server.keepAliveTimeout=5000;
const port=Number(process.env.PORT||8080),host=process.env.HOST||'0.0.0.0';server.listen(port,host,()=>console.log('CasinO v0.10.5 · http://localhost:'+server.address().port+' (private rooms, play chips only)'));
module.exports=server;


