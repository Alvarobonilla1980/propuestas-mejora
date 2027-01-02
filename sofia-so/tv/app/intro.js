/* La presentación al abrir: aparece dormida, abre los ojos y salen las letras. El dibujo es el de la marca (../../marca/marca.html).
   Cada pieza es una capa que solo se mueve, gira o crece: lo hace el chip gráfico. Cualquier botón la quita, y sin animaciones no sale. */
const INTRO = (() => {
  const u = 58 / 828, T = '#1b1140', N = 'http://www.w3.org/2000/svg', D = document.getElementById('intro'), vivas = [];
  let fin = false, reloj = 0;
  /** Una pieza del logo: dónde va (en las medidas del logo), su dibujo y su movimiento. */
  const pieza = (padre, x, y, w, h, dibujo) => { const s = document.createElementNS(N, 'svg'); s.setAttribute('viewBox', [x, y, w, h].join(' ')); s.innerHTML = dibujo; Object.assign(s.style, { left: (x + 4) * u + 'vw', top: (y + 74) * u + 'vw', width: w * u + 'vw', height: h * u + 'vw' }); padre.appendChild(s); return s; };
  const mueve = (e, pasos, desde, dura, curva) => vivas.push(e.animate(pasos, { delay: desde, duration: dura, easing: curva || 'linear', fill: 'both' }));
  const letra = (x, p) => `<g transform="translate(${x} 0)" fill="none" stroke="#fff" stroke-width="38" stroke-linecap="round" stroke-linejoin="round">${p}</g>`;
  const SALE = 'cubic-bezier(.2,.7,.3,1)', cx = 283;
  function quita() {
    if (fin) return; fin = true; clearTimeout(reloj); clearInterval(INTRO.boca); document.body.classList.remove('intro'); vivas.forEach(a => a.cancel()); D.remove();
  }
  /** habla: se llama cuando ya ha abierto los ojos. */
  function pon(habla) {
    if (!D || !D.animate) { if (D) D.remove(); fin = true; habla(); return; }
    document.body.classList.add('intro'); D.hidden = false; const L = D.querySelector('div');
    [[0, 0, 150, 200, '<path d="M125 50C114 30 96 20 73 20C43 20 21 36 21 60C21 86 46 94 73 100C102 106 127 116 127 142C127 166 104 180 73 180C48 180 29 170 18 149"/>', 1650], [424, 0, 130, 200, '<path d="M20 180V20H108M20 102H96"/>', 1900],
      [578, 0, 40, 200, '<path d="M20 20V180"/>', 1700], [652, 0, 170, 200, '<path d="M20 180L84 20L148 180M43 128H125"/>', 1500]].forEach(([x, y, w, h, p, t]) => {
      const s = pieza(L, x, y, w, h, letra(x, p)), de = `translateX(${(cx - x - w / 2) * u}vw)`; mueve(s, [{ transform: de, opacity: 0 }, { transform: de, opacity: 1, offset: .01 }, { transform: 'none', opacity: 1 }], t, 600, SALE);
    });
    mueve(pieza(L, 575, -74, 72, 76, '<path d="M601 -27L621 -52" stroke="#ec4899" stroke-width="30" stroke-linecap="round"/>'), [{ transform: 'scale(0)' }, { transform: 'scale(1.35)', offset: .6 }, { transform: 'none' }], 2400, 320);
    // Ella: cuerpo, ojos (cerrados y abiertos) y boca, juntos en una caja que se mueve
    const E = document.createElement('div'); Object.assign(E.style, { left: (cx - 125 + 4) * u + 'vw', top: 49 * u + 'vw', width: 250 * u + 'vw', height: 250 * u + 'vw' }); L.appendChild(E);
    const parte = d => { const s = document.createElementNS(N, 'svg'); s.setAttribute('viewBox', '-125 -125 250 250'); s.innerHTML = d; s.style.width = s.style.height = '100%'; E.appendChild(s); return s; };
    parte('<defs><radialGradient id="inG" cx=".34" cy=".26" r=".95"><stop offset="0" stop-color="#ff7dbb"/><stop offset=".45" stop-color="#ec4899"/><stop offset="1" stop-color="#8b2be2"/></radialGradient></defs><path d="M110.8 0C111.1 15.6 105.3 33.2 98 47.2C90.7 61.2 79.2 74.4 66.9 83.8C54.5 93.3 38.8 100.4 23.7 103.8C8.6 107.2 -8.3 107.1 -23.8 104.2C-39.3 101.4 -56.7 96.2 -69.1 86.7C-81.6 77.2 -92.4 61.8 -98.4 47.4C-104.4 33 -105.5 15.7 -105.2 0C-104.9 -15.7 -102.8 -32.3 -96.6 -46.5C-90.3 -60.7 -79.9 -75 -67.8 -85C-55.8 -95.1 -39.7 -103.2 -24.4 -106.8C-9 -110.3 9.3 -110.4 24.3 -106.3C39.3 -102.2 53.6 -92.2 65.5 -82.2C77.5 -72.2 88.7 -60 96.2 -46.3C103.7 -32.6 110.5 -15.6 110.8 0Z" fill="url(#inG)"/><ellipse cx="-44" cy="-64" rx="24" ry="13" transform="rotate(-36 -44 -64)" fill="#fff" opacity=".5"/>');
    const ojos = parte([-31, 31].map(x => `<ellipse cx="${x}" cy="-14" rx="18.5" ry="26" fill="#fff"/><ellipse cx="${x + 2.5}" cy="-12.5" rx="10.5" ry="14" fill="${T}"/><circle cx="${x + 6}" cy="-19" r="3.8" fill="#fff"/>`).join('')), boca = parte('<path d="M-23 29Q0 36 23 29Q21 55 0 55Q-21 55 -23 29Z" fill="#fff"/>');
    ojos.style.transformOrigin = '50% 44.4%'; boca.style.transformOrigin = '50% 62%';
    mueve(ojos, [{ transform: 'scaleY(.1)' }, { transform: 'none' }], 850, 140); mueve(ojos, [{ transform: 'none' }, { transform: 'scaleY(.1)' }, { transform: 'none' }], 3100, 180); vivas[vivas.length - 1].effect.updateTiming({ fill: 'none' });
    const c = `translate(${(410 - cx) * u}vw,7vw) `; mueve(E, [{ transform: c + 'scale(0)' }, { transform: c + 'scale(1.95)', offset: .5 }, { transform: c + 'scale(1.66)', offset: .75 }, { transform: c + 'scale(1.75)' }], 0, 750, 'ease-out');
    mueve(E, [{ transform: c + 'scale(1.75)' }, { transform: 'none' }], 1350, 750, SALE); vivas[vivas.length - 1].effect.updateTiming({ fill: 'forwards' });
    const P = D.querySelectorAll('p'); mueve(P[0], [{ opacity: 0, transform: 'translateY(1.2vw)' }, { opacity: 1, transform: 'none' }], 2500, 500, SALE); mueve(P[1], [{ opacity: 0 }, { opacity: .8 }], 3000, 500);
    // La boca se mueve mientras se la oye
    let n = 0; INTRO.boca = setInterval(() => { const k = document.getElementById('bola').className; boca.style.transform = k === 'habla' ? 'scaleY(' + [1.5, .8, 1.35, .6, 1.2][n++ % 5] + ')' : ''; }, 110);
    setTimeout(() => { if (!fin) habla(); }, 1600);
    reloj = setTimeout(() => { document.body.classList.remove('intro'); D.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 450, fill: 'both' }).onfinish = quita; reloj = setTimeout(quita, 700); }, 4700);
  }
  return { pon, quita, get fin() { return fin; } };
})();
