'use strict';
// «Limpia»: Mel ayuda a limpiar cosas muy sucias. Cada cosa tiene varias pantallas (mas: el váter, la pared, el suelo y lavarse las manos),
// y cada pantalla, sus herramientas (u). Lo normal: cepillo (quita los pegotes), esponja (quita la mancha y deja espuma) y ducha (aclara).
// Tres capas encima del dibujo limpio: mancha, pegotes y espuma; frotar es borrar la capa que toca. Todo son dibujos propios.
const PATO = p('M18 58 Q10 44 24 46 Q40 50 48 46 Q38 38 40 26 Q44 10 60 12 Q78 14 76 32 Q75 42 68 48 Q88 54 84 72 Q78 90 50 90 Q20 88 18 58 Z', AMAR) + p('M74 26 L94 30 L76 38 Z', '#ff8a2b') + ojo(62, 26, 4.5) + p('M36 66 Q50 78 62 64');
const RATON = p('M76 74 Q98 78 92 54') + e(30, 26, 15, 15, '#b9b4c9') + e(66, 26, 15, 15, '#b9b4c9') + e(30, 27, 8, 8, ROSA) + e(66, 27, 8, 8, ROSA) + e(48, 72, 30, 22, '#b9b4c9') + e(48, 46, 27, 24, '#cfcbdb') + ojo(38, 43, 4.5) + ojo(58, 43, 4.5) + e(48, 54, 5, 4, '#ff7fa8') + p('M40 60 Q48 68 56 60');
const RANA = e(28, 26, 15, 15, '#6fd35a') + e(72, 26, 15, 15, '#6fd35a') + e(50, 56, 40, 32, '#6fd35a') + ojo(28, 26, 6) + ojo(72, 26, 6) + p('M26 58 Q50 82 74 58');
const CALCETIN = p('M34 8 H68 V52 Q70 60 84 66 Q96 74 88 86 Q80 94 60 90 Q34 84 34 62 Z', '#8fd3ff') + p('M34 8 H68 V22 H34 Z', ROJO) + p('M34 36 H68 M34 48 H68');
const SORPRESAS = { patito: [PATO, '¡Anda! ¡Un patito!'], raton: [RATON, '¡Uy! ¡Un ratoncito!'], rana: [RANA, '¡Croac! ¡Una rana!'], calcetin: [CALCETIN, '¡Hala! ¡Un calcetín perdido!'] };

