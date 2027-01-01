xset s off -dpms
xsetroot -solid '#07050f' 2>/dev/null
openbox --config-file /opt/sofia/openbox.xml &
export WEBKIT_DISABLE_DMABUF_RENDERER=1 GDK_BACKEND=x11 PYTHONDONTWRITEBYTECODE=1
salida=/tmp/sofia.log
grep -qw sofia.prueba /proc/cmdline && salida=/dev/ttyS0
while :; do python3 -u /opt/sofia/sofia.py >>$salida 2>&1; sleep 2; done
