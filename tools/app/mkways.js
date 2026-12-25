#!/usr/bin/env node
/* Writes the ways the walkable floor doesn't show into app/www/mapfix.js, for the guide line (index.html: floor2, partOf .. partHere):
   MAPLINK   pieces of floor the party goes between by a ladder, a jump, a drop, a doorway: set by hand in ways_src.js
   MAPCUT    lines it can't walk over though the floor goes on (a drop), and boxes where one floor lies over another or where the
             marks on the floor don't count: set by hand in ways_src.js
   MAPPART   rooms that are several places the party can't walk between: worked out here. Which piece of floor each door and hint spot
             stands on, and which one of the next room a door leads to, by the game's own arrival spots. Lifts and ropes (ways_src.js)
             are in it as doors from the room to itself.
   Run it again after changing ways_src.js, exits.js, or a hint's pages in a room with more than one piece of floor.
   It needs the rooms' floor maps: app/www/maps, which Link's build makes from the disc, or that folder of a built app (assets/www/maps).
   The arrival spots come from tools/room_viewer/data.js, else from the built hint editor.
   node tools/app/mkways.js [maps folder] [-v] [--dry]     -v: the parts of every room */
const fs=require('fs'),path=require('path'),vm=require('vm');
const ROOT=path.join(__dirname,'..','..'),W=path.join(ROOT,'app','www'),args=process.argv.slice(2),V=args.includes('-v'),DRY=args.includes('--dry');
const MAPS=args.find(a=>a[0]!=='-')||path.join(W,'maps');if(!fs.existsSync(path.join(MAPS,'1.js'))){console.log('no floor maps in '+MAPS+' (see the top of this file)');process.exit(1)}
const SRC=require('./ways_src.js');
/* Link's own floor and part code on the floor maps */
const html=fs.readFileSync(path.join(ROOT,'app','index.html'),'utf8'),c={console};c.window=c;vm.createContext(c);
const cut=(a,b)=>{const i=html.indexOf(a),j=html.indexOf(b,i);if(i<0||j<0)throw new Error('not found in app/index.html: '+a);return html.slice(i,j)};
for(const f of ['rooms','exits','hints','hsplit'])vm.runInContext(fs.readFileSync(path.join(W,f+'.js'),'utf8'),c);
const ARR=(()=>{const p=path.join(ROOT,'tools','room_viewer','data.js');if(fs.existsSync(p)){const w={window:{}};vm.runInNewContext(fs.readFileSync(p,'utf8'),w);return w.window.XD.ARR}
 const t=fs.readFileSync(path.join(ROOT,'tools','hint_editor','xenogears-hint-editor.html'),'utf8'),m=t.match(/window\.HEX=(\{.*\});\n/);return JSON.parse(m[1]).ARR})();
