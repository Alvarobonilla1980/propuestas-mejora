package io.github.alvarobonilla1980.sofiatv;

import static org.junit.Assert.*;
import static org.robolectric.Shadows.shadowOf;
import android.app.*;
import android.content.*;
import android.content.pm.*;
import android.os.*;
import android.speech.*;
import android.view.KeyEvent;
import java.time.Duration;
import java.util.*;
import org.junit.*;
import org.junit.runner.RunWith;
import org.robolectric.*;
import org.robolectric.android.controller.ActivityController;
import org.robolectric.annotation.Config;
import org.robolectric.shadows.*;

@RunWith(RobolectricTestRunner.class) @Config(manifest = Config.NONE, sdk = 34)
public class PrincipalTest {
    ActivityController<Principal> c; Principal a; Application app;
    @Before public void abre() {
        app = RuntimeEnvironment.getApplication(); ShadowPackageManager m = shadowOf(app.getPackageManager());
        ComponentName s = new ComponentName("voz.mentira", "voz.mentira.Servicio"); m.addServiceIfNotPresent(s);
        IntentFilter f = new IntentFilter(RecognitionService.SERVICE_INTERFACE); try { m.addIntentFilterForService(s, f); } catch (Exception e) { throw new RuntimeException(e); }
        ComponentName n = new ComponentName("com.netflix.ninja", "com.netflix.ninja.Inicio"); m.addActivityIfNotPresent(n);
        IntentFilter g = new IntentFilter(Intent.ACTION_MAIN); g.addCategory(Intent.CATEGORY_LEANBACK_LAUNCHER); g.addCategory(Intent.CATEGORY_DEFAULT); try { m.addIntentFilterForActivity(n, g); } catch (Exception e) { throw new RuntimeException(e); }
        c = Robolectric.buildActivity(Principal.class).setup(); a = c.get(); espera();
    }
    void espera() { shadowOf(Looper.getMainLooper()).idle(); }
    String js() { String s = shadowOf(a.web).getLastEvaluatedJavascript(); return s == null ? "" : s; }
    void hay(String x) { espera(); assertTrue(js(), js().contains(x)); }
    ShadowSpeechRecognizer oye(int f) { shadowOf(app).grantPermissions("android.permission.RECORD_AUDIO"); a.new Puente().escucha(f); espera(); return shadowOf(ShadowSpeechRecognizer.getLatestSpeechRecognizer()); }

