#!/usr/bin/env node
/* Checks the story hints without the disc. Exit code 1 when something is wrong.
   1. Data (hints.js, hsplit.js): every page has its own sentence (page n = sentence n and room n), every split drops the same sentences
      and rooms, spots lie on their room's picture, world-map pages have a spot, only letters the app's font has.
   2. Walk: Link's own hint code (hintNext .. hintParts, routeTo .. routeOut, copied out of the page) with a pretend party that does what
      the line says: walks to the spot, talks, takes the door it points to. Every page must come up once and in order. Where there's no
      line the story moves the party (a scene), or a door is missing from exits.js: the party is put in the next page's room; -v lists these.
   It can't tell whether the words are right, nor see the floor: the Story Hint Editor (tools/hint_editor) draws that from the disc.
   node tools/app/hint_check.js [-v] [page.html]     (default: app/index.html; Dual's is dual/app/assets/link/index.html) */
const fs=require('fs'),path=require('path'),vm=require('vm');
const ROOT=path.join(__dirname,'..','..'),W=path.join(ROOT,'app','www'),args=process.argv.slice(2),V=args.includes('-v');
const html=fs.readFileSync(args.find(a=>a!=='-v')||path.join(ROOT,'app','index.html'),'utf8');
const c={console};c.window=c;vm.createContext(c);
for(const f of ['rooms','plan','exits','doorif','hints','hsplit'])vm.runInContext(fs.readFileSync(path.join(W,f+'.js'),'utf8'),c);
function cut(a,b){const i=html.indexOf(a),j=html.indexOf(b,i);if(i<0||j<0)throw new Error('not found in the page: '+(i<0?a:b));return html.slice(i,j)}
let bad=0;const err=m=>{bad++;console.log('WRONG  '+m)},info=m=>{if(V)console.log('  '+m)};
const nm=r=>r<0?'world map':r+(c.ROOMS[r]?' '+c.ROOMS[r]:'');

/* the page's code on a pretend memory: step, script switches, room, party position, talking or not */
Object.assign(c,{A:{STORY:1,SIG:2,SVAR:1e6},CFG:{hint:true,follow:true,exits:true},LS:{get:()=>'null',set(){}},document:{getElementById:()=>null},
 S:{step:0,vars:{},room:null,p:{x:0,z:0},talk:false},hwStage(){},want(){},roomExits:()=>[],exitTap:null,exitTapF:-1,lastField:-1});
