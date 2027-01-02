"""python empaca.py MODELO.ckpt SALIDA.zip 'quién prisa tono'  ->  voz.onnx (pesos a la mitad), tokens.txt, voz.txt y espeak-ng solo español"""
import sys,os,json,zipfile,hashlib,subprocess,numpy as np,onnx
from onnx import numpy_helper as h,helper as H,TensorProto as T
ck,zp,aj=sys.argv[1:4]; subprocess.run([sys.executable,'-m','piper_tts.train.export_onnx','--checkpoint',ck,'--output-file','t.onnx'],check=True,stdout=subprocess.DEVNULL)
c=json.load(open('datos/c.json')); m=onnx.load('t.onnx')
for k,v in dict(model_type='vits',comment='piper',language='Spanish',voice='es',has_espeak=1,n_speakers=c['num_speakers'],sample_rate=c['audio']['sample_rate']).items(): p=m.metadata_props.add(); p.key,p.value=k,str(v)
n=[]
for i,t in enumerate(m.graph.initializer):
    if t.data_type==T.FLOAT and np.prod(t.dims)>512:
        a=h.to_array(t); nom=t.name; t.CopyFrom(h.from_array(a.astype(np.float16),nom+'_16')); n.append(H.make_node('Cast',[nom+'_16'],[nom],to=T.FLOAT,name='c16_%d'%i))
for x in reversed(n): m.graph.node.insert(0,x)
onnx.save(m,'voz.onnx'); open('tokens.txt','w').write(''.join(f'{s} {i[0]}\n' for s,i in c['phoneme_id_map'].items() if len(s)==1)); open('voz.txt','w').write(aj+'\n')
LEE='''La voz de SOFIA para la tele. Hecha para ella a partir de una voz inventada (no es de nadie) con Piper.
Base: es_ES-sharvard (CC BY 3.0, https://datashare.ed.ac.uk/handle/10283/574). Pronunciación: espeak-ng (GPL 3.0). Motor: sherpa-onnx (Apache 2.0).\n'''
with zipfile.ZipFile(zp,'w',zipfile.ZIP_DEFLATED,compresslevel=9) as z:
    def pon(n,b): i=zipfile.ZipInfo(n,(2027,1,2,0,0,0)); i.compress_type=zipfile.ZIP_DEFLATED; z.writestr(i,b)
    for f in ('voz.txt','tokens.txt'): pon(f,open(f,'rb').read())
    pon('LEEME.txt',LEE)
    for r,_,fs in sorted(os.walk('esp')):
        for f in sorted(fs): q=os.path.join(r,f); pon('espeak-ng-data'+q[3:],open(q,'rb').read())
    pon('voz.onnx',open('voz.onnx','rb').read())
print(os.path.getsize(zp)//1024,'KB',hashlib.sha256(open(zp,'rb').read()).hexdigest())
