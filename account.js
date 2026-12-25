'use strict';
const crypto=require('node:crypto'),P=require('./progression'),C=require('./economy');
const clientId=process.env.GOOGLE_CLIENT_ID||'',secret=process.env.SUPABASE_SECRET_KEY||process.env.SUPABASE_SERVICE_ROLE_KEY||'',url=(process.env.SUPABASE_URL||'').replace(/\/$/,''),signing=process.env.SESSION_SECRET||'';
const enabled=!!(clientId&&secret&&signing.length>=32&&/^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(url));
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
function error(msg,status=400){const e=new Error(msg);e.status=status;throw e}
function seal(value,seconds){const p=Buffer.from(JSON.stringify({value,exp:Date.now()+seconds*1000})).toString('base64url');return p+'.'+crypto.createHmac('sha256',signing).update(p).digest('base64url')}
function unseal(v){if(!enabled||typeof v!=='string'||v.length>1024)return null;try{const [p,m,...rest]=v.split('.');if(rest.length)return null;const a=Buffer.from(m,'base64url'),b=crypto.createHmac('sha256',signing).update(p).digest();if(a.length!==b.length||!crypto.timingSafeEqual(a,b))return null;const d=JSON.parse(Buffer.from(p,'base64url'));return d.exp>Date.now()?d.value:null}catch{return null}}
function cookie(req,key){return String(req.headers.cookie||'').split(';').map(s=>s.trim()).find(s=>s.startsWith(key+'='))?.slice(key.length+1)}
function setCookie(res,key,value,age){const secure=process.env.NODE_ENV==='production'||process.env.RENDER==='true';res.setHeader('Set-Cookie',[...(res.getHeader('Set-Cookie')||[]),key+'='+value+'; Path=/; HttpOnly; SameSite=Lax; Max-Age='+age+(secure?'; Secure':'')])}
function session(req){const key=unseal(cookie(req,'casino_account'));return typeof key==='string'&&/^[a-f0-9]{64}$/.test(key)?key:null}
function challenge(res){const n=crypto.randomBytes(24).toString('hex');setCookie(res,'casino_nonce',seal('nonce:'+n,600),600);return n}
const adminTags=new Set(String(process.env.CASINO_ADMIN_EMAILS||'').split(',').map(e=>e.trim().toLowerCase()).filter(e=>e.includes('@')).map(e=>hash('admin:'+e)));
function isAdmin(req){const key=session(req),a=unseal(cookie(req,'casino_admin'));return !!(key&&a&&a.key===key&&adminTags.has(a.tag))}
function login(res,key,adminTag){setCookie(res,'casino_account',seal(key,2592000),2592000);setCookie(res,'casino_nonce','',0);if(adminTag&&adminTags.has(adminTag))setCookie(res,'casino_admin',seal({key,tag:adminTag},2592000),2592000);else setCookie(res,'casino_admin','',0)}
function logout(res){setCookie(res,'casino_account','',0);setCookie(res,'casino_admin','',0)}
// Google public JWKs are cached; signature, iss, aud, expiry and nonce are mandatory.
let jwks=[],keyExpiry=0,keyFetch=null;
async function loadKeys(){if(keyFetch)return keyFetch;keyFetch=(async()=>{const r=await fetch('https://www.googleapis.com/oauth2/v3/certs',{signal:AbortSignal.timeout(8000)});if(!r.ok)error('Google verification unavailable',503);const d=await r.json();if(!Array.isArray(d.keys))error('Google verification unavailable',503);jwks=d.keys;const max=Number(/max-age=(\d+)/.exec(r.headers.get('cache-control')||'')?.[1]||300);keyExpiry=Date.now()+Math.min(86400,max)*1000})();try{await keyFetch}finally{keyFetch=null}}
async function verify(req,credential){if(!enabled)error('Google sign-in is not configured',503);if(typeof credential!=='string'||credential.length>7000)error('Invalid credential',401);const n=unseal(cookie(req,'casino_nonce'));if(typeof n!=='string'||!n.startsWith('nonce:'))error('Sign-in expired. Reload and try again.',401);
 let h,p,parts;try{parts=credential.split('.');if(parts.length!==3)throw Error();h=JSON.parse(Buffer.from(parts[0],'base64url'));p=JSON.parse(Buffer.from(parts[1],'base64url'))}catch{error('Invalid credential',401)}
 if(!h||!p||h.alg!=='RS256'||typeof h.kid!=='string'||p.aud!==clientId||!['accounts.google.com','https://accounts.google.com'].includes(p.iss)||!Number.isFinite(p.exp)||p.exp<=Date.now()/1000||typeof p.sub!=='string'||!p.sub||p.nonce!==n.slice(6))error('Invalid sign-in challenge',401);
 if(Date.now()>=keyExpiry)await loadKeys();
 let key=jwks.find(k=>k.kid===h.kid&&k.kty==='RSA');if(!key)error('Google signing key unavailable. Try again later.',401);
 if(!crypto.verify('RSA-SHA256',Buffer.from(parts[0]+'.'+parts[1]),crypto.createPublicKey({key,format:'jwk'}),Buffer.from(parts[2],'base64url')))error('Invalid Google signature',401);
 const tag=p.email_verified===true&&typeof p.email==='string'?hash('admin:'+p.email.trim().toLowerCase()):null;
 return {adminTag:tag&&adminTags.has(tag)?tag:null,key:hash('google:'+p.sub),name:String(p.given_name||p.name||'Player').trim().slice(0,18)||'Player'};
}

