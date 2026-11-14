#!/usr/bin/env node
/* Puts a hint edits file into app/www/hints.js. The file comes from the Story Hint Editor (tools/hint_editor: Export) or the room
   viewer (Edit hints > Export hint edits): {steps: {step: {note, path, way}}}.
   - note replaces HNOTE[step] ("?" in front = not yet checked in game); an empty note removes it.
   - path replaces HPATH[step] (the rooms and green spots the app's hint pop-up and map use); an empty path removes HPATH[step], so the
     app falls back to the room that sets the step.
   - way (Story Hint Editor only) replaces HWAY[step] = {room: [[x, z]...]}, the waypoints the guide line passes through in a room; an
     empty one removes it. A step without "way" (the room viewer's files) keeps its waypoints.
   node tools/app/import_hints.js "Xenogears hint edits 2026-10-16.json" [--dry] */
const fs=require('fs'),path=require('path');const src=process.argv[2],dry=process.argv.includes('--dry');if(!src){console.log('usage: import_hints.js edits.json [--dry]');process.exit(1)}
const J=JSON.parse(fs.readFileSync(src,'utf8'));if(!J.steps)throw new Error('not a hint edits file');
const P=path.join(__dirname,'../../app/www/hints.js');let txt=fs.readFileSync(P,'utf8');
const re=n=>new RegExp('^window\\.'+n+'=(.*);\\s*$','m');
const get=n=>{const m=txt.match(re(n));return m?JSON.parse(m[1]):{}};
const put=(n,O)=>{const keys=Object.keys(O).sort((a,b)=>a-b),line='window.'+n+'={'+keys.map(k=>JSON.stringify(k)+':'+JSON.stringify(O[k])).join(',')+'};';
 if(re(n).test(txt))txt=txt.replace(re(n),()=>line);else txt=txt.replace(/^window\.HINTS=/m,()=>line+'\nwindow.HINTS=')};   /* a hints.js from before HWAY: the line goes in above HINTS */
const pt=s=>[Math.round(s[0]),Math.round(s[1])];
const N=get('HNOTE'),H=get('HPATH'),W=get('HWAY');let c=0;
for(const k of Object.keys(J.steps)){const e=J.steps[k],note=String(e.note||'').trim(),pth=(e.path||[]).map(q=>[q[0]|0,(q[1]||[]).map(pt)]);
 const was=JSON.stringify([N[k]||null,H[k]||null,W[k]||null]);if(note&&note!=='?')N[k]=note;else delete N[k];if(pth.length)H[k]=pth;else delete H[k];
 if(e.way!==undefined){const w={};for(const r of Object.keys(e.way||{})){const L=(e.way[r]||[]).map(pt);if(L.length)w[r|0]=L}if(Object.keys(w).length)W[k]=w;else delete W[k]}
 const now=JSON.stringify([N[k]||null,H[k]||null,W[k]||null]);if(was!==now){c++;console.log('step '+k+':\n  was '+was+'\n  now '+now)}}
put('HNOTE',N);put('HPATH',H);put('HWAY',W);console.log(c+' step'+(c===1?'':'s')+' changed'+(dry?' (dry run, nothing written)':''));if(!dry&&c)fs.writeFileSync(P,txt);
