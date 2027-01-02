"""Entiende las órdenes habladas. Solo texto: no toca nada, así se puede probar entero.

entiende(frase) -> (orden, datos) o None si no es una orden conocida (entonces contesta la IA).
"""
import re
import unicodedata


def llano(t):
    """Minúsculas, sin tildes (la ñ se queda) y sin signos."""
    t = t.lower().replace('ñ', '\0')
    t = ''.join(c for c in unicodedata.normalize('NFD', t) if unicodedata.category(c) != 'Mn')
    t = t.replace('\0', 'ñ')
    t = re.sub(r'(\d)[.](\d{3})\b', r'\1\2', t)
    t = re.sub(r'(\d),(\d)', r'\1.\2', t)
    t = re.sub(r'[^\w\s.+*/:%-]', ' ', t)
    t = re.sub(r'\.(?!\d)', ' ', t)
    t = re.sub(r'([aiouw])\1+', r'\1', t)          # el oído a veces alarga: «unoo», «wwifii»
    return re.sub(r'\s+', ' ', t).strip()


# ---------- Números dichos con palabras ----------
U = {w: i for i, w in enumerate(
    'cero uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciseis '
    'diecisiete dieciocho diecinueve veinte veintiuno veintidos veintitres veinticuatro veinticinco '
    'veintiseis veintisiete veintiocho veintinueve'.split())}
U.update(un=1, una=1, veintiun=21, veintiuna=21)
D = dict(treinta=30, cuarenta=40, cincuenta=50, sesenta=60, setenta=70, ochenta=80, noventa=90)
C = dict(cien=100, ciento=100, doscientos=200, doscientas=200, trescientos=300, trescientas=300,
         cuatrocientos=400, cuatrocientas=400, quinientos=500, quinientas=500, seiscientos=600, seiscientas=600,
         setecientos=700, setecientas=700, ochocientos=800, ochocientas=800, novecientos=900, novecientas=900)


def numeros(t):
    """«treinta y cinco por doce» -> «35 por 12». «un/una» sueltos no se tocan."""
    p, s, i = t.replace('por ciento', '%').split(), [], 0
    while i < len(p):
        total, grupo, n, previo = 0, 0, 0, None   # previo: último tipo leído
        j = i
        while j < len(p):
            w = p[j]
            if w in C and previo in (None, 'mil'):
                grupo += C[w]; previo = 'c'
            elif w in D and previo in (None, 'mil', 'c'):
                grupo += D[w]; previo = 'd'
            elif w in U and previo in (None, 'mil', 'c'):
                grupo += U[w]; previo = 'u'
            elif w == 'y' and previo == 'd' and j + 1 < len(p) and 1 <= U.get(p[j + 1], 0) <= 9:
                grupo += U[p[j + 1]]; previo = 'u'; j += 1
            elif w == 'mil' and previo != 'mil' and total == 0:
                total = (grupo or 1) * 1000; grupo = 0; previo = 'mil'
            elif w in ('millon', 'millones') and previo:
                total = (total + grupo) * 1000000; grupo = 0; previo = None; n = 1; j += 1
                continue
            else:
                break
            n += 1
            j += 1
        if n and not (j - i == 1 and p[i] in ('un', 'una', 'uno')):
            s.append(str(total + grupo)); i = j
        else:
            s.append(p[i]); i += 1
    t = ' '.join(s)
    t = re.sub(r'(\d+) (?:coma|con) (\d+)', r'\1.\2', t)
    return t


def num(x):
    return 1 if x in ('un', 'una', 'uno') else float(x)


def bonito(x):
    """Número como se escribe en España."""
    x = round(x, 4)
    if x == int(x):
        x = int(x)
    e, _, d = str(x).partition('.')
    signo, e = ('-', e[1:]) if e.startswith('-') else ('', e)
    if len(e) > 4:
        e = re.sub(r'(?<=\d)(?=(\d{3})+$)', '.', e)
    return signo + e + (',' + d if d else '')


N = r'(-?\d+(?:\.\d+)?|uno?|una)'


