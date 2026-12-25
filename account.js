'use strict';
const crypto=require('node:crypto'),P=require('./progression');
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
function login(res,key){setCookie(res,'casino_account',seal(key,2592000),2592000);setCookie(res,'casino_nonce','',0)}
function logout(res){setCookie(res,'casino_account','',0)}
// Google public JWKs are cached; signature, iss, aud, expiry and nonce are mandatory.
let jwks=[],keyExpiry=0,keyFetch=null;
async function loadKeys(){if(keyFetch)return keyFetch;keyFetch=(async()=>{const r=await fetch('https://www.googleapis.com/oauth2/v3/certs',{signal:AbortSignal.timeout(8000)});if(!r.ok)error('Google verification unavailable',503);const d=await r.json();if(!Array.isArray(d.keys))error('Google verification unavailable',503);jwks=d.keys;const max=Number(/max-age=(\d+)/.exec(r.headers.get('cache-control')||'')?.[1]||300);keyExpiry=Date.now()+Math.min(86400,max)*1000})();try{await keyFetch}finally{keyFetch=null}}
async function verify(req,credential){if(!enabled)error('Google sign-in is not configured',503);if(typeof credential!=='string'||credential.length>7000)error('Invalid credential',401);const n=unseal(cookie(req,'casino_nonce'));if(typeof n!=='string'||!n.startsWith('nonce:'))error('Sign-in expired. Reload and try again.',401);
 let h,p,parts;try{parts=credential.split('.');if(parts.length!==3)throw Error();h=JSON.parse(Buffer.from(parts[0],'base64url'));p=JSON.parse(Buffer.from(parts[1],'base64url'))}catch{error('Invalid credential',401)}
 if(!h||!p||h.alg!=='RS256'||typeof h.kid!=='string'||p.aud!==clientId||!['accounts.google.com','https://accounts.google.com'].includes(p.iss)||!Number.isFinite(p.exp)||p.exp<=Date.now()/1000||typeof p.sub!=='string'||!p.sub||p.nonce!==n.slice(6))error('Invalid sign-in challenge',401);
 if(Date.now()>=keyExpiry)await loadKeys();
 let key=jwks.find(k=>k.kid===h.kid&&k.kty==='RSA');if(!key)error('Google signing key unavailable. Try again later.',401);
 if(!crypto.verify('RSA-SHA256',Buffer.from(parts[0]+'.'+parts[1]),crypto.createPublicKey({key,format:'jwk'}),Buffer.from(parts[2],'base64url')))error('Invalid Google signature',401);
 return {key:hash('google:'+p.sub),name:String(p.given_name||p.name||'Player').trim().slice(0,18)||'Player'};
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
async function load(key){const row=await read();const p=Object.hasOwn(row.profiles,key)?row.profiles[key]:null;return p?{rev:row.revision,profile:p}:null}
async function change(key,fn){for(let i=0;i<8;i++){const row=await read();const current=Object.hasOwn(row.profiles,key)?row.profiles[key]:null;const profile=fn(current);if(profile===current)return profile;const rows=await db('PATCH',route+'&revision=eq.'+row.revision,{revision:row.revision+1,profiles:{...row.profiles,[key]:profile}});if(rows.length===1)return profile}error('Account changed elsewhere. Please retry.',409)}
async function getOrCreate(identity){const profile=await change(identity.key,p=>p||P.fresh(identity.name));return {profile}}
async function update(key,fn){return change(key,p=>{if(!p)error('Account not found. Sign in again.',401);const next=structuredClone(p);fn(next);return next})}
module.exports={enabled,clientId,session,challenge,verify,login,logout,load,getOrCreate,update,ready};
