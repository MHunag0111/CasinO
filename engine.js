/* CasinO v0.5.0 — dependency-free game rules. All chips are fictional. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory(require("./equation"));else root.CasinO=factory(root.CasinoEquation);})(typeof globalThis!=='undefined'?globalThis:this,function(Q){
'use strict';
const SUITS=['S','H','D','C'], NAMES=['You','Nova','Vesper'];
const rnd=n=>Math.floor(Math.random()*n);
const clone=o=>JSON.parse(JSON.stringify(o));
const sum=a=>a.reduce((x,y)=>x+y,0);
const shuffle=a=>{for(let i=a.length-1;i>0;i--){let j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const deck=()=>shuffle(SUITS.flatMap(s=>Array.from({length:13},(_,i)=>({r:i+2,s,id:s+(i+2)}))));
const doubtDeck=()=>shuffle([...SUITS.flatMap(s=>Array.from({length:10},(_,i)=>({r:i+1,s,id:s+(i+1)}))),...Array.from({length:10},(_,i)=>({r:0,s:'W',id:'W'+i}))]);
const rankNames=['High card','One pair','Two pair','Three of a kind','Straight','Flush','Full house','Four of a kind','Straight flush'];
function score5(cs){
 const rs=cs.map(c=>c.r).sort((a,b)=>b-a),groups=[...new Set(rs)].map(r=>[rs.filter(x=>x===r).length,r]).sort((a,b)=>b[0]-a[0]||b[1]-a[1]);
 const un=[...new Set(rs)],st=un.length===5?(un[0]-un[4]===4?un[0]:un.join(',')==='14,5,4,3,2'?5:0):0,fl=cs.every(c=>c.s===cs[0].s);
 let v=fl&&st?[8,st]:groups[0][0]===4?[7,groups[0][1],groups[1][1]]:groups[0][0]===3&&groups[1][0]===2?[6,groups[0][1],groups[1][1]]:fl?[5,...rs]:st?[4,st]:groups[0][0]===3?[3,...groups.map(g=>g[1])]:groups[0][0]===2&&groups[1][0]===2?[2,...groups.map(g=>g[1])]:groups[0][0]===2?[1,...groups.map(g=>g[1])]:[0,...rs];
 return {v,name:v[0]===8&&v[1]===14?'Royal flush':rankNames[v[0]]};
}
function cmp(a,b){for(let i=0;i<Math.max(a.v.length,b.v.length);i++){let d=(a.v[i]||0)-(b.v[i]||0);if(d)return Math.sign(d)}return 0;}
function best(cs){if(cs.length<5)return {v:[0,...cs.map(c=>c.r).sort((a,b)=>b-a)],name:'Starting hand'};let b=null;for(let i=0;i<cs.length-4;i++)for(let j=i+1;j<cs.length-3;j++)for(let k=j+1;k<cs.length-2;k++)for(let l=k+1;l<cs.length-1;l++)for(let m=l+1;m<cs.length;m++){let s=score5([cs[i],cs[j],cs[k],cs[l],cs[m]]);if(!b||cmp(s,b)>0)b=s}return b}
function players(names,bots){return names.map((name,i)=>({name,bot:!!bots[i],stack:500,hand:[],fold:false,street:0,total:0,last:'',drawn:null}));}
function log(g,t){g.logs.push(t);if(g.logs.length>36)g.logs.shift();}
function around(g,start,pred){for(let k=1;k<=g.players.length;k++){let i=(start+k+g.players.length)%g.players.length;if(pred(g.players[i],i))return i}return -1}
function take(g,i,n){let p=g.players[i];n=Math.max(0,Math.min(p.stack,n));p.stack-=n;p.street+=n;p.total+=n;g.pot+=n;return n}
function make(mode,names=NAMES,bots=[false,true,true],stack=null){
 if(!['holdem','draw','doubt','blackjack','equation','highlow'].includes(mode))throw Error('Invalid game');
 let g={mode,players:players(['blackjack','highlow'].includes(mode)?[names[0]]:names,bots),round:0,dealer:-1,actor:-1,phase:'',pot:0,current:0,board:[],logs:[],result:null,seq:0};
 if(mode==='equation')g.players.forEach(p=>p.stack=20);if(stack!==null)g.players.forEach(p=>p.stack=stack);start(g);return g;
}
// Set multiplayer stakes once per hand, using the smallest table stack.
// This keeps everyone on the same scale, even if their balances differ.
function tableStakes(g){const stack=Math.min(...g.players.map(p=>p.stack)),unit=Math.max(5,Math.floor(stack/100)),eqAnte=Math.max(1,Math.floor(stack/200));return {unit,ante:g.mode==='equation'?eqAnte:unit,raise:g.mode==='equation'?eqAnte*2:unit*2}}
function soloWager(stack){
 const step=Math.max(10,10**Math.floor(Math.log10(Math.max(1,stack/1000))));
 const min=Math.max(10,Math.ceil(stack/100/step)*step);
 const max=Math.floor(Math.min(stack,Math.max(100,stack/5))/step)*step;
 return {wager:max>=min?max:0,minWager:min,wagerStep:step};
}
function validWager(n,l){return Number.isSafeInteger(n)&&n>=l.minWager&&n<=l.wager&&(n-l.minWager)%l.wagerStep===0}
function resetPlayers(g){g.players.forEach(p=>Object.assign(p,{hand:[],fold:false,street:0,total:0,last:'',drawn:null}));}
function start(g){
 if(g.round&&g.phase!=='settled')throw Error('Finish the current hand first.');
 if(g.players.some(p=>p.stack<(['blackjack','highlow'].includes(g.mode)?10:g.mode==='doubt'?6:g.mode==='equation'?1:5)))throw Error('A stack is too low. Open a new table.');
 g.stakes=tableStakes(g);g.round++;g.seq++;g.dealer=(g.dealer+1)%g.players.length;g.pot=0;g.board=[];g.result=null;g.current=0;g.logs=[];g.pending=[];g.raiseCount=0;resetPlayers(g);g.deck=g.mode==='doubt'?doubtDeck():deck();
 if(g.mode==='equation'){Q.start(g);return;}
 if(g.mode==='highlow'){g.phase='wager';g.actor=0;log(g,'Choose your wager before the first card is revealed.');return;}
 if(g.mode==='blackjack'){g.phase='wager';g.actor=0;g.dealerHand=[];g.hands=[];g.activeHand=0;log(g,'Choose your hand wager.');return;}
 if(g.mode==='doubt'){g.phase='claim';g.claim=null;g.history=[];for(let i=0;i<g.players.length;i++){take(g,i,g.stakes.ante);g.players[i].hand=g.deck.splice(0,5)}g.actor=around(g,g.dealer,()=>true);log(g,'Each seat contributes '+g.stakes.ante+' chips. Make a claim or challenge.');return;}
 const draw=g.mode==='draw';g.phase=draw?'first':'preflop';const count=draw?5:2;
 for(let j=0;j<count;j++)for(let k=1;k<=g.players.length;k++){let i=(g.dealer+k)%g.players.length;g.players[i].hand.push(g.deck.pop())}
 if(draw){for(let i=0;i<g.players.length;i++){take(g,i,g.stakes.ante);g.players[i].street=0;}g.pending=g.players.map((_,i)=>i);g.actor=around(g,g.dealer,(_,i)=>g.pending.includes(i));log(g,'All players ante '+g.stakes.ante+'.');}
 else{const n=g.players.length,sb=n===2?g.dealer:around(g,g.dealer,()=>true),bb=around(g,sb,()=>true);let s=take(g,sb,g.stakes.unit),b=take(g,bb,g.stakes.unit*2);g.players[sb].last='Small blind '+s;g.players[bb].last='Big blind '+b;g.current=Math.max(s,b);g.pending=g.players.map((_,i)=>i).filter(i=>g.players[i].stack>0);g.actor=around(g,bb,(_,i)=>g.pending.includes(i));log(g,g.players[sb].name+' posts '+s+'; '+g.players[bb].name+' posts '+b+'.');checkPoker(g,bb)}
}
const alive=g=>g.players.map((p,i)=>!p.fold?i:-1).filter(i=>i>=0);
function payoutPoker(g,sole){
 let awards=g.players.map(()=>0),scores=g.players.map(p=>p.fold?null:best([...p.hand,...g.board]));
 // Slice pots by contributed amounts, including folded money. Uncalled excess returns to its owner.
 const levels=[...new Set(g.players.map(p=>p.total).filter(Boolean))].sort((a,b)=>a-b);let prev=0;
 for(const l of levels){const contributors=g.players.map((p,i)=>p.total>=l?i:-1).filter(i=>i>=0),amt=(l-prev)*contributors.length;prev=l;let eligible=contributors.filter(i=>!g.players[i].fold);
  if(contributors.length===1){awards[contributors[0]]+=amt;continue}
  if(!eligible.length){ // Defensive refund; normal betting cannot generate this case.
   for(const i of contributors)awards[i]+=amt/contributors.length;continue;
  }
  let winners=sole!==undefined&&eligible.includes(sole)?[sole]:eligible.filter(i=>!eligible.some(j=>cmp(scores[j],scores[i])>0));
  winners.sort((i,j)=>((i-g.dealer+g.players.length-1)%g.players.length)-((j-g.dealer+g.players.length-1)%g.players.length));
  winners.forEach((i,k)=>awards[i]+=Math.floor(amt/winners.length)+(k<amt%winners.length?1:0));
 }
 let net=awards.map((a,i)=>a-g.players[i].total);
 awards.forEach((a,i)=>g.players[i].stack+=a);let winners=awards.map((a,i)=>a>0&&net[i]>=0?i:-1).filter(i=>i>=0);
 if(sole!==undefined)winners=[sole];else if(!winners.length)winners=awards.map((a,i)=>a>0?i:-1).filter(i=>i>=0);
 const msg=sole!==undefined?g.players[sole].name+' wins uncontested.':winners.map(i=>g.players[i].name+' — '+scores[i].name).join(' / ');
 g.result={title:msg,awards,net,winners,scores:sole===undefined?scores.map(s=>s&&s.name):scores.map(()=>null),show:sole===undefined};g.phase='settled';g.actor=-1;g.pot=0;log(g,msg);
}
function advancePoker(g){
 if(g.mode==='holdem'){
  if(g.phase==='river'){payoutPoker(g);return}
  g.deck.pop();if(g.phase==='preflop'){g.phase='flop';g.board.push(...g.deck.splice(0,3))}else{g.phase=g.phase==='flop'?'turn':'river';g.board.push(g.deck.pop())}
 }else{
  if(g.phase==='second'){payoutPoker(g);return}
  if(g.phase==='first'){g.phase='drawing';g.pending=alive(g);g.actor=around(g,g.dealer,(_,i)=>g.pending.includes(i));log(g,'Draw phase: exchange up to five cards.');return}
  g.phase='second';
 }
 g.current=0;g.raiseCount=0;g.players.forEach(p=>p.street=0);g.pending=alive(g).filter(i=>g.players[i].stack>0);g.actor=around(g,g.dealer,(_,i)=>g.pending.includes(i));log(g,g.phase[0].toUpperCase()+g.phase.slice(1)+'.');
 checkPoker(g,g.dealer);
}
function checkPoker(g,last){
 const a=alive(g);if(a.length===1){payoutPoker(g,a[0]);return}
 g.pending=g.pending.filter(i=>!g.players[i].fold&&g.players[i].stack>0);
 const can=a.filter(i=>g.players[i].stack>0);
 if(can.length<2)g.pending=g.pending.filter(i=>g.players[i].street<g.current);
 if(!g.pending.length){advancePoker(g);return}
 g.actor=around(g,last,(_,i)=>g.pending.includes(i));
}
function pokerLegal(g){let p=g.players[g.actor];if(!p||g.phase==='settled')return {};if(g.phase==='drawing')return {draw:true};let call=Math.max(0,g.current-p.street),step=(g.stakes?.raise||10)*((g.phase==='turn'||g.phase==='river'||g.phase==='second')?2:1);
 return {fold:true,check:call===0,call:call>0?Math.min(call,p.stack):0,raise:g.raiseCount<3&&p.stack>=call+step&&alive(g).some(i=>i!==g.actor&&g.players[i].stack>0)?call+step:0,maxRaise:g.raiseCount<3&&p.stack>=call+step&&alive(g).some(i=>i!==g.actor&&g.players[i].stack>0)?p.stack:0,step,current:g.current};}
function pokerAction(g,i,a){let p=g.players[i],l=pokerLegal(g);if(a.type==='draw'&&l.draw){let idx=a.indices;if(!Array.isArray(idx)||idx.some(j=>!Number.isInteger(j)||j<0||j>=5)||new Set(idx).size!==idx.length)throw Error('Invalid draw');for(let j of idx)p.hand[j]=g.deck.pop();p.drawn=idx.length;p.last=idx.length?'Drew '+idx.length:'Stood pat';log(g,p.name+' '+p.last.toLowerCase()+'.');g.pending=g.pending.filter(j=>j!==i);if(!g.pending.length)advancePoker(g);else g.actor=around(g,i,(_,j)=>g.pending.includes(j));return;}
 if(a.type==='fold'&&l.fold){p.fold=true;p.last='Fold';}
 else if(a.type==='check'&&l.check){p.last='Check';}
 else if(a.type==='call'&&l.call){const n=take(g,i,l.call);p.last=p.stack?'Call '+n:'All-in '+n;}
 else if(a.type==='raise'&&l.raise){const amount=a.amount===undefined?l.raise:a.amount;if(!Number.isSafeInteger(amount)||amount<l.raise||amount>l.maxRaise)throw Error('Invalid raise amount.');take(g,i,amount);g.current=p.street;g.raiseCount++;p.last='Raise to '+g.current;g.pending=alive(g).filter(j=>j!==i&&g.players[j].stack>0);}
 else throw Error('Action unavailable.');
 log(g,p.name+': '+p.last);g.pending=g.pending.filter(j=>j!==i);checkPoker(g,i);
}
function doubtLegal(g){let p=g.players[g.actor],next=g.players[around(g,g.actor,()=>true)];let min=(g.claim?.count||0)+1,available=p.stack+(g.claim?.by===g.actor?g.claim.stake:0),nextAvailable=next.stack+(g.claim?.by===around(g,g.actor,()=>true)?g.claim.stake:0);const unit=g.stakes?.unit||5,maxStake=Math.min(unit*10,available,nextAvailable),minStake=Math.min(unit,maxStake);return {claim:min<=Math.min(g.players.length*5,20)&&maxStake>=1,challenge:!!g.claim&&p.stack>=g.claim.stake,min,max:Math.min(g.players.length*5,20),minStake,maxStake,challengeStake:g.claim?.stake||0}}
function doubtAction(g,i,a){let l=doubtLegal(g),p=g.players[i];
 if(a.type==='claim'&&l.claim){if(!SUITS.includes(a.suit)||!Number.isInteger(a.count)||a.count<l.min||a.count>l.max||!Number.isInteger(a.stake)||a.stake<l.minStake||a.stake>l.maxStake)throw Error('Invalid claim.');if(g.claim)g.players[g.claim.by].stack+=g.claim.stake;p.stack-=a.stake;g.claim={by:i,suit:a.suit,count:a.count,stake:a.stake};g.history.push({...g.claim});p.last=a.count+' '+a.suit+' · '+a.stake;log(g,p.name+' claims '+a.count+' '+a.suit+' ('+a.stake+' chips).');g.actor=around(g,i,()=>true);}
 else if(a.type==='challenge'&&l.challenge){const c=g.claim;p.stack-=c.stake;let actual=g.players.flatMap(x=>x.hand).filter(v=>v.s===c.suit||v.s==='W').length,ok=actual>=c.count,w=ok?c.by:i,amount=g.pot+2*c.stake;g.players[w].stack+=amount;let awards=g.players.map((_,j)=>j===w?amount:0),net=g.players.map((p,j)=>-p.total-(j===i||j===c.by?c.stake:0)+awards[j]);g.result={title:ok?'Claim holds — '+g.players[w].name+' wins!':'Bluff called — '+g.players[w].name+' wins!',winners:[w],awards,net,actual,claim:c,show:true};g.pot=0;g.actor=-1;g.phase='settled';log(g,'Revealed '+actual+' '+c.suit+' including wilds.');}
 else throw Error('Action unavailable.');
}
function bjValue(cs){let total=0,aces=0;for(let c of cs){total+=c.r===14?11:Math.min(c.r,10);if(c.r===14)aces++}while(total>21&&aces>0){total-=10;aces--}return {total,soft:aces>0,natural:cs.length===2&&total===21}}
function bjLegal(g){let p=g.players[0];if(g.phase==='wager')return soloWager(p.stack);if(g.phase!=='playing')return {};let h=g.hands[g.activeHand];return {hit:true,stand:true,double:h.cards.length===2&&p.stack>=h.bet&&!h.splitAces,split:g.hands.length===1&&h.cards.length===2&&h.cards[0].r===h.cards[1].r&&p.stack>=h.bet};}
function finishBJ(g){let p=g.players[0],dealer=bjValue(g.dealerHand),nat=g.hands.length===1&&bjValue(g.hands[0].cards).natural;if(!dealer.natural&&!nat&&g.hands.some(h=>bjValue(h.cards).total<=21)){while(dealer.total<17){g.dealerHand.push(g.deck.pop());dealer=bjValue(g.dealerHand)}}
 let total=0,stake=0;g.hands.forEach(h=>{let v=bjValue(h.cards),pay=0;stake+=h.bet;if(v.total>21)h.outcome='Bust';else if(dealer.natural){if(nat){h.outcome='Push';pay=h.bet}else h.outcome='Dealer blackjack'}else if(nat){h.outcome='Blackjack!';pay=h.bet*2.5}else if(dealer.total>21||v.total>dealer.total){h.outcome='Win';pay=h.bet*2}else if(v.total===dealer.total){h.outcome='Push';pay=h.bet}else h.outcome='Lose';h.pay=pay;total+=pay;});p.stack+=total;g.result={title:total>stake?'You win '+(total-stake)+' chips!':total===stake?'Push — wager returned.':'Dealer wins this hand.',net:[total-stake],awards:[total],winners:total>stake?[0]:[],show:true};g.pot=0;g.actor=-1;g.phase='settled';log(g,g.result.title);}
function nextBJ(g){g.hands[g.activeHand].done=true;let n=g.hands.findIndex(h=>!h.done);if(n===-1)finishBJ(g);else g.activeHand=n}
function bjAction(g,i,a){const p=g.players[0],l=bjLegal(g);
 if(a.type==='wager'&&l.wager){let n=a.amount;if(!validWager(n,l))throw Error('Invalid wager.');p.stack-=n;g.pot=n;g.hands=[{cards:[g.deck.pop(),g.deck.pop()],bet:n,done:false}];g.dealerHand=[g.deck.pop(),g.deck.pop()];g.phase='playing';if(bjValue(g.hands[0].cards).natural||bjValue(g.dealerHand).natural)finishBJ(g);return;}
 if(g.phase!=='playing')throw Error('Action unavailable.');let h=g.hands[g.activeHand];
 if(a.type==='hit'&&l.hit){h.cards.push(g.deck.pop());if(bjValue(h.cards).total>=21)nextBJ(g)}
 else if(a.type==='stand'&&l.stand)nextBJ(g);
 else if(a.type==='double'&&l.double){p.stack-=h.bet;g.pot+=h.bet;h.bet*=2;h.cards.push(g.deck.pop());nextBJ(g)}
 else if(a.type==='split'&&l.split){p.stack-=h.bet;g.pot+=h.bet;let c=h.cards.pop(),aces=c.r===14;g.hands.push({cards:[c,g.deck.pop()],bet:h.bet,done:aces,splitAces:aces});h.cards.push(g.deck.pop());h.splitAces=aces;if(aces){h.done=true;finishBJ(g)}else {g.hands.forEach(x=>{if(bjValue(x.cards).total===21)x.done=true});if(g.hands.every(x=>x.done))finishBJ(g);else g.activeHand=g.hands.findIndex(x=>!x.done)}}
 else throw Error('Action unavailable.');
}
function highLowAction(g,a){if(g.phase==='wager'){let l=legal(g),n=a.amount;if(a.type!=='wager'||!validWager(n,l))throw Error('Invalid wager.');take(g,0,n);g.board=[g.deck.pop()];g.phase='predict';log(g,'Predict higher or lower. Equal rank returns your wager.');return;}if(!['higher','lower'].includes(a.type))throw Error('Choose higher or lower.');const first=g.board[0],next=g.deck.pop(),delta=next.r-first.r,tie=delta===0,win=!tie&&(a.type==='higher'?delta>0:delta<0),stake=g.pot,award=tie?stake:win?stake*2:0;
 g.board.push(next);g.players[0].stack+=award;g.result={title:tie?'Equal rank · Push':win?'Correct prediction!':'Incorrect prediction',awards:[award],net:[award-stake],winners:win?[0]:[],scores:[tie?'Push':win?'Correct':'Incorrect'],show:true};g.pot=0;g.phase='settled';g.actor=-1;log(g,g.result.title);}
function legal(g){if(g.mode==='equation')return Q.legal(g);if(g.phase==='settled')return {next:g.players.every(p=>p.stack>=(['blackjack','highlow'].includes(g.mode)?10:g.mode==='doubt'?6:g.mode==='equation'?1:5))};return g.mode==='highlow'?(g.phase==='wager'?soloWager(g.players[0].stack):{higher:true,lower:true}):g.mode==='blackjack'?bjLegal(g):g.mode==='doubt'?doubtLegal(g):pokerLegal(g);}
function act(g,i,a){if(g.phase==='settled'||i!==g.actor)throw Error('Not your turn.');if(!a||typeof a.type!=='string')throw Error('Invalid action.');if(g.mode==='equation')Q.act(g,i,a);else if(g.mode==='highlow')highLowAction(g,a);else if(g.mode==='blackjack')bjAction(g,i,a);else if(g.mode==='doubt')doubtAction(g,i,a);else pokerAction(g,i,a);g.seq++;}
function choose(n,k){if(k<0||k>n)return 0;k=Math.min(k,n-k);let t=1;for(let i=1;i<=k;i++)t=t*(n-k+i)/i;return t}
function tail(N,K,n,k){if(k<=0)return 1;let p=0;for(let x=k;x<=Math.min(n,K);x++)p+=choose(K,x)*choose(N-K,n-x)/choose(N,n);return Math.min(1,p)}
function botAction(g){if(g.mode==='highlow')return g.phase==='wager'?{type:'wager',amount:legal(g).minWager}:{type:g.board[0].r<8?'higher':'lower'};if(g.mode==='equation')return Q.botAction(g);
 let i=g.actor,p=g.players[i],l=legal(g),rand=Math.random();
 if(g.mode==='doubt'){let count=s=>p.hand.filter(c=>c.s===s||c.s==='W').length,n=5*(g.players.length-1);let estimate=(s,k)=>tail(45,20-count(s),n,k-count(s));if(g.claim&&l.challenge){let prob=estimate(g.claim.suit,g.claim.count);if(!l.claim||prob<(0.28+rand*.24))return {type:'challenge'}}
  let options=SUITS.map(s=>({s,p:estimate(s,l.min)})).sort((a,b)=>b.p-a.p);let suit=rand<.12?options[rnd(options.length)].s:options[0].s;let countBid=l.min;if(l.min<l.max&&estimate(suit,l.min+1)>.72&&rand<.40)countBid++;
  if(!l.claim)return {type:'challenge'};return {type:'claim',suit,count:countBid,stake:Math.min(l.maxStake,l.minStake*(estimate(suit,countBid)>.7?2:1))};
 }
 if(l.draw){const s=best(p.hand);if(s.v[0]>=4)return {type:'draw',indices:[]};let keep=p.hand.map((c,j)=>p.hand.filter(x=>x.r===c.r).length>1?j:-1).filter(j=>j>=0);if(!keep.length){let flush=SUITS.map(s=>p.hand.map((c,j)=>c.s===s?j:-1).filter(j=>j>=0)).find(a=>a.length===4);keep=flush||p.hand.map((c,j)=>c.r>=12?j:-1).filter(j=>j>=0).slice(0,2)}return {type:'draw',indices:p.hand.map((_,j)=>j).filter(j=>!keep.includes(j))};}
 // Bot decision uses only its own cards, public board, wager and pot. No hidden hand access.
 let s=best([...p.hand,...g.board]), strength=s.v[0]/6+((s.v[1]||14)-7)/60;
 if(g.mode==='holdem'&&g.board.length===0){let [a,b]=p.hand;strength=a.r===b.r?.57+(a.r-2)/35:(a.r+b.r)/43+(a.s===b.s?.065:0)+(Math.abs(a.r-b.r)<=2?.035:0);}
 if(rand<.12&&l.raise)return {type:'raise'};if(l.raise&&strength>.43&&rand<Math.min(.8,strength))return {type:'raise'};if(l.check)return {type:'check'};if(l.call){let threshold=.17+Math.min(.35,l.call/(g.pot+l.call));return {type:strength+rand*.25>threshold?'call':'fold'}}return {type:'fold'};
}
function view(g,seat){if(g.mode==='equation')return Q.view(g,seat);let v=clone(g);delete v.deck;v.players.forEach((p,i)=>{if(i!==seat&&!(g.phase==='settled'&&g.result?.show&&!p.fold))p.hand=p.hand.map(()=>null)});if(g.mode==='blackjack'&&g.phase==='playing')v.dealerHand=v.dealerHand.map((c,i)=>i?null:c);v.legal=g.actor===seat||g.phase==='settled'?legal(g):{};return v}
return {equation:Q,make,start,act,legal,botAction,view,best,score5,cmp,bjValue,tail,deck,doubtDeck,SUITS,rankNames};
});