def cuenta(t):
    """Cuentas: devuelve el número o None. Nunca usa eval."""
    t = numeros(t)
    m = re.search(rf'raiz cuadrada de {N}$', t)
    if m and num(m[1]) >= 0:
        return num(m[1]) ** .5
    m = re.search(rf'{N} ?(?:%|por ciento) (?:de|a) {N}\b', t)
    if m:
        return num(m[1]) * num(m[2]) / 100
    m = re.search(rf'(?:la )?mitad de {N}$', t)
    if m:
        return num(m[1]) / 2
    m = re.search(rf'(?:el )?(doble|triple) de {N}$', t)
    if m:
        return num(m[2]) * (2 if m[1] == 'doble' else 3)
    for a, b in ((r'\b(dividido (?:entre|por|para)|entre)\b', '/'), (r'\b(multiplicado por|por|x)\b', '*'),
                 (r'\bmas\b', '+'), (r'\bmenos\b', '-')):
        t = re.sub(a, b, t)
    t = re.sub(r'(?<=\d)x(?=\d)', '*', t)
    m = re.search(rf'(?<![\w.]){N}(?: ?[*/+-] ?{N})+$', t)
    if not m:
        return None
    f = re.findall(r'\d+(?:\.\d+)?|uno?|una|[*/+-]', m[0])
    if f[0] == '-':
        f[:2] = ['-' + f[1]]
    if len(f) % 2 == 0:
        return None
    try:
        v = [num(f[0])]
        for o, x in zip(f[1::2], f[2::2]):
            x = num(x)
            if o == '*': v[-1] *= x
            elif o == '/':
                if x == 0: return 'cero'
                v[-1] /= x
            else: v.append(x if o == '+' else -x)
        return sum(v)
    except ValueError:
        return None


def duracion(t):
    """Segundos de «diez minutos», «una hora y media», «media hora»…"""
    t = numeros(t)
    s = 0
    if re.search(r'\bmedia hora\b', t): s += 1800
    if re.search(r'\bcuartos? de hora\b', t): s += 2700 if 'tres cuartos' in t or '3 cuartos' in t else 900
    for p, k in ((r'horas?\b', 3600), (r'minutos?\b', 60), (r'segundos?\b', 1)):
        m = re.search(rf'\b(\d+(?:\.\d+)?|un|una) {p}( y media| y cuarto)?', t)
        if m:
            s += num(m[1]) * k
            if m[2] and k == 3600: s += 1800 if 'media' in m[2] else 900
            if m[2] and k == 60: s += 30
    return int(s)


def hora_de(t):
    """«a las ocho y media de la tarde» -> (20, 30, True si dijo mañana/tarde)."""
    t = numeros(t)
    m = re.search(r'\ba las? (\d{1,2}|una)(?::(\d{2})| y (\d{1,2}|media|cuarto)| menos (\d{1,2}|cuarto))?', t)
    if not m:
        return None
    h = int(num(m[1])); mi = 0
    if m[2]: mi = int(m[2])
    elif m[3]: mi = {'media': 30, 'cuarto': 15}.get(m[3]) or int(m[3])
    elif m[4]:
        mi = 60 - (15 if m[4] == 'cuarto' else int(m[4])); h -= 1
    claro = h > 12
    if re.search(r'de la (tarde|noche)', t):
        claro = True
        if h < 12: h += 12
        elif h == 12 and 'noche' in t: h = 0
    elif re.search(r'de la (mañana|madrugada)', t):
        claro = True
        if h == 12: h = 0
    return (h % 24, mi, claro) if mi < 60 else None


# ---------- Nombre ----------
NOMBRE = r'(?:[szc]o ?(?:f|ph|fh|p|b|v|c)i ?a?(?:ia)?|sofa)'      # el oído a veces entiende «Sopia» o «Socía»


