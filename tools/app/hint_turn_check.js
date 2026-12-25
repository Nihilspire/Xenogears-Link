#!/usr/bin/env node
/* Checks when a hint's page turns: around doors, talks, scenes and fights. Exit code 1 when a case is wrong. Needs no disc.
   A made-up hint of nine pages in made-up rooms is played through the page's own code (track, transitTick, inEvent, hintFollow) on a
   pretend memory and clock, with the game's timing: the menu locks at a door, the room's number changes, the old room shows for 2.8 s
   more, the new one loads for 1 s, and only then does the party stand in it. hint_check.js walks the real hints; this one is for the
   rules above hintFollow in the page. To add a case, write a line into CASES: its name, then what happens, step by step.
   node tools/app/hint_turn_check.js [-v] [page.html]   (default: app/index.html; Dual's is dual/app/assets/link/index.html) */
const fs=require('fs'),path=require('path'),vm=require('vm');const ROOT=path.join(__dirname,'..','..');
const V=process.argv.includes('-v'),html=fs.readFileSync(process.argv.slice(2).find(a=>/\.html$/.test(a))||path.join(ROOT,'app','index.html'),'utf8');
function cut(a,b){const i=html.indexOf(a),j=html.indexOf(b,i);if(i<0||j<0)throw new Error('not found in the page: '+(i<0?a:b));return html.slice(i,j)}

/* the hint: page 1 has its spot in 901 (500, 0), page 2 in 902 (300, 100), page 3 is room 903, page 4's spot is in 904 (200, 0), page 5 is room 905, page 6 room 902 again,
   page 7 the world map, page 8 room 907: from the world map by 908, or by 910, whose door on is shut. Page 9 is a sentence without a room. 906 and 909 are in no page.
   Page 1's spot is on walk layer 1 */
const PAGES=[[901,[[500,0]]],[902,[[300,100]]],[903,[]],[904,[[200,0]]],[905,[]],[902,[]],[-1,[[0,0]]],[907,[]]];
const DOORS={900:[[1000,0,901],[0,500,-1],[500,500,902]],901:[[0,0,900],[1000,0,902],[500,500,903],[0,500,904],[0,800,905]],902:[[0,0,901],[900,0,903],[0,500,906],[0,800,900]],903:[[0,0,902],[9,9,904],[400,0,901]],904:[[0,0,903],[500,0,905],[220,0,906]],905:[[0,0,904]],
 906:[[0,0,904],[500,0,905],[0,500,902]],907:[[0,0,908]],908:[[0,0,-1],[500,0,907],[0,500,909]],909:[[0,0,908]],910:[[0,0,-1],[500,0,907]]},SHUT={'910>907':[[['s','>=',7]]]},LAYERS={901:{d:[[500,0,null,0,0,1]]}};
/* start room x z [page]: the hint is up, and Link has been on for a while. other room x z: an older hint is; "hint": now this one comes up.
   walk x z. door room x z [lock]: the party goes through a door (the menu locks so many seconds before the room's number changes) and
   comes out there; dash room x z: the room changes with no lock, and Link doesn't see it load. scene s: the menu locks and nobody can walk, for s seconds and on
   ("free s": neither, for s seconds; menu s: just the menu locks, as some rooms keep it); say s: a text box in it.
   take room x z s: the scene takes the party there and goes on for s seconds. talk s: a text box and the lock, then both off.
   fight s [room x z]: (after it the game goes on there, with this hint up). away room x z s: the same after s seconds in which Link is
   hidden. restart [room x z]: Link is closed, and opened again (there, with nothing locked). save room x z h: a save is loaded, h hours
   further on (and this hint is up). wait s. world s: out on the world map. land room x z: in from there. pick n: page n by hand.
   floor n: the party is on walk layer n.   =n: page n must be up. */