// The existing private singleton is used as a compare-and-swap store. Browser clients never access Supabase.
async function db(method,route,body){try{
 const headers={apikey:secret,'Content-Type':'application/json',Prefer:'return=representation'};if(!secret.startsWith('sb_secret_'))headers.Authorization='Bearer '+secret;
 const r=await fetch(url+'/rest/v1/'+route,{method,headers,body:body===undefined?undefined:JSON.stringify(body),signal:AbortSignal.timeout(10000)});
 if(!r.ok)error('Account storage unavailable.',503);return await r.json()
 }catch{error('Account storage unavailable.',503)}}
const route='casino_state?id=eq.1';
async function read(){const rows=await db('GET',route+'&select=revision,profiles');const row=rows[0];if(!row||!Number.isSafeInteger(row.revision)||!row.profiles||typeof row.profiles!=='object'||Array.isArray(row.profiles))error('Account storage is not initialized.',503);return row}
async function ready(){if(!enabled)return false;await read();return true}
async function load(key){const row=await read();const p=Object.hasOwn(row.profiles,key)?row.profiles[key]:null;return p?{rev:row.revision,profile:C.ensure(structuredClone(p))}:null}
async function change(key,fn){for(let i=0;i<8;i++){const row=await read();const current=Object.hasOwn(row.profiles,key)?row.profiles[key]:null;const profile=fn(current);if(profile===current)return profile;const rows=await db('PATCH',route+'&revision=eq.'+row.revision,{revision:row.revision+1,profiles:{...row.profiles,[key]:profile}});if(rows.length===1)return profile}error('Account changed elsewhere. Please retry.',409)}
async function getOrCreate(identity){const profile=await change(identity.key,p=>p||P.fresh(identity.name));return {profile:C.ensure(structuredClone(profile))}}
async function update(key,fn){return change(key,p=>{if(!p)error('Account not found. Sign in again.',401);const next=C.ensure(structuredClone(p));fn(next);return next})}
// Admin metadata lives in the existing private CAS document, not in public player profiles.
const META='_club_meta';
function meta(row){let m=row.profiles[META]||{};return {announcements:Array.isArray(m.announcements)?m.announcements:[],audit:Array.isArray(m.audit)?m.audit:[]}}
async function publicInfo(){let row=await read();return {announcements:meta(row).announcements}}
function adminSummary(row){const m=meta(row);const players=Object.entries(row.profiles).filter(([k])=>/^[a-f0-9]{64}$/.test(k)).map(([id,p])=>({id,name:p.name||'Player',credits:p.credits||0,hands:p.hands||0,wins:p.wins||0,rp:p.rp||0,xp:p.xp||0,owned:p.owned?.length||0}));return {...m,players}}
async function adminCommand(op,d){if(op==='admin-state')return adminSummary(await read());
 for(let n=0;n<8;n++){const row=await read(),profiles={...row.profiles},m=meta(row),at=Date.now();let action;
 if(op==='admin-announce'){if(typeof d.title!=='string'||typeof d.message!=='string'||!d.title.trim()||!d.message.trim()||d.title.length>60||d.message.length>280)error('Enter a title (60 chars) and message (280 chars).');m.announcements=[{id:crypto.randomUUID(),title:d.title.trim(),message:d.message.trim(),at},...m.announcements].slice(0,5);action='Posted announcement: '+d.title.trim()}
 else if(op==='admin-unpublish'){if(!m.announcements.some(a=>a.id===d.id))error('Announcement not found');m.announcements=m.announcements.filter(a=>a.id!==d.id);action='Removed announcement'}
 else if(op==='admin-grant'){if(typeof d.id!=='string'||!/^[a-f0-9]{64}$/.test(d.id)||!Object.hasOwn(profiles,d.id))error('Player not found');let p=C.ensure(structuredClone(profiles[d.id]));if(d.kind==='credits'){if(!Number.isSafeInteger(d.amount)||d.amount<1||d.amount>10000)error('Grant 1–10,000 credits.');p.credits+=d.amount;action='Granted '+d.amount+' credits to '+p.name}
 else if(d.kind==='cosmetic'){const i=C.item(d.item);if(!i)error('Unknown cosmetic');if(!p.owned.includes(i.id))p.owned.push(i.id);action='Granted '+i.name+' to '+p.name}
 else if(d.kind==='box'){if(!Object.hasOwn(C.BOXES,d.item)||!Number.isInteger(d.amount)||d.amount<1||d.amount>20)error('Grant 1–20 valid cases.');p.boxes[d.item]+=d.amount;action='Granted '+d.amount+' '+C.BOXES[d.item].name+' to '+p.name}
 else error('Invalid grant');profiles[d.id]=p}
 else error('Unknown admin action',404);
 m.audit=[{at,action},...m.audit].slice(0,50);profiles[META]=m;
 const rows=await db('PATCH',route+'&revision=eq.'+row.revision,{revision:row.revision+1,profiles});if(rows.length===1)return adminSummary(rows[0])
 }error('Data changed elsewhere. Retry.',409)}
