/* Xenogears Story Hint Editor (tools/hint_editor). mk.js puts this into editor_src.html with Link's data files (app/www), the disc
   reader (chd.js, discbuild.js) and Link's own route code from app/index.html (at the LINK_ROUTE mark below), so the line drawn here
   is the app's line. Edits are kept in this browser and exported in the form tools/app/import_hints.js reads: {steps: {step: {note, path, way}}}. */
(function(){
'use strict';
var $=function(id){return document.getElementById(id)};
var HX=window.HEX||{},ARR=HX.ARR||{},SPOTCHK=HX.SPOTCHK||[],FAQ=HX.FAQ||{},VIDX=HX.VIDX||{};
var EXITS=window.EXITS||{},DOORIF=window.DOORIF||{},PLAN=window.PLAN||{},HINTS=window.HINTS||{},HNOTE=window.HNOTE||{},HPATH=window.HPATH||{},
 HPRE=window.HPRE||{},HWAY=window.HWAY||{},HSPLIT=window.HSPLIT||{},ROOMS=window.ROOMS||{},AREAS=window.AREAS||[],CHAPTERS=window.CHAPTERS||[];
var KEYS=Object.keys(HINTS).map(Number).sort(function(a,b){return a-b});
function clone(o){return o==null?o:JSON.parse(JSON.stringify(o))}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function hx(v){return '0x'+(v|0).toString(16).toUpperCase()}
function store(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}}
function bits(m){var o=[];for(var i=0;i<16;i++)if(m>>i&1)o.push(i);return o}

/* ---------- names ---------- */
function areaOf(f){for(var i=0;i<AREAS.length;i++)if(f>=AREAS[i][0]&&f<=AREAS[i][1])return AREAS[i][2];return ''}
function roomName(f){if(f===-1)return 'World map';return ROOMS[f]||FAQ[f]||('Room '+f)}
function roomLabel(f){if(f==null)return '?';if(f<0)return 'World map';var a=areaOf(f),n=roomName(f);return (a&&n.indexOf(a)<0?a+': ':'')+n+' ('+f+')'}
function chapterOf(s){var c='';CHAPTERS.forEach(function(x){if(s>=x[0])c=x[1]});return c}

/* ---------- Link's own code, copied from app/index.html by mk.js: parseMap, hintParts, route2d, wayChain, routeVia, partOf .. partHere,
   routeBest, routeHop, worldOut, reachesWorld, routeOut. The few app things it touches are stood in for here. ---------- */
var exitTap=null,exitTapF=null;function hintNext(){return null}
function hwStage(){}
function playerLayer(){var p=S.party[S.view];return p&&p.lay!=null?p.lay:null}   /* known where the party stands at a door or spot whose walk layer mapfix.js knows */
function mapLoad(f){return roomMesh(f)}
/*LINK_ROUTE*/

/* ---------- state ---------- */
var S={k:null,pg:0,view:null,from:null,party:{},tool:'spot',step:0,sw:{},rot:{},vt:{},pic:true,labels:true,disc:null,sel:null,sideK:null,d3:false,t3:{}};

/* doors with conditions, as the app's doorOpen, reading the story step and switches the editor is set to; a switch left unknown
   passes (the app counts a test it can't read as open) */
function testOk(t){var x=t[0]==='s'?S.step:(S.sw[t[0]]!=null?S.sw[t[0]]:null),n=t[2];if(x==null)return null;
 switch(t[1]){case'>':return x>n;case'<':return x<n;case'>=':return x>=n;case'<=':return x<=n;case'==':return x===n;case'!=':return x!==n;case'&':return(x&n)!==0;case'!&':return(x&n)===0}return null}
function doorRule(a,b,e){return e&&DOORIF[a+'>'+b+'@'+e[0]+','+e[1]]||DOORIF[a+'>'+b]}   /* e: the door [x, z], as some rules are for one of two doors */
function doorOpen(a,b,e){var c=doorRule(a,b,e);if(!c)return true;return c.some(function(al){return al.every(function(t){return testOk(t)!==false})})}
function doorState(a,b,e){var c=doorRule(a,b,e);if(!c)return 'open';var any=false,unk=false;c.forEach(function(al){var r=al.map(testOk);if(r.every(function(v){return v===true}))any=true;else if(r.every(function(v){return v!==false}))unk=true});return any?'open':unk?'depends':'shut'}
function testText(t){var n=t[2];if(t[0]==='s')return 'story step '+t[1]+' '+n;var v='switch '+hx(t[0]);
 if(t[1]==='&')return v+' bit '+bits(n).join('+')+' on';if(t[1]==='!&')return v+' bit '+bits(n).join('+')+' off';return v+' '+t[1]+' '+n}
function condText(a,b,e){var c=doorRule(a,b,e);if(!c)return '';return c.map(function(al){return al.map(testText).join(' and ')}).join(', or ')}

/* ---------- edits ---------- */
var LSK='xghe.edits.v1',ED={steps:{}};try{ED=JSON.parse(store(LSK)||'null')||{steps:{}}}catch(e){ED={steps:{}}}if(!ED.steps)ED.steps={};
var UNDO=[],REDO=[];
/* the pages a hint has with no HPATH: the app's own fallback (hintRooms): HPRE, then the rooms the scripts point to */
function fallback(k){var pre=HPRE[k]||[],rows=HINTS[k]||[];return pre.map(function(q){return [q[0],clone(q[1]||[])]}).concat(rows.slice(0,Math.max(1,3-pre.length)).map(function(r){return [r[0],r.length>3?[[r[2],r[3]]]:[]]}))}
function base(k){return {note:HNOTE[k]||'',path:HPATH[k]?clone(HPATH[k]):fallback(k),own:!!HPATH[k],way:clone(HWAY[k]||{})}}
function cur(k){var b=base(k),e=ED.steps[k];if(!e)return b;return {note:e.note!=null?e.note:b.note,path:e.path?clone(e.path):b.path,own:b.own||!!e.path,way:e.way?clone(e.way):b.way}}
function wayClean(w){var o={};Object.keys(w||{}).forEach(function(r){if(w[r]&&w[r].length)o[r]=w[r]});return o}
function sig(c){return JSON.stringify([c.note,c.own?c.path:null,wayClean(c.way)])}
function changed(k){return !!ED.steps[k]&&sig(cur(k))!==sig(base(k))}
function nChanged(){return Object.keys(ED.steps).filter(function(k){return changed(+k)}).length}
function save(){store(LSK,JSON.stringify(ED));var n=nChanged();$('saveNote').textContent=n?n+' hint'+(n===1?'':'s')+' changed (kept in this browser)':'No changes yet';$('bExport').disabled=!n}
/* put state c of hint k into ED (path only when the hint has its own pages or they were touched) */
function setState(k,c,pathTouched){var e={note:c.note,way:c.way};if(c.own||pathTouched||(ED.steps[k]&&ED.steps[k].path))e.path=c.path;ED.steps[k]=e;if(!changed(k))delete ED.steps[k]}
/* one edit of hint k: fn changes a copy of its current state. merge: edits with the same tag (typing) make one undo step */
function edit(k,fn,merge,quiet){var top=UNDO[UNDO.length-1];if(!(merge&&top&&top.merge===merge&&top.k===k))UNDO.push({k:k,before:ED.steps[k]?clone(ED.steps[k]):null,merge:merge||null});REDO=[];
 var c=cur(k),pb=JSON.stringify(c.path);fn(c);setState(k,c,JSON.stringify(c.path)!==pb);PROB={};save();undoBtns();if(quiet)quietRefresh();else refresh()}
function undoBtns(){$('bUndo').disabled=!UNDO.length;$('bRedo').disabled=!REDO.length}
function undo(){var u=UNDO.pop();if(!u)return;REDO.push({k:u.k,before:ED.steps[u.k]?clone(ED.steps[u.k]):null});if(u.before)ED.steps[u.k]=u.before;else delete ED.steps[u.k];afterUndo(u.k)}
function redo(){var r=REDO.pop();if(!r)return;UNDO.push({k:r.k,before:ED.steps[r.k]?clone(ED.steps[r.k]):null});if(r.before)ED.steps[r.k]=r.before;else delete ED.steps[r.k];afterUndo(r.k)}
function afterUndo(k){PROB={};save();undoBtns();S.sideK=null;if(k!==S.k){pick(k);return}var n=pages(k).length;if(S.pg>=n)S.pg=Math.max(0,n-1);refresh()}

/* ---------- hints: pages, text, the way through doors ---------- */
function prevKey(k){var i=KEYS.indexOf(k);return i>0?KEYS[i-1]:0}
function pages(k){return cur(k).path}
function textOf(note){return note&&note.charAt(0)==='?'?note.slice(1):note||''}
function checkedOf(note){return !!note&&note.charAt(0)!=='?'}
/* where the line toward page i starts: the page before, or for page 1 the last page of the hint before */
function startRoom(k,i){var P=pages(k);if(i>0)return P[i-1][0];var pk=prevKey(k),pp=pk?pages(pk):[];return pp.length?pp[pp.length-1][0]:null}
/* rooms from a to b through doors as the app finds them (routeBest from part to part, else the way out to the world map); gap: where it can't go on */
function chain(a,b,k,SP){if(k===undefined)k=null;SP=SP||[];var is=function(x,j){return x===b&&(!SP.length||SP.some(function(q){return spotIn(x,q,j)}))};if(b==null)return {rooms:[],parts:[],gap:false};if(a==null||a===b&&(k==null||is(a,k)))return {rooms:[b],parts:[k],gap:false};
 /* from the world map: fine when the room can be walked into from it (the app's own test) */
 if(a===-1){var wo=function(r){return (EXITS[r]||[]).some(function(e){return e[2]===-1})};   /* with a place or without: it's the way in that counts here */
  return {rooms:[-1,b],parts:[],gap:!(reachesWorld(b)||wo(b)||Object.keys(EXITS).some(function(r){return wo(r)&&routeHop(+r,b)!=null})),at:0}}
 var out=[a],pt=[k],r=a,seen={};seen[k==null?a:a+1024*k]=1;
 for(var i=0;i<40;i++){var h=b<0?null:routeBest(r,is,k);if(h==null)h=routeOut(r,[b],k);if(h==null)return {rooms:out.concat([b]),parts:pt,gap:true,at:out.length-1};
  if(h===-1){out.push(-1);if(b!==-1)out.push(b);return {rooms:out,parts:pt,gap:false}}
  if(seen[h])return {rooms:out.concat([b]),parts:pt,gap:true,at:out.length-1};seen[h]=1;r=h&1023;k=h>>10;if(out[out.length-1]!==r){out.push(r);pt.push(k)}if(is(r,k))return {rooms:out,parts:pt,gap:false}}
 return {rooms:out.concat([b]),parts:pt,gap:true,at:out.length-1}}
/* the way toward page i of hint k; it starts in the part of the room (mapfix.js) where the green spot of the page before is */
function wayTo(k,i){var P=pages(k),p=P[i],b=k,q;if(i>0)q=P[i-1];else{b=prevKey(k);q=b?pages(b):[];q=q[q.length-1]}q=q&&q[1].length?partOf(q[0],q[1][0][0],q[1][0][1],null):null;return chain(startRoom(k,i),p[0],q?q[3]:null,p[1])}
/* the pages with no way through doors from the page before (works without the disc). Page 1 isn't counted: it starts from where the
   hint before ended, often a scene room with no doors, so a gap there is a guess, shown only as a note */
var PROB={};
function problems(k){if(PROB[k])return PROB[k];var P=pages(k),o=[];P.forEach(function(p,i){if(i&&wayTo(k,i).gap)o.push(i)});return PROB[k]=o}
/* where the line in room f heads for page i (the app's routeTo for the page last read): the page's spot nearest the party in its own
   room; with no spot there, on to the page after it; else the door toward its room. next: the page it heads for when that isn't page i */
function lineTarget(k,i,f,p){var P=pages(k);if(!P.length)return null;var pg=Math.min(i,P.length-1),hr=P[pg],to=hr[0],pt=partHere(f,p),q1=pg;
 if(to===f&&!hr[1].length){q1=pg+1;while(q1<P.length&&P[q1][0]===f&&!P[q1][1].length)q1++;if(q1>=P.length)return null;hr=P[q1];to=hr[0]}
 var next=q1!==pg?q1:null,SP=hr[1];
 function near(L,door){var b=null,bd=1e18;L.forEach(function(q){var d=Math.hypot(q[0]-p.x,q[1]-p.z);if(d<bd){bd=d;b=q}});if(!b)return null;var o=partOf(f,b[0],b[1],door?b[2]:null);return {x:b[0],z:b[1],y:door&&b[3]!=null?b[3]:null,lay:o&&o[5],kind:door?'door':'spot',dest:door?b[2]:null,next:next}}
 if(to===f){var S1=SP.filter(function(q){return spotIn(f,q,pt)});if(S1.length)return near(S1,false)}
 var hop=to<0?null:routeBest(f,function(r,j){return r===to&&(!SP.length||SP.some(function(q){return spotIn(r,q,j)}))},pt);if(hop==null)hop=routeOut(f,[to],pt);if(hop==null)return null;
 return near(waysOf(f).filter(function(e){return e[0]!=null&&doorStep(f,e)===hop&&doorIn(f,e,pt)}),true)}   /* y: the door's height when exits.js has one (the 3D line ends there) */
function wayOf(k,f){var w=cur(k).way;return (w&&w[f])||[]}
function hasWay(k){var w=cur(k).way;return Object.keys(w||{}).some(function(r){return w[r]&&w[r].length})}

/* ---------- the disc and its rooms ---------- */
var RC={},RCO=[];
function roomMesh(f){var rc=RC[f];return rc&&rc.m||null}
function loadRoom(f){if(f==null||f<0||!S.disc||RC[f])return;var rc=RC[f]={busy:true};RCO.push(f);while(RCO.length>16){var o=RCO.shift();if(o!==S.view)delete RC[o]}
 S.disc.file(606+2*f).then(function(h){rc.busy=false;if(!h){rc.none=true;draw();return}
  var mb=XB.mapBytes(h,f),m=mb?parseMap(mb):null;rc.m=m;rc.mb=mb;if(m)prepMesh(m);else rc.none=true;
  if(S.view===f){if(!S.party[f]||S.party[f].guess)S.party[f]=arrival(f,S.from,S.part);fitView(f,true);draw();sideChecks()}
  if(PLAN[f]&&S.pic)setTimeout(function(){picFor(f)},30)}).catch(function(e){rc.busy=false;rc.err=String(e&&e.message||e);draw()})}
function picFor(f){var rc=RC[f];if(!rc||rc.pic||rc.pic===false||rc.picBusy||!rc.mb||!S.disc||!PLAN[f])return;rc.picBusy=true;if(S.view===f)draw();
 XB.roomPicture(S.disc,f,PLAN[f],rc.mb).then(function(px){rc.picBusy=false;if(!px){rc.pic=false;draw();return}var c=document.createElement('canvas');c.width=c.height=512;
  c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(px.buffer,px.byteOffset,512*512*4),512,512),0,0);rc.pic=c;if(S.view===f)draw()})
  .catch(function(){rc.picBusy=false;rc.pic=false;draw()})}
