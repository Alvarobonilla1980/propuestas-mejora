#!/usr/bin/env python3
"""Dibuja los iconos de la app (bombilla amarilla con visto sobre fondo azul).
Uso, desde la raíz del repositorio:  python3 desarrollo/iconos.py
Escribe icon-192.png, icon-512.png, icon-maskable.png y apple-touch-icon.png en app/ y claude/.
Incluye también los otros dos diseños que se propusieron (flecha, ficha) por si se quieren cambiar."""
from PIL import Image, ImageDraw, ImageFilter
import math
B=(10,90,168); B2=(6,52,104); Y=(245,196,0); W=(255,255,255)
def base(s,bg,mask,grad=None):
    im=Image.new('RGBA',(s,s),(0,0,0,0))
    g=Image.new('RGBA',(s,s),bg)
    if grad:
        gd=ImageDraw.Draw(g)
        for y in range(s):
            t=y/s; c=tuple(int(bg[i]*(1-t)+grad[i]*t) for i in range(3)); gd.line([(0,y),(s,y)],fill=c)
    m=Image.new('L',(s,s),0); md=ImageDraw.Draw(m)
    if mask: md.rectangle((0,0,s,s),fill=255)
    else: md.rounded_rectangle((0,0,s-1,s-1),radius=int(s*.225),fill=255)
    im.paste(g,(0,0),m); return im
def bombilla(S,mask=False):
    s=S*4; im=base(s,(18,110,200),mask,B2); d=ImageDraw.Draw(im)
    k=0.8 if mask else 1; c=s/2; u=s/100*k
    cy=c-6*u
    # glow
    gl=Image.new('L',(s,s),0); ImageDraw.Draw(gl).ellipse((c-30*u,cy-30*u,c+30*u,cy+30*u),fill=110)
    gl=gl.filter(ImageFilter.GaussianBlur(9*u)); im.paste(Image.new('RGBA',(s,s),Y+(255,)),(0,0),gl)
    d=ImageDraw.Draw(im)
    d.ellipse((c-21*u,cy-23*u,c+21*u,cy+19*u),fill=Y)
    d.polygon([(c-13*u,cy+12*u),(c+13*u,cy+12*u),(c+10*u,cy+24*u),(c-10*u,cy+24*u)],fill=Y)
    for i,yy in enumerate((26,31)):
        d.rounded_rectangle((c-10*u,cy+yy*u,c+10*u,cy+(yy+3.6)*u),radius=int(1.8*u),fill=W)
    d.rounded_rectangle((c-5*u,cy+36*u,c+5*u,cy+39*u),radius=int(1.5*u),fill=W)
    # check inside bulb
    d.line([(c-9*u,cy-2*u),(c-2*u,cy+5*u),(c+10*u,cy-8*u)],fill=B2,width=int(5*u),joint='curve')
    for p in ((c-9*u,cy-2*u),(c+10*u,cy-8*u)): r=2.5*u; d.ellipse((p[0]-r,p[1]-r,p[0]+r,p[1]+r),fill=B2)
    return im.resize((S,S),Image.LANCZOS)
def flecha(S,mask=False):
    s=S*4; im=base(s,Y,mask,(255,214,40)); d=ImageDraw.Draw(im)
    k=0.8 if mask else 1; c=s/2; u=s/100*k
    ox,oy=c-30*u,c+26*u
    bars=[(0,14),(15,24),(30,36)]
    for x,h in bars: d.rounded_rectangle((ox+x*u,oy-h*u,ox+(x+11)*u,oy),radius=int(2.5*u),fill=B2)
    pts=[(ox+2*u,oy-26*u),(ox+20*u,oy-38*u),(ox+32*u,oy-34*u),(ox+56*u,oy-54*u)]
    d.line(pts,fill=B,width=int(6*u),joint='curve')
    a=math.atan2(pts[-1][1]-pts[-2][1],pts[-1][0]-pts[-2][0]); L=13*u; x2,y2=pts[-1][0]+4*u*math.cos(a),pts[-1][1]+4*u*math.sin(a)
    d.polygon([(x2,y2),(x2-L*math.cos(a-.5),y2-L*math.sin(a-.5)),(x2-L*math.cos(a+.5),y2-L*math.sin(a+.5))],fill=B)
    r=3*u; d.ellipse((pts[0][0]-r,pts[0][1]-r,pts[0][0]+r,pts[0][1]+r),fill=B)
    return im.resize((S,S),Image.LANCZOS)
def ficha(S,mask=False):
    s=S*4; im=base(s,(18,110,200),mask,B2); d=ImageDraw.Draw(im)
    k=0.8 if mask else 1; c=s/2; u=s/100*k
    x0,y0,x1,y1=c-22*u,c-28*u,c+20*u,c+30*u
    sh=Image.new('L',(s,s),0); ImageDraw.Draw(sh).rounded_rectangle((x0+3*u,y0+4*u,x1+3*u,y1+4*u),radius=int(5*u),fill=90)
    im.paste(Image.new('RGBA',(s,s),(0,0,0,255)),(0,0),sh.filter(ImageFilter.GaussianBlur(3*u))); d=ImageDraw.Draw(im)
    d.rounded_rectangle((x0,y0,x1,y1),radius=int(5*u),fill=W)
    d.rounded_rectangle((c-10*u,y0-5*u,c+8*u,y0+5*u),radius=int(3*u),fill=Y)
    for i,yy in enumerate((-12,-3,6)):
        d.rounded_rectangle((x0+8*u,c+yy*u,x0+(8+5)*u,c+(yy+5)*u),radius=int(1.2*u),outline=B,width=int(1.6*u))
        d.rounded_rectangle((x0+16*u,c+(yy+1.5)*u,x1-8*u,c+(yy+3.5)*u),radius=int(1*u),fill=(190,205,222))
    d.line([(x0+9*u,c-10*u),(x0+10.5*u,c-8*u),(x0+13.5*u,c-12*u)],fill=B,width=int(1.6*u))
    # pencil
    pc=[(c+8*u,c+14*u),(c+30*u,c-8*u),(c+36*u,c-2*u),(c+14*u,c+20*u)]
    d.polygon(pc,fill=Y); d.polygon([(c+8*u,c+14*u),(c+14*u,c+20*u),(c+4*u,c+24*u)],fill=(250,225,180))
    d.polygon([(c+5.5*u,c+20.5*u),(c+7.5*u,c+22.5*u),(c+4*u,c+24*u)],fill=B2)
    d.polygon([(c+30*u,c-8*u),(c+33*u,c-11*u),(c+39*u,c-5*u),(c+36*u,c-2*u)],fill=(230,90,90))
    return im.resize((S,S),Image.LANCZOS)
F={'A':bombilla,'B':flecha,'C':ficha}
if __name__=='__main__':
    import os
    raiz=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    for carpeta in ('app','claude'):
        d=os.path.join(raiz,carpeta)
        bombilla(192).save(os.path.join(d,'icon-192.png')); bombilla(512).save(os.path.join(d,'icon-512.png'))
        bombilla(512,True).save(os.path.join(d,'icon-maskable.png')); bombilla(180).save(os.path.join(d,'apple-touch-icon.png'))
    print('Iconos escritos en app/ y claude/')
