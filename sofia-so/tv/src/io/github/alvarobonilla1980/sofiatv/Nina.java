package io.github.alvarobonilla1980.sofiatv;

import android.content.*;
import android.media.*;
import com.k2fsa.sherpa.onnx.*;
import java.io.*;
import java.net.*;
import java.security.MessageDigest;
import java.util.*;
import java.util.concurrent.*;
import java.util.zip.*;

/**
 * La voz de niña de SOFIA. La primera opción es Marta, por internet (worker/sofia-ia.js, ruta /voz): cada frase dicha se guarda y no se vuelve a pedir.
 * Si no hay internet o saldo, habla la de reserva, dentro de la tele y sin mandar nada fuera (sherpa-onnx y una voz hecha para ella).
 * La voz pesa demasiado para ir en cada actualización: se baja una sola vez, se comprueba y se guarda.
 * Mientras no está, o si la tele no puede con ella, habla la voz de la tele: el que la usa recibe fallo().
 */
class Nina {
    static final int NUM = 1;
    static final String SITIO = "https://alvarobonilla1980.github.io/propuestas-mejora/descargas/voz-sofia-" + NUM + ".zip", HUELLA = "7db8b9e1594505691715d5c528f3d7ab59ffa44e9fe16e589436682c90a15a14";
    static final String VOZ = "https://sofia-ia.cumple-sofia.workers.dev/voz"; static final int RITMO = 22050; static final float AGUDA = 1.14f;   // Marta es adulta: se le sube el tono (el servidor ya la pide más despacio)
    static final int SIN = 0, BAJANDO = 1, CARGANDO = 2, LISTA = 3, LENTA = 4, NO = 5;
    /** Lo que avisa. Llega desde otros hilos. */
    interface Oyente { void va(int letra, int id); void fin(int id); void fallo(int id, String texto); void estrena(); }
    /** Quien fabrica el sonido. En las pruebas es uno de mentira. */
    interface Motor { float[] haz(String t); int ritmo(); void suelta(); }

    final Context c; final Oyente o; final SharedPreferences p; final File casa, dichas, marta; Motor motor; String sitioVoz = VOZ; volatile long descansa; volatile int red = -1;   // red: -1 sin probar, 1 va, 0 no llega, 2 se acabó por hoy, 3 sin saldo o sin clave
    Motor nada; String sitio = SITIO, huella = HUELLA;
    final ExecutorService hilo = Executors.newSingleThreadExecutor(), baja = Executors.newSingleThreadExecutor();
    volatile int estado, turno, ciento; volatile float lento; volatile AudioTrack pista; volatile boolean cerrada;

    Nina(Context c, Oyente o) {
        this.c = c; this.o = o; p = c.getSharedPreferences("nina", 0); casa = new File(c.getFilesDir(), "voz-" + NUM); dichas = new File(c.getCacheDir(), "dichas-" + NUM); marta = new File(c.getFilesDir(), "marta-1");
        estado = p.getInt("no", 0) == NUM ? NO : p.getInt("lenta", 0) == NUM ? LENTA : new File(casa, "voz.onnx").exists() ? CARGANDO : SIN;
    }
    boolean quiere() { return p.getBoolean("quiere", true); }
    /** ¿Habla ella? Si aún se está cargando, sí: espera un momento. */
    boolean habla() { return quiere() && (estado == LISTA || estado == CARGANDO || hayMarta()); }
    boolean hayMarta() { return sitioVoz != null && ahora() >= descansa; }
    /** Elegirla a mano borra lo de «va lenta» y «no puede», por si acaso ahora sí. */
    void elige(boolean si) {
        SharedPreferences.Editor e = p.edit().putBoolean("quiere", si); if (si && estado >= LENTA) { e.remove("lenta").remove("no").remove("veces"); lento = 0; estado = motor != null ? LISTA : new File(casa, "voz.onnx").exists() ? CARGANDO : SIN; }
        e.commit(); if (si) arranca(); else calla();
    }
    void arranca() {
        if (!quiere() || cerrada) return;
        if (estado == SIN) { estado = BAJANDO; ciento = 0; baja.execute(new Runnable() { public void run() { trae(); } }); }
        else if (estado == CARGANDO) hilo.execute(new Runnable() { public void run() { carga(); } });
    }