// Cosas para limpiar (lienzo de 900×1100, como los dibujos). s: sorpresas posibles · x, y: dónde se esconde · barro: suciedad marrón en vez de verde
const SUCIAS = [
  { id: 'mel', mas: ['cuenco', 'alfombra', 'manos'], nombre: 'a Mel', voz: '¡Mel se ha revolcado en el barro!', barro: 1, svg: MEL, s: ['rana', 'patito'], x: 450, y: 800 },
  { id: 'vater', mas: ['pared', 'suelo', 'manos'], nombre: 'el váter', voz: '¡Puaj! ¡Qué váter más sucio!', s: ['patito', 'rana'], x: 450, y: 645, svg:
    r(280, 90, 340, 260, 34, '#ffffff') + r(250, 60, 400, 66, 28, '#d9f1ff') + e(450, 60, 44, 20, AMAR) + p('M250 440 Q250 230 450 230 Q650 230 650 440 Q650 630 450 640 Q250 630 250 440 Z', '#bfe6ff') +
    p('M170 650 Q180 850 330 910 Q330 970 290 1035 H610 Q570 970 570 910 Q720 850 730 650 Z', '#ffffff') + e(450, 645, 290, 112, '#ffffff') + e(450, 645, 200, 66, '#6fcdf5') + ojo(385, 830, 20) + ojo(515, 830, 20) + boca(450, 855, .9) },
  { id: 'banera', mas: ['pared', 'espejo', 'lavabo', 'manos'], nombre: 'la bañera', voz: '¡Qué bañera más pringosa!', s: ['patito', 'calcetin'], x: 330, y: 700, svg:
    p('M620 520 V300 Q620 190 520 190 Q420 190 420 290 H480 Q480 250 520 250 Q560 250 560 300 V520 Z', '#c3d2e6') + p('M390 290 H510 L540 350 H360 Z', '#c3d2e6') + espejo(p('M250 900 Q180 940 200 1000 Q250 1030 290 980 L320 910 Z', AMAR)) +
    p('M100 540 H800 Q810 900 640 930 H260 Q90 900 100 540 Z', '#ff9ec7') + r(60, 490, 780, 84, 42, '#ffffff') + ojo(380, 700, 24) + ojo(520, 700, 24) + boca(450, 740, 1.1) },
  { id: 'nevera', mas: ['cocina', 'plato', 'manos'], nombre: 'la nevera', voz: '¡Uf! ¡Qué mal huele la nevera!', s: ['raton', 'calcetin'], x: 450, y: 860, svg:
    r(250, 980, 90, 70, 14, '#5a5370') + r(560, 980, 90, 70, 14, '#5a5370') + r(190, 60, 520, 960, 56, '#7fdccb') + p('M190 400 H710') + r(235, 200, 34, 150, 17, '#ffffff') + r(235, 450, 34, 210, 17, '#ffffff') +
    ojo(390, 215, 24) + ojo(530, 215, 24) + boca(460, 255) + estrella(600, 500, 48, AMAR) + `<g transform="translate(420 500) scale(1)" >${e(50, 50, 44, 44, ROSA)}</g>` + r(480, 640, 150, 120, 12, '#fff6e6') + p('M510 690 H600 M510 720 H570') },
  { id: 'ventilador', mas: ['ventana', 'tele', 'manos'], nombre: 'el ventilador', voz: '¡Cuánta porquería tiene el ventilador!', s: ['raton', 'rana'], x: 450, y: 620, svg:
    r(415, 680, 70, 300, 20, '#c3d2e6') + p('M240 1040 Q250 950 450 950 Q650 950 660 1040 Z', ROJO) + e(450, 400, 345, 335, '#ffffff') + e(450, 400, 300, 292, '#d9f1ff') +
    [0, 120, 240].map(g => giro(p('M450 380 Q330 300 380 160 Q450 90 520 160 Q560 280 450 380 Z', '#ff8a2b'), g, 450, 400)).join('') + e(450, 400, 92, 90, AMAR) + ojo(418, 390, 15) + ojo(482, 390, 15) + boca(450, 412, .7) + e(450, 850, 20, 20, AMAR) },
  { id: 'coche', mas: ['rueda', 'garaje', 'manos'], nombre: 'el coche', voz: '¡El coche está lleno de barro!', barro: 1, s: ['rana', 'patito'], x: 450, y: 660, svg:
    p('M60 760 Q50 590 170 560 L230 540 Q300 340 420 340 H560 Q660 340 730 540 Q850 560 850 700 V760 Q850 800 810 800 H100 Q60 800 60 760 Z', AZUL) + p('M290 540 Q340 400 420 400 H450 V540 Z', '#d9f1ff') + p('M500 400 H555 Q620 400 665 540 H500 Z', '#d9f1ff') +
    p('M475 560 V790') + r(500, 600, 70, 24, 12, '#ffffff') + e(810, 650, 34, 40, AMAR) + p('M60 660 H110 V720 H62 Z', ROJO) + [250, 660].map(x => e(x, 800, 108, 108, '#5a5370') + e(x, 800, 54, 54, '#ffffff')).join('') + ojo(345, 480, 17) + ojo(415, 480, 17) + boca(330, 640, .8) },
  { id: 'zapatilla', mas: ['calcetin', 'alfombra', 'manos'], nombre: 'la zapatilla', voz: '¡Has pisado un charco!', barro: 1, s: ['calcetin', 'raton'], x: 330, y: 680, svg:
    p('M150 330 Q250 380 380 320 Q430 470 560 560 Q800 590 820 760 Q820 800 800 820 H130 Q90 560 150 330 Z', ROSA) + p('M600 580 Q800 600 820 760 Q820 800 800 820 H620 Q570 700 600 580 Z', '#ffffff') + r(90, 800, 750, 90, 44, '#ffffff') + p('M150 330 Q250 380 380 320 L395 375 Q270 440 140 392 Z', AZUL) +
    p('M400 440 L500 400 M440 500 L540 450 M500 550 L590 500') + estrella(280, 580, 70, AMAR) + ojo(680, 710, 17) + ojo(755, 710, 17) + p('M695 755 Q718 780 742 755') },
  { id: 'lana', mas: ['caseta', 'pelota', 'manos'], nombre: 'a Lana', voz: '¡Lana ha metido las patas en un charco!', barro: 1, svg: dib('lana').svg, s: ['patito', 'rana'], x: 450, y: 800 },
];
const svgSucia = d => svgColor(d);
// Las demás pantallas
// llena: la pantalla entera es la pared o el suelo (no se cortan por los bordes; con: lo que se acaba de limpiar sigue delante)
const baldosas = (c1, c2) => { let q = ''; for (let a = 0; a < 6; a++) for (let b = 0; b < 8; b++) q += r(a * 150, b * 150 - 50, 150, 150, 6, (a + b) % 2 ? c1 : c2); return q; };
const huella = (x, y, k, f, g = 0) => giro(e(x, y, 46 * k, 38 * k, f) + [[-52, -40], [-19, -66], [19, -66], [52, -40]].map(([a, b]) => e(x + a * k, y + b * k, 17 * k, 21 * k, f)).join(''), g, x, y);
const cara = (x, y, k = 1) => ojo(x - 68 * k, y, 22 * k) + ojo(x + 68 * k, y, 22 * k) + boca(x, y + 36 * k, k), enG = (x, y, k, q) => `<g transform="translate(${x} ${y}) scale(${k})" stroke-width="${(12 / k).toFixed(1)}">${q}</g>`;
const MANO = p('M150 1000 L158 830 Q66 740 58 640 Q56 600 90 598 Q120 600 136 652 L160 694 L140 400 Q140 356 174 356 Q206 356 210 400 L222 570 L226 324 Q228 280 262 280 Q296 280 298 324 L300 570 L320 366 Q326 324 358 328 Q390 334 386 378 L372 610 L390 486 Q398 448 424 454 Q444 462 438 500 L404 780 Q392 830 366 850 L372 1000 Z', PIEL) + r(128, 960, 262, 96, 34, ROSA) + p('M206 740 Q262 700 330 742 M214 800 Q270 770 330 800') ;
const PANTALLAS = {
  pared: { voz: '¡Mira la pared, qué sucia está!', llena: 1, con: 1, tonos: ['#c7a04c', '#b08a42', '#96803f'], u: ['esponja', 'trapo'], svg: () => baldosas('#d9f1ff', '#ffffff') + r(195, 40, 180, 140, 18, AMAR) + r(218, 63, 134, 94, 8, '#8fd3ff') + p('M218 135 Q252 90 285 135 Q318 100 352 135 V157 H218 Z', VERDE) + r(560, 50, 160, 22, 11, '#c3d2e6') + p('M582 62 V196 Q640 214 698 196 V62 Z', ROSA) + p('M582 166 Q640 184 698 166') + [[225, 475], [675, 325], [225, 925], [675, 925]].map(([x, y]) => p(`M${x - 46} ${y} Q${x - 8} ${y - 42} ${x + 28} ${y} L${x + 56} ${y - 26} V${y + 26} L${x + 28} ${y} Q${x - 8} ${y + 42} ${x - 46} ${y} Z`, '#8fd3ff') + ojo(x - 20, y - 5, 6)).join('') },
  suelo: { voz: '¡Ay, el suelo! ¡Vaya charcos!', llena: 1, u: ['fregona'], s: ['rana', 'patito'], x: 300, y: 300, svg: () => baldosas('#bfe6ff', '#ffffff') + p('M210 560 Q200 500 260 496 H640 Q700 500 690 560 V780 Q700 840 640 844 H260 Q200 840 210 780 Z', '#ff9ec7') + p('M250 540 H650 M250 800 H650') + huella(450, 700, 1.3, '#ffffff') },
  garaje: { voz: '¡Las ruedas han dejado el suelo perdido!', llena: 1, barro: 1, u: ['fregona'], s: ['calcetin', 'raton'], x: 620, y: 740, svg: () => baldosas('#c9d3e6', '#e6ecf5') + p('M120 180 L330 180 L330 250 L200 250 L200 420 L120 420 Z', AMAR) + e(330, 700, 92, 92, ROJO) + e(330, 700, 36, 36, '#ffffff') + giro(r(520, 380, 210, 46, 20, '#8fa6c4') + e(520, 403, 58, 58, '#8fa6c4') + e(500, 403, 24, 24, '#e6ecf5'), 28, 620, 400) },
  manos: { voz: '¡Y ahora, a lavarse las manos!', manos: 1, barro: 1, u: ['jabon', 'grifo', 'toalla'], svg: () => espejo(MANO) },
  espejo: { voz: '¡No se ve nada en el espejo!', u: ['esponja', 'trapo'], svg: () => e(450, 480, 370, 420, '#ffb35c') + e(450, 480, 310, 360, '#d9f1ff') + enG(220, 215, .51, MEL) + p('M230 330 L330 210 M250 420 L400 230') + r(120, 930, 660, 60, 26, '#c98a54') + r(210, 800, 90, 130, 16, ROSA) + p('M235 800 L225 690 M270 800 L285 680') + r(205, 640, 40, 62, 12, AZUL) + r(266, 630, 40, 62, 12, VERDE) + r(610, 830, 120, 100, 20, '#6fd6e0') + e(670, 822, 60, 18, '#ffffff') },
  lavabo: { voz: '¡Al lavabo también le toca!', u: ['cepillo', 'ducha'], s: ['patito', 'calcetin'], x: 450, y: 560, svg: () => r(370, 640, 160, 400, 34, '#ffffff') + p('M420 420 V230 Q420 130 520 130 Q620 130 620 230 V270 H560 V236 Q560 192 520 192 Q482 192 482 236 V420 Z', '#c3d2e6') + e(330, 400, 46, 46, ROJO) + r(312, 420, 36, 60, 8, '#c3d2e6') + e(690, 400, 46, 46, AZUL) + r(672, 420, 36, 60, 8, '#c3d2e6') + p('M80 520 H820 Q820 830 560 850 H340 Q80 830 80 520 Z', '#ffffff') + e(450, 520, 370, 70, '#ffffff') + e(450, 526, 290, 42, '#6fcdf5') + cara(450, 680) },
  cocina: { voz: '¡La cocina está llena de grasa!', u: ['esponja', 'trapo'], s: ['raton', 'calcetin'], x: 450, y: 800, svg: () => r(110, 330, 680, 700, 44, '#ffffff') + r(110, 330, 680, 150, 44, '#ff8a2b') + [230, 340, 560, 670].map(x => e(x, 405, 34, 34, '#ffffff') + p(`M${x} 405 V380`)).join('') + r(190, 560, 520, 380, 34, '#5a5370') + r(240, 640, 420, 250, 24, '#ffd27a') + r(230, 585, 440, 28, 14, '#c3d2e6') + cara(450, 730) + p('M200 210 H560 V290 Q560 330 520 330 H240 Q200 330 200 290 Z', ROJO) + r(560, 220, 220, 40, 20, '#5a5370') + r(185, 180, 390, 40, 20, '#c3d2e6') + e(380, 165, 32, 22, AMAR) },
  plato: { voz: '¡Y ahora, a fregar los platos!', u: ['esponja', 'ducha'], s: ['raton', 'rana'], x: 450, y: 560, svg: () => p('M60 220 V400 Q60 450 95 455 V900 Q120 940 145 900 V455 Q180 450 180 400 V220 H150 V380 H135 V220 H105 V380 H90 V220 Z', '#c3d2e6') + p('M740 230 Q840 300 830 560 H790 V900 Q765 940 740 900 Z', '#c3d2e6') + e(450, 560, 265, 330, '#8fd3ff') + e(450, 560, 195, 250, '#ffffff') + cara(450, 530, 1.1) + [0, 60, 120, 180, 240, 300].map(g => e(450 + 230 * Math.sin(g * Math.PI / 180), 560 - 290 * Math.cos(g * Math.PI / 180), 20, 20, AMAR)).join('') },
  ventana: { voz: '¡No se ve la calle!', u: ['esponja', 'trapo'], s: ['rana', 'calcetin'], x: 610, y: 620, svg: () => r(110, 110, 680, 760, 30, '#c98a54') + r(170, 170, 560, 640, 10, '#9be0ff') + e(620, 290, 62, 62, AMAR) + p('M170 640 Q310 470 450 620 Q590 500 730 640 V810 H170 Z', '#7fd67f') + p('M230 330 Q240 280 290 290 Q330 240 370 290 Q420 290 410 335 Z', '#ffffff') + r(432, 170, 36, 640, 4, '#c98a54') + r(170, 470, 560, 36, 4, '#c98a54') + r(70, 860, 760, 70, 26, '#c98a54') + espejo(p('M80 80 H300 Q300 330 110 520 L80 520 Z', ROSA)) + r(40, 60, 820, 44, 22, ROJO) },
  tele: { voz: '¡La tele está llena de polvo!', u: ['aspirador', 'trapo'], s: ['raton', 'calcetin'], x: 450, y: 520, svg: () => p('M450 220 L330 90 M450 220 L570 90') + e(330, 84, 24, 24, ROJO) + e(570, 84, 24, 24, ROJO) + p('M240 850 L190 1010 H260 L320 850 Z M660 850 L710 1010 H640 L580 850 Z', '#8a5a3c') + r(70, 210, 760, 650, 80, '#9a5be0') + r(130, 270, 640, 450, 56, '#8fd3ff') + cara(450, 460, 1.5) + p('M130 660 Q290 580 450 660 Q610 590 770 660 Q770 720 710 720 H190 Q130 720 130 660 Z', VERDE) + e(230, 790, 32, 32, AMAR) + e(330, 790, 32, 32, ROJO) + r(480, 770, 260, 40, 20, '#5a5370') },
  rueda: { voz: '¡Vaya rueda, cuánto barro!', barro: 1, u: ['cepillo', 'ducha'], s: ['raton', 'rana'], x: 450, y: 300, svg: () => Array.from({ length: 16 }, (_, i) => giro(r(405, 118, 90, 90, 18, '#48415c'), i * 22.5, 450, 550)).join('') + e(450, 550, 400, 400, '#5a5370') + e(450, 550, 275, 275, '#ffffff') + [0, 72, 144, 216, 288].map(g => giro(p('M410 460 L395 300 Q450 280 505 300 L490 460 Z', '#c3d2e6'), g, 450, 550)).join('') + e(450, 550, 130, 130, AMAR) + cara(450, 535, .75) },
  cuenco: { voz: '¡Su cuenco también está pringado!', barro: 1, u: ['esponja', 'ducha'], s: ['rana', 'patito'], x: 450, y: 760, svg: () => p('M330 470 Q350 330 450 330 Q550 330 570 470 Z', MARRON) + e(300, 440, 72, 58, '#b5753f') + e(600, 440, 72, 58, '#b5753f') + e(450, 400, 72, 58, '#c98a54') + p('M150 480 H750 L840 850 Q840 900 790 900 H110 Q60 900 60 850 Z', ROSA) + e(450, 480, 300, 56, '#8a5a3c') + e(380, 470, 60, 40, '#c98a54') + e(520, 474, 60, 38, '#b5753f') + huella(450, 740, 1.5, '#ffffff') },
  alfombra: { voz: '¡La alfombra está llena de pisadas!', barro: 1, u: ['aspirador'], s: ['calcetin', 'raton'], x: 450, y: 330, svg: () => [0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => r(105 + i * 78, 60, 40, 90, 16, AMAR) + r(105 + i * 78, 950, 40, 90, 16, AMAR)).join('') + r(80, 120, 740, 860, 50, '#9a5be0') + r(150, 190, 600, 720, 40, '#ffb8d9') + e(450, 550, 230, 270, '#ffffff') + huella(450, 580, 2.5, '#9a5be0') + [[210, 250], [690, 250], [210, 850], [690, 850]].map(([x, y]) => estrella(x, y, 46, AMAR)).join('') },
  caseta: { voz: '¡A limpiar también su caseta!', barro: 1, u: ['cepillo', 'ducha'], s: ['rana', 'calcetin'], x: 450, y: 830, svg: () => enG(20, 100, 4.3, CASETA) },
  pelota: { voz: '¡Y su pelota, qué pegajosa!', u: ['esponja', 'ducha'], s: ['rana', 'raton'], x: 450, y: 330, svg: () => e(450, 550, 380, 380, ROJO) + p('M450 170 Q250 340 260 550 Q250 760 450 930 Q650 760 640 550 Q650 340 450 170 Z', AMAR) + p('M80 480 Q450 390 820 480 L828 620 Q450 710 72 620 Z', '#8fd3ff') + cara(450, 540, 1.2) },
  calcetin: { voz: '¡Puf! ¡Cómo huele el calcetín!', u: ['jabon', 'grifo'], s: ['raton', 'rana'], x: 420, y: 560, svg: () => enG(-30, 60, 9.6, CALCETIN) + cara(560, 760) },
};
// Herramientas. capa: lo que borran (A pegotes o gotas · B mancha · F espuma) · jabon: deja espuma · agua: deja gotas para la toalla
const PELOS = 'M24 72 L20 95 H80 L76 72 Z';
const UTIL = [
  { id: 'cepillo', n: 'el cepillo', voz: 'Frota con el cepillo.', r: 82, capa: 'A', f: 1500, t: .12, v: .3, ch: 'mugre', svg: giro(r(38, 2, 24, 56, 10, AMAR) + r(20, 52, 60, 20, 8, '#ff8a2b') + p(PELOS, '#ffffff') + p('M36 74 L34 94 M50 74 V94 M64 74 L66 94'), 20, 50, 50) },
  { id: 'esponja', n: 'la esponja', voz: '¡Ahora la esponja, con mucho jabón!', r: 92, capa: 'B', jabon: 1, f: 700, t: .16, v: .22, ch: 'burb', svg: r(10, 36, 80, 50, 16, AMAR) + e(30, 54, 7, 6, '#e8a200') + e(56, 70, 8, 6, '#e8a200') + e(72, 52, 6, 5, '#e8a200') + e(34, 28, 14, 14, '#ffffff') + e(56, 20, 16, 16, '#dff4ff') + e(74, 30, 10, 10, '#ffffff') },
  { id: 'ducha', n: 'la ducha', voz: '¡Y ahora, agua con la ducha!', r: 104, capa: 'F', f: 3600, t: .24, v: .16, ch: 'gota', svg: p('M54 40 Q58 12 88 10 V26 Q72 26 70 44 Z', '#c3d2e6') + p('M18 58 Q22 34 52 36 Q82 38 84 58 Z', '#8fa6c4') + p('M28 68 L24 78 M44 68 L42 80 M60 68 L60 80 M75 68 L79 78 M34 86 L32 94 M52 88 V96 M70 86 L72 94').replace(/<path/, '<path style="stroke:#2f9bff"') },
  { id: 'trapo', n: 'el trapo', voz: '¡Pasa el trapo, y a brillar!', r: 118, capa: 'F', f: 1000, t: .14, v: .2, ch: 'burb', svg: p('M12 30 Q30 14 50 26 Q72 12 90 30 Q82 50 92 72 Q74 90 52 80 Q28 94 10 74 Q22 52 12 30 Z', '#6fd6e0') + p('M30 38 Q50 52 74 38 M28 64 Q50 52 74 66') },
  { id: 'fregona', n: 'la fregona', voz: '¡Pasa la fregona!', r: 120, capa: 'A', f: 900, t: .2, v: .24, ch: 'gota', svg: r(44, 0, 12, 56, 5, '#ff8a2b') + r(30, 50, 40, 14, 6, ROJO) + p('M30 62 Q10 78 14 96 L28 90 L38 97 L50 90 L62 97 L72 90 L86 96 Q90 78 70 62 Z', '#ffffff') + p('M40 66 L36 88 M50 66 V88 M60 66 L64 88') },
  { id: 'aspirador', n: 'el aspirador', voz: '¡Pasa el aspirador!', r: 116, capa: 'A', f: 320, t: .26, v: .4, ch: 'mugre', svg: p('M62 62 L84 6') + r(66, 22, 26, 40, 12, ROJO, 20) + p('M14 90 L22 64 H72 L80 90 Z', '#9a5be0') + e(47, 77, 12, 6, AMAR) },
  { id: 'jabon', n: 'el jabón', voz: '¡Mucho jabón, y a frotar!', r: 100, capa: 'B', jabon: 1, f: 700, t: .16, v: .22, ch: 'burb', svg: r(26, 40, 48, 54, 14, ROSA) + r(42, 26, 16, 16, 3, '#ffffff') + p('M34 16 H62 Q68 16 68 26 H34 Z', '#ffffff') + p('M50 58 Q36 74 50 82 Q64 74 50 58 Z', '#ffffff') + e(20, 26, 11, 11, '#dff4ff') + e(84, 40, 9, 9, '#dff4ff') },
  { id: 'grifo', n: 'el agua', voz: '¡Ahora, agua del grifo!', r: 112, capa: 'F', agua: 1, f: 3200, t: .24, v: .16, ch: 'gota', svg: p('M8 20 H44 Q72 20 72 50 V56 H52 V50 Q52 42 42 42 H8 Z', '#c3d2e6') + r(22, 6, 26, 14, 6, ROJO) + p('M62 64 Q46 84 62 94 Q78 84 62 64 Z', '#4fb4ff') },
  { id: 'toalla', n: 'la toalla', voz: '¡Y sécate bien con la toalla!', r: 124, capa: 'A', f: 1100, t: .16, v: .18, ch: 'gota', svg: p('M16 12 H84 V84 H16 Z', '#ff9ec7') + p('M16 62 H84 M16 72 H84') + p('M22 84 V95 M36 84 V95 M50 84 V95 M64 84 V95 M78 84 V95') + p('M50 26 Q34 16 36 32 Q40 46 50 50 Q60 46 64 32 Q66 16 50 26 Z', '#ffffff') },
];
const uUtil = {}; UTIL.forEach(q => { UTIL[q.id] = q; uUtil[q.id] = aUrl(HEAD(100, 100, 4.5) + q.svg + '</g></svg>'); });

