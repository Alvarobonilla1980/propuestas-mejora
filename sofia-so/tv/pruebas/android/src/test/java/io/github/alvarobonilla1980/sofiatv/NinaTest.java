package io.github.alvarobonilla1980.sofiatv;

import static org.junit.Assert.*;
import android.app.Application;
import com.sun.net.httpserver.*;
import java.io.*;
import java.security.MessageDigest;
import java.util.*;
import java.util.concurrent.*;
import java.util.zip.*;
import org.junit.*;
import org.junit.runner.RunWith;
import org.robolectric.*;
import org.robolectric.annotation.Config;

/** La voz de niña con un motor de mentira: trocear, decir, callar, traerla de internet y cuándo no usarla. */
@RunWith(RobolectricTestRunner.class) @Config(sdk = 34, application = Application.class, manifest = Config.NONE)
public class NinaTest {
    final List<String> pasa = Collections.synchronizedList(new ArrayList<String>()), hecho = Collections.synchronizedList(new ArrayList<String>()); volatile CountDownLatch fin = new CountDownLatch(1), estrena = new CountDownLatch(1); volatile int tarda; volatile boolean rompe;
    final Application app = RuntimeEnvironment.getApplication();
    Nina nueva() {
        return new Nina(app, new Nina.Oyente() {
            public void va(int l, int id) { pasa.add("va " + l + " " + id); } public void fin(int id) { pasa.add("fin " + id); fin.countDown(); }
            public void fallo(int id, String t) { pasa.add("fallo " + id); fin.countDown(); } public void estrena() { estrena.countDown(); }
        }) { @Override Motor crea() { if (rompe) throw new UnsatisfiedLinkError("x"); return new Motor() {
            public float[] haz(String t) { hecho.add(t); if (tarda > 0) try { Thread.sleep(tarda); } catch (InterruptedException e) { } float[] w = new float[t.length() * 300]; Arrays.fill(w, .5f); return w; } public int ritmo() { return 22050; } public void suelta() { } }; } };
    }
    void hay() throws IOException { File d = new File(app.getFilesDir(), "voz-" + Nina.NUM); d.mkdirs(); new FileOutputStream(new File(d, "voz.onnx")).close(); }
    static String trozos(String t) { StringBuilder b = new StringBuilder(); int a = 0; for (int[] x : Nina.parte(t)) { assertEquals(a, x[0]); a = x[1]; b.append(t, x[0], x[1]).append('|'); } assertEquals(t.length(), a); return b.toString(); }
    @Test public void trocea() {
        assertEquals("Hola. |¿Qué tal? |Bien|", trozos("Hola. ¿Qué tal? Bien")); assertEquals("Hay 3.5 grados.|", trozos("Hay 3.5 grados."));
        assertEquals("El cielo se ve azul casi siempre, |porque el aire reparte la luz del sol por todas partes.|", trozos("El cielo se ve azul casi siempre, porque el aire reparte la luz del sol por todas partes."));
        StringBuilder l = new StringBuilder(); for (int i = 0; i < 90; i++) l.append("palabra "); for (int[] x : Nina.parte(l.toString())) assertTrue(x[1] - x[0] < 175); assertEquals(0, Nina.parte("").size());
    }
    @Test public void suena() { assertEquals("Busco Estopa en yutube.", Nina.suena("Busco «Estopa» en YouTube.")); assertEquals("Soy Sofía.", Nina.suena("Soy SOFIA")); assertEquals("DIARIO y pianista.", Nina.suena("DIARIO y pianista")); }
    @Test public void habla() throws Exception {
        hay(); Nina n = nueva(); assertTrue(n.habla()); n.di("Hola a todos. Esto va bien.", 5); assertTrue(fin.await(9, TimeUnit.SECONDS)); assertEquals("fin 5", pasa.get(pasa.size() - 1)); assertEquals(Nina.LISTA, n.estado); assertTrue(hecho.contains("Hola a todos."));
        int a = -1; for (String x : pasa) if (x.startsWith("va")) { int k = Integer.parseInt(x.split(" ")[1]); assertTrue(pasa.toString(), k > a); a = k; } assertTrue(pasa.toString(), a >= 0);
        int k = hecho.size(); fin = new CountDownLatch(1); n.di("Hola a todos.", 6); assertTrue(fin.await(9, TimeUnit.SECONDS)); assertEquals("lo ya dicho sale guardado", k, hecho.size());
        tarda = 150; pasa.clear(); fin = new CountDownLatch(1); n.di("Uno, que se corta enseguida. Dos. Tres. Cuatro.", 7); Thread.sleep(60); n.di("Otra cosa.", 8); assertTrue(fin.await(9, TimeUnit.SECONDS)); assertFalse(pasa.toString(), pasa.contains("fin 7")); assertTrue(pasa.contains("fin 8")); n.cierra();
    }
    @Test public void siNoPuede() throws Exception {
        hay(); rompe = true; Nina n = nueva(); n.di("Hola", 1); assertTrue(fin.await(9, TimeUnit.SECONDS)); assertTrue(pasa.contains("fallo 1")); assertEquals(Nina.NO, n.estado); assertFalse(n.habla()); assertFalse("se acuerda", nueva().habla());
        rompe = false; n.elige(true); fin = new CountDownLatch(1); assertTrue(n.habla()); n.di("Hola", 2); assertTrue(fin.await(9, TimeUnit.SECONDS)); assertTrue(pasa.contains("fin 2")); n.elige(false); assertFalse(n.habla());
    }
    @Test public void seCayoDosVeces() throws Exception { hay(); app.getSharedPreferences("nina", 0).edit().putInt("veces", 2).commit(); Nina n = nueva(); assertFalse(n.carga()); assertEquals(Nina.NO, n.estado); assertTrue(hecho.isEmpty()); }
    @Test public void vaLenta() throws Exception { hay(); tarda = 900; Nina n = nueva(); n.di("Hola, qué tal.", 1); assertTrue(fin.await(20, TimeUnit.SECONDS)); Thread.sleep(200); assertEquals(Nina.LENTA, n.estado); assertFalse(n.habla()); assertEquals(Nina.LENTA, nueva().estado); }
    @Test public void laTrae() throws Exception {
        ByteArrayOutputStream o = new ByteArrayOutputStream(); ZipOutputStream z = new ZipOutputStream(o); for (String x : new String[] { "voz.onnx", "voz.txt", "espeak-ng-data/lang/es" }) { z.putNextEntry(new ZipEntry(x)); z.write(x.getBytes()); z.closeEntry(); } z.close(); final byte[] b = o.toByteArray();
        StringBuilder h = new StringBuilder(); for (byte x : MessageDigest.getInstance("SHA-256").digest(b)) h.append(String.format("%02x", x));
        HttpServer s = HttpServer.create(new java.net.InetSocketAddress("127.0.0.1", 0), 0); s.createContext("/", new HttpHandler() { public void handle(HttpExchange e) throws IOException { e.sendResponseHeaders(200, b.length); e.getResponseBody().write(b); e.close(); } }); s.start();
        try {
            Nina n = nueva(); n.sitio = "http://127.0.0.1:" + s.getAddress().getPort() + "/v.zip"; n.huella = "otra"; n.estado = Nina.BAJANDO; n.trae(); assertEquals("si no es la suya, no", Nina.SIN, n.estado); assertFalse(n.casa.exists());
            n.huella = h.toString(); n.arranca(); assertTrue(estrena.await(9, TimeUnit.SECONDS)); assertEquals(Nina.LISTA, n.estado); assertTrue(new File(n.casa, "espeak-ng-data/lang/es").exists()); assertEquals(0, new File(app.getCacheDir(), "voz.zip").length());
        } finally { s.stop(0); }
    }
}