    // ---------- Traerla ----------
    void trae() {
        File z = new File(c.getCacheDir(), "voz.zip"), t = new File(c.getFilesDir(), "voz-tmp");
        try {
            for (File f : c.getFilesDir().listFiles()) if (f.getName().startsWith("voz-")) borra(f);   // las de antes
            MessageDigest m = MessageDigest.getInstance("SHA-256"); HttpURLConnection u = (HttpURLConnection) new URL(sitio).openConnection(); u.setConnectTimeout(20000); u.setReadTimeout(30000);
            long todo = u.getContentLength(), va = 0; byte[] b = new byte[65536]; InputStream e = u.getInputStream(); OutputStream s = new FileOutputStream(z);
            try { for (int n; (n = e.read(b)) > 0; ) { if (cerrada) throw new IOException("cerrada"); s.write(b, 0, n); m.update(b, 0, n); va += n; if (todo > 0) ciento = (int) (va * 100 / todo); } } finally { s.close(); e.close(); u.disconnect(); }
            StringBuilder h = new StringBuilder(); for (byte x : m.digest()) h.append(String.format("%02x", x)); if (!h.toString().equals(huella)) throw new IOException("no es la voz");
            ZipInputStream q = new ZipInputStream(new BufferedInputStream(new FileInputStream(z)));
            try { for (ZipEntry x; (x = q.getNextEntry()) != null; ) { File f = new File(t, x.getName()); if (!f.getCanonicalPath().startsWith(t.getCanonicalPath() + File.separator)) throw new IOException("ruta"); if (x.isDirectory()) { f.mkdirs(); continue; }
                f.getParentFile().mkdirs(); OutputStream w = new FileOutputStream(f); try { for (int n; (n = q.read(b)) > 0; ) w.write(b, 0, n); } finally { w.close(); } } } finally { q.close(); }
            if (!t.renameTo(casa)) throw new IOException("guardar"); estado = CARGANDO;
            hilo.execute(new Runnable() { public void run() { if (carga() && red != 1) o.estrena(); } });
        } catch (Exception e) { borra(t); estado = SIN; } finally { z.delete(); }   // se intenta otra vez la próxima vez que se abra
    }
    static void borra(File f) { File[] l = f.listFiles(); if (l != null) for (File x : l) borra(x); f.delete(); }

    // ---------- Cargarla ----------
    boolean carga() {
        if (motor != null) return true; if (estado != CARGANDO || cerrada) return false;
        // Si la biblioteca se cae, se lleva la app por delante. A la segunda vez, no se vuelve a intentar.
        int v = p.getInt("veces", 0); if (v >= 2) { p.edit().putInt("no", NUM).remove("veces").commit(); estado = NO; return false; } p.edit().putInt("veces", v + 1).commit();
        try { motor = crea(); motor.haz("Hola."); estado = LISTA; } catch (Throwable e) { motor = null; estado = NO; p.edit().putInt("no", NUM).commit(); }
        p.edit().remove("veces").commit(); return motor != null;
    }
    Motor crea() throws IOException {
        System.loadLibrary("onnxruntime"); System.loadLibrary("sherpa-onnx-jni");
        BufferedReader r = new BufferedReader(new FileReader(new File(casa, "voz.txt"))); final String[] a; try { a = r.readLine().trim().split(" "); } finally { r.close(); }   // quién, prisa, tono y vida (cuánto sube y baja la voz)
        final int quien = Integer.parseInt(a[0]); final float prisa = Float.parseFloat(a[1]), tono = Float.parseFloat(a[2]), vida = a.length > 3 ? Float.parseFloat(a[3]) : .667f;
        OfflineTtsConfig g = new OfflineTtsConfig(); g.model.numThreads = Math.max(1, Math.min(4, Runtime.getRuntime().availableProcessors())); g.model.vits.model = casa + "/voz.onnx"; g.model.vits.tokens = casa + "/tokens.txt"; g.model.vits.noiseScale = vida; g.model.vits.dataDir = casa + "/espeak-ng-data";
        final OfflineTts t = new OfflineTts(g); if (!t.vale()) throw new IOException("motor"); final int ritmo = Math.round(t.ritmo() * tono);
        return new Motor() { public float[] haz(String x) { return t.genera(x, quien, prisa / tono); } public int ritmo() { return ritmo; } public void suelta() { t.suelta(); } };
    }