/* walkable vertices (not blocked: tone 2) and their bounds, for fitting the view */
function prepMesh(m){m.wk=new Uint8Array(m.nv);var any=0,i;for(i=0;i<m.nt;i++)if((m.fl[i]&3)!==2){m.wk[m.tr[i*3]]=m.wk[m.tr[i*3+1]]=m.wk[m.tr[i*3+2]]=1;any=1}if(!any)m.wk.fill(1);
 var x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(i=0;i<m.nv;i++)if(m.wk[i]){x0=Math.min(x0,m.vx[i]);x1=Math.max(x1,m.vx[i]);z0=Math.min(z0,m.vz[i]);z1=Math.max(z1,m.vz[i])}m.box=[x0,x1,z0,z1]}
function onFloor(m,x,z){for(var i=0;i<m.nt;i++){if((m.fl[i]&3)===2)continue;var a=m.tr[i*3],b=m.tr[i*3+1],c=m.tr[i*3+2],ax=m.vx[a],az=m.vz[a],bx=m.vx[b],bz=m.vz[b],qx=m.vx[c],qz=m.vz[c],d=(bz-qz)*(ax-qx)+(qx-bx)*(az-qz);if(!d)continue;
 var A=((bz-qz)*(x-qx)+(qx-bx)*(z-qz))/d,B=((qz-az)*(x-qx)+(ax-qx)*(z-qz))/d;if(A>=-0.02&&B>=-0.02&&1-A-B>=-0.02)return true}return false}
function openDisc(file){if(!file)return;$('discNote').textContent='Reading '+file.name+'...';
 var reader=function(o,n){return file.slice(o,o+n).arrayBuffer().then(function(b){return new Uint8Array(b)})};
 XB.EXITS=EXITS;XB.MAPFIX=window.MAPFIX;
 return XB.open(reader,file.size).then(function(d){S.disc=d;RC={};RCO=[];if(window.M3)M3.reset();$('discNote').textContent='Disc: '+file.name;toast('Disc open. The rooms are drawn from it here in this browser.');enterView(S.view,true)})
  .catch(function(e){S.disc=null;$('discNote').textContent='No disc open';toast(String(e&&e.message||e),true)})}

/* ---------- the view: which room, where the party is ---------- */
/* the green spot of the page before the one shown (or of the last page of the hint before) when that is in room f too, else null */
function spotBefore(f){var k=S.k,i,P;if(k==null)return null;for(P=pages(k),i=Math.min(S.pg,P.length-1);;){if(--i<0){k=prevKey(k);P=k?pages(k):[];i=P.length-1;if(i<0)return null}if(P[i][0]!==f)return null;if(P[i][1].length)return P[i][1][0]}}
/* the walk layer of door or spot q (to: the room it leads to, null for a spot), where mapfix.js has it, else null */
function layAt(f,q,to){var o=partOf(f,q[0],q[1],to);return o&&o[5]!=null?o[5]:null}
/* the walkable place nearest to (x, z) in room f, whose floor is m: [x, z, how far off]; big: on its biggest piece of floor with a door only */
function floorNear(m,f,x,z,big){var G=floor2(m,f),A={},D={},w=null,b=null,i,q;
 if(big){(EXITS[f]||[]).forEach(function(e){if(e[0]!=null&&(q=pick2(m,G,e[0],e[1],null,null,130))!=null)D[G.co[q]]=1});for(i=0;i<m.nt;i++)if(G.ok[i]){var u=m.tr[i*3],v=m.tr[i*3+1],h=m.tr[i*3+2];A[G.co[i]]=(A[G.co[i]]||0)+Math.abs((m.vx[v]-m.vx[u])*(m.vz[h]-m.vz[u])-(m.vx[h]-m.vx[u])*(m.vz[v]-m.vz[u]))}for(i in A)if(w==null||(D[i]||0)>(D[w]||0)||D[i]===D[w]&&A[i]>A[w])w=+i}
 for(i=0;i<m.nt;i++){if(!G.ok[i]||w!=null&&G.co[i]!==w)continue;if(inTri2(m,i,x,z))return [x,z,0];q=triNear2(m,i,x,z);if(!b||q[2]<b[2])b=[q[0]+(G.cx[i]-q[0])/9,q[1]+(G.cz[i]-q[1])/9,q[2]]}return b||[x,z,1e9]}
/* the party's place in room f coming in from room fr: the game's arrival spot, else the door back (an arrival spot with no floor by it is a
   scene's). In the room the way starts in: the green spot of the page before. Else near the room's middle (a guess) */
function arrival(f,fr,k){var m=roomMesh(f),q=fr==null||fr===f?spotBefore(f):null,d,B=(EXITS[f]||[]).filter(function(e){return e[2]===fr&&e[0]!=null}),I=k==null?[]:B.filter(function(e){return doorIn(f,e,k)});if(q)return {x:q[0],z:q[1],lay:layAt(f,q,null)};
 q=(ARR[f]&&fr!=null&&ARR[f][fr]||[]).filter(function(a){return (!I.length||I.length===B.length||I.some(function(e){return Math.hypot(e[0]-a[0],e[1]-a[1])<250}))&&(!m||floorNear(m,f,a[0],a[1])[2]<130)})[0]||(I.length?I:B)[0];
 if(q){d=B.filter(function(e){return Math.hypot(e[0]-q[0],e[1]-q[1])<250}).map(function(e){return layAt(f,e,fr)});return {x:q[0],z:q[1],guess:!m,lay:d.length&&d.every(function(v){return v===d[0]})?d[0]:null}}
 if(m&&m.box){q=floorNear(m,f,(m.box[0]+m.box[1])/2,(m.box[2]+m.box[3])/2,true);return {x:Math.round(q[0]),z:Math.round(q[1]),guess:false}}
 if(PLAN[f])return {x:Math.round(PLAN[f][0]),z:Math.round(PLAN[f][1]),guess:true};return {x:0,z:0,guess:true}}
function curChain(){if(S.k==null)return {rooms:[],gap:false};var P=pages(S.k);if(!P.length)return {rooms:[],gap:false};var i=Math.min(S.pg,P.length-1);return wayTo(S.k,i)}
function enterView(f,keepParty,ix){S.view=f;S.sel=null;closePop();if(f!=null&&f>=0){var c=curChain(),ch=c.rooms;if(ix==null||ch[ix]!==f)ix=ch.indexOf(f);if(ix>0)S.from=ch[ix-1];else if(ix===0&&ch.length>1)S.from=f;S.ix=ix;S.part=ix>0?c.parts[ix]:null;
  if(!keepParty||!S.party[f])S.party[f]=arrival(f,S.from,S.part);loadRoom(f)}
 fitView(f,false);refreshRoute();draw();sidePages();sideStory();sideChecks()}

/* ---------- the 3D view: Link's own map3d.js (inlined by mk.js, with map3d_editor.js for picking) ----------
   map3d.js reads a room's files through HOST.room3d, which here hands it the open disc's file (a promise of bytes, which b64u8 passes on
   as it is), and asks for a redraw through window.drawMap. Its canvas sits under the map canvas, which draws the icons over it, placed
   with M3.project as the app places its own. */
