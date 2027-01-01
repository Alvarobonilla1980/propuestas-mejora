"""Oído (micrófono -> texto) y voz (texto -> altavoz). Todo dentro del PC, sin internet."""
import queue, re, subprocess, threading, time
import numpy as np
import sherpa_onnx as so

M = '/opt/sofia/modelos/'


def limpia(t):
    """Quita de la respuesta lo que no se puede leer en voz alta."""
    t = re.sub(r'https?://\S+', '', t)
    t = re.sub(r'[*_#`~|<>\[\]{}"“”«»]', '', t)
    t = re.sub(r'[\U0001F000-\U0001FAFF\u2190-\u2BFF\uFE0F]', '', t)
    t = re.sub(r'(?m)^\s*[-•]\s*', '', t)
    t = re.sub(r'(?<=\d)\.(?=\d{3})', '', t)          # 1.250 -> 1250 (lo lee entero)
    t = re.sub(r'\b(\d{1,2}):00\b', r'\1 en punto', t)
    t = re.sub(r'\b(\d{1,2}):0?(\d{1,2})\b', r'\1 y \2', t)
    t = t.replace('%', ' por ciento').replace('€', ' euros').replace('ºC', ' grados')
    return re.sub(r'\s+', ' ', t).strip()


def pitido(notas, vol=.25, sr=22050):
    s = []
    for f, d in notas:
        x = np.arange(int(sr * d)) / sr
        s.append(np.sin(2 * np.pi * f * x) * np.minimum(1, np.minimum(x * 80, (d - x) * 25)) * vol if f else x * 0)
    return np.concatenate(s).astype(np.float32)


TONOS = {'dime': [(660, .08), (880, .12)], 'vale': [(880, .07), (660, .1)], 'alarma': [(880, .18), (0, .06), (1175, .18), (0, .06)] * 4}


class Voz:
    def __init__(s, al_cambiar):
        s.cola = queue.Queue(); s.turno = 0; s.hablando = False; s.pendientes = 0
        s.cerrojo = threading.Lock(); s.proc = None; s.vel = 1.0; s.al_cambiar = al_cambiar; s.fin = 0
        v = so.OfflineTtsVitsModelConfig(model=M + 'voz/es_ES-sharvard-medium.onnx', tokens=M + 'voz/tokens.txt', data_dir=M + 'voz/espeak-ng-data')
        s.tts = so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(vits=v, num_threads=2)))
        threading.Thread(target=s._bucle, daemon=True).start()

    def _mete(s, x):
        with s.cerrojo:
            s.pendientes += 1
        s.cola.put((s.turno, x))

    def di(s, texto):
        for f in re.split(r'(?<=[.!?…])\s+(?=[^\W\d_¿¡])|\n+', texto):
            f = limpia(f)
            if re.search(r'\w', f): s._mete(f)

    def tono(s, cual):
        s._mete(('tono', cual))

    def calla(s):
        s.turno += 1
        p = s.proc
        if p:
            try: p.kill()
            except OSError: pass

    def _suena(s, a, sr):
        try:
            s.proc = subprocess.Popen(['pacat', '--playback', '--raw', '--format=s16le', '--channels=1', f'--rate={sr}', '--latency-msec=120'],
                                      stdin=subprocess.PIPE, stderr=subprocess.DEVNULL)
            s.proc.communicate((np.clip(a, -1, 1) * 32767).astype('<i2').tobytes())
        except OSError: pass
        s.proc = None

    def _bucle(s):
        while True:
            turno, x = s.cola.get()
            if turno == s.turno:
                try:
                    if isinstance(x, tuple): a, sr = pitido(TONOS[x[1]]), 22050
                    else:
                        g = s.tts.generate(x, sid=1, speed=s.vel); a, sr = np.array(g.samples), g.sample_rate
                    if turno == s.turno:
                        if not s.hablando and not isinstance(x, tuple): s.hablando = True; s.al_cambiar(True)
                        if not isinstance(x, tuple): print('VOZ', x, flush=True)
                        s._suena(a, sr)
                except Exception as e: print('voz:', e, flush=True)
            with s.cerrojo:
                s.pendientes -= 1
                fin = not s.pendientes
            if fin:
                s.fin = time.time()
                if s.hablando: s.hablando = False; s.al_cambiar(False)