const CASES=`
in by the door, a talk at the spot: start 900 900 0, walk 1000 0, door 901 30 0, =1, walk 480 0, =1, talk 2, =2
a talk of 1.5 s right where the party comes in: start 900 900 0, walk 1000 0, door 901 450 0, talk 1.5, =2
walked up to the spot, no talk, and on: start 900 900 0, walk 1000 0, door 901 30 0, walk 450 0, walk 1000 0, =1, door 902 30 0, =2
only looked in, and back out: start 900 900 0, walk 1000 0, door 901 30 0, walk 100 0, walk 0 0, door 900 980 0, =1, door 901 30 0, walk 480 0, talk 2, =2
the same through a slow door: start 900 900 0, walk 1000 0, door 901 30 0, walk 0 0, door 900 980 0 2.4, =1
the same, 250 from the spot: start 900 900 0, walk 1000 0, door 901 260 0, wait 2, door 900 980 0 3.5, =1
the door's lock goes on for 1 s in the new room, 200 from the spot: start 900 900 0, walk 1000 0, scene 1, take 901 300 0 1, free 3, =1
a short scene without text there is no talk, a longer one is: start 900 900 0, walk 1000 0, scene 1, take 901 300 0 4, free 3, =2
the loading is too short to be seen: start 900 900 0, walk 1000 0, dash 901 450 0, talk 1.5, =2
in the old room beside where the new room's spot is: start 900 480 0, door 901 30 0, =1, walk 0 0, door 900 980 0, =1
past the spot by another door is a short cut: start 900 900 0, walk 1000 0, door 901 30 0, walk 300 150, walk 500 250, door 903 30 0 1.5, =3
its talk goes on in page 2's room: start 901 460 0, scene 1, say 1.5, take 902 200 0 3, =1, free 3, =2, walk 300 60, talk 2, =3
its talk ends with a move back: start 900 900 0, walk 1000 0, door 901 30 0, walk 480 0, scene 1, say 1.5, take 900 500 0 1, free 3, =2
its scene, without text, goes by way of the room it came in from: start 900 900 0, walk 1000 0, door 901 30 0, walk 300 0, scene 4.5, take 903 30 0 3, take 900 500 0 3, take 906 400 0 3, free 3, =2
its talk goes by way of page 3's room to page 2's: start 901 460 0, scene 1, say 1.5, take 903 30 0 3, take 902 0 0 3, free 3, =2
a fight in the middle of its talk: start 900 900 0, walk 1000 0, door 901 30 0, walk 480 0, scene 1, say 2, fight 20, =1, say 2, =1, free 3, =2
its talk ends in a fight: start 901 300 0, walk 480 0, scene 1, say 2, fight 20, free 4, =2
a fight 200 from the spot, with the menu locked for 1 s before it: start 901 100 0, walk 300 0, scene 1, fight 20, free 3, =1
the same with a lock of 3 s, a scene: start 901 100 0, walk 300 0, scene 3, fight 20, free 3, =2
a fight on the way to the spot: start 901 100 0, walk 200 0, fight 20, =1, walk 480 0, talk 2, =2
page 3 is done on leaving its room: start 903 100 0 3, =3, walk 9 9, door 904 30 0, =4
page 3's room, and a scene takes the party on: start 903 100 0 3, scene 4, take 904 100 0 2, free 3, =4
the hint comes up in a scene beside its spot: other 901 460 0, scene 3, hint, scene 2, say 2, =1, free 3, =1, talk 2, =2
the same with a fight in the scene: other 901 460 0, scene 3, hint, scene 1, fight 20, free 1, scene 4, free 3, =1, talk 2, =2
the same, and the scene lets go of the lock for a moment: other 901 460 0, scene 3, hint, scene 1.2, free .4, scene 1.5, free 3, =1, talk 2, =2
the same, and Link is opened again in the scene: other 901 460 0, scene 3, hint, scene 1, restart, scene 3, free 3, =1, talk 2, =2
the same, and the scene looks elsewhere: other 901 460 0, scene 3, hint, scene 1, take 904 0 0 3, take 901 460 0 3, free 3, =1, talk 2, =2
the same, by way of the rooms of pages 2 and 3: other 901 200 0, scene 3, hint, scene 1, take 902 0 0 3, take 903 0 0 3, take 901 200 0 3, free 3, =1, walk 480 0, talk 2, =2
the same, and the scene ends elsewhere: other 901 460 0, scene 3, hint, scene 1, take 904 300 0 2, free 3, =1
a scene to page 2's room, and there the hint comes up: other 900 300 0, scene 4, take 902 60 0 2, hint, scene 3, =1, free 3, =1, walk 0 0, door 901 980 0, walk 480 0, talk 2, =2
the hint comes up, and the scene goes on to page 2's room: other 900 300 0, scene 4, hint, scene 2, take 902 60 0 2, free 3, =1
the hint comes up as the scene changes rooms: other 900 300 0, scene 4, hint, take 902 60 0 2, free 3, =1
the hint comes up in a scene by the door, and the scene looks behind it: other 901 900 0, scene 3, hint, scene 1, take 902 30 0 3, take 901 900 0 3, free 3, =1, walk 480 0, talk 2, =2
the same, and the scene ends there: other 901 900 0, scene 3, hint, scene 1, take 902 60 0 3, free 3, =1
the same, coming from 900 by way of page 1's room: other 900 300 0, scene 4, hint, take 901 900 0 3, take 902 60 0 3, free 3, =1
the hint comes up in a fight, and the scene goes on in page 3's room: other 900 300 0, scene 2, fight 60 903 100 0, scene 3, free 3, =1
the hint comes up while Link is hidden, and the party is in page 3's room: other 900 300 0, away 903 100 0 60, =3
Link is closed in the scene the hint comes up in, and opened in page 3's room: other 901 460 0, scene 3, hint, scene 2, restart 903 100 0, wait 2, =3
a scene takes the party to page 1's room, 300 off its spot: start 900 300 0, scene 4, take 901 200 0 3, =1, free 3, =1, walk 480 0, talk 2, =2
the menu is always locked in page 1's room, and it is left for 900: start 900 300 0, scene 4, take 901 300 0 3, menu 1, walk 480 0, walk 0 0, door 900 980 0, free 3, =2
out to the world map and back: start 901 100 0, world 5, =1, land 901 30 0, wait 1, =1, walk 480 0, talk 2, =2
in from the world map, a talk 2 s later: start 901 100 0, world 5, land 901 400 0, wait 2, =1, talk 1.5, =2
Link is opened again beside the spot: start 901 100 0, walk 480 0, restart, wait 6, =1, talk 2, =2
Link is opened again in the middle of its talk: start 901 100 0, walk 480 0, scene 1, say 1.5, restart, =1, say 1, free 3, =2
Link is closed in page 5's room, and opened in page 6's: start 905 100 0 5, restart 902 30 780, wait 1, =6
Link is closed in page 2's room, and opened back in page 1's: start 902 100 0 2, restart 901 900 0, wait 2, =2
Link is opened for the first time in page 2's room: start 902 60 0, =2
a save from the middle of the hint is loaded: other 900 300 0, hint, wait 2, =1, save 903 100 0 2, wait 1, =3
a save made beside page 2's spot is loaded, and the talk there starts 1 s later: other 900 300 0, save 902 280 60 2, wait 1, talk 2, =3
a save from just before is loaded: start 901 100 0, walk 480 0, scene 1, say 1.5, save 901 200 0 -1, free 3, =1, walk 480 0, talk 2, =2
turned back by hand in a scene: start 901 100 0, walk 480 0, talk 2, =2, scene 2, pick 1, scene 2, free 3, =1, walk 1000 0, door 902 30 0, =2
turned by hand to a page without a room, in the scene the hint comes up in: other 901 900 0, scene 3, hint, scene 1, pick 9, take 902 60 0 3, take 903 60 0 3, free 3, =9
a talk 400 from the spot isn't the page's: start 901 100 0, talk 2, =1
past the spot, 100 from it, and out: start 901 100 0, walk 400 0, walk 0 0, door 900 980 0, =2
the same on the floor under it: start 901 100 0, floor 0, walk 400 0, walk 0 0, door 900 980 0, =1
only looked in, near the spot, and back out: start 900 900 0, walk 1000 0, door 901 400 0, wait 1, =1, walk 380 0, door 900 980 0, =1
left by the door its spot is at, 250 from it: start 904 600 250 4, walk 200 250, =4, door 906 30 0, =5
left by another door: start 904 600 250 4, walk 200 250, =4, door 903 30 0, =4
a slow ladder to page 2's room, and its talk starts there at once: start 901 100 0 2, walk 1000 0, scene 3.5, take 902 200 100 1, say 3, free 3, =3
a slow lift there, and only its lock goes on for 4 s: start 901 100 0 2, walk 1000 0, scene 3.5, take 902 200 100 4, free 3, =2
the same with a scene without text that goes on for 6 s: start 901 100 0 2, walk 1000 0, scene 3.5, take 902 200 100 6, free 3, =3
left by a slow door, 200 from the spot: start 904 600 250 4, walk 0 250, walk 0 100, =4, door 903 30 0 4, =4
in and out by the door its spot is at: start 906 400 0 4, door 904 400 150, wait 1, =4, door 906 30 0, =4
the room three pages on is a short cut: start 901 100 0, door 904 30 0, =4
the room four pages on is not: start 901 100 0, door 905 30 0, =1
back into page 2's room, where the hint came up: other 902 60 0, hint, wait 2, =1, door 900 480 480, door 902 30 780, =1
back into page 2's room before page 4's, and page 6 names it too: start 903 100 0 3, =3, walk 0 0, door 902 880 0, =4
turned back by hand to a page without a spot, and out: start 903 100 0 4, pick 3, wait 1, =3, walk 0 0, door 902 880 0, =4
the world map's page comes up in the room by it: start 908 100 0 7, =7
the same, on the way out to it: start 909 30 0 7, door 908 30 480, =7
the same, out and in at the room by the next page's: start 909 30 0 7, world 5, =7, land 908 30 0, wait 2, =8
the same, the door on from there is shut: start 909 30 0 7, world 5, =7, land 910 30 0, wait 2, =7
`;