const MP={};function map(r){if(r in MP)return MP[r];let t;try{t=fs.readFileSync(path.join(MAPS,r+'.js'),'utf8')}catch(e){return MP[r]=null}const m=t.match(/="([^"]*)"/),by=m&&m[1]?new Uint8Array(Buffer.from(m[1],'base64')):null;const q=by?c.parseMap(by):null;return MP[r]=q&&q.nt?q:null}
Object.assign(c,{hwStage(){},playerLayer:()=>null,mapLoad:map,MAPLINK:{},MAPCUT:SRC.cuts,MAPPART:{}});
vm.runInContext(html.match(/function parseMap\(by\)\{[\s\S]*?sy:new Float32Array\(nv\)\}\}/)[0]+cut("var R2={key:''",'/* WAYPOINTS'),c);
const E=c.EXITS,nm=r=>r<0?'world map':r+(c.ROOMS[r]?' '+c.ROOMS[r]:''),GR={};
function floor(r){if(GR[r])return GR[r];const m=map(r);if(!m)return null;c.R2.key='';const G=c.floor2(m,r),size=[];for(let i=0;i<m.nt;i++){const L=G.co[i];if(L>=0)size[L]=(size[L]||0)+area(m,i)}return GR[r]={m,G,size}}
function area(m,i){const x=k=>m.vx[m.tr[i*3+k]],z=k=>m.vz[m.tr[i*3+k]];return Math.abs((x(1)-x(0))*(z(2)-z(0))-(x(2)-x(0))*(z(1)-z(0)))/2}
/* the pieces of floor round (x, z), the nearest first: {d: how far, co: the piece} */
function near(r,x,z,lay){const F=floor(r),b={};if(!F)return [];const m=F.m;for(let i=0;i<m.nt;i++){const L=F.G.co[i];if(L<0||lay!=null&&((m.fl[i]>>5)&3)!==lay)continue;const d=c.inTri2(m,i,x,z)?0:Math.round(c.triNear2(m,i,x,z)[2]);if(!b[L]||d<b[L].d)b[L]={d,co:L}}return Object.values(b).sort((p,q)=>p.d-q.d||F.size[q.co]-F.size[p.co])}
let bad=0;const err=s=>{bad++;console.log('WRONG  '+s)},note=[];
/* links: each end on the floor, on two different pieces or two walk layers */
for(const r in SRC.links)SRC.links[r].forEach(q=>{const A=near(+r,q[0],q[1],q[2])[0],B=near(+r,q[3],q[4],q[5])[0];if(!A||!B||A.d>60||B.d>60||A.co===B.co&&q[2]===q[5])err('link '+nm(+r)+' '+q+': '+(!A||!B||A.d>60||B.d>60?'an end is off the floor':'both ends are on one piece of floor'))});
Object.keys(GR).forEach(r=>delete GR[r]);c.MAPLINK=SRC.links;
/* places set by hand (on, land) are on the floor, and a box has its smaller corner first */
for(const r in SRC.on)for(const k in SRC.on[r]){const o=SRC.on[r][k],q=near(+r,o[0],o[1],o[2])[0];if(!q||q.d>60){err('on '+nm(+r)+' '+k+': '+o+' is off the floor');delete SRC.on[r][k]}}
for(const r in SRC.land)for(const k in SRC.land[r]){const o=SRC.land[r][k],d=+k.split(',')[2],q=near(d,o[0],o[1],o[2])[0];if(map(d)&&(!q||q.d>60)){err('land '+nm(+r)+' '+k+': '+o+' is off the floor of '+nm(d));delete SRC.land[r][k]}}
for(const r in SRC.cuts)SRC.cuts[r].forEach(q=>{if(q[4]&&(q[0]>q[2]||q[1]>q[3]))err('cut '+nm(+r)+' '+q+': the box has its corners the wrong way round')});
/* the piece of floor a door, spot (tag 'spot') or arrival (tag '<from') stands on: what ways_src.js says, else the one under it; sure: no other one near */
function piece(r,x,z,tag){const k=x+','+z+','+tag,o=SRC.on[r]&&SRC.on[r][k];if(o)return {co:near(r,o[0],o[1],o[2])[0].co,sure:true,set:true};const y=SRC.layer[r]&&SRC.layer[r][k];
 if(y!=null){const q=near(r,x,z,y)[0];if(q&&q.d<400)return {co:q.co,sure:true,set:true};err('layer '+nm(+r)+' '+k+': no floor of walk layer '+y+' there')}
 const L=near(r,x,z).filter(q=>floor(r).size[q.co]>150);if(!L.length)return null;
 const on=L.filter(q=>q.d<=3);if(on.length)return {co:on[0].co,sure:on.length===1};return {co:L[0].co,sure:!L[1]||L[1].d>L[0].d+60||L[1].d>250}}
/* where the party lands in room b through door e of room a: ways_src.js, else the arrival spot with the door's own place in the list
   when there are as many as doors, else all of them; none known: the doors back */
function lands(a,e,b){const o=SRC.land[a]&&SRC.land[a][e[0]+','+e[1]+','+b];if(o)return [o];const D=E[a].filter(q=>q[2]===b&&q[0]!=null),L=ARR[b]&&ARR[b][a]||[];if(L.length){const i=D.indexOf(e);return L.length===D.length&&i>=0?[L[i]]:L}
 return (E[b]||[]).filter(q=>q[2]===a&&q[0]!=null)}
