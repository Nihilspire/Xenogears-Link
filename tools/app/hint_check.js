#!/usr/bin/env node
/* Checks the story hints without the disc. Exit code 1 when something is wrong.
   1. Data (hints.js, hsplit.js, mapfix.js): every room has its own sentence (page n = sentence n and room n; sentences left over at the
      end are about the last room), every split drops the same sentences and rooms, spots lie on their room's picture, world-map pages have a spot, only letters the app's font has, and every
      door and spot in MAPPART is still there (the links and cuts in mapfix.js: mkways.js checks those).
   2. Walk: Link's own hint and door code (copied out of the page) with a pretend party that does what the line says: it starts where the
      hint finds it (hint_moves.json), walks to the spot, talks, takes the door the line points to and comes out where the game puts it.
      A page that waits for a flag (HDONE) must still be up after the talk, and turn once the walk has set its flag there.
      Every page must come up once and in order, and every page must have a way to it: doors that are open then (doorif.js), the world map,
      or a scene of the game's that takes the party there (hint_moves.json says which, and why). -v lists the scenes; -w what each hint walks through.
   3. Floors, with --maps (app/www/maps, which Link's build makes from the disc, or that folder of a built app): each line is walked on
      the room's floor too (route2d), and must get to its door or spot. A spot must be within 150 units of the floor.
   It can't tell whether the words are right, nor whether two pages' rooms are swapped when they can be walked in that order too. The Story Hint Editor (tools/hint_editor) shows the lines on the rooms themselves.
   node tools/app/hint_check.js [-v] [-w] [--maps folder] [page.html] [hint..]   (default: app/index.html; Dual's is dual/app/assets/link/index.html) */
const fs=require('fs'),path=require('path'),vm=require('vm');
const ROOT=path.join(__dirname,'..','..'),W=path.join(ROOT,'app','www');let args=process.argv.slice(2),MAPS=null;{const i=args.indexOf('--maps');if(i>=0){MAPS=args[i+1];args.splice(i,2)}}
const V=args.includes('-v'),SHOW=args.includes('-w'),ONLY=args.filter(a=>/^\d+$/.test(a)).map(Number);
const html=fs.readFileSync(args.find(a=>/\.html$/.test(a))||path.join(ROOT,'app','index.html'),'utf8');
const c={console};c.window=c;vm.createContext(c);
for(const f of ['rooms','plan','exits','doorif','hints','hsplit','mapfix'])vm.runInContext(fs.readFileSync(path.join(W,f+'.js'),'utf8'),c);
const MV=JSON.parse(fs.readFileSync(path.join(__dirname,'hint_moves.json'),'utf8'));
function cut(a,b){const i=html.indexOf(a),j=html.indexOf(b,i);if(i<0||j<0)throw new Error('not found in the page: '+(i<0?a:b));return html.slice(i,j)}
const said={};let bad=0;const err=m=>{if(said[m])return;said[m]=1;bad++;console.log('WRONG  '+m)},info=m=>{if(V&&!said[m]){said[m]=1;console.log('  '+m)}};
const nm=r=>r==null?'?':r<0?'world map':r+(c.ROOMS[r]?' '+c.ROOMS[r]:'');
/* the game's arrival spots: ARR[b][a] = where the party comes out in room b from room a */
const ARR=(()=>{const p=path.join(ROOT,'tools','room_viewer','data.js');if(fs.existsSync(p)){const w={window:{}};vm.runInNewContext(fs.readFileSync(p,'utf8'),w);return w.window.XD.ARR}
 return JSON.parse(fs.readFileSync(path.join(ROOT,'tools','hint_editor','xenogears-hint-editor.html'),'utf8').match(/window\.HEX=(\{.*\});\n/)[1]).ARR})();
const MP={};function map(r){if(!MAPS)return null;if(r in MP)return MP[r];let t;try{t=fs.readFileSync(path.join(MAPS,r+'.js'),'utf8')}catch(e){return MP[r]=null}const m=t.match(/="([^"]*)"/),by=m&&m[1]?new Uint8Array(Buffer.from(m[1],'base64')):null,q=by?c.parseMap(by):null;return MP[r]=q&&q.nt?q:null}

