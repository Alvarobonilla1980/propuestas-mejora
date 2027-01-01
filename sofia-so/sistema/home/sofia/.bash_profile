if [ "$(tty)" = /dev/tty1 ]; then
  clear
  for i in 1 2 3 4 5; do startx -- -nolisten tcp vt1 >/tmp/pantalla.log 2>&1; sleep 2; done
  echo "SOFIA no ha podido abrir la pantalla. Reinicia y elige «Modo compatible»."
fi
