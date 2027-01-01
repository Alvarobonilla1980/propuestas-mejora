"""Frases tal y como salen del oído -> orden que tiene que entender. python3 pruebas/prueba_ordenes.py"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'sofia'))
from ordenes import *
F = [
 ('Qué hora es', 'hora'), ('¿Me puedes decir qué hora es?', 'hora'), ('Qué día es hoy', 'fecha'),
 ('Apunta que mañana traigo los guantes', 'apuntar', {'texto': 'mañana traigo los guantes'}), ('Apunta', 'apuntar', {'texto': ''}),
 ('Apúntame comprar pan, por favor', 'apuntar', {'texto': 'comprar pan'}),
 ('Apunta a comprar pan', 'apuntar', {'texto': 'comprar pan'}), ('Apunta a las ocho médico', 'apuntar', {'texto': 'a las ocho médico'}),
 ('Léeme mis notas', 'notas'), ('Qué tengo apuntado', 'notas'), ('Borra la nota dos', 'borrar_nota', {'n': 2}), ('Borra todas las notas', 'borrar_notas'),
 ('Borra la última nota', 'borrar_nota', {'n': -1}),
 ('Cuánto es treinta y cinco por doce', 'cuenta', {'r': 420}), ('Cuánto son dos mil trescientos más cuarenta y cinco', 'cuenta', {'r': 2345}),
 ('Cuánto es el veintiuno por ciento de ochocientos', 'cuenta', {'r': 168}), ('Cien entre ocho', 'cuenta', {'r': 12.5}),
 ('Cuánto es diez menos tres por dos', 'cuenta', {'r': 4}), ('Cuánto es cinco entre cero', 'cuenta', {'r': 'cero'}), ('Cuánto es 3,5 por 2', 'cuenta', {'r': 7}),
 ('Cuánto es uno más uno', 'cuenta', {'r': 2}), ('Calcula la mitad de ciento cincuenta', 'cuenta', {'r': 75}),
 ('Pon una alarma dentro de diez minutos', 'aviso', {'seg': 600}), ('Pone una alarma dentro de diez minutos', 'aviso', {'seg': 600}),
 ('Avísame en media hora de sacar la pizza', 'aviso', {'seg': 1800, 'texto': 'sacar la pizza'}),
 ('Recuérdame dentro de una hora y media que llame a mi madre', 'aviso', {'seg': 5400, 'texto': 'llame a mi madre'}),
 ('Despiértame mañana a las siete y cuarto', 'aviso', {'hora': (7, 15, False), 'mañana': True}),
 ('Pon una alarma a las ocho y media de la tarde', 'aviso', {'hora': (20, 30, True), 'seg': 0}), ('Quita la alarma', 'quitar_avisos'), ('Cuánto queda', 'avisos'),
 ('Sube el volumen', 'volumen', {'mas': 15}), ('Baja un poco el volumen', 'volumen', {'mas': -15}), ('Pon el volumen al cincuenta', 'volumen', {'a': 50}),
 ('Pon el volumen al máximo', 'volumen', {'a': 100}), ('No te oigo', 'volumen', {'mas': 15}), ('Baja el brillo', 'brillo', {'mas': -20}), ('Sube el brillo de la pantalla', 'brillo', {'mas': 20}),
 ('Abre internet', 'web_inicio'), ('Abre internet y busca el tiempo en Valencia', 'buscar', {'texto': 'el tiempo en Valencia'}),
 ('Busca recetas de paella', 'buscar', {'texto': 'recetas de paella'}), ('Busca en internet quién es Rafa Nadal', 'buscar', {'texto': 'quién es Rafa Nadal'}),
 ('Pon música de Camilo Sesto', 'buscar', {'texto': 'Camilo Sesto', 'en': 'youtube'}), ('Abre YouTube', 'web', {'url': 'https://www.youtube.com/'}),
 ('Abre marca punto com', 'web', {'url': 'https://marca.com'}), ('Abre mis apps', 'web'), ('Baja', 'web_mover', {'n': 1}), ('Sube', 'web_mover', {'n': -1}), ('Atrás', 'web_atras'),
 ('Enlaces', 'web_numeros'), ('Pulsa el cinco', 'numero', {'n': 5}), ('Pulsa aceptar', 'web_pulsa', {'texto': 'aceptar'}), ('El dos', 'numero', {'n': 2}), ('Léeme la página', 'web_leer'), ('Cierra internet', 'web_cerrar'),
 ('Conéctate al wifi', 'wifi'), ('A qué wifi estoy conectado', 'wifi_estado'), ('Hay internet', 'wifi_estado'),
 ('Apaga el ordenador', 'apagar'), ('Apágate', 'apagar'), ('Reinicia el ordenador', 'reiniciar'), ('Cuánta batería queda', 'bateria'), ('Cómo va el ordenador', 'equipo'),
 ('Empieza el dictado', 'dictar'), ('Quiero escribir una carta', 'dictar'), ('Mis documentos', 'documentos'), ('Léeme el documento dos', 'documento', {'n': 2, 'leer': True}), ('Borra el documento uno', 'borrar_documento', {'n': 1}),
 ('Cállate', 'calla'), ('Para', 'calla'), ('Deja de escuchar', 'dormir'), ('Despierta', 'despertar'), ('Repite', 'repite'), ('Habla más despacio', 'velocidad', {'n': -1}),
 ('Me llamo Álvaro', 'nombre', {'texto': 'Álvaro'}), ('¿Qué puedes hacer?', 'ayuda'), ('Sí', 'si'), ('Sí, apaga', 'si'), ('unoo', 'numero', {'n': 1}), ('Conectate al Wwifii', 'wifi'), ('Lee la página', 'web_leer'), ('No', 'no'), ('Hola', 'saludo'),
 # esto es para la IA
 ('Cuál es la capital de Francia', None), ('Cómo se hace una tortilla de patatas', None), ('Cuéntame un chiste', None), ('Cuántos años tiene el rey', None),
 ('Explícame qué es la fotosíntesis', None), ('Cuántas horas tiene un día', None), ('Escribe un poema sobre el mar', None), ('Cuántos jugadores tiene un equipo de fútbol', None),
 ('Cuánto pesa un elefante', None), ('Por qué hay que apagar el ordenador por la noche', None), ('Qué notas hay en una escala musical', None),
]
mal = 0
for f, o, *d in F:
    r = entiende(f); ok = (r[0] if r else None) == o and all(r[1].get(k) == v for k, v in (d[0] if d else {}).items())
    if not ok: mal += 1; print('MAL', f, '->', r, '| esperaba', o, *d)
for f, e in [('Sofía, qué hora es', (True, 'qué hora es')), ('Sofía', (True, '')), ('Oye Sofía apaga la luz', (True, 'apaga la luz')), ('Qué hora es, Sofía', (True, 'Qué hora es')),
             ('Ayer vi a Sofía en la calle', (False, 'Ayer vi a Sofía en la calle')), ('Sofía, ¿cuánto es 3 por 2?', (True, 'cuánto es 3 por 2?')), ('Hola, Sofía.', (True, '')), ('Sopia apunta pan', (True, 'apunta pan')), ('Sopa de ajo', (False, 'Sopa de ajo')), ('Sophiia qué hora es', (True, 'qué hora es')), ('Sociaía', (True, ''))]:
    if para_sofia(f) != e: mal += 1; print('MAL nombre', f, para_sofia(f))
for a, b in [('ciento veintitres mil cuatrocientos', '123400'), ('dos millones', '2000000'), ('un perro', 'un perro'), ('mil', '1000'), ('uno dos tres', 'uno 2 3')]:
    if numeros(a) != b: mal += 1; print('MAL número', a, numeros(a))
for a, b in [(1234567.5, '1.234.567,5'), (-12345, '-12.345'), (420, '420')]:
    if bonito(a) != b: mal += 1; print('MAL', a, bonito(a))
print(len(F), 'frases,', mal, 'fallos'); sys.exit(bool(mal))