    // ---------- Hablar ----------
    /** Trozos que se fabrican de uno en uno: frases, y el primero corto para empezar antes. */
    static List<int[]> parte(String t) {
        List<int[]> l = new ArrayList<>(); int a = 0, n = t.length();
        while (a < n) {
            int b = a, coma = -1; for (; b < n; b++) { char x = t.charAt(b); boolean hueco = b + 1 >= n || t.charAt(b + 1) == ' '; if (hueco && (x == '.' || x == '?' || x == '!' || x == '…') && b - a > 2) break; if (hueco && (x == ',' || x == ':' || x == ';') && b - a > 24 && coma < 0) coma = b; if (b - a > 160 && x == ' ') break; }
            if (coma > 0 && (l.isEmpty() ? b - a > 60 : b - a > 120)) b = coma; b = Math.min(n, b + 1); while (b < n && t.charAt(b) == ' ') b++;
            if (!t.substring(a, b).trim().isEmpty()) l.add(new int[] { a, b }); a = b;
        }
        return l;
    }
    static final String[][] SUENA = { { "SOFIA", "Sofía" }, { "SOFÍA", "Sofía" }, { "YouTube", "yutube" }, { "Netflix", "Nétflix" }, { "Spotify", "Espótifai" }, { "Disney", "Disni" }, { "Prime Video", "Praim Vídeo" }, { "Wi-?Fi", "wifi" }, { "km/h", "kilómetros por hora" }, { "°", " grados" }, { "IA", "i a" } };
    /** Como se escribe para que lo diga bien. */
    static String suena(String t) { for (String[] s : SUENA) t = t.replaceAll("(?<![\\p{L}])" + s[0] + "(?![\\p{L}])", s[1]); t = t.replaceAll("[«»\"()\\[\\]*_]", "").replace("…", ".").trim(); return t.matches(".*[.?!,;:]$") ? t : t + "."; }