/* the page's code, strict as there, on a pretend memory: step, script switches, room, party position and walk layer, talking or not */
Object.assign(c,{A:{STORY:1,SIG:2,SVAR:1e6,FIELD:3,ROOMCHG:4,PTIME:2e6,EVT:2e6+4,EVT2:2e6+6,CAMMODE:2e6+8},CFG:{hint:true,follow:true,exits:true},LS:{get:()=>'null',set(){}},document:{getElementById:()=>null},
 S:{step:0,vars:{},room:null,p:{x:0,z:0},talk:false,load:0,lay:null,part:null},hwStage(){},want(){},roomExits:()=>[],exitTap:null,exitTapF:-1,Date:{now:()=>c.S.now=(c.S.now||0)+2000},lastField:-1,pollLog:[],mapLoad:map,playerLayer:()=>c.S.lay,playerData:()=>null,treGot:()=>false});
vm.runInContext('"use strict";function u16(a){return a===1?S.step:a===3?S.room:S.vars[a-(a>=1e6?1e6:1)]||0}function u8(a){return 0}function u32(a){return a===4?S.load:a===2?(S.room<0?5:4):0}function playerPos(){return S.p}function rawDialogue(){return S.talk}function boxOpen(){return S.talk}'
 +html.match(/function parseMap\(by\)\{[\s\S]*?sy:new Float32Array\(nv\)\}\}/)[0]+cut("var R2={key:''",'/* ================= JOURNAL')
 +cut('/* Parts (Dec 2026)',"/* the room's battle line-ups")+cut('function hintNext(','/* Story hint pop-up. lv 0')+cut('var HPG=null','/* the < 3/7 >')
 +cut('/* the rooms of a hint in visiting order','function hintParts(')+html.match(/^function hintParts\(.*$/m)[0],c);
/* the part of the room is the one the party came out in, as the door says (MAPPART); with floors, the page's own answer is compared */
const partOwn=c.partHere;c.partHere=f=>c.MAPPART[f]&&c.MAPPART[f].p?c.S.part:null;

