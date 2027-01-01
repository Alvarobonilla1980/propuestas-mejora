"""El cerebro: Gemma 4 E2B dentro del PC, servido por llama.cpp en 127.0.0.1."""
import ctypes, json, os, re, subprocess, threading, time, urllib.request

PUERTO = 8765
NORMAS = '''Eres SOFIA, un sistema operativo libre con inteligencia artificial que se maneja hablando. Vives en un pendrive y funcionas sin internet.
Hablas español de España, con cariño y claridad. Tu respuesta se lee en voz alta: contesta en una a tres frases cortas, sin listas, sin símbolos y sin emoticonos.
Si no sabes algo o depende de noticias o datos de hoy, dilo y propón buscarlo en internet. No inventes datos.
Tú puedes manejar el ordenador. Si lo que te piden es una de estas acciones, contesta SOLO con una línea así, sin nada más:
ORDEN: <frase>
Frases posibles: sube el volumen · baja el volumen · sube el brillo · baja el brillo · qué hora es · qué día es hoy · apunta <texto> · léeme mis notas · avísame en <tiempo> de <algo> · pon una alarma a las <hora> · quita la alarma · busca <algo> · pon música de <artista> · abre internet · abre youtube · cierra internet · conéctate al wifi · cuánta batería queda · empieza el dictado · mis documentos · apaga el ordenador · reinicia el ordenador · deja de escuchar
Nunca digas que has hecho o vas a hacer una de esas acciones: la acción solo ocurre si escribes la línea ORDEN.
Para charlar, explicar, aconsejar o contestar preguntas, responde tú con normalidad, sin ORDEN.'''

EJEMPLOS = [x for p, r in (
    ('el sonido está muy flojo', 'ORDEN: sube el volumen'),
    ('cuéntame algo curioso', 'Los pulpos tienen tres corazones y la sangre azul. ¿A que no lo sabías?'),
    ('que no se me pase recoger el paquete', 'ORDEN: apunta recoger el paquete'),
    ('dentro de un cuarto de hora tengo que apagar el fuego', 'ORDEN: avísame en quince minutos de apagar el fuego'),
    ('cuántos planetas hay', 'Hay ocho planetas en el sistema solar. El más grande es Júpiter.'),
    ('me gustaría oír algo de Rosario Flores', 'ORDEN: pon música de Rosario Flores'),
    ('hemos terminado por hoy', 'ORDEN: apaga el ordenador'),
    ('estoy cansado', 'Vaya, lo siento. Descansa un rato, que te lo has ganado.'),
) for x in ({'role': 'user', 'content': p}, {'role': 'assistant', 'content': r})]


# La fecha y las notas solo se le dan si la pregunta va de eso: si no, se distrae
VA_DE_DATOS = re.compile(r'\b(?:hoy|mañana|ayer|pasado|semana|mes|año|cu[aá]ndo|cu[aá]nto (?:queda|falta)|fecha|d[ií]a|hora|notas?|apunt\w+|tengo que|ten[ií]a que|pendiente|me llamo|mi nombre|qui[eé]n soy)\b', re.I)


def memoria_gb():
    with open('/proc/meminfo') as f: return int(f.readline().split()[1]) / 1048576


class Cerebro:
    def __init__(s): s.listo = False; s.motivo = ''; s.charla = []; s.turno = 0; s.p = None

    def empieza(s, modelo, motor='/opt/sofia/motor'):
        if not os.path.exists(modelo): s.motivo = 'no encuentro el archivo de la inteligencia artificial'; return
        if 'sofia.ligero' in open('/proc/cmdline').read().split(): s.motivo = 'has elegido el modo ligero, sin inteligencia artificial'; return
        if memoria_gb() < 3.3: s.motivo = 'este ordenador tiene poca memoria para la inteligencia artificial'; return
        threading.Thread(target=s._arranca, args=(modelo, motor), daemon=True).start()

    def _arranca(s, modelo, motor):
        h = max(1, min(8, (os.cpu_count() or 2) // 2 if (os.cpu_count() or 2) > 4 else os.cpu_count() or 2))
        for _ in range(3):
            s.p = subprocess.Popen(['nice', '-n', '15', motor + '/llama-server', '-m', modelo, '--host', '127.0.0.1', '--port', str(PUERTO), '-c', '4096', '-np', '1',
                                    '-t', str(h), '--jinja', '--reasoning-budget', '0', '--no-warmup'],
                                   env={**os.environ, 'LD_LIBRARY_PATH': motor}, preexec_fn=lambda: ctypes.CDLL(None).prctl(1, 9),      # si SOFIA se cierra, el cerebro también
                                   stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            while s.p.poll() is None:
                try:
                    urllib.request.urlopen(f'http://127.0.0.1:{PUERTO}/health', timeout=3).read(); break
                except OSError: time.sleep(.5)
            if s.p.poll() is None:
                try: list(s._pide([{'role': 'user', 'content': 'Hola'}], 1))   # deja leídas las normas
                except OSError: pass
                s.listo = True; print('CEREBRO listo', flush=True)
                s.p.wait(); s.listo = False
            time.sleep(2)
        s.motivo = 'la inteligencia artificial no arranca en este ordenador'

    def _pide(s, msgs, tope=220):
        d = {'messages': [{'role': 'system', 'content': NORMAS}] + EJEMPLOS + msgs, 'stream': True, 'max_tokens': tope, 'temperature': .4, 'top_p': .9,
             'cache_prompt': True, 'chat_template_kwargs': {'enable_thinking': False}}
        r = urllib.request.Request(f'http://127.0.0.1:{PUERTO}/v1/chat/completions', json.dumps(d).encode(), {'Content-Type': 'application/json'})
        with urllib.request.urlopen(r, timeout=600) as f:
            for l in f:
                if l.startswith(b'data: {'):
                    c = json.loads(l[6:])['choices']
                    if c and c[0]['delta'].get('content'): yield c[0]['delta']['content']

    def olvida(s): s.charla = []

    def calla(s): s.turno += 1

    def pregunta(s, texto, datos=''):
        """Va devolviendo trozos de la respuesta."""
        s.turno += 1; yo = s.turno; todo = ''
        m = s.charla[-6:] + [{'role': 'user', 'content': (f'({datos})\n' if datos and VA_DE_DATOS.search(texto) else '') + texto}]
        for c in s._pide(m):
            if yo != s.turno: break
            todo += c; yield c
        if todo.strip(): s.charla += [{'role': 'user', 'content': texto}, {'role': 'assistant', 'content': todo.strip()}]
