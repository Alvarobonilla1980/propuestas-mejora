# La voz de niña de SOFIA para la tele

Es la voz del Juego Sofía (inventada, no es de nadie: `../voz_sofia_muestra.mp3`) aprendida por una voz Piper pequeña, que la tele puede usar sin internet para decir cualquier cosa.

En una carpeta de trabajo fuera del repositorio:

1. `git clone https://github.com/OHF-Voice/piper1-gpl`, un entorno con `pip install piper-tts torch lightning librosa soundfile onnx cython "jsonargparse[signatures]==4.41.0"`, y dentro de `train/vits/monotonic_align`, `cythonize -i core.pyx` (el `.so` va a su subcarpeta `monotonic_align/`). Copia `espeakbridge.so` y `espeak-ng-data` del paquete `piper-tts` a `piper1-gpl/src/piper_tts/`.
2. Baja como `sharvard.ckpt` la voz base `es_ES/sharvard/medium` de `rhasspy/piper-checkpoints` (Hugging Face).
3. `python3 $REPO/desarrollo/voces_sofia.py frases fr`, luego `REPO=… python datos.py` y `entrena.sh`.
   Después, una segunda vuelta desde lo aprendido: `entrena.sh --model.warmstart_ckpt fase1.ckpt --model.learning_rate 1e-4 --model.learning_rate_d 5e-5 --trainer.default_root_dir sal2` (con ella se entiende mejor).
4. Carpeta `esp/`: de `espeak-ng-data`, solo `phondata phonindex phontab intonations es_dict en_dict lang/roa/es lang/gmw/en*`. **Sin `en_dict` la app se cae al hablar.**
5. `python empaca.py sal/…/last.ckpt voz-sofia-N.zip '0 1.0 1.0 0.85'` (quién, prisa, tono y vida; más vida suena menos plana pero se traba más). Va a `descargas/`. En `Nina.java`, cambia `NUM` y `HUELLA`.
