# Regenerate enemy pictures for table entries from the right monster bank (table index i -> bank i, i+1 from 52, i+2 from 67;
# banks 52 and 68 are not in the table). 2D sprites: idle frame, one pixel per game pixel. Gear-sized: three-quarter render of
# the 3D model (gear.py), stored at two image pixels per unit. Usage: regen_spr.py OUTDIR first last  -> prints JSON {i: [p0..p7]}
# Dec 9 2026 (the Xenogears Dual session's enemy sprite audit; Jack: "Fix on PC now"), three rules so these records get a picture:
#   - a pack entry whose whole entry or texture points at another entry is followed there, keeping its own palette variant
#     (Grahf 55.1, the Elements' Tolone 56.4 and Seraphita 56.5, Bloody 66.1 and Bloody Bros 66.2 = Redrum in other colours);
#     before, such entries were skipped;
#   - a record past the pack's entries takes the picture of a record with the same name in its bank (Achtzehn 42.3);
#   - a few Gear pictures have their own settings (GSET), where the defaults (order xyz, rest pose, view -x, yaw 40) draw them
#     wrong: Opiomorph is a 17x80 sliver in order xyz, Urobolus's rest pose is a straight line, and Harlute's sparks float far
#     above it. Gear textures are whole since gear.py's tex_blocks (the same day).
import sys,os,struct,json
HERE=os.path.dirname(os.path.abspath(__file__));sys.path[:0]=[HERE]
import gear,spr2   # gear first: spr2 puts /home/claude/xg/tools (an older copy of these tools, for xg.py) first on the path
assert os.path.dirname(os.path.abspath(gear.__file__))==HERE,'gear.py from '+gear.__file__
from PIL import Image
OUT=sys.argv[1];LO,HI=int(sys.argv[2]),int(sys.argv[3])
s=open(os.path.join(HERE,'..','..','app','www','enemies.js'),encoding='utf-8').read();E=json.loads(s[s.index('window.ENEMIES=')+15:].rstrip().rstrip(';'))
bank=lambda i:i+2 if i>=67 else i+1 if i>=52 else i
def idle(d,a):
    s0=spr2.arch(d[a:])[0]; n=struct.unpack_from('<H',s0,0)[0]; offs=struct.unpack_from('<%dH'%n,s0,2)
    o=offs[0]; fl,a1,a2=struct.unpack_from('<HHH',s0,o); t1=o+2+a1
    for p in range(t1,min(t1+12,len(s0)-1)):
        if s0[p]==0xBE: return max(s0[p+1]-1,0)
    return 0
# per-picture Gear settings: rotation order, pose (animation whose first frame is drawn) and trim_thin's fraction
GSET={'g20_1':{'order':'zyx'},'g73_0':{'anim':1},'g61_2':{'trim':0.05}}
def gearpic(d,a,b,nm):
    o=GSET.get(nm,{});SS=4
    tris,V,st=gear.build(d,a,b,o.get('order','xyz'),o.get('anim',0))
    if o.get('trim'): tris=gear.trim_thin(tris,V,'-x',yaw=40,frac=o['trim'],size=400)
    im=gear.render(tris,V,'-x',size=80*SS,yaw=40)
    if im is None or not im.getbbox(): return None
    im=im.crop(im.getbbox());return im.resize((max(1,round(im.width/SS)),max(1,round(im.height/SS))),Image.LANCZOS)
res={}
for i in range(LO,HI+1):
    f=2618+2*bank(i);d,ents=spr2.pack(f+1);hdr=8+12*len(ents);done={};row=[0]*8
    for k in range(min(8,len(ents))):
        n=E[i]['n'][k]
        if not n or n.startswith('Monster'): continue
        a,b,c=ents[k];t=c&0xFFFFFF;v=c>>24;hops=0
        while a<hdr and hops<8: a,b2,c2=ents[a];b=b if b>=hdr else b2;hops+=1
        hops=0
        while b<hdr and hops<8: b=ents[b][1];hops+=1
        if a<hdr or b<hdr: continue
        key=(a,b,v,t)
        if key not in done:
            done[key]=0
            try:
                if t==1:
                    nm='g%d_%d'%(i,k);im=gearpic(d,a,b,nm)
                    if im: im.save(os.path.join(OUT,nm+'.png'),optimize=True);done[key]=[nm,round(im.width/2,1),round(im.height/2,1)]
                else:
                    fr=spr2.frames(spr2.arch(d[a:])[1]);fi=idle(d,a);im=None
                    for cc in [fi]+list(range(len(fr))):
                        if cc<len(fr) and fr[cc]:
                            r=spr2.render(d,a,b,cc,v)
                            if r and r[0].width>=8 and r[0].height>=8: im=r[0];break
                    if im: nm='%d_%d'%(i,k);im.save(os.path.join(OUT,nm+'.png'),optimize=True);done[key]=[nm,im.width,im.height]
            except Exception as ex: print('ERR',i,k,n,repr(ex)[:90],file=sys.stderr)
        row[k]=done[key]
    for k in range(len(ents),8):   # past the pack: a same-named record's picture
        n=E[i]['n'][k]
        if n and not n.startswith('Monster'): row[k]=next((row[j] for j in range(8) if j!=k and E[i]['n'][j]==n and row[j]),0)
    res[i]=row
print(json.dumps(res))
