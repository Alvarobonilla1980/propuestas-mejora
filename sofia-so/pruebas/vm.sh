#!/bin/bash
export XDG_RUNTIME_DIR=/run/pa
# SIGUE=1 para volver a encender el mismo pendrive; X=sofia.ligero para probar sin IA; CPU=Nehalem va más rápido sin KVM
# vm.sh <nombre> <uefi|bios> <ram>  -> arranca copia del pendrive de 16 GB
cd /root/so; N=$1; [ -n "$SIGUE" ] || cp --sparse=always sofia.img vm-$N.img; truncate -s 15G vm-$N.img; mcopy -n -i vm-$N.img@@2M ::/boot/grub/grub.cfg g-$N; sed -i "s/consoleblank=0.*/consoleblank=0 sofia.prueba $X/" g-$N; mcopy -o -i vm-$N.img@@2M g-$N ::/boot/grub/grub.cfg
pulseaudio --check 2>/dev/null || pulseaudio --start --exit-idle-time=-1 --system=false 2>/dev/null; sleep 1
pactl list short sinks | grep -q alt || { pactl load-module module-null-sink sink_name=alt; pactl load-module module-null-sink sink_name=mic; }
F=""; [ $2 = uefi ] && { cp /usr/share/OVMF/OVMF_VARS_4M.ms.fd vars-$N; F="-machine q35,smm=on -accel tcg,thread=multi -global driver=cfi.pflash01,property=secure,value=on -drive if=pflash,format=raw,unit=0,file=/usr/share/OVMF/OVMF_CODE_4M.ms.fd,readonly=on -drive if=pflash,format=raw,unit=1,file=vars-$N"; } || F="-machine pc -accel tcg,thread=multi"
: > log/ser-$N; exec setsid qemu-system-x86_64 $F -cpu ${CPU:-max} -smp 4 -m $3 -drive id=u,if=none,format=raw,file=vm-$N.img,cache=unsafe -device qemu-xhci -device usb-storage,drive=u,bootindex=0 -device usb-tablet \
 -vga std -display none -monitor unix:mon-$N,server,nowait -serial file:log/ser-$N -audiodev pa,id=a,out.name=alt,in.name=mic.monitor,out.latency=200000,in.latency=200000 -device intel-hda -device hda-duplex,audiodev=a -nic user > log/vm-$N 2>&1 < /dev/null