class Oido:
    """Escucha siempre. Llama a al_oir(texto, mientras_hablaba) con cada frase."""
    SR = 16000

    def __init__(s, al_oir, al_nivel, ocupado):
        s.al_oir, s.al_nivel, s.ocupado = al_oir, al_nivel, ocupado
        s.hay_micro = False; s.oyendo = False
        s.rec = so.OfflineRecognizer.from_nemo_ctc(model=M + 'oido/model.int8.onnx', tokens=M + 'oido/tokens.txt', num_threads=2)
        c = so.VadModelConfig(); c.sample_rate = s.SR
        c.silero_vad.model = M + 'vad/silero_vad.onnx'; c.silero_vad.threshold = .45
        c.silero_vad.min_silence_duration = .7; c.silero_vad.min_speech_duration = .1; c.silero_vad.max_speech_duration = 20
        s.vad = so.VoiceActivityDetector(c, buffer_size_in_seconds=40); s.paso = c.silero_vad.window_size

    def texto(s, a, sr=SR):
        pico = float(np.abs(a).max()) or 1
        if pico < .5: a = a * min(.5 / pico, 20)      # micrófonos flojos
        q = s.rec.create_stream(); q.accept_waveform(sr, np.concatenate([a, np.zeros(sr // 4, np.float32)])); s.rec.decode_stream(q)
        return q.result.text.strip()

    def arranca(s): threading.Thread(target=s._bucle, daemon=True).start()

    @staticmethod
    def micro():
        """Nombre de un micrófono de verdad (no el «monitor» de los altavoces)."""
        try: l = subprocess.run(['pactl', 'list', 'short', 'sources'], capture_output=True, text=True, timeout=5).stdout
        except (OSError, subprocess.SubprocessError): return None
        l = [x.split('\t')[1] for x in l.splitlines() if '\t' in x and '.monitor' not in x]
        return l[0] if l else None

    def _bucle(s):
        while True:
            if not s.micro():
                if s.hay_micro: s.hay_micro = False; s.al_nivel(-1)
                time.sleep(3); continue
            subprocess.run(['pactl', 'set-source-mute', '@DEFAULT_SOURCE@', '0'], stderr=subprocess.DEVNULL)
            p = subprocess.Popen(['parec', '--raw', '--format=s16le', '--channels=1', f'--rate={s.SR}', '--latency-msec=60'],
                                 stdout=subprocess.PIPE, stderr=subprocess.DEVNULL)
            s.hay_micro = True; s.al_nivel(0); n = 0; solapa = False
            s.vad.reset(); previo = np.zeros(0, np.float32); total = 0      # lo último oído, para no comerse el principio
            print('MICRO listo', flush=True)
            while True:
                b = p.stdout.read(s.paso * 2)
                if len(b) < s.paso * 2: break
                a = np.frombuffer(b, '<i2').astype(np.float32) / 32768
                if s.ocupado(): solapa = True
                s.vad.accept_waveform(a); total += len(a); previo = np.concatenate([previo[-s.SR * 25:], a])
                oyendo = s.vad.is_speech_detected()
                n += 1
                if oyendo != s.oyendo or n % 3 == 0:
                    s.oyendo = oyendo; s.al_nivel(min(1., float(np.sqrt((a * a).mean())) * 8) if oyendo else 0)
                while not s.vad.empty():
                    x = np.array(s.vad.front.samples, np.float32); i = s.vad.front.start - (total - len(previo)); s.vad.pop()
                    if i > 0: x = np.concatenate([previo[max(0, i - int(s.SR * .4)):i], x])
                    t = s.texto(x)
                    if t: s.al_oir(t, solapa)
                if not oyendo: solapa = s.ocupado()
            p.kill(); p.wait(); time.sleep(1)
