// Dibujos para colorear. Cada uno está hecho en un lienzo de 900×1100 con sus colores «de muestra»:
// en la portada salen en color y, al pintar, los rellenos se vuelven blancos y quedan solo las rayas.
// Importante: las formas tienen que estar cerradas, para que el cubo y «no salirse» funcionen.
const TINTA = '#2b2140';
const p = (d, f = 'none') => `<path d="${d}" fill="${f}"/>`;
const e = (x, y, rx, ry, f, g = 0) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}"${g ? ` transform="rotate(${g} ${x} ${y})"` : ''}/>`;
const r = (x, y, w, h, rad, f, g = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rad}" fill="${f}"${g ? ` transform="rotate(${g} ${x + w / 2} ${y + h / 2})"` : ''}/>`;
const ojo = (x, y, t = 17) => `<g stroke="none"><ellipse cx="${x}" cy="${y}" rx="${t}" ry="${t * 1.25}" fill="${TINTA}"/><circle cx="${x + t * .3}" cy="${y - t * .45}" r="${t * .36}" fill="#fff"/></g>`;
const espejo = s => s + `<g transform="translate(900 0) scale(-1 1)">${s}</g>`;
const giro = (s, g, x, y) => `<g transform="rotate(${g} ${x} ${y})">${s}</g>`;
const estrella = (x, y, R, f, n = 5, k = .5) => { let d = ''; for (let i = 0; i < n * 2; i++) { const a = Math.PI * i / n - Math.PI / 2, q = i % 2 ? R * k : R; d += (i ? 'L' : 'M') + (x + q * Math.cos(a)).toFixed(1) + ' ' + (y + q * Math.sin(a)).toFixed(1); } return p(d + 'Z', f); };

const PIEL = '#ffd3b0', ROJO = '#e8283c', BLANCO = '#ffffff', VERDE = '#23a55a', AMAR = '#ffcb2e', MARRON = '#a5673f', CREMA = '#f6dcb8', AZUL = '#3d8bff', ROSA = '#ff8fc0', MORADO = '#9a5be0';

// Las perritas Mel (blanca y marrón) y Lana (negra, de pelo alborotado): sueltas, con su cuenco, y las dos juntas.
const pelo = (x, y, rx, ry, n, f, m = 24) => { let d = ''; for (let i = 0; i < n * 2; i++) { const a = Math.PI * (i + (i % 2 ? 0 : .45)) / n - Math.PI / 2, q = i % 2 ? -m : 0; d += (i ? 'L' : 'M') + (x + (rx + q) * Math.cos(a)).toFixed(1) + ' ' + (y + (ry + q) * Math.sin(a)).toFixed(1); } return p(d + 'Z', f); };
const ojazo = (x, y, f) => e(x, y, 37, 42, f) + ojo(x, y + 2, 21);
const chapa = (f, letra) => p('M450 838 Q372 780 384 736 Q408 700 450 736 Q492 700 516 736 Q528 780 450 838 Z', f) + p(letra);
const NATA = '#fffaf2', CHOCO = '#84502f', NEGRO = '#5a5370', CANELA = '#cf9560';
const nariz = f => p('M450 474 Q502 474 496 508 Q482 542 450 544 Q418 542 404 508 Q398 474 450 474 Z', f);
const MEL =
  p('M600 960 Q700 900 690 780 L735 800 L745 745 L785 790 L815 760 Q850 900 760 990 Q690 1030 610 1020 Z', CHOCO) +
  p('M325 620 Q225 780 245 960 Q255 1040 450 1040 Q645 1040 655 960 Q675 780 575 620 Z', NATA) +
  espejo(p('M300 665 Q225 790 243 930 Q315 920 335 830 Q350 740 300 665 Z', CHOCO)) +
  espejo(e(338, 1008, 86, 54, NATA) + p('M318 990 V1025 M358 990 V1025')) +
  espejo(p('M262 350 Q195 200 225 50 Q350 95 425 215 Z', CHOCO) + p('M288 290 Q250 200 262 120 Q325 155 362 215 Z', '#f0b9a0')) +
  p('M450 190 Q600 185 640 330 L690 420 L655 430 L680 500 L635 505 L640 565 L590 560 Q530 650 450 650 Q370 650 310 560 L260 565 L265 505 L220 500 L245 430 L210 420 L260 330 Q300 185 450 190 Z', NATA) +
  p('M505 194 Q612 215 640 330 L690 420 L655 430 Q635 495 565 482 Q495 465 508 380 Q525 290 505 194 Z', CHOCO) + p('M395 194 Q288 215 260 330 L210 420 L245 430 Q300 400 305 330 Q330 250 395 194 Z', CHOCO) +
  p('M390 566 Q450 580 510 566 Q505 636 450 638 Q395 636 390 566 Z', '#ff7f96') + p('M450 542 V568 M370 545 Q400 590 450 568 Q500 590 530 545') +
  nariz('#a5654a') + ojazo(357, 405, '#bfe3a0') + ojazo(553, 405, '#ffd27a') +
  p('M305 640 Q450 715 595 640 L612 695 Q450 772 288 695 Z', ROSA) + chapa(AMAR, 'M424 796 V758 L450 784 L476 758 V796');