const c={console},M={T:1e6,mem:{}};c.window=c;vm.createContext(c);let LAG=300;
/* addresses of the pretend memory: anything will do, as long as they differ */
const A={STORY:1,SIG:2,SVAR:1e6,FIELD:3,EVT:4,EVT2:5,CAMMODE:6,ROOMCHG:7,PTIME:8,ACTORS:9,PIDX:10};
Object.assign(c,{A,MEM:M.mem,S:{step:0,room:900,sig:4,p:null,talk:false},CFG:{hint:true,follow:true,exits:true,route:true,cut:true},LS:{get:()=>'null',set(){}},document:{getElementById:()=>null},Date:{now:()=>M.T},
 ROOMS:{},PLAN:{},EXITS:DOORS,DOORIF:SHUT,MAPPART:LAYERS,MAPLINK:{},MAPCUT:{},HROOM:{},HPRE:{},HSPLIT:{},HWAY:{},HINTS:{5:[[905,0]],9:[[905,0]]},HPATH:{5:PAGES,9:[[905,[]]]},HNOTE:{5:PAGES.map((p,i)=>'Page '+(i+1)+'.').join(' ')+' Page 9.',9:'Older.'},
 ptr:x=>x,mapLoad:()=>null,playerPos:()=>c.S.p,playerData:()=>c.S.p?77:null,playerLayer:()=>c.S.lay==null?null:c.S.lay,boxOpen:()=>c.S.talk,rawDialogue:()=>c.S.talk,roomExits:()=>[],treGot:()=>0,exitTap:null,exitTapF:-1,lastField:-1,pollLog:[],
 entry:null,prevEntry:null,pendF:-1,pendN:0,mapLast:null,heading:null,visited:{},xlogMoved:0});
