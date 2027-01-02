package io.github.alvarobonilla1980.sofiatv;

import static org.junit.Assert.*;
import static org.robolectric.Shadows.shadowOf;
import android.app.*;
import android.content.*;
import android.media.AudioManager;
import android.os.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.*;
import org.junit.*;
import org.junit.runner.RunWith;
import org.robolectric.*;
import org.robolectric.android.controller.*;
import org.robolectric.annotation.Config;
import org.robolectric.shadows.*;

/** Los recados del iPhone, con conexiones de verdad. */
@RunWith(RobolectricTestRunner.class) @Config(manifest = Config.NONE, sdk = 34)
public class RecadosTest {
    static int puerto() throws Exception { try (ServerSocket s = new ServerSocket(0)) { return s.getLocalPort(); } }
    static String[] pide(int p, String ruta, String tipo, String cuerpo) throws Exception {
        for (int n = 0; ; n++) try {
            HttpURLConnection c = (HttpURLConnection) new URL("http://127.0.0.1:" + p + ruta).openConnection(Proxy.NO_PROXY); c.setReadTimeout(5000);
            if (cuerpo != null) { c.setDoOutput(true); c.setRequestProperty("Content-Type", tipo); c.getOutputStream().write(cuerpo.getBytes(StandardCharsets.UTF_8)); }
            int k = c.getResponseCode(); java.io.InputStream i = k < 400 ? c.getInputStream() : c.getErrorStream(); return new String[] { "" + k, new String(i.readAllBytes(), StandardCharsets.UTF_8) };
        } catch (ConnectException e) { if (n > 40) throw e; Thread.sleep(50); }
    }
    @Test public void servidor() throws Exception {
        final List<String> l = Collections.synchronizedList(new ArrayList<String>()); int p = puerto(); String k = Recados.claveNueva(); assertTrue(k, k.matches("[a-z2-9]{10}")); assertNotEquals(k, Recados.claveNueva());
        Recados r = new Recados(k, "la página", new Recados.Oyente() { public String llega(String t) { l.add(t); return "Vale ñ"; } }); r.arranca(p);
        assertArrayEquals(new String[] { "200", "la página" }, pide(p, "/" + k, null, null)); assertEquals("404", pide(p, "/", null, null)[0]); assertEquals("404", pide(p, "/otraclave1", "application/json", "{\"texto\":\"no\"}")[0]);
        assertArrayEquals(new String[] { "200", "Vale ñ" }, pide(p, "/" + k, "application/json", "{\"texto\":\"pon música\\nde Estopa\"}")); pide(p, "/" + k, "application/x-www-form-urlencoded", "texto=qu%C3%A9+hora+es"); pide(p, "/" + k, "text/plain", "hola");
        pide(p, "/" + k, "multipart/form-data; boundary=X", "--X\r\nContent-Disposition: form-data; name=\"texto\"\r\n\r\nabre Netflix\r\n--X--\r\n"); pide(p, "/" + k, "application/json", "{\"Texto\":\"con otro nombre\"}");
        assertEquals("400", pide(p, "/" + k, "application/json", "{mal")[0]); assertEquals("400", pide(p, "/" + k, "application/json", "{}")[0]); char[] z = new char[5000]; Arrays.fill(z, 'a'); assertEquals("413", pide(p, "/" + k, "text/plain", new String(z))[0]);
        assertEquals(Arrays.asList("pon música de Estopa", "qué hora es", "hola", "abre Netflix", "con otro nombre"), l);
        List<Socket> mudos = new ArrayList<>(); for (int i = 0; i < 3; i++) { Socket s = new Socket("127.0.0.1", p); s.getOutputStream().write("GET /".getBytes()); mudos.add(s); }   // los que no dicen nada no lo bloquean para siempre
        HttpURLConnection c = (HttpURLConnection) new URL("http://127.0.0.1:" + p + "/" + k).openConnection(Proxy.NO_PROXY); c.setReadTimeout(9000); assertEquals(200, c.getResponseCode()); for (Socket s : mudos) s.close();
        r.para(); Thread.sleep(100); try { new Socket("127.0.0.1", p).close(); fail("sigue abierto"); } catch (ConnectException e) { }
    }
    @Test public void alVuelo() {
        Object[][] c = { { "Sube el volumen.", 1 }, { "súbelo un poco", 1 }, { "Sofía, baja el volumen", 2 }, { "más bajo", 2 }, { "quita el sonido", 3 }, { "Pausa", 4 }, { "pon pausa", 4 }, { "para la película", 4 }, { "continúa", 5 }, { "sigue con la serie", 5 }, { "pon la tele", 0 }, { "sube el volumen al 50", 0 }, { "para qué sirve el vinagre", 0 }, { "más información sobre Cádiz", 0 }, { "", 0 } };
        for (Object[] x : c) assertEquals((String) x[0], x[1], Recados.alVuelo((String) x[0]));
    }
    Application app; void espera(int ms) { shadowOf(Looper.getMainLooper()).idleFor(Duration.ofMillis(ms)); }
    void procesos(int importancia) { ActivityManager.RunningAppProcessInfo p = new ActivityManager.RunningAppProcessInfo(app.getPackageName(), 1, null); p.importance = importancia; shadowOf((ActivityManager) app.getSystemService(Context.ACTIVITY_SERVICE)).setProcesses(Arrays.asList(p)); }
    @Test public void deLaTeleAPrincipal() throws Exception {
        app = RuntimeEnvironment.getApplication(); app.getSharedPreferences("nina", 0).edit().putBoolean("quiere", false).commit(); ActivityController<Principal> c = Robolectric.buildActivity(Principal.class).setup(); Principal a = c.get(); Principal.Puente p = a.new Puente(); espera(0);
        while (shadowOf(app).getNextStartedService() != null) { } assertTrue(p.siri(-1), p.siri(-1).contains("\"si\":false")); assertNull(shadowOf(app).getNextStartedService());
        assertTrue(p.siri(1).contains("\"si\":true")); Intent i = shadowOf(app).getNextStartedService(); String k = i.getStringExtra("clave"); assertEquals(10, k.length()); assertTrue(i.getBooleanExtra("siri", false)); assertFalse("no se abre sola", i.getBooleanExtra("si", true)); p.siri(0); p.siri(1); assertEquals("la clave no cambia", k, Vigia.clave(app));
        ServiceController<Vigia> s = Robolectric.buildService(Vigia.class, i).create().startCommand(0, 1); Vigia v = s.get(); assertNotNull(v.recados);
        while (shadowOf(app).getNextStartedActivity() != null) { } app.sendBroadcast(new Intent(Intent.ACTION_SCREEN_ON)); espera(9000); assertNull("sin pedirlo no se abre al encender", shadowOf(app).getNextStartedActivity());
        procesos(400); ShadowSettings.setCanDrawOverlays(false); assertTrue(v.recado("pon la tele").contains("permiso")); espera(0); assertNull(shadowOf(app).getNextStartedActivity());
        AudioManager m = (AudioManager) app.getSystemService(Context.AUDIO_SERVICE); m.setStreamVolume(3, 5, 0); int antes = m.getStreamVolume(3); assertEquals(5, antes); assertEquals("Hecho.", v.recado("baja el volumen")); assertTrue(m.getStreamVolume(3) < antes); assertEquals("Hecho.", v.recado("pausa")); espera(0); assertNull("sin quitar la película", shadowOf(app).getNextStartedActivity());
        ShadowSettings.setCanDrawOverlays(true); v.recado("pon la tele"); espera(0); i = shadowOf(app).getNextStartedActivity(); assertEquals("pon la tele", i.getStringExtra("recado")); procesos(100); v.recado("sube el volumen"); espera(0); assertEquals("con SOFIA delante lo hace ella", "sube el volumen", shadowOf(app).getNextStartedActivity().getStringExtra("recado"));
        shadowOf((PowerManager) app.getSystemService(Context.POWER_SERVICE)).turnScreenOn(false); v.alEncender = true; v.recado("pon la tele"); assertNotNull("enciende la pantalla", ShadowPowerManager.getLatestWakeLock()); app.sendBroadcast(new Intent(Intent.ACTION_SCREEN_ON)); espera(9000);
        int con = 0; for (Intent x; (x = shadowOf(app).getNextStartedActivity()) != null; ) if ("pon la tele".equals(x.getStringExtra("recado"))) con++; assertEquals("el recado llega una vez, aunque también se abra al encender", 1, con);
        // Principal: solo con la clave, y cuando la página ya está
        c.newIntent(i); c.pause().resume(); espera(0); assertFalse("la página no ha cargado", ult(a).contains("recado")); shadowOf(a.web).getWebViewClient().onPageFinished(a.web, "x"); espera(0); assertTrue(ult(a), ult(a).contains("\"recado\":\"pon la tele\""));
        a.manda("nada", 1); c.newIntent(new Intent().putExtra("recado", "malo").putExtra("clave", "otra")); c.pause().resume(); espera(0); assertFalse(ult(a).contains("malo")); c.newIntent(new Intent().putExtra("recado", "malo")); c.pause().resume(); espera(0); assertFalse(ult(a).contains("malo"));
        while (shadowOf(app).getNextStartedService() != null) { } p.siri(0); assertNotNull("sin nada pedido, se para", shadowOf(app).getNextStoppedService()); assertNull(shadowOf(app).getNextStartedService()); a.manda("nada", 1); c.newIntent(new Intent().putExtra("recado", "tarde").putExtra("clave", k)); c.pause().resume(); espera(0); assertFalse(ult(a).contains("tarde"));
        s.destroy(); assertNull(v.recados);
    }
    static String ult(Principal a) { String s = shadowOf(a.web).getLastEvaluatedJavascript(); return s == null ? "" : s; }
}