vm.runInContext('function u16(a){return a===1?S.step:S.vars[a-(a>=1e6?1e6:1)]||0}function u32(){return S.room<0?5:4}function playerPos(){return S.p}function rawDialogue(){return S.talk}function inEvent(){return false}'
 +cut('var RTM={',"/* the room's battle line-ups")+cut('function hintNext(','/* Story hint pop-up. lv 0')+cut('var HPG=null','/* the < 3/7 >')
 +cut('/* the rooms of a hint in visiting order','function hintParts(')+html.match(/^function hintParts\(.*$/m)[0],c);

const K=Object.keys(c.HINTS).map(Number).sort((a,b)=>a-b),FONT=/^[A-Za-z0-9 .,!?'":\-()&\/%+#]*$/;
function data(tag,note,P){
 const parts=c.hintParts(note.replace(/^\?/,''));
 if(!parts.length||!P||!P.length)return err(tag+': no text or no rooms');
 if(P.length>parts.length)err(tag+': '+P.length+' rooms for '+parts.length+' sentences, so the last sentence shows for a room it is not about');
 if(!FONT.test(note))err(tag+': a letter the font lacks: '+[...note].filter(x=>!FONT.test(x)).join(' '));
 P.forEach((r,i)=>{if(r[0]<0){if(!r[1].length)err(tag+' page '+(i+1)+': a world-map page with no spot');return r[1].forEach(q=>{if(q[0]<0||q[1]<0||q[0]>32767||q[1]>32767)err(tag+': spot off the world map')})}
  const m=c.PLAN[r[0]],h=c.HROOM[r[0]]||[0,0,1];if(!m){if(r[1].length)err(tag+' page '+(i+1)+': a spot in room '+r[0]+', which has no picture');return}   /* room 4 is only the opening text */
  r[1].forEach(q=>{const x=((q[0]-m[0])/m[2]+.5-h[0])/h[2],y=((q[1]-m[1])/m[2]+.5-h[1])/h[2];if(x<0||x>1||y<0||y>1)err(tag+' page '+(i+1)+': spot '+q+' is off the picture of room '+nm(r[0]))})})}
for(const k of K){data('hint '+k,c.HNOTE[k]||'',c.HPATH[k]);const n=c.hintParts((c.HNOTE[k]||'').replace(/^\?/,'')).length,R=(c.HPATH[k]||[]).length;
 (c.HSPLIT[k]||[]).forEach((r,j)=>{if(r[3])return data('hint '+k+' split '+(j+1),r[3],r[4]);
  if(r[1].some(x=>x>=n)||r[2].some(x=>x>=R))err('hint '+k+' split '+(j+1)+': drops a page the hint does not have');
  if(r[1].filter(x=>x<R).join()!==r[2].join())err('hint '+k+' split '+(j+1)+': drops sentences '+r[1]+' but rooms '+r[2]+', so the pages after them slip')})}

/* rooms the world map can put the party in on the way to room g: those with a way out to it that lead to g by doors */
function landing(g){if(c.worldOut2(g))return g;let q=[g],seen={[g]:1};while(q.length){const r=q.shift();if(c.worldOut2(r)&&c.routeHop(r,g)!=null)return r;
  for(const a in c.EXITS)for(const e of c.EXITS[a])if(e[2]===r&&!seen[a]){seen[a]=1;q.push(+a)}}return g}
c.worldOut2=f=>(c.EXITS[f]||[]).some(e=>e[2]===-1);
let walks=0,pages=0,doors=0,scenes=0;
function walk(tag,k,vars,from){
 c.S.step=(K[K.indexOf(k)-1]||0);if(k>350)c.S.step=350;c.S.vars=vars;c.RTM.key='';
 c.HPG=null;Object.assign(c.HF,{key:null,pg:-1,near:false,talk:false,nearR:null,manual:null,room:null});
 let hn=c.hintNext();if(!hn||hn.step!==k)return;   /* all of it done */
 const R=c.hintRooms(hn);walks++;pages+=R.length;let max=-1,path=[];
 const go=(r,x,z)=>{path.push(r);c.S.room=r;c.lastField=r;c.S.p={x:x==null?1e5:x,z:z==null?1e5:z};c.hintFollow();see()};
 const see=()=>{const p=c.hintSavedPage(hn);if(p<max)err(tag+': went back from page '+(max+1)+' to '+(p+1));
  /* a page may be passed over only when it was "go to this room" and the next one is a task in the same room */
  for(let i=max+1;i<p;i++)if(R[i][1].length||R[i+1][0]!==R[i][0])err(tag+': page '+(i+1)+' ('+nm(R[i][0])+') never came up; rooms walked: '+path.join(' '));
  max=Math.max(max,p);
  const s=c.hintSpots(c.S.room);if(c.S.room>=0&&R[p][0]===c.S.room&&JSON.stringify(s)!==JSON.stringify(R[p][1]))err(tag+' page '+(p+1)+': the map shows spots '+JSON.stringify(s))};
 go(from==null?R[0][0]:from);
 for(let n=0;n<200;n++){const p=c.hintSavedPage(hn),r=R[p],f=c.S.room;
  if(p===R.length-1&&f===r[0]&&!r[1].length)return;
  if(f<0){go(r[0]<0?R[p+1]?landing(R[p+1][0]):f:landing(r[0]));if(r[0]<0&&!R[p+1])return;continue}
  const to=c.routeTo(f,c.S.p);
  if(to&&f===r[0]&&r[1].some(q=>q[0]===to.x&&q[1]===to.z)){   /* at the spot: talk, then if that was all, on */
   c.S.p={x:to.x,z:to.z};c.hintFollow();see();if(p===R.length-1)return;
   const nx=R[p+1];if(nx[0]===f){c.S.talk=true;c.hintFollow();c.S.talk=false;c.hintFollow();see();if(c.hintSavedPage(hn)===p)return err(tag+' page '+(p+1)+': stuck');continue}
   const h=nx[0]<0?null:c.routeHop(f,nx[0]);if(h!=null){doors++;go(h);continue}
   if(nx[0]<0){go(-1);continue}
   scenes++;info(tag+' page '+(p+1)+' -> '+(p+2)+': no door from '+nm(f)+' to '+nm(nx[0]));go(nx[0]);continue}
  if(to){const e=(c.EXITS[f]||[]).find(e=>e[2]===c.RTM.v&&e[0]===to.x&&e[1]===to.z);   /* RTM.v: the room the line means, as two doors can share a spot */
   if(!e)return err(tag+' page '+(p+1)+': the line in '+nm(f)+' ends at no door or spot');doors++;go(e[2]);continue}
  const g=f===r[0]?(R[p+1]||[null])[0]:r[0];if(g==null)return;scenes++;info(tag+' page '+(p+1)+': no line from '+nm(f)+' to '+nm(g));go(g)}
 err(tag+': the line goes round and round: '+path.slice(-8).join(' '))}
for(const k of K){walk('hint '+k,k,{},null);const all={};(c.HSPLIT[k]||[]).forEach((r,j)=>{const one={};r[0].forEach(f=>{one[f[0]]=(one[f[0]]||0)|f[1];all[f[0]]=(all[f[0]]||0)|f[1]});
  walk('hint '+k+' split '+(j+1),k,one,null);walk('hint '+k+' splits to '+(j+1),k,Object.assign({},all),null)})}
console.log(K.length+' hints, '+walks+' walks, '+pages+' pages; '+doors+' doors taken by the line, '+scenes+' moves with no door known (scenes); '+(bad?bad+' WRONG':'all pages in order'));
process.exit(bad?1:0);