for(const f of ['hwStage','want','xlogRoom','xlogUndo','statRoom','rlogIn','rlogTick','layerMark'])c[f]=()=>{};
vm.runInContext('"use strict";function u8(a){return MEM[a]||0}function u16(a){return a===1?S.step:a===3?S.room:MEM[a]||0}function u32(a){return a===2?S.sig:MEM[a]||0}'
 +(html.includes('var evtSince=0,evtFree=0')?cut('var evtSince=0,evtFree=0','/* should the screen go quiet'):'var evtSince=0;'+cut('function rawEvent()','/* should the screen go quiet'))
 +cut('function track(){','/* DEV exit log')+cut("var R2={key:''",'/* ================= JOURNAL')+cut('/* Parts (Dec 2026)',"/* the room's battle line-ups")+cut('function hintNext(','/* Story hint pop-up. lv 0')
 +cut('var HPG=null','/* the < 3/7 >')+cut('/* the rooms of a hint in visiting order','function hintParts(')+html.match(/^function hintParts\(.*$/m)[0],c);
const HF0=JSON.stringify(c.HF);

const wait=s=>{for(let t=0;t<s*1000;t+=LAG){M.T+=LAG;M.mem[A.PTIME]=(M.mem[A.PTIME]||0)+LAG*.06;if(c.transitTick)c.transitTick();if(!c.TR||!c.TR.on)c.inEvent();c.track();c.hintFollow()}};
const lock=v=>{M.mem[A.EVT]=v?1:0;M.mem[A.EVT2]=v?0xFFFF:0},put=(x,z)=>{c.S.p={x,z,y:0}},LOOK=()=>wait(LAG/1000);
const load=(x,z)=>{M.mem[A.ROOMCHG]=1;wait(1);M.mem[A.ROOMCHG]=0;put(x,z)};
const open=()=>{Object.assign(c.HF,JSON.parse(HF0));Object.assign(c,{entry:null,prevEntry:null,mapLast:null,lastField:-1,pendF:-1,evtSince:0,evtFree:0,evtOn:false});if(c.TR)Object.assign(c.TR,{f:null,on:false,pt:null,lock:false})};   /* Link starts */
const DO={
 start(r,x,z,pg){c.S.room=r;put(x,z);wait(2);if(pg)while(c.HPG.pg<pg-1)c.hintSetPage(c.hintNext(),c.HPG.pg+1,true);wait(1)},
 other(r,x,z){c.S.step=6;DO.start(r,x,z)},hint(){c.S.step=0},wait,scene(s){lock(1);wait(s)},free(s){lock(0);wait(s)},menu(s){lock(1);M.mem[A.EVT2]=0;wait(s)},
 say(s){c.S.talk=true;wait(s);c.S.talk=false},talk(s){lock(1);DO.say(s);lock(0);wait(1.5)},
 walk(x,z){const a=c.S.p,n=Math.max(1,Math.ceil(Math.hypot(x-a.x,z-a.z)/(LAG*.4)));for(let i=1;i<=n;i++){put(a.x+(x-a.x)*i/n,a.z+(z-a.z)*i/n);LOOK()}},
 door(r,x,z,early){const was=M.mem[A.EVT];lock(1);if(early)wait(early);else LOOK();c.S.room=r;wait(2.8);if(!was)lock(0);load(x,z);wait(1)},
 dash(r,x,z){c.S.room=r;wait(2.8);put(x,z);LOOK()},take(r,x,z,s){c.S.room=r;LOOK();load(x,z);wait(s)},fight(s,r,x,z){c.S.sig=6;M.T+=s*1000;c.pollLog=[M.T-500];c.S.sig=4;if(r){c.S.step=0;c.S.room=r;put(x,z)}LOOK()},   /* nothing is followed in a fight */
 save(r,x,z,h){lock(0);c.S.step=0;c.S.room=r;put(x,z);M.mem[A.PTIME]=Math.max(0,(M.mem[A.PTIME]||0)+h*216000);LOOK()},world(s){c.S.room=-1;c.S.sig=5;c.S.p=null;wait(s)},land(r,x,z){c.S.sig=4;c.S.room=r;load(x,z);LOOK()},
 floor(l){c.S.lay=l;LOOK()},
 away(r,x,z,s){lock(0);c.S.step=0;c.S.room=r;put(x,z);M.T+=s*1000;M.mem[A.PTIME]=(M.mem[A.PTIME]||0)+s*60;c.pollLog=[];wait(3)},
 restart(r,x,z){const s=JSON.parse(JSON.stringify(c.HPG));if(r){lock(0);c.S.room=r;put(x,z)}open();c.HPG=s;c.hintNext.k=null;LOOK()},pick(n){c.hintSetPage(c.hintNext(),n-1,false)}};
let n=0,bad=0;
/* the addresses the code reads must be known in this page: Dual's is an older copy of Link's */
for(const k of new Set(cut('function hintRoomNow()','/* the < 3/7 >').match(/\bA\.\w+/g)))if(!html.includes(k.slice(2)+':0x')){bad++;console.log('WRONG  '+k+' is not an address of this page')}
for(LAG of [100,300])for(const line of CASES.trim().split('\n')){const [name,what]=line.split(': '),log=[];n++;
 Object.assign(c.S,{step:0,room:900,sig:4,p:null,lay:null,talk:false});M.mem=c.MEM=Object.assign(c.MEM,{[A.EVT]:0,[A.EVT2]:0,[A.ROOMCHG]:0});c.HPG=null;c.hintNext.k=null;open();let ok=true;
 for(const s of what.split(', ')){const [verb,...a]=s.split(' ');if(verb[0]!=='='){if(!DO[verb])throw new Error('no such step: '+s);DO[verb](...a.map(Number));continue}
  const g=c.HPG.pg+1;log.push((verb==='='+g?'':'WRONG: ')+'page '+g+(verb==='='+g?'':', not '+verb.slice(1)));if(verb!=='='+g){ok=false;break}}
 if(!ok)bad++;if(!ok||V)console.log((ok?'  ':'WRONG  ')+name+' (a look every '+LAG+' ms): '+(ok?log.join(', '):what+'\n       '+log.join(', ')))}
console.log(n+' cases: '+(bad?bad+' WRONG':'every page turns when it should'));process.exit(bad?1:0);
