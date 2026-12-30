'use strict';
// Temporadas: la app mira la fecha del móvil y cambia sola (portada, dibujos, pegatinas, baile, premios y árbol).
// Para ver otra fecha sin esperar: añadir ?fecha=2027-07-10 a la dirección.
const NOMBRE = 'Sofía', CUMPLE = [2, 19];   // 19 de febrero

const boca = (x, y, k = 1) => p(`M${x - 38 * k} ${y} Q${x} ${y + 62 * k} ${x + 38 * k} ${y} Z`, '#ff6f7d'), moflete = (x, y) => e(x, y, 30, 20, '#ff9fb0');
const MOTEADO = '#fff6e6', NARANJA = '#ff8a2b', LILA = '#b58bff';
DIBUJOS.splice(DIBUJOS.findIndex(d => d.id === 'dino'), 0,
{ id: 'pinguino', t: 'invierno', nombre: 'el pingüino', fondo: '#a9dcff', musica: 'alegria', frase: '¡Hola! ¡Soy un pingüino y me encanta patinar!', svg:
  espejo(p('M270 520 Q130 600 110 780 Q190 800 290 700 Z', '#4a5a8c') + p('M330 985 Q240 990 235 1040 Q330 1065 430 1040 Q430 995 400 980 Z', NARANJA)) +
  p('M450 130 Q680 140 680 420 Q740 640 690 860 Q650 1010 450 1010 Q250 1010 210 860 Q160 640 220 420 Q220 140 450 130 Z', '#4a5a8c') +
  p('M450 300 Q500 220 580 260 Q650 320 610 440 Q670 640 630 830 Q590 960 450 960 Q310 960 270 830 Q230 640 290 440 Q250 320 320 260 Q400 220 450 300 Z', '#fff') +
  ojo(375, 370, 24) + ojo(525, 370, 24) + moflete(330, 450) + moflete(570, 450) + p('M390 430 Q450 400 510 430 Q490 500 450 510 Q410 500 390 430 Z', NARANJA) + p('M392 434 Q450 460 508 434') +
  p('M255 560 Q450 660 645 560 L662 630 Q450 730 238 630 Z', ROJO) + p('M520 665 L600 640 L640 800 L560 820 Z', ROJO) + p('M546 768 L628 746') +
  p('M250 270 Q270 70 450 60 Q630 70 650 270 Q450 200 250 270 Z', VERDE) + p('M235 255 Q450 180 665 255 L668 315 Q450 240 232 315 Z', AMAR) + e(450, 62, 46, 42, '#fff') },

{ id: 'oso', t: 'invierno', nombre: 'el oso polar', fondo: '#c9b8ff', musica: 'alegria', frase: '¡Brrr! ¡Me has quitado el frío con tantos colores!', svg:
  e(450, 830, 230, 205, '#eef8ff') + e(450, 850, 140, 145, '#fff') + espejo(e(265, 800, 66, 120, '#eef8ff', 24) + e(320, 1000, 100, 62, '#eef8ff') + e(310, 1005, 48, 32, '#b9cbe0')) +
  espejo(e(275, 270, 82, 80, '#eef8ff') + e(275, 270, 42, 42, '#ffc2d4')) + p('M450 200 Q690 200 690 430 Q680 650 450 655 Q220 650 210 430 Q210 200 450 200 Z', '#eef8ff') +
  e(450, 520, 118, 92, '#fff') + e(450, 475, 46, 34, '#4a4466') + p('M450 508 V545 M400 545 Q425 580 450 545 Q475 580 500 545') + ojo(350, 410, 24) + ojo(550, 410, 24) + moflete(285, 500) + moflete(615, 500) +
  p('M290 625 Q450 710 610 625 L640 700 Q450 790 260 700 Z', AZUL) + p('M320 725 L400 748 L372 900 L290 880 Z', AZUL) + p('M298 842 L380 862') },

{ id: 'conejo', t: 'primavera', nombre: 'el conejito', fondo: '#a8ecc0', musica: 'alegria', frase: '¡Hola! ¡Salto, salto y busco zanahorias!', svg:
  espejo(p('M400 330 Q270 260 260 110 Q270 30 330 60 Q420 130 440 310 Z', '#f3dcc8') + p('M385 280 Q310 220 305 125 Q320 95 345 125 Q395 190 405 285 Z', '#ffb3c8')) +
  e(680, 900, 62, 60, '#fff') + e(450, 840, 215, 190, '#f3dcc8') + e(450, 870, 120, 130, '#fff') + espejo(e(320, 1000, 110, 55, '#f3dcc8')) +
  p('M450 270 Q660 280 660 460 Q650 640 450 645 Q250 640 240 460 Q240 280 450 270 Z', '#f3dcc8') + ojo(355, 430, 26) + ojo(545, 430, 26) + moflete(290, 520) + moflete(610, 520) +
  p('M420 490 H480 Q470 525 450 528 Q430 525 420 490 Z', '#ff8fab') + p('M450 528 V555 M395 552 Q425 590 450 555 Q475 590 505 552') + r(422, 572, 28, 42, 5, '#fff') + r(450, 572, 28, 42, 5, '#fff') +
  p('M450 720 Q360 640 340 670 Q370 700 380 730 Q320 720 330 750 Q380 760 430 760 Z', VERDE) + p('M385 730 Q450 690 505 735 Q500 860 420 960 Q350 850 385 730 Z', NARANJA) + p('M388 790 H430 M465 830 H492') + espejo(e(330, 800, 66, 42, '#f3dcc8', 20)) },

{ id: 'abeja', t: 'primavera', nombre: 'la abejita', fondo: '#ffc9e0', musica: 'alegria', frase: '¡Bzzz, bzzz! ¡Voy de flor en flor!', svg:
  espejo(p('M400 470 Q250 230 130 300 Q60 400 180 500 Q290 560 400 520 Z', '#dff4ff')) + p('M405 980 L450 1065 L495 980 Z', '#5a4a6a') +
  p('M450 440 Q640 460 640 720 Q630 990 450 1000 Q270 990 260 720 Q260 460 450 440 Z', AMAR) + p('M268 650 Q450 720 632 650 L640 740 Q450 810 260 740 Z', '#5a4a6a') + p('M268 825 Q450 895 632 825 L604 905 Q450 970 296 905 Z', '#5a4a6a') +
  p('M390 220 Q370 120 300 100 M510 220 Q530 120 600 100') + e(292, 96, 30, 30, NARANJA) + e(608, 96, 30, 30, NARANJA) + e(450, 370, 185, 170, AMAR) + ojo(380, 355, 25) + ojo(520, 355, 25) + boca(450, 415) + moflete(315, 425) + moflete(585, 425) },

{ id: 'mariquita', t: 'primavera', nombre: 'la mariquita', fondo: '#bfe9ff', musica: 'alegria', frase: '¡Hola! ¡Cuéntame los lunares!', svg:
  espejo(p('M250 620 L140 570 M225 740 L100 750 M250 860 L140 930')) + p('M370 250 Q340 150 270 130 M530 250 Q560 150 630 130') + e(262, 126, 28, 28, ROJO) + e(638, 126, 28, 28, ROJO) +
  p('M450 420 Q700 440 710 700 Q690 990 450 1010 Q210 990 190 700 Q200 440 450 420 Z', ROJO) + p('M450 430 V1008') + espejo(e(320, 610, 48, 52, '#5a4a6a') + e(290, 780, 50, 54, '#5a4a6a') + e(385, 880, 40, 44, '#5a4a6a')) +
  p('M450 210 Q640 220 650 390 Q640 520 450 530 Q260 520 250 390 Q260 220 450 210 Z', '#ffd9a8') + ojo(375, 360, 26) + ojo(525, 360, 26) + boca(450, 415) + moflete(310, 430) + moflete(590, 430) },

{ id: 'helado', t: 'verano', nombre: 'el helado', fondo: '#8fe3f0', musica: 'alegria', frase: '¡Mmm! ¡Qué rico estoy! ¡Cómeme antes de que me derrita!', svg:
  p('M255 600 H645 L450 1060 Z', '#e8b06a') + p('M320 755 L520 895 M380 895 L590 730 M300 610 L560 810 M345 810 L600 610') +
  p('M450 90 Q600 100 600 250 Q600 330 560 350 H340 Q300 330 300 250 Q300 100 450 90 Z', '#fff3c9') + p('M450 250 Q690 260 690 470 Q700 590 640 600 Q600 670 560 600 Q510 690 455 605 Q400 690 350 600 Q300 670 260 600 Q200 590 210 470 Q210 260 450 250 Z', ROSA) +
  p('M330 180 Q310 100 450 88 Q590 100 570 180 Q560 240 520 190 Q490 270 450 200 Q410 270 385 195 Q340 240 330 180 Z', '#8a5230') + e(450, 62, 44, 44, ROJO) + ojo(365, 430, 28) + ojo(535, 430, 28) + boca(450, 480) + moflete(290, 495) + moflete(610, 495) +
  p('M590 150 L720 40 L760 85 L605 235 Z', '#e8b06a') },

{ id: 'cangrejo', t: 'verano', nombre: 'el cangrejo', fondo: '#ffe08a', musica: 'alegria', frase: '¡Clac, clac! ¡Bailo de lado a lado por la arena!', svg:
  espejo(p('M270 780 Q170 780 130 880 M300 850 Q210 880 190 970 M350 900 Q290 940 290 1010') + p('M280 640 Q170 610 170 500') + p('M190 520 Q60 490 70 360 Q90 260 190 250 L175 370 L265 280 Q320 380 270 470 Q240 520 190 520 Z', ROJO) + p('M370 520 V420') + e(370, 385, 58, 62, '#fff') + ojo(376, 390, 28)) +
  p('M450 500 Q720 510 720 700 Q700 920 450 930 Q200 920 180 700 Q180 510 450 500 Z', ROJO) + boca(450, 700, 1.500) + moflete(290, 710) + moflete(610, 710) + e(330, 590, 26, 20, NARANJA) + e(450, 570, 26, 20, NARANJA) + e(570, 590, 26, 20, NARANJA) },

{ id: 'pez', t: 'verano', nombre: 'el pez de colores', fondo: '#7fc4ff', musica: 'alegria', frase: '¡Glu, glu, glu! ¡El mar está lleno de colores!', svg:
  p('M600 560 Q760 380 840 400 Q800 520 800 580 Q800 640 840 760 Q750 780 600 620 Z', NARANJA) + p('M300 400 Q380 230 560 270 Q540 340 560 430 Z', AMAR) + p('M360 770 Q420 900 540 880 Q520 800 540 730 Z', AMAR) +
  p('M70 590 Q200 370 420 380 Q600 390 680 590 Q600 790 420 800 Q200 800 70 590 Z', NARANJA) + p('M330 390 Q420 590 330 792 Q300 795 260 780 Q330 590 260 405 Z', '#fff') + p('M500 398 Q590 590 500 786 L560 760 Q640 590 560 422 Z', '#fff') +
  e(195, 545, 50, 54, '#fff') + ojo(190, 550, 26) + p('M105 640 Q160 690 215 650') + p('M390 580 Q470 540 490 610 Q470 680 390 650 Z', AMAR) + e(130, 330, 42, 42, '#d9f3ff') + e(200, 210, 30, 30, '#d9f3ff') + e(100, 150, 24, 24, '#d9f3ff') + p('M700 1040 Q640 940 700 870 Q750 940 720 1040 Z', VERDE) + p('M200 1040 Q130 960 190 880 Q250 950 230 1040 Z', VERDE) },

{ id: 'castillo', t: 'verano', nombre: 'el castillo de arena', fondo: '#9be7ff', musica: 'alegria', frase: '¡Soy el castillo más bonito de toda la playa!', svg:
  p('M450 300 V120') + p('M450 120 L590 170 L450 220 Z', ROJO) + p('M330 300 H380 V340 H425 V300 H475 V340 H520 V300 H570 V620 H330 Z', '#f5cf82') + espejo(p('M150 480 H195 V520 H235 V480 H275 V520 H315 V480 H360 V900 H150 Z', '#f0bf68')) +
  p('M300 600 H345 V640 H395 V600 H505 V640 H555 V600 H600 V960 H300 Z', '#f5cf82') + p('M380 960 V850 Q385 770 450 770 Q515 770 520 850 V960 Z', '#a5673f') + ojo(405, 440, 20) + ojo(495, 440, 20) + boca(450, 480, .8) + espejo(p('M225 680 V630 Q255 590 285 630 V680 Z', '#7fc4ff')) +
  p('M60 950 Q250 890 450 940 Q650 890 840 950 Q860 1040 800 1045 H100 Q40 1040 60 950 Z', '#ffe3a3') + estrella(200, 990, 45, NARANJA) + p('M640 1000 Q650 940 710 945 Q765 955 765 1000 Z', ROSA) },

{ id: 'buho', t: 'otono', nombre: 'el búho', fondo: '#ffd08a', musica: 'alegria', frase: '¡Uuuh, uuuh! ¡Yo me despierto cuando tú te duermes!', svg:
  p('M70 940 Q450 900 830 940 V1000 Q450 960 70 1000 Z', MARRON) + espejo(p('M300 240 L230 100 L420 200 Z', '#b9764a')) + p('M450 170 Q690 180 690 440 Q720 640 660 820 Q600 950 450 950 Q300 950 240 820 Q180 640 210 440 Q210 180 450 170 Z', '#b9764a') +
  p('M450 560 Q600 580 590 760 Q560 900 450 905 Q340 900 310 760 Q300 580 450 560 Z', MOTEADO) + p('M370 680 Q395 715 420 680 M480 680 Q505 715 530 680 M425 770 Q450 805 475 770') + espejo(p('M235 540 Q160 640 215 820 Q300 770 290 620 Q270 560 235 540 Z', '#8a5230')) +
  espejo(e(345, 400, 118, 122, MOTEADO) + e(355, 405, 62, 66, AMAR)) + ojo(360, 410, 34) + ojo(540, 410, 34) + p('M410 470 H490 L450 560 Z', NARANJA) + espejo(p('M330 915 Q330 970 365 965 Q400 970 400 915 Z', NARANJA)) },

{ id: 'seta', t: 'otono', nombre: 'la casita seta', fondo: '#c8e88a', musica: 'alegria', frase: '¡Bienvenida a mi casita del bosque!', svg:
  p('M300 580 Q330 800 270 1000 Q450 1050 630 1000 Q570 800 600 580 Z', MOTEADO) + p('M385 1018 V850 Q390 770 450 770 Q510 770 515 850 V1018 Q450 1026 385 1018 Z', '#a5673f') + e(490, 900, 11, 11, AMAR) + p('M600 330 V200 H670 V380 Z', '#d08a5a') +
  p('M450 180 Q770 200 800 520 Q790 620 640 610 Q450 580 260 610 Q110 620 100 520 Q130 200 450 180 Z', ROJO) + e(300, 370, 70, 62, '#fff') + e(470, 280, 56, 48, '#fff') + e(640, 440, 66, 62, '#fff') + e(465, 470, 60, 52, '#fff') + e(190, 520, 42, 40, '#fff') +
  p('M80 1000 Q160 930 240 1000 Q250 1045 160 1050 Q70 1045 80 1000 Z', VERDE) + p('M660 1000 Q740 930 820 1000 Q830 1045 740 1050 Q650 1045 660 1000 Z', VERDE) + ojo(390, 690, 18) + ojo(510, 690, 18) + p('M425 715 Q450 745 475 715') },

{ id: 'erizo', t: 'otono', nombre: 'el erizo', fondo: '#ffb38a', musica: 'alegria', frase: '¡Hola! ¡Pincho un poquito, pero soy muy cariñoso!', svg:
  p('M330 890 L250 960 L240 850 L140 860 L190 760 L90 720 L180 640 L110 550 L225 530 L200 410 L310 440 L340 320 L430 400 L510 300 L560 410 L660 370 L660 480 L740 520 L700 900 Z', '#8a5a3c') +
  p('M560 480 Q700 490 740 630 Q840 680 840 730 Q820 780 740 790 Q700 920 520 930 Q340 930 330 800 Q340 700 440 660 Q460 490 560 480 Z', '#f6d3a8') + e(838, 715, 32, 30, '#4a4466') + ojo(690, 640, 28) + p('M690 770 Q740 790 775 750') + moflete(610, 740) + e(520, 560, 48, 52, '#d9a06a') + e(440, 940, 62, 34, '#d9a06a') + e(630, 940, 62, 34, '#d9a06a') +
  p('M330 330 Q260 250 330 200 Q360 210 372 230 Q390 200 430 205 Q480 260 410 330 Q370 350 330 330 Z', ROJO) + p('M372 230 Q370 190 395 165') },

{ id: 'calabaza', t: 'halloween', nombre: 'la calabaza', fondo: '#7a5bd0', musica: 'alegria', frase: '¡Truco o trato! ¡No doy miedo, doy caramelos!', svg:
  p('M420 340 Q400 230 460 170 L530 200 Q480 260 495 340 Z', VERDE) + p('M500 260 Q600 170 700 230 Q650 330 505 300 Z', '#5fc95a') +
  p('M330 330 Q80 340 80 640 Q90 950 340 960 Z', NARANJA) + p('M570 330 Q820 340 820 640 Q810 950 560 960 Z', NARANJA) + p('M450 310 Q640 320 650 640 Q640 970 450 980 Q260 970 250 640 Q260 320 450 310 Z', '#ffa23d') +
  p('M330 480 L410 600 H250 Z', AMAR) + p('M570 480 L650 600 H490 Z', AMAR) + p('M450 610 L485 670 H415 Z', AMAR) + p('M230 710 Q450 800 670 710 Q640 890 520 900 L500 850 H440 L420 905 Q270 890 230 710 Z', AMAR) },

{ id: 'fantasma', t: 'halloween', nombre: 'el fantasmita', fondo: '#4a3a8c', musica: 'alegria', frase: '¡Buuu! ¡Era broma! ¡Soy un fantasma muy simpático!', svg:
  p('M450 120 Q720 130 720 450 L740 960 Q690 1030 630 960 Q570 890 510 960 Q450 1040 390 960 Q330 890 270 960 Q210 1030 160 960 L180 450 Q180 130 450 120 Z', '#fff') + espejo(p('M185 560 Q80 520 70 630 Q90 730 180 700 Z', '#fff')) +
  ojo(360, 400, 38) + ojo(540, 400, 38) + p('M390 520 Q450 500 510 520 Q520 630 450 640 Q380 630 390 520 Z', '#ff6f7d') + moflete(275, 500) + moflete(625, 500) + p('M340 740 H560 Q540 860 450 865 Q360 860 340 740 Z', NARANJA) + p('M340 742 Q450 610 560 742') + e(400, 735, 30, 26, ROSA) + e(460, 722, 30, 26, AMAR) + e(515, 738, 28, 24, '#5fc95a') },

{ id: 'murcielago', t: 'halloween', nombre: 'el murciélago', fondo: '#ffb347', musica: 'alegria', frase: '¡Hola! ¡Yo duermo boca abajo! ¿Y tú?', svg:
  espejo(p('M330 560 Q250 330 60 330 Q90 440 40 540 Q110 540 130 640 Q190 610 230 700 Q290 660 350 730 Z', '#8a6bd6') + p('M330 380 L270 180 L430 300 Z', '#6a4fb8') + p('M335 330 L305 240 L380 298 Z', ROSA)) +
  p('M450 270 Q640 280 640 480 Q660 830 450 870 Q240 830 260 480 Q260 280 450 270 Z', '#6a4fb8') + p('M450 620 Q550 640 540 740 Q520 820 450 825 Q380 820 360 740 Q350 640 450 620 Z', LILA) + espejo(e(360, 440, 62, 68, '#fff')) + ojo(366, 446, 32) + ojo(534, 446, 32) +
  p('M370 535 Q450 580 530 535 Q510 610 450 612 Q390 610 370 535 Z', '#ff6f7d') + p('M395 548 L410 582 L428 557 Z M505 548 L490 582 L472 557 Z', '#fff') + espejo(p('M380 850 V910 M355 910 H405')) },

{ id: 'tarta', t: 'cumple', nombre: 'la tarta de cumpleaños', fondo: '#ffd94a', musica: 'cumple', frase: '¡Feliz cumpleaños, Sofía! ¡Pide un deseo y sopla las velas!', svg:
  [310, 450, 590].map((x, i) => r(x - 24, 190, 48, 160, 8, [AZUL, ROSA, '#5fc95a'][i]) + p(`M${x} 70 Q${x + 48} 130 ${x} 175 Q${x - 48} 130 ${x} 70 Z`, NARANJA)).join('') +
  r(240, 340, 420, 250, 30, '#ffe3a8') + p('M240 400 Q240 335 300 335 H600 Q660 335 660 400 Q655 480 610 460 Q580 400 550 450 Q520 520 480 460 Q450 400 415 455 Q385 520 350 455 Q320 400 290 460 Q245 480 240 400 Z', '#fff') + r(130, 580, 640, 370, 34, ROSA) + p('M130 650 Q130 575 200 575 H700 Q770 575 770 650 Q760 740 700 710 Q660 640 620 700 Q580 770 530 700 Q490 640 450 700 Q410 770 365 700 Q325 640 280 700 Q235 750 195 705 Q140 740 130 650 Z', AMAR) +
  ojo(370, 815, 24) + ojo(530, 815, 24) + boca(450, 850, .9) + p('M70 950 H830 Q820 1040 740 1040 H160 Q80 1040 70 950 Z', '#a8e4ff') },

{ id: 'osito', t: 'cumple', nombre: 'el osito de los globos', fondo: '#ffb3dd', musica: 'cumple', frase: '¡Feliz cumpleaños, Sofía! ¡Te traigo globos y un abrazo!', svg:
  p('M650 760 Q700 600 700 480 M650 760 Q800 620 790 520') + p('M700 480 Q600 420 610 310 Q630 210 710 210 Q795 215 800 320 Q795 430 700 480 Z', AZUL) + p('M800 560 Q745 520 750 450 Q765 390 815 395 Q865 405 865 465 Q855 530 800 560 Z', AMAR) +
  e(400, 850, 200, 185, '#c98a55') + e(400, 870, 118, 125, '#f6dcb8') + e(230, 830, 60, 105, '#c98a55', 28) + e(285, 1000, 92, 58, '#c98a55') + e(515, 1000, 92, 58, '#c98a55') + e(280, 1002, 44, 30, '#f6dcb8') + e(520, 1002, 44, 30, '#f6dcb8') + p('M545 730 Q600 700 660 730 Q690 770 655 800 Q590 850 545 830 Z', '#c98a55') +
  e(240, 350, 74, 74, '#c98a55') + e(560, 350, 74, 74, '#c98a55') + e(240, 350, 36, 36, '#f6dcb8') + e(560, 350, 36, 36, '#f6dcb8') + p('M400 280 Q610 285 610 480 Q600 670 400 675 Q200 670 190 480 Q190 285 400 280 Z', '#c98a55') + e(400, 560, 105, 82, '#f6dcb8') + e(400, 520, 40, 30, '#5a3a2a') + p('M400 550 V580 M360 580 Q380 610 400 580 Q420 610 440 580') + ojo(315, 465, 23) + ojo(485, 465, 23) +
  p('M400 60 L500 300 Q400 250 300 300 Z', MORADO) + e(400, 62, 34, 34, AMAR) + e(390, 170, 20, 20, AMAR) + e(430, 235, 20, 20, ROSA) },
);
const T_DE = { santa: 'navidad', reno: 'navidad', arbol: 'navidad', rey: 'navidad', camion: 'navidad', nieve: 'navidad invierno' };
DIBUJOS.forEach(d => { if (T_DE[d.id]) d.t = T_DE[d.id]; });