const LANITA =
  p('M610 960 Q690 900 680 800 L715 820 L725 760 L765 800 L800 765 L805 850 L835 860 Q820 1000 620 1020 Z', NEGRO) +
  pelo(450, 840, 225, 205, 17, NEGRO, 26) + p('M380 700 H520 L545 800 L515 815 L525 870 L490 870 L480 925 L450 895 L420 925 L410 870 L375 870 L385 815 L355 800 Z', NATA) +
  espejo(e(335, 1005, 88, 52, '#ecd9c0') + p('M315 988 V1022 M355 988 V1022')) +
  espejo(p('M262 380 L205 340 L222 305 L165 265 L185 225 L130 140 Q275 130 395 235 Z', NEGRO) + p('M282 305 L238 265 L246 240 L212 195 Q285 200 345 245 Z', '#a596b8')) +
  pelo(450, 405, 222, 222, 17, NEGRO, 28) +
  p('M345 470 Q400 440 450 470 Q500 440 555 470 L625 500 L590 535 L618 580 L568 590 L575 640 L525 628 L505 690 L470 655 L450 705 L430 655 L395 690 L375 628 L325 640 L332 590 L282 580 L310 535 L275 500 Z', CANELA) +
  p('M395 570 Q450 590 505 570 Q500 632 450 634 Q400 632 395 570 Z', '#ff7f96') + p('M450 542 V572 M385 555 Q410 590 450 572 Q490 590 515 555') +
  nariz('#3d3650') + ojazo(357, 392, '#ffb35c') + ojazo(543, 392, '#ffb35c') +
  p('M450 175 L475 235 L510 190 L515 250 L560 225 L535 305 L490 290 L470 335 L450 300 L430 335 L410 290 L365 305 L340 225 L385 250 L390 190 L425 235 Z', '#786f92') +
  p('M322 648 L375 628 L395 690 L430 655 L450 705 L470 655 L505 690 L525 628 L578 648 L612 700 Q450 780 288 700 Z', '#3fc4d8') + chapa(AMAR, 'M434 754 V796 H470');
const TRAZO = k => `stroke-width="${(12 / k).toFixed(1)}"`;
const conCuenco = (perra, f, nombre) => `<g transform="translate(63 -18) scale(.86)" ${TRAZO(.86)}>${perra}</g>` + p('M255 925 H645 L690 1070 H210 Z', f) + e(450, 925, 195, 34, '#b5753f') + `<g stroke-width="15">${p(nombre)}</g>`;