    @Test public void carga() { assertEquals("file:///android_asset/app/index.html", shadowOf(a.web).getLastLoadedUrl()); }
    @Test public void formaQueNoExiste() { ShadowSpeechRecognizer.reset(); a.new Puente().escucha(3); espera(); assertEquals(RecognizerIntent.ACTION_RECOGNIZE_SPEECH, shadowOf(a).getNextStartedActivityForResult().intent.getAction()); }
    @Test public void permiso() {
        a.new Puente().escucha(2); espera(); assertArrayEquals(new String[] { "android.permission.RECORD_AUDIO" }, shadowOf(a).getLastRequestedPermission().requestedPermissions);
        a.onRequestPermissionsResult(1, new String[] { "x" }, new int[] { -1 }); hay("\"error\":51");
    }
    @Test public void oyeBien() {
        ShadowSpeechRecognizer s = oye(2); s.triggerOnReadyForSpeech(new Bundle()); hay("listo"); s.triggerOnRmsChanged(5); hay("nivel");
        Bundle b = new Bundle(); b.putStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION, new ArrayList<>(Arrays.asList("pon \"música\"\u2028"))); s.triggerOnPartialResults(b); hay("parcial"); s.triggerOnResults(b); hay("pon \\\"música\\\""); assertNull(a.oido);
        int t = a.turno; s.triggerOnError(5); espera(); assertEquals(t, a.turno); assertFalse(js().contains("error"));     // un aviso atrasado no cuenta
    }
    @Test public void errorYEspera() {
        oye(2).triggerOnError(7); hay("\"error\":7"); oye(2); shadowOf(Looper.getMainLooper()).idleFor(Duration.ofSeconds(7)); hay("\"error\":52");
        oye(2).triggerOnReadyForSpeech(new Bundle()); shadowOf(Looper.getMainLooper()).idleFor(Duration.ofSeconds(26)); hay("\"error\":6");
    }
    @Test public void ventana() {
        a.onActivityResult(2, Activity.RESULT_OK, new Intent().putStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS, new ArrayList<>(Arrays.asList("hola")))); hay("\"oido\":\"hola\""); a.onActivityResult(2, Activity.RESULT_CANCELED, null); hay("\"error\":53");
    }
    @Test public void apps() {
        Principal.Puente p = a.new Puente(); assertTrue(p.apps(), p.apps().contains("com.netflix.ninja")); assertTrue(p.abre("com.netflix.ninja")); assertEquals("com.netflix.ninja", shadowOf(a).getNextStartedActivity().getComponent().getPackageName()); assertFalse(p.abre("no.existe"));
        assertTrue(p.youtube("música de Estopa")); assertTrue(shadowOf(a).getNextStartedActivity().getDataString().endsWith("search_query=m%C3%BAsica%20de%20Estopa")); assertTrue(p.ajustes()); assertTrue(p.tele());
    }
    @Test public void abreElJuego() { assertTrue(a.new Puente().juego("parejas")); Intent i = shadowOf(a).getNextStartedActivity(); assertEquals(Juego.class.getName(), i.getComponent().getClassName());
        assertEquals(Juego.CASA + "index.html#parejas", Juego.pagina(i)); assertEquals(Juego.CASA + "index.html", Juego.pagina(new Intent().putExtra("cual", ""))); assertEquals(Juego.CASA + "index.html", Juego.pagina(new Intent().putExtra("cual", "x');a("))); }
    @Test public void juego() {
        ActivityController<Juego> k = Robolectric.buildActivity(Juego.class).setup(); Juego j = k.get(); espera(); ShadowWebView w = shadowOf(j.web);
        assertEquals(Juego.CASA + "index.html", w.getLastLoadedUrl());
        assertEquals(404, j.archivo(android.net.Uri.parse("https://otra.web/x.js")).getStatusCode()); assertEquals(404, j.archivo(android.net.Uri.parse(Juego.CASA + "../app/index.html")).getStatusCode()); assertNull(j.archivo(android.net.Uri.parse("data:image/png,x")));
        j.dispatchKeyEvent(new KeyEvent(KeyEvent.ACTION_DOWN, KeyEvent.KEYCODE_DPAD_CENTER)); assertTrue(w.getLastEvaluatedJavascript().contains("mando('ok',true)")); j.dispatchKeyEvent(new KeyEvent(KeyEvent.ACTION_UP, KeyEvent.KEYCODE_DPAD_CENTER)); assertTrue(w.getLastEvaluatedJavascript().contains("mando('ok',false)"));
        j.dispatchKeyEvent(new KeyEvent(KeyEvent.ACTION_DOWN, KeyEvent.KEYCODE_BACK)); w.getLastEvaluatedJavascriptCallback().onReceiveValue("true"); assertFalse(j.isFinishing()); w.getLastEvaluatedJavascriptCallback().onReceiveValue("false"); assertTrue(j.isFinishing());
        k.pause().stop().destroy(); espera(); assertNull(j.web);
    }
    @Test public void volumen() { Principal.Puente p = a.new Puente(); assertEquals(0, p.volumen(0)); int v = p.volumen(50); assertTrue("" + v, v > 40 && v < 60); assertEquals(v, p.volumen(-1)); }
    @Test public void datos() throws Exception { org.json.JSONObject o = new org.json.JSONObject(a.new Puente().datos()); assertEquals("14", o.getString("android")); assertEquals("voz.mentira", o.getJSONArray("servicios").getString(0)); }
    @Test public void hablar() { a.new Puente().di("Hola", 7); espera(); ShadowTextToSpeech v = shadowOf(a.voz); v.getOnInitListener().onInit(0); espera(); a.new Puente().calla(); espera(); }
    @Test public void mando() { a.dispatchKeyEvent(new KeyEvent(KeyEvent.ACTION_DOWN, KeyEvent.KEYCODE_DPAD_CENTER)); hay("\"tecla\":\"ok\""); a.dispatchKeyEvent(new KeyEvent(KeyEvent.ACTION_DOWN, KeyEvent.KEYCODE_DPAD_RIGHT)); hay("der"); }
    @Test public void escribir() {
        a.new Puente().escribe(); espera(); AlertDialog d = ShadowAlertDialog.getLatestAlertDialog(); assertTrue(d.isShowing()); android.widget.EditText e = (android.widget.EditText) d.getCurrentFocus(); e.setText("abre Netflix"); d.getButton(-1).performClick(); hay("abre Netflix"); assertFalse(d.isShowing());
    }
    @Test public void salirYVolver() { c.pause().stop(); hay("\"fuera\":true"); c.start().resume(); hay("\"fuera\":false"); c.pause().stop().destroy(); espera(); assertNull(a.web); }
}
