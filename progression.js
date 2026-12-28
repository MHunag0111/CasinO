'use strict';
const C=require('./economy');
const TIERS=['Bronze','Silver','Gold','Platinum','Diamond','Emerald','Sapphire','Ruby','Amethyst','Onyx','Pearl','Jade','Opal','Topaz','Obsidian','Master','Grandmaster','Champion','Ace','Royal','Imperial','Sovereign','Eternal']; const RANKS=Array.from({length:94},(_,i)=>[i===93?'God of Gamblers':i===92?'Eternal Ascendant':TIERS[Math.min(22,Math.floor(i/4))]+' '+['I','II','III','IV'][i%4],['♣','♦','♥','♠'][i%4],100*i+5*i*(i-1)/2]); function xpThreshold(l){let n=l-1;return 100*n+5*n*(n-1)} function xpLevel(x){return 1+Math.floor((Math.sqrt(9025+20*Math.max(0,x))-95)/10)}
const ACH=[['first','First hand','Complete a hand',p=>p.hands>=1],['win','First victory','Finish a hand ahead',p=>p.wins>=1],['all','Card collector','Play all four games',p=>['holdem','blackjack','draw','doubt'].every(m=>p.played[m])],['all5','Equation master','Play all five games',p=>['holdem','blackjack','draw','doubt','equation'].every(m=>p.played[m])],['ten','Club regular','Complete 10 hands',p=>p.hands>=10],['twenty','Table veteran','Complete 25 hands',p=>p.hands>=25],['collector10','Cosmetic curator','Own 10 designs',p=>p.owned.length>=10],['collector30','Grand collection','Own 30 designs',p=>p.owned.length>=30],['royal','Royal member','Reach Royal rank',p=>p.rp>=RANKS[76][2]]];
const defaultProfile={name:'Player',credits:300,xp:0,rp:0,hands:0,wins:0,played:{},owned:['classic','green'],felt:'classic',back:'green',ach:[]};

function fresh(name='Player'){return C.ensure({...structuredClone(defaultProfile),name,curve:2})}
function reward(p,mode,net){C.ensure(p);p.hands++;p.played[mode]=(p.played[mode]||0)+1;p.xp+=20+(net>0?10:0);p.credits+=5+(net>0?5:0);if(net>0){p.wins++;p.rp+=12}else if(net<0)p.rp=Math.max(0,p.rp-5);C.onHand(p,mode,net);for(const a of ACH)if(!p.ach.includes(a[0])&&a[3](p))p.ach.push(a[0])}
function equip(p,id){C.equip(p,id)}
function buy(p,id,offer){C.buy(p,id,offer)}
module.exports={fresh,reward,equip,buy,ACH};

