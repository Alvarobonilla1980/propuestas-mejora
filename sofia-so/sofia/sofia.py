#!/usr/bin/python3
"""SOFIA: Sistema Operativo Flexible de Inteligencia Artificial. Pantalla, acciones y conversación."""
import datetime, glob, json, os, queue, re, subprocess, sys, threading, time, urllib.parse
import gi
gi.require_version('Gtk', '3.0'); gi.require_version('WebKit2', '4.1')
from gi.repository import Gdk, GLib, Gtk, WebKit2

AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, AQUI)
from ordenes import entiende, para_sofia, bonito, llano, numeros
from voz import Voz, Oido
from cerebro import Cerebro

PEN = os.environ.get('SOFIA_MODELO', '/pen/sofia/cerebro.gguf')
DATOS = '/datos'
GUARDA = os.path.ismount(DATOS) and os.access(DATOS, os.W_OK)
if not GUARDA: DATOS = os.path.expanduser('~/datos')
os.makedirs(DATOS + '/documentos', exist_ok=True)
DIAS = 'lunes martes miércoles jueves viernes sábado domingo'.split()
MESES = 'enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre'.split()
SEGUIDO = 9      # segundos que sigue escuchando sin que digan «Sofía»


def lee(n, d):
    try:
        with open(f'{DATOS}/{n}.json') as f: return json.load(f)
    except (OSError, ValueError): return d


def escribe(ruta, t):
    """Guarda entero o nada, aunque quiten el pendrive a mitad."""
    with open(ruta + '.tmp', 'w') as f: f.write(t); f.flush(); os.fsync(f.fileno())
    os.replace(ruta + '.tmp', ruta)


def guarda(n, x): escribe(f'{DATOS}/{n}.json', json.dumps(x, ensure_ascii=False))


def manda(*a, t=10):
    try: r = subprocess.run(a, capture_output=True, text=True, timeout=t); return r.returncode, r.stdout.strip()
    except (OSError, subprocess.SubprocessError): return 1, ''


def leef(p):
    try:
        with open(p) as f: return f.read().strip()
    except OSError: return ''


def dura(s):
    s = int(s); h, m, x = s // 3600, s % 3600 // 60, s % 60
    p = []
    if h: p.append('una hora' if h == 1 else f'{h} horas')
    if m: p.append('un minuto' if m == 1 else f'{m} minutos')
    if x and not h and m < 5: p.append('un segundo' if x == 1 else f'{x} segundos')
    return ' y '.join(p) or 'nada'


def la_hora(d): return f"{'la' if d.hour in (1, 13) else 'las'} {d.hour}:{d.minute:02}"


def la_fecha(d): return f'{DIAS[d.weekday()]} {d.day} de {MESES[d.month - 1]} de {d.year}'


PAGINA_JS = {
 'numeros': '''(()=>{document.querySelectorAll('.sofia-n').forEach(e=>e.remove());window.__sofia=[];let n=0;
  for(const e of document.querySelectorAll('a[href],button,input:not([type=hidden]),textarea,select,[role=button],[role=link]')){
   const r=e.getBoundingClientRect();if(r.width<8||r.height<8||r.bottom<0||r.top>innerHeight||r.right<0||r.left>innerWidth)continue;
   const c=document.elementFromPoint(Math.max(0,Math.min(innerWidth-1,r.left+r.width/2)),Math.max(0,Math.min(innerHeight-1,r.top+r.height/2)));
   if(c&&!e.contains(c)&&!c.contains(e))continue;if(n>=99)break;
   window.__sofia.push(e);const s=document.createElement('b');s.className='sofia-n';s.textContent=++n;
   s.style.cssText=`position:absolute;z-index:2147483647;left:${r.left+scrollX}px;top:${r.top+scrollY}px;background:#7c3aed;color:#fff;font:bold 15px sans-serif;padding:1px 6px;border-radius:8px;box-shadow:0 1px 4px #000a`;
   document.body.appendChild(s)}return n})()''',
 'pulsa_n': '''(()=>{const e=(window.__sofia||[])[%d];if(!e)return 0;document.querySelectorAll('.sofia-n').forEach(x=>x.remove());e.focus();e.click();return 1})()''',
 'pulsa_t': '''(()=>{const l=t=>t.toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').trim(),q=l(%s);let m=null,k=1e9;
  for(const e of document.querySelectorAll('a[href],button,input[type=submit],input[type=button],[role=button],[role=link]')){
   const t=l(e.innerText||e.value||e.getAttribute('aria-label')||'');if(t.includes(q)&&t.length<k&&e.getClientRects().length){m=e;k=t.length}}
  if(!m)return 0;m.scrollIntoView({block:'center'});m.click();return 1})()''',
 'lee': '''(()=>{const r=document.querySelector('article,main')||document.body;let t='';for(const e of r.querySelectorAll('h1,h2,p')){const x=e.innerText.trim();
  if(x.length>30||e.tagName=='H1')t+=x+(/[.!?]$/.test(x)?' ':'. ');if(t.length>900)break}return t.slice(0,1100)})()''',
}


