"""python3 pruebas/prueba.py [carpeta de capturas]. Lo que entiende y la pantalla, con una tele de mentira."""
import json, os, re, subprocess, sys
from playwright.sync_api import sync_playwright
Q = os.path.dirname(os.path.abspath(__file__)); APP = os.path.join(Q, '..', 'app'); cap = sys.argv[1] if len(sys.argv) > 1 else None
sys.path.insert(0, os.path.join(Q, '..', '..', 'sofia')); import ordenes as py
mal = 0
def ve(n, ok, x=''):
    global mal
    if not ok: mal += 1; print('MAL', n, x)
F = [('Sofía, ¿qué hora es?', 'hora'), ('Qué día es hoy', 'fecha'), ('Apunta comprar pan', 'apuntar', {'texto': 'comprar pan'}), ('Apúntame que mañana traigo los guantes, por favor', 'apuntar', {'texto': 'mañana traigo los guantes'}),
 ('Apunta', 'apuntar', {'texto': ''}), ('Léeme mis notas', 'notas'), ('Borra la nota dos', 'borrarNota', {'n': 2}), ('Borra la última nota', 'borrarNota', {'n': -1}), ('Borra todas las notas', 'borrarNotas'),
 ('Cuánto es treinta y cinco por doce', 'cuenta', {'r': 420}), ('Cuánto es el 21 % de 800', 'cuenta', {'r': 168}), ('Cuánto es 3,5 por 2', 'cuenta', {'r': 7}), ('Cuánto es cinco entre cero', 'cuenta', {'r': 'cero'}), ('¿Cuánto son 1.200 más 300?', 'cuenta', {'r': 1500}),
 ('Cuánto es 35 x 12', 'cuenta', {'r': 420}), ('Avísame en media hora de sacar la pizza', 'aviso', {'seg': 1800, 'texto': 'sacar la pizza'}), ('Avísame en 10 minutos', 'aviso', {'seg': 600}), ('Despiértame mañana a las siete y cuarto', 'aviso', {'hora': [7, 15, False], 'manana': True}),
 ('Pon una alarma a las 8:30 de la tarde', 'aviso', {'hora': [20, 30, True]}), ('Recuérdame dentro de una hora y media que llame a mi madre', 'aviso', {'seg': 5400, 'texto': 'llame a mi madre'}), ('Quita la alarma', 'quitarAvisos'), ('Cuánto queda', 'avisos'),
 ('Sube el volumen', 'volumen', {'mas': 10}), ('Baja', 'volumen', {'mas': -10}), ('Pon el volumen al veinte', 'volumen', {'a': 20}), ('Quita el sonido', 'volumen', {'a': 0}), ('No te oigo', 'volumen', {'mas': 10}),
 ('Pon música de Camilo Sesto', 'youtube', {'texto': 'música de Camilo Sesto'}), ('Pon una canción de Estopa', 'youtube', {'texto': 'música de Estopa'}), ('Pon a Rocío Jurado en YouTube', 'youtube'), ('Pon Rocío Jurado en YouTube', 'youtube', {'texto': 'Rocío Jurado'}),
 ('Busca en YouTube recetas de paella', 'youtube', {'texto': 'recetas de paella'}), ('Busca dibujos de Bluey', 'youtube', {'texto': 'dibujos de Bluey'}), ('Abre Netflix', 'abrir', {'texto': 'Netflix'}), ('Pon Netflix', 'poner', {'texto': 'Netflix'}), ('Abre la Play Store', 'abrir', {'texto': 'Play Store'}),
 ('Pon la tele', 'tele'), ('Ajustes', 'ajustes'), ('Abre los ajustes de la tele', 'ajustes'), ('Qué apps tengo', 'apps'), ('Me llamo Álvaro', 'nombre', {'texto': 'Álvaro'}), ('¿Qué puedes hacer?', 'ayuda'), ('Hola, Sofía', 'saludo'), ('Sofía', 'saludo'), ('Adiós', 'adios'),
 ('Sí', 'si'), ('Sí, por favor', 'si'), ('No', 'no'), ('Cállate', 'calla'), ('Repite', 'repite'), ('Apaga la tele', 'apagar'), ('Muchas gracias', 'gracias'), ('¿Quién eres?', 'quien'), ('Prueba el micrófono', 'prueba'),
 ('Cuál es la capital de Francia', 'duda', {'texto': 'capital de Francia'}), ('Por qué el cielo es azul', 'duda'), ('Cómo se hace una tortilla', None), ('Qué echan en la tele', None), ('Cuéntame un chiste', None),
 ('¿Qué tiempo hace?', 'tiempo', {'dia': 0, 'lugar': ''}), ('¿Qué tiempo hace mañana en Valencia?', 'tiempo', {'dia': 1, 'lugar': 'Valencia'}), ('Qué tiempo hará en Alcalá de Henares el sábado', 'tiempo', {'dia': 'sabado', 'lugar': 'Alcalá de Henares'}), ('El tiempo de Palma de Mallorca para pasado mañana', 'tiempo', {'dia': 2, 'lugar': 'Palma de Mallorca'}),
 ('Va a llover mañana', 'tiempo', {'dia': 1, 'lugar': ''}), ('¿Va a llover este fin de semana?', 'tiempo', {'dia': 'finde', 'lugar': ''}), ('El tiempo', 'tiempo'), ('Dime el tiempo para mañana por la tarde', 'tiempo', {'dia': 1, 'lugar': ''}), ('Hace frío en la calle', 'tiempo', {'lugar': ''}), ('Hace frío en León', 'tiempo', {'lugar': 'León'}), ('Qué tiempo hace esta mañana', 'tiempo', {'dia': 0}),
 ('El tiempo de esta semana', 'tiempo', {'dia': 'semana', 'lugar': ''}), ('Cuántos grados hace', 'tiempo'), ('Busca el tiempo en A Coruña', 'tiempo', {'lugar': 'A Coruña'}), ('Sofía, qué tiempo hace en Soria hoy', 'tiempo', {'dia': 0, 'lugar': 'Soria'}), ('Cuánto tiempo queda', 'avisos'), ('Vivo en Sueca', 'ciudad', {'texto': 'Sueca'}), ('Cambia mi ciudad a Gandía', 'ciudad', {'texto': 'Gandía'}),
 ('¿Quién es Rafa Nadal?', 'wiki', {'texto': 'Rafa Nadal'}), ('Quién fue Cervantes', 'wiki', {'texto': 'Cervantes'}), ('¿Qué es la fotosíntesis?', 'wiki', {'texto': 'fotosíntesis'}), ('Háblame de los delfines', 'wiki', {'texto': 'delfines'}), ('Cuéntame algo sobre Egipto', 'wiki', {'texto': 'Egipto'}), ('Busca en Wikipedia la Alhambra', 'wiki', {'texto': 'Alhambra'}), ('Busca la Alhambra en Wikipedia', 'wiki', {'texto': 'Alhambra'}), ('Qué es la lluvia', 'wiki', {'texto': 'lluvia'}), ('Sigue', 'mas'),
 ('Abre el juego Sofía', 'juego'), ('Abre el Juego de Sofía', 'juego'), ('Sofía, abre el juego', 'juego'), ('Vamos a jugar', 'juego'), ('Quiero jugar a Saltos', 'juego', {'cual': 'saltos'}), ('Pon Saltos', 'juego', {'cual': 'saltos'}), ('Abre Parejas', 'juego', {'cual': 'parejas'}), ('Quiero jugar a las parejas', 'juego', {'cual': 'parejas'}), ('Abre el juego de las parejas', 'juego', {'cual': 'parejas'}), ('Abre juego Sofía, por favor', 'juego'), ('Jugar', 'juego'), ('Abre Juego de Tronos', 'abrir', {'texto': 'Juego de Tronos'}), ('Pon Juego de Tronos', 'poner'), ('¿Quién inventó el juego de la oca?', 'duda'),
 ('Quita la IA', 'ponIA', {'si': False}), ('Activa la inteligencia artificial', 'ponIA', {'si': True}), ('Pregunta a la IA cómo se hace el pan', 'ia', {'texto': 'cómo se hace el pan'})]
