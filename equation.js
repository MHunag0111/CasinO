/* Equation Showdown — adapted from the user's AxioM rules. Play chips only. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.CasinoEquation=factory()})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const COLORS=['Black','Bronze','Silver','Gold'], targets={low:1,high:20}, clone=x=>JSON.parse(JSON.stringify(x));
const deck=()=>{let d=COLORS.flatMap((color,c)=>Array.from({length:11},(_,n)=>({id:'n'+c+'-'+n,n,color})));for(let i=0;i<4;i++)d.push({special:'√',id:'root'+i},{special:'×',id:'mul'+i});for(let i=d.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[d[i],d[j]]=[d[j],d[i]]}return d};
const log=(g,s)=>{g.logs.push(s);if(g.logs.length>36)g.logs.shift()};
const alive=g=>g.players.map((p,i)=>p.fold?-1:i).filter(i=>i>=0);
const next=(g,from,ids)=>{for(let k=1;k<=g.players.length;k++){let i=(from+k)%g.players.length;if(ids.includes(i))return i}return -1};
function take(g,i,n){let p=g.players[i];p.stack-=n;p.street+=n;p.total+=n;g.pot+=n}
function deal(g,i,count){let p=g.players[i];while(p.hand.length<count){let c=g.deck.pop();if(!c)throw Error('Equation deck exhausted.');if(c.special){if(c.special==='√'){p.roots++;log(g,p.name+' reveals a square root.')}else if(p.ops.filter(x=>x==='×').length+p.replacePending<2){p.replacePending++;log(g,p.name+' reveals a multiplication card.')}else log(g,p.name+' discards an extra multiplication card.');}else p.hand.push(c)}}
function start(g){g.deck=deck();g.players.forEach((p,i)=>{Object.assign(p,{ops:['+','−','÷'],roots:0,replacePending:0,declaration:null,expressions:null});take(g,i,g.stakes?.ante||1);p.street=0;deal(g,i,3)});log(g,'Everyone antes '+(g.stakes?.ante||1)+'. One private and two public numbers dealt.');prepare(g,'bet1')}
function prepare(g,after){g.afterReplace=after;g.phase='replace';g.pending=alive(g).filter(i=>g.players[i].replacePending>0);g.actor=next(g,g.dealer,g.pending);if(g.actor<0)beginBet(g,after)}
function beginBet(g,phase){g.phase=phase;g.current=0;g.raiseCount=0;g.players.forEach(p=>p.street=0);g.pending=alive(g).filter(i=>g.players[i].stack>0);g.actor=next(g,g.dealer,g.pending);if(g.actor<0||g.pending.length<2)advance(g)}
function advance(g){if(g.phase==='bet1'){alive(g).forEach(i=>deal(g,i,4));log(g,'Final public number dealt.');prepare(g,'bet2')}else{g.phase='build';g.pending=alive(g);g.actor=next(g,g.dealer,g.pending);log(g,'Build equations and secretly declare Low, High or Swing.')}}
function legal(g){if(g.phase==='settled')return {next:g.players.every(p=>p.stack>=1)};let p=g.players[g.actor];if(!p)return {};if(g.phase==='replace')return {replace:p.ops.filter(x=>x==='+'||x==='−')};if(g.phase==='build')return {declare:true,pass:true};let cap=Math.min(...alive(g).map(i=>g.players[i].stack+g.players[i].street)),call=g.current-p.street,step=g.stakes?.raise||2;return {fold:true,check:call===0,call,step,raise:g.raiseCount<2&&g.current+step<=cap?call+step:0,maxRaise:g.raiseCount<2&&g.current+step<=cap?cap-p.street:0}}
/* A token is a number-card index with optional root, or an operator index. */
function expression(p,tokens){
 if(!Array.isArray(tokens)||tokens.length!==7||p.hand.length!==4||p.ops.length!==3)return null;
 let ni=new Set(),oi=new Set(),numbers=[],ops=[],parts=[],roots=0;
 for(let j=0;j<7;j++){let t=tokens[j];if(!t||typeof t!=='object')return null;let i=t.i;if(!Number.isInteger(i))return null;if(j%2===0){if(t.kind!=='n'||i<0||i>=4||ni.has(i)||!p.hand[i]||(t.root!==undefined&&typeof t.root!=='boolean'))return null;ni.add(i);let n=p.hand[i].n;if(t.root){roots++;n=Math.sqrt(n)}numbers.push(n);parts.push((t.root?'√':'')+p.hand[i].n)}else{if(t.kind!=='op'||i<0||i>=3||oi.has(i)||t.root)return null;oi.add(i);ops.push(p.ops[i]);parts.push(p.ops[i])}}
 if(roots!==p.roots)return null;
 let sum=0,term=numbers[0],sign=1;
 for(let i=0;i<3;i++){let op=ops[i],n=numbers[i+1];if(op==='×')term*=n;else if(op==='÷'){if(n===0)return null;term/=n}else if(op==='+'||op==='−'){sum+=sign*term;sign=op==='+'?1:-1;term=n}else return null}
 let value=sum+sign*term;return Number.isFinite(value)?{tokens:tokens.map((t,j)=>j%2?{kind:"op",i:t.i}:{kind:"n",i:t.i,root:!!t.root}),value,text:parts.join(' ')}:null;
}
function permutations(a){return a.length===0?[[]]:a.flatMap((v,i)=>permutations(a.filter((_,j)=>i!==j)).map(b=>[v,...b]))}
const np=permutations([0,1,2,3]),op=permutations([0,1,2]),popcount=n=>n.toString(2).replace(/0/g,'').length;
function solve(p){let best={low:null,high:null};if(p.hand.length!==4)return best;for(let ns of np)for(let os of op)for(let mask=0;mask<16;mask++){if(popcount(mask)!==p.roots)continue;let t=[];for(let j=0;j<4;j++){t.push({kind:'n',i:ns[j],root:!!(mask&(1<<j))});if(j<3)t.push({kind:'op',i:os[j]})}let e=expression(p,t);if(e)for(let k of ['low','high'])if(!best[k]||Math.abs(e.value-targets[k])<Math.abs(best[k].value-targets[k])-1e-9)best[k]=e}return best}
function compare(g,i,j,k){let a=g.players[i],b=g.players[j],d=Math.abs(a.expressions[k].value-targets[k])-Math.abs(b.expressions[k].value-targets[k]);if(Math.abs(d)>1e-9)return Math.sign(d);let key=p=>p.hand.map(c=>c.n*4+COLORS.indexOf(c.color)).sort((x,y)=>k==='high'?y-x:x-y)[0];return k==='high'?key(b)-key(a):key(a)-key(b)}
function settle(g,sole){let awards=g.players.map(()=>0),failed=[],wins={low:[],high:[]};const pick=k=>{let eligible=alive(g).filter(i=>!failed.includes(i)&&g.players[i].expressions?.[k]);return eligible.filter(i=>!eligible.some(j=>compare(g,j,i,k)<0))};const split=(n,ids)=>{if(!ids.length)return;let order=ids.slice().sort((a,b)=>(a-g.dealer-1+g.players.length)%g.players.length-(b-g.dealer-1+g.players.length)%g.players.length);order.forEach((i,j)=>awards[i]+=Math.floor(n/ids.length)+(j<n%ids.length?1:0))};
 if(sole!==undefined)awards[sole]=g.pot;else{let first={low:pick('low'),high:pick('high')};failed=alive(g).filter(i=>g.players[i].declaration==='swing'&&!(first.low.length===1&&first.low[0]===i&&first.high.length===1&&first.high[0]===i));wins={low:pick('low'),high:pick('high')};if(wins.low.length&&wins.high.length){split(Math.floor(g.pot/2),wins.low);split(Math.ceil(g.pot/2),wins.high)}else if(wins.low.length||wins.high.length)split(g.pot,wins.low.length?wins.low:wins.high);else g.players.forEach((p,i)=>awards[i]=p.total)}
 let net=awards.map((a,i)=>a-g.players[i].total),winners=awards.map((a,i)=>a>0&&net[i]>=0?i:-1).filter(i=>i>=0);awards.forEach((a,i)=>g.players[i].stack+=a);g.result={title:sole!==undefined?g.players[sole].name+' wins uncontested':wins.low.length||wins.high.length?'Equation showdown complete':'No eligible equations · stakes returned',awards,net,winners,show:sole===undefined,low:wins.low,high:wins.high,failed};g.pot=0;g.phase='settled';g.actor=-1;g.pending=[];log(g,g.result.title)}
