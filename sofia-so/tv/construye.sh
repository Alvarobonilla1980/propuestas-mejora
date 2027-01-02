#!/bin/bash
# Crea ../../descargas/sofia-tv.apk. Necesita (Ubuntu): apt-get install aapt apksigner zipalign dalvik-exchange android-sdk-platform-23
# La llave de firma NO va en el repositorio (es público): LLAVE=/ruta/llave.jks CLAVE=... ./construye.sh
# Sin la misma llave, una versión nueva no se instala encima de la anterior. Sube versionCode en AndroidManifest.xml.
set -e
cd "$(dirname "$0")"; T=$(mktemp -d); JAR=/usr/lib/android-sdk/platforms/android-23/android.jar; S=${SALIDA:-../../descargas/sofia-tv.apk}
: "${LLAVE:?falta LLAVE}" "${CLAVE:?falta CLAVE}"
mkdir -p $T/clases $T/assets; cp -r res $T/res; cp -r app $T/assets/app; python3 juego/prepara.py $T/assets/juego
python3 dibuja.py $T/res
aapt package -f -M AndroidManifest.xml -S $T/res -A $T/assets -I $JAR -0 arsc -F $T/sin.apk
javac -nowarn -source 8 -target 8 -encoding UTF-8 -bootclasspath $JAR -d $T/clases $(find src -name '*.java') 2>&1 | grep -v "^Picked\|warning" || true
dalvik-exchange --dex --min-sdk-version=21 --output=$T/classes.dex $T/clases
(cd $T && aapt add sin.apk classes.dex >/dev/null)
zipalign -f -p 4 $T/sin.apk $T/al.apk
apksigner sign --ks "$LLAVE" --ks-pass env:CLAVE --out "$S" $T/al.apk
rm -f "$S.idsig"; ls -l "$S"
