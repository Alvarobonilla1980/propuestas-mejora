#!/bin/bash
# Crea ../../descargas/sofia-tv.apk. Necesita (Ubuntu): apt-get install aapt apksigner zipalign dalvik-exchange android-sdk-platform-23
# La llave de firma NO va en el repositorio (es público): LLAVE=/ruta/llave.jks CLAVE=... ./construye.sh
# Sin la misma llave, una versión nueva no se instala encima de la anterior. Sube versionCode en AndroidManifest.xml.
set -e
cd "$(dirname "$0")"; T=$(mktemp -d); JAR=/usr/lib/android-sdk/platforms/android-23/android.jar; S=${SALIDA:-../../descargas/sofia-tv.apk}
: "${LLAVE:?falta LLAVE}" "${CLAVE:?falta CLAVE}"
mkdir -p $T/clases $T/assets; cp -r res $T/res; cp -r app $T/assets/app; cp -r iphone $T/assets/iphone; python3 juego/prepara.py $T/assets/juego
python3 dibuja.py $T/res
# El motor de la voz de niña (sherpa-onnx 1.12.21, Apache 2.0), solo para teles de 32 bits, que son casi todas; en las demás habla la voz de la tele
V=${MOTOR:-$HOME/.cache/sofia/sherpa-onnx-1.12.21.aar}; if [ ! -f "$V" ]; then mkdir -p "$(dirname "$V")"; curl -fsSL -o "$V.tmp" https://huggingface.co/csukuangfj/sherpa-onnx-libs/resolve/main/android/aar/sherpa-onnx-1.12.21.aar; mv "$V.tmp" "$V"; fi
echo "4ce353cda9ab9e4c2e398dfd45aeb43cca1b5f97279051d354ebcdbd043e74ef  $V" | sha256sum -c --quiet
mkdir -p $T/lib/armeabi-v7a; for l in libonnxruntime.so libsherpa-onnx-jni.so; do unzip -p "$V" jni/armeabi-v7a/$l > $T/lib/armeabi-v7a/$l; done
aapt package -f -M AndroidManifest.xml -S $T/res -A $T/assets -I $JAR -0 arsc -F $T/sin.apk
javac -nowarn -source 8 -target 8 -encoding UTF-8 -bootclasspath $JAR -d $T/clases $(find src -name '*.java') 2> $T/javac.txt || { cat $T/javac.txt; exit 1; }   # con un error no se hace el APK
dalvik-exchange --dex --min-sdk-version=21 --output=$T/classes.dex $T/clases
(cd $T && aapt add sin.apk classes.dex lib/armeabi-v7a/libonnxruntime.so lib/armeabi-v7a/libsherpa-onnx-jni.so >/dev/null)
zipalign -f -p 4 $T/sin.apk $T/al.apk
apksigner sign --ks "$LLAVE" --ks-pass env:CLAVE --out "$S" $T/al.apk
rm -f "$S.idsig"; ls -l "$S"