// Social data is opt-in; requests require a private friend code and mutual acceptance.
const accountKey=k=>typeof k==='string'&&/^[a-f0-9]{64}$/.test(k);
function socialFields(p){p.friends=Array.isArray(p.friends)?p.friends:[];p.incoming=Array.isArray(p.incoming)?p.incoming:[];p.outgoing=Array.isArray(p.outgoing)?p.outgoing:[];p.leaderboard=p.leaderboard===true;return p}
function socialSummary(row,key){let me=socialFields(structuredClone(row.profiles[key])),players=row.profiles,stats=(id,p)=>({id,name:p.name||'Player',rp:p.rp||0,xp:p.xp||0,hands:p.hands||0,wins:p.wins||0});
 let list=ids=>ids.filter(id=>accountKey(id)&&Object.hasOwn(players,id)).map(id=>stats(id,players[id]));
 const leaderboard=Object.entries(players).filter(([id,p])=>accountKey(id)&&p.leaderboard===true).map(([id,p])=>({self:id===key,name:p.name||'Player',rp:p.rp||0,xp:p.xp||0,hands:p.hands||0,wins:p.wins||0})).sort((a,b)=>b.rp-a.rp||b.xp-a.xp||b.hands-a.hands||a.name.localeCompare(b.name)).slice(0,50);
 return {code:me.friendCode,visible:me.leaderboard,friends:list(me.friends),incoming:list(me.incoming),outgoing:list(me.outgoing),leaderboard}}
async function socialCommand(key,op,d){
 for(let n=0;n<8;n++){const row=await read(),profiles={...row.profiles};if(!Object.hasOwn(profiles,key))error('Sign in again.',401);let me=socialFields(structuredClone(profiles[key])),changed=false;
 if(!me.friendCode){let code;do{code=crypto.randomBytes(5).toString('hex').toUpperCase()}while(Object.values(profiles).some(p=>p.friendCode===code));me.friendCode=code;changed=true}
 if(op==='social-visibility'){if(typeof d.visible!=='boolean')error('Invalid visibility');me.leaderboard=d.visible;changed=true}
 else if(op==='social-request'){if(typeof d.code!=='string'||!/^[A-Fa-f0-9]{10}$/.test(d.code.trim()))error('Enter a valid 10-character friend code.');let target=Object.keys(profiles).find(id=>accountKey(id)&&profiles[id].friendCode===d.code.trim().toUpperCase());if(!target||target===key)error('Friend code unavailable.');let p=socialFields(structuredClone(profiles[target]));if(me.friends.includes(target)||me.outgoing.includes(target)||me.incoming.includes(target))error('Already connected or request pending.');if(me.friends.length+me.outgoing.length>=40||p.incoming.length>=40||p.friends.length>=40)error('Friend list or requests are full.');me.outgoing.push(target);p.incoming.push(key);profiles[target]=p;changed=true}
 else if(['social-accept','social-decline','social-cancel','social-remove'].includes(op)){if(!accountKey(d.id)||!Object.hasOwn(profiles,d.id)||key===d.id)error('Player unavailable.');let p=socialFields(structuredClone(profiles[d.id])),remove=(a,v)=>a.filter(x=>x!==v);
  if(op==='social-accept'||op==='social-decline'){if(!me.incoming.includes(d.id)||!p.outgoing.includes(key))error('Request unavailable.');if(op==='social-accept'){if(me.friends.length>=40||p.friends.length>=40)error('Friend list is full.');me.friends.push(d.id);p.friends.push(key)}me.incoming=remove(me.incoming,d.id);p.outgoing=remove(p.outgoing,key)}
  else if(op==='social-cancel'){if(!me.outgoing.includes(d.id))error('Request unavailable.');me.outgoing=remove(me.outgoing,d.id);p.incoming=remove(p.incoming,key)}
  else{if(!me.friends.includes(d.id))error('Friend unavailable.');me.friends=remove(me.friends,d.id);p.friends=remove(p.friends,key)}
  profiles[d.id]=p;changed=true
 }else if(op!=='social-state')error('Unknown social action',404);
 if(!changed)return socialSummary(row,key);profiles[key]=me;const rows=await db('PATCH',route+'&revision=eq.'+row.revision,{revision:row.revision+1,profiles});if(rows.length===1)return socialSummary(rows[0],key)
 }error('Data changed elsewhere. Retry.',409)
}
module.exports={enabled,clientId,session,challenge,verify,login,logout,load,getOrCreate,update,ready,isAdmin,publicInfo,adminCommand,socialCommand};