pantalla('limpias', '#6fd6e0', 'Limpia', '<div class="rueda"><div class="rejilla" id="liLista"></div></div>');
pantalla('limpia', '#bfeaf5', '', `<div class="zona" id="liZona"><canvas id="liFon"></canvas><img id="liObj" alt=""><div id="liHoja"><img id="liImg" alt=""><canvas id="liB"></canvas><img id="liSor" alt=""><canvas id="liA"></canvas><canvas id="liF"></canvas></div>
<div id="liPie"><img id="liMel" alt=""><div id="liUtil"></div></div><img id="liDedo" alt=""><div id="liChis"></div></div>`, '<div id="liBar"><b></b></div>' + puntos('liPts'));

// La suciedad se dibuja al azar, siempre dentro de la silueta. k: escala del lienzo.
function ensucia(d, im, k) {
  const w = W * k, h = H * k, capa_ = () => { const c = lienzo(w, h), x = c.getContext('2d'); x.scale(k, k); return [c, x]; }, [sil, sx] = capa_(); sx.drawImage(im, 0, 0, W, H);
  const mini = lienzo(90, 110), mx = mini.getContext('2d', { willReadFrequently: true }); mx.drawImage(im, 0, 0, 90, 110); const px = mx.getImageData(0, 0, 90, 110).data, mask = new Uint8Array(9900), puntos = [];
  for (let i = 0; i < 9900; i++) if (px[i * 4 + 3] > 120) { mask[i] = 1; puntos.push([(i % 90) * 10 + 5, (i / 90 | 0) * 10 + 5]); }
  const tonos = d.tonos || (d.barro ? ['#7a4f2c', '#8f6238', '#69421f'] : ['#9bbf2e', '#a8952f', '#7aa52f']), [B, b] = capa_(), [A, a] = capa_();
  const mancha = (x, cx, cy, R, col) => { const n = 11, f = Array.from({ length: n }, () => azar(.72, 1.12)); x.beginPath(); for (let i = 0; i <= n; i++) { const t = i / n * 6.2832, t2 = (i - .5) / n * 6.2832, q = R * f[i % n]; i ? x.quadraticCurveTo(cx + Math.cos(t2) * R * 1.22, cy + Math.sin(t2) * R * 1.22, cx + Math.cos(t) * q, cy + Math.sin(t) * q) : x.moveTo(cx + q, cy); } x.fillStyle = col; x.fill(); };
  b.globalAlpha = .5; b.fillStyle = tonos[0]; b.fillRect(0, 0, W, H); for (let i = 0; i < 26; i++) { const q = una(puntos); mancha(b, q[0], q[1], azar(30, 80), tonos[i % 3]); }
  b.globalAlpha = 1; b.globalCompositeOperation = 'destination-in'; b.drawImage(im, 0, 0, W, H);
  // pegotes repartidos (el último, encima de la sorpresa), con goterones y burbujas
  const sitios = []; for (let i = 0; i < 400 && sitios.length < 17; i++) { const q = una(puntos); if (sitios.every(s => Math.hypot(s[0] - q[0], s[1] - q[1]) > 125)) sitios.push(q); }
  if (d.s) sitios.push([d.x, d.y]);
  // Cada pegote es una sola mancha pringosa: cuerpo blando y chorretones del mismo color (primero todo el borde y luego todo el relleno, para que se fundan)
  sitios.forEach(([x, y], i) => {
    const R = d.s && i === sitios.length - 1 ? 112 : azar(66, 98), c = tonos[i % 3], g = Array.from({ length: 5 }, (_, n) => [x + (n - 2) * R * .4, y + R * azar(.75, 1.45) * (n % 4 ? 1 : .6), R * azar(.17, .21)]);
    for (const [col, m] of [['#3a3348', 9], [c, 0]]) { a.fillStyle = a.strokeStyle = col; a.lineCap = 'round'; a.beginPath(); a.ellipse(x, y, R + m, R * .62 + m, 0, 0, 7); a.fill(); a.beginPath(); a.ellipse(x - R * .3, y - R * .28, R * .5 + m, R * .48 + m, 0, 0, 7); a.fill(); a.beginPath(); a.ellipse(x + R * .4, y - R * .2, R * .42 + m, R * .4 + m, 0, 0, 7); a.fill(); for (const [gx, gy, gr] of g) { a.lineWidth = (gr + m) * 2; a.beginPath(); a.moveTo(gx, y); a.lineTo(gx, gy); a.stroke(); } }
    a.fillStyle = 'rgba(255,255,255,.4)'; a.beginPath(); a.ellipse(x - R * .42, y - R * .4, R * .2, R * .1, -.5, 0, 7); a.fill(); for (const [gx, gy, gr] of g) { a.beginPath(); a.arc(gx - gr * .3, gy, gr * .28, 0, 7); a.fill(); }
    a.fillStyle = 'rgba(43,33,64,.22)'; for (let n = 0; n < 3; n++) { a.beginPath(); a.arc(x + azar(-R * .5, R * .5), y + azar(-R * .1, R * .35), azar(6, 12), 0, 7); a.fill(); }
  });
  a.globalCompositeOperation = 'destination-in'; a.drawImage(im, 0, 0, W, H);
  // con la esponja o el jabón de primeras se quita todo a la vez; con la fregona y el aspirador, también
  const u = d.u || []; if (u.length && u[0] !== 'cepillo') { const [de, en] = UTIL[u[0]].capa === 'B' ? [A, b] : [B, a]; en.globalCompositeOperation = UTIL[u[0]].capa === 'B' ? 'source-over' : 'destination-over'; en.drawImage(de, 0, 0, W, H); de.width = de.width; }
  return { A, B, mask };
}