const DIBUJOS = [
{ id: 'santa', nombre: 'Santa Claus', fondo: '#ffd94a', musica: 'jingle', frase: '¡Jo, jo, jo! ¡Qué guapo me has pintado! ¡Feliz Navidad!', svg:
  // saco
  p('M610 640 Q600 560 660 540 Q640 500 670 480 Q720 500 770 478 Q795 505 768 545 Q880 620 860 800 Q850 930 740 940 Q610 940 590 850 Z', MARRON) + p('M655 543 Q710 565 770 545') + estrella(735, 750, 62, AMAR) +
  // piernas y botas
  r(330, 880, 100, 120, 10, ROJO) + r(470, 880, 100, 120, 10, ROJO) +
  p('M325 965 H435 V1050 H270 Q250 990 325 985 Z', '#5a4a6a') + p('M575 965 H465 V1050 H630 Q650 990 575 985 Z', '#5a4a6a') +
  // brazo que saluda
  p('M325 640 Q230 660 175 560 L110 610 Q160 780 320 790 Z', ROJO) + e(128, 508, 50, 58, VERDE, -30) + e(178, 535, 24, 34, VERDE, 40) + r(85, 548, 120, 56, 28, BLANCO, -38) +
  // abrigo
  p('M320 610 Q450 540 580 610 Q650 740 665 900 H235 Q250 740 320 610 Z', ROJO) +
  p('M262 755 Q450 800 638 755 L650 815 Q450 860 250 815 Z', '#5a4a6a') + r(395, 758, 110, 90, 16, AMAR) + r(424, 784, 52, 38, 8, BLANCO) +
  r(215, 870, 470, 66, 33, BLANCO) +
  // brazo del saco
  p('M575 620 Q670 650 690 740 Q690 800 640 805 Q590 800 560 740 Z', ROJO) + e(640, 700, 50, 46, VERDE) + r(610, 730, 112, 52, 26, BLANCO, -14) +
  // cabeza
  e(290, 400, 34, 42, PIEL) + e(610, 400, 34, 42, PIEL) + e(450, 390, 162, 150, PIEL) +
  p('M292 400 Q300 460 370 450 Q450 420 530 450 Q600 460 608 400 Q665 440 640 510 Q660 570 600 600 Q590 660 530 660 Q500 710 450 690 Q400 710 370 660 Q310 660 300 600 Q240 570 260 510 Q235 440 292 400 Z', BLANCO) +
  p('M405 512 Q450 575 495 512 Z', '#ff6f7d') +
  p('M450 470 Q400 440 350 470 Q325 500 300 488 Q325 545 390 530 Q430 520 450 492 Q470 520 510 530 Q575 545 600 488 Q575 500 550 470 Q500 440 450 470 Z', BLANCO) +
  e(450, 445, 40, 34, '#ff9d8a') + ojo(385, 385, 18) + ojo(515, 385, 18) +
  p('M350 342 Q380 318 412 340') + p('M488 340 Q520 318 550 342') +
  // gorro
  p('M300 300 Q330 90 500 80 Q650 85 700 250 Q640 190 580 195 Q610 240 602 300 Z', ROJO) + e(708, 282, 50, 50, BLANCO) + r(262, 262, 376, 76, 38, BLANCO) },

{ id: 'mel', nombre: 'la perrita Mel', a: 1, fondo: '#b9e88a', musica: 'alegria', frase: '¡Guau, guau! ¡Soy Mel! ¡Qué guapa me has dejado!', svg: conCuenco(MEL, ROSA, 'M335 1042 V982 L365 1018 L395 982 V1042 M470 982 H428 V1042 H470 M428 1012 H464 M508 982 V1042 H552') },

{ id: 'lana', nombre: 'la perrita Lana', a: 1, fondo: '#ff9ec7', musica: 'alegria', frase: '¡Guau, guau! ¡Soy Lana! ¡Me encanta mi pelo alborotado!', svg: conCuenco(LANITA, '#3fc4d8', 'M302 982 V1042 H342 M368 1042 L394 982 L420 1042 M378 1022 H410 M452 1042 V982 L496 1042 V982 M528 1042 L554 982 L580 1042 M538 1022 H570') },

{ id: 'mel-lana', nombre: 'las perritas Mel y Lana', a: 1, fondo: '#ffd94a', musica: 'jingle', frase: '¡Guau, guau! ¡Somos Mel y Lana, y te queremos mucho!', svg:
  p('M450 355 Q290 240 305 150 Q340 65 450 143 Q560 65 595 150 Q610 240 450 355 Z', ROJO) +
  `<g transform="translate(-100 385) scale(.62)" ${TRAZO(.62)}>${MEL}</g><g transform="translate(360 385) scale(.62)" ${TRAZO(.62)}>${LANITA}</g>` },

{ id: 'reno', nombre: 'el reno', fondo: '#7be0b0', musica: 'jingle', frase: '¡Hola! ¡Soy Rodolfo y mi nariz brilla mucho!', svg:
  espejo(p('M360 300 Q300 250 310 160 Q250 190 215 130 Q250 140 270 100 Q290 130 312 112 Q305 60 345 40 Q360 70 355 120 Q380 110 400 130 Q390 170 358 172 Q365 230 415 270 Z', CREMA)) +
  espejo(p('M330 330 Q220 270 165 340 Q200 430 320 410 Z', MARRON)) +
  e(450, 830, 205, 200, MARRON) + e(450, 850, 125, 140, CREMA) +
  espejo(p('M290 730 Q215 800 245 900 Q290 930 330 890 Q325 820 350 770 Z', MARRON) + p('M243 880 Q240 950 290 950 Q340 945 333 878 Q290 915 243 880 Z', '#6b4a3a')) +
  espejo(e(320, 1000, 100, 62, MARRON) + e(300, 1005, 48, 34, '#6b4a3a')) +
  p('M310 645 Q450 720 590 645 Q625 690 595 725 Q450 795 305 725 Q275 690 310 645 Z', VERDE) + p('M520 735 L590 715 L625 850 L545 870 Z', VERDE) +
  p('M450 250 Q630 250 640 430 Q650 640 450 670 Q250 640 260 430 Q270 250 450 250 Z', MARRON) +
  e(450, 560, 135, 105, CREMA) + ojo(375, 415, 22) + ojo(525, 415, 22) + e(450, 505, 55, 46, ROJO) +
  p('M450 552 V580 M385 580 Q415 625 450 580 Q485 625 515 580') + p('M345 365 Q370 345 398 360') + p('M502 360 Q530 345 555 365') },

{ id: 'nieve', nombre: 'el muñeco de nieve', fondo: '#8fd3ff', musica: 'jingle', frase: '¡Brrr! ¡Qué fresquito! ¡Me encanta bailar!', svg:
  p('M250 640 Q170 600 110 500 L70 490 L112 470 L105 415 L140 460 L185 430 L160 490 Q200 560 275 600 Z', MARRON) +
  p('M650 640 Q730 600 790 500 L830 490 L788 470 L795 415 L760 460 L715 430 L740 490 Q700 560 625 600 Z', MARRON) +
  e(450, 855, 260, 205, BLANCO) + e(450, 640, 205, 170, BLANCO) + e(450, 390, 165, 155, BLANCO) +
  p('M305 480 Q450 570 595 480 Q630 520 600 560 Q450 640 300 560 Q270 520 305 480 Z', ROJO) + p('M330 575 L410 600 L390 770 L300 750 Z', ROJO) +
  p('M312 690 L396 712 M306 720 L392 742') +
  ojo(385, 360, 20) + ojo(515, 360, 20) + p('M450 392 Q520 402 625 440 Q520 456 450 446 Q425 420 450 392 Z', '#ff8a2b') +
  p('M375 460 Q430 500 500 475') + e(490, 635, 26, 26, AZUL) + e(490, 730, 28, 28, AZUL) + e(480, 890, 32, 32, AZUL) +
  r(330, 80, 240, 180, 24, '#6a58a8') + p('M330 195 H570 V255 H330 Z', ROJO) + r(255, 245, 390, 48, 24, '#6a58a8') },

{ id: 'arbol', nombre: 'el árbol de Navidad', fondo: '#ff9fb2', musica: 'jingle', frase: '¡Mira cómo brillo! ¡Soy el árbol más bonito del mundo!', svg:
  r(385, 880, 130, 90, 8, MARRON) + p('M320 940 H580 L555 1060 H345 Z', ROJO) +
  p('M450 520 L740 850 Q745 890 700 890 Q650 920 600 890 Q550 920 500 890 Q450 920 400 890 Q350 920 300 890 Q250 920 200 890 Q155 890 160 850 Z', VERDE) +
  p('M450 330 L670 620 Q672 655 630 655 Q585 685 540 655 Q495 685 450 655 Q405 685 360 655 Q315 685 270 655 Q228 655 230 620 Z', VERDE) +
  p('M450 170 L600 400 Q600 430 565 430 Q525 460 490 430 Q450 460 410 430 Q375 460 335 430 Q300 430 300 400 Z', VERDE) +
  estrella(450, 140, 100, AMAR) + ojo(405, 530, 18) + ojo(495, 530, 18) + p('M415 575 Q450 620 485 575 Z', '#ff6f7d') +
  e(450, 340, 32, 32, ROJO) + e(315, 590, 32, 32, AZUL) + e(585, 590, 32, 32, AMAR) + e(285, 815, 36, 36, MORADO) + e(400, 760, 36, 36, AMAR) + e(515, 820, 36, 36, ROJO) + e(625, 810, 36, 36, ROSA) },

{ id: 'rey', nombre: 'el Rey Mago', fondo: '#c5a3ff', musica: 'jingle', frase: '¡Hola! ¡Vengo de Oriente en camello, con muchos regalos!', svg:
  p('M330 610 Q190 700 170 1040 H730 Q710 700 570 610 Z', MORADO) + p('M370 620 H530 L570 1040 H330 Z', '#3fc4d8') +
  espejo(e(360, 1045, 62, 32, '#c0564a')) + p('M352 800 Q450 830 548 800 L554 860 Q450 890 346 860 Z', AMAR) +
  p('M300 580 Q450 520 600 580 Q640 640 590 680 Q450 740 310 680 Q260 640 300 580 Z', BLANCO) +
  espejo(p('M300 690 Q220 760 260 860 Q320 900 390 860 L380 790 Q330 780 345 720 Z', MORADO)) +
  r(375, 795, 150, 125, 14, ROJO) + p('M432 795 H468 V920 H432 Z', AMAR) + p('M450 795 Q380 780 385 735 Q430 720 450 795 Q470 720 515 735 Q520 780 450 795 Z', AMAR) +
  e(375, 860, 34, 38, PIEL) + e(525, 860, 34, 38, PIEL) +
  e(450, 420, 160, 150, PIEL) +
  p('M292 410 Q340 470 380 470 Q450 440 520 470 Q560 470 608 410 Q630 540 560 610 Q500 670 450 680 Q400 670 340 610 Q270 540 292 410 Z', '#c98242') +
  p('M400 520 Q450 580 500 520 Z', '#ff6f7d') + e(450, 440, 30, 26, '#ffb48f') + ojo(388, 390, 18) + ojo(512, 390, 18) +
  p('M285 330 L255 120 L360 215 L450 80 L540 215 L645 120 L615 330 Q450 280 285 330 Z', AMAR) + p('M282 300 Q450 250 618 300 L612 360 Q450 310 288 360 Z', ROJO) +
  e(450, 200, 26, 32, AZUL) + e(256, 112, 24, 24, ROSA) + e(450, 72, 26, 26, ROSA) + e(644, 112, 24, 24, ROSA) },

{ id: 'camion', nombre: 'el camión de los regalos', fondo: '#ffb35c', musica: 'jingle', frase: '¡Piii, piii! ¡Llevo los regalos a todos los niños!', svg:
  r(150, 330, 180, 200, 14, AZUL) + p('M222 330 H258 V530 H222 Z', AMAR) + p('M240 330 Q160 320 165 268 Q215 250 240 330 Q265 250 315 268 Q320 320 240 330 Z', AMAR) +
  r(345, 390, 150, 150, 14, ROSA) + e(420, 465, 36, 36, BLANCO) + p('M420 390 Q350 380 355 335 Q400 320 420 390 Q440 320 485 335 Q490 380 420 390 Z', MORADO) +
  p('M80 520 H540 V800 H80 Z', VERDE) + estrella(310, 655, 95, AMAR) +
  p('M540 440 H690 Q730 440 750 480 L800 600 Q850 610 850 660 V800 H540 Z', ROJO) + p('M590 490 H680 Q700 490 708 510 L745 600 H590 Z', '#a8e4ff') +
  p('M60 780 H860 Q880 780 880 810 Q880 840 860 840 H60 Q40 840 40 810 Q40 780 60 780 Z', '#8a86a0') +
  e(825, 690, 30, 34, AMAR) + e(230, 850, 95, 95, '#5a4a6a') + e(230, 850, 44, 44, BLANCO) + e(690, 850, 95, 95, '#5a4a6a') + e(690, 850, 44, 44, BLANCO) +
  p('M590 640 H650') },

{ id: 'dino', nombre: 'el dinosaurio', fondo: '#ffe066', musica: 'alegria', frase: '¡Grrr! ¡Soy un dinosaurio muy bueno! ¿Bailamos?', svg:
  p('M330 180 L275 120 L265 225 L190 205 L215 310 L140 325 L200 410 L130 460 L215 520 L145 590 L235 630 L150 700 L215 760 L300 720 L360 300 Z', '#ff8a2b') +
  p('M250 780 Q130 820 60 960 Q180 1010 330 960 Z', '#5fc95a') +
  p('M300 230 Q360 110 540 120 Q760 140 780 300 Q780 420 620 430 Q590 440 580 470 Q680 620 660 800 Q640 990 440 1000 Q240 1000 225 800 Q220 640 270 520 Q230 360 300 230 Z', '#5fc95a') +
  p('M480 520 Q600 620 580 800 Q560 930 450 940 Q370 920 385 780 Q390 620 480 520 Z', '#d8f5a0') + p('M430 640 Q500 665 582 645 M392 745 Q480 775 588 752 M385 840 Q470 870 570 850') +
  p('M620 590 Q720 580 745 640 Q740 690 690 680 Q640 690 600 680 Z', '#5fc95a') + p('M425 600 Q520 610 530 670 Q520 720 470 705 Q410 700 385 670 Z', '#5fc95a') +
  p('M280 960 Q290 900 370 910 Q440 930 430 1050 H270 Q240 1000 280 960 Z', '#5fc95a') + p('M500 960 Q510 900 590 910 Q660 930 650 1050 H490 Q465 1000 500 960 Z', '#5fc95a') +
  e(485, 250, 58, 66, BLANCO) + ojo(500, 258, 24) + p('M500 355 Q640 400 760 340') + e(720, 235, 9, 12, TINTA) + e(430, 350, 34, 24, '#ff9d9d') +
  e(330, 560, 30, 38, '#2f9e4f') + e(300, 700, 26, 34, '#2f9e4f') },

{ id: 'unicornio', nombre: 'el unicornio', fondo: '#ffb3dd', musica: 'alegria', frase: '¡Hola! ¡Soy un unicornio mágico y vuelo por el arcoíris!', svg:
  p('M640 760 Q760 700 800 800 Q830 900 760 980 Q850 980 850 900 Q900 1030 760 1060 Q640 1060 660 900 Z', MORADO) +
  p('M340 640 Q560 560 660 720 Q720 850 640 980 V1040 H530 V960 H440 V1040 H330 V930 Q270 800 340 640 Z', '#fff4fb') +
  p('M330 1000 H440 V1055 H330 Z', AMAR) + p('M530 1000 H640 V1055 H530 Z', AMAR) + estrella(570, 790, 52, AMAR) +
  p('M430 240 Q610 190 690 330 Q750 420 700 520 Q770 600 690 700 Q620 720 570 650 Q520 560 540 440 Z', ROSA) + p('M560 270 Q650 380 610 480 Q690 560 640 690') +
  p('M250 250 L175 45 L345 200 Z', AMAR) + p('M224 178 L300 160 M200 112 L248 112') +
  p('M480 260 L520 120 L590 280 Z', '#fff4fb') +
  p('M250 270 Q350 180 500 230 Q610 290 600 470 Q590 600 470 660 Q400 680 350 640 Q330 590 300 575 Q130 610 110 500 Q110 410 190 380 Q200 310 250 270 Z', '#fff4fb') +
  p('M280 250 Q300 150 420 165 Q530 190 540 300 Q470 260 440 330 Q400 260 350 320 Q330 240 280 250 Z', '#6fd3ff') +
  ojo(350, 410, 26) + p('M322 372 L300 352 M345 362 L335 336') + e(410, 495, 40, 28, '#ffa8cf') + e(165, 465, 9, 13, TINTA) + p('M165 535 Q215 550 250 515') },

{ id: 'cohete', nombre: 'el cohete', fondo: '#8a7bff', musica: 'alegria', frase: '¡Tres, dos, uno, despegue! ¡Nos vamos a la Luna!', svg:
  p('M360 850 Q340 960 400 1000 Q410 970 430 985 Q440 1070 460 1070 Q480 1040 480 985 Q510 1000 520 960 Q560 920 540 850 Z', '#ff8a2b') + p('M410 850 Q405 930 450 970 Q495 930 490 850 Z', AMAR) +
  p('M285 560 Q150 640 150 850 Q220 780 330 800 Z', AZUL) + p('M615 560 Q750 640 750 850 Q680 780 570 800 Z', AZUL) +
  p('M450 60 Q650 220 630 560 Q620 720 570 850 H330 Q280 720 270 560 Q250 220 450 60 Z', BLANCO) + p('M450 60 Q560 150 603 285 Q450 340 297 285 Q340 150 450 60 Z', ROJO) +
  e(450, 470, 125, 125, AZUL) + e(450, 470, 92, 92, '#ffd9a8') + p('M365 440 Q390 370 450 378 Q510 370 535 440 Q490 410 450 425 Q410 410 365 440 Z', MARRON) +
  ojo(415, 475, 14) + ojo(485, 475, 14) + p('M415 510 Q450 545 485 510') + p('M302 700 Q450 750 598 700 L582 775 Q450 820 318 775 Z', AMAR) +
  estrella(150, 230, 70, AMAR) + estrella(760, 380, 60, AMAR) + p('M720 110 Q800 120 800 200 Q790 270 715 270 Q765 190 720 110 Z', '#ffe88a') },

{ id: 'gato', nombre: 'el gatito', fondo: '#6fe0dc', musica: 'alegria', frase: '¡Miau, miau! ¡Me haces cosquillas con el pincel!', svg:
  p('M640 900 Q800 900 780 740 Q750 680 700 720 Q720 810 620 800 Z', '#ffa94d') +
  p('M320 620 Q210 780 240 960 Q250 1040 450 1040 Q650 1040 660 960 Q690 780 580 620 Z', '#ffa94d') + p('M450 700 Q560 740 550 880 Q540 990 450 990 Q360 990 350 880 Q340 740 450 700 Z', '#ffe9cc') +
  espejo(e(340, 1010, 85, 52, '#ffa94d') + p('M320 990 V1025 M360 990 V1025')) +
  espejo(p('M220 330 L215 90 L410 210 Z', '#ffa94d') + p('M258 265 L255 155 L345 212 Z', ROSA)) +
  p('M450 190 Q690 190 710 430 Q700 650 450 660 Q200 650 190 430 Q210 190 450 190 Z', '#ffa94d') +
  p('M400 195 L450 290 L500 195 Q450 185 400 195 Z', '#e07a1f') + e(345, 415, 62, 70, '#c9f29b') + e(555, 415, 62, 70, '#c9f29b') + ojo(350, 420, 32) + ojo(550, 420, 32) +
  p('M415 500 Q450 485 485 500 Q475 540 450 545 Q425 540 415 500 Z', ROSA) + p('M450 545 V565 M385 565 Q415 610 450 565 Q485 610 515 565') +
  p('M300 530 L130 500 M300 560 L135 580 M600 530 L770 500 M600 560 L765 580') +
  p('M300 635 Q450 700 600 635 L605 685 Q450 755 295 685 Z', ROJO) + e(450, 735, 44, 44, AMAR) + p('M410 730 H490 M450 745 V775') },

{ id: 'perro', nombre: 'el perrito', fondo: '#a9c8ff', musica: 'alegria', frase: '¡Guau, guau! ¡Qué guapo estoy! ¿Jugamos a la pelota?', svg:
  p('M630 900 Q760 880 770 740 Q800 690 835 740 Q850 940 650 990 Z', '#d9945a') +
  p('M320 620 Q215 780 240 960 Q250 1040 450 1040 Q650 1040 660 960 Q685 780 580 620 Z', '#d9945a') + p('M450 690 Q565 740 550 880 Q540 990 450 990 Q360 990 350 880 Q335 740 450 690 Z', '#fff1dc') +
  espejo(e(335, 1010, 88, 54, '#fff1dc') + p('M315 992 V1027 M355 992 V1027')) +
  p('M450 160 Q660 160 670 390 Q680 640 450 650 Q220 640 230 390 Q240 160 450 160 Z', '#d9945a') +
  p('M500 290 Q570 240 625 310 Q655 400 590 455 Q520 465 495 400 Q480 330 500 290 Z', '#fff1dc') +
  espejo(p('M330 195 Q200 130 135 260 Q80 420 135 540 Q200 590 245 490 Q250 330 330 195 Z', '#8a5230')) +
  p('M408 565 H492 V625 Q488 680 450 680 Q412 680 408 625 Z', '#ff7f96') + p('M450 595 V640') +
  p('M450 425 Q500 430 540 480 Q600 520 560 570 Q500 610 450 560 Q400 610 340 570 Q300 520 360 480 Q400 430 450 425 Z', '#fff1dc') +
  p('M450 425 Q520 425 510 465 Q490 510 450 512 Q410 510 390 465 Q380 425 450 425 Z', '#5a4a6a') + p('M450 512 V558') +
  ojo(350, 370, 26) + ojo(565, 370, 26) + p('M318 312 Q345 288 375 304') +
  p('M305 628 Q350 662 410 665 Q420 685 450 685 Q480 685 490 665 Q550 662 595 628 L608 682 Q450 765 292 682 Z', ROJO) + e(450, 755, 46, 46, AMAR) + estrella(450, 757, 26, BLANCO) +
  e(130, 975, 78, 78, '#3fc4d8') + p('M62 940 Q130 990 198 938 M62 1012 Q130 960 198 1010') },

{ id: 'ballena', nombre: 'la ballena', fondo: '#ffcf70', musica: 'alegria', frase: '¡Splash! ¡Me has dejado preciosa! ¡Vamos a nadar!', svg:
  p('M400 400 Q400 280 330 250 Q230 230 240 320 Q170 290 180 200 Q220 110 330 150 Q400 170 425 240 Q450 170 520 150 Q630 110 670 200 Q680 290 610 320 Q620 230 520 250 Q450 280 450 400 Z', '#7fd8ff') +
  p('M640 640 Q740 600 735 490 Q650 450 655 365 Q745 355 785 425 Q815 345 885 355 Q885 455 825 495 Q850 760 640 860 Z', AZUL) +
  p('M60 640 Q80 400 380 390 Q620 390 700 620 Q760 850 600 950 Q420 1010 240 950 Q50 860 60 640 Z', AZUL) +
  p('M66 700 Q260 790 480 740 Q600 720 640 930 Q420 1010 240 950 Q90 880 66 700 Z', '#d9f1ff') + p('M180 768 Q190 850 230 920 M290 778 Q300 870 340 948 M400 765 Q420 860 450 955 M505 750 Q540 840 550 930') +
  p('M480 720 Q560 700 640 740 Q660 830 590 860 Q520 820 480 720 Z', AZUL) + e(215, 580, 48, 54, BLANCO) + ojo(208, 588, 24) + p('M75 690 Q160 740 260 690') + e(320, 650, 40, 26, '#ff9fc4') + e(330, 470, 44, 28, '#8fc0ff', -10) + e(440, 520, 34, 26, '#8fc0ff') + e(545, 475, 38, 26, '#8fc0ff', 25) + estrella(590, 610, 62, '#ff8a2b') },

{ id: 'mariposa', nombre: 'la mariposa', fondo: '#a6e86f', musica: 'alegria', frase: '¡Qué alas tan bonitas me has pintado! ¡A volar!', svg:
  espejo(p('M430 520 Q400 230 200 190 Q50 190 60 370 Q80 560 270 590 Q380 600 430 560 Z', ROSA) + p('M425 580 Q260 600 170 700 Q110 860 230 920 Q370 940 430 700 Z', AZUL) +
    e(200, 350, 82, 88, AMAR) + e(200, 350, 36, 40, ROJO) + e(335, 480, 40, 46, MORADO) + e(260, 790, 62, 66, '#a6f0c6') + e(355, 680, 30, 34, AMAR)) +
  p('M410 270 Q400 160 310 120 M490 270 Q500 160 590 120') + e(300, 112, 30, 30, AMAR) + e(600, 112, 30, 30, AMAR) +
  p('M450 420 Q520 440 515 620 Q505 850 450 930 Q395 850 385 620 Q380 440 450 420 Z', MORADO) + p('M388 580 Q450 610 512 580 M390 690 Q450 720 510 690 M405 800 Q450 825 495 800') +
  e(450, 340, 105, 100, '#ffd9a8') + ojo(410, 330, 20) + ojo(490, 330, 20) + p('M412 375 Q450 415 488 375') + e(375, 372, 18, 12, '#ff9fc4') + e(525, 372, 18, 12, '#ff9fc4') },

{ id: 'copo', nombre: 'el copo mágico', fondo: '#2a62d9', papel: '#1f4fb8', simetria: 6, gira: true, musica: 'jingle', frase: '¡Hala! ¡Has hecho un copo mágico, y no hay otro igual!', svg: '' },
{ id: 'libre', nombre: 'lo que tú quieras', fondo: '#ffffff', libre: true, musica: 'alegria', frase: '¡Qué dibujo tan chulo! ¡Eres una artista!', svg: '' },
];