window.HOST=window.HOST||{};HOST.room3dReady=function(){return !!S.disc};HOST.room3d=function(i){return S.disc?S.disc.file(i):''};
window.b64u8=function(s){return s};window.drawMap=function(){draw()};
var C3=null;
function m3ok(){return !!(window.M3&&window.THREE&&S.disc)}
function on3(f){return !!(S.d3&&f!=null&&f>=0&&m3ok()&&M3.ready&&M3.room===f&&!M3.err)}
/* the way the 3D camera looks for each quarter turn (Turn), so the 3D view starts the way the flat map is turned: z up the screen */
var FW=[[0,1],[-1,0],[0,-1],[1,0]];
/* the party's height in 3D: its own when it was put down in 3D, else that of its walk layer when that is known, else the floor under
   it nearest the height of a door within 400 units that has one in exits.js (the party comes in by a door), else its lowest floor */
function partyY(f,p){if(p.y!=null)return M3.yAt(p.x,p.z,p.y);if(p.lay!=null){var yl=M3.yLay(p.lay,p.x,p.z);if(yl!=null)return yl}var ref=null,bd=400;(EXITS[f]||[]).forEach(function(e){if(e[0]==null||e[3]==null)return;var d=Math.hypot(e[0]-p.x,e[1]-p.z);if(d<bd){bd=d;ref=e[3]}});
 if(ref!=null)return M3.yAt(p.x,p.z,ref);var fl=M3.floors(p.x,p.z);return fl.length?fl[fl.length-1]:0}
function py3(f){var p=S.party[f];return p?partyY(f,p):0}
/* what the 3D camera looks at: moved by right-drag, else the middle of the room's walkable floor */
function target3(f){var t=S.t3[f];if(t)return t;var m=roomMesh(f);if(m&&m.box)return {x:(m.box[0]+m.box[1])/2,z:(m.box[2]+m.box[3])/2};var p=S.party[f];return p?{x:p.x,z:p.z}:{x:0,z:0}}
/* move what the camera looks at so the floor under it follows the pointer by (dx, dy) canvas pixels */
function pan3(dx,dy){var f=S.view,PY=py3(f),t=target3(f),y=M3.yAt(t.x,t.z,PY),a=M3.project(t.x,y,t.z,CW,CH),bx=M3.project(t.x+100,y,t.z,CW,CH),bz=M3.project(t.x,y,t.z+100,CW,CH);
 var ux=bx[0]-a[0],uy=bx[1]-a[1],vx=bz[0]-a[0],vy=bz[1]-a[1],det=ux*vy-vx*uy;if(Math.abs(det)<1e-6)return;
 S.t3[f]={x:t.x+(-dx*vy+vx*dy)/det*100,z:t.z+(dx*uy-ux*dy)/det*100}}
function set3d(on){S.d3=!!on;store('xghe.3d',S.d3?'1':'0');$('b3d').classList.toggle('on',S.d3);if(S.d3&&!S.disc)toast('Open your disc to see the rooms in 3D.');draw()}
/* the place under canvas pixel (X, Y): [x, z, y], y only in 3D (null on the flat map); null where the 3D view has no floor or level there */
function pickXY(X,Y){var f=S.view;if(on3(f)){var w=M3.pick(X,Y,CW,CH,py3(f));return w?[w.x,w.z,w.y]:null}var w2=S2W(X,Y);return [w2[0],w2[1],null]}

/* ---------- map drawing ---------- */
var cv=$('cv'),g=cv.getContext('2d'),DPR=1,CW=1,CH=1,LINE=null,DOORS=[],PTS=[];
function rotUV(u,v,r){switch(r&3){case 0:return [u,v];case 1:return [-v,u];case 2:return [-u,-v];default:return [v,-u]}}
function rotOf(f){return S.rot[f]|0}
function vtOf(f){return S.vt[f]||(S.vt[f]={cx:0,cz:0,sc:0.1})}
/* world x right, world z up the screen (the app's map with no camera turn), turned in quarters by Turn */
function W2S(x,z){var t=vtOf(S.view),a=rotUV(x-t.cx,-(z-t.cz),rotOf(S.view));return [CW/2+a[0]*t.sc,CH/2+a[1]*t.sc]}
function S2W(X,Y){var t=vtOf(S.view),a=rotUV((X-CW/2)/t.sc,(Y-CH/2)/t.sc,(4-rotOf(S.view))&3);return [t.cx+a[0],t.cz-a[1]]}
function fitView(f,force){if(f==null||f<0)return;var t=S.vt[f];if(t&&!force)return;var m=roomMesh(f),x0,x1,z0,z1;
 if(m&&m.box){x0=m.box[0];x1=m.box[1];z0=m.box[2];z1=m.box[3]}
 else{var P=[];(EXITS[f]||[]).forEach(function(e){if(e[0]!=null)P.push([e[0],e[1]])});if(S.k!=null){pages(S.k).forEach(function(p){if(p[0]===f)p[1].forEach(function(q){P.push(q)})});wayOf(S.k,f).forEach(function(q){P.push(q)})}
  if(S.party[f])P.push([S.party[f].x,S.party[f].z]);if(PLAN[f]){var pm=PLAN[f];P.push([pm[0]-pm[2]/4,pm[1]-pm[2]/4],[pm[0]+pm[2]/4,pm[1]+pm[2]/4])}if(!P.length)P.push([-400,-400],[400,400]);
  x0=Math.min.apply(0,P.map(function(q){return q[0]}))-150;x1=Math.max.apply(0,P.map(function(q){return q[0]}))+150;z0=Math.min.apply(0,P.map(function(q){return q[1]}))-150;z1=Math.max.apply(0,P.map(function(q){return q[1]}))+150}
 var w=Math.max(x1-x0,1),h=Math.max(z1-z0,1),r=rotOf(f)&1,pad=46*DPR,sc=Math.min((CW-2*pad)/(r?h:w),(CH-2*pad)/(r?w:h));
 S.vt[f]={cx:(x0+x1)/2,cz:(z0+z1)/2,sc:Math.max(sc,0.004)}}
function resize(){var st=$('stage');DPR=window.devicePixelRatio||1;var w=Math.max(1,Math.round(st.clientWidth*DPR)),h=Math.max(1,Math.round(st.clientHeight*DPR));
 if(w!==CW||h!==CH){var t=S.view!=null&&S.vt[S.view];if(t&&CW>1)t.sc*=Math.min(w/CW,h/CH);CW=w;CH=h;cv.width=CW;cv.height=CH}draw()}
window.addEventListener('resize',resize);
function msg(h){var el=$('msg');if(!h){el.hidden=true;return}el.innerHTML=h;el.hidden=false}
var ALL=function(){return true};
/* the line as Link draws it in the room on the map: route2d to the target, or through the waypoints (routeVia) */
function computeLine(){LINE=null;var f=S.view;if(S.k==null||f==null||f<0)return null;var p=S.party[f];if(!p)return null;
 var P=pages(S.k),hr=P[Math.min(S.pg,P.length-1)],tg=lineTarget(S.k,S.pg,f,p),W=wayOf(S.k,f),m=roomMesh(f),pts=null,why='',straight=[];
 if(W.length){var ch=wayChain(W,p,tg);if(m){pts=routeVia(m,f,15,ALL,p,ch);var at=p;ch.forEach(function(q,i){if(!route2d(m,f,15,ALL,at,{x:q[0],z:q[1]},i?null:undefined))straight.push(i);at={x:q[0],z:q[1]}})}else pts=[[p.x,p.z]].concat(ch)}
 else if(tg){if(m){pts=route2d(m,f,15,ALL,p,tg);if(!pts)why='The floor route from the party to the '+(tg.kind==='spot'?'green spot':'door')+' can\'t be found, so Link draws no line here. Add waypoints (W).'}else pts=[[p.x,p.z],[tg.x,tg.z]]}
 else why=!hr?'This hint has no pages.':hr[0]===f?(S.pg<P.length-1&&!hr[1].length?'This page has no green spot, and no door in this room leads toward the page after it, so Link draws no line. Add a spot (S) or a door.':hr[1].length?'The green spot is in a part of this room the party can\'t get to from here, so Link draws no line.':'This page has no green spot, so Link draws no line in its own room. Add one (S).'):'No door in this room leads toward '+roomLabel(hr[0])+', so Link draws no line. Add waypoints (W) to point the way.';
 LINE={pts:pts,tg:tg,ok:!!(pts&&pts.length>1),why:why,straight:straight,ways:W.length,mesh:!!m};return LINE}