const LI = { d: null, paso: 0, util: 0, dedos: new Map(), ini: 1, t: 0, tv: 0, ts: 0, mask: null, visto: false, ocupado: false }, KL = .8;
let minisLi = false;
async function abreLimpia() {
  ir('limpias'); plop(); di('¿Qué limpiamos hoy?'); if (minisLi) return; minisLi = true;
  $('#liLista').innerHTML = SUCIAS.map(d => `<button class="carta" data-id="${d.id}" aria-label="Limpiar ${d.nombre}" style="background:#eafaff"><img alt="" src="${aUrl(svgSucia(d))}"></button>`).join('');
  for (const d of SUCIAS) { const im = await cargaImg(aUrl(svgSucia(d))), q = ensucia(d, im, .4), c = lienzo(W * .4, H * .4), x = c.getContext('2d'); for (const s of [im, q.B, q.A]) x.drawImage(s, 0, 0, c.width, c.height); $(`#liLista [data-id=${d.id}] img`).src = c.toDataURL(); }
}
$('#liLista').onclick = ev => { const b = ev.target.closest('.carta'); if (b) empiezaLimpia(SUCIAS.find(d => d.id === b.dataset.id)); };

// lista de pantallas de una cosa, y cuál toca
const pantallasDe = d => [d, ...d.mas.map(k => ({ id: k, ...PANTALLAS[k], svg: PANTALLAS[k].svg() }))];
function empiezaLimpia(d) { LI.cosa = d; LI.todas = pantallasDe(d); LI.et = 0; LI.pared = null; return abrePantalla(); }
async function abrePantalla() {
  const d = LI.todas[LI.et]; ir('limpia'); if (!LI.et) plop(); const v = vez; LI.d = d; LI.u = d.u || ['cepillo', 'esponja', 'ducha']; LI.ocupado = true; verPuntos('liPts', LI.et, LI.todas.length); LI.dedos.clear(); LI.visto = false; $('#liDedo').style.display = 'none'; $('#liChis').textContent = ''; $('#liHoja').classList.remove('brilla');
  const u = aUrl(svgSucia(d)), im = await cargaImg(u); if (v !== vez) return;
  // la pared de detrás ya se ve sucia mientras se limpia lo de delante, y luego es esa misma la que se limpia
  const sig = LI.todas[LI.et + 1]; if (sig && sig.con) { const p1 = await cargaImg(aUrl(svgSucia(sig))); if (v !== vez) return; LI.pared = ensucia(sig, p1, KL); LI.pared.im = p1; }
  const q = d.con && LI.pared || ensucia(d, im, KL), F = $('#liFon'), ob = $('#liObj'); F.style.display = sig && sig.con ? 'block' : 'none'; if (sig && sig.con) { F.width = W * KL; F.height = H * KL; const x = F.getContext('2d'); x.drawImage(LI.pared.im, 0, 0, F.width, F.height); x.globalAlpha = .5; x.drawImage(LI.pared.B, 0, 0); }
  ob.hidden = !d.con; if (d.con) ob.src = aUrl(svgSucia(LI.cosa)); LI.mask = q.mask; $('#liImg').src = u;
  for (const [id, s] of [['#liB', q.B], ['#liA', q.A], ['#liF', null]]) { const c = $(id); c.width = W * KL; c.height = H * KL; if (s) c.getContext('2d').drawImage(s, 0, 0); }
  const s = $('#liSor'); s.className = ''; s.hidden = !d.s; LI.visto = !d.s; $('#liB').style.zIndex = UTIL[LI.u[0]].capa === 'B' ? 1 : 0; if (d.s) { LI.sor = una(d.s); s.src = aUrl(HEAD(100, 100, 4.5) + SORPRESAS[LI.sor][0] + '</g></svg>'); s.style.left = d.x / W * 100 + '%'; s.style.top = d.y / H * 100 + '%'; }
  $('#liUtil').innerHTML = LI.u.map((q, i) => `<button data-i="${i}" aria-label="${UTIL[q].n}"><img alt="" src="${uUtil[q]}"></button>`).join('');
  const h = $('#liHoja'); h.classList.remove('entra'); if (LI.et && !d.llena) { void h.offsetWidth; h.classList.add('entra'); }
  $('#liMel').src = urlDib(dib(LI.cosa.id === 'mel' && !LI.et ? 'lana' : 'mel')); mideLimpia();
  if (d.con) { const h = $('#liHoja'), k = W * KL / h.offsetWidth, x = $('#liB').getContext('2d'); x.save(); x.globalCompositeOperation = 'destination-out'; const o = await cargaImg(ob.src); if (v !== vez) return; x.drawImage(o, (ob.offsetLeft - h.offsetLeft) * k, (ob.offsetTop - h.offsetTop) * k, ob.offsetWidth * k, ob.offsetHeight * k); x.restore(); }   // detrás del váter no hay que frotar
  LI.ocupado = false; ponPaso(0, d.voz + ' ');
}
function mideLimpia() {
  const z = $('#liZona'), ancho = z.clientWidth > z.clientHeight; z.classList.toggle('ancho', ancho); const pie = $('#liPie'), w = z.clientWidth - (ancho ? pie.offsetWidth : 0) - 16, h = z.clientHeight - (ancho ? 0 : pie.offsetHeight) - 12, k = Math.min(w / W, h / H), pon = (q, k_, x, y) => { q.style.width = W * k_ + 'px'; q.style.height = H * k_ + 'px'; q.style.left = x + 'px'; q.style.top = y + 'px'; };
  const K = Math.max(z.clientWidth / W, z.clientHeight / H), X = (z.clientWidth - W * K) / 2, Y = (z.clientHeight - H * K) / 2, x = 8 + (w - W * k) / 2, y = 4 + (h - H * k) / 2, ll = LI.d.llena; pon($('#liFon'), K, X, Y); pon($('#liObj'), k, x, y); ll ? pon($('#liHoja'), K, X, Y) : pon($('#liHoja'), k, x, y);
  // trozo que se ve y se puede tocar, en casillas de 10: solo cuenta ese
  LI.vis = ll ? [Math.max(0, -X / K / 10 | 0), Math.max(0, -Y / K / 10 | 0), Math.min(90, Math.ceil((w + 16 - X) / K / 10)), Math.min(110, Math.ceil((h + 6 - Y) / K / 10))] : [0, 0, 90, 110];
}
const utilLi = () => UTIL[LI.u[LI.paso]], capaLi = () => $('#li' + utilLi().capa);
const cuentaC = lienzo(90, 110), cuentaX = cuentaC.getContext('2d', { willReadFrequently: true });
function queda() { cuentaX.clearRect(0, 0, 90, 110); cuentaX.drawImage(capaLi(), 0, 0, 90, 110); const q = cuentaX.getImageData(0, 0, 90, 110).data; const [a, b, c, d] = LI.vis; let n = 0; for (let y = b; y < d; y++) for (let x = a; x < c; x++) if (q[(y * 90 + x) * 4 + 3] > 50) n++; return n; }
function verUtil() { [...$('#liUtil').children].forEach((b, i) => { b.classList.toggle('si', i === LI.util); b.classList.toggle('toca', i === LI.paso && LI.util !== i); b.classList.toggle('hecho', i < LI.paso); b.setAttribute('aria-pressed', i === LI.util); }); }
function verBarra(f) { $('#liBar b').style.width = Math.min(100, (LI.paso + f) / LI.u.length * 100) + '%'; }
function ponPaso(n, antes = '') { LI.paso = n; if (!n) LI.util = 0; LI.ini = Math.max(1, queda()); verUtil(); verBarra(0); di(antes + utilLi().voz); }
$('#liUtil').onclick = ev => { const b = ev.target.closest('button'); if (!b) return; LI.util = +b.dataset.i; plop(); verUtil(); if (LI.util !== LI.paso && !LI.ocupado) di(`Primero, ${utilLi().n}.`); };

