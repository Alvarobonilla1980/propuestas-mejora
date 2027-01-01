#!/usr/bin/env python3
"""Publica worker/lucecita/ en el Cloudflare de Álvaro (https://lucecita.cumple-sofia.workers.dev).
Uso: python3 desarrollo/publicar_servidor_lucecita.py
La primera vez hace falta CLAVE en el entorno (16 letras o más; no la escribas en el repositorio). Las siguientes conserva datos y secreto.
La identificación la pone el entorno de Claude; fuera de él, define CLOUDFLARE_API_TOKEN."""
import json, os, subprocess, sys, tempfile
D = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'worker', 'lucecita')
API, NOMBRE, SUB = 'https://api.cloudflare.com/client/v4', 'lucecita', 'cumple-sofia'
def cf(met, ruta, *mas):
    r = subprocess.run(['curl', '-sS', '-X', met, '-H', 'Authorization: Bearer ' + os.environ.get('CLOUDFLARE_API_TOKEN', 'x'), API + ruta, *mas], capture_output=True, text=True, check=True)
    d = json.loads(r.stdout)
    if not d.get('success'): sys.exit(f'Fallo en {met} {ruta}: {d.get("errors")}')
    return d['result']
cta = next((a['id'] for a in cf('GET', '/accounts') if cf('GET', f'/accounts/{a["id"]}/workers/subdomain')['subdomain'] == SUB), None)
if not cta: sys.exit('Esta no es la cuenta de Cloudflare donde está el servidor')
base = f'/accounts/{cta}/workers/scripts'
hay = any(s['id'] == NOMBRE for s in cf('GET', base))
meta = {'main_module': 'servidor.js', 'compatibility_date': '2026-06-01', 'bindings': [{'type': 'durable_object_namespace', 'name': 'BASE', 'class_name': 'Luz'}], 'keep_bindings': ['secret_text']}
if not hay:
    clave = os.environ.get('CLAVE', '')
    if len(clave) < 16: sys.exit('La primera vez hace falta CLAVE (16 letras o más)')
    meta['bindings'].append({'type': 'secret_text', 'name': 'CLAVE', 'text': clave}); meta['migrations'] = {'new_tag': 'v1', 'new_sqlite_classes': ['Luz']}
with tempfile.TemporaryDirectory() as t:
    m = os.path.join(t, 'meta.json'); json.dump(meta, open(m, 'w'))
    f = lambda n, tipo: ['-F', f'./{n}=@{D}/{n};filename=./{n};type={tipo}']
    cf('PUT', f'{base}/{NOMBRE}', '-F', f'metadata=@{m};type=application/json', '-F', f'servidor.js=@{D}/servidor.js;type=application/javascript+module', *f('pagina.html', 'text/plain'), *f('icono.png', 'application/octet-stream'))
cf('POST', f'{base}/{NOMBRE}/subdomain', '-H', 'Content-Type: application/json', '-d', '{"enabled":true,"previews_enabled":false}')
print('Publicado:', f'https://{NOMBRE}.{SUB}.workers.dev')
