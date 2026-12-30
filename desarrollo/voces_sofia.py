#!/usr/bin/env python3
"""Graba las frases de «Juego Sofía» con una voz natural, sin mandar nada fuera (modelo libre Qwen3-TTS, licencia Apache 2.0).
La voz está inventada (diseñada con palabras, no es de nadie): su muestra es voz_sofia_muestra.mp3, y todas las frases la imitan.

  python3 desarrollo/voces_sofia.py frases CARPETA          saca la lista de frases del juego (necesita playwright)
  python  desarrollo/voces_sofia.py graba  CARPETA MODELO   graba las que falten (pip: qwen-tts faster-whisper; MODELO = carpeta de Qwen/Qwen3-TTS-12Hz-0.6B-Base)
  python  desarrollo/voces_sofia.py monta  CARPETA          hace pintar/voces.mp3 y pintar/voces.js (necesita ffmpeg)
Guarda la CARPETA mientras tanto: si se corta, sigue por donde iba. En voces.mp3 están todas; para cambiar unas pocas, 'graba' saca de ahí las que ya existen."""
import hashlib, json, os, re, subprocess, sys, time
AQUI = os.path.dirname(os.path.abspath(__file__)); PINTAR = os.path.join(AQUI, '..', 'pintar'); paso, C = sys.argv[1], sys.argv[2]; os.makedirs(C, exist_ok=True)
nombre = lambda k, x='wav': os.path.join(C, hashlib.md5(k.encode()).hexdigest()[:12] + '.' + x)
TEXTO = '¡Hola, Sofía! ¿Qué quieres pintar hoy? ¡Hala, qué bonito te está quedando! Vamos a jugar con Mel y con Lana.'
lista = lambda: json.load(open(os.path.join(C, 'frases.json')))

if paso == 'frases':
    from playwright.sync_api import sync_playwright
    with sync_playwright() as pw:
        n = pw.chromium.launch(executable_path='/opt/pw-browsers/chromium' if os.path.exists('/opt/pw-browsers/chromium') else None, args=['--allow-file-access-from-files']); pg = n.new_page(); pg.goto('file://' + os.path.realpath(PINTAR) + '/index.html'); pg.wait_for_timeout(500)
        f = pg.evaluate(open(os.path.join(AQUI, 'voces_sofia_frases.js')).read()); n.close()
    json.dump(f, open(os.path.join(C, 'frases.json'), 'w'), ensure_ascii=False, indent=0); print(len(f), 'frases,', sum(map(len, f.values())), 'letras')

