#!/bin/bash
# Paso 2 · Mete SOFIA en el Linux y hace la imagen del pendrive: $T/sofia.img. Como root.
# Antes: instala.sh, motor en $T/motor (llama.cpp), modelos en $T/modelos y la rueda de sherpa-onnx en $T/src/wh1 (ver LEEME.md)
set -e
A=$(cd "$(dirname "$0")" && pwd); T=${T:-/root/so}; R=$T/raiz; U=50F1-A001
cp -a "$A/sistema/." "$R/"; chown -R root:root "$R/etc/systemd" "$R/etc/polkit-1" "$R/etc/X11/xorg.conf.d" "$R/etc/initramfs-tools" "$R/usr/local/sbin"
sed -i "s/@UUID@/$U/" "$R/etc/initramfs-tools/scripts/sofia"
mkdir -p "$R/opt/sofia/modelos" "$R/datos" "$R/pen"
cp "$A"/sofia/*.py "$A"/sofia/cara.html "$R/opt/sofia/"
rsync -a --delete "$T/motor" "$R/opt/sofia/"; rsync -a --delete "$T/modelos/oido" "$T/modelos/voz" "$R/opt/sofia/modelos/"
mkdir -p "$R/opt/sofia/modelos/vad"; cp "$T/modelos/vad/silero_vad.onnx" "$R/opt/sofia/modelos/vad/"
for w in "$T"/src/wh1/*cp312* "$T"/src/wh1/*core*; do python3 -m zipfile -e "$w" "$R/usr/local/lib/python3.12/dist-packages/"; done
chroot "$R" bash -e <<'X'
echo sofia > /etc/hostname; printf '127.0.0.1 localhost sofia\n' > /etc/hosts
printf 'PRETTY_NAME="SOFIA 1.0"\nNAME="SOFIA"\nVERSION_ID="1.0"\nID=sofia\nID_LIKE="ubuntu debian"\n' > /usr/lib/os-release
sed -i 's/^# *\(es_ES.UTF-8\)/\1/' /etc/locale.gen; locale-gen >/dev/null; echo LANG=es_ES.UTF-8 > /etc/default/locale
ln -sf /usr/share/zoneinfo/Europe/Madrid /etc/localtime; echo Europe/Madrid > /etc/timezone
printf '0.0 0 0.0\n0\nLOCAL\n' > /etc/adjtime      # el reloj de los PC con Windows va en hora local
printf 'XKBMODEL="pc105"\nXKBLAYOUT="es"\n' > /etc/default/keyboard
printf 'tmpfs /tmp tmpfs mode=1777 0 0\n' > /etc/fstab
id sofia >/dev/null 2>&1 || useradd -M -s /bin/bash sofia
usermod -aG audio,video,input,render,netdev,dialout sofia; passwd -l sofia >/dev/null; passwd -l root >/dev/null; chown -R sofia:sofia /home/sofia
printf 'allowed_users=console\nneeds_root_rights=auto\n' > /etc/X11/Xwrapper.config
mkdir -p /etc/NetworkManager/conf.d; printf '[device]\nwifi.scan-rand-mac-address=no\n' > /etc/NetworkManager/conf.d/sofia.conf; rm -f /usr/lib/NetworkManager/conf.d/10-globally-managed-devices.conf
systemctl enable -q sofia-datos sofia-memoria NetworkManager systemd-timesyncd
systemctl disable -q apt-daily.timer apt-daily-upgrade.timer fstrim.timer e2scrub_all.timer NetworkManager-wait-online 2>/dev/null || true
systemctl --global enable -q pipewire pipewire-pulse wireplumber
update-initramfs -u 2>&1 | tail -1
ln -sf ../run/NetworkManager/resolv.conf /etc/resolv.conf 2>/dev/null || true
X
chmod 4755 "$R/usr/lib/xorg/Xorg.wrap" 2>/dev/null || true
K=$(ls "$R/boot" | grep ^vmlinuz- | sort -V | tail -1 | sed s/vmlinuz-//)
# el sistema, comprimido; sin papeles ni drivers de servidores
if [ -z "$SOLO_IMAGEN" ]; then rm -f "$T/sistema.sq"
mksquashfs "$R" "$T/sistema.sq" -comp zstd -Xcompression-level ${NIVEL:-15} -noappend -no-progress -quiet -wildcards -e 'proc/*' 'sys/*' 'dev/*' 'run/*' 'tmp/*' 'boot/*' 'pen/*' 'datos/*' 'var/cache/*' 'var/lib/apt/lists/*' 'var/log/*' \
 'usr/share/doc/*' 'usr/share/man/*' 'usr/share/icons/*/*x*/*' 'usr/share/help/*' 'usr/share/i18n/locales/*' 'usr/sbin/policy-rc.d' \
 'usr/lib/firmware/mellanox' 'usr/lib/firmware/netronome' 'usr/lib/firmware/qed' 'usr/lib/firmware/dpaa2' 'usr/lib/firmware/liquidio' 'usr/lib/firmware/cxgb4' 'usr/lib/firmware/qcom/*' 'usr/lib/firmware/mrvl/prestera'
fi
# disco: 1 arranque antiguo (BIOS) · 2 SOFIA (FAT32, también UEFI) · 3 datos. Sin montar nada: mtools y dd
I=$T/sofia.img; M=${MODELO:-$T/modelos/gemma-4-E2B-it-Q4_K_M.gguf}; G=/usr/lib/grub/i386-pc; W=$T/pen; mkdir -p "$W"
S=$(( ($(stat -c%s "$M") + $(stat -c%s "$T/sistema.sq") + $(stat -c%s "$R/boot/initrd.img-$K")) / 1048576 + 90 ))
rm -f "$I"; truncate -s $((S + 2 + 64 + 2))M "$I"
sgdisk -n1:2048:+1M -t1:ef02 -n2:4096:+${S}M -t2:ef00 -c2:SOFIA -n3:0:0 -t3:8300 -c3:DATOS "$I" >/dev/null
parted -s "$I" disk_set pmbr_boot on
I3=$(sgdisk -i3 "$I" | awk '/First sector/{print $3}'); F3=$(sgdisk -i3 "$I" | awk '/Last sector/{print $3}')
truncate -s 0 "$W/datos"; truncate -s $(((F3 - I3 + 1) * 512)) "$W/datos"; mkfs.ext4 -q -L SOFIA-DATOS -O ^metadata_csum_seed,^orphan_file "$W/datos"
dd if="$W/datos" of="$I" bs=1M seek=$((I3 * 512)) oflag=seek_bytes conv=notrunc,sparse status=none
# FAT32
D="$I@@2M"; export MTOOLS_SKIP_CHECK=1
mkfs.vfat -F32 -n SOFIA -i ${U/-/} --offset 4096 "$I" $((S * 1024)) >/dev/null
mmd -i "$D" ::/sofia ::/EFI ::/EFI/BOOT ::/EFI/ubuntu ::/boot ::/boot/grub ::/boot/grub/i386-pc
c(){ mcopy -i "$D" "$1" "::$2"; }
c "$T/sistema.sq" /sofia/sistema.sq; c "$M" /sofia/cerebro.gguf; c "$R/boot/vmlinuz-$K" /boot/vmlinuz; c "$R/boot/initrd.img-$K" /boot/initrd; c "$A/LEEME-PENDRIVE.txt" /LEEME.txt
# UEFI con arranque seguro: piezas firmadas de Ubuntu
c "$(readlink -f "$R/usr/lib/shim/shimx64.efi.signed.latest")" /EFI/BOOT/BOOTX64.EFI; c "$R/usr/lib/shim/mmx64.efi" /EFI/BOOT/mmx64.efi
c "$R/usr/lib/grub/x86_64-efi-signed/grubx64.efi.signed" /EFI/BOOT/grubx64.efi
printf 'search --no-floppy --fs-uuid --set=root %s\nset prefix=($root)/boot/grub\nconfigfile $prefix/grub.cfg\n' $U > "$W/ubuntu.cfg"; c "$W/ubuntu.cfg" /EFI/ubuntu/grub.cfg
O='boot=sofia quiet loglevel=0 systemd.show_status=false rd.udev.log_level=3 vt.global_cursor_default=0 consoleblank=0'
cat > "$W/grub.cfg" <<X
search --no-floppy --fs-uuid --set=root $U
set timeout=3
set default=0
set color_normal=light-magenta/black
set color_highlight=white/magenta
menuentry "SOFIA" { 
 linux /boot/vmlinuz $O $EXTRA
 initrd /boot/initrd
}
menuentry "SOFIA - modo ligero (sin IA, para PC muy viejos)" {
 linux /boot/vmlinuz $O sofia.ligero $EXTRA
 initrd /boot/initrd
}
menuentry "SOFIA - modo compatible (si la pantalla sale negra)" {
 linux /boot/vmlinuz $O nomodeset $EXTRA
 initrd /boot/initrd
}
X
c "$W/grub.cfg" /boot/grub/grub.cfg; for x in $G/*.mod $G/*.lst; do echo "$x"; done | xargs -I{} echo {} > "$W/mods"; mcopy -i "$D" $(cat "$W/mods") ::/boot/grub/i386-pc/
# BIOS antiguo: el cargador va en la partición 1 y el primer sector apunta a él
grub-mkimage -O i386-pc -p '(hd0,gpt2)/boot/grub' -o "$W/core.img" biosdisk part_gpt part_msdos fat search search_fs_uuid configfile normal linux
python3 - "$I" "$G/boot.img" "$W/core.img" <<'P'
import struct, sys
i, b, c = sys.argv[1:]; b = bytearray(open(b, 'rb').read()); c = bytearray(open(c, 'rb').read()); c += b'\0' * (-len(c) % 512)
assert len(c) <= 1 << 20
struct.pack_into('<Q', b, 0x5c, 2048)                                     # dónde empieza el cargador
struct.pack_into('<QHH', c, 0x1f4, 2049, len(c) // 512 - 1, 0x820)        # y dónde sigue
with open(i, 'r+b') as f: f.write(b[:440]); f.seek(2048 * 512); f.write(c)
P
mdir -i "$D" ::/sofia; ls -lh "$I" "$T/sistema.sq"