def para_sofia(frase):
    """(la llama, lo que le pide). El nombre vale al principio o al final."""
    t = frase.strip()
    ll = llano(t)
    m = re.match(rf'^(?:(?:oye|hola|hey|ey|eh|ok|vale|a ver|buenos dias|buenas tardes|buenas noches|buenas) )?{NOMBRE}\b', ll)
    if m:
        # quita las mismas palabras de la frase original, con sus tildes
        n = len(m[0].split())
        resto = re.sub(r'^\W+', '', ' '.join(re.sub(r'[,.;:¡!¿?]+', lambda x: x[0] + ' ', t).split()[n:]))
        return True, resto
    if re.search(rf'\b{NOMBRE}$', ll) and len(ll.split()) > 1:
        return True, re.sub(r'[\s,]+\S+\W*$', '', t)
    return False, t


# ---------- Órdenes ----------
WEBS = {
    'youtube': 'https://www.youtube.com/', 'google': 'https://www.google.es/', 'wikipedia': 'https://es.wikipedia.org/',
    'gmail': 'https://mail.google.com/', 'correo': 'https://mail.google.com/', 'facebook': 'https://www.facebook.com/',
    'whatsapp': 'https://web.whatsapp.com/', 'marca': 'https://www.marca.com/', 'mapas': 'https://www.openstreetmap.org/',
    'noticias': 'https://www.rtve.es/noticias/', 'radio': 'https://www.rtve.es/play/radio/', 'television': 'https://www.rtve.es/play/',
    'tele': 'https://www.rtve.es/play/', 'amazon': 'https://www.amazon.es/',
    'mis apps': 'https://alvarobonilla1980.github.io/propuestas-mejora/escritorio/',
}

CORTESIA = re.compile(
    r'^(?:(?:por favor|oye|venga|anda|vale|bueno|a ver|y|pues|ahora) )*'
    r'(?:(?:me )?(?:puedes|podrias|puede|quiero que|quiero|quisiera|necesito que|me gustaria que|te importa) )?')


def original(frase, llana, desde):
    """Trozo final de la frase con sus tildes, a partir de la posición `desde` de la frase llana."""
    n = len(llana[desde:].split())
    p = frase.split()
    return ' '.join(p[-n:]).strip(' .,;¿?¡!') if n and n <= len(p) else llana[desde:].strip()