function act(g,i,a){let p=g.players[i],l=legal(g);if(g.phase==='replace'){if(a.type!=='replace'||!l.replace.includes(a.op))throw Error('Choose an available + or − to replace.');p.ops[p.ops.indexOf(a.op)]='×';p.replacePending--;p.last='Replaced '+a.op+' with ×';log(g,p.name+' '+p.last.toLowerCase()+'.');if(!p.replacePending)g.pending=g.pending.filter(j=>j!==i);g.actor=next(g,i,g.pending);if(g.actor<0)beginBet(g,g.afterReplace);return}
 if(g.phase==='build'){if(a.type==='pass'){p.declaration='pass';p.expressions={};p.last='Passed'}else{if(a.type!=='declare'||!['low','high','swing'].includes(a.choice))throw Error('Choose Low, High or Swing.');let ex={};for(let k of a.choice==='swing'?['low','high']:[a.choice]){let e=expression(p,a[k]);if(!e)throw Error('Invalid '+k+' equation: use all numbers, operators and required roots.');ex[k]=e}p.declaration=a.choice;p.expressions=ex;p.last='Equation submitted'}log(g,p.name+' has finished building.');g.pending=g.pending.filter(j=>j!==i);g.actor=next(g,i,g.pending);if(g.actor<0)settle(g);return}
 if(a.type==='fold'&&l.fold){p.fold=true;p.last='Fold'}else if(a.type==='check'&&l.check)p.last='Check';else if(a.type==='call'&&l.call){take(g,i,l.call);p.last='Call '+l.call}else if(a.type==='raise'&&l.raise){const amount=a.amount===undefined?l.raise:a.amount;if(!Number.isSafeInteger(amount)||amount<l.raise||amount>l.maxRaise)throw Error('Invalid raise amount.');take(g,i,amount);g.current=p.street;g.raiseCount++;p.last='Raise '+amount;g.pending=alive(g).filter(j=>j!==i&&g.players[j].stack>0)}else throw Error('Action unavailable.');log(g,p.name+' · '+p.last);g.pending=g.pending.filter(j=>j!==i);if(alive(g).length===1){settle(g,alive(g)[0]);return}g.actor=next(g,i,g.pending);if(g.actor<0)advance(g)}
