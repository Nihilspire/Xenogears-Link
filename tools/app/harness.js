// node harness: the app's disc reader + the viewer's NPC reader on real rooms. The tools that use it need Disc 1 (USA): give its file on
// the command line, or in XG_DISC. A .bin, .cue, .iso, .img or .chd will do.
//   node tools/app/harness.js "path/to/Disc 1.bin" [room,room...]
const fs=require('fs'),path=require('path');global.window=global;global.self=global;
const WWW=path.join(__dirname,'..','..','app','www');
for(const f of ['zstd.js','chd.js','discbuild.js'])eval(fs.readFileSync(path.join(WWW,f),'utf8'));
const XN=require(process.env.NPC||path.join(WWW,'npc.js'));
const isDisc=a=>/\.(bin|cue|iso|img|chd)$/i.test(a);
function discFile(){
 let p=process.argv.slice(2).find(isDisc)||process.env.XG_DISC||'/home/claude/disc/Xenogears_PW_CD1.bin';
 if(!fs.existsSync(p))stop(p.startsWith('/home/claude')?'Which disc? Give the file of Disc 1: node '+path.relative(process.cwd(),process.argv[1])+' "path/to/Disc 1.bin"':'There is no file '+p);
 if(/\.cue$/i.test(p)){const m=fs.readFileSync(p,'utf8').match(/^\s*FILE\s+"?(.+?)"?\s+BINARY/im),b=m&&path.join(path.dirname(p),m[1]);if(!b||!fs.existsSync(b))stop('The .cue names a file that is not beside it: '+(m&&m[1]));p=b}
 return p}
function stop(s){console.error(s);process.exit(1)}
let fd=null;const reader=async(o,n)=>{const b=Buffer.alloc(n);fs.readSync(fd,b,0,n,o);return new Uint8Array(b.buffer,b.byteOffset,n)};
module.exports=async function(){const p=discFile();fd=fs.openSync(p,'r');let d;try{d=await XB.open(reader,fs.fstatSync(fd).size)}catch(e){stop(p+': '+e.message)}return {d,XN,XB}};
if(require.main===module)(async()=>{const {d}=await module.exports();
 for(const f of (process.argv.slice(2).find(a=>!isDisc(a))||'1,4,13,35,102').split(',').map(Number)){const h=await d.file(606+2*f),t=await d.file(607+2*f);
  const VR=XB.vram(t);XN.uploadSheets(h,VR,XB);const S=XN.sprites(h,XB),sc=XN.script(h,XB);
  const r=sc?XN.run(sc,{step:+(process.env.STEP||10),head:XN.head(h),vars:{2:0},party:[0]}):{E:[]};
  const npcs=r.E.filter(e=>e.kind==='npc');
  console.log('room',f,'sprites',S.length,'entities',r.E.length,'npcs',npcs.length,'shown',npcs.filter(e=>!e.hidden&&!e.deleted).length,
   npcs.slice(0,6).map(e=>e.i+':s'+e.sprite+'@'+e.x+','+e.z+(e.hidden?'h':'')).join(' '));
  const e=npcs.find(e=>S[e.sprite]);if(e){const fr=XN.frame(S[e.sprite],VR,0,e.variant);console.log('  frame',fr&&[fr.w,fr.h,fr.x0,fr.y0])}}
})();