CU = ['dos mil trescientos mas cuarenta y cinco', 'cien entre ocho', 'diez menos tres por dos', 'la mitad de ciento cincuenta', 'raiz cuadrada de 81', 'el triple de 14', 'menos', '21 por ciento de 800', 'dos millones mas uno', '7 menos', '-3 mas 5']
DU = ['tres cuartos de hora', 'un cuarto de hora', 'una hora y media', 'dos minutos y media', '90 segundos', 'media hora', 'nada']; HO = ['a las ocho menos cuarto', 'a las doce de la noche', 'a la una y media', 'a las 13:05', 'a las 8 y 70', 'hola']
BO = [1234567.5, -12345, 420, 1234, .1 + .2]
AP = [{'n': x, 'p': 'p.' + x} for x in ('YouTube', 'Netflix', 'Prime Video', 'YouTube Kids', 'Disney+', 'Google Play Store', 'RTVE Play', 'Max')]
BA = [('netflix', 'Netflix'), ('nesflis', 'Netflix'), ('you tube', 'YouTube'), ('YouTube Kids', 'YouTube Kids'), ('Prime', 'Prime Video'), ('amazon prime', 'Prime Video'), ('disney plus', 'Disney+'), ('Disney', 'Disney+'), ('Play Store', 'Google Play Store'), ('HBO', 'Max'), ('rtve', 'RTVE Play'), ('tiktok', None), ('a', None), ('Estopa', None)]
js = "const L=require(process.argv[1]),d=JSON.parse(require('fs').readFileSync(0));console.log(JSON.stringify({f:d.f.map(L.entiende),c:d.c.map(L.cuenta),d:d.d.map(L.duracion),h:d.h.map(L.horaDe),b:d.b.map(L.bonito),a:d.a.map(x=>L.buscaApp(x,d.ap))}))"
R = json.loads(subprocess.run(['node', '-e', js, os.path.join(APP, 'logica.js')], input=json.dumps(dict(f=[x[0] for x in F], c=CU, d=DU, h=HO, b=BO, a=[x[0] for x in BA], ap=AP)), capture_output=True, text=True, check=True).stdout)
for (f, o, *d), r in zip(F, R['f']): ve(f, (r[0] if r else None) == o and all(r[1].get(k) == v for k, v in (d[0] if d else {}).items()), r)
for a, b in zip(CU, R['c']): ve('cuenta ' + a, py.cuenta(a) == b, (b, py.cuenta(a)))      # igual que SOFIA del pendrive
for a, b in zip(DU, R['d']): ve('duración ' + a, py.duracion(a) == b, (b, py.duracion(a)))
for a, b in zip(HO, R['h']): ve('hora ' + a, (list(py.hora_de(a)) if py.hora_de(a) else None) == b, (b, py.hora_de(a)))
for a, b in zip(BO, R['b']): ve('número', py.bonito(a) == b, (a, b))
for (a, e), b in zip(BA, R['a']): ve('app ' + a, (b or {}).get('n') == e, b)

