#!/bin/bash
# Paso 1 · Crea el Linux de SOFIA en $T/raiz (Ubuntu 24.04 mínimo con drivers). Como root.
set -e
T=${T:-/root/so}; R=$T/raiz; mkdir -p "$T"
[ -d "$R/usr" ] || debootstrap --variant=minbase --components=main,restricted,universe noble "$R" http://archive.ubuntu.com/ubuntu
for c in "" -updates -security; do echo "deb http://archive.ubuntu.com/ubuntu noble$c main restricted universe"; done > "$R/etc/apt/sources.list"
echo 'APT::Install-Recommends "false"; Acquire::Languages "none";' > "$R/etc/apt/apt.conf.d/99sofia"
printf '#!/bin/sh\nexit 101\n' > "$R/usr/sbin/policy-rc.d"; chmod +x "$R/usr/sbin/policy-rc.d"
for d in proc sys dev dev/pts; do mountpoint -q "$R/$d" || mount --bind "/$d" "$R/$d"; done
cp /etc/resolv.conf "$R/etc/resolv.conf"
export DEBIAN_FRONTEND=noninteractive
chroot "$R" apt-get update -qq
chroot "$R" apt-get install -y -qq linux-image-generic-hwe-24.04 linux-firmware initramfs-tools busybox-initramfs zstd \
 systemd-sysv dbus dbus-user-session libpam-systemd udev kmod sudo locales console-setup tzdata systemd-timesyncd ca-certificates polkitd \
 xserver-xorg-core xserver-xorg-legacy xserver-xorg-input-libinput xserver-xorg-video-fbdev xserver-xorg-video-vesa xinit x11-xserver-utils openbox libgl1-mesa-dri libgl1 libegl1 \
 python3 python3-gi python3-numpy gir1.2-gtk-3.0 gir1.2-webkit2-4.1 gstreamer1.0-plugins-good gstreamer1.0-plugins-bad gstreamer1.0-libav gstreamer1.0-pulseaudio \
 pipewire pipewire-pulse pipewire-alsa wireplumber pulseaudio-utils alsa-utils alsa-ucm-conf firmware-sof-signed libspa-0.2-bluetooth rtkit bluez \
 network-manager wpasupplicant iw rfkill wireless-regdb usbmuxd \
 fonts-noto-core fonts-noto-color-emoji libgomp1 cloud-guest-utils e2fsprogs fdisk \
 shim-signed grub-efi-amd64-signed intel-microcode amd64-microcode
echo "Linux instalado"