function draw(){g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,CW,CH);DOORS=[];PTS=[];var f=S.view,ls=$('lstate');ls.textContent='';ls.className='lstate';
 if(C3&&!(S.d3&&S.k!=null&&f!=null&&f>=0&&m3ok()))C3.style.display='none';
 if(S.k==null){msg('<h2>Pick a hint</h2>Choose a hint on the left to see its pages and its line.');LINE=null;return}
 if(f==null){msg('<h2>No pages</h2>This hint points to no room yet. Add a page on the right.');LINE=null;return}
 if(f<0){msg('<h2>World map page</h2>On a world map page Link points to the way out of the room the party is in. Click a room in the bar above to see the line there.');LINE=null;return}
 var rc=RC[f],m=rc&&rc.m,t=vtOf(f),r=rotOf(f),i,d3=false,note3='',PY=0;
 msg(S.disc&&rc&&rc.busy?'Reading the room from the disc...':S.disc&&rc&&rc.none?'This room has no walkable map on the disc.':'');
 /* 3D: the room is built in the background (the flat map shows till then), then drawn round what the camera looks at */
 if(S.d3){if(!m3ok())note3=S.disc?'3D needs WebGL, which this browser hasn\'t got':'Open your disc to see the room in 3D';
  else{C3=M3.canvas($('stage'));M3.load(f,C3);d3=on3(f);C3.style.display=d3?'block':'none';if(!d3)note3=M3.err?'3D: '+M3.err:'Building the room in 3D...'}}
 var L=computeLine(),tgD=L&&L.tg&&L.tg.kind==='door'?L.tg:null;
 if(d3){var p0=S.party[f],T3=target3(f);PY=py3(f);M3.follow(f);M3.firstPerson(false);
  /* the line as the app sets it in 3D (index.html drawMap): to the target, through the hint's waypoints in this room */
  var tg3=p0?lineTarget(S.k,S.pg,f,p0):null,W3=wayOf(S.k,f),ch3=p0&&W3.length?wayChain(W3,p0,tg3):null;if(ch3&&!ch3.length)ch3=null;
  if(!p0||(!tg3&&!ch3))M3.routeWarm();else{var l3=ch3&&ch3[ch3.length-1];M3.setRoute({x:p0.x,y:PY,z:p0.z},ch3?{x:l3[0],z:l3[1],y:tg3?tg3.y:null}:tg3,ch3?ch3.slice(0,-1):null,function(){return m&&tg3&&!ch3?route2d(m,f,15,ALL,p0,tg3):null})}
  M3.draw(CW,CH,{x:T3.x,y:M3.yAt(T3.x,T3.z,PY),z:T3.z},FW[r])}
 /* where a point goes on the canvas: the flat map, or in 3D on its own height (y) or the floor under it nearest the party's height;
    null behind the camera. A point whose floor is more than Fei's height above the party (the app leaves those out) is still drawn
    here, faded (.up), so it can be edited */
 function PJ(x,z,y){if(!d3)return W2S(x,z);var up=false;if(y==null){y=M3.yAt(x,z,PY);up=M3.above(y,PY)}var q=M3.project(x,y,z,CW,CH);if(!q[2])return null;q.up=up;return q}
 if(d3&&m){/* the map's own outline, each edge on its triangle's walk layer, as the app draws it over the 3D room */
  var OY={},oy=function(v,l){var k=v+'/'+l;if(k in OY)return OY[k];var y=M3.yLayer(m.vx[v],m.vz[v],l,PY),q=M3.above(y,PY)?null:M3.project(m.vx[v],y,m.vz[v],CW,CH);return OY[k]=q&&q[2]?q:null};
  g.beginPath();for(i=0;i<m.nt;i++){var e3=(m.fl[i]>>2)&7;if(!e3)continue;var ly=(m.fl[i]>>5)&3;for(var k3=0;k3<3;k3++)if(e3>>k3&1){var A3=oy(m.tr[i*3+k3],ly),B3=oy(m.tr[i*3+(k3+1)%3],ly);if(A3&&B3){g.moveTo(A3[0],A3[1]);g.lineTo(B3[0],B3[1])}}}
  g.strokeStyle='rgba(239,224,176,.75)';g.lineWidth=Math.max(1,DPR);g.stroke()}
 else if(!d3&&S.pic&&rc&&rc.pic&&PLAN[f]){var pm=PLAN[f],ps=pm[2]/512,o=W2S(pm[0]-pm[2]/2,pm[1]-pm[2]/2),ei=rotUV(ps,0,r),ej=rotUV(0,-ps,r);
  g.save();g.setTransform(ei[0]*t.sc,ei[1]*t.sc,ej[0]*t.sc,ej[1]*t.sc,o[0],o[1]);g.drawImage(rc.pic,0,0);g.restore()}
 if(m&&!d3){var sx=new Float32Array(m.nv),sy=new Float32Array(m.nv);for(i=0;i<m.nv;i++){var q=W2S(m.vx[i],m.vz[i]);sx[i]=q[0];sy[i]=q[1]}
  if(!(S.pic&&rc.pic)){var tones=['#8c7352','#635a39','#312918'];for(var tn=2;tn>=0;tn--){g.beginPath();for(i=0;i<m.nt;i++){if((m.fl[i]&3)!==tn)continue;var a=m.tr[i*3],b=m.tr[i*3+1],c=m.tr[i*3+2];g.moveTo(sx[a],sy[a]);g.lineTo(sx[b],sy[b]);g.lineTo(sx[c],sy[c]);g.closePath()}g.fillStyle=tones[tn];g.fill();g.strokeStyle=tones[tn];g.lineWidth=1;g.stroke()}}
  g.beginPath();for(i=0;i<m.nt;i++){var e=(m.fl[i]>>2)&7;if(!e)continue;for(var k2=0;k2<3;k2++)if(e>>k2&1){var u=m.tr[i*3+k2],v=m.tr[i*3+(k2+1)%3];g.moveTo(sx[u],sy[u]);g.lineTo(sx[v],sy[v])}}
  g.strokeStyle='rgba(239,224,176,.85)';g.lineWidth=Math.max(1,DPR);g.stroke()}
 else if(!d3){/* no floor: a faint 200-unit grid so the points have a ground */g.strokeStyle='rgba(38,48,64,.7)';g.lineWidth=1;var st=200*t.sc;if(st>8){var o0=W2S(0,0);for(var gx=((o0[0]%st)+st)%st;gx<CW;gx+=st){g.beginPath();g.moveTo(gx,0);g.lineTo(gx,CH);g.stroke()}for(var gy=((o0[1]%st)+st)%st;gy<CH;gy+=st){g.beginPath();g.moveTo(0,gy);g.lineTo(CW,gy);g.stroke()}}}
 /* doors (one icon for exits within 40 units, as the app joins them); the one the line heads for in yellow, a shut one red inside.
    In 3D a door stands on its walk layer when mapfix.js has it, else at its own height when exits.js has one (as in the app) */
 var ds=7*DPR,seen=[];(EXITS[f]||[]).forEach(function(e){if(e[0]==null)return;var sp=null;for(var j=0;j<seen.length;j++)if(Math.abs(seen[j].x-e[0])<40&&Math.abs(seen[j].z-e[1])<40){sp=seen[j];break}if(!sp){sp={x:e[0],z:e[1],y:null,to:[]};seen.push(sp)}if(sp.y==null){var yd=d3?layAt(f,e,e[2]):null;if(yd!=null)yd=M3.yLay(yd,e[0],e[1]);sp.y=yd!=null?yd:e[3]!=null?e[3]:null}if(sp.to.indexOf(e[2])<0)sp.to.push(e[2])});
 g.font=(11*DPR)+'px "IBM Plex Sans",sans-serif';g.textAlign='center';
 seen.forEach(function(d){var q=PJ(d.x,d.z,d.y);if(!q)return;var hot=tgD&&Math.abs(tgD.x-d.x)<40&&Math.abs(tgD.z-d.z)<40,shut=d.to.every(function(t2){return doorState(f,t2,[d.x,d.z])==='shut'});
  g.globalAlpha=q.up?0.5:1;g.fillStyle='#100808';g.fillRect(q[0]-ds-DPR,q[1]-ds*1.3-DPR,2*ds+2*DPR,2.6*ds+2*DPR);g.fillStyle=hot?'#ffd23c':'#e8d8a8';g.fillRect(q[0]-ds,q[1]-ds*1.3,2*ds,2.6*ds);
  g.fillStyle=shut?'#c8674f':'#8c7352';g.fillRect(q[0]-ds+2*DPR,q[1]-ds*1.3+2*DPR,2*ds-4*DPR,2.6*ds-4*DPR);
  if(S.labels){var lb=d.to.map(function(t2){return t2<0?'World map':roomName(t2)}).join(' / '),tw=g.measureText(lb).width+8*DPR;g.fillStyle='rgba(14,17,22,.85)';g.fillRect(q[0]-tw/2,q[1]-ds*1.3-17*DPR,tw,14*DPR);g.fillStyle=hot?'#ffd23c':'#d9dee6';g.fillText(lb,q[0],q[1]-ds*1.3-6*DPR)}
  g.globalAlpha=1;DOORS.push({x:d.x,z:d.z,sx:q[0],sy:q[1],to:d.to})});
 /* the line, in the app's colours (in 3D map3d.js lays it on the floor itself) */
 if(!d3&&L&&L.pts&&L.pts.length>1){g.beginPath();L.pts.forEach(function(q,j){var s=W2S(q[0],q[1]);if(j)g.lineTo(s[0],s[1]);else g.moveTo(s[0],s[1])});g.lineJoin='round';g.lineCap='round';
  g.strokeStyle='rgba(16,8,8,.6)';g.lineWidth=6*DPR;g.stroke();g.strokeStyle=L.mesh?'rgba(85,255,102,.9)':'rgba(85,255,102,.5)';g.lineWidth=3*DPR;if(!L.mesh)g.setLineDash([8*DPR,6*DPR]);g.stroke();g.setLineDash([]);
  var le=W2S(L.pts[L.pts.length-1][0],L.pts[L.pts.length-1][1]);g.beginPath();g.arc(le[0],le[1],3*DPR,0,6.2832);g.fillStyle='#5f5';g.fill()}
 /* green spots: this page's bright, other pages' in this room dim */
 var P=pages(S.k);P.forEach(function(p,pi){if(p[0]!==f)return;p[1].forEach(function(q,si){var s=PJ(q[0],q[1]);if(!s)return;var me=pi===S.pg,sel=S.sel&&S.sel.t==='spot'&&S.sel.pg===pi&&S.sel.i===si;
  g.globalAlpha=(me?1:0.45)*(s.up?0.55:1);g.beginPath();g.arc(s[0],s[1],7*DPR,0,6.2832);g.strokeStyle=sel?'#ffd23c':'#ffffff';g.lineWidth=3.5*DPR;g.stroke();g.strokeStyle='#5f5';g.lineWidth=2*DPR;g.stroke();
  g.beginPath();g.arc(s[0],s[1],2.4*DPR,0,6.2832);g.fillStyle='#5f5';g.fill();
  g.font='600 '+(10*DPR)+'px "IBM Plex Mono",monospace';g.textAlign='left';g.fillStyle=me?'#bfffc4':'#9fb3a0';g.fillText('page '+(pi+1)+(p[1].length>1?String.fromCharCode(97+si):''),s[0]+10*DPR,s[1]+4*DPR);g.globalAlpha=1;
  PTS.push({t:'spot',pg:pi,i:si,sx:s[0],sy:s[1]})})});
 /* waypoints: numbered diamonds joined in order */
 var W=wayOf(S.k,f);if(W.length>1){g.beginPath();var pw=null;W.forEach(function(q){var s=PJ(q[0],q[1]);if(s&&pw)g.lineTo(s[0],s[1]);else if(s)g.moveTo(s[0],s[1]);pw=s});g.setLineDash([4*DPR,4*DPR]);g.strokeStyle='rgba(241,224,90,.55)';g.lineWidth=1.5*DPR;g.stroke();g.setLineDash([])}
 W.forEach(function(q,j){var s=PJ(q[0],q[1]);if(!s)return;var r2=7*DPR,sel=S.sel&&S.sel.t==='way'&&S.sel.i===j;g.globalAlpha=s.up?0.55:1;g.beginPath();g.moveTo(s[0],s[1]-r2);g.lineTo(s[0]+r2,s[1]);g.lineTo(s[0],s[1]+r2);g.lineTo(s[0]-r2,s[1]);g.closePath();
  g.fillStyle=sel?'#ffffff':'#f1e05a';g.fill();g.strokeStyle='#100808';g.lineWidth=1.5*DPR;g.stroke();g.fillStyle='#100808';g.font='700 '+(9*DPR)+'px "IBM Plex Mono",monospace';g.textAlign='center';g.fillText(String(j+1),s[0],s[1]+3*DPR);g.globalAlpha=1;
  PTS.push({t:'way',i:j,sx:s[0],sy:s[1]})});
 /* the party */
 var pp=S.party[f],s2=pp?PJ(pp.x,pp.z,d3?PY:null):null;if(s2){g.beginPath();g.arc(s2[0],s2[1],7*DPR,0,6.2832);g.fillStyle='#ff9a3c';g.fill();g.strokeStyle='#100808';g.lineWidth=2*DPR;g.stroke();
  g.fillStyle='#100808';g.font='700 '+(9*DPR)+'px "IBM Plex Mono",monospace';g.textAlign='center';g.fillText('P',s2[0],s2[1]+3*DPR);PTS.push({t:'party',sx:s2[0],sy:s2[1]})}
 /* what the line does */
 var toWhat=L?'to the '+(L.tg?(L.tg.kind==='spot'?'green spot':(L.tg.dest===f?'way on in this room (a lift or a jump)':'door to '+(L.tg.dest<0?'the world map':roomName(L.tg.dest)))+(L.tg.next!=null?', toward page '+(L.tg.next+1):'')):'last waypoint')+(L.ways?' through '+L.ways+' waypoint'+(L.ways>1?'s':''):''):'';
 /* in 3D the line is the app's 3D one (map3d.js's own floor route), which can differ from the flat map's */
 if(L&&d3){if(!M3.routeReady()){ls.textContent='3D line: working out the floor...'}else if(M3.routeOn()){ls.textContent='3D line: '+toWhat;ls.className='lstate good'}else{ls.textContent='No line in 3D'+(L.why?': '+L.why:'');ls.className='lstate bad'}}
 else if(L){if(L.ok){ls.textContent=(L.mesh?'Line: ':'Line (straight: open the disc for the floor route): ')+toWhat+(L.straight.length?' · '+L.straight.length+' leg'+(L.straight.length>1?'s':'')+' straight (no floor route)':'');ls.className='lstate good'}
  else{ls.textContent=L.why||'No line';ls.className='lstate bad'}}
 $('busy').textContent=note3||(rc&&rc.picBusy&&!d3?'Drawing the room picture...':!S.disc?'Open your disc to see the room and its floor':'')}