// Predict opponent strength from their three public cards, public operators and
// possible unseen private cards. Never read the actual private card, deck order
// or secret declarations, even if a player has already submitted.
const masksByCount=Array.from({length:5},(_,i)=>Array.from({length:16},(_,m)=>m).filter(m=>popcount(m)===i));
function possibleDistances(publicCards,privateNumber,ops,roots){
 const ns=[privateNumber,...publicCards.map(c=>c.n)],rs=ns.map(Math.sqrt);
 let low=Infinity,high=Infinity;
 for(const perm of np)for(const order of op)for(const mask of masksByCount[roots]||[]){
  let sum=0,sign=1,term=(mask&1?rs:ns)[perm[0]],valid=true;
  for(let j=0;j<3;j++){
   const v=(mask&(1<<(j+1))?rs:ns)[perm[j+1]],operator=ops[order[j]];
   if(operator==='×')term*=v;
   else if(operator==='÷'){if(v===0){valid=false;break}term/=v;}
   else{sum+=sign*term;sign=operator==='+'?1:-1;term=v;}
  }
  if(!valid)continue;
  const value=sum+sign*term;
  low=Math.min(low,Math.abs(value-1));high=Math.min(high,Math.abs(value-20));
 }
 return {low,high};
}
const cardKey=c=>c.n*4+COLORS.indexOf(c.color);
const extreme=(cards,k)=>k==='low'?Math.min(...cards.map(cardKey)):Math.max(...cards.map(cardKey));
function strategicScores(g,b){
 const seat=g.actor,own=g.players[seat],lo=Math.abs(b.low.value-1),hi=Math.abs(b.high.value-20);
 const known=new Set(own.hand.map(c=>cardKey(c)));
 for(let i=0;i<g.players.length;i++)if(i!==seat)for(const c of g.players[i].hand.slice(1))known.add(cardKey(c));
 const unseen=COLORS.flatMap(color=>Array.from({length:11},(_,n)=>({n,color}))).filter(c=>!known.has(cardKey(c)));
 let lowWin=1,highWin=1,lowSweep=1,highSweep=1,swingWin=1;
 for(const i of alive(g)){
  if(i===seat)continue;
  const other=g.players[i],cards=other.hand.slice(1);if(cards.length!==3||!unseen.length)continue;
  const cache=new Map(),publicLow=extreme(cards,'low'),publicHigh=extreme(cards,'high'),ownLow=extreme(own.hand,'low'),ownHigh=extreme(own.hand,'high');
  let lWin=0,hWin=0,lSweep=0,hSweep=0,sWin=0;
  for(const c of unseen){
   if(!cache.has(c.n))cache.set(c.n,possibleDistances(cards,c.n,other.ops,other.roots));
   const d=cache.get(c.n);
   if(!Number.isFinite(d.low)||!Number.isFinite(d.high)){lWin++;hWin++;lSweep++;hSweep++;sWin++;continue}
   // Targets have different natural scales. Low is usually much easier to hit.
   // Model opponents as mixed strategies, rather than assuming everyone picks Low.
   const ql=1/(1+d.low/.5),qh=1/(1+d.high/3);
   const swing=d.low<.05&&d.high<.5?.16:0;
   const pl=(1-swing)*(.18+.64*ql/(ql+qh)),ph=1-swing-pl;
   const lowOther=Math.min(publicLow,cardKey(c)),highOther=Math.max(publicHigh,cardKey(c));
   const beatL=lo<d.low-1e-9?1:lo>d.low+1e-9?0:ownLow<lowOther?1:ownLow>lowOther?0:.5;
   const beatH=hi<d.high-1e-9?1:hi>d.high+1e-9?0:ownHigh>highOther?1:ownHigh<highOther?0:.5;
   lWin+=ph+(pl+swing)*beatL;hWin+=pl+(ph+swing)*beatH;
   lSweep+=pl*beatL;hSweep+=ph*beatH;
   const strictL=beatL===1?1:0,strictH=beatH===1?1:0;
   sWin+=pl*strictL+ph*strictH+swing*strictL*strictH;
  }
  const n=unseen.length;lowWin*=lWin/n;highWin*=hWin/n;lowSweep*=lSweep/n;highSweep*=hSweep/n;swingWin*=sWin/n;
 }
 return {low:(lowWin+lowSweep)/2,high:(highWin+highSweep)/2,swing:lowWin>=.60&&highWin>=.60&&swingWin>=.40?swingWin*.80:0};
}
function selectDeclaration(g,b,random=Math.random){
 const scores=strategicScores(g,b),options=['low','high'];
 if(scores.swing>0)options.push('swing');
 // A soft choice preserves bluffing and prevents deterministic targeting.
 const best=Math.max(...options.map(k=>scores[k]));
 const weights=options.map(k=>Math.exp((scores[k]-best)/.14)),sum=weights.reduce((a,v)=>a+v,0);
 let r=random();
 for(let i=0;i<options.length;i++){
  const k=options[i],chance=.90*weights[i]/sum+.10/options.length;r-=chance;if(r<0||i===options.length-1)return k;
 }
}
function botAction(g){let p=g.players[g.actor],l=legal(g);if(l.replace)return {type:'replace',op:l.replace[Math.floor(Math.random()*l.replace.length)]};if(l.declare){let b=solve(p);if(!b.low)return {type:'pass'};const choice=selectDeclaration(g,b);return choice==='swing'?{type:'declare',choice,low:b.low.tokens,high:b.high.tokens}:{type:'declare',choice,[choice]:b[choice].tokens}}if(l.raise&&Math.random()<.14)return {type:'raise'};if(l.check)return {type:'check'};return {type:Math.random()<.09?'fold':'call'}}
function view(g,seat){let v=clone(g);delete v.deck;delete v.afterReplace;v.players.forEach((p,i)=>{if(i!==seat&&!(g.phase==='settled'&&g.result.show&&!p.fold)){if(p.hand.length)p.hand[0]=null;p.declaration=null;p.expressions=null}});v.legal=g.actor===seat||g.phase==='settled'?legal(g):{};return v}
return {start,legal,act,botAction,view,expression,solve,settle,deck,COLORS,strategicScores,selectDeclaration,possibleDistances};
});