// Ruidos de frotar y de agua (soplidos de ruido, sin archivos)
let bufR = null;
function ruido(f, dur, vol) { const a = audio(); if (!a) return; if (!bufR || bufR.sampleRate !== a.sampleRate) { bufR = a.createBuffer(1, a.sampleRate, a.sampleRate); const q = bufR.getChannelData(0); for (let i = 0; i < q.length; i++) q[i] = Math.random() * 2 - 1; } const s = a.createBufferSource(), b = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime; s.buffer = bufR; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = .8; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + dur * .3); g.gain.linearRampToValueAtTime(.0001, t + dur); s.connect(b).connect(g).connect(salida); s.start(t, Math.random() * .5, dur + .02); }
function chispaLi(x, y, clase, css = '') { const c = $('#liChis'); if (CALMA || c.children.length > 40) return; const i = document.createElement('i'); i.className = clase; i.style.cssText = `left:${x}px;top:${y}px;--x:${azar(-60, 60)}px;${css}`; c.appendChild(i); setTimeout(() => i.remove(), 900); }

{ const z = $('#liZona'), sitio = ev => { const b = $('#liHoja').getBoundingClientRect(); return [(ev.clientX - b.left) / b.width * W, (ev.clientY - b.top) / b.height * H]; };
  const frota = (ev, q) => {
    const [x, y] = sitio(ev), [x0, y0] = q, b = z.getBoundingClientRect(), dd = $('#liDedo'), X = ev.clientX - b.left, Y = ev.clientY - b.top, ahora = performance.now(); q[0] = x; q[1] = y;
    dd.style.display = 'block'; dd.style.transform = `translate(${X}px,${Y}px) translate(-50%,-50%) rotate(${Math.sin(ahora / 60) * 9}deg)`;
    if (LI.ocupado) return;
    if (LI.util !== LI.paso) { if (ahora - LI.tv > 3500) { LI.tv = ahora; di(`${LI.util < LI.paso ? 'Ahora' : 'Primero'}, ${utilLi().n}.`); } return; }
    const U = utilLi(), R = U.r * (LI.d.llena ? 1.25 : 1), c = capaLi().getContext('2d'); c.save(); c.scale(KL, KL); c.globalCompositeOperation = 'destination-out'; c.lineCap = 'round'; c.lineWidth = R * 2; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x + .1, y); c.stroke(); c.restore();
    if (U.jabon) { const f = $('#liF').getContext('2d'), n = 2 + Math.min(12, Math.hypot(x - x0, y - y0) / 14 | 0); f.save(); f.scale(KL, KL); for (let i = 0; i < n; i++) { const t = Math.random(), a = azar(0, 6.3), l = azar(0, R * .8), fx = x0 + (x - x0) * t + Math.cos(a) * l, fy = y0 + (y - y0) * t + Math.sin(a) * l; if (fx < 0 || fy < 0 || fx >= W || fy >= H || !LI.mask[(fy / 10 | 0) * 90 + (fx / 10 | 0)]) continue; f.beginPath(); f.arc(fx, fy, azar(16, 36), 0, 7); f.fillStyle = una(['#ffffff', '#f3fbff', '#e2f5ff']); f.fill(); f.lineWidth = 3; f.strokeStyle = 'rgba(80,150,200,.35)'; f.stroke(); } f.restore(); }
    if (ahora - LI.ts > 110) { LI.ts = ahora; ruido(U.f, U.t, U.v); if (U.jabon && Math.random() < .4) nota(azar(700, 1400), 0, .08, .05); chispaLi(X, Y, U.ch, U.ch !== 'mugre' ? '' : `background:${LI.d.barro ? '#7a4f2c' : '#9bbf2e'}`); }
    if (ahora - LI.t > 160) { LI.t = ahora; mira(); }
  };
  const mira = () => {
    if (LI.ocupado) return; const f = 1 - queda() / LI.ini; verBarra(f);
    if (!LI.visto && LI.paso === 0) { let n = 0; const q = cuentaX.getImageData(LI.d.x / 10 - 5 | 0, LI.d.y / 10 - 5 | 0, 10, 10).data; for (let i = 3; i < q.length; i += 4) if (q[i] > 50) n++; if (n < 25) { LI.visto = true; $('#liSor').className = 'sale'; [784, 988, 1175].forEach((h, i) => nota(h, i * .08, .2)); di(SORPRESAS[LI.sor][1]); saltaMel(); } }
    if (f < (LI.et ? .88 : .91)) return;
    const U = utilLi(); capaLi().getContext('2d').clearRect(0, 0, W, H); bien(); saltaMel(); if (U.agua && LI.paso < LI.u.length - 1) moja();
    if (LI.paso < LI.u.length - 1) return ponPaso(LI.paso + 1, una(['¡Muy bien! ', '¡Genial! ', '¡Eso es! ']));
    LI.ocupado = true; LI.paso = LI.u.length; verUtil(); verBarra(0); verPuntos('liPts', LI.et + 1, LI.todas.length); LI.dedos.clear(); $('#liDedo').style.display = 'none'; $('#liHoja').classList.add('brilla'); const h = $('#liHoja'); for (let i = 0; i < 16; i++) chispaLi(h.offsetLeft + azar(.1, .9) * h.offsetWidth, h.offsetTop + azar(.1, .9) * h.offsetHeight, 'brillo', `animation-delay:${azar(0, .3)}s`);
    const d = LI.cosa; if (LI.et < LI.todas.length - 1) { LI.et++; di(una(['¡Qué limpio!', '¡Está reluciente!'])); luego(abrePantalla, 1700); return; }
    di('¡Qué manos tan limpias! ¡Huelen a flores!'); luego(() => gana(() => empiezaLimpia(SUCIAS[(SUCIAS.indexOf(d) + 1) % SUCIAS.length])), 2300);
  };
  // gotas de agua por las manos, para secarlas con la toalla
  const moja = () => { const x = $('#liA').getContext('2d'); x.save(); x.scale(KL, KL); for (let i = 0; i < 900; i++) { const a = azar(20, W - 20), b = azar(20, H - 20); if (!LI.mask[(b / 10 | 0) * 90 + (a / 10 | 0)]) continue; const l = azar(11, 23); x.beginPath(); x.moveTo(a, b - l * 1.5); x.quadraticCurveTo(a + l * 1.3, b + l * .3, a, b + l); x.quadraticCurveTo(a - l * 1.3, b + l * .3, a, b - l * 1.5); x.fillStyle = 'rgba(95,185,255,.8)'; x.fill(); x.fillStyle = 'rgba(255,255,255,.85)'; x.beginPath(); x.arc(a - l * .25, b, l * .2, 0, 7); x.fill(); } x.restore(); };
  const saltaMel = () => { const m = $('#liMel'); m.classList.remove('salta'); void m.offsetWidth; m.classList.add('salta'); };
  z.addEventListener('pointerdown', ev => { if (ev.target.closest('#liPie') || ev.button > 0 || !LI.d) return; ev.preventDefault(); audio(); try { z.setPointerCapture(ev.pointerId); } catch (e) {} const q = sitio(ev); LI.dedos.set(ev.pointerId, q); $('#liDedo').src = uUtil[LI.u[LI.util]]; frota(ev, q); });
  z.addEventListener('pointermove', ev => { const q = LI.dedos.get(ev.pointerId); if (q) frota(ev, q); });
  for (const n of ['pointerup', 'pointercancel']) z.addEventListener(n, ev => { if (!LI.dedos.delete(ev.pointerId)) return; if (!LI.dedos.size) $('#liDedo').style.display = 'none'; if (LI.util === LI.paso) mira(); });
  z.addEventListener('touchmove', ev => ev.preventDefault(), { passive: false });
  addEventListener('resize', () => { if (donde === 'limpia' && LI.d && !LI.ocupado) { mideLimpia(); if (LI.d.llena) LI.ini = Math.max(1, queda()); } });
}