class Sofia(Gtk.Window):
    def __init__(s):
        super().__init__(title='SOFIA')
        s.notas = lee('notas', []); s.avisos = lee('avisos', []); s.aj = {'nombre': '', 'volumen': 65, 'vel': 1.0, **lee('ajustes', {})}
        s.cola = queue.Queue(); s.espera = None; s.hasta = 0; s.ultimo = ''; s.dormida = False; s.dictado = None; s.pensando = False; s.sonando = None; s.turno = 0
        s.voz = s.oido = None; s.cerebro = Cerebro()
        # pantalla
        ctx = WebKit2.WebContext.get_default(); ctx.set_cache_model(WebKit2.CacheModel.DOCUMENT_VIEWER)
        um = WebKit2.UserContentManager(); um.register_script_message_handler('sofia'); um.connect('script-message-received::sofia', s._de_pantalla)
        s.cara = WebKit2.WebView.new_with_user_content_manager(um); s.cara.set_background_color(Gdk.RGBA(.03, .02, .08, 1))
        s.cara.connect('context-menu', lambda *a: True)
        s.web = WebKit2.WebView(); s.web.connect('create', lambda v, a: (v.load_request(a.get_request()), None)[1])
        s.web.connect('load-changed', s._carga); s.web.connect('load-failed', s._fallo_web)
        for v in (s.cara, s.web):
            c = v.get_settings(); c.set_hardware_acceleration_policy(WebKit2.HardwareAccelerationPolicy.NEVER)
        s.web.get_settings().set_property('media-playback-requires-user-gesture', False)
        caja = Gtk.Overlay(); caja.add(s.cara); caja.add_overlay(s.web); s.web.set_valign(Gtk.Align.START); s.add(caja)      # la web va encima y deja abajo una franja para SOFIA
        s.cara.load_uri(f'file://{AQUI}/cara.html')
        s.connect('key-press-event', s._tecla); s.connect('destroy', lambda *a: os._exit(0))
        g = Gdk.Display.get_default().get_monitor(0).get_geometry(); s.set_default_size(g.width, g.height); s.fullscreen(); s.show_all(); s.web.hide(); s.hay_web = False; s.cara.grab_focus()
        GLib.timeout_add(1000, s._reloj); threading.Thread(target=s._empieza, daemon=True).start()

    # ---------- pantalla ----------
    def pinta(s, **d):
        GLib.idle_add(lambda: s.cara.evaluate_javascript('pinta(' + json.dumps(d).replace('</', '<\\/') + ')', -1, None, None, None, None, None) and False)

    def _de_pantalla(s, um, r):
        d = json.loads(r.get_js_value().to_string())
        if d.get('texto'): s.calla(); s.cola.put(('di', d['texto'], True))
        elif d.get('clave') is not None: s.cola.put(('clave', d['clave'], True))
        elif d.get('micro'): s.calla(); s.cola.put(('di', '', True))
        elif d.get('lista'): s._todo_a_la_cara()

    def _todo_a_la_cara(s):
        s.pinta(nombre=s.aj['nombre'], guarda=GUARDA, cargando=s.voz is None, web=s.hay_web); s._barra()

    def _tecla(s, w, e):
        if e.keyval == Gdk.KEY_Escape: s.calla(); s.pinta(teclado=False); s.cara.grab_focus(); return True
        return False

    def _reloj(s):
        t = time.time()
        for a in [a for a in s.avisos if a['t'] <= t]:
            s.avisos.remove(a); guarda('avisos', s.avisos)
            if t - a['t'] < 6 * 3600 or GUARDA: s.sonando = {'a': a, 'n': 0, 'prox': 0}
        if s.sonando and s.voz and t >= s.sonando['prox']:
            k = s.sonando; k['n'] += 1; k['prox'] = t + 15
            x = k['a']['texto']; x = f'Aviso: {x}.' if x else 'Ha llegado la hora del aviso.'
            s.voz.tono('alarma'); s.dice(x, habla=True); s.hasta = t + 20
            if k['n'] >= 8: s.sonando = None
        if int(t) % 5 == 0: threading.Thread(target=s._barra, daemon=True).start()
        s.pinta(avisos=[{'q': max(0, int(a['t'] - t)), 'x': a['texto']} for a in sorted(s.avisos, key=lambda a: a['t'])[:3]],
                escucha=s._escuchando(), dormida=s.dormida)
        return True

    def _barra(s):
        b = s.bateria(); _, w = manda('nmcli', '-t', '-f', 'TYPE,STATE', 'dev')
        s.pinta(bateria=b, red='wifi' if 'wifi:connected' in w else 'cable' if 'ethernet:connected' in w else '', ia=s.cerebro.listo, ianot=s.cerebro.motivo)

    def _estado(s): s.pinta(estado='habla' if s.voz and s.voz.hablando else 'piensa' if s.pensando else 'escucha' if s._escuchando() else 'quieta')

    def _escuchando(s): return not s.dormida and (time.time() < s.hasta or s.espera is not None or s.dictado is not None)

    # ---------- hablar y escuchar ----------
    def _empieza(s):
        manda('pactl', 'set-sink-mute', '@DEFAULT_SINK@', '0'); manda('pactl', 'set-sink-volume', '@DEFAULT_SINK@', f"{s.aj['volumen']}%")
        s.voz = Voz(s._cambia_voz); s.voz.vel = s.aj['vel']
        s.pinta(cargando=False)
        try: s.oido = Oido(s._oye, s._nivel, lambda: s.voz.hablando or s.voz.pendientes > 0); s.oido.arranca()
        except Exception as e: print('oido:', e, flush=True)
        s.cerebro.empieza(PEN)      # lo último: primero, que pueda hablar y escuchar
        n = s.aj['nombre']
        s.dice(f'Hola, {n}. Soy SOFIA. ¿Qué hacemos hoy?' if n else 'Hola, soy SOFIA, tu sistema operativo con inteligencia artificial. Para hablar conmigo di mi nombre, Sofía, y lo que quieras. Por ejemplo: Sofía, ¿qué puedes hacer?')
        if not GUARDA: s.dice('Aviso: no puedo guardar en este pendrive. Lo que apuntes se perderá al apagar.', sigue=True)
        time.sleep(4)
        if s.oido and not s.oido.hay_micro: s.dice('No encuentro ningún micrófono. Conecta uno, o escribe con el teclado.', sigue=True)
        while True:
            q = s.cola.get(); s.pensando = True; s._estado()
            try: s._atiende(*q)
            except Exception as e:
                import traceback; traceback.print_exc(); s.dice('Perdona, algo ha fallado. Prueba otra vez.')
            s.pensando = False; s._estado()

    def _cambia_voz(s, habla):
        if not habla: s.hasta = max(s.hasta, time.time() + SEGUIDO)
        s._estado()

    def _nivel(s, n): s.pinta(nivel=n)

    def calla(s):
        s.turno += 1; s.sonando = None; s.cerebro.calla()
        if s.voz: s.voz.calla()

    def _oye(s, t, hablaba):
        """Llega una frase del micrófono."""
        llama, r = para_sofia(t); o = entiende(r if llama else t)
        print('OIDO', t, '|', llama, hablaba, flush=True)
        if s.dormida:
            if llama and (not r or o and o[0] in ('despertar', 'saludo')): s.dormida = False; s.cola.put(('di', '', True))
            return
        if hablaba or s.voz.hablando or s.voz.pendientes:       # puede ser su propia voz: solo atiende a «para» o a su nombre
            if o and o[0] == 'calla' or s.sonando and llama: s.calla(); s.pinta(oido=t); return
            if not llama or s._eco(t): return
            s.calla()
        if s.sonando: s.sonando = None; s.calla()
        if not llama and not s._escuchando(): s.pinta(oido=t, ignorada=True); return
        if s.pensando and o and o[0] == 'calla': s.calla(); return
        s.pinta(oido=t); s.cola.put(('di', r if llama else t, llama))

    def _eco(s, t):
        """¿Es lo que está diciendo ella misma, que le vuelve por el micrófono?"""
        p = llano(t).split()
        return len(p) < 2 or ' '.join(p[:3]) in ' '.join(llano(s.ultimo).split())

    def dice(s, t, habla=True, sigue=False, tarjeta=None):
        if not sigue: s.ultimo = t
        else: s.ultimo += ' ' + t
        print('DICE', t, flush=True)
        s.pinta(dice=s.ultimo, tarjeta=tarjeta)
        if habla and s.voz: s.voz.di(t)

    # ---------- qué hacer con cada frase ----------
    def _atiende(s, tipo, t, directo):
        if tipo == 'clave': return s._clave(t)
        if not t: s.hasta = time.time() + SEGUIDO + 3; s.voz.tono('dime'); s.pinta(dice='Dime…', tarjeta=None); return
        if s.dictado is not None and s._dicta(t, directo): return
        o = entiende(t); e, s.espera = s.espera, None
        if e:
            if time.time() > e['t']: e = None
            elif e['q'] == 'seguro':
                if o and o[0] == 'si' or o and o[0] == e.get('o'): return e['f']()
                if o and o[0] in ('no', 'calla'): return s.dice('Vale, no hago nada.')
            elif e['q'] == 'nota':
                if o and o[0] in ('calla', 'no'): return s.dice('Vale.')
                return s.o_apuntar({'texto': t})
            elif e['q'] == 'wifi' and o and o[0] == 'numero': return s._wifi_n(e['l'], o[1]['n'])
        if o and hasattr(s, 'o_' + o[0]): return getattr(s, 'o_' + o[0])(o[1])
        s._ia(t)

    def _ia(s, t):
        if not s.cerebro.listo:
            return s.dice(f'Eso no lo sé contestar, porque {s.cerebro.motivo}. Las órdenes sí me las sé.' if s.cerebro.motivo else 'Mi inteligencia todavía se está despertando. Dame un minuto. Mientras, puedo hacer las demás cosas.')
        h = datetime.datetime.now(); mio = s.turno
        d = f"Hoy es {la_fecha(h)} y son {la_hora(h)}."
        if s.aj['nombre']: d += f" La persona se llama {s.aj['nombre']}."
        d += ' Notas guardadas: ' + ('; '.join(f"{i + 1}, {n['x'][:90]}" for i, n in enumerate(s.notas[-12:])) or 'ninguna') + '.'
        todo = pend = ''; primera = True
        s.pinta(dice='', tarjeta=None)
        for c in s.cerebro.pregunta(t, d):
            if mio != s.turno: return
            todo += c; pend += c
            if 'ORDEN:'.startswith(todo.strip()[:6]): continue      # aún puede ser una orden
            m = re.match(r'(.*?[.!?…])\s+(.*)$', pend, re.S)
            if m and len(m[1]) > 12:
                if primera and s._presume(m[1]): return s._no_se()
                s.dice(m[1], sigue=not primera); primera = False; pend = m[2]
        if mio != s.turno: return
        todo = todo.strip()
        if todo.startswith('ORDEN:'):
            o = entiende(todo[6:].strip().splitlines()[0]) if todo[6:].strip() else None
            if o and hasattr(s, 'o_' + o[0]): return getattr(s, 'o_' + o[0])(o[1])
            return s._no_se()
        if primera and s._presume(todo): return s._no_se()
        if pend.strip(): s.dice(pend.strip(), sigue=not primera)
        elif primera: s._no_se()

    @staticmethod
    def _presume(t):
        """¿Dice que ha hecho algo? Solo hacen cosas las órdenes, así que sería mentira."""
        return re.search(r'\b(?:ya (?:lo |la )?he|(?:lo |la )?he (?:apuntado|guardado|puesto|subido|bajado|apagado|anotado)|apunto|anoto|apagaré|apago|subo|bajo el|pondré|te avisaré|busco)\b', t, re.I)

    def _no_se(s): s.cerebro.olvida(); s.dice('No estoy segura de qué quieres que haga. Dímelo de otra forma.')

    def _seguro(s, pregunta, f, o=None): s.espera = {'q': 'seguro', 'f': f, 'o': o,      # repetir la orden también vale como «sí»
                                                          't': time.time() + 40}; s.dice(pregunta)

    # ---------- órdenes ----------
    def o_calla(s, d): s.calla(); s.hasta = 0; s.pinta(dice='', tarjeta=None)
    def o_si(s, d): s.dice('Dime.')
    def o_no(s, d): s.dice('Vale.')
    def o_saludo(s, d): s.dice(f"¡Hola{', ' + s.aj['nombre'] if s.aj['nombre'] else ''}! Dime.")
    def o_adios(s, d): s.dice('Hasta luego. Si quieres que apague el ordenador, dímelo.'); 
    def o_despertar(s, d): s.dice('Aquí estoy, dime.')
    def o_dormir(s, d): s.dormida = True; s.dice('Vale, dejo de atender. Cuando me necesites, di: Sofía, despierta.')
    def o_repite(s, d): s.dice(s.ultimo or 'Aún no he dicho nada.')

    def o_ayuda(s, d):
        s.dice('Puedo contestar preguntas, apuntar notas, poner avisos, hacer cuentas, escribir lo que me dictes, y buscar en internet o poner música si hay conexión. También manejo el volumen, el brillo, el wifi y el apagado. Tú solo di: Sofía, y lo que quieras.', tarjeta={'t': 'Prueba a decir «Sofía…»', 'l': [
            '¿qué hora es?', 'apunta comprar pan', 'avísame en diez minutos', '¿cuánto es 35 por 12?', 'empieza el dictado', 'busca recetas de paella', 'pon música de Estopa', 'sube el volumen', 'conéctate al wifi', 'cuéntame un cuento', 'apaga el ordenador']})

    def o_velocidad(s, d):
        s.voz.vel = s.aj['vel'] = min(1.5, max(.7, s.voz.vel + .15 * d['n'])); guarda('ajustes', s.aj); s.dice('Vale, ¿así mejor?')

    def o_nombre(s, d):
        s.aj['nombre'] = d['texto'][:1].upper() + d['texto'][1:]; guarda('ajustes', s.aj); s.pinta(nombre=s.aj['nombre']); s.dice(f"Encantada, {s.aj['nombre']}.")

    def o_hora(s, d): h = datetime.datetime.now(); s.dice(f"{'Es' if h.hour in (1, 13) else 'Son'} {la_hora(h)}.")
    def o_fecha(s, d): s.dice(f'Hoy es {la_fecha(datetime.datetime.now())}.')
    def o_cuenta(s, d): s.dice('No se puede dividir entre cero.' if d['r'] == 'cero' else f"Son {bonito(d['r'])}.")

    # notas
    def o_apuntar(s, d):
        if not d['texto']: s.espera = {'q': 'nota', 't': time.time() + 40}; return s.dice('¿Qué apunto?')
        x = d['texto'][:1].upper() + d['texto'][1:]
        s.notas.append({'x': x, 't': int(time.time())}); guarda('notas', s.notas); s.dice(f'Apuntado: {x}.', tarjeta=s._t_notas())

    def _t_notas(s): return {'t': 'Tus notas', 'l': [n['x'] for n in s.notas], 'n': True}

    def o_notas(s, d):
        if not s.notas: return s.dice('No tienes ninguna nota.')
        n = len(s.notas); s.dice(f"Tienes {'una nota' if n == 1 else f'{n} notas'}. " + ' '.join(f"{i + 1}: {x['x']}." for i, x in enumerate(s.notas)), tarjeta=s._t_notas())

    def o_borrar_nota(s, d):
        i = len(s.notas) - 1 if d['n'] == -1 else d['n'] - 1
        if not 0 <= i < len(s.notas): return s.dice('No tengo esa nota.')
        x = s.notas.pop(i); guarda('notas', s.notas); s.dice(f"Borrada: {x['x']}.", tarjeta=s._t_notas())

    def o_borrar_notas(s, d):
        def f(): s.notas.clear(); guarda('notas', s.notas); s.dice('Hecho. No queda ninguna nota.')
        if s.notas: s._seguro(f"¿Seguro que borro {'la única nota' if len(s.notas) == 1 else f'las {len(s.notas)} notas'}?", f)
        else: s.dice('No tienes ninguna nota.')

    # avisos
    def o_aviso(s, d):
        h = datetime.datetime.now()
        if d['seg']: t = h + datetime.timedelta(seconds=d['seg']); x = f"dentro de {dura(d['seg'])}"
        elif d['hora']:
            H, m, claro = d['hora']; t = h.replace(hour=H, minute=m, second=0, microsecond=0)
            if d['mañana'] and t.date() == h.date(): t += datetime.timedelta(days=1)
            elif t <= h: t += datetime.timedelta(hours=12) if not claro and H < 12 and t + datetime.timedelta(hours=12) > h else datetime.timedelta(days=1)
            x = ('mañana ' if t.date() > h.date() else 'hoy ') + 'a ' + la_hora(t)
        else: return s.dice('¿Para cuándo? Di, por ejemplo: avísame en diez minutos.')
        s.avisos.append({'t': t.timestamp(), 'texto': d['texto'][:1].upper() + d['texto'][1:]}); guarda('avisos', s.avisos)
        s.dice(f"Vale, te aviso {x}{': ' + d['texto'] if d['texto'] else ''}." + (' Recuerda que el ordenador tiene que seguir encendido.' if (t - h).seconds > 3600 or (t - h).days else ''))

    def o_avisos(s, d):
        if not s.avisos: return s.dice('No tienes ningún aviso puesto.')
        s.dice(' '.join(f"Quedan {dura(a['t'] - time.time())} para {'el aviso' if not a['texto'] else a['texto']}." for a in sorted(s.avisos, key=lambda a: a['t'])[:5]))

    def o_quitar_avisos(s, d):
        s.sonando = None; n = len(s.avisos); s.avisos.clear(); guarda('avisos', s.avisos); s.dice('Avisos quitados.' if n else 'No había ningún aviso.')

    # dictado y documentos
    def _docs(s): return sorted(glob.glob(DATOS + '/documentos/*.txt'), key=os.path.getmtime)

    def o_dictar(s, d): s.dictado = []; s.dice('Te escucho. Di lo que quieras escribir. Para terminar, di: fin del dictado.', tarjeta={'t': 'Dictado · di «fin del dictado» para guardar', 'p': ''})

    def _dicta(s, t, directo):
        """Apunta lo dictado. Devuelve False si era otra orden para SOFIA (guarda el texto y la hace)."""
        ll = llano(t); o = entiende(t) if directo else None
        fin = len(ll.split()) <= 6 and re.search(r'dictado$|^(?:fin|final|termina|terminar|terminado|he terminado|ya he terminado|ya esta)$', ll) or directo and re.search(r'^(?:termina|acaba|guarda|para|ya|fin)', ll)
        if fin or o:
            x, s.dictado = s.dictado, None
            if not x:
                if not fin: return False
                s.dice('No has dictado nada, así que no guardo nada.'); return True
            n = 1
            while os.path.exists(f'{DATOS}/documentos/Documento {n}.txt'): n += 1
            escribe(f'{DATOS}/documentos/Documento {n}.txt', ''.join(x).strip() + '\n')
            s.dice(f'Guardado como documento {n}.', tarjeta={'t': f'Documento {n}', 'p': ''.join(x).strip()}); return bool(fin)
        if re.fullmatch(r'borra (?:eso|lo ultimo|la ultima frase)', ll):
            if s.dictado: s.dictado.pop()
        elif ll in ('punto y aparte', 'nueva linea', 'nuevo parrafo'): s.dictado.append('\n\n')
        else: x = t.strip(); s.dictado.append(x[:1].upper() + x[1:] + ('' if x[-1:] in '.!?,' else '.') + ' ')
        s.voz.tono('vale'); s.pinta(dice='', tarjeta={'t': 'Dictado · di «fin del dictado» para guardar', 'p': ''.join(s.dictado).strip()}); return True

    def o_documentos(s, d):
        l = s._docs()
        if not l: return s.dice('No tienes documentos. Di: empieza el dictado, y escribo lo que me digas.')
        s.dice(f"Tienes {'un documento' if len(l) == 1 else f'{len(l)} documentos'}. Di: abre el documento, y su número.", tarjeta={'t': 'Tus documentos', 'n': True, 'l': [open(f).read(70).strip().replace('\n', ' ') + '…' for f in l]})

    def _doc(s, n):
        l = s._docs(); i = len(l) - 1 if n == -1 else n - 1
        return l[i] if 0 <= i < len(l) else None

    def o_documento(s, d):
        f = s._doc(d['n'])
        if not f: return s.dice('No tengo ese documento.')
        x = open(f).read().strip(); k = {'t': os.path.basename(f)[:-4], 'p': x}
        s.dice(x if d['leer'] else 'Aquí lo tienes. Si quieres, di: léeme el documento.', tarjeta=k)
        if d['leer']: s.pinta(dice='', tarjeta=k)

    def o_borrar_documento(s, d):
        f = s._doc(d['n'])
        if not f: return s.dice('No tengo ese documento.')
        def b(): os.remove(f); s.dice('Borrado.')
        s._seguro(f'¿Seguro que borro el {os.path.basename(f)[:-4].lower()}?', b)

    # ordenador
    def o_volumen(s, d):
        v = s.aj['volumen'] = max(0, min(100, d['a'] if 'a' in d else s.aj['volumen'] + d['mas'])); guarda('ajustes', s.aj)
        manda('pactl', 'set-sink-mute', '@DEFAULT_SINK@', '0'); c, _ = manda('pactl', 'set-sink-volume', '@DEFAULT_SINK@', f'{v}%')
        s.dice('No encuentro los altavoces.' if c else f'Volumen al {v} por ciento.')

    def o_brillo(s, d):
        b = sorted(glob.glob('/sys/class/backlight/*'))
        if not b: return s.dice('En esta pantalla no puedo cambiar el brillo. Usa los botones del monitor.')
        b = b[0]; m = int(leef(b + '/max_brightness') or 100); a = round(int(leef(b + '/brightness') or 0) * 100 / m)
        a = max(5, min(100, d['a'] if 'a' in d else a + d['mas']))
        c, _ = manda('busctl', 'call', 'org.freedesktop.login1', '/org/freedesktop/login1/session/auto', 'org.freedesktop.login1.Session', 'SetBrightness', 'ssu', 'backlight', os.path.basename(b), str(m * a // 100))
        s.dice('No he podido cambiar el brillo.' if c else f'Brillo al {a} por ciento.')

    @staticmethod
    def bateria():
        for b in sorted(glob.glob('/sys/class/power_supply/*')):
            if leef(b + '/type') == 'Battery' and leef(b + '/scope') != 'Device' and leef(b + '/capacity'):
                return {'n': int(leef(b + '/capacity')), 'carga': leef(b + '/status') in ('Charging', 'Full', 'Not charging')}
        return None

    def o_bateria(s, d):
        b = s.bateria(); s.dice(f"Queda un {b['n']} por ciento de batería{', y está enchufado' if b['carga'] else ''}." if b else 'Este ordenador no tiene batería.')

    def o_equipo(s, d):
        from cerebro import memoria_gb
        m = re.search(r'model name\s*: (.*)', leef('/proc/cpuinfo')); cpu = re.sub(r'\((?:R|TM)\)|CPU|@.*', '', m[1] if m else 'desconocido'); cpu = re.sub(r'\s+', ' ', cpu).strip()
        li = re.search(r'MemAvailable:\s*(\d+)', leef('/proc/meminfo')); modelo = ' '.join(leef('/sys/class/dmi/id/' + x) for x in ('sys_vendor', 'product_name')).strip()
        s.dice(f"Este ordenador tiene {os.cpu_count()} núcleos y {round(memoria_gb())} gigas de memoria, con {bonito(round(int(li[1]) / 1048576, 1))} libres.", tarjeta={'t': modelo or 'Ordenador', 'l': [f'Procesador: {cpu}', f'Memoria: {round(memoria_gb())} GB', 'Disco del ordenador: no lo toco']})

    def _adios(s, orden, t):
        s.dice(t); time.sleep(.3)
        f = time.time() + 15
        while s.voz.pendientes and time.time() < f: time.sleep(.1)
        s.pinta(apagando=True); os.sync(); manda('systemctl', orden)

    def o_apagar(s, d): s._seguro('¿Apago el ordenador? Di sí o no.', lambda: s._adios('poweroff', 'Hasta luego. Cuando se apague, ya puedes quitar el pendrive.'), 'apagar')
    def o_reiniciar(s, d): s._seguro('¿Reinicio el ordenador? Di sí o no.', lambda: s._adios('reboot', 'Ahora vuelvo.'), 'reiniciar')

    # wifi
    def _red(s): return manda('nmcli', '-t', '-f', 'STATE', 'general')[1].startswith('connected')

    def o_wifi_estado(s, d):
        _, r = manda('nmcli', '-t', '-f', 'NAME,TYPE', 'con', 'show', '--active')
        w = [x.rsplit(':', 1)[0] for x in r.splitlines() if x.endswith('wireless')]
        s.dice(f'Estás conectado al wifi {w[0]}.' if w else 'Tienes internet por cable.' if 'ethernet' in r else 'No hay conexión. Di: conéctate al wifi.')

    def o_wifi(s, d):
        if 'wifi' not in manda('nmcli', '-t', '-f', 'TYPE', 'dev')[1]: return s.dice('Este ordenador no tiene wifi, o no lo reconozco. Prueba con un cable de red.')
        manda('nmcli', 'radio', 'wifi', 'on'); s.dice('Buscando redes.')
        _, r = manda('nmcli', '-t', '-f', 'SIGNAL,SECURITY,SSID', 'dev', 'wifi', 'list', '--rescan', 'yes', t=25); v = {}
        for l in r.splitlines():
            a, sec, n = l.split(':', 2); n = n.replace('\\:', ':')
            if n and n not in v: v[n] = {'n': n, 'clave': sec not in ('', '--')}
        l = list(v.values())[:8]
        if not l: return s.dice('No encuentro ninguna red.')
        s.espera = {'q': 'wifi', 'l': l, 't': time.time() + 90}
        s.dice('He encontrado estas redes. Dime el número. ' + ' '.join(f"{i + 1}: {x['n']}." for i, x in enumerate(l[:4])), tarjeta={'t': 'Redes wifi · di el número', 'l': [x['n'] for x in l], 'n': True})

    def _wifi_n(s, l, n):
        if not 1 <= n <= len(l): return s.dice('Ese número no está en la lista.')
        x = l[n - 1]; s.red = x['n']
        if manda('nmcli', '-t', 'con', 'show', x['n'])[0] == 0 and manda('nmcli', 'con', 'up', x['n'], t=45)[0] == 0: return s.dice('Conectado. Ya hay internet.')
        if x['clave']: GLib.idle_add(lambda: s.cara.grab_focus() and False); s.pinta(clave=x['n']); return s.dice(f"Escribe la contraseña de {x['n']} con el teclado. Solo hace falta esta vez.")
        s._clave('')

    def _clave(s, c):
        s.dice('Conectando.'); n = s.red
        r, _ = manda('nmcli', 'dev', 'wifi', 'connect', n, *(['password', c] if c else []), t=60)
        if r: manda('nmcli', 'con', 'delete', n)
        s.dice('No he podido conectar. Mira si la contraseña está bien y di: conéctate al wifi.' if r else 'Conectado. Ya hay internet, y la próxima vez me conecto sola.'); s._barra()

    # internet
    def _ve(s, url, t):
        if not s._red(): return s.dice('No hay internet. Di: conéctate al wifi, o enchufa un cable de red.')
        def f(): s.hay_web = True; s.web.set_size_request(-1, s.get_size()[1] - 150); s.web.show(); s.web.load_uri(url); s.pinta(web=True); return False
        GLib.idle_add(f); s.dice(t)

    def o_web_inicio(s, d): s._ve('https://duckduckgo.com/?kl=es-es', 'Aquí tienes internet. Di: busca, y lo que quieras.')
    def o_web(s, d): s._ve(d['url'], f"Abriendo {d['nombre']}.")

    def o_buscar(s, d):
        q = urllib.parse.quote_plus(d['texto'])
        s._ve(f'https://www.youtube.com/results?search_query={q}' if d.get('en') else f'https://duckduckgo.com/?kl=es-es&q={q}', f"Buscando {d['texto']}. Di: números, para elegir.")

    def _js(s, c, f):
        def fin(v, r):
            try: x = v.evaluate_javascript_finish(r).to_string()
            except GLib.Error: x = '0'
            threading.Thread(target=f, args=(x,), daemon=True).start()
        GLib.idle_add(lambda: s.web.evaluate_javascript(c, -1, None, None, None, fin) and False)

    def _con_web(s):
        if not s.hay_web: s.dice('Ahora no hay ninguna página abierta.')
        return s.hay_web

    def o_web_cerrar(s, d):
        if not s.hay_web: return s.pinta(dice='', tarjeta=None)
        def f(): s.hay_web = False; s.web.load_uri('about:blank'); s.web.hide(); s.pinta(web=False); s.cara.grab_focus(); return False
        GLib.idle_add(f); s.dice('Cerrado.')

    def o_web_atras(s, d):
        if s._con_web(): GLib.idle_add(lambda: s.web.go_back() and False)
    def o_web_mover(s, d):
        if s.hay_web: s._js(f"document.querySelectorAll('.sofia-n').forEach(e=>e.remove());scrollBy({{top:innerHeight*.8*{d['n']},behavior:'smooth'}});1", lambda x: None); s.hasta = time.time() + SEGUIDO
        else: s.o_volumen({'mas': -15 * d['n']})       # «sube» y «baja» sin página: el volumen
    def o_web_numeros(s, d):
        if s._con_web(): s._js(PAGINA_JS['numeros'], lambda x: s.dice('Dime: pulsa, y el número.' if x not in ('0', 'undefined') else 'No veo nada que pulsar.'))
    def o_numero(s, d):
        if s.hay_web: s._js(PAGINA_JS['pulsa_n'] % (d['n'] - 1), lambda x: None if x == '1' else s.dice('Primero di: números, y luego el que quieras.'))
        else: s.dice('¿Qué quieres hacer con ese número?')
    def o_web_pulsa(s, d):
        if s._con_web(): s._js(PAGINA_JS['pulsa_t'] % json.dumps(d['texto']), lambda x: None if x == '1' else s.dice(f"No encuentro {d['texto']}. Di: números."))
    def o_web_leer(s, d):
        if s._con_web(): s._js(PAGINA_JS['lee'], lambda x: s.dice(x if len(x) > 40 else 'En esta página no encuentro texto que leer.'))

    def _carga(s, v, e):
        if e == WebKit2.LoadEvent.FINISHED and v.get_uri() != 'about:blank': s.pinta(pagina=v.get_title() or '')
    def _fallo_web(s, v, e, u, err):
        if err.matches(WebKit2.NetworkError.quark(), WebKit2.NetworkError.CANCELLED) or err.code == 102: return False
        s.dice('No he podido abrir la página.'); return False


if __name__ == '__main__':
    w = Sofia(); Gtk.main()