// Pegatinas y cositas pequeñas (cuadro de 100×100)
const hojaA = c => p(`M50 90 V60 M50 8 Q60 24 58 34 L82 26 Q80 44 72 48 L88 60 Q66 72 50 66 Q34 72 12 60 L28 48 Q20 44 18 26 L42 34 Q40 24 50 8 Z`, c);
const NUEVAS = {
  sandia: p('M8 34 H92 Q90 86 50 88 Q10 86 8 34 Z', '#2fae5a') + p('M18 34 H82 Q78 74 50 76 Q22 74 18 34 Z', '#ff5b6b') + [[36, 46], [50, 58], [64, 46]].map(q => e(q[0], q[1], 3, 5, TINTA)).join(''),
  gafas: p('M50 42 Q50 36 58 34 L90 32 Q96 34 92 48 Q88 68 70 68 Q54 68 50 46 Q46 68 30 68 Q12 68 8 48 Q4 34 10 32 L42 34 Q50 36 50 42 Z', ROSA) + e(28, 49, 13, 11, '#5a4a6a') + e(72, 49, 13, 11, '#5a4a6a'),
  pelota: e(50, 50, 40, 40, '#fff') + p('M50 10 Q74 30 72 50 L50 50 Z', ROJO) + p('M90 50 Q74 74 52 72 L50 50 Z', AMAR) + p('M50 90 Q26 72 28 50 L50 50 Z', AZUL) + p('M10 50 Q26 26 48 28 L50 50 Z', '#5fc95a'),
  polo: r(43, 64, 14, 30, 5, '#e8b06a') + p('M22 70 V34 Q24 8 50 8 Q76 8 78 34 V70 Z', '#ff7fb8') + p('M22 44 Q36 56 50 44 T78 44 V34 Q76 8 50 8 Q24 8 22 34 Z', '#8a5230'),
  palmera: p('M46 92 Q40 60 50 40 L60 42 Q52 64 60 92 Z', MARRON) + p('M54 40 Q30 14 8 36 Q30 32 54 40 Z M54 40 Q24 36 16 62 Q34 46 54 40 Z M54 40 Q60 8 90 20 Q70 24 54 40 Z M54 40 Q84 30 92 58 Q74 44 54 40 Z', '#2fae5a'),
  pececito: p('M64 50 L92 28 V72 Z', AMAR) + e(42, 50, 34, 25, NARANJA) + ojo(26, 45, 5) + p('M50 28 Q62 50 50 72'),
  concha: p('M50 88 L12 48 Q14 14 50 12 Q86 14 88 48 Z', '#ffb3a0') + p('M50 88 L30 20 M50 88 V12 M50 88 L70 20'),
  estrellamar: estrella(50, 54, 44, '#ff9a5b', 5, .55) + ojo(42, 52, 4) + ojo(58, 52, 4) + p('M44 62 Q50 68 56 62'),
  calabacita: p('M46 26 Q44 12 54 8 L60 14 Q54 18 55 26 Z', VERDE) + e(50, 58, 42, 33, NARANJA) + p('M28 46 L38 58 H18 Z M72 46 L82 58 H62 Z', AMAR) + p('M24 68 Q50 88 76 68 Q50 74 24 68 Z', AMAR),
  fantasmita: p('M50 10 Q82 12 82 48 V88 L66 78 L50 90 L34 78 L18 88 V48 Q18 12 50 10 Z', '#fff') + ojo(40, 44, 6) + ojo(60, 44, 6) + e(50, 60, 7, 8, '#ff6f7d'),
  murci: p('M50 40 Q30 14 4 30 Q18 38 14 56 Q28 50 34 64 Q42 58 50 72 Q58 58 66 64 Q72 50 86 56 Q82 38 96 30 Q70 14 50 40 Z', '#6a4fb8') + ojo(44, 49, 3.500) + ojo(56, 49, 3.500),
  arana: p('M50 4 V34 M26 46 L8 34 M24 58 H4 M28 70 L12 84 M74 46 L92 34 M76 58 H96 M72 70 L88 84') + e(50, 58, 27, 25, '#5a4a6a') + e(41, 54, 8, 9, '#fff') + e(59, 54, 8, 9, '#fff') + ojo(42, 55, 3.500) + ojo(58, 55, 3.500),
  bruja: p('M30 70 L54 8 L62 30 L74 70 Z', '#6a4fb8') + p('M32 60 L30 74 H76 L72 60 Z', NARANJA) + e(52, 78, 44, 11, '#6a4fb8'),
  caramelo: p('M28 50 L6 32 V68 Z M72 50 L94 32 V68 Z', ROSA) + e(50, 50, 25, 23, '#ff5bc0') + p('M38 34 Q50 50 40 68 M56 30 Q68 50 58 70'),
  hoja: hojaA(NARANJA), hojita: hojaA(ROJO), setita: p('M36 54 Q40 74 32 90 H68 Q60 74 64 54 Z', MOTEADO) + p('M50 10 Q90 14 92 54 Q50 64 8 54 Q10 14 50 10 Z', ROJO) + e(34, 36, 8, 7, '#fff') + e(60, 28, 7, 6, '#fff') + e(68, 46, 7, 5, '#fff'),
  bellota: p('M22 46 Q24 82 50 92 Q76 82 78 46 Z', '#d08a4a') + p('M14 46 Q16 20 50 18 Q84 20 86 46 Z', '#8a5230') + p('M50 18 V6'),
  paraguas: p('M50 50 V80 Q50 92 60 90 Q68 88 68 80') + p('M6 54 Q10 12 50 12 Q90 12 94 54 Q84 44 72 54 Q60 44 50 54 Q40 44 28 54 Q16 44 6 54 Z', '#3fb6e8'),
  uvas: p('M50 22 Q52 8 62 6') + [[34, 34], [50, 32], [66, 34], [42, 50], [58, 50], [50, 66]].map(q => e(q[0], q[1], 11, 11, MORADO)).join(''),
  abejita: e(36, 28, 14, 18, '#dff4ff', -20) + e(56, 26, 14, 18, '#dff4ff', 15) + e(48, 58, 36, 25, AMAR) + p('M40 34 Q50 58 40 82 M58 35 Q68 58 58 80') + ojo(22, 54, 5),
  tulipan: p('M50 90 V52 M50 84 Q26 80 24 60 Q44 62 50 84 Z M50 84 Q74 80 76 60 Q56 62 50 84 Z', '#2fae5a') + p('M26 14 L38 26 L50 10 L62 26 L74 14 Q80 52 50 56 Q20 52 26 14 Z', '#ff5b8a'),
  arcoiris: ['#ff3b4e', AMAR, '#5fc95a', AZUL].map((c, i) => `<path d="M${12 + i * 9} 74 A${38 - i * 9} ${38 - i * 9} 0 0 1 ${88 - i * 9} 74" stroke="${c}" stroke-width="10" fill="none" stroke-linecap="butt"/>`).join('') + e(18, 78, 15, 11, '#fff') + e(82, 78, 15, 11, '#fff'),
  huevo: p('M50 8 Q82 30 82 60 Q80 92 50 92 Q20 92 18 60 Q18 30 50 8 Z', '#a8e4ff') + p('M20 48 L34 60 L50 48 L66 60 L80 48 M20 72 Q50 84 80 72'),
  mariquita2: e(50, 26, 20, 16, '#5a4a6a') + e(50, 58, 38, 33, ROJO) + p('M50 26 V91') + e(32, 50, 7, 8, TINTA) + e(68, 50, 7, 8, TINTA) + e(34, 72, 6, 7, TINTA) + e(66, 72, 6, 7, TINTA),
  gotero: p('M50 8 Q82 50 80 64 Q76 92 50 92 Q24 92 20 64 Q18 50 50 8 Z', '#4fc6ff') + ojo(41, 60, 5) + ojo(59, 60, 5) + p('M42 72 Q50 80 58 72'),
  manopla: p('M28 78 V44 Q32 12 56 12 Q78 14 76 44 Q90 36 94 48 Q92 62 76 70 V78 Z', AZUL) + r(24, 74, 58, 18, 7, '#fff'),
  gorrito: e(50, 14, 11, 11, '#fff') + p('M14 70 Q16 22 50 22 Q84 22 86 70 Z', '#3fc4d8') + r(8, 64, 84, 22, 10, AMAR),
  muneco: e(50, 70, 27, 24, '#fff') + e(50, 32, 20, 19, '#fff') + ojo(43, 28, 3.500) + ojo(57, 28, 3.500) + p('M50 33 L66 37 L50 40 Z', NARANJA) + p('M32 46 Q50 56 68 46 L70 54 Q50 64 30 54 Z', ROJO),
  tartita: r(14, 50, 72, 38, 8, ROSA) + p('M14 58 Q14 46 26 46 H74 Q86 46 86 58 Q80 70 72 60 Q62 74 52 60 Q42 74 32 60 Q22 70 14 58 Z', '#fff') + r(46, 24, 8, 22, 2, AZUL) + p('M50 6 Q60 16 50 24 Q40 16 50 6 Z', NARANJA),
  gorrofiesta: p('M50 12 L82 88 Q50 98 18 88 Z', MORADO) + e(50, 13, 10, 10, AMAR) + e(48, 48, 6, 6, AMAR) + e(38, 74, 6, 6, ROSA) + e(62, 72, 6, 6, '#5fc95a'),
  corneta: p('M10 60 L64 28 L78 70 L14 72 Z', AMAR) + e(72, 49, 12, 24, ROJO, -18) + p('M30 50 L36 71 M48 39 L56 71'),
  cupcake: p('M22 54 H78 L68 92 H32 Z', '#3fc4d8') + p('M36 56 L40 92 M50 56 V92 M64 56 L60 92') + p('M16 54 Q10 38 28 34 Q30 14 50 14 Q70 14 72 34 Q90 38 84 54 Z', ROSA) + e(50, 12, 8, 8, ROJO),
};
Object.assign(PEGATINAS, NUEVAS);
const NOM_NUEVAS = { sandia: 'la sandía', gafas: 'las gafas', pelota: 'la pelota', polo: 'el polo', palmera: 'la palmera', pececito: 'el pececito', concha: 'la concha', estrellamar: 'la estrella de mar', calabacita: 'la calabaza', fantasmita: 'el fantasma', murci: 'el murciélago', arana: 'la araña', bruja: 'el sombrero de bruja', caramelo: 'el caramelo', hoja: 'la hoja naranja', hojita: 'la hoja roja', setita: 'la seta', bellota: 'la bellota', paraguas: 'el paraguas', uvas: 'las uvas', abejita: 'la abeja', tulipan: 'el tulipán', arcoiris: 'el arcoíris', huevo: 'el huevo de colores', mariquita2: 'la mariquita', gotero: 'la gota de lluvia', manopla: 'la manopla', gorrito: 'el gorro de lana', muneco: 'el muñeco de nieve', tartita: 'la tarta', gorrofiesta: 'el gorro de fiesta', corneta: 'la corneta', cupcake: 'la magdalena' };

