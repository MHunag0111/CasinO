/* Original CasinO rank insignia. Each tier combines an individual casino emblem,
   a material palette and a ceremonial frame; each stage adds division marks. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.CasinoCrests=factory()})(typeof globalThis!=='undefined'?globalThis:this,()=>{
'use strict';
// name, metallic highlight, middle, shadow, enamel, focal art, silhouette
const THEMES=[
 ['Bronze','#f4c69b','#b77443','#532d20','#39271f','club','chip'],
 ['Silver','#f4faff','#a3b5c6','#44586b','#25333f','cards','card'],
 ['Gold','#fff0af','#d9aa43','#71461a','#4b301a','diamondChip','chip'],
 ['Platinum','#eafffc','#9ccdcf','#42656e','#263e45','spade','shield'],
 ['Diamond','#effeff','#87d7ee','#356594','#153d58','diamond','gem'],
 ['Emerald','#dcffd0','#63c78f','#236849','#103b2c','clubGem','shield'],
 ['Sapphire','#e3f2ff','#619be4','#25488d','#182f65','spadeGem','gem'],
 ['Ruby','#ffd7dd','#e26073','#782d42','#471c31','heartGem','gem'],
 ['Amethyst','#fbe2ff','#ae6fd8','#623a90','#422556','crownGem','shield'],
 ['Onyx','#e5e7ed','#8c96a2','#262d3a','#171c27','onyx','chip'],
 ['Pearl','#fff7ec','#d6c4ca','#7d718a','#403649','pearl','round'],
 ['Jade','#e7ffbb','#91c75a','#3c7256','#1b4739','clover','card'],
 ['Opal','#f3f8ff','#b6aee6','#567eac','#304459','opal','gem'],
 ['Topaz','#fff3c7','#eda95b','#8d4a28','#49311d','sun','round'],
 ['Obsidian','#e0caff','#8175a6','#30283c','#1d1c2c','obsidian','shield'],
 ['Master','#ffefc2','#c69e62','#724a32','#432b35','crossed','shield'],
 ['Grandmaster','#fff1bc','#e9b457','#875336','#302845','flush','card'],
 ['Champion','#fdffc5','#d2c15a','#7c6c31','#31472d','trophy','shield'],
 ['Ace','#fff4d1','#dba960','#714933','#502b37','ace','card'],
 ['Royal','#fff0be','#d9ae53','#78522d','#5a2340','royal','shield'],
 ['Imperial','#fffbdb','#e4c16d','#846032','#383158','imperial','shield'],
 ['Sovereign','#fff9de','#d4b37a','#7c5c35','#2a3f52','sceptre','round'],
 ['Eternal','#f9e7ff','#c69af5','#62509c','#33264f','eternal','gem'],
 ['Eternal Ascendant','#fff8d8','#d2b6ff','#8553a6','#3a285b','ascendant','round'],
 ['God of Gamblers','#fff8d9','#f2c76f','#95602b','#251632','gamblerGod','shield']
];
const SHAPES={
 chip:'M56 7A48 48 0 1 1 55.99 103A48 48 0 0 1 56 7Z',
 round:'M56 6C84 6 103 27 103 55S83 104 56 104 9 83 9 55 28 6 56 6Z',
 card:'M26 10H86Q94 10 94 18V79Q94 89 56 105Q18 89 18 79V18Q18 10 26 10Z',
 shield:'M56 7 Q75 15 96 18V56Q96 84 56 106Q16 84 16 56V18Q37 15 56 7Z',
 gem:'M56 5 88 17 103 43 96 77 56 107 16 77 9 43 24 17Z'
};
const path=(d,fill,stroke='none',w=1)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'" stroke-linejoin="round" stroke-linecap="round"/>';
const circle=(cx,cy,r,fill,stroke='none',w=1)=>'<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'"/>';
const line=(x1,y1,x2,y2,stroke,w=1)=>'<path d="M'+x1+' '+y1+'L'+x2+' '+y2+'" fill="none" stroke="'+stroke+'" stroke-width="'+w+'" stroke-linecap="round"/>';
const text=(x,y,t,fill,size,w=700)=>'<text x="'+x+'" y="'+y+'" fill="'+fill+'" font-family="Georgia,serif" font-size="'+size+'" font-weight="'+w+'" text-anchor="middle">'+t+'</text>';
const g=(body,transform='')=>'<g'+(transform?' transform="'+transform+'"':'')+'>'+body+'</g>';
const star=(x,y,r,fill)=>path('M'+x+' '+(y-r)+'L'+(x+r*.22)+' '+(y-r*.22)+' '+(x+r)+' '+y+' '+(x+r*.22)+' '+(y+r*.22)+' '+x+' '+(y+r)+' '+(x-r*.22)+' '+(y+r*.22)+' '+(x-r)+' '+y+' '+(x-r*.22)+' '+(y-r*.22)+'Z',fill);
const suits={
 spade:'M0 -16C-5 -8 -16 -1 -16 7C-16 16 -5 19 0 11C5 19 16 16 16 7C16 -1 5 -8 0 -16ZM-2 9L-7 21H7L2 9Z',
 heart:'M0 19L-15 3C-25 -10 -10 -22 0 -10C10 -22 25 -10 15 3Z',
 diamond:'M0 -21 15 0 0 21 -15 0Z',
 club:'M0 -19C10 -19 13 -8 7 -2C21 -5 24 9 14 14C8 17 3 13 0 10C-3 13 -8 17 -14 14C-24 9 -21 -5 -7 -2C-13 -8 -10 -19 0 -19ZM-2 8L-8 22H8L2 8Z'
};
function suit(kind,x,y,s,fill,stroke='none'){return g(path(suits[kind],fill,stroke,1.2),'translate('+x+' '+y+') scale('+s+')')}
function chip(x,y,r,fill,metal,light){let out=circle(x,y,r,fill,metal,1.8)+circle(x,y,r*.71,'none',light,1)+circle(x,y,r*.57,'none',metal,.6);for(let k=0;k<8;k++){let a=k*45;out+=g(path('M'+(x-2.1)+' '+(y-r+1.2)+'h4.2v'+(r*.24)+'h-4.2Z',light),'rotate('+a+' '+x+' '+y+')')}return out}
function card(x,y,rotation,label,kind,metal,shock=false){
 let f=shock?'#252333':'#f7eed8',pip=shock?metal:(kind==='heart'||kind==='diamond'?'#a9364b':'#242735');
 return g('<rect x="-12" y="-18" width="24" height="36" rx="3" fill="'+f+'" stroke="'+metal+'" stroke-width="1.4"/><rect x="-9.5" y="-15.5" width="19" height="31" rx="2" fill="none" stroke="'+(shock?'#776184':'#c4b28d')+'" stroke-width=".6"/>'+text(-5,-7,label,pip,7)+suit(kind,1,3,.37,pip)+text(5,13,label,pip,6),'translate('+x+' '+y+') rotate('+rotation+')')
}
function diamond(x,y,metal,light,dark,s=1){return g(path('M0 -25 20 -14 25 -1 0 27 -25 -1 -20 -14Z',metal,light,1.6)+path('M-20 -14 -9 -14 0 -25 9 -14 20 -14 25 -1 10 -1 0 27 -10 -1 -25 -1Z',dark,light,.7)+path('M-9 -14 9 -14 10 -1 -10 -1Z',light)+path('M-10 -1 0 27 10 -1 0 -8Z',metal,light,.6)+path('M-25 -1 -10 -1 0 27Z',dark)+path('M9 -14 20 -14 25 -1 10 -1Z',metal),'translate('+x+' '+y+') scale('+s+')')}
function crown(x,y,metal,light,dark){return g(path('M-24 -7 -14 1 -10 -15 0 -3 10 -15 14 1 24 -7 18 18H-18Z',metal,light,1.4)+path('M-18 12H18L16 19H-16Z',dark,light,1)+diamond(0,7,dark,light,metal,.23)+circle(-24,-7,2.5,light)+circle(-10,-15,2.5,light)+circle(10,-15,2.5,light)+circle(24,-7,2.5,light),'translate('+x+' '+y+')')}
function fan(metal,n=3,black=false){return [-1,0,1].map((v,i)=>card(56+v*14,51+Math.abs(v)*4,v*20,n===3?'A':['K','Q','J'][i],['heart','spade','diamond'][i],metal,black)).join('')}
function leaves(fill,light,rich){const one=path('M11 58Q13 80 37 96','none',light,1.2)+Array.from({length:rich?5:3},(_,k)=>{const x=12+k*2.8,y=75+k*5.5;return g(path('M0 0 Q-10 -10 -9 -20 Q1 -16 3 -3Z',fill,light,.65),'translate('+x+' '+y+') rotate('+(-35+k*7)+')')}).join('');return one+g(one,'translate(112 0) scale(-1 1)')}
function wings(fill,light){const left=path('M43 68Q18 74 4 53L15 54 3 39 19 43 7 24Q29 36 40 39Z',fill,light,1.1)+path('M11 39 35 49M17 53 37 57M25 64 42 65','none',light,.9);return left+g(left,'translate(112 0) scale(-1 1)')}
function emblem(type,m,l,d,enamel){switch(type){
 case 'club':return chip(56,51,29,enamel,m,l)+suit('club',56,49,1.02,m,l);
 case 'cards':return fan(l,3);
 case 'diamondChip':return chip(56,51,29,enamel,m,l)+suit('diamond',56,51,1.0,m,l)+star(43,34,3,l);
 case 'spade':return card(56,52,-8,'A','spade',l,true)+suit('spade',56,51,1.13,m,l);
 case 'diamond':return diamond(56,50,m,l,d,1.2)+star(34,29,5,l);
 case 'clubGem':return diamond(56,51,m,l,d,1.18)+suit('club',56,49,.64,d,l);
 case 'spadeGem':return diamond(56,51,m,l,d,1.15)+suit('spade',56,50,.77,d,l);
 case 'heartGem':return suit('heart',56,50,1.42,m,l)+path('M38 38 56 45 74 38 56 77Z',d,l,.8)+star(49,37,5,l);
 case 'crownGem':return diamond(56,53,m,l,d,1.03)+crown(56,43,m,l,d);
 case 'onyx':return chip(56,51,29,'#171923',m,l)+suit('spade',56,48,1.1,'#12141b',l)+star(68,33,3,l);
 case 'pearl':return circle(56,51,26,enamel,m,2)+path('M34 62Q25 36 56 22Q87 36 78 62L56 77Z',m,l,1)+circle(56,51,16,l,m,1.2)+circle(51,44,5,'#ffffff');
 case 'clover':return card(56,53,9,'A','club',l,true)+suit('club',56,48,1.16,m,l);
 case 'opal':return diamond(56,51,m,l,d,1.13)+path('M39 38 55 28 72 39 63 51 45 54Z','#dcbcf9',l,.8)+path('M45 54 63 51 56 76 30 50Z','#89cfbd',l,.8)+path('M72 39 81 50 56 76 63 51Z','#f0bc9a',l,.8)+star(40,40,5,l);
 case 'sun':return circle(56,51,27,enamel,m,2)+Array.from({length:12},(_,i)=>g(path('M53 28 56 21 59 28Z',l),'rotate('+i*30+' 56 51)')).join('')+diamond(56,51,m,l,d,.8);
 case 'obsidian':return card(45,51,-18,'A','spade',m,true)+card(67,51,18,'A','club',m,true)+suit('spade',56,48,1.0,d,l);
 case 'crossed':return card(44,51,-26,'K','heart',l,true)+card(68,51,26,'K','spade',l,true)+chip(56,59,15,enamel,m,l)+suit('diamond',56,59,.5,l);
 case 'flush':return [-2,-1,0,1,2].map((v,i)=>card(56+v*8,48+Math.abs(v)*4,v*14,['10','J','Q','K','A'][i],'spade',l)).join('');
 case 'trophy':return path('M40 29H72V43Q72 60 60 63L60 70H72L76 76H36L40 70H52V63Q40 60 40 43Z',m,l,1.5)+path('M40 35H31Q29 55 44 56M72 35H81Q83 55 68 56','none',l,2)+suit('club',56,44,.53,enamel,l);
 case 'ace':return card(56,51,-10,'A','spade',l)+card(61,54,12,'A','heart',m,true)+suit('spade',56,52,1.08,m,l);
 case 'royal':return card(41,54,-22,'K','heart',l,true)+card(71,54,22,'Q','spade',l,true)+crown(56,49,m,l,d);
 case 'imperial':return diamond(56,52,m,l,d,1.25)+crown(56,46,m,l,d)+star(56,24,5,l);
 case 'sceptre':return g(path('M-3 22V-13L0 -18 3 -13V22Z',m,l,.7)+diamond(0,-17,m,l,d,.44)+circle(0,22,3,l),'translate(40 52) rotate(-35)')+g(path('M-3 22V-13L0 -18 3 -13V22Z',m,l,.7)+diamond(0,-17,m,l,d,.44)+circle(0,22,3,l),'translate(72 52) rotate(35)')+crown(56,47,m,l,d);
 case 'eternal':return chip(56,51,27,enamel,m,l)+path('M33 51C33 35 48 36 56 51C64 66 79 67 79 51C79 35 64 36 56 51C48 66 33 67 33 51Z','none',l,4)+star(56,29,4,l)+star(56,74,4,l);
 case 'ascendant':return fan(l,3,true)+star(56,49,26,m)+star(56,49,18,l)+diamond(56,49,d,l,m,.43);
 case 'gamblerGod':return card(34,55,-30,'A','heart',l,true)+card(48,48,-12,'A','club',l,true)+card(64,48,12,'A','diamond',l,true)+card(78,55,30,'A','spade',l,true)+chip(56,61,19,enamel,m,l)+suit('spade',56,60,.65,l)+crown(56,34,m,l,d)+star(56,19,4,l)+star(29,36,3,l)+star(83,36,3,l);
 default:return suit('spade',56,51,1,m,l)
}}
function render(index,scope='ladder'){
 if(!Number.isInteger(index)||index<0||index>93)return '';
 const t=index===93?24:index===92?23:Math.floor(index/4),division=index%4,theme=THEMES[t], [name,light,mid,dark,enamel,art,shape]=theme,id='crest-'+String(scope).replace(/[^a-z\d_-]/gi,'')+'-'+index;
 const m='url(#'+id+'-metal)',base='url(#'+id+'-base)',gloss='url(#'+id+'-gloss)',p=SHAPES[shape],rankMark=index===93?'GOG':index===92?'ASC':['I','II','III','IV'][division],count=index>=92?4:division+1;
 const defs='<defs><linearGradient id="'+id+'-metal" x1="0" y1="0" x2="1" y2="1"><stop stop-color="'+light+'"/><stop offset=".29" stop-color="'+mid+'"/><stop offset=".48" stop-color="'+light+'"/><stop offset=".72" stop-color="'+dark+'"/><stop offset="1" stop-color="'+mid+'"/></linearGradient><radialGradient id="'+id+'-base" cx=".42" cy=".3" r=".77"><stop stop-color="'+enamel+'"/><stop offset="1" stop-color="#11171c"/></radialGradient><linearGradient id="'+id+'-gloss" x1="0" y1="0" x2=".8" y2="1"><stop stop-color="white" stop-opacity=".19"/><stop offset=".45" stop-color="white" stop-opacity=".02"/><stop offset=".55" stop-color="white" stop-opacity="0"/></linearGradient></defs>';
 let out=defs;
 // Progressively richer surrounds, with pinstripes and settings kept within the viewBox.
 if(t>=16)out+=wings(m,light);else if(t>=8)out+=leaves(m,light,t>=13);
 out+=path(p,dark,light,.7)+g(path(p,m,dark,1.2),'translate(56 55) scale(.965) translate(-56 -55)')+g(path(p,base,light,1),'translate(56 55) scale(.865) translate(-56 -55)')+g(path(p,'none',mid,.85),'translate(56 55) scale(.775) translate(-56 -55)');
 if(shape==='chip'||shape==='round'){for(let k=0;k<12;k++)out+=g(path('M53 10H59V18H53Z',k%3===0?light:dark,mid,.45),'rotate('+k*30+' 56 55)')}
 else {out+=path('M27 25 42 18M85 25 70 18M23 71 39 89M89 71 73 89','none',mid,1.1)}
 // Felt rosette and the unique center emblem.
 out+=circle(56,52,32,'none',mid,.85)+circle(56,52,34,'none',light,.35);
 if(t>=4)for(let a=0;a<8;a++)out+=g(line(56,18,56,21,mid,1),'rotate('+45*a+' 56 52)');
 out+=emblem(art,m,light,dark,enamel);
 out+=g(path(p,gloss),'translate(56 55) scale(.865) translate(-56 -55)');
 // Division decorations: brighter fittings and progressively more gem studs.
 for(let j=0;j<count;j++)out+=star(56+(j-(count-1)/2)*9,87,3.7,light);
 if(t>=12||division===3){out+=star(20,50,t>=20?5:3.8,light)+star(92,50,t>=20?5:3.8,light)}
 if(t>=19)out+=crown(56,15,m,light,dark).replace('translate(56 15)','translate(56 10) scale(.55)');
 else if(t>=5)out+=diamond(56,13,m,light,dark,.21);
 // Division plaque overlaps the lower mount, like an enamel nameplate.
 out+=path('M28 96 39 93H73L84 96 79 115 56 121 33 115Z',m,dark,1.2)+path('M34 99H78L75 113 56 117 37 113Z',base,light,.8)+text(56,111,rankMark,light,index>=92?10:12);
 return '<svg class="casino-crest" data-crest-index="'+index+'" viewBox="0 0 112 128" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false" preserveAspectRatio="xMidYMid meet">'+out+'</svg>'
}
return {render,themes:THEMES};
});

