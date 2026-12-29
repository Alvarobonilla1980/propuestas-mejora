#!/bin/bash
# Crea descargas/juego-sofia.apk. Necesita (Ubuntu): apt-get install aapt apksigner zipalign dalvik-exchange android-sdk-platform-23
# La llave de firma NO va en el repositorio (es público): LLAVE=/ruta/llave.jks CLAVE=... ./construye.sh
# Sin la misma llave, una versión nueva no se instala encima de la anterior. Sube versionCode en AndroidManifest.xml.
set -e
cd "$(dirname "$0")"; P=../../pintar; T=$(mktemp -d); JAR=/usr/lib/android-sdk/platforms/android-23/android.jar
: "${LLAVE:?falta LLAVE}" "${CLAVE:?falta CLAVE}"
mkdir -p $T/clases $T/assets/juego $T/apk; cp -r res $T/res
cp $P/index.html $P/*.js $P/manifest.webmanifest $P/*.png $P/baloo.woff2 $T/assets/juego/
python3 - $P/icon-maskable.png $P/icon-192.png $T/res <<'PY'
import sys, os
from PIL import Image, ImageDraw
g = Image.open(sys.argv[1]).convert('RGB'); n = Image.open(sys.argv[2]).convert('RGBA')
for d, k in [('mdpi', 1), ('hdpi', 1.5), ('xhdpi', 2), ('xxhdpi', 3), ('xxxhdpi', 4)]:
    o = f'{sys.argv[3]}/mipmap-{d}'; os.makedirs(o); n.resize((int(48 * k),) * 2, Image.LANCZOS).save(o + '/icono.png')
    L = int(108 * k); q = int(82 * k); m = (L - q) // 2; c = Image.new('RGB', (L, L), '#14b3c4'); x = ImageDraw.Draw(c)
    x.rectangle([0, m + q * 392 / 512, L / 2, L], fill='#fff'); x.rectangle([L / 2, m + q * 373 / 512, L, L], fill='#fff'); c.paste(g.resize((q, q), Image.LANCZOS), (m, m)); c.save(o + '/icono_frente.png')
PY
aapt package -f -M AndroidManifest.xml -S $T/res -A $T/assets -I $JAR -0 arsc -F $T/sin.apk
javac -nowarn -source 8 -target 8 -encoding UTF-8 -bootclasspath $JAR -d $T/clases $(find src -name '*.java') 2>&1 | grep -v "^Picked\|warning" || true
dalvik-exchange --dex --min-sdk-version=21 --output=$T/classes.dex $T/clases
(cd $T && aapt add sin.apk classes.dex >/dev/null)
mkdir -p ../../descargas; zipalign -f -p 4 $T/sin.apk $T/al.apk
apksigner sign --ks "$LLAVE" --ks-pass env:CLAVE --out ../../descargas/juego-sofia.apk $T/al.apk
rm -f ../../descargas/*.idsig; rm -rf $T; ls -l ../../descargas