/* ---------- Qué toca en cada fecha ---------- */
// desde/hasta: mes×100+día. cae: lo que cae del cielo. noche: colores del baile. copa: color del árbol. peg: 8 pegatinas propias.
const TEMPORADAS = {
  navidad: { desde: 1201, nombre: 'Navidad', saluda: '¡Feliz Navidad!', heroe: 'santa', cielo: '#14b3c4', suelo: '#ffffff', cae: 'nieve', noche: ['#1a2f7a', '#5b4fc4', '#ff8fb0'], copa: null, musica: 'jingle', peg: ['copo', 'campana', 'baston', 'regalo', 'acebo', 'gorro', 'nariz', 'globo'] },
  invierno: { desde: 107, nombre: 'Invierno', saluda: '¡Qué frío hace!', heroe: 'pinguino', cielo: '#5b8def', suelo: '#ffffff', cae: 'nieve', noche: ['#21408f', '#6fa3e8', '#dff1ff'], copa: '#dff1ff', peg: ['copo', 'muneco', 'gorrito', 'manopla', 'gotero', 'nariz', 'globo', 'arcoiris'] },
  cumple: { desde: 215, nombre: 'Cumpleaños', saluda: '', heroe: 'tarta', cielo: '#ff5fa8', suelo: '#fff2b8', cae: 'confeti', noche: ['#7a2f9c', '#ff5fa8', '#ffd27a'], copa: '#ff9ec7', musica: 'cumple', peg: ['tartita', 'globo', 'gorrofiesta', 'regalo', 'cupcake', 'corneta', 'caramelo', 'arcoiris'] },
  primavera: { desde: 321, nombre: 'Primavera', saluda: '¡Ya es primavera!', heroe: 'conejo', cielo: '#46b8f0', suelo: '#8fdc6a', cae: 'petalo', noche: ['#4fb6f2', '#a8e2ff', '#fff3c9'], copa: '#ffb3d1', dia: true, peg: ['tulipan', 'abejita', 'mariquita2', 'arcoiris', 'huevo', 'gotero', 'paraguas', 'globo'] },
  verano: { desde: 621, nombre: 'Verano', saluda: '¡Ya es verano!', heroe: 'helado', cielo: '#12a5dc', suelo: '#ffe3a3', cae: 'burbuja', noche: ['#1597dc', '#7fd8ff', '#ffe9a8'], copa: '#3fc46a', dia: true, peg: ['sandia', 'gafas', 'pelota', 'polo', 'palmera', 'pececito', 'concha', 'estrellamar'] },
  otono: { desde: 922, nombre: 'Otoño', saluda: '¡Ya es otoño!', heroe: 'buho', cielo: '#e8772e', suelo: '#f5cf82', cae: 'hoja', noche: ['#c2562a', '#ff9d4d', '#ffe0a3'], copa: '#ff9a3d', dia: true, peg: ['hoja', 'hojita', 'setita', 'bellota', 'paraguas', 'uvas', 'gotero', 'calabacita'] },
  halloween: { desde: 1018, nombre: 'Halloween', saluda: '¡Buuu! ¡Es Halloween!', heroe: 'calabaza', cielo: '#5a34a8', suelo: '#3b2a6e', cae: 'murci', noche: ['#1e1246', '#5a34a8', '#ff8a2b'], copa: '#7a5bd0', oscuro: true, peg: ['calabacita', 'fantasmita', 'murci', 'arana', 'bruja', 'caramelo', 'luna', 'hoja'] },
};
const LUNES = f => { const d = new Date(f.getFullYear(), f.getMonth(), f.getDate()); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return d; };
const semanas = (a, b) => Math.round((LUNES(b) - LUNES(a)) / 6048e5);
function calendario(f) {
  const md = (f.getMonth() + 1) * 100 + f.getDate(), y = f.getFullYear();
  const id = md >= 1201 || md <= 106 ? 'navidad' : md <= 214 ? 'invierno' : md <= 221 ? 'cumple' : md <= 320 ? 'invierno' : md <= 620 ? 'primavera' : md <= 921 ? 'verano' : md <= 1017 ? 'otono' : md <= 1102 ? 'halloween' : 'otono';
  const t = { ...TEMPORADAS[id], id }, ini = new Date(md < t.desde ? y - 1 : y, (t.desde / 100 | 0) - 1, t.desde % 100), nSem = semanas(ini, f), semana = semanas(new Date(2024, 0, 1), f);
  // Dos dibujos de la temporada desde el primer día y uno más cada semana (Navidad y cumple, todos desde el principio).
  const suyos = DIBUJOS.filter(d => d.t && d.t.split(' ').includes(id)), todos = id === 'navidad' || id === 'cumple', visibles = suyos.filter((d, i) => todos || i < 2 + nSem), fijos = DIBUJOS.filter(d => !d.t);
  t.dibujos = [...visibles, ...fijos]; t.nSem = nSem; t.semana = semana; t.ano = ini.getFullYear();
  // El dibujo de la semana: el recién llegado, si lo hay; si no, uno distinto cada semana.
  // Se turnan: una semana uno de la temporada y otra uno de los de siempre.
  const nuevo = !todos && nSem > 0 && visibles.length === 2 + nSem, ayer = !todos && nSem > 1 && suyos.length === 1 + nSem ? suyos[suyos.length - 1] : null;
  const par = semana % 2 === 0, lista = par ? visibles.filter(d => d !== ayer) : fijos.filter(d => d.svg), k = Math.floor(semana / 2);
  t.dibujo = nuevo ? visibles[visibles.length - 1] : lista[((k % lista.length) + lista.length) % lista.length];
  t.estrena = nuevo; t.juego = ['Puzles', 'Parejas', 'Letras', 'Contar', 'Busca', 'Piano', 'Limpia', 'Saltos'][((semana % 8) + 8) % 8];
  if (id === 'navidad' && md >= 102 && md <= 106) { t.heroe = 'rey'; t.saluda = '¡Ya vienen los Reyes Magos!'; t.corto = '¡Vienen los Reyes!'; }
  if (md === 101) t.saluda = '¡Feliz año nuevo!';
  const faltan = Math.round((new Date(y, CUMPLE[0] - 1, CUMPLE[1]) - new Date(y, f.getMonth(), f.getDate())) / 864e5); t.esCumple = faltan === 0;
  if (id === 'cumple') { t.dibujo = suyos[f.getDate() % 2 ? 0 : 1]; t.corto = faltan > 1 ? `¡Faltan ${faltan} días!` : faltan === 1 ? '¡Es mañana!' : faltan === 0 ? '¡Feliz cumple!' : '¡Seguimos de fiesta!'; }
  if (id === 'halloween') t.corto = '¡Es Halloween!';
  if (id === 'cumple') t.saluda = faltan > 1 ? `¡Faltan ${faltan} días para tu cumpleaños!` : faltan === 1 ? '¡Mañana es tu cumpleaños!' : faltan === 0 ? '¡Feliz cumpleaños!' : '¡Seguimos de fiesta!';
  t.peg = [...['estrella', 'corazon', 'ojos', 'lazo', 'corona', 'flor', 'sol', 'luna', 'caramelo', 'globo'].filter(k => !t.peg.includes(k)).slice(0, 8), ...t.peg];
  return t;
}
const FECHA = (() => { const m = /[?&]fecha=(\d{4})-(\d\d?)-(\d\d?)/.exec(location.search); return m ? new Date(+m[1], m[2] - 1, +m[3]) : null; })();
const TEMP = calendario(FECHA || new Date());
// El árbol de los premios, del color de la temporada (en Navidad, el de Navidad sin bolas).
const svgArbol = t => HEAD(900, 1100, 12) + (t.copa === null
  ? r(385, 880, 130, 90, 8, MARRON) + p('M320 940 H580 L555 1060 H345 Z', ROJO) + p('M450 520 L740 850 Q745 890 700 890 Q650 920 600 890 Q550 920 500 890 Q450 920 400 890 Q350 920 300 890 Q250 920 200 890 Q155 890 160 850 Z', VERDE) + p('M450 330 L670 620 Q672 655 630 655 Q585 685 540 655 Q495 685 450 655 Q405 685 360 655 Q315 685 270 655 Q228 655 230 620 Z', VERDE) + p('M450 170 L600 400 Q600 430 565 430 Q525 460 490 430 Q450 460 410 430 Q375 460 335 430 Q300 430 300 400 Z', VERDE) + estrella(450, 140, 100, AMAR)
  : p('M390 700 Q410 900 330 1040 Q450 1000 570 1040 Q490 900 510 700 Z', MARRON) + p('M450 90 Q590 60 650 190 Q800 210 790 370 Q880 480 780 600 Q770 760 610 740 Q530 830 430 760 Q300 820 240 720 Q90 720 110 560 Q30 440 130 340 Q130 190 270 190 Q330 70 450 90 Z', t.copa) + ojo(405, 850, 16) + ojo(495, 850, 16) + p('M425 885 Q450 912 475 885')) + '</g></svg>';
