#!/bin/bash
# Enseña a la voz base a hablar como la del Juego Sofía. Unas dos horas con 4 núcleos. LEEME.md explica el orden.
export PYTHONPATH=$PWD/piper1-gpl/src
exec ${PY:-python3} -m piper_tts.train fit --data.voice_name sofia --data.csv_path datos/m.csv --data.audio_dir datos/wav --data.espeak_voice es --data.cache_dir datos/cache --data.config_path datos/c.json --model.num_speakers 2 --model.mos_metric none --model.sample_rate 22050 --trainer.accelerator cpu --trainer.precision ${PR:-bf16-mixed} --trainer.default_root_dir sal --data.num_workers 0 --data.batch_size 8 --model.warmstart_ckpt base.ckpt --trainer.max_epochs 7 --trainer.limit_val_batches 0 --model.lr_final_ratio 0.1 "$@"