def entiende(frase):
    ll = llano(frase)
    t = re.sub(r' (?:por favor|gracias|anda)$', '', ll)
    t = CORTESIA.sub('', t, count=1).strip()
    if not t:
        return None
    frase = re.sub(r'[\s,]+(?:por favor|gracias|anda)\W*$', '', frase, flags=re.I)
    tn = numeros(t)

    def es(p, x=t):
        return re.search(p, x)

    def resto(m, g):  # texto original de un grupo que llega hasta el final
        return original(frase, t, m.start(g)) if m.end(g) == len(t) else m[g]

    # --- callar, parar, oído
    if es(r'^(?:para(?:ra)?(?: ya)?|calla(?:te)?|silencio|basta|stop|ya(?: esta)?|dejalo|cancela|nada|olvidalo)(?: ya)?$'): return 'calla', {}
    if es(r'^(?:deja de escuchar|no (?:me )?escuches|duermete|apaga (?:el micro(?:fono)?|el oido)|descansa)'): return 'dormir', {}
    if es(r'^(?:despierta|despiertate|vuelve|escucha(?:me)?|estas ahi)$'): return 'despertar', {}
    if es(r'^(?:repite|repitelo|repitemelo|que has dicho|como dices|otra vez|no te he (?:oido|entendido))'): return 'repite', {}
    if es(r'(?:habla|ve|hablame) (?:un poco )?mas (?:despacio|lento)'): return 'velocidad', {'n': -1}
    if es(r'(?:habla|ve|hablame) (?:un poco )?mas (?:deprisa|rapido)'): return 'velocidad', {'n': 1}
    if es(r'^(?:si|claro|vale|dale|venga|si por favor|si \w+|adelante|correcto|eso es|hazlo|confirmo|si quiero|si claro|si si|afirmativo)$'): return 'si', {}
    if es(r'^(?:no|no no|que no|mejor no|ni hablar|negativo|no quiero)$'): return 'no', {}

    # --- ordenador
    if es(r'^(?:apaga(?:te)?|apagar|cierra)(?: ya)?(?: (?:el |la )?(?:ordenador|pc|equipo|portatil|sistema|maquina|todo))?$') and not es(r'^cierra$'):
        return 'apagar', {}
    if es(r'^(?:reinicia(?:te)?|reiniciar)\b'): return 'reiniciar', {}
    if es(r'(?:que|cuanta) bateria|como (?:va|esta) la bateria|(?:nivel|porcentaje) de (?:la )?bateria|^bateria$'): return 'bateria', {}
    if es(r'(?:como (?:va|esta)|que tal (?:va|esta)|informacion del?|datos del?) (?:el |mi |tu )?(?:ordenador|pc|equipo|portatil)|cuanta memoria|que ordenador|que procesador'): return 'equipo', {}

    # --- volumen y brillo
    if es(r'\b(?:volumen|sonido|voz)\b', tn) or es(r'(?:mas|menos) (?:alto|bajo|fuerte|flojo)$|^(?:sube|baja)lo$|no (?:te )?oigo|no se te (?:oye|escucha)'):
        m = es(r'(?:volumen|sonido|voz)(?: \w+)? al? (\d+)', tn)
        if m: return 'volumen', {'a': int(float(m[1]))}
        if es(r'maximo|a tope'): return 'volumen', {'a': 100}
        if es(r'^(?:quita|apaga|silencia)\b'): return 'volumen', {'a': 0}
        if es(r'^(?:pon|activa)\b.*(?:sonido|volumen)$'): return 'volumen', {'a': 60}
        if es(r'\b(?:sub\w+|aument\w+)|mas (?:volumen|alto|fuerte)|menos bajo|no (?:te )?oigo|no se te (?:oye|escucha)'): return 'volumen', {'mas': 15}
        if es(r'\b(?:baj\w+|reduc\w+)|menos (?:volumen|alto|fuerte)|mas (?:bajo|flojo)'): return 'volumen', {'mas': -15}
    if es(r'\b(?:brillo|pantalla)\b'):
        m = es(r'brillo al? (\d+)', tn)
        if m: return 'brillo', {'a': int(float(m[1]))}
        if es(r'maximo|a tope'): return 'brillo', {'a': 100}
        if es(r'\bsub\w+|aument\w+|mas (?:brillo|clara|luz)'): return 'brillo', {'mas': 20}
        if es(r'\bbaj\w+|reduc\w+|menos brillo|mas oscura'): return 'brillo', {'mas': -20}

    # --- notas
    m = es(r'^(?:apunta(?:me|r)?|anota(?:me|r)?|toma nota(?: de)?|recuerda(?:me)?|haz una nota|crea una nota|escribe una nota|(?:pon|añade) una nota|nueva nota)(?: de)?(?: que)?(?: pone| diga)?(?: a(?= [a-zñ]+[aei]r\b))?(?: (?P<x>.+))?$')
    if m:
        x = m['x'] or ''
        if x and duracion(x) and es(r'(?:dentro de|en) ', x):
            return 'aviso', aviso(frase, t, x)
        if t.startswith('recuerdame') and hora_de(x):
            return 'aviso', aviso(frase, t, x)
        return 'apuntar', {'texto': resto(m, 'x') if x else ''}
    if es(r'(?:borra|elimina|quita|tacha)\w* (?:todas )?(?:todas|las|mis|todas las|todas mis) notas'): return 'borrar_notas', {}
    m = es(r'(?:borra|elimina|quita|tacha)\w* (?:la )?(?:nota )?(?:numero )?(\d+|una|uno|primera|segunda|tercera|ultima)(?: nota)?$', tn)
    if m and 'nota' in t or m and es(r'^(?:borra|tacha)\w* la'):
        return 'borrar_nota', {'n': {'primera': 1, 'segunda': 2, 'tercera': 3, 'ultima': -1, 'una': 1, 'uno': 1}.get(m[1]) or int(float(m[1]))}
    if es(r'(?:lee|leeme|dime|di|abre|muestra|enseña|enseñame|ver|cuales son|ensena)\w*(?: todas)? (?:las|mis|las mis) notas|que (?:notas )?(?:tengo|hay) apuntad|^que notas(?: (?:hay|tengo))?$|^(?:mis )?notas$|que he apuntado'): return 'notas', {}

    # --- avisos y alarmas
    if es(r'(?:quita|cancela|borra|para|apaga)\w* (?:la |el |las |los |todas las |todos los )?(?:alarma|aviso|temporizador)'): return 'quitar_avisos', {}
    if es(r'(?:cuanto (?:tiempo )?(?:queda|falta)|que (?:alarmas|avisos)|(?:dime|ver) (?:las|mis|los) (?:alarmas|avisos))'): return 'avisos', {}
    if es(r'\b(?:alarma|aviso|avisa(?:me)?|temporizador|despiertame|despertador|cuenta atras)\b'):
        d = aviso(frase, t, t)
        return 'aviso', d

    # --- dictado y documentos
    if es(r'^(?:empieza|empezar|abre|inicia|activa|comienza)?(?: ?a | ?el | ?un )?\s?(?:dictado|dictar(?:te)?)|^toma dictado|(?:escribe|haz|crea|nuevo|escribir) (?:un |una )?(?:documento|carta|texto)(?: nuevo)?$|(?:voy a|quiero) dictar'): return 'dictar', {}
    if es(r'^(?:abre|dime|muestra|enseña\w*|ver|lee\w*)? ?(?:los |mis )documentos$|que documentos|^documentos$'): return 'documentos', {}
    m = es(r'(?P<v>abre|lee|leeme|borra|elimina|enseña\w*|muestra) (?:el )?(?P<x>ultimo )?documento(?: numero)?(?: (?P<n>\d+|uno))?$', tn)
    if m:
        v = 'borrar_documento' if m['v'] in ('borra', 'elimina') else 'documento'
        return v, {'n': -1 if m['x'] or not m['n'] else int(num(m['n'])), 'leer': m['v'].startswith('lee')}

    # --- internet
    if es(r'(?:cierra|quita|sal de|salir de|cerrar) (?:el |la |de )?(?:internet|navegador|pagina|web|youtube|google|ventana|video)|^(?:cierra|vuelve al inicio|inicio|ve al inicio|pantalla principal)$'): return 'web_cerrar', {}
    if es(r'^(?:atras|vuelve atras|pagina anterior|ve atras|vuelve a la (?:pagina )?anterior)$'): return 'web_atras', {}
    if es(r'^(?:baja|abajo|mas abajo|baja (?:un poco|mas|la pagina)|sigue bajando)$'): return 'web_mover', {'n': 1}
    if es(r'^(?:sube|arriba|mas arriba|sube (?:un poco|mas|la pagina))$'): return 'web_mover', {'n': -1}
    if es(r'^(?:(?:pon|muestra|enseña|dime|saca)\w* )?(?:los )?(?:numeros?|enlaces?|botones)$'): return 'web_numeros', {}
    if es(r'^(?:lee|leeme|leme|lee me) (?:la |esta |lo que pone en la )?(?:pagina|web|noticia|articulo|pantalla)|^que pone(?: aqui| en la pagina)?$|^leelo$|^lee$'): return 'web_leer', {}
    m = es(r'^(?:pulsa|pincha|toca|dale|abre|entra|clic|haz clic|el)(?: (?:en|al?|sobre))?(?: (?:el|la))?(?: (?:numero|enlace|boton|video))? (\d+|uno)$', tn)
    if m: return 'numero', {'n': int(num(m[1]))}
    m = es(r'^(\d+|uno)$', tn)
    if m: return 'numero', {'n': int(num(m[1]))}
    m = es(r'^(?:pulsa|pincha|toca|haz clic)(?: (?:en|sobre))?(?: (?:el|la))? (?P<x>.+)$')
    if m: return 'web_pulsa', {'texto': m['x']}
    m = es(r'^(?:pon|busca|buscame|reproduce|ponme)(?: (?:un |el )?videos? de)? (?P<x>.+?) en (?:el )?(?:youtube|yutub|you tube)$')
    if m: return 'buscar', {'texto': m['x'], 'en': 'youtube'}
    m = es(r'^(?:pon|ponme|reproduce)(?: un| el)?(?: (?:video|cancion|musica)s?)? (?:de|musica de) (?P<x>.+)$')
    if m: return 'buscar', {'texto': resto(m, 'x'), 'en': 'youtube'}
    m = es(r'^(?:abre|abreme|ve a|entra en|ir a) (?:el )?(?:internet|navegador)(?: y)? busca(?:me)? (?P<x>.+)$') or \
        es(r'^(?:busca|buscame|buscar)(?: en (?:internet|google|la web))?(?: informacion (?:de|sobre))? (?P<x>.+)$')
    if m: return 'buscar', {'texto': re.sub(r'\s+en (?:internet|google)$', '', resto(m, 'x'), flags=re.I)}
    if es(r'^(?:abre|abreme|ve a|conectate a|entra en|ir a|pon)? ?(?:el |la )?(?:internet|navegador)$'): return 'web_inicio', {}
    m = es(r'^(?:abre|abreme|ve a|entra en|ir a|pon|ponme|abrir)(?: (?:la pagina(?: web)? de|la web de|el|la|las))? (?P<x>.+)$')
    if m:
        x = m['x'].replace('you tube', 'youtube').replace('yutub', 'youtube')
        if x in WEBS: return 'web', {'url': WEBS[x], 'nombre': x}
        y = re.sub(r' ?punto ?', '.', x).replace(' ', '')
        if re.fullmatch(r'[\w-]+(\.[\w-]+)*\.[a-z]{2,6}', y): return 'web', {'url': 'https://' + y, 'nombre': y}

    # --- wifi
    if es(r'\b(?:wifi|wi fi|wi-fi|guifi)\b') or es(r'(?:conecta\w*) .*\b(?:red|internet)\b|hay internet|tengo internet'):
        if es(r'^(?:que|cual|estoy|estas|hay|tengo|a que)') and not es(r'que (?:redes|wifis)'): return 'wifi_estado', {}
        return 'wifi', {}

    # --- hora y fecha
    if es(r'que hora|dime la hora|^(?:la )?hora$|hora es'): return 'hora', {}
    if es(r'que (?:dia|fecha) (?:es|estamos|tenemos)|a que (?:dia )?estamos|que dia es hoy|dime la fecha|^(?:la )?fecha$'): return 'fecha', {}

    # --- cosas suyas
    m = es(r'^(?:me llamo|mi nombre es|llamame) (?P<x>[\wñ]+(?: [\wñ]+)?)$')
    if m: return 'nombre', {'texto': resto(m, 'x')}
    if es(r'que (?:puedes|sabes) hacer|^ayuda(?:me)?$|que (?:te )?puedo (?:pedir|decir)|como (?:funcionas|te uso)|que ordenes'): return 'ayuda', {}
    if es(r'^(?:hola|buenas|buenos dias|buenas tardes|buenas noches|hey|ey)$'): return 'saludo', {}
    if es(r'^(?:adios|hasta luego|hasta mañana)$'): return 'adios', {}

    # --- cuentas
    if es(r'\d|\buno?\b', tn):
        c = cuenta(re.sub(r'^.*?(?:cuanto (?:es|son|da|hace|seria)|calcula(?:me)?|cuanto)\b', '', t))
        if c is not None: return 'cuenta', {'r': c}
    return None


def aviso(frase, t, x):
    """Datos del aviso: segundos u hora, y de qué hay que avisar."""
    d = {'seg': duracion(x), 'hora': None if duracion(x) else hora_de(x), 'mañana': bool(re.search(r'(?<!la )\bmañana\b', x)), 'texto': ''}
    m = re.search(r'(?:minutos?|horas?|segundos?|media|cuarto|mañana|tarde|noche|las? \w+)(?: (?:de que|para que|que|para|de|a)) (?P<y>(?!la mañana|la tarde|la noche|\d).+)$', t)
    if m:
        d['texto'] = original(frase, t, m.start('y'))
    else:
        m = re.search(r'^(?:recuerda(?:me)?|avisa(?:me)?)(?: de)?(?: que)? (?P<y>.+?) (?:dentro de|en|a las?) (?:\w+ )', t)
        if m and not duracion(m['y']): d['texto'] = m['y']
    return d