const K=Object.keys(c.HINTS).map(Number).sort((a,b)=>a-b),FONT=/^[A-Za-z0-9 .,!?'":\-()&\/%+#]*$/;
function data(tag,note,P){
 const parts=c.hintParts(note.replace(/^\?/,''));
 if(!parts.length||!P||!P.length)return err(tag+': no text or no rooms');
 if(P.length>parts.length)err(tag+': '+P.length+' rooms for '+parts.length+' sentences');   /* the other way round is fine: more to say about the last room */
 if(!FONT.test(note))err(tag+': a letter the font lacks: '+[...note].filter(x=>!FONT.test(x)).join(' '));
 if(parts.length>24||P.length>16)err(tag+': more pages than the 3DS Link can hold (24 sentences, 16 rooms)');
 P.forEach((r,i)=>{if(r[0]<0){if(!r[1].length)err(tag+' page '+(i+1)+': a world-map page with no spot');return r[1].forEach(q=>{if(q[0]<0||q[1]<0||q[0]>32767||q[1]>32767)err(tag+': spot off the world map')})}
  const m=c.PLAN[r[0]],h=c.HROOM[r[0]]||[0,0,1];if(!m){if(r[1].length)err(tag+' page '+(i+1)+': a spot in room '+r[0]+', which has no picture');return}   /* room 4 is only the opening text */
  r[1].forEach(q=>{const x=((q[0]-m[0])/m[2]+.5-h[0])/h[2],y=((q[1]-m[1])/m[2]+.5-h[1])/h[2];if(x<0||x>1||y<0||y>1)err(tag+' page '+(i+1)+': spot '+q+' is off the picture of room '+nm(r[0]))})})}
for(const k of K){data('hint '+k,c.HNOTE[k]||'',c.HPATH[k]);const n=(c.HPATH[k]||[]).length;
 (c.HSPLIT[k]||[]).forEach((r,j)=>{if(r[3])return data('hint '+k+' split '+(j+1),r[3],r[4]);
  if(r[1].some(x=>x>=n)||r[1].join()!==r[2].join())err('hint '+k+' split '+(j+1)+': drops sentences '+r[1]+' and rooms '+r[2]+' of '+n+' pages')})}
/* the flags pages wait for: on a page there is, not the hint's last, and tests the page's code knows */
const OPS=['>','<','>=','<=','==','!=','&','!&'];
for(const id in c.HDONE){const [k,j]=id.split('.').map(Number),P=j?((c.HSPLIT[k]||[])[j-1]||[])[4]:c.HPATH[k];if(!P||!K.includes(k)){err('HDONE '+id+': no such hint'+(j?' or split with its own text':''));continue}
 for(const i in c.HDONE[id]){const L=c.HDONE[id][i],tag='HDONE '+id+' page '+(+i+1),own=(P[i]||[])[0];if(!(i>=0&&i<P.length-1))err(tag+': no such page, or the last one');
  if(!Array.isArray(L)||!L.length||!L.every(al=>Array.isArray(al)&&al.length&&al.every(t=>t.length===3&&(t[0]==='s'||t[0]==='r'||t[0]>=0&&t[0]<(al.some(q=>q[0]==='r'&&q[1]==='=='&&q[2]===own)?0x800:0x400)&&!(t[0]&1))&&OPS.includes(t[1])&&Number.isInteger(t[2]))))err(tag+': not a list of lists of tests on saved variables (or on a room\'s own, from 0x400 up, beside a test for that room)');
  else L.forEach(al=>al.forEach(t=>{if(t[0]==='r'&&t[1]==='=='&&t[2]>=0&&!c.PLAN[t[2]])err(tag+': there is no room '+t[2])}))}}
const spots={};for(const k of K){const add=P=>(P||[]).forEach(r=>r[1].forEach(q=>(spots[r[0]]=spots[r[0]]||[]).push(q+'')));add(c.HPATH[k]);(c.HSPLIT[k]||[]).forEach(r=>add(r[4]))}
for(const r in c.MAPPART)c.MAPPART[r].d.forEach(q=>{const ok=q[2]===+r||(q[2]==null?(spots[r]||[]).includes(q[0]+','+q[1]):(c.EXITS[r]||[]).some(e=>e[0]===q[0]&&e[1]===q[1]&&e[2]===q[2]));if(!ok)err('MAPPART '+nm(+r)+': no '+(q[2]==null?'hint spot':'door to '+nm(q[2]))+' at '+q[0]+','+q[1]+' any more: run tools/app/mkways.js')});
for(const k in MV)if(k!=='about'&&!K.includes(+k.split('.')[0]))err('hint_moves.json: there is no hint '+k);

/* the rooms each place on the world map lets the party into, from the ways out of them */
const out=f=>(c.EXITS[f]||[]).some(e=>e[2]===-1);
function landing(g){if(out(g))return g;const q=[g],seen={[g]:1};while(q.length){const r=q.shift();if(out(r)&&c.routeHop(r,g)!=null)return r;for(const a in c.EXITS)for(const e of c.EXITS[a])if(e[2]===r&&!seen[a]){seen[a]=1;q.push(+a)}}return null}
/* where the party comes out in room b through door e of room a, into part k of it: [x, z], or [x, z, walk layer] when ways_src.js says it */
const LAND=require('./ways_src.js').land,WAYS=require('./ways_src.js').ways;
function lands(a,e,b,k){const o=LAND[a]&&LAND[a][e[0]+','+e[1]+','+b];if(o)return o;const D=(c.EXITS[a]||[]).filter(q=>q[2]===b&&q[0]!=null),L=(ARR[b]&&ARR[b][a]||[]).slice(),i=D.indexOf(e),back=(c.EXITS[b]||[]).filter(q=>q[2]===a&&q[0]!=null);
 /* as many spots as doors: in the same order. Else the ones by a door back to a first: the others may be a scene's */
 const near=q=>Math.min(...back.map(e=>Math.hypot(e[0]-q[0],e[1]-q[1])));if(back.length&&L.length!==D.length)L.sort((p,q)=>near(p)-near(q));
 const O=(L.length?i>=0&&L.length===D.length?[L[i]].concat(L):L:[]).concat(back);return O.find(q=>!MAPS||layer(b,q,k)!=null)||O[0]||somewhere(b)}
function somewhere(r){for(const a in ARR[r]||{})if(+a<720&&ARR[r][a].length)return ARR[r][a][0];return (c.EXITS[r]||[]).find(e=>e[0]!=null)||null}
/* the walk layer part k (null: any) of room r has at place q (the game knows it, the arrival spots don't say), or null when that part isn't there */
function layer(r,q,k){const m=map(r);if(!m)return null;c.S.lay=null;partOwn(r,{x:q[0],z:q[1]});const G=c.floor2(m,r);for(let i=0;i<m.nt;i++)if(G.ok[i]&&(k==null||G.pt&&G.pt[G.co[i]]===k)&&(c.inTri2(m,i,q[0],q[1])||c.triNear2(m,i,q[0],q[1])[2]<60))return (m.fl[i]>>5)&3;return null}
const N={walks:0,pages:0,doors:0,rides:0,world:0,scenes:0,lines:0,nospot:0};
const place=x=>Array.isArray(x)?x:[x];
function onFloor(tag,f,to,what){const m=map(f);if(!m||c.S.p.x===1e5)return;N.lines++;c.R2.C=null;const L=c.route2d(m,f,0,null,c.S.p,to,c.S.lay);if(!L)err(tag+': no way over the floor of '+nm(f)+' from '+c.S.p.x+','+c.S.p.z+' to the '+what+' at '+to.x+','+to.z);
 if(L&&what==='spot'){const G=c.R2.G;let d=1e9;for(let i=0;i<m.nt&&d>150;i++)if(G.ok[i])d=Math.min(d,c.inTri2(m,i,to.x,to.z)?0:c.triNear2(m,i,to.x,to.z)[2]);if(d>150)err(tag+': the spot '+to.x+','+to.z+' in '+nm(f)+' is '+Math.round(d)+' from its floor')}
 return L?L.lay:null}
/* set: where the step before was set, so where the party stands when this hint comes up; from: where the game has put it by the time the
   player moves, if that is somewhere else */
function walk(tag,k,vars,mv,set,from){
 c.S.step=Math.min(350,K[K.indexOf(k)-1]||0);c.S.vars=vars;c.RTM.key='';c.HPG=null;Object.assign(c.HF,{key:null,pg:-1,near:false,talk:false,nearR:null,manual:null,room:set[0],part:null});
 let hn=c.hintNext();if(!hn||hn.step!==k)return null;   /* all of it done */
 let R=c.hintRooms(hn);const trail=[],sc=Object.assign({},mv.scene);N.walks++;N.pages+=R.length;let max=-1;
 const see=()=>{const p=c.hintSavedPage(hn);if(p<max)err(tag+': went back from page '+(max+1)+' to '+(p+1));
  /* a page may be passed over only when it was "go to this room" and the next one is a task in the same room, or when its flag was up already */
  for(let i=max+1;i<p;i++)if((R[i][1].length||R[i+1][0]!==R[i][0])&&c.hintGot(hn,i)!==true)err(tag+': page '+(i+1)+' ('+nm(R[i][0])+') never came up; rooms walked: '+trail.join(' '));max=Math.max(max,p);
  const own=c.HPATH[k].indexOf(hn.path[p]);for(const n in mv.then||{})if(own>=+n)for(const v in mv.then[n])c.S.vars[v]=(c.S.vars[v]||0)|mv.then[n][v];   /* what the page before has switched on */
  const s=c.hintSpots(c.S.room);if(c.S.room>=0&&R[p][0]===c.S.room&&JSON.stringify(s)!==JSON.stringify(R[p][1]))err(tag+' page '+(p+1)+': the map shows spots '+JSON.stringify(s))};
 const go=(r,q,part)=>{trail.push(r);const P=c.MAPPART[r]&&c.MAPPART[r].p;if(r>=0&&!q)q=somewhere(r);c.S.lay=null;c.S.part=null;
  if(P){if(part==null&&q&&MAPS)part=partOwn(r,{x:q[0],z:q[1]});if(part!=null&&q)c.S.lay=layer(r,q,part);c.S.part=part==null?null:part}
  if(MAPS&&q&&q.length>2)c.S.lay=q[2];else if(MAPS&&q&&c.S.lay==null&&r!==c.S.room){   /* out of a door whose walk layer mapfix.js knows */
   const B=(c.EXITS[r]||[]).filter(e=>e[2]===c.S.room&&e[0]!=null&&Math.hypot(e[0]-q[0],e[1]-q[1])<250).map(e=>c.partOf(r,e[0],e[1],e[2])),y=B.map(o=>o&&o[5]);if(y.length&&y[0]!=null&&y.every(v=>v===y[0]))c.S.lay=y[0]}
  const p0=c.S.p,p1=q?{x:q[0],z:q[1]}:{x:1e5,z:1e5},moved=r!==c.lastField;c.S.room=r;if(moved)for(const v in c.S.vars)if(v>=0x400)delete c.S.vars[v];   /* a room's own variables start again with it */
  if(r>=0&&c.lastField>=0&&r!==c.lastField)for(const p of [p0,null,p1]){c.S.p=p;c.hintFollow()}   /* a new room's number is there a look or two before lastField says so, with the party's place of either room or none */
  c.lastField=r;if(moved&&r>=0){c.S.p=p0;c.hintFollow();c.S.load=1;c.hintFollow();c.S.load=0}   /* the old room shows on, with the party in it, then the new one loads */
  c.S.p=p1;if(P&&MAPS&&part!=null&&q){const o=partOwn(r,c.S.p);if(o!==part)err(tag+': '+nm(r)+' at '+q.slice(0,2)+' is part '+o+' by its floor, '+part+' by the door')}c.hintFollow();c.hintFollow();see()};   /* twice: Link looks several times a second, and a page it has just turned to counts as entered at the next look */
 const moved=x=>{if(x.to!==undefined){Object.assign(c.S.vars,x.vars);x=x.to}const a=place(x);go(a[0],a.length>2?[a[1],a[2]]:null,a[3])};
 /* the page's job done: its first list of tests that isn't about another room is made to hold. false: it waits for another room, so the party must go there */
 const job=p=>{const own=t=>t[0]==='r'&&t[2]===hn.path[p][0],al=hn.done[p].find(al=>al.every(t=>t[0]!=='r'||own(t)));if(!al)return false;
  for(const [v,op,n] of al.filter(t=>!own(t))){const x=c.S.vars[v]||0;c.S.vars[v]=op==='&'?x|n:op==='!&'?x&~n:op==='=='||op==='>='||op==='<='?n:op==='>'?n+1:op==='<'?n-1:n+1}
  if(c.hintGot(hn,p)!==true)err(tag+' page '+(p+1)+': its flag does not hold when set');return true};
 /* a flag may bring the hint's next part up (HSPLIT): on with that, its scenes by the pages they belong to. 2: nothing left of the hint, 1: another part, 0: as it was */
 const part=()=>{const h=c.hintNext();if(!h||h.step!==k)return 2;if(h.key===hn.key&&h.path.length===hn.path.length)return 0;const old=Object.assign({},sc);for(const n in sc)delete sc[n];
  for(const n in old){const i=h.path.indexOf(hn.path[n-1]);if(i>=0)sc[i+1]=old[n]}hn=h;R=c.hintRooms(hn);max=-1;c.hintFollow();c.hintFollow();see();return 1};
 /* ... or the room it waits for: by a scene, a door or a ride */
 const rooms=p=>hn.done[p].flatMap(al=>al.filter(t=>t[0]==='r'&&t[1]==='=='&&t[2]!==hn.path[p][0]).map(t=>t[2]));
 moved(set);if(from!==undefined)moved(from);const at=()=>[c.S.room,c.S.p.x,c.S.p.z];
 for(let n=0;n<300;n++){const p=c.hintSavedPage(hn),r=R[p],f=c.S.room,q=f===r[0]?p+1:p,nx=R[q],t=tag+' page '+(p+1);c.RTM.key='';
  if(p===R.length-1&&f===r[0]&&!r[1].length){N.nospot++;return {trail,at:at()}}
  const scene=()=>{N.scenes++;info(tag+' page '+(q+1)+': a scene takes the party from '+nm(f)+' to '+nm(place(sc[q+1].to||sc[q+1])[0])+(mv.why?' ('+mv.why+')':''));const x=sc[q+1];delete sc[q+1];moved(x)};   /* once: it may only take the party part of the way */
  if(nx&&sc[q+1]!==undefined&&(f!==r[0]||!r[1].length&&!c.hintHold(hn,p))){scene();continue}
  if(f<0){if(!nx)return {trail,at:at()};if(sc[q+1]!==undefined){scene();continue}if(nx[0]<0)return err(t+': two pages on the world map'),null;const g=landing(nx[0]);if(g==null){err(tag+' page '+(q+1)+': no way in from the world map to '+nm(nx[0]));go(nx[0]);continue}
   N.world++;const e=(c.EXITS[g]||[]).find(e=>e[2]===-1&&e[0]!=null);go(g,e&&[e[0],e[1]]);continue}
  if(f===r[0]&&!r[1].length&&c.hintHold(hn,p)){   /* a job in the room with no spot: nothing may turn the page before its flag is up */
   if(c.routeTo(f,c.S.p))err(t+': a line on from '+nm(f)+' with the job there still to do');c.S.talk=true;c.hintFollow();c.S.talk=false;c.hintFollow();c.hintFollow();
   if(c.hintSavedPage(hn)!==p)err(t+': turned without its flag');job(p);const h=part();if(h===2)return {trail,at:at()};if(h)continue;c.hintFollow();c.hintFollow();see();if(c.hintSavedPage(hn)===p)return err(t+': stuck, with its flag up'),null;continue}
  const to=c.routeTo(f,c.S.p);
  if(to&&f===r[0]&&r[1].some(s=>s[0]===to.x&&s[1]===to.z)){const el=onFloor(t,f,to,'spot');   /* at the spot: talk, then if that was all, on */
   c.S.p={x:to.x,z:to.z};if(el!=null)c.S.lay=el;const o=c.MAPPART[f]&&c.MAPPART[f].p&&c.partOf(f,to.x,to.z,null);if(o){c.S.part=o[3];if(el==null)c.S.lay=layer(f,[to.x,to.z],o[3])}c.hintFollow();see();if(p===R.length-1)return {trail,at:at()};
   if(sc[p+2]!==undefined&&nx[0]!==f){if(c.hintGot(hn,p)===false)job(p);scene();continue}
   c.S.talk=true;c.hintFollow();c.S.talk=false;c.hintFollow();c.hintFollow();see();
   if(c.hintGot(hn,p)===false&&c.hintSavedPage(hn)!==p)err(t+': turned without its flag');
   if(c.hintGot(hn,p)===false&&!job(p)){   /* it waits for a room: on to it */
    if(sc[p+2]!==undefined){scene();continue}const g=rooms(p),e=(c.EXITS[f]||[]).find(e=>g.includes(e[2])&&c.doorOpen(f,e[2],e));if(!e)return err(t+': no way from '+nm(f)+' to '+g.map(nm).join(' or ')),null;
    if(e[0]==null)N.rides++;else N.doors++;go(e[2],lands(f,e,e[2],null));continue}
   {const h=part();if(h===2)return {trail,at:at()};if(h)continue}c.hintFollow();c.hintFollow();see();if(c.hintSavedPage(hn)===p)return err(t+': stuck'),null;continue}
  if(to){const v=c.RTM.v,e=c.waysOf(f).find(e=>e[0]===to.x&&e[1]===to.z&&c.doorStep(f,e)===v);if(!e)return err(t+': the line in '+nm(f)+' ends at no door or spot'),null;
   onFloor(t,f,to,e[2]===f?'way on':'door to '+nm(e[2]));N.doors++;
   if(!c.doorOpen(f,e[2],e))err(t+': the line in '+nm(f)+' leads to the door to '+nm(e[2])+' at '+e[0]+','+e[1]+', which is shut then (doorif.js)');
   if(e[2]<0){go(-1);continue}if(e[2]===f){   /* a lift, a rope, a drop: out at its other end */
    const w=(WAYS[f]||[]).map(w=>w[0]===e[0]&&w[1]===e[1]?w.slice(3,6):w[3]===e[0]&&w[4]===e[1]?w.slice(0,3):null).find(Boolean);if(!w)err(t+': '+nm(f)+' has no way at '+e[0]+','+e[1]+' in ways_src.js');go(f,w||null,v>>10);continue}
   const P=c.MAPPART[e[2]]&&c.MAPPART[e[2]].p;go(e[2],lands(f,e,e[2],P?v>>10:null),P?v>>10:null);continue}
  if(!nx)return {trail,at:at()};
  if(sc[q+1]!==undefined){scene();continue}
  /* a ride: a way with no place in exits.js, the game takes the party on by itself */
  const h=c.pageStep(f,nx,c.S.part),e=h!=null&&(c.EXITS[f]||[]).find(e=>e[0]==null&&e[2]>=0&&c.doorStep(f,e)===h);if(e){N.rides++;go(e[2],lands(f,e,e[2],c.MAPPART[e[2]]&&c.MAPPART[e[2]].p?h>>10:null),c.MAPPART[e[2]]&&c.MAPPART[e[2]].p?h>>10:null);continue}
  err(tag+' page '+(q+1)+': no way from '+nm(f)+' to '+nm(nx[0])+', and hint_moves.json says of no scene');go(nx[0])}
 err(tag+': the line goes round and round: '+trail.slice(-8).join(' '));return null}
let end=null;
for(const k of K){const mv=MV[k]||{},base=mv.vars||{},on=!ONLY.length||ONLY.includes(k),pk=K[K.indexOf(k)-1],rows=pk?c.HINTS[pk]:[[c.HPATH[k][0][0]]];
 const set=end&&rows.some(r=>r[0]===end[0])?end:rows[0].length>3?[rows[0][0],rows[0][2],rows[0][3]]:[rows[0][0]],w=on?walk('hint '+k,k,Object.assign({},base),mv,set,mv.start):null;if(on&&!w)err('hint '+k+': not walked to its end');if(SHOW&&w)console.log('hint '+k+': '+w.trail.map(r=>r<0?'world':r).join(' '));
 const all=Object.assign({},base);(c.HSPLIT[k]||[]).forEach((r,j)=>{const one=Object.assign({},base);r[0].forEach(f=>{one[f[0]]=(one[f[0]]||0)|f[1];all[f[0]]=(all[f[0]]||0)|f[1]});if(!on)return;
  const m2=Object.assign({then:mv.then},MV[k+'.'+(j+1)]),s=place(m2.start!==undefined?m2.start:c.HPATH[k][Math.max(0,r[1].length?r[1][r[1].length-1]:0)][0]);
  walk('hint '+k+' split '+(j+1),k,one,m2,s);walk('hint '+k+' splits to '+(j+1),k,Object.assign({},all),m2,s)});
 end=w?w.at:null;if(end&&end[1]===1e5)end=[end[0]]}
console.log(K.length+' hints, '+N.walks+' walks, '+N.pages+' pages: '+N.doors+' doors, '+N.rides+' rides, '+N.world+' ways in from the world map, '+N.scenes+' scenes'+(MAPS?', '+N.lines+' lines walked on the floor':'')+'; '+(bad?bad+' WRONG':'every page in order, with a way to it'));
process.exit(bad?1:0);