const PEGATINAS = (() => {
  const c6 = s => [0, 60, 120, 180, 240, 300].map(a => giro(s, a, 50, 50)).join('');
  return {
    estrella: estrella(50, 53, 44, AMAR), corazon: p('M50 88 Q8 55 12 32 Q20 8 42 18 Q50 24 50 32 Q50 24 58 18 Q80 8 88 32 Q92 55 50 88 Z', ROJO),
    copo: [[TINTA, 15], ['#fff', 7]].map(([c, w]) => `<g stroke="${c}" stroke-width="${w}">${c6('<path d="M50 50 V10 M50 26 L38 16 M50 26 L62 16" fill="none"/>')}</g>`).join(''),
    campana: e(50, 84, 9, 9, ROJO) + p('M50 12 Q76 16 76 50 Q78 68 88 78 H12 Q22 68 24 50 Q24 16 50 12 Z', AMAR),
    baston: p('M34 92 V38 Q34 10 58 10 Q82 12 82 38 H66 Q66 26 58 26 Q50 26 50 38 V92 Z', '#fff') + `<g stroke="${ROJO}" stroke-width="8"><path d="M36 82 L48 72 M36 62 L48 52 M38 36 L50 30 M66 16 L64 24" fill="none"/></g>`,
    regalo: r(16, 40, 68, 50, 5, AZUL) + r(10, 28, 80, 18, 5, AZUL) + r(43, 28, 14, 62, 0, AMAR) + p('M50 28 Q22 26 26 12 Q42 4 50 28 Q58 4 74 12 Q78 26 50 28 Z', AMAR),
    acebo: e(28, 58, 26, 14, VERDE, -28) + e(72, 58, 26, 14, VERDE, 28) + e(40, 42, 12, 12, ROJO) + e(61, 42, 12, 12, ROJO) + e(50, 60, 12, 12, ROJO),
    gorro: p('M18 70 Q24 18 56 14 Q82 16 88 52 Q74 40 70 44 Q78 58 78 70 Z', ROJO) + e(88, 56, 9, 9, '#fff') + r(10, 66, 76, 18, 9, '#fff'),
    ojos: e(28, 50, 22, 26, '#fff') + e(72, 50, 22, 26, '#fff') + ojo(34, 54, 10) + ojo(66, 54, 10),
    nariz: e(50, 50, 34, 34, ROJO) + '<ellipse cx="40" cy="36" rx="9" ry="6" fill="#fff" stroke="none" transform="rotate(-30 40 36)"/>',
    lazo: p('M50 50 Q20 14 10 30 Q6 60 14 76 Q26 82 50 50 Z', ROSA) + p('M50 50 Q80 14 90 30 Q94 60 86 76 Q74 82 50 50 Z', ROSA) + e(50, 50, 12, 14, ROJO),
    corona: p('M12 82 L8 28 L32 50 L50 14 L68 50 L92 28 L88 82 Z', AMAR) + e(50, 66, 8, 8, ROJO) + e(28, 68, 6, 6, AZUL) + e(72, 68, 6, 6, AZUL),
    flor: [0, 72, 144, 216, 288].map(a => giro(e(50, 24, 16, 19, ROSA), a, 50, 50)).join('') + e(50, 50, 14, 14, AMAR),
    sol: estrella(50, 50, 46, '#ff8a2b', 10, .7) + e(50, 50, 28, 28, AMAR) + ojo(41, 47, 4.5) + ojo(59, 47, 4.5) + p('M41 58 Q50 67 59 58'),
    luna: p('M60 8 Q14 16 16 54 Q22 94 64 90 Q84 86 90 72 Q54 74 48 46 Q46 22 60 8 Z', '#ffe88a'),
    globo: p('M50 72 Q44 84 52 96') + p('M50 72 Q16 56 20 34 Q26 6 50 6 Q74 6 80 34 Q84 56 50 72 Z', MORADO),
  };
})();

const HEAD = (w, h, sw) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><g stroke="${TINTA}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round" fill="none">`;
const svgColor = d => HEAD(900, 1100, 12) + d.svg + '</g></svg>';
const svgLineas = d => svgColor(d).replace(/fill="#[0-9a-f]{6}"/gi, m => m.includes(TINTA) ? m : 'fill="#ffffff"');
const svgPegatina = id => HEAD(100, 100, 4.5) + PEGATINAS[id] + '</g></svg>';
const aUrl = s => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);
