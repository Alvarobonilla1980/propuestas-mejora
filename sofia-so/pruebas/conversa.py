"""Conversación de verdad, hablada, con SOFIA a velocidad real: otra voz le habla por un micrófono virtual.
Necesita: la raíz construida (instala.sh y construye.sh), Xvfb, pulseaudio (XDG_RUNTIME_DIR), imagemagick y sherpa-onnx<2 fuera.
python3 conversa.py <carpeta de capturas> [parte]"""
import http.server, os, re, subprocess as sp, sys, threading, time, wave
import numpy as np, sherpa_onnx as so
T = '/root/so'; R = T + '/raiz'; M = T + '/modelos/'; CAP = sys.argv[1]; PARTE = sys.argv[2] if len(sys.argv) > 2 else 'a'; os.makedirs(CAP, exist_ok=True)
v = so.OfflineTtsVitsModelConfig(model=M + 'voz/es_ES-sharvard-medium.onnx', tokens=M + 'voz/tokens.txt', data_dir=M + 'voz/espeak-ng-data')
tts = so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(vits=v, num_threads=2)))
def sh(c, **k): return sp.run(c, shell=True, capture_output=True, text=True, **k).stdout
if 'alt2' not in sh('pactl list short sinks'):
    sh('pactl load-module module-null-sink sink_name=alt2; pactl load-module module-null-sink sink_name=mic2; pactl load-module module-native-protocol-tcp auth-ip-acl=127.0.0.1 auth-anonymous=1; pactl load-module module-remap-source master=mic2.monitor source_name=micro2')
sh('pactl set-default-sink alt2; pactl set-default-source micro2')
# página web de prueba
class W(http.server.BaseHTTPRequestHandler):
    def do_GET(s):
        h = '<h1>Noticia</h1><p>Hoy ha llovido mucho en la ciudad y han cerrado el parque hasta mañana por la tarde.</p><a href="/dos">Segunda noticia</a> <button onclick="document.title=1;this.textContent=\'hecho\'">Aceptar</button>' if s.path == '/' else '<h1>Segunda</h1><p>Esta es la segunda página, con bastante texto para poder leerlo.</p>'
        b = f'<!doctype html><meta charset=utf-8><body style="font:28px sans-serif;padding:40px">{h}'.encode(); s.send_response(200); s.send_header('content-type', 'text/html'); s.end_headers(); s.wfile.write(b)
    def log_message(s, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), W); threading.Thread(target=srv.serve_forever, daemon=True).start()
sh(f'rm -rf {T}/datos-prueba; mkdir -p {T}/datos-prueba {R}/tmp/falso; chmod 777 {T}/datos-prueba; mount --bind {T}/datos-prueba {R}/datos')
open(R + '/tmp/falso/nmcli', 'w').write('#!/bin/sh\ncase "$*" in *STATE*general*) echo connected;; *TYPE,STATE*) echo wifi:connected;; *TYPE*dev*) echo wifi;; *SIGNAL*) printf "90:WPA2:Casa\\n40::Bar\\n";; *"con show"*) exit 10;; *connect*) echo "$*" > /tmp/falso/orden;; *--active*) echo Casa:802-11-wireless;; esac\n')
open(R + '/tmp/falso/systemctl', 'w').write('#!/bin/sh\necho "APAGADO $*"; echo "$*" > /tmp/falso/apagado\n'); sh(f'chmod +x {R}/tmp/falso/*; chmod 777 {R}/tmp/falso')
open(R + '/tmp/arranca.py', 'w').write("import sys,runpy;sys.path.insert(0,'/opt/sofia');import ordenes;ordenes.WEBS['noticias']='http://127.0.0.1:%d/';ordenes.WEBS.update();runpy.run_path('/opt/sofia/sofia.py',run_name='__main__')" % srv.server_port)
X = sp.Popen('exec Xvfb :9 -screen 0 1366x768x24 -listen local', shell=True, stderr=sp.DEVNULL); time.sleep(1)
O = sp.Popen(['chroot', '--userspec=sofia:sofia', R, 'env', 'DISPLAY=:9', 'HOME=/home/sofia', 'openbox', '--config-file', '/opt/sofia/openbox.xml'], stderr=sp.DEVNULL)
L = open(T + '/log/conversa', 'w+b', 0)
P = sp.Popen(['chroot', '--userspec=sofia:sofia', R, 'env', '-i', 'PATH=/tmp/falso:/usr/bin:/bin', 'HOME=/home/sofia', 'LANG=es_ES.UTF-8', 'DISPLAY=:9', 'PULSE_SERVER=tcp:127.0.0.1', 'WEBKIT_DISABLE_DMABUF_RENDERER=1', 'PYTHONDONTWRITEBYTECODE=1', 'python3', '-u', '/tmp/arranca.py'], stdout=L, stderr=L)
def log(): return open(T + '/log/conversa', errors='replace').read()
def espera(pat, desde=0, t=25):
    f = time.time() + t
    while time.time() < f:
        m = re.search(pat, log()[desde:], re.M | re.I)
        if m: return m
        time.sleep(.1)