    void calla() { turno++; AudioTrack a = pista; if (a != null) try { a.pause(); a.flush(); } catch (RuntimeException e) { } }
    void di(final String t, final int id) {
        calla(); final int yo = turno; if (cerrada) return;
        hilo.execute(new Runnable() { public void run() {
            if (yo != turno) return; List<int[]> l = parte(t); Dicho d = new Dicho(t, id, yo, RITMO); Thread s = new Thread(d); boolean suena = false; int faltan = t.length();
            for (int[] x : l) {
                if (yo != turno) break; byte[] w; try { w = sonido(t.substring(x[0], x[1])); } catch (Throwable e) { w = null; }
                if (w == null) { if (!suena) { o.fallo(id, t); return; } break; }
                d.cola.add(new Trozo(w, x[0], x[1])); d.hecho += w.length / 2; faltan -= x[1] - x[0];
                // Si fabrica más despacio de lo que habla, guarda un poco antes de empezar para no cortarse
                if (!suena && (faltan <= 0 || d.hecho >= (tira - 1) * faltan * .068f * d.ritmo)) { suena = true; s.start(); }
            }
            d.cola.add(new Trozo(null, 0, 0)); if (!suena) s.start();
            tira = 0; if (lento > 2.2f && estado == LISTA) { estado = LENTA; p.edit().putInt("lenta", NUM).commit(); }   // esta tele no puede: la próxima, la otra voz
        } });
    }
    int medidas; float tira;   // tira: lo que tarda la que está hablando ahora (0 si es Marta o estaba guardado)
    /** El sonido de un trozo, a RITMO: Marta guardada, Marta por internet o la de la tele. */
    byte[] sonido(String t) throws IOException {
        String s = claro(t); File f = fichero(marta, s); byte[] b = lee(f); if (b != null) return b;
        if (hayMarta()) { b = pide(s); if (b != null) { guarda(f, b, 400); return b; } }
        s = suena(t); b = lee(fichero(dichas, s)); if (b != null) return b; if (!carga()) return null; b = haz(s); tira = lento; return b;
    }
    /** Le pide a Marta una frase. null si no puede; entonces no se insiste en un rato, para no hacer esperar. */
    byte[] pide(String t) {
        if (t.length() > 260) return null; HttpURLConnection u = null;
        try {
            u = (HttpURLConnection) new URL(sitioVoz).openConnection(); u.setConnectTimeout(3000); u.setReadTimeout(7000); u.setDoOutput(true); u.setRequestProperty("Content-Type", "application/json");
            OutputStream s = u.getOutputStream(); s.write(new org.json.JSONObject().put("t", t).toString().getBytes("UTF-8")); s.close(); int k = u.getResponseCode();
            if (k != 200) { String e = new String(todo(u.getErrorStream()), "UTF-8"); if (k == 400) return null; red = e.contains("hoy") ? 2 : e.contains("saldo") || e.contains("\"sin\"") ? 3 : 0; descansa = ahora() + (red == 0 ? e.contains("espera") ? 30000 : 120000 : 3600000); return null; }
            byte[] b = todo(u.getInputStream()); int r = Integer.parseInt(u.getHeaderField("x-ritmo")); if (b.length < 2000) throw new IOException("corto"); red = 1; return aguda(b, r);
        } catch (Exception e) { red = 0; descansa = ahora() + 120000; return null; } finally { if (u != null) u.disconnect(); }
    }
    static byte[] todo(InputStream e) throws IOException { ByteArrayOutputStream s = new ByteArrayOutputStream(); if (e == null) return new byte[0]; byte[] b = new byte[16384]; try { for (int n; (n = e.read(b)) > 0; ) s.write(b, 0, n); } finally { e.close(); } return s.toByteArray(); }
    /** La pasa a RITMO y más aguda, e iguala el volumen. */
    static byte[] aguda(byte[] b, int ritmo) {
        int n = b.length / 2; float[] x = new float[n]; float m = 1500; for (int i = 0; i < n; i++) { x[i] = (short) ((b[i * 2] & 255) | b[i * 2 + 1] << 8); m = Math.max(m, Math.abs(x[i])); }
        double paso = ritmo * (double) AGUDA / RITMO; int l = (int) ((n - 1) / paso); byte[] r = new byte[l * 2]; for (int i = 0; i < l; i++) { double d = i * paso; int k = (int) d; int s = (int) ((x[k] + (x[k + 1] - x[k]) * (d - k)) / m * 27000); r[i * 2] = (byte) s; r[i * 2 + 1] = (byte) (s >> 8); }
        return r;
    }
    /** Como se escribe para Marta, que ya sabe decir los nombres en inglés. */
    static String claro(String t) { return t.replaceAll("(?<!\\p{L})SOF[IÍ]A(?!\\p{L})", "Sofía").replaceAll("[«»\"\\[\\]*_]", "").replaceAll("\\s+", " ").trim(); }
    /** Lo que hace falta justo cuando no hay internet: se pide una vez, con calma, y se queda guardado. */
    void prepara(final String[] l) {
        baja.execute(new Runnable() { public void run() { for (String t : l) for (int[] x : parte(t)) { if (cerrada || !quiere() || !hayMarta()) return; String s = claro(t.substring(x[0], x[1])); File f = fichero(marta, s); if (f.exists()) continue; byte[] b = pide(s); if (b == null) return; guarda(f, b, 400); } } });
    }
    static byte[] lee(File f) { if (!f.exists()) return null; try { byte[] b = todo(new FileInputStream(f)); f.setLastModified(System.currentTimeMillis()); return b.length > 1 ? b : null; } catch (IOException e) { return null; } }
    /** Guarda lo dicho; si hay más de tope, quita lo que hace más que no se dice. */
    static synchronized void guarda(File f, byte[] b, int tope) {
        try {
            File d = f.getParentFile(); d.mkdirs(); File[] l = d.listFiles(); if (l != null && l.length > tope) { Arrays.sort(l, new Comparator<File>() { public int compare(File x, File y) { return Long.compare(x.lastModified(), y.lastModified()); } }); for (int i = 0; i < tope / 4; i++) l[i].delete(); }
            File g = new File(d, "tmp"); OutputStream x = new FileOutputStream(g); try { x.write(b); } finally { x.close(); } g.renameTo(f);
        } catch (IOException e) { }
    }
    static File fichero(File d, String t) { return new File(d, Integer.toHexString(t.hashCode()) + "-" + t.length()); }
    /** La de la tele. Lo corto se guarda: la próxima vez sale al momento. */
    byte[] haz(String t) {
        long a = ahora(); float[] w = motor.haz(t); if (w.length == 0) return null;
        float r = (ahora() - a) / 1000f / (w.length / (float) motor.ritmo()); lento = medidas++ == 0 ? r : lento * .7f + r * .3f;
        float m = .05f; for (float x : w) m = Math.max(m, Math.abs(x)); byte[] b = new byte[w.length * 2]; for (int i = 0; i < w.length; i++) { int s = (int) (w[i] / m * 27000); b[i * 2] = (byte) s; b[i * 2 + 1] = (byte) (s >> 8); }
        if (t.length() <= 80) guarda(fichero(dichas, t), b, 150);
        return b;
    }
    static long ahora() { return System.nanoTime() / 1000000; }
    static class Trozo { final byte[] w; final int a, b, n; long desde; Trozo(byte[] w, int a, int b) { this.w = w; n = w == null ? 0 : w.length / 2; this.a = a; this.b = b; } }
    /** Hace sonar los trozos según llegan y avisa de por qué letra va. */
    class Dicho implements Runnable {
        final String t; final int id, yo, ritmo; final LinkedBlockingQueue<Trozo> cola = new LinkedBlockingQueue<>(); volatile int hecho; int ultima = -1;
        Dicho(String t, int id, int yo, int ritmo) { this.t = t; this.id = id; this.yo = yo; this.ritmo = ritmo; }
        void avisa(List<Trozo> l, long suena) {
            for (Trozo x : l) if (suena < x.desde + x.n || x == l.get(l.size() - 1)) {
                int k = x.a + (int) ((x.b - x.a) * Math.min(1f, Math.max(0, suena - x.desde) / (float) x.n)); while (k < t.length() && t.charAt(k) != ' ') k++;
                if (k != ultima) { ultima = k; o.va(k, id); } return; }
        }
        public void run() {
            AudioTrack a = null; long puesto = 0;
            try {
                int n = Math.max(AudioTrack.getMinBufferSize(ritmo, AudioFormat.CHANNEL_OUT_MONO, AudioFormat.ENCODING_PCM_16BIT), ritmo); n += n & 1;   // medio segundo; tiene que ser par
                a = new AudioTrack(AudioManager.STREAM_MUSIC, ritmo, AudioFormat.CHANNEL_OUT_MONO, AudioFormat.ENCODING_PCM_16BIT, n, AudioTrack.MODE_STREAM); if (yo != turno) return; pista = a; a.play();
                List<Trozo> l = new ArrayList<>(); int q = ritmo / 20 * 2;
                while (yo == turno) {
                    Trozo x = cola.poll(60, TimeUnit.MILLISECONDS); if (x == null) { if (!l.isEmpty()) avisa(l, a.getPlaybackHeadPosition()); continue; } if (x.w == null) break; x.desde = puesto; l.add(x);
                    for (int i = 0; i < x.w.length && yo == turno; ) { int k = a.write(x.w, i, Math.min(q, x.w.length - i)); if (k <= 0) { android.util.Log.w("SOFIA", "sonido " + k); return; } i += k; puesto += k / 2; avisa(l, a.getPlaybackHeadPosition()); }
                }
                a.stop(); long tope = ahora() + 1500; int antes = -1;   // lo que queda por sonar
                while (yo == turno && !l.isEmpty() && a.getPlaybackHeadPosition() < puesto && ahora() < tope) { int h = a.getPlaybackHeadPosition(); if (h == 0 && antes > 0) break; antes = h; avisa(l, h); Thread.sleep(40); }

            } catch (Exception e) { android.util.Log.w("SOFIA", "sonido", e); } finally { if (pista == a) pista = null; if (a != null) a.release(); if (yo == turno) { if (puesto == 0 && hecho > 0) o.fallo(id, t); else o.fin(id); } }
        }
    }
    void cierra() { calla(); cerrada = true; baja.shutdown(); hilo.execute(new Runnable() { public void run() { if (motor != null) motor.suelta(); motor = null; } }); hilo.shutdown(); }
    /** Para Opciones y para la pantalla de prueba. */
    String como() { return "{\"quiere\":" + quiere() + ",\"estado\":" + estado + ",\"red\":" + red + ",\"ciento\":" + ciento + ",\"lento\":" + String.format(Locale.US, "%.2f", lento) + "}"; }
}
