#!/usr/bin/env python3
"""Publica worker/competencias.js en el Cloudflare de Álvaro (dirección cumple-sofia.workers.dev).
Uso: python3 desarrollo/publicar_servidor_competencias.py
La primera vez hace falta CLAVE_ALTA en el entorno (no la escribas en el repositorio). Las siguientes conserva datos y secreto.
La identificación la pone el entorno de Claude; fuera de él, define CLOUDFLARE_API_TOKEN."""
import json, os, subprocess, sys, tempfile
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
API, NOMBRE, SUB = 'https://api.cloudflare.com/client/v4', 'competencias', 'cumple-sofia'
def cf(met, ruta, *mas):
    r = subprocess.run(['curl', '-sS', '-X', met, '-H', 'Authorization: Bearer ' + os.environ.get('CLOUDFLARE_API_TOKEN', 'x'), API + ruta, *mas], capture_output=True, text=True, check=True)
    d = json.loads(r.stdout)
    if not d.get('success'): sys.exit(f'Fallo en {met} {ruta}: {d.get("errors")}')
    return d['result']
cta = next((a['id'] for a in cf('GET', '/accounts') if cf('GET', f'/accounts/{a["id"]}/workers/subdomain')['subdomain'] == SUB), None)
if not cta: sys.exit('Esta no es la cuenta de Cloudflare donde está el servidor')
base = f'/accounts/{cta}/workers/scripts'
hay = next((s for s in cf('GET', base) if s['id'] == NOMBRE), None)
meta = {'main_module': 'competencias.js', 'compatibility_date': '2026-06-01', 'bindings': [{'type': 'durable_object_namespace', 'name': 'BASE', 'class_name': 'Base'}], 'keep_bindings': ['secret_text']}
if not hay:
    clave = os.environ.get('CLAVE_ALTA', '')
    if len(clave) < 12: sys.exit('La primera vez hace falta CLAVE_ALTA (12 letras o más)')
    meta['bindings'].append({'type': 'secret_text', 'name': 'CLAVE_ALTA', 'text': clave}); meta['migrations'] = {'new_tag': 'v1', 'new_sqlite_classes': ['Base']}
with tempfile.TemporaryDirectory() as t:
    m = os.path.join(t, 'meta.json'); json.dump(meta, open(m, 'w'))
    cf('PUT', f'{base}/{NOMBRE}', '-F', f'metadata=@{m};type=application/json', '-F', f'competencias.js=@{RAIZ}/worker/competencias.js;type=application/javascript+module')
cf('POST', f'{base}/{NOMBRE}/subdomain', '-H', 'Content-Type: application/json', '-d', '{"enabled":true,"previews_enabled":false}')
print('Publicado:', f'https://{NOMBRE}.{SUB}.workers.dev')