T = json.loads(subprocess.run(['node', '-e', '''const I=require(process.argv[1]),d=['2027-01-01','2027-01-02','2027-01-03','2027-01-04','2027-01-05','2027-01-06','2027-01-07','2027-01-08'],p={current:{temperature_2m:-1.2,weather_code:3},daily:{time:d,weather_code:[0,61,95,3,3,3,3,3],temperature_2m_max:[12.4,9,8,7,7,7,7,7],temperature_2m_min:[-2.6,1,1,1,1,1,1,1],precipitation_probability_max:[0,80,100,5,5,5,5,null]}},L={n:'Soria'};
const s={current:p.current,daily:{}};for(const k in p.daily)s.daily[k]=p.daily[k].slice(2);console.log(JSON.stringify({h:I.cuentaTiempo(L,p,0),m:I.cuentaTiempo(L,p,1).dice,f:I.cuentaTiempo(L,p,'finde').dice,d:I.cuentaTiempo(L,s,'finde').dice,x:I.cuentaTiempo(L,p,'miercoles').dice,
w:I.trozos('Rafael Nadal Parera (Manacor, 3 de junio de 1986 [nota (1)]) es un extenista español. Nació en el s. XX y fue entrenado por J. C. Ferrero en EE. UU. durante años. '+'Otra frase más para llenar el hueco. '.repeat(14))}))''', os.path.join(APP, 'internet.js')], capture_output=True, text=True, check=True).stdout)
ve('hoy', T['h']['dice'] == 'En Soria: Ahora hay menos 1 grado. Hoy, despejado, máxima de 12 y mínima de menos 3, sin lluvia.', T['h']['dice']); ve('mañana', T['m'] == 'En Soria: Mañana, con lluvia débil, máxima de 9 y mínima de 1, lluvia al 80 %.', T['m'])
ve('finde', 'Mañana' in T['f'] and 'El domingo, con tormenta' in T['f'] and T['f'].count('máxima') == 2, T['f']); ve('finde en domingo', T['d'].count('máxima') == 1 and 'Hoy' in T['d'], T['d']); ve('día con tilde', 'El miércoles' in T['x'], T['x'])
ve('Wikipedia se lee bien', T['w'][0].startswith('Rafael Nadal Parera es un extenista español. Nació en el s. XX y fue entrenado por J. C. Ferrero en EE. UU. durante años.') and max(map(len, T['w'])) < 490 and len(T['w']) > 1, T['w'])

