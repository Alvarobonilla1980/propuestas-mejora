#!/usr/bin/env python3
"""Publica worker/sofia-ia.js (la IA de SOFIA para la tele) en el Cloudflare de Álvaro (dirección cumple-sofia.workers.dev).
Uso: python3 desarrollo/publicar_servidor_sofia.py
El secreto SPEKO (la voz Marta) se conserva al publicar; para ponerlo: panel de Cloudflare, sofia-ia, Configuración, Variables y secretos.
La identificación la pone el entorno de Claude; fuera de él, define CLOUDFLARE_API_TOKEN."""
import json, os, subprocess, sys, tempfile
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
API, NOMBRE, SUB = 'https://api.cloudflare.com/client/v4', 'sofia-ia', 'cumple-sofia'
def cf(met, ruta, *mas):
    r = subprocess.run(['curl', '-sS', '-X', met, '-H', 'Authorization: Bearer ' + os.environ.get('CLOUDFLARE_API_TOKEN', 'x'), API + ruta, *mas], capture_output=True, text=True, check=True)
    d = json.loads(r.stdout)
    if not d.get('success'): sys.exit(f'Fallo en {met} {ruta}: {d.get("errors")}')
    return d['result']
cta = next((a['id'] for a in cf('GET', '/accounts') if cf('GET', f'/accounts/{a["id"]}/workers/subdomain')['subdomain'] == SUB), None)
if not cta: sys.exit('Esta no es la cuenta de Cloudflare donde va el servidor')
base = f'/accounts/{cta}/workers/scripts'; hay = any(s['id'] == NOMBRE for s in cf('GET', base))
meta = {'main_module': 'sofia-ia.js', 'compatibility_date': '2026-06-01', 'keep_bindings': ['secret_text'], 'observability': {'enabled': False}, 'bindings': [{'type': 'ai', 'name': 'AI'}, {'type': 'durable_object_namespace', 'name': 'CUENTA', 'class_name': 'Cuenta'}]}
if not hay: meta['migrations'] = {'new_tag': 'v1', 'new_sqlite_classes': ['Cuenta']}
with tempfile.TemporaryDirectory() as t:
    m = os.path.join(t, 'meta.json'); json.dump(meta, open(m, 'w'))
    cf('PUT', f'{base}/{NOMBRE}', '-F', f'metadata=@{m};type=application/json', '-F', f'sofia-ia.js=@{RAIZ}/worker/sofia-ia.js;type=application/javascript+module')
cf('POST', f'{base}/{NOMBRE}/subdomain', '-H', 'Content-Type: application/json', '-d', '{"enabled":true,"previews_enabled":false}')
print('Publicado:', f'https://{NOMBRE}.{SUB}.workers.dev')