const spots={},addS=P=>(P||[]).forEach(q=>{if(q[0]>=0)q[1].forEach(v=>{const L=spots[q[0]]=spots[q[0]]||[];if(!L.some(x=>x[0]===v[0]&&x[1]===v[1]))L.push(v)})});
for(const k in c.HPATH)addS(c.HPATH[k]);for(const k in c.HSPLIT)c.HSPLIT[k].forEach(r=>addS(r[4]));for(const k in c.HPRE||{})addS(c.HPRE[k]);
/* rooms whose doors, spots and lifts stand on more than one piece; a door over two pieces goes by the arrival spot beside it */
const door={},way={},part={},out={};
for(const r in E){if(!map(+r)||floor(+r).size.filter(s=>s!=null).length<2)continue;const pc=new Set();
 door[r]=E[r].filter(e=>e[0]!=null).map(e=>{let p=piece(r,e[0],e[1],e[2]),un=false;if(p&&!p.sure&&e[2]>=0){const A=(ARR[r]&&ARR[r][e[2]]||[]).map(a=>({a,d:Math.hypot(a[0]-e[0],a[1]-e[1])})).sort((x,y)=>x.d-y.d)[0],q=A&&A.d<450&&piece(r,A.a[0],A.a[1],'<'+e[2]);if(q&&q.sure)p=q;else un=true}return {e,co:p?p.co:0,un,set:p&&p.set}});
 way[r]=(SRC.ways[r]||[]).map(q=>{const A=near(+r,q[0],q[1],q[2])[0],B=near(+r,q[3],q[4],q[5])[0];if(!A||!B||A.co===B.co||A.d>60||B.d>60)err('way '+nm(+r)+' '+q+': its ends are not on two pieces of floor');return {q,a:A&&A.co,b:B&&B.co}});
 door[r].forEach(d=>pc.add(d.co));way[r].forEach(w=>{pc.add(w.a);pc.add(w.b)});(spots[r]||[]).forEach(s=>{const p=piece(r,s[0],s[1],'spot');if(p)pc.add(p.co)});if(pc.size<2)continue;
 /* one piece with every door and spot on it: the other lies over it (a floor for Gears, say) and is no other place, unless ways_src.js puts
    two doors to one room on different pieces (the forecourt of Fatima Castle and the balcony over its gate) */
 const all=door[r].map(d=>[d.e[0],d.e[1]]).concat(spots[r]||[]);if(!way[r].length&&!door[r].some(x=>x.set&&door[r].some(y=>y.set&&y.co!==x.co&&y.e[2]===x.e[2]))&&[...pc].some(p=>all.every(q=>near(+r,q[0],q[1]).some(n=>n.co===p&&n.d<=15))))continue;
 const n={};door[r].forEach(d=>n[d.co]=(n[d.co]||0)+1);part[r]={};[...pc].sort((a,b)=>(n[b]||0)-(n[a]||0)||floor(r).size[b]-floor(r).size[a]).forEach((q,i)=>part[r][q]=i);
 /* p: a place on each part's floor (its biggest triangle's middle) and its walk layer */
 const F=floor(r),m=F.m;out[r]={p:Object.keys(part[r]).map(q=>{let b=-1,ba=-1;for(let i=0;i<m.nt;i++)if(F.G.co[i]===+q&&area(m,i)>ba){ba=area(m,i);b=i}const mid=v=>Math.round((v[m.tr[b*3]]+v[m.tr[b*3+1]]+v[m.tr[b*3+2]])/3);return [mid(m.vx),mid(m.vz),(m.fl[b]>>5)&3,part[r][q]]}).sort((a,b)=>a[3]-b[3]),d:[]}}
/* d: [x, z, to, part here, part there] for each door that isn't from part 0 to part 0; [x, z, null, part] for each hint spot */
for(const a in E){E[a].forEach(e=>{const d=e[2];let here=0,there=0;if(part[a]&&e[0]!=null){const x=door[a].find(y=>y.e===e);here=part[a][x.co];if(x.un)note.push(nm(+a)+': the door to '+nm(d)+' at '+e.slice(0,2)+' stands over two pieces of floor')}
  if(part[d]){const o=SRC.land[a]&&SRC.land[a][e[0]+','+e[1]+','+d],P=lands(a,e,d).map(p=>p===o&&p.length>2?{co:(near(d,p[0],p[1],p[2])[0]||{}).co,sure:true}:piece(d,p[0],p[1],'<'+a)).filter(Boolean),S=new Set(P.map(p=>p.co)),back=new Set(door[d].filter(x=>x.e[2]===+a).map(x=>x.co));
   if(S.size===1&&P.every(p=>p.sure))there=part[d][[...S][0]];else if(back.size===1)there=part[d][[...back][0]];else{there=S.size?part[d][[...S][0]]:0;note.push(nm(+a)+': where the door to '+nm(d)+' at '+e.slice(0,2)+' lands is not sure')}
   if(there===undefined){there=0;note.push(nm(+a)+': the door to '+nm(d)+' at '+e.slice(0,2)+' lands on a piece of floor with no door or spot')}}
  if(here||there)(out[a]=out[a]||{d:[]}).d.push([e[0],e[1],d,here,there])});
 if(part[a])(spots[a]||[]).forEach(s=>{const p=piece(a,s[0],s[1],'spot');if(p){out[a].d.push([s[0],s[1],null,part[a][p.co]]);if(!p.sure)note.push(nm(+a)+': the hint spot '+s+' stands over two pieces of floor')}})}