/* ---------- map input ---------- */
var drag=null;
function hit(X,Y){var b=null,bd=12*DPR;for(var i=PTS.length-1;i>=0;i--){var p=PTS[i],d=Math.hypot(p.sx-X,p.sy-Y);if(d<bd){bd=d;b=p}}return b}
function hitDoor(X,Y){for(var i=0;i<DOORS.length;i++)if(Math.abs(DOORS[i].sx-X)<10*DPR&&Math.abs(DOORS[i].sy-Y)<13*DPR)return DOORS[i];return null}
function evXY(e){var r=cv.getBoundingClientRect();return [(e.clientX-r.left)*DPR,(e.clientY-r.top)*DPR]}
/* In 3D a drag on empty ground turns the view (right-drag or Shift+drag moves it) and the wheel zooms; points and clicks land on the
   floor under the pointer (pickXY) */
cv.addEventListener('pointerdown',function(e){if(S.view==null||S.view<0||S.k==null)return;closePop();var xy=evXY(e),h=hit(xy[0],xy[1]),d3=on3(S.view);
 if(e.button===2){if(h&&h.t!=='party'){S.sel={t:h.t,pg:h.pg,i:h.i};delPicked();return}if(!d3)return;h=null}
 else if(e.button!==0)return;try{cv.setPointerCapture(e.pointerId)}catch(err){}
 drag={x0:xy[0],y0:xy[1],lx:xy[0],ly:xy[1],h:h,moved:false,door:h||e.button===2?null:hitDoor(xy[0],xy[1]),vt:clone(vtOf(S.view)),d3:d3,pan:e.button===2||e.shiftKey,right:e.button===2};
 if(h){S.sel=h.t==='party'?null:{t:h.t,pg:h.pg,i:h.i};draw()}});
cv.addEventListener('pointermove',function(e){var xy=evXY(e);if(S.view!=null&&S.view>=0&&!(drag&&drag.d3&&!drag.h)){var w=pickXY(xy[0],xy[1]),m=roomMesh(S.view);
  $('xz').textContent=w?'x '+Math.round(w[0])+', z '+Math.round(w[1])+(w[2]!=null?', y '+Math.round(w[2]):'')+(m?(onFloor(m,w[0],w[1])?' · floor':' · off the floor'):''):''}
 if(!drag)return;var dx=xy[0]-drag.x0,dy=xy[1]-drag.y0;if(!drag.moved&&Math.hypot(dx,dy)<4*DPR)return;
 if(!drag.moved&&drag.h&&drag.h.t!=='party')UNDO.push({k:S.k,before:ED.steps[S.k]?clone(ED.steps[S.k]):null}),REDO=[];
 drag.moved=true;var sx=xy[0]-drag.lx,sy=xy[1]-drag.ly;drag.lx=xy[0];drag.ly=xy[1];
 if(drag.h){var w2=pickXY(xy[0],xy[1]);if(!w2)return;var X=Math.round(w2[0]),Z=Math.round(w2[1]);
  if(drag.h.t==='party'){S.party[S.view]=w2[2]!=null?{x:X,z:Z,y:Math.round(w2[2]),man:1}:{x:X,z:Z,man:1};draw();return}moveRaw(drag.h,X,Z);return}
 if(drag.d3){if(!on3(S.view))return;if(drag.pan)pan3(sx,sy);else M3.orbit(sx/DPR,sy/DPR);draw();return}
 var t=vtOf(S.view),a=rotUV(dx/t.sc,dy/t.sc,(4-rotOf(S.view))&3);t.cx=drag.vt.cx-a[0];t.cz=drag.vt.cz+a[1];draw()});
cv.addEventListener('pointerup',function(e){if(!drag)return;var d=drag;drag=null;var xy=evXY(e);
 if(d.moved){if(d.h&&d.h.t!=='party'){PROB={};save();undoBtns();quietRefresh();sidePages()}else if(d.h)sideChecks();return}
 if(d.h||d.right)return;if(d.door){doorPop(d.door,xy);return}
 var w=pickXY(xy[0],xy[1]);if(!w){toast('No floor there in this view.',true);return}toolClick(Math.round(w[0]),Math.round(w[1]),w[2]==null?null:Math.round(w[2]))});
cv.addEventListener('contextmenu',function(e){e.preventDefault()});
cv.addEventListener('dblclick',function(e){var xy=evXY(e),d=hitDoor(xy[0],xy[1]);if(d&&d.to.length)goThrough(d.to[0])});
cv.addEventListener('wheel',function(e){if(S.view==null||S.view<0)return;e.preventDefault();if(on3(S.view)){M3.zoom(Math.exp(e.deltaY*0.0015));draw();return}var xy=evXY(e),w=S2W(xy[0],xy[1]),t=vtOf(S.view);t.sc=Math.max(0.003,Math.min(20,t.sc*Math.exp(-e.deltaY*0.0015)));
 var w2=S2W(xy[0],xy[1]);t.cx+=w[0]-w2[0];t.cz+=w[1]-w2[1];draw()},{passive:false});
cv.addEventListener('pointerleave',function(){if(!drag)$('xz').textContent=''});
/* a dragged point moves in the edits straight away (its undo step was taken when the drag began) */
function moveRaw(h,X,Z){var k=S.k,c=cur(k);
 if(h.t==='spot'){var p=c.path[h.pg];if(!p||!p[1][h.i])return;p[1][h.i]=[X,Z];setState(k,c,true)}
 else if(h.t==='way'){var W=(c.way[S.view]||[]).slice();if(!W[h.i])return;W[h.i]=[X,Z];c.way[S.view]=W;setState(k,c,false)}
 draw()}
function toolClick(X,Z,Y){var f=S.view,k=S.k;
 if(S.tool==='party'){S.party[f]=Y!=null?{x:X,z:Z,y:Y,man:1}:{x:X,z:Z,man:1};draw();sideChecks();return}   /* y: put down in 3D, on that floor */
 if(S.tool==='spot'){var P=pages(k),i=Math.min(S.pg,P.length-1);if(!P.length){toast('Add a page first (right).',true);return}
  if(P[i][0]!==f){toast('Green spots go in the page\'s own room ('+roomLabel(P[i][0])+'). In this room, use Waypoint (W) to steer the line.',true);return}
  edit(k,function(c){c.path[i][1].push([X,Z])});S.sel={t:'spot',pg:i,i:pages(k)[i][1].length-1};draw();return}
 if(S.tool==='way'){var p=S.party[f]||{x:X,z:Z},tg=lineTarget(k,S.pg,f,p),W=wayOf(k,f).slice(),best=0,bc=1e18;
  /* cheapest insertion: where the new point adds least to party -> points -> target */
  for(var j=0;j<=W.length;j++){var a=j===0?[p.x,p.z]:W[j-1],b=j===W.length?(tg?[tg.x,tg.z]:null):W[j],cst=Math.hypot(X-a[0],Z-a[1])+(b?Math.hypot(b[0]-X,b[1]-Z)-Math.hypot(b[0]-a[0],b[1]-a[1]):0);if(cst<bc-0.01){bc=cst;best=j}}
  W.splice(best,0,[X,Z]);edit(k,function(c){c.way[f]=W});S.sel={t:'way',i:best};draw()}}
function delPicked(){var s=S.sel,k=S.k,f=S.view;if(!s||k==null)return;S.sel=null;
 if(s.t==='spot')edit(k,function(c){var p=c.path[s.pg];if(p)p[1].splice(s.i,1)});
 else if(s.t==='way')edit(k,function(c){var W=(c.way[f]||[]).slice();W.splice(s.i,1);if(W.length)c.way[f]=W;else delete c.way[f]})}
function goThrough(to){if(to==null)return;if(to<0){toast('That way leads out to the world map.');return}var fr=S.view;S.party[to]=arrival(to,fr);enterView(to,true);S.from=fr;S.part=null}
function closePop(){$('pop').hidden=true}
function doorPop(d,xy){var el=$('pop'),f=S.view,h='';d.to.forEach(function(t2){var st=doorState(f,t2,[d.x,d.z]),cond=condText(f,t2,[d.x,d.z]);
  h+='<div class="t">'+esc(t2<0?'Way out to the world map':'Door to '+roomLabel(t2))+'</div>'+(cond?'<div class="note">Open when '+esc(cond)+': <b class="'+(st==='open'?'ok':st==='shut'?'bad':'wr')+'">'+(st==='open'?'open now':st==='shut'?'shut now':'depends on a switch')+'</b></div>':'')+
  (t2>=0?'<div class="row"><button class="sm" data-go="'+t2+'">Go through</button><button class="sm" data-addpg="'+t2+'">Add as the next page</button></div>':'')});
 el.innerHTML=h+'<div class="note" style="margin-top:6px">x '+d.x+', z '+d.z+'</div>';el.hidden=false;var st=$('stage').getBoundingClientRect();
 el.style.left=Math.max(4,Math.min(xy[0]/DPR+12,st.width-330))+'px';el.style.top=Math.max(4,Math.min(xy[1]/DPR+12,st.height-170))+'px'}
$('pop').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;closePop();if(b.dataset.go)goThrough(+b.dataset.go);if(b.dataset.addpg)addPage(+b.dataset.addpg)});

