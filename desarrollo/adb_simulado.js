// Móvil Android simulado conectado por USB, para las pruebas de android/index.html (revisión con cable).
// Hace de «adbd»: pide la firma, comprueba la clave pública en el formato de Android (n0inv y rr incluidos)
// y verifica la firma RSA de verdad. Devuelve una salida inventada de getprop, dumpsys, etc.
(() => {
  const C = { CNXN: 0x4e584e43, AUTH: 0x48545541, OPEN: 0x4e45504f, OKAY: 0x59414b4f, CLSE: 0x45534c43, WRTE: 0x45545257 };
  const enc = t => new TextEncoder().encode(t);
  const big = b => { let n = 0n; for (const x of b) n = (n << 8n) | BigInt(x); return n; };
  const pot = (b, e, m) => { let r = 1n; b %= m; while (e > 0n) { if (e & 1n) r = r * b % m; b = b * b % m; e >>= 1n; } return r; };
  const SALIDA = [
    '[ro.product.manufacturer]: [samsung]', '[ro.product.model]: [SM-S911B]', '[ro.build.version.release]: [14]',
    '[ro.build.version.security_patch]: [2026-10-01]', '[ro.boot.verifiedbootstate]: [green]', '[ro.boot.flash.locked]: [1]',
    '[ro.boot.warranty_bit]: [0]', '[ro.build.tags]: [release-keys]', '[sys.boot.reason]: [reboot]',
    '@@BAT', 'Current Battery Service state:', '  AC powered: false', '  USB powered: true', '  status: 2', '  health: 2',
    '  level: 78', '  voltage: 4012', '  temperature: 287', '  technology: Li-ion', '  mSavedBatteryAsoc: 91',
    '@@PS', 'cycle_count=', 'battery_cycle=312', 'charge_full=3610000', 'charge_full_design=3900000', 'fg_asoc=', 'batt_asoc=',
    '@@DF', 'Filesystem      1K-blocks     Used Available Use% Mounted on', '/dev/block/dm-48 236143448 81234567 154908881  35% /data',
    '@@MEM', 'MemTotal:        7621352 kB', '@@SU', '@@DPM', '@@ACC', '1', '@@FIN', ''].join('\n');
  const st = window.__adb = { claves: [], publicas: 0, firmasOk: 0, ordenes: [], errores: [], salida: SALIDA };

  function nuevoAparato() {
    let bytes = new Uint8Array(0), espera = null, entrada = null, token = null, trozos = [], remoto = 77, local = 0;
    const empuja = b => { const t = new Uint8Array(bytes.length + b.length); t.set(bytes); t.set(b, bytes.length); bytes = t; if (espera) { const f = espera; espera = null; f(); } };
    const msg = (cmd, a0, a1, d = new Uint8Array(0)) => {
      const h = new DataView(new ArrayBuffer(24)); let s = 0; for (const x of d) s = (s + x) >>> 0;
      [cmd, a0, a1, d.length, s, (cmd ^ 0xffffffff) >>> 0].forEach((v, i) => h.setUint32(i * 4, v >>> 0, true));
      empuja(new Uint8Array(h.buffer)); if (d.length) empuja(d);
    };
    const reto = () => { token = crypto.getRandomValues(new Uint8Array(20)); msg(C.AUTH, 1, 0, token); };
    const esperado = () => {
      const asn = [0x30, 0x21, 0x30, 0x09, 0x06, 0x05, 0x2b, 0x0e, 0x03, 0x02, 0x1a, 0x05, 0x00, 0x04, 0x14];
      const m = new Uint8Array(256), r = 256 - 3 - asn.length - token.length; m[1] = 1; m.fill(0xff, 2, 2 + r); m.set(asn, 3 + r); m.set(token, 3 + r + asn.length);
      return big(m);
    };
    const procesa = (cmd, a0, a1, d) => {
      if (cmd === C.CNXN) return reto();
      if (cmd === C.AUTH && a0 === 2) {
        if (st.claves.some(n => pot(big(d), 65537n, n) === esperado())) { st.firmasOk++; return msg(C.CNXN, 0x01000001, 4096, enc('device::ro.product.model=SM-S911B;\0')); }
        return reto();
      }
      if (cmd === C.AUTH && a0 === 3) {
        const txt = new TextDecoder().decode(d);
        if (!txt.endsWith('\0')) st.errores.push('la clave pública no acaba en \\0');
        const raw = Uint8Array.from(atob(txt.split(' ')[0]), c => c.charCodeAt(0));
        if (raw.length !== 524) st.errores.push('la clave pública no mide 524 bytes');
        const v = new DataView(raw.buffer), M = 1n << 32n;
        if (v.getUint32(0, true) !== 64) st.errores.push('longitud en palabras incorrecta');
        let n = 0n, rr = 0n;
        for (let i = 63; i >= 0; i--) { n = (n << 32n) | BigInt(v.getUint32(8 + i * 4, true)); rr = (rr << 32n) | BigInt(v.getUint32(264 + i * 4, true)); }
        if ((BigInt(v.getUint32(4, true)) * (n % M)) % M !== M - 1n) st.errores.push('n0inv incorrecto');
        if (rr !== (1n << 4096n) % n) st.errores.push('rr incorrecto');
        if (v.getUint32(520, true) !== 65537) st.errores.push('exponente incorrecto');
        st.claves.push(n); st.publicas++;
        return msg(C.CNXN, 0x01000001, 4096, enc('device::\0'));
      }
      if (cmd === C.OPEN) {
        local = a0; st.ordenes.push(new TextDecoder().decode(d));
        const out = enc(st.salida); trozos = [out.slice(0, 700), out.slice(700)];
        msg(C.OKAY, remoto, local); return msg(C.WRTE, remoto, local, trozos.shift());
      }
      if (cmd === C.OKAY && a1 === remoto) { if (trozos.length) return msg(C.WRTE, remoto, local, trozos.shift()); return msg(C.CLSE, remoto, local); }
    };
    const ep = [{ direction: 'in', type: 'bulk', endpointNumber: 1 }, { direction: 'out', type: 'bulk', endpointNumber: 2 }];
    const conf = { interfaces: [{ interfaceNumber: 0, alternates: [{ alternateSetting: 0, interfaceClass: 255, interfaceSubclass: 66, interfaceProtocol: 1, endpoints: ep }] }] };
    return {
      productName: 'SM-S911B', configuration: null,
      async open() {}, async close() {}, async selectConfiguration() { this.configuration = conf; },
      async claimInterface() {}, async releaseInterface() {}, async selectAlternateInterface() {},
      async transferOut(n, data) {
        const b = new Uint8Array(data.buffer ? data.buffer.slice(data.byteOffset || 0, (data.byteOffset || 0) + data.byteLength) : data);
        if (!entrada) {
          if (b.length !== 24) { st.errores.push('cabecera de ' + b.length + ' bytes'); return { status: 'ok', bytesWritten: b.length }; }
          const h = new DataView(b.buffer);
          entrada = { cmd: h.getUint32(0, true), a0: h.getUint32(4, true), a1: h.getUint32(8, true), len: h.getUint32(12, true), suma: h.getUint32(16, true), magia: h.getUint32(20, true) };
          if (entrada.magia !== ((entrada.cmd ^ 0xffffffff) >>> 0)) st.errores.push('magia incorrecta');
          if (!entrada.len) { const e = entrada; entrada = null; procesa(e.cmd, e.a0, e.a1, new Uint8Array(0)); }
        } else {
          const e = entrada; entrada = null;
          let s = 0; for (const x of b) s = (s + x) >>> 0;
          if (b.length !== e.len || s !== e.suma) st.errores.push('datos o suma incorrectos');
          procesa(e.cmd, e.a0, e.a1, b);
        }
        return { status: 'ok', bytesWritten: b.length };
      },
      async transferIn(n, len) {
        while (!bytes.length) await new Promise(r => { espera = r; });
        const b = bytes.slice(0, len); bytes = bytes.slice(b.length);
        return { status: 'ok', data: new DataView(b.buffer) };
      },
    };
  }
  Object.defineProperty(navigator, 'usb', { value: { requestDevice: async () => nuevoAparato() }, configurable: true });
})();
