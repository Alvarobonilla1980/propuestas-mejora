from PIL import Image, ImageDraw, ImageFilter
import numpy as np, cv2
S=2.576
src=Image.open('f.jpg').convert('RGB'); Wd,Ht=src.size
def sc(pts): return [(x*S,y*S) for x,y in pts]
poly=sc([(118,192),(271,170),(455,172),(600,222),(593,240),(567,482),(410,604),(395,604),(150,440),(130,215)])
mask=Image.new('L',src.size,0); ImageDraw.Draw(mask).polygon(poly,fill=255)
load=src.copy(); load.putalpha(mask.filter(ImageFilter.GaussianBlur(1.5)))
m=cv2.dilate((np.array(mask)>10).astype('uint8')*255,np.ones((31,31),np.uint8))
base=cv2.inpaint(cv2.cvtColor(np.array(src),cv2.COLOR_RGB2BGR),m,21,cv2.INPAINT_TELEA)
base=cv2.cvtColor(base,cv2.COLOR_BGR2RGB).astype(np.float32)
# add floor grain to inpainted area
noise=np.random.normal(0,6,base.shape[:2])[...,None]
mm=(cv2.GaussianBlur(m,(41,41),0)/255.0)[...,None]
base=np.clip(base+noise*mm,0,255)
img=Image.fromarray(base.astype('uint8'))

D=int(150*S); deck=int(0.17*D)
F=np.array([(400,606),(147,441),(318,318),(571,484)],float); c=F.mean(0); F=(c+(F-c)*1.06)*S
fr,le,ba,ri=F; up=np.array([0,-1.0])
def P(p,h): return tuple(p+up*h)   # h pixels above floor
def L(a,b,t): return a+(b-a)*t
# --- floor shadow (soft, larger than footprint)
sh=Image.new('L',img.size,0); sd=ImageDraw.Draw(sh)
sd.polygon([P(L(c*S,fr,1.12),0),P(L(c*S,le,1.12),0),P(L(c*S,ba,1.05),0),P(L(c*S,ri,1.15),0)],fill=140)
sh=sh.filter(ImageFilter.GaussianBlur(35))
img.paste(Image.new('RGB',img.size,(15,15,18)),(0,0),sh)
# under-deck darkness (ambient occlusion inside volume)
occ=Image.new('L',img.size,0); od=ImageDraw.Draw(occ)
od.polygon([P(le,0),P(fr,0),P(ri,0),P(ri,D-deck),P(ba,D-deck),P(le,D-deck)],fill=75)
occ=occ.filter(ImageFilter.GaussianBlur(20)); img.paste(Image.new('RGB',img.size,(10,10,12)),(0,0),occ)
d=ImageDraw.Draw(img,'RGBA')
YL=(236,183,22); YM=(214,160,14); YD=(160,118,8); YB=(120,88,6)
def leg(p,dirv,w,col,dark):
    # vertical square tube at floor point p, extending along dirv (unit along edge) by w
    a=p; b=p+dirv*w
    d.polygon([P(a,0),P(b,0),P(b,D-deck),P(a,D-deck)],fill=col)
    d.line([P(a,0),P(a,D-deck)],fill=dark,width=3)
def unit(v): return v/np.linalg.norm(v)
w=0.045*np.linalg.norm(fr-le)
eLF=unit(fr-le); eFR=unit(ri-fr); eLB=unit(ba-le); eBR=unit(ri-ba)
rail=0.10*D; rh=0.06*D
# back legs & rails (seen through)
for p in (ba, L(le,ba,0.5), L(ba,ri,0.5)):
    leg(p-eLF*w/2,eLF,w,YB,(60,45,5))
d.polygon([P(le,rail),P(ba,rail),P(ba,rail+rh),P(le,rail+rh)],fill=YB)
d.polygon([P(ba,rail),P(ri,rail),P(ri,rail+rh),P(ba,rail+rh)],fill=YB)
# front rails
d.polygon([P(le,rail),P(fr,rail),P(fr,rail+rh),P(le,rail+rh)],fill=YD,outline=(90,65,5))
d.polygon([P(fr,rail),P(ri,rail),P(ri,rail+rh),P(fr,rail+rh)],fill=YM,outline=(110,80,5))
# front legs
leg(le,eLF,w,YD,(90,65,5))
leg(L(le,fr,0.5)-eLF*w/2,eLF,w,YD,(90,65,5))
leg(fr-eLF*w,eLF,w,YD,(90,65,5)); leg(fr,eFR,w,YM,(110,80,5))
leg(L(fr,ri,0.5)-eFR*w/2,eFR,w,YM,(110,80,5))
leg(ri-eFR*w,eFR,w,YM,(110,80,5))
# deck top (checker plate grey) - visible margin
d.polygon([P(le,D),P(fr,D),P(ri,D),P(ba,D)],fill=(150,150,150))
# deck faces
d.polygon([P(le,D),P(fr,D),P(fr,D-deck),P(le,D-deck)],fill=YD)
d.polygon([P(fr,D),P(ri,D),P(ri,D-deck),P(fr,D-deck)],fill=YL)
# hazard tape: diagonal stripes across deck face
for A,B in ((le,fr),(fr,ri)):
    n=26
    for k in range(n):
        if k%2: continue
        a0=L(A,B,k/n); a1=L(A,B,(k+1)/n); sk=(B-A)/n*0.8
        d.polygon([P(a0,D-deck*0.15),P(a1,D-deck*0.15),P(a1-sk,D-deck*0.85),P(a0-sk,D-deck*0.85)],fill=(25,25,25,230))
# slots (ranuras) through deck
for A,B in ((le,fr),(fr,ri)):
    for t in (0.28,0.72):
        a0=L(A,B,t-0.035); a1=L(A,B,t+0.035)
        d.polygon([P(a0,D+2),P(a1,D+2),P(a1,D-deck),P(a0,D-deck)],fill=(18,18,18))
# edge highlights
d.line([P(le,D),P(fr,D),P(ri,D)],fill=(255,225,120),width=4)
d.line([P(fr,D),P(fr,D-deck)],fill=(250,215,90),width=3)
# texture on platform: noise
pm=Image.new('L',img.size,0); ImageDraw.Draw(pm).polygon([P(le,0),P(fr,0),P(ri,0),P(ri,D),P(ba,D),P(le,D)],fill=255)
arr=np.array(img).astype(np.float32); pmn=(np.array(pm)/255.0)[...,None]
arr=np.clip(arr+np.random.normal(0,5,arr.shape[:2])[...,None]*pmn,0,255)
img=Image.fromarray(arr.astype('uint8'))
soft=img.filter(ImageFilter.GaussianBlur(1.2)); img.paste(soft,(0,0),pm)
# paste load on deck + contact shadow on deck
cs=Image.new('L',img.size,0); ImageDraw.Draw(cs).line([P(L(c*S,le,0.94),D+3),P(L(c*S,fr,0.94),D+3),P(L(c*S,ri,0.94),D+3)],fill=160,width=14)
img.paste(Image.new('RGB',img.size,(0,0,0)),(0,0),cs.filter(ImageFilter.GaussianBlur(6)))
img.paste(load,(0,-D),load)
img.save('despues_raw.jpg',quality=92)
t=img.copy(); t.thumbnail((1000,1000)); t.save('t.png')
