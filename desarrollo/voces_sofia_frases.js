// Todas las frases que puede decir «Juego Sofía» (se ejecuta dentro de la página; lo usan voces_sofia.py y las pruebas).
// Si añades una frase nueva al juego, añádela aquí y vuelve a grabar: python3 desarrollo/voces_sofia.py
() => {
  const L = [], a = (...t) => L.push(...t), sin = n => n.replace(/^(el|la) /, '');
  // saludos de todos los días de cuatro años
  const dia = new Date(2026, 0, 1); for (let i = 0; i < 1461; i++) { a(calendario(new Date(dia)).saluda); dia.setDate(dia.getDate() + 1); }
  a(`¡Hola, ${NOMBRE}!`, ...BRAVO, ...Object.values(DICE), ...COLORES.map(c => c[0]), 'Ahora no te sales de la raya', 'Ahora pintas por todas partes', '¡Primero pinta un poquito!', '¡Jo, jo, jo!', 'Mis dibujos', '¡Pinta lo que tú quieras!');
  const cosas = [], dibs = DIBUJOS.filter(d => d.id !== 'libre');
  for (const d of dibs) { a('¡Vamos a pintar ' + (d.id === 'santa' || d.a ? 'a ' : '') + d.nombre + '!', d.frase, sin(d.nombre), `¡Era ${d.nombre}!`); cosas.push(d.nombre); }
  cosas.push(...Object.keys(NOM_TODAS).filter(k => !['ojos', 'nariz', 'acebo'].includes(k)).map(k => NOM_TODAS[k]), ...Object.keys(FORMAS));
  for (const n of cosas) a(`¿Dónde está ${n}?`, esEse(n));
  a('¡Tienes un regalo!', '¡Ábrelo!', '¡Hala!', '¡Y tienes otro más, por el juego de la semana!', '¡Un premio para tu árbol!', '¡Tu árbol! Mueve los adornos con el dedo.', 'Juega y gana regalos para tu árbol.', 'Puzles. Elige un dibujo.', 'Lleva cada pieza a su sitio.', 'Mira dónde brilla.', 'Busca las parejas. ¡Fíjate bien!');
  for (const c of Object.keys(TRAZOS)) { a(nomLetra(c)); if (ABC[c] && c !== 'W') a(nomLetra(c) + ', de ' + ABC[c][1]); }
  for (const c in ABC) a(`¿Dónde está la letra ${ABC[c][0]}?`, `Esa es la ${ABC[c][0]}.`, `¿Cuál empieza por la letra ${ABC[c][0]}?`, `${ABC[c][1]} empieza por ${ABC[c][0]}.`, `¡${ABC[c][1]}!`);
  a('¡Muy difícil, campeona!', '¡Has escrito Sofía!', '¡Vamos a escribir Sofía!', 'Sigue el camino con el dedo.', 'Letras y números. ¡Toca tu nombre!');
  for (let n = 1; n <= 13; n++) { const t = NUM[n]; if (!t) { a(`Ese es el ${n}.`); continue; } a(t, `¡Hay ${n === 1 ? 'uno' : t}!`, `Ese es el ${t}.`, `¿Dónde está el ${t}?`); for (const q of ['Mel', 'Lana']) a(`Dale ${n === 1 ? 'un hueso' : t + ' huesos'} a ${q}.`); }
  a('¡Guau, guau!', `¡Gracias, ${NOMBRE}!`, '¿Cuántos huesos tiene Mel?', '¿Cuántos huesos tiene Lana?', '¡Sí!', 'Cuéntalos otra vez.', '¡Muy bien!', '¡Prueba otra vez!', '¿De quién es esta sombra?', '¿Cuál es el más grande?', '¿Cuál es el más pequeño?', 'Ese no.');
  for (const c of COLORES) if (c[1][0] === '#' && !/claro|piel/.test(c[0])) a(`Toca el color ${c[0]}`, `Ese es el ${c[0]}.`);
  a('¡Toca el piano! O elige una canción y sigue la estrella.', 'Toca la tecla de la estrella.', '¿Qué quieres pintar?', '¿Qué limpiamos hoy?', '¡Genial!', '¡Eso es!', '¡Qué limpio! ¡Está reluciente!');
  for (const u of UTIL) a(u.voz, `Primero, ${u.n}.`, `Ahora, ${u.n}.`); for (const d of SUCIAS) a(d.voz); for (const k in SORPRESAS) a(SORPRESAS[k][1]);
  for (const q of ['Mel', 'Lana']) a(`¡Hola, soy ${q}!`, `Ahora ${q} corre sola.`, `¡Vamos, ${q}!`, `${q} te espera.`, `¡Has encontrado a ${q}!`);
  for (const k in PANTALLAS) a(PANTALLAS[k].voz); a('¡Qué manos tan limpias! ¡Huelen a flores!');
  a('Ahora la mueves tú, con las flechas.', '¡A saltar! Elige perrita y dónde quieres jugar.', '¡Toca la pantalla para saltar!', '¡Supercapa! ¡A volar!', '¡Uy!', '¡Chof! ¡Una burbuja te ayuda!', '¡Cuántos huesos!');
  // Cloe
  a('¡Hola, soy Cloe! ¿A qué jugamos?', `¡Enhorabuena, ${NOMBRE}! ¡Eres la mejor amiga de Cloe!`, 'Juega con Cloe y llena tu carné de huellas.');
  for (const k in CUERPO) { const [, , n, dato] = CUERPO[k]; a(`Toca ${n} de Cloe.`, `Eso es ${n}.`, dato); } for (const m of MEDICO) a(m.voz, m.fin, `Eso es ${m.n}.`);
  for (const c of [...COMIDA, ...PASEO]) a(`${c[1]}.`); a('Los perros no pueden comer de todo.', '¿Se lo damos a Cloe?', '¡No, no! Eso le pone malita.', 'Eso sí lo puede comer, un poquito.', '¡Ñam, ñam! ¡Qué rico!', '¡Eso es! No es comida de perros.', '¡Eso no hace falta!');
  a('Nos vamos de paseo. ¿Qué metemos en la mochila?', 'Para cruzar, espera al muñeco verde.', '¡Verde! Mira a los dos lados y cruza.', '¡Quieta! Está en rojo. Hay que esperar.', '¡Muy bien! Con cuidado y de la mano.', '¡Uy, una caca! Recógela con la bolsita.', 'Y ahora, a la papelera.', '¡Qué limpio dejas el parque!', '¡Lánzale la pelota cinco veces!');
  for (const k in LUGARES) a(`Pon a Cloe ${LUGARES[k][0]}.`, `Cloe está ${LUGARES[k][0]}.`); for (const p of POSES) a(p[1]);
  a('Mira bien lo que hace Cloe.', '¡Ahora tú!', 'Ahora tú. ¿Qué ha hecho Cloe?', '¡Uy! Míralo otra vez.', '¡Ordena el día de Cloe!', 'Eso lo hace más tarde.', ...PREG_DIA); for (const d of DIA) a(d[2]);
  // Cloe animada
  a('¡El mundo se ha quedado sin colores!', '¿Qué dos colores mezclamos?', '¡Ahora el otro color!', '¡El arcoíris! ¡Has devuelto los colores al mundo!'); for (const k in PINT) a(`¡${k}!`, `Ha salido ${k}.`); for (const k in MEZ) a(`Ha salido ${MEZ[k][0]}.`);
  for (const [, t, l] of MUNDO_C) { a(t, `Necesitamos ${colorDe(l)[0]}.`); if (l.length > 1) a(`¡${hacen(l)}!`); }
  a('¡Cloe se va al espacio!', 'Cuenta atrás.', '¡Despegue!', '¡Ya estamos en el espacio!'); for (let n = 1; n < 6; n++) a(`¡Toca el ${NUM[n]}!`, NUM[n]); for (const k in PLANETAS) a(`${PLANETAS[k][0]} no.`, PLANETAS[k][1], PLANETAS[k][2]);
  a('¡Cloe bucea! Llévala con el dedo.', 'Coge las letras de mar.', 'Coge las letras de Cloe.', `Coge las letras de ${NOMBRE}.`, '¡Has escrito mar!', '¡Has escrito Cloe!', `¡Has escrito ${NOMBRE}!`); for (const w of PALABRAS_C) [...w].forEach((l, i) => a(nomL(l), `${i ? 'Ahora' : 'Primero'}, ${nomL(l).toLowerCase()}.`));
  a('¡Aquí hay un dinosaurio enterrado!', 'Frota la tierra con el dedo y busca seis huesos.', '¡Está vivo!'); for (const d of DINOS) a(`¡Es ${d.n}!`, d.d);
  a('¡Inventa un baile para Cloe!', '¡Ahora un baile más largo!', '¡Música!', '¡Bravo! ¡Qué baile tan chulo!', '¡Eres una artista!', '¡Qué bien baila Cloe!'); for (const n of [3, 4, 5]) a(`Elige ${NUM[n]} pasos.`); for (const p of PASOS_C) a(p[1]);
  a('¿Cómo está Cloe?', '¿Cómo la ayudamos?', 'Eso no la ayuda.'); for (const k in EMO) a(EMO[k].p, `Está ${EMO[k].n}.`, `Esa Cloe está ${EMO[k].n}.`, EMO[k].f);
  a('Elige un disfraz para Cloe. Y tócala, ¡verás qué hace!', 'Cada juego te regala un disfraz para Cloe.'); for (const k in TRAJES) a(`¡Cloe ${TRAJES[k].n}!`);
  // El gran baño de Cloe
  for (const P of PB) a(...[P.a, P.di, P.fin].filter(Boolean)); for (const k in UB) a(`Coge ${UB[k].n}.`, `Eso es ${UB[k].n}.`); for (const l of [GELES, PEINADOS, LAZOS]) for (const q of l) a(q[q.length - 1]);
  a('¡Seguimos con Cloe!', '¡Uy, quema!', 'Echa agua fría.', 'Echa agua caliente.', 'Aquí no está.', '¡La encontraste!', '¡Se ha escondido otra vez!', 'Seca la pantalla con el dedo.', '¡Nos ha mojado!', '¡Chof!', '¡Splash!'); for (let n = 1; n < 11; n++) a(`¡${NUM[n]}!`);
  // El gran baño de Mel y Lana
  for (const P of PM) a(...[P.a, typeof P.di === 'string' && P.di, P.fin].filter(Boolean)); for (const q of LAS2) { const n = NOM2[q]; a(`Tírale el disco a ${n}.`, `Esa es ${n}.`, `Dale a ${n}.`, `¡${n} ya tiene tres!`, `¡Para ${n}!`); for (const r of ROPA2[q]) a(r[1]); } for (const q of PINTU) a(`La esponja ${q[1]} quita las manchas ${q[2]}.`); for (const l of 'MELANSOTUP') a(`Primero, ${nomL(l).toLowerCase()}.`, `Ahora, ${nomL(l).toLowerCase()}.`, nomL(l) + '.');
  a('¡Seguimos con Mel y Lana!', '¡Muy bien!', '¡Genial!', '¡Eso es!', '¡Chof!', '¡Lo rosa es para Mel!', '¡Lo azul es para Lana!', '¡Atrápala! Toca a Lana.', '¡Lana no quiere bañarse!', 'De ese color ya no hay. Coge otra.', 'Coge la esponja del mismo color.', '¡Ahora, otra esponja!', '¡Has escrito Mel!', 'Ahora vamos a escribir Lana.', 'Ahora, las uñas de Lana.', ...[1, 2, 3, 4, 5, 6, 7, 8].map(n => `¡${NUM[n][0].toUpperCase() + NUM[n].slice(1)}!`));
  // Cocina, Peluquería y De viaje
  for (const A of AMIGOS) a(`¡${A.n}!`); a('Elige a quién le cocinas.', '¡Tiene mucha hambre!', 'Elige algo de la nevera.', 'Cocínalo o dáselo en la boca.', '¡Ya es un zumo! Dáselo.', 'Dáselo en la boca.', '¡Un zumo!', '¡Ya está listo!', '¿Se lo damos?', '¡Uy! ¡Se ha quemado!'); for (const d of DESPENSA) a(d[1]); for (const k in SABE) a(SABE[k][1]); for (const l of [UTIL_C, SALSAS, UTIL_P, COCHES]) for (const q of l) a(q[1]); for (const k in COSAS_V) a(COSAS_V[k][0]);
  a('¿A quién peinamos?', '¡Qué pelos! Coge las tijeras o lo que tú quieras.', '¡Patata! ¡Qué peinado tan chulo!', ...NOM_T, ...DESTINOS.map(d => d.n), '¿Quién se va de viaje?', '¿A dónde vamos?', '¿En qué vamos?', 'Mete en la maleta tres cosas para el viaje.', 'Eso aquí no hace falta.', 'Busca otra cosa.', '¡Nos vamos!', 'Toca para saltar y coge las estrellas.', '¡Piii, piii!', '¡Gracias, vaca!', 'Busca la rueda redonda.', '¡Esa no rueda!', '¡Muy bien! Las ruedas son redondas.', '¡Qué coche tan limpio!', 'Toca el claxon.', '¡Una vaca en el camino!', 'Deja el dedo puesto para echar gasolina.', '¡Falta gasolina!', '¡Depósito lleno!', 'Frótalo con el dedo.', '¡Qué coche tan sucio!', '¡Se ha pinchado una rueda!', '¡Hemos llegado!', 'Toca las cosas de la maleta.');
  const f = {}; for (const t of L) for (const q of trozos(t)) if (!f[claveVoz(q)] || /[¡¿]/.test(q)) f[claveVoz(q)] = q; return f;
}
