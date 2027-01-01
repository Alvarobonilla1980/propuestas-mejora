"""La IA elige bien entre contestar y dar una orden. python3 prueba_cerebro.py <modelo> <motor>"""
import os, sys, time
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'sofia'))
import cerebro; from ordenes import entiende
c = cerebro.Cerebro(); c.empieza(sys.argv[1], sys.argv[2])
while not c.listo: time.sleep(.3)
D = 'Hoy es viernes 1 de enero de 2027 y son las 19:05. Notas guardadas: 1, comprar pan; 2, mañana llevar los guantes.'
mal = 0
for t, o in [('casi no se te escucha', 'volumen'), ('hay demasiada luz en la pantalla', 'brillo'), ('que no se me olvide llamar al dentista', 'apuntar'), ('tengo que sacar el pollo del horno en veinte minutos, avisa', 'aviso'),
             ('me apetece escuchar a Estopa', 'buscar'), ('ya no te necesito, me voy a dormir, apágalo todo', 'apagar'), ('los ojos me duelen de tanta claridad', 'brillo'), ('me voy, cierra el chiringuito', 'apagar'), ('me aburro, qué puedo hacer', None), ('qué opinas de la música de Rosalía', None), ('cómo bajo la fiebre', None),
             ('qué tengo que llevar mañana', None), ('cuál es la capital de Portugal', None), ('cómo se hace una tortilla de patatas', None),
             ('cuéntame un cuento muy corto', None), ('quién eres', None), ('estoy un poco triste', None), ('quién ganó la liga este año', None), ('qué es un sistema operativo', None)]:
    a = time.time(); r = ''.join(c.pregunta(t, D)).strip(); c.olvida()
    e = entiende(r[6:]) if r.startswith('ORDEN:') else None
    ok = (e[0] if e else None) == o; mal += not ok
    print('ok ' if ok else 'MAL', f'{time.time()-a:4.1f}s', t, '->', r)
print(mal, 'fallos'); c.p.kill(); os._exit(bool(mal))
