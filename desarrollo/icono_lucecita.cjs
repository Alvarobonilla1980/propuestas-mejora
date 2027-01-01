// Dibuja el icono de Lucecita a partir de la ventana de la página.  Uso: node desarrollo/icono_lucecita.cjs
const {chromium} = require('playwright'), fs = require('fs'), d = __dirname + '/../worker/lucecita/';
(async () => {
  const h = fs.readFileSync(d + 'pagina.html', 'utf8'), defs = h.match(/<svg width="0".*?<\/svg>/s)[0], f = h.slice(h.indexOf('const rep='), h.indexOf('const hero='));
  const b = await chromium.launch(), p = await b.newPage({viewport: {width: 180, height: 180}});
  await p.setContent(`<body style="margin:0">${defs}<div id="x"></div><script>${f};document.getElementById('x').innerHTML=tile('on','width="180" height="180" style="display:block"')</script>`);
  await p.screenshot({path: d + 'icono.png'}); await b.close();
})();