/* ---------- tools and keys ---------- */
function setTool(t){S.tool=t;store('xghe.tool',t);[['tSpot','spot'],['tWay','way'],['tParty','party']].forEach(function(x){$(x[0]).classList.toggle('on',x[1]===t)});cv.style.cursor=t==='party'?'move':'crosshair'}
$('tSpot').onclick=function(){setTool('spot')};$('tWay').onclick=function(){setTool('way')};$('tParty').onclick=function(){setTool('party')};
$('bClearWay').onclick=function(){var f=S.view;if(S.k==null||f==null||!wayOf(S.k,f).length){toast('No waypoints in this room for this hint.');return}edit(S.k,function(c){delete c.way[f]})};
$('bFit').onclick=function(){if(on3(S.view)){delete S.t3[S.view];M3.follow(null);M3.follow(S.view);M3.recentre();draw();return}fitView(S.view,true);draw()};
$('b3d').onclick=function(){set3d(!S.d3)};
$('bRot').onclick=function(){if(S.view==null||S.view<0)return;S.rot[S.view]=(rotOf(S.view)+1)&3;store('xghe.rot',JSON.stringify(S.rot));fitView(S.view,true);draw()};
$('bPic').onclick=function(){S.pic=!S.pic;this.classList.toggle('on',S.pic);if(S.pic&&S.view!=null)picFor(S.view);draw()};
$('bLabels').onclick=function(){S.labels=!S.labels;this.classList.toggle('on',S.labels);draw()};
$('bUndo').onclick=undo;$('bRedo').onclick=redo;
$('bHelp').onclick=function(){$('help').hidden=false};$('helpClose').onclick=function(){$('help').hidden=true};
$('help').onclick=function(e){if(e.target===this)this.hidden=true};
$('bWipe').onclick=function(){if(!confirm('Forget every hint edit kept in this browser? Export first if you want to keep them.'))return;ED={steps:{}};UNDO=[];REDO=[];PROB={};save();undoBtns();S.sideK=null;refresh();$('help').hidden=true};
$('discFile').onchange=function(){openDisc(this.files[0]);this.value=''};
document.addEventListener('dragover',function(e){e.preventDefault()});
document.addEventListener('drop',function(e){e.preventDefault();var f=e.dataTransfer&&e.dataTransfer.files&&e.dataTransfer.files[0];if(!f)return;if(/\.json$/i.test(f.name))importFile(f);else openDisc(f)});
document.addEventListener('keydown',function(e){var tg=e.target,typing=tg&&(tg.tagName==='INPUT'||tg.tagName==='TEXTAREA'||tg.tagName==='SELECT');
 if((e.ctrlKey||e.metaKey)&&!typing){var key=e.key.toLowerCase();if(key==='z'&&!e.shiftKey){e.preventDefault();undo();return}if(key==='y'||(key==='z'&&e.shiftKey)){e.preventDefault();redo();return}}
 if(typing||e.ctrlKey||e.metaKey||e.altKey)return;var k=e.key;
 if(k==='?'){$('help').hidden=!$('help').hidden;return}if(k==='Escape'){$('help').hidden=true;closePop();S.sel=null;draw();return}
 if(k==='j'||k==='ArrowDown'){e.preventDefault();step(1);return}if(k==='k'||k==='ArrowUp'){e.preventDefault();step(-1);return}
 if(k==='s'||k==='S')setTool('spot');else if(k==='w'||k==='W')setTool('way');else if(k==='p'||k==='P')setTool('party');
 else if(k==='f'||k==='F')$('bFit').click();else if(k==='r'||k==='R')$('bRot').click();else if(k==='d'||k==='D')set3d(!S.d3);
 else if(k==='Delete'||k==='Backspace'){if(S.sel){e.preventDefault();delPicked()}}
 else if(/^[1-9]$/.test(k)){var n=+k-1;if(S.k!=null&&n<pages(S.k).length)selPage(n)}});
function step(d){var L=visibleKeys(),i=L.indexOf(S.k),n=L[Math.max(0,Math.min(L.length-1,i<0?0:i+d))];if(n!=null&&n!==S.k)pick(n)}

/* ---------- export / import ---------- */
function exportEdits(){var steps={},n=0;Object.keys(ED.steps).forEach(function(k){if(!changed(+k))return;var c=cur(+k);steps[k]={note:c.note,path:c.own?c.path:[],way:wayClean(c.way)};n++});
 if(!n){toast('Nothing changed yet.');return null}
 var d=new Date(),p2=function(v){return (v<10?'0':'')+v},name='Xenogears hint edits '+d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())+' '+p2(d.getHours())+p2(d.getMinutes())+'.json';
 var text=JSON.stringify({made:'Xenogears Story Hint Editor',date:d.toISOString(),steps:steps},null,1),blob=new Blob([text],{type:'application/json'}),a=document.createElement('a');
 a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},1000);
 toast(n+' hint'+(n===1?'':'s')+' saved to "'+name+'". To put them into Link, in the xenogears-link folder run: node tools/app/import_hints.js "'+name+'"');return {name:name,text:text}}
function importText(text,label){var J=JSON.parse(text);if(!J.steps)throw new Error('That is not a hint edits file.');var n=0;
 Object.keys(J.steps).forEach(function(k){if(!HINTS[k])return;var e=J.steps[k],b=base(+k),c={note:e.note!=null?String(e.note).trim():b.note,path:e.path&&e.path.length?e.path:(b.own?[]:b.path),own:b.own||!!(e.path&&e.path.length),way:e.way!==undefined?(e.way||{}):b.way};
  UNDO.push({k:+k,before:ED.steps[k]?clone(ED.steps[k]):null});setState(+k,c,!!(e.path&&e.path.length)||b.own);if(changed(+k))n++});
 REDO=[];PROB={};save();undoBtns();S.sideK=null;refresh();toast(n+' hint'+(n===1?'':'s')+' with changes loaded from '+label);return n}
function importFile(file){var fr=new FileReader();fr.onload=function(){try{importText(fr.result,file.name)}catch(err){toast(String(err.message||err),true)}};fr.readAsText(file)}
$('bExport').onclick=exportEdits;$('impFile').onchange=function(){if(this.files[0])importFile(this.files[0]);this.value=''};
var tT=null;function toast(t,bad){var el=$('toast');el.textContent=t;el.style.borderColor=bad?'var(--rust)':'var(--brass)';el.hidden=false;clearTimeout(tT);tT=setTimeout(function(){el.hidden=true},bad?7000:10000)}

/* ---------- the list ---------- */
var FILT=store('xghe.filter')||'all',Q='';
var FILTERS=[['all','All'],['todo','To check'],['chg','Changed'],['gap','No way'],['way','Waypoints']];
function match(k){var c=cur(k),t=textOf(c.note).toLowerCase();
 if(FILT==='todo'&&checkedOf(c.note))return false;if(FILT==='chg'&&!changed(k))return false;if(FILT==='gap'&&!problems(k).length)return false;if(FILT==='way'&&!hasWay(k))return false;
 if(!Q)return true;if(String(k)===Q)return true;if(t.indexOf(Q)>=0)return true;return c.path.some(function(p){return roomLabel(p[0]).toLowerCase().indexOf(Q)>=0})}
function visibleKeys(){return KEYS.filter(match)}
function renderFilters(){$('filters').innerHTML=FILTERS.map(function(f){return '<button data-f="'+f[0]+'" class="'+(FILT===f[0]?'on':'')+'">'+f[1]+'</button>'}).join('')}
$('filters').onclick=function(e){var b=e.target.closest('button');if(!b)return;FILT=b.dataset.f;store('xghe.filter',FILT);renderFilters();renderList(true)};
$('q').oninput=function(){Q=this.value.trim().toLowerCase();renderList(true)};
function renderList(scroll){var h='',last=null,el=$('hl'),top=el.scrollTop;KEYS.forEach(function(k){if(!match(k))return;var ch=chapterOf(prevKey(k));if(ch!==last){h+='<div class="ch">'+esc(ch||'Start')+'</div>';last=ch}
  var c=cur(k),t=textOf(c.note),ok=checkedOf(c.note),b=ok?'<span class="b ok" title="Checked in the game">&#10003;</span>':'<span class="b q" title="Not checked in the game yet">?</span>';
  if(changed(k))b+='<span class="b ed" title="Changed here, not put into Link yet">edited</span>';
  if(hasWay(k))b+='<span class="b w" title="Has waypoints">W</span>';
  if(problems(k).length)b+='<span class="b x" title="A page has no way through doors from the page before">no way</span>';
  h+='<div class="hi'+(k===S.k?' sel':'')+'" role="option" aria-selected="'+(k===S.k)+'" data-k="'+k+'"><span class="k">'+k+'</span><span class="t'+(ok?'':' q')+'">'+esc(t||'(no text)')+'</span><span class="bd">'+b+'</span></div>'});
 el.innerHTML=h||'<div class="note" style="padding:12px">No hints match.</div>';el.scrollTop=top;if(scroll){var s=el.querySelector('.hi.sel');if(s)s.scrollIntoView({block:'nearest'})}}
$('hl').onclick=function(e){var r=e.target.closest('.hi');if(r)pick(+r.dataset.k)};

/* ---------- picking a hint and a page ---------- */
function pick(k){if(k!==S.k)S.party={};S.k=k;store('xghe.k',k);S.pg=0;S.sel=null;S.step=prevKey(k);S.from=startRoom(k,0);S.sideK=null;var P=pages(k);renderList(true);renderTabs();sideText();enterView(P.length?P[0][0]:null,false)}
function selPage(i){S.pg=i;S.sel=null;var P=pages(S.k);S.from=startRoom(S.k,i);renderTabs();sidePv();var q=P[i]&&S.party[P[i][0]];enterView(P[i]?P[i][0]:null,!!(q&&q.man))}
function renderTabs(){var P=S.k!=null?pages(S.k):[],h='';P.forEach(function(p,i){var nm=p[0]<0?'World map':roomName(p[0]);h+='<button class="tab'+(i===S.pg?' sel':'')+'" data-pg="'+i+'" title="'+esc(roomLabel(p[0]))+(p[1].length?' · '+p[1].length+' spot'+(p[1].length>1?'s':''):' · no spot')+'"><span class="n">'+(i+1)+'</span>'+esc(nm)+(p[1].length||p[0]<0?'':' <span class="note">(no spot)</span>')+'</button>'});
 if(S.k!=null)h+='<button class="tab ghost" id="tabAdd" title="Add the room on the map as the next page">+ This room</button>';$('tabs').innerHTML=h}
$('tabs').onclick=function(e){var b=e.target.closest('button');if(!b)return;if(b.id==='tabAdd'){addPage(S.view);return}selPage(+b.dataset.pg)};
function addPage(r){if(S.k==null)return;if(r==null){toast('Pick a room first.',true);return}var k=S.k,n=pages(k).length,at=n?Math.min(S.pg,n-1)+1:0;edit(k,function(c){c.path.splice(at,0,[r,[]])});selPage(at)}
function refreshRoute(){var el=$('routeBar');if(S.k==null){el.innerHTML='';return}var P=pages(S.k);if(!P.length){el.innerHTML='<span class="note">No pages: add one on the right.</span>';return}
 var i=Math.min(S.pg,P.length-1),a=startRoom(S.k,i),c=wayTo(S.k,i),h='<span class="note">'+(i===0?(a==null?'Page 1':'From the hint before'):'From page '+i)+':</span>';
 c.rooms.forEach(function(r,j){var gp=c.gap&&j===c.at+1;if(j)h+='<span class="ar">'+(gp?'&#8943;':'&#8594;')+'</span>';h+='<button class="rc'+(r===S.view&&(j===S.ix||c.rooms[S.ix]!==r)?' sel':'')+(gp?' gap':'')+'" data-r="'+r+'" data-j="'+j+'" title="'+esc(roomLabel(r))+'">'+esc(r<0?'World map':roomName(r))+'</button>'});
 if(c.gap)h+=i?'<span class="bad" style="font-size:12px;margin-left:6px">No way through doors after '+esc(roomName(c.rooms[c.at]))+': Link draws no line there. Add waypoints in that room, or a page.</span>'
  :'<span class="note" style="margin-left:6px">No door leads on from '+esc(roomName(c.rooms[c.at]))+', where the hint before ended (often a scene room: check it in the game).</span>';
 if(S.view!=null&&c.rooms.indexOf(S.view)<0)h+='<span class="note" style="margin-left:8px">Viewing '+esc(roomLabel(S.view))+'</span>';el.innerHTML=h}
