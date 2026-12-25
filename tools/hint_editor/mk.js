#!/usr/bin/env node
/* Builds the Story Hint Editor: tools/hint_editor/xenogears-hint-editor.html, one file that runs from disk.
   Inlined: Link's data files (app/www: rooms, areas, chapters, hints, hsplit, exits, doorif, plan, mapfix), the disc reader (chd.js,
   discbuild.js), Link's 3D map (three.min.js, map3d.js with map3d_editor.js inside it), the room viewer's arrival spots, spot check, room names and switch index (tools/room_viewer/data.js: run its mkdata.js
   first if exits.js changed), editor.js, and Link's own route code copied out of app/index.html (parseMap, hintParts, route2d and the
   waypoint functions, partOf .. partHere, routeBest .. routeOut), so the editor draws the app's line. Fails if any of those can't be found.
   node tools/hint_editor/mk.js [copy to, e.g. "../Xenogears Story Hint Editor.html"] */
const fs=require('fs'),path=require('path');
const H=__dirname,ROOT=path.join(H,'..','..'),W=path.join(ROOT,'app','www');
const rd=p=>fs.readFileSync(p,'utf8');
const idx=rd(path.join(ROOT,'app','index.html'));
function cut(name,re){const m=idx.match(re);if(!m)throw new Error('mk.js: '+name+' not found in app/index.html');return m[0]}
const route=[
 cut('parseMap',/function parseMap\(by\)\{[\s\S]*?sy:new Float32Array\(nv\)\}\}/),
 cut('hintParts',/function hintParts\(t\)\{[^\n]*/),
 cut('route2d .. routeWay',/\/\* ROUTE ON THE FLAT MAP[\s\S]*?(?=\/\* ================= JOURNAL)/),
 cut('partOf .. partHere',/\/\* Parts \(Dec 2026\)[\s\S]*?(?=\/\* ROUTE \(3D map\))/),
 cut('routeBest .. routeOut',/function routeBest\(f,done,k,open\)\{[\s\S]*?function routeOut\(f,goals,k\)\{[^\n]*\n[^\n]*\n/)
].join('\n')+'\nwindow.way2=way2;window.line2=line2;window.pull2=pull2;window.marks2=marks2;window.round2=round2;   /* map3d.js asks for them */';
for(const f of ['function route2d(','function wayChain(','function routeVia(','function partHere(','function waysOf(','function routeHop(','function routeOut(','function worldOut(','function reachesWorld('])if(route.indexOf(f)<0)throw new Error('mk.js: '+f+' missing');
/* the viewer's data: arrival spots (exit_check.js), spot check, room names from the FAQs, switch index */
global.window={};eval(rd(path.join(H,'..','room_viewer','data.js')));const XD=window.XD;
const HEX={ARR:XD.ARR||{},SPOTCHK:XD.SPOTCHK||[],FAQ:XD.FAQ||{},VIDX:XD.VIDX||{}};
let libs='';
for(const f of ['rooms','areas','chapters','hints','hsplit','exits','doorif','plan','mapfix','chd','discbuild']){const t=rd(path.join(W,f+'.js'));if(t.indexOf('</script')>=0)throw new Error(f+'.js has </script');libs+='<script>\n'+t+'\n</script>\n'}
/* the 3D view: three.js (r147, MIT, as Link ships it) and Link's own map3d.js, with the editor's additions (map3d_editor.js: picking a
   place on the floor) put inside its closure. Link's map3d.js itself is not changed. */
const three=rd(path.join(W,'three.min.js'));if(three.indexOf('</script')>=0)throw new Error('three.min.js has </script');
let m3=rd(path.join(W,'map3d.js'));if(m3.split('G.M3=M3;').length!==2)throw new Error('mk.js: "G.M3=M3;" not found once in map3d.js');
m3=m3.replace('G.M3=M3;',()=>rd(path.join(H,'map3d_editor.js'))+'G.M3=M3;');if(m3.indexOf('</script')>=0)throw new Error('map3d.js has </script');
libs+='<script>\n'+three+'\n</script>\n<script>\n'+m3+'\n</script>\n';
libs+='<script>\nwindow.HEX='+JSON.stringify(HEX)+';\n</script>\n';
let js=rd(path.join(H,'editor.js'));if(js.indexOf('/*LINK_ROUTE*/')<0)throw new Error('editor.js has no LINK_ROUTE mark');js=js.replace('/*LINK_ROUTE*/',()=>route);
if(js.indexOf('</script')>=0)throw new Error('editor.js has </script');
const src=rd(path.join(H,'editor_src.html'));
const out=src.replace('/*INLINE_LIBS*/',()=>libs).replace('/*EDITOR_JS*/',()=>js);
const dst=path.join(H,'xenogears-hint-editor.html');fs.writeFileSync(dst,out);console.log('built',dst,out.length,'bytes');
if(process.argv[2]){fs.copyFileSync(dst,path.resolve(process.argv[2]));console.log('copied to',path.resolve(process.argv[2]))}
