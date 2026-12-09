/* Zstandard decompression (RFC 8878), for CHD files compressed with the cdzs codec, which newer chdman versions use by
   default. Frames without a dictionary; raw, RLE and compressed blocks; Huffman literals (1 or 4 streams); FSE sequences
   with predefined, RLE, compressed and repeated tables. Checked byte for byte against an extracted disc image
   (tests/zstd_test.js). ZSTD.decompress(src, outLen) -> Uint8Array. */
(function(G){
'use strict';
var P2=[];for(var i=0;i<=53;i++)P2.push(Math.pow(2,i));
/* bits [p, p+n) of buf[s..e) as a little-endian bit string; positions below 0 read as zero */
function getBits(buf,s,e,p,n){if(n===0)return 0;if(p<0){if(p+n<=0)return 0;return getBits(buf,s,e,0,n+p)*P2[-p]}
 var b=s+(p>>3),sh=p&7,v=0,m=1;for(var k=0;k<5&&b+k<e;k++){v+=buf[b+k]*m;m*=256}return Math.floor(v/P2[sh])%P2[n]}
function hb(x){return 31-Math.clz32(x)}
/* a backward bit reader over buf[s..e): starts below the end marker bit */
function BR(buf,s,e){var last=buf[e-1];if(!last)throw new Error('zstd: bad bitstream');
 this.buf=buf;this.s=s;this.e=e;this.pos=(e-s-1)*8+hb(last)}
BR.prototype.read=function(n){this.pos-=n;return getBits(this.buf,this.s,this.e,this.pos,n)};
BR.prototype.peek=function(n){return getBits(this.buf,this.s,this.e,this.pos-n,n)};
/* FSE table description (forward bits); returns {norm, al, bytes} */
function readNCount(buf,s,maxSym){
 var bit=0,rd=function(n){var v=getBits(buf,s,buf.length,bit,n);bit+=n;return v};
 var al=rd(4)+5,remaining=(1<<al)+1,threshold=1<<al,nbBits=al+1,sym=0,norm=[],prev0=false;
 while(remaining>1&&sym<=maxSym){
  if(prev0){var r=rd(2),n0=r;while(r===3){r=rd(2);n0+=r}while(n0-->0)norm[sym++]=0;if(sym>maxSym)break}
  var max=(2*threshold-1)-remaining,low=getBits(buf,s,buf.length,bit,nbBits-1),count;
  if(low<max){count=low;bit+=nbBits-1}else{count=getBits(buf,s,buf.length,bit,nbBits);if(count>=threshold)count-=max;bit+=nbBits}
  count--;remaining-=count<0?-count:count;norm[sym++]=count;prev0=count===0;
  while(remaining<threshold){nbBits--;threshold>>=1}}
 for(;sym<=maxSym;sym++)norm[sym]=norm[sym]||0;
 return {norm:norm,al:al,bytes:(bit+7)>>3}}
function buildFSE(norm,al){
 var size=1<<al,high=size-1,sym=new Int32Array(size),next=[],nb=new Int32Array(size),ns=new Int32Array(size),i,s;
 for(s=0;s<norm.length;s++){if(norm[s]===-1){sym[high--]=s;next[s]=1}else next[s]=norm[s]}
 var pos=0,step=(size>>1)+(size>>3)+3,mask=size-1;
 for(s=0;s<norm.length;s++)for(i=0;i<norm[s];i++){sym[pos]=s;do pos=(pos+step)&mask;while(pos>high)}
 for(i=0;i<size;i++){var x=next[sym[i]]++;nb[i]=al-hb(x);ns[i]=(x<<nb[i])-size}
 return {sym:sym,nb:nb,ns:ns,al:al}}
function rleTable(s){return {sym:new Int32Array([s]),nb:new Int32Array([0]),ns:new Int32Array([0]),al:0}}
var LL_DEF=[4,3,2,2,2,2,2,2,2,2,2,2,2,1,1,1,2,2,2,2,2,2,2,2,2,3,2,1,1,1,1,1,-1,-1,-1,-1];
var ML_DEF=[1,4,3,2,2,2,2,2,2,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,-1,-1,-1,-1,-1,-1,-1];
var OF_DEF=[1,1,1,1,1,1,2,2,2,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,-1,-1,-1,-1,-1];
var LL_BASE=[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,18,20,22,24,28,32,40,48,64,128,256,512,1024,2048,4096,8192,16384,32768,65536];
var LL_BITS=[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,1,2,2,3,3,4,6,7,8,9,10,11,12,13,14,15,16];
var ML_BASE=[];for(i=0;i<32;i++)ML_BASE.push(i+3);ML_BASE.push(35,37,39,41,43,47,51,59,67,83,99,131,259,515,1027,2051,4099,8195,16387,32771,65539);
var ML_BITS=[];for(i=0;i<32;i++)ML_BITS.push(0);ML_BITS.push(1,1,1,1,2,2,3,3,4,4,5,7,8,9,10,11,12,13,14,15,16);
var DEF={ll:buildFSE(LL_DEF,6),ml:buildFSE(ML_DEF,6),of:buildFSE(OF_DEF,5)};
/* Huffman tree description -> {table (sym, nb), maxBits}; returns bytes used */
function readHuff(buf,s){
 var h=buf[s],w=[],used;
 if(h<128){var nc=readNCount(buf.subarray(0,s+1+h),s+1,255),t=buildFSE(nc.norm,nc.al),br=new BR(buf,s+1+nc.bytes,s+1+h);
  var s1=br.read(t.al),s2=br.read(t.al);
  for(;;){w.push(t.sym[s1]);s1=t.ns[s1]+br.read(t.nb[s1]);if(br.pos<0){w.push(t.sym[s2]);break}
   w.push(t.sym[s2]);s2=t.ns[s2]+br.read(t.nb[s2]);if(br.pos<0){w.push(t.sym[s1]);break}if(w.length>255)throw new Error('zstd: huffman weights')}
  used=1+h}
 else{var n=h-127;for(var k=0;k<n;k++){var b=buf[s+1+(k>>1)];w.push(k&1?b&15:b>>4)}used=1+((n+1)>>1)}
 var tot=0;w.forEach(function(x){if(x)tot+=1<<(x-1)});var maxBits=hb(tot)+1,rest=(1<<maxBits)-tot;w.push(hb(rest)+1);
 var size=1<<maxBits,sym=new Int32Array(size),nb=new Int32Array(size),rankCount=[],rankVal=[],k2;
 w.forEach(function(x){rankCount[x]=(rankCount[x]||0)+1});
 var next=0;for(var r=1;r<=maxBits;r++){rankVal[r]=next;next+=(rankCount[r]||0)<<(r-1)}
 for(k2=0;k2<w.length;k2++){var x=w[k2];if(!x)continue;var len=(1<<x)>>1;for(var j=0;j<len;j++){sym[rankVal[x]+j]=k2;nb[rankVal[x]+j]=maxBits+1-x}rankVal[x]+=len}
 return {t:{sym:sym,nb:nb,maxBits:maxBits},used:used}}
function huffStream(buf,s,e,t,out,o,n){var br=new BR(buf,s,e);
 for(var k=0;k<n;k++){var v=br.peek(t.maxBits);out[o+k]=t.sym[v];br.pos-=t.nb[v]}}
function decompress(src,outLen){
 var out=new Uint8Array(outLen),op=0,ip=0;
 while(ip<src.length&&op<outLen){
  var magic=(src[ip]|src[ip+1]<<8|src[ip+2]<<16|src[ip+3]<<24)>>>0;ip+=4;
  if((magic&0xFFFFFFF0)===0x184D2A50){var sz=(src[ip]|src[ip+1]<<8|src[ip+2]<<16|src[ip+3]<<24)>>>0;ip+=4+sz;continue}   /* skippable frame */
  if(magic!==0xFD2FB528)throw new Error('zstd: not a frame');
  var fhd=src[ip++],single=(fhd>>5)&1,chk=(fhd>>2)&1,dictF=fhd&3,fcsF=fhd>>6;
  if(!single)ip++;ip+=[0,1,2,4][dictF];ip+=[single?1:0,2,4,8][fcsF];
  var rep=[1,4,8],tables={ll:null,ml:null,of:null},huff=null;
  for(;;){var bh=src[ip]|src[ip+1]<<8|src[ip+2]<<16;ip+=3;var last=bh&1,type=(bh>>1)&3,size=bh>>>3;
   if(type===0){out.set(src.subarray(ip,ip+size),op);op+=size;ip+=size}
   else if(type===1){out.fill(src[ip],op,op+size);op+=size;ip+=1}
   else if(type===2){var end=ip+size,p=ip;
    /* literals */
    var b0=src[p],lt=b0&3,sf=(b0>>2)&3,regen,comp,lits,streams=1;
    if(lt<2){if(sf===0||sf===2){regen=b0>>3;p+=1}else if(sf===1){regen=(b0>>4)+(src[p+1]<<4);p+=2}else{regen=(b0>>4)+(src[p+1]<<4)+(src[p+2]<<12);p+=3}
     if(lt===0){lits=src.subarray(p,p+regen);p+=regen}else{lits=new Uint8Array(regen).fill(src[p]);p+=1}}
    else{if(sf<2){regen=(b0>>4)+((src[p+1]&0x3F)<<4);comp=(src[p+1]>>6)+(src[p+2]<<2);p+=3;streams=sf===0?1:4}
     else if(sf===2){regen=(b0>>4)+(src[p+1]<<4)+((src[p+2]&3)<<12);comp=(src[p+2]>>2)+(src[p+3]<<6);p+=4;streams=4}
     else{regen=(b0>>4)+(src[p+1]<<4)+((src[p+2]&0x3F)<<12);comp=(src[p+2]>>6)+(src[p+3]<<2)+(src[p+4]<<10);p+=5;streams=4}
     var cend=p+comp;if(lt===2){var hr=readHuff(src,p);huff=hr.t;p+=hr.used}
     if(!huff)throw new Error('zstd: no huffman table');lits=new Uint8Array(regen);
     if(streams===1)huffStream(src,p,cend,huff,lits,0,regen);
     else{var l1=src[p]|src[p+1]<<8,l2=src[p+2]|src[p+3]<<8,l3=src[p+4]|src[p+5]<<8,q=p+6,seg=(regen+3)>>2;
      huffStream(src,q,q+l1,huff,lits,0,seg);huffStream(src,q+l1,q+l1+l2,huff,lits,seg,seg);
      huffStream(src,q+l1+l2,q+l1+l2+l3,huff,lits,2*seg,seg);huffStream(src,q+l1+l2+l3,cend,huff,lits,3*seg,regen-3*seg)}
     p=cend}
    /* sequences */
    var nseq=src[p++];if(nseq>=128){if(nseq<255){nseq=((nseq-128)<<8)+src[p++]}else{nseq=src[p]+(src[p+1]<<8)+0x7F00;p+=2}}
    var lp=0;
    if(nseq>0){var modes=src[p++];
     [['ll',modes>>6,DEF.ll,35],['of',(modes>>4)&3,DEF.of,31],['ml',(modes>>2)&3,DEF.ml,52]].forEach(function(m){
      if(m[1]===0)tables[m[0]]=m[2];else if(m[1]===1){tables[m[0]]=rleTable(src[p++])}
      else if(m[1]===2){var nc=readNCount(src.subarray(0,end),p,m[3]);tables[m[0]]=buildFSE(nc.norm,nc.al);p+=nc.bytes}
      else if(!tables[m[0]])throw new Error('zstd: repeat table missing')});
     var br=new BR(src,p,end),LL=tables.ll,OF=tables.of,ML=tables.ml,sl=br.read(LL.al),so=br.read(OF.al),sm=br.read(ML.al);
     for(var k=0;k<nseq;k++){
      var oc=OF.sym[so],mc=ML.sym[sm],lc=LL.sym[sl];
      var ofv=P2[oc]+br.read(oc),ml=ML_BASE[mc]+br.read(ML_BITS[mc]),ll=LL_BASE[lc]+br.read(LL_BITS[lc]),off;
      if(ofv>3){off=ofv-3;rep[2]=rep[1];rep[1]=rep[0];rep[0]=off}
      else{var idx=ofv-1+(ll===0?1:0);if(idx===0)off=rep[0];else{off=idx===3?rep[0]-1:rep[idx];if(idx>1)rep[2]=rep[1];rep[1]=rep[0];rep[0]=off}}
      if(k<nseq-1){sl=LL.ns[sl]+br.read(LL.nb[sl]);sm=ML.ns[sm]+br.read(ML.nb[sm]);so=OF.ns[so]+br.read(OF.nb[so])}
      out.set(lits.subarray(lp,lp+ll),op);op+=ll;lp+=ll;
      for(var c=0;c<ml;c++){out[op]=out[op-off];op++}}}
    out.set(lits.subarray(lp),op);op+=lits.length-lp;
    ip=end}
   else throw new Error('zstd: reserved block');
   if(last)break}
  if(chk)ip+=4}
 return out}
G.ZSTD={decompress:decompress};
if(typeof module!=='undefined')module.exports=G.ZSTD;
})(typeof window!=='undefined'?window:globalThis);