$('routeBar').onclick=function(e){var b=e.target.closest('.rc');if(!b)return;var r=+b.dataset.r;if(r<0){toast('The world map has no room map here.');return}var ch=curChain().rooms,ix=+b.dataset.j,q=S.party[r];enterView(r,!!(q&&q.man)&&ch.indexOf(r)===ch.lastIndexOf(r),ix)};

/* ---------- the side panel: four sections, refreshed apart so typing never loses its place ---------- */
function quietRefresh(){renderList(false);renderTabs();refreshRoute();draw();sidePv();sideChecks()}
function refresh(){renderList(false);renderTabs();refreshRoute();draw();sideText();sidePages();sideStory();sideChecks()}
function sideText(){var k=S.k,el=$('sText');if(k==null){el.innerHTML='<div class="note">Pick a hint on the left.</div>';return}
 var ta=$('ta');if(S.sideK===k&&ta&&document.activeElement===ta){sidePv();return}S.sideK=k;
 var c=cur(k),pk=prevKey(k),h='<h3><span class="k">'+k+'</span>Hint<span class="grow"></span><button class="sm ghost" id="bPrevH" title="Previous hint (K)">&#9664;</button><button class="sm ghost" id="bNextH" title="Next hint (J)">&#9654;</button></h3>';
 h+='<div class="note">'+esc(chapterOf(pk)||'')+' · shows from story step '+pk+' until step '+k+' is set</div>';
 h+='<textarea id="ta" rows="4" aria-label="Hint text" placeholder="What the player does next. One sentence per page.">'+esc(textOf(c.note))+'</textarea>';
 h+='<label class="chk"><input type="checkbox" id="cOk"'+(checkedOf(c.note)?' checked':'')+'> Checked in the game <span class="note">(white in Link; grey until then)</span></label>';
 h+='<div class="row" id="revRow"></div><div class="lab">How Link pages it</div><div class="pv" id="pv"></div>';el.innerHTML=h;
 var t2=$('ta');t2.oninput=function(){var v=t2.value.replace(/\s*\n\s*/g,' '),ok=$('cOk').checked;edit(k,function(c2){var tx=v.trim();c2.note=tx?(ok?'':'?')+tx:''},'text'+k,true)};
 t2.onblur=function(){var v=t2.value.replace(/\s*\n\s*/g,' ').trim();if(v!==t2.value)t2.value=v};
 $('cOk').onchange=function(){var ok=this.checked;edit(k,function(c2){var tx=textOf(c2.note);c2.note=tx?(ok?'':'?')+tx:''},null,true)};
 $('bPrevH').onclick=function(){step(-1)};$('bNextH').onclick=function(){step(1)};sidePv()}
function sidePv(){var k=S.k,el=$('pv');if(k==null||!el)return;var c=cur(k),P=c.path,parts=hintParts(textOf(c.note)),n=Math.max(parts.length,P.length,1),h='';
 for(var i=0;i<n;i++){var p=P[i],s=parts[i];h+='<div class="p'+(i===S.pg?' sel':'')+'" data-pg="'+i+'"><span class="n">'+(i+1)+'</span><span><div class="s'+(s?'':' none')+'">'+esc(s||'(no sentence for this page)')+'</div><div class="r">'+(p?esc(roomLabel(p[0]))+(p[0]<0?'':p[1].length?' · '+p[1].length+' spot'+(p[1].length>1?'s':''):' · no spot'):'<span class="note">no room for this page: the picture stays on the last room</span>')+'</div></span></div>'}
 el.innerHTML=h;el.querySelectorAll('.p').forEach(function(d){d.onclick=function(){var i=+d.dataset.pg;if(i<pages(k).length)selPage(i)}});
 $('revRow').innerHTML=changed(k)?'<span class="note">Changed here.</span><button class="sm" id="bRevert">Revert this hint</button>':'';
 if($('bRevert'))$('bRevert').onclick=function(){UNDO.push({k:k,before:ED.steps[k]?clone(ED.steps[k]):null});REDO=[];delete ED.steps[k];PROB={};save();undoBtns();S.sideK=null;S.pg=0;refresh();var P2=pages(k);enterView(P2.length?P2[0][0]:null,true)}}
function sidePages(){var k=S.k,el=$('sPages');if(k==null){el.innerHTML='';return}var P=pages(k),h='<h3>Pages</h3><div class="note">The rooms the hint points to, in order. The line follows the page picked.</div>';
 P.forEach(function(p,i){h+='<div class="pg'+(i===S.pg?' sel':'')+'"><span class="n">'+(i+1)+'</span><input list="roomList" data-pgr="'+i+'" value="'+esc(roomLabel(p[0]))+'" aria-label="Room for page '+(i+1)+'"><span class="row"><button class="sm ghost" data-up="'+i+'" title="Earlier"'+(i?'':' disabled')+'>&#9650;</button><button class="sm ghost" data-dn="'+i+'" title="Later"'+(i<P.length-1?'':' disabled')+'>&#9660;</button><button class="sm ghost" data-rm="'+i+'" title="Remove this page">&#10005;</button></span></div>';
  if(i===S.pg&&p[1].length)h+='<div class="note" style="margin:-2px 0 2px 28px">Spots: '+p[1].map(function(q,j){return '<span class="mono">('+q[0]+', '+q[1]+')</span><button class="sm ghost" data-rmspot="'+j+'" title="Remove this spot">&#10005;</button>'}).join(' ')+'</div>'});
 h+='<div class="row"><input list="roomList" id="newPg" placeholder="Room name or number" aria-label="Room for a new page" style="flex:1;min-width:120px"><button class="sm" id="bAddPg">+ Page</button><button class="sm" id="bAddWorld" title="A page that sends the player out to the world map">+ World map</button></div>';
 if(S.view!=null&&S.view>=0&&!P.some(function(p){return p[0]===S.view}))h+='<div class="row"><button class="sm" id="bAddView" title="'+esc(roomLabel(S.view))+'">+ Add the room on the map as a page</button></div>';
 el.innerHTML=h;
 el.querySelectorAll('[data-pgr]').forEach(function(inp){inp.onchange=function(){var r=parseRoom(inp.value),i=+inp.dataset.pgr;if(r==null){toast('No room called that. Pick a name from the list, or type its number.',true);sidePages();return}
   if(pages(k)[i][0]===r)return;edit(k,function(c){c.path[i]=[r,[]]});if(i===S.pg)enterView(r,false)}});
 el.querySelectorAll('[data-up]').forEach(function(b){b.onclick=function(){var i=+b.dataset.up;edit(k,function(c){var t=c.path[i-1];c.path[i-1]=c.path[i];c.path[i]=t});if(S.pg===i)S.pg=i-1;else if(S.pg===i-1)S.pg=i;refresh()}});
 el.querySelectorAll('[data-dn]').forEach(function(b){b.onclick=function(){var i=+b.dataset.dn;edit(k,function(c){var t=c.path[i+1];c.path[i+1]=c.path[i];c.path[i]=t});if(S.pg===i)S.pg=i+1;else if(S.pg===i+1)S.pg=i;refresh()}});
 el.querySelectorAll('[data-rm]').forEach(function(b){b.onclick=function(){var i=+b.dataset.rm;edit(k,function(c){c.path.splice(i,1)});var n=pages(k).length;S.pg=Math.max(0,Math.min(S.pg,n-1));var P2=pages(k);enterView(P2.length?P2[S.pg][0]:null,true)}});
 el.querySelectorAll('[data-rmspot]').forEach(function(b){b.onclick=function(){var j=+b.dataset.rmspot,i=S.pg;edit(k,function(c){c.path[i][1].splice(j,1)})}});
 $('bAddPg').onclick=function(){var r=parseRoom($('newPg').value);if(r==null){toast('Type a room name from the list, or its number.',true);return}addPage(r)};
 $('newPg').onkeydown=function(e){if(e.key==='Enter')$('bAddPg').click()};
 $('bAddWorld').onclick=function(){addPage(-1)};
 if($('bAddView'))$('bAddView').onclick=function(){addPage(S.view)}}