for(const r in way)way[r].forEach(w=>{if(!part[r])return;const a=part[r][w.a],b=part[r][w.b],q=w.q;out[r].d.push([q[0],q[1],+r,a,b,q[2]]);if(!q[6])out[r].d.push([q[3],q[4],+r,b,a,q[5]])});
/* a sixth number: the walk layer the place is on, where floors of one piece lie over each other */
for(const r in SRC.layer)for(const k in SRC.layer[r]){const q=k.split(','),x=+q[0],z=+q[1],d=q[2]==='spot'?null:+q[2],L=(out[r]=out[r]||{d:[]}).d;let e=L.find(v=>v[0]===x&&v[1]===z&&v[2]===d);
 if(!(d==null?(spots[r]||[]).some(s=>s[0]===x&&s[1]===z):(E[r]||[]).some(v=>v[0]===x&&v[1]===z&&v[2]===d)))err('layer '+nm(+r)+' '+k+': no such door or spot');if(!e)L.push(e=[x,z,d,0,0]);if(e.length<5)e.push(0);e.push(SRC.layer[r][k])}
for(const t of ['on','land'])for(const r in SRC[t])for(const k in SRC[t][r]){const q=k.split(','),from=q[2][0]==='<'?+q[2].slice(1):null,ok=from!=null?(ARR[r]&&ARR[r][from]||[]).some(v=>v[0]===+q[0]&&v[1]===+q[1]):q[2]==='spot'?(spots[r]||[]).some(s=>s[0]===+q[0]&&s[1]===+q[1]):(E[r]||[]).some(v=>v[0]===+q[0]&&v[1]===+q[1]&&v[2]===+q[2]);if(!ok)err(t+' '+nm(+r)+' '+k+': no such place')}
if(V)for(const r in part)console.log(nm(+r)+': '+out[r].p.map(q=>'part '+q[3]+' ('+door[r].filter(x=>part[r][x.co]===q[3]).map(x=>nm(x.e[2])).join(', ')+')').join(' | '));
note.forEach(s=>console.log('CHECK  '+s));
const P=path.join(W,'mapfix.js'),old=fs.readFileSync(P,'utf8'),head='\n/* Ways the walkable area does not show, for the guide line. Written by tools/app/mkways.js; change tools/app/ways_src.js, not this.\n'
 +'   MAPLINK[room] = [[x, z, layer, x2, z2, layer2]]: two places on the floor the party goes between (a ladder, a jump, a doorway); with a\n'
 +'   seventh number 1 only from the first to the second (a drop).\n'
 +'   MAPCUT[room] = [[x, z, x2, z2]]: a line it can\'t walk over though the floor goes on there. With a fifth number, a box: 1 = floors of\n'
 +'   different walk layers aren\'t joined in it, 2 = marked floor in it counts as plain.\n'
 +'   MAPPART[room] = a room of several places the party can\'t walk between, its parts (0 = the one with the most doors). p: [[x, z, layer,\n'
 +'   part]], a place on the floor of each; d: [[x, z, to, part here, part there]], its doors, and its lifts and ropes (to = the room itself);\n'
 +'   [x, z, null, part], its hint spots. A sixth number is the walk layer of the place, where floors lie over each other. */\n';
const txt=old.replace(/\n\/\* Ways the walkable area[\s\S]*$/,'')+head+'window.MAPLINK='+JSON.stringify(SRC.links)+';\nwindow.MAPCUT='+JSON.stringify(SRC.cuts)+';\nwindow.MAPPART='+JSON.stringify(out)+';\n';
console.log(Object.keys(part).length+' rooms in parts, '+Object.values(out).reduce((n,x)=>n+x.d.length,0)+' doors and spots, '+Object.values(SRC.links).reduce((n,x)=>n+x.length,0)+' links; '+note.length+' to check, '+bad+' wrong'+(DRY||bad?' (nothing written)':txt===old?' (no change)':''));
if(!DRY&&!bad&&txt!==old)fs.writeFileSync(P,txt);process.exit(bad?1:0);
