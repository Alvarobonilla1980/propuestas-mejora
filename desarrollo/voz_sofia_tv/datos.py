"""Saca las frases grabadas del Juego Sofía (pintar/voces.mp3) y las prepara para entrenar. Se ejecuta en la carpeta de trabajo; antes: voces_sofia.py frases fr"""
import os as _o; _o.makedirs("datos/wav",exist_ok=True); R_=_o.environ["REPO"]
import json,re,subprocess,os,unicodedata
from concurrent.futures import ThreadPoolExecutor as T
v=json.loads(re.search(r'\{.*\}',open(R_+'/pintar/voces.js').read(),re.S).group(0))['f']; b=open(R_+'/pintar/voces.mp3','rb').read()
def g(x):
    i,(k,(a,l))=x; o=f'datos/wav/{i:04d}.wav'; r=subprocess.run(['ffmpeg','-v','error','-y','-i','-','-ac','1','-ar','22050',o],input=b[a:a+l]); return (f'{i:04d}.wav',k,(os.path.getsize(o)-44)/44100)
R=list(T(4).map(g,enumerate(v.items()))); json.dump(R,open('datos/r.json','w'),ensure_ascii=False); import statistics as s
d=[r[2] for r in R]; print(len(R),sum(d)/60,'min',s.median(d),max(d)); print([r[1] for r in R[::90]])

import json,random,numpy as np,soundfile as sf,torch
F=json.load(open('fr/frases.json')); R=[r for r in json.load(open('datos/r.json')) if r[1] in F]; random.seed(4)
tx=lambda k:(lambda t:t[0].upper()+t[1:]+('' if t[-1] in '.!?' else '.'))(F[k]); L=[]
print(len(R))
for f,k,d in R:
    if d>1.1: L.append((f,tx(k)))
o=R*2; random.shuffle(o); i=n=0
while i<len(o)-4:
    m=random.randint(2,4); g=o[i:i+m]; i+=m; w=[]
    for f,k,d in g: w+=[sf.read('datos/wav/'+f,dtype='float32')[0],np.zeros(int(22050*random.uniform(.16,.28)),dtype='float32')]
    sf.write(f'datos/wav/j{n:04d}.wav',np.concatenate(w[:-1]),22050); L.append((f'j{n:04d}.wav',' '.join(tx(k) for _,k,_ in g))); n+=1
random.shuffle(L); open('datos/m.csv','w').write('\n'.join(f'{a}|{"nina" if x%2 else "sofia"}|{t}' for x,(a,t) in enumerate(L))); print(len(L),L[:3])
c=torch.load('sharvard.ckpt',map_location='cpu',weights_only=False); s=c['state_dict']; e=s['model_g.emb_g.weight']; print(e.shape,c['hyper_parameters']); e[0]=e[1]; torch.save({'state_dict':s,'hyper_parameters':c['hyper_parameters'],**{k:c[k] for k in c if k not in('state_dict','hyper_parameters','optimizer_states')}},'base.ckpt')