if paso == 'graba':
    import difflib, unicodedata, numpy as np, soundfile as sf, librosa, torch
    from faster_whisper import WhisperModel
    from qwen_tts import Qwen3TTSModel
    torch.set_num_threads(4); F = lista(); viejas = os.path.join(PINTAR, 'voces.js')
    if os.path.exists(viejas):   # las que ya estaban grabadas no se repiten
        v = json.loads(re.search(r'\{.*\}', open(viejas).read(), re.S).group(0)); b = open(os.path.join(PINTAR, 'voces.mp3'), 'rb').read() if v['f'] else b''
        for k, (i, l) in v['f'].items():
            if k in F and not os.path.exists(nombre(k)) and not os.path.exists(nombre(k, 'mp3')): open(nombre(k, 'mp3'), 'wb').write(b[i:i + l])
    faltan = [k for k in F if not os.path.exists(nombre(k)) and not os.path.exists(nombre(k, 'mp3'))]
    oido = WhisperModel('small', device='cpu', compute_type='int8', cpu_threads=4)
    NUM = 'cero uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece'.split()
    llano = lambda t: re.sub(r'[^a-zñ ]', '', re.sub(r'\d+', lambda m: NUM[int(m[0])] if int(m[0]) < 14 else m[0], unicodedata.normalize('NFD', t.lower().replace('ñ', '\0')).encode('ascii', 'ignore').decode().replace('\0', 'ñ'))).replace('h', '').replace('v', 'b').replace(' ', '')
    M = Qwen3TTSModel.from_pretrained(sys.argv[3], device_map='cpu', dtype=torch.bfloat16)
    ref, sr = librosa.load(os.path.join(AQUI, 'voz_sofia_muestra.mp3'), sr=24000); P = M.create_voice_clone_prompt(ref_audio=(ref, sr), ref_text=TEXTO); notas = {}; t0 = time.time()
    def recorta(w):
        w = np.asarray(w, dtype=np.float32); e = librosa.feature.rms(y=w, frame_length=480, hop_length=120)[0]; q = np.where(e > max(.004, e.max() * .035))[0]
        if not len(q): return w
        w = w[max(0, q[0] * 120 - 700):q[-1] * 120 + 1900].copy(); f = min(500, len(w) // 4); w[:240] *= np.linspace(0, 1, 240); w[-f:] *= np.linspace(1, 0, f); v = np.sqrt(np.mean(w[np.abs(w) > .01] ** 2)) if (np.abs(w) > .01).any() else 1
        w *= .13 / v; return np.tanh(w / .9) * .9   # todas igual de fuertes
    for vuelta in range(5):
        hacer = [k for k in faltan if notas.get(k, 0) < (.86 if vuelta < 3 else .75)]; hacer.sort(key=lambda k: len(F[k]))
        print(f'vuelta {vuelta + 1}: {len(hacer)}', flush=True)
        for i in range(0, len(hacer), 6):
            g = hacer[i:i + 6]; torch.manual_seed(vuelta * 1000 + i); T = [(F[k][0].upper() + F[k][1:]) + ('' if F[k][-1] in '.!?' else '.') for k in g]
            W, sr = M.generate_voice_clone(text=T, language=['Spanish'] * len(g), voice_clone_prompt=P * len(g), max_new_tokens=int(max(map(len, g)) * 1.3 + 26))
            for k, w in zip(g, W):
                w = recorta(w); dice = ''.join(s.text for s in oido.transcribe(librosa.resample(w, orig_sr=sr, target_sr=16000), language='es', beam_size=1)[0]); n = difflib.SequenceMatcher(None, llano(k), llano(dice)).ratio()
                if len(w) / sr > len(k) * .11 + 1.3 or len(w) / sr < len(k) * .03 + .12: n *= .7
                if n > notas.get(k, -1): notas[k] = n; sf.write(nombre(k), w, sr); open(os.path.join(C, 'notas.txt'), 'a').write(f'{n:.2f} {k} → {dice.strip()}\n')
        print(f'  {time.time() - t0:.0f} s, dudosas: {sum(v < .86 for v in notas.values())}', flush=True)
    print('FIN'); [print(f'{v:.2f}', k) for k, v in sorted(notas.items(), key=lambda x: x[1]) if v < .86]

if paso == 'monta':
    F = lista(); idx = {}; todo = b''
    for k in sorted(F):
        w, m = nombre(k), nombre(k, 'mp3')
        if os.path.exists(w): subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', w, '-ac', '1', '-ar', '24000', '-b:a', '48k', '-write_xing', '0', '-id3v2_version', '0', m], check=True)
        if not os.path.exists(m): print('falta', k); continue
        b = open(m, 'rb').read(); idx[k] = [len(todo), len(b)]; todo += b
    v = hashlib.md5(todo).hexdigest()[:8]; open(os.path.join(PINTAR, 'voces.mp3'), 'wb').write(todo)
    open(os.path.join(PINTAR, 'voces.js'), 'w').write('// Lo escribe desarrollo/voces_sofia.py: dónde empieza y cuánto ocupa cada frase dentro de voces.mp3.\nconst VOCES = ' + json.dumps({'archivo': './voces.mp3?v=' + v, 'f': idx}, ensure_ascii=False, separators=(',', ':')) + ';\n')
    sw = os.path.join(PINTAR, 'sw.js'); s = open(sw).read(); s = re.sub(r"\./voces\.mp3\?v=\w+", './voces.mp3?v=' + v, s); open(sw, 'w').write(s); print(len(idx), 'frases', len(todo) // 1024, 'KB', v)