function sideStory(){var k=S.k,el=$('sStory');if(k==null){el.innerHTML='';return}var pk=prevKey(k),h='<h3>Story step</h3><div class="card"><div class="kv">';
 (HINTS[k]||[]).forEach(function(r){h+='<span class="k">Set in</span><span>'+esc(roomLabel(r[0]))+' <span class="note">· routine '+r[1]+(r.length>3?' · x '+r[2]+', z '+r[3]:' · by a scene')+'</span> <button class="sm ghost" data-view="'+r[0]+'">View</button>'+(r.length>3?'<button class="sm ghost" data-usesp="'+r[0]+','+r[2]+','+r[3]+'" title="Put a green spot where the script\'s person or trigger stands">Spot here</button>':'')+'</span>'});
 var i=KEYS.indexOf(k),nk=KEYS[i+1];h+='<span class="k">Next</span><span>'+(nk!=null?'step '+nk+': '+esc(textOf(cur(nk).note)||'(no text)'):'the end')+'</span></div>';
 h+='<label class="note">Door tests read story step <input type="number" id="stepIn" min="'+pk+'" max="'+(k-1)+'" value="'+S.step+'" style="width:72px"> ('+pk+' to '+(k-1)+' while this hint shows)</label></div>';
 var sp=HSPLIT[k];if(sp&&sp.length){h+='<div class="lab">Later parts (hsplit.js, read-only)</div><div class="card">';sp.forEach(function(r,j){h+='<div><b>Part '+(j+2)+'</b> once '+esc(r[0].map(function(q){return 'switch '+hx(q[0])+' bit '+bits(q[1]).join('+')}).join(' and '))+' is on. '+(r[3]?'Its own text: <span class="say">'+esc(textOf(String(r[3])))+'</span>':'Drops sentence'+(r[1].length===1?' ':'s ')+(r[1].map(function(x){return x+1}).join(', ')||'none')+' and page'+(r[2].length===1?' ':'s ')+(r[2].map(function(x){return x+1}).join(', ')||'none')+'.')+'</div>'});h+='</div>'}
 var V=switchesFor(k);if(V.length){h+='<div class="lab">Switches</div><div class="card sw"><div class="note">Unknown means "any": a door test on it passes. Set one to see the doors and the line change.</div>';
  V.forEach(function(v){var known=S.sw[v.v]!=null,val=S.sw[v.v]|0;h+='<div class="v"><span class="mono">'+hx(v.v)+'</span><label><input type="checkbox" data-unk="'+v.v+'"'+(known?'':' checked')+'> unknown</label>';
   if(v.num)h+='<label>value <input type="number" data-num="'+v.v+'" value="'+(known?val:'')+'" style="width:70px"'+(known?'':' disabled')+'></label>';
   bits(v.mask).forEach(function(b){h+='<label title="bit '+b+'"><input type="checkbox" data-bit="'+v.v+','+b+'"'+(known&&(val>>b&1)?' checked':'')+(known?'':' disabled')+'>'+b+'</label>'});
   h+='<span class="note">'+esc(v.why.slice(0,3).join('; ')+(v.why.length>3?' +'+(v.why.length-3):''))+'</span>'+vidxText(v.v)+'</div>'});h+='</div>'}
 if(S.view!=null&&S.view>=0){var dl=(EXITS[S.view]||[]).filter(function(e,j,a){return doorRule(S.view,e[2],e)&&(DOORIF[S.view+'>'+e[2]+'@'+e[0]+','+e[1]]||a.findIndex(function(o){return o[2]===e[2]})===j)});
  if(dl.length){h+='<div class="lab">Doors with conditions in '+esc(roomName(S.view))+'</div><div class="card">';dl.forEach(function(d){var st=doorState(S.view,d[2],d);h+='<div class="chk"><span class="i '+(st==='open'?'ok':st==='shut'?'bad':'wr')+'">'+(st==='open'?'&#10003;':st==='shut'?'&#10005;':'?')+'</span><span>To '+esc(roomLabel(d[2]))+': open when '+esc(condText(S.view,d[2],d))+'</span></div>'});h+='</div>'}}
 el.innerHTML=h;
 el.querySelectorAll('[data-view]').forEach(function(b){b.onclick=function(){S.from=null;enterView(+b.dataset.view,true)}});
 el.querySelectorAll('[data-usesp]').forEach(function(b){b.onclick=function(){var a=b.dataset.usesp.split(',').map(Number),r=a[0],P=pages(k),pi=-1;for(var j=0;j<P.length;j++)if(P[j][0]===r){pi=j;break}
   if(pi<0){pi=P.length;edit(k,function(c){c.path.push([r,[[a[1],a[2]]]])})}else edit(k,function(c){c.path[pi][1].push([a[1],a[2]])});selPage(pi)}});
 var si=$('stepIn');if(si)si.onchange=function(){var v=Math.round(+si.value);if(isNaN(v))return;S.step=Math.max(pk,Math.min(k-1,v));si.value=S.step;PROB={};quietRefresh();sideStory()};
 el.querySelectorAll('[data-unk]').forEach(function(c){c.onchange=function(){var v=+c.dataset.unk;if(c.checked)delete S.sw[v];else S.sw[v]=0;PROB={};quietRefresh();sideStory()}});
 el.querySelectorAll('[data-bit]').forEach(function(c){c.onchange=function(){var a=c.dataset.bit.split(',').map(Number);S.sw[a[0]]=((S.sw[a[0]]|0)&~(1<<a[1]))|(c.checked?1<<a[1]:0);PROB={};quietRefresh();sideStory()}});
 el.querySelectorAll('[data-num]').forEach(function(c){c.onchange=function(){var v=+c.dataset.num;S.sw[v]=(+c.value|0)&0xFFFF;PROB={};quietRefresh();sideStory()}})}
function vidxText(v){var e=VIDX[v];if(!e)return '';var s=e.s?Object.keys(e.s):[],t=e.t?Object.keys(e.t):[],f=function(L){return L.slice(0,4).map(function(r){return roomName(+r)+' ('+r+')'}).join(', ')+(L.length>4?' +'+(L.length-4)+' more':'')};
 return '<details><summary>where the scripts use it</summary>'+(s.length?'<div class="note">set in '+esc(f(s))+'</div>':'')+(t.length?'<div class="note">tested in '+esc(f(t))+'</div>':'')+'</details>'}
/* the switches that matter to hint k: its later parts' conditions, and the door tests along the way to each page and in the room on the map */
function switchesFor(k){var M={};function add(v,m,num,why){var e=M[v]||(M[v]={v:+v,mask:0,num:false,why:[]});e.mask|=m||0;if(num)e.num=true;if(e.why.indexOf(why)<0)e.why.push(why)}
 (HSPLIT[k]||[]).forEach(function(r,j){r[0].forEach(function(q){add(q[0],q[1],false,'part '+(j+2))})});
 var rooms={};pages(k).forEach(function(p,i){wayTo(k,i).rooms.forEach(function(r){rooms[r]=1})});if(S.view!=null)rooms[S.view]=1;
 Object.keys(rooms).forEach(function(r){(EXITS[r]||[]).forEach(function(e){var c=doorRule(r,e[2],e);if(!c)return;c.forEach(function(al){al.forEach(function(t){if(t[0]==='s')return;var bit=t[1]==='&'||t[1]==='!&';add(t[0],bit?t[2]:0,!bit,'door '+roomName(+r)+' to '+roomName(e[2]))})})})});
 return Object.keys(M).map(function(v){return M[v]}).sort(function(a,b){return a.v-b.v})}
function sideChecks(){var k=S.k,el=$('sChecks');if(k==null){el.innerHTML='';return}var P=pages(k),h='<h3>Checks</h3><div class="card">';
 P.forEach(function(p,i){var a=startRoom(k,i),c=wayTo(k,i),okw=!c.gap,cls=okw?'ok':i?'bad':'wr';h+='<div class="chk"><span class="i '+cls+'">'+(okw?'&#10003;':i?'&#10005;':'!')+'</span><span>Page '+(i+1)+', '+esc(roomName(p[0]))+': '+
  (a==null?'the first page':okw?(c.rooms.length>1?(c.rooms.length-1)+' door'+(c.rooms.length>2?'s':'')+' from '+esc(roomName(a)):'in the room before'):i?'no way through doors after '+esc(roomName(c.rooms[c.at])):'no door on from '+esc(roomName(c.rooms[c.at]))+', where the hint before ended (often a scene room)')+(p[0]>=0&&!p[1].length?' <span class="wr">· no spot: '+(i<P.length-1?'in it the line goes on toward the page after':'the line ends at the door into it')+'</span>':'')+'</span></div>'});
 if(!P.length)h+='<div class="chk"><span class="i bad">&#10005;</span><span>No pages.</span></div>';
 if(LINE&&S.view!=null&&S.view>=0)h+='<div class="chk"><span class="i '+(LINE.ok?'ok':'bad')+'">'+(LINE.ok?'&#10003;':'&#10005;')+'</span><span>On the map ('+esc(roomName(S.view))+'): '+(LINE.ok?'Link draws the line'+(LINE.ways?' through '+LINE.ways+' waypoint'+(LINE.ways>1?'s':''):''):esc(LINE.why||'no line'))+(S.disc?'':' <span class="note">(open the disc to check the floor route)</span>')+'</span></div>';
 var sc=SPOTCHK.filter(function(r){return r[0]===k});if(sc.length){h+='<div class="lab" style="margin-top:6px">Spot check: who stands near each spot (from the scripts)</div>';
  sc.forEach(function(r){var pn=-1;P.forEach(function(p,i){if(pn<0&&p[0]===r[2]&&p[1].some(function(q){return Math.abs(q[0]-r[3])<2&&Math.abs(q[1]-r[4])<2}))pn=i});var still=pn>=0,no=still?pn+1:r[1];
   h+='<div class="chk"><span class="i '+(r[5]==='OK'?'ok':r[5]==='FAR'?'bad':'wr')+'">'+(r[5]==='OK'?'&#10003;':'!')+'</span><span>Page '+no+', '+esc(roomName(r[2]))+': '+esc(r[5])+(r[6]!=null?' · person #'+r[6]+', '+r[9]+' away':'')+(r[10]?' <span class="say">"'+esc(r[10].slice(0,90))+'"</span>':'')+(still?'':' <span class="note">(the spot has moved since this check)</span>')+(r[7]!=null?' <button class="sm ghost" data-snap="'+r[2]+','+r[7]+','+r[8]+','+no+'" title="Move the nearest spot onto that person">Snap to them</button>':'')+'</span></div>'})}
 h+='</div>';el.innerHTML=h;
 el.querySelectorAll('[data-snap]').forEach(function(b){b.onclick=function(){var a=b.dataset.snap.split(',').map(Number),r=a[0],pi=a[3]-1,P2=pages(k);if(!P2[pi]||P2[pi][0]!==r){toast('That page is no longer in that room.',true);return}
   edit(k,function(c){var L=c.path[pi][1];if(!L.length)L.push([a[1],a[2]]);else{var bi=0,bd=1e18;L.forEach(function(q,j){var d=Math.hypot(q[0]-a[1],q[1]-a[2]);if(d<bd){bd=d;bi=j}});L[bi]=[a[1],a[2]]}});selPage(pi)}})}
function parseRoom(s){s=String(s||'').trim();if(!s)return null;if(/^-?\d+$/.test(s)){var n=+s;return n===-1||ROOMS[n]!=null||PLAN[n]||EXITS[n]?n:null}
 var m=s.match(/\((-?\d+)\)\s*$/);if(m)return +m[1];if(/^world/i.test(s))return -1;var lo=s.toLowerCase();for(var r in ROOMS)if(roomLabel(+r).toLowerCase()===lo||roomName(+r).toLowerCase()===lo)return +r;return null}

/* ---------- start ---------- */
try{S.rot=JSON.parse(store('xghe.rot')||'{}')||{}}catch(e){S.rot={}}
S.d3=store('xghe.3d')==='1';$('b3d').classList.toggle('on',S.d3);
$('roomList').innerHTML=Object.keys(ROOMS).map(function(r){return '<option value="'+esc(roomLabel(+r))+'">'}).join('');
Object.keys(ED.steps).forEach(function(k){if(!changed(+k))delete ED.steps[k]});setTool(store('xghe.tool')||'spot');renderFilters();save();undoBtns();resize();
var k0=+store('xghe.k');pick(KEYS.indexOf(k0)>=0?k0:KEYS[0]);
if(!store('xghe.seenHelp')){$('help').hidden=false;store('xghe.seenHelp','1')}
/* for the tests (test_editor.py) */
window.HE={S:S,ED:function(){return ED},cur:cur,pages:pages,pick:pick,selPage:selPage,lineTarget:lineTarget,chain:chain,line:function(){return LINE},toolClick:toolClick,setTool:setTool,
 openDisc:openDisc,exportEdits:exportEdits,importText:importText,enterView:enterView,RC:function(){return RC},problems:problems,changed:changed,undo:undo,redo:redo,W2S:W2S,draw:draw,
 set3d:set3d,on3:on3,pickXY:pickXY,py3:py3,target3:target3,size:function(){return [CW,CH,DPR]},pts:function(){return PTS.concat(DOORS)}};
})();
