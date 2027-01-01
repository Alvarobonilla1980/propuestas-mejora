#!/bin/bash
# Paso 0 · Descarga y prepara las piezas en $T: motor de IA (se compila, unos 7 minutos), cerebro, oído y voz.
# Antes (Ubuntu 24.04): apt-get install debootstrap squashfs-tools gdisk parted dosfstools mtools grub-pc-bin grub-common e2fsprogs rsync cmake ninja-build gcc g++ python3-pip
set -e
T=${T:-/root/so}; mkdir -p "$T"/{src/wh1,modelos,motor}
# oído y voz: programa (la 2.x no trae la pronunciación)
pip download -q --no-deps --python-version 3.12 --only-binary=:all: sherpa-onnx==1.13.8 sherpa-onnx-core==1.13.8 -d "$T/src/wh1"
# modelos
python3 - "$T/modelos" <<'P'
import json, os, sys, time, urllib.error, urllib.parse, urllib.request as u
from concurrent.futures import ThreadPoolExecutor
H = 'https://huggingface.co/'; D = sys.argv[1]; J = []
def abre(x):
    for i in range(12):            # si dicen «demasiadas peticiones», espera y repite
        try: return u.urlopen(x, timeout=60)
        except urllib.error.HTTPError as e:
            if e.code != 429 and e.code < 500 or i == 11: raise
            time.sleep(min(60, int(e.headers.get('Retry-After') or 0) or 5 * 2 ** i))
def pon(r, d, ok):
    for f in json.load(abre(f'{H}api/models/{r}/tree/main?recursive=1')):
        if f['type'] == 'file' and ok(f['path']): J.append((r, f['path'], os.path.join(D, d, f['path']), f['size']))
pon('csukuangfj/sherpa-onnx-nemo-fast-conformer-ctc-es-1424-int8', 'oido', lambda p: p in ('model.int8.onnx', 'tokens.txt'))
pon('csukuangfj/vits-piper-es_ES-sharvard-medium', 'voz', lambda p: p.startswith('espeak') or p.endswith(('.onnx', '.txt', 'CARD', '.json')))
pon('csukuangfj/vad', 'vad', lambda p: p == 'silero_vad.onnx')
pon('unsloth/gemma-4-E2B-it-GGUF', '', lambda p: p == 'gemma-4-E2B-it-Q4_K_M.gguf')
def baja(j):
    r, p, o, n = j
    if os.path.exists(o) and os.path.getsize(o) == n: return
    os.makedirs(os.path.dirname(o), exist_ok=True)
    with abre(f'{H}{r}/resolve/main/{urllib.parse.quote(p)}') as a, open(o, 'wb') as b:
        while x := a.read(1 << 20): b.write(x)
    assert os.path.getsize(o) == n, p
list(ThreadPoolExecutor(3).map(baja, J)); print(len(J), 'archivos de modelos')
P
# motor: llama.cpp, del paquete llama-cpp-python, para cualquier procesador de 64 bits
if [ ! -x "$T/motor/llama-server" ]; then
	cd "$T/src"; U=$(python3 -c "import json,urllib.request as u;print([x['url'] for x in json.load(u.urlopen('https://pypi.org/pypi/llama-cpp-python/0.3.38/json'))['urls'] if x['packagetype']=='sdist'][0])")
	curl -sL "$U" | tar xz; cd llama_cpp_python-0.3.38/vendor/llama.cpp
	cmake -B b -G Ninja -DCMAKE_BUILD_TYPE=Release -DGGML_NATIVE=OFF -DGGML_BACKEND_DL=ON -DGGML_CPU_ALL_VARIANTS=ON -DBUILD_SHARED_LIBS=ON -DLLAMA_BUILD_TESTS=OFF \
	 -DLLAMA_BUILD_EXAMPLES=OFF -DLLAMA_CURL=OFF -DLLAMA_OPENSSL=OFF -DLLAMA_BUILD_UI=OFF -DLLAMA_BUILD_WEBUI=OFF -DGGML_BACKEND_DIR=/opt/sofia/motor >/dev/null
	ninja -C b llama-server; cp -a b/bin/llama-server b/bin/*.so* "$T/motor/"; strip "$T"/motor/*.so* "$T/motor/llama-server"
fi
echo "Piezas listas"