def suena(t):
    g = tts.generate(t, sid=0, speed=1.0); a = np.array(g.samples); w = wave.open('/tmp/f.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(g.sample_rate)
    w.writeframes((np.clip(np.concatenate([a, a[:1] * 0]), -1, 1) * 30000).astype('<i2').tobytes()); w.close(); sp.run(['paplay', '-d', 'mic2', '/tmp/f.wav'])
def callada():
    n = 0
    while n < 4:
        time.sleep(.25); n = 0 if 'RUNNING' in sh('pactl list short sinks | grep alt2') and 'pacat' in sh('pactl list sink-inputs | grep application.name; true').lower() else n + 1
mal = 0
def habla(t, pat, cap=None, calla=True, t_max=25, busca='DICE'):
    global mal
    d = len(log()); suena(t); a = time.time(); m = espera(rf'^{busca} .*(?:{pat})', d, t_max); dt = time.time() - a
    o = re.search(r'^OIDO (.*?) \|', log()[d:], re.M); r = re.findall(r'^DICE (.*)', log()[d:], re.M)
    mal += not m; print('ok ' if m else 'MAL', f'{dt:4.1f}s', t, '| oye:', o and o[1], '| dice:', ' / '.join(r)[:230], flush=True)
    if cap: time.sleep(.5); sh(f'DISPLAY=:9 import -window root {CAP}/{cap}.png')
    if calla: callada()
try:
    assert espera('MICRO listo', t=30), log(); callada()
    if PARTE == 'a':
        habla('Qué hora es.', 'Son las|Es la') ; time.sleep(10)
        d = len(log()); suena('Ayer fuimos al cine con mis primos.'); time.sleep(3); x = 'DICE' not in log()[d:]; mal += not x; print('ok ' if x else 'MAL', 'sin su nombre, no contesta')
        habla('Sofía, me llamo Álvaro.', 'Encantad'); habla('Sofía, apunta comprar pan y leche.', 'Apuntado', 'notas'); habla('Sofía, ¿cuánto es treinta y cinco por doce?', '420', 'cuenta')
        habla('Sofía, avísame en doce segundos de sacar la pizza.', 'te aviso'); espera('DICE Aviso', len(log()), 20); habla('Para.', 'Para', busca='OIDO')
        habla('Sofía, ¿qué puedes hacer?', 'Puedo', 'ayuda', calla=False); time.sleep(1); habla('Sofía, sube el volumen.', 'Volumen')
    if PARTE == 'b':
        habla('Sofía, empieza el dictado.', 'Te escucho'); d = 'DICE|tarjeta'
        habla('Querido Pedro, te escribo para contarte que ya funciona.', 'Querido', busca='OIDO'); time.sleep(1); habla('Un abrazo muy fuerte.', 'abrazo', 'dictado', busca='OIDO'); time.sleep(1); habla('Fin del dictado.', 'Guardado')
    if PARTE == 'd':
        habla('Sofía, abre noticias.', 'Abriendo'); time.sleep(2); habla('Sofía, pon los números.', 'pulsa', 'web'); habla('Pulsa el uno.', 'uno|1', busca='OIDO'); time.sleep(1); habla('Sofía, léeme la página.', 'segunda página', 'web2'); habla('Sofía, cierra internet.', 'Cerrado')
        habla('Sofía, conéctate al wifi.', 'Casa', 'wifi', calla=False); callada(); habla('El uno.', 'contraseña', 'clave')
        sp.run('DISPLAY=:9 xdotool type secreta1; DISPLAY=:9 xdotool key Return', shell=True); espera('Conectado', 0, 5); print('   ', open(R + '/tmp/falso/orden').read().strip()); callada()
        
    if PARTE == 'g':
        d = len(log()); sh('DISPLAY=:9 xdotool type --delay 60 "apunta comprar pan"; DISPLAY=:9 xdotool key Return'); m = espera('DICE Apuntado', d, 8); mal += not m; print('ok ' if m else 'MAL', 'con el teclado')
    if PARTE == 'f':
        habla('Sofía, apaga el ordenador.', 'Apago'); habla('Sí.', 'Hasta luego'); print('   ', 'APAGADO' if os.path.exists(R + '/tmp/falso/apagado') else 'MAL no apaga')
    if PARTE in 'ce':
        assert espera('CEREBRO listo', t=40); callada()
        habla('Sofía, ¿por qué el cielo es azul?', r'\w', 'ia'); habla('¿Y por qué se pone rojo al atardecer?', r'\w'); 
    if PARTE == 'e':
        habla('Sofía, hay demasiada luz en la pantalla.', 'brillo'); habla('Sofía, que no se me olvide llamar al dentista.', 'Apuntado'); habla('Sofía, cuéntame un cuento corto de una perrita.', r'\w', 'cuento')
finally:
    e = re.findall(r'^(?:Traceback.*|\w*Error.*|voz: .*|oido: .*)', log(), re.M); print('errores:', e); print(mal, 'fallos')
    P.terminate(); O.terminate(); X.terminate(); sh(f'pkill -f {"llama-server -m /pen/sofia"}; sleep 1; umount {R}/datos; rm -rf {R}/tmp/falso {R}/tmp/arranca.py')