FALSA = """window.H=[];window.VOL=20;const ap=%s;window.AppSofia={di:(t,i)=>{H.push('di '+t);window.ID=i},calla(){},escucha:f=>H.push('escucha '+f),noEscuches:()=>H.push('no'),escribe:()=>H.push('escribe'),sal:()=>H.push('sal'),
apps:()=>JSON.stringify(ap),abre:p=>{H.push('abre '+p);return true},youtube:q=>{H.push('yt '+q);return true},tele:()=>{H.push('tele');return true},juego:c=>{H.push('juego '+c);return true},ajustes:()=>{H.push('ajustes');return true},volumen:n=>{if(n>=0&&VOL>=0)VOL=n;return VOL},
datos:()=>JSON.stringify({modelo:'Expressluck INVES SMART TV',android:'14',ram:1414,chip:'armeabi-v7a',servicios:['com.google.android.katniss','com.google.android.tts'],ventana:'com.google.android.tts',normal:true,permiso:true,voz:true,micro:false,version:'0.4'})};""" % json.dumps(AP)
with sync_playwright() as p:
    b = p.chromium.launch(**({"executable_path": "/opt/pw-browsers/chromium"} if os.path.exists("/opt/pw-browsers/chromium") else {})); c = b.new_context(viewport={'width': 960, 'height': 540}); c.add_init_script(FALSA); g = c.new_page(); er = []; g.on('pageerror', lambda e: er.append(str(e)))
    PIDE = []; modo = {'x': 'bien', 'ia': None}; IAS = []
    PAG = [{'title': 'Nadal', 'index': 1, 'extract': 'Nadal puede referirse a varias cosas distintas y a otras.', 'pageprops': {'disambiguation': ''}}, {'title': 'Carlos Moyá', 'index': 2, 'extract': 'Carlos Moyá es un extenista español nacido en Palma.'},
           {'title': 'Rafa Nadal', 'index': 3, 'extract': 'Rafael Nadal Parera (Manacor, 1986) es un extenista <b>español</b>. ' + 'Ganó muchos torneos importantes a lo largo de su vida. ' * 9, 'thumbnail': {'source': 'https://thumb.wikimedia.org/x.jpg'}}]
    def red(r):
        u = r.request.url; PIDE.append(u)
        if modo['x'] == 'corte': return r.abort()
        if 'sofia-ia' in u:
            IAS.append((r.request.headers, r.request.post_data_json)); x = modo['ia']; return r.fulfill(status=200 if x and 'r' in x else 502, json=x or {'e': 'fallo'}, headers={'access-control-allow-origin': '*'})
        if modo['x'] == 'nada': d = {}
        elif 'geocoding' in u: d = {'results': [{'name': 'Valencia', 'country_code': 'VE', 'population': 1619470, 'latitude': 10.16, 'longitude': -68}, {'name': 'Valencia', 'country_code': 'ES', 'population': 792492, 'latitude': 39.4739, 'longitude': -.3797, 'feature_code': 'PPLA'}]}
        elif 'open-meteo' in u:
            import datetime as h; d = {'current': {'temperature_2m': 14.3, 'weather_code': 2}, 'daily': {'time': [str(h.date.today() + h.timedelta(i)) for i in range(8)], 'weather_code': [2, 61, 0, 3, 95, 45, 71, 1], 'temperature_2m_max': [17, 15, 18, 16, 12, 11, 9, 14], 'temperature_2m_min': [8, 7, 6, 9, 5, 4, 1, 3], 'precipitation_probability_max': [5, 70, 0, 20, 90, 0, 55, 0]}}
        elif 'wikipedia' in u: d = {'query': {'pages': PAG}}
        else: return r.fulfill(status=404)
        r.fulfill(json=d, headers={'access-control-allow-origin': '*'})
    c.route(re.compile('^https://'), red)
    U = 'file://' + os.path.realpath(APP) + '/index.html'; g.goto(U)
    H = lambda: g.evaluate('H.splice(0)'); M = lambda **d: g.evaluate('d=>llega(d)', d); fin = lambda: g.evaluate('llega({fin:ID})')
    dice = lambda: g.inner_text('#dice')
    def foto(n):
        if cap: g.wait_for_timeout(500); g.screenshot(path=f'{cap}/{n}.png')
    def habla(t, f=1): H(); M(oido=t, forma=f)
    foto('tv1_inicio'); ve('bienvenida', 'Pulsa OK' in dice()); fin(); H()
    M(tecla='ok'); ve('OK escucha', H() == ['escucha 1']); M(listo=1); M(nivel=.6); M(parcial='pon música'); foto('tv2_escucha')
    habla('Pon música de Estopa'); ve('dice y abre al acabar', H() == ['di Busco música de Estopa en YouTube.']); fin(); ve('YouTube', H() == ['yt música de Estopa'])
    habla('abre nesflis'); fin(); ve('Netflix', 'abre p.Netflix' in H()); habla('abre tiktok'); ve('sin app', 'No encuentro' in dice())
    habla('sube el volumen'); ve('volumen', g.evaluate('VOL') == 30 and '30' in dice()); g.evaluate('VOL=-1'); habla('sube el volumen'); ve('volumen fijo', 'no me deja' in dice())
    habla('apunta comprar pan'); habla('apunta'); fin(); ve('dictar nota', 'escucha 1' in H()); M(oido='Llamar a Jesús.', forma=1); habla('mis notas'); ve('notas', 'comprar pan' in dice() and 'Llamar a Jesús' in dice(), dice()); foto('tv3_notas')
    habla('borra la nota uno'); fin(); ve('pregunta y escucha', 'escucha 1' in H()); M(oido='no', forma=1); ve('no borra', g.evaluate('notas.length') == 2); habla('borra la nota uno'); fin(); M(oido='sí', forma=1); ve('borra', g.evaluate('notas') == ['Llamar a Jesús'])
    habla('borra todas las notas'); M(tecla='ok'); M(oido='sí', forma=1); ve('OK durante la pregunta también vale', g.evaluate('notas.length') == 0)
    habla('borra todas las notas'); habla('apunta prueba'); habla('borra todas las notas'); habla('qué hora es'); habla('sí'); ve('un sí suelto no borra', g.evaluate('notas') == ['prueba'])
    habla('cómo se hace una tortilla'); g.wait_for_function("$('dice').textContent.includes('no lo sé')", timeout=4000); fin(); M(oido='sí', forma=1); fin(); ve('lo busca', 'yt cómo se hace una tortilla' in H())
    def hasta(t):
        try: g.wait_for_function('t=>document.querySelector("#dice").textContent.includes(t)', arg=t, timeout=4000)
        except Exception: ve('esperaba ' + t, False, dice())
    def cabe(n): ve(n + ' cabe', g.evaluate("$('tarjeta').scrollHeight<=$('tarjeta').clientHeight+2&&$('dice').scrollHeight<=$('dice').clientHeight+4&&document.documentElement.scrollHeight<=540"), g.evaluate("[$('tarjeta').scrollHeight,$('tarjeta').clientHeight,$('dice').scrollHeight,$('dice').clientHeight]"))
    habla('qué tiempo hace'); ve('pide la ciudad', 'ciudad' in dice()); fin(); M(oido='En Valencia.', forma=1); hasta('Ahora hay 14 grados'); ve('la de España', g.evaluate("lee('ciudad').lat") == 39.47); cabe('el tiempo'); foto('tv5_tiempo')
    PIDE.clear(); habla('va a llover mañana'); hasta('lluvia al 70 %'); ve('ya no busca la ciudad', len(PIDE) == 1 and 'geocoding' not in PIDE[0], PIDE); habla('qué tiempo hace en Soria'); hasta('Ahora'); ve('otra ciudad no cambia la suya', g.evaluate("lee('ciudad').n") == 'Valencia')
    habla('quién es Rafa Nadal'); hasta('Rafa Nadal'); ve('lo dice entero y sin interpretar', 'di Rafael Nadal Parera es un extenista <b>español</b>. Ganó' in '|'.join(H()) and 'extenista <b>' in g.inner_text('#tarjeta')); ve('título exacto, sin desambiguación', g.inner_text('#tarjeta h2') == 'Rafa Nadal' and not g.evaluate("!!document.querySelector('#tarjeta b')")); cabe('Wikipedia'); foto('tv6_wiki'); habla('sigue'); x = '|'.join(H()); ve('sigue', 'Ganó' in x and 'Rafael' not in x and 'Ganó' in g.inner_text('#tarjeta'), x)
    habla('cuál es la capital de Francia'); hasta('No lo sé seguro. En Wikipedia sale')
    modo['ia'] = {'r': 'Porque el aire <b>dispersa</b> más la luz azul que la roja.'}; IAS.clear(); habla('Sofía, ¿por qué el cielo es azul?'); hasta('dispersa'); x = g.inner_text('#tarjeta')
    ve('avisa de que es una IA', 'puede equivocarse' in x and '<b>' in x and 'azul' in x, x); ve('solo manda la pregunta', IAS[0][1] == {'p': '¿por qué el cielo es azul?', 'h': []} and 'text/plain' in IAS[0][0]['content-type'], IAS); cabe('IA corta'); foto('tv8_ia')
    modo['ia'] = {'r': 'Bate los huevos, fríe la patata despacio y cuájalo todo junto en la sartén. ' * 8}; habla('y al atardecer'); hasta('Te cuento'); ve('recuerda la conversación', len(IAS[1][1]['h']) == 1 and 'dispersa' in IAS[1][1]['h'][0][1]); cabe('IA larga'); foto('tv9_ia')
    habla('sigue'); hasta('Te cuento'); g.wait_for_timeout(200); ve('sigue pregunta a la IA', IAS[-1][1]['p'].startswith('Cuéntame más') and len(IAS) == 3, len(IAS))
    modo['ia'] = {'e': 'hoy'}; habla('cuéntame un chiste'); hasta('Por hoy he gastado'); habla('cuál es la capital de Francia'); hasta('En Wikipedia sale'); habla('pregunta a la IA quién soy'); hasta('Mañana vuelvo')
    n_ = len(IAS); habla('quita la IA'); habla('cuéntame un chiste'); ve('IA quitada', len(IAS) == n_ and 'YouTube' in dice(), dice()); habla('cuál es la capital de Francia'); hasta('En Wikipedia sale'); ve('IA quitada, tampoco en dudas', len(IAS) == n_); habla('pon la IA'); modo['ia'] = None
    habla('abre el Juego Sofía'); fin(); ve('abre el juego', 'juego ' in H()); habla('abre Parejas'); fin(); ve('abre Parejas', 'juego parejas' in H())
    modo['x'] = 'corte'; habla('qué tiempo hace'); hasta('No me llega internet'); H(); habla('quién es Rafa Nadal'); g.wait_for_timeout(600); modo['x'] = 'bien'; hasta('Rafa Nadal'); modo['x'] = 'nada'; habla('quién es Xyzzy'); hasta('No encuentro nada sobre Xyzzy'); habla('qué tiempo hace en Xyzzy'); hasta('No encuentro Xyzzy'); modo['x'] = 'bien'
    habla('quién es Rafa Nadal'); ve('atrás corta la espera', g.evaluate('atras()') is True); g.wait_for_timeout(300); ve('y no habla luego', 'Rafael' not in dice(), dice())
    PAG[2]['extract'] = 'Rafael Nadal es ' + 'una persona muy conocida, ' * 30; import base64, io; from PIL import Image as Im; b_ = io.BytesIO(); Im.new('RGB', (400, 530), '#888').save(b_, 'PNG'); PAG[2]['thumbnail']['source'] = 'https://thumb.wikimedia.org/f.png'
    c.route('https://thumb.wikimedia.org/f.png', lambda r: r.fulfill(body=b_.getvalue(), content_type='image/png')); habla('quién es Rafa Nadal'); hasta('Rafa Nadal'); g.wait_for_function("(document.querySelector('#tarjeta img')||{}).naturalWidth==400", timeout=4000); cabe('frase larguísima con foto'); foto('tv7_foto')
    habla('el tiempo de esta semana'); hasta('El tiempo en Valencia'); cabe('la semana')
    ve('solo sitios permitidos', all(u.split('/')[2] in ('es.wikipedia.org', 'sofia-ia.cumple-sofia.workers.dev', 'api.open-meteo.com', 'geocoding-api.open-meteo.com', 'thumb.wikimedia.org') for u in PIDE)); ve('otros sitios, no', g.evaluate("fetch('https://ejemplo.es/').then(()=>1).catch(()=>0)") == 0); H()
    habla('avísame en 2 segundos de la pizza'); ve('aviso', 'Te aviso en 2 segundos' in dice(), dice()); fin(); g.wait_for_timeout(3400); ve('suena', 'pizza' in dice() and 'Aviso' in dice(), dice())
    habla('avísame en una hora'); ve('se ve', '⏰' in g.inner_text('#avisos')); habla('quita el aviso'); ve('se quita', g.inner_text('#avisos') == '')
    fin(); g.evaluate("A.di=(t,i)=>{H.push('di '+t);window.ID=i}"); M(tecla='ok'); H()                                                            # formas de escuchar
    M(error=50, forma=1); ve('pasa a la 2', H() == ['escucha 2']); M(error=5, forma=2); ve('pasa a la 3', H() == ['escucha 3']); M(oido='hola', forma=3); ve('recuerda la 3', g.evaluate("localStorage.sofia_forma") == '3')
    g.evaluate('forma=3'); M(error=50, forma=3); ve('ninguna', 'Escribir' in dice()); g.evaluate('forma=1;E.fallos=0'); M(error=7, forma=1); ve('silencio', 'No te he oído' in dice()); M(error=7, forma=1); ve('dos silencios', 'otro micrófono' in dice())
    g.evaluate('E.fallos=0;forma=1'); M(tecla='ok'); M(nivel=.8); M(error=7, forma=1); M(tecla='ok'); M(nivel=.8); M(error=7, forma=1); ve('si hay sonido no cambia', g.evaluate('forma') == 1); M(error=2, forma=1); ve('sin internet', 'internet' in dice())
    fin(); g.evaluate('tarjeta();ponBotones()'); [M(tecla='der') for _ in range(5)]; H(); M(tecla='ok'); ve('pantalla de prueba', 'INVES' in g.inner_text('#tarjeta')); M(tecla='ok'); ve('prueba 1', 'escucha 1' in H()); M(error=52, forma=1)
    M(tecla='der'); M(tecla='der'); M(tecla='ok'); ve('prueba 3', 'escucha 3' in H()); M(oido='hola qué tal', forma=3); ve('resultados', 'código 52' in g.inner_text('#tarjeta') and 'FUNCIONA' in g.inner_text('#tarjeta')); foto('tv4_prueba')
    ve('cabe', g.evaluate("$('tarjeta').scrollHeight<=$('tarjeta').clientHeight+2&&document.documentElement.scrollHeight<=540&&[...document.querySelectorAll('button')].every(b=>b.getBoundingClientRect().bottom<540)"))
    ve('atrás cierra', g.evaluate('atras()') is True and g.evaluate("$('tarjeta').hidden")); M(tecla='der'); ve('atrás al primero', g.evaluate('atras()') is True); ve('atrás sale', g.evaluate('atras()') is False)
    M(tecla='ok'); ve('atrás deja de escuchar', g.evaluate('atras()') is True); ve('botones caben', g.evaluate("[...document.querySelectorAll('button')].every(b=>b.getBoundingClientRect().left>=44&&b.getBoundingClientRect().right<=916)")); H(); M(tecla='der'); M(tecla='ok'); ve('escribir', 'escribe' in H())
    habla('qué puedes hacer'); ve('ayuda cabe', g.evaluate("$('tarjeta').scrollHeight<=$('tarjeta').clientHeight+2")); habla('adiós'); fin(); ve('sale', 'sal' in H())
    g.evaluate("notas=['<img src=x onerror=window.M4=1>'];verNotas()"); ve('las notas son texto', g.evaluate("!document.querySelector('#tarjeta img')"))
    ve('sin errores', not er, er); b.close()
print('Lo que entiende y la pantalla:', mal, 'fallos'); sys.exit(bool(mal))
