// Servidor intermedio (Cloudflare Worker) entre la app y la API de OpenAI (ChatGPT).
// Guarda tu clave de OpenAI para que no esté en el móvil ni en la página.
//
// Variables que hay que poner en Cloudflare (Settings → Variables and Secrets):
//   OPENAI_API_KEY  (secreto)  tu clave de platform.openai.com
//   APP_TOKEN       (secreto)  una contraseña que inventes; la pegarás también en la app
//   ALLOWED_ORIGIN             https://alvarobonilla1980.github.io
// Opcionales:
//   TEXT_MODEL   modelo de texto  (por defecto gpt-5.6-luna)
//   IMAGE_MODEL  modelo de imagen (por defecto gpt-image-2.6-sunburst)
//   IMAGE_SIZE   tamaño de la foto (por defecto auto)
//   IMAGE_QUALITY calidad (low | medium | high; por defecto medium)

const DEF_TEXT = 'gpt-5.6-luna';
const DEF_IMAGE = 'gpt-image-2.6-sunburst';

export default {
  async fetch(req, env) {
    const origin = req.headers.get('Origin') || '';
    const allowed = (env.ALLOWED_ORIGIN || '').split(',').map(s => s.trim()).filter(Boolean);
    const ok = allowed.includes('*') || allowed.includes(origin);
    const cors = {
      'Access-Control-Allow-Origin': ok ? origin || '*' : 'null',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'content-type, x-app-token',
      'Access-Control-Max-Age': '86400',
      'Vary': 'Origin',
    };
    const json = (o, status = 200) =>
      new Response(JSON.stringify(o), { status, headers: { ...cors, 'content-type': 'application/json; charset=utf-8' } });

    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    if (!ok) return json({ error: 'Esta app no tiene permiso (revisa ALLOWED_ORIGIN).' }, 403);
    if (!env.OPENAI_API_KEY) return json({ error: 'Falta OPENAI_API_KEY en Cloudflare.' }, 500);
    if (!env.APP_TOKEN || req.headers.get('x-app-token') !== env.APP_TOKEN)
      return json({ error: 'La clave de la app no coincide con APP_TOKEN.' }, 401);

    const path = new URL(req.url).pathname.replace(/\/+$/, '');
    const auth = { authorization: 'Bearer ' + env.OPENAI_API_KEY };

    try {
      if (path === '/ping') {
        return json({ ok: true, texto: env.TEXT_MODEL || DEF_TEXT, imagen: env.IMAGE_MODEL || DEF_IMAGE });
      }
      if (req.method !== 'POST') return json({ error: 'Usa POST.' }, 405);

      // Redactar: texto + fotos → texto
      if (path === '/texto') {
        const { prompt, images = [] } = await req.json();
        if (!prompt) return json({ error: 'Falta el texto.' }, 400);
        const content = [{ type: 'input_text', text: String(prompt).slice(0, 60000) }];
        for (const url of images.slice(0, 5)) {
          if (typeof url === 'string' && url.startsWith('data:image/')) content.push({ type: 'input_image', image_url: url });
        }
        const r = await fetch('https://api.openai.com/v1/responses', {
          method: 'POST',
          headers: { ...auth, 'content-type': 'application/json' },
          body: JSON.stringify({ model: env.TEXT_MODEL || DEF_TEXT, input: [{ role: 'user', content }] }),
        });
        const d = await r.json().catch(() => ({}));
        if (!r.ok) return json({ error: (d.error && d.error.message) || 'Error de OpenAI ' + r.status }, r.status);
        let text = d.output_text || '';
        if (!text) for (const it of d.output || []) for (const c of it.content || []) if (c.type === 'output_text') text += c.text;
        return json({ text });
      }

      // Foto del después: foto del antes + instrucciones → foto editada
      if (path === '/imagen') {
        const { prompt, image } = await req.json();
        if (!prompt || typeof image !== 'string' || !image.startsWith('data:image/'))
          return json({ error: 'Faltan la foto o las instrucciones.' }, 400);
        const [meta, b64] = image.split(',');
        const type = (meta.match(/data:(image\/[a-z]+)/) || [])[1] || 'image/jpeg';
        const bytes = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
        const fd = new FormData();
        fd.append('model', env.IMAGE_MODEL || DEF_IMAGE);
        fd.append('prompt', String(prompt).slice(0, 30000));
        fd.append('image[]', new Blob([bytes], { type }), 'antes.' + (type.split('/')[1] || 'jpg'));
        fd.append('size', env.IMAGE_SIZE || 'auto');
        fd.append('quality', env.IMAGE_QUALITY || 'medium');
        fd.append('output_format', 'jpeg');
        const r = await fetch('https://api.openai.com/v1/images/edits', { method: 'POST', headers: auth, body: fd });
        const d = await r.json().catch(() => ({}));
        if (!r.ok) return json({ error: (d.error && d.error.message) || 'Error de OpenAI ' + r.status }, r.status);
        const out = d.data && d.data[0] && d.data[0].b64_json;
        if (!out) return json({ error: 'OpenAI no ha devuelto ninguna imagen.' }, 502);
        return json({ image: 'data:image/jpeg;base64,' + out });
      }

      return json({ error: 'Ruta desconocida.' }, 404);
    } catch (e) {
      return json({ error: String((e && e.message) || e) }, 500);
    }
  },
};
